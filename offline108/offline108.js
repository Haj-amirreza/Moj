/* Explicit, resumable local offline download. No automatic large downloads. */
const fullCache108='moj-full-v108',readyPath108='./offline-ready-v108.json';
let offlineJob108=null,offlineStatus108='',offlineManifest108=null;
const fmtMB108=n=>new Intl.NumberFormat('fa-IR',{maximumFractionDigits:1}).format(n/1048576)+' مگابایت';
const fullURL108=p=>new URL(p,location.href).href;
function offlineSettings108(){
 return '<section class="field" style="display:block;padding:14px;border:1px solid var(--line,#444);border-radius:16px;margin-block:12px"><strong>دانلود کامل آفلاین موج</strong><p id="offlineInfo108" class="credit">در حال بررسی حجم بسته…</p><div class="row"><a id="offlineZip108" class="secondary" hidden rel="noopener" style="text-decoration:none">دانلود فایل ZIP</a><button type="button" class="primary" id="offlineSave108" disabled>ذخیره آفلاین در مرورگر</button><button type="button" class="secondary" id="offlinePause108" hidden>توقف موقت</button><button type="button" class="secondary" id="offlineRemove108" hidden>حذف نسخه آفلاین</button></div><progress id="offlineProgress108" max="1" value="0" style="width:100%;margin-top:10px" hidden></progress><p id="offlineStatus108" class="credit" role="status"></p><small>بسته ZIP شامل همه محتواست؛ پس از استخراج با راهنمای داخل بسته اجرا می‌شود. در موبایل، ذخیره در مرورگر آسان‌تر است. لینک منابع بیرونی برای باز شدن اینترنت می‌خواهد.</small></section>';
}
function setOfflineStatus108(msg,done,total){
 offlineStatus108=msg;const t=$('#offlineStatus108'),pr=$('#offlineProgress108');
 if(t)t.textContent=msg;
 if(pr&&Number.isFinite(total)&&total>0){pr.hidden=false;pr.max=total;pr.value=done}
 const save=$('#offlineSave108'),pause=$('#offlinePause108'),rm=$('#offlineRemove108');
 if(save)save.disabled=!!offlineJob108||!offlineManifest108;
 if(pause)pause.hidden=!offlineJob108;
 if(rm)rm.hidden=!!offlineJob108||!('caches'in window);
}
async function inspectOffline108(){
 if(!('caches'in window))return;
 const c=await caches.open(fullCache108);
 if(await c.match(fullURL108(readyPath108)))setOfflineStatus108('نسخه آفلاین کامل ذخیره شده است.',1,1);
 else if((await c.keys()).length)setOfflineStatus108('دانلود ناقص؛ برای ادامه همان دکمه ذخیره آفلاین را بزن.');
 else if(await (await caches.open('moj-full-v107')).match(fullURL108('./offline-ready-v107.json')))setOfflineStatus108('نسخه آفلاین قبلی حفظ شده است؛ برای دریافت نسخه جدید همین دکمه را بزن.');
}
async function mountOffline108(){
 const info=$('#offlineInfo108'),link=$('#offlineZip108'),save=$('#offlineSave108');
 if(!info||!link||!save)return;
 $('#offlinePause108').onclick=()=>offlineJob108?.abort();
 $('#offlineRemove108').onclick=async()=>{
  if(offlineJob108)return;if(!confirm('نسخه آفلاین ذخیره‌شده از این مرورگر حذف شود؟'))return;
  await caches.delete(fullCache108);navigator.serviceWorker?.controller?.postMessage({type:'offline108-reset'});
  setOfflineStatus108('نسخه آفلاین حذف شد.');
 };
 save.onclick=()=>downloadOffline108();
 setOfflineStatus108(offlineStatus108);
 try{
  const [m,files]=await Promise.all([fetch('./offline-v108.json').then(r=>{if(!r.ok)throw Error('metadata');return r.json()}),fetch('./offline-files-v108.json').then(r=>{if(!r.ok)throw Error('manifest');return r.json()})]);
  if(m.version!=='10.8-web.1'||files.version!==m.version)throw Error('نسخه فایل هماهنگ نیست');
  offlineManifest108=files;
  if(info.isConnected){
   info.textContent=(m.localPackage?'بسته آفلاین استخراج‌شده':('بسته کامل: '+fmtMB108(m.zipBytes)))+' · '+fa(m.reels)+' ریلز و '+fa(m.carousels)+' پست اسلایدی | فضای ذخیره مرورگر تقریباً '+fmtMB108(files.bytes);
   if(m.localPackage){save.hidden=true;$('#offlineRemove108').hidden=true;setOfflineStatus108('محتوا از فایل‌های همین بسته خوانده می‌شود و به اینترنت نیاز ندارد.');$('#offlineRemove108').hidden=true;return;}
   if(m.url&&m.zipBytes>0){const u=new URL(m.url);if(u.origin==='https://github.com'&&u.pathname.startsWith('/Haj-amirreza/Moj/releases/download/')){link.href=u.href;link.hidden=false}}
   if(!('serviceWorker'in navigator)||!('caches'in window)){save.disabled=true;setOfflineStatus108('ذخیره در مرورگر پشتیبانی نمی‌شود؛ فایل ZIP را دانلود کن.');save.disabled=true}
   else{await inspectOffline108();if(!offlineJob108)save.disabled=false}
  }
 }catch(e){if(info.isConnected)info.textContent='اطلاعات دانلود فعلاً در دسترس نیست؛ دوباره تنظیمات را باز کن.'}
}
async function downloadOffline108(){
 if(offlineJob108||!offlineManifest108||!('caches'in window)||!('serviceWorker'in navigator))return;
 const controller=new AbortController();offlineJob108=controller;const sig=controller.signal;
 let done=0,total=offlineManifest108.bytes;
 try{
  setOfflineStatus108('آماده‌سازی دانلود کامل…',0,total);
  // Best-effort persistent storage; a user can always retain the independent ZIP.
  navigator.storage?.persist?.().catch(()=>{});
  const reg=await navigator.serviceWorker.register('./sw-v108.js',{scope:'./'});await navigator.serviceWorker.ready;
  const c=await caches.open(fullCache108);
  const items=offlineManifest108.files;
  const urls=items.map(x=>({url:fullURL108('./'+x.path),size:x.bytes}));
  if(urls.some(x=>!x.url.startsWith(reg.scope)||new URL(x.url).origin!==location.origin))throw Error('مسیر ذخیره نامعتبر');
  let missing=[];
  for(const x of urls){if(sig.aborted)throw new DOMException('Stopped','AbortError');if(await c.match(x.url))done+=x.size;else missing.push(x)}
  const estimate=await navigator.storage?.estimate?.();
  if(estimate?.quota&&estimate?.usage!==undefined&&estimate.quota-estimate.usage<Math.max(0,total-done)*1.03)throw Error('فضای خالی مرورگر کافی نیست؛ فایل ZIP را دانلود کن.');
  let at=0;
  async function worker(){
   while(at<missing.length){if(sig.aborted)throw new DOMException('Stopped','AbortError');const x=missing[at++];const r=await fetch(x.url,{signal:sig,cache:'no-cache'});
    if(!r.ok||r.status!==200)throw Error('بارگذاری کامل نشد؛ برای ادامه دوباره تلاش کن.');
    await c.put(x.url,r);done+=x.size;setOfflineStatus108(fmtMB108(done)+' از '+fmtMB108(total),done,total);
   }
  }
  await Promise.all(Array.from({length:3},worker));
  for(const name of ['offline-files-v108.json','offline-v108.json']){
   const u=fullURL108('./'+name),r=await fetch(u,{signal:sig,cache:'no-cache'});if(!r.ok)throw Error('اطلاعات نسخه بارگذاری نشد');await c.put(u,r);
  }
  if(sig.aborted)throw new DOMException('Stopped','AbortError');
  await c.put(fullURL108(readyPath108),new Response(JSON.stringify({version:'10.8-web.1',files:urls.length}),{headers:{'Content-Type':'application/json'}}));
  reg.active?.postMessage({type:'offline108-reset'});navigator.serviceWorker.controller?.postMessage({type:'offline108-reset'});
  setOfflineStatus108('همه محتوا آماده است؛ همین نشانی موج را بدون اینترنت باز کن. مرورگر ممکن است داده‌ها را در کمبود فضا پاک کند.',total,total);
 }catch(e){controller.abort();setOfflineStatus108(e.name==='AbortError'?'دانلود متوقف شد؛ بخش دریافت‌شده حفظ شده است.':(e?.name==='QuotaExceededError'?'فضای خالی کافی نیست؛ از ZIP استفاده کن.':(e.message||'دانلود کامل نشد؛ دوباره تلاش کن.')),done,total)}
 finally{offlineJob108=null;setOfflineStatus108(offlineStatus108)}
}
