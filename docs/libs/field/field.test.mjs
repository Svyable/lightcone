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

const fourier={unit:"V",samples:"1,0",reported:"2"};
test("Fourier exact pinned source energy receipt",()=>{const b=makeBrief("fourier",fourier);assert.equal(b.pinnedEvidence.revision,"5e76d62538bb053a573c192e145814175bc82330");assert.equal(b.pinnedEvidence.source,"https://github.com/Svyable/WaveLib/blob/5e76d62538bb053a573c192e145814175bc82330/WaveLib/Seed/NativeFourier.lean");assert.equal(b.pinnedEvidence.ci,"https://github.com/Svyable/WaveLib/actions/runs/52359047635/job/161945946002");assert.match(b.pinnedEvidence.status,/not merged/);assert.deepEqual(b.pinnedEvidence.declarations,["WaveLib.Spectrum.dftBin_energy"]);assert.deepEqual(values("fourier",fourier).slice(0,6),["2","1","2","1","2","0"]);assert.match(values("fourier",fourier)[6],/bins not verified/);});
test("Fourier signed fractions, mismatch, and normalization reference",()=>{assert.deepEqual(values("fourier",{...fourier,samples:"-0.5, +0.25",reported:"0.3125"}).slice(0,6),["2","5/16","5/8","5/16","5/16","-5/16"]);assert.match(values("fourier",{...fourier,reported:"1"})[6],/Mismatch/);});
test("Fourier singleton, zero, huge exact integer",()=>{assert.deepEqual(values("fourier",{...fourier,samples:"0",reported:"0"}).slice(0,6),["1","0","0","0","0","0"]);assert.equal(values("fourier",{...fourier,samples:"9007199254740993",reported:"0"})[2],"81129638414606699710187514626049");});
test("Fourier rejects empty, malformed, oversize, negative total",()=>{for(const samples of ["","1,,2","1,","NaN","1e3","1.2.3",Array(97).fill("1").join(",")])assert.throws(()=>makeBrief("fourier",{...fourier,samples}));assert.throws(()=>makeBrief("fourier",{...fourier,reported:"-1"}));assert.equal(makeBrief("fourier",{...fourier,samples:Array(96).fill("-1").join(" ")}).inputs.samples.length,96);});
