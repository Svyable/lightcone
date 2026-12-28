// Dependency-free DOM smoke harness for the real page module; not a rendering test.
import assert from "node:assert/strict";
import fs from "node:fs";
class Node {
  constructor(tag){this.tag=tag;this.children=[];this.events={};this.style={};this.value="";this.disabled=false;this.textContent=""}
  append(...children){this.children.push(...children);if(children[0]?.tag==="option"&&!this.value)this.value=children[0].value}
  replaceChildren(...children){this.children=children}
  setAttribute(name,value){this[name]=String(value)}
  addEventListener(name,callback){this.events[name]=callback}
  fire(name){this.events[name]?.()}
  focus(){this.focused=true}
}
const html=fs.readFileSync(new URL("./index.html",import.meta.url),"utf8");
const nodes=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,new Node("element")]));
nodes.budget.value="8"; nodes.budget.max="30";
const get=id=>{assert(nodes[id],"Missing page element #"+id);return nodes[id]};
globalThis.document={getElementById:get,createElement:tag=>new Node(tag),createElementNS:(_,tag)=>new Node(tag),
  createTextNode:text=>({textContent:text})};
globalThis.fetch=async url=>{
  assert.equal(url,"./sample.json");
  return {ok:true,json:async()=>JSON.parse(fs.readFileSync(new URL("./sample.json",import.meta.url),"utf8"))};
};
await import("./lab.mjs");
// Module initializes asynchronously after the sample fetch.
await new Promise(resolve=>setTimeout(resolve,10));
assert.equal(get("controls").disabled,false);
// Browser selects first option automatically, emulate it in this harness.
if(!get("scenario").value){get("scenario").value="shared";get("scenario").fire("change")}
assert.match(get("notice").textContent,/Arrival queue accepts 0; Breadth-first accepts 8; Dependency-aware accepts 8/);
assert.equal(get("cards").children.length,3);
assert.equal(get("graph-table").children.length,12);
assert.equal(get("ledger").children.length,8);
assert.equal(get("diagram").children[0].tag,"svg");
assert.equal(get("pilot").children.length,3);
get("policy").value="fifo";get("policy").fire("change");
assert.equal(get("ledger").children.length,8);
get("reset").fire("click");
assert.equal(get("budget").value,"0");
assert.match(get("notice").textContent,/Arrival queue accepts 0; Breadth-first accepts 0; Dependency-aware accepts 0/);
get("next").fire("click");
assert.equal(get("budget").value,"1");
get("scenario").value="flat";get("scenario").fire("change");
assert.equal(get("graph-table").children.length,8);
assert.match(get("notice").textContent,/Arrival queue accepts 1; Breadth-first accepts 1; Dependency-aware accepts 1/);
get("budget").value="30";get("budget").fire("input");
assert.equal(get("next").disabled,true);
assert.match(get("notice").textContent,/Arrival queue accepts 8; Breadth-first accepts 8; Dependency-aware accepts 8/);
console.log("Page module smoke checks passed: real handlers, scenario changes, policy display, reset, +1, budget slider, SVG/table/ledger.");
