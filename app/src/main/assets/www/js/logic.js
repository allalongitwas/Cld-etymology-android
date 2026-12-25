// The learning rules. No screens in here, so it can be tested on its own.
import { small } from './parts.js';
import { roots } from './roots.js';
import { lessons } from './lessons.js';
import { lexicon } from './lexicon.js';

// Days until a part comes back, each time you remember it.
export const GAPS = [1, 3, 7, 16, 35, 90, 180];
export const STEPS = ['meet', 'small', 'town', 'guess', 'build', 'crack'];
export const today = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const fresh = () => ({ v: 1, lesson: 0, step: 0, sub: 0, parts: {}, found: ['in', 'ex'], done: {}, dug: {}, latin: [], lastDay: 0 });

export const part = (id) => roots[id] || small[id];
export const isRoot = (id) => !!roots[id];
export const label = (id) => (roots[id] ? roots[id].text || id : small[id].text);
const clone = (s, p) => ({ ...s, parts: { ...s.parts, ...p } });

// First meeting: it comes back tomorrow.
export function learn(s, id, day) {
  if (s.parts[id] || !part(id)) return s;
  return clone(s, { [id]: { box: 0, last: day, due: day + GAPS[0] } });
}
// Remembered: a longer rest. Forgotten: back tomorrow.
export function review(s, id, ok, day) {
  const p = s.parts[id];
  if (!p) return learn(s, id, day);
  if (ok && p.due > day) return s; // practising early never pushes it further away
  const box = ok ? Math.min(p.box + 1, GAPS.length - 1) : 0;
  return clone(s, { [id]: { box, last: day, due: day + GAPS[box] } });
}
// Peeked: one step down, and back tomorrow.
export function peek(s, id, day) {
  const p = s.parts[id];
  if (!p) return learn(s, id, day);
  return clone(s, { [id]: { box: Math.max(0, p.box - 1), last: p.last, due: Math.min(p.due, day + 1), peeked: day } });
}
export const due = (s, day) => Object.keys(s.parts).filter((id) => part(id) && s.parts[id].due <= day).sort((a, b) => s.parts[a].due - s.parts[b].due || s.parts[a].box - s.parts[b].box);
// 1 = just seen, 0 = due. Colours follow this.
export function brightness(s, id, day) {
  const p = s.parts[id];
  if (!p) return 0;
  if (p.due <= day) return 0;
  const f = (p.due - day) / Math.max(1, p.due - p.last);
  return Math.min(1, 0.35 + 0.65 * Math.sqrt(f));
}
export const inDays = (n) => (n <= 1 ? 'tomorrow' : n < 14 ? `in ${n} days` : n < 60 ? `in ${Math.round(n / 7)} weeks` : `in ${Math.round(n / 30)} months`);
export const forDays = (n) => (n <= 1 ? 'until tomorrow' : n < 14 ? `for ${n} days` : n < 60 ? `for ${Math.round(n / 7)} weeks` : `for ${Math.round(n / 30)} months`);

export const tidy = (t) => t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(to|a|an|the) (?=\S)/, '');
function near(a, b) { // one slip of the thumb
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const cut = (x, y) => x.slice(i + 1) === y.slice(i) || x.slice(i + 1) === y.slice(i + 1);
  return cut(a, b) || b.slice(i + 1) === a.slice(i) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
export function answer(id, typed) {
  const t = tidy(typed);
  if (!t) return false;
  const ok = part(id).ok.map(tidy);
  if (ok.some((o) => near(t, o))) return true;
  const said = t.split(' ');
  return said.length <= 5 && ok.some((o) => !o.includes(' ') && said.some((w) => near(w, o)));
}

export const lessonOf = (s) => lessons[s.lesson];
export const finished = (s) => s.lesson >= lessons.length;
export const doneToday = (s, day) => s.lastDay === day && s.lesson > 0 && s.step === 0;
export function advance(s, day) {
  const step = s.step + 1;
  if (step < STEPS.length) return { ...s, step, sub: 0 };
  return { ...s, step: 0, sub: 0, lesson: s.lesson + 1, done: { ...s.done, [s.lesson]: day }, lastDay: day };
}
// The places to find today: the new ones, then the ones you're most likely to lose.
export function townList(s, day) {
  const l = lessonOf(s), fresh = l.town.filter((t) => !s.found.includes(t));
  const known = s.found.filter((t) => !fresh.includes(t) && small[t].place && s.parts[t]);
  known.sort((a, b) => s.parts[a].due - s.parts[b].due || s.parts[a].box - s.parts[b].box);
  return [...fresh, ...known].slice(0, Math.max(3, fresh.length));
}

const verbs = { port: ['carry', 'carries', 'carried', 'carrying'], mit: ['send', 'sends', 'sent', 'sending'], spect: ['look', 'looks', 'looked at', 'looking'], struct: ['build', 'builds', 'built', 'building'], dict: ['say', 'says', 'said', 'saying'], ven: ['come', 'comes', 'come to', 'coming'], duct: ['lead', 'leads', 'led', 'leading'], ject: ['throw', 'throws', 'thrown', 'throwing'], tract: ['pull', 'pulls', 'pulled', 'pulling'], script: ['write', 'writes', 'written', 'writing'], rupt: ['break', 'breaks', 'broken', 'breaking'], vert: ['turn', 'turns', 'turned', 'turning'], voc: ['call', 'calls', 'called', 'calling'] };
const ways = { trans: 'across', re: 'back', in: 'in', sub: 'from under', con: 'together', pre: 'before', contra: 'against', inter: 'between', ex: 'out', per: 'through', de: 'down', ob: 'against', dis: 'apart', pro: 'forward' };
const greek = { scope: 'look', phone: 'sound', graph: 'writing' };
const naive = { er: 'er', able: 'able', ion: 'ion', ive: 'ive' };
const asides = {
  'trans|spect|': 'English never took this one, but Latin had it. Transpicere, to see through.',
  'in|tract|able': 'You made intractable. It’s real, but that’s the other in-, the one that means not: it can’t be pulled.',
  'ex|spect|': 'You made expect. It’s real: look out for. The s got swallowed.'
};
export function literal(f, r, e) {
  if (greek[r]) return `${small[f] ? small[f].means : ''} ${greek[r]}`.trim();
  const v = verbs[r], w = ways[f] ? ' ' + ways[f] : '';
  return e === 'er' ? `one who ${v[1]}${w}` : e === 'able' ? `can be ${v[2]}${w}` : e === 'ion' ? `the act of ${v[3]}${w}` : e === 'ive' ? `tending to ${v[0]}${w}` : v[0] + w;
}
export function spell(f, r, e) {
  const k = lexicon[`${f}|${r}|${e}`];
  if (k) { const [a, b, c] = k.split('+'); return { front: a, root: b, end: c, word: a + b + c, real: true }; }
  // borrow the spelling from a real neighbour so half-built words look right
  const two = lexicon[`${f}|${r}|`], tail = lexicon[`|${r}|${e}`];
  const [a, b] = two ? two.split('+') : [f, r === 'voc' && !e ? 'voke' : r];
  const [, b2, c] = tail ? tail.split('+') : [, , naive[e] || ''];
  const root = e && b2 ? b2 : e ? r : b;
  return { front: a, root, end: c, word: a + root + c, real: !f && !e };
}
export function judge(goal, f, r, e) {
  const [, gf, gr, ge, more] = goal, key = `${f}|${r}|${e}`, s = spell(f, r, e), lit = literal(f, r, e);
  if (f === gf && r === gr && e === ge) return { right: true, say: `Yes, ${s.word}. ${more}` };
  if (asides[key]) return { say: asides[key] };
  if (!f && !e) return { say: `That’s just the root. On its own it says “${lit}”.` };
  return { say: s.real ? `You made ${s.word}. It’s a real word, but it says “${lit}”.` : `Nobody says ${s.word}. If they did, it would mean “${lit}”.` };
}

// Saved progress from an older or damaged file still has to open.
export function restore(raw) {
  try {
    const s = JSON.parse(raw);
    if (!s || typeof s !== 'object' || s.v !== 1) return fresh();
    const out = { ...fresh(), ...s };
    out.parts = Object.fromEntries(Object.entries(out.parts || {}).filter(([id, p]) => part(id) && p && Number.isFinite(p.due) && Number.isFinite(p.box)));
    out.found = (Array.isArray(out.found) ? out.found : []).filter((t) => small[t]);
    for (const t of ['in', 'ex']) if (!out.found.includes(t)) out.found.push(t);
    out.lesson = Math.max(0, Math.min(lessons.length, out.lesson | 0));
    out.step = Math.max(0, Math.min(STEPS.length - 1, out.step | 0));
    out.latin = Array.isArray(out.latin) ? out.latin : [];
    for (const k of ['done', 'dug']) if (!out[k] || typeof out[k] !== 'object') out[k] = {};
    return out;
  } catch { return fresh(); }
}
