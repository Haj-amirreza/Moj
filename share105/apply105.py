import sys,json,re
from pathlib import Path
site=Path(sys.argv[1]);here=Path(__file__).parent
def one(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
engine=(site/'engine-v104.js').read_text()
engine=one(engine,"function captionText(p){",(here/'share105.js').read_text()+"\nfunction captionText(p){")
engine=one(engine,"case'share':exportPortrait();break;","case'share':shareReel105();break;")
engine=one(engine,'aria-label="اشتراک تصویر">'+chr(39)+'+icon('+chr(39)+'share'+chr(39)+')','aria-label="اشتراک ریلز">'+chr(39)+'+icon('+chr(39)+'share'+chr(39)+')')
engine=one(engine,"scene=active.card.querySelector('.scene'),text=captionText(p);","scene=active.card.querySelector('.scene'),text=shareCaption105(p);")
engine=one(engine,"text=captionText(p)+video74Credits(p);","text=shareCaption105(p)+video74Credits(p);")
engine=one(engine,"document.body.classList.toggle('reduced',cfg.reduce);if(new URLSearchParams(location.search).get('new')==='1')","document.body.classList.toggle('reduced',cfg.reduce);if(openShared105()){}else if(new URLSearchParams(location.search).get('new')==='1')")
engine=one(engine,"register('./sw-v104.js'","register('./sw-v105.js'")
engine=one(engine,"type:'prime104'","type:'prime105'")
(site/'engine-v105.js').write_text(engine)
html=(site/'index.html').read_text()
html=one(html,'content="10.4-web.1"','content="10.5-web.1"')
html=one(html,'./engine-v104.js','./engine-v105.js')
(site/'index.html').write_text(html)
sw=(site/'sw-v104.js').read_text().replace('moj-code-v104','moj-code-v105').replace('engine-v104.js','engine-v105.js').replace('prime104','prime105')
(site/'sw-v105.js').write_text(sw)
for file in ['asset-manifest.json','bank-release.json']:
 d=json.loads((site/file).read_text());d['version']='10.5-web.1'
 if file=='asset-manifest.json':d['entry_bytes']=(site/'index.html').stat().st_size
 else:d['directShare105']={'query':'reel','publicPostIds':True,'nativeShare':True,'copyLink':True,'localDraftsPublic':False}
 (site/file).write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
