from pathlib import Path
import json,sys,subprocess
site=Path(sys.argv[1]);here=Path(__file__).parent
def one(s,a,b):
 assert s.count(a)==1,(a[:120],s.count(a))
 return s.replace(a,b,1)
subprocess.run([sys.executable,str(here/'split101.py'),str(site)],check=True)
engine=(site/'engine-v100.js').read_text()
engine=one(engine,"const DATA=window.MOJ_WEB_DATA;delete window.MOJ_WEB_DATA;const RETRO_ID=", "const DATA=window.MOJ_WEB_DATA;delete window.MOJ_WEB_DATA;\n"+(here/'runtime101.js').read_text()+"\nconst RETRO_ID=")
engine=one(engine,"function activate(i){if(i<0||i>=playlist.length||active?.index===i)return;", "function activateReady101(i){if(i<0||i>=playlist.length||active?.index===i)return;releasePrefetch101();")
engine=one(engine,"function setView(next,index=0,list=null){clearGrid67();","function setView(next,index=0,list=null){activateToken101++;pendingActivate101=null;releasePrefetch101();clearGrid67();")
engine=one(engine,"function exampleCommentCount(p){return (DATA.exampleComments76?.[p?.id]||[]).reduce(function visit(n,x){return n+1+(x.children||[]).reduce(visit,0)},0)}","function exampleCommentCount(p){return DATA.lazy101.exampleCounts[p?.id]||0}")
engine=one(engine,"function openCommentsSheet(){\n const p=active?.post;if(!p)return;", """function openCommentsSheet(){
 const p=active?.post;if(!p)return;
 const key='comments:'+p.id,path=DATA.lazy101.comments[p.id];
 if(path&&!load101Done.has(key)){
  openModal('کامنت‌ها','<div class="more101 commentLoading101"><span class="wave101" aria-hidden="true"><i></i><i></i><i></i></span><small>در حال باز کردن دیدگاه‌ها…</small></div>');
  const owner=activeEpoch;
  load101(key,path,x=>{DATA.exampleComments76[p.id]=x}).then(()=>{if(activeEpoch===owner&&active?.post===p&&dialog.open&&dialog.querySelector('.commentLoading101'))openCommentsSheet()}).catch(()=>{if(activeEpoch===owner&&dialog.open&&dialog.querySelector('.commentLoading101')){dialog.querySelector('.commentLoading101').innerHTML='<button type="button">تلاش مجدد</button>';dialog.querySelector('.commentLoading101 button').onclick=openCommentsSheet}});
  return
 }
""")
# Stable adjacent preparation. Do not mount invisible full scenes if network or device limited.
engine=one(engine,"const forward=i+scrollDir67,back=i-scrollDir67,jobs=[forward,back].filter(j=>j>=0&&j<playlist.length);let attempts=0;","const forward=i+scrollDir67,back=i-scrollDir67,jobs=(fasterConnection101()?[forward,back]:[forward]).filter(j=>j>=0&&j<playlist.length);let attempts=0;")
engine=one(engine,"function step(deadline){if(!valid75())return;", "async function step(deadline){if(!valid75())return;")
engine=one(engine,"const slot=feed.children[j];if(slot&&!slot.querySelector('.player')){const p=playlist[j],pl=plan(p,st(p).i);","const slot=feed.children[j],p=playlist[j];if(slot&&!slot.querySelector('.player')){if(!fasterConnection101()&&required101(p).length)return;try{await prepare101(p)}catch{return}if(!valid75())return;const pl=plan(p,st(p).i);")
engine=one(engine,"&&(navigator.deviceMemory??4)>=4){const model=DATA.models[pl.model];","&&fasterConnection101()&&(navigator.deviceMemory??4)>=4){const model=DATA.models[pl.model];")
engine=one(engine,"if(jobs.length){attempts=0;setTimeout(schedule,360)}}","if(j===forward&&fasterConnection101())setTimeout(()=>{if(valid75())preloadAudio101(p,epoch)},1000);if(jobs.length){attempts=0;setTimeout(schedule,360)}}")
engine=one(engine,"setTimeout(schedule,125)","setTimeout(schedule,fasterConnection101()?300:900)")
# Current visual is high priority; neighbor is loaded lazily at its unchanged original URL.
engine=one(engine,"const img=document.createElement('img');img.src=photo;img.alt=pl.mode", "const img=document.createElement('img');img.decoding='async';img.loading=animate?'eager':'lazy';img.fetchPriority=animate?'high':'low';img.src=photo;img.alt=pl.mode")
engine=one(engine,"function suspendHidden(){stopHold57(false);","function suspendHidden(){releasePrefetch101();stopHold57(false);")
# Visible-only full visual hydration when dependencies ready. No low-resolution substitute.
engine=one(engine,"function hydrateTile67(el,p){if(!el.isConnected||el.dataset.cover67==='ready')return;","function hydrateTile67(el,p){if(!el.isConnected||el.dataset.cover67==='ready')return;const needs=required101(p,true);if(needs.length){if(el.dataset.cover67==='waiting')return;el.dataset.cover67='waiting';const gen=gridGeneration67;prepare101(p,true).then(()=>{if(gen===gridGeneration67&&el.isConnected&&el.dataset.cover67==='waiting'){el.dataset.cover67='cold';hydrateTile67(el,p)}}).catch(()=>{if(el.isConnected)el.dataset.cover67='cold'});return;}")
engine=one(engine,"if(el.dataset.cover67==='ready'||el.dataset.cover67==='queued')return;","if(['ready','queued','waiting'].includes(el.dataset.cover67))return;")
engine=one(engine,"function clearGrid67(){gridObserver67?.disconnect();","let moreObserver101=null,batch101=null;function clearGrid67(){moreObserver101?.disconnect();moreObserver101=null;batch101=null;gridObserver67?.disconnect();")
engine=one(engine,"<div class=\"grid\"></div>';$('#searchBox')","<div class=\"grid\"></div><div class=\"more101\" hidden><button type=\"button\">۱۰ مورد دیگر</button><small></small></div>';$('#searchBox')")
engine=one(engine,"buildGrid();explore.scrollTop=exploreScroll}","buildGrid();while(batch101&&batch101.loaded<batch101.posts.length&&explore.scrollHeight-explore.clientHeight<exploreScroll)appendBatch101();explore.scrollTop=exploreScroll;readyLoader101()}")
# Replace complete buildGrid implementation with incremental render, same exact filters/search and all result IDs.
a=engine.index('function buildGrid(){');b=engine.index("\nexplore.addEventListener('click'",a);original=engine[a:b]
head=original[:original.index('const frag=document.createDocumentFragment();')]
tile=original[original.index('const b=document.createElement(\'button\');'):original.index('grid.replaceChildren(frag);')]
tile=tile.replace("frag.append(b)}","frag.append(b)}") # includes closing for loop
new=head+"""for(const p of a)gridPosts67.set(p.id,p);
grid.replaceChildren();grid.dataset.total=String(a.length);grid.dataset.loaded='0';
const result=explore.querySelector('.result-count');if(result)result.textContent=fa(a.length)+(found.fuzzy&&a.length?' نتیجه مشابه':' نتیجه');
const more=explore.querySelector('.more101');more.hidden=!a.length;
if(!a.length){grid.innerHTML='<div class="empty">نتیجه‌ای پیدا نشد.</div>';readyLoader101();return}
const gen=gridGeneration67;
if('IntersectionObserver'in window){gridObserver67=new IntersectionObserver(entries=>{for(const entry of entries){const el=entry.target;if(entry.isIntersecting)queueTile67(el);else if(el.dataset.cover67!=='cold')eraseTile67(el)}runGrid67()},{root:explore,rootMargin:'180px 0px',threshold:0})}
batch101={posts:a,loaded:0,grid, more,gen};more.querySelector('button').onclick=appendBatch101;
appendBatch101();
if('IntersectionObserver'in window&&a.length>10){moreObserver101=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)&&batch101?.gen===gen)appendBatch101()},{root:explore,rootMargin:'180px 0px',threshold:0});moreObserver101.observe(more)}
readyLoader101();
}
function appendBatch101(){
 const x=batch101;if(!x||x.gen!==gridGeneration67||view!=='explore'||x.loaded>=x.posts.length)return;
 const frag=document.createDocumentFragment(),start=x.loaded,end=Math.min(start+10,x.posts.length);
 for(const p of x.posts.slice(start,end)){"""+tile+"""
 const nodes=[...frag.children];x.grid.append(frag);x.loaded=end;x.grid.dataset.loaded=String(end);
 for(const el of nodes){if(gridObserver67)gridObserver67.observe(el);else queueTile67(el)}
 if(!gridObserver67)runGrid67();
 x.more.hidden=end>=x.posts.length;x.more.querySelector('small').textContent=fa(end)+' از '+fa(x.posts.length);
 if(end>=x.posts.length)moreObserver101?.disconnect();
}
"""
engine=engine[:a]+new+engine[b:]
engine=one(engine,"const a=[...explore.querySelectorAll('[data-goto]')].map(x=>gridPosts67.get(x.dataset.goto)).filter(Boolean);","const a=[...gridPosts67.values()];")
(site/'engine-v101.js').write_text(engine)
html=(site/'index.html').read_text()
html=one(html,'content="10.0-web.1"','content="10.1-web.1"')
html=one(html,'<script defer src="./data-v99.js"></script>','<script defer fetchpriority="high" src="./data-v101.js"></script>')
html=one(html,'<script defer src="./engine-v100.js"></script>','<script defer src="./engine-v101.js"></script>')
html=one(html,'</head>','<style id="loader101-css">'+(here/'loader101.css').read_text()+'</style><script>window.addEventListener("load",()=>{const l=document.getElementById("startup101");if(l&&!l.hidden)setTimeout(()=>{if(!l.hidden){const b=document.createElement("button");b.type="button";b.textContent="تلاش مجدد";b.onclick=()=>location.reload();l.append(b)}},10000)})</script></head>')
html=one(html,'<body><main id="app">','<body><div id="startup101" role="status" aria-live="polite"><span class="wave101" aria-hidden="true"><i></i><i></i><i></i></span><strong>موج</strong><small>آماده‌سازی نخستین روایت…</small><noscript>برای اجرا جاوااسکریپت مرورگر را فعال کنید.</noscript></div><main id="app">')
(site/'index.html').write_text(html)
report=json.loads((site/'performance-v101.json').read_text())
m=json.loads((site/'bank-release.json').read_text());m['version']='10.1-web.1';m['performanceUpgrade']={**report,'firstExploreBatch':10,'nextBatch':10,'mediaQualityUnchanged':True};(site/'bank-release.json').write_text(json.dumps(m,ensure_ascii=False,separators=(',',':')))
am=json.loads((site/'asset-manifest.json').read_text());am['version']='10.1-web.1';am['entry_bytes']=(site/'index.html').stat().st_size;(site/'asset-manifest.json').write_text(json.dumps(am,ensure_ascii=False,separators=(',',':')))
