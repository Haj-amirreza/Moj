#!/usr/bin/env python3
"""MOJ batch 7: append bank reels with explicit integrity/uniqueness checks."""
import json,sys,pathlib,shutil,hashlib
site=pathlib.Path(sys.argv[1]); patch=pathlib.Path(sys.argv[2]); data_path=site/'data-v98.js';engine_path=site/'engine-v98.js'
data=json.loads(data_path.read_text().removeprefix('window.MOJ_WEB_DATA=').strip().removesuffix(';'))
new=json.loads((patch/'posts.json').read_text());prev=json.loads((site/'bank-release.json').read_text())
assert len(data['posts'])==651 and len(prev['publishedBankIds'])==281
assert len(new['posts'])==40 and len(new['qa'])==40 and not new['fail']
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
assert len(new_ids)==33 and len(new_fresh)==7 and not set(new_ids)&set(prev['publishedBankIds'])
data['posts']=new['posts']+data['posts'];data['audio'].update(new['audio']);data['editorial99']={'base':'9.8.1','newReels':40,'bankReels':33,'freshDirectReels':2,'reserveReels':5,'scenes':120,'narration':'scene level dual mono FLAC, narration without repeated headings','bankPending':0,'motion':'original semantic vector diagrams, clock and centered layout','sourceCheck':'curated links, public sources, original text/illustrations'}
payload=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
(site/'data-v99.js').write_text('window.MOJ_WEB_DATA='+payload+';\n',encoding='utf-8')
old_prefix=(patch/'v98-motion.js').read_text()+'\n'
e=engine_path.read_text();assert e.startswith(old_prefix),'motion prefix mismatch'
engine=(patch/'v99-motion.js').read_text()+'\n'+e[len(old_prefix):]
def replace_once(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
engine=replace_once(engine,"[topics[0],'سری ششم','سری پنجم','سری چهارم','سری سوم','سری دوم','بانک تلگرام'","[topics[0],'سری هفتم','سری ششم','سری پنجم','سری چهارم','سری سوم','سری دوم','بانک تلگرام'")
engine=replace_once(engine,"filter==='سری ششم'&&p.id.startsWith('moj98-')","filter==='سری هفتم'&&p.id.startsWith('moj99-')||filter==='سری ششم'&&p.id.startsWith('moj98-')")
engine=replace_once(engine,"if(['1','2','3','4','5','6'].includes(new URLSearchParams(location.search).get('bank'))){filter=({'2':'سری دوم','3':'سری سوم','4':'سری چهارم','5':'سری پنجم','6':'سری ششم'})[new URLSearchParams(location.search).get('bank')]||'بانک تلگرام';setView('explore')}else setView('home');","if(['1','2','3','4','5','6','7'].includes(new URLSearchParams(location.search).get('bank'))){filter=({'2':'سری دوم','3':'سری سوم','4':'سری چهارم','5':'سری پنجم','6':'سری ششم','7':'سری هفتم'})[new URLSearchParams(location.search).get('bank')]||'بانک تلگرام';setView('explore')}else setView('home');")
(site/'engine-v99.js').write_text(engine,encoding='utf-8')
h=(site/'index.html').read_text()
for old,newname in [('content="9.8-web.1"','content="9.9-web.1"'),('src="./data-v98.js"','src="./data-v99.js"'),('src="./engine-v98.js"','src="./engine-v99.js"')]:
 assert h.count(old)==1;h=h.replace(old,newname,1)
(site/'index.html').write_text(h);data_path.unlink();engine_path.unlink()
mf=json.loads((site/'asset-manifest.json').read_text());mf['assets'].update(new['assets']);mf['posts']=len(data['posts']);mf['reels']=sum(x['type']=='reel' for x in data['posts']);mf['scenes']=sum(len(p['slides']) for p in data['posts']);mf['media_bytes']=sum(x['bytes'] for x in mf['assets'].values());mf['unique_assets']=len(mf['assets']);mf['version']='9.9-web.1';(site/'asset-manifest.json').write_text(json.dumps(mf,ensure_ascii=False,indent=2))
assert mf['posts']==691 and mf['reels']==678 and mf['scenes']==1881
prev.update({'version':'9.9-web.1','publishedBankIds':prev['publishedBankIds']+new_ids,'freshIds':prev['freshIds']+new_fresh,'qa':prev['qa']+new['qa'],'totalPosts':mf['posts'],'reels':mf['reels'],'scenes':mf['scenes'],'latestBatch':{'bank':33,'fresh':2,'reserve':5,'newScenes':120,'remainingBank':0}})
assert set(prev['publishedBankIds'])==set(range(1,315))
reserved=[x['moj93']['reserveId'] for x in new['posts'] if 'reserveId' in x['moj93']]
assert sorted(reserved)==[13,21,42,47,56]
prev['reservePublishedIds']=reserved
prev['selectedReviewed']=314
prev['selectedPending']=0
prev['directFreshCount']=len(prev['freshIds'])-len(reserved)
prev['reserveReview']={'total':62,'produced':5,'relatedDeferred':25,'heldForReview':32,'report':'bank-reserve-review.tsv'}
shutil.copyfile(patch/'studio/reserve-review.tsv',site/'bank-reserve-review.tsv')
(site/'bank-release.json').write_text(json.dumps(prev,ensure_ascii=False,indent=2))
print('MOJ 9.9:',mf['posts'],'posts,',mf['reels'],'reels,',mf['scenes'],'scenes; cumulative bank',len(prev['publishedBankIds']),'fresh',len(prev['freshIds']))
