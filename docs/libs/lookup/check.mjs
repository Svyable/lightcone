import assert from "node:assert/strict";
import fs from "node:fs";
import {readQuery,shareURL,links,assessBraid,sourceURL} from "./core.mjs";
const c=JSON.parse(fs.readFileSync(new URL("./contract.json",import.meta.url),"utf8"));
const r=c.routes;
assert.equal(r.length,8);assert.equal(new Set(r.map(x=>x.owner.toLowerCase())).size,8);
for(const x of r){
 assert.ok(/^[0-9a-f]{40}$/.test(x.source_commit));
 assert.ok(x.source_url===`https://github.com/${x.owner}/blob/${x.source_commit}/${x.source_path}`);
 const q=links({repo:x.owner,q:"α / # &",kind:"modules"},r);
 assert.equal(new URL(q.index).searchParams.get("repo"),x.owner);
 assert.equal(new URL(q.index).searchParams.get("q"),"α / # &");
 assert.equal(new URL(q.index).searchParams.get("tab"),"modules");
 assert.equal(new URL(q.local).searchParams.get("q"),x.mode==="native-q"?"α / # &":null);
 assert.equal(new URL(q.share).searchParams.get("q"),"α / # &");
}
assert.equal(readQuery(new URLSearchParams({repo:"svyable/agrilib",kind:"bad",q:" x "}),r).repo,"Svyable/AgriLib");
assert.equal(links({repo:"matheconlib/matheconlib",q:"Blackwell",kind:"declarations"},r).local,null);
assert.equal(readQuery(new URLSearchParams({repo:"javascript:alert(1)",kind:"bad"}),r).repo,"");
assert.equal(readQuery(new URLSearchParams({q:"x".repeat(300)}),r).q.length,180);
const wave=links({repo:"svyable/wavelib",q:"α + peak # &",kind:"modules"},r);
assert.equal(new URL(wave.local).origin,"https://svyable.github.io");
assert.equal(new URL(wave.local).pathname,"/WaveLib/");
assert.equal(new URL(wave.local).hash,"#catalog");
assert.equal(new URL(wave.local).searchParams.get("q"),"α + peak # &");
assert.equal(new URL(wave.index).searchParams.get("repo"),"Svyable/WaveLib");
assert.equal(new URL(wave.universal).pathname,"/LibLib/lookup/");
assert.deepEqual([...new URL(wave.universal).searchParams.entries()],[["q","α + peak # &"]]);
assert.equal(links({repo:"Svyable/WaveLib",q:"",kind:"modules"},r).universal,null);
assert.equal(links({repo:"Svyable/WaveLib",q:"x\u0000y",kind:"modules"},r).universal,null);
assert.equal(c.universal_lookup.url,"https://svyable.github.io/LibLib/lookup/");
assert.equal(c.universal_lookup.source_commit,"2d1270a41170189f65a65ef5164b5b8087b5123e");
const h="a".repeat(40),j="b".repeat(40);
const record={donor:{repo:"Svyable/AgriLib",commit:h,path:"AgriLib/Test.lean",declaration:"Test.name",status:"merged"},verification:{status:"success",testedCommit:h,receipt:"https://github.com/Svyable/AgriLib/actions/runs/123"},consumer:{repo:"Svyable/WaveLib",commit:j,status:"proposed",lockRepo:"Svyable/AgriLib",lockCommit:h,verificationStatus:"success",testedCommit:j,receipt:"https://github.com/Svyable/WaveLib/actions/runs/456"}};
assert.equal(assessBraid(record).state,"ready-for-source-review");
for(const [key,patch] of [["donor",{status:"proposed"}],["donor",{path:"../Test.lean"}],["donor",{commit:"main"}],["verification",{status:"pending"}],["verification",{testedCommit:j}],["verification",{receipt:"https://example.com/"}],["consumer",{lockCommit:j}],["consumer",{lockRepo:"other/repo"}],["consumer",{testedCommit:h}],["consumer",{verificationStatus:"pending"}]]){
 assert.equal(assessBraid({...record,[key]:{...record[key],...patch}}).state,"reference-only");
}
assert.equal(sourceURL({repo:"../repo",commit:h,path:"T.lean"}),null);
assert.equal(assessBraid({}).state,"reference-only");
console.log("8 route records, WaveLib native query, Universal global query, Unicode round trips, canonical owners, 10 invalid-braid controls and exact-lock gates passed.");
