/* Version-scoped cache: only immutable, local code; never HTML, audio ranges or remote URLs. */
const CACHE='moj-code-v104',FILES=['data-v104.js','engine-v104.js','models-v104.js','game-v104.js','lottie-v104.js','anime-v104.js','export-v104.js'];
const base=self.registration.scope,allowed=new Set(FILES.map(f=>new URL(f,base).href));
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('moj-code-')&&name!==CACHE)await caches.delete(name);await self.clients.claim()})()));
async function remember(request){const c=await caches.open(CACHE),old=await c.match(request);if(old)return old;const r=await fetch(request);if(r.ok)try{await c.put(request,r.clone())}catch{}return r}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method==='GET'&&allowed.has(r.url)&&!r.headers.has('range'))e.respondWith(remember(r))});
self.addEventListener('message',e=>{if(e.data?.type!=='prime104')return;e.waitUntil((async()=>{for(const f of FILES.slice(0,2)){try{await remember(new Request(new URL(f,base),{cache:'force-cache'}))}catch{}}})())});
