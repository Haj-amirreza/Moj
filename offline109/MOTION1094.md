# Motion and playback polish 10.9.4

This incremental layer keeps the stable three-column Explore, Telegram folder
pills, existing inventories and source media intact. It does not merge
the experimental branch, introduce additional navigation, or add clickbait.

- Adapted the ready 15 scene-transition and 10 visual-template profiles from
  the repository's `explore-moj-v11:explore110/runtime110.js`; topic + post
  + scene identity selects a deterministic transition, with reusable
  `transform`/opacity entrances on existing 93-series graphics.
- Reuses the existing 58-series SVG heads and 81-series rounded character
  proportions in narrative/dialogue illustrations. Original specialized
  character, meme, cinematic, 3D models, diagrams and photo assets stay in place.
- Existing audio files, pitch, speech mastering, exact narration timing and
  curated background tracks remain intact; a 28 ms gain ramp limits clicks
  and faster duck/ slower release protects speech. Existing music layer has
  off/quiet/normal settings, 0.75–2x playback with pitch preservation,
  including 1.75x.
- Active narration loading gets priority over speculative adjacent visual
  downloads. Progressive loading and current-slot rendering remain in use.
- Atomic search update and focus release fix a potential stale-result race
  observed in the WebKit workflow. The existing regression tests remain.

Implementation references (native APIs, no external script downloads):
- Motion animation and performance documentation: https://motion.dev/docs/animate and https://motion.dev/docs/performance
- MDN audio gain automation: https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/linearRampToValueAtTime
- MDN pitch preservation: https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/preservesPitch

No new audio assets, no third-party music, no media re-encoding, no new
dependencies. Reduced motion is respected.
