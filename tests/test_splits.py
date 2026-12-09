from decimal import Decimal

from app.splits import equal_split, to_paise


def test_even_split():
    assert equal_split(90000, [1, 2, 3]) == {1: 30000, 2: 30000, 3: 30000}


def test_remainder_goes_to_first_members():
    assert equal_split(10000, [3, 1, 2]) == {1: 3334, 2: 3333, 3: 3333}


def test_shares_always_add_up():
    for total in range(1, 500):
        for people in range(1, 8):
            shares = equal_split(total, list(range(people)))
            assert sum(shares.values()) == total


def test_to_paise():
    assert to_paise(Decimal("900.50")) == 90050