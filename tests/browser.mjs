import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const footerURLs=['https://github.com/Svyable/lightcone','https://github.com/Svyable','https://svyable.github.io/LibLib/galaxy/'];
async function checkFooter(page){
 for(const url of footerURLs){
  const link=page.locator('footer a[href="'+url+'"]');
  assert.equal(await link.count(),1,'Unique footer link '+url);
  assert.ok(await link.isVisible(),'Visible footer link '+url);
 }
}
async function checkHero(page,reduced,width){
 const visual=page.locator('.causal-cone');
 assert.ok(await visual.isVisible(),'Causal cone is visible');
 assert.equal(await visual.getAttribute('aria-hidden'),'true');
 assert.equal(await page.locator('.cone-mark').getAttribute('aria-hidden'),'true');
 const measure=()=>page.locator('.mast-brand').boundingBox();
 const motion=()=>page.locator('.mast-brand .cone-motion').evaluateAll(nodes=>nodes.map(n=>{
  const s=getComputedStyle(n);return [s.animationName,s.animationPlayState];
 }));
 const before=await motion(),start=await measure();
 assert.equal(before.length,4);
 if(reduced){
  assert.ok(before.every(([name])=>name==='none'),'Reduced motion disables cone');
  assert.equal(await page.locator('.cone-toggle').isVisible(),false);
 }else{
  assert.ok(before.every(([name,play])=>name!=='none'&&play==='running'));
  await page.getByLabel('Pause motion').check();
  assert.ok((await motion()).every(([,play])=>play==='paused'),'Manual motion pause');
  await page.getByLabel('Pause motion').uncheck();
  assert.ok((await motion()).every(([,play])=>play==='running'),'Manual motion resume');
 }
 await page.waitForTimeout(700);
 const end=await measure();
 for(const key of ['x','y','width','height'])assert.ok(Math.abs(start[key]-end[key])<=1,'Hero geometry shifted '+key);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Hero overflow at '+width);
 await page.locator('.mast').screenshot({path:'artifacts/cone-hero-'+width+'-'+(reduced?'reduced':'normal')+'.png'});
}
const browser=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:1400,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport});let errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',route=>{if(!route.request().url().startsWith('http://127.0.0.1:4173/')){external.push(route.request().url());return route.abort()}return route.continue()});
  await page.goto('http://127.0.0.1:4173/');await page.waitForFunction(()=>document.getElementById('count-verified').textContent==='5');
  await checkFooter(page);
  await checkHero(page,false,viewport.width);
  assert.equal(await page.locator('.node').count(),6);assert.equal(await page.locator('#count-local').textContent(),'3');assert.equal(await page.locator('#count-drafts').textContent(),'2');assert.equal(await page.locator('#count-open').textContent(),'1');
  await page.locator('#n-window13').click();assert.match(await page.locator('#inspector').textContent(),/window_456_at_most13/);assert.match(await page.locator('#inspector').textContent(),/VERIFIED THEOREM/);
  await page.locator('#time').evaluate(e=>{e.value='-1';e.dispatchEvent(new Event('input',{bubbles:true}))});assert.equal(await page.locator('.node').count(),0);assert.equal(await page.locator('#count-verified').textContent(),'0');
  const scenarioIndex=await page.evaluate(async()=>{const l=await (await fetch('./data/ledger.json')).json();return l.events.findIndex(e=>e.id==='book-introduced')});
  await page.locator('#time').evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}))},scenarioIndex);await page.locator('#assume-attain13').check();assert.match(await page.locator('#n-attain13').textContent(),/CLAIM · UNVERIFIED/);assert.equal(await page.locator('#count-verified').textContent(),'4');assert.match(await page.locator('#moves').textContent(),/Eligible in scenario/);
  await page.locator('#time').evaluate(e=>{e.value=e.max;e.dispatchEvent(new Event('input',{bubbles:true}))});assert.equal(await page.locator('.node').count(),6);
  await page.locator('#n-book').click();assert.match(await page.locator('#inspector').textContent(),/OPEN TARGET/);assert.match(await page.locator('#prompt').inputValue(),/lightcone.json/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'page overflows viewport '+viewport.width);
  await page.screenshot({path:'artifacts/desktop-mobile-'+viewport.width+'.png',fullPage:true});
  await page.goto('http://127.0.0.1:4173/?data=starter');await page.getByText('Your lightcone',{exact:true}).waitFor();assert.equal(await page.locator('.node').count(),0);assert.equal(await page.locator('#count-verified').textContent(),'0');assert.equal(await page.locator('#time').isDisabled(),true);// Test the actual /docs publishing layout, including project-subpath-relative links.
  await page.getByRole('link',{name:'Lib ecosystem',exact:true}).click();
  await page.getByRole('heading',{name:'The shared foundation'}).waitFor();
  await checkFooter(page);
  const all=await page.locator('.bridgegrid article[data-fields]').count();assert.ok(all>=9);
  assert.equal(await page.locator('.bridgegrid article:visible').count(),all);
  const irrigation=page.locator('.bridgegrid article').filter({hasText:'Cross-Lib: irrigation pump and tank'});
  assert.equal(await irrigation.count(),1);assert.match(await irrigation.textContent(),/held native client/i);
  for(const [field,key] of [['AgriLib','agri'],['WaveLib','wave'],['EnergyLib','energy'],['All fields','all']]){
   const filter=page.getByRole('button',{name:field,exact:true});await filter.click();
   assert.equal(await filter.getAttribute('aria-pressed'),'true');
   const expected=key==='all'?all:await page.locator('.bridgegrid article[data-fields~="'+key+'"]').count();
   assert.equal(await page.locator('.bridgegrid article:visible').count(),expected);
   assert.equal(await irrigation.isVisible(),true);
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Lib hub overflows viewport '+viewport.width);
  await page.screenshot({path:'artifacts/libs-'+viewport.width+'.png',fullPage:true});
  await page.getByRole('link',{name:'Open the practitioner Field Desk →',exact:true}).click();
  await page.getByRole('heading',{name:'Do your Fourier totals balance?'}).waitFor();
  await page.getByRole('link',{name:'Open the spectral-energy audit ↓'}).click();
  assert.equal(await page.getByLabel('Decision model').inputValue(),'fourier');
  await page.getByRole('button',{name:'Calculate & generate brief'}).click();
  let result=JSON.parse(await page.locator('#output').inputValue());
  assert.equal(result.pinnedEvidence.revision,'5e76d62538bb053a573c192e145814175bc82330');
  assert.equal(result.illustrativeArithmetic.rows[2].value,'2');
  assert.match(result.illustrativeArithmetic.rows[6].value,/bins not verified/);
  await page.getByLabel('Reported unnormalized total squared bin magnitude (amplitude unit squared)').fill('1');
  await page.getByRole('button',{name:'Calculate & generate brief'}).click();
  result=JSON.parse(await page.locator('#output').inputValue());
  assert.equal(result.illustrativeArithmetic.rows[5].value,'-1');
  assert.match(result.illustrativeArithmetic.rows[6].value,/Mismatch/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Field Desk overflows viewport '+viewport.width);
  await page.screenshot({path:'artifacts/field-'+viewport.width+'.png',fullPage:true});
  await page.getByRole('link',{name:'Try equal weights ↓'}).click();
  await page.getByRole('button',{name:'Calculate & generate brief'}).click();
  result=JSON.parse(await page.locator('#output').inputValue());
  assert.equal(result.pinnedEvidence.revision,'813dc08cf0e202521f9e4f654a059d7138179952');
  assert.ok(result.pinnedEvidence.localReceipt.endsWith('verification.json'));
  assert.equal(Object.hasOwn(result.pinnedEvidence,'ci'),false);
  assert.deepEqual(result.illustrativeArithmetic.rows.slice(2,8).map(r=>r.value),['3','9','5/2','1/2','No','No']);
  await page.getByRole('link',{name:'Try zero-mass bad state ↓'}).click();
  await page.getByRole('button',{name:'Calculate & generate brief'}).click();
  result=JSON.parse(await page.locator('#output').inputValue());
  assert.deepEqual(result.illustrativeArithmetic.rows.slice(2,9).map(r=>r.value),['6','0','0','0','Yes','No','1']);
  assert.match(result.illustrativeArithmetic.rows[9].value,/Universal coverage is false/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Risk instrument overflows viewport '+viewport.width);
  await page.screenshot({path:'artifacts/risk-'+viewport.width+'.png',fullPage:true});
  await page.getByRole('link',{name:'Studio',exact:true}).click();
  await page.waitForFunction(()=>document.getElementById('count-verified').textContent==='5');
  for(const path of ['AGENT-GUIDE.md','elements/','lightcone.json','schema/lightcone.schema.json','experiments/unit/lightcone.unit']){
   const response=await page.request.get('http://127.0.0.1:4173/'+path);
   assert.ok(response.ok(),'Published route '+path);
  }
  for(const path of ['elements/','elements/molecules/','elements/chemistry/']){
   const response=await page.request.get('http://127.0.0.1:4173/'+path);
   assert.ok(response.ok(),'Published footer route '+path);
   const html=await response.text();const footer=html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0];
   assert.ok(footer,'Missing footer '+path);
   for(const url of footerURLs)assert.equal(footer.split('href="'+url+'"').length,2,'Unique footer link '+path+' '+url);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await page.close();
  console.log('Browser entrypoint and starter pass at',viewport.width);
 }
 for(const [width,reducedMotion] of [[320,'no-preference'],[320,'reduce'],[390,'reduce'],[1400,'reduce']]){
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion});
  await page.goto('http://127.0.0.1:4173/');
  await page.waitForFunction(()=>document.getElementById('count-verified').textContent==='5');
  await checkHero(page,reducedMotion==='reduce',width);
  await page.close();
 }
} finally{await browser.close()}
