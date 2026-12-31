# SPDX-License-Identifier: 0BSD
"""Exhaustive small controls, independent of Lean. No field data."""
from itertools import product, combinations
from fractions import Fraction as F

def intervals():
    tested = 0
    for n in range(4):
        for bounds in product(list(product(range(-1, 2), repeat=2)), repeat=n):
            for mask in product(range(4), repeat=n):
                cells = [[b for i,b in enumerate(bounds) if mask[i] & bit] for bit in (1,2)]
                pair = all(l <= u for cell in cells for l,_ in cell for _,u in cell)
                ok = any(all(l <= z <= u for z,c in zip(dec,cells) for l,u in c)
                         for dec in product(range(-1,2),repeat=2))
                assert ok == pair
                tested += 1
    print('Relational interval systems checked', tested)

def harvest():
    count = 0
    for x in combinations(range(-2,5),3):
        for r in product(range(2),repeat=3):
            gap = max(b-a for i,a in enumerate(x) for j,b in enumerate(x) if r[i]==r[j])
            for under,over in product(range(3),repeat=2):
                assert (gap<=under+over)==any(all(a-under<=d[b]<=a+over for a,b in zip(x,r))
                         for d in product(range(-4,7),repeat=2))
            worst=F()
            for t2 in range(-4,9):
                t=F(t2,2)
                for w in product(range(2),repeat=3):
                    if not sum(w): continue
                    gross=sum(ww*max(0,t-a) for a,ww in zip(x,w))
                    pooled=sum(max(0,sum(ww*(t-a) for a,ww,label in zip(x,w,r) if label==b)) for b in (0,1))
                    worst=max(worst,4*(gross-pooled)/sum(w))
            assert worst==gap
            count+=1
    print('Signed yield and label configurations checked',count)
    assert not any(0==z==1 for z in range(2))
    assert min(max(abs(z),abs(3-z)) for z in range(-1,5))==2
    assert [s for s in range(7) if 6<=2*s+3 and 2*s<9]==[2,3,4]
    print('Odd diameter, repeated replacements and rounded totals checked')

if __name__=='__main__':
    intervals()
    harvest()

def instrument():
    from itertools import product
    states=list(product(range(-1,2),repeat=2))
    tested=0
    for bands in product(states,repeat=2):
        for t in product(range(-2,3),repeat=2):
            for a,b in product(range(3),repeat=2):
                pred=all(t[i]-t[j]<=a+b or max(bands[i][0],bands[j][0])>min(bands[i][1],bands[j][1]) for i,j in product(range(2),repeat=2))
                actual=all(any(all(t[i]-a<=out<=t[i]+b for i,(l,u) in enumerate(bands) if l<=r<=u) for out in range(-4,5)) for r in range(-1,2))
                assert pred==actual
                tested+=1
    assert set(range(-1,2))&set(range(1,4))=={1}
    assert not set(range(-1,2))&set(range(2,5))
    print('Two-state integer sensor configurations',tested)

if __name__=='__main__':
    instrument()
