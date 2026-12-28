import test from "node:test";
import assert from "node:assert/strict";
import {makeBrief,illustrate} from "./field.mjs";
const agri={nutrient:"Protein",unit:"g/day",required:"50",available:"40",yieldPerPurchase:"10",fee:"4",currency:"USD"};
const wave={feedback:"-0.8",amplitude:"0.1",gain:"2",rate:"48000"};
const energy={unit:"kWh",period:"1 hour",net:"2, -5, +3",reserve:"0"};
for(const [k,r] of Object.entries({agri,wave,energy}))test(k+" portable request",()=>{const b=makeBrief(k,r,"<script> safe text");assert.match(b.verificationStatus,/^requested/);assert.equal(b.pinnedEvidence.revision.length,40);assert.ok(b.pinnedEvidence.declarations.length>1);assert.equal(JSON.parse(JSON.stringify(b)).context,"<script> safe text");assert.equal(b.schemaVersion,1);});
test("preserves exact signed schedule strings",()=>assert.deepEqual(makeBrief("energy",energy).inputs.net,["2","-5","3"]));
for(const [k,r] of [["agri",{...agri,fee:"-1"}],["wave",{...wave,feedback:"NaN"}],["energy",{...energy,net:"1,,2.5"}],["energy",{...energy,reserve:"1.5"}],["energy",{...energy,net:Array(97).fill("1").join(",")}],["unknown",{}]])test("reject malformed "+k+" request "+JSON.stringify(r).slice(0,90),()=>assert.throws(()=>makeBrief(k,r)));

const values=(k,r)=>illustrate(makeBrief(k,r)).rows.map(x=>x.value);
test("agri exact fractional purchase and cost",()=>assert.deepEqual(values("agri",{...agri,required:"1.03",available:"0.7",yieldPerPurchase:"0.2",fee:"0.3"}).slice(0,3),["33/100","33/20","99/200"]));
test("agri no deficit and zero-yield infeasibility",()=>{assert.deepEqual(values("agri",{...agri,available:"60",yieldPerPurchase:"0"}).slice(0,3),["0","0","0"]);assert.match(values("agri",{...agri,yieldPerPurchase:"0"})[1],/Impossible/);});
test("wave exact boundary, failure, unstable feedback",()=>{assert.deepEqual(values("wave",{...wave,feedback:"0.8"}).slice(0,3),["1/2","1","Passes under stated assumptions"]);assert.match(values("wave",{...wave,gain:"2.01"})[2],/Not established/);assert.match(values("wave",{...wave,feedback:"-1"})[0],/Outside/);});
test("energy signed prefix and reserve, cycle",()=>assert.deepEqual(values("energy",{...energy,reserve:"1"}).slice(0,6),["-3","2","6","4","0","Yes"]));
test("energy handles all-negative and huge integers exactly",()=>{assert.deepEqual(values("energy",{...energy,net:"-3,-2"}).slice(0,6),["-5","0","5","5","-5","No"]);assert.equal(values("energy",{...energy,net:"9007199254740993,-9007199254740993"})[2],"9007199254740993");});
