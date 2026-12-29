import {validateCatalog, filterElements, summarize, summarizeResearch, summarizeInfrastructure, statusLabels, kindLabels,
  sourceUrl, receiptUrl, pinnedUrl} from "./inventory.mjs";

const $ = id => document.getElementById(id);
const make = (tag, text, cls) => {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
const link = (text, url) => {
  const a = make("a",text); a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; return a;
};
const label = (parent, name, value) => {
  const p = make("p"); p.append(make("strong",name + ": "), document.createTextNode(value));
  parent.append(p);
};
const option = (value, text) => {
  const o = make("option",text); o.value = value; return o;
};
let data, libraryById, receiptById, limit = 48;
function filters() {
  return {query:$("query").value, library:$("library").value, status:$("status").value,
    kind:$("kind").value, family:$("family").value, featured:$("featured").checked};
}
function fillFamilies() {
  const current = $("family").value;
  const families = [...new Set(data.elements.filter(e => !$("library").value ||
    e.library === $("library").value).map(e => e.family))].sort((a,b) => a.localeCompare(b));
  $("family").replaceChildren(option("","All families"), ...families.map(x=>option(x,x)));
  if (families.includes(current)) $("family").value = current;
}
function renderTotals() {
  const n = summarizeResearch(data), infra=summarizeInfrastructure(data);
  $("infraCount").textContent=infra.rows+" verification-infrastructure declarations · "+infra.definitions+" definition/type audits · "+infra.theorems+" named theorem receipts (excluded from research totals)";
  $("seedCount").textContent = n.seeds;
  $("definitionCount").textContent = n.definitions;
  $("theoremCount").textContent = n.theorems;
  $("labelCount").textContent = n.proposedLabels;
  $("asOf").textContent = "Source snapshot · " + data.asOf;
}
function renderLibraries() {
  const chosen = $("library").value;
  $("libraries").replaceChildren(...data.libraries.map(lib => {
    const n = summarize(data,lib.id), button = make("button",null,"inv-library");
    button.type = "button";
    button.setAttribute("aria-pressed", String(chosen === lib.id));
    button.dataset.library = lib.id;
    const parts = [n.rows+" rows"];
    if(n.seeds) parts.push(n.seeds+" seeds");
    if(n.theorems) parts.push(n.theorems+" theorem receipts");
    if(n.definitions) parts.push(n.definitions+" definition/type audits");
    if(n.proposedLabels) parts.push(n.proposedLabels+" proposed labels");
    button.append(make("strong",lib.name+(lib.role==="infrastructure"?" · infrastructure":"")),make("span",lib.revision.slice(0,10)+(lib.sourceSnapshots?.length?" · +"+lib.sourceSnapshots.length+" additive source pin(s)":""),"inv-rev"),
      make("span",parts.join(" · "),"inv-libnums"),make("span",lib.notes,"inv-desc"));
    button.addEventListener("click",() => {
      $("library").value = $("library").value===lib.id ? "" : lib.id;
      $("family").value = "";
      $("featured").checked = false;
      changed();
    });
    return button;
  }));
}
function entryCard(row) {
  const lib = libraryById.get(row.library), receipt = receiptById.get(row.receipt);
  const card = make("article",null,"inv-card");
  card.dataset.elementId = row.id; card.dataset.status = row.status;
  const top = make("div",null,"inv-card-top");
  top.append(make("span",lib.name+(lib.role==="infrastructure"?" · infrastructure":"")+" · "+row.family,"inv-family"),
    make("span",statusLabels[row.status],"inv-status "+row.status));
  card.append(top,make("h3",row.name),make("p",row.purpose));
  if(row.source) card.append(make("code",row.source.declaration));
  if(row.task) card.append(make("p","THEOREM TASK "+row.task.id+" · "+row.task.status.toUpperCase(),"inv-task"));
  if(row.proposal) card.append(make("p","DICTIONARY "+row.proposal.id+" · PROPOSED","inv-task"));
  const refs = make("div",null,"inv-card-links");
  if(row.source) refs.append(link(row.kind==="editorial"?"Representative source":"Pinned source",sourceUrl(lib,row)));
  if(receipt) refs.append(link("Receipt "+receipt.proofRevision.slice(0,8),receiptUrl(lib,receipt)));
  if(row.task || row.proposal) refs.append(link(row.task?"Open theorem task manifest":"Proposed dictionary",
    pinnedUrl(lib,lib.revision,lib.manifest.path)));
  if(row.relatedPR) refs.append(link("Related MEL #"+row.relatedPR,"https://github.com/matheconlib/matheconlib/pull/"+row.relatedPR));
  refs.append(link("License",pinnedUrl(lib,row.source?.revision??lib.revision,lib.licensePath)));
  card.append(refs);
  const details = make("details"); details.append(make("summary","Inspect assumptions and evidence"));
  label(details,"Kind",kindLabels[row.kind]);
  if(row.source){
    label(details,"Module",row.source.module);
    label(details,"Source revision",row.source.revision);
    label(details,"Source blob",row.source.blob);
    details.append(make("code",row.source.header));
  }else label(details,"Carrier",row.carrier);
  label(details,"Source license",lib.sourceLicense+" · third-party rights remain separate");
  if(row.note) details.append(make("p",row.note));
  if(row.task){
    label(details,"Proposed theorem target",row.task.statement);
    label(details,"Task status",row.task.status+" (seed-definition receipt is not theorem closure)");
    if(row.task.dependencies?.length) label(details,"Task prerequisites",row.task.dependencies.join(", "));
  }
  if(row.proposal){
    label(details,"Synthetic example",row.proposal.example);
    label(details,"Falsifier",row.proposal.falsifier);
    label(details,"Prior-art note",row.proposal.priorArt);
  }
  if(receipt){
    label(details,"Exact receipt revision",receipt.proofRevision);
    if(receipt.declaredRevision!==receipt.proofRevision)
      label(details,"Original source pin",receipt.declaredRevision+" · explicit source-equivalent verified head recorded");
    label(details,"Dependency context",receipt.dependencies.mode+"; Lean toolchain blob "+receipt.dependencies.toolchainBlob+
      "; Lake file "+receipt.dependencies.lakefileBlob+
      (receipt.dependencies.manifestBlob?"; manifest "+receipt.dependencies.manifestBlob:""));
    if(receipt.dependencies.reportedMathlib)
      label(details,"Reported Mathlib pin",receipt.dependencies.reportedMathlib);
    details.append(make("p","Receipt refers to this exact proof revision, not a later integration commit. The inventory checks source identity and observed CI metadata; it has not replayed the theorem itself."));
    for(const m of receipt.manifests) details.append(link("Native named-audit record: "+m.path,
      pinnedUrl(lib,m.revision,m.path)),make("br"));
    if(receipt.note)details.append(make("p",receipt.note));
  }
  card.append(details); return card;
}
function renderResults() {
  const rows = filterElements(data,filters());
  $("results").replaceChildren(...rows.slice(0,limit).map(entryCard));
  $("resultCount").textContent = rows.length+" matching rows · showing "+Math.min(limit,rows.length)+
    " · "+data.elements.length+" total inventory rows, not a proof count";
  $("empty").hidden = rows.length>0;
  $("more").hidden = rows.length<=limit;
}
function changed() {
  limit = 48; fillFamilies(); renderLibraries(); renderResults();
}
async function boot() {
  try {
    const res = await fetch("./catalog.json");
    if(!res.ok) throw new Error("HTTP "+res.status);
    data = validateCatalog(await res.json());
    libraryById = new Map(data.libraries.map(x=>[x.id,x]));
    receiptById = new Map(data.receipts.map(x=>[x.id,x]));
    for(const lib of data.libraries) $("library").append(option(lib.id,lib.name));
    for(const [id,text] of Object.entries(statusLabels)) $("status").append(option(id,text));
    for(const [id,text] of Object.entries(kindLabels)) $("kind").append(option(id,text));
    $("methodNote").textContent = data.catalogMethod;
    $("holds").replaceChildren(...(data.holdNotes??[]).map(x=>make("li",x.library+": "+x.reason)));
    const params = new URLSearchParams(location.search);
    if(libraryById.has(params.get("library"))) {
      $("library").value = params.get("library");
      $("featured").checked = false;
    }
    if(params.has("q")){ $("query").value=params.get("q"); $("featured").checked=false; }
    $("query").addEventListener("input",() => { if($("query").value.trim()) $("featured").checked=false; changed(); });
    for(const id of ["library","status","kind","family","featured"]) $(id).addEventListener("change",() => {
      if(id==="library") $("family").value="";
      if(id!=="featured") $("featured").checked=false;
      changed();
    });
    $("clear").addEventListener("click",() => {
      for(const id of ["query","library","status","kind","family"]) $(id).value="";
      $("featured").checked=false; changed();
    });
    $("more").addEventListener("click",() => {limit+=48;renderResults();});
    try{
      if(localStorage.getItem("elements-theme")==="light"){
        document.documentElement.dataset.theme="light";$("theme").textContent="☾ Future";
      }
    }catch{}
    $("theme").addEventListener("click",() => {
      const light=document.documentElement.dataset.theme!=="light";
      document.documentElement.dataset.theme=light?"light":"dark";
      $("theme").textContent=light?"☾ Future":"☼ Classic";
      try{localStorage.setItem("elements-theme",light?"light":"dark");}catch{}
    });
    renderTotals(); changed();
  }catch(error){
    $("resultCount").textContent="Inventory unavailable or invalid. No evidence claims displayed.";
    $("empty").textContent="The pinned catalog could not be loaded or failed validation.";
    $("empty").hidden=false;
    console.error(error);
  }
}
boot();
