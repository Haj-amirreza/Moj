/* MOJ 11 — «اکسپلور موج»: motion system, human copy, Instagram-like local feed,
   audio fades, faster first paint. Additive layer; no telemetry, no network.
   Pure logic is exported for Node tests; browser glue runs only in a document. */
(function (root) {
  'use strict';
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  function hash110(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }

  /* ---------- content lanes & motion styles ---------- */
  const MEME_TOPICS = new Set(['طنز', 'کمیک']);
  const STORY_TOPICS = new Set(['داستان', 'داستان و انیمیشن', 'انیمه', 'رادیو', 'شعر', 'فرهنگ', 'تاریخ']);
  const EMOTION_TOPICS = new Set(['روان‌شناسی', 'زندگی', 'فلسفه', 'خلاصه کتاب']);
  function lane110(p) {
    if (!p) return 'learn';
    if (p.moj110 && p.moj110.lane) return p.moj110.lane;
    const id = String(p.id || ''), tags = (p.tags56 || []).join(' ');
    if (MEME_TOPICS.has(p.topic) || /(?:^|-)meme(?:-|$)/.test(id) || /میم/.test(tags)) return 'meme';
    if (/trend|ترند/.test(id + ' ' + tags)) return 'trend';
    if (STORY_TOPICS.has(p.topic)) return 'story';
    if (EMOTION_TOPICS.has(p.topic)) return 'emotion';
    return 'learn';
  }
  const MOTIONS = {
    meme: ['meme-bounce', 'meme-pop', 'meme-wiggle'],
    trend: ['trend-pulse', 'trend-sweep', 'trend-pop'],
    learn: ['learn-rise', 'learn-slide', 'learn-focus'],
    story: ['story-drift', 'story-zoom', 'story-fade'],
    emotion: ['emotion-fade', 'emotion-breathe', 'emotion-drift']
  };
  function motion110(p) {
    const lane = lane110(p), list = MOTIONS[lane] || MOTIONS.learn;
    return list[Math.floor(hash110(p && p.id) * list.length) % list.length];
  }
  /* Visual template families per lane — matched to content, never random-irrelevant.
     Combined with style-diversity penalties in rank110 so the feed never looks repetitive. */
  const TEMPLATES110 = {
    meme: ['typo', 'meme-card', 'poster'],
    trend: ['bento', 'chart', 'grid'],
    learn: ['grid', 'chart', 'quadrant'],
    story: ['poster', 'calligraphy', 'cinematic'],
    emotion: ['quadrant', 'profile', 'cinematic']
  };
  function template110(p) {
    const lane = lane110(p), list = TEMPLATES110[lane] || TEMPLATES110.learn;
    return list[Math.floor(hash110('tpl:' + (p && p.id)) * list.length) % list.length];
  }

  /* ---------- human copywriting: hook + caption + CTA ---------- */
  const HOOKS = {
    meme: ['صبر کن… این دقیقاً خودتی 😄', 'اگه اینو تجربه نکردی، خوش‌به‌حالت!', 'سه ثانیه صبر کن، خنده‌اش می‌ارزه'],
    trend: ['این روزا همه دارن ازش حرف می‌زنن…', 'ترند جدید رو از دست نده 👀', 'قبل از اینکه همه‌گیر بشه ببینش'],
    learn: ['یه نکته‌ی کوچیک که دیدت رو عوض می‌کنه', '۹۰٪ آدما اینو اشتباه می‌دونن', 'سی ثانیه وقت داری؟ اینو یاد بگیر'],
    story: ['یه داستان کوتاه که آخرش غافلگیرت می‌کنه', 'از اینجا شروع شد…', 'گوش بده؛ پایانش قشنگه'],
    emotion: ['یه لحظه آروم… این برای توئه', 'شاید امروز دقیقاً همینو لازم داشتی', 'نفس عمیق بکش و ادامه بده']
  };
  const CTAS = {
    meme: 'دوستی که دقیقاً همینه رو تگ کن 👇',
    trend: 'نظرت چیه؟ تو کامنت بگو 👇',
    learn: 'ذخیره‌اش کن که بعداً به کارت میاد 🔖',
    story: 'اگه خوشت اومد برای یه نفر بفرستش ↗',
    emotion: 'برای کسی که امروز بهش نیاز داره بفرست 💛'
  };
  function hook110(p) {
    if (p && p.moj110 && p.moj110.hook) return p.moj110.hook;
    const lane = lane110(p), list = HOOKS[lane] || HOOKS.learn;
    return list[Math.floor(hash110('hook:' + (p && p.id)) * list.length) % list.length];
  }
  function hashtags110(p) {
    const clean = s => String(s || '').replace(/[\s‌]+/g, '_').replace(/[^\p{L}\p{N}_]/gu, '');
    const tags = ['اکسپلور_موج', clean(p && p.topic)];
    if (lane110(p) === 'meme') tags.push('میم_فارسی');
    if (lane110(p) === 'trend') tags.push('ترند');
    return [...new Set(tags.filter(Boolean))].map(t => '#' + t).join(' ');
  }
  function caption110(p) {
    if (!p) return '';
    const lane = lane110(p);
    const first = (p.slides && p.slides[0] && p.slides[0].p) || p.subtitle || '';
    return [hook110(p), p.title, first, CTAS[lane] || CTAS.learn, hashtags110(p)]
      .filter(Boolean).join('\n');
  }

  /* ---------- Instagram-like local ranking ----------
     Signals (all on-device): topic affinity from likes/saves/shares/watch,
     freshness of unseen content, production quality, engagement history,
     repeat penalty, diversity (topic/lane spacing) and explore/exploit:
     every 5th slot is deliberate exploration of unseen/low-affinity content. */
  function score110(p, ctx) {
    ctx = ctx || {};
    const affinity = (ctx.affinity && ctx.affinity.get(p.topic)) || 0;
    const seen = ctx.seen && ctx.seen.get(p.id);
    const quality = typeof ctx.quality === 'function' ? ctx.quality(p) : 50;
    let s = quality * 0.45 + clamp(affinity, -12, 12) * 2.2;
    if (!seen) s += 14;                                   // freshness / unseen first
    else {
      const ageH = Math.max(0, (ctx.now || Date.now()) - (seen.last || 0)) / 3600000;
      s += clamp(Math.log2(1 + ageH) * 2, 0, 10);        // recency decay back in
      s -= Math.min(16, (seen.n || 0) * 5 + (seen.done || 0) * 3); // repeat penalty
      if (ageH < 2 && (seen.n || 0) >= 1) s -= 70; // just watched: sink to the tail
    }
    if (ctx.liked && ctx.liked.has(p.id)) s += 6;
    if (ctx.saved && ctx.saved.has(p.id)) s += 8;
    if (lane110(p) === 'trend') s += 4;
    if (lane110(p) === 'meme') s += 7;
    s += hash110('jitter:' + (ctx.seed || 0) + ':' + p.id) * 3; // stable session jitter
    return s;
  }
  function rank110(posts, ctx) {
    ctx = ctx || {};
    const pool = [...new Map((posts || []).filter(p => p && p.id && !(ctx.hidden && ctx.hidden.has(p.id))).map(p => [p.id, p])).values()];
    const scored = pool.map(p => ({ p, s: score110(p, ctx), lane: lane110(p) }));
    const out = [], used = new Set();
    const take = (pick) => { if (pick && !used.has(pick.p.id)) { used.add(pick.p.id); out.push(pick.p); return true; } return false; };
    while (out.length < pool.length) {
      const i = out.length, prev = out[i - 1], prev2 = out[i - 2];
      const rest = scored.filter(x => !used.has(x.p.id));
      if (!rest.length) break;
      const exploreSlot = i >= 4 && i % 5 === 4;
      // lane spacing: memes/trends are seasoning, not the whole meal
      const recentLanes = out.slice(-4).map(lane110);
      const lanePenalty = x => (x.lane === 'meme' && recentLanes.filter(l => l === 'meme').length >= 1 ? 13 : 0)
        + (x.lane === 'trend' && recentLanes.filter(l => l === 'trend').length >= 2 ? 10 : 0);
      // guaranteed early sampler (like the old 4/12/22 meme slots, but ranked)
      const isMeme = x => x.lane === 'meme' && (typeof ctx.isMeme !== 'function' || ctx.isMeme(x.p));
      const memeDue = (i === 3 || i === 11 || i === 21) && !out.slice(-4).some(p => isMeme({ p, lane: lane110(p) }));
      const isLeisure = x => typeof ctx.isLeisure === 'function' ? ctx.isLeisure(x.p) : x.lane === 'story';
      const leisureDue = (i === 6 || i === 15) && !out.slice(-6).some(p => isLeisure({ p, lane: lane110(p) }));
      const candidates = memeDue && rest.some(isMeme) ? rest.filter(isMeme)
        : leisureDue && rest.some(isLeisure) ? rest.filter(isLeisure) : rest;
      let best = null, bestScore = -Infinity;
      for (const x of candidates) {
        let s = x.s - lanePenalty(x);
        if (prev && x.p.topic === prev.topic) s -= 30;
        else if (prev2 && x.p.topic === prev2.topic) s -= 10;
        if (prev && x.lane === lane110(prev) && x.lane !== 'learn') s -= 8;
        // style diversity: same visual template back-to-back looks repetitive
        if (prev && template110(x.p) === template110(prev)) s -= 22;
        else if (prev2 && template110(x.p) === template110(prev2)) s -= 7;
        if (prev && motion110(x.p) === motion110(prev)) s -= 6;
        if (exploreSlot) {
          const unseen = !(ctx.seen && ctx.seen.get(x.p.id));
          s = (unseen ? 40 : 0) + hash110('explore:' + (ctx.seed || 0) + ':' + i + ':' + x.p.id) * 30 + x.s * 0.15 - lanePenalty(x);
          if (prev && x.p.topic === prev.topic) s -= 30;
        }
        if (s > bestScore) { bestScore = s; best = x; }
      }
      if (!take(best)) break;
    }
    return out;
  }

  /* ---------- audio fade curve (front-end loudness polish) ---------- */
  function fadeGain110(elapsedMs, fadeMs) {
    if (!(fadeMs > 0)) return 1;
    const t = clamp(elapsedMs / fadeMs, 0, 1);
    return t * t * (3 - 2 * t); // smoothstep, click-free
  }

  const api = { lane110, motion110, template110, hook110, caption110, hashtags110, score110, rank110, fadeGain110, hash110 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Moj110 = api;
  if (typeof document === 'undefined') return;

  /* ================= browser glue ================= */
  const reduced = () => document.body.classList.contains('reduced')
    || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const byId = id => { try { return allPosts().find(p => p.id === id); } catch { return null; } };

  function decorateCard110(card) {
    if (!card || card.dataset.moj110) return;
    const p = byId(card.dataset.id); if (!p) return;
    card.dataset.moj110 = '1';
    const lane = lane110(p);
    card.dataset.lane110 = lane;
    card.dataset.motion110 = reduced() ? 'none' : motion110(p);
    card.dataset.template110 = template110(p);
    const caption = card.querySelector('.caption');
    if (caption && !caption.querySelector('.hook110')) {
      const hook = document.createElement('div');
      hook.className = 'hook110';
      // Kinetic typography: each word rises in sequence (stagger), RTL-safe.
      hook110(p).split(/\s+/).forEach((w, i) => {
        const sp = document.createElement('span');
        sp.className = 'w110'; sp.textContent = w;
        sp.style.setProperty('--i110', i);
        hook.append(sp, document.createTextNode(' '));
      });
      caption.prepend(hook);
    }
    card.querySelectorAll('.rail button').forEach(b => {
      b.setAttribute('aria-label', b.getAttribute('aria-label') || b.dataset.label || '');
    });
  }
  function scan110(rootEl) {
    (rootEl || document).querySelectorAll('.player[data-id]').forEach(decorateCard110);
  }

  function heartBurst110(x, y) {
    if (reduced()) return;
    const el = document.createElement('div');
    el.className = 'heart110'; el.textContent = '♥'; el.setAttribute('aria-hidden', 'true');
    el.style.left = x + 'px'; el.style.top = y + 'px';
    document.body.append(el);
    setTimeout(() => el.remove(), 900);
    try { navigator.vibrate && navigator.vibrate(12); } catch {}
  }

  function audioPolish110() {
    // Gentle fade-in on every (re)start so narration never clicks or jumps.
    document.addEventListener('playing', e => {
      const a = e.target;
      if (!a || a.tagName !== 'AUDIO' || reduced()) return;
      const target = a.volume > 0 ? a.volume : 1, t0 = performance.now();
      a.volume = 0;
      const step = now => {
        const g = fadeGain110(now - t0, 260);
        try { a.volume = clamp(target * g, 0, 1); } catch {}
        if (g < 1 && !a.paused) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, true);
  }

  function brand110() {
    document.body.classList.add('moj110');
    const small = document.querySelector('.brand small');
    if (small) small.textContent = 'اکسپلور موج';
    document.title = 'اکسپلور موج · ریلزهای فارسی';
    const meta = (name, content) => {
      let m = document.querySelector('meta[name="' + name + '"]');
      if (!m) { m = document.createElement('meta'); m.name = name; document.head.append(m); }
      m.content = content;
    };
    meta('description', 'اکسپلور موج؛ ریلزهای کوتاه فارسی با روایت، میم، ترند و داستان — سریع، سبک و بدون نیاز به حساب.');
    meta('theme-color', '#0b1026');
    // skip link for keyboard users
    if (!document.querySelector('.skip110')) {
      const skip = document.createElement('a');
      skip.className = 'skip110'; skip.href = '#feed'; skip.textContent = 'پرش به ریلزها';
      document.body.prepend(skip);
    }
  }

  function exploreChips110() {
    // Add meme/trend lanes to Explore without touching the engine's grid logic:
    // chips simply drive the existing search box.
    const explore = document.querySelector('#explore');
    if (!explore || explore.querySelector('.lanes110')) return;
    const chips = explore.querySelector('.chips'); if (!chips) return;
    const bar = document.createElement('div');
    bar.className = 'lanes110'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'مسیرهای اکسپلور موج');
    [['میم‌ها 😄', 'میم'], ['ترندها 🔥', 'ترند'], ['حال‌خوب 💛', 'زندگی'], ['یادگیری ⚡', 'یادگیری']].forEach(([label, q]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label; b.className = 'lane-chip110';
      b.onclick = () => {
        const box = explore.querySelector('#searchBox');
        if (box) { box.value = q; box.dispatchEvent(new Event('input', { bubbles: true })); }
        bar.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
      };
      bar.append(b);
    });
    chips.before(bar);
  }

  function installRanking110() {
    try {
      if (typeof rankedPosts !== 'function' || rankedPosts._moj110) return;
      const original = rankedPosts;
      const wrapped = function () {
        try {
          if (typeof cfg !== 'undefined' && cfg.forYou === false) return original();
          const affinity = new Map();
          const bump = (topic, w) => affinity.set(topic, clamp((affinity.get(topic) || 0) + w, -12, 12));
          const posts = allPosts().filter(p => !p.long63 && !(typeof feed82 !== 'undefined' && feed82.hidden.has(p.id)));
          const byIdMap = new Map(posts.map(p => [p.id, p]));
          if (typeof liked !== 'undefined') for (const id of liked) { const p = byIdMap.get(id); if (p) bump(p.topic, 1.6); }
          if (typeof saved !== 'undefined') for (const id of saved) { const p = byIdMap.get(id); if (p) bump(p.topic, 2.4); }
          if (typeof feed82 !== 'undefined') for (const [topic, w] of feed82.weights) bump(topic, w * 3);
          if (typeof preference109 !== 'undefined') for (const [id, v] of preference109) {
            const p = byIdMap.get(id); if (p) bump(p.topic, (v.w || 0) * 2.4 + (v.s || 0) * 2);
          }
          const ranked = rank110(posts, {
            affinity,
            seen: typeof seen74 !== 'undefined' ? seen74 : new Map(),
            liked: typeof liked !== 'undefined' ? liked : new Set(),
            saved: typeof saved !== 'undefined' ? saved : new Set(),
            hidden: typeof feed82 !== 'undefined' ? feed82.hidden : new Set(),
            quality: typeof qualityScore103 === 'function' ? qualityScore103 : undefined,
            seed: typeof rankSeed103 !== 'undefined' ? rankSeed103 : 110,
            isMeme: typeof feedKind108 === 'function' ? (p => feedKind108(p) === 'meme') : undefined,
            isLeisure: typeof feedKind108 === 'function' ? (p => feedKind108(p) === 'leisure') : undefined,
            now: Date.now()
          });
          // Keep engine bookkeeping (lane/reason maps) in sync when present.
          try {
            if (typeof feedKinds108 !== 'undefined') { feedKinds108.clear(); for (const p of ranked) feedKinds108.set(p.id, lane110(p) === 'meme' ? 'meme' : lane110(p) === 'story' ? 'leisure' : 'learn'); }
            if (typeof rankReasons103 !== 'undefined') { rankReasons103.clear(); ranked.forEach((p, i) => rankReasons103.set(p.id, i >= 4 && i % 5 === 4 ? 'mix' : 'quality')); }
          } catch {}
          return ranked;
        } catch { return original(); }
      };
      wrapped._moj110 = true; wrapped._original = original;
      rankedPosts = wrapped; // eslint-disable-line no-global-assign
    } catch {}
  }

  /* Ready-made CC0 audio (Kenney interface sounds + calm music loop),
     base64-embedded in audio110.js, lazy-loaded on first interaction.
     SFX follow user taps; music only starts from its own toggle. */
  let audio110Promise = null, music110El = null;
  function loadAudio110() {
    if (!audio110Promise) audio110Promise = new Promise(res => {
      if (root.MojAudio110) return res(root.MojAudio110);
      const l = document.createElement('script');
      l.src = './audio110.js'; l.onload = () => res(root.MojAudio110 || {});
      l.onerror = () => res({});
      document.head.append(l);
    });
    return audio110Promise;
  }
  function playSfx110(name) {
    if (reduced()) return;
    loadAudio110().then(lib => {
      if (!lib[name]) return;
      const a = new Audio(lib[name]); a.volume = 0.5;
      a.play().catch(() => {});
    });
  }
  function musicToggle110() {
    const tools = document.querySelector('.top-tools');
    if (!tools || tools.querySelector('.music110')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'music110'; b.innerHTML = '<svg\n  class="lucide lucide-music"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M9 18V5l12-2v13" />\n  <circle cx="6" cy="18" r="3" />\n  <circle cx="18" cy="16" r="3" />\n</svg>';
    b.setAttribute('aria-label', 'موزیک پس‌زمینه'); b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      if (music110El && !music110El.paused) {
        music110El.pause(); b.setAttribute('aria-pressed', 'false'); return;
      }
      loadAudio110().then(lib => {
        if (!lib['music-calm']) return;
        const lane = document.querySelector('.slot.current .player')?.dataset.lane110 || 'learn';
        const track = { meme: 'music-happy', trend: 'music-energetic', story: 'music-emotional', emotion: 'music-emotional', learn: 'music-calm' }[lane] || 'music-calm';
        if (!music110El) { music110El = new Audio(); music110El.loop = true; music110El.volume = 0.12; }
        if (music110El.dataset.track !== track && lib[track]) {
          music110El.src = lib[track]; music110El.dataset.track = track;
        }
        music110El.play().then(() => b.setAttribute('aria-pressed', 'true')).catch(() => {});
      });
    };
    tools.append(b);
  }

  function init110() {
    installRanking110();
    brand110(); audioPolish110(); scan110(); exploreChips110();
    // Extra display fonts (base64-embedded CSS) load after first paint.
    const loadExtraFonts110 = () => {
      if (document.querySelector('link[data-fonts110]')) return;
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = './fonts-extra110.css'; l.dataset.fonts110 = '1';
      document.head.append(l);
    };
    if ('requestIdleCallback' in window) requestIdleCallback(loadExtraFonts110, { timeout: 2500 });
    else setTimeout(loadExtraFonts110, 1200);
    const feed = document.querySelector('#feed');
    if (feed && 'MutationObserver' in window) {
      new MutationObserver(() => { scan110(feed); }).observe(feed, { childList: true, subtree: true });
    }
    const explore = document.querySelector('#explore');
    if (explore && 'MutationObserver' in window) {
      new MutationObserver(() => exploreChips110()).observe(explore, { childList: true });
    }
    document.addEventListener('click', e => {
      const like = e.target.closest && e.target.closest('[data-act="like"]');
      if (like) { heartBurst110(e.clientX, e.clientY); playSfx110('copy-pluck'); }
      else if (e.target.closest && e.target.closest('[data-act="save"]')) playSfx110('check-mark');
      else if (e.target.closest && e.target.closest('[data-act="share"]')) playSfx110('appear');
      else if (e.target.closest && e.target.closest('#nav button,.chips button,.lane-chip110')) playSfx110('click-soft');
    }, true);
    musicToggle110();
    // Human caption for sharing: wrap the engine's share caption when present.
    try {
      if (typeof shareCaption105 === 'function' && !shareCaption105._moj110) {
        const original = shareCaption105;
        const wrapped = function (p) {
          const link = typeof reelUrl105 === 'function' ? reelUrl105(p) : '';
          return caption110(p) + (link ? '\n' + link : '');
        };
        wrapped._moj110 = true; wrapped._original = original;
        shareCaption105 = wrapped; // eslint-disable-line no-global-assign
      }
    } catch {}
    // Faster perceived load: preconnect-free idle warm of next card only.
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => { scan110(); }, { timeout: 1500 });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init110);
  else init110();
})(typeof window !== 'undefined' ? window : globalThis);
