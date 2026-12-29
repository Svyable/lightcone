from playwright.sync_api import sync_playwright
from pathlib import Path
import shutil,random,os
from scipy.optimize import linprog
import numpy as np
rng=random.Random(13013)
cases=[[rng.randrange(30),rng.randrange(15),*[rng.choice([0,1,50,75,80,97,100]) for i in range(3)],rng.random()*3,rng.random()*3,*[rng.randrange(30) for i in range(6)]] for _ in range(640)]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=None if os.getenv('GITHUB_ACTIONS') else shutil.which('chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':375,'height':810})
 p.set_default_timeout(120000); p.goto(Path(__file__).with_name('SiloDesk.html').resolve().as_uri())
 for sel,amount in [('reset','$60.00'),('rent','$18.00 after rent'),('flip','$90.00'),('loss','$0.00')]:
  p.click('#'+sel)
  assert amount in p.inner_text('#result'),p.inner_text('#result')
  assert p.evaluate("document.documentElement.scrollWidth<=375")
 p.click('#reset')
 p.get_by_label('Silo block · t').fill('-1')
 assert p.is_hidden('#result')
 p.get_by_label('Silo block · t').fill('10')
 assert '$84.00' in p.inner_text('#result')
 answers=p.evaluate('cases=>cases.map(solve)',cases)
for case,ans in zip(cases,answers):
 K,r,u,v,w,c,d,H,I,D,E,P,Q=case
 u,v,w=u/100,v/100,w/100
 A=[[-u,0,1,0,0,0],[0,-u,0,1,0,0],[0,0,1,1,0,0],[0,0,-v,0,1,0],[0,0,0,-v,0,1],[0,0,0,0,w,0],[0,0,0,0,0,w]]
 B=[0,0,K,0,0,D,E]
 for fee in (0,r):
  obj=[c,c,fee,fee,d-w*P,d-w*Q]
  res=linprog(obj,A,B,bounds=[(0,H),(0,I)]+[(0,None)]*4)
  gain=sum(max(0,a['rate']-fee)*a['x'] for a in ans['rows'])
  assert res.success and abs(gain+res.fun)<1e-7
  if fee==0:
   x=np.array([a[k] for k in ['inbound','x','out'] for a in ans['rows']])
   assert np.min(x)>=0 and max(np.array(A)@x-B)<1e-7 and x[0]<=H+1e-7 and x[1]<=I+1e-7
   assert abs(x@obj+ans['gain'])<1e-7
print('PASS 640 physical ledgers, 1280 LP comparisons including optional rental, four presets, invalid entry and 375px layout')
