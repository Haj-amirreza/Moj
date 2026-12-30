const {chromium,webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const wk=process.env.MOJ_ENGINE==='webkit',browser=await (wk?webkit:chromium).launch(wk?{}:{executablePath:process.env.MOJ_CHROME||undefined,args:['--disable-gpu']});
 const base=process.env.MOJ_TEST_BASE||'http://127.0.0.1:8765';
 const device=wk?devices['iPhone 13']:devices['Pixel 7'];
 try{
  const c=await browser.newContext(device);
  await c.addInitScript(()=>{
   Object.defineProperty(navigator,'share',{configurable:true,value:async x=>{window.sharePayload105=x}});
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async x=>{window.copied105=x}}});
  });
  const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(base+'/?new=1',{waitUntil:'domcontentloaded'});
  const id='moj102-fresh-09';
  await p.locator('[data-goto="'+id+'"]').click();
  await p.locator('.slot.current .player[data-id="'+id+'"] .scene').waitFor({timeout:45000});
  await p.locator('.slot.current [data-act="share"]').click();
  const link='https://haj-amirreza.github.io/Moj/?reel='+id;
  assert.equal(await p.locator('#reelLink105').inputValue(),link);
  await p.locator('#copyReel105').click();assert.equal(await p.evaluate(()=>window.copied105),link);
  await p.locator('#nativeReel105').click();assert.equal((await p.evaluate(()=>window.sharePayload105)).url,link);
  assert(await p.locator('#portrait105').isVisible());assert(await p.locator('#video105').isVisible());
  assert.equal(await p.evaluate(()=>hasLibrary104('export')),false,'link sharing must not load export library');
  const c2=await browser.newContext(device),q=await c2.newPage();q.on('pageerror',e=>errors.push(String(e)));
  await q.goto(base+new URL(link).search+'&new=1',{waitUntil:'domcontentloaded'});
  await q.locator('.slot.current .player[data-id="'+id+'"] .scene').waitFor({timeout:45000});
  assert.equal(await q.evaluate(()=>active.post.id),id);
  assert.equal(await q.evaluate(()=>active.index),0);
  assert.equal(await q.evaluate(()=>playlist.filter(x=>x.id===active.post.id).length),1);
  assert(await q.evaluate(()=>playlist.length>690));
  assert.equal(await q.evaluate(()=>DATA.posts.filter(x=>x.type==='reel').length),700);
  await q.reload({waitUntil:'domcontentloaded'});await q.locator('.slot.current .player[data-id="'+id+'"] .scene').waitFor({timeout:45000});
  await q.goto(base+'/?reel=not-a-real-post&new=1',{waitUntil:'domcontentloaded'});await q.locator('.tile').first().waitFor();
  assert.equal(await q.evaluate(()=>view),'explore');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({browser:wk?'webkit':'chromium',link,copy:true,nativeSharePayload:true,exactReel:true,refresh:true,invalidFallback:true,exportDeferred:true,pass:true}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
