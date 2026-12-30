import {chromium} from "playwright";import assert from "node:assert/strict";
const b=await chromium.launch({headless:true});try{
 const p=await b.newPage({viewport:{width:1400,height:900}});await p.goto("http://127.0.0.1:4173/elements/");await p.locator('a[href="cohort/"]').first().click();await p.waitForURL("**/elements/cohort/");await p.waitForFunction(()=>document.querySelector("#candidateCount").textContent==="48");
 assert.equal(await p.locator("#rankCount").textContent(),"20");assert.match(await p.locator("#infraBacklog").textContent(),/6 backlog targets.*3 partially verified/);
 await p.selectOption("#owner","AgriLib");await p.fill("#query","pump capacity");await p.waitForFunction(()=>document.querySelectorAll("#cards article").length===1);assert.match(await p.locator("#cards").textContent(),/Irrigation district/);assert.match(await p.locator("#cards a").first().getAttribute("href"),/\/blob\/[a-f0-9]{40}\//);
 await p.click("#clear");await p.check("#top");await p.waitForFunction(()=>document.querySelectorAll("#cards article").length===25);await p.click("#clear");await p.selectOption("#state","existing-draft");await p.waitForFunction(()=>document.querySelectorAll("#cards article").length===6);assert.match(await p.locator("#cards").textContent(),/Exact head/);await p.click("#clear");await p.selectOption("#progress","partial");await p.waitForFunction(()=>document.querySelectorAll("#cards article").length===7);assert.equal(await p.locator("#closedCount").textContent(),"3");assert.match(await p.locator("#cards").textContent(),/Actual pilot · blocked/);assert.match(await p.getByRole("link",{name:/Exact receipt 2a0acc7a/}).first().getAttribute("href"),/52430564317/);await p.selectOption("#progress","verified");await p.waitForFunction(()=>document.querySelectorAll("#cards article").length===3);assert.match(await p.locator("#cards").textContent(),/Heat-demand electricity peak certificate/);assert.match(await p.getByRole("link",{name:/Exact receipt 7373badb/}).first().getAttribute("href"),/52433004512/);await p.screenshot({path:"artifacts/molecule-cohort-desktop.png",fullPage:false});await p.close();
 const m=await b.newPage({viewport:{width:390,height:844},isMobile:true});await m.goto("http://127.0.0.1:4173/elements/cohort/?owner=TokenLib&q=TRILOCK");await m.waitForFunction(()=>document.querySelector("#candidateCount").textContent==="48");assert.ok(await m.locator("#cards article").count()>=1);assert.equal(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await m.screenshot({path:"artifacts/molecule-cohort-mobile.png",fullPage:false});await m.close();
 for(const width of [320,390,1280]){
  const page=await b.newPage({viewport:{width,height:844}});const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:4173/elements/molecules/");
  await page.waitForFunction(()=>document.querySelector("#count-verified").textContent==="70");assert.equal(await page.locator("#count-proposed").textContent(),"30");
  await page.fill("#search-molecules","#11");assert.match(await page.locator("#registry").textContent(),/Blackwell × Bellman/);assert.match(await page.getByRole("link",{name:"Hosted run",exact:true}).getAttribute("href"),/52841971242/);
  await page.fill("#search-molecules","#8");assert.match(await page.locator("#registry").textContent(),/Ostrom × Farkas/);assert.match(await page.getByRole("link",{name:"Hosted run",exact:true}).getAttribute("href"),/matheconlib\/matheconlib\/actions\/runs\/52209698042/);
  await page.fill("#search-molecules","#33");assert.match(await page.locator("#registry").textContent(),/Leontief × Edmonds/);assert.match(await page.getByRole("link",{name:"Hosted run",exact:true}).getAttribute("href"),/matheconlib\/matheconlib\/actions\/runs\/52321346094/);
  await page.fill("#search-molecules","#21");assert.match(await page.locator("#registry").textContent(),/Bellman × Topkis/);assert.match(await page.getByRole("link",{name:"Hosted run",exact:true}).getAttribute("href"),/52838217562/);
  await page.fill("#search-molecules","#71");assert.match(await page.locator("#registry").textContent(),/Markowitz × Poisson/);assert.match(await page.getByRole("link",{name:"Hosted run",exact:true}).getAttribute("href"),/52451325801/);
  await page.locator("main").getByRole("link",{name:"Upstream disposition",exact:true}).click();
  await page.waitForFunction(()=>document.querySelector("#count-unclassified").textContent==="58");assert.equal(await page.locator("#upstream-cards article").count(),12);
  await page.selectOption("#upstream-filter","draft");await page.selectOption("#match-filter","adapted-source");assert.equal(await page.locator("#upstream-cards article").count(),2);
  assert.match(await page.locator("#disposition-46 a").first().getAttribute("href"),/pull\/1846/);
  await page.selectOption("#match-filter","");await page.selectOption("#upstream-filter","open");assert.equal(await page.locator("#upstream-cards article").count(),1);
  assert.match(await page.locator("#disposition-71").textContent(),/Exact audited module bytes/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);assert.deepEqual(errors,[]);
  await page.screenshot({path:"artifacts/upstream-disposition-"+width+".png",fullPage:false});await page.close();
 }
 console.log("MOLECULE_DISPOSITION_ENTRYPOINT_PASS counts, exact receipt, status filters, 320/390/1280");
 console.log("MOLECULE_COHORT_ENTRYPOINT_PASS owner uniqueness, top 25, references, exact source, mobile");
}finally{await b.close()}
