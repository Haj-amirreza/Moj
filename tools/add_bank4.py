#!/usr/bin/env python3
"""MOJ batch 4: append bank reels with explicit integrity/uniqueness checks."""
import json,sys,pathlib,shutil,hashlib
site=pathlib.Path(sys.argv[1]); patch=pathlib.Path(sys.argv[2]); data_path=site/'data-v95.js';engine_path=site/'engine-v95.js'
data=json.loads(data_path.read_text().removeprefix('window.MOJ_WEB_DATA=').strip().removesuffix(';'))
new=json.loads((patch/'posts.json').read_text());prev=json.loads((site/'bank-release.json').read_text())
assert len(data['posts'])==511 and len(prev['publishedBankIds'])==156
assert len(new['posts'])==50 and len(new['qa'])==50 and not new['fail']
assert not {p['id'] for p in data['posts']} & {p['id'] for p in new['posts']}
assert not {p['title'] for p in data['posts']} & {p['title'] for p in new['posts']}
assert not set(data['audio']) & set(new['audio'])
for name,a in new['assets'].items():
 f=patch/name;b=f.read_bytes();assert len(b)==a['bytes'] and hashlib.sha256(b).hexdigest()==a['sha256']
 target=site/name;target.parent.mkdir(exist_ok=True);shutil.copyfile(f,target)
for p,q in zip(new['posts'],new['qa']):
 assert p['id']==q['id'] and q['dualMonoExact'] and sum(s['durationMs'] for s in p['slides'])==q['durationMs']
 assert p['voice82']['key'] in new['audio'] and p['sources']
 assert len(p['slides'])==3 and all(s['h'] and s['p'] and s['visual93'] for s in p['slides'])
new_ids=[p['moj93']['bankId'] for p in new['posts'] if p['moj93']['bankId'] is not None]
new_fresh=[p['id'] for p in new['posts'] if p['moj93']['bankId'] is None]
assert len(new_ids)==45 and len(new_fresh)==5 and not set(new_ids)&set(prev['publishedBankIds'])
data['posts']=new['posts']+data['posts'];data['audio'].update(new['audio']);data['editorial96']={'base':'9.5.1','newReels':50,'bankReels':45,'freshDirectReels':5,'scenes':150,'narration':'scene level dual mono FLAC, narration without repeated headings','bankPending':113,'motion':'original semantic vector diagrams, clock and centered layout','sourceCheck':'curated links, public sources, original text/illustrations'}
payload=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
(site/'data-v96.js').write_text('window.MOJ_WEB_DATA='+payload+';\n',encoding='utf-8')
old_prefix=(patch/'v95-motion.js').read_text()+'\n'
e=engine_path.read_text();assert e.startswith(old_prefix),'motion prefix mismatch'
engine=(patch/'v96-motion.js').read_text()+'\n'+e[len(old_prefix):]
def replace_once(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
engine=replace_once(engine,"[topics[0],'سری سوم','سری دوم','بانک تلگرام'","[topics[0],'سری چهارم','سری سوم','سری دوم','بانک تلگرام'")
engine=replace_once(engine,"filter==='سری سوم'&&p.id.startsWith('moj95-')","filter==='سری چهارم'&&p.id.startsWith('moj96-')||filter==='سری سوم'&&p.id.startsWith('moj95-')")
engine=replace_once(engine,"if(['1','2','3'].includes(new URLSearchParams(location.search).get('bank'))){filter=({'2':'سری دوم','3':'سری سوم'})[new URLSearchParams(location.search).get('bank')]||'بانک تلگرام';setView('explore')}else setView('home');","if(['1','2','3','4'].includes(new URLSearchParams(location.search).get('bank'))){filter=({'2':'سری دوم','3':'سری سوم','4':'سری چهارم'})[new URLSearchParams(location.search).get('bank')]||'بانک تلگرام';setView('explore')}else setView('home');")
(site/'engine-v96.js').write_text(engine,encoding='utf-8')
h=(site/'index.html').read_text()
for old,newname in [('content="9.5-web.1"','content="9.6-web.1"'),('src="./data-v95.js"','src="./data-v96.js"'),('src="./engine-v95.js"','src="./engine-v96.js"')]:
 assert h.count(old)==1;h=h.replace(old,newname,1)
(site/'index.html').write_text(h);data_path.unlink();engine_path.unlink()
with (site/'styles-v93.css').open('a') as f:f.write('\n'+(patch/'v96-layout.css').read_text())
mf=json.loads((site/'asset-manifest.json').read_text());mf['assets'].update(new['assets']);mf['posts']=len(data['posts']);mf['reels']=sum(x['type']=='reel' for x in data['posts']);mf['scenes']=sum(len(p['slides']) for p in data['posts']);mf['media_bytes']=sum(x['bytes'] for x in mf['assets'].values());mf['unique_assets']=len(mf['assets']);mf['version']='9.6-web.1';(site/'asset-manifest.json').write_text(json.dumps(mf,ensure_ascii=False,indent=2))
assert mf['posts']==561 and mf['reels']==548 and mf['scenes']==1491
prev.update({'version':'9.6-web.1','publishedBankIds':prev['publishedBankIds']+new_ids,'freshIds':prev['freshIds']+new_fresh,'qa':prev['qa']+new['qa'],'totalPosts':mf['posts'],'reels':mf['reels'],'scenes':mf['scenes'],'latestBatch':{'bank':45,'fresh':5,'newScenes':150,'remainingBank':113}})
(site/'bank-release.json').write_text(json.dumps(prev,ensure_ascii=False,indent=2))
print('MOJ 9.6:',mf['posts'],'posts,',mf['reels'],'reels,',mf['scenes'],'scenes; cumulative bank',len(prev['publishedBankIds']),'fresh',len(prev['freshIds']))
