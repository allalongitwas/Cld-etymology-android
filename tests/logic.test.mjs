import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../app/src/main/assets/www/js/logic.js';
import { lessons } from '../app/src/main/assets/www/js/lessons.js';
import { roots } from '../app/src/main/assets/www/js/roots.js';
import { small } from '../app/src/main/assets/www/js/parts.js';
import { latin } from '../app/src/main/assets/www/js/latin.js';
import { objects, stages, finds } from '../app/src/main/assets/www/js/art.js';
import { lexicon } from '../app/src/main/assets/www/js/lexicon.js';

test('a part comes back tomorrow, then rests longer each time', () => {
  let s = L.learn(L.fresh(), 'trans', 100);
  assert.deepEqual(L.due(s, 100), []);
  assert.deepEqual(L.due(s, 101), ['trans']);
  let day = 101; const waits = [];
  for (let i = 0; i < 5; i++) { s = L.review(s, 'trans', true, day); waits.push(s.parts.trans.due - day); day = s.parts.trans.due; }
  assert.deepEqual(waits, [3, 7, 16, 35, 90]);
  s = L.review(s, 'trans', false, day);
  assert.equal(s.parts.trans.due, day + 1);
  assert.equal(s.parts.trans.box, 0);
});
test('practising early does not push a part away', () => {
  const s = L.learn(L.fresh(), 'port', 10);
  assert.equal(L.review(s, 'port', true, 10).parts.port.due, 11);
});
test('peeking brings a part back tomorrow', () => {
  let s = L.learn(L.fresh(), 'trans', 1);
  s = L.review(L.review(s, 'trans', true, 2), 'trans', true, 5);
  assert.equal(s.parts.trans.due, 12);
  s = L.peek(s, 'trans', 6);
  assert.equal(s.parts.trans.due, 7);
  assert.equal(s.parts.trans.box, 1);
});
test('colours drain as the day gets closer', () => {
  let s = L.learn(L.fresh(), 'trans', 1); s = L.review(s, 'trans', true, 2); s = L.review(s, 'trans', true, 5);
  const b = [5, 7, 9, 11, 12].map((d) => L.brightness(s, 'trans', d));
  for (let i = 1; i < b.length; i++) assert.ok(b[i] < b[i - 1]);
  assert.equal(b[0], 1); assert.equal(b[4], 0);
});
test('typed answers are forgiving, but not too forgiving', () => {
  for (const a of ['across', 'Across!', ' acros', 'to go across', 'over', 'beyond']) assert.ok(L.answer('trans', a), a);
  for (const a of ['', 'under', 'between', 'a', 'carry']) assert.ok(!L.answer('trans', a), a);
  assert.ok(L.answer('port', 'to carry')); assert.ok(L.answer('er', 'someone who')); assert.ok(L.answer('able', 'can be')); assert.ok(!L.answer('port', 'send'));
});
test('every part accepts its own meaning', () => {
  for (const id of [...Object.keys(roots), ...Object.keys(small)]) for (const m of L.part(id).means.split(', ')) assert.ok(L.answer(id, m), `${id}: ${m}`);
});
test('build: the three goals of every lesson can be solved, and give the word they describe', () => {
  for (const l of lessons) for (const g of l.build.goals) {
    assert.ok(lexicon[g.slice(1, 4).join('|')], `${l.root}: ${g[0]}`);
    assert.ok(L.judge(g, g[1], g[2], g[3]).right);
  }
});
test('build: every combination in every tray gives a sensible reply', () => {
  for (const l of lessons) for (const g of l.build.goals) for (const f of ['', ...l.build.f]) for (const r of l.build.r) for (const e of ['', ...l.build.e]) {
    const { say } = L.judge(g, f, r, e); assert.ok(say && !/undefined|null|NaN|  /.test(say), `${f}|${r}|${e}: ${say}`);
  }
  assert.match(L.judge(lessons[0].build.goals[0], 'trans', 'spect', '').say, /Transpicere/);
});
test('content: every picture, link and part exists', () => {
  for (const l of lessons) {
    assert.ok(roots[l.root] && small[l.small].swaps, l.root);
    for (const t of l.town) assert.ok(small[t].place, t);
    for (const g of l.guess) { assert.equal(g.o.length, 4); assert.ok(g.o[g.r]); }
    const c = l.crack; assert.equal(c.cuts.length + 1, c.kinds.length); assert.ok(finds[c.icon], c.icon); if (c.part) assert.ok(small[c.part], c.part);
    assert.ok(c.o[c.r] && c.o[c.r][1] === '');
  }
  for (const [k, r] of Object.entries(roots)) {
    assert.ok(objects[r.obj] && latin[r.latin], k); assert.equal(r.swaps.length, 4);
    for (const s of r.swaps) assert.ok(stages[s[5]], `${k} ${s[5]}`);
    for (const d of r.dig) assert.ok(finds[d[1]] || objects[d[1]], `${k} ${d[1]}`);
  }
  for (const [k, p] of Object.entries(small)) { assert.ok(stages[p.pic], k); for (const s of p.swaps || []) assert.ok(objects[s[0]], `${k} ${s[0]}`); }
  for (const [k, e] of Object.entries(latin)) for (const j of e[4]) assert.ok(latin[j] && latin[j][4].includes(k), `${k} ${j}`);
});
test('content: all 20 roots and all 14 places get taught exactly once', () => {
  assert.equal(new Set(lessons.map((l) => l.root)).size, 20);
  const places = Object.keys(small).filter((k) => small[k].place), taught = ['in', 'ex', ...lessons.flatMap((l) => l.town)];
  assert.deepEqual([...taught].sort(), places.sort());
});
test('lessons run in order to the end', () => {
  let s = L.fresh(), n = 0;
  while (!L.finished(s)) { L.townList(s, 5).forEach((t) => assert.ok(small[t].place)); s = L.advance(s, 5); n++; }
  assert.equal(n, 20 * L.STEPS.length); assert.equal(Object.keys(s.done).length, 20);
});
test('broken or strange saves open as a fresh start, good ones survive', () => {
  for (const bad of ['', 'null', '{}', '[]', '{"v":9}', 'x{']) assert.deepEqual(L.restore(bad), L.fresh());
  const s = L.learn({ ...L.fresh(), lesson: 3, step: 2 }, 'spect', 9);
  assert.deepEqual(L.restore(JSON.stringify(s)), s);
  assert.deepEqual(L.restore(JSON.stringify({ ...s, parts: { spect: s.parts.spect, gone: { due: 1, box: 0 }, port: { due: 'x' } } })).parts, s.parts);
});
