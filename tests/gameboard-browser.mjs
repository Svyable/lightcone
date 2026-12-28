import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{for(const viewport of [{width:1400,height:900},{width:390,height:844}]){
 const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:4173/')?route.continue():route.abort());
 await page.goto('http://127.0.0.1:4173/libs/gameboard/');await page.locator('.points').waitFor();assert.match(await page.locator('.points').textContent(),/^26impact points$/);
 assert.equal(await page.locator('.event').count(),9);
 assert.equal(await page.locator('.badge-card.earned').count(),5);
 await page.locator('#filter').selectOption('pending');assert.equal(await page.locator('.event').count(),1);
 await page.locator('#filter').selectOption('all');
 await page.locator('#s-significance').selectOption('4');assert.equal(await page.locator('#star-score').textContent(),'1.00–4.75');
 for(const key of ['depth','formalization','originality','rigor','leverage','adoption'])await page.locator('#s-'+key).selectOption('4');assert.equal(await page.locator('#star-score').textContent(),'4.00 ★');
 await page.locator('#reset-stars').click();assert.equal(await page.locator('#star-score').textContent(),'—');
 const source=JSON.parse(await page.locator('#input').inputValue());source.records=[{...source.records[0],id:'example',actor:'Newcomer',status:'pending',kind:'draft'}];await page.locator('#input').fill(JSON.stringify(source));await page.locator('#preview').click();assert.equal(await page.locator('#mode').textContent(),'LOCAL PREVIEW');assert.match(await page.locator('#leader').textContent(),/Newcomer/);assert.equal(await page.locator('.badge-card.earned').count(),1);
 await page.locator('#restore').click();assert.equal(await page.locator('#mode').textContent(),'CURATED PUBLIC SAMPLE');assert.match(await page.locator('#markdown').inputValue(),/badge.svg/);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'gameboard overflow at '+viewport.width);
 assert.deepEqual(errors,[]);await page.screenshot({path:'artifacts/gameboard-'+viewport.width+'.png',fullPage:true});await page.close();
 }}finally{await browser.close()}
