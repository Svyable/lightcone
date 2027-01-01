#!/usr/bin/env python3
"""Finite controls for bounded-error readings with arbitrary allowed good supports.

Run with Python 3.10 or newer. The unknown x is real, each good reading is
within 1 of x, and readings outside the chosen nonempty support are unrestricted.
For a fixed record, M informed labels amount to covering every feasible x by M
closed intervals of a common width. The optimal radius is half that width.

The cover solver knows nothing about the allowed supports or their packing
number. It works on the full real fibre, without rounding x or the decoder.
The finite tests do not prove a uniform bound or unboundedness over all records.
"""

from __future__ import annotations

from bisect import bisect_left
from collections import Counter
from fractions import Fraction
from functools import lru_cache
from itertools import combinations, product
from operator import le, lt

MAX_LABELS = 9
GAPS = (5, 50, 5000)
Interval = tuple[int, int]
Fibre = tuple[Interval, ...]
Record = tuple[int, ...]
Supports = tuple[int, ...]  # Each support is a bit mask over reading positions.


def compatible(record: Record, mask: int) -> Interval:
    readings = [v for i, v in enumerate(record) if mask & (1 << i)]
    return max(readings) - 1, min(readings) + 1


@lru_cache(maxsize=16384)
def insert(fibre: Fibre, interval: Interval) -> Fibre:
    """Merge touching closed components. A reversed interval contributes nothing."""
    if interval[0] > interval[1]:
        return fibre
    merged: list[Interval] = []
    for a, b in sorted((*fibre, interval)):
        if merged and a <= merged[-1][1]:
            left, right = merged[-1]
            merged[-1] = (left, max(right, b))
        else:
            merged.append((a, b))
    return tuple(merged)


def possible_values(record: Record, supports: Supports) -> Fibre:
    result: Fibre = ()
    for mask in supports:
        result = insert(result, compatible(record, mask))
    return result


def fits(fibre: Fibre, labels: int, width: Fraction, *, from_below=False) -> bool:
    """Greedy leftmost cover. Move a covering interval right until its left
    edge is the first point still required, or the infimum of uncovered points.
    This can only extend coverage to the right. Scale by the denominator for
    exact integer comparisons. At width minus an infinitesimal, every computed
    right edge has decreased, so equality in either comparison counts as short.
    """
    before = le if from_below else lt
    p, q = width.numerator, width.denominator
    right = None
    used = 0
    for a, b in fibre:
        if right is None or before(right, a * q):
            used += 1
            if used > labels:
                return False
            right = a * q + p
        while before(right, b * q):
            if used >= labels:
                return False
            used += 1
            right += p
    return True


@lru_cache(maxsize=None)
def optimal_errors(fibre: Fibre) -> tuple[Fraction, ...]:
    """Each right edge is a component start plus j widths. The greedy decisions
    change only where such an edge meets an endpoint. Independently check both
    feasibility and failure immediately below the selected positive width.
    """
    if not fibre:
        raise ValueError("An impossible record is excluded from the optimization.")
    candidates = sorted(
        {Fraction(0)}
        | {Fraction(edge - a, j) for a, _ in fibre for pair in fibre
           for edge in pair if a < edge for j in range(1, MAX_LABELS + 1)}
    )
    errors = []
    for m in range(1, MAX_LABELS + 1):
        index = bisect_left(candidates, True, key=lambda w: fits(fibre, m, w))
        width = candidates[index]
        if not fits(fibre, m, width) or (width and fits(fibre, m, width, from_below=True)):
            raise AssertionError(("minimum width", fibre, m, width))
        errors.append(width / 2)
    return tuple(errors)


def disjoint_packings(n: int, supports: Supports):
    """List every packing, largest first. A family code uses bit i for support i."""
    for k in range(min(n, len(supports)), 0, -1):
        for indices in combinations(range(len(supports)), k):
            occupied = 0
            for i in indices:
                if occupied & supports[i]:
                    break
                occupied |= supports[i]
            else:
                yield sum(1 << i for i in indices), tuple(supports[i] for i in indices)


def all_fibres(record: Record, supports: Supports) -> list[Fibre]:
    """Entry c is the union over supports selected by family code c."""
    fibres: list[Fibre] = [()]
    for mask in supports:
        interval = compatible(record, mask)
        if interval[0] > interval[1]:
            fibres += fibres
        else:
            fibres += [insert(old, interval) for old in fibres]
    return fibres


def check_upper(fibre: Fibre, packing_size: int):
    for m, error in enumerate(optimal_errors(fibre), 1):
        if m >= packing_size and error > Fraction(1, m // packing_size):
            raise AssertionError(("upper bound", fibre, packing_size, m, error))


def separated_record(n: int, packing: Supports, gap: int) -> Record:
    readings = [0] * n
    for j, mask in enumerate(packing):
        for i in range(n):
            if mask & (1 << i):
                readings[i] = j * gap
    return tuple(readings)


def check_sharp_records(n: int, allowed: Supports, packing: Supports):
    """One full length-two component per disjoint support. For fewer labels
    than components, test a growing finite lower bound, never infinity itself.
    """
    r = len(packing)
    for gap in GAPS:
        record = separated_record(n, packing, gap)
        fibre = possible_values(record, allowed)
        expected = tuple((j * gap - 1, j * gap + 1) for j in range(r))
        if fibre != expected:
            raise AssertionError(("separated components", record, allowed, fibre))
        for m, error in enumerate(optimal_errors(fibre), 1):
            if m < r:
                if error < Fraction(gap, 2):
                    raise AssertionError(("separation", r, gap, m, error))
            elif error != Fraction(1, m // r):
                raise AssertionError(("attainment", r, gap, m, error))


def exhaustive(n: int, grid: tuple[int, ...]):
    supports = tuple(range(1, 1 << n))
    codes = range(1, 1 << len(supports))
    packings = list(disjoint_packings(n, supports))
    best = [()] + [next(p for bits, p in packings if c & bits == bits) for c in codes]
    ranks = list(map(len, best))
    # Aggregate identical (packing number, exact fibre) pairs before solving.
    # Keep the empty family's slot aligned with the subset table, then drop it.
    counts = Counter()
    for record in product(grid, repeat=n):
        counts.update(zip(ranks, all_fibres(record, supports)))
    del counts[0, ()]
    possible = 0
    for (r, fibre), number in counts.items():
        if fibre:
            check_upper(fibre, r)
            possible += number
    trials = len(codes) * len(grid) ** n
    if counts.total() != trials:
        raise AssertionError(("enumeration", n, counts.total(), trials))
    for c in codes:
        allowed = tuple(mask for i, mask in enumerate(supports) if c & (1 << i))
        check_sharp_records(n, allowed, best[c])
    print(f"n={n}  grid={grid}  families={len(codes):,}  "
          f"pairs={trials:,}  feasible={possible:,}  impossible={trials - possible:,}")
    return len(codes), trials, possible


def correlated(name: str, n: int, edges: tuple[tuple[int, ...], ...], expected_r: int):
    supports = tuple(sum(1 << i for i in edge) for edge in edges)
    _, packing = next(disjoint_packings(n, supports))
    r = len(packing)
    if r != expected_r:
        raise AssertionError(("packing", name, r))
    feasible = 0
    for record in product((0, 2, 5), repeat=n):
        fibre = possible_values(record, supports)
        if fibre:
            check_upper(fibre, r)
            feasible += 1
    check_sharp_records(n, supports, packing)
    errors = optimal_errors(possible_values(separated_record(n, packing, GAPS[0]), supports))
    print(f"{name}  r={r}  feasible={feasible}/{3**n}  "
          f"gap=5 errors for M=1..{MAX_LABELS}: {', '.join(map(str, errors))}")


def main():
    # Boundary checks distinguish touching components from isolated feasible points.
    if optimal_errors(((-1, 0), (1, 2)))[:3] != (Fraction(3, 2), Fraction(1, 2), Fraction(1, 2)):
        raise AssertionError("two components")
    if optimal_errors(((1, 1), (5, 5)))[:2] != (2, 0):
        raise AssertionError("isolated points")
    if possible_values((0, 2), (1, 2)) != ((-1, 3),) or possible_values((0, 2), (3,)) != ((1, 1),):
        raise AssertionError("touching intervals")
    totals = [exhaustive(n, tuple(range(9)) if n < 4 else (0, 1, 3, 6)) for n in range(1, 5)]
    families, pairs, feasible = map(sum, zip(*totals))
    print(f"Exhaustive grids: {families:,} families, {pairs:,} record-family pairs, "
          f"{feasible:,} feasible. M=1..{MAX_LABELS}, error tolerance 1 per good reading.")
    print(f"Separated records for each family at gaps {GAPS}: "
          f"equality for M >= r including leftovers, error >= gap/2 for M < r.")
    correlated("Cycle of five", 5, tuple((i, (i + 1) % 5) for i in range(5)), 2)
    correlated("Cycle of seven", 7, tuple((i, (i + 1) % 7) for i in range(7)), 3)
    correlated("Fano lines", 7, tuple((i, (i + 1) % 7, (i + 3) % 7) for i in range(7)), 1)
    print("PASS. Exact finite controls only. Unboundedness is not a finite test result.")


if __name__ == "__main__":
    main()
