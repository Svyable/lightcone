import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {filter} from './milestones.mjs';
const d=JSON.parse(readFileSync(new URL('./milestones.json',import.meta.url),'utf8'));
const states=['merged','verified-draft','scoped-verification','live','published'];
test('distinct dated source-linked milestones',()=>{
  assert.equal(d.schemaVersion,1);
  assert.equal(new Set(d.records.map(x=>x.id)).size,d.records.length);
  for(const r of d.records){
    assert(/^https:\/\//.test(r.source));
    assert(/^[0-9a-f]{40}$/.test(r.head));
    assert(states.includes(r.state));
    assert(/^\d{4}-\d{2}-\d{2}$/.test(r.date));
    if(r.ci!==null)assert(/^https:\/\//.test(r.ci));
  }
  for(const id of ['M-AGRI-MATCH','M-WAVE-OVERLAP','M-ENERGY-LEDGER','M-TOKENLIB-POSITIONAL']){
    const row=d.records.find(x=>x.id===id);assert(row);assert.equal(row.state,'merged');
  }
});
test('filter selects current live ledger without hardcoded historical counts',()=>{
  const tokens=d.records.filter(x=>x.library==='TokenLib');
  assert(tokens.length>0);
  assert.deepEqual(filter(d.records,{lib:'TokenLib'}),tokens);
  for(const state of states)assert.deepEqual(filter(d.records,{state}),d.records.filter(x=>x.state===state));
  assert.equal(filter(d.records,{search:'unfindableword'}).length,0);
});
test('scope filter intersects correctly even when a live stage currently has zero records',()=>{
  const fixture=[{library:'Alpha',state:'scoped-verification',title:'Leaf',detail:'candidate',kind:'proof'},
    {library:'Beta',state:'merged',title:'Leaf',detail:'landed',kind:'proof'},
    {library:'Alpha',state:'merged',title:'Root',detail:'landed',kind:'proof'}];
  assert.deepEqual(filter(fixture,{lib:'Alpha',state:'scoped-verification',search:'leaf'}),[fixture[0]]);
  assert.deepEqual(filter(fixture,{lib:'Beta',state:'scoped-verification'}),[]);
});
