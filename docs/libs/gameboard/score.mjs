// MIT; evidence-based achievements, not a scientific measure of people.
export const rubric = Object.freeze([
  ['significance','Field significance',25],['depth','Solution depth',15],
  ['formalization','Formalization',15],['originality','Originality',10],
  ['rigor','Rigor',15],['leverage','Leverage',10],['adoption','Adoption',10]
]);
export const tracks = Object.freeze({
  proof:{label:'Proof',points:3,icon:'∎'}, review:{label:'Review',points:3,icon:'✓'},
  reuse:{label:'Independent reuse',points:5,icon:'↗'}, repair:{label:'Repair',points:2,icon:'◇'},
  local_merge:{label:'Own-repo landing',points:1,icon:'⌁'}, upstream_merge:{label:'Upstream landing',points:4,icon:'↑'},
  question:{label:'Open question',points:0,icon:'?'}, draft:{label:'Draft',points:0,icon:'○'}
});
const gh = /^[A-Za-z0-9-]{1,39}$/;
const hex = /^[0-9a-f]{40}$/;
function demand(ok,msg){if(!ok)throw Error(msg);}
export function evidenceURL(x){try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password&&['github.com','mathecon.dev','svyable.github.io'].includes(u.hostname)}catch{return false}}
export function validateRecord(record){
  demand(record&&typeof record==='object','Record must be an object');
  for(const k of ['id','artifact','title','detail','actor','kind','status','at'])demand(typeof record[k]==='string'&&record[k].trim().length>0&&record[k].length<1200,`Missing or invalid ${k}`);
  demand(gh.test(record.actor),'Invalid GitHub login');
  demand(Object.hasOwn(tracks,record.kind),'Unknown achievement kind');
  demand(['confirmed','pending','retired'].includes(record.status),'Unknown evidence status');
  demand(Number.isFinite(Date.parse(record.at)),'Invalid date');
  demand(record.head===null||hex.test(record.head),'Invalid source head');
  demand(Array.isArray(record.links)&&record.links.length>0&&record.links.length<=8&&record.links.every(evidenceURL),'Use public, explicit evidence URLs');
  if(record.kind==='reuse'&&record.status==='confirmed')demand(gh.test(record.consumer||'')&&record.actor.toLowerCase()!==record.consumer.toLowerCase(),'Reuse requires an independent consumer');
  return record;
}
export function stars(values={}){
 let coverage=0,known=0;
 for(const [key,,w] of rubric){const v=values[key];if(v===null||v===undefined||v==='')continue;
  demand(typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=5,'Stars must be between 0 and 5');coverage+=w;known+=v*w/100;}
 return {coverage,lower:known,upper:known+(100-coverage)*5/100,complete:coverage===100,score:coverage===100?known:null};
}
function evidenceKey(url){
 const u=new URL(url);u.search='';
 const bits=u.pathname.split('/');
 if(u.hostname==='github.com'){if(bits.length>1)bits[1]=bits[1].toLowerCase();if(bits.length>2)bits[2]=bits[2].toLowerCase();u.pathname=bits.join('/').replace(/\/$/,'')}
 return u.href;
}
export function summarize(records,actor){
 const unique=new Map(),seenEvidence=new Set(),counts=Object.fromEntries(Object.keys(tracks).map(k=>[k,0]));
 const own=records.map(validateRecord).filter(r=>r.actor.toLowerCase()===actor.toLowerCase());
 // One actor/artifact/kind, per independent consumer only for reuse. New retries, SHA changes,
 // duplicate URLs and repeated reviews cannot earn a second achievement in the same category.
 for(const r of own){if(r.status!=='confirmed'||!tracks[r.kind].points)continue;
   const key=[r.actor.toLowerCase(),r.artifact.toLowerCase(),r.kind,r.kind==='reuse'?r.consumer.toLowerCase():''].join('|');
   const evidence=[r.actor.toLowerCase(),r.kind,r.kind==='reuse'?r.consumer.toLowerCase():'',evidenceKey(r.links[0])].join('|');
   if(!unique.has(key)&&!seenEvidence.has(evidence)){unique.set(key,r);seenEvidence.add(evidence)}
 }
 const eligible=[...unique.values()];for(const r of eligible)counts[r.kind]++;
 const total=eligible.reduce((a,r)=>a+tracks[r.kind].points,0);
 const artifacts=new Set(eligible.map(r=>r.artifact.toLowerCase())).size;
 const roles=['First timer'];
 if(counts.proof||counts.repair||counts.upstream_merge||counts.local_merge)roles.push('Contributor');
 if(counts.review)roles.push('Reviewer');
 if(counts.reuse)roles.push('Collaborator');
 if(counts.proof&&counts.review&&counts.reuse&&artifacts>=3)roles.push('Steward');
 return {actor,total,counts,artifacts,roles,eligible,pending:own.filter(r=>r.status!=='confirmed'),records:own};
}
export function leaderboard(records){const actors=new Map();for(const r of records.map(validateRecord))actors.set(r.actor.toLowerCase(),r.actor);return [...actors.values()].map(a=>summarize(records,a)).sort((a,b)=>b.total-a.total||b.artifacts-a.artifacts||a.actor.localeCompare(b.actor));}
export const labels=Object.freeze(['impact:proof','impact:review','impact:reuse','impact:repair','status:candidate','status:verified']);
