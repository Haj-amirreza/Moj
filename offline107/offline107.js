/* Explicit, resumable local offline download. No automatic large downloads. */
const fullCache107='moj-full-v107',readyPath107='./offline-ready-v107.json';
let offlineJob107=null,offlineStatus107='',offlineManifest107=null;
const fmtMB107=n=>new Intl.NumberFormat('fa-IR',{maximumFractionDigits:1}).format(n/1048576)+' مگابایت';
const fullURL107=p=>new URL(p,location.href).href;
function offlineSettings107(){
 return '<section class="field" style="display:block;padding:14px;border:1px solid var(--line,#444);border-radius:16px;margin-block:12px"><strong>دانلود کامل آفلاین موج</strong><p id="offlineInfo107" class="credit">در حال بررسی حجم بسته…</p><div class="row"><a id="offlineZip107" class="secondary" hidden rel="noopener" style="text-decoration:none">دانلود فایل ZIP</a><button type="button" class="primary" id="offlineSave107" disabled>ذخیره آفلاین در مرورگر</button><button type="button" class="secondary" id="offlinePause107" hidden>توقف موقت</button><button type="button" class="secondary" id="offlineRemove107" hidden>حذف نسخه آفلاین</button></div><progress id="offlineProgress107" max="1" value="0" style="width:100%;margin-top:10px" hidden></progress><p id="offlineStatus107" class="credit" role="status"></p><small>بسته ZIP شامل همه محتواست؛ پس از استخراج با راهنمای داخل بسته اجرا می‌شود. در موبایل، ذخیره در مرورگر آسان‌تر است. لینک منابع بیرونی برای باز شدن اینترنت می‌خواهد.</small></section>';
}
function setOfflineStatus107(msg,done,total){
 offlineStatus107=msg;const t=$('#offlineStatus107'),pr=$('#offlineProgress107');
 if(t)t.textContent=msg;
 if(pr&&Number.isFinite(total)&&total>0){pr.hidden=false;pr.max=total;pr.value=done}
 const save=$('#offlineSave107'),pause=$('#offlinePause107'),rm=$('#offlineRemove107');
 if(save)save.disabled=!!offlineJob107||!offlineManifest107;
 if(pause)pause.hidden=!offlineJob107;
 if(rm)rm.hidden=!!offlineJob107||!('caches'in window);
}
async function inspectOffline107(){
 if(!('caches'in window))return;
 const c=await caches.open(fullCache107);
 if(await c.match(fullURL107(readyPath107)))setOfflineStatus107('نسخه آفلاین کامل ذخیره شده است.',1,1);
 else if((await c.keys()).length)setOfflineStatus107('دانلود ناقص؛ برای ادامه همان دکمه ذخیره آفلاین را بزن.');
}
async function mountOffline107(){
 const info=$('#offlineInfo107'),link=$('#offlineZip107'),save=$('#offlineSave107');
 if(!info||!link||!save)return;
 $('#offlinePause107').onclick=()=>offlineJob107?.abort();
 $('#offlineRemove107').onclick=async()=>{
  if(offlineJob107)return;if(!confirm('نسخه آفلاین ذخیره‌شده از این مرورگر حذف شود؟'))return;
  await caches.delete(fullCache107);navigator.serviceWorker?.controller?.postMessage({type:'offline107-reset'});
  setOfflineStatus107('نسخه آفلاین حذف شد.');
 };
 save.onclick=()=>downloadOffline107();
 setOfflineStatus107(offlineStatus107);
 try{
  const [m,files]=await Promise.all([fetch('./offline-v107.json').then(r=>{if(!r.ok)throw Error('metadata');return r.json()}),fetch('./offline-files-v107.json').then(r=>{if(!r.ok)throw Error('manifest');return r.json()})]);
  if(m.version!=='10.7-web.1'||files.version!==m.version)throw Error('نسخه فایل هماهنگ نیست');
  offlineManifest107=files;
  if(info.isConnected){
   info.textContent=(m.localPackage?'بسته آفلاین استخراج‌شده':('بسته کامل: '+fmtMB107(m.zipBytes)))+' · '+fa(m.reels)+' ریلز و '+fa(m.carousels)+' پست اسلایدی | فضای ذخیره مرورگر تقریباً '+fmtMB107(files.bytes);
   if(m.localPackage){save.hidden=true;$('#offlineRemove107').hidden=true;setOfflineStatus107('محتوا از فایل‌های همین بسته خوانده می‌شود و به اینترنت نیاز ندارد.');$('#offlineRemove107').hidden=true;return;}
   if(m.url&&m.zipBytes>0){const u=new URL(m.url);if(u.origin==='https://github.com'&&u.pathname.startsWith('/Haj-amirreza/Moj/releases/download/')){link.href=u.href;link.hidden=false}}
   if(!('serviceWorker'in navigator)||!('caches'in window)){save.disabled=true;setOfflineStatus107('ذخیره در مرورگر پشتیبانی نمی‌شود؛ فایل ZIP را دانلود کن.');save.disabled=true}
   else{await inspectOffline107();if(!offlineJob107)save.disabled=false}
  }
 }catch(e){if(info.isConnected)info.textContent='اطلاعات دانلود فعلاً در دسترس نیست؛ دوباره تنظیمات را باز کن.'}
}
async function downloadOffline107(){
 if(offlineJob107||!offlineManifest107||!('caches'in window)||!('serviceWorker'in navigator))return;
 const controller=new AbortController();offlineJob107=controller;const sig=controller.signal;
 let done=0,total=offlineManifest107.bytes;
 try{
  setOfflineStatus107('آماده‌سازی دانلود کامل…',0,total);
  // Best-effort persistent storage; a user can always retain the independent ZIP.
  navigator.storage?.persist?.().catch(()=>{});
  const reg=await navigator.serviceWorker.register('./sw-v107.js',{scope:'./'});await navigator.serviceWorker.ready;
  const c=await caches.open(fullCache107);
  const items=offlineManifest107.files;
  const urls=items.map(x=>({url:fullURL107('./'+x.path),size:x.bytes}));
  if(urls.some(x=>!x.url.startsWith(reg.scope)||new URL(x.url).origin!==location.origin))throw Error('مسیر ذخیره نامعتبر');
  let missing=[];
  for(const x of urls){if(sig.aborted)throw new DOMException('Stopped','AbortError');if(await c.match(x.url))done+=x.size;else missing.push(x)}
  const estimate=await navigator.storage?.estimate?.();
  if(estimate?.quota&&estimate?.usage!==undefined&&estimate.quota-estimate.usage<Math.max(0,total-done)*1.03)throw Error('فضای خالی مرورگر کافی نیست؛ فایل ZIP را دانلود کن.');
  let at=0;
  async function worker(){
   while(at<missing.length){if(sig.aborted)throw new DOMException('Stopped','AbortError');const x=missing[at++];const r=await fetch(x.url,{signal:sig,cache:'no-cache'});
    if(!r.ok||r.status!==200)throw Error('بارگذاری کامل نشد؛ برای ادامه دوباره تلاش کن.');
    await c.put(x.url,r);done+=x.size;setOfflineStatus107(fmtMB107(done)+' از '+fmtMB107(total),done,total);
   }
  }
  await Promise.all(Array.from({length:3},worker));
  for(const name of ['offline-files-v107.json','offline-v107.json']){
   const u=fullURL107('./'+name),r=await fetch(u,{signal:sig,cache:'no-cache'});if(!r.ok)throw Error('اطلاعات نسخه بارگذاری نشد');await c.put(u,r);
  }
  if(sig.aborted)throw new DOMException('Stopped','AbortError');
  await c.put(fullURL107(readyPath107),new Response(JSON.stringify({version:'10.7-web.1',files:urls.length}),{headers:{'Content-Type':'application/json'}}));
  reg.active?.postMessage({type:'offline107-reset'});navigator.serviceWorker.controller?.postMessage({type:'offline107-reset'});
  setOfflineStatus107('همه محتوا آماده است؛ همین نشانی موج را بدون اینترنت باز کن. مرورگر ممکن است داده‌ها را در کمبود فضا پاک کند.',total,total);
 }catch(e){controller.abort();setOfflineStatus107(e.name==='AbortError'?'دانلود متوقف شد؛ بخش دریافت‌شده حفظ شده است.':(e?.name==='QuotaExceededError'?'فضای خالی کافی نیست؛ از ZIP استفاده کن.':(e.message||'دانلود کامل نشد؛ دوباره تلاش کن.')),done,total)}
 finally{offlineJob107=null;setOfflineStatus107(offlineStatus107)}
}
