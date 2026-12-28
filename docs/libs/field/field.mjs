// Portable request, not a proof engine. No network calls, telemetry or storage.
const configs=Object.freeze({
agri:{title:"Finite nutrition availability and repair",repo:"AgriLib",pin:"d0b969001ca092cde3c2e4f71485909523686788",run:"52343171230",path:"AgriLib/Nutrition.lean",declarations:["AgriLib.Nutrition.feasible_iff_fullStock","AgriLib.Nutrition.infeasible_iff_shortage","AgriLib.Nutrition.repair_cost_certificate"],fields:[
["nutrient","Nutrient or illustrative requirement","Protein", "text"],["unit","Common nutrient unit and horizon","g/day","text"],["required","Minimum nutrient amount","50","decimal"],["available","Available usable nutrient amount","40","decimal"],["yieldPerPurchase","Additional nutrient amount per purchase unit","10","decimal"],["fee","Cost per purchase unit","4","decimal"],["currency","Currency or cost unit","USD","text"]],assumptions:["Nonnegative nutrient yields and minimum requirements only.","Independent upper stock bounds; common nutrient unit and time horizon.","Repair cost certificate requires a valid nutrient-yield-per-cost bound for every applicable purchase; zero-cost or constrained alternatives must be handled explicitly.","The input is one nutrient projection, not a full diet; check all other required nutrients, upper limits, preparation loss and actual supply."],request:"Determine shortage from validated data, inspect the native feasibility and repair-cost theorems, then construct a candidate repair and a matching cost certificate if possible. Do not infer attainment from a lower bound alone. Report infeasible or missing evidence separately."},
wave:{title:"Exact rational one-pole headroom",repo:"WaveLib",pin:"b0388036591a3cc984b7a661a930ee6916d0d126",run:"52342994771",path:"WaveLib/OnePole.lean",declarations:["WaveLib.abs_onePole_le","WaveLib.scaled_onePole_no_clip"],fields:[
["feedback","Feedback a (dimensionless)","0.8","signed"],["amplitude","Input bound M (normalized full scale)","0.1","decimal"],["gain","Output gain g (dimensionless)","2","decimal"],["rate","Sample rate in Hz (context only)","48000","decimal"]],assumptions:["Exact rational recurrence y[n+1]=a*y[n]+x[n] with zero initial state.","|a|<1, M >=0, g>=0, |x[n]|<=M at every sample.","g*M<=1-|a| suffices for exact normalized output within [-1,1]; a failed bound is not proof that actual clipping happens.","No floating-point roundoff, analog intersample peaks, compiled DSP or hardware clipping certificate."],request:"Interpret decimal strings as exact rationals. Check the sufficient headroom inequality and input-envelope evidence. Cite or instantiate the pinned theorem; separate observed sample peak from the all-sample bound. If sufficient condition fails, do not claim actual clipping."},
energy:{title:"Ideal finite storage capacity",repo:"EnergyLib",pin:"df93aabdfa07bdbbb346987239cc51aa82636a59",run:"52343144700",path:"EnergyLib/Storage/PrefixCapacity.lean",declarations:["EnergyLib.Storage.free_initial_iff","EnergyLib.Storage.minimum_capacity_attained","EnergyLib.Storage.requiredInitial_unique","EnergyLib.Storage.cyclic_iff"],fields:[
["unit","Energy unit (one consistent unit)","kWh","text"],["period","Period length and schedule context","1 hour","text"],["net","Signed stored-energy changes (comma-separated integers)","2,-5,3","schedule"],["reserve","Minimum reserve in same energy unit","0","integer"]],assumptions:["Fixed prescribed signed stored-energy increments; positive adds energy, negative removes it.","Reserve and capacity enforced at every discrete boundary, including both endpoints.","Initial stored energy is freely selectable; if fixed, check the native fixed_initial_iff instead.","No efficiency loss, power limitation, leakage, curtailment, forecasting, optimization or safety certification."],request:"Compute exact cumulative prefix values, attained extrema, minimum capacity, unique initial state at minimum and trajectory. Check theorem hypotheses and closure only if total net change is zero. Report additional device constraints outside the ideal model separately."},fourier:{title:"Finite Fourier spectral-energy audit",repo:"WaveLib",pin:"5e76d62538bb053a573c192e145814175bc82330",run:"52359047635/job/161945946002",path:"WaveLib/Seed/NativeFourier.lean",proofStatus:"pinned held proof (WaveLib PR #3; ready for review, not merged)",declarations:["WaveLib.Spectrum.dftBin_energy"],fields:[
["unit","Sample amplitude unit (e.g. V or normalized FS)","V","text"],["samples","Real samples: 1–96 signed decimals, comma or space separated","1,0","samples"],["reported","Reported unnormalized total squared bin magnitude (amplitude unit squared)","2","decimal"]],assumptions:["Complete finite nonempty input of N exact real samples, viewed as complex samples with zero imaginary part.","All N bins of the unnormalized DFT with forward sign convention; no double-counting or omitting bins in the reported total.","Parseval gives sum of squared magnitudes = N times sample sum of squares. Dividing spectral energy by N gives the unitary normalization reference.","Matching this scalar energy is necessary, not sufficient, for correct DFT bins. The audit does not establish phases, amplitudes of individual bins, an FFT implementation, float roundoff, or hardware accuracy."],request:"Compute sum of sample squares and exact unnormalized DFT energy reference, then compare the independently reported squared magnitude sum. Check the reported convention and all-bin completeness. A mismatch is incompatible with the exact identity under its assumptions; equality alone does not verify FFT bins. Cite the pinned held theorem, verify individual bins or round-trip separately if needed."},risk:{"title":"Agricultural scenario-risk audit","repo":"lightcone","pin":"813dc08cf0e202521f9e4f654a059d7138179952","path":"experiments/agricultural-risk-bridge/AgriculturalRiskBridge.lean","localReceipt":"experiments/agricultural-risk-bridge/verification.json","proofStatus":"Locally verified held proof; warning-fatal Lean, standard-only named audits and independent target plus fresh kernel replay; no hosted CI or main merge","declarations":["AgriculturalRiskBridge.meanReturn_eq_expect","AgriculturalRiskBridge.returnVariance_eq_expect","AgriculturalRiskBridge.downside_zero_iff_support","AgriculturalRiskBridge.shortageProbability_zero_iff_support","AgriculturalRiskBridge.downside_zero_iff_all_of_positive","AgriculturalRiskBridge.equal_harvest_risk","AgriculturalRiskBridge.zero_mass_bad_harvest"],"fields":[["unit","Common outcome unit and horizon","crop units/season","text"],["outcomes","Scenario outcomes: 1–96 signed decimals, comma or space separated","6,0","samples"],["weights","Scenario probabilities: same length, nonnegative decimals, exact sum 1","0.5,0.5","weights"],["target","Target outcome (same units)","5","signed"]],"assumptions":["Finite complete modeled scenario list with equal-length outcome and probability vectors.","Weights are nonnegative exact rationals with total one; they are user-supplied, not estimated or validated forecasts.","Expected downside is the weighted positive shortfall max(0,target−outcome). Miss probability uses strict shortfall outcome<target.","Zero downside or miss probability means every positive-mass scenario reaches target; a zero-mass scenario may still fail. Full positive support upgrades risk-free to all modeled scenarios.","No empirical crop, weather, default, credit or policy forecast; the analysis does not validate the modeled scenario set."],"request":"Independently check the probability law, mean, centered variance, expected positive deficit, strict miss probability and positive-mass versus universal target coverage. Cite the pinned local Lean adapter and its receipt (not a hosted CI claim). Explain zero-mass bad-state risk, and state how forecast validation or omitted scenarios would affect the decision."},
spill:{"title":"Ideal storage with optional spill","repo":"EnergyLib","pin":"2e1aae002a6cc250a1f13666a52ffe8d88ae23cf","path":"EnergyLib/Storage/SpillCapacity.lean","localReceipt":"docs/receipts/spill-capacity-draft.md","proofStatus":"Locally verified held proof; 20 named standard-only audits, warning-fatal source and actual umbrella builds, independent module kernel replay; no hosted CI or merge","declarations":["EnergyLib.Storage.spill_capacity_iff","EnergyLib.Storage.spill_minimum_capacity_attained","EnergyLib.Storage.spill_fixed_initial_iff","EnergyLib.Storage.spillState_clip","EnergyLib.Storage.greedySpill_bounds","EnergyLib.Storage.spillState_maximal_fixed","EnergyLib.Storage.spill_example_no_spill_capacity"],"fields":[["unit","Stored quantity unit (one consistent unit)","kWh","text"],["period","Period duration / schedule context","1 hour","text"],["net","Signed net increments: 1–96 exact decimals","3,-2,3","samples"],["reserve","Minimum reserve (same unit)","0","decimal"],["capacity","Candidate total capacity","2","decimal"],["initial","Candidate initial inventory","2","decimal"]],"assumptions":["Lossless discrete boundary-state ledger; all increments, reserve, capacity and opening inventory use the same unit.","Positive net increments may be spilled; negative net increments must be served in full. Spill lies between zero and the positive part of the increment.","Reserve and capacity apply at every boundary, including initial and final; no cyclic return is required.","No charge/discharge power rates, leakage, efficiencies, forecasts, grid dispatch, tariffs, equipment or physical safety certificate. The amounts are supplied by the user."],"request":"Calculate the full no-spill prefix range, maximum chronological prefix drawdown, and both attained free-initial capacities. Check fixed initial feasibility for the supplied candidate reserve/capacity/initial and compare with the no-spill case; derive the greedy retained state and valid voluntary spill at every step. If the greedy trajectory violates reserve, it is a diagnostic, not a feasible operating plan. Cite the held native theorems and local receipt; do not claim hosted CI or safety."},
nutrient:{"title":"Weighted open-system nutrient conservation ledger","repo":"lightcone","pin":"f446859ba9c5e646520e3c8b6a59e09ca64e8eb5","path":"experiments/agri-chemlib-nutrient-mass/NutrientMassBridge.lean","localReceipt":"experiments/agri-chemlib-nutrient-mass/verification.json","proofStatus":"Locally verified held AgriLib × Chemlib adapter; warning-fatal compiled native source, 18 named audited declarations and independent module replays; no hosted CI, fresh transitive replay or main merge claimed","declarations":["NutrientMassBridge.weighted_update_eq_balance","NutrientMassBridge.weighted_update_change","NutrientMassBridge.weighted_inventory_nonneg","NutrientMassBridge.weighted_inventory_zero_iff","NutrientMassBridge.closed_transfer_total","NutrientMassBridge.open_transfer_half","NutrientMassBridge.signed_inventory_falsifier"],"fields":[["nutrient","Identified nutrient / conserved quantity","Illustrative conserved nutrient","text"],["unit","Common weighted inventory unit","kg of nutrient","text"],["weights","Positive conversion weight for each cell","1,1","weights"],["opening","Opening cell inventories (nonnegative expected)","2,0","samples"],["internal","Observed signed internal cell changes","-1,1","samples"],["imports","External imports per cell (nonnegative)","0,0","weights"],["exports","External exports per cell (nonnegative)","0,0","weights"],["leached","External leaching per cell (nonnegative)","0,0","weights"],["closing","Reported closing cell inventories (nonnegative expected)","1,1","samples"]],"assumptions":["All finite vectors describe the same ordered cells and conserved nutrient; positive weights convert every cell amount into one common nutrient unit. Weights are not probabilities.","Actual opening and closing inventories and external imports/exports/leaching must be nonnegative. Signed internal changes are allowed; a negative inventory is a failed hypothesis, not a valid stock.","The exact observed internal weighted change must be zero for this conservative accounting test. One observed zero dot product does not establish Chemlib membership in a native stoichiometric conservation subspace.","Internal transfers counted in the internal vector must not be counted again as external mineralization. External imports, exports and leaching are separate and consistently signed.","The supplied observations, physical feasibility, chemical species, reaction extents, attainable rates and agronomic response are not verified."],"request":"Verify positive conversion weights, common units and nonnegative inventory. Calculate weighted opening, observed internal change, weighted external imports/exports/leaching separately, and both conservative closing prediction and full observed per-cell update. Compare actual closing values and weighted total. If observed neutrality or nonnegative inventory fails, mark the conservation theorem inapplicable. Even a matching ledger does not establish empirical data or native conservation-subspace membership; verify those independently. Cite native adapter theorem and local-only receipt."},
pump:{"title":"Joint irrigation water and pump-energy scarcity certificate","repo":"lightcone","pin":"5300704c1457a4d744628634159dfca9801ec50e","path":"experiments/agri-energy-mel-pump-scarcity/PumpScarcityBridge.lean","localReceipt":"experiments/agri-energy-mel-pump-scarcity/verification.json","proofStatus":"Locally verified held native AgriLib × EnergyLib × MathEconLib adapter; warning-fatal direct Lean, 21 named standard-only audits and independent target-module replay; no hosted CI, full fresh replay, fresh Lake build or main merge claimed","declarations":["PumpScarcityBridge.pumpKwh_linear","PumpScarcityBridge.pumpRate_pos","PumpScarcityBridge.atPrices_le_need","PumpScarcityBridge.stationarity_nonneg","PumpScarcityBridge.loss_gap","PumpScarcityBridge.certified_loss_gap","PumpScarcityBridge.certified_strict_optimum","PumpScarcityBridge.changed_budget_certificate","PumpScarcityBridge.demo_prices","PumpScarcityBridge.demo_water_only_falsifier"],"fields":[["unit","Water volume unit (one consistent unit)","m³","text"],["period","Shared budget horizon","one irrigation period","text"],["lossUnit","Quadratic shortage-penalty unit","illustrative penalty units","text"],["needs","Per-plot water need caps (nonnegative exact decimals)","4,5","weights"],["curvature","Per-plot positive penalty coefficient (penalty unit / water unit²)","1,1","weights"],["rates","Per-plot positive fixed pumping rate (kWh / water unit)","1,2","weights"],["water","Available water budget (water units)","4","decimal"],["energy","Available pumping electricity budget (kWh)","6","decimal"],["waterPrice","Proposed nonnegative water price (penalty unit / water unit)","2","decimal"],["energyPrice","Proposed nonnegative electricity price (penalty unit / kWh)","2","decimal"],["comparison","Optional comparison delivery vector (blank = skip)","1,2","weights",true],["comparisonWater","Comparison water budget (blank = current)","","decimal",true],["comparisonEnergy","Comparison electricity budget, kWh (blank = current)","","decimal",true]],"assumptions":["Finite plots in consistent order; water needs, deliveries and water cap share a single volume unit and budget horizon. Electricity is kWh.","Per-plot fixed positive pump rate k_i (kWh per water unit) from ideal fixed positive density/gravity/head/efficiency. Rates are supplied, not measured or verified by the page.","Positive quadratic penalty coefficient η_i has the same objective penalty unit per squared water unit; loss is Σ η_i(need_i − x_i)². Calibration requires independent evidence.","Water and electricity are separate hard budgets; each allocation must be nonnegative and at most its need. Supplied p and q are nonnegative certificate multipliers, not estimated market prices.","Global optimality and support require a feasible proposed price response and p(W−Σx)=q(E−Σk x)=0. Comparison bounds require an actual comparator feasible under its stated budgets.","No arbitrary multiplier existence, solver, empirical agronomy, tariff forecast, equipment/rate/hydraulic or engineering safety claim."],"request":"Derive the clipped response x_i=max(0,need_i−(p+q*k_i)/(2η_i)) using exact rational arithmetic. Independently check physical units, supplied positive rates/penalties, primal feasibility, one-sided stationarity and complementary slackness for both budgets. Only with valid supplied prices cite the native unique-optimality and quantitative loss-gap certificate. If a comparator is supplied, test it against its own water and electricity caps; apply the supporting improvement bound p(W'−W)+q(E'−E) only for valid baseline certificate and feasible comparator. Distinguish a signed bound from exact finite welfare changes, and never infer arbitrary multiplier existence or empirical proof from a failed candidate."},
embodied:{"title":"Embodied resource and pollution accountant","repo":"lightcone","pin":"5e6131ef68335d783e22bfc68000ce2fd8bf74b4","path":"experiments/embodied-pigou/EmbodiedPigou.lean","localReceipt":"experiments/embodied-pigou/verification.json","proofStatus":"Locally verified held native MathEconLib client; 20 named standard-only audits, warning-fatal direct Lean and independent target replay; no hosted CI, full fresh replay, fresh Lake or merge claimed","declarations":["EmbodiedPigou.emissions_eq_rate","EmbodiedPigou.rate_nonneg","EmbodiedPigou.emissions_le_cover","EmbodiedPigou.embodied_price_support","EmbodiedPigou.strict_understatement","EmbodiedPigou.demo_undercount","EmbodiedPigou.demo_quadratic_support"],"fields":[["unit","Common production/output quantity unit","unit","text"],["resource","Common resource or emissions unit","kg CO₂e","text"],["damageUnit","Damage/benefit objective unit","illustrative cost","text"],["demand","Final demand vector d (1–8 sectors)","0,1","weights"],["technology","Technology matrix A in row-major order (input row, output column)","0,1,0,0","weights"],["inverse","Proposed inverse L in row-major order","1,1,0,1","weights"],["intensity","Direct resource intensity g per unit output","1,0","weights"],["tau","Proposed nonnegative support price τ (cost per resource unit)","2","decimal"],["damageCoefficient","Quadratic damage coefficient k, cost per resource-unit²","1","decimal"],["benefitLinear","Optional benefit linear coefficients b (blank = skip welfare test)","0,4","samples",true],["benefitCurvature","Optional positive benefit curvature c (B_i(t)=b_i t−c_i t²)","1,1","weights",true]],"assumptions":["One to eight consistently ordered sectors; A[i,j] is units of input i per unit gross output j. Use one common output unit (or explicitly calibrated compatible sector units), a single physical resource and time horizon.","A, L, g, d nonnegative. Proposed L must satisfy both (I−A)L=L(I−A)=I exactly, and v=L1 must be positive with Av<v, giving the native productivity witness.","Damage is chosen quadratic k z², k≥0. Nonnegative τ=2kE is its supporting slope at the modeled emissions E; neither k nor the price is empirically estimated.","Full welfare optimality additionally requires each sector to maximize its stated benefit minus its embodied charge over all nonnegative quantities. Optional strictly concave quadratic benefit inputs permit an exact model check; otherwise do not infer optimal demand.","No matrix solver, input validation by Lean, market equilibrium, causal or safety claim. All browser inputs are exact finite decimals."],"request":"Check both inverse equations, nonnegative coefficients and explicit positive productivity witness using native Leontief APIs. Calculate exact gross output Ld, direct-only g·d, embodied rates gᵀL and total g·Ld, and verify the physical accounting identity. For chosen quadratic damage check τ=2kE and only then display supporting sector charges; if quadratic benefit coefficients are supplied, check each nonnegative sector price response before citing embodied_price_support. Distinguish physical quantities, modeled damage and supporting charges; don't equate total charges with total damage or assert optimal demand without these hypotheses."},
onesided:{"title":"Compact real-input one-sided Fourier energy audit","repo":"WaveLib","pin":"7b505b491736242bbbe60fb7ccff83dcafeaa0dc","path":"WaveLib/Seed/OneSidedFourier.lean","localReceipt":"docs/verification/one-sided-fourier-narrow/README.md","proofStatus":"Locally verified held native WaveLib proof, warning-fatal native/umbrella builds, 22 named standard-only leaf and umbrella audits each, independent target replay exit 0; no hosted CI, Lake-wide resolution or merge claimed","declarations":["WaveLib.Spectrum.dftBin_real_conj","WaveLib.Spectrum.oneSidedWeight","WaveLib.Spectrum.readout_parseval","WaveLib.Spectrum.readout_sample_energy","WaveLib.Spectrum.oneSided_four","WaveLib.Spectrum.oneSided_five","WaveLib.Spectrum.impulse_count_ambiguity","WaveLib.Spectrum.raw_half_sum_ambiguity"],"fields":[["unit","Sample amplitude unit (e.g. volts or normalized FS)","V","text"],["sampleCount","Actual original sample count N (1–96)","4","integer"],["bins","Raw unnormalized squared magnitudes |X[k]|², DC through floor(N/2) inclusive, not doubled","1,1,1","weights"],["samples","Optional original real samples (blank = no consistency check)","1,0,0,0","samples",true]],"assumptions":["Complete one-sided array of squared magnitudes of the unnormalized DFT of a nonempty real-input finite signal. Exactly floor(N/2)+1 entries in order, including DC. N cannot be inferred uniquely from the stored count.","Supply raw squared magnitudes in amplitude units squared, not amplitudes, dB, PSD, already doubled one-sided powers, normalized FFT output or complex-input spectra.","Weight DC and even-length Nyquist once; weight every other retained bin twice. For odd N the last retained bin is not Nyquist.","All squared magnitudes must be nonnegative. Weighted total divided by N gives the conditional time-domain sample sum of squares. An optional exact sample vector checks the necessary scalar identity only.","No audio/musical material, no FFT bin or phase verification, no hardware/roundoff guarantee."],"request":"Independently establish original real sample count N, raw unnormalized squared magnitude convention and full retained ordering. Check 1+floor(N/2) values and nonnegativity; compute exact weights from N, weighted total, and sample energy implied by the formula. If original samples are supplied, compare the necessary exact Parseval scalar reference. Reject mismatches; matching energy is not sufficient for DFT correctness and is not a full transform check. Cite the exact local receipt and real-input readout theorem."}
});
function validDecimal(s,signed=false){return (signed?/^-?\d+(?:\.\d+)?$/:/^\d+(?:\.\d+)?$/).test(s)&&s.length<=40;}
export function makeBrief(model,raw,context=""){
const c=configs[model]; if(!Object.hasOwn(configs,model)) throw Error("Choose a known model.");
const inputs={};
for(const [key,label,,kind,optional] of c.fields){
const v=String(raw[key]??"").trim();
if(optional&&!v){inputs[key]=(kind==="samples"||kind==="weights"||kind==="schedule")?[]:"";continue;}
if(!v||v.length>((kind==="samples"||kind==="weights")?4000:3000)) throw Error("Enter "+label+".");
if(kind==="text"&&v.length>120) throw Error(label+" must be at most 120 characters.");
if((kind==="decimal"||kind==="signed")&&!validDecimal(v,kind==="signed")) throw Error(label+" must be a decimal "+(kind==="signed"?"number":"nonnegative number")+".");
if(kind==="integer"&&(!/^\d+$/.test(v)||v.length>40)) throw Error(label+" must be a nonnegative integer.");
if(kind==="samples"||kind==="weights"){const list=v.split(/[\s,]+/).map(x=>x.replace(/^\+/,""));if(/^,|,$|,\s*,/.test(v)||list.length>96||list.some(x=>!validDecimal(x,kind==="samples")))throw Error("Enter 1–96 "+(kind==="weights"?"nonnegative":"signed")+" decimals, separated by commas or spaces.");inputs[key]=list;}else if(kind==="schedule"){const list=v.split(/[\s,]+/);if(list.length>96||list.some(x=>!/^[-+]?\d+$/.test(x)||x.length>40))throw Error("Enter 1–96 signed integers separated by commas or spaces.");inputs[key]=list.map(x=>x.replace(/^\+/,""));}else inputs[key]=v;
}
if(model==="onesided"){
 const count=BigInt(inputs.sampleCount);
 if(count<1n||count>96n)throw Error("The original real sample count must be 1–96.");
 const n=Number(count),required=Math.floor(n/2)+1;
 if(inputs.bins.length!==required)throw Error("Expected exactly "+required+" nonnegative raw squared magnitudes for this sample count, from DC through floor(N/2).");
 if(inputs.samples.length&&inputs.samples.length!==n)throw Error("Original sample vector must have exactly N entries, or be left blank.");
}
if(model==="embodied"){
 const n=inputs.demand.length;
 if(n>8||inputs.technology.length!==n*n||inputs.inverse.length!==n*n||inputs.intensity.length!==n)throw Error("Use 1–8 sectors, n² matrix entries in row-major order and n intensity entries.");
 const B=inputs.benefitLinear,C=inputs.benefitCurvature;
 if((B.length||C.length)&&(B.length!==n||C.length!==n||C.some(c=>cmp(decimal(c),zero)<=0n)))throw Error("For the optional welfare test, supply both n benefit slopes and n strictly positive curvature coefficients, or leave both blank.");
}
if(model==="pump"){
 const n=inputs.needs.length;
 if(inputs.curvature.length!==n||inputs.rates.length!==n)throw Error("Needs, penalty coefficients and pumping rates must have the same number of plots.");
 if(inputs.curvature.some(v=>cmp(decimal(v),zero)<=0n))throw Error("Every quadratic penalty coefficient must be strictly positive.");
 if(inputs.rates.some(v=>cmp(decimal(v),zero)<=0n))throw Error("Every ideal pumping rate must be strictly positive.");
 if(inputs.comparison.length&&inputs.comparison.length!==n)throw Error("Comparison delivery vector must have the same number of plots.");
}
if(model==="nutrient"){
 const n=inputs.weights.length;
 if(["opening","internal","imports","exports","leached","closing"].some(k=>inputs[k].length!==n))throw Error("Every nutrient vector must have the same number of cells.");
 if(inputs.weights.some(w=>cmp(decimal(w),zero)<=0n))throw Error("Every conversion weight must be strictly positive.");
}
if(model==="risk"){
 if(inputs.outcomes.length!==inputs.weights.length)throw Error("Outcomes and probability weights must have the same length.");
 if(cmp(inputs.weights.reduce((sum,w)=>add(sum,decimal(w)),zero),one)!==0n)throw Error("Probability weights must sum exactly to 1; no automatic normalization.");
}
return {schemaVersion:1,kind:"lightcone.verification-request",model,title:c.title,verificationStatus:"requested—not verified for supplied inputs",inputs,context:String(context).slice(0,3000),assumptionsToCheck:c.assumptions,pinnedEvidence:{repo:"Svyable/"+c.repo,revision:c.pin,source:"https://github.com/Svyable/"+c.repo+"/blob/"+c.pin+"/"+c.path,...(c.run?{ci:"https://github.com/Svyable/"+c.repo+"/actions/runs/"+c.run}:{}),...(c.localReceipt?{localReceipt:"https://github.com/Svyable/"+c.repo+"/blob/"+c.pin+"/"+c.localReceipt}:{}),declarations:c.declarations,...(c.proofStatus?{status:c.proofStatus}:{})},...(model==="spill"?{comparisonEvidence:[{repo:"Svyable/EnergyLib",revision:"df93aabdfa07bdbbb346987239cc51aa82636a59",source:"https://github.com/Svyable/EnergyLib/blob/df93aabdfa07bdbbb346987239cc51aa82636a59/EnergyLib/Storage/PrefixCapacity.lean",ci:"https://github.com/Svyable/EnergyLib/actions/runs/52343144700",declarations:["EnergyLib.Storage.free_initial_iff","EnergyLib.Storage.fixed_initial_iff","EnergyLib.Storage.requiredInitial_unique"],status:"Earlier prescribed no-spill model proof; separate from the local optional-spill receipt"}]}:{}),requestedWork:c.request,requiredResponse:["Confirm units, measurement provenance and scope with the user.","State exact assumptions and whether each is justified.","Show independently reproducible calculation or Lean client when available; distinguish a source proof from proposed input verification.","List limitations, failed hypotheses and unresolved conditions. Never claim engineering safety or clinical/dietary advice from ideal models."]};
}

// BigInt rationals preserve all accepted decimal text exactly.
const absInt=n=>n<0n?-n:n;
function gcd(a,b){a=absInt(a);b=absInt(b);while(b!==0n){[a,b]=[b,a%b];}return a||1n;}
function rat(n,d=1n){if(d===0n)throw Error("Zero denominator");if(d<0n){n=-n;d=-d;}const q=gcd(n,d);return [n/q,d/q];}
function decimal(s){const negative=s.startsWith("-");const [i,f=""]=s.replace(/^-/,"").split(".");return rat((negative?-1n:1n)*BigInt(i+f),10n**BigInt(f.length));}
const add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const sub=(a,b)=>add(a,[-b[0],b[1]]);
const mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]);
const div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]);
const cmp=(a,b)=>a[0]*b[1]-b[0]*a[1];
const show=([n,d])=>d===1n?String(n):String(n)+"/"+String(d);
const zero=rat(0n),one=rat(1n);
const minRat=(a,b)=>cmp(a,b)<=0n?a:b;
const maxRat=(a,b)=>cmp(a,b)>=0n?a:b;
const showVector=v=>v.map(show).join(", ");
const dot=(w,x)=>x.reduce((sum,v,i)=>add(sum,mul(w[i],v)),zero);
export function illustrate(brief){
const p=brief.inputs;
const rows=[];
const note=(label,value)=>rows.push({label,value:String(value)});
if(brief.model==="agri"){
 const shortage=sub(decimal(p.required),decimal(p.available));const missing=cmp(shortage,zero)>0n?shortage:zero;
 note("Missing nutrient amount ("+p.unit+")",show(missing));
 if(cmp(missing,zero)===0n){note("Single-option purchase quantity","0");note("Candidate purchase cost ("+p.currency+")","0");}
 else if(cmp(decimal(p.yieldPerPurchase),zero)===0n){note("Single-option repair","Impossible with this zero-yield option");}
 else {const q=div(missing,decimal(p.yieldPerPurchase));note("Candidate divisible purchase quantity",show(q));note("Candidate purchase cost ("+p.currency+")",show(mul(q,decimal(p.fee))));}
 note("Boundary","One nutrient, divisible purchase, this option only. Not a diet or market-optimum certificate.");
} else if(brief.model==="wave"){
 const a=decimal(p.feedback);const mag=[absInt(a[0]),a[1]];const margin=sub(one,mag);
 if(cmp(margin,zero)<=0n){note("Applicability","Outside |a|<1 assumption");}
 else {const M=decimal(p.amplitude),g=decimal(p.gain),peak=div(M,margin),scaled=mul(g,peak);
 note("Exact sample envelope",show(peak));
 note("Gain-scaled envelope",show(scaled));
 note("Sufficient headroom condition",cmp(scaled,one)<=0n?"Passes under stated assumptions":"Not established by this sufficient bound");}
 note("Boundary","Exact rational sample model, zero state. Not float, hardware or intersample verification.");
} else if(brief.model==="fourier"){
 const squares=p.samples.reduce((sum,s)=>add(sum,mul(decimal(s),decimal(s))),zero);const n=BigInt(p.samples.length);const expected=mul(rat(n),squares);const reported=decimal(p.reported),difference=sub(reported,expected);
 note("Number of real samples",n);
 note("Sample sum of squares ("+p.unit+"²)",show(squares));
 note("Expected unnormalized DFT total ("+p.unit+"²)",show(expected));
 note("Unitary spectral-energy reference ("+p.unit+"²)",show(squares));
 note("Reported unnormalized total ("+p.unit+"²)",show(reported));
 note("Reported minus expected ("+p.unit+"²)",show(difference));
 note("Exact energy accounting",cmp(reported,expected)===0n?"Matches necessary energy identity; bins not verified":"Mismatch with exact unnormalized energy identity");
 note("Boundary","All N bins, exact input and claimed total, unnormalized DFT. Equality is not sufficient for correct bins, phases, FFT roundoff or hardware.");
} else if(brief.model==="onesided"){
 const n=Number(p.sampleCount),bins=p.bins.map(decimal),weights=bins.map((_,k)=>k===0||2*k===n?one:rat(2n));
 const raw=bins.reduce(add,zero),full=dot(weights,bins),sampleEnergy=div(full,rat(BigInt(n)));
 note("Original real sample count",n);
 note("Stored raw squared magnitudes",bins.length);
 note("Nyquist singleton",n%2===0?"k = "+(n/2):"None for odd sample count");
 note("DC-through-floor(N/2) weights",showVector(weights));
 note("Raw stored sum ("+p.unit+"²)",show(raw));
 note("Weighted unnormalized full DFT energy ("+p.unit+"²)",show(full));
 note("Implied sample sum of squares ("+p.unit+"²)",show(sampleEnergy));
 if(p.samples.length){
  const observed=p.samples.reduce((sum,v)=>add(sum,mul(decimal(v),decimal(v))),zero),expected=mul(rat(BigInt(n)),observed);
  note("Actual supplied sample sum of squares ("+p.unit+"²)",show(observed));
  note("Expected unnormalized energy ("+p.unit+"²)",show(expected));
  note("Weighted minus expected ("+p.unit+"²)",show(sub(full,expected)));
  note("Exact energy accounting",cmp(full,expected)===0n?"Matches necessary energy identity; individual DFT bins not verified":"Mismatch with exact real-input one-sided energy identity");
 }else note("Exact energy accounting","Conditional energy conversion only: no original samples supplied for comparison.");
 note("Boundary","Raw unnormalized real-input squared magnitudes, exactly the retained bins. The weighted total is not a full DFT, phase, PSD, normalized-spectrum or FFT hardware certificate.");
} else if(brief.model==="risk"){
 const x=p.outcomes.map(decimal),w=p.weights.map(decimal),target=decimal(p.target);
 const mean=x.reduce((sum,v,i)=>add(sum,mul(w[i],v)),zero);
 const variance=x.reduce((sum,v,i)=>{const z=sub(v,mean);return add(sum,mul(w[i],mul(z,z)));},zero);
 const downside=x.reduce((sum,v,i)=>{const z=sub(target,v);return cmp(z,zero)>0n?add(sum,mul(w[i],z)):sum;},zero);
 const miss=x.reduce((sum,v,i)=>cmp(v,target)<0n?add(sum,w[i]):sum,zero);
 const supportOK=x.every((v,i)=>cmp(w[i],zero)===0n||cmp(v,target)>=0n);
 const allOK=x.every(v=>cmp(v,target)>=0n);
 const badZero=x.filter((v,i)=>cmp(w[i],zero)===0n&&cmp(v,target)<0n).length;
 note("Scenarios",x.length);
 note("Exact total probability",show(w.reduce(add,zero)));
 note("Expected outcome ("+p.unit+")",show(mean));
 note("Return variance ("+p.unit+" squared)",show(variance));
 note("Expected positive shortfall ("+p.unit+")",show(downside));
 note("Strict miss probability",show(miss));
 note("Every positive-mass scenario meets target?",supportOK?"Yes":"No");
 note("Every modeled scenario meets target?",allOK?"Yes":"No");
 note("Zero-mass target failures",badZero);
 note("Support boundary",supportOK&&!allOK?"Risk is zero under the supplied law, but a zero-mass modeled scenario still fails the target. Universal coverage is false.":allOK?"Every supplied scenario meets target; omitted scenarios and forecast uncertainty are not certified.":"A positive-mass modeled scenario fails the target; risk is nonzero.");
 note("Boundary","Exact finite probability law and hypothetical outcomes; no validation of weather, yields or empirical forecasts.");
} else if(brief.model==="spill"){
 const net=p.net.map(decimal),R=decimal(p.reserve),C=decimal(p.capacity),I=decimal(p.initial);
 const prefix=[zero];
 let lo=zero,hi=zero,highIndex=0,maxDD=zero,from=0,to=0;
 for(const v of net){
  const next=add(prefix.at(-1),v);prefix.push(next);lo=minRat(lo,next);
  const dd=sub(hi,next);
  if(cmp(dd,maxDD)>0n){maxDD=dd;from=highIndex;to=prefix.length-1;}
  if(cmp(next,hi)>0n){hi=next;highIndex=prefix.length-1;}
 }
 const fullRange=sub(hi,lo),noSpillMinimum=add(R,fullRange),spillMinimum=add(R,maxDD);
 const validOpening=cmp(I,R)>=0n&&cmp(I,C)<=0n;
 const fixedNoSpill=validOpening&&prefix.every(q=>cmp(add(I,q),R)>=0n&&cmp(add(I,q),C)<=0n);
 const openingPrefixOK=prefix.every(q=>cmp(add(I,q),R)>=0n);
 const drawdownOK=cmp(sub(C,R),maxDD)>=0n;
 const fixedSpill=validOpening&&openingPrefixOK&&drawdownOK;
 note("Cumulative increments ("+p.unit+")",showVector(prefix));
 note("Full no-spill prefix range ("+p.unit+")",show(fullRange));
 note("Maximum chronological drawdown ("+p.unit+")",show(maxDD));
 note("Attaining drawdown boundaries",from+" → "+to);
 note("Minimum no-spill capacity, free opening ("+p.unit+")",show(noSpillMinimum));
 note("Opening at no-spill minimum ("+p.unit+")",show(sub(R,lo)));
 note("Minimum spill-allowed capacity, free opening ("+p.unit+")",show(spillMinimum));
 note("Opening at spill-allowed minimum ("+p.unit+")",show(spillMinimum));
 note("Capacity saved by optional spill ("+p.unit+")",show(sub(noSpillMinimum,spillMinimum)));
 note("Candidate capacity (free opening) with spill",cmp(C,spillMinimum)>=0n?"Feasible under ideal assumptions":"Infeasible");
 note("Fixed opening within reserve and cap?",validOpening?"Yes":"No");
 note("Fixed opening meets all opening-prefix lower bounds?",openingPrefixOK?"Yes":"No");
 note("Candidate capacity meets ordered drawdown bound?",drawdownOK?"Yes":"No");
 note("Fixed opening, no spill",fixedNoSpill?"Feasible under ideal assumptions":"Infeasible");
 note("Fixed opening, optional spill",fixedSpill?"Feasible under ideal assumptions":"Infeasible");
 if(validOpening){
  const state=[I],spills=[];let now=I;
  for(const v of net){
   const offered=add(now,v),spill=maxRat(zero,sub(offered,C));
   spills.push(spill);now=sub(offered,spill);state.push(now);
  }
  note(fixedSpill?"Greedy retained trajectory ("+p.unit+")":"Greedy diagnostic trajectory (reserve violated; "+p.unit+")",showVector(state));
  note(fixedSpill?"Voluntary spill per period ("+p.unit+")":"Diagnostic spill per period (not a feasible plan; "+p.unit+")",showVector(spills));
  note(fixedSpill?"Total voluntary spill ("+p.unit+")":"Diagnostic spill total (not a feasible plan; "+p.unit+")",show(spills.reduce(add,zero)));
  const first=state.findIndex(s=>cmp(s,R)<0n);
  if(first>=0)note("First reserve violation","Boundary "+first+"; even maximal retention cannot serve this schedule at the fixed opening.");
 } else {note("Greedy trajectory","Not generated: opening outside the reserve/capacity interval.");}
 note("Boundary","Exact lossless discrete units. No rate, efficiency loss or cyclic-return constraint in the optional spill model; no operating or safety guarantee.");
} else if(brief.model==="nutrient"){
 const w=p.weights.map(decimal),opening=p.opening.map(decimal),internal=p.internal.map(decimal),imports=p.imports.map(decimal),exports=p.exports.map(decimal),leached=p.leached.map(decimal),closing=p.closing.map(decimal);
 const W0=dot(w,opening),Wi=dot(w,internal),Wimp=dot(w,imports),Wexp=dot(w,exports),Wlea=dot(w,leached),W1=dot(w,closing);
 const external=sub(sub(Wimp,Wexp),Wlea),conservative=add(W0,external);
 const predicted=opening.map((v,i)=>sub(sub(add(add(v,internal[i]),imports[i]),exports[i]),leached[i]));
 const actualFull=dot(w,predicted),neutral=cmp(Wi,zero)===0n;
 const openingOK=opening.every(v=>cmp(v,zero)>=0n),closingOK=closing.every(v=>cmp(v,zero)>=0n),predictedOK=predicted.every(v=>cmp(v,zero)>=0n);
 const badCells=closing.map((v,i)=>cmp(v,predicted[i])!==0n?i+1:0).filter(Boolean);
 const empty=closing.every(v=>cmp(v,zero)===0n);
 note("Cells",w.length);
 note("Weighted opening inventory ("+p.unit+")",show(W0));
 note("Observed weighted internal change ("+p.unit+")",show(Wi));
 note("Observed weighted neutrality",neutral?"Zero for this observed change; native conservation premise still requires evidence":"Nonzero; conserved internal-change premise fails for these values");
 note("Weighted external imports ("+p.unit+")",show(Wimp));
 note("Weighted external exports ("+p.unit+")",show(Wexp));
 note("Weighted external leaching ("+p.unit+")",show(Wlea));
 note("Net weighted external flux ("+p.unit+")",show(external));
 note("Predicted weighted closing if internally conserved ("+p.unit+")",show(conservative));
 note("Reported weighted closing ("+p.unit+")",show(W1));
 note("Reported minus conservative prediction ("+p.unit+")",show(sub(W1,conservative)));
 note("Full observed ledger predicted weighted closing ("+p.unit+")",show(actualFull));
 note("Reported minus full weighted prediction ("+p.unit+")",show(sub(W1,actualFull)));
 note("Predicted cell closing amounts (before conversion)",showVector(predicted));
 note("Reported cell closing amounts (before conversion)",showVector(closing));
 note("Cell-wise observed update mismatch",badCells.length?"Cells "+badCells.join(", "):"None");
 note("Opening inventories nonnegative?",openingOK?"Yes":"No — failed inventory hypothesis");
 note("Reported closing inventories nonnegative?",closingOK?"Yes":"No — failed inventory hypothesis");
 note("Predicted closing inventories nonnegative?",predictedOK?"Yes":"No — failed inventory hypothesis");
 note("Zero-total boundary",cmp(W1,zero)===0n?(closingOK&&empty?"All supplied closing cells are zero under positive weights":"Zero weighted total but nonzero signed cell amounts cancel; do not infer emptiness"):"Weighted closing total is not zero");
 let result;
 if(!openingOK||!closingOK||!predictedOK)result="Inventory domain fails; a signed cancellation or negative predicted stock is not physical conservation evidence.";
 else if(!neutral)result="Observed internal neutrality fails. A full ledger match does not establish the conserved-change theorem.";
 else if(badCells.length)result="Reported cell update mismatches. A scalar match does not verify the actual compartment update.";
 else result="Supplied ledger balances with observed weighted neutrality. Native conservation-subspace membership, physical feasibility and measurements remain unverified.";
 note("Ledger assessment",result);
 note("Boundary","One observed algebraic nutrient ledger in common weighted units; no validated chemistry, reaction extent, soil response, attainable rates or measurement evidence.");
} else if(brief.model==="pump"){
 const n=p.needs.map(decimal),eta=p.curvature.map(decimal),k=p.rates.map(decimal),W=decimal(p.water),E=decimal(p.energy);
 const pw=decimal(p.waterPrice),pe=decimal(p.energyPrice),two=rat(2n);
 const lossUnit=p.lossUnit;
 const price=n.map((_,i)=>add(pw,mul(pe,k[i])));
 const x=n.map((v,i)=>maxRat(zero,sub(v,div(price[i],mul(two,eta[i])))));
 const use=v=>({water:v.reduce(add,zero),energy:dot(k,v)});
 const loss=v=>v.reduce((total,value,i)=>{const deficit=sub(n[i],value);return add(total,mul(eta[i],mul(deficit,deficit)));},zero);
 const bounds=(v,bw,be)=>{const u=use(v);const plots=v.every((a,i)=>cmp(a,zero)>=0n&&cmp(a,n[i])<=0n);return {u,plots,water:cmp(u.water,bw)<=0n,energy:cmp(u.energy,be)<=0n,ok:plots&&cmp(u.water,bw)<=0n&&cmp(u.energy,be)<=0n};};
 const primal=bounds(x,W,E),waterSlack=sub(W,primal.u.water),energySlack=sub(E,primal.u.energy);
 const waterProduct=mul(pw,waterSlack),energyProduct=mul(pe,energySlack);
 const residual=x.map((v,i)=>sub(mul(mul(two,eta[i]),sub(n[i],v)),price[i]));
 const stationarity=residual.every((r,i)=>cmp(x[i],zero)>0n?cmp(r,zero)===0n:cmp(r,zero)<=0n);
 const complementary=cmp(waterProduct,zero)===0n&&cmp(energyProduct,zero)===0n;
 const certified=primal.ok&&stationarity&&complementary,baseLoss=loss(x);
 note("Plots",n.length);
 note("Combined marginal scarcity charge per plot ("+lossUnit+" / "+p.unit+")",showVector(price));
 note("Clipped delivery per plot ("+p.unit+")",showVector(x));
 note("Unmet need per plot ("+p.unit+")",showVector(n.map((v,i)=>sub(v,x[i]))));
 note("Water used ("+p.unit+")",show(primal.u.water));
 note("Pumping electricity used (kWh)",show(primal.u.energy));
 note("Water slack ("+p.unit+")",show(waterSlack));
 note("Electricity slack (kWh)",show(energySlack));
 note("Candidate within plot delivery bounds?",primal.plots?"Yes":"No");
 note("Candidate within water budget?",primal.water?"Yes":"No");
 note("Candidate within electricity budget?",primal.energy?"Yes":"No");
 note("Water price × water slack ("+lossUnit+")",show(waterProduct));
 note("Electricity price × electricity slack ("+lossUnit+")",show(energyProduct));
 note("Stationarity residual per plot ("+lossUnit+" / "+p.unit+")",showVector(residual));
 note("One-sided stationarity and interior equality?",stationarity?"Pass":"Fail");
 note("Both complementary-slackness products zero?",complementary?"Yes":"No");
 note("Candidate quadratic shortage loss ("+lossUnit+")",show(baseLoss));
 note("Supplied-price certificate",certified?"Passes the exact stated model conditions; unique mathematical optimum under these inputs":"Not established: primal feasibility, stationarity or complementary slackness fails. This is not an infeasibility proof or solver.");
 if(p.comparison.length){
  const y=p.comparison.map(decimal),Wp=p.comparisonWater?decimal(p.comparisonWater):W,Ep=p.comparisonEnergy?decimal(p.comparisonEnergy):E;
  const check=bounds(y,Wp,Ep),yLoss=loss(y),same=cmp(Wp,W)===0n&&cmp(Ep,E)===0n;
  note("Comparison water cap ("+p.unit+")",show(Wp));
  note("Comparison electricity cap (kWh)",show(Ep));
  note("Comparison delivered per plot ("+p.unit+")",showVector(y));
  note("Comparison water used ("+p.unit+")",show(check.u.water));
  note("Comparison pumping electricity used (kWh)",show(check.u.energy));
  note("Comparison within plot bounds?",check.plots?"Yes":"No");
  note("Comparison within water budget?",check.water?"Yes":"No");
  note("Comparison within electricity budget?",check.energy?"Yes":"No");
  note("Comparison feasibility",check.ok?"Feasible under the comparison budgets":check.plots&&check.water&&!check.energy?"Infeasible: water fits but pumping electricity exceeds its cap":"Infeasible under the comparison constraints");
  note("Comparison quadratic shortage loss ("+lossUnit+")",show(yLoss));
  if(certified&&check.ok){
   if(same){
    const squared=y.reduce((z,v,i)=>{const d=sub(v,x[i]);return add(z,mul(eta[i],mul(d,d)));},zero);
    const gapBound=add(squared,add(mul(pw,sub(W,check.u.water)),mul(pe,sub(E,check.u.energy))));
    const gap=sub(yLoss,baseLoss);
    note("Exact comparison loss gap ("+lossUnit+")",show(gap));
    note("Certified minimum loss gap ("+lossUnit+")",show(gapBound));
    note("Loss-gap certificate",cmp(gap,gapBound)>=0n?"Passes exact lower bound":"Arithmetic inconsistency — do not rely on this result");
   }
   const improvement=sub(baseLoss,yLoss),support=add(mul(pw,sub(Wp,W)),mul(pe,sub(Ep,E)));
   note("Comparison improvement in loss ("+lossUnit+")",show(improvement));
   note("Supporting improvement upper bound ("+lossUnit+")",show(support));
   note("Supporting budget certificate",cmp(improvement,support)<=0n?"Passes exact price-supported bound; not a finite linear welfare equality":"Arithmetic inconsistency — do not rely on this result");
  }else note("Comparison proof bound","Not established: the baseline supplied-price certificate or comparison feasibility fails.");
 }else note("Comparison proof bound","No comparison plan supplied. Enter a feasible plan and optional changed budgets to check the supporting bound.");
 note("Boundary","Ideal fixed positive pumping rates, same water unit and horizon, positive chosen penalty weights and two hard budgets. No price solver, multiplier-existence theorem, calibrated agronomy or device guarantee.");
} else if(brief.model==="embodied"){
 const d=p.demand.map(decimal),g=p.intensity.map(decimal),n=d.length,indices=d.map((_,i)=>i);
 const matrix=values=>indices.map(i=>values.slice(i*n,(i+1)*n).map(decimal));
 const A=matrix(p.technology),L=matrix(p.inverse),I=indices.map(i=>indices.map(j=>i===j?one:zero));
 const M=I.map((r,i)=>r.map((v,j)=>sub(v,A[i][j])));
 const mv=(m,v)=>m.map(row=>dot(row,v)),vm=(v,m)=>indices.map(j=>dot(v,m.map(r=>r[j])));
 const mm=(a,b)=>a.map(row=>vm(row,b));
 const eq=(a,b)=>a.every((v,i)=>cmp(v,b[i])===0n),eqm=(a,b)=>a.every((r,i)=>eq(r,b[i]));
 const left=eqm(mm(M,L),I),right=eqm(mm(L,M),I),v=mv(L,indices.map(()=>one)),Av=mv(A,v);
 const productive=v.every((z,i)=>cmp(z,zero)>0n&&cmp(Av[i],z)<0n);
 note("Sectors",n);
 note("(I − A)L = I?",left?"Yes":"No");
 note("L(I − A) = I?",right?"Yes":"No");
 note("Positive productivity witness v = L·1",showVector(v));
 note("Av < v and v > 0 componentwise?",productive?"Yes":"No");
 if(!left||!right||!productive){
  note("Accounting certificate","Not established: supplied inverse or productivity witness fails. No embodied bill or supporting charges asserted.");
 }else{
  const x=mv(L,d),r=vm(g,L),direct=dot(g,d),total=dot(g,x),indirect=sub(total,direct),upstream=dot(g,mv(A,x)),balanced=eq(mv(M,x),d)&&cmp(total,dot(r,d))===0n&&cmp(indirect,upstream)===0n;
  note("Exact modeled gross output x",showVector(x));
  note("Material balance and both emissions identities?",balanced?"Pass":"Fail");
  note("Direct-only final-demand resource ("+p.resource+")",show(direct));
  note("Total embodied resource ("+p.resource+")",show(total));
  note("Upstream resource omitted by direct-only ("+p.resource+")",show(indirect));
  note("Embodied rates per unit of final demand ("+p.resource+" / "+p.unit+")",showVector(r));
  const k=decimal(p.damageCoefficient),tau=decimal(p.tau),slope=mul(rat(2n),mul(k,total)),damage=z=>mul(k,mul(z,z));
  note("Direct-only modeled damage ("+p.damageUnit+")",show(damage(direct)));
  note("Total modeled quadratic damage ("+p.damageUnit+")",show(damage(total)));
  note("Supporting quadratic damage slope",show(slope));
  const support=balanced&&cmp(tau,slope)===0n;
  note("Supplied support slope certificate",support?"Passes exact quadratic support":"Not established: supplied τ does not equal the modeled support slope");
  if(support){
   const charges=r.map(z=>mul(tau,z));
   note("Supporting per-unit sector charges ("+p.damageUnit+" / "+p.unit+")",showVector(charges));
   note("Total charge bill (not total damage)",show(dot(charges,d)));
   if(p.benefitLinear.length){
    const b=p.benefitLinear.map(decimal),c=p.benefitCurvature.map(decimal);
    const response=b.map((z,i)=>maxRat(zero,div(sub(z,charges[i]),mul(rat(2n),c[i]))));
    note("Exact quadratic benefit price responses",showVector(response));
    note("Modeled welfare certificate",eq(response,d)?"Passes all stated hypotheses for welfare-optimal final demand under the supplied model":"Not established: demand differs from individual price responses");
   }else note("Modeled welfare certificate","Not tested: no individual benefit response supplied");
  }else note("Modeled welfare certificate","Not established: supporting damage price test failed");
 }
 note("Boundary","Exact finite-decimal accounting with supplied inverse, nonnegative productive technology and fixed intensities. Chosen benefit/damage functions are illustrative, not calibrated; no equilibrium, empirical, solver or equipment guarantee.");
} else if(brief.model==="energy"){
 let s=0n,min=0n,max=0n;const reserve=BigInt(p.reserve);
 for(const v of p.net){s+=BigInt(v);if(s<min)min=s;if(s>max)max=s;}
 note("Minimum cumulative change ("+p.unit+")",min);
 note("Maximum cumulative change ("+p.unit+")",max);
 note("Ideal capacity ("+p.unit+")",reserve+max-min);
 note("Initial energy at minimum ("+p.unit+")",reserve-min);
 note("Total change ("+p.unit+")",s);
 note("Cycle closes?",s===0n?"Yes":"No");
 note("Boundary","Fixed ideal schedule, free initial state, no losses, rate or safety limits.");
} else throw Error("Unknown model");
return {status:"exact illustrative arithmetic—not applied proof verification",rows};
}

if(typeof document!=="undefined"){
const el=id=>document.getElementById(id);
const model=el("model"),form=el("brief-form"),fields=el("fields"),output=el("output"),status=el("status"),copy=el("copy"),download=el("download");
const drafts={};let shown="";const arithmetic=el("arithmetic");
function resetOutput(){output.value="";copy.disabled=download.disabled=true;status.textContent="";status.removeAttribute("data-error");arithmetic.replaceChildren();arithmetic.hidden=true;}
function draw(){if(shown) drafts[shown]=Object.fromEntries(new FormData(form));shown=model.value;const old=drafts[shown]??{};
const grid=document.createElement("div");grid.className="fields-grid";
for(const [key,label,value,kind,optional] of configs[shown].fields){
const wrap=document.createElement("div");if(kind==="schedule"||kind==="samples"||kind==="weights")wrap.className="wide";
const l=document.createElement("label");l.htmlFor="input-"+key;l.textContent=label;
const input=document.createElement(kind==="schedule"||kind==="samples"||kind==="weights"?"textarea":"input");
input.id=l.htmlFor;input.name=key;input.required=!optional;input.value=old[key]??value;
input.maxLength=(kind==="samples"||kind==="weights")?4000:kind==="schedule"?3000:120;input.spellcheck=false;if(kind==="schedule"||kind==="samples"||kind==="weights")input.rows=3;
if(kind==="decimal"||kind==="integer")input.inputMode=kind==="integer"?"numeric":"decimal";
wrap.append(l,input);grid.append(wrap);
}fields.replaceChildren(grid);resetOutput();}
model.addEventListener("change",draw);
form.addEventListener("input",resetOutput);
for(const link of document.querySelectorAll("[data-brief]"))link.addEventListener("click",()=>{model.value=link.dataset.brief;draw();});
for(const link of document.querySelectorAll("[data-pump-preset]"))link.addEventListener("click",()=>{
 model.value="pump";draw();const preset=link.dataset.pumpPreset;
 el("input-needs").value="4,5";el("input-curvature").value="1,1";el("input-rates").value="1,2";el("input-water").value="4";el("input-energy").value="6";
 el("input-waterPrice").value=preset==="slack"?"4":"2";el("input-energyPrice").value=preset==="slack"?"4":"2";
 el("input-comparison").value=preset==="water-only"?"0,4":preset==="changed"?"2,3":"1,2";
 el("input-comparisonWater").value=preset==="changed"?"5":"";el("input-comparisonEnergy").value=preset==="changed"?"8":"";resetOutput();
});
for(const link of document.querySelectorAll("[data-spill-preset]"))link.addEventListener("click",()=>{
 model.value="spill";draw();const positive=link.dataset.spillPreset==="positive",low=link.dataset.spillPreset==="low";
 el("input-net").value=positive?"1,1,1":"3,-2,3";el("input-reserve").value="0";el("input-capacity").value=positive?"0":low?"1":"2";el("input-initial").value=positive?"0":low?"1":"2";resetOutput();
});
for(const link of document.querySelectorAll("[data-nutrient-preset]"))link.addEventListener("click",()=>{
 model.value="nutrient";draw();const preset=link.dataset.nutrientPreset;
 el("input-weights").value="1,1";el("input-opening").value=preset==="signed"?"1,-1":"2,0";
 el("input-internal").value=preset==="signed"?"0,0":"-1,1";el("input-imports").value="0,0";el("input-exports").value=preset==="half"?"0,0.5":"0,0";el("input-leached").value="0,0";
 el("input-closing").value=preset==="signed"?"1,-1":preset==="half"?"1,0.5":"1,1";resetOutput();
});
for(const link of document.querySelectorAll("[data-risk-preset]"))link.addEventListener("click",()=>{model.value="risk";draw();el("input-outcomes").value="6,0";el("input-target").value="5";el("input-weights").value=link.dataset.riskPreset==="pure"?"1,0":"0.5,0.5";resetOutput();});
form.addEventListener("submit",e=>{e.preventDefault();resetOutput();try{const data=makeBrief(model.value,Object.fromEntries(new FormData(form)),el("context").value);data.illustrativeArithmetic=illustrate(data);const title=document.createElement("h3");title.textContent="Exact illustrative arithmetic";arithmetic.append(title);const dl=document.createElement("dl");for(const {label,value} of data.illustrativeArithmetic.rows){const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=label;dd.textContent=value;dl.append(dt,dd);}arithmetic.append(dl);arithmetic.hidden=false;output.value=JSON.stringify(data,null,2);copy.disabled=download.disabled=false;status.textContent="Brief ready. Inputs remain on your device.";}catch(err){status.dataset.error="true";status.textContent=err.message;}});
copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(output.value);status.textContent="JSON copied.";}catch{output.focus();output.select();status.textContent="Select and copy the highlighted JSON.";}})
download.addEventListener("click",()=>{const objectURL=URL.createObjectURL(new Blob([output.value],{type:"application/json"}));const a=document.createElement("a");a.href=objectURL;a.download="lightcone-"+model.value+"-verification.json";a.click();setTimeout(()=>URL.revokeObjectURL(objectURL),1000);status.textContent="Download started."});
draw();
}
