// Opt-in read-only verification against public immutable GitHub source pins.
// No token, no writes, no live-main refresh. The normal CI is offline.
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {validateCatalog} from "../docs/elements/inventory/inventory.mjs";
if(!process.argv.includes("--network")) throw Error("Explicit --network required for the public pin recheck");
const data=validateCatalog(JSON.parse(await readFile(new URL("../docs/elements/inventory/catalog.json",import.meta.url),"utf8")));
const libs=new Map(data.libraries.map(x=>[x.id,x]));
const files=new Map();
const key=(repo,revision,path)=>repo+"@"+revision+":"+path;
function add(repo,revision,path,blob){
  const k=key(repo,revision,path), previous=files.get(k);
  if(previous) assert.equal(previous.blob,blob,"Conflicting immutable pin "+k);
  else files.set(k,{repo,revision,path,blob});
}
for(const l of data.libraries){
  for(const [path,blob] of Object.entries(l.files)) add(l.repository,l.revision,path,blob);
  for(const s of l.sourceSnapshots??[]) for(const [path,blob] of Object.entries(s.files)) add(l.repository,s.revision,path,blob);
  if(l.editorialProvenance){const p=l.editorialProvenance;add(p.repository,p.revision,p.path,p.blob);}
}
for(const r of data.receipts){
  const l=libs.get(r.library);
  for(const [path,blob] of Object.entries(r.files)) add(l.repository,r.proofRevision,path,blob);
  for(const m of r.manifests) add(l.repository,m.revision,m.path,m.blob);
  add(l.repository,r.proofRevision,"lean-toolchain",r.dependencies.toolchainBlob);
  add(l.repository,r.proofRevision,r.dependencies.lakefilePath,r.dependencies.lakefileBlob);
  if(r.dependencies.manifestBlob) add(l.repository,r.proofRevision,"lake-manifest.json",r.dependencies.manifestBlob);
}
const fetched=new Map(),queue=[...files.values()];
async function worker(){
  while(queue.length){
    const p=queue.shift();
    const url="https://raw.githubusercontent.com/"+p.repo+"/"+p.revision+"/"+p.path;
    const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
    assert.ok(response.ok,"Pinned source unavailable: "+url+" HTTP "+response.status);
    const bytes=Buffer.from(await response.arrayBuffer());
    const blob=createHash("sha1").update(Buffer.from("blob "+bytes.length+"\0")).update(bytes).digest("hex");
    assert.equal(blob,p.blob,"Git blob mismatch: "+url);
    fetched.set(key(p.repo,p.revision,p.path),bytes.toString("utf8"));
  }
}
await Promise.all(Array.from({length:5},worker));
for(const e of data.elements){
  const l=libs.get(e.library);
  if(e.source){
    const s=e.source, text=fetched.get(key(l.repository,s.revision,s.path));
    assert.equal(text.split(/\r?\n/)[s.line-1].trim(),s.header,"Stale source line: "+e.id);
  }
  if(e.task){
    const native=JSON.parse(fetched.get(key(l.repository,l.revision,l.manifest.path)));
    const t=native.tasks.find(x=>x.id===e.task.id);
    assert.ok(t,"Task missing: "+e.id);
    assert.equal(t.declaration,e.source.declaration);
    assert.equal(t.module,e.source.module);
    assert.equal(t.description,e.purpose);
    assert.equal(t.statement,e.task.statement);
    assert.equal(t.status,e.task.status);
  }
  if(e.proposal){
    const native=JSON.parse(fetched.get(key(l.repository,l.revision,l.manifest.path)));
    const t=native.entries.find(x=>x.id===e.proposal.id);
    assert.ok(t,"Semantic label missing: "+e.id);
    assert.equal(t.definition,e.purpose);
    assert.equal(t.status,e.proposal.status);
    assert.equal(t.falsifier,e.proposal.falsifier);
  }
}
const m=libs.get("MEL").editorialProvenance;
const original=JSON.parse(fetched.get(key(m.repository,m.revision,m.path)));
assert.equal(original.atoms.length,data.elements.filter(x=>x.library==="MEL"&&x.kind==="editorial").length);
for(const a of original.atoms) assert.ok(data.elements.some(e=>e.id==="MEL:"+a.symbol&&e.name===a.name));
console.log("Pinned public files and source lines verified:",files.size);
if(process.argv.includes("--runs")){
  const runs=new Map(data.receipts.map(r=>[r.library+":"+r.run,r]));
  for(const r of runs.values()){
    const l=libs.get(r.library);
    const url="https://api.github.com/repos/"+l.repository+"/actions/runs/"+r.run;
    const res=await fetch(url,{signal:AbortSignal.timeout(30000)});
    assert.ok(res.ok,"Workflow metadata unavailable: "+url);
    const run=await res.json();
    assert.equal(run.head_sha,r.proofRevision);
    assert.equal(run.conclusion,"success");
  }
  console.log("Observed successful exact-head workflow runs:",runs.size);
}
