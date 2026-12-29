"""Test actual small-scale supply without solving a coverage problem. Standard Python."""
from math import gcd, prod

D = 3000
L = 210
Q = 10**8
primes = [p for p in range(2, D+1) if all(p % a for a in range(2, int(p**0.5)+1))]


def investigate(n, z):
    # T uses exactly the two comparably cheap filters, with a larger fixed wheel.
    wheel = prod(p for p in primes if p <= z)
    live = [L < d <= D and gcd(n-d, wheel) == 1 for d in range(D+1)]
    rough = live.copy()
    budget = phase = 0
    for p in primes:
        if p <= z:
            continue
        m, r = divmod(n, p)
        for d in range(r+p, D+1, p):
            rough[d] = False
            if d >= 7*p:
                live[d] = False
        slots = [r+k*p for k in range(1, 7)
                 if L < r+k*p <= D and gcd(m-k, wheel) == 1]
        if slots:
            assert len(slots) <= 2
            value = sum(Q//d for d in slots)
            cap = (4*Q)//(3*p)
            assert value <= cap
            phase += value
            budget += cap
    total, actual = [sum(Q//d for d in range(L+1,D+1) if a[d]) for a in (live,rough)]
    assert total - budget <= total - phase <= actual
    return total, total-budget, total-phase, actual


if __name__ == "__main__":
    print('z positive_cap positive_phase minimum_phase minimum_actual')
    for z in (3, 5, 7, 11, 13, 29):
        rows = [investigate(10**15 + j, z) for j in range(100)]
        assert all(investigate(prod(primes)+j, z)[3] == 0 for j in (0,1,2))
        print(z, sum(r[1]>0 for r in rows), sum(r[2]>0 for r in rows),
              min(r[2] for r in rows), min(r[3] for r in rows))


def direct(n):
    """Independent offset-first check for the modulo-30 calculation."""
    weight = {p: 0 for p in primes}
    total = actual = 0
    for d in range(L+1, D+1):
        x = n-d
        first = next((p for p in primes if p <= d and x % p == 0), d+1)
        if 7*first > d:
            total += Q//d
        if first > d:
            actual += Q//d
        if gcd(x, 30) == 1:
            for p in primes:
                if p > d:
                    break
                if x % p == 0 and 7*p > d:
                    weight[p] += Q//d
    return total, total-sum(4*Q//(3*p) for p in primes if weight[p]), total-sum(weight.values()), actual


if __name__ == "__main__":
    for j in range(100):
        n = 10**15+j
        assert direct(n) == investigate(n, 5)
    print("100 independent offset-first checks passed at z=5")
