#!/usr/bin/env python3
"""MOJ batch 2: cumulative add-only, verify all bytes of new audio."""
import json,sys,pathlib,shutil,hashlib
site=pathlib.Path(sys.argv[1]); patch=pathlib.Path(sys.argv[2]); data_path=site/'data-v93.js';engine_path=site/'engine-v93.js'
data=json.loads(data_path.read_text().removeprefix('window.MOJ_WEB_DATA=').strip().removesuffix(';'))
new=json.loads((patch/'posts.json').read_text());prev=json.loads((site/'bank-release.json').read_text())
assert len(data['posts'])==396 and len(prev['publishedBankIds'])==49
assert len(new['posts'])==65 and len(new['qa'])==65 and not new['fail']
assert not {p['id'] for p in data['posts']} & {p['id'] for p in new['posts']}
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
assert len(new_ids)==60 and len(new_fresh)==5 and not set(new_ids)&set(prev['publishedBankIds'])
data['posts']=new['posts']+data['posts'];data['audio'].update(new['audio']);data['editorial94']={'base':'9.3.1','newReels':65,'bankReels':60,'freshDirectReels':5,'scenes':195,'narration':'scene level dual mono FLAC','bankPending':205,'motion':'semantic vectors; existing clock and centered layout','sourceCheck':'curated links; public sources; original text/illustrations'}
payload=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
(site/'data-v94.js').write_text('window.MOJ_WEB_DATA='+payload+';\n',encoding='utf-8')
old_prefix=(patch/'v93-motion.js').read_text()+'\n'
e=engine_path.read_text();assert e.startswith(old_prefix),'motion prefix mismatch'
engine=(patch/'v94-motion.js').read_text()+'\n'+e[len(old_prefix):]
def replace_once(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
engine=replace_once(engine,"[topics[0],'بانک تلگرام','دارای گوینده'","[topics[0],'سری دوم','بانک تلگرام','دارای گوینده'")
engine=replace_once(engine,"filter==='بانک تلگرام'&&!!p.moj93","filter==='سری دوم'&&p.id.startsWith('moj94-')||filter==='بانک تلگرام'&&!!p.moj93")
engine=replace_once(engine,"if(new URLSearchParams(location.search).get('bank')==='1'){filter='بانک تلگرام';setView('explore')}else setView('home');","if(['1','2'].includes(new URLSearchParams(location.search).get('bank'))){filter=new URLSearchParams(location.search).get('bank')==='2'?'سری دوم':'بانک تلگرام';setView('explore')}else setView('home');")
(site/'engine-v94.js').write_text(engine,encoding='utf-8')
h=(site/'index.html').read_text()
for old,newname in [('content="9.3-web.1"','content="9.4-web.1"'),('src="./data-v93.js"','src="./data-v94.js"'),('src="./engine-v93.js"','src="./engine-v94.js"')]:
 assert h.count(old)==1;h=h.replace(old,newname,1)
(site/'index.html').write_text(h);data_path.unlink();engine_path.unlink()
mf=json.loads((site/'asset-manifest.json').read_text());mf['assets'].update(new['assets']);mf['posts']=len(data['posts']);mf['reels']=sum(x['type']=='reel' for x in data['posts']);mf['scenes']=sum(len(p['slides']) for p in data['posts']);mf['media_bytes']=sum(x['bytes'] for x in mf['assets'].values());mf['unique_assets']=len(mf['assets']);mf['version']='9.4-web.1';(site/'asset-manifest.json').write_text(json.dumps(mf,ensure_ascii=False,indent=2))
assert mf['posts']==461 and mf['reels']==448 and mf['scenes']==1191
prev.update({'version':'9.4-web.1','publishedBankIds':prev['publishedBankIds']+new_ids,'freshIds':prev['freshIds']+new_fresh,'qa':prev['qa']+new['qa'],'totalPosts':mf['posts'],'reels':mf['reels'],'scenes':mf['scenes'],'latestBatch':{'bank':60,'fresh':5,'newScenes':195,'remainingBank':205}})
(site/'bank-release.json').write_text(json.dumps(prev,ensure_ascii=False,indent=2))
print('MOJ 9.4:',mf['posts'],'posts,',mf['reels'],'reels,',mf['scenes'],'scenes; cumulative bank',len(prev['publishedBankIds']),'fresh',len(prev['freshIds']))
