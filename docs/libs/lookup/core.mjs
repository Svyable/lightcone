export const BASE="https://svyable.github.io/lightcone/libs/lookup/";
export const INDEX="https://svyable.github.io/LibLib/search/";
export const UNIVERSAL="https://svyable.github.io/LibLib/lookup/";
const kindSet=new Set(["projects","modules","declarations"]);
export function readQuery(params,registry){
  const repo=params.get("repo")||"", row=registry.find(x=>x.owner.toLowerCase()===repo.toLowerCase());
  return {repo:row?.owner||(slug(repo)&&repo.length<=100?repo:""),q:(params.get("q")||"").trim().slice(0,180),kind:kindSet.has(params.get("kind"))?params.get("kind"):"declarations"};
}
export function shareURL(query,registry){
  const u=new URL(BASE);const v=readQuery(new URLSearchParams(query),registry);
  if(v.repo)u.searchParams.set("repo",v.repo);
  if(v.q)u.searchParams.set("q",v.q);
  if(v.kind!=="declarations")u.searchParams.set("kind",v.kind);
  return u.href;
}
export function links(query,registry){
  const v=readQuery(new URLSearchParams(query),registry);
  const row=registry.find(x=>x.owner===v.repo);
  const index=new URL(INDEX);index.searchParams.set("tab",v.kind);
  if(v.repo)index.searchParams.set("repo",v.repo);
  if(v.q)index.searchParams.set("q",v.q);
  const local=row?new URL(row.url):null;
  if(row?.mode==="native-q"&&v.q)local.searchParams.set("q",v.q);
  // Universal lookup accepts a sole q field, no repository or tab filters.
  const universal=v.q&&!/[\x00-\x1f\x7f]/.test(v.q)?new URL(UNIVERSAL):null;
  if(universal)universal.searchParams.set("q",v.q);
  return {share:shareURL(v,registry),index:index.href,universal:universal?.href||null,local:local?.href||null,row,localMode:row?.mode||"none"};
}
const hex=x=>typeof x==="string"&&/^[0-9a-f]{40}$/.test(x);
const slug=x=>typeof x==="string"&&/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(x)&&!x.split("/").includes("..")&&!x.split("/").includes(".");
const safePath=x=>typeof x==="string"&&x.endsWith(".lean")&&x.split("/").every(y=>/^[A-Za-z0-9_.-]+$/.test(y)&&y!==".."&&y!==".");
export function sourceURL(donor){
  if(!slug(donor.repo)||!hex(donor.commit)||!safePath(donor.path))return null;
  return "https://github.com/"+donor.repo+"/blob/"+donor.commit+"/"+donor.path;
}
// A shape/completeness gate, not independent verification of supplied assertions.
// Explicit owner/head/receipt fields prevent proposed APIs from being mistaken for stable dependencies.
export function assessBraid(b){
  const d=b?.donor||{}, c=b?.consumer||{}, v=b?.verification||{};
  const reasons=[];
  if(!sourceURL(d)||typeof d.declaration!=="string"||!d.declaration.trim())reasons.push("Pinned donor and declaration required");
  if(d.status!=="merged")reasons.push("Donor is not merged; proposed source is reference-only");
  if(v.status!=="success"||v.testedCommit!==d.commit||!validReceipt(v.receipt,d.repo))reasons.push("Exact-donor verification receipt required");
  if(!slug(c.repo)||!hex(c.commit)||c.lockRepo!==d.repo||c.lockCommit!==d.commit)reasons.push("Consumer commit and exact dependency lock required");
  if(c.status!=="merged"&&c.status!=="proposed")reasons.push("Consumer status required");
  if(c.testedCommit!==c.commit||c.verificationStatus!=="success"||!validReceipt(c.receipt,c.repo))reasons.push("Exact-consumer verification receipt required");
  return {state:reasons.length?"reference-only":"ready-for-source-review",reasons,source:sourceURL(d)};
}
function validReceipt(s,repo){
  try{const u=new URL(s);return u.origin==="https://github.com"&&u.pathname.toLowerCase().startsWith("/"+repo.toLowerCase()+"/actions/runs/")&&/^\d+(?:\/job\/\d+)?$/.test(u.pathname.slice(("/"+repo+"/actions/runs/").length));}catch{return false;}
}
