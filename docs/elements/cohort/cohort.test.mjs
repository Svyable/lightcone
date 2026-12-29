import {test} from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import {createHash} from "node:crypto";import {validate,counts,select,sourceUrl,researchRows,infrastructureRows} from "./cohort.mjs";
const d=JSON.parse(readFileSync(new URL("cohort.json",import.meta.url))),raw=readFileSync(new URL("../inventory/catalog.json",import.meta.url)),c=JSON.parse(raw);
test("exact native inventory and distinct owner counts",()=>{assert.equal(createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex"),d.inventory.blob);assert.equal(validate(d,c),true);assert.deepEqual(counts(d),{AgriLib:{candidates:14,references:3},EnergyLib:{candidates:14,references:2},WaveLib:{candidates:14,references:2},TokenLib:{candidates:6,references:1},LibLib:{candidates:6,references:1}});assert.equal(select(d,c,{top:true}).length,25);assert.equal(d.rows.filter(r=>r.state==="candidate").length,54)});
test("single owner even when cross-tagged",()=>{const xs=select(d,c,{query:"pump capacity",tag:"EnergyLib"});assert.equal(xs.length,1);assert.equal(xs[0].owner,"AgriLib");assert.equal(select(d,c,{owner:"EnergyLib",query:"pump capacity"}).length,0);assert.match(sourceUrl(c,xs[0].atoms[0]),/github\.com\/Svyable\/AgriLib\/blob\/[a-f0-9]{40}\//i)});
test("fails duplicate identity, proposed atom, false proof, stale/draft receipts, missing rank",()=>{for(const edit of [x=>x.rows.push(x.rows[0]),x=>x.rows[0].atoms[0]="TokenLib:T001",x=>x.rows[0].verified=true,x=>x.rows.find(r=>r.state==="existing-draft").existing.head="main",x=>x.rows.find(r=>r.state==="existing-draft").existing.checks[0].conclusion="failure",x=>x.rows[0].rank=null,x=>x.rows[0].tags.push(x.rows[0].owner),x=>x.rows[0].boundary=""]){const x=structuredClone(d);edit(x);assert.throws(()=>validate(x,c))}});

test("proof progress is separately filtered and must name exact verified theorem receipts",()=>{
 assert.equal(select(d,c,{progress:"partial"}).length,7);
 assert.equal(select(d,c,{progress:"verified"}).length,3);
 assert.equal(select(d,c,{progress:"unstarted"}).length,44);
 const row=d.rows.find(r=>r.id==="LibLib:bundle-edge-coverage");assert.equal(row.progress.pilot.status,"blocked");
 for(const edit of [x=>x.progress.evidence=["LibLib:LibLib.ArtifactId"],x=>x.progress.evidence=[],x=>x.progress.status="verified",x=>x.progress.pilot.status="verified"]){const z=structuredClone(d);edit(z.rows.find(r=>r.id===row.id));assert.throws(()=>validate(z,c))}
 const z=structuredClone(c);z.receipts.find(r=>r.id==="liblib-consumer-lock").files["LibLib/ConsumerLock.lean"]="a".repeat(40);assert.throws(()=>validate(d,z),/exact named theorem receipt/);
});

test("LibLib backlog does not count toward the research-molecule goal",()=>{
 assert.equal(researchRows(d).filter(r=>r.state==="candidate").length,48);
 assert.equal(researchRows(d).filter(r=>r.rank!==null).length,20);
 assert.equal(infrastructureRows(d).filter(r=>r.state==="candidate").length,6);
 assert.equal(infrastructureRows(d).filter(r=>r.progress?.status==="partial").length,3);
 assert.equal(d.targetPerResearchLibrary,100);assert.ok(!d.researchOwners.includes("LibLib"));
 const z=structuredClone(d);z.researchOwners.push("LibLib");assert.throws(()=>validate(z,c));
});

test("only exact scoped target closures count on research track",()=>{
 const v=select(d,c,{progress:"verified"}); assert.deepEqual(v.map(x=>x.id).sort(),["EnergyLib:heat-pump-storage","TokenLib:interaction-null-role","TokenLib:set-positional-seam"]);
 assert.equal(researchRows(d).filter(r=>r.progress?.status==="partial").length,4);
 assert.equal(researchRows(d).filter(r=>r.progress?.status==="verified").length,3);
 const carbon=d.rows.find(r=>r.id==="EnergyLib:emission-storage");
 assert.equal(carbon.progress.status,"partial");assert.match(carbon.progress.remaining,/joint strict/);
 const sparse=d.rows.find(r=>r.id==="TokenLib:interaction-reconstruction-audit");assert.match(sparse.progress.remaining,/omitted-tail/);
});
