#!/usr/bin/env python3
"""Exact finite comparisons for arbitrary deterministic binary conversations.

A rectangle at a node consists of possible sender inputs and possible records.
Every binary message splits one of those two sets into arbitrary parts. A leaf
works iff each remaining record's candidate inputs fit in an interval of the
prescribed diameter. All level positions are integer grid indices.
"""
from functools import lru_cache
from itertools import combinations


def bits(mask):
    while mask:
        first = mask & -mask
        yield first
        mask ^= first


def splits(mask):
    # Complementary parts give the same cost, so fix one element on the left.
    tail = mask & (mask - 1)
    right = tail
    while right:
        yield mask ^ right, right
        right = (right - 1) & tail


def minimum(rows, diameter):
    """Exact minimum leaf count, with either speaker allowed after any history."""
    universe = 0
    for row in rows:
        universe |= row

    @lru_cache(None)
    def cover(xs):
        # The leftmost possible value requires one interval. Extending it to
        # the right maximizes coverage. This gives a lower bound per record.
        count = 0
        while xs:
            count += 1
            lo = (xs & -xs).bit_length() - 1
            xs &= -1 << (lo + diameter + 1)
        return count

    @lru_cache(None)
    def cost(xs, ys):
        relevant = 0
        for bit in bits(ys):
            possible = xs & rows[bit.bit_length() - 1]
            if possible:
                relevant |= possible
            else:
                ys ^= bit
        if relevant != xs:
            return cost(relevant, ys)
        lower = max(cover(xs & rows[b.bit_length() - 1]) for b in bits(ys))
        if lower == 1:
            return 1
        best = cover(xs)  # an explicit sender-only partition
        if best > lower:
            for a, b in splits(ys):
                best = min(best, cost(xs, a) + cost(xs, b))
                if best == lower:
                    break
        if best > lower:
            for a, b in splits(xs):
                best = min(best, cost(a, ys) + cost(b, ys))
                if best == lower:
                    break
        return best

    result = cost(universe, (1 << len(rows)) - 1)
    return result, cost.cache_info().currsize


def test():
    total = cases = 0
    for budget in range(2, 7):
        for a in range(2, 6):
            # x_i = 2i/D. Record j permits exactly the points j through j+D.
            # The two diameters straddle the predicted 1/(budget-1) radius.
            d = (budget - 1) * a + 1
            if d + a > 12:
                continue
            rows = [((1 << (d + 1)) - 1) << j for j in range(a)]
            below, n = minimum(rows, a - 1)
            at, k = minimum(rows, d // (budget - 1))
            assert below == budget + 1 and at <= budget, (budget, d, below, at)
            print(f"T={budget}  levels={d+a}  records={a}  needed below={below}  at={at}")
            total += n + k
            cases += 2
    for n in range(2, 6):
        # Two exact readings with one replacement. A record can be any pair.
        rows = [(1 << i) | (1 << j) for i, j in combinations(range(n), 2)]
        exact, k = minimum(rows, 0)
        assert exact == n, (n, exact)
        print(f"Pair records on {n} levels need {exact} leaves for exact recovery.")
        cases += 1
        total += k
    print(f"PASS. {cases} finite binary-tree optima, {total:,} cached subproblems.")
    print("These grid calculations do not establish the continuum theorem.")


if __name__ == "__main__":
    test()
