const {chromium,webkit,devices}=require('playwright');const assert=require('node:assert/strict');
(async()=>{for(const [name,type,opt] of [['android',chromium,devices['Pixel 7']],['iPhone',webkit,devices['iPhone 13']]]){
 if(process.env.MOJ_ENGINE&&type!==(process.env.MOJ_ENGINE==='webkit'?webkit:chromium))continue;
 const b=await type.launch(type===chromium?{executablePath:process.env.MOJ_CHROME||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
 try{const p=await b.newPage(opt),requests=[],errors=[],fail=[];p.on('request',r=>requests.push(r.url()));p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&r.url().includes('127.0.0.1:8765'))fail.push(r.status()+' '+r.url())});const base=process.env.MOJ_TEST_BASE||'http://127.0.0.1:8765';
 await p.goto(base+'/?new=1',{waitUntil:'domcontentloaded'});await p.locator('[data-goto="moj102-fresh-01"]').click();await p.locator('.slot.current .v93-layer').waitFor({timeout:30000});
 const heavy=()=>requests.filter(x=>/\/(models|game|lottie|anime|export)-v104\.js(?:\?|$)/.test(x));assert.equal(heavy().length,0,'ordinary SVG reel must not fetch optional engines');
 const inspect=await p.evaluate(()=>({p:DATA.posts.length,r:DATA.posts.filter(x=>x.type==='reel').length,versions:Object.keys(moduleFiles104),script:active.post.voice82.script85,effects:Object.values(DATA.sfx).filter(x=>x.startsWith('./media/')).length}));
 assert.equal(inspect.r,700);assert.equal(inspect.p,713);assert.equal(inspect.script,undefined);assert.equal(inspect.versions.length,5);
 await p.locator('#chrome [data-act="reel-menu57"]').click();await p.locator('#dialog [data-act="source"]').click();await p.locator('.voice85-script summary').click();await p.waitForTimeout(100);
 for(let i=0;i<80;i++){if(await p.evaluate(()=>!!active.post.voice82.script85))break;await p.waitForTimeout(100)}
 assert(await p.evaluate(()=>active.post.voice82.script85?.length===3),'source script must return exact speech text');await p.locator('#dialog [data-act="close"]').click();
 const candidates=await p.evaluate(()=>{let o={};for(const k of ['models','game','lottie','anime']){const x=DATA.posts.find(q=>!q.long63&&engineNeeds104(q).includes(k));o[k]=x?.id||null}return o;});
 assert(candidates.models&&candidates.game&&candidates.anime,'feature candidates '+JSON.stringify(candidates));
 const open=async id=>{if(!await p.locator('#explore').isVisible())await p.locator('#nav [data-act="explore"]').click();await p.locator('.chips [data-topic="همه"]').evaluate(e=>e.click());await p.locator('#searchBox').fill(id);await p.locator('[data-goto="'+id+'"]').waitFor();await p.locator('[data-goto="'+id+'"]').click();await p.locator('.slot.current .player[data-id="'+id+'"] .scene').waitFor({timeout:45000})};
 await open(candidates.models);assert(await p.evaluate(()=>hasLibrary104('models')));assert(requests.some(x=>x.endsWith('/models-v104.js')));
 await open(candidates.game);assert(await p.evaluate(()=>hasLibrary104('game')));assert(requests.some(x=>x.endsWith('/game-v104.js')));
 if(candidates.lottie){await open(candidates.lottie);assert(await p.evaluate(()=>hasLibrary104('lottie')))}
 await open(candidates.anime);assert(await p.evaluate(()=>hasLibrary104('anime')));
 // Load actual export library without rendering or publishing a file; original library implementation is unchanged.
 await p.evaluate(()=>loadModule104('export'));assert(await p.evaluate(()=>typeof htmlToImage.toBlob==='function'));
 assert.deepEqual(errors,[]);assert.deepEqual(fail,[]);console.log(JSON.stringify({name,firstHeavy:0,candidates,allModules:true,lazyScript:true,pass:true}));
 }finally{await b.close()}
}})().catch(e=>{console.error(e);process.exit(1)});
