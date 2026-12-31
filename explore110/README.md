# MOJ 11 — اکسپلور موج (Explore Moj)

Additive upgrade layer applied after `offline109/apply109.py`
(`python3 explore110/apply110.py site`). Preserves all existing posts,
media, narration and offline support; adds 12 original meme/trend reels
(712 reels, 13 carousels total).

## What changed
- **Motion system** — 15 content-matched motion styles (meme bounce/pop/wiggle,
  trend pulse/sweep, learn rise/slide/focus, story drift/zoom/fade,
  emotion fade/breathe/drift), transform/opacity only, WAAPI + CSS,
  `prefers-reduced-motion` and the in-app reduce setting honored.
- **Visual template families** — typo, meme-card, poster (cream/green/orange),
  bento (blue/black), grid-paper, chart, quadrant, calligraphy, profile,
  cinematic. Assigned by content lane; ranking penalizes same-template and
  same-motion neighbours so the feed never looks repetitive.
- **Minimal reel chrome, all code** — 9:16 frame on larger screens, one focal
  hook line + two-line subtitle, thin segmented progress, three quiet line
  icons (no labels/boxes), heart burst on like. Sticker, author row, burned
  captions, lane badge and confetti were removed in 11.1 as visual clutter.
- **Human copy** — per-lane hook lines on every card; share caption rebuilt as
  hook → title → first scene → CTA → hashtags (max 3, niche).
- **Instagram-like local feed** — affinity (likes/saves/shares/watch/skip),
  unseen-first freshness, recency decay, repeat penalty, topic/lane/template
  diversity, meme/trend spacing, every-5th-slot exploration. On-device only.
- **Audio polish** — click-free fade-in on narration (re)start; existing
  loudness mastering (audio102/noise106) untouched.
- **Design identity (11.1 minimal)** — barely-there UI: whitespace and
  typography carry the structure, hairlines instead of boxes, one accent at
  a time, soft rounded cards, floating glass pill navigation, faint grid
  paper, bold Persian display type, skip link, visible focus, ≥48px touch
  targets, light/dark explore. Template families stay varied but share the
  same quiet language.
- **SEO/PWA** — description/OG/theme-color meta, «اکسپلور موج» title/brand,
  service worker rolled to `sw-v110.js` with the same offline contract.

## Libraries
See `NOTICE.md`: pre-existing Fuse.js (Apache-2.0); GSAP/Motion/Swiper/Lottie
evaluated and intentionally not vendored (weight/license/duplication),
native WAAPI used. Fonts are OFL and base64-embedded in
`fonts-main110.css` (Vazirmatn+Estedad, with the page) and
`fonts-extra110.css` (Sahel/Samim/Arad/Dastkhat/Gandom, lazy after first
paint) so the branch is text-only; license texts stay in `fonts/`.

## Tests
- `node explore110/test110.cjs` — ranking/copy/template unit tests.
- `node explore110/smoke-explore110.cjs` — browser smoke (needs site on :8765).
