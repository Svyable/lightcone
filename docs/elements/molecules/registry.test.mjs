import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {validateIndex,filterRows,summarize} from "./registry.mjs";
const data=JSON.parse(readFileSync(new URL("./molecules.json",import.meta.url),"utf8"));
test("stable IDs, pinned evidence, verified and proposed distinctions",()=>{assert.equal(validateIndex(data),data);assert.deepEqual(data.rows.map(r=>r.id),Array.from({length:100},(_,i)=>i+1));assert.equal(data.rows[43].status,"local-unpublished");assert.equal(data.rows[43].evidence,null);assert.equal(data.rows[58].status,"local-verified");assert.equal(data.rows[58].evidence.revision,"cdbbadef4a772f5d987be1c4f10bb54fed2da311");});
test("counts computed from input status",()=>{const c=summarize(data.rows);assert.equal(c.total,100);assert.equal(c.total,c.verified+c.proposed);assert.equal(c.verified,c.hosted+c.local);assert.equal(c.pinned,data.rows.filter(r=>r.evidence?.commit).length);assert.equal(summarize(data.rows.slice(0,1)).verified,1);});
test("search by numeric identifier, title, claim and pin; filters combine",()=>{assert.equal(filterRows(data.rows,{query:"#39"})[0].title,"Pigou × Leontief");assert.equal(filterRows(data.rows,{query:"#100"})[0].status,"proposed");const counts=summarize(data.rows);assert.equal(filterRows(data.rows,{status:"verified"}).length,counts.verified);assert.equal(filterRows(data.rows,{status:"proposed"}).length,counts.proposed);assert.equal(filterRows(data.rows,{receipt:"public"}).length,counts.pinned);assert.equal(filterRows(data.rows,{status:"local-unpublished",receipt:"public"}).length,0);assert.equal(filterRows(data.rows,{query:"holmstrom"})[0].id,58);assert.equal(filterRows(data.rows,{query:"cdbbadef4a"}).length,1);assert.ok(filterRows(data.rows,{receipt:"receipt"}).length>=18);assert.equal(filterRows(data.rows,{query:"no such title"}).length,0)});
test("reject forged proof on proposed, duplicate IDs, unpinned links and hosted claim on local",()=>{const mutate=fn=>{const copy=structuredClone(data);fn(copy.rows);assert.throws(()=>validateIndex(copy))};mutate(r=>{const proposed=r.find(x=>x.status==="proposed")??r[0];Object.assign(proposed,{status:"proposed",evidence:null,result:"fake"})});mutate(r=>r[1].id=1);mutate(r=>r[0].evidence.source="https://github.com/Svyable/matheconlib/blob/main/README.md");mutate(r=>r[6].evidence.hostedRun=r[0].evidence.hostedRun);mutate(r=>r[43].evidence=r[0].evidence);mutate(r=>r[32].evidence.hostedRun="https://github.com/matheconlib/matheconlib/actions/runs/not-a-run");mutate(r=>r[32].evidence.hostedRun="https://github.com/unrelated/repo/actions/runs/52321346094");mutate(r=>r[96].evidence.hostedRun="https://github.com/Svyable/AgriLib/actions/runs/52769622314");mutate(r=>r[93].evidence.hostedRun="https://github.com/Svyable/EnergyLib/actions/runs/52858141576");});

import {validateLedger,dispositionCounts,filterDisposition} from "./upstream.mjs";
const ledger=JSON.parse(readFileSync(new URL("./upstream.json",import.meta.url),"utf8"));
test("reconciled 74 molecules and independent upstream disposition",()=>{
 assert.equal(validateLedger(ledger,data),ledger);
 const c=summarize(data.rows);assert.deepEqual(c,{total:100,verified:74,hosted:50,local:24,pinned:73,proposed:26});
 assert.deepEqual(dispositionCounts(ledger,data),{draft:13,open:1,merged:1,unclassified:59,proposed:26});
 const row97=data.rows.find(r=>r.id===97);assert.equal(row97.status,"hosted-verified");assert.equal(row97.evidence.repo,"Svyable/EnergyLib");assert.equal(row97.evidence.revision,"f48af87d42954e8ae323f9f88b26deb99b2ac19f");assert.match(row97.evidence.hostedRun,/52769622314\/job\/163330766854/);assert.match(row97.evidence.scope,/52771510350\/job\/163337179718/);assert.match(row97.evidence.scope,/350a60ca50e5f28f2d2984e31fb5f603818378ab/);assert.equal(ledger.rows.some(r=>r.id===97),false);assert.equal(data.rows.find(r=>r.id===94).status,"hosted-verified");
 const row94=data.rows.find(r=>r.id===94);assert.equal(row94.evidence.repo,"Svyable/AgriLib");assert.equal(row94.evidence.revision,"6bf2460d698580256cadddd6091fe6d62b2424c0");assert.match(row94.evidence.hostedRun,/52858141576\/job\/163632549210/);assert.match(row94.evidence.scope,/six named standard-only audits, independent fresh replays/);assert.equal(ledger.rows.some(r=>r.id===94),false);
 const row34=data.rows.find(r=>r.id===34);assert.equal(row34.status,"hosted-verified");assert.equal(row34.evidence.revision,"d38b3d5508c693600d4aeaa3bb0eb9858dc0e1d9");assert.match(row34.evidence.hostedRun,/52851709690\/job\/163610720255/);assert.match(row34.evidence.scope,/independent fresh replays/);const match34=ledger.rows.find(r=>r.id===34);assert.equal(match34.number,2051);assert.equal(match34.status,"draft");assert.equal(match34.revision,"d497e76aa7e9c7168985c035af4863496f583934");assert.equal(match34.sourceBlob,"6161c7025d54e6d273a4244e7a85d29ee6674e05");assert.equal(match34.sourceBlob,match34.auditedBlob);
 const row25=data.rows.find(r=>r.id===25);assert.match(row25.evidence.hostedRun,/52845628197/);assert.equal(ledger.rows.find(r=>r.id===25).number,2050);assert.equal(ledger.rows.find(r=>r.id===13).number,2049);
 const row11=data.rows.find(r=>r.id===11);assert.match(row11.evidence.hostedRun,/52841971242/);assert.equal(ledger.rows.some(r=>r.id===11),false);
 assert.match(data.rows.find(r=>r.id===69).evidence.hostedRun,/52838983699/);assert.match(data.rows.find(r=>r.id===4).evidence.hostedRun,/52842633755/);
 const row8=data.rows.find(r=>r.id===8);assert.match(row8.evidence.hostedRun,/matheconlib\/matheconlib\/actions\/runs\/52209698042/);assert.match(row8.evidence.scope,/not independently rerun/);
 const row33=data.rows.find(r=>r.id===33);assert.match(row33.evidence.hostedRun,/matheconlib\/matheconlib\/actions\/runs\/52321346094/);assert.match(row33.evidence.scope,/not independently rerun/);
 const row21=data.rows.find(r=>r.id===21);assert.match(row21.evidence.hostedRun,/52838217562/);assert.match(row21.evidence.scope,/increasing differences at every actual iterate/);assert.equal(ledger.rows.some(r=>r.id===21),false);
 const row=data.rows.find(r=>r.id===71);assert.match(row.evidence.hostedRun,/52451325801/);
 assert.deepEqual(filterDisposition(ledger.rows,{status:"draft",match:"adapted-source"}).map(r=>r.id),[46,81]);
 assert.deepEqual(filterDisposition(ledger.rows,{status:"merged"}).map(r=>r.id),[23]);
});
test("disposition ledger fails closed on proposed, duplicate, wrong source, and ambiguous match",()=>{
 for(const mutate of [
  r=>r[0].id=100,r=>r[1].id=r[0].id,r=>r[0].source=r[0].source.replace(r[0].revision,"main"),r=>r[0].match="adapted-source",r=>r.find(x=>x.status==="merged").mergedAt=null,r=>r[0].pr="https://example.com/"
 ]){const copy=structuredClone(ledger);mutate(copy.rows);assert.throws(()=>validateLedger(copy,data));}
});
