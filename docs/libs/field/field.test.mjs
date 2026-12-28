import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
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

const risk={unit:"crop units/season",outcomes:"6,0",weights:"0.5,0.5",target:"5"};
test("Risk portable request pins actual local native theorem evidence, not hosted CI",()=>{
 const b=makeBrief("risk",risk,"Illustrative forecast only");
 assert.equal(b.pinnedEvidence.revision,"813dc08cf0e202521f9e4f654a059d7138179952");
 assert.equal(b.pinnedEvidence.source,"https://github.com/Svyable/lightcone/blob/813dc08cf0e202521f9e4f654a059d7138179952/experiments/agricultural-risk-bridge/AgriculturalRiskBridge.lean");
 assert.equal(b.pinnedEvidence.localReceipt,"https://github.com/Svyable/lightcone/blob/813dc08cf0e202521f9e4f654a059d7138179952/experiments/agricultural-risk-bridge/verification.json");
 assert(!Object.hasOwn(b.pinnedEvidence,"ci"));assert.match(b.pinnedEvidence.status,/no hosted CI/);
 assert.match(b.verificationStatus,/^requested/);
 assert.deepEqual(JSON.parse(JSON.stringify(b)).inputs.weights,["0.5","0.5"]);
});
test("Risk equal two-scenario harvest exactly matches checked theorem",()=>{
 assert.deepEqual(values("risk",risk).slice(0,9),["2","1","3","9","5/2","1/2","No","No","0"]);
});
test("Risk zero-mass bad state: statistical zero is not universal guarantee",()=>{
 const v=values("risk",{...risk,weights:"1,0"});
 assert.deepEqual(v.slice(0,9),["2","1","6","0","0","0","Yes","No","1"]);
 assert.match(v[9],/Universal coverage is false/);
});
test("Risk equality at target is not strict failure; singleton and negative outcomes",()=>{
 assert.deepEqual(values("risk",{...risk,outcomes:"-2.5",weights:"1",target:"-2.5"}).slice(0,9),["1","1","-5/2","0","0","0","Yes","Yes","0"]);
});
test("Risk exact negative fractional outcomes and unequal decimal weights",()=>{
 // Probabilities 1/10 and 9/10; outcomes -1/2 and 1/4; threshold 0.
 assert.deepEqual(values("risk",{...risk,outcomes:"-0.5,+0.25",weights:"0.1 0.9",target:"0"}).slice(0,9),["2","1","7/40","81/1600","1/20","1/10","No","No","0"]);
});
test("Risk exact large values and 96-item length boundary",()=>{
 assert.equal(values("risk",{...risk,outcomes:"9007199254740993",weights:"1",target:"0"})[2],"9007199254740993");
 const b=makeBrief("risk",{...risk,outcomes:Array(96).fill("0").join(","),weights:["1",...Array(95).fill("0")].join(",")});
 assert.equal(b.inputs.outcomes.length,96);
 assert.throws(()=>makeBrief("risk",{...risk,outcomes:Array(97).fill("0").join(","),weights:["1",...Array(96).fill("0")].join(",")}));
});
test("Risk rejects nonnormalized, mismatched, malformed or negative weights instead of normalizing",()=>{
 for(const weights of ["","0.5","0.5,0.4","1,1","-0.1,1.1","-0,1","NaN,1","1e0,0","0.5,,0.5","1,","0,0"])assert.throws(()=>makeBrief("risk",{...risk,weights}));
 assert.throws(()=>makeBrief("risk",{...risk,outcomes:"6,NaN"}));
 assert.throws(()=>makeBrief("risk",{...risk,target:"1e3"}));
 assert.doesNotThrow(()=>makeBrief("risk",{...risk,weights:"0.1000000000000000000000000000000000001,0.8999999999999999999999999999999999999"}));
 assert.throws(()=>makeBrief("risk",{...risk,weights:"0.1000000000000000000000000000000000001,0.9"}));
});

const spill={unit:"kWh",period:"1 hour",net:"3,-2,3",reserve:"0",capacity:"2",initial:"2"};
const ledger={nutrient:"Illustrative conserved nutrient",unit:"kg",weights:"1,1",opening:"2,0",internal:"-1,1",imports:"0,0",exports:"0,0",leached:"0,0",closing:"1,1"};
const result=(k,r)=>Object.fromEntries(illustrate(makeBrief(k,r)).rows.map(({label,value})=>[label,value]));
test("Spill portable receipt points at exact held local proof; no hosted CI attribution",()=>{
 const b=makeBrief("spill",spill);
 assert.equal(b.pinnedEvidence.revision,"2e1aae002a6cc250a1f13666a52ffe8d88ae23cf");
 assert.match(b.pinnedEvidence.localReceipt,/spill-capacity-draft\.md$/);
 assert.ok(b.pinnedEvidence.declarations.includes("EnergyLib.Storage.spill_capacity_iff"));
 assert(!Object.hasOwn(b.pinnedEvidence,"ci"));assert.match(b.pinnedEvidence.status,/no hosted CI/);
 assert.ok(b.comparisonEvidence[0].declarations.includes("EnergyLib.Storage.free_initial_iff"));
 assert.match(b.verificationStatus,/^requested/);
});
test("Spill sharp chronology: range 4, drawdown 2, exact greedy state and spill",()=>{
 const r=result("spill",spill);
 assert.equal(r["Cumulative increments (kWh)"],"0, 3, 1, 4");
 assert.equal(r["Full no-spill prefix range (kWh)"],"4");
 assert.equal(r["Maximum chronological drawdown (kWh)"],"2");
 assert.equal(r["Attaining drawdown boundaries"],"1 → 2");
 assert.equal(r["Minimum no-spill capacity, free opening (kWh)"],"4");
 assert.equal(r["Minimum spill-allowed capacity, free opening (kWh)"],"2");
 assert.equal(r["Fixed opening, no spill"],"Infeasible");
 assert.match(r["Fixed opening, optional spill"],/^Feasible/);
 assert.equal(r["Greedy retained trajectory (kWh)"],"2, 2, 0, 2");
 assert.equal(r["Voluntary spill per period (kWh)"],"3, 0, 1");
 assert.equal(r["Total voluntary spill (kWh)"],"4");
});
test("Spill positive increments and huge exact inputs",()=>{
 let r=result("spill",{...spill,net:"1,1,1",capacity:"0",initial:"0"});
 assert.equal(r["Minimum spill-allowed capacity, free opening (kWh)"],"0");
 assert.equal(r["Minimum no-spill capacity, free opening (kWh)"],"3");
 assert.equal(r["Total voluntary spill (kWh)"],"3");
 r=result("spill",{...spill,net:"9007199254740993,-9007199254740993",capacity:"9007199254740993",initial:"9007199254740993"});
 assert.equal(r["Maximum chronological drawdown (kWh)"],"9007199254740993");
});
test("Spill fixed opening failure distinguishes capacity from opening and diagnostic trajectory",()=>{
 let r=result("spill",{...spill,net:"-2,3",capacity:"2",initial:"1"});
 assert.match(r["Candidate capacity (free opening) with spill"],/^Feasible/);
 assert.equal(r["Fixed opening, optional spill"],"Infeasible");
 assert.match(r["First reserve violation"],/^Boundary 1/);
 assert(!Object.hasOwn(r,"Total voluntary spill (kWh)"));
 r=result("spill",{...spill,initial:"3"});assert.match(r["Greedy trajectory"],/^Not generated/);
});
test("Spill reserve and rational increments exact; no cyclic condition",()=>{
 const r=result("spill",{...spill,net:"1.5,-0.75,1",reserve:"0.25",capacity:"1",initial:"1"});
 assert.equal(r["Minimum no-spill capacity, free opening (kWh)"],"2");
 assert.equal(r["Minimum spill-allowed capacity, free opening (kWh)"],"1");
 assert.equal(r["Greedy retained trajectory (kWh)"],"1, 1, 1/4, 1");
 assert.equal(r["Total voluntary spill (kWh)"],"7/4");
 assert.match(r.Boundary,/No rate.*cyclic-return/);
 for(const bad of [{reserve:"-1"},{capacity:"-1"},{initial:"NaN"},{net:"1,,2"},{net:""},{net:Array(97).fill("0").join(",")}])assert.throws(()=>makeBrief("spill",{...spill,...bad}));
});
test("Nutrient proof receipt local-only and vectors in exact order",()=>{
 const b=makeBrief("nutrient",ledger);
 assert.equal(b.pinnedEvidence.revision,"f446859ba9c5e646520e3c8b6a59e09ca64e8eb5");
 assert.match(b.pinnedEvidence.localReceipt,/agri-chemlib-nutrient-mass\/verification\.json$/);
 assert.ok(b.pinnedEvidence.declarations.includes("NutrientMassBridge.weighted_update_eq_balance"));
 assert(!Object.hasOwn(b.pinnedEvidence,"ci"));
 assert.match(b.pinnedEvidence.status,/no hosted CI/);
 assert.deepEqual(b.inputs.internal,["-1","1"]);
});
test("Nutrient internal transfer 2→2 and half external export 2→1.5",()=>{
 let r=result("nutrient",ledger);
 assert.equal(r["Weighted opening inventory (kg)"],"2");
 assert.equal(r["Observed weighted internal change (kg)"],"0");
 assert.equal(r["Reported weighted closing (kg)"],"2");
 assert.equal(r["Cell-wise observed update mismatch"],"None");
 assert.match(r["Ledger assessment"],/remaining unverified|remain unverified/);
 r=result("nutrient",{...ledger,exports:"0,0.5",closing:"1,0.5"});
 assert.equal(r["Weighted external exports (kg)"],"1/2");
 assert.equal(r["Predicted weighted closing if internally conserved (kg)"],"3/2");
 assert.equal(r["Reported weighted closing (kg)"],"3/2");
 assert.equal(r["Reported minus conservative prediction (kg)"],"0");
});
test("Nutrient nonunit positive weights, external flows, exact decimal arithmetic",()=>{
 let r=result("nutrient",{...ledger,weights:"2,1",opening:"1,0",internal:"-0.5,1",imports:"0.25,0",exports:"0,0.5",leached:"0,0.125",closing:"0.75,0.375"});
 assert.equal(r["Weighted opening inventory (kg)"],"2");
 assert.equal(r["Observed weighted internal change (kg)"],"0");
 assert.equal(r["Weighted external imports (kg)"],"1/2");
 assert.equal(r["Weighted external exports (kg)"],"1/2");
 assert.equal(r["Weighted external leaching (kg)"],"1/8");
 assert.equal(r["Reported weighted closing (kg)"],"15/8");
 assert.equal(r["Reported minus full weighted prediction (kg)"],"0");
});
test("Nutrient signed falsifier, nonneutral change and same-total wrong cell ledger",()=>{
 let r=result("nutrient",{...ledger,opening:"1,-1",internal:"0,0",closing:"1,-1"});
 assert.equal(r["Reported weighted closing (kg)"],"0");
 assert.match(r["Zero-total boundary"],/cancel/);
 assert.match(r["Ledger assessment"],/Inventory domain fails/);
 r=result("nutrient",{...ledger,internal:"-1,2",closing:"1,2"});
 assert.equal(r["Observed weighted internal change (kg)"],"1");
 assert.equal(r["Reported minus conservative prediction (kg)"],"1");
 assert.equal(r["Reported minus full weighted prediction (kg)"],"0");
 assert.match(r["Ledger assessment"],/neutrality fails/);
 r=result("nutrient",{...ledger,closing:"0,2"});
 assert.equal(r["Reported minus conservative prediction (kg)"],"0");
 assert.equal(r["Cell-wise observed update mismatch"],"Cells 1, 2");
 assert.match(r["Ledger assessment"],/mismatches/);
});
test("Nutrient rejects zero/negative weights, negative external flux, malformed and unequal vectors",()=>{
 for(const bad of [{weights:"0,1"},{weights:"-1,2"},{imports:"0,-1"},{exports:"NaN,0"},{leached:"0"},{closing:"1,,1"},{opening:""},{internal:"1e3,0"},{weights:Array(97).fill("1").join(",")}])assert.throws(()=>makeBrief("nutrient",{...ledger,...bad}));
 assert.doesNotThrow(()=>makeBrief("nutrient",{...ledger,weights:"3,2"}));
});

test("Field desk exposes both models in choices, cards, select and working preset routes",()=>{
 const html=readFileSync(new URL("./index.html",import.meta.url),"utf8");
 for(const k of ["spill","nutrient"]){
  assert.match(html,new RegExp('data-choice="'+k+'"'));
  assert.match(html,new RegExp('id="'+k+'"'));
  assert.match(html,new RegExp('<option value="'+k+'"'));
  assert.match(html,new RegExp('data-brief="'+k+'"'));
 }
 for(const preset of ["sharp","positive","low"])assert.ok(html.includes('data-spill-preset="'+preset+'"'));
 for(const preset of ["closed","half","signed"])assert.ok(html.includes('data-nutrient-preset="'+preset+'"'));
 assert.equal([...html.matchAll(/data-choice="/g)].length,7);
});
