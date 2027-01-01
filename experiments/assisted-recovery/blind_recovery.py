#!/usr/bin/env python3
"""Exact finite controls for one blind sender and side information at the decoder.

Run with Python >= 3.10. The sender sees only x and the decoder sees only
(label, y), with |x-y| <= 1. Inputs and outputs use rational arithmetic.
The lower control builds finite distance graphs without assuming any encoder.
The upper control separately exercises an explicit half-open cell protocol.
"""

from fractions import Fraction as Q
from math import floor

# For each label count, try these fractions of the proposed optimal error.
RATIOS = (Q(0), Q(1, 2), Q(3, 4), Q(4, 5), Q(5, 6), Q(9, 10),
          Q(99, 100), Q(999, 1000), Q(9999, 10000))
TINY = Q(1, 10**20)


def radius(m: int) -> Q:
    return Q(1, max(1, m - 1))


def conflict(delta: Q, b: Q) -> bool:
    """Compare x=0 and x'=delta >= 0. Their midpoint can be the same y.
    A shared label is impossible iff the two closed error intervals miss.
    """
    midpoint = delta / 2
    same_y = abs(midpoint) <= 1 and abs(delta - midpoint) <= 1
    return same_y and b < delta - b


def brute_alpha(edge: list[bool]) -> int:
    """Enumerate every vertex subset independently for the small graphs."""
    n = len(edge)
    adjacent = [sum(1 << j for j in range(n) if edge[abs(i - j)]) for i in range(n)]
    independent = bytearray(1 << n)
    independent[0] = 1
    largest = 0
    for s in range(1, 1 << n):
        v = (s & -s).bit_length() - 1
        rest = s ^ (1 << v)
        if independent[rest] and not adjacent[v] & rest:
            independent[s] = 1
            largest = max(largest, s.bit_count())
    return largest


def obstruction(m: int, b: Q) -> tuple[int, int, int, bool]:
    """Graph on x_i = 2i/D for 0 <= i < D+a.

    Each graph is stored as its exact adjacency by index difference. In any
    independent set, subtract the least index. Each allowed offset has residue
    below a modulo D, and different allowed offsets in a residue class conflict.
    Hence independence number <= a. The first a vertices attain it. Consecutive
    blocks of a vertices give an optimal coloring.
    """
    if m == 1:
        a = d = 1                   # x = 0,2 at the common observation y = 1.
    else:
        a = floor(b / (1 - (m - 1) * b)) + 1
        d = (m - 1) * a + 1
    n = d + a
    edge = [conflict(Q(2 * i, d), b) for i in range(n)]
    if any(edge[i] != (a <= i <= d) for i in range(n)):
        raise AssertionError(("unexpected graph", m, b))
    buckets = [[] for _ in range(a)]
    for i in range(n):
        if not edge[i]:
            r = i % d
            if r >= a or any(not edge[i - j] for j in buckets[r]):
                raise AssertionError(("independence certificate", m, b, i))
            buckets[r].append(i)
    if any(edge[:a]) or (n + a - 1) // a != m + 1:
        raise AssertionError(("chromatic number", m, b, n, a))
    small = n <= 15
    if small and brute_alpha(edge) != a:
        raise AssertionError(("subset enumeration", m, b))
    # Each positive difference i contributes n-i distinct undirected pairs.
    return n, a, sum(n - i for i in range(n) if edge[i]), small


def send(x: Q, m: int) -> int:
    """Cells [k*w,(k+1)*w) with w = 2/(m-1), including for negative k."""
    return 0 if m == 1 else floor(x / Q(2, m - 1)) % m


def decode(label: int, y: Q, m: int) -> Q:
    if m == 1:
        return y
    w = Q(2, m - 1)
    last = floor((y + 1) / w)
    cell = last - (last - label) % m
    return (cell + Q(1, 2)) * w


def records(m: int):
    """Straddle sender boundaries and all decoder discontinuities in range."""
    w = 2 * radius(m)
    indices = sorted(set(range(-2 * m - 2, 2 * m + 3)) | {-(10**25 + 3), 10**25 + 7})
    for k in indices:
        for t in (Q(0), TINY, Q(1, 3), Q(1, 2), Q(2, 3), 1 - TINY):
            x = (k + t) * w
            ys = {x + offset for offset in
                  (-1, -1 + TINY, Q(-1, 3), 0, Q(1, 3), 1 - TINY, 1)}
            if m > 1:
                for j in range(k, k + m + 1):
                    boundary = j * w - 1
                    for y in (boundary - TINY, boundary, boundary + TINY):
                        if abs(y - x) <= 1:
                            ys.add(y)
            yield k, x, sorted(ys)


def upper_check(m: int) -> tuple[int, ...]:
    pairs = negative = x_boundary = y_boundary = endpoints = 0
    worst = Q(0)
    w = 2 * radius(m)
    for k, x, ys in records(m):
        label = send(x, m)
        if not (0 <= label < m and label == k % m):
            raise AssertionError(("sender", m, k, x, label))
        for y in ys:
            estimate = decode(label, y, m)
            if abs(y - x) > 1 or abs(estimate - x) > radius(m):
                raise AssertionError(("error", m, x, y, label, estimate))
            if m > 1 and estimate != (k + Q(1, 2)) * w:
                raise AssertionError(("wrong cell", m, x, y, k, estimate))
            worst = max(worst, abs(estimate - x))
            pairs += 1
            negative += x < 0
            x_boundary += m > 1 and x == k * w
            y_boundary += m > 1 and ((y + 1) / w).denominator == 1
            endpoints += abs(y - x) == 1
    if worst != radius(m):
        raise AssertionError(("attainment", m, worst))
    return pairs, negative, x_boundary, y_boundary, endpoints


def main():
    print("Lower tests use B/B* =", ", ".join(map(str, RATIOS)))
    print("M  B*   largest graph (vertices, alpha)  pairs  x<0  x-edge  y-edge  |x-y|=1")
    total = [0] * 5
    graphs = vertices = edges = small = 0
    for m in range(1, 9):
        results = [obstruction(m, ratio * radius(m)) for ratio in RATIOS]
        graphs += len(results)
        vertices += sum(item[0] for item in results)
        edges += sum(item[2] for item in results)
        small += sum(item[3] for item in results)
        n, a, _, _ = max(results)
        counts = upper_check(m)
        total = [s + c for s, c in zip(total, counts)]
        print(f"{m}  {str(radius(m)):>3}   {str((n, a)):>29}   "
              + " ".join(f"{c:6d}" for c in counts))
    print(f"Lower: {graphs} graphs with chromatic number M+1, {vertices:,} vertices, "
          f"{edges:,} implicit edges in total. All subsets checked on {small} graphs.")
    print(f"Upper: {total[0]:,} valid pairs, {total[1]:,} negative x, "
          f"{total[2]:,} sender and {total[3]:,} decoder boundary pairs, "
          f"{total[4]:,} at |x-y|=1. Categories overlap. Every B* attained.")
    print("PASS. Finite rational checks only. No claim of exhaustive real-input verification.")


if __name__ == "__main__":
    main()
