"""Independent continuous LP checks and exact trajectory checks for Surplus Desk."""
from pathlib import Path
from fractions import Fraction as F
import os, random, shutil
from scipy.optimize import linprog
from playwright.sync_api import sync_playwright

def oracle(data,S,C,K,P,D,sale):
    # Each period directly chooses carry, outlet and discard.
    n=len(data)
    eq=[]; b=[]
    for i,(r,h,w) in enumerate(data):
        row=[0.]*(3*n)
        row[3*i:3*i+3]=[1,1,1]
        if i: row[3*i-3]=-r/100
        eq.append(row)
        b.append(h-w+(S*r/100 if not i else 0))
    def lp(cost):
        return linprog(cost*n, A_eq=eq,b_eq=b,A_ub=[[0,1,0]*n],b_ub=[K],
            bounds=[(0,C),(0,None),(0,None)]*n,method='highs')
    if S>C:return None
    bill=lp([0,-P,D] if sale else [0,P,P+D])
    if bill.status==2:return None
    assert bill.success
    return [lp([0,1,1]).fun,-lp([0,-1,-1]).fun,lp([0,0,1]).fun,-bill.fun]

rng=random.Random(829)
cases=[]
for _ in range(240):
    data=[[rng.choice([25,50,75,90,100]),rng.randrange(12),rng.randrange(5)] for _ in range(rng.randrange(1,6))]
    S,C,K,P,D=[rng.randrange(n) for n in [6,10,12,16,25]]
    for sale in [True,False]: cases.append([data,S,C,C+rng.randrange(6),K,P,D,sale])

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=None if os.environ.get('GITHUB_ACTIONS') else shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':375,'height':810})
    errors=[]
    page.on('pageerror',lambda ex:errors.append(str(ex)))
    page.goto(Path(__file__).with_name('SurplusDesk.html').resolve().as_uri())
    assert page.inner_text('#report strong')=='$25.00'
    assert 'Chosen 3 t. Net $36' in page.locator('#exact').text_content()
    assert page.evaluate('document.documentElement.scrollWidth<=375')
    page.click('#transfer')
    assert page.inner_text('#report strong')=='$60.00'
    page.click('#short')
    assert page.inner_text('#report strong')=='Expansion enables delivery'
    page.click('#add');page.click('#remove')
    page.fill('#base','6.001')
    assert page.inner_text('#results')==''
    page.fill('#base','6')
    page.locator('#rows input').first.fill('0')
    assert 'retention' in page.inner_text('#report') and page.inner_text('#results')==''
    page.click('#sale');page.fill('#quota','2.125')
    assert page.inner_text('#report strong')=='$46.87'
    page.fill('#price','-1')
    assert not page.inner_text('#results')
    page.click('#sale')
    for _ in range(10): page.click('#add')
    assert page.locator('#add').is_disabled()
    page.click('#sale')
    res=page.evaluate("""cases=>cases.map(([data,s,c,e,k,p,d,sale])=>{
      const f=x=>new R(BigInt(x)), t=solve(data.map(([r,h,w])=>[f(r).div(H),f(h),f(w)]),
        f(s),f(c),f(e),f(k),f(p),f(d),sale)
      return [t.a,t.b].map(z=>z.error?null:[...[z.L,z.U,z.waste,z.value].map(x=>x.str()),
        z.path.map(row=>row.map(x=>x.str()))])
    })""",cases)
    assert not errors,errors
    browser.close()

count=0
for (data,S,C,E,K,P,D,sale),pair in zip(cases,res):
    for cap,result in zip([C,E],pair):
        ref=oracle(data,S,cap,K,P,D,sale)
        assert (ref is None)==(result is None)
        if ref is None:continue
        count+=1
        assert all(abs(F(x)-y)<1e-7 for x,y in zip(result,ref)),(result,ref)
        s=F(S);used=lost=0
        for (r,h,w),row in zip(data,result[4]):
            t,out,waste,spoil=map(F,row)
            assert spoil==s*(100-r)/100 and s-spoil+h-w==t+out+waste
            assert 0<=t<=cap and out>=0 and waste>=0
            used+=out;lost+=waste;s=t
        assert used<=K and lost==F(result[2])
        assert (P*used if sale else -P*(used+lost))-D*lost==F(result[3])
print(len(cases)*2,'capacity comparisons against independent LP;',count,'feasible ledgers balanced exactly.')
print('375px layout, both contracts, infeasibility, invalidation, fractional quota and 12-row controls passed.')
