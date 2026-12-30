/* Load each existing, unmodified optional library only when its feature is used. */
const moduleFiles104={models:'models-v104.js',game:'game-v104.js',lottie:'lottie-v104.js',anime:'anime-v104.js',export:'export-v104.js'};
const pendingModule104=new Map(),loadedModule104=new Set();
function hasLibrary104(kind){return kind==='models'?window.MojModels&&window.MojModels!==modelFacade104:kind==='game'?window.MojGame58&&window.MojGame58!==gameFacade104:kind==='lottie'?typeof window.lottie?.loadAnimation==='function':kind==='anime'?typeof window.anime?.createTimeline==='function':typeof window.htmlToImage?.toBlob==='function'}
function loadModule104(kind,low=false){
 if(loadedModule104.has(kind)||hasLibrary104(kind)){loadedModule104.add(kind);return Promise.resolve()}
 if(pendingModule104.has(kind))return pendingModule104.get(kind);
 const task=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='./'+moduleFiles104[kind];s.async=true;if(low)s.fetchPriority='low';s.onload=()=>{if(hasLibrary104(kind)){loadedModule104.add(kind);resolve()}else{s.remove();reject(Error('module unavailable '+kind))}};s.onerror=()=>{s.remove();reject(Error('module download '+kind))};document.head.append(s)}).finally(()=>pendingModule104.delete(kind));
 pendingModule104.set(kind,task);return task
}
let modelTicket104=0,gameTicket104=0;
const modelFacade104={reset(){modelTicket104++},frame(){},image(){return null},quality87(){},cacheStats(){return {raw:0}},warm(...a){return loadModule104('models',true).then(()=>window.MojModels.warm(...a))},preload(...a){return loadModule104('models',true).then(()=>window.MojModels.preload(...a))},mount(host,...a){return deferredModel104('mount','modelState',host,a)},mountStory(host,...a){return deferredModel104('mountStory','storyState',host,a)}};
async function deferredModel104(method,state,host,args){if(!host)return false;const ticket=++modelTicket104;host.dataset[state]='loading';try{await loadModule104('models');if(ticket!==modelTicket104||!host.isConnected)return false;return await window.MojModels[method](host,...args)}catch{host.dataset[state]='fallback';return false}}
const gameFacade104={dispose(){gameTicket104++},frame(){},frameParkour(){},mount(host,...a){return deferredGame104('mount',host,a)},mountParkour(host,...a){return deferredGame104('mountParkour',host,a)}};
async function deferredGame104(method,host,args){if(!host)return;const ticket=++gameTicket104;try{await loadModule104('game');if(ticket===gameTicket104&&host.isConnected)window.MojGame58[method](host,...args)}catch{host.dataset.gameReady='fallback'}}
window.MojModels??=modelFacade104;window.MojGame58??=gameFacade104;
function engineNeeds104(p,cover=false){
 if(cover||!p)return [];
 const needs=new Set();
 for(const [i,s] of p.slides.entries()){
  if(s.cine58){if(s.cine58.style==='game'||s.cine58.special63?.kind==='split70')needs.add('game');continue}
  const dedicated=!cfg.classic&&!!(s.visual93||s.cinema81||s.visual81||window.hasQuality86?.(p.id));
  if(dedicated)continue;
  const pl=plan(p,i);
  if(pl.mode==='model'||pl.mode==='story'&&pl.storyKind!=='bee')needs.add('models');
  if(!cfg.reduce){if(readyMotionFor(p,i,pl))needs.add('lottie');if(p.id===RETRO_ID||p.cine58)needs.add('anime')}
 }
 return [...needs].filter(k=>!hasLibrary104(k))
}
function prepareEngines104(p,low=false){return Promise.all(engineNeeds104(p).map(k=>loadModule104(k,low)))}
function preparePost104(p){return Promise.all([prepare101(p),prepareEngines104(p)])}
async function rebuildActive104(){
 if(!active)return;const owner=activeEpoch,p=active.post,card=active.card;stop();
 try{await preparePost104(p);if(activeEpoch!==owner||active?.post!==p)return;renderScene(card,p,true);updateUI(card,p);if(!dialog.open)start(true)}catch{notify('بارگذاری موتور تصویر کامل نشد؛ دوباره تلاش کن');}
}
function hookSpeech104(p){
 const det=dialog.querySelector('.voice85-script');if(!det||!p.voice82||p.voice82.script85)return;
 const path=DATA.lazy104.scripts[p.id];if(!path)return;
 const box=det.querySelector('p[dir=rtl]');if(!box)return;box.textContent='متن کامل پس از بازکردن بارگذاری می‌شود.';
 det.addEventListener('toggle',async()=>{if(!det.open||p.voice82.script85||!det.isConnected)return;box.textContent='در حال بارگذاری متن…';try{const key='script104:'+path;await load101(key,path,rows=>{for(const [id,v] of Object.entries(rows)){const x=DATA.posts.find(q=>q.id===id);if(x?.voice82)x.voice82.script85=v}});if(box.isConnected)box.innerHTML=(p.voice82.script85||[]).map(esc).join('<br><br>')}catch{if(box.isConnected)box.textContent='بارگذاری نشد؛ ببند و دوباره باز کن.'}});
}
let swScheduled104=false;
function warmCache104(){
 if(swScheduled104||!('serviceWorker'in navigator)||!window.isSecureContext)return;swScheduled104=true;
 // First paint and the active narration remain the priority; registration does not block them.
 const task=()=>{navigator.serviceWorker.register('./sw-v104.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready).then(reg=>{if(fasterConnection101()&&!document.hidden)reg.active?.postMessage({type:'prime104'})}).catch(()=>{})};
 setTimeout(()=>{if('requestIdleCallback'in window)requestIdleCallback(task,{timeout:5000});else task()},2200)
}
