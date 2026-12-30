const {chromium,webkit,devices}=require('playwright');const assert=require('node:assert/strict');
(async()=>{for(const [name,type,opt] of [['android',chromium,devices['Pixel 7']],['iPhone',webkit,devices['iPhone 13']]]){
 if(process.env.MOJ_ENGINE&&type!==(process.env.MOJ_ENGINE==='webkit'?webkit:chromium))continue;
 const b=await type.launch(type===chromium?{executablePath:process.env.MOJ_CHROME||undefined,args:['--disable-gpu']}:{});try{
 const sample=[];for(let j=0;j<3;j++){const p=await b.newPage(opt),errors=[];p.on('pageerror',e=>errors.push(String(e)));const base=process.env.MOJ_TEST_BASE||'http://127.0.0.1:8765';
 await p.goto(base+'/',{waitUntil:'domcontentloaded'});await p.locator('.slot.current .scene').waitFor({timeout:30000});
 const out=await p.evaluate(()=>{const list=rankedPosts(),top=list.slice(0,20),sum=a=>a.reduce((n,x)=>n+qualityScore103(x),0)/a.length;return {total:list.length,unique:new Set(list.map(x=>x.id)).size,topMean:sum(top),overallMean:sum(list),qualityMean:sum(top.filter(x=>rankReasons103.get(x.id)==='quality')),mix:top.filter(x=>rankReasons103.get(x.id)==='mix').length,first:top.slice(0,3).map(x=>rankReasons103.get(x.id)),topics:new Set(top.map(x=>x.topic)).size,ids:top.map(x=>x.id)};});
 assert.equal(out.total,out.unique);assert.equal(out.mix,5);assert.deepEqual(out.first,['quality','quality','quality']);assert(out.topMean>=out.overallMean);assert(out.qualityMean>=out.overallMean);assert(out.topics>=5);assert.deepEqual(errors,[]);sample.push(out);await p.close()}
 assert(new Set(sample.map(x=>x.ids.join('|'))).size>1,'fresh visits should vary');console.log(JSON.stringify({name,sample:sample.map(({ids,...x})=>x),pass:true}))
 }finally{await b.close()}
}})().catch(e=>{console.error(e);process.exit(1)});
