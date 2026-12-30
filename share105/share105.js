/* Direct public permalinks. Never expose a locally-created draft as a public post. */
function publicPost105(id){return typeof id==='string'&&id.length<=180?DATA.posts.find(p=>p.id===id):null}
function reelUrl105(p){
 if(!p||!publicPost105(p.id))return '';
 const u=new URL('https://haj-amirreza.github.io/Moj/');
 u.searchParams.set('reel',p.id);return u.href;
}
function shareCaption105(p){const link=reelUrl105(p);return captionText(p)+(link?'\n'+link:'')}
function openShared105(){
 const id=new URLSearchParams(location.search).get('reel');
 if(id===null)return false;
 const p=publicPost105(id);
 if(!p){notify('این پیوند ریلز معتبر نیست یا مطلب دیگر در دسترس نیست.');return false}
 // Explicit links override ranking and filters only for the requested post.
 // Continue the normal ranked feed after it without duplication.
 setView('home',0,[p,...rankedPosts().filter(x=>x.id!==p.id)]);return true;
}
async function copyReel105(input){
 try{await navigator.clipboard.writeText(input.value);notify('لینک ریلز کپی شد.');return}catch{}
 input.focus();input.select();input.setSelectionRange(0,input.value.length);
 try{if(document.execCommand('copy')){notify('لینک ریلز کپی شد.');return}}catch{}
 notify('لینک انتخاب شد؛ آن را کپی کن.');
}
function shareReel105(){
 if(!active||pendingShare)return;
 const p=active.post,link=reelUrl105(p);
 openModal('اشتراک ریلز','<p style="font-weight:700">'+esc(p.title)+'</p>'+
 (link?'<label class="field">لینک مستقیم ریلز<input id="reelLink105" dir="ltr" type="url" readonly style="width:100%;text-align:left;font-size:14px"></label><div class="row"><button id="copyReel105" class="primary" type="button">کپی لینک</button><button id="nativeReel105" class="secondary" type="button">اشتراک لینک</button></div><p class="credit">با باز کردن این لینک، همین ریلز از ابتدا نمایش داده می‌شود.</p>':'<p>این پست فقط روی دستگاه شماست و لینک عمومی ندارد.</p>')+
 '<div class="row"><button id="portrait105" class="secondary" type="button">اشتراک تصویر</button><button id="video105" class="secondary" type="button">ساخت ویدیو</button></div>');
 if(link){
  const input=$('#reelLink105');input.value=link;
  input.onclick=()=>input.select();
  $('#copyReel105').onclick=()=>copyReel105(input);
  const native=$('#nativeReel105');native.hidden=typeof navigator.share!=='function';
  native.onclick=async()=>{try{await navigator.share({title:p.title,text:p.title+' · موج',url:link})}catch(e){if(e?.name!=='AbortError')await copyReel105(input)}};
 }
 $('#portrait105').onclick=()=>{dialog.close();exportPortrait()};
 $('#video105').onclick=video74Options;
}
