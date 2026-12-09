import heapq


def settle(balances: dict[int, int]) -> list[tuple[int, int, int]]:
    """balances: member_id -> net paise (positive = is owed, negative = owes).
    Returns a list of (from_member, to_member, amount_paise)."""
    creditors = [(-amount, member) for member, amount in balances.items() if amount > 0]
    debtors = [(amount, member) for member, amount in balances.items() if amount < 0]
    heapq.heapify(creditors)
    heapq.heapify(debtors)

    payments = []
    while creditors and debtors:
        neg_credit, creditor = heapq.heappop(creditors)
        neg_owed, debtor = heapq.heappop(debtors)
        credit = -neg_credit
        owed = -neg_owed

        amount = min(credit, owed)
        payments.append((debtor, creditor, amount))

        if credit > amount:
            heapq.heappush(creditors, (-(credit - amount), creditor))
        if owed > amount:
            heapq.heappush(debtors, (-(owed - amount), debtor))

    return payments