/* MOJ 11 browser smoke: feed loads, motion/template/copy layer active,
   ranking diverse, meme/trend content present, no page errors. */
const { chromium, webkit, devices } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const wk = process.env.MOJ_ENGINE === 'webkit';
  const browser = await (wk ? webkit : chromium).launch(wk ? {} : { executablePath: process.env.MOJ_CHROME || undefined, args: ['--disable-gpu'] });
  const ctx = await browser.newContext(wk ? devices['iPhone 13'] : devices['Pixel 7']);
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  try {
    await page.goto(process.env.MOJ_TEST_BASE || 'http://127.0.0.1:8765', { waitUntil: 'domcontentloaded' });
    await page.locator('.slot.current .scene').waitFor({ timeout: 45000 });
    const r = await page.evaluate(() => {
      const posts = allPosts();
      const ranked = rankedPosts();
      let sameTopic = 0, sameTemplate = 0;
      for (let i = 1; i < Math.min(60, ranked.length); i++) {
        if (ranked[i].topic === ranked[i - 1].topic) sameTopic++;
        if (Moj110.template110(ranked[i]) === Moj110.template110(ranked[i - 1])) sameTemplate++;
      }
      const card = document.querySelector('.slot.current .player');
      return {
        title: document.title,
        brand: document.querySelector('.brand small')?.textContent,
        posts: posts.length,
        reels: posts.filter(p => p.type === 'reel').length,
        memeTrend: posts.filter(p => p.id.startsWith('moj110-')).length,
        rankedLen: ranked.length,
        rankedUnique: new Set(ranked.map(p => p.id)).size,
        sameTopic, sameTemplate,
        templates: [...new Set(ranked.slice(0, 120).map(p => Moj110.template110(p)))],
        cardMotion: card?.dataset.motion110, cardTemplate: card?.dataset.template110,
        hook: card?.querySelector('.hook110')?.textContent,
        caption: Moj110.caption110(ranked[0]),
        version: document.querySelector('meta[name="application-version"]')?.content,
        overlap: (() => {
          const cap = card?.querySelector('.caption')?.getBoundingClientRect();
          const copy = card?.querySelector('.scene .copy')?.getBoundingClientRect();
          if (!cap || !copy || !copy.height) return 0;
          const x = Math.max(0, Math.min(cap.right, copy.right) - Math.max(cap.left, copy.left));
          const y = Math.max(0, Math.min(cap.bottom, copy.bottom) - Math.max(cap.top, copy.top));
          return Math.round(x * y);
        })(),
        hookWords: card?.querySelectorAll('.hook110 .w110').length || 0
      };
    });
    assert.equal(r.version, '11.2-web.1');
    assert.ok(r.title.includes('اکسپلور موج'));
    assert.equal(r.memeTrend, 12);
    assert.equal(r.rankedLen, r.rankedUnique);
    assert.ok(r.sameTopic <= 4, 'sameTopic ' + r.sameTopic);
    assert.ok(r.sameTemplate <= 8, 'sameTemplate ' + r.sameTemplate);
    assert.ok(r.templates.length >= 6, 'templates ' + r.templates);
    assert.ok(r.cardMotion && r.cardTemplate && r.hook);
    assert.ok(r.caption.includes('#اکسپلور_موج'));
    assert.equal(r.overlap, 0, 'caption overlaps scene copy: ' + r.overlap);
    assert.ok(r.hookWords >= 2, 'kinetic hook words ' + r.hookWords);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ browser: wk ? 'webkit' : 'chromium', ...r, pass: true }));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
