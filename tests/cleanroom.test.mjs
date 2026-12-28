import assert from 'node:assert/strict';
import {test} from 'node:test';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import Ajv2020 from 'ajv/dist/2020.js';
import {validateLedger,sliceLedger,claimLabel} from '../model.mjs';

const repository=new URL('../',import.meta.url);
const root=new URL('docs/',repository);
const sourcePath=new URL('data/ledger.json',repository);
const prefix='/lightcone/';
const mime={'.html':'text/html','.json':'application/json','.md':'text/plain','.ts':'text/plain'};

test('clean-room agent discovers protocol from static subpath, builds independent owner ledger',async()=>{
 const original=await readFile(sourcePath);
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://localhost');
   if(!url.pathname.startsWith(prefix))throw Error('Wrong project subpath');
   const tail=decodeURIComponent(url.pathname.slice(prefix.length))||'index.html';
   if(tail.includes('..')||tail.startsWith('/'))throw Error('Invalid path');
   const file=new URL(tail,root);
   if(!file.href.startsWith(root.href))throw Error('Outside repository');
   const data=await readFile(file);
   res.writeHead(200,{'Content-Type':mime[file.pathname.slice(file.pathname.lastIndexOf('.'))]||'text/plain'});res.end(data);
  }catch{res.writeHead(404);res.end('not found')}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
   const landing='http://127.0.0.1:'+server.address().port+prefix;
   const get=async url=>{const r=await fetch(url);assert.equal(r.ok,true,url);return r};
   // No JS execution, no repo path guesses: only the literal landing-page anchor.
   const html=await (await get(landing)).text();
   const match=html.match(/<a\b[^>]*href="([^"]+)"[^>]*>Agent manifest \(JSON\)<\/a>/);
   assert.ok(match,'Agent manifest anchor discoverable in plain HTML');
   const manifestURL=new URL(match[1],landing);
   assert.equal(manifestURL.pathname,prefix+'lightcone.json');
   const manifest=await (await get(manifestURL)).json();
   assert.equal(manifest.protocol,'lightcone');assert.equal(manifest.schemaVersion,'1.0.0');
   const resolve=k=>{const u=new URL(manifest[k],manifestURL);assert.ok(u.pathname.startsWith(prefix));return u};
   const [schema,starter,initial,guide,types]=await Promise.all([
    get(resolve('schema')).then(r=>r.json()),get(resolve('starter')).then(r=>r.json()),get(resolve('ledger')).then(r=>r.json()),
    get(resolve('guide')).then(r=>r.text()),get(resolve('types')).then(r=>r.text())
   ]);
   assert.match(guide,/GitHub Contents API/);assert.match(types,/interface Ledger/);
   const validate=new Ajv2020({strict:true}).compile(schema);
   assert.equal(validate(starter),true,JSON.stringify(validate.errors));
   assert.equal(validate(initial),true,JSON.stringify(validate.errors));
   assert.equal(validateLedger(starter),starter);
   assert.equal(validateLedger(initial),initial);
   assert.equal(starter.nodes.length,0);
   // Deliberately synthetic clean-room test. Nothing here is a published theorem or real receipt.
   // Both nodes use the same SHA to test that verification cannot leak from one claim to another.
   const second=structuredClone(starter), head='a'.repeat(40),at='2026-12-27T01:00:00Z';
   second.owner='Example Test Owner';second.title='Independent miniature';second.description='Synthetic clean-room test only';second.snapshotAt=at;
   const node=(id,title)=>({id,kind:'theorem',title,summary:title,statement:'Synthetic test statement '+id,scope:'Synthetic test scope; not a mathematical claim',repository:'example/test',sourcePath:'Test.lean',declaration:'Test.'+id,pr:null});
   second.nodes=[node('first','Verified synthetic claim'),node('second','Unverified synthetic claim')];
   const ev=(id,kind,success=false)=>({id,kind,url:'https://example.invalid/'+id,at,head,detail:'Synthetic fixture '+id,...(success?{result:'success'}:{})});
   second.evidence=[ev('source-first','source'),ev('source-second','source'),ev('focused-first','focused_ci',true),ev('replay-first','replay',true),ev('axioms-first','axiom_audit',true)];
   second.events=[
    {id:'first-introduced',node:'first',kind:'introduced',at,head,evidence:['source-first'],note:'Synthetic introduction'},
    {id:'second-introduced',node:'second',kind:'introduced',at,head,evidence:['source-second'],note:'Synthetic introduction at same commit'},
    {id:'first-verified',node:'first',kind:'kernel_verified',at,head,evidence:['source-first','focused-first','replay-first','axioms-first'],note:'Synthetic first-node proof receipt'}
   ];
   assert.equal(validate(second),true,JSON.stringify(validate.errors));
   assert.equal(validateLedger(second),second);
   const s=sliceLedger(second);
   assert.equal(s.nodes.length,2);
   assert.equal(s.nodes.filter(n=>n.state.verified).length,1);
   assert.equal(claimLabel(s.nodes.find(n=>n.id==='first')),'VERIFIED THEOREM');
   assert.equal(claimLabel(s.nodes.find(n=>n.id==='second')),'CLAIM · UNVERIFIED');
   assert.notEqual(second.owner,initial.owner);
   assert.equal(sliceLedger(initial).nodes.filter(n=>n.state.verified).length,5);
   assert.deepEqual(await readFile(sourcePath),original,'Sven fixture bytes remain unchanged');
   console.log('NON_JS_AGENT_DISCOVERY_PASS · one verified / one unverified independent owner; original fixture unchanged');
 }finally{await new Promise(resolve=>server.close(resolve))}
});
