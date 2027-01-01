#!/usr/bin/env python3
"""Exact rational illustration of RankDecoder.lean. No third-party packages.

python3 rank_decoder.py --bad 5 --labels 4 --truth 3 -- -9 -9 -9 2 2 2 30 43
python3 rank_decoder.py --test
"""
from fractions import Fraction as Q
from itertools import combinations, combinations_with_replacement
import argparse

def decode_list(values, bad, labels, epsilon=Q(1)):
    z = sorted(map(Q, values))
    n = len(z)
    if n == 0 or labels < 1 or bad < 0 or epsilon < 0:
        raise ValueError('Use a nonempty record, positive label count and nonnegative error and bad count')
    d = n - bad
    if d <= 0:
        return None
    r = n // d
    q = labels // r
    if not q:
        return None
    step = Q(epsilon) / q
    rows = [(j+1, i+1, (j+1)*d, z[(j+1)*d-1] - epsilon + (2*i+1)*step)
            for j in range(r) for i in range(q)]
    return step, rows

def covers(left, right, rows, radius):
    # Greedily sweep the union of the closed balls, independently of their order.
    if left > right:
        return True
    frontier = left
    for y in sorted({item[3] for item in rows}):
        if y + radius < frontier:
            continue
        if y - radius > frontier:
            return False
        frontier = y + radius
        if frontier >= right:
            return True
    return False

def test():
    cases = fibres = 0
    for n in range(1,7):
        for z in combinations_with_replacement((-3,0,1,2,6), n):
            for d in range(1,n+1):
                r = n // d
                for e in (Q(0),Q(1,2),Q(1)):
                    # Each d-subset contributes an entire closed interval of possible truths.
                    intervals = {(max(s)-e, min(s)+e) for s in combinations(z,d) if max(s)-min(s) <= 2*e}
                    for labels in range(1,9):
                        cases += 1
                        result = decode_list(z,n-d,labels,e)
                        if labels < r:
                            assert result is None
                            continue
                        radius, rows = result
                        assert len(rows) <= labels and radius == e/(labels//r)
                        for left,right in intervals:
                            fibres += 1
                            assert covers(left,right,rows,radius), (z,d,e,labels,left,right)
    assert decode_list([1,2,3],3,100) is None
    assert decode_list([1,2,3],4,1) is None
    assert decode_list([30,2,-9,43,2,-9,2,-9],5,4)[1][-1][-1] == Q(5,2)
    print('PASS',cases,'record and parameter combinations,',fibres,'complete feasible intervals')
    print('n=1..6, sorted multisets from {-3,0,1,2,6}, 1..n good, epsilon in {0,1/2,1}, 1..8 labels')
    print('Also checked unsorted input and two all-bad cases. Finite implementation checks only.')

def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--test',action='store_true')
    cli.add_argument('--labels',type=int,default=4)
    cli.add_argument('--bad',type=int,default=5)
    cli.add_argument('--epsilon',type=Q,default=Q(1))
    cli.add_argument('--truth',type=Q)
    cli.add_argument('readings',type=Q,nargs='*')
    a = cli.parse_args()
    if a.test:
        test()
        return
    if not a.readings:
        cli.error('Provide readings or pass --test')
    try:
        result = decode_list(a.readings,a.bad,a.labels,a.epsilon)
    except ValueError as err:
        cli.error(str(err))
    if a.truth is not None and sum(abs(v-a.truth)>a.epsilon for v in a.readings)>a.bad:
        cli.error('These readings and truth violate the good-reading guarantee')
    if result is None:
        print('No finite uniform error guarantee under this budget')
        return
    radius,rows = result
    print(f'Uniform radius {radius}. Using {len(rows)} of {a.labels} labels.')
    for num,(_,cell,rank,y) in enumerate(rows,1):
        print(f'Label {num} selects rank {rank}, cell {cell}, estimate {y}')
    if a.truth is not None:
        i = min(range(len(rows)),key=lambda i:abs(rows[i][-1]-a.truth))
        loss = abs(rows[i][-1]-a.truth)
        assert loss <= radius
        print(f'Informed sender chooses label {i+1}. Absolute error {loss}.')

if __name__ == '__main__':
    main()
