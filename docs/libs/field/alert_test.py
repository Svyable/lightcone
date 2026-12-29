from playwright.sync_api import sync_playwright
from pathlib import Path
from scipy.optimize import linprog
import os,random,shutil,numpy as np
rng=random.Random(1801)
cases=[[rng.randint(0,1000)/100,*[rng.randrange(3000) for _ in range(4)],*[rng.randrange(15) for _ in range(6)]] for _ in range(200)]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=None if os.getenv('GITHUB_ACTIONS') else shutil.which('chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':375,'height':810})
 p.set_default_timeout(120000)
 p.goto(Path(__file__).with_name('RoadAlert.html').resolve().as_uri())
 for key,money in [('base','$10.50'),('always','$0.00'),('blind','$0.00'),('perfect','$20.00')]:
  p.click('#'+key)
  assert p.inner_text('strong')==money,p.inner_text('#result')
  assert p.evaluate('document.documentElement.scrollWidth<=375')
 p.get_by_label('Early · $/t').fill('-1')
 assert p.is_hidden('#result')
 assert p.evaluate('solve(Array(11).fill(0))') is None
 results=p.evaluate('cases=>cases.map(solve)',cases)
for case,a in zip(cases,results):
 D,c,l,p,fee,*counts=case
 weights=np.array(counts)/sum(counts)
 # Six early shipments and six recourse variables. Impose equalities by history.
 obj=np.r_[weights*c,weights*[0,0,l,l,p,p]]
 for name,groups in [('old',[range(6)]),('warn',[[0,2,4],[1,3,5]]),('ideal',[])]:
  eq=[np.eye(12)[i]-np.eye(12)[g[0]] for g in groups for i in g[1:]]
  sol=linprog(obj,-np.c_[np.eye(6),np.eye(6)],-D*np.array([0,0,1,1,1,1]),eq or None,[0]*len(eq) if eq else None,bounds=(0,D))
  assert sol.success and abs(a[name]-sol.fun)<1e-6
  if groups:
   x=np.array([a['loads'][0] if name=='old' else a['loads'][1+i%2] for i in range(6)])
   assert abs(obj@np.r_[x,D-x]-sol.fun)<1e-6
print('PASS 600 independent LP comparisons and 400 shipment witnesses, four presets, invalid inputs and mobile layout')
