#!/usr/bin/env python3
"""Lossless optimization of the supplied MOJ v9.2 offline HTML."""
import argparse, base64, collections, gzip, hashlib, json, pathlib, re
ap=argparse.ArgumentParser()
ap.add_argument('source',type=pathlib.Path)
ap.add_argument('out',type=pathlib.Path)
a=ap.parse_args(); out=a.out; out.mkdir(parents=True,exist_ok=True)
s=a.source.read_bytes()
source_hash=hashlib.sha256(s).hexdigest()
assert source_hash=='4edb4669464deaeb077ae7917c29b6a7e993616c7298a7c6f4b6bdc3e10608bc',source_hash
mime_ext={'image/webp':'webp','image/svg+xml':'svg','image/png':'png','image/gif':'gif','image/jpeg':'jpg','image/avif':'avif','audio/mpeg':'mp3','audio/ogg':'ogg','audio/flac':'flac','audio/mp4':'m4a','font/woff2':'woff2','font/ttf':'ttf'}
assets={}; refs={}; usage=collections.Counter(); manifest=[]
def save(raw,ext,kind):
    h=hashlib.sha256(raw).hexdigest()
    filename='media/'+h[:32]+'.'+ext
    p=out/filename;p.parent.mkdir(exist_ok=True)
    if filename not in assets:
        p.write_bytes(raw); assets[filename]={'sha256':h,'bytes':len(raw),'kind':kind}
    usage[kind]+=1
    return './'+filename
uri=re.compile(rb'^data:([\w.+/-]+);base64,([A-Za-z0-9+/=]+)$')
def datauri(b):
    m=uri.fullmatch(b);assert m, b[:100]
    mime=m[1].decode();return save(base64.b64decode(m[2],validate=True),mime_ext[mime],mime)
rx=re.compile(rb'<script([^>]*)>(.*?)</script\s*>',re.S|re.I)
blocks=list(rx.finditer(s)); assert len(blocks)==693,len(blocks)
for m in blocks:
    idm=re.search(rb'id="moj-asset-(\d+)"',m[1])
    if not idm:continue
    i=int(idm[1]);b=m[2];assert i not in refs
    if b.startswith(b'data:'):v=datauri(b)
    else:
        raw=base64.b64decode(b,validate=True)
        if i==683:
            assert len(raw)==4194304;v=save(raw,'bin','hdr16')
        elif raw[:2]==b'\x1f\x8b':
            glb=gzip.decompress(raw);assert glb[:4]==b'glTF';v=save(raw,'glbz','model/gzip')
        elif raw[:4]==b'glTF':v=save(raw,'glb','model/glb')
        elif raw[:4]==b'fLaC':v=save(raw,'flac','effect/flac')
        elif raw[:3]==b'ID3' or (raw[0]==255 and raw[1]&224==224):v=save(raw,'mp3','effect/mp3')
        elif raw[:4]==b'RIFF':v=save(raw,'wav','effect/wav')
        elif raw[:4]==b'OggS':v=save(raw,'ogg','effect/ogg')
        else: raise ValueError((i,raw[:20],len(raw)))
    refs[i]=v
assert len(refs)==688
# Direct URLs within data and CSS: only built-in media, never generated URL code.
def replace_uris(b):
    return re.sub(rb'data:([\w.+/-]+);base64,([A-Za-z0-9+/=]+)',lambda m:datauri(m.group()).encode(),b)
def walk(x):
    if isinstance(x,dict):
        if set(x)=={'__mojAsset'}:return refs[x['__mojAsset']]
        return {k:walk(v) for k,v in x.items()}
    if isinstance(x,list):return [walk(v) for v in x]
    if isinstance(x,str) and x.startswith('data:') and uri.fullmatch(x.encode()):return datauri(x.encode())
    return x
def once(s,old,new):
    assert s.count(old)==1, (old[:120],s.count(old))
    return s.replace(old,new,1)
parts=[];prev=0;jsn=0;data=None
for m in blocks:
    parts.append(replace_uris(s[prev:m.start()]));prev=m.end()
    if b'octet-stream' in m[1]:continue
    if b'id="data"' in m[1]:
        data=walk(json.loads(m[2]));assert len(data['posts'])==327
        # JSON in a separate JS file (defer, no extra fetch at runtime).
        payload=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
        (out/'data-v92.js').write_text('window.MOJ_WEB_DATA='+payload+';\n',encoding='utf-8')
        parts.append(b'<script defer src="./data-v92.js"></script>');continue
    jsn+=1
    body=m[2].decode()
    if jsn==2:
        body=once(body,"async function decode(id,b64){if(!b64.startsWith('H4sI'))return b64;","async function decode(id,b64){if(typeof b64!=='string')return b64;const external=b64.startsWith('./media/');if(!external&&!b64.startsWith('H4sI'))return b64;")
        body=once(body,"const packed=bytes64(b64);let bytes;","const packed=external?new Uint8Array(await fetch(b64).then(r=>{if(!r.ok)throw Error('Model fetch '+r.status);return r.arrayBuffer()})):bytes64(b64);if(external&&b64.endsWith('.glb'))return packed.buffer;let bytes;")
        marker=" const paint=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));"
        body=once(body,marker,marker+"""
 let hdrPending;async function loadHdr(){const h=DATA.hdr86;if(typeof h?.data!=='string'||!h.data.startsWith('./media/'))return;
 if(!hdrPending)hdrPending=fetch(h.data).then(r=>{if(!r.ok)throw Error('HDR fetch '+r.status);return r.arrayBuffer()}).then(b=>{h.data=b}).catch(e=>{hdrPending=null;console.warn('HDR unavailable',e)});
 await hdrPending;
 }
""")
        body=once(body,"let text;try{text=base.hasParsed?.(id)?b64:await decode(id,b64)}","let text;try{[text]=await Promise.all([base.hasParsed?.(id)?b64:decode(id,b64),loadHdr()])}")
        body=once(body,"decoded=await Promise.all(specs.map(async a=>({...a,b64:await decode(a.id,a.b64)})))","[decoded]=await Promise.all([Promise.all(specs.map(async a=>({...a,b64:await decode(a.id,a.b64)}))),loadHdr()])")
    if jsn==4:
        start=body.index('const lazyAssetCache=new Map();');end=body.index("const RETRO_ID=",start)
        body=body[:start]+"const DATA=window.MOJ_WEB_DATA;delete window.MOJ_WEB_DATA;"+body[end:]
        body=once(body,"const raw=bytes91(uri);let promise=fxContext.decodeAudioData(raw.buffer);","let promise=(uri.startsWith('./media/')?fetch(uri).then(r=>{if(!r.ok)throw Error('Effect fetch '+r.status);return r.arrayBuffer()}):Promise.resolve(bytes91(uri).buffer)).then(b=>fxContext.decodeAudioData(b));")
        body=once(body,"const raw=bytes91(DATA.sfx[cue.id]);buffer=await ac.decodeAudioData(raw.buffer);","const uri=DATA.sfx[cue.id],raw=uri.startsWith('./media/')?await fetch(uri).then(r=>{if(!r.ok)throw Error('Effect fetch '+r.status);return r.arrayBuffer()}):bytes91(uri).buffer;buffer=await ac.decodeAudioData(raw);")
        body=once(body,"if(data.length<6000000&&valid75())","if((model.originalBytes||data.length)<6000000&&valid75())")
        body=once(body,'async function T_(s){let e=Uint8Array.from(atob(s.b64),n=>n.charCodeAt(0)),','async function T_(s){let e=typeof s.b64==="string"&&s.b64.startsWith("./media/")?new Uint8Array(await fetch(s.b64).then(r=>{if(!r.ok)throw Error("Model fetch "+r.status);return r.arrayBuffer()})):Uint8Array.from(atob(s.b64),n=>n.charCodeAt(0)),')
    filename=f'engine-{jsn}.js';(out/filename).write_text(body,encoding='utf-8')
    parts.append(f'<script defer src="./{filename}"></script>'.encode())
parts.append(replace_uris(s[prev:])); html=b''.join(parts)
html=once(html,b"script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src blob: data:",b"script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' blob: data:; worker-src 'self' blob:")
# CSS separate cacheable file. Keep original order and all rules.
style=re.compile(rb'<style>(.*?)</style>',re.S); cssn=0
def splitcss(m):
    global cssn
    cssn+=1; name=f'styles-{cssn}.css';(out/name).write_bytes(m[1]);return f'<link rel="stylesheet" href="./{name}">'.encode()
html=style.sub(splitcss,html)
html=once(html,b'<title>',b'<meta name="application-version" content="9.2-web.1"><script defer src="./compat.js"></script><title>')
(out/'index.html').write_bytes(html)
(out/'.nojekyll').touch()
report={'source_sha256':source_hash,'source_bytes':len(s),'posts':len(data['posts']),'reels':sum(p['type']=='reel' for p in data['posts']),'scenes':sum(len(p['slides']) for p in data['posts']),'asset_refs':len(refs),'unique_assets':len(assets),'media_bytes':sum(x['bytes'] for x in assets.values()),'entry_bytes':len(html),'code_data_css_bytes':sum(p.stat().st_size for p in out.iterdir() if p.suffix in ('.js','.css','.html')),'usage':dict(usage),'assets':assets}
(out/'asset-manifest.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
print(json.dumps({k:v for k,v in report.items() if k!='assets'},indent=2))
