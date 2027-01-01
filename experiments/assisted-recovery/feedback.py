#!/usr/bin/env python3
"""Finite exact tests of decoder feedback for a real scalar with |x-y| <= 1.

Run with Python 3.10+. The decoder sends one of L hints from y. The sender
knows x and the hint, and returns one of M labels. The lower tests solve finite
coloring problems independently of the upper protocol. They do not exhaust the
reals or certify the conjecture for untested parameters.
"""

from fractions import Fraction as Q
from functools import lru_cache
from math import floor, lcm

TINY = Q(1, 10**18)
FRACTIONS = (Q(0), Q(1, 2), Q(9, 10), Q(99, 100))
Graph = tuple[int, ...]  # Adjacency bit sets


def graph(n, adjacent):
    rows = [0] * n
    for j in range(n):
        for i in range(j):
            if adjacent(i, j):
                rows[i] |= 1 << j
                rows[j] |= 1 << i
    return tuple(rows)


@lru_cache(maxsize=4096)
def colorable(adj: Graph, colors: int) -> bool:
    """Exact finite backtracking. Try one fresh color since names are arbitrary."""
    def visit(left, classes):
        if not left:
            return True
        best = None
        rest = left
        while rest:
            bit = rest & -rest
            rest ^= bit
            neighbors = adj[bit.bit_length() - 1]
            allowed = [i for i, c in enumerate(classes) if not neighbors & c]
            if not allowed and len(classes) == colors:
                return False
            key = (len(allowed), -(neighbors & left).bit_count())
            if best is None or key < best[0]:
                best = key, bit, allowed
        _, chosen, allowed = best
        for i in allowed:
            updated = classes[:i] + (classes[i] | chosen,) + classes[i + 1:]
            if visit(left ^ chosen, updated):
                return True
        return len(classes) < colors and visit(left ^ chosen, classes + (chosen,))

    return visit((1 << len(adj)) - 1, ())


def reply_graph(m: int, b: Q, distance: Q) -> Graph:
    """Assume y=1 and y'=1+distance have the same hint.

    Test equally spaced points of [0,2+distance] and [distance,2]. Scale to
    integers without rounding. Two true values require different replies iff
    both could produce one of these observations and they differ by > 2b.
    """
    unit = lcm(b.denominator, distance.denominator) * m * (m - 1)
    d = int(distance * unit)
    width = int(2 * b * unit)
    end = 2 * unit
    whole = [(end + d) * i // m for i in range(m + 1)]
    overlap = [d + (end - d) * i // (m - 1) for i in range(m)]
    xs = sorted(set(whole + overlap))

    def adjacent(i, j):
        shared = xs[j] <= end or xs[i] >= d
        return shared and xs[j] - xs[i] > width

    return graph(len(xs), adjacent)


def hint_conflict(m, b, d):
    """Search every coloring of the finite witness up to symmetry and pruning."""
    forbidden = not colorable(reply_graph(m, b, d), m)
    slack = 2 * (m * b - 1)
    if forbidden != (slack < d < 2 * b - slack):
        raise AssertionError(("two-observation test", m, b, d, forbidden))
    return forbidden


def lower_test(m, hints, b):
    """Use actual reply-graph obstructions as edges of a graph on observations.

    The hint graph is represented by adjacency at each positive index gap.
    For an independent class, subtract its least index. The other offsets must
    be nonneighbors of zero. Within each residue bucket every pair conflicts,
    so each bucket contributes at most one member of the class.
    """
    slack = 2 * (m * b - 1)
    p = floor(slack / (2 * b - hints * slack)) + 1
    n = hints * p + 1
    step = 2 * b / n
    edges = [False] + [hint_conflict(m, b, step * i) for i in range(1, n)]
    buckets = [[] for _ in range(p)]
    for i in range(n):
        if edges[i]:
            continue
        residue = i % (n - p)
        if residue >= p or any(not edges[i - j] for j in buckets[residue]):
            raise AssertionError(("hint capacity", m, hints, b, i))
        buckets[residue].append(i)
    if any(edges[:p]) or hints * p >= n:
        raise AssertionError(("hint independence", m, hints, b))
    small = n <= 15
    if small:
        adj = graph(n, lambda i, j: edges[j - i])
        if colorable(adj, hints) or not colorable(adj, hints + 1):
            raise AssertionError(("hint coloring", m, hints, b))
    return n, sum(edges), small


def boundary_tests(m, hints, optimum):
    """Stress both strict inequalities, including when the open gap collapses."""
    lo = Q(1, m)
    trials = forbidden = 0
    for fraction in (*FRACTIONS, 1 - TINY, Q(1)):
        b = lo + fraction * (optimum - lo)
        width = 2 * b
        slack = 2 * (m * b - 1)
        values = {width * i / 8 for i in range(9)}
        for pivot in (slack, width - slack):
            for offset in (-TINY, Q(0), TINY):
                d = pivot + offset
                if 0 <= d <= width:
                    values.add(d)
        for d in sorted(values):
            trials += 1
            forbidden += hint_conflict(m, b, d)
    # Below 1/M, even a single observation has an (M+1)-clique of true values.
    below = (Q(0), lo - TINY)
    for b in below:
        if colorable(reply_graph(m, b, Q(0)), m):
            raise AssertionError(("one observation", m, hints, b))
    return trials, forbidden, len(below)


def ask(y: Q, m: int, hints: int) -> int:
    h = Q(2, m * hints - 1)
    return floor((y - 1) / h) % hints


def reply(x: Q, hint: int, m: int, hints: int) -> int:
    h = Q(2, m * hints - 1)
    return floor((x - hint * h) / (hints * h)) % m


def decode(y: Q, answer: int, m: int, hints: int) -> Q:
    h = Q(2, m * hints - 1)
    index = floor((y - 1) / h)
    slot = (answer - index // hints) % m
    return h * (index + slot * hints + Q(hints, 2))


def upper_test(m, hints, optimum):
    """Generate exact endpoints and perturbations around both kinds of floors."""
    h = Q(2, m * hints - 1)
    count = negative = y_grid = x_grid = endpoints = 0
    max_error = Q(0)
    indices = sorted(set(range(-hints, hints + 1)) |
                     {-10**23 - 1, 10**23 + 3, -m * hints, m * hints - 1})
    for k in indices:
        for t in (Q(0), TINY, Q(1, 3), 1 - TINY):
            y = 1 + (k + t) * h
            hint = ask(y, m, hints)
            if hint != k % hints:
                raise AssertionError(("hint", y, m, hints, k))
            xs = {y - 1, y - 1 + h * TINY, y, y + 1 - h * TINY, y + 1}
            for j in range(m + 1):
                for offset in (-TINY, Q(0), TINY):
                    x = (k + j * hints + offset) * h
                    if abs(x - y) <= 1:
                        xs.add(x)
            for x in sorted(xs):
                answer = reply(x, hint, m, hints)
                estimate = decode(y, answer, m, hints)
                error = abs(estimate - x)
                if not (0 <= answer < m and abs(x - y) <= 1 and error <= optimum):
                    raise AssertionError(("upper", x, y, m, hints, answer, error))
                max_error = max(error, max_error)
                count += 1
                negative += x < 0 or y < 0
                y_grid += t == 0
                x_grid += ((x / h - k) / hints).denominator == 1
                endpoints += abs(x - y) == 1
    if max_error != optimum:
        raise AssertionError(("attainment", m, hints, max_error))
    return count, negative, y_grid, x_grid, endpoints


def main():
    graphs = small = vertices = distances = forbidden = 0
    boundary = strict = below = 0
    totals = [0] * 5
    print("M=reply count, L=hint count. Test b=1/M+t*(L/(ML-1)-1/M).")
    print("Hint graphs for t =", ", ".join(map(str, FRACTIONS)))
    print("M  L range  hint graphs  max vertices  upper pairs")
    for m in range(2, 9):
        max_n = pairs = 0
        for hints in range(2, 9):
            optimum = Q(hints, m * hints - 1)
            for t in FRACTIONS:
                b = Q(1, m) + t * (optimum - Q(1, m))
                n, conflicts, check = lower_test(m, hints, b)
                max_n = max(max_n, n)
                vertices += n
                distances += n - 1
                forbidden += conflicts
                graphs += 1
                small += check
            size, bad, count = boundary_tests(m, hints, optimum)
            below += count
            boundary += size
            strict += bad
            counts = upper_test(m, hints, optimum)
            pairs += counts[0]
            totals = [a + b for a, b in zip(totals, counts)]
        print(f"{m}    2..8       {7 * len(FRACTIONS):5d}       {max_n:6d}       {pairs:6d}")
    print(f"Lower: {graphs} hint graphs, {vertices:,} vertices, {distances:,} index "
          f"distances ({forbidden:,} conflicts). Direct coloring checked {small} small graphs.")
    print(f"Threshold probes: {boundary:,} distances ({strict:,} conflicts), "
          "including equality, tiny perturbations and b at the proposed optimum.")
    print(f"Below 1/M: {below} one-observation colorings impossible.")
    print(f"Upper: {totals[0]:,} valid pairs, {totals[1]:,} with a negative input, "
          f"{totals[2]:,} hint boundaries, {totals[3]:,} reply boundaries, "
          f"{totals[4]:,} at |x-y|=1. Counts overlap. Each proposed optimum attained.")
    print("PASS. Finite rational tests only. Colorability on a sample alone does "
          "not establish feasibility for all real inputs.")


if __name__ == "__main__":
    main()
