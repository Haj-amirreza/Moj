from pathlib import Path
import json,sys,hashlib,gzip
site=Path(sys.argv[1])
src=site/'data-v99.js'
raw=src.read_text(); assert raw.startswith('window.MOJ_WEB_DATA=')
original=json.loads(raw[len('window.MOJ_WEB_DATA='):].strip().rstrip(';'))
d=json.loads(json.dumps(original));base=site/'lazy-v101';base.mkdir(exist_ok=True)
def write(name,obj):
 p=base/name;p.parent.mkdir(parents=True,exist_ok=True)
 p.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')))
 return str(p.relative_to(site))
lazy={'files':{},'voices':{},'comments':{},'exampleCounts':{},'peepPosts':[]}
def count(a):return sum(1+count(x.get('children',[])) for x in a)
for key in ('map','globe'):
 lazy['files'][key]=write(key+'.json',d['visual81Geo'].pop(key))
lazy['files']['peeps']=write('peeps.json',d['peeps']);d['peeps']={}
for key,track in d['voice88']['tracks'].items():
 lazy['voices'][key]=write('voice/'+hashlib.sha256(key.encode()).hexdigest()[:20]+'.json',track)
d['voice88']['tracks']={}
for key,rows in d['exampleComments76'].items():
 lazy['comments'][key]=write('comments/'+hashlib.sha256(key.encode()).hexdigest()[:20]+'.json',rows)
 lazy['exampleCounts'][key]=count(rows)
d['exampleComments76']={}
for p in d['posts']:
 if any(s.get('peep') or s.get('peep56') or s.get('cutoutActors') or s.get('cine58',{}).get('studio62') or s.get('cine58',{}).get('special63',{}).get('kind')=='hybrid' for s in p['slides']):lazy['peepPosts'].append(p['id'])
d['lazy101']=lazy
new='window.MOJ_WEB_DATA='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';'
(site/'data-v101.js').write_text(new)
# Independently reassemble all deferred data from exact published chunks.
def read(name):return json.loads((site/name).read_text())
d['peeps']=read(lazy['files']['peeps'])
for key in ('map','globe'):d['visual81Geo'][key]=read(lazy['files'][key])
for key,name in lazy['voices'].items():d['voice88']['tracks'][key]=read(name)
for key,name in lazy['comments'].items():d['exampleComments76'][key]=read(name)
del d['lazy101']
assert d==original,'deferred data must reassemble byte-equivalent JSON values'
report={'beforeBytes':len(raw.encode()),'afterBytes':len(new.encode()),'beforeGzip':len(gzip.compress(raw.encode(),mtime=0)),'afterGzip':len(gzip.compress(new.encode(),mtime=0)),'deferredFiles':len(list(base.rglob('*.json'))),'losslessDataRoundtrip':True,'posts':len(d['posts'])}
(site/'performance-v101.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report))
