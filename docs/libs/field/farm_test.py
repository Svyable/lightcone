"""Browser and independent primal linear programming checks for Farm Link."""
import random, shutil, os
from pathlib import Path
from scipy.optimize import linprog
from playwright.sync_api import sync_playwright
import numpy as np

rng=random.Random(1306)
cases=[]
for _ in range(320):
    n=rng.randint(2,3)
    farms=[[rng.randrange(12),rng.choice([33.33,50,75,100]),rng.randrange(5),rng.randrange(7),50,
            rng.choice([33.33,50,90,100]),rng.randrange(3),rng.randrange(5),rng.randrange(16)] for _ in range(n)]
    arcs=[[i,j,rng.randrange(6),rng.randrange(4),rng.randrange(16)] for i in range(n) for j in range(n) if i!=j]
    cases.append([farms,arcs,rng.choice([0,0.25,1,2.5])])
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=None if os.getenv('GITHUB_ACTIONS') else shutil.which('chromium'),args=['--no-sandbox'])
    p=b.new_page(viewport={'width':375,'height':810})
    errors=[]
    p.on('pageerror',lambda exc:errors.append(str(exc)))
    p.goto(Path(__file__).with_name('FarmLink.html').resolve().as_uri())
    assert '$28.00' in p.inner_text('#answer')
    assert p.evaluate("document.documentElement.scrollWidth<=375")
    p.get_by_label('AB Base t').fill('2')
    assert '$14.00' in p.inner_text('#answer') and '2.000 t' in p.inner_text('#answer')
    p.click('#relay')
    assert 'B + C' in p.inner_text('#answer') and '2.00×' in p.inner_text('#ledger')
    p.fill('#scale','2')
    assert 'without outside' in p.inner_text('#answer')
    p.click('#blocked')
    assert 'lacks storage' in p.inner_text('#answer') and not p.inner_text('#ledger')
    p.click('#expensive')
    assert '$0.00' in p.inner_text('#answer') and 'expensive freight' in p.inner_text('#ledger')
    p.fill('#scale','-1')
    assert not p.inner_text('#ledger')
    results=p.evaluate("""cases=>cases.map(([farms,arcs,t])=>{
      const x=v=>BigInt(Math.round(v*100))
      let r=solve(farms.map(row=>row.map(x)),arcs.map(([i,j,...a])=>[i,j,...a.map(x)]),x(t))
      let y=v=>Number(v)/Number(r.D)
      return [y(r.worst),y(r.cost)/100,r.block?null:Number(r.num)/Number(r.den),r.flow.map(y),r.buy.map(y)]
    })""",cases)
    assert not errors,errors
    b.close()
for (farms,arcs,t),(mass,cost,scale,flow,buy) in zip(cases,results):
    n=len(farms);m=len(arcs)
    d=np.array([max(0,(v-k)*100/q)-s*r/100-h+w for s,r,h,w,c,q,k,v,p in farms])
    prices=[f[-1] for f in farms]
    A=np.zeros((n,m))
    for j,(a,b,*_) in enumerate(arcs):
        A[a,j]+=1; A[b,j]-=1
    caps=np.array([b+t*u for i,j,b,u,w in arcs])
    freight=[e[-1] for e in arcs]
    assert np.all(A@flow+d<=np.array(buy)+1e-8)
    assert np.all(np.array(flow)<=caps+1e-8) and min(flow+buy)>=0
    assert abs(cost-np.dot(flow,freight)-np.dot(buy,prices))<1e-7
    for c,expected in [([0]*m+[1]*n,mass),(freight+prices,cost)]:
        r=linprog(c,A_ub=np.hstack([A,-np.eye(n)]),b_ub=-d,bounds=[(0,v) for v in caps]+[(0,None)]*n)
        assert r.success and abs(r.fun-expected)<1e-7,(r,expected)
    ac=np.vstack([np.column_stack([A,np.zeros(n)]),np.column_stack([np.eye(m),[-e[3] for e in arcs]])])
    r=linprog([0]*m+[1],A_ub=ac,b_ub=np.r_[-d,[e[2] for e in arcs]])
    assert (r.status==2 if scale is None else r.success and abs(r.fun-scale)<1e-7)
print('PASS 320 networks, 960 independent LP comparisons, 320 routing witnesses, four presets, 375px width and invalid inputs')
