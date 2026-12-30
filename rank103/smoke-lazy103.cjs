const {chromium,webkit,devices}=require('playwright');const assert=require('node:assert/strict');
(async()=>{for(const [name,type,opt] of [['android',chromium,devices['Pixel 7']],['iPhone',webkit,devices['iPhone 13']]]){
 if(process.env.MOJ_ENGINE&&type!==(process.env.MOJ_ENGINE==='webkit'?webkit:chromium))continue;
 const b=await type.launch(type===chromium?{executablePath:process.env.MOJ_CHROME||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
 try{const p=await b.newPage(opt),requests=[],errors=[],fail=[];p.on('request',r=>requests.push(r.url()));p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&r.url().includes('127.0.0.1:8765'))fail.push(r.status()+' '+r.url())});
 const base=process.env.MOJ_TEST_BASE||'http://127.0.0.1:8765';
 await p.goto(base+'/?new=1',{waitUntil:'domcontentloaded'});await p.locator('[data-goto="moj102-fresh-01"]').click();await p.locator('.slot.current .scene').waitFor({timeout:30000});await p.locator('#startup101').waitFor({state:'hidden'});
 assert(!requests.some(x=>x.endsWith('/data-v99.js')),'full legacy data should not be requested');
 assert(!requests.some(x=>x.includes('/lazy-v101/')),'initial bank reel must not fetch deferred modules');
 await p.locator('#nav [data-act="explore"]').click();await p.locator('.chips [data-topic="همه"]').click();await p.locator('.tile').first().waitFor();
 const first=await p.locator('.tile').count();assert(first<=20&&first>=10);assert.equal(await p.locator('#explore .grid').getAttribute('data-total'),'709');
 await p.locator('.more101 button').scrollIntoViewIfNeeded();try{await p.waitForFunction(n=>document.querySelectorAll('#explore .tile').length>n,first,{timeout:4000})}catch{await p.locator('.more101 button').evaluate(e=>e.click())}assert((await p.locator('.tile').count())>first);
 const open=async id=>{if(!await p.locator('#explore').isVisible())await p.locator('#nav [data-act="explore"]').click();await p.locator('#searchBox').fill(id);await p.locator('[data-goto="'+id+'"]').waitFor();await p.locator('[data-goto="'+id+'"]').click();await p.locator('.slot.current .player[data-id="'+id+'"] .scene').waitFor({timeout:30000})};
 await open('moj81-med-map');await p.locator('.slot.current [data-map83-coast]').waitFor();assert(requests.some(x=>x.endsWith('/lazy-v101/map.json')));
 await open('moj81-light-globe');await p.locator('.slot.current [data-globe81]').waitFor();assert(requests.some(x=>x.endsWith('/lazy-v101/globe.json')));
 await open('moj45-talk-question');assert(requests.some(x=>x.endsWith('/lazy-v101/peeps.json')));assert(requests.some(x=>x.includes('/lazy-v101/voice/')));
 const before=requests.filter(x=>x.includes('/lazy-v101/comments/')).length;await p.locator('.slot.current [data-act="comments"]').click();await p.locator('#yt-comment-total').waitFor({timeout:20000});assert(requests.filter(x=>x.includes('/lazy-v101/comments/')).length>before);assert(await p.locator('.yt-sample-card').count()>0);
 await p.locator('#dialog [data-act="close"]').click();
 assert.deepEqual(errors,[]);assert.deepEqual(fail,[]);console.log(JSON.stringify({name,first,tenMore:true,lazyGeo:true,lazyVoice:true,lazyComments:true,errors:0,pass:true}));
 }finally{await b.close()}
}})().catch(e=>{console.error(e);process.exit(1)});
