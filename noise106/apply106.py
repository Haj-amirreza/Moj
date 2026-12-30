"""Rebuild site voice assets from the user's isolated synthetic speech only."""
from pathlib import Path
import concurrent.futures,hashlib,json,math,os,re,statistics,subprocess,sys,tempfile
os.environ['OPENBLAS_NUM_THREADS']='1'
os.environ['OMP_NUM_THREADS']='1'
import numpy as np
from clean106 import clean_voice
site=Path(sys.argv[1]);datafile=site/'data-v104.js'
raw=datafile.read_text();prefix='window.MOJ_WEB_DATA='
assert raw.startswith(prefix)
d=json.loads(raw[len(prefix):].strip().rstrip(';'))
manifest=json.loads((site/'asset-manifest.json').read_text())
m=json.loads((site/'bank-release.json').read_text())
# Only voice82-generated isolated narration. Never process other audio, songs, effects, recordings.
keys={p['voice82']['key']:p['voice82'].get('speaker85','') for p in d['posts'] if p.get('voice82',{}).get('synthetic') and p['voice82'].get('key') and d['audioMaster102'].get(p['voice82']['key'],{}).get('synth') and d['audio'].get(p['voice82']['key'],{}).get('synth82')}
def call(cmd,**kwargs):return subprocess.check_output(cmd,timeout=90,**kwargs)
def analyze(file):
 proc=subprocess.run(['ffmpeg','-hide_banner','-nostats','-loglevel','info','-threads','1','-i',str(file),'-vn','-af','ebur128=peak=true:dualmono=true:framelog=verbose','-f','null','-'],stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,text=True,timeout=90,check=True)
 summary=proc.stderr[proc.stderr.rindex('Integrated loudness:'):]
 i=float(re.search(r'I:\s*([-\d.]+) LUFS',summary).group(1));tp=float(re.search(r'Peak:\s*([-\d.]+) dBFS',summary).group(1));lra=float(re.search(r'LRA:\s*([-\d.]+) LU',summary).group(1))
 assert math.isfinite(i) and i>-55 and math.isfinite(tp)
 ceiling=min(1.122,10**((-3.0-tp)/20))
 gain=min(ceiling,max(.45,10**((-17.0-i)/20)))
 return {'i':round(i,1),'tp':round(tp,1),'lra':round(lra,1),'gain':round(gain,4),'max':round(ceiling,4),'synth':True}
def process(k):
 a=d['audio'][k]; speaker=keys[k];priority='مانا' in speaker or 'LJ Speech' in speaker
 url=a['url'];assert url.startswith('./media/') and (site/url).is_file()
 old=site/url
 info=json.loads(call(['ffprobe','-v','error','-select_streams','a:0','-show_entries','stream=sample_rate,channels','-of','json',str(old)]))['streams'][0]
 sr=int(info['sample_rate']);ch=int(info['channels'])
 if not 16000<=sr<=48000 or ch not in (1,2):return k,None,{'applied':False,'reason':'unsupported speech format'}
 x=np.frombuffer(call(['ffmpeg','-v','error','-threads','1','-i',str(old),'-f','f32le','-']),dtype='<f4').reshape(-1,ch)
 if ch==2 and np.max(np.abs(x[:,0]-x[:,1]))>.0001:return k,None,{'applied':False,'reason':'non-identical stereo preserved'}
 y,report=clean_voice(x[:,0].copy(),sr,priority)
 if not report['applied']:return k,None,report
 if not priority and (report.get('floor',-100)<-60 or report['quietReductionDb']<2.8):return k,None,dict(report,applied=False,reason='low residual noise; original preserved')
 # Retain original sample rate and source-effective 16-bit speech precision.
 # FLAC avoids another lossy encode. Dual mono remains dual mono.
 with tempfile.TemporaryDirectory(dir=site) as temp:
  fn=Path(temp)/'clean.flac';pcm=np.repeat(y[:,None],ch,axis=1).astype('<f4')
  subprocess.run(['ffmpeg','-v','error','-threads','1','-f','f32le','-ar',str(sr),'-ac',str(ch),'-i','-','-map_metadata','-1','-c:a','flac','-compression_level','5','-sample_fmt','s16','-bits_per_raw_sample','16',str(fn)],input=pcm.tobytes(),check=True,timeout=90)
  # Verify encoded sample count, actual channel equality, rate and mastered peak.
  v=np.frombuffer(call(['ffmpeg','-v','error','-threads','1','-i',str(fn),'-f','f32le','-']),dtype='<f4').reshape(-1,ch)
  assert len(v)==len(x) and np.max(np.abs(v-pcm))<.00004
  new=analyze(fn);before=d['audioMaster102'][k]
  if abs(new['i']-before['i'])>1.0 or new['tp']>-.1:return k,None,dict(report,applied=False,reason='loudness/headroom guard')
  b=fn.read_bytes();sha=hashlib.sha256(b).hexdigest();rel='media/'+sha[:30]+'.flac';out=site/rel
  out.write_bytes(b)
  return k,(rel,sha,len(b),new),dict(report,speaker=speaker,oldBytes=old.stat().st_size,newBytes=len(b),sampleRate=sr,channels=ch,integratedDelta=round(new['i']-before['i'],2))
results={};modified=0;added=0
workers=min(4,max(2,os.cpu_count() or 2))
with concurrent.futures.ThreadPoolExecutor(workers) as pool:
 for k,r,st in pool.map(process,sorted(keys,key=lambda k:(not ('مانا' in keys[k] or 'LJ Speech' in keys[k]),k))):
  results[k]=st
  if not r:continue
  rel,sha,size,new=r
  if manifest['media_bytes']+added+size>900_000_000 and not st.get('priority'):
   (site/rel).unlink(missing_ok=True)
   results[k]=dict(st,applied=False,reason='asset budget; original retained')
   continue
  d['audio'][k]['noise106']={'quietReductionDb':st['quietReductionDb'],'activeLossDb':st['activeLossDb'],'originalUrl':d['audio'][k]['url']}
  d['audio'][k]['url']='./'+rel;d['audio'][k]['file']=Path(rel).name
  d['audioMaster102'][k]=dict(new,clean106=True)
  manifest['assets'][rel]={'sha256':sha,'bytes':size,'kind':'audio/flac'}
  modified+=1;added+=size
  if modified%100==0:print('voice106 processed',modified,flush=True)
rows=[v for v in results.values() if v['applied']]
priorityRows=[v for v in rows if v.get('priority')]
assert modified>=1 and priorityRows
summary={'checked':len(keys),'cleaned':modified,'priorityCleaned':len(priorityRows),'manaCleaned':sum('مانا' in r.get('speaker','') for r in rows),'unmodified':len(keys)-modified,'medianQuietReductionDb':round(statistics.median(r['quietReductionDb'] for r in rows),2),'priorityMedianQuietReductionDb':round(statistics.median(r['quietReductionDb'] for r in priorityRows),2),'maxActiveSpeechLossDb':round(max(r['activeLossDb'] for r in rows),2),'minWaveformCorrelation':min(r['correlation'] for r in rows),'sameSampleCount':True,'musicAndEffectsUntouched':True,'newBytes':added,'originalsRetained':True,'measure':'low-energy frame attenuation, not human listening score'}
# Untouched originals remain available to older cached builds. No media file is deleted.
manifest['unique_assets']=len(manifest['assets']);manifest['media_bytes']=sum(x['bytes'] for x in manifest['assets'].values())
assert manifest['media_bytes']<950_000_000,manifest['media_bytes']
d['noise106Report']=summary
(site/'data-v106.js').write_text(prefix+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';')
engine=(site/'engine-v105.js').read_text()
# Offline-cleaned audio already has measured peaks; avoid increasing consonant harshness with runtime EQ.
old="const enhanced=cfg.clarity102!==false&&!!DATA.audioMaster102?.[key]?.synth;"
assert engine.count(old)==1
engine=engine.replace(old,"const enhanced=cfg.clarity102!==false&&!!DATA.audioMaster102?.[key]?.synth&&!DATA.audioMaster102?.[key]?.clean106;")
engine=engine.replace("register('./sw-v105.js'","register('./sw-v106.js'").replace("type:'prime105'","type:'prime106'")
(site/'engine-v106.js').write_text(engine)
html=(site/'index.html').read_text().replace('content="10.5-web.1"','content="10.6-web.1"').replace('./engine-v105.js','./engine-v106.js').replace('./data-v104.js','./data-v106.js')
(site/'index.html').write_text(html)
sw=(site/'sw-v105.js').read_text().replace('moj-code-v105','moj-code-v106').replace('engine-v105.js','engine-v106.js').replace('data-v104.js','data-v106.js').replace('prime105','prime106')
(site/'sw-v106.js').write_text(sw)
manifest['version']=m['version']='10.6-web.1';manifest['entry_bytes']=(site/'index.html').stat().st_size;m['noise106']=summary
(site/'asset-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,separators=(',',':')))
(site/'bank-release.json').write_text(json.dumps(m,ensure_ascii=False,separators=(',',':')))
(site/'noise-audit-v106.json').write_text(json.dumps({'summary':summary,'tracks':results},ensure_ascii=False,separators=(',',':')))
print(json.dumps(summary,ensure_ascii=False))
# Reuse exactly the processed bytes for independent WebKit QA.
if len(sys.argv)>2:
 import tarfile
 with tarfile.open(sys.argv[2],'w') as archive:
  for name in ['data-v106.js','engine-v106.js','sw-v106.js','index.html','asset-manifest.json','bank-release.json','noise-audit-v106.json']:
   archive.add(site/name,arcname=name)
  for k,r in results.items():
   if r['applied']:
    rel=d['audio'][k]['url'][2:]
    archive.add(site/rel,arcname=rel)
