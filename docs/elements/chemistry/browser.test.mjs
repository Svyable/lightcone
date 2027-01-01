// SPDX-License-Identifier: 0BSD
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
const data=JSON.parse(readFileSync(new URL('chemistry.json',import.meta.url),'utf8'));
const base='http://127.0.0.1:4173';
const browser=await chromium.launch();
try{
  for(const width of [1280,390,320]){
    const page=await browser.newPage({viewport:{width,height:900}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'/elements/');
    await page.getByRole('link',{name:/Chemistry Molecules/}).click();
    await page.waitForURL('**/elements/chemistry/');
    await page.locator('#chem-shown').filter({hasText:'100 of 100 research targets'}).waitFor();
    assert.equal(await page.locator('#count-verified').textContent(),'7');
    assert.equal(await page.locator('.chem-card').count(),100);
    assert.equal(await page.locator('.chem-proof').count(),7);
    assert.equal(await page.locator('.chem-unverified').count(),93);
    await page.locator('#chem-status').selectOption('verified');
    assert.equal(await page.locator('.chem-card').count(),7);
    await page.locator('#chem-clear').click();
    await page.locator('#chem-queue').check();
    assert.equal(await page.locator('.chem-card').count(),12);
    assert.equal(await page.locator('.chem-card').first().getAttribute('id'),'CHEM-004');
    await page.locator('#chem-clear').click();
    await page.locator('#chem-search').fill('CHEM-014');
    assert.equal(await page.locator('.chem-card').count(),1);
    await page.reload();
    await page.locator('#chem-shown').filter({hasText:'1 of 100 research targets'}).waitFor();
    const proof=data.rows.find(r=>r.id==='CHEM-014').proof;
    assert.equal(await page.getByRole('link',{name:'Exact Lean source'}).getAttribute('href'),proof.source);
    assert.equal(await page.getByRole('link',{name:'Verification receipt'}).getAttribute('href'),proof.run);
    await page.locator('#chem-clear').click();
    await page.locator('#chem-search').fill('CHEM-100');
    assert.equal(await page.locator('.chem-card').count(),1);
    assert.equal(await page.locator('.chem-unverified').count(),1);
    assert.equal(await page.locator('.chem-proof').count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);
    assert.deepEqual(errors,[]);
    await page.close();
  }
  const failure=await browser.newPage();
  await failure.route('**/chemistry.json',r=>r.fulfill({status:503}));
  await failure.goto(base+'/elements/chemistry/');
  await failure.locator('#chem-state').filter({hasText:'Counts unavailable'}).waitFor();
  assert.equal(await failure.locator('#count-total').textContent(),'—');
  assert.equal(await failure.locator('.chem-card').count(),0);
  await failure.close();
  console.log('CHEMISTRY_MOLECULES_ENTRYPOINT_PASS 100 IDs, seven verified receipts, desktop/mobile, queue, shareable query and missing-data controls');
}finally{await browser.close()}
