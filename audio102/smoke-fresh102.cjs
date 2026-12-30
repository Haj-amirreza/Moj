const {chromium,webkit,devices}=require('playwright');const assert=require('node:assert/strict');
(async()=>{for(const [name,type,opt] of [['android',chromium,devices['Pixel 7']],['iPhone',webkit,devices['iPhone 13']]]){
 if(process.env.MOJ_ENGINE&&type!==(process.env.MOJ_ENGINE==='webkit'?webkit:chromium))continue;
 const b=await type.launch(type===chromium?{executablePath:process.env.MOJ_CHROME||undefined,args:['--disable-gpu']}:{});try{
 const p=await b.newPage(opt),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 const base=process.env.MOJ_TEST_BASE||'http://127.0.0.1:8765';
 await p.goto(base+'/?new=1',{waitUntil:'domcontentloaded'});await p.locator('#explore .tile').first().waitFor({timeout:30000});
 assert.equal(await p.locator('#explore .grid').getAttribute('data-total'),'22');
 const counts=await p.evaluate(()=>({p:DATA.posts.length,r:DATA.posts.filter(p=>p.type==='reel').length,s:DATA.posts.reduce((n,p)=>n+p.slides.length,0),m:Object.keys(DATA.audioMaster102||{}).length}));
 assert.deepEqual([counts.p,counts.r,counts.s],[713,700,1947]);
 if(!process.env.MOJ_LOCAL_TEST)assert(counts.m>=650,'measured narration track count');
 const hashes=[];
 for(const id of ['moj102-fresh-01','moj102-fresh-11','moj102-fresh-22']){
  if(!await p.locator('#explore').isVisible())await p.locator('#nav [data-act="explore"]').click();
  await p.locator('#searchBox').fill(id);await p.locator('[data-goto="'+id+'"]').waitFor();await p.locator('[data-goto="'+id+'"]').click();
  await p.locator('.slot.current .v93-diagram svg').waitFor();
  hashes.push(await p.locator('.slot.current .v93-diagram svg').getAttribute('aria-label'));
  for(const i of [1,2]){await p.locator('.slot.current .segment[data-i="'+i+'"]').click();await p.locator('.slot.current .v93-layer[data-scene93="'+i+'"]').waitFor()}
 }
 assert.equal(new Set(hashes).size,3);assert.deepEqual(errors,[]);console.log(JSON.stringify({name,...counts,fresh:22,threeStyles:true,pass:true}));
 }finally{await b.close()}
}})().catch(e=>{console.error(e);process.exit(1)});
