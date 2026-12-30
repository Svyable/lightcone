// Read-only evidence retrieval. No tracking, no writes, no external data requests.
export const labels=Object.freeze({
 "hosted-verified":"Hosted verified",
 "local-verified":"Local verified · held",
 "local-unpublished":"Local verified · source unconfirmed",
 "proposed":"Proposed · not verified"
});
export function summarize(rows){
 const counts={total:rows.length,verified:0,hosted:0,local:0,pinned:0,proposed:0};
 for(const row of rows){
  if(row.status==="proposed"){counts.proposed++;continue;}
  counts.verified++;
  if(row.status==="hosted-verified")counts.hosted++;else counts.local++;
  if(row.evidence?.commit)counts.pinned++;
 }
 return counts;
}
const normalize=s=>String(s??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export function filterRows(rows,{query="",status="",receipt=""}={}){
 const q=normalize(query).trim(),number=q.match(/^#?(\d+)$/);
 return rows.filter(row=>{
  if(status&&status!==row.status&&!(status==="verified"&&row.status!=="proposed"))return false;
  if(receipt==="public"&&!row.evidence?.commit)return false;
  if(receipt==="receipt"&&!row.evidence?.receipt&&!row.evidence?.hostedRun)return false;
  if(receipt==="none"&&(row.evidence?.receipt||row.evidence?.hostedRun))return false;
  if(!q)return true;
  if(number)return row.id===Number(number[1]);
  return [row.title,row.result,row.evidence?.revision].some(v=>normalize(v).includes(q));
 });
}
export function validateIndex(index){
 if(index.schemaVersion!==1||!Array.isArray(index.rows)||index.rows.length!==100)throw Error("Unexpected registry schema.");
 const ids=new Set();
 for(const row of index.rows){
  if(!Number.isInteger(row.id)||row.id<1||row.id>100||ids.has(row.id)||typeof row.title!=="string"||!row.title||!Object.hasOwn(labels,row.status))throw Error("Invalid registry row.");
  ids.add(row.id);
  const e=row.evidence;
  if(row.status==="proposed"){if(row.result!==null||e!==null)throw Error("Unverified proposal has proof claim.");continue;}
  if(typeof row.result!=="string"||!row.result)throw Error("Missing checked result.");
  if(row.status==="local-unpublished"){if(e!==null)throw Error("Unconfirmed source has link.");continue;}
  if(!e||!/^[0-9a-f]{40}$/.test(e.revision)||!["Svyable/matheconlib","Svyable/lightcone","Svyable/EnergyLib","Svyable/AgriLib"].includes(e.repo))throw Error("Invalid pinned evidence.");
  const prefix="https://github.com/"+e.repo+"/";
  if(e.commit!==prefix+"commit/"+e.revision)throw Error("Unpinned commit link.");
  for(const field of ["source","receipt"])if(e[field]&&!e[field].startsWith(prefix+"blob/"+e.revision+"/"))throw Error("Unpinned proof link.");
  if(row.status==="hosted-verified"&&(!e.hostedRun||![prefix+"actions/runs/",...(e.repo==="Svyable/matheconlib"?["https://github.com/matheconlib/matheconlib/actions/runs/"]:[])].some(p=>e.hostedRun.startsWith(p)&&/^\d+(?:\/job\/\d+)?$/.test(e.hostedRun.slice(p.length)))))throw Error("Missing hosted run.");
  if(row.status==="local-verified"&&e.hostedRun)throw Error("Local verification has hosted claim.");
 }
 return index;
}
if(typeof document!=="undefined"){
 const el=id=>document.getElementById(id);
 const add=(parent,tag,text,cls)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;parent.append(node);return node};
 const link=(parent,url,label)=>{if(url){const a=add(parent,"a",label);a.href=url;}};
 const list=el("registry"),search=el("search-molecules"),status=el("status-filter"),receipt=el("receipt-filter");
 let rows=[];
 const render=()=>{const visible=filterRows(rows,{query:search.value,status:status.value,receipt:receipt.value});
  list.replaceChildren();el("shown").textContent=visible.length+" of "+rows.length+" research targets";
  el("empty-molecules").hidden=visible.length>0;
  for(const row of visible){
   const card=add(list,"article",undefined,"molecule-row "+row.status);card.id="molecule-"+row.id;
   const head=add(card,"div",undefined,"row-head");add(head,"span","#"+String(row.id).padStart(2,"0"),"molecule-id");add(head,"span",labels[row.status],"status-chip");
   add(card,"h2",row.title);
   add(card,"p",row.result??"Research title only; no verified result recorded.","row-result");
   if(row.evidence){
    const evidence=add(card,"div",undefined,"row-evidence");
    add(evidence,"code",row.evidence.revision.slice(0,12));
    link(evidence,row.evidence.source,"Lean source");
    link(evidence,row.evidence.commit,"Pinned commit");
    link(evidence,row.evidence.hostedRun,"Hosted run");
    link(evidence,row.evidence.receipt,"Local receipt");
   }else if(row.status==="local-unpublished")add(card,"small","No public proof link recorded.","unconfirmed");
  }
 };
 for(const control of [search,status,receipt])control.addEventListener(control===search?"input":"change",render);
 el("clear-molecules").addEventListener("click",()=>{search.value=status.value=receipt.value="";render();search.focus();});
 (async()=>{try{
  const response=await fetch(document.body.dataset.registry,{cache:"no-cache"});if(!response.ok)throw Error("Registry unavailable.");
  const index=validateIndex(await response.json());rows=index.rows;
  const c=summarize(rows);for(const key of ["verified","hosted","local","pinned","proposed","total"])el("count-"+key).textContent=String(c[key]);
  el("snapshot").textContent=new Date(index.snapshot).toISOString().replace("T"," ").slice(0,16)+" UTC";
  el("data-state").textContent="Pinned research snapshot loaded.";
  render();
  if(/^#molecule-\d+$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView();
 }catch(error){el("data-state").textContent="Could not load the index. Use the JSON link or reload.";}})();
}
