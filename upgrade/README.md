# MOJ 10.0 · quality update
Applies after v9.9.1-bank. Preserves 691 posts, 678 reels, 1,881 scenes and original media. The selected Telegram bank is complete; no repeated reserve topics were promoted in this version. All 364 bank additions have a unique ID/title, source URL, visual recipe and matching narration duration; CI checks each narration file.
- Persian normalization (Arabic/Persian yeh/kaf, diacritics, half spaces, digits) + exact/title ranking, token match and typo-tolerant fallback using [Fuse.js 7.1.0](https://github.com/krisk/Fuse) (Apache-2.0; local bundle, license included). No data leaves the browser.
- Search result order is preserved when opening the reel. Clear control, pressed filter state, responsive discovery grid, accessible controls, explicit chrome/explore light/dark switch; cinematic scene palette unchanged.
- Five editable local creator starter templates: explainer, story, comparison, documented news, how-to. Existing template engine, visuals, themes and output retained; no fabricated content or sources.
- Three restrained entrance treatments for the existing editorial/story/lab scene styles. Reduced-motion honored. Reused the project's existing SVG/scene animation system, not a new heavyweight runtime.
- Cached builtin IDs and corrected stale grid task race. UI review based on [UI/UX Pro Max's RTL and accessibility guidance](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).
- Tests: audit100.cjs, existing browser-smoke.cjs and added smoke100.cjs. Voice assets preserved; no claim that subjective vocal naturalness has improved.
