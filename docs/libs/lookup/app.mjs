import {readQuery,links,assessBraid} from "./core.mjs";
const $=id=>document.getElementById(id);
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const a=(label,url)=>{const n=el("a",label);n.href=url;return n;};
const config=await fetch("./contract.json").then(r=>{if(!r.ok)throw Error("Route data unavailable");return r.json()}).catch(()=>null);
if(!config){$("result").textContent="Route data unavailable; open LibLib from the header.";throw Error("route data unavailable");}
const registry=config.routes;
for(const row of registry){const o=el("option");o.value=row.owner;$("repos").append(o);const card=el("article");card.append(el("h3",row.name),el("p",row.observed),a("Local route",row.url),el("span"," · "),a("Pinned route source",row.source_url));$("cards").append(card);}
const initial=readQuery(new URLSearchParams(location.search),registry);
for(const key of ["repo","q","kind"])$(key).value=initial[key];
function render(){
 const x=links({repo:$("repo").value,q:$("q").value,kind:$("kind").value},registry);
 try{history.replaceState(null,"",location.pathname+new URL(x.share).search);}catch{/* local previews may disallow history changes */}
 const result=$("result");result.replaceChildren(el("h3","Query links"),a("Share this exact query",x.share),el("p",""),a("Open LibLib scoped Lean search",x.index),el("p","Coverage is not guaranteed; inspect source pins and exact proof receipts."));
 if(x.universal){result.append(a("Open LibLib Universal Lookup (global query)",x.universal),el("p","Universal Lookup uses only the query text, without your repository or result-kind filters."),a("Pinned Universal Lookup source",config.universal_lookup.source_url));}
 if(x.local){result.append(a(x.localMode==="native-q"?"Open local search with query":"Open authoritative local route",x.local),el("p",x.localMode==="native-q"?"Native query prefill is supported.":x.localMode==="repo-only"?"Repository only; no Pages site confirmed.":"Local query prefill is not supported; enter the query manually."));}
}
$("lookup").addEventListener("submit",e=>{e.preventDefault();render();});render();
$("braid").value=JSON.stringify({"donor":{"repo":"Svyable/AgriLib","commit":"","path":"AgriLib/ReportCredit.lean","declaration":"AgriLib.Risk.least_credit","status":"proposed"},"verification":{"status":"pending","testedCommit":"","receipt":""},"consumer":{"repo":"Svyable/Lightcone","commit":"","status":"proposed","lockRepo":"","lockCommit":"","verificationStatus":"pending","testedCommit":"","receipt":""}},null,2);
$("check").addEventListener("click",()=>{try{$("report").textContent=JSON.stringify(assessBraid(JSON.parse($("braid").value)),null,2);}catch{$("report").textContent="Invalid JSON record";}});
