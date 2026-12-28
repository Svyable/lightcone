import assert from "node:assert/strict";
import fs from "node:fs";
import { prepare, simulate, policies } from "./engine.mjs";
const data=JSON.parse(fs.readFileSync(new URL("./sample.json",import.meta.url),"utf8"));
const shared=data.scenarios.find(s=>s.id==="shared"),flat=data.scenarios.find(s=>s.id==="flat");
const graph=prepare(shared);
assert.equal(graph.reach.get("A").size,6);
assert.equal(graph.reach.get("B").size,4);
for(const scenario of data.scenarios){
  const g=prepare(scenario);
  for(const p of policies) for(let b=0;b<=30;b++){
    const r=simulate(scenario,p.id,b), accepted=new Set();
    for(const event of r.log){
      const a=g.byId.get(event.artifact);
      if(event.type==="approved"){
        assert(!accepted.has(a.id));
        assert(a.requires.every(d=>accepted.has(d)));
        accepted.add(a.id);
      }else if(event.type==="blocked"){
        assert(event.missing.length>0);
        assert.deepEqual(event.missing,a.requires.filter(d=>!accepted.has(d)));
      }else assert(accepted.has(a.id));
    }
    assert.equal(r.accepted,accepted.size);
    assert.equal(r.accepted+r.blocked+r.duplicates+r.unused,b);
    assert.equal(r.log.length,b-r.unused);
    assert.deepEqual(r.approved,[...accepted]);
    if(p.id!=="fifo"){
      assert.equal(r.blocked+r.duplicates,0);
      assert.equal(r.accepted,Math.min(b,g.artifacts.length));
    }
  }
}
assert.equal(simulate(shared,"fifo",8).accepted,0);
assert.equal(simulate(shared,"breadth",8).accepted,8);
assert.equal(simulate(shared,"reach",8).accepted,8);
assert.deepEqual(simulate(shared,"reach",1).approved,["A"]);
assert.equal(simulate(shared,"breadth",8).usableLeaves,1);
assert.equal(simulate(shared,"reach",8).usableLeaves,0);
assert.equal(simulate(shared,"reach",8).reuseLinks,6);
assert.deepEqual(simulate(flat,"breadth",6),{...simulate(flat,"reach",6),policy:"breadth"});
assert.equal(simulate(shared,"reach",30).unused,18);
assert.equal(simulate(shared,"fifo",100).accepted,12);
assert.throws(()=>simulate(shared,"unknown",0),/Unknown policy/);
assert.throws(()=>simulate(shared,"fifo",-1),/Invalid budget/);
assert.throws(()=>prepare({...shared,artifacts:shared.artifacts.map(a=>a.id==="A"?{...a,requires:["L"]}:a)}),/cycle/);
assert.throws(()=>prepare({...shared,artifacts:shared.artifacts.map(a=>a.id==="A"?{...a,requires:["missing"]}:a)}),/prerequisites/);
// Diamond-like merger: H and L descend from both A and B, counted once per root.
assert(graph.reach.get("A").has("H")&&graph.reach.get("B").has("H"));
assert.equal(data.realCase.roots.reduce((s,r)=>s+r.distinct,0),30);
assert.equal(data.realCase.distinctUnion,27);
console.log("186 policy/budget traces and malformed-graph controls passed.");
console.log("Shared graph at 8 slots:",policies.map(p=>{
  const {policy,accepted,usableLeaves,reuseLinks,blocked,duplicates}=simulate(shared,p.id,8);
  return {policy,accepted,usableLeaves,reuseLinks,blocked,duplicates};
}));
