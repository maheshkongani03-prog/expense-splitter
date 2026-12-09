from app.settle import settle


def test_simple_case():
    balances = {1: 60000, 2: -30000, 3: -30000}
    assert settle(balances) == [(2, 1, 30000), (3, 1, 30000)]


def test_nothing_to_settle():
    assert settle({1: 0, 2: 0}) == []


def test_payments_clear_every_balance():
    balances = {1: 5000, 2: 2500, 3: -3000, 4: -4500}
    final = dict(balances)
    for payer, receiver, amount in settle(balances):
        final[payer] += amount
        final[receiver] -= amount
    assert all(value == 0 for value in final.values())


def test_at_most_n_minus_one_payments():
    balances = {1: 1000, 2: 1000, 3: -500, 4: -500, 5: -1000}
    assert len(settle(balances)) <= len(balances) - 1