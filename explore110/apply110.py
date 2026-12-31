"""MOJ 11 «اکسپلور موج» — additive upgrade layer applied after offline109.

Injects runtime110.js into the engine (before first paint/init), adds
styles-v110.css, appends 12 original meme/trend reels to the catalog,
bumps version to 11.3-web.1 and rolls the service worker to sw-v110.js.
Existing posts, media, narration and offline support are preserved.
"""
from pathlib import Path
import json, shutil, sys

site = Path(sys.argv[1]); here = Path(__file__).parent

def one(s, a, b):
    assert s.count(a) == 1, (a[:100], s.count(a))
    return s.replace(a, b, 1)

# 1) catalog: append original meme/trend reels (idempotent)
datafile = site / 'data-v106.js'
raw = datafile.read_text(); prefix = 'window.MOJ_WEB_DATA='
assert raw.startswith(prefix)
d = json.loads(raw[len(prefix):].strip().rstrip(';'))
new_posts = json.loads((here / 'content110.json').read_text())['posts']
ids = {p['id'] for p in d['posts']}
added = [p for p in new_posts if p['id'] not in ids]
d['posts'] = added + d['posts']
d['explore110'] = {'version': '11.3-web.1', 'addedReels': len(added),
                   'lanes': ['meme', 'trend', 'learn', 'story', 'emotion'],
                   'localRanking': True, 'noTelemetry': True}
datafile.write_text(prefix + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';')

# 2) engine: inject runtime before init, roll SW registration
engine = (site / 'engine-v109.js').read_text()
anchor = "document.body.classList.toggle('reduced',cfg.reduce);if(openShared105())"
runtime = (here / 'runtime110.js').read_text()
engine = one(engine, anchor, runtime + '\n' + anchor)
assert engine.count("register('./sw-v109.js'") >= 1
engine = engine.replace("register('./sw-v109.js'", "register('./sw-v110.js'")
engine = engine.replace("type:'prime109'", "type:'prime110'")
(site / 'engine-v110.js').write_text(engine)

# 3) styles + html version/meta
shutil.copy2(here / 'styles-v110.css', site / 'styles-v110.css')
# Fonts are base64-embedded in CSS (text-only branch): main pair loads with
# the page, extra display fonts lazy-load after first paint (runtime110).
shutil.copy2(here / 'fonts-main110.css', site / 'fonts-main110.css')
shutil.copy2(here / 'fonts-extra110.css', site / 'fonts-extra110.css')
shutil.copy2(here / 'audio110.js', site / 'audio110.js')  # CC0 sfx+music, lazy
(site / 'fonts').mkdir(exist_ok=True)
for f in (here / 'fonts').iterdir():  # OFL license texts only
    shutil.copy2(f, site / 'fonts' / f.name)
html = (site / 'index.html').read_text()
html = one(html, 'content="10.9-web.1"', 'content="11.3-web.1"')
html = one(html, './engine-v109.js', './engine-v110.js')
html = one(html, '<link rel="stylesheet" href="./styles-v100.css">',
           '<link rel="stylesheet" href="./styles-v100.css"><link rel="stylesheet" href="./fonts-main110.css">'
           '<link rel="stylesheet" href="./styles-v110.css">')
if 'name="description"' not in html:
    html = one(html, '<title>',
               '<meta name="description" content="اکسپلور موج؛ ریلزهای کوتاه فارسی با روایت، میم، ترند و داستان — سریع، سبک و بدون نیاز به حساب.">'
               '<meta name="theme-color" content="#0b1026">'
               '<meta property="og:title" content="اکسپلور موج">'
               '<meta property="og:description" content="ریلزهای کوتاه فارسی؛ میم، ترند، داستان و یادگیری در چند ثانیه.">'
               '<meta property="og:type" content="website"><title>')
html = one(html, '<title>موج · استودیوی ریلز</title>', '<title>اکسپلور موج · ریلزهای فارسی</title>')
(site / 'index.html').write_text(html)

# 4) service worker v110 (same offline contract, new cache + engine)
sw = (site / 'sw-v109.js').read_text()
sw = sw.replace('moj-code-v109', 'moj-code-v113')  # 11.1 minimal redesign cache bust.replace('engine-v109.js', 'engine-v110.js')
sw = sw.replace("e.data?.type!=='prime109'", "e.data?.type!=='prime110'")
sw = sw.replace("'styles-v100.css'", "'styles-v110.css'")
if 'styles-v110.css' not in sw:
    sw = sw.replace("FILES=['data-v106.js','engine-v110.js'",
                    "FILES=['data-v106.js','engine-v110.js','styles-v110.css'")
(site / 'sw-v110.js').write_text(sw)

# 5) manifests / counts
manifest = json.loads((site / 'asset-manifest.json').read_text())
m = json.loads((site / 'bank-release.json').read_text())
manifest['version'] = m['version'] = '11.3-web.1'
manifest['entry_bytes'] = (site / 'index.html').stat().st_size
reels = sum(1 for p in d['posts'] if p['type'] == 'reel')
m['reels'] = reels
m['explore110'] = {'motionStyles': 15, 'contentTemplates': ['poster', 'bento', 'grid', 'quadrant', 'typo'],
                   'humanCopy': True, 'instagramLikeLocalFeed': True, 'exploreEvery5th': True,
                   'audioFadeIn': True, 'addedMemeTrendReels': len(added),
                   'designIdentity': 'minimal/barely-there-ui/whitespace/hairline/pill-nav', 'embeddedFonts': True, 'noTelemetry': True}
(site / 'asset-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, separators=(',', ':')))
(site / 'bank-release.json').write_text(json.dumps(m, ensure_ascii=False, separators=(',', ':')))
print(json.dumps({'version': '11.3-web.1', 'posts': len(d['posts']), 'reels': reels,
                  'added': len(added), 'engineBytes': (site / 'engine-v110.js').stat().st_size}))
