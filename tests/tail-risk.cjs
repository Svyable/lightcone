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
