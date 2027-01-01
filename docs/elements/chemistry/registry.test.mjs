// SPDX-License-Identifier: 0BSD
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateIndex,summarize,filterRows} from './registry.mjs';
const data=JSON.parse(readFileSync(new URL('chemistry.json',import.meta.url),'utf8'));
test('four cohorts use stable distinct IDs and exact source and proof receipts',()=>{
  assert.equal(validateIndex(data),data);
  assert.deepEqual(data.rows.map(r=>r.id),Array.from({length:100},(_,i)=>'CHEM-'+String(i+1).padStart(3,'0')));
  assert.deepEqual(summarize(data.rows),{total:100,verified:7,held:0,written:1,proposed:92});
  assert.equal(data.calibrationQueue.length,12);
  assert.equal(data.calibrationQueue[0],'CHEM-004');
  assert.equal(data.rows.filter(r=>r.proof).length,7);
  assert.ok(data.rows.slice(25).every(r=>r.status==='proposed'&&r.proof===null));
  assert.equal(new Set(data.rows.map(r=>r.title)).size,100);
  for(const group of data.groups) assert.equal(data.rows.slice(50).filter(r=>r.group===group).length,10);
  assert.ok(data.rows.slice(50).every(r=>r.sources[0].repo==='FormalChem/FormalChem'&&r.proof===null));
  assert.deepEqual(data.calibrationQueue.slice(-2),['CHEM-026','CHEM-041']);
  assert.ok(data.rows.find(r=>r.id==='CHEM-014').proof.adoption.includes('not submitted'));
});
test('exact ID, search, status, family and priority selection stay separate',()=>{
  assert.deepEqual(filterRows(data.rows,{query:'#6'}).map(r=>r.id),['CHEM-006']);
  assert.deepEqual(filterRows(data.rows,{query:'chem-006'}).map(r=>r.id),['CHEM-006']);
  assert.equal(filterRows(data.rows,{query:'nonsense_ambiguous'}).length,0);
  assert.equal(filterRows(data.rows,{status:'verified'}).length,7);
  assert.equal(filterRows(data.rows,{group:data.groups[0]}).length,18);
  assert.equal(filterRows(data.rows,{queue:true,calibrationQueue:data.calibrationQueue}).length,12);
  assert.deepEqual(filterRows(data.rows,{query:'CHEM-026'}).map(r=>r.id),['CHEM-026']);
  assert.ok(filterRows(data.rows,{query:'Hatta'}).some(r=>r.id==='CHEM-015'));
});
test('duplicate proofs, unverified proof assertions and unpinned atoms fail closed',()=>{
  const bad=mutate=>{const copy=structuredClone(data);mutate(copy);return copy};
  assert.throws(()=>validateIndex(bad(c=>c.rows[1].id=c.rows[0].id)),/duplicate/);
  assert.throws(()=>validateIndex(bad(c=>c.rows[2].proof=c.rows[0].proof)),/Unverified/);
  assert.throws(()=>validateIndex(bad(c=>c.rows[0].proof.run=null)),/receipt/);
  assert.throws(()=>validateIndex(bad(c=>c.rows[2].sources[0].revision='main')),/source pin/);
  assert.throws(()=>validateIndex(bad(c=>c.rows[10].proof=c.rows[0].proof)),/Duplicate verified/);
});
