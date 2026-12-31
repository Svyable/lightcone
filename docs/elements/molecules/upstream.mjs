// Dated positive matches only. Do not infer missing submissions from an empty search.
const sha=/^[a-f0-9]{40}$/;
export function validateLedger(ledger,index){
 if(ledger.schemaVersion!==1||!Array.isArray(ledger.rows)||!Number.isFinite(Date.parse(ledger.snapshot))||typeof ledger.scope!=="string"||!ledger.scope)throw Error("Invalid disposition ledger");
 const ids=new Set(),numbers=new Set(),byId=new Map(index.rows.map(r=>[r.id,r]));
 for(const r of ledger.rows){
  const m=byId.get(r.id);
  if(!m||m.status==="proposed"||!m.evidence?.source||ids.has(r.id)||numbers.has(r.number)||!Number.isInteger(r.number)||r.number<1||r.repo!=="matheconlib/matheconlib"||!["draft","open","merged"].includes(r.status)||!["exact-source","adapted-source"].includes(r.match))throw Error("Invalid upstream row");
  if(r.pr!=="https://github.com/"+r.repo+"/pull/"+r.number||!sha.test(r.revision)||!sha.test(r.sourceBlob)||!sha.test(r.auditedBlob)||typeof r.note!=="string"||!r.note)throw Error("Unpinned disposition");
  const path=m.evidence.source.split("/").slice(7).join("/");
  if(!path.endsWith(".lean")||!["https://github.com/Svyable/matheconlib/blob/","https://github.com/matheconlib/matheconlib/blob/"].some(p=>r.source===p+r.revision+"/"+path))throw Error("Source path differs");
  // A full-card match can carry an adapted prerequisite or regression even when its primary module is unchanged.
  const companions=r.adaptedCompanions??[],companionPaths=new Set();
  if(!Array.isArray(companions)||(Object.hasOwn(r,"adaptedCompanions")&&!companions.length))throw Error("Invalid adapted companions");
  for(const c of companions){
   if(typeof c?.path!=="string"||!/^([A-Za-z0-9_]+\/)*[A-Za-z0-9_]+\.lean$/.test(c.path)||c.path===path||companionPaths.has(c.path)||!sha.test(c.sourceBlob)||!sha.test(c.auditedBlob)||c.sourceBlob===c.auditedBlob)throw Error("Invalid adapted companion");
   if(c.source!=="https://github.com/Svyable/matheconlib/blob/"+r.revision+"/"+c.path||c.auditedSource!=="https://github.com/Svyable/matheconlib/blob/"+m.evidence.revision+"/"+c.path||!m.evidence.scope?.includes(c.auditedSource+" blob "+c.auditedBlob))throw Error("Unbound adapted companion");
   companionPaths.add(c.path);
  }
  const exact=r.sourceBlob===r.auditedBlob&&!companions.length;
  if(exact!==(r.match==="exact-source")||(r.status==="merged")!==Number.isFinite(Date.parse(r.mergedAt)))throw Error("Invalid source/status relationship");
  ids.add(r.id);numbers.add(r.number);
 }
 return ledger;
}
export function dispositionCounts(ledger,index){
 const c={draft:0,open:0,merged:0,unclassified:0,proposed:0};
 const found=new Set(ledger.rows.map(r=>r.id));for(const r of ledger.rows)c[r.status]++;
 for(const m of index.rows)if(m.status==="proposed")c.proposed++;else if(!found.has(m.id))c.unclassified++;
 return c;
}
export function filterDisposition(rows,{status="",match=""}={}){return rows.filter(r=>(!status||r.status===status)&&(!match||r.match===match));}
if(typeof document!=="undefined"){
 const el=id=>document.getElementById(id),add=(parent,tag,text,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;parent.append(n);return n;};
 const link=(parent,url,label)=>{const n=add(parent,"a",label);n.href=url;};
 const read=async path=>{const r=await fetch(path,{cache:"no-cache"});if(!r.ok)throw Error("Unavailable");return r.json();};
 (async()=>{try{
 const [ledger,index]=await Promise.all([read("upstream.json"),read("molecules.json")]);validateLedger(ledger,index);
 const byId=new Map(index.rows.map(r=>[r.id,r])),counts=dispositionCounts(ledger,index);
 for(const [k,v] of Object.entries(counts))el("count-"+k).textContent=String(v);
 el("upstream-state").textContent="Observed "+ledger.snapshot.replace("T"," ").replace("Z"," UTC")+" · not a continuous status feed.";
 el("upstream-scope").textContent=ledger.scope;
 const render=()=>{
 const rows=filterDisposition(ledger.rows,{status:el("upstream-filter").value,match:el("match-filter").value}),list=el("upstream-cards");list.replaceChildren();el("upstream-shown").textContent=rows.length+" of "+ledger.rows.length+" source-matched targets";
 for(const r of rows){
 const m=byId.get(r.id),card=add(list,"article",undefined,"molecule-row "+(r.status==="merged"?"hosted-verified":"local-verified"));card.id="disposition-"+r.id;
 const head=add(card,"div",undefined,"row-head");add(head,"span","#"+r.id,"molecule-id");add(head,"span",r.status==="draft"?"Open draft":r.status==="open"?"Open non-draft":"Merged","status-chip");
 add(card,"h2",m.title);add(card,"p",r.match==="exact-source"?"Exact audited module bytes":r.sourceBlob===r.auditedBlob?"Exact primary bytes · adapted companions · prior audit does not certify current head":"Adapted source · prior audit does not certify current head","row-result");add(card,"p",r.note,"sub");
 const evidence=add(card,"div",undefined,"row-evidence");link(evidence,r.pr,"MEL #"+r.number);link(evidence,r.source,"Pinned upstream source");link(evidence,m.evidence.source,"Audited source");for(const c of r.adaptedCompanions??[]){link(evidence,c.source,"Adapted "+c.path.split("/")[0]+"/"+c.path.split("/").pop());link(evidence,c.auditedSource,"Original "+c.path.split("/")[0]+"/"+c.path.split("/").pop());}link(evidence,m.evidence.hostedRun??m.evidence.commit,"Proof receipt");link(evidence,"./#molecule-"+r.id,"Molecule #"+r.id);
 }}
 for(const id of ["upstream-filter","match-filter"])el(id).addEventListener("change",render);render();
 }catch{el("upstream-state").textContent="Ledger unavailable or inconsistent. Use the JSON link or reload.";}})();
}
