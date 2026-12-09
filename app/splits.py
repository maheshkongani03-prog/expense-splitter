from decimal import Decimal


def to_paise(amount: Decimal) -> int:
    return int(amount * 100)


def equal_split(total_paise: int, member_ids: list[int]) -> dict[int, int]:
    ids = sorted(member_ids)
    base, remainder = divmod(total_paise, len(ids))
    return {
        member_id: base + (1 if index < remainder else 0)
        for index, member_id in enumerate(ids)
    }