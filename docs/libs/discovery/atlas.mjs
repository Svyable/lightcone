// Read-only static reference. All choices and exports stay in the browser.
export const STATUS={
 "lean-backed":"Lean-backed example",
 "tool-tested":"Tool-tested",
 "experimental":"Experimental",
 "practice":"Practice / guide"
};
const safeUrl=s=>typeof s==="string"&&/^https:\/\/(github\.com|svyable\.github\.io)\//.test(s);
const str=x=>typeof x==="string"&&x.trim().length>0;
export function validateCatalog(data){
 if(data.schemaVersion!==1||!(/^[a-f0-9]{40}$/.test(data.sourceRevision))||!Array.isArray(data.types)||!Array.isArray(data.methods)||!str(data.disclaimer))throw Error("Invalid atlas schema");
 const typeIds=new Set();
 for(const t of data.types){if(!str(t.id)||!str(t.label)||typeIds.has(t.id))throw Error("Invalid problem type");typeIds.add(t.id);}
 const ids=new Set();
 for(const m of data.methods){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(m.id)||ids.has(m.id)||!Object.hasOwn(STATUS,m.status))throw Error("Invalid method identity");
  ids.add(m.id);
  for(const k of ["title","symbol","trigger","operation","falsifier","output","example","limits"])if(!str(m[k]))throw Error("Missing card field "+m.id+"/"+k);
  if(!Array.isArray(m.types)||m.types.length===0||m.types.some(t=>!typeIds.has(t)))throw Error("Unknown problem type");
  for(const k of ["steps","requires"])if(!Array.isArray(m[k])||!m[k].length||!m[k].every(str))throw Error("Missing procedure");
  if(m.method?.revision!==data.sourceRevision||!safeUrl(m.method?.url)||!m.method.url.includes("/blob/"+data.sourceRevision+"/"))throw Error("Unpinned method source");
  if(!Array.isArray(m.evidence))throw Error("Missing evidence array");
  for(const item of m.evidence)if(!["lean","receipt","tool","experiment","instrument"].includes(item.kind)||!str(item.label)||!str(item.scope)||!safeUrl(item.url))throw Error("Invalid evidence item");
  if(m.status==="lean-backed"&&!(m.evidence.some(x=>x.kind==="lean"&&/\/blob\/[a-f0-9]{40}\//.test(x.url))&&m.evidence.some(x=>x.kind==="receipt")))throw Error("Lean-backed label lacks pinned source and receipt");
  if(m.status==="tool-tested"&&!m.evidence.some(x=>x.kind==="tool"))throw Error("Missing tool evidence");
  if(m.status!=="lean-backed"&&m.evidence.some(x=>x.kind==="lean"))throw Error("Evidence label mismatch");
 }
 return data;
}
const normalize=s=>String(s??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export function filterMethods(methods,{query="",type="",status=""}={}){
 const words=normalize(query).trim().split(/\s+/).filter(Boolean);
 return methods.filter(m=>{
  if(type&&!m.types.includes(type)||status&&status!==m.status)return false;
  const searchable=normalize([m.id,m.title,m.trigger,m.operation,m.example,m.falsifier,...m.types,...m.steps,...m.requires].join(" "));
  return words.every(w=>searchable.includes(w));
 });
}
export function selectMethod(selection,id,methods){
 if(!methods.some(m=>m.id===id))throw Error("Unknown method");
 if(selection.includes(id))return selection.filter(x=>x!==id);
 if(selection.length>=4)return selection;
 return [...selection,id];
}
export function buildRecipe(data,selection){
 const ids=[...new Set(selection)];
 if(ids.some(id=>!data.methods.some(m=>m.id===id)))throw Error("Unknown method");
 const methods=ids.map(id=>data.methods.find(m=>m.id===id));
 return {schemaVersion:1,kind:"discovery-atlas.research-recipe",sourceRevision:data.sourceRevision,verificationStatus:"proposed attack sequence—not a new proof",methods,request:"Start from the exact target statement and its native imports. Recheck existing work and permissions. For each selected method, determine whether its requirements hold, construct the concrete falsifier, and try the narrow transformation. Compile/replay the actual new theorem or report the precise missing gate. Do not treat the selection or any linked example as proof of the new target."};
}
export function recipeText(recipe){
 return ["DISCOVERY ATLAS / Proposed research recipe","Source revision: "+recipe.sourceRevision,recipe.verificationStatus,...recipe.methods.flatMap((m,i)=>["",String(i+1)+". "+m.title+" ["+STATUS[m.status]+"]",m.operation,"Requirements: "+m.requires.join(" "),...m.steps.map((x,j)=>"  "+(j+1)+". "+x),"Falsifier: "+m.falsifier,"Method: "+m.method.url,...m.evidence.map(e=>"Evidence ("+e.kind+"): "+e.label+" — "+e.url),"Boundary: "+m.limits]),"",recipe.request].join("\n");
}
if(typeof document!=="undefined"){
 const el=id=>document.getElementById(id);
 const add=(parent,tag,txt,cls)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;parent.append(node);return node;};
 const link=(parent,url,label)=>{const a=add(parent,"a",label);a.href=url;return a;};
 const grid=el("methods"),shape=el("problem-family"),search=el("method-search"),status=el("method-status"),picked=el("recipe-list"),out=el("recipe-text"),notice=el("atlas-notice");
 let data,selection=[];
 const getType=id=>data.types.find(t=>t.id===id)?.label??id;
 const updateRecipe=()=>{
  picked.replaceChildren();
  if(!selection.length){add(picked,"li","Choose up to four methods from the cards. Order reflects your selection, not an automated recommendation.","muted");out.value="";}else{
   const recipe=buildRecipe(data,selection);out.value=recipeText(recipe);
   recipe.methods.forEach((m,i)=>{const li=add(picked,"li",undefined,"recipe-step");add(li,"span",String(i+1).padStart(2,"0"),"step-index");add(li,"span",m.title);const button=add(li,"button","Remove","remove");button.type="button";button.setAttribute("aria-label","Remove "+m.title);button.addEventListener("click",()=>{selection=selectMethod(selection,m.id,data.methods);render();});});
  }
  el("selection-count").textContent=selection.length+" / 4";
  el("copy-recipe").disabled=el("download-recipe").disabled=el("clear-recipe").disabled=!selection.length;
 };
 const render=()=>{
  if(!data)return;
  const visible=filterMethods(data.methods,{query:search.value,type:shape.value,status:status.value});
  grid.replaceChildren();el("method-count").textContent=visible.length+" of "+data.methods.length+" methods";el("empty-methods").hidden=visible.length!==0;
  for(const m of visible){
   const card=add(grid,"article",undefined,"method-card "+m.status);card.id=m.id;
   const top=add(card,"div",undefined,"card-top");add(top,"span",m.symbol,"element");add(top,"span",STATUS[m.status],"status-tag");
   add(card,"h2",m.title);add(card,"p",m.trigger,"trigger");add(card,"p",m.operation,"operation");
   const tags=add(card,"div",undefined,"tags");for(const t of m.types)add(tags,"span",getType(t));
   const details=add(card,"details");const summary=add(details,"summary","Open method card");add(details,"h3","Try this");const ol=add(details,"ol");for(const step of m.steps)add(ol,"li",step);
   add(details,"h3","Needs");const ul=add(details,"ul");for(const req of m.requires)add(ul,"li",req);add(details,"h3","Break it");add(details,"p",m.falsifier,"counter");add(details,"h3","Output");add(details,"p",m.output);
   const proof=add(card,"section",undefined,"evidence");add(proof,"h3","Evidence / example");add(proof,"p",m.example);link(proof,m.method.url,"Pinned method guide");
   for(const item of m.evidence){const line=add(proof,"p",undefined,"evidence-line");link(line,item.url,item.label);add(line,"small",item.scope);}
   add(proof,"p",m.limits,"boundary");
   const chosen=selection.includes(m.id),button=add(card,"button",chosen?"✓ In recipe":selection.length===4?"Recipe full":"＋ Add to recipe","pick");button.type="button";button.setAttribute("aria-pressed",String(chosen));button.disabled=!chosen&&selection.length===4;
   button.addEventListener("click",()=>{selection=selectMethod(selection,m.id,data.methods);notice.textContent=chosen?m.title+" removed.":m.title+" added.";render();});
  }
  updateRecipe();
 };
 el("copy-recipe").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(out.value);notice.textContent="Recipe copied.";}catch{out.focus();out.select();notice.textContent="Select and copy the highlighted recipe."; }});
 el("download-recipe").addEventListener("click",()=>{const href=URL.createObjectURL(new Blob([JSON.stringify(buildRecipe(data,selection),null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=href;a.download="discovery-recipe.json";a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);notice.textContent="Recipe download started."});
 el("clear-recipe").addEventListener("click",()=>{selection=[];notice.textContent="Recipe cleared.";render();});
 el("clear-filters").addEventListener("click",()=>{search.value=shape.value=status.value="";render();search.focus();});
 for(const control of [search,shape,status])control.addEventListener(control===search?"input":"change",()=>render());
 (async()=>{try{const response=await fetch(document.body.dataset.catalog,{cache:"no-cache"});if(!response.ok)throw Error("Cannot load catalog");data=validateCatalog(await response.json());for(const type of data.types){const option=add(shape,"option",type.label);option.value=type.id;}
  for(const k of Object.keys(STATUS))el("count-"+k).textContent=String(data.methods.filter(m=>m.status===k).length);
  el("source-revision").textContent=data.sourceRevision.slice(0,12);el("source-revision").href="https://github.com/Svyable/snowball/tree/"+data.sourceRevision;
  el("atlas-loading").textContent="Loaded exact source-linked methods.";render();
  if(location.hash&&document.getElementById(location.hash.slice(1)))document.getElementById(location.hash.slice(1)).scrollIntoView();
 }catch(error){el("atlas-loading").textContent="Could not load the atlas. Open the JSON catalog or reload.";} })();
}
