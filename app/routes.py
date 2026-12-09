import secrets
import string

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app import models, schemas
from app.db import get_db
from app.settle import settle
from app.splits import equal_split, to_paise

router = APIRouter(prefix="/api")

ALPHABET = string.ascii_uppercase + string.digits


# ---------- helpers (plain functions, no decorator) ----------

def make_code(db: Session) -> str:
    while True:
        code = "".join(secrets.choice(ALPHABET) for _ in range(6))
        taken = db.scalar(select(models.Group).where(models.Group.code == code))
        if taken is None:
            return code


def get_group_or_404(db: Session, code: str) -> models.Group:
    group = db.scalar(select(models.Group).where(models.Group.code == code.upper()))
    if group is None:
        raise HTTPException(status_code=404, detail="Group not found")
    return group


def get_expense_or_404(
    db: Session, group: models.Group, expense_id: int
) -> models.Expense:
    expense = db.scalar(
        select(models.Expense).where(
            models.Expense.id == expense_id,
            models.Expense.group_id == group.id,
        )
    )
    if expense is None:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense


def prepare_expense(group: models.Group, body: schemas.ExpenseCreate):
    member_ids = {m.id for m in group.members}

    if body.paid_by not in member_ids:
        raise HTTPException(status_code=400, detail="Payer is not in this group")
    if len(set(body.participant_ids)) != len(body.participant_ids):
        raise HTTPException(status_code=400, detail="Duplicate participants")
    if not set(body.participant_ids) <= member_ids:
        raise HTTPException(status_code=400, detail="Participant is not in this group")

    total = to_paise(body.amount)
    return total, equal_split(total, body.participant_ids)


# ---------- groups ----------

@router.post("/groups", response_model=schemas.GroupOut, status_code=201)
def create_group(body: schemas.GroupCreate, db: Session = Depends(get_db)):
    group = models.Group(name=body.name, code=make_code(db))
    db.add(group)
    db.commit()
    db.refresh(group)
    return group


@router.get("/groups/{code}", response_model=schemas.GroupOut)
def read_group(code: str, db: Session = Depends(get_db)):
    return get_group_or_404(db, code)


# ---------- members ----------

@router.post(
    "/groups/{code}/members", response_model=schemas.MemberOut, status_code=201
)
def add_member(code: str, body: schemas.MemberCreate, db: Session = Depends(get_db)):
    group = get_group_or_404(db, code)

    duplicate = db.scalar(
        select(models.Member).where(
            models.Member.group_id == group.id,
            models.Member.name == body.name,
        )
    )
    if duplicate is not None:
        raise HTTPException(status_code=409, detail="That member already exists")

    member = models.Member(group_id=group.id, name=body.name)
    db.add(member)
    db.commit()
    db.refresh(member)
    return member


# ---------- expenses ----------

@router.post(
    "/groups/{code}/expenses", response_model=schemas.ExpenseOut, status_code=201
)
def add_expense(
    code: str, body: schemas.ExpenseCreate, db: Session = Depends(get_db)
):
    group = get_group_or_404(db, code)
    total, shares = prepare_expense(group, body)

    expense = models.Expense(
        group_id=group.id,
        paid_by=body.paid_by,
        description=body.description,
        amount_paise=total,
        splits=[
            models.Split(member_id=member_id, share_paise=share)
            for member_id, share in shares.items()
        ],
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.get("/groups/{code}/expenses", response_model=list[schemas.ExpenseOut])
def list_expenses(code: str, db: Session = Depends(get_db)):
    group = get_group_or_404(db, code)
    return db.scalars(
        select(models.Expense)
        .where(models.Expense.group_id == group.id)
        .order_by(models.Expense.id.desc())
    ).all()


@router.put("/groups/{code}/expenses/{expense_id}", response_model=schemas.ExpenseOut)
def update_expense(
    code: str,
    expense_id: int,
    body: schemas.ExpenseCreate,
    db: Session = Depends(get_db),
):
    group = get_group_or_404(db, code)
    expense = get_expense_or_404(db, group, expense_id)
    total, shares = prepare_expense(group, body)

    expense.description = body.description
    expense.paid_by = body.paid_by
    expense.amount_paise = total
    expense.splits = [
        models.Split(member_id=member_id, share_paise=share)
        for member_id, share in shares.items()
    ]
    db.commit()
    db.refresh(expense)
    return expense


@router.delete("/groups/{code}/expenses/{expense_id}", status_code=204)
def delete_expense(code: str, expense_id: int, db: Session = Depends(get_db)):
    group = get_group_or_404(db, code)
    expense = get_expense_or_404(db, group, expense_id)
    db.delete(expense)
    db.commit()


# ---------- balances ----------

@router.get("/groups/{code}/balances", response_model=schemas.SettlementOut)
def read_balances(code: str, db: Session = Depends(get_db)):
    group = get_group_or_404(db, code)

    paid = db.execute(
        select(models.Expense.paid_by, func.sum(models.Expense.amount_paise))
        .where(models.Expense.group_id == group.id)
        .group_by(models.Expense.paid_by)
    ).all()

    owed = db.execute(
        select(models.Split.member_id, func.sum(models.Split.share_paise))
        .join(models.Expense, models.Split.expense_id == models.Expense.id)
        .where(models.Expense.group_id == group.id)
        .group_by(models.Split.member_id)
    ).all()

    net = {member.id: 0 for member in group.members}
    for member_id, total in paid:
        net[member_id] += int(total)
    for member_id, total in owed:
        net[member_id] -= int(total)

    names = {member.id: member.name for member in group.members}
    return {
        "balances": [
            {"member_id": m, "name": names[m], "net_paise": amount}
            for m, amount in net.items()
        ],
        "payments": [
            {"from_member_id": payer, "to_member_id": receiver, "amount_paise": amount}
            for payer, receiver, amount in settle(net)
        ],
    }