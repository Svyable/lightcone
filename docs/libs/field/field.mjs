// Portable request, not a proof engine. No network calls, telemetry or storage.
const configs=Object.freeze({
agri:{title:"Finite nutrition availability and repair",repo:"AgriLib",pin:"d0b969001ca092cde3c2e4f71485909523686788",run:"52343171230",path:"AgriLib/Nutrition.lean",declarations:["AgriLib.Nutrition.feasible_iff_fullStock","AgriLib.Nutrition.infeasible_iff_shortage","AgriLib.Nutrition.repair_cost_certificate"],fields:[
["nutrient","Nutrient or illustrative requirement","Protein", "text"],["unit","Common nutrient unit and horizon","g/day","text"],["required","Minimum nutrient amount","50","decimal"],["available","Available usable nutrient amount","40","decimal"],["yieldPerPurchase","Additional nutrient amount per purchase unit","10","decimal"],["fee","Cost per purchase unit","4","decimal"],["currency","Currency or cost unit","USD","text"]],assumptions:["Nonnegative nutrient yields and minimum requirements only.","Independent upper stock bounds; common nutrient unit and time horizon.","Repair cost certificate requires a valid nutrient-yield-per-cost bound for every applicable purchase; zero-cost or constrained alternatives must be handled explicitly.","The input is one nutrient projection, not a full diet; check all other required nutrients, upper limits, preparation loss and actual supply."],request:"Determine shortage from validated data, inspect the native feasibility and repair-cost theorems, then construct a candidate repair and a matching cost certificate if possible. Do not infer attainment from a lower bound alone. Report infeasible or missing evidence separately."},
wave:{title:"Exact rational one-pole headroom",repo:"WaveLib",pin:"b0388036591a3cc984b7a661a930ee6916d0d126",run:"52342994771",path:"WaveLib/OnePole.lean",declarations:["WaveLib.abs_onePole_le","WaveLib.scaled_onePole_no_clip"],fields:[
["feedback","Feedback a (dimensionless)","0.8","signed"],["amplitude","Input bound M (normalized full scale)","0.1","decimal"],["gain","Output gain g (dimensionless)","2","decimal"],["rate","Sample rate in Hz (context only)","48000","decimal"]],assumptions:["Exact rational recurrence y[n+1]=a*y[n]+x[n] with zero initial state.","|a|<1, M >=0, g>=0, |x[n]|<=M at every sample.","g*M<=1-|a| suffices for exact normalized output within [-1,1]; a failed bound is not proof that actual clipping happens.","No floating-point roundoff, analog intersample peaks, compiled DSP or hardware clipping certificate."],request:"Interpret decimal strings as exact rationals. Check the sufficient headroom inequality and input-envelope evidence. Cite or instantiate the pinned theorem; separate observed sample peak from the all-sample bound. If sufficient condition fails, do not claim actual clipping."},
energy:{title:"Ideal finite storage capacity",repo:"EnergyLib",pin:"df93aabdfa07bdbbb346987239cc51aa82636a59",run:"52343144700",path:"EnergyLib/Storage/PrefixCapacity.lean",declarations:["EnergyLib.Storage.free_initial_iff","EnergyLib.Storage.minimum_capacity_attained","EnergyLib.Storage.requiredInitial_unique","EnergyLib.Storage.cyclic_iff"],fields:[
["unit","Energy unit (one consistent unit)","kWh","text"],["period","Period length and schedule context","1 hour","text"],["net","Signed stored-energy changes (comma-separated integers)","2,-5,3","schedule"],["reserve","Minimum reserve in same energy unit","0","integer"]],assumptions:["Fixed prescribed signed stored-energy increments; positive adds energy, negative removes it.","Reserve and capacity enforced at every discrete boundary, including both endpoints.","Initial stored energy is freely selectable; if fixed, check the native fixed_initial_iff instead.","No efficiency loss, power limitation, leakage, curtailment, forecasting, optimization or safety certification."],request:"Compute exact cumulative prefix values, attained extrema, minimum capacity, unique initial state at minimum and trajectory. Check theorem hypotheses and closure only if total net change is zero. Report additional device constraints outside the ideal model separately."},fourier:{title:"Finite Fourier spectral-energy audit",repo:"WaveLib",pin:"5e76d62538bb053a573c192e145814175bc82330",run:"52359047635/job/161945946002",path:"WaveLib/Seed/NativeFourier.lean",proofStatus:"pinned held proof (WaveLib PR #3; ready for review, not merged)",declarations:["WaveLib.Spectrum.dftBin_energy"],fields:[
["unit","Sample amplitude unit (e.g. V or normalized FS)","V","text"],["samples","Real samples: 1–96 signed decimals, comma or space separated","1,0","samples"],["reported","Reported unnormalized total squared bin magnitude (amplitude unit squared)","2","decimal"]],assumptions:["Complete finite nonempty input of N exact real samples, viewed as complex samples with zero imaginary part.","All N bins of the unnormalized DFT with forward sign convention; no double-counting or omitting bins in the reported total.","Parseval gives sum of squared magnitudes = N times sample sum of squares. Dividing spectral energy by N gives the unitary normalization reference.","Matching this scalar energy is necessary, not sufficient, for correct DFT bins. The audit does not establish phases, amplitudes of individual bins, an FFT implementation, float roundoff, or hardware accuracy."],request:"Compute sum of sample squares and exact unnormalized DFT energy reference, then compare the independently reported squared magnitude sum. Check the reported convention and all-bin completeness. A mismatch is incompatible with the exact identity under its assumptions; equality alone does not verify FFT bins. Cite the pinned held theorem, verify individual bins or round-trip separately if needed."}
});
function validDecimal(s,signed=false){return (signed?/^-?\d+(?:\.\d+)?$/:/^\d+(?:\.\d+)?$/).test(s)&&s.length<=40;}
export function makeBrief(model,raw,context=""){
const c=configs[model]; if(!Object.hasOwn(configs,model)) throw Error("Choose a known model.");
const inputs={};
for(const [key,label,,kind] of c.fields){
const v=String(raw[key]??"").trim();
if(!v||v.length>(kind==="samples"?4000:3000)) throw Error("Enter "+label+".");
if(kind==="text"&&v.length>120) throw Error(label+" must be at most 120 characters.");
if((kind==="decimal"||kind==="signed")&&!validDecimal(v,kind==="signed")) throw Error(label+" must be a decimal "+(kind==="signed"?"number":"nonnegative number")+".");
if(kind==="integer"&&(!/^\d+$/.test(v)||v.length>40)) throw Error(label+" must be a nonnegative integer.");
if(kind==="samples"){const list=v.split(/[\s,]+/).map(x=>x.replace(/^\+/,""));if(/^,|,$|,\s*,/.test(v)||list.length>96||list.some(x=>!validDecimal(x,true)))throw Error("Enter 1–96 signed decimals, separated by commas or spaces.");inputs[key]=list;}else if(kind==="schedule"){const list=v.split(/[\s,]+/);if(list.length>96||list.some(x=>!/^[-+]?\d+$/.test(x)||x.length>40))throw Error("Enter 1–96 signed integers separated by commas or spaces.");inputs[key]=list.map(x=>x.replace(/^\+/,""));}else inputs[key]=v;
}
return {schemaVersion:1,kind:"lightcone.verification-request",model,title:c.title,verificationStatus:"requested—not verified for supplied inputs",inputs,context:String(context).slice(0,3000),assumptionsToCheck:c.assumptions,pinnedEvidence:{repo:"Svyable/"+c.repo,revision:c.pin,source:"https://github.com/Svyable/"+c.repo+"/blob/"+c.pin+"/"+c.path,ci:"https://github.com/Svyable/"+c.repo+"/actions/runs/"+c.run,declarations:c.declarations,...(c.proofStatus?{status:c.proofStatus}:{})},requestedWork:c.request,requiredResponse:["Confirm units, measurement provenance and scope with the user.","State exact assumptions and whether each is justified.","Show independently reproducible calculation or Lean client when available; distinguish a source proof from proposed input verification.","List limitations, failed hypotheses and unresolved conditions. Never claim engineering safety or clinical/dietary advice from ideal models."]};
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
for(const [key,label,value,kind] of configs[shown].fields){
const wrap=document.createElement("div");if(kind==="schedule"||kind==="samples")wrap.className="wide";
const l=document.createElement("label");l.htmlFor="input-"+key;l.textContent=label;
const input=document.createElement(kind==="schedule"||kind==="samples"?"textarea":"input");
input.id=l.htmlFor;input.name=key;input.required=true;input.value=old[key]??value;
input.maxLength=kind==="samples"?4000:kind==="schedule"?3000:120;input.spellcheck=false;if(kind==="schedule"||kind==="samples")input.rows=3;
if(kind==="decimal"||kind==="integer")input.inputMode=kind==="integer"?"numeric":"decimal";
wrap.append(l,input);grid.append(wrap);
}fields.replaceChildren(grid);resetOutput();}
model.addEventListener("change",draw);
form.addEventListener("input",resetOutput);
for(const link of document.querySelectorAll("[data-brief]"))link.addEventListener("click",()=>{model.value=link.dataset.brief;draw();});
form.addEventListener("submit",e=>{e.preventDefault();resetOutput();try{const data=makeBrief(model.value,Object.fromEntries(new FormData(form)),el("context").value);data.illustrativeArithmetic=illustrate(data);const title=document.createElement("h3");title.textContent="Exact illustrative arithmetic";arithmetic.append(title);const dl=document.createElement("dl");for(const {label,value} of data.illustrativeArithmetic.rows){const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=label;dd.textContent=value;dl.append(dt,dd);}arithmetic.append(dl);arithmetic.hidden=false;output.value=JSON.stringify(data,null,2);copy.disabled=download.disabled=false;status.textContent="Brief ready. Inputs remain on your device.";}catch(err){status.dataset.error="true";status.textContent=err.message;}});
copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(output.value);status.textContent="JSON copied.";}catch{output.focus();output.select();status.textContent="Select and copy the highlighted JSON.";}})
download.addEventListener("click",()=>{const objectURL=URL.createObjectURL(new Blob([output.value],{type:"application/json"}));const a=document.createElement("a");a.href=objectURL;a.download="lightcone-"+model.value+"-verification.json";a.click();setTimeout(()=>URL.revokeObjectURL(objectURL),1000);status.textContent="Download started."});
draw();
}
