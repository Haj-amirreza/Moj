from pathlib import Path
import json,sys,shutil,hashlib,zipfile
site=Path(sys.argv[1]);here=Path(__file__).parent
def one(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
engine=(site/'engine-v106.js').read_text()
a=engine.index('function rankedPosts(){');b=engine.index('\nfunction ',a+15)
engine=engine[:a]+(here.parent/'rank108'/'ranking108.js').read_text()+engine[b:]
engine=one(engine,'function reason82(p){const reasons=[];', "function reason82(p){const reasons=[];if(feedKinds108.get(p.id)==='meme')reasons.push('برای اینکه بین مطالب آموزشی کمی طنز و میم ببینی.');else if(feedKinds108.get(p.id)==='leisure')reasons.push('برای تنوع، محتوای داستانی، هنری یا سرگرمی انتخاب شده است.');")

engine=one(engine,'function settings(){', (here/'offline108.js').read_text()+'\nfunction settings(){')
engine=one(engine,'<button data-act="library82" class="secondary">مجموعه‌های من</button></div>\');$(\'#quality87\')','<button data-act="library82" class="secondary">مجموعه‌های من</button></div>\'+offlineSettings108());mountOffline108();$(\'#quality87\')')
engine=one(engine,"register('./sw-v106.js'","register('./sw-v108.js'")
engine=one(engine,"type:'prime106'","type:'prime108'")
(site/'engine-v108.js').write_text(engine)
html=(site/'index.html').read_text()
html=one(html,'content="10.6-web.1"','content="10.8-web.1"')
html=one(html,'./engine-v106.js','./engine-v108.js')
(site/'index.html').write_text(html)
shutil.copy2(here/'sw-v108.js',site/'sw-v108.js')
manifest=json.loads((site/'asset-manifest.json').read_text());m=json.loads((site/'bank-release.json').read_text())
manifest['version']=m['version']='10.8-web.1';manifest['entry_bytes']=(site/'index.html').stat().st_size
m['feedUpgrade108']={'qualityFirst':True,'freshFirst':True,'earlyMemeSlots':[4,12,22],'earlyLeisureSlots':[2,7,10,16,19,25],'inventoryAware':True,'noDuplicates':True,'localOnly':True,'mixedEveryFourth':True}
m['offline108']={'zip':True,'browserCache':True,'sizeFromActualArchive':True,'localLauncher':True}
(site/'asset-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,separators=(',',':')))
(site/'bank-release.json').write_text(json.dumps(m,ensure_ascii=False,separators=(',',':')))
items=[{'path':p.relative_to(site).as_posix(),'bytes':p.stat().st_size} for p in sorted(site.rglob('*')) if p.is_file() and p.name not in ('offline-v108.json','offline-files-v108.json')]
files={'version':'10.8-web.1','bytes':sum(x['bytes'] for x in items),'files':items}
(site/'offline-files-v108.json').write_text(json.dumps(files,separators=(',',':')))
meta={'version':'10.8-web.1','reels':m['reels'],'carousels':13,'zipBytes':0,'localPackage':True,'url':None}
(site/'offline-v108.json').write_text(json.dumps(meta,separators=(',',':')))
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
 meta.update(zipBytes=archive.stat().st_size,sha256=h.hexdigest(),localPackage=False,url='https://github.com/Haj-amirreza/Moj/releases/download/v10.8-offline/MOJ-Offline-v10.8.zip')
 (site/'offline-v108.json').write_text(json.dumps(meta,separators=(',',':')))
 print(json.dumps({**meta,'offlineFiles':len(items),'offlineBytes':files['bytes']}))
