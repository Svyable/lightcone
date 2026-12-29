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
