const {chromium,webkit,devices}=require('playwright'); const assert=require('node:assert/strict');
(async()=>{for(const [name,type,opt] of [['desktop',chromium,{viewport:{width:1366,height:768}}],['android',chromium,devices['Pixel 7']],['tablet',chromium,{viewport:{width:820,height:1180},isMobile:true,hasTouch:true}],['iPhone',webkit,devices['iPhone 13']],['landscape',webkit,devices['iPhone 13 landscape']]]){
if(process.env.MOJ_ENGINE&&type!==(process.env.MOJ_ENGINE==='webkit'?webkit:chromium))continue;
const b=await type.launch(type===chromium?{executablePath:process.env.MOJ_CHROME||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
try{const p=await b.newPage(opt),errors=[];p.on('pageerror',e=>errors.push(String(e)));
await p.goto('http://127.0.0.1:8765/?bank=7',{waitUntil:'domcontentloaded'});
await p.locator('#explore .tile').first().waitFor({timeout:30000});
assert.equal(await p.locator('#explore .grid').getAttribute('data-total'),'40');assert((await p.locator('.tile').count())<=20); 
const layout=await p.locator('#explore .grid').evaluate(g=>{const t=g.querySelector('.tile'),b=g.getBoundingClientRect(),w=innerWidth,h=innerHeight;return {cols:getComputedStyle(g).gridTemplateColumns.split(' ').length,w,h,left:b.left,right:b.right,radius:getComputedStyle(t).borderRadius,gap:parseFloat(getComputedStyle(g).columnGap)}});const expected=layout.w>=960||layout.w>layout.h&&layout.h<=540?5:layout.w>=650?4:3;assert.equal(layout.cols,expected);assert.equal(layout.radius,'0px');assert(layout.left>=-1&&layout.right<=layout.w+1&&layout.gap<=5);
const posters=await p.locator('#explore .grid').evaluate(g=>{
 const t=g.querySelector('.tile'),r=t.getBoundingClientRect(),tiles=[...g.querySelectorAll('.tile')],s=document.querySelector('.search100'),c=document.querySelector('.chips');
 return {ratio:r.width/r.height,tones:new Set(tiles.map(x=>x.dataset.poster1093)).size,layouts:new Set(tiles.map(x=>x.dataset.posterLayout1093)).size,search:getComputedStyle(s).borderRadius,tabs:getComputedStyle(c).borderRadius,icon:!!s.querySelector('.search-symbol1093 svg')};
});assert(Math.abs(posters.ratio-5/8)<.02&&posters.tones>=3&&posters.layouts>=2);assert.equal(posters.search,'999px');assert.equal(posters.tabs,'999px');assert(posters.icon);

const tileFirst=p.locator('#explore .tile').first();let dark=await tileFirst.evaluate(e=>getComputedStyle(e).backgroundColor);assert.equal(await tileFirst.locator('.tile-icon').isVisible(),false);await p.locator('#theme100').click();assert.equal(await p.locator('html').getAttribute('data-moj-theme'),'light');assert.notEqual(await tileFirst.evaluate(e=>getComputedStyle(e).backgroundColor),dark);
await p.locator('#searchBox').fill('فايرفاكس');await p.locator('[data-goto="moj99-fresh-reserve-21"]').waitFor(); 
await p.locator('#clear100').click();await p.waitForFunction(()=>document.querySelector('#explore .grid')?.dataset.total==='40');
await p.locator('.topic-toggle56').click();assert.equal(await p.locator('.topic-shelf56').isVisible(),true);await p.locator('.topic-toggle56').click();
for(let i=0;i<4&&!await p.locator('[data-goto="moj99-bank-313"]').count();i++)await p.locator('.more101 button').evaluate(e=>e.click());await p.locator('[data-goto="moj99-bank-313"]').click();await p.locator('.slot.current .v93-layer').waitFor();
const center=await p.locator('.slot.current .v93-layer').evaluate(e=>{let b=e.getBoundingClientRect(),s=e.closest('.scene').getBoundingClientRect();return [Math.round(b.left-s.left),Math.round(s.right-b.right)]});assert(Math.abs(center[0]-center[1])<=2);
const cleanReel=await p.locator('.slot.current .player').evaluate(e=>{
 const show=x=>getComputedStyle(e.querySelector(x)).display!=='none';
 const rail=[...e.querySelectorAll('.rail button')],progress=e.querySelector('.story-progress'),seg=progress.querySelector('.segment'),title=e.querySelector('.v93-heading');
 return {metadata:show('.v93-tag'),caption:show('.caption'),rail:rail.length,accessible:rail.every(b=>b.getAttribute('aria-label')),labels:rail.every(b=>getComputedStyle(b,'::after').display==='none'),font:parseInt(getComputedStyle(title).fontWeight),seek:seg.getBoundingClientRect().height,top:parseFloat(getComputedStyle(progress).top),lineTop:parseFloat(getComputedStyle(seg,'::before').top)};
});assert.equal(cleanReel.metadata,false);assert.equal(cleanReel.caption,false);assert(cleanReel.rail>=3&&cleanReel.accessible&&cleanReel.labels);assert(cleanReel.font>=850);assert(cleanReel.seek>=24&&cleanReel.top>=0&&cleanReel.lineTop===5);

const slideMotion=await p.locator('.slot.current .scene').evaluate(e=>({motion:e.dataset.motion1094,template:e.dataset.template1094}));assert(slideMotion.motion&&slideMotion.template);
await p.locator('.more57').click();await p.locator('[data-act="settings"]').click();
await p.locator('#rate1094').selectOption('1.75');await p.locator('#bed1094').selectOption('0.55');
const playback=await p.evaluate(()=>({rate:cfg.speed,actual:audio.playbackRate,bed:cfg.bed1094,pitch:audio.preservesPitch}));assert.equal(playback.rate,1.75);assert.equal(playback.actual,1.75);assert.equal(playback.bed,.55);assert.notEqual(playback.pitch,false);
await p.locator('#rate1094').selectOption('1');await p.locator('#bed1094').selectOption('1');
await p.locator('#dialog [data-act="close"]').click();
await p.locator('#nav [data-act="create"]').click();await p.locator('.template100-grid button').first().waitFor();
await p.locator('[data-template100="explainer"]').click();assert((await p.locator('#newSlides').inputValue()).includes('پرسش اصلی'));
await p.locator('#newSlides').fill('متن شخصی');await p.locator('[data-template100="news"]').click();assert.equal(await p.locator('#newSlides').inputValue(),'متن شخصی');
await p.locator('#dialog [data-act="close"]').click();
const test=await p.evaluate(()=>{let q=window.MojQuality100,posts=[{title:'فایرفاکس',subtitle:'مرورگر وب',topic:'فناوری'},{title:'موسیقی',subtitle:'ساز',topic:'فرهنگ'}];return {fuse:window.Fuse.version,exact:q.search(posts,'فايرفاكس',x=>x.title).items[0]?.title,fuzzy:q.search(posts,'فایرفاکص',x=>x.title).items[0]?.title,overflow:document.documentElement.scrollWidth>innerWidth+3}});assert.equal(test.exact,'فایرفاکس');assert.equal(test.fuzzy,'فایرفاکس');assert.equal(test.overflow,false);assert.deepEqual(errors,[]);
console.log(JSON.stringify({name,center,test,pass:true}));if(process.env.MOJ_SCREEN)await p.screenshot({path:process.env.MOJ_SCREEN+'-'+name+'.png'});
}finally{await b.close()}
}})().catch(e=>{console.error(e);process.exit(1)});
