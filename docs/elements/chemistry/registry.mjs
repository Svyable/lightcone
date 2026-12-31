// SPDX-License-Identifier: 0BSD
export const labels=Object.freeze({verified:'Verified · see receipt',held:'Held · verification outstanding',written:'Written · not Lean verified',proposed:'Proposed · not verified'});
const nonempty=s=>typeof s==='string'&&s.trim().length>0;
const sha=x=>typeof x==='string'&&/^[0-9a-f]{40}$/.test(x);
function requires(ok,msg){if(!ok)throw Error(msg)}
function validateSource(s){
  requires(s&&/^[\w.-]+\/[\w.-]+$/.test(s.repo)&&sha(s.revision)&&sha(s.blob)&&nonempty(s.path)&&!s.path.split('/').some(x=>!x||x==='..'||x==='.')&&
    s.path.endsWith('.lean')&&nonempty(s.label)&&s.source==='https://github.com/'+s.repo+'/blob/'+s.revision+'/'+s.path,'Invalid source pin');
}
export function validateIndex(data){
  requires(data?.schemaVersion===1&&Array.isArray(data.rows)&&data.rows.length>0&&data.rows.length<=100&&
    Array.isArray(data.groups)&&data.groups.length>0&&data.groups.every(nonempty)&&new Set(data.groups).size===data.groups.length&&
    nonempty(data.snapshot)&&Number.isFinite(Date.parse(data.snapshot))&&nonempty(data.disclaimer),'Invalid chemistry catalog');
  const ids=new Set(),proofs=new Set();
  for(const r of data.rows){
    requires(/^CHEM-\d{3}$/.test(r.id)&&!ids.has(r.id)&&Number(r.id.slice(-3))>=1&&Number(r.id.slice(-3))<=100&&
      data.groups.includes(r.group)&&Object.hasOwn(labels,r.status),'Invalid or duplicate chemistry ID');
    ids.add(r.id);
    for(const k of ['title','target','hypotheses','falsifier','destination','consumer','attribution','overlap'])requires(nonempty(r[k]),'Missing '+k+' for '+r.id);
    requires(Array.isArray(r.atoms)&&r.atoms.length>=2&&r.atoms.every(nonempty)&&Array.isArray(r.sources)&&r.sources.length>0,'Missing mechanism and donor');
    r.sources.forEach(validateSource);
    if(r.proposal!==null)requires(typeof r.proposal==='string'&&/^https:\/\/github\.com\/[\w./-]+$/.test(r.proposal),'Invalid scope link');
    if(r.status==='verified'){
      validateSource(r.proof);
      const p=r.proof, key=p.repo+'/'+p.path+'@'+p.blob;
      requires(!proofs.has(key),'Duplicate verified proof module');
      proofs.add(key);
      requires(p.run?.startsWith('https://github.com/'+p.repo+'/actions/runs/')&&/^\d+(?:\/job\/\d+)?$/.test(p.run.split('/actions/runs/')[1])&&nonempty(p.scope)&&nonempty(p.adoption),'Missing exact verification receipt');
    }else requires(r.proof===null,'Unverified card cannot assert proof');
    if(r.status==='written')requires(nonempty(r.sketch),'Missing written argument');
  }
  requires(Array.isArray(data.calibrationQueue)&&new Set(data.calibrationQueue).size===data.calibrationQueue.length&&data.calibrationQueue.every(id=>ids.has(id)),'Invalid priority queue');
  return data;
}
export function summarize(rows){return rows.reduce((a,r)=>{a.total++;a[r.status]++;return a;},{total:0,verified:0,held:0,written:0,proposed:0})}
const norm=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
export function filterRows(rows,{query='',status='',group='',queue=false,calibrationQueue=[]}={}){
  const q=norm(query).trim(), id=q.match(/^(?:chem-|#)?(\d{1,3})$/);
  return rows.filter(r=>{
    if(status&&r.status!==status||group&&r.group!==group||queue&&!calibrationQueue.includes(r.id))return false;
    if(id)return Number(r.id.slice(-3))===Number(id[1]);
    return !q||[r.id,r.title,r.group,...r.atoms,r.target,r.hypotheses,r.falsifier,r.destination,r.consumer,r.attribution,r.overlap,r.proof?.revision,...r.sources.map(s=>s.path)].some(v=>norm(v).includes(q));
  });
}
if(typeof document!=='undefined'){
  const el=id=>document.getElementById(id);
  const add=(p,t,text,cls)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;p.append(n);return n};
  const link=(p,url,label)=>{const a=add(p,'a',label);a.href=url;return a};
  const search=el('chem-search'),status=el('chem-status'),group=el('chem-group'),queue=el('chem-queue');
  const list=el('chemistry-registry');let index;
  const reflect=()=>{const params=new URLSearchParams();if(search.value)params.set('q',search.value);
    if(status.value)params.set('status',status.value);if(group.value)params.set('group',group.value);if(queue.checked)params.set('queue','1');
    history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash)};
  const field=(card,label,text)=>{const p=add(card,'p',undefined,'chem-field');add(p,'strong',label+' · ');p.append(document.createTextNode(text))};
  function render(){
    if(!index)return;
    let rows=filterRows(index.rows,{query:search.value,status:status.value,group:group.value,queue:queue.checked,calibrationQueue:index.calibrationQueue});
    if(queue.checked)rows=rows.slice().sort((a,b)=>index.calibrationQueue.indexOf(a.id)-index.calibrationQueue.indexOf(b.id));
    list.replaceChildren();el('chem-shown').textContent=rows.length+' of '+index.rows.length+' research targets';
    el('chem-empty').hidden=rows.length>0;
    for(const r of rows){
      const card=add(list,'article',undefined,'chem-card '+r.status);card.id=r.id;
      const head=add(card,'div',undefined,'chem-head');link(head,'#'+r.id,r.id).className='chem-id';add(head,'span',labels[r.status],'chem-badge');
      add(card,'p',r.group,'chem-group');add(card,'h2',r.title);
      const tags=add(card,'div',undefined,'chem-atoms');for(const atom of r.atoms)add(tags,'span',atom);
      field(card,r.status==='verified'?'Result':'Target',r.target);
      field(card,'Assumptions',r.hypotheses);field(card,'Falsifier / boundary',r.falsifier);
      field(card,'Consumer',r.consumer);field(card,'Native home',r.destination);
      if(r.sketch)field(card,'Written argument',r.sketch);
      const detail=add(card,'details',undefined,'chem-details');add(detail,'summary','Source atoms & coordination');
      for(const s of r.sources){const line=add(detail,'p');link(line,s.source,s.label);line.append(' · '+s.repo+' @ '+s.revision.slice(0,8))}
      field(detail,'Prior art',r.attribution);field(detail,'Overlap',r.overlap);
      if(r.proposal)link(detail,r.proposal,'Scope / upstream record ↗');
      if(r.proof){
        const proof=add(card,'div',undefined,'chem-proof');field(proof,'Adoption',r.proof.adoption);field(proof,'Verification scope',r.proof.scope);
        const refs=add(proof,'div',undefined,'chem-links');link(refs,r.proof.source,'Exact Lean source');link(refs,r.proof.run,'Verification receipt');
      }else add(card,'p','No verified proof receipt for this target.','chem-unverified');
    }
  }
  for(const control of [search,status,group,queue])control.addEventListener(control===search?'input':'change',()=>{reflect();render()});
  el('chem-clear').onclick=()=>{search.value=status.value=group.value='';queue.checked=false;history.replaceState(null,'',location.pathname);render();search.focus()};
  (async()=>{try{
    const res=await fetch('chemistry.json',{cache:'no-cache'});if(!res.ok)throw Error('Registry unavailable');
    index=validateIndex(await res.json());
    for(const x of index.groups)group.add(new Option(x,x));
    for(const [k,v] of Object.entries(summarize(index.rows)))el('count-'+k).textContent=String(v);
    const params=new URLSearchParams(location.search);
    search.value=(params.get('q')||'').slice(0,180);
    status.value=Object.hasOwn(labels,params.get('status'))?params.get('status'):'';
    group.value=index.groups.includes(params.get('group'))?params.get('group'):'';
    queue.checked=params.get('queue')==='1';
    el('chem-state').textContent='Pinned research snapshot · '+index.snapshot.replace('T',' ').replace('Z',' UTC');
    render();
    if(/^#CHEM-\d{3}$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }catch(e){el('chem-state').textContent='Could not load evidence. Counts unavailable; use JSON or reload.';list.replaceChildren()}})();
}
