import random,os,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from scipy.optimize import linprog
rng=random.Random(22)
cases=[[rng.randrange(21),rng.randrange(101),*sorted(rng.sample(range(30),3)),*[rng.randrange(15) for _ in range(8)]] for _ in range(200)]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=None if os.getenv('GITHUB_ACTIONS') else shutil.which('chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':375,'height':810})
 p.set_default_timeout(120000)
 p.goto(Path(__file__).with_name('CapacityDesk.html').resolve().as_uri())
 for key,money in [('store','+$2.00'),('road','+$2.00'),('late','−$4.00'),('idle','$0.00')]:
  p.click('#'+key)
  assert p.inner_text('strong')==money,p.inner_text('#result')
  assert p.evaluate('document.documentElement.scrollWidth<=375')
 p.get_by_label('Early · $/t').fill('30')
 assert p.is_hidden('#result')
 results=p.evaluate('cases=>cases.map(solve)',cases)
for case,res in zip(cases,results):
 D,q,e,l,p,S,E,R,s,t,f,k,r=case
 q/=100
 costs=[]
 for i,wit in enumerate(res['plans']):
  u,w=divmod(i,2)
  # Variables: bad-state early, good-state early, late truck, local purchases.
  eq=[[1,0,1,1]]+([] if w else [[1,-1,0,0]])
  cap=min(S+s*u,E+t*u)
  sol=linprog([q*e,(1-q)*e,q*l,q*p],A_eq=eq,b_eq=[D]+([] if w else [0]),bounds=[(0,cap)]*2+[(0,R+r*u),(0,None)])
  assert sol.success and abs(wit['cost']-sol.fun)<1e-7
  assert abs(wit['x']+wit['y']+wit['z']-D)<1e-7 and 0<=wit['x']<=cap and 0<=wit['y']<=R+r*u and wit['z']>=0
  costs.append(sol.fun)
 A,B,C,H=costs
 assert abs(res['delta']-(C-H-A+B))<1e-7
 assert max(abs(x-y) for x,y in zip(res['net'],[0,A-B-f,A-C-k,A-H-f-k]))<1e-7
print('PASS 800 independent LPs, 200 interactions and net savings tables, mobile presets and invalid costs')
