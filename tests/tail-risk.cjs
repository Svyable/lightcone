const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('docs/libs/field/TailRiskDesk.html','utf8')
const solve=vm.runInNewContext(html.split('<script>')[1].split('</script>')[0]+'\nsolve')
let n=0
for(let a=0;a<=4;a++)for(let b=0;b<=4;b++)for(let c=0;c<=4;c++){
 const caps=[a,b,c],laws=[]
 for(let i=0;i<=a;i++)for(let j=0;j<=b;j++)if(i+j<=4&&4-i-j<=c)laws.push([i,j,4-i-j])
 if(!laws.length)continue
 for(let m=1;m<=4;m++)for(let seed=0;seed<12;seed++){
  let rows=caps.map((z,i)=>({cap:z*25,group:i===1?'wet':'dry',loss:[(seed+i*3)%9,(2*seed+6-i*2)%10,4]}))
  let result=solve(rows,25*m)
  for(let k of ['fine','old']){
   let best=Infinity
   for(let u=0;u<3;u++)for(let v=0;v<3;v++){
    if(k==='old'&&u!==v)continue
    let scores=laws.map(p=>p.flatMap((z,i)=>Array(z).fill(rows[i].loss[i===1?v:u])).sort((a,b)=>b-a).slice(0,m).reduce((a,b)=>a+b,0))
    best=Math.min(best,Math.max(...scores))
   }
   assert.equal(result[k].score,25*best)
   n++
  }
  assert(result.switching>=0&&result.retuning>=0)
 }
}
console.log(n,'robust objectives match full enumeration')
const timing=vm.runInNewContext(html.split('<script id="timingMath">')[1].split('</script>')[0]+'\ntiming')
const demo=timing(50,6,10,0)
assert.deepEqual([demo.best,demo.low,demo.worst],[250,300,300])
const tie=timing(50,10,10,0)
assert.deepEqual([tie.best,tie.low,tie.worst],[250,250,500])
let k=0
for(let m=1;m<=100;m++)for(let d=0;d<=20;d++)for(let h=0;h<=20;h++){
 const w=(d+h)%11, r=timing(m,d,h,w), scores=[]
 for(const p of r.policies){
   const x=[p.a?h:d,p.a?0:d,p.b?2:w,p.b?2:w]
   let left=m, sum=0
   for(const i of [0,1,2,3].sort((i,j)=>x[j]-x[i])){
     const take=Math.min(left,i<2?25:50)
     sum+=take*x[i];left-=take
   }
   assert.equal(sum,p.z)
   const wait=h*(m-Math.max(0,m-50))
   if((p.a?wait<=m*d:wait>=m*d)&&(p.b?w>=2:w<=2))scores.push(sum)
 }
 assert.equal(r.low,Math.min(...scores));assert.equal(r.worst,Math.max(...scores))
 assert(r.best<=r.opt&&r.opt<=r.worst);k++
}
console.log(k,'adaptive cases match greedy tail filling')
const price=vm.runInNewContext(html.split('<script id="priceMath">')[1].split('</script>')[0]+'\nprice')
let cases=0
for(let m=1;m<=100;m++)for(let s=1;s<=99;s++){
 const t=price(m,s,1,1).first
 for(const n of [t-1,t])for(const d of [0,1,20]){
   const v=price(m,s,d,n)
   // Sum the normalized tail using integer units of 1/(100n).
   const paid=Math.min(100,n*m)*100, sure=s*n*m
   assert.equal(v.risk,d&&paid<=sure?1:s/100)
   assert.equal(v.mode==='Strict reversal',!!d&&n===t)
   assert.equal(v.mode==='Local tie',!!d&&paid===sure)
   cases++
 }
}
assert.equal(price(50,1,1,201).ratio,100)
console.log(cases,'price boundary comparisons')
const bayes=vm.runInNewContext(html.split('<script id="bayesMath">')[1].split('</script>')[0]+'\nbayes')
function fill(m,rows){
 let cost=0
 for(const [x,p] of rows.sort((a,b)=>b[0]-a[0])){
   const q=Math.min(p,m)
   cost+=q*x;m-=q
 }
 assert.equal(m,0)
 return cost
}
let bc=0
for(let t=1;t<=100;t++){
 assert.equal(bayes(t,t,t,100).ratio,100/t)
 for(let w of [0,1,19,50,90,100,t])for(let h of [0,1,32,70,100,t])for(let a=0;a<=100;a++){
  const x=bayes(t,w,h,a),safe=fill(100*t,[[a,w*100],[0,(100-w)*100]])
  const risky=fill(100*t,[[100,w*h],[0,w*(100-h)],[0,(100-w)*100]])
  const local=fill(t,[[100,h],[0,100-h]])
  const rest=a*t===local?Math.max(safe,risky):a*t<local?safe:risky
  assert.equal(x.rest,rest/(10000*t))
  assert.equal(x.best,Math.min(safe,risky)/(10000*t))
  assert(rest*t<=100*Math.min(safe,risky))
  assert(rest-Math.min(safe,risky)<=100*t*(100-t))
  bc++
 }
}
console.log(bc,'fixed-prior tail comparisons')
const oddsCase=vm.runInNewContext(html.split('<script id="oddsMath">')[1].split('</script>')[0]+'\noddsCase')
let od=0
for(const t of [1,5,25,50,90,100])for(let k=100;k<=300;k+=5)
for(let d=0;d<=10;d++)for(let r=1;r<=10;r++)for(const discount of [0,1,25]){
 const v=oddsCase(t,k,d,r,discount)
 let q=v.e
 for(let i=0;i<d;i++)q=k*q/(k*q+100*(1-q))
 const premium=Math.min(q,v.tau)/v.tau*(100-discount)/100
 const ratio=d?Math.max(1,premium/v.e):1
 assert(Math.abs(v.ratio-ratio)<1e-12*ratio)
 assert(v.ratio<=v.bound*(1+1e-12))
 assert(v.ratio>=1)
 od++
}
console.log(od,'distortion checks via sequential renormalization')

const pathCase=vm.runInNewContext(html.split('<script id="pathMath">')[1].split('</script>')[0]+'\npathCase')
let pathsChecked=0
for(const t of [1,5,25,50,90,100])for(const M of [1,2,4,17,64])for(const s of [0,10,50,77,100])
for(const r of [1,3,5,9])for(const F of [1,100,1e4,1e8])for(const b of [1,4,16,100,255,1000]){
 const v=pathCase(t,M,s,r,F,b)
 const step=(p,k)=>p*k/(1-p+p*k)
 const q=step(step(v.e,M**(s/100)),M**(1-s/100))
 assert(Math.abs(q-v.at)<1e-12)
 assert(Math.abs(step(v.early,1/F)-v.last)<1e-8)
 assert(v.limited.ratio<=v.cap+1e-9)
 for(const [k,x] of [[M,v.limited],[F,v.late]]){
   const den=10**r
   const buy=BigInt(Math.min(b,den))*BigInt(t)*BigInt(den-1+k)<=100n*BigInt(k)*BigInt(den)
   assert.equal(x.buy,buy)
 }
 pathsChecked++
}
const lateCase=pathCase(25,4,50,5,1e4,100)
assert.equal(lateCase.limited.ratio,1)
assert(Math.abs(lateCase.late.ratio-100)<1e-9)
console.log(pathsChecked,'adaptive spending and terminal correction checks')

const auditTiming=vm.runInNewContext(html.split('<script id="auditMath">')[1].split('</script>')[0]+'\nauditTiming')
function auditThreshold(x,w,t){
 const m=t*w.reduce((a,b)=>a+b,0)
 return Math.min(...x.map(z=>z*m+100*x.reduce((a,v,i)=>a+w[i]*Math.max(v-z,0),0)))
}
let schedules=0
for(let j=0;j<400;j++){
 const args=[1+j%100,1+(j*7)%100,j*31%101,j*19%101,1+j%10,1+j*7%10,j*13%101,j*17%101,j*29%101]
 let prior=Infinity
 for(let k=0;k<=3;k++){
   const v=auditTiming(...args,k),oracle=auditTiming(...args,k,auditThreshold)
   assert.deepEqual(v.plans,oracle.plans)
   assert(v.best.risk>=v.optimal&&v.best.risk<=prior)
   prior=v.best.risk
   assert.equal(v.plans.length,[1,6,13,16][k])
   schedules+=v.plans.length
 }
}
for(const [a,n,s,k,cost,mask] of [[42,20,40,1,5.5,12],[42,25,55,1,28.5,1],[28,25,55,1,28,0],[28,25,55,2,5.5,9]]){
 const x=auditTiming(25,25,2,9,5,3,a,n,s,k)
 assert.equal(x.best.risk/x.unit,cost);assert.equal(x.best.mask,mask)
}
console.log(schedules,'audit schedules compared with a threshold sweep')
