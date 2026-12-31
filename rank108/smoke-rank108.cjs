const {chromium,webkit,devices}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const wk=process.env.MOJ_ENGINE==='webkit',browser=await(wk?webkit:chromium).launch(wk?{}:{executablePath:process.env.MOJ_CHROME||undefined,args:['--disable-gpu']});
 const ctx=await browser.newContext(wk?devices['iPhone 13']:devices['Pixel 7']);const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 try{
  await page.goto(process.env.MOJ_TEST_BASE||'http://127.0.0.1:8765',{waitUntil:'domcontentloaded'});
  await page.locator('.slot.current .scene').waitFor({timeout:45000});
  const result=await page.evaluate(()=>{
   const posts=rankedPosts(),kinds=posts.map(feedKind108),first=kinds.slice(0,24),avg=a=>a.reduce((n,x)=>n+qualityScore103(x),0)/a.length;
   const eligible=allPosts().filter(p=>!p.long63&&!feed82.hidden.has(p.id));
   const firstId=posts[0].id,removeId=posts[1].id,recentId=posts.find(p=>feedKind108(p)==='meme').id;
   const stable=rankedPosts().map(p=>p.id).join('|')===posts.map(p=>p.id).join('|');
   const visualOrder=playlist.slice(0,24).map(feedKind108);
   const oldFirst=seen74.get(firstId),oldRecent=seen74.get(recentId);feed82.hidden.add(removeId);seen74.set(firstId,{last:Date.now(),n:1,done:1});seen74.set(recentId,{last:Date.now(),n:2,done:1});
   const next=rankedPosts(),ids=next.map(p=>p.id),seenCount=next.filter(p=>seen74.has(p.id)).length;const recentLast=ids.indexOf(firstId)>=ids.length-seenCount&&ids.indexOf(recentId)>=ids.length-seenCount;
   feed82.hidden.delete(removeId);if(oldFirst)seen74.set(firstId,oldFirst);else seen74.delete(firstId);if(oldRecent)seen74.set(recentId,oldRecent);else seen74.delete(recentId);
   return {total:posts.length,eligible:new Set(eligible.map(p=>p.id)).size,unique:new Set(posts.map(p=>p.id)).size,first,visualOrder,stable,mean:avg(posts),top:avg(posts.slice(0,24)),topics:new Set(posts.slice(0,24).map(p=>p.topic)).size,memes:kinds.map((k,i)=>k==='meme'?i+1:null).filter(Boolean),leisure:kinds.filter(k=>k==='leisure').length,recentLast,hidden:!ids.includes(removeId),remaining:ids.length};
  });
  assert.equal(result.total,result.eligible);assert.equal(result.unique,result.total);assert(result.stable);assert.equal(result.visualOrder.length,24);
  assert(result.memes.length>=15);assert(result.memes.slice(0,3).every(i=>i<=30),'memes should surface early: '+result.memes.slice(0,3));assert(result.leisure>=60);assert(result.first.filter(k=>k==='leisure').length>=2);assert(result.top>=result.mean);assert(result.topics>=8);
  assert(result.recentLast&&result.hidden&&result.remaining===result.total-1);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({browser:wk?'webkit':'chromium',...result,pass:true}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
