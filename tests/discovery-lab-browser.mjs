import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});try{
for(const width of [375,1200]){
const page=await browser.newPage({viewport:{width,height:850}});let errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:4173/libs/discovery/');await page.getByText('12 of 12 methods',{exact:true}).waitFor();await page.locator('.pick').first().click();assert.match(await page.locator('#selection-count').innerText(),/1\s*\/\s*4/);await page.locator('#method-search').fill('zzzz-no-match');await page.getByText('No matching method. Change or clear your filters.').waitFor();await page.locator('#clear-filters').click();await page.getByText('12 of 12 methods',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);await page.screenshot({path:'artifacts/discovery-'+width+'.png',fullPage:true});
await page.goto('http://127.0.0.1:4173/libs/snowball-lab/');await page.locator('#controls').waitFor();await page.getByRole('button',{name:'+1 slot',exact:true}).click();assert.match(await page.locator('#notice').innerText(),/9 review slots/);await page.getByRole('button',{name:'Reset to zero'}).click();assert.match(await page.locator('#notice').innerText(),/0 review slots/);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);assert.deepEqual(errors,[]);await page.screenshot({path:'artifacts/lab-'+width+'.png',fullPage:true});await page.close();
}
}finally{await browser.close()}
