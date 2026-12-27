import {validateLedger,sliceLedger,claimLabel,prioritizeMoves} from './model.mjs';
const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const link=(label,url)=>{const a=make('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
const when=t=>t?t.replace('T',' ').replace('Z',' UTC'):'Before first receipt';
let ledger,index=-1,selected=null,slice,playing=null,assumed=new Set();
const manifestURL=new URL('./lightcone.json',location.href).href;
$('prompt').value='Build my own public Lightcone Studio from '+manifestURL+'. Read its AGENT-GUIDE and schema, then ask which public projects I want included. Use only authorized public sources and exact receipts. Distinguish verified claims, unknowns, draft PRs, local merges and external acceptance. Preserve actual dependency edges separately from chronology. Start from the starter ledger; validate and preview locally before proposing any write. Do not publish, contact people, copy private chats, embed secrets or change permissions without my explicit instruction.';
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('prompt').value);$('copy-status').textContent='Copied.'}catch{$('prompt').select();$('copy-status').textContent='Selected. Use your device’s Copy command.'}};
function stop(){if(playing!==null)clearInterval(playing);playing=null;$('play').textContent='▶ Replay'}
$('play').onclick=()=>{if(playing!==null){stop();return}if(!ledger?.events.length)return;if(index===ledger.events.length-1)index=-1;render();$('play').textContent='❚❚ Pause';playing=setInterval(()=>{index++;render();if(index>=ledger.events.length-1)stop()},850)};
$('time').addEventListener('input',()=>{stop();index=Number($('time').value);render()});
function reset(node){selected=node.id;renderGraph();renderInspector()}
function drawEdges(){
 const svg=$('edges'),box=$('graph').getBoundingClientRect();svg.replaceChildren();svg.setAttribute('viewBox','0 0 '+Math.max(1,box.width)+' '+Math.max(1,box.height));
 const svgEl=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag);
 const defs=svgEl('defs'),arrow=svgEl('marker');arrow.setAttribute('id','arrow');arrow.setAttribute('markerWidth','8');arrow.setAttribute('markerHeight','8');arrow.setAttribute('refX','7');arrow.setAttribute('refY','4');arrow.setAttribute('orient','auto');const tip=svgEl('path');tip.setAttribute('d','M0 0 L8 4 L0 8 z');tip.setAttribute('fill','#9cb6ff');arrow.append(tip);defs.append(arrow);svg.append(defs);
 for(const e of slice.edges){const from=document.getElementById('n-'+e.from),to=document.getElementById('n-'+e.to);if(!from||!to)continue;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();let d;
  if(Math.abs(a.left-b.left)>25&&a.right<b.left+5){const x=a.right-box.left,y=a.top+a.height/2-box.top,X=b.left-box.left,Y=b.top+b.height/2-box.top,C=(x+X)/2;d='M'+x+' '+y+' C'+C+' '+y+' '+C+' '+Y+' '+X+' '+Y}
  else{const x=a.left+a.width/2-box.left,y=a.bottom-box.top,X=b.left+b.width/2-box.left,Y=b.top-box.top,C=(y+Y)/2;d='M'+x+' '+y+' C'+x+' '+C+' '+X+' '+C+' '+X+' '+Y}
  const p=svgEl('path');p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke',e.kind==='dependency'?'#9cb6ff':'#8792a6');p.setAttribute('stroke-width','1.6');if(e.kind!=='dependency')p.setAttribute('stroke-dasharray','5 5');p.setAttribute('marker-end','url(#arrow)');svg.append(p)
 }
}
function renderGraph(){
 const container=$('nodes');container.replaceChildren();if(!slice.nodes.length)container.append(make('p','No nodes yet. Move the time slider or import a public ledger.','empty'));
 for(const n of slice.nodes){
  const cls=n.kind==='open_target'?'open':n.state.verified?'verified':'pending',b=make('button',undefined,'node '+cls);b.type='button';b.id='n-'+n.id;b.setAttribute('aria-pressed',String(n.id===selected));b.append(make('span',claimLabel(n),'badge'),make('span',n.title,'node-title'),make('span',n.summary,'node-summary'),make('span',n.state.local?'Landed locally':n.state.pr==='draft'?'Draft PR':n.state.pr==='open'?'Open PR':'No publication event','small'));b.onclick=()=>reset(n);container.append(b)
 }
 const el=$('edge-list');el.replaceChildren();if(slice.edges.length){el.append(make('strong','Visible relationships'));for(const e of slice.edges){const a=slice.nodes.find(n=>n.id===e.from),b=slice.nodes.find(n=>n.id===e.to);el.append(make('p',a.title+' → '+b.title+' · '+e.kind+' · '+e.detail))}}
 $('graph-caption').textContent=slice.nodes.length+' nodes · '+slice.edges.length+' links';requestAnimationFrame(drawEdges)
}
function renderInspector(){
 const e=$('inspector');e.replaceChildren(make('p','INSPECTOR','eyebrow'));
 const n=slice.nodes.find(n=>n.id===selected);if(!n){e.append(make('h2','No selected node'),make('p','Use a node button to inspect only its visible receipts.'));return}
 e.append(make('span',claimLabel(n),'badge '+(n.state.verified?'verified':n.kind==='open_target'?'open':'')),make('h2',n.title),make('p',n.statement),make('h3','Claim boundary'),make('p',n.scope,'small'));
 const dl=make('dl');for(const [k,v] of [['Repository',n.repository],['Current head',n.state.head??'Unknown'],['Native CI',n.state.native?'Exact-head green':'No verified receipt yet'],['Local landing',n.state.local?'Merged':'Not recorded'],['Upstream',n.state.upstream?'Accepted':'No acceptance receipt'],['PR state',n.state.pr]])dl.append(make('dt',k),make('dd',v));e.append(dl);
 if(n.declaration)e.append(make('h3','Declaration'),make('code',n.declaration));
 const ids=new Set(n.state.events.flatMap(t=>t.evidence));e.append(make('h3','Visible evidence · '+ids.size));
 for(const id of ids){const v=ledger.evidence.find(x=>x.id===id);if(!v)continue;const card=make('div',undefined,'evidence');card.append(link(v.kind.replaceAll('_',' ')+' · '+v.detail,v.url),make('p',when(v.at),'small'));if(v.head)card.append(make('code',v.head));e.append(card)}
 e.append(make('h3','Recorded events'));
 for(const t of n.state.events)e.append(make('p',when(t.at)+' · '+t.kind.replaceAll('_',' ')+' · '+t.note,'small'));
}
function renderMoves(){
 const controls=$('what-if');controls.replaceChildren();
 const needed=new Set(ledger.moves.filter(m=>slice.states.has(m.target)).flatMap(m=>m.requires));
 for(const id of needed){const n=slice.nodes.find(n=>n.id===id);if(!n||n.state.verified)continue;const c=make('input');c.type='checkbox';c.id='assume-'+id;c.checked=assumed.has(id);c.onchange=()=>{if(c.checked)assumed.add(id);else assumed.delete(id);renderMoves()};const label=make('label');label.htmlFor=c.id;label.append(c,document.createTextNode(' Assume '+n.title+' is verified (scenario)'));controls.append(label)}
 if(!controls.children.length)controls.append(make('span','No unresolved visible prerequisites to simulate.','small'));
 const list=$('moves');list.replaceChildren();const moves=prioritizeMoves(ledger,slice,assumed);if(!moves.length)list.append(make('p','No next moves recorded at this time.','small'));
 for(const m of moves){const e=make('article',undefined,'move');const missing=m.missing.map(id=>ledger.nodes.find(n=>n.id===id)?.title??id);e.append(make('span',m.ready?'Eligible in scenario':'Waiting for prerequisites','badge'),make('h3',m.title),make('p',m.rationale),make('p','Review gate: '+m.gate,'small'),make('p',missing.length?'Missing: '+missing.join(', '):'All listed prerequisites satisfied in current view.','small'),make('p','Named open-target coverage: '+m.open.length+' (not a closure claim).','small'));list.append(e)}
}
function render(){
 slice=sliceLedger(ledger,index);$('time').value=String(index);$('current-time').textContent=when(slice.at);const ev=slice.events.at(-1);$('event-caption').textContent=ev?ledger.nodes.find(n=>n.id===ev.node).title+' · '+ev.note:'Before the first recorded event.';
 $('count-verified').textContent=String(slice.nodes.filter(n=>n.state.verified).length);$('count-local').textContent=String(slice.nodes.filter(n=>n.state.local).length);$('count-drafts').textContent=String(slice.nodes.filter(n=>n.state.pr==='draft'&&!n.state.local).length);$('count-open').textContent=String(slice.nodes.filter(n=>n.kind==='open_target').length);
 if(!slice.nodes.some(n=>n.id===selected))selected=slice.nodes.at(-1)?.id??null;assumed.clear();renderGraph();renderInspector();renderMoves();
}
async function start(){
 try{
 const choice=new URLSearchParams(location.search).get('data');const path=choice==='starter'?'./data/starter.json':'./data/ledger.json';const r=await fetch(path);if(!r.ok)throw Error('Ledger HTTP '+r.status);ledger=validateLedger(await r.json());$('title').textContent=ledger.title;$('description').textContent=ledger.description;document.title=ledger.title+' · Lightcone Studio';index=ledger.events.length-1;$('time').max=String(index);$('time').disabled=!ledger.events.length;$('play').disabled=!ledger.events.length;$('first-time').textContent='Before '+when(ledger.events[0]?.at??null);$('last-time').textContent='Latest '+when(ledger.events.at(-1)?.at??null);selected=ledger.events.findLast(e=>e.kind==='kernel_verified'||e.kind==='result_verified')?.node??null;render();if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(slice)drawEdges()}).observe($('graph'));
 }catch(err){$('error').hidden=false;$('error').textContent='Could not validate or load ledger: '+err.message;$('description').textContent='Ledger unavailable.'}
}
start();
