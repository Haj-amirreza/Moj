from pathlib import Path
import json,sys
site=Path(sys.argv[1]);here=Path(__file__).parent
def one(s,a,b):
 assert s.count(a)==1,(a[:100],s.count(a))
 return s.replace(a,b,1)
engine=(site/'engine-v102.js').read_text();a=engine.index('function rankedPosts(){');b=engine.index('\nfunction ',a+15)
engine=engine[:a]+(here/'ranking103.js').read_text()+engine[b:]
engine=one(engine,"function reason82(p){const reasons=[];","function reason82(p){const reasons=[];if(rankReasons103.get(p.id)==='mix')reasons.push('برای تنوع، از میان موضوع‌ها و سبک‌های دیگر انتخاب شده است.');else if(rankReasons103.get(p.id)==='quality'&&qualityScore103(p)>=60)reasons.push('نریشن، ساختار تصویری و منابع ثبت‌شده در اولویت نمایش قرار گرفته‌اند.');")
(site/'engine-v103.js').write_text(engine)
html=(site/'index.html').read_text();html=one(html,'content="10.2-web.1"','content="10.3-web.1"');html=one(html,'<script defer src="./engine-v102.js"></script>','<script defer src="./engine-v103.js"></script>');(site/'index.html').write_text(html)
m=json.loads((site/'bank-release.json').read_text());m['version']='10.3-web.1';m['feedUpgrade']={'qualityFirst':True,'mixEveryFourth':True,'qualitySignals':['documented sources','narration and peak measurements','visual recipes and cinematic scenes','legible scene structure'],'seenPriority':'unseen first; no duplicates; hidden items respected','randomness':'per visit, stable in session'};(site/'bank-release.json').write_text(json.dumps(m,ensure_ascii=False,separators=(',',':')))
am=json.loads((site/'asset-manifest.json').read_text());am['version']='10.3-web.1';am['entry_bytes']=(site/'index.html').stat().st_size;(site/'asset-manifest.json').write_text(json.dumps(am,ensure_ascii=False,separators=(',',':')))
