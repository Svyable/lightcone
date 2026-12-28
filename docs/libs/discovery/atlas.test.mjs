import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {validateCatalog,filterMethods,selectMethod,buildRecipe,recipeText,STATUS} from "./atlas.mjs";
const data=JSON.parse(readFileSync(new URL("./methods.json",import.meta.url),"utf8"));
test("all cards have unique IDs, pinned method evidence and valid categories",()=>{
 assert.equal(validateCatalog(data),data);assert.equal(data.methods.length,12);
 assert.equal(data.methods.filter(m=>m.status==="lean-backed").length,6);
 assert.equal(data.methods.filter(m=>m.status==="experimental").length,2);
 assert.equal(data.methods.filter(m=>m.status==="tool-tested").length,1);
});
test("search combines words, shape and evidence status; clear returns all",()=>{
 assert.equal(filterMethods(data.methods,{query:"Nyquist",type:"symmetry",status:"lean-backed"})[0].id,"mirror-shadow");
 assert.equal(filterMethods(data.methods,{query:"graph retrieval",status:"experimental"})[0].id,"graph-retrieval");assert.equal(filterMethods(data.methods,{type:"retrieval",status:"experimental"}).length,2);
 assert.ok(filterMethods(data.methods,{type:"resources"}).some(m=>m.id==="shared-reserve"));
 assert.equal(filterMethods(data.methods,{status:"lean-backed"}).length,6);
 assert.equal(filterMethods(data.methods,{}).length,12);
 assert.equal(filterMethods(data.methods,{query:"zzqnotamethod999"}).length,0);
});
test("ordered selection is local, duplicate toggle removes, cap enforced",()=>{
 let sel=[];for(const m of data.methods.slice(0,5))sel=selectMethod(sel,m.id,data.methods);
 assert.deepEqual(sel,data.methods.slice(0,4).map(m=>m.id));
 assert.equal(selectMethod(sel,sel[1],data.methods).length,3);
 assert.throws(()=>selectMethod(sel,"unknown",data.methods));
});
test("portable recipe retains exact evidence and says proposed, not proof",()=>{
 const r=buildRecipe(data,["mirror-shadow","pincer-attainment","mirror-shadow"]);
 assert.deepEqual(r.methods.map(m=>m.id),["mirror-shadow","pincer-attainment"]);
 assert.equal(r.sourceRevision,data.sourceRevision);assert.match(r.verificationStatus,/not a new proof/);
 const txt=recipeText(r);assert.match(txt,/Falsifier:/);assert.match(txt,/7b505b49/);assert.match(txt,/not a new proof/);
 assert.throws(()=>buildRecipe(data,["unknown"]));
});
test("fails closed on missing receipt, duplicate ID, unpinned guide or invalid link",()=>{
 const bad=fn=>{const q=structuredClone(data);fn(q);assert.throws(()=>validateCatalog(q));};
 bad(q=>q.methods[0].evidence=q.methods[0].evidence.filter(e=>e.kind!=="receipt"));
 bad(q=>q.methods[1].id=q.methods[0].id);
 bad(q=>q.methods[0].method.url=q.methods[0].method.url.replace(q.sourceRevision,"main"));
 bad(q=>q.methods[0].evidence[0].url="javascript:alert(1)");
 bad(q=>q.methods[0].status="practice");
});
