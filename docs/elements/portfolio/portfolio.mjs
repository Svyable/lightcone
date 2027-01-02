// SPDX-License-Identifier: 0BSD
const allowed=new Set(["proposed","kernel-verified","replayed"]);
const sha=x=>typeof x==="string"&&/^[a-f0-9]{40}$/.test(x);
const validSource=s=>s&&/^Svyable\/[A-Za-z0-9._-]+$/.test(s.repo)&&sha(s.revision)&&sha(s.blob)&&typeof s.path==="string"&&s.url===`https://github.com/${s.repo}/blob/${s.revision}/${s.path}`;
const validReceipt=s=>typeof s==="string"&&/^https:\/\/github\.com\/Svyable\/[A-Za-z0-9._-]+\/actions\/runs\/\d+\/job\/\d+$/.test(s);
export function requirePortfolio(d){
 if(d?.schemaVersion!==1||!Array.isArray(d.libraries)||d.libraries.length!==10||!Array.isArray(d.rows))throw Error("Invalid portfolio");
 const owners=new Map(),ids=new Set();
 for(const l of d.libraries){if(owners.has(l.library)||!validSource(l.source)||!["catalog","native-compositions"].includes(l.cohort)||l.targetCount!==100)throw Error("Invalid library pin");if(l.cohort==="catalog"&&(!sha(l.manifest?.blob)||!l.manifest.path))throw Error("Missing manifest pin");owners.set(l.library,l);}
 for(const r of d.rows){const l=owners.get(r.library);if(!l||ids.has(r.id)||!allowed.has(r.status)||typeof r.title!=="string"||!r.title||!Number.isInteger(r.line)||r.line<1||typeof r.sourceStatus!=="string")throw Error("Invalid target row");const suffix=r.id.slice(l.idPrefix.length+(l.idPrefix.startsWith("MOL-")?0:1));if(!r.id.startsWith(l.idPrefix+(l.idPrefix.startsWith("MOL-")?"":"-"))||!/^\d{3}$/.test(suffix)||Number(suffix)<1||Number(suffix)>100)throw Error("Unexpected target ID");const native=r.sourceStatus.toLowerCase()==="proposed"?"proposed":r.sourceStatus==="REPLAYED"?"replayed":r.sourceStatus==="KERNEL_VERIFIED"?"kernel-verified":null;if(native!==r.status||(r.status==="proposed")!==!r.receipt||r.receipt&&(!validReceipt(r.receipt)||!r.receipt.startsWith("https://github.com/"+l.source.repo+"/actions/runs/")))throw Error("Unsupported verification status");ids.add(r.id);}
 for(const l of d.libraries){const rows=d.rows.filter(r=>r.library===l.library);if(rows.length!==100||rows.filter(r=>r.status!=="proposed").length!==l.mappedVerified)throw Error("Library count mismatch");}
 if(d.rows.length!==1000||!validSource(d.plato?.source)||d.plato.unit!=="theorem declarations"||d.plato.modules.length!==10||d.plato.modules.reduce((n,m)=>n+m.count,0)!==d.plato.count||d.plato.count!==100)throw Error("Program boundary");
 if(d.plato.modules.some(m=>!sha(m.blob)||!validReceipt(m.receipt)||m.url!==`https://github.com/${d.plato.source.repo}/blob/${d.plato.source.revision}/${m.path}`))throw Error("Invalid theorem family pin");
 if(d.separate.atc.length!==3||d.separate.atc.some(a=>!validSource(a.source)||a.targetCount!==100)||d.separate.econ.count!==100||d.separate.chem.count!==100)throw Error("Separate cohorts");
 return {...d,owners};
}
export function counts(d){
 const cat=d.libraries.filter(l=>l.cohort==="catalog"),native=d.libraries.filter(l=>l.cohort==="native-compositions");
 const sum=(a,key)=>a.reduce((n,r)=>n+r[key],0);
 return {targets:d.rows.length,catalogTargets:sum(cat,"targetCount"),catalogMapped:sum(cat,"mappedVerified"),nativeTargets:sum(native,"targetCount"),nativeMapped:sum(native,"mappedVerified"),platoTheorems:d.plato.count,atcTargets:sum(d.separate.atc,"targetCount")};
}
export function filterRows(d,{library="",status="",q=""}={}){
 const text=q.trim().toLowerCase();
 return d.rows.filter(r=>(!library||r.library===library)&&(!status||(status==="mapped"?r.status!=="proposed":r.status===status))&&(!text||[r.id,r.library,r.title].join(" ").toLowerCase().includes(text)));
}
export function sourceUrl(d,r){return d.owners.get(r.library).source.url+"#L"+r.line;}
