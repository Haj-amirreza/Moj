/* MOJ 10.1 — first-paint skeleton and deferred, lossless payloads.
   Adjacent preloading inspired by Media3 / Instagram, not their native code. */
const load101Pending=new Map(),load101Done=new Set(),peepPosts101=new Set(DATA.lazy101.peepPosts);
function fasterConnection101(){const n=navigator.connection||navigator.mozConnection||navigator.webkitConnection;return !(n?.saveData||['slow-2g','2g','3g'].includes(n?.effectiveType)||n?.downlink&&n.downlink<2||navigator.deviceMemory&&navigator.deviceMemory<3)}
function load101(key,path,commit){
 if(!path||load101Done.has(key))return Promise.resolve();
 if(load101Pending.has(key))return load101Pending.get(key);
 const run=async()=>{let error;for(let i=0;i<2;i++){try{const r=await fetch('./'+path,{cache:'force-cache'});if(!r.ok)throw Error('HTTP '+r.status);const obj=await r.json();commit(obj);load101Done.add(key);return}catch(e){error=e;if(!i)await new Promise(r=>setTimeout(r,200))}}throw error};
 const task=run().finally(()=>load101Pending.delete(key));load101Pending.set(key,task);return task
}
function required101(p,cover=false){const lazy=DATA.lazy101,items=[];
 if(peepPosts101.has(p.id)&&!load101Done.has('peeps'))items.push(['peeps',lazy.files.peeps,x=>{DATA.peeps=x}]);
 if(!cover){
  for(const key of ['map','globe'])if(p.slides.some(s=>s.visual81===key)&&!load101Done.has(key))items.push([key,lazy.files[key],x=>{DATA.visual81Geo[key]=x}]);
  const v=p.voice82?.key,k='voice:'+v;if(lazy.voices[v]&&!load101Done.has(k))items.push([k,lazy.voices[v],x=>{DATA.voice88.tracks[v]=x}]);
 }
 return items
}
function prepare101(p,cover=false){return Promise.all(required101(p,cover).map(x=>load101(...x)))}
function readyLoader101(){const node=document.querySelector('#startup101');if(node&&!node.hidden){node.hidden=true;performance.mark('moj-first-content')}}
let pendingActivate101=null,activateToken101=0;
function activate(i){
 if(i<0||i>=playlist.length)return;
 if(active?.index===i){activateToken101++;pendingActivate101=null;return}
 const p=playlist[i],needs=required101(p);
 if(!needs.length){activateToken101++;pendingActivate101=null;activateReady101(i);readyLoader101();return}
 if(pendingActivate101?.list===playlist&&pendingActivate101.i===i)return;
 const token=++activateToken101,list=playlist;pendingActivate101={i,list};stop();cheapSlot67(i);
 prepare101(p).then(()=>{if(token!==activateToken101||view==='explore'||playlist!==list)return;pendingActivate101=null;if(Math.round(feed.scrollTop/Math.max(1,feed.clientHeight))!==i)return;activateReady101(i);readyLoader101()}).catch(()=>{if(token!==activateToken101||playlist!==list)return;pendingActivate101=null;readyLoader101();const slot=feed.children[i];if(slot){const b=document.createElement('button');b.type='button';b.className='retry101';b.textContent='بارگذاری کامل نشد؛ تلاش مجدد';b.onclick=()=>activate(i);slot.replaceChildren(b)}});
}
let neighborAudio101=null;
function releasePrefetch101(){if(neighborAudio101){neighborAudio101.removeAttribute('src');neighborAudio101.load();neighborAudio101=null}}
function preloadAudio101(p,epoch){
 if(!fasterConnection101()||document.hidden||activeEpoch!==epoch||audio.readyState<3||audio.networkState===2)return;
 const tr=sourceFor(p);if(!tr?.url||!tr.url.startsWith('./media/'))return;
 // A metadata-only hint on a single adjacent original track. Browser may ignore it.
 releasePrefetch101();try{const el=new Audio();el.preload='metadata';el.src=tr.url;neighborAudio101=el}catch{}
}
