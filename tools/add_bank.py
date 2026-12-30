#!/usr/bin/env python3
"""Apply a versioned, validated MOJ bank release to the 9.2.1 site."""
import json,sys,pathlib,shutil,hashlib
site=pathlib.Path(sys.argv[1]); patch=pathlib.Path(sys.argv[2])
dpath=site/'data-v92.js'; epath=site/'engine-4.js'
def read_data(path): return json.loads(path.read_text().removeprefix('window.MOJ_WEB_DATA=').strip().removesuffix(';'))
data=read_data(dpath);new=json.loads((patch/'posts.json').read_text())
assert len(data['posts'])==327 and sum(len(p['slides']) for p in data['posts'])==789
assert len(new['posts'])==69 and not new['fail'] and len(new['qa'])==69
assert not {p['id'] for p in data['posts']} & {p['id'] for p in new['posts']}
assert not set(data['audio']) & set(new['audio'])
for name,a in new['assets'].items():
 f=patch/name; b=f.read_bytes();assert len(b)==a['bytes'] and hashlib.sha256(b).hexdigest()==a['sha256']
 target=site/name;target.parent.mkdir(exist_ok=True);shutil.copyfile(f,target)
for p,q in zip(new['posts'],new['qa']):
 assert p['id']==q['id'] and q['dualMonoExact'] and sum(s['durationMs'] for s in p['slides'])==q['durationMs']
 assert p['voice82']['key'] in new['audio'] and p['sources']
 assert len(p['slides'])==3 and all(s['h'] and s['p'] and s['visual93'] for s in p['slides'])
data['posts']=new['posts']+data['posts'];data['audio'].update(new['audio'])
data['editorial93']={'base':'9.2.1','newReels':69,'bankReels':49,'freshDirectReels':20,'scenes':207,'narration':'scene level dual mono FLAC','bankPending':265,'motion':'semantic vectors; existing clock and UI','sourceCheck':'curated links; public sources; original text/illustrations'}
payload=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
(site/'data-v93.js').write_text('window.MOJ_WEB_DATA='+payload+';\n',encoding='utf-8')
def once(s,old,new):
 assert s.count(old)==1,(old[:90],s.count(old))
 return s.replace(old,new,1)
e=epath.read_text();e=(patch/'v93-motion.js').read_text()+'\n'+e
assert e.count('slide.cinema81||slide.visual81||window.hasQuality86?.(p.id)')==2
e=e.replace('slide.cinema81||slide.visual81||window.hasQuality86?.(p.id)','slide.visual93||slide.cinema81||slide.visual81||window.hasQuality86?.(p.id)')
e=once(e,'if(animate)landscape87(e,p,i,st(p).ms);return e}', 'mount93(e,p,slide,i);frame93(e,st(p).ms,true);if(animate)landscape87(e,p,i,st(p).ms);return e}')
e=once(e,'function visual79Frame(e,ms,force=false){','function visual79Frame(e,ms,force=false){frame93(e,ms,force);')
e=once(e,'if(e?._v86||e?._v81||e?._c81)return;', 'if(e?._v93||e?._v86||e?._v81||e?._c81)return;')
e=once(e,'if(!cfg.classic&&(e._v86||e._v81||e._c81))','if(!cfg.classic&&(e._v93||e._v86||e._v81||e._c81))')
e=once(e,'function cover56(p,pl){','function cover56(p,pl){if(p.moj93)return svg93(p,p.slides[0],0,true);')
e=once(e,"[topics[0],'دارای گوینده'","[topics[0],'بانک تلگرام','دارای گوینده'")
e=once(e,"filter==='همه'||p.topic===filter","filter==='همه'||filter==='بانک تلگرام'&&!!p.moj93||p.topic===filter")
e=once(e,"document.body.classList.toggle('reduced',cfg.reduce);setView('home');","document.body.classList.toggle('reduced',cfg.reduce);if(new URLSearchParams(location.search).get('bank')==='1'){filter='بانک تلگرام';setView('explore')}else setView('home');")
(site/'engine-v93.js').write_text(e,encoding='utf-8')
shutil.copy(patch/'v93-motion.css',site/'styles-v93.css')
h=(site/'index.html').read_text();h=once(h,'content="9.2-web.1"','content="9.3-web.1"');h=once(h,'src="./data-v92.js"','src="./data-v93.js"');h=once(h,'src="./engine-4.js"','src="./engine-v93.js"');h=once(h,'</head>','<link rel="stylesheet" href="./styles-v93.css"></head>')
(site/'index.html').write_text(h)
# Keep old release intact in GitHub; old duplicate scripts not needed in live artifact.
dpath.unlink();epath.unlink()
mf=json.loads((site/'asset-manifest.json').read_text());mf['assets'].update(new['assets']);mf['posts']=len(data['posts']);mf['reels']=sum(x['type']=='reel' for x in data['posts']);mf['scenes']=sum(len(p['slides']) for p in data['posts']);mf['media_bytes']=sum(x['bytes'] for x in mf['assets'].values());mf['unique_assets']=len(mf['assets']);mf['version']='9.3-web.1'
(site/'asset-manifest.json').write_text(json.dumps(mf,ensure_ascii=False,indent=2))
(site/'bank-release.json').write_text(json.dumps({'version':'9.3-web.1','publishedBankIds':[p['moj93']['bankId'] for p in new['posts'] if p['moj93']['bankId'] is not None],'freshIds':[p['id'] for p in new['posts'] if p['moj93']['bankId'] is None],'qa':new['qa'],'originalPosts':327,'totalPosts':mf['posts'],'reels':mf['reels'],'scenes':mf['scenes']},ensure_ascii=False,indent=2))
assert mf['posts']==396 and mf['reels']==383 and mf['scenes']==996
print('MOJ 9.3:',mf['posts'],'posts,',mf['reels'],'reels,',mf['scenes'],'scenes,',len(new['assets']),'new sample-identical dual-mono tracks')
