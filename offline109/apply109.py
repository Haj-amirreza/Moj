from pathlib import Path
import json,sys,shutil,hashlib,zipfile
site=Path(sys.argv[1]);here=Path(__file__).parent
def one(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
engine=(site/'engine-v106.js').read_text()
a=engine.index('function rankedPosts(){');b=engine.index('\nfunction ',a+15)
engine=engine[:a]+(here.parent/'rank109'/'personal109.js').read_text()+'\n'+(here.parent/'rank109'/'ranking109.js').read_text()+engine[b:]
engine=one(engine,'function reason82(p){const reasons=[];', "function reason82(p){const reasons=[];if(cfg.forYou&&(preferenceReasons109.get(p.id)||0)>4)reasons.push('با توجه به علاقه‌ها و تعامل‌های اخیرت، این موضوع در اولویت پیشنهاد قرار گرفت.');if(feedKinds108.get(p.id)==='meme')reasons.push('برای اینکه بین مطالب آموزشی کمی طنز و میم ببینی.');else if(feedKinds108.get(p.id)==='leisure')reasons.push('برای تنوع، محتوای داستانی، هنری یا سرگرمی انتخاب شده است.');")


engine=one(engine,'function setView(next,index=0,list=null){',"function setView(next,index=0,list=null){finishWatch109(false);rankedHome109=next==='home'&&!list;")
engine=one(engine,'function activateReady101(i){if(i<0||i>=playlist.length||active?.index===i)return;','function activateReady101(i){if(i<0||i>=playlist.length||active?.index===i)return;finishWatch109(true);')
engine=one(engine,'rememberActive();warmNeighbors(i,epoch)','rememberActive();warmNeighbors(i,epoch);queueTail109()')
engine=one(engine,'if(wait){soundWait102(p,tr,true);raf=requestAnimationFrame(frame);return}soundWait102','if(wait){soundWait102(p,tr,true);raf=requestAnimationFrame(frame);return}watchFrame109(p,dt);soundWait102')
engine=one(engine,"refreshSoundGate();logView(p.id,'completed');updateUI(active.card,p);if(cfg.auto)","refreshSoundGate();finishWatch109(false);logView(p.id,'completed');updateUI(active.card,p);if(cfg.auto)")
engine=one(engine,"dialog.addEventListener('close',()=>{if(active&&view!=='explore')start(false)});","dialog.addEventListener('close',()=>{if(active&&view!=='explore')start(false);queueTail109()});")
engine=one(engine,'function suspendHidden(){releasePrefetch101();','function suspendHidden(){finishWatch109(false);releasePrefetch101();')
engine=one(engine,'feed82.hidden.clear();feed82.weights.clear();persist();feedSettings82();','feed82.hidden.clear();feed82.weights.clear();resetPreferences109();persist();feedSettings82();')
engine=one(engine,'فقط وزن موضوع‌ها و موارد پنهان‌شده پاک می‌شوند؛ پسندها، ذخیره‌ها و نظرها باقی می‌مانند.','وزن موضوع‌ها، موارد پنهان‌شده و الگوی یادگرفته‌شده از تماشا و اشتراک پاک می‌شوند؛ پسندها، ذخیره‌ها، تاریخچه و نظرها باقی می‌مانند.')
engine=one(engine,'در نظر گرفتن تماشای کامل','یادگیری از مدت تماشا و رد کردن ریلز')
engine=one(engine,'علاقه‌ها و پست‌های پنهان فقط روی این دستگاه ذخیره می‌شوند. ریلزهای ندیده همچنان در اولویت‌اند.','پیشنهادها از علاقه‌ها، تماشا، رد کردن، پسند، ذخیره و اشتراک یاد می‌گیرند. اطلاعات فقط روی همین دستگاه است؛ ریلزهای ندیده و تنوع موضوعی همچنان در اولویت‌اند.')
engine=one(engine,'feed82.completion=e.target.checked;persist()','feed82.completion=e.target.checked;watch109=null;persist()')
engine=one(engine,"$('#forYou').onchange=e=>{cfg.forYou=e.target.checked;persist()}","$('#forYou').onchange=e=>{cfg.forYou=e.target.checked;watch109=null;persist()}")
engine=one(engine,"feed82.weights.set(p.topic,2);feed82.hidden.delete(p.id);persist();dialog.close();","feed82.weights.set(p.topic,2);feed82.hidden.delete(p.id);dirty109=Math.max(2,dirty109);persist();dialog.close();queueTail109();")
engine=one(engine,"feed82.weights.set(active.post.topic,-2);persist();dialog.close();","feed82.weights.set(active.post.topic,-2);dirty109=Math.max(2,dirty109);persist();dialog.close();queueTail109();")
engine=one(engine,"else liked.has(p.id)?liked.delete(p.id):liked.add(p.id);persist();","else liked.has(p.id)?liked.delete(p.id):liked.add(p.id);dirty109=Math.max(2,dirty109);persist();queueTail109();")
engine=one(engine,"saved.has(id)?saved.delete(id):saved.add(id);persist();","saved.has(id)?saved.delete(id):saved.add(id);dirty109=Math.max(2,dirty109);persist();queueTail109();")
engine=one(engine,"async function copyReel105(input){","async function copyReel105(input,p){")
engine=one(engine,"await navigator.clipboard.writeText(input.value);notify('لینک ریلز کپی شد.');","await navigator.clipboard.writeText(input.value);recordPreference109(p,null,true);notify('لینک ریلز کپی شد.');")
engine=one(engine,"if(document.execCommand('copy')){notify('لینک ریلز کپی شد.');","if(document.execCommand('copy')){recordPreference109(p,null,true);notify('لینک ریلز کپی شد.');")
engine=one(engine,"()=>copyReel105(input);","()=>copyReel105(input,p);")
engine=one(engine,"url:link})}catch(e){if(e?.name!=='AbortError')await copyReel105(input)}};","url:link});recordPreference109(p,null,true)}catch(e){if(e?.name!=='AbortError')await copyReel105(input,p)}};")

engine=one(engine,'function settings(){', (here/'offline109.js').read_text()+'\nfunction settings(){')
engine=one(engine,'<button data-act="library82" class="secondary">مجموعه‌های من</button></div>\');$(\'#quality87\')','<button data-act="library82" class="secondary">مجموعه‌های من</button></div>\'+offlineSettings109());mountOffline109();$(\'#quality87\')')
engine=one(engine,"register('./sw-v106.js'","register('./sw-v109.js'")
engine=one(engine,"type:'prime106'","type:'prime109'")
engine=one(engine,'function hydrateTile67(el,p){',(here/'posters1093.js').read_text()+'\nfunction hydrateTile67(el,p){')
engine=one(engine,"<div class=\"search100\"><input class=\"searchbar\"","<div class=\"search100\"><span class=\"search-symbol1093\" aria-hidden=\"true\">'+icon('search')+'</span><input class=\"searchbar\"")
# Explore visual refresh: rank only the unfiltered searchless gallery, preserving inventory.
engine=one(engine,"const found=window.MojQuality100.search(eligible,q,searchText),a=found.items;const grid=explore.querySelector('.grid');","const found=window.MojQuality100.search(eligible,q,searchText);let a=found.items;if(!q&&filter==='همه'){const pos=new Map(rankedPosts().map((p,i)=>[p.id,i]));a=[...a].sort((x,y)=>(pos.get(x.id)??Infinity)-(pos.get(y.id)??Infinity))}const grid=explore.querySelector('.grid');")
engine=one(engine,"el.className='player';el.dataset.id=p.id;","el.className='player';el.dataset.id=p.id;el.dataset.tone1091=String(hash(p.id)%6);posterMeta1093(el,p);")
engine=one(engine,"b.className='tile';b.dataset.goto=p.id;","b.className='tile';b.dataset.goto=p.id;b.dataset.tone1091=String(hash(p.id)%6);posterMeta1093(b,p);b.setAttribute('aria-label',p.title+'، '+p.topic);")
from apply_motion1094 import apply_motion1094
engine=apply_motion1094(engine,here)
(site/'engine-v109.js').write_text(engine)
(site/'engine-v1091.js').write_text(engine)
(site/'engine-v1093.js').write_text(engine)
(site/'engine-v1094.js').write_text(engine)
shutil.copy2(here/'styles-explore1091.css',site/'styles-explore1091.css')
shutil.copy2(here/'styles-reel1092.css',site/'styles-reel1092.css')
shutil.copy2(here/'styles-poster1093.css',site/'styles-poster1093.css')
shutil.copy2(here/'styles-motion1094.css',site/'styles-motion1094.css')
html=(site/'index.html').read_text()
html=one(html,'content="10.6-web.1"','content="10.9-web.1"')
html=one(html,'./engine-v106.js','./engine-v1094.js')
html=one(html,'<link rel="stylesheet" href="./styles-v100.css">','<link rel="stylesheet" href="./styles-v100.css"><link rel="stylesheet" href="./styles-explore1091.css"><link rel="stylesheet" href="./styles-reel1092.css"><link rel="stylesheet" href="./styles-poster1093.css"><link rel="stylesheet" href="./styles-motion1094.css">')
(site/'index.html').write_text(html)
shutil.copy2(here/'sw-v109.js',site/'sw-v109.js')
manifest=json.loads((site/'asset-manifest.json').read_text());m=json.loads((site/'bank-release.json').read_text())
manifest['version']=m['version']='10.9-web.1';manifest['entry_bytes']=(site/'index.html').stat().st_size
m['feedUpgrade108']={'qualityFirst':True,'freshFirst':True,'earlyMemeSlots':[4,12,22],'earlyLeisureSlots':[2,7,10,16,19,25],'inventoryAware':True,'noDuplicates':True,'localOnly':True,'mixedEveryFourth':True}
m['feedUpgrade109']={'localOnly':True,'watchedCoverage':True,'skipSignal':True,'likesSavesShares':True,'decayDays':7,'retentionDays':30,'maxSignals':350,'adaptiveUnmountedTail':True,'keepsMemeLeisureLanes':True,'noGlobalPopularity':True}
m['exploreGrid1091']={'mobileColumns':3,'tabletColumns':4,'desktopColumns':5,'unfilteredRanked':True,'fullInventory':True,'progressiveBatch':10}
m['offline109']={'zip':True,'browserCache':True,'sizeFromActualArchive':True,'localLauncher':True}
(site/'asset-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,separators=(',',':')))
(site/'bank-release.json').write_text(json.dumps(m,ensure_ascii=False,separators=(',',':')))
items=[{'path':p.relative_to(site).as_posix(),'bytes':p.stat().st_size} for p in sorted(site.rglob('*')) if p.is_file() and p.name not in ('offline-v109.json','offline-files-v109.json')]
files={'version':'10.9-web.1','bytes':sum(x['bytes'] for x in items),'files':items}
(site/'offline-files-v109.json').write_text(json.dumps(files,separators=(',',':')))
meta={'version':'10.9-web.1','reels':m['reels'],'carousels':13,'zipBytes':0,'localPackage':True,'url':None}
(site/'offline-v109.json').write_text(json.dumps(meta,separators=(',',':')))
if len(sys.argv)>2:
 archive=Path(sys.argv[2])
 # Archive is a Release asset; never duplicated inside the Pages payload.
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=3,allowZip64=True) as z:
  for p in sorted(site.rglob('*')):
   if p.is_file():z.write(p,'site/'+p.relative_to(site).as_posix(),compress_type=zipfile.ZIP_STORED if p.suffix.lower() in ('.flac','.mp3','.m4a','.ogg','.webp','.png','.jpg','.jpeg','.gz','.woff2','.mp4') else zipfile.ZIP_DEFLATED)
  for n in ('launch.py','README-FA.txt','START-WINDOWS.bat'):z.write(here/n,n)
 with zipfile.ZipFile(archive) as z:
  assert z.testzip() is None
  assert len(z.namelist())==len(items)+5
  assert all(z.getinfo('site/'+x['path']).file_size==x['bytes'] for x in items)
  assert 'site/index.html' in z.namelist() and 'launch.py' in z.namelist()
 h=hashlib.sha256()
 with archive.open('rb') as f:
  for block in iter(lambda:f.read(1048576),b''):h.update(block)
 meta.update(zipBytes=archive.stat().st_size,sha256=h.hexdigest(),localPackage=False,url='https://github.com/Haj-amirreza/Moj/releases/download/v10.9-offline/MOJ-Offline-v10.9.zip')
 (site/'offline-v109.json').write_text(json.dumps(meta,separators=(',',':')))
 print(json.dumps({**meta,'offlineFiles':len(items),'offlineBytes':files['bytes']}))
