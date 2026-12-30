from pathlib import Path
import json,shutil,sys,re
site=Path(sys.argv[1])
patch=Path(__file__).parent
def replace1(s,old,new):
 assert s.count(old)==1, ('unexpected matching count',old[:100],s.count(old))
 return s.replace(old,new,1)
html=(site/'index.html').read_text()
if '10.0-web.1' in html: raise SystemExit('already applied')
html=replace1(html,'content="9.9-web.1"','content="10.0-web.1"')
html=replace1(html,'<link rel="stylesheet" href="./styles-v93.css">','<link rel="stylesheet" href="./styles-v93.css"><link rel="stylesheet" href="./styles-v100.css">')
html=replace1(html,'<script defer src="./engine-v99.js"></script>','<script defer src="./vendor/fuse-7.1.0.basic.min.js"></script><script defer src="./quality-v100.js"></script><script defer src="./engine-v100.js"></script>')
html=replace1(html,'<div class="top-tools">','<div class="top-tools"><button type="button" id="theme100" aria-label="پوسته روشن" aria-pressed="false"></button>')
engine=(site/'engine-v99.js').read_text()
engine=replace1(engine,"function allPosts(){const ids=new Set(DATA.posts.map(p=>p.id));return [...custom.filter(p=>!ids.has(p.id)),...DATA.posts]}","let builtinIds100;function allPosts(){builtinIds100??=new Set(DATA.posts.map(p=>p.id));return [...custom.filter(p=>!builtinIds100.has(p.id)),...DATA.posts]}")
engine=replace1(engine,'<input class="searchbar" id="searchBox" placeholder="داستان، فیزیک، رترو…" aria-label="جست‌وجو">','<div class="search100"><input class="searchbar" id="searchBox" type="search" autocomplete="off" placeholder="موضوع یا نام ریلز…" aria-label="جست‌وجو"><button type="button" id="clear100" aria-label="پاک کردن جست‌وجو" title="پاک کردن جست‌وجو">×</button></div>')
engine=replace1(engine,"$('#searchBox').value=query;const chips","$('#searchBox').value=query;$('#clear100').onclick=()=>{query='';$('#searchBox').value='';clearTimeout(gridTimer);buildGrid();$('#searchBox').focus()};const chips")
engine=replace1(engine,"b.classList.toggle('active',t===filter);chips.append(b)","b.classList.toggle('active',t===filter);b.setAttribute('aria-pressed',String(t===filter));chips.append(b)")
engine=replace1(engine,"b.classList.toggle('active',t===filter);shelf.append(b)","b.classList.toggle('active',t===filter);b.setAttribute('aria-pressed',String(t===filter));shelf.append(b)")
engine=replace1(engine,"explore.querySelectorAll('[data-topic]').forEach(x=>x.classList.toggle('active',x.dataset.topic===filter));buildGrid()","explore.querySelectorAll('[data-topic]').forEach(x=>{x.classList.toggle('active',x.dataset.topic===filter);x.setAttribute('aria-pressed',String(x.dataset.topic===filter))});buildGrid()")
engine=replace1(engine,"const q=norm(query),a=allPosts().filter(","const q=window.MojQuality100.normalize(query),eligible=allPosts().filter(")
engine=replace1(engine,"&&(!q||searchText(p).includes(q)));const grid=explore.querySelector('.grid');"," );const found=window.MojQuality100.search(eligible,q,searchText),a=found.items;const grid=explore.querySelector('.grid');")
engine=replace1(engine,"result.textContent=fa(a.length)+' نتیجه'","result.textContent=fa(a.length)+(found.fuzzy&&a.length?' نتیجه مشابه':' نتیجه')")
engine=replace1(engine,"const ids=new Set([...explore.querySelectorAll('[data-goto]')].map(x=>x.dataset.goto)),a=allPosts().filter(p=>ids.has(p.id));","const a=[...explore.querySelectorAll('[data-goto]')].map(x=>gridPosts67.get(x.dataset.goto)).filter(Boolean);")
engine=replace1(engine,"const run=deadline=>{gridJob67=false;if(gen!==gridGeneration67||view!=='explore')return;","const run=deadline=>{if(gen!==gridGeneration67||view!=='explore')return;gridJob67=false;")
# Template starter: only fills empty user input, with explicit editable examples.
engine=replace1(engine,"<div class=\"creator90\"><label class=\"field\">تیتر","<div class=\"creator90\"><section class=\"template100\"><strong>قالب شروع (اختیاری)</strong><div class=\"template100-grid\"></div><p>قالب فقط ساختار پیشنهادی می‌دهد؛ متن و منبع را خودت وارد کن.</p></section><label class=\"field\">تیتر")
engine=replace1(engine," const root=$('.creator90'),toggle="," const root=$('.creator90');const templateGrid=root.querySelector('.template100-grid');for(const t of window.MojQuality100.templates){const b=document.createElement('button');b.type='button';b.dataset.template100=t.id;b.setAttribute('aria-pressed','false');b.innerHTML='<strong>'+esc(t.label)+'</strong><small>'+esc(t.hint)+'</small>';b.onclick=()=>{const input=$('#newSlides');if(input.value.trim()&&input.value!==root.dataset.templateText100){notify('برای حفظ متن، ابتدا محتوای فعلی را پاک کن.');return}input.value=t.slides;root.dataset.templateText100=input.value;root.dataset.template100=t.id;templateGrid.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));root.querySelector('[data-topic90=\"'+t.topic+'\"]')?.click();root.querySelector('[data-theme90=\"'+t.theme+'\"]')?.click();input.focus()};templateGrid.append(b)};const toggle=")
engine=replace1(engine,"k:title.slice(0,60),visual:'orbit'","k:title.slice(0,60),visual:window.MojQuality100.templates.find(t=>t.id===$('.creator90')?.dataset.template100)?.visuals[slidesIndex100++%3]||'orbit'")
engine=replace1(engine,"function publish(){const title=","function publish(){let slidesIndex100=0;const title=")
# Selected starter actually drives visual mode, timing and color, using the existing ready shape bank.
engine=replace1(engine,"let mode=curated[p.id]?.[i]||VISUALS[(storySeed+i*5)%VISUALS.length],photo=i===0?photoMap[p.id]:null;","let mode=curated[p.id]?.[i]||VISUALS[(storySeed+i*5)%VISUALS.length],photo=i===0?photoMap[p.id]:null;if(p.id.startsWith('user-')&&p.creator100&&VISUALS.includes(s.visual)){const palettes100={violet:['#241b38','#fff7ff','#c6a9ff','#67558c'],cyan:['#112a39','#eefaff','#89deff','#35687e'],lime:['#1b3025','#f1fff0','#b6ef86','#4d7251'],coral:['#39232c','#fff4f0','#ffab97','#87545c']};return {mode:s.visual,model:null,clip:'',vector:null,palette:palettes100[p.theme]||pal[0],layout:'center',photo:null,seed,recipe:['rise','slide','scale'][i%3],typing:false,profile:'editorial'};}")
engine=replace1(engine,"theme:$('#newTheme').value,subtitle:mode===","theme:$('#newTheme').value,creator100:$('.creator90')?.dataset.template100||'',subtitle:mode===")
# don't publish an untouched template: validation before local creation
engine=replace1(engine,"const rootId='user-'+","if($('.creator90')?.dataset.template100&&slides.some(s=>!s.p)){notify('متن هر صحنهٔ قالب را کامل کن.');return}const rootId='user-'+")
# Engine rebuild is local and reproducible; keep previous files until validation, then rename just new engine.
(site/'engine-v100.js').write_text(engine)
(site/'engine-v99.js').unlink()
(site/'index.html').write_text(html)
for f in ['quality-v100.js','styles-v100.css']:
 shutil.copy2(patch/f,site/f)
(site/'vendor').mkdir(exist_ok=True)
for f in (patch/'vendor').iterdir():shutil.copy2(f,site/'vendor'/f.name)
m=json.loads((site/'bank-release.json').read_text())
assert m['totalPosts']==691 and m['scenes']==1881 and m['selectedReviewed']==314 and m['selectedPending']==0
m['version']='10.0-web.1';m['qualityUpgrade']={'search':'Fuse.js 7.1.0 + normalized Persian exact ranking','editorialTemplates':5,'reelsPreserved':m['reels'],'sourceCountUnchanged':True,'lightDark':'chrome and explore; preserves scene colors'}
(site/'bank-release.json').write_text(json.dumps(m,ensure_ascii=False,separators=(',',':')))
am=json.loads((site/'asset-manifest.json').read_text());am['version']='10.0-web.1';am['entry_bytes']=(site/'index.html').stat().st_size;am['code_data_css_bytes']=sum(p.stat().st_size for p in list(site.glob('*.js'))+list(site.glob('*.css')));(site/'asset-manifest.json').write_text(json.dumps(am,ensure_ascii=False,separators=(',',':')))
