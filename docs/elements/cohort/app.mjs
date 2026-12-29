import {owners,validate,counts,select,sourceUrl,researchRows,infrastructureRows,progressOf,progressLabels} from "./cohort.mjs";
import {validateCatalog,receiptUrl} from "../inventory/inventory.mjs";
const $=id=>document.getElementById(id);
function node(tag,value,cls){const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e}
function link(label,url){const a=node("a",label);a.href=url;return a}
function field(label,value){const p=node("p",undefined,"cohort-field");p.append(node("b",label+": "),document.createTextNode(value));return p}
function choices(el,items,caption){el.append(new Option(caption,""));for(const s of items)el.append(new Option(s,s))}
async function startup(){
 const [d,c]=await Promise.all(["cohort.json","../inventory/catalog.json"].map(u=>fetch(u).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json()})));
 validateCatalog(c);validate(d,c);const stats=counts(d),atoms=new Map(c.elements.map(e=>[e.id,e]));
 const research=researchRows(d),infra=infrastructureRows(d);
 $("infraBacklog").textContent="LibLib directory infrastructure: "+infra.filter(r=>r.state==="candidate").length+" backlog targets · "+infra.filter(r=>progressOf(r)==="partial").length+" partially verified · "+infra.filter(r=>r.state!=="candidate").length+" reference. Excluded from research goals and counts.";
 $("candidateCount").textContent=research.filter(x=>x.state==="candidate").length;
 $("referenceCount").textContent=research.filter(x=>x.state!=="candidate").length;
 $("rankCount").textContent=research.filter(x=>x.rank!==null).length;
 $("closedCount").textContent=research.filter(x=>progressOf(x)==="verified").length;
 $("partialCount").textContent=research.filter(x=>progressOf(x)==="partial").length+" partial target seams";
 $("inventoryPin").href="https://github.com/Svyable/lightcone/blob/"+d.inventory.revision+"/"+d.inventory.path;
 choices($("owner"),owners,"All owners");choices($("tag"),owners,"All tags");
 for(const o of owners){
 const b=node("button",undefined,"inv-library");b.type="button";b.setAttribute("aria-pressed","false");b.dataset.owner=o;
 b.append(node("strong",o==="LibLib"?"LibLib · infrastructure":o),node("span",stats[o].candidates+(o==="LibLib"?" backlog":" candidates")+" · "+stats[o].references+" references","inv-libnums"),node("span",o==="LibLib"?"Directory evidence; no molecule quota":"50 calibration / 100 goal · proof counts separate","inv-desc"));b.addEventListener("click",()=>{$("owner").value=$("owner").value===o?"":o;render()});$("libraries").append(b);
 const g=node("article",undefined,"cohort-gap");g.append(node("h3",o));const list=node("ul");for(const x of d.gaps[o])list.append(node("li",x));g.append(list);$("gapCards").append(g);
 }
 const p=new URLSearchParams(location.search);if(owners.includes(p.get("owner")))$("owner").value=p.get("owner");$("query").value=p.get("q")??"";
 function render(){
 const filters={owner:$("owner").value,state:$("state").value,tag:$("tag").value,progress:$("progress").value,query:$("query").value,top:$("top").checked};const xs=select(d,c,filters);
 $("result").textContent=xs.length+" matching rows · "+xs.filter(r=>r.state==="candidate"&&r.owner!=="LibLib").length+" research candidates · "+xs.filter(r=>r.owner==="LibLib"&&r.state==="candidate").length+" infrastructure targets";
 for(const b of $("libraries").children)b.setAttribute("aria-pressed",String(b.dataset.owner===filters.owner));
 $("cards").replaceChildren();
 for(const r of xs){
 const card=node("article",undefined,"inv-card cohort-card");card.dataset.id=r.id;
 const top=node("div",undefined,"inv-card-top");top.append(node("span",r.id,"inv-family"),node("span",r.state==="candidate"?progressLabels[progressOf(r)]:r.state==="existing-draft"?"Existing open draft":"Native reference","inv-status "+(r.state==="candidate"?"cohort-candidate":"cohort-reference")));card.append(top,node("h3",(r.rank?("#"+r.rank+" · "):"")+r.title),node("div",(r.owner==="LibLib"?"Infrastructure · ":"")+r.tags.join(" × "),"cohort-tag"));
 const a=node("div",undefined,"cohort-atoms");for(const id of r.atoms){a.append(link(atoms.get(id).name,sourceUrl(c,id)))}card.append(a,field("Compatibility",r.compatibility),field("Target",r.target),field("Falsifier / boundary",r.boundary),field("Downstream user",r.client));
 if(r.progress){const p=r.progress;card.append(field("Verified scope / status",p.scope));if(p.remaining)card.append(field("Remaining",p.remaining));const refs=node("div",undefined,"inv-card-links");for(const id of p.evidence){const a=atoms.get(id),rec=c.receipts.find(x=>x.id===a.receipt),lib=c.libraries.find(x=>x.id===a.library);refs.append(link(a.source.declaration,sourceUrl(c,id)),link("Exact receipt "+rec.proofRevision.slice(0,8),receiptUrl(lib,rec)))}card.append(refs);if(p.pilot){card.append(field("Actual pilot · blocked",p.pilot.scope),link("Pilot evidence boundary",p.pilot.url))}}
 if(r.existing){card.append(field("Reference scope",r.existing.scope));if(r.existing.pull){const e=r.existing;const row=node("div",undefined,"inv-card-links");row.append(link("Open PR #"+e.pull,"https://github.com/"+e.repository+"/pull/"+e.pull),link("Exact head "+e.head.slice(0,8),"https://github.com/"+e.repository+"/tree/"+e.head));for(const ck of e.checks)row.append(link(ck.name+" · green","https://github.com/"+e.repository+"/actions/runs/"+ck.id));card.append(row)}}
 $("cards").append(card)
 }
 }
 for(const id of ["owner","state","tag","progress","top"])$(id).addEventListener("change",render);$("query").addEventListener("input",render);$("clear").addEventListener("click",()=>{for(const id of ["owner","state","tag","progress","query"])$(id).value="";$("top").checked=false;render()});render();
}
startup().catch(e=>{$("result").textContent="Registry unavailable: "+e.message;console.error(e)});
