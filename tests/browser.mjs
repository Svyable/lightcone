import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:1400,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport});let errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',route=>{if(!route.request().url().startsWith('http://127.0.0.1:4173/')){external.push(route.request().url());return route.abort()}return route.continue()});
  await page.goto('http://127.0.0.1:4173/');await page.waitForFunction(()=>document.getElementById('count-verified').textContent==='5');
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
  assert.equal(await page.locator('.bridgegrid article:visible').count(),9);
  for(const [field,count] of [['AgriLib',5],['WaveLib',5],['EnergyLib',7],['All fields',9]]){
   const filter=page.getByRole('button',{name:field,exact:true});await filter.click();
   assert.equal(await filter.getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('.bridgegrid article:visible').count(),count);
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Lib hub overflows viewport '+viewport.width);
  await page.screenshot({path:'artifacts/libs-'+viewport.width+'.png',fullPage:true});
  await page.getByRole('link',{name:'Lightcone Studio',exact:true}).click();
  await page.waitForFunction(()=>document.getElementById('count-verified').textContent==='5');
  for(const path of ['AGENT-GUIDE.md','elements/','lightcone.json','schema/lightcone.schema.json','experiments/unit/lightcone.unit']){
   const response=await page.request.get('http://127.0.0.1:4173/'+path);
   assert.ok(response.ok(),'Published route '+path);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await page.close();
  console.log('Browser entrypoint and starter pass at',viewport.width);
 }
} finally{await browser.close()}
