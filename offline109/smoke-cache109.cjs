const {chromium,devices}=require('playwright');const assert=require('node:assert/strict');
(async()=>{if(process.env.MOJ_ENGINE==='webkit')return;const b=await chromium.launch({executablePath:process.env.MOJ_CHROME||undefined,args:['--disable-gpu']});try{
 const p=await b.newPage(devices['Pixel 7']);const base=process.env.MOJ_TEST_BASE||'http://127.0.0.1:8765';
 await p.goto(base+'/?new=1',{waitUntil:'domcontentloaded'});await p.locator('.tile').first().waitFor();
 let ready=false;for(let i=0;i<100;i++){ready=await p.evaluate(async()=>{if(!navigator.serviceWorker?.controller)return false;if(!window.cacheTestPrimed109){window.cacheTestPrimed109=true;navigator.serviceWorker.controller.postMessage({type:'prime109'})}const c=await caches.open('moj-code-v1094');return !!(await c.match(new URL('./data-v106.js',location.href)))&&!!(await c.match(new URL('./engine-v1094.js',location.href)))});if(ready)break;await p.waitForTimeout(200)}
 assert(ready,'versioned cache should prime after first content');
 const hits=[];p.on('response',r=>{if(r.fromServiceWorker()&&/\/(?:data-v106|engine-v1094)\.js$/.test(r.url()))hits.push(r.url())});
 await p.reload({waitUntil:'domcontentloaded'});await p.locator('.tile').first().waitFor();assert(hits.length>=2,'second load should use worker for both immutable bundles');
 const cacheList=await p.evaluate(async()=>{const c=await caches.open('moj-code-v1094');return (await c.keys()).map(x=>x.url.split('/').pop())});assert(cacheList.every(x=>/-v10(?:[4569]|94)\.js$/.test(x)),'cache must not contain media or HTML');
 console.log(JSON.stringify({versionedCache:cacheList,workerHits:hits.length,pass:true}))
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
