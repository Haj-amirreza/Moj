from pathlib import Path
import concurrent.futures, json, math, os, re, statistics, subprocess, sys
site=Path(sys.argv[1]); src=site/'data-v99.js'
raw=src.read_text(); assert raw.startswith('window.MOJ_WEB_DATA=')
d=json.loads(raw[len('window.MOJ_WEB_DATA='):].strip().rstrip(';'))
keys={k for p in d['posts'] for k in (p.get('voice82',{}).get('key'),p.get('narration59'),'hafez-voice' if p.get('voicePoem') else None) if k}
if len(sys.argv)>2:
 cache=Path(sys.argv[2]);out=json.loads((cache/'audio-master-v102.json').read_text());stats=json.loads((cache/'audio-quality-v102.json').read_text())
 assert set(out)|set(stats['unmeasured'])==keys and stats['requested']==len(keys)
 d['audioMaster102']=out
 src.write_text('window.MOJ_WEB_DATA='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';')
 (site/'audio-quality-v102.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2))
 (site/'audio-master-v102.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
 print('Reused exact build measurements:',json.dumps(stats,ensure_ascii=False))
 sys.exit(0)
def measure(k):
 a=d['audio'].get(k)
 if not a or not a.get('url','').startswith('./media/'):return (k,None,'not local')
 f=site/a['url']
 if not f.is_file():return (k,None,'missing')
 proc=subprocess.run(['ffmpeg','-hide_banner','-nostats','-loglevel','info','-threads','1','-i',str(f),'-vn','-af','ebur128=peak=true:dualmono=true:framelog=verbose','-f','null','-'],stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,text=True,timeout=60)
 t=proc.stderr
 try:
  summary=t[t.rindex('Integrated loudness:'):]
  i=float(re.search(r'I:\s*([-\d.]+) LUFS',summary).group(1));tp=float(re.search(r'Peak:\s*([-\d.]+) dBFS',summary).group(1));lra=float(re.search(r'LRA:\s*([-\d.]+) LU',summary).group(1))
  assert proc.returncode==0 and math.isfinite(i) and i>-55 and math.isfinite(tp)
  # modest correction, 3 dB true-peak headroom for speech presence EQ and mix
  ceiling=min(1.122,10**((-3.0-tp)/20))
  gain=min(ceiling,max(.45,10**((-17.0-i)/20)))
  return k,{'i':round(i,1),'tp':round(tp,1),'lra':round(lra,1),'gain':round(gain,4),'max':round(ceiling,4),'synth':bool(a.get('synth82'))},None
 except Exception:return (k,None,'unmeasurable')
workers=min(6, max(2,os.cpu_count() or 2))
out={};fail={}
with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
 for k,r,e in pool.map(measure,sorted(keys)):
  if r is not None:out[k]=r
  else:fail[k]=e
stats={'measured':len(out),'requested':len(keys),'unmeasured':fail,'targetLufs':-17,'truePeakHeadroomDb':-3,'originalFilesPreserved':True}
before=[v['i'] for v in out.values()]; after=[v['i']+20*math.log10(v['gain']) for v in out.values()]
if before:
 stats.update(beforeMedianLufs=round(statistics.median(before),2),afterPredictedMedianLufs=round(statistics.median(after),2),beforeLufsStdDev=round(statistics.pstdev(before),2),afterPredictedLufsStdDev=round(statistics.pstdev(after),2))
assert len(out)>=len(keys)*.95,(stats)
assert all(v['tp']+20*math.log10(v['gain'])<=-2.95 for v in out.values())
d['audioMaster102']=out
src.write_text('window.MOJ_WEB_DATA='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';')
(site/'audio-quality-v102.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2))
(site/'audio-master-v102.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print(json.dumps(stats,ensure_ascii=False))
