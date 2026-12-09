from datetime import datetime
from decimal import Decimal


from pydantic import BaseModel, ConfigDict, Field, field_validator


class GroupCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)

    @field_validator("name")
    @classmethod
    def strip_name(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Name cannot be blank")
        return v


class MemberCreate(GroupCreate):
    pass


class MemberOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class GroupOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    members: list[MemberOut]


class ExpenseCreate(BaseModel):
    description: str = Field(min_length=1, max_length=200)
    amount: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    paid_by: int
    participant_ids: list[int] = Field(min_length=1)

    @field_validator("description")
    @classmethod
    def strip_description(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Description cannot be blank")
        return v


class SplitOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    member_id: int
    share_paise: int


class ExpenseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    description: str
    amount_paise: int
    paid_by: int
    created_at: datetime
    splits: list[SplitOut]

class BalanceOut(BaseModel):
    member_id: int
    name: str
    net_paise: int


class PaymentOut(BaseModel):
    from_member_id: int
    to_member_id: int
    amount_paise: int


class SettlementOut(BaseModel):
    balances: list[BalanceOut]
    payments: list[PaymentOut]