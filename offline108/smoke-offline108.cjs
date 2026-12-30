const {chromium,webkit,devices}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const wk=process.env.MOJ_ENGINE==='webkit',browser=await(wk?webkit:chromium).launch(wk?{}:{executablePath:process.env.MOJ_CHROME||undefined,args:['--disable-gpu']});
 const ctx=await browser.newContext(wk?devices['iPhone 13']:devices['Pixel 7']);const p=await ctx.newPage(),base=process.env.MOJ_TEST_BASE||'http://127.0.0.1:8765';
 try{
  const meta=await(await p.request.get(base+'/offline-v108.json')).json();
  const files=await(await p.request.get(base+'/offline-files-v108.json')).json();
  assert(meta.version==='10.8-web.1'&&meta.zipBytes>100000000&&meta.reels===700&&meta.carousels===13&&/^[a-f0-9]{64}$/.test(meta.sha256));
  assert(files.files.length>1200&&files.files.some(x=>x.path==='index.html')&&files.files.some(x=>x.path==='data-v106.js'));
  await p.goto(base+'/?reel=moj102-fresh-01',{waitUntil:'domcontentloaded'});
  await p.locator('.slot.current .player[data-id="moj102-fresh-01"] .scene').waitFor({timeout:45000});
  // Real settings UI opened from reel menu.
  await p.locator('#chrome [data-act="reel-menu57"]').click();
  await p.locator('#dialog [data-act="settings"]').click();
  const zip=p.locator('#offlineZip108');
  await zip.waitFor({state:'visible',timeout:15000});
  assert.equal(await zip.getAttribute('href'),meta.url);
  const title=await p.locator('#offlineInfo108').textContent();
  assert(title.includes(new Intl.NumberFormat('fa-IR',{maximumFractionDigits:1}).format(meta.zipBytes/1048576))&&title.includes('۷۰۰')&&title.includes('۱۳'));
  const save=p.locator('#offlineSave108');assert(await save.isVisible()&&!await save.isDisabled());
  if(!wk){
   // Download the actual full generated library, not a mock manifest.
   await save.click();
   let complete=false;
   for(let i=0;i<500;i++){if(await p.evaluate(async()=>{const c=await caches.open('moj-full-v108');return !!await c.match(new URL('./offline-ready-v108.json',location.href))})){complete=true;break;}await p.waitForTimeout(300)}
   assert(complete,'full offline library failed: '+await p.locator('#offlineStatus108').textContent());
   const count=await p.evaluate(async()=>{const c=await caches.open('moj-full-v108');return (await c.keys()).length});
   assert(count===files.files.length+3,'complete cache entries '+count);
   await ctx.setOffline(true);
   await p.goto(base+'/?reel=moj102-fresh-01',{waitUntil:'domcontentloaded'});
   await p.locator('.slot.current .player[data-id="moj102-fresh-01"] .scene').waitFor({timeout:45000});
   const result=await p.evaluate(async()=>{const k=voiceKey102(active.post),u=DATA.audio[k].url;const r=await fetch(u,{headers:{Range:'bytes=0-127'}});return {post:active.post.id,clean:DATA.audioMaster102[k].clean106,status:r.status,length:(await r.arrayBuffer()).byteLength}});
   assert.equal(result.post,'moj102-fresh-01');assert.equal(result.status,206);assert.equal(result.length,128);assert(result.clean);
   console.log(JSON.stringify({browser:'chromium',zipBytes:meta.zipBytes,files:files.files.length,downloadedAll:complete,offlineDirectClip:result,pass:true}));
  }else console.log(JSON.stringify({browser:'webkit',zipBytes:meta.zipBytes,settings:true,size: title,pass:true}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
