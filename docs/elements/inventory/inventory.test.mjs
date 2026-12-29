import assert from "node:assert/strict";
import {test} from "node:test";
import {readFileSync} from "node:fs";
import {validateCatalog, filterElements, summarize, summarizeResearch, summarizeInfrastructure, sourceUrl, receiptUrl} from "./inventory.mjs";
const data = JSON.parse(readFileSync(new URL("./catalog.json", import.meta.url),"utf8"));
const changed = (mutate) => { const d=structuredClone(data); mutate(d); return d; };
const firstNative = d=>d.elements.find(e=>e.kind==="definition" && e.receipt);
const firstProof = d=>d.elements.find(e=>e.status==="named-theorem");

test("six pinned shelves, 300 seed definitions, proposed labels and theorem receipts are distinct",()=>{
  assert.equal(validateCatalog(data),data);
  assert.deepEqual(data.libraries.map(x=>x.id),["MEL","AgriLib","EnergyLib","WaveLib","TokenLib","LibLib"]);
  assert.deepEqual(summarize(data),{rows:501,seeds:300,proposedLabels:100,definitions:326,
    theorems:38,nativeSourceOnly:14,editorial:20,proposed:103});
  for(const lib of ["AgriLib","EnergyLib","WaveLib"]){
    const rows=data.elements.filter(e=>e.library===lib&&e.task);
    assert.equal(rows.length,100);
    assert.ok(rows.every(e=>e.kind==="definition"&&e.status==="named-definition"&&e.task.status==="open"));
  }
  assert.equal(data.elements.filter(e=>e.library==="MEL"&&e.kind==="editorial").length,23);
  assert.equal(data.elements.filter(e=>e.library==="TokenLib"&&e.kind==="semantic-label").length,100);
  assert.ok(data.elements.filter(e=>e.kind==="semantic-label").every(e=>e.source===null&&e.receipt===null));
});
test("duplicate element and native declaration identities are rejected",()=>{
  assert.throws(()=>validateCatalog(changed(d=>d.elements.push({...d.elements[0]}))),/Duplicate.*element ID/);
  assert.throws(()=>validateCatalog(changed(d=>d.elements.push({...firstNative(d),id:"AgriLib:duplicate"}))),/Duplicate native declaration/);
});
test("stale pins never satisfy a different artifact's receipt",()=>{
  assert.throws(()=>validateCatalog(changed(d=>{firstNative(d).source.revision="a".repeat(40)})),/Stale.*source pin/);
  assert.throws(()=>validateCatalog(changed(d=>{const e=firstProof(d);d.receipts.find(r=>r.id===e.receipt).files[e.source.path]="b".repeat(40)})),/Stale.*receipt/);
  assert.throws(()=>validateCatalog(changed(d=>{const e=firstProof(d);d.receipts.find(r=>r.id===e.receipt).names=["Unrelated.theorem"]})),/unnamed proof receipt/);
  const prefix=data.elements.find(e=>e.source?.declaration==="EnergyLib.Storage.minimum_capacity_attained");
  assert.equal(prefix.status,"source-only"); assert.equal(prefix.receipt,null);
});
test("false proof labels, unsupported task closure, and failed runs are rejected",()=>{
  assert.throws(()=>validateCatalog(changed(d=>{firstNative(d).status="named-theorem"})),/Unsupported evidence claim/);
  assert.throws(()=>validateCatalog(changed(d=>{firstNative(d).task.status="done"})),/Seed definition cannot close/);
  assert.throws(()=>validateCatalog(changed(d=>{d.elements.find(e=>e.kind==="semantic-label").receipt=d.receipts[0].id})),/cannot inherit a proof receipt/);
  assert.throws(()=>validateCatalog(changed(d=>{d.receipts[0].status="failure"})),/Unverified.*receipt/);
  assert.throws(()=>validateCatalog(changed(d=>{d.receipts[0].proofRevision="c".repeat(40)})),/source-equivalent/);
});
test("library, status, kind, family and multi-term search filters compose",()=>{
  const seed=filterElements(data,{library:"AgriLib",query:"bulkDensity",status:"named-definition",kind:"definition"});
  assert.equal(seed.length,1); assert.equal(seed[0].task.id,"A001");
  assert.equal(filterElements(data,{library:"TokenLib",kind:"semantic-label",status:"proposed"}).length,100);
  const theorem=filterElements(data,{library:"TokenLib",query:"finiteWeight_perm",status:"named-theorem"});
  assert.equal(theorem.length,1); assert.equal(theorem[0].source.declaration,"TokenLib.finiteWeight_perm");
  assert.equal(filterElements(data,{library:"TokenLib",query:"finiteWeight_perm",status:"proposed"}).length,0);
  assert.ok(filterElements(data,{library:"WaveLib",family:"Sampling & finite signals"}).every(e=>e.family==="Sampling & finite signals"));
  assert.ok(filterElements(data,{featured:true}).length<data.elements.length);
  assert.equal(filterElements(data,{query:"no-such-native-thing-98765"}).length,0);
});
test("source URLs are immutable and receipts point to their own workflow",()=>{
  const row=filterElements(data,{library:"TokenLib",query:"finiteWeight_perm",status:"named-theorem"})[0];
  const lib=data.libraries.find(l=>l.id===row.library), r=data.receipts.find(x=>x.id===row.receipt);
  assert.equal(sourceUrl(lib,row),"https://github.com/Svyable/TokenLib/blob/"+lib.revision+
    "/TokenLib/Semantics/OrderInvariant.lean#L"+row.source.line);
  assert.match(receiptUrl(lib,r),/\/actions\/runs\/52422780165\/job\/162162621630$/);
  assert.notEqual(r.proofRevision,lib.revision);
});

test("ConsumerLock merged source and exact proof receipt are separate, synthetic fixture excluded",()=>{
 const rows=data.elements.filter(e=>e.receipt==="liblib-consumer-lock");
 assert.equal(rows.length,23);assert.equal(rows.filter(e=>e.kind==="theorem").length,12);
 assert.ok(rows.every(e=>e.source.revision==="19b85658b073a6f99905844583985d642839d965"&&!e.source.declaration.startsWith("LibLibTest")));
 const r=data.receipts.find(x=>x.id==="liblib-consumer-lock");
 assert.equal(r.proofRevision,"2a0acc7af76a6d900ff01e1e7e1c757cf9cf9008");assert.equal(r.names.length,107);
 assert.match(r.note,/compiled dependency export unavailable/);
});

test("research tallies exclude LibLib infrastructure",()=>{
 assert.deepEqual(summarizeResearch(data),{rows:464,seeds:300,proposedLabels:100,definitions:307,theorems:20,nativeSourceOnly:14,editorial:20,proposed:103});
 assert.deepEqual(summarizeInfrastructure(data),{rows:37,seeds:0,proposedLabels:0,definitions:19,theorems:18,nativeSourceOnly:0,editorial:0,proposed:0});
 assert.throws(()=>validateCatalog(changed(d=>d.libraries.find(l=>l.id==="LibLib").role="research")),/Invalid inventory role/);
});
