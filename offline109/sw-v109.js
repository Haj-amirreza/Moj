/* No full-library downloads without explicit action in Settings. */
const CACHE='moj-code-v1091',FULL='moj-full-v109',FILES=['data-v106.js','engine-v1091.js','models-v104.js','game-v104.js','lottie-v104.js','anime-v104.js','export-v104.js'];
const base=self.registration.scope,allowed=new Set(FILES.map(f=>new URL(f,base).href)),key=p=>new URL(p,base).href;
let fullReady=null;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith('moj-code-')&&n!==CACHE)await caches.delete(n);await self.clients.claim()})()));
async function remember(request){const c=await caches.open(CACHE),old=await c.match(request);if(old)return old;const r=await fetch(request);if(r.ok)try{await c.put(request,r.clone())}catch{}return r}
async function offlineCache(){if(fullReady===null)fullReady=caches.open(FULL).then(async c=>await c.match(key('offline-ready-v109.json'))?c:null);return fullReady}
async function previousOffline109(){for(const v of [108,107]){const c=await caches.open('moj-full-v'+v);if(await c.match(key('offline-ready-v'+v+'.json')))return c}return null}
async function recoverPrevious109(r,range){const c=await previousOffline109();if(!c)return Response.error();const hit=await c.match(r.mode==='navigate'?key('index.html'):r.url);return hit?sliceRange(hit,range):Response.error()}
async function sliceRange(response,range){
 if(!range)return response;
 const m=/^bytes=(\d*)-(\d*)$/.exec(range);if(!m)return new Response(null,{status:416});
 const blob=await response.blob(),size=blob.size;
 let from=m[1]?Number(m[1]):Math.max(0,size-Number(m[2])),to=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
 if(!Number.isSafeInteger(from)||!Number.isSafeInteger(to)||from<0||from>=size||to<from)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 const h=new Headers(response.headers);h.delete('content-encoding');h.set('Content-Range','bytes '+from+'-'+to+'/'+size);h.set('Content-Length',String(to-from+1));h.set('Accept-Ranges','bytes');
 return new Response(blob.slice(from,to+1),{status:206,headers:h});
}
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!r.url.startsWith(base))return;
 const range=r.headers.get('range');
 if(allowed.has(r.url)&&!range){e.respondWith((async()=>{const c=await offlineCache(),hit=c&&await c.match(r.url);return hit||remember(r).catch(()=>recoverPrevious109(r,range))})());return;}
 e.respondWith((async()=>{
  const c=await offlineCache();
  if(r.mode==='navigate'){try{const response=await fetch(r);if(response.ok)return response;if(!c)return response}catch(err){if(!c)return recoverPrevious109(r,range)}return await c.match(key('index.html'))||Response.error()}
  const hit=c&&await c.match(r.url);if(hit)return sliceRange(hit,range);
  return fetch(r).catch(()=>recoverPrevious109(r,range));
 })())
});
self.addEventListener('message',e=>{
 if(e.data?.type==='offline109-reset'){fullReady=null;return}
 if(e.data?.type!=='prime109')return;e.waitUntil((async()=>{for(const f of FILES.slice(0,2)){try{await remember(new Request(key(f),{cache:'force-cache'}))}catch{}}})())
});
