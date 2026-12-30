const { chromium, webkit, devices } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
for(const [name,type,options] of [
 ['Desktop Chromium',chromium,{viewport:{width:1366,height:768}}],
 ['Android Chromium',chromium,devices['Pixel 7']],
 ['iPhone WebKit',webkit,devices['iPhone 13']],
 ['iPhone landscape WebKit',webkit,{...devices['iPhone 13 landscape']}]
]){
 if(process.env.MOJ_ENGINE && type!==(process.env.MOJ_ENGINE==='webkit'?webkit:chromium))continue;
 const browser=await type.launch(type===chromium?{...(process.env.MOJ_CHROME?{executablePath:process.env.MOJ_CHROME}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
 try {
  const page=await browser.newPage(options);
  const errors=[];const failures=[];const requests=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',r=>{if(r.status()>=400&&r.url().includes('127.0.0.1:8765'))failures.push(r.status()+' '+r.url()); if(r.url().includes('/media/')) requests.push(r.url())});
  await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
  await page.locator('#feed .player').first().waitFor({state:'attached',timeout:30000});
  const firstResources=requests.length;
  assert(firstResources<100,'Media should load on demand');
  await page.locator('#nav [data-act="explore"]').click();
  await page.locator('#explore .tile').first().waitFor({state:'visible',timeout:30000});
  const count=await page.locator('#explore .tile').count();
  assert(count>250,'Expected full catalog');
  await page.locator('#searchBox').fill('رتروگیم');
  for(let attempt=0;attempt<60;attempt++){const n=await page.locator('#explore .tile').count();if(n>0&&n<100)break;await page.waitForTimeout(250);}
  assert((await page.locator('#explore .tile').count())>0&&(await page.locator('#explore .tile').count())<100,'Search should filter results');
  const searchCount=await page.locator('#explore .tile').count();
  await page.locator('#explore .tile').first().click();
  await page.locator('#feed .player').first().waitFor({state:'visible',timeout:30000});
  const width=await page.evaluate(()=>({page:document.documentElement.scrollWidth,viewport:innerWidth}));
  assert(width.page<=width.viewport+3,'Horizontal overflow '+JSON.stringify(width));
  await page.goto('http://127.0.0.1:8765/?bank=1',{waitUntil:'domcontentloaded'});
  await page.locator('#explore .tile').first().waitFor({state:'visible',timeout:30000});
  const bankCount=await page.locator('#explore .tile').count();
  assert.equal(bankCount,284,'Bank filter should display 284 new reels');
  await page.locator('[data-goto="moj93-bank-001"]').click();
  await page.locator('.v93-layer[data-scene93="0"]').waitFor({state:'visible',timeout:20000});
  const center=await page.locator('.v93-layer').first().evaluate(e=>{const b=e.getBoundingClientRect(),s=e.closest('.scene').getBoundingClientRect();return {left:Math.round(b.left-s.left),right:Math.round(s.right-b.right),align:getComputedStyle(e.querySelector('h3')).textAlign}});
  assert(Math.abs(center.left-center.right)<=2&&center.align==='center','Centered layout '+JSON.stringify(center));
  await page.locator('.slot.current .segment[data-i="1"]').click();
  await page.locator('.v93-layer[data-scene93="1"]').waitFor({state:'visible',timeout:20000});
  await page.locator('#nav [data-act="explore"]').click();
  await page.locator('#searchBox').fill('شاهنامه‌ای که تصویر شد');
  await page.locator('[data-goto="moj93-fresh-f07"]').waitFor({state:'visible',timeout:20000});
  await page.locator('[data-goto="moj93-fresh-f07"]').click();
  await page.locator('.v93-layer').waitFor({state:'visible',timeout:20000});
  console.log(JSON.stringify({name,bankCount,center,secondScene:true,freshSearch:true,pass:true}));
  await page.goto('http://127.0.0.1:8765/?bank=2',{waitUntil:'domcontentloaded'});
  await page.locator('#explore .tile').first().waitFor({state:'visible',timeout:30000});
  const secondCount=await page.locator('#explore .tile').count();
  assert.equal(secondCount,65);
  await page.locator('[data-goto="moj94-bank-058"]').click();
  await page.locator('.slot.current .v93-layer[data-scene93="0"]').waitFor({state:'visible',timeout:20000});
  const center2=await page.locator('.slot.current .v93-layer').first().evaluate(e=>{const b=e.getBoundingClientRect(),s=e.closest('.scene').getBoundingClientRect();return {left:Math.round(b.left-s.left),right:Math.round(s.right-b.right),align:getComputedStyle(e.querySelector('h3')).textAlign}});
  assert(Math.abs(center2.left-center2.right)<=2&&center2.align==='center');
  await page.locator('.slot.current .segment[data-i="1"]').click();
  await page.locator('.slot.current .v93-layer[data-scene93="1"]').waitFor({state:'visible',timeout:20000});
  console.log(JSON.stringify({name,secondCount,center2,pass:true}));
  await page.goto('http://127.0.0.1:8765/?bank=3',{waitUntil:'domcontentloaded'});
  await page.locator('#explore .tile').first().waitFor({state:'visible',timeout:30000});
  const thirdCount=await page.locator('#explore .tile').count();
  assert.equal(thirdCount,50);
  await page.locator('[data-goto="moj95-bank-144"]').click();
  await page.locator('.slot.current .v93-layer[data-scene93="0"]').waitFor({state:'visible',timeout:20000});
  const center3=await page.locator('.slot.current .v93-layer').first().evaluate(e=>{const b=e.getBoundingClientRect(),s=e.closest('.scene').getBoundingClientRect();return {left:Math.round(b.left-s.left),right:Math.round(s.right-b.right),align:getComputedStyle(e.querySelector('h3')).textAlign}});
  assert(Math.abs(center3.left-center3.right)<=2&&center3.align==='center');
  await page.locator('.slot.current .segment[data-i="1"]').click();
  await page.locator('.slot.current .v93-layer[data-scene93="1"]').waitFor({state:'visible',timeout:20000});
  console.log(JSON.stringify({name,thirdCount,center3,pass:true}));
  await page.goto('http://127.0.0.1:8765/?bank=4',{waitUntil:'domcontentloaded'});
  await page.locator('#explore .tile').first().waitFor({state:'visible',timeout:30000});
  const fourthCount=await page.locator('#explore .tile').count();
  assert.equal(fourthCount,50);
  await page.locator('[data-goto="moj96-bank-224"]').click();
  await page.locator('.slot.current .v93-layer[data-v96-style="lab"][data-scene93="0"]').waitFor({state:'visible',timeout:20000});
  const center4=await page.locator('.slot.current .v93-layer').first().evaluate(e=>{const b=e.getBoundingClientRect(),s=e.closest('.scene').getBoundingClientRect();return {left:Math.round(b.left-s.left),right:Math.round(s.right-b.right),align:getComputedStyle(e.querySelector('h3')).textAlign}});
  assert(Math.abs(center4.left-center4.right)<=2&&center4.align==='center');
  await page.locator('.slot.current .segment[data-i="1"]').click();
  await page.locator('.slot.current .v93-layer[data-scene93="1"]').waitFor({state:'visible',timeout:20000});
  await page.locator('#nav [data-act="explore"]').click();
  await page.locator('#searchBox').fill('کیخسرو');
  await page.locator('[data-goto="moj96-bank-163"]').waitFor({state:'visible',timeout:20000});
  await page.locator('[data-goto="moj96-bank-163"]').click();
  await page.locator('.slot.current .v93-layer[data-v96-style="story"]').waitFor({state:'visible',timeout:20000});
  console.log(JSON.stringify({name,fourthCount,center4,storyStyle:true,pass:true}));
  await page.goto('http://127.0.0.1:8765/?bank=5',{waitUntil:'domcontentloaded'});
  await page.locator('#explore .tile').first().waitFor({state:'visible',timeout:30000});
  const fifthCount=await page.locator('#explore .tile').count();
  assert.equal(fifthCount,50);
  await page.locator('[data-goto="moj97-bank-149"]').click();
  await page.locator('.slot.current .v93-layer[data-v96-style="lab"][data-scene93="0"]').waitFor({state:'visible',timeout:20000});
  const center5=await page.locator('.slot.current .v93-layer').first().evaluate(e=>{const b=e.getBoundingClientRect(),s=e.closest('.scene').getBoundingClientRect();return {left:Math.round(b.left-s.left),right:Math.round(s.right-b.right),align:getComputedStyle(e.querySelector('h3')).textAlign}});
  assert(Math.abs(center5.left-center5.right)<=2&&center5.align==='center');
  await page.locator('.slot.current .segment[data-i="1"]').click();
  await page.locator('.slot.current .v93-layer[data-scene93="1"]').waitFor({state:'visible',timeout:20000});
  assert.equal(await page.locator('.slot.current .v93-diagram svg').count(),1);
  await page.locator('#nav [data-act="explore"]').click();
  await page.locator('#searchBox').fill('سمور دریایی');
  await page.locator('[data-goto="moj97-bank-251"]').waitFor({state:'visible',timeout:20000});
  await page.locator('[data-goto="moj97-bank-251"]').click();
  await page.locator('.slot.current .v93-layer[data-v96-style="story"]').waitFor({state:'visible',timeout:20000});
  console.log(JSON.stringify({name,fifthCount,center5,storyStyle:true,pass:true}));
  assert.deepEqual(errors,[],'Runtime errors');
  assert.deepEqual(failures,[],'Missing local resources');
  console.log(JSON.stringify({name,count,searchCount,firstResources,width,pass:true}));
 } finally {await browser.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
