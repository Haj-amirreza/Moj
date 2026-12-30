const {chromium,webkit,devices}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const wk=process.env.MOJ_ENGINE==='webkit',b=await(wk?webkit:chromium).launch(wk?{}:{executablePath:process.env.MOJ_CHROME||undefined,args:['--disable-gpu']});
 const p=await b.newPage(wk?devices['iPhone 13']:devices['Pixel 7']);const base=process.env.MOJ_TEST_BASE||'http://127.0.0.1:8765';
 try{
  const a=await p.request.get(base+'/noise-audit-v106.json'),d=await a.json(),s=d.summary;
  assert(s.checked>=640&&s.manaCleaned>100&&s.sameSampleCount&&s.musicAndEffectsUntouched);
  assert(s.priorityMedianQuietReductionDb>=2&&s.maxActiveSpeechLossDb<=1&&s.minWaveformCorrelation>=.985);
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  const entry=Object.entries(d.tracks).find(([k,r])=>k.startsWith('voice82-moj102-fresh-')&&r.applied&&r.speaker==='مانا');
  assert(entry,'expected a cleaned female narration from fresh bank');
  const id=entry[0].replace('voice82-','');
  await p.goto(base+'/?reel='+encodeURIComponent(id),{waitUntil:'domcontentloaded'});
  await p.locator('.slot.current .player[data-id="'+id+'"] .scene').waitFor({timeout:45000});
  // Poll with evaluate, not waitForFunction's internal eval (strict CSP).
  let ready=false,clicked=false;
  for(let i=0;i<125;i++){
   if(await p.evaluate(()=>!!active&&audio.readyState>=2&&!audio.paused&&audio.currentTime>.2)){ready=true;break;}
   if(!clicked&&await p.locator('#soundGate').isVisible()){
    // WebKit can grant native autoplay while the gate is being detected.
    // If the gate disappears, continue polling for actual playback.
    try{await p.locator('#soundGate').click({timeout:600});clicked=true;}
    catch(e){if(e.name!=='TimeoutError')throw e;}
   }
   await p.waitForTimeout(200);
  }
  assert(ready,'clean narration must actually play, after user gesture if required');
  const result=await p.evaluate(()=>{let k=voiceKey102(active.post);return {id:active.post.id,src:audio.currentSrc,expected:DATA.audio[k].url,clean:DATA.audioMaster102[k].clean106,duration:audio.duration,expectedMs:DATA.audio[k].durationMs,t:audio.currentTime,scene:st(active.post).ms,i:st(active.post).i}});
  assert.equal(result.id,id);assert(result.src.endsWith(result.expected.slice(1))&&result.clean);
  assert(Math.abs(result.duration*1000-result.expectedMs)<150,'duration preserved '+JSON.stringify(result));
  assert(Math.abs(result.t*1000-result.scene)<300&&result.i===0,'audio visual sync '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({browser:wk?'webkit':'chromium',summary:s,playback:result,pass:true}));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
