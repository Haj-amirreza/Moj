const {chromium,webkit,devices}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const wk=process.env.MOJ_ENGINE==='webkit',browser=await(wk?webkit:chromium).launch(wk?{}:{executablePath:process.env.MOJ_CHROME||undefined,args:['--disable-gpu']});
 const ctx=await browser.newContext(wk?devices['iPhone 13']:devices['Pixel 7']);const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 try{
  await page.goto(process.env.MOJ_TEST_BASE||'http://127.0.0.1:8765',{waitUntil:'domcontentloaded'});
  await page.locator('.slot.current .scene').waitFor({timeout:45000});
  if(await page.locator('#soundGate').isVisible()){try{await page.locator('#soundGate').click({timeout:600})}catch(e){if(e.name!=='TimeoutError')throw e}}
  let sampled=false;
  for(let i=0;i<100;i++){if(await page.evaluate(()=>{if(watch109?.ms>180){stop();return true}return false})){sampled=true;break;}await page.waitForTimeout(100)}
  assert(sampled,'watch signal must observe actual playing frames after readiness');
  const actual=await page.evaluate(()=>({id:active.post.id,ms:watch109.ms,coverage:watch109.coverage}));
  // Stop playback without adding time to the test sample, then swipe to next slot.
  await page.evaluate(()=>{feed.scrollTop=feed.clientHeight});let left=false;
  for(let i=0;i<100;i++){if(await page.evaluate(id=>active?.post.id!==id&&active?.index===1&&!scrollBusy67&&!pendingActivate101&&Math.abs(feed.scrollTop-feed.clientHeight)<8,actual.id)){left=true;break;}await page.waitForTimeout(100)}
  assert(left,'next reel should activate');
  const result=await page.evaluate(id=>{
   const real=preference109.get(id)||null;
   const posts=allPosts().filter(p=>!p.long63),group=posts.filter(p=>p.topic==='علم').slice(0,8),negative=posts.filter(p=>p.topic==='فناوری').slice(0,8);
   const idleBefore=playlist.map(p=>p.id),kindsBefore=playlist.map(feedKind108),firstBefore=playlist.slice(0,active.index+4).map(p=>p.id);
   for(const p of group)recordPreference109(p,.9);
   for(const p of negative)recordPreference109(p,-.65);
   recordPreference109(group[0],null,true);
   const profile=profile109(posts),positive=preferenceScore109(group[0],profile),neg=preferenceScore109(negative[0],profile);
   // New feed must maintain the three meme slots with deliberate exploration.
   const ranked=rankedPosts(),kindsRank=ranked.slice(0,24).map(feedKind108);
   adaptTail109();const ids=playlist.map(p=>p.id),kinds=playlist.map(feedKind108),fixed=playlist.slice(0,active.index+4).map(p=>p.id);
   const unchangedPrefix=firstBefore.join('|')===fixed.join('|'),sameInventory=idleBefore.length===ids.length&&new Set(ids).size===ids.length&&idleBefore.every(x=>ids.includes(x));
   const changed=idleBefore.filter((x,i)=>ids[i]!==x).length;
   const lanePreserved=kinds.join('|')===kindsBefore.join('|');
   const stored=JSON.parse(localStorage.getItem(preferenceKey109)||'[]');
   const savedSignals=stored.length;
   cfg.forYou=false;const disabled=preferenceScore109(group[0],profile109(posts));const size=preference109.size;recordPreference109(posts.at(-1),.9);const noTrack=size===preference109.size;cfg.forYou=true;
   resetPreferences109();const reset=preference109.size===0&&localStorage.getItem(preferenceKey109)===null;
   return {real,positive,neg,unchangedPrefix,sameInventory,lanePreserved,changed,savedSignals,disabled,noTrack,reset,kindsRank};
  },actual.id);
  assert(result.real?.w<0,'short real swipe should be a weak negative signal');assert(result.positive>5&&result.neg<0);assert(result.unchangedPrefix&&result.sameInventory&&result.lanePreserved&&result.changed>0);
  assert(result.savedSignals>=16&&result.disabled===0&&result.noTrack&&result.reset);
  assert(result.kindsRank.filter(x=>x==='meme').length>=2,'memes should surface in first 24');assert.deepEqual(errors,[]);
  console.log(JSON.stringify({browser:wk?'webkit':'chromium',actual,...result,pass:true}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
