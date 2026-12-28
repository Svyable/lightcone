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

test("Field desk exposes new models in choices, cards, select and working preset routes",()=>{
 const html=readFileSync(new URL("./index.html",import.meta.url),"utf8");
 for(const k of ["spill","nutrient","pump","embodied","onesided"]){
  assert.match(html,new RegExp('data-choice="'+k+'"'));
  assert.match(html,new RegExp('id="'+k+'"'));
  assert.match(html,new RegExp('<option value="'+k+'"'));
  assert.match(html,new RegExp('data-brief="'+k+'"'));
 }
 for(const preset of ["sharp","positive","low"])assert.ok(html.includes('data-spill-preset="'+preset+'"'));
 for(const preset of ["closed","half","signed"])assert.ok(html.includes('data-nutrient-preset="'+preset+'"'));
 for(const preset of ["valid","water-only","changed","slack"])assert.ok(html.includes('data-pump-preset="'+preset+'"'));
 assert.equal([...html.matchAll(/data-choice="/g)].length,10);
});

const pump={unit:"m³",period:"one irrigation period",lossUnit:"loss",needs:"4,5",curvature:"1,1",rates:"1,2",water:"4",energy:"6",waterPrice:"2",energyPrice:"2",comparison:"1,2",comparisonWater:"",comparisonEnergy:""};
test("Pump certificate preserves exact native proof provenance and local-only status",()=>{
 const b=makeBrief("pump",pump);
 assert.equal(b.pinnedEvidence.revision,"5300704c1457a4d744628634159dfca9801ec50e");
 assert.match(b.pinnedEvidence.source,/agri-energy-mel-pump-scarcity\/PumpScarcityBridge\.lean$/);
 assert.match(b.pinnedEvidence.localReceipt,/agri-energy-mel-pump-scarcity\/verification\.json$/);
 assert.ok(b.pinnedEvidence.declarations.includes("PumpScarcityBridge.certified_loss_gap"));
 assert.ok(b.pinnedEvidence.declarations.includes("PumpScarcityBridge.changed_budget_certificate"));
 assert(!Object.hasOwn(b.pinnedEvidence,"ci"));assert.match(b.pinnedEvidence.status,/no hosted CI/);
 assert.match(b.verificationStatus,/^requested/);
 assert.deepEqual(b.inputs.rates,["1","2"]);
});
test("Pump exact native two-resource example: delivery 2,2 and loss 13",()=>{
 const r=result("pump",pump);
 assert.equal(r["Combined marginal scarcity charge per plot (loss / m³)"],"4, 6");
 assert.equal(r["Clipped delivery per plot (m³)"],"2, 2");
 assert.equal(r["Water used (m³)"],"4");assert.equal(r["Pumping electricity used (kWh)"],"6");
 assert.equal(r["Water slack (m³)"],"0");assert.equal(r["Electricity slack (kWh)"],"0");
 assert.equal(r["Water price × water slack (loss)"],"0");assert.equal(r["Electricity price × electricity slack (loss)"],"0");
 assert.equal(r["Stationarity residual per plot (loss / m³)"],"0, 0");
 assert.equal(r["Both complementary-slackness products zero?"],"Yes");
 assert.equal(r["Candidate quadratic shortage loss (loss)"],"13");
 assert.match(r["Supplied-price certificate"],/^Passes/);
 assert.equal(r["Exact comparison loss gap (loss)"],"5");
 assert.equal(r["Certified minimum loss gap (loss)"],"5");
});
test("Pump water-only comparator fails electricity cap; no certified bound is printed",()=>{
 const r=result("pump",{...pump,comparison:"0,4"});
 assert.equal(r["Comparison within water budget?"],"Yes");
 assert.equal(r["Comparison pumping electricity used (kWh)"],"8");
 assert.equal(r["Comparison within electricity budget?"],"No");
 assert.match(r["Comparison feasibility"],/water fits/);
 assert.match(r["Comparison proof bound"],/^Not established/);
 assert(!Object.hasOwn(r,"Supporting improvement upper bound (loss)"));
 assert(!Object.hasOwn(r,"Certified minimum loss gap (loss)"));
});
test("Pump changed budgets support upper bound, including signed negative bound",()=>{
 let r=result("pump",{...pump,comparison:"2,3",comparisonWater:"5",comparisonEnergy:"8"});
 assert.equal(r["Comparison quadratic shortage loss (loss)"],"8");
 assert.equal(r["Comparison improvement in loss (loss)"],"5");
 assert.equal(r["Supporting improvement upper bound (loss)"],"6");
 assert.match(r["Supporting budget certificate"],/^Passes/);
 assert(!Object.hasOwn(r,"Certified minimum loss gap (loss)"));
 r=result("pump",{...pump,comparison:"1,1",comparisonWater:"2",comparisonEnergy:"3"});
 assert.equal(r["Comparison improvement in loss (loss)"],"-12");
 assert.equal(r["Supporting improvement upper bound (loss)"],"-10");
 assert.match(r["Supporting budget certificate"],/^Passes/);
});
test("Pump failed primal or price-slack certificate never reports optimum or support",()=>{
 let r=result("pump",{...pump,waterPrice:"4",energyPrice:"4"});
 assert.equal(r["Clipped delivery per plot (m³)"],"0, 0");
 assert.equal(r["Candidate within water budget?"],"Yes");
 assert.equal(r["Both complementary-slackness products zero?"],"No");
 assert.match(r["Supplied-price certificate"],/^Not established/);
 assert(!Object.hasOwn(r,"Supporting improvement upper bound (loss)"));
 r=result("pump",{...pump,waterPrice:"0",energyPrice:"0"});
 assert.equal(r["Candidate within electricity budget?"],"No");
 assert.match(r["Supplied-price certificate"],/^Not established/);
 assert(!Object.hasOwn(r,"Certified minimum loss gap (loss)"));
});
test("Pump exact fractional, zero price slack and boundary stationarity",()=>{
 const r=result("pump",{...pump,needs:"1",curvature:"0.5",rates:"1.5",water:"0.5",energy:"1",waterPrice:"0.5",energyPrice:"0",comparison:"0.25"});
 assert.equal(r["Clipped delivery per plot (m³)"],"1/2");
 assert.equal(r["Pumping electricity used (kWh)"],"3/4");
 assert.equal(r["Electricity slack (kWh)"],"1/4");
 assert.equal(r["Candidate quadratic shortage loss (loss)"],"1/8");
 assert.equal(r["Certified minimum loss gap (loss)"],"5/32");
 assert.match(r["Supplied-price certificate"],/^Passes/);
 const b=result("pump",{...pump,needs:"0",curvature:"1",rates:"1",water:"0",energy:"0",comparison:"0"});
 assert.equal(b["Clipped delivery per plot (m³)"],"0");
 assert.equal(b["One-sided stationarity and interior equality?"],"Pass");
 assert.match(b["Supplied-price certificate"],/^Passes/);
});
test("Pump optional comparator and budget overrides, huge exact amounts",()=>{
 let b=makeBrief("pump",{...pump,comparison:"",comparisonWater:"",comparisonEnergy:""});
 assert.deepEqual(b.inputs.comparison,[]);assert.equal(b.inputs.comparisonEnergy,"");
 let r=result("pump",{...pump,comparison:""});
 assert.match(r["Comparison proof bound"],/No comparison plan supplied/);
 assert(!Object.hasOwn(r,"Supporting improvement upper bound (loss)"));
 r=result("pump",{...pump,needs:"9007199254740993",curvature:"1",rates:"1",water:"9007199254740993",energy:"9007199254740993",waterPrice:"0",energyPrice:"0",comparison:""});
 assert.equal(r["Clipped delivery per plot (m³)"],"9007199254740993");
 assert.match(r["Supplied-price certificate"],/^Passes/);
});
test("Pump validates length, strict positive coefficients/rates, exact nonnegative data",()=>{
 for(const bad of [{needs:""},{needs:"4,-5"},{curvature:"1"},{curvature:"1,0"},{curvature:"1,-1"},{rates:"1,0"},{rates:"1e1,2"},{rates:"1,2,3"},{water:"-1"},{energy:"NaN"},{waterPrice:"-2"},{energyPrice:"-1"},{comparison:"1"},{comparison:"1,,2"},{comparison:"-1,2"},{comparisonWater:"-1"}])assert.throws(()=>makeBrief("pump",{...pump,...bad}));
 assert.equal(makeBrief("pump",{...pump,comparison:"",comparisonWater:"5"}).inputs.comparisonWater,"5");
});


const embodied={unit:"unit",resource:"kg",damageUnit:"cost",demand:"0,1",technology:"0,1,0,0",inverse:"1,1,0,1",intensity:"1,0",tau:"2",damageCoefficient:"1",benefitLinear:"0,4",benefitCurvature:"1,1"};
const embRows=(r)=>Object.fromEntries(illustrate(makeBrief("embodied",r)).rows.map(({label,value})=>[label,value]));
test("embodied native two-sector demo, exact support and demand response",()=>{
 const r=embRows(embodied);assert.equal(r["Exact modeled gross output x"],"1, 1");assert.equal(r["Direct-only final-demand resource (kg)"],"0");assert.equal(r["Total embodied resource (kg)"],"1");assert.equal(r["Embodied rates per unit of final demand (kg / unit)"],"1, 1");assert.equal(r["Supporting per-unit sector charges (cost / unit)"],"2, 2");assert.equal(r["Total charge bill (not total damage)"],"2");assert.match(r["Modeled welfare certificate"],/^Passes/);
});
test("embodied wrong inverse suppresses result",()=>{const r=embRows({...embodied,inverse:"1,0,0,1"});assert.equal(r["(I − A)L = I?"],"No");assert.match(r["Accounting certificate"],/^Not established/);assert.equal(r["Total embodied resource (kg)"],undefined)});
test("embodied wrong tau suppresses supporting charges; wrong price response fails welfare",()=>{const r=embRows({...embodied,tau:"1"});assert.match(r["Supplied support slope certificate"],/^Not established/);assert.equal(r["Supporting per-unit sector charges (cost / unit)"],undefined);assert.match(embRows({...embodied,benefitLinear:"0,3"})["Modeled welfare certificate"],/^Not established/)});
test("embodied exact decimals, one-sector example and optional welfare skip",()=>{const r=embRows({...embodied,demand:"0.5",technology:"0.5",inverse:"2",intensity:"0.3",tau:"0.6",benefitLinear:"",benefitCurvature:""});assert.equal(r["Total embodied resource (kg)"],"3/10");assert.equal(r["Upstream resource omitted by direct-only (kg)"],"3/20");assert.equal(r["Total modeled quadratic damage (cost)"],"9/100");assert.equal(r["Supporting per-unit sector charges (cost / unit)"],"9/25");assert.match(r["Modeled welfare certificate"],/^Not tested/)});
test("embodied shape, nonnegative data and partial benefit input gates",()=>{for(const r of [{...embodied,technology:"0,1"},{...embodied,inverse:"1,-1,0,1"},{...embodied,benefitCurvature:""},{...embodied,benefitCurvature:"0,1"}])assert.throws(()=>makeBrief("embodied",r))});
test("embodied field discoverability and exact held receipt",()=>{const html=readFileSync(new URL("./index.html",import.meta.url),"utf8");assert.match(html,/data-choice="embodied"/);assert.match(html,/id="embodied"/);assert.match(html,/option value="embodied"/);const b=makeBrief("embodied",embodied);assert.equal(b.pinnedEvidence.revision,"5e6131ef68335d783e22bfc68000ce2fd8bf74b4");assert.match(b.pinnedEvidence.status,/no hosted CI/);assert.ok(!b.pinnedEvidence.ci);});

const oneSide={unit:"V",sampleCount:"4",bins:"1,1,1",samples:"1,0,0,0"};
const oneRows=r=>Object.fromEntries(illustrate(makeBrief("onesided",r)).rows.map(({label,value})=>[label,value]));
test("one-sided N=4 versus N=5 identical stored impulse array",()=>{const even=oneRows(oneSide),odd=oneRows({...oneSide,sampleCount:"5",samples:"1,0,0,0,0"});assert.equal(even["DC-through-floor(N/2) weights"],"1, 2, 1");assert.equal(odd["DC-through-floor(N/2) weights"],"1, 2, 2");assert.equal(even["Weighted unnormalized full DFT energy (V²)"],"4");assert.equal(odd["Weighted unnormalized full DFT energy (V²)"],"5");assert.equal(odd["Nyquist singleton"],"None for odd sample count");assert.match(odd["Exact energy accounting"],/^Matches necessary/);});
test("one-sided DC-only N=1, Nyquist at N=2, raw half-sum ambiguity",()=>{assert.equal(oneRows({ ...oneSide,sampleCount:"1",bins:"4",samples:"2"})["Weighted unnormalized full DFT energy (V²)"],"4");assert.equal(oneRows({...oneSide,sampleCount:"2",bins:"1,1",samples:"1,0"})["DC-through-floor(N/2) weights"],"1, 1");const dc=oneRows({...oneSide,bins:"4,0,0",samples:""}),mid=oneRows({...oneSide,bins:"0,4,0",samples:""});assert.equal(dc["Raw stored sum (V²)"],mid["Raw stored sum (V²)"]);assert.equal(mid["Weighted unnormalized full DFT energy (V²)"],"8");assert.match(dc["Exact energy accounting"],/^Conditional/);});
test("one-sided exact fractional energies and scalar mismatch",()=>{const r=oneRows({...oneSide,sampleCount:"3",bins:"0.25,0.25",samples:"0.5,0,0"});assert.equal(r["Implied sample sum of squares (V²)"],"1/4");assert.equal(r["Weighted minus expected (V²)"],"0");assert.match(oneRows({...oneSide,bins:"1,2,1"})["Exact energy accounting"],/^Mismatch/);assert.match(oneRows({...oneSide,bins:"0,2,0"})["Exact energy accounting"],/individual DFT bins not verified/);});
test("one-sided rejects malformed, negative, wrong count and sample mismatch",()=>{for(const r of [{...oneSide,sampleCount:"0"},{...oneSide,sampleCount:"97"},{...oneSide,sampleCount:"4.5"},{...oneSide,bins:"1,1"},{...oneSide,bins:"1,-1,1"},{...oneSide,bins:"1,,1,1"},{...oneSide,samples:"1,0"}])assert.throws(()=>makeBrief("onesided",r));});
test("one-sided model export uses exact local-only proof receipt",()=>{const b=makeBrief("onesided",oneSide);assert.equal(b.pinnedEvidence.revision,"7b505b491736242bbbe60fb7ccff83dcafeaa0dc");assert.equal(b.pinnedEvidence.source,"https://github.com/Svyable/WaveLib/blob/7b505b491736242bbbe60fb7ccff83dcafeaa0dc/WaveLib/Seed/OneSidedFourier.lean");assert.equal(b.pinnedEvidence.localReceipt,"https://github.com/Svyable/WaveLib/blob/7b505b491736242bbbe60fb7ccff83dcafeaa0dc/docs/verification/one-sided-fourier-narrow/README.md");assert.ok(!b.pinnedEvidence.ci);assert.match(b.pinnedEvidence.status,/no hosted CI/);});
