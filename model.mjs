const kinds=new Set(['theorem','result','open_target']);
const types=new Set(['source','pull_request','focused_ci','native_ci','replay','axiom_audit','local_merge','upstream_acceptance','verification','context']);
const eventNeeds={introduced:['context','source'],pr_opened:['pull_request'],draft_opened:['pull_request'],head_revised:['source'],kernel_verified:['source','focused_ci','replay','axiom_audit'],result_verified:['verification'],native_ci_passed:['native_ci'],merged_local:['local_merge'],upstream_accepted:['upstream_acceptance']};
const isDate=s=>typeof s==='string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(s) && Number.isFinite(Date.parse(s));
const headOK=h=>h===null||typeof h==='string'&&/^[a-f0-9]{40}$/.test(h);
const unique=(xs,key,label)=>{const m=new Map();for(const x of xs){if(!x||typeof x[key]!=='string'||!x[key]||m.has(x[key]))throw Error('Invalid/duplicate '+label);m.set(x[key],x)}return m};
const textOK=s=>typeof s==='string'&&s.trim().length>0;
const urlOK=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
export function validateLedger(l){
 if(!l||l.schemaVersion!=='1.0.0'||!textOK(l.title)||!textOK(l.owner)||!textOK(l.description)||!isDate(l.snapshotAt))throw Error('Invalid ledger header');
 for(const k of ['nodes','edges','events','evidence','moves'])if(!Array.isArray(l[k]))throw Error('Missing array '+k);
 const ns=unique(l.nodes,'id','node'), es=unique(l.evidence,'id','evidence'); unique(l.events,'id','event');unique(l.moves,'id','move');
 for(const n of ns.values()){
  if(!kinds.has(n.kind)||!['title','summary','statement','scope','repository','sourcePath','declaration'].every(k=>typeof n[k]==='string')||!textOK(n.title)||!textOK(n.statement)||!(n.pr===null||Number.isInteger(n.pr)&&n.pr>0)||'status' in n||'claimStatus' in n)throw Error('Invalid node or mutable claim status '+n.id);
 }
 for(const e of es.values()){
  if(!types.has(e.kind)||!urlOK(e.url)||!isDate(e.at)||e.at>l.snapshotAt||!headOK(e.head)||!textOK(e.detail))throw Error('Invalid evidence '+e.id);
  if(['focused_ci','native_ci','replay','axiom_audit','verification'].includes(e.kind)&&e.result!=='success')throw Error('Non-success evidence '+e.id);
 }
 const seenEdge=new Set();
 for(const e of l.edges){
  if(!ns.has(e.from)||!ns.has(e.to)||e.from===e.to||!['dependency','partial','context','chronology'].includes(e.kind)||!textOK(e.detail))throw Error('Invalid edge endpoint or kind');
  const k=e.from+'|'+e.to+'|'+e.kind;if(seenEdge.has(k))throw Error('Duplicate edge');seenEdge.add(k);
 }
 // A mathematical dependency DAG, not a chronological chain.
 const visiting=new Set(),done=new Set();function visit(id){if(visiting.has(id))throw Error('Dependency cycle');if(done.has(id))return;visiting.add(id);for(const e of l.edges)if(e.kind==='dependency'&&e.from===id)visit(e.to);visiting.delete(id);done.add(id)}for(const id of ns.keys())visit(id);
 let prev='',state=new Map();
 for(const t of l.events){
  const n=ns.get(t.node), needs=eventNeeds[t.kind];
  if(!n||!needs||!isDate(t.at)||t.at<prev||t.at>l.snapshotAt||!headOK(t.head)||!textOK(t.note)||!Array.isArray(t.evidence)||!t.evidence.length)throw Error('Invalid event '+t.id);
  prev=t.at;
  const refs=t.evidence.map(id=>{let x=es.get(id);if(!x)throw Error('Missing evidence '+id);if(x.at>t.at)throw Error('Future evidence '+id);if(t.head!==null&&x.head!==t.head)throw Error('Wrong head '+id);return x});
  const has=k=>refs.some(x=>x.kind===k);
  if(t.kind==='introduced'? !needs.some(has): !needs.every(has))throw Error('Missing required evidence '+t.id);
  const old=state.get(t.node);
  if(!old&&!['introduced','pr_opened','draft_opened'].includes(t.kind))throw Error('Missing introduction '+t.id);
  if(old&&t.kind!=='head_revised'&&t.head!==old.head)throw Error('Wrong active head '+t.id);
  if(t.kind==='head_revised'&&(!old||t.head===null||t.head===old.head))throw Error('Invalid revision');
  if(t.kind==='kernel_verified'&&(n.kind!=='theorem'||t.head===null))throw Error('Invalid theorem claim');
  if(t.kind==='result_verified'&&n.kind!=='result')throw Error('Invalid result claim');
  if(n.kind==='open_target'&&!['introduced'].includes(t.kind))throw Error('Cannot promote open target');
  if(['merged_local','upstream_accepted'].includes(t.kind)&&(!old||!old.verified||n.kind==='theorem'&&!old.native))throw Error('Acceptance without verification');
  state.set(t.node,advance(old,t));
 }
 for(const m of l.moves){
  if(!ns.has(m.target)||!['research','review','maintenance'].includes(m.effort)||!['title','rationale','gate'].every(k=>textOK(m[k]))||!Array.isArray(m.requires)||!Array.isArray(m.unlocks)||[...m.requires,...m.unlocks].some(id=>!ns.has(id)))throw Error('Invalid move '+m.id)
 }
 return l;
}
function advance(old,t){
 const s=old?{...old,events:[...old.events,t]}:{head:t.head,verified:false,native:false,pr:'not opened',local:false,upstream:false,events:[t]};
 if(t.kind==='head_revised'){s.head=t.head;s.verified=false;s.native=false;s.local=false;s.upstream=false}
 if(t.kind==='draft_opened')s.pr='draft';
 if(t.kind==='pr_opened')s.pr='open';
 if(t.kind==='kernel_verified'||t.kind==='result_verified')s.verified=true;
 if(t.kind==='native_ci_passed')s.native=true;
 if(t.kind==='merged_local'){s.local=true;s.pr='merged'};
 if(t.kind==='upstream_accepted')s.upstream=true;
 return s;
}
export function sliceLedger(l,index=l.events.length-1){
 const events=l.events.slice(0,Math.max(0,index+1)), states=new Map();
 for(const t of events)states.set(t.node,advance(states.get(t.node),t));
 const nodes=l.nodes.filter(n=>states.has(n.id)).map(n=>({...n,state:states.get(n.id)}));
 const edges=l.edges.filter(e=>states.has(e.from)&&states.has(e.to));
 return {nodes,edges,events,states,at:events.at(-1)?.at??null};
}
export function claimLabel(n){return n.kind==='open_target'?'OPEN TARGET':n.state.verified?(n.kind==='theorem'?'VERIFIED THEOREM':'VERIFIED RESULT'):'CLAIM · UNVERIFIED';}
export function prioritizeMoves(l,slice,assumed=new Set()){
 // What-if flags are never written into evidence/state. Order only by dependency readiness and
 // count of explicitly named open targets, not invented impact score or probability.
 return l.moves.filter(m=>slice.states.has(m.target)).map(m=>{
  let missing=m.requires.filter(id=>!slice.states.get(id)?.verified&&!assumed.has(id));
  let open=m.unlocks.filter(id=>l.nodes.find(n=>n.id===id)?.kind==='open_target'&&!slice.states.get(id)?.verified);
  return {...m,missing,open,ready:missing.length===0};
 }).sort((a,b)=>Number(b.ready)-Number(a.ready)||b.open.length-a.open.length||a.id.localeCompare(b.id));
}
