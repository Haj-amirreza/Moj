/* Node unit tests for MOJ 11 pure logic. Run: node explore110/test110.cjs */
const assert = require('node:assert/strict');
const M = require('./runtime110.js');
const content = require('./content110.json');

const mk = (id, topic, extra = {}) => ({ id, topic, title: 'عنوان ' + id, subtitle: 'زیرعنوان', type: 'reel', slides: [{ k: 'هوک', h: 'سرخط', p: 'متن صحنه' }], ...extra });

// lanes & templates matched to content
assert.equal(M.lane110(mk('a', 'طنز')), 'meme');
assert.equal(M.lane110(mk('moj110-trend-01', 'فناوری')), 'trend');
assert.equal(M.lane110(mk('b', 'داستان')), 'story');
assert.equal(M.lane110(mk('c', 'روان‌شناسی')), 'emotion');
assert.equal(M.lane110(mk('d', 'علم')), 'learn');
for (const p of content.posts) {
  assert.ok(['meme', 'trend'].includes(M.lane110(p)), p.id);
  assert.ok(M.hook110(p).length > 3);
  assert.ok(M.caption110(p).includes('#اکسپلور_موج'));
  assert.ok(M.motion110(p) && M.template110(p));
}
// template variety across catalog-like posts
const many = [];
const topics = ['طنز', 'علم', 'داستان', 'زندگی', 'فناوری', 'خلاقیت', 'فرهنگ', 'یادگیری'];
for (let i = 0; i < 240; i++) many.push(mk('p' + i, topics[i % topics.length]));
assert.ok(new Set(many.map(M.template110)).size >= 8, 'at least 8 visual families');
assert.ok(new Set(many.map(M.motion110)).size >= 10, 'at least 10 motion styles');

// ranking: no dupes, hidden excluded, diversity, explore slots, affinity wins
const seen = new Map([['p0', { last: Date.now(), n: 3, done: 2 }]]);
const affinity = new Map([['علم', 10], ['طنز', -6]]);
const ranked = M.rank110(many, { seen, affinity, hidden: new Set(['p1']), seed: 7, quality: () => 60 });
assert.equal(ranked.length, many.length - 1);
assert.equal(new Set(ranked.map(p => p.id)).size, ranked.length);
assert.ok(!ranked.some(p => p.id === 'p1'));
let sameTopic = 0, sameTemplate = 0;
for (let i = 1; i < 60; i++) {
  if (ranked[i].topic === ranked[i - 1].topic) sameTopic++;
  if (M.template110(ranked[i]) === M.template110(ranked[i - 1])) sameTemplate++;
}
assert.ok(sameTopic <= 3, 'topic repeats in first 60: ' + sameTopic);
assert.ok(sameTemplate <= 6, 'template repeats in first 60: ' + sameTemplate);
const first20Science = ranked.slice(0, 20).filter(p => p.topic === 'علم').length;
assert.ok(first20Science >= 3, 'affinity should surface science, got ' + first20Science);
// meme spacing: never two memes in a row in first 40
for (let i = 1; i < 40; i++) assert.ok(!(M.lane110(ranked[i]) === 'meme' && M.lane110(ranked[i - 1]) === 'meme'));
// deterministic for same seed
assert.deepEqual(M.rank110(many, { seed: 7, quality: () => 60 }).map(p => p.id),
                 M.rank110(many, { seed: 7, quality: () => 60 }).map(p => p.id));
// fade curve
assert.equal(M.fadeGain110(0, 260), 0);
assert.equal(M.fadeGain110(260, 260), 1);
assert.ok(M.fadeGain110(130, 260) > 0.4 && M.fadeGain110(130, 260) < 0.6);
console.log(JSON.stringify({ pass: true, templates: [...new Set(many.map(M.template110))],
  motions: [...new Set(many.map(M.motion110))].length, sameTopic, sameTemplate, first20Science }));
