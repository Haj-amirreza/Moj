from pathlib import Path
import base64,hashlib,gzip,json,sys,shutil,re
site=Path(sys.argv[1]);here=Path(__file__).parent
def one(s,a,b):
 assert s.count(a)==1,(a[:120],s.count(a))
 return s.replace(a,b,1)
# Preserve original source data; externalize only exact inline bytes and source-modal scripts.
raw=(site/'data-v101.js').read_text();d=json.loads(raw.removeprefix('window.MOJ_WEB_DATA=').strip().rstrip(';'))
manifest=json.loads((site/'asset-manifest.json').read_text());moved={};scripts={};root=site/'lazy-v104';root.mkdir(exist_ok=True)
(site/'media').mkdir(exist_ok=True)
for k,v in list(d['sfx'].items()):
 if v.startswith('./media/'):continue
 try:b=base64.b64decode(v,validate=True)
 except Exception:continue
 if not b.startswith(b'fLaC') or base64.b64encode(b).decode()!=v:continue
 digest=hashlib.sha256(b).hexdigest();path='media/'+digest[:30]+'.flac'
 target=site/path
 if target.exists():assert target.read_bytes()==b
 else:target.write_bytes(b)
 manifest['assets'][path]={'sha256':digest,'bytes':len(b),'kind':'effect/flac'}
 d['sfx'][k]='./'+path;moved[k]=v
group={};n=0;originalScripts={}
def writeGroup(g,i):
 name='lazy-v104/scripts-%02d.json'%i;(site/name).write_text(json.dumps(g,ensure_ascii=False,separators=(',',':')))
 for k in g:scripts[k]=name
for p in d['posts']:
 if p.get('voice82',{}).get('script85') is not None:
  originalScripts[p['id']]=p['voice82'].pop('script85');group[p['id']]=originalScripts[p['id']]
  if len(group)>=24:writeGroup(group,n);group={};n+=1
if group:writeGroup(group,n)
# Keep individual Open Peeps vectors exact; avoid requesting the other eleven when one actor is shown.
peeps=json.loads((site/d['lazy101']['files']['peeps']).read_text());peepPaths={}
for key,value in peeps.items():
 name='lazy-v104/peep-'+hashlib.sha256(key.encode()).hexdigest()[:14]+'.json'
 (site/name).write_text(json.dumps(value,ensure_ascii=False,separators=(',',':')))
 assert json.loads((site/name).read_text())==value;peepPaths[key]=name
d['lazy104']={'scripts':scripts,'peeps':peepPaths}

new='window.MOJ_WEB_DATA='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';'
(site/'data-v104.js').write_text(new)
# Round-trip source scripts and effects exactly; no lossy transcoding.
for k,v in moved.items():assert base64.b64encode((site/d['sfx'][k]).read_bytes()).decode()==v;d['sfx'][k]=v
cache={}
for p in d['posts']:
 if p['id'] in scripts:
  name=scripts[p['id']]
  if name not in cache:cache[name]=json.loads((site/name).read_text())
  p['voice82']['script85']=cache[name][p['id']]
del d['lazy104']
assert d==json.loads(raw.removeprefix('window.MOJ_WEB_DATA=').strip().rstrip(';'))
# Exact code extraction; retain original vendor sources and licenses.
engine=(site/'engine-v103.js').read_text();oldEngine=engine
gameStart=engine.index('(()=>{var Ka="169";');gameEnd=engine.index('/* Original continuous motion scenes.',gameStart)
game=engine[gameStart:gameEnd];assert 'window.MojGame58={mount:' in game
(site/'game-v104.js').write_text(game);engine=engine[:gameStart]+engine[gameEnd:]
combined=(site/'engine-1.js').read_text()
split=combined.index('\n\n!function(t,e){')
anime=combined[:split];exporter=combined[split:];assert 'htmlToImage=' in exporter and 'anime.js' in anime
(site/'anime-v104.js').write_text(anime);(site/'export-v104.js').write_text(exporter)
shutil.copy2(site/'engine-2.js',site/'models-v104.js');shutil.copy2(site/'engine-3.js',site/'lottie-v104.js')
engine=one(engine,"const DATA=window.MOJ_WEB_DATA;delete window.MOJ_WEB_DATA;","const DATA=window.MOJ_WEB_DATA;delete window.MOJ_WEB_DATA;\n"+(here/'runtime104.js').read_text())
engine=one(engine,"if(peepPosts101.has(p.id)&&!load101Done.has('peeps'))items.push(['peeps',lazy.files.peeps,x=>{DATA.peeps=x}]);","if(peepPosts101.has(p.id)){const ids=new Set();for(const s of p.slides){for(const id of [s.peep,s.peep56,...(s.cutoutActors||[]),...(s.cine58?.studio62?.actors||[])])if(id)ids.add(id);if(s.cine58?.special63?.kind==='hybrid'){ids.add('peep-standing-19');ids.add('peep-standing-16')}}for(const id of ids){const path=DATA.lazy104.peeps[id];if(path&&!load101Done.has('peep:'+id))items.push(['peep:'+id,path,x=>{DATA.peeps[id]=x}])}}")
engine=one(engine,"const p=playlist[i],needs=required101(p);\n if(!needs.length)","const p=playlist[i],needs=required101(p);\n if(!needs.length&&!engineNeeds104(p).length)")
engine=one(engine,"prepare101(p).then(()=>{if(token!==activateToken101","preparePost104(p).then(()=>{if(token!==activateToken101")
engine=one(engine,"try{await prepare101(p)}catch{return}if(!valid75())return;const pl=","try{await prepare101(p);if(engineNeeds104(p).length){if(!fasterConnection101()||!unlocked||audio.paused||audio.readyState<3||audio.networkState===2)return;await prepareEngines104(p,true)}}catch{return}if(!valid75())return;const pl=")
engine=one(engine,"performance.mark('moj-first-content')","performance.mark('moj-first-content');warmCache104()")
engine=one(engine,"&&(navigator.deviceMemory??4)>=4){const model=DATA.models[pl.model];","&&hasLibrary104('models')&&(navigator.deviceMemory??4)>=4){const model=DATA.models[pl.model];")
# Settings may switch from dedicated art into legacy/model visual; prepare those engines before re-render.
old="if(active){renderScene(active.card,active.post,true);updateUI(active.card,active.post)}"
assert engine.count(old)>=2
# only the two settings callbacks have the exact sequence in this version
engine=engine.replace(old,"if(active)rebuildActive104()")
# Lazily retain exact transcript shown under the source dialog.
engine=one(engine,"+(p.voice82.script85||[]).map(esc).join('<br><br>')","+(p.voice82.script85||[]).map(esc).join('<br><br>')") # no-op verification
a=engine.index('function source(){');b=engine.index('\nfunction ',a+15);source=engine[a:b];assert source.rstrip().endswith('}') 
source=source.rstrip()[:-1]+""";hookSpeech104(p);const credit=document.createElement('p');credit.className='credit';credit.innerHTML='<a href="./credits-v104.txt" target="_blank" rel="noopener">مجوزها و منابع کامل پروژه</a>';dialog.querySelector('.modal-body')?.append(credit)}\n""";engine=engine[:a]+source+engine[b:]
# Heart asset and export library load only when requested.
engine=one(engine,"function readyHeartEffect(node){if(cfg.reduce||!DATA.motionbank.heart||typeof lottie==='undefined')return;","function readyHeartEffect(node){if(cfg.reduce||!DATA.motionbank.heart)return;if(typeof lottie==='undefined'){loadModule104('lottie',true).then(()=>{if(node.isConnected)readyHeartEffect(node)}).catch(()=>{});return;}")
engine=one(engine,"try{await document.fonts.ready;if(frozen)await frozen.decode();","try{await loadModule104('export');await document.fonts.ready;if(frozen)await frozen.decode();")
# First export snapshot will have dependency ready, before any pixels are converted.
engine=one(engine,"async function video74Export(range,fps){\n if(video74Job||!active||pendingShare)return;","async function video74Export(range,fps){\n if(video74Job||!active||pendingShare)return;try{await loadModule104('export')}catch{notify('بارگذاری ابزار خروجی کامل نشد؛ دوباره تلاش کن');return}if(video74Job||!active||pendingShare)return;")
(site/'engine-v104.js').write_text(engine)
html=(site/'index.html').read_text();html=one(html,'content="10.3-web.1"','content="10.4-web.1"');html=one(html,'./data-v101.js','./data-v104.js');html=one(html,'./engine-v103.js','./engine-v104.js')
for f in ['engine-1.js','engine-2.js','engine-3.js']:html=one(html,'<script defer src="./'+f+'"></script>','')
# Move trailing license comments off critical HTML while retaining their exact text.
body,sep,credits=html.partition('</html>');assert sep and credits.strip()
(site/'credits-v104.txt').write_text(credits);html=body+sep
(site/'index.html').write_text(html);shutil.copy2(here/'sw-v104.js',site/'sw-v104.js')
manifest['version']='10.4-web.1';manifest['entry_bytes']=(site/'index.html').stat().st_size;manifest['unique_assets']=len(manifest['assets']);manifest['media_bytes']=sum(x['bytes'] for x in manifest['assets'].values())
(site/'asset-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,separators=(',',':')))
report={'oldDataGzip':len(gzip.compress(raw.encode(),mtime=0)),'newDataGzip':len(gzip.compress(new.encode(),mtime=0)),'oldInitialScriptsGzip':sum(len(gzip.compress((site/f).read_bytes(),mtime=0)) for f in ['engine-v103.js','engine-1.js','engine-2.js','engine-3.js','data-v101.js']),'newInitialScriptsGzip':sum(len(gzip.compress((site/f).read_bytes(),mtime=0)) for f in ['engine-v104.js','data-v104.js']),'externalEffects':len(moved),'lazySpeechScripts':len(scripts),'deferredLibraries':5,'individualPeepVectors':len(peepPaths),'exactDataRoundtrip':True,'mediaReencoded':False}
(site/'performance-v104.json').write_text(json.dumps(report,indent=2))
m=json.loads((site/'bank-release.json').read_text());m['version']='10.4-web.1';m['speedUpgrade104']=report;(site/'bank-release.json').write_text(json.dumps(m,ensure_ascii=False,separators=(',',':')))
print(json.dumps(report))
