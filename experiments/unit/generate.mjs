import {readFileSync,writeFileSync} from 'node:fs';
import {validateLedger,sliceLedger,claimLabel} from '../../model.mjs';
const l=validateLedger(JSON.parse(readFileSync(new URL('../../data/ledger.json',import.meta.url),'utf8')));
const rows=[l.title,...sliceLedger(l).nodes.map(n=>n.title+' | '+claimLabel(n)+' | '+(n.state.local?'Landed locally':n.state.pr==='draft'?'Draft':'Not landed'))];
const units={},subComponents={},children=[];
for(const [i,value] of rows.entries()){
 const key='row'+i;
 // Actual Unit TextBox ID from pinned HelloWorld spec. Unit data strings contain
 // expressions, and JSON-quoted values are supported; never interpolate executable input.
 units[key]={id:'9988a56e-6bee-46c8-864c-e351d84bc7e2',input:{value:{constant:true,data:JSON.stringify(value)},style:{constant:true,data:"{fontSize:'16px',padding:'12px',fontFamily:'sans-serif',color:'#222',background:'#edf3ff',margin:'4px'}"}},output:{div:{ignored:true}},metadata:{position:{x:0,y:i*100}}};
 children.push(key);subComponents[key]={children:[]};
}
const bundle={spec:{name:'Lightcone evidence snapshot',units,merges:{},inputs:{},outputs:{},render:true,component:{children,subComponents,defaultWidth:600,defaultHeight:700},type:'`U`&`C`&`G`'}};
const serialized=JSON.stringify(bundle,null,2)+'\n',out=new URL('./lightcone.unit',import.meta.url);
if(process.argv.includes('--check')){if(readFileSync(out,'utf8')!==serialized)throw Error('Regenerate Unit fixture');console.log('Generated Unit fixture matches canonical ledger')}
else writeFileSync(out,serialized);
