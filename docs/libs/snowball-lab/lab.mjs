import { prepare, simulate, policies } from "./engine.mjs";

const el = id => document.getElementById(id);
const make = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const svg = (tag, attrs, text) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([k,v]) => node.setAttribute(k, v));
  if (text != null) node.textContent = text;
  return node;
};
let data;
function option(select, value, label) {
  const o = make("option", label);
  o.value = value;
  select.append(o);
}
function numberRow(dl, label, number) {
  dl.append(make("dt",label),make("dd",String(number)));
}

function card(result, n, selected) {
  const p = policies.find(x => x.id === result.policy);
  const node = make("article",null,"card"+(selected?" active":""));
  const head = make("div",null,"card-top");
  head.append(make("h3",p.label));
  if(selected) head.append(make("span","DISPLAYED","tag"));
  node.append(head,make("strong",result.accepted+" / "+n,"metric"),make("span","distinct artifacts accepted","small"));
  const bar = make("div",null,"bar");
  bar.setAttribute("aria-hidden","true");
  const fill = make("i");
  fill.style.width = (100 * result.accepted/n)+"%";
  bar.append(fill);
  const stats = make("dl");
  numberRow(stats,"Completed endpoints",result.usableLeaves);
  numberRow(stats,"Accepted reuse links",result.reuseLinks);
  numberRow(stats,"Blocked attempts",result.blocked);
  numberRow(stats,"Duplicate attempts",result.duplicates);
  numberRow(stats,"Unused slots",result.unused);
  node.append(bar,stats);
  if (result.skippedDuplicateRequests) node.append(make("p",result.skippedDuplicateRequests+
    " duplicate requests removed by exact identity before review.","hint"));
  const button=make("button",selected?"Showing this graph":"Inspect this policy","quiet");
  button.type="button";
  button.disabled=selected;
  button.addEventListener("click",()=>{
    el("policy").value=p.id; render();
    // Preserve keyboard position after replacing cards.
    el("policy").focus();
  });
  node.append(button);
  return node;
}

function draw(scenario, graph, result) {
  const accepted=new Set(result.approved), ready=new Set(result.ready);
  const state=id=>accepted.has(id)?"Accepted":ready.has(id)?"Ready":"Blocked";
  const {artifacts}=graph;
  const stepX=187, stepY=91, w=153,h=60, pad=15;
  const pos=a=>({x:pad+a.col*stepX,y:pad+a.row*stepY});
  const width=2*pad+w+Math.max(...artifacts.map(a=>a.col))*stepX;
  const height=2*pad+h+Math.max(...artifacts.map(a=>a.row))*stepY;
  const diagram=svg("svg",{viewBox:"0 0 "+width+" "+height,focusable:"false"});
  const defs=svg("defs",{});
  const marker=svg("marker",{id:"arrow",viewBox:"0 0 10 10",refX:"9",refY:"5",markerWidth:"5",markerHeight:"5",orient:"auto-start-reverse"});
  marker.append(svg("path",{d:"M 0 0 L 10 5 L 0 10 z",fill:"#8eaccb"})); defs.append(marker);diagram.append(defs);
  const group=svg("g",{fill:"none","stroke-width":"1.6","marker-end":"url(#arrow)"});
  artifacts.forEach(a=>{
    const dest=pos(a);
    a.requires.forEach(d=>{
      const from=pos(graph.byId.get(d));const x=from.x+w,y=from.y+h/2,x2=dest.x,y2=dest.y+h/2;
      const mid=(x+x2)/2;
      group.append(svg("path",{d:"M "+x+" "+y+" C "+mid+" "+y+", "+mid+" "+y2+", "+x2+" "+y2,
        stroke:accepted.has(a.id)?"#80ebbc":"#607c9a","stroke-opacity":accepted.has(d)?"1":".58"}));
    });
  });diagram.append(group);
  const rows=[];
  artifacts.forEach(a=>{
    const {x,y}=pos(a); const s=state(a.id);
    const fill=s==="Accepted"?"#173a36":s==="Ready"?"#16334a":"#19273b";
    const stroke=s==="Accepted"?"#80ebbc":s==="Ready"?"#78e8f1":"#526883";
    diagram.append(svg("rect",{x,y,width:w,height:h,rx:"10",fill,stroke,"stroke-width":"1.4"}));
    diagram.append(svg("text",{x:x+11,y:y+18,fill:stroke,"font-size":"11","font-weight":"700"},a.id+"  ·  "+s));
    const label=svg("text",{x:x+11,y:y+39,fill:"#eef5ff","font-size":"13","font-weight":"650"},a.label);
    diagram.append(label);
    const row=make("tr");
    const cell=make("th",a.id+" · "+a.label);cell.scope="row";row.append(cell,
      make("td",a.requires.length?a.requires.join(", "):"None"),
      make("td",String(graph.reach.get(a.id).size)),make("td",s));
    rows.push(row);
  });
  el("diagram").replaceChildren(diagram);
  el("graph-table").replaceChildren(...rows);
  el("graph-summary").textContent=scenario.artifacts.length+" unique artifacts, "+scenario.requests.length+
    " incoming requests. "+result.accepted+" accepted; "+result.ready.length+" ready.";
  el("log-summary").textContent=result.log.length+" / "+result.budget+" slots used";
  const entries=result.log.map(event=>{
    const li=make("li");
    const title=event.type==="approved"?"Accepted":event.type==="blocked"?"Blocked":"Duplicate";
    const detail=event.type==="blocked"?" — waiting for "+event.missing.join(", "):
      event.type==="duplicate"?" — same artifact already accepted":"";
    li.append(make("strong",title+" ",event.type),
      document.createTextNode(event.artifact+" · "+graph.byId.get(event.artifact).label+detail));
    return li;
  });
  if (!entries.length) entries.push(make("li","No reviews yet. Add a review slot to begin."));
  el("ledger").replaceChildren(...entries);
}
function render() {
  const scenario=data.scenarios.find(x=>x.id===el("scenario").value);
  const budget=Number(el("budget").value), selected=el("policy").value;
  const graph=prepare(scenario);
  const results=policies.map(p=>simulate(scenario,p.id,budget));
  el("budget-readout").value=String(budget);
  el("next").disabled=budget>=Number(el("budget").max);
  el("description").textContent=scenario.description;
  el("cards").replaceChildren(...results.map(r=>card(r,graph.artifacts.length,r.policy===selected)));
  draw(scenario,graph,results.find(r=>r.policy===selected));
  el("notice").textContent=budget+" review slots: "+results.map(r=>
    policies.find(p=>p.id===r.policy).label+" accepts "+r.accepted).join("; ")+".";
}
function pilot(real) {
  el("pilot").replaceChildren(...real.roots.map(r=>{
    const node=make("article"), a=make("a","MEL #"+r.id+" ↗");
    a.href="https://github.com/matheconlib/matheconlib/pull/"+r.id;
    node.append(a,make("strong",String(r.distinct)),make("p","distinct descendants","small"),
      make("small",r.direct+" direct child in sample"));return node;
  }));
  const total=real.roots.reduce((s,r)=>s+r.distinct,0);
  el("pilot-caption").textContent=total+" reach counts, "+real.distinctUnion+" unique descendants across the roots. Shared dependencies are counted once in the union. Snapshot: "+real.observed+".";
  el("pilot-source").href=real.source;el("pilot-method").href=real.method;
}
async function start() {
  const response=await fetch("./sample.json");
  if(!response.ok) throw new Error("Sample unavailable");
  data=await response.json();
  data.scenarios.forEach(s=>{prepare(s);option(el("scenario"),s.id,s.name)});
  policies.forEach(p=>option(el("policy"),p.id,p.label));
  el("policy").value="reach";
  pilot(data.realCase);
  el("controls").disabled=false;el("policy").disabled=false;
  el("budget").addEventListener("input",render);
  el("policy").addEventListener("change",render);
  el("scenario").addEventListener("change",render);
  el("next").addEventListener("click",()=>{el("budget").value=String(Number(el("budget").value)+1);render()});
  el("reset").addEventListener("click",()=>{el("budget").value="0";render()});
  render();
}
start().catch(error=>{el("notice").textContent="Could not load the simulation. Download sample.json to inspect the model. "+error.message;});
