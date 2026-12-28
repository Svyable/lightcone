import test from "node:test";
import assert from "node:assert/strict";
import {makeBrief} from "./field.mjs";
const agri={nutrient:"Protein",unit:"g/day",required:"50",available:"40",yieldPerPurchase:"10",fee:"4",currency:"USD"};
const wave={feedback:"-0.8",amplitude:"0.1",gain:"2",rate:"48000"};
const energy={unit:"kWh",period:"1 hour",net:"2, -5, +3",reserve:"0"};
for(const [k,r] of Object.entries({agri,wave,energy}))test(k+" portable request",()=>{const b=makeBrief(k,r,"<script> safe text");assert.match(b.verificationStatus,/^requested/);assert.equal(b.pinnedEvidence.revision.length,40);assert.ok(b.pinnedEvidence.declarations.length>1);assert.equal(JSON.parse(JSON.stringify(b)).context,"<script> safe text");assert.equal(b.schemaVersion,1);});
test("preserves exact signed schedule strings",()=>assert.deepEqual(makeBrief("energy",energy).inputs.net,["2","-5","3"]));
for(const [k,r] of [["agri",{...agri,fee:"-1"}],["wave",{...wave,feedback:"NaN"}],["energy",{...energy,net:"1,,2.5"}],["energy",{...energy,reserve:"1.5"}],["energy",{...energy,net:Array(97).fill("1").join(",")}],["unknown",{}]])test("reject malformed "+k+" request "+JSON.stringify(r).slice(0,90),()=>assert.throws(()=>makeBrief(k,r)));
