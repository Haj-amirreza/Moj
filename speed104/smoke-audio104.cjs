const {chromium,webkit,devices}=require('playwright');const assert=require('node:assert/strict');
(async()=>{for(const [name,type,opt] of [['android',chromium,devices['Pixel 7']],['iPhone',webkit,devices['iPhone 13']]]){
 if(process.env.MOJ_ENGINE&&type!==(process.env.MOJ_ENGINE==='webkit'?webkit:chromium))continue;
 const b=await type.launch(type===chromium?{executablePath:process.env.MOJ_CHROME||undefined,args:['--autoplay-policy=user-gesture-required','--disable-gpu']}:{});try{
 const page=await b.newPage(opt),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const base=process.env.MOJ_TEST_BASE||'http://127.0.0.1:8765';
 let delayFirst=true;await page.route(/\/media\/[^/]+\.(?:flac|mp3|m4a)(?:\?.*)?$/,async route=>{if(delayFirst){delayFirst=false;await new Promise(r=>setTimeout(r,1100))}try{await route.continue()}catch{}});
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});await page.locator('.slot.current .scene').waitFor({timeout:30000});
 const state=()=>page.evaluate(()=>({id:active?.post.id,voice:voiceKey102(active?.post),key:audioKey,time:audio.currentTime,sceneMs:st(active.post).ms,sceneI:st(active.post).i,paused:audio.paused,ready:audio.readyState,gate:!document.querySelector('#soundGate').hidden,volume:mainVolume102,wait:waiting102,graph:!!mainGraph102,context:masterContext102?.state||'native',error:audioError102}));
 const waitState=async pred=>{const end=Date.now()+20000;let x;while(Date.now()<end){x=await state();if(pred(x))return x;await page.waitForTimeout(100)}throw Error('audio state timeout '+JSON.stringify(x))};
 const clickGate=async()=>{try{await page.locator('#soundGate').click({timeout:600})}catch(e){if(e.name!=='TimeoutError')throw e;/* Gate can disappear when native autoplay starts. Actual playback and sync assertions below still required. */}};
 let before=await state(); assert(before.voice,'expected narrated first reel');
 if(before.gate||before.paused){await page.waitForTimeout(500);before=await state();if(before.gate||before.paused){assert(before.sceneMs<120&&before.sceneI===0,'visual should wait for sound, '+JSON.stringify(before));if(before.gate)await clickGate();else await page.locator('.slot.current .stage').click({position:{x:130,y:160}})}else{assert(Math.abs(before.sceneMs-before.time*1000)<230,'autoplay permission must still synchronize the clock '+JSON.stringify(before))}}
 await waitState(x=>!x.paused&&x.ready>=2&&x.time>.25&&x.key===x.voice);
 await page.waitForTimeout(400);const playing=await state();assert(Math.abs(playing.sceneMs-playing.time*1000)<230,'voice clock mismatch '+JSON.stringify(playing));assert(playing.time<4&&playing.volume>.05,'no skipped opening or silent volume '+JSON.stringify(playing));
 const prev=playing.id;await page.evaluate(()=>{feed.scrollTop=feed.clientHeight});await waitState(x=>x.id!==prev);
 let next=await state();if(next.gate)await clickGate();
 await waitState(x=>x.id!==prev&&!x.paused&&x.ready>=2&&x.time>.15&&x.key===x.voice);
 next=await waitState(x=>x.id!==prev&&!x.paused&&x.time>.15&&Math.abs(x.sceneMs-x.time*1000)<260);assert(next.id!==prev&&next.time<4&&next.sceneI===0);assert(Math.abs(next.sceneMs-next.time*1000)<260,'second narration must start in sync '+JSON.stringify(next));assert.deepEqual(errors,[]);
 console.log(JSON.stringify({name,before,playing,next,pass:true}));
 }finally{await b.close()}
}})().catch(e=>{console.error(e);process.exit(1)});
