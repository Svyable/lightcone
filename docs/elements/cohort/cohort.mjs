export const owners=["AgriLib","EnergyLib","WaveLib","TokenLib","LibLib"];
export const progressLabels={unstarted:"Unstarted candidate",partial:"Partial · verified seam",verified:"Verified full target",blocked:"Blocked",reference:"Existing reference"};
export const progressOf=r=>r.progress?.status??(r.state==="candidate"?"unstarted":"reference");
export const researchOwners=owners.filter(o=>o!=="LibLib");
export const researchRows=d=>d.rows.filter(r=>researchOwners.includes(r.owner));
export const infrastructureRows=d=>d.rows.filter(r=>r.owner==="LibLib");
export const states=["candidate","existing-draft","native-reference"];
const sha=s=>typeof s==="string"&&/^[a-f0-9]{40}$/.test(s);
const assert=(b,m)=>{if(!b)throw Error(m)};
const nonempty=s=>typeof s==="string"&&s.trim().length>0;
export function validate(d,c){
 assert(d.schemaVersion===1&&d.targetPerResearchLibrary===100&&d.researchOwners.join(",")===researchOwners.join(",")&&d.infrastructureOwners.join(",")==="LibLib"&&d.checkpoint===50,"unknown cohort schema or target");
 assert(sha(d.inventory?.revision)&&sha(d.inventory?.blob)&&d.inventory.path==="docs/elements/inventory/catalog.json","invalid inventory pin");
 const atoms=new Map(c.elements.map(e=>[e.id,e])),ids=new Set(),titles=new Set();
 for(const r of d.rows){
  assert(owners.includes(r.owner)&&r.id.startsWith(r.owner+":")&&!ids.has(r.id),"duplicate/invalid canonical identity");
  ids.add(r.id);const title=r.title.toLowerCase().replace(/[^a-z0-9]+/g,"");assert(!titles.has(title),"duplicate title");titles.add(title);
  for(const k of ["title","compatibility","target","boundary","client"])assert(nonempty(r[k]),"missing "+k+" on "+r.id);
  assert(states.includes(r.state),"unknown readiness state");
  assert(Array.isArray(r.atoms)&&r.atoms.length>=2&&new Set(r.atoms).size===r.atoms.length,"need distinct typed ingredients");
  for(const id of r.atoms){const a=atoms.get(id);assert(a?.source&&a.source.role==="native"&&a.status!=="proposed","not native atom "+id)}
  assert(r.atoms.some(id=>atoms.get(id).library===r.owner),"owner has no native carrier");
  const tagset=new Set(r.tags);assert(tagset.size===r.tags.length&&tagset.has(r.owner)&&[...tagset].every(t=>owners.includes(t)||t==="MEL"),"invalid cross tag");
  assert(r.atoms.every(id=>tagset.has(atoms.get(id).library)),"missing source library tag");
  assert(!("verified" in r)&&!("proofCount" in r)&&!("receipt" in r),"planning row is not a proof receipt");
  if(r.progress){
    const p=r.progress;
    assert(r.state==="candidate"&&["partial","verified","blocked"].includes(p.status)&&nonempty(p.scope),"invalid proof progress");
    assert(typeof p.remaining==="string"&&(p.status==="verified"?p.remaining.trim()==="":nonempty(p.remaining)),"progress boundary missing or claimed verified despite remaining work");
    assert(Array.isArray(p.evidence)&&new Set(p.evidence).size===p.evidence.length&&(p.status==="blocked"||p.evidence.length>0),"progress lacks distinct theorem receipts");
    for(const id of p.evidence){const a=atoms.get(id),receipt=c.receipts.find(x=>x.id===a?.receipt);assert(a?.status==="named-theorem"&&a.kind==="theorem"&&a.source?.role==="native"&&receipt?.status==="success"&&receipt.names.includes(a.source.declaration)&&receipt.files[a.source.path]===a.source.blob,"progress evidence is not an exact named theorem receipt: "+id)}
    if(p.pilot)assert(p.pilot.status==="blocked"&&nonempty(p.pilot.scope)&&/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/blob\/[a-f0-9]{40}\//.test(p.pilot.url),"invalid blocked pilot evidence boundary");
  }
  if(r.state==="candidate")assert(!r.existing,"candidate cannot claim existing proof");
  else assert(r.rank===null&&r.existing,"reference must not enter shortlist");
  if(r.state==="existing-draft"){
    const e=r.existing;assert(e.repository==="Svyable/"+r.owner&&Number.isInteger(e.pull)&&e.pull>0&&sha(e.head)&&Array.isArray(e.checks)&&e.checks.length>0,"missing exact draft pin");
    assert(e.checks.every(x=>Number.isInteger(x.id)&&x.id>0&&x.conclusion==="success"&&nonempty(x.name)),"draft checks not exact success");
  }
  if(r.rank!==null)assert(r.state==="candidate"&&Number.isInteger(r.rank)&&r.rank>=1&&r.rank<=5,"invalid shortlist rank");
 }
 for(const o of owners){
  const own=d.rows.filter(r=>r.owner===o),ranks=own.filter(r=>r.rank!==null).map(r=>r.rank).sort();
  assert(ranks.join(",")==="1,2,3,4,5","shortlist not exactly five distinct ranks "+o);
  assert(!researchOwners.includes(o)||own.filter(r=>r.state==="candidate").length<=d.checkpoint,"cohort exceeds checkpoint");
  assert(Array.isArray(d.gaps[o])&&d.gaps[o].length>0,"missing expansion gaps "+o);
 }
 return true
}
export const counts=d=>Object.fromEntries(owners.map(o=>[o,{candidates:d.rows.filter(r=>r.owner===o&&r.state==="candidate").length,references:d.rows.filter(r=>r.owner===o&&r.state!=="candidate").length}]));
export function select(d,c,{query="",owner="",state="",top=false,tag="",progress=""}={}){
 const atoms=new Map(c.elements.map(e=>[e.id,e]));const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return d.rows.filter(r=>(!owner||r.owner===owner)&&(!state||r.state===state)&&(!top||r.rank!==null)&&(!tag||r.tags.includes(tag))&&(!progress||progressOf(r)===progress)&&terms.every(t=>[r.id,r.title,r.compatibility,r.target,r.boundary,r.client,r.progress?.scope,r.progress?.remaining,r.progress?.pilot?.scope,...r.tags,...r.atoms.flatMap(id=>[id,atoms.get(id)?.name,atoms.get(id)?.source?.declaration])].join(" ").toLowerCase().includes(t))).sort((a,b)=>owners.indexOf(a.owner)-owners.indexOf(b.owner)||(a.rank??99)-(b.rank??99)||a.title.localeCompare(b.title))
}
export function sourceUrl(c,id){const a=c.elements.find(e=>e.id===id);const l=c.libraries.find(l=>l.id===a.library);return "https://github.com/"+l.repository+"/blob/"+a.source.revision+"/"+a.source.path+"#L"+a.source.line}
