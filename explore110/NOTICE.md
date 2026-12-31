# MOJ 11 — third-party notices & library decisions

## Vendored in this layer
- canvas-confetti was removed in 11.1 (minimal redesign); no vendored
  library remains in this layer.
- **Fuse.js 7.1.0** — Apache-2.0 (already vendored by MOJ 10 in
  `upgrade/vendor/`, license included there). Fuzzy Persian search.

## Native platform APIs used instead of heavier libraries
- **Web Animations API (WAAPI)** + CSS transforms/opacity for all motion
  (the same foundation Motion One wraps), **IntersectionObserver**,
  **requestIdleCallback**, CSS scroll-snap for the vertical feed.
  Zero extra kilobytes, compositor-thread animation, offline-safe.

## Evaluated and intentionally not vendored
- **GSAP 3.13+** — free since Apr 2025 incl. plugins, but under Webflow's
  proprietary no-charge license (not MIT/Apache) and ~42 KB gzip core;
  WAAPI covers our needs at 0 KB.
- **Motion (motion.dev)** — MIT, but full vanilla bundle ~45 KB gzip;
  its WAAPI core approach is what we use natively.
- **Swiper 12** — MIT, ~20 KB gzip minimal; the feed already uses native
  scroll-snap + virtualized slots, so it would duplicate existing code.
- **Lottie** — MIT player ~77 KB gzip; project already ships its own
  lottie/anime engines from earlier versions.

All new meme/trend texts, hooks, captions and visual templates in MOJ 11
are original works written for this project; no third-party text, video,
audio, logo or character assets were copied.

## Fonts (all SIL OFL 1.1, subset woff2 base64-embedded in CSS, licenses in `fonts/`)
- **Vazirmatn Variable** (body/UI) — Saber Rastikerdar, OFL-1.1.
- **Estedad Variable** (hooks) — Amin Abedi, OFL-1.1.
- **Sahel Variable** (captions) — Saber Rastikerdar, OFL-1.1.
- **Samim Bold** (numbers/stats) — Saber Rastikerdar, OFL-1.1 (+ Bitstream/Apache Latin).
- **Arad Variable** (display/logo) — Mohamad Darvishi, OFL-1.1.
- **Dastkhat Variable** (meme/handwriting) — Dastyar/Alireza Eskandari,
  OFL-1.1 derived from Vazirmatn (+ Apache-2.0 Roboto Latin).
- **Gandom** (story) — Saber Rastikerdar, OFL-1.1 (+ Bitstream/Apache Latin).
- **Yekan Bakh / Yekan Boom** — commercial, license required; intentionally
  NOT included. Estedad/Arad fill that geometric display role instead.
Files were subset to Arabic/Persian + Latin + digits/punctuation ranges;
variable weights preserved, `font-display: swap`. Embedded as data URIs so
the branch contains text files only: `fonts-main110.css` (Vazirmatn+Estedad)
loads with the page, `fonts-extra110.css` (the rest) lazy-loads after first
paint. CSP already allows `font-src data:`.
