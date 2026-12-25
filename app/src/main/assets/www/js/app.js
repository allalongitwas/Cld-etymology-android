import { html, render, useState, useEffect, useMemo, useRef } from '../lib/preact-htm.js';
import * as L from './logic.js';
import { small } from './parts.js';
import { roots } from './roots.js';
import { lessons } from './lessons.js';
import { latin } from './latin.js';
import { objects, stage, finds } from './art.js';
import { scenes, places, caseMarkup, street, digScene } from './scenes.js';

const Phone = window.Phone; // the Android side, when there is one
const KEY = 'rootle';
const load = () => { let raw = ''; try { raw = (Phone && Phone.load()) || localStorage.getItem(KEY) || ''; } catch { /* first run */ } return L.restore(raw); };
const store = (s) => { const raw = JSON.stringify(s); try { if (Phone) Phone.save(raw); } catch { /* keep going */ } try { localStorage.setItem(KEY, raw); } catch { /* private mode */ } };
const buzz = (kind) => { try { if (Phone) Phone.buzz(kind); } catch { /* no buzz */ } };
const now = () => L.today() + (window.__shift || 0);

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const colorOf = (id) => (roots[id] ? roots[id].color : small[id].kind === 'end' ? '#ffd34e' : '#ffb0c4');
const pale = (c) => mix(c, '#f1efec', 0.78);
const picOf = (id) => (roots[id] ? stage('none', roots[id].obj) : stage(small[id].pic, small[id].swaps ? small[id].swaps[0][0] : 'port'));
const shifted = { im: 'in', su: 'sub', sup: 'sub', sus: 'sub', e: 'ex', o: 'ob', op: 'ob', com: 'con', cor: 'con', di: 'dis', tra: 'trans', tran: 'trans', rap: 're', sur: 'super', aut: 'auto', miss: 'mit', mitt: 'mit', vent: 'ven', vene: 'ven', duc: 'duct', duce: 'duct', scribe: 'script', strue: 'struct', voke: 'voc', vers: 'vert', pede: 'ped', ible: 'able', or: 'er', phone: 'phon', aque: 'aqua', aqu: 'aqua', fect: 'fact' };
const idOf = (t) => (roots[t] || small[t] ? t : shifted[t]);
const near = (id) => (small[id] && small[id].place ? `, ${small[id].place.no}` : small[id] && small[id].spot ? `, ${small[id].spot}` : roots[id] ? `, as in ${roots[id].hook[0]}` : '');

const Pic = ({ d, box = '0 0 390 216', cls = '', label }) => html`<svg viewBox=${box} class=${cls} role=${label ? 'img' : undefined} aria-label=${label} aria-hidden=${label ? undefined : 'true'} dangerouslySetInnerHTML=${{ __html: d }}></svg>`;
const Icon = ({ d }) => html`<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d=${d}/></svg>`;
const Back = ({ go, x }) => html`<button type="button" class="icon" aria-label=${x ? 'Close' : 'Back'} onClick=${go}><${Icon} d=${x ? 'M6 6l12 12M18 6L6 18' : 'M15 5l-7 7 7 7'}/></button>`;
const Bar = ({ back, x, title, side, h = 'p' }) => html`<div class="bar"><${Back} go=${back} x=${x}/><${h}>${title}</${h}>${side && html`<span class="side">${side}</span>`}</div>`;
const Cta = ({ go, children, cls = '' }) => html`<button class=${'cta ' + cls} onClick=${go}>${children}</button>`;
const kind = (t, k) => (t.startsWith('~') ? 'root2' : k);
// [front, root, end] as one three-coloured word
export const Word = ({ w, size = 28, cls = '' }) => { const bits = [[w[0], 'front'], [w[1], 'root'], [w[2], 'end']].filter((b) => b[0]); return html`<span class=${'word ' + cls} style=${{ fontSize: size + 'px' }}>${bits.map(([t, k]) => html`<span class=${kind(t, k)}>${t.replace('~', '')}</span>`)}</span>`; };
const Info = ({ t, children }) => html`<div class="info"><h2>${t}</h2><p>${children}</p></div>`;
const Rich = ({ t }) => html`<span dangerouslySetInnerHTML=${{ __html: t }}></span>`;

const looks = { in: [30, 4, -30, 4, 0], re: [-34, 0, -34, 0, 0], pro: [34, 0, 34, 0, 0], sub: [0, -16, 0, -16, 53], down: [2, 24, 2, 24, 0], up: [0, -20, 0, -20, 0] };
function Eyes({ look = 'down', brows, roll, h = 204 }) {
  const [a, b, c, d, lid] = looks[look] || looks.down;
  const eye = (cx, x, y, n) => html`<g clip-path=${`url(#lens${n})`}><g class=${roll ? 'roll' : 'mv'} style=${{ transform: `translate(${x}px,${y}px)` }}><circle cx=${cx} cy="116" r="31" fill="#10261d"/><circle cx=${cx + 10} cy="106" r="9" fill="#fff"/></g><rect class="mv" x=${cx - 80} y="-60" width="160" height="110" fill="#ffb0c4" style=${{ transform: `translateY(${lid}px)` }}/></g>`;
  return html`<svg aria-hidden="true" viewBox=${brows ? `0 0 390 ${h}` : `0 16 390 ${h - 18}`}><defs><clipPath id="lensL"><circle cx="110" cy="116" r="66"/></clipPath><clipPath id="lensR"><circle cx="280" cy="116" r="66"/></clipPath></defs>
${brows && html`<path d="M48 30 Q104 -4 162 24 M228 24 Q286 -4 342 30" fill="none" stroke="#10261d" stroke-width="14" stroke-linecap="round"/>`}
<path d="M-10 92 L42 106 M400 92 L348 106" stroke="#0d4f3c" stroke-width="18"/><path d="M176 102 Q195 80 214 102" fill="none" stroke="#0d4f3c" stroke-width="18"/><circle cx="110" cy="116" r="74" fill="#fff"/><circle cx="280" cy="116" r="74" fill="#fff"/>${eye(110, a, b, 'L')}${eye(280, c, d, 'R')}<circle cx="110" cy="116" r="70" fill="none" stroke="#0d4f3c" stroke-width="18"/><circle cx="280" cy="116" r="70" fill="none" stroke="#0d4f3c" stroke-width="18"/></svg>`;
}

function Nav({ at, go, n }) {
  const tab = (id, text, d, fill) => html`<button class=${at === id ? 'on' : ''} aria-current=${at === id ? 'page' : undefined} onClick=${() => go(id, {}, true)}><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill=${at === id && fill ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d=${d}/></svg>${text}${id === 'study' && n > 0 && html`<span class="badge" aria-label=${n + ' fading'}>${n}</span>`}</button>`;
  return html`<nav class="nav" aria-label="Main">${tab('home', 'Today', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 1)}${tab('study', 'Study', 'M5 7h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z M8 3h11a2 2 0 0 1 2 2v12')}${tab('roots', 'My roots', 'M3 3h7v7H3Z M14 3h7v7h-7Z M3 14h7v7H3Z M14 14h7v7h-7Z', 1)}</nav>`;
}

function Home({ s, go, day }) {
  const over = L.finished(s), rest = L.doneToday(s, day), n = L.due(s, day).length;
  const l = over ? lessons[lessons.length - 1] : L.lessonOf(s), r = roots[l.root], begun = s.step > 0;
  const rows = [['Meet two parts', `${l.root} and ${small[l.small].text}`, 2], ['Find them in the town', `${Math.max(3, l.town.length)} places`, 3], ['Guess a word', l.guess.length === 2 ? 'two to try' : 'one to try', 4], ['Build three words', 'labels hidden', 5], ['Crack a long one', `${l.crack.word.length} letters`, 6]];
  return html`<div class="screen">
<div class="ground" style=${{ background: r.color, flex: '1 1 auto', display: 'flex', flexDirection: 'column', minHeight: 0, paddingTop: 'calc(var(--top) + 14px)' }}>
<p style="padding:0 24px;font-weight:600">${over ? 'All twenty roots met' : rest ? 'Next root, ready when you are' : `Today’s root${s.lesson ? '' : ', your first'}`}</p>
<div style="flex:1;min-height:90px;display:grid;place-items:center;overflow:hidden;padding:6px 0">${l.root === 'spect' ? html`<div style="width:100%;height:100%;display:grid;place-items:center"><div style="width:100%"><${Eyes} brows=${true}/></div></div>` : html`<svg aria-hidden="true" viewBox="-56 -50 112 100" style="height:100%;max-height:260px;width:100%" dangerouslySetInnerHTML=${{ __html: objects[r.obj] }}></svg>`}</div>
<div style="padding:0 24px 18px;display:flex;align-items:flex-end;justify-content:space-between;gap:12px"><h1 class="big" style=${{ fontSize: `min(${l.root.length > 5 ? 23 : 26}vw,112px)`, lineHeight: 0.95, letterSpacing: '-3px' }}>${l.root}</h1><p class="t26" style="padding-bottom:10px;text-align:right">${r.means}</p></div></div>
<div style="flex:none;padding:4px 22px 6px">
<div class="rows">${!over && !rest && rows.map(([a, b, upto]) => html`<button onClick=${() => go('lesson')}><span class=${'tick' + (s.step >= upto ? ' on' : '')}>${s.step >= upto && html`<svg aria-label="done" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l5 5L20 6"/></svg>`}</span><b>${a}</b><small>${b}</small></button>`)}</div>
${rest && html`<p style="padding:14px 2px 12px">Today’s lesson is done. The parts you met come back tomorrow, just before you’d forget them.</p>`}
${over && html`<p style="padding:14px 2px 12px">Twenty roots, and all the small parts. Keep them bright in Study, or go digging.</p>`}
<${Cta} go=${() => (over ? go('roots', {}, true) : go('lesson'))}>${over ? 'See my roots' : rest ? 'Do the next one now' : begun ? 'Carry on' : 'Start, about 8 minutes'}</${Cta}>
<button class="textlink" onClick=${() => go('study', {}, true)}>${n ? `${n === 1 ? L.label(L.due(s, day)[0]) + ' is' : n + ' parts are'} fading. Revisit` : 'Nothing is fading today'}</button></div>
<${Nav} at="home" go=${go} n=${n}/></div>`;
}

const glossOf = (w) => { const p = w[0].replace('~', ''), id = p && (small[p] ? p : shifted[p]); return id && small[id] ? (small[id].place ? small[id].place.say : small[id].means) : ''; };
function Meet({ id, go, back, next, nextText }) {
  const r = roots[id], [at, set] = useState(id === 'spect' ? 3 : 0), w = r.swaps[at];
  return html`<div class="screen"><div class="body"><div style=${{ background: r.color, paddingBottom: '18px', flex: 'none' }}>
<${Bar} back=${back} title=${`${L.label(id).split(',')[0]} means ${r.means}`} h="h1"/>
<div class="pic">${id === 'spect' ? html`<${Eyes} look=${w[5]}/>` : html`<div key=${at}><${Pic} box="0 18 390 190" d=${stage(w[5], r.obj, w[6])}/></div>`}</div>
<div aria-live="polite" style="padding:12px 20px 0;text-align:center"><${Word} w=${w} size=${(w[0] + w[1] + w[2]).length > 11 ? 34 : 42}/><p class="t26" style="margin-top:8px">${cap(w[3])}</p><p style="font-size:16px">${w[4]}</p></div>
<div class="chips" role="group" aria-label="Swap a part">${r.swaps.map((x, i) => { const front = !!x[0]; return html`<button class=${`chip ${front ? '' : 'after'} ${i === at ? 'on' : ''}`} aria-pressed=${i === at} onClick=${() => set(i)}><b>${front ? x[0].replace('~', '') + '-' : '-' + x[2].replace('~', '')}</b>${front && html`<small>${glossOf(x)}</small>`}</button>`; })}</div></div>
<div class="sheet"><${Info} t="You already know it from"><b>${r.hook[0]}</b>, ${r.hook[1]}</${Info}><${Info} t="Where it comes from">${r.from}</${Info}><${Info} t="Also hiding in"><b>${r.hidden[0]}</b>, ${r.hidden[1]}</${Info}></div></div>
<div class="foot fade"><${Cta} go=${next}>${nextText}</${Cta}><button class="textlink" onClick=${() => go('family', { id })}>See the whole family</button></div></div>`;
}

function Small({ id, back, next, nextText }) {
  const p = small[id], [at, set] = useState(0), end = p.kind === 'end', w = p.swaps && p.swaps[at];
  const ground = p.kind === 'root' ? '#9ad6f5' : end ? '#ffd34e' : '#ffb0c4';
  const word = w && (end ? [w[1], w[2], w[5]] : [w[1], w[2], '']);
  return html`<div class="screen"><div class="body"><div class=${end ? '' : 'onpink'} style=${{ background: ground, paddingBottom: '18px', flex: 'none' }}>
<${Bar} back=${back} title=${`${p.text} means ${p.means}`} h="h1"/>
<div class="pic" key=${at}><${Pic} box="0 18 390 190" d=${stage(p.pic, w ? w[0] : 'port')}/></div>
${w ? html`<div aria-live="polite" style="padding:12px 20px 0;text-align:center"><${Word} w=${word} size=${word.join('').length > 11 ? 34 : 42} cls=${end ? 'yel' : ''}/><p class="t26" style="margin-top:8px">${cap(w[3])}</p><p style="font-size:16px">${w[4]}</p></div>
<div class="chips" role="group" aria-label="Swap the root">${p.swaps.map((x, i) => html`<button class=${`chip after ${i === at ? 'on root' : ''}`} aria-pressed=${i === at} onClick=${() => set(i)}><b style=${{ fontSize: x[2].length > 8 ? '15px' : x[2].length > 6 ? '17px' : '' }}>${x[2]}</b></button>`)}</div>` : html`<div style="padding:14px 24px 0;text-align:center"><p class="big" style="font-size:52px;line-height:1.1">${p.text}</p><p class="t26">${cap(p.means)}</p></div>`}</div>
<div class="sheet">${(p.notes || []).map(([t, x]) => html`<${Info} t=${t}><${Rich} t=${x}/></${Info}>`)}
${!w && html`<${Info} t="Where it comes from">${p.from}</${Info}>${p.words.map((x) => html`<div><${Word} w=${x} size=${26}/><p>${x[3]}</p></div>`)}<${Info} t="Also hiding in"><b>${p.hidden[0]}</b>, ${p.hidden[1]}</${Info}>`}
${w && html`<${Info} t="Where it comes from">${p.from}</${Info}>`}</div></div>
<div class="foot fade"><${Cta} go=${next}>${nextText}</${Cta}></div></div>`;
}

function Scene({ n, at, children }) {
  return html`<div style="position:relative;width:100%;aspect-ratio:390/372;flex:none"><svg role="img" aria-label=${n === 1 ? 'A little town: a house, a bridge, a tunnel, a balloon, two trees and a sun' : 'The road out of town: a boomerang, a picnic, a rock, a well, a hill with a tunnel, a signpost and two birds'} viewBox="0 0 390 372" style="position:absolute;inset:0;width:100%;height:100%"><g dangerouslySetInnerHTML=${{ __html: scenes[n] }}></g>${at && places[at] && small[at].place.scene === n && html`<g class="mv" style=${{ transform: `translate(${places[at][2]}px,${places[at][3]}px)` }} dangerouslySetInnerHTML=${{ __html: caseMarkup }}></g>`}</svg>${children}</div>`;
}
const Pin = ({ id, known, no, here, go }) => html`<button class=${`pin ${known ? 'known' : ''} ${no ? 'no' : ''} ${here ? 'here' : ''}`} style=${{ left: places[id][0] / 3.9 + '%', top: places[id][1] / 3.72 + '%' }} aria-label=${known ? `${id}-, ${small[id].place.no}` : `Unknown spot ${small[id].place.no}`} onClick=${go}><span>${known ? id + '-' : '?'}</span></button>`;
const inScene = (n) => Object.keys(places).filter((k) => small[k].place.scene === n);
const PlaceInfo = ({ id }) => { const p = small[id]; return html`<h2 class="t30">${id}- is ${p.place.say}</h2><ul style="margin-top:6px">${p.pairs.map(([w, m]) => html`<li><b>${w}</b>, ${m}</li>`)}</ul><p class="note" style="margin-top:6px"><${Rich} t=${p.notes[1][1]}/></p>`; };

function Town({ s, set, day, back, next }) {
  const list = useRef(null); if (!list.current) list.current = L.townList(s, day);
  const [q, setQ] = useState(0), [found, setFound] = useState(false), [wrong, setWrong] = useState(''), missed = useRef(false);
  const goal = list.current[q], p = small[goal], scene = p.place.scene, fresh = useRef(null);
  if (!fresh.current) fresh.current = list.current.filter((t) => !s.found.includes(t));
  const hidden = list.current.slice(q + (found ? 1 : 0));
  const pick = (k) => {
    if (found) return;
    if (k !== goal) { if (hidden.includes(k) || !s.found.includes(k) || k !== goal) { setWrong(k); missed.current = true; buzz('no'); } return; }
    buzz('yes'); setFound(true); setWrong('');
    set((o) => { const m = { ...o, found: o.found.includes(k) ? o.found : [...o.found, k] }; return fresh.current.includes(k) ? L.learn(m, k, day) : missed.current ? L.peek(m, k, day) : m; });
  };
  const more = q < list.current.length - 1;
  const step = () => { if (!more) return next(); missed.current = false; setQ(q + 1); setFound(false); setWrong(''); };
  return html`<div class="screen"><div class="body"><div style="background:#ffb0c4;flex:none">
<${Bar} back=${back} title=${`${s.found.length} of 14 places found`} side=${`${q + 1} of ${list.current.length}`}/>
<h1 class="t30" style="padding:4px 24px 0;display:flex;align-items:center;gap:9px;min-height:50px">Where is <span style="background:#fff;border-radius:14px 0 0 14px;padding:4px 9px 6px 14px">${goal}-</span>?</h1>
<${Scene} n=${scene} at=${found ? goal : ''}>${inScene(scene).map((k) => html`<${Pin} key=${k} id=${k} known=${s.found.includes(k) && !hidden.includes(k)} no=${k === wrong} go=${() => pick(k)}/>`)}</${Scene}></div>
<div aria-live="polite" class="sheet" style="gap:0">${found ? html`<div class="rise"><${PlaceInfo} id=${goal}/></div>` : html`<p style="font-size:18px;min-height:54px">${wrong ? `That spot is ${small[wrong].place.no}. Try ${goal}- somewhere else.` : fresh.current.includes(goal) ? p.place.hint : 'You’ve been here before. Take the case back there.'}</p>${inScene(scene).some((k) => s.found.includes(k) && !hidden.includes(k)) && html`<h2 style="font-size:14px;font-weight:500;color:var(--soft);margin:12px 0 8px">Found so far</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 12px">${inScene(scene).filter((k) => s.found.includes(k) && !hidden.includes(k)).map((k) => html`<p style="display:flex;align-items:center;gap:9px;font-size:16px"><span style="background:#ffb0c4;border-radius:12px 3px 3px 12px;padding:2px 8px 4px 12px;font-family:var(--g);font-weight:700;font-size:19px">${k}-</span>${small[k].place.say}</p>`)}</div>`}`}</div></div>
<div class="foot">${found ? html`<${Cta} go=${step}>${more ? 'Next part' : 'Now guess a word'}</${Cta}>` : html`<div style="height:56px"></div>`}</div></div>`;
}

function TownView({ s, back, go }) {
  const [n, setN] = useState(1), [at, setAt] = useState('in'), known = s.found.includes(at);
  return html`<div class="screen"><div class="body"><div style="background:#ffb0c4;flex:none"><${Bar} back=${back} title="The town" side=${`${s.found.length} of 14 found`} h="h1"/>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:6px 20px 10px">${['In town', 'Out on the road'].map((t, i) => html`<button aria-pressed=${n === i + 1} style=${{ minHeight: '44px', borderRadius: '22px', fontWeight: 600, background: n === i + 1 ? '#10261d' : '#ffffff', color: n === i + 1 ? '#fff' : '#10261d' }} onClick=${() => { setN(i + 1); setAt(inScene(i + 1)[0]); }}>${t}</button>`)}</div>
<${Scene} n=${n} at=${known ? at : ''}>${inScene(n).map((k) => html`<${Pin} key=${k} id=${k} known=${s.found.includes(k)} here=${k === at && known} go=${() => setAt(k)}/>`)}</${Scene}></div>
<div class="sheet" style="gap:0" aria-live="polite">${known ? html`<${PlaceInfo} id=${at}/>` : html`<p style="font-size:18px">Something lives ${small[at].place.no}. You’ll meet it in a later lesson.</p>`}</div></div>
<div class="foot">${known && html`<${Cta} go=${() => go('part', { id: at })}>More about ${at}-</${Cta}>`}</div></div>`;
}

function Guess({ s, set, day, back, next }) {
  const list = L.lessonOf(s).guess, i = Math.min(s.sub, list.length - 1), g = list[i];
  const [at, setAt] = useState(-1), [peeks, setPeeks] = useState(0), solved = at === g.r, color = roots[L.lessonOf(s).root].color;
  const text = g.w.map((x) => x[0]).join(''), upto = solved ? g.w.length : peeks;
  const peek = () => { const id = idOf(g.w[peeks][0]); if (id && g.w[peeks][2] !== 'not') set((o) => (o.parts[id] ? L.peek(o, id, day) : o)); setPeeks(peeks + 1); };
  const go = () => { setAt(-1); setPeeks(0); if (i < list.length - 1) set((o) => ({ ...o, sub: i + 1 })); else next(); };
  return html`<div class="screen" style=${{ background: color }}><div class="body">
<div class="bar"><${Back} x=${true} go=${back}/><div class="steps" role="img" aria-label=${`Word ${i + 1} of ${list.length}`}>${list.map((_, j) => html`<i class=${j <= i ? 'on' : ''}></i>`)}</div></div>
<div style="padding:10px 22px 0"><p style="font-size:18px">${g.b}</p>
<h1 style="margin:6px 0 8px" aria-label=${text}><span class="word" style=${{ fontSize: `min(${text.length > 12 ? 8.6 : 10.6}vw,${text.length > 12 ? 38 : 44}px)` }}>${g.w.map(([t, k]) => html`<span class=${k}>${t}</span>`)}</span></h1>
<p style="font-size:16px;min-height:24px">${upto ? g.w.slice(0, upto).map((x) => `${x[0]} is ${x[2]}`).join(', ') + '.' : 'Read the parts before you read the answers.'}</p>
${!solved && peeks < g.w.length ? html`<button style="min-height:44px;font-size:16px;font-weight:600;text-decoration:underline" onClick=${peek}>Peek at ${g.w[peeks][0]}</button>` : html`<div style="height:10px"></div>`}
<h2 class="t26" style="font-size:24px;margin:0 0 10px">${g.a}</h2>
<div class="opts">${g.o.map(([t], j) => html`<button class=${`opt ${j === at ? (solved ? 'yes' : 'no') : ''}`} onClick=${() => { if (solved) return; setAt(j); buzz(j === g.r ? 'yes' : 'no'); }}><span>${t}</span>${solved && j === g.r && html`<${Icon} d="M5 12.5l5 5 9-11"/>`}</button>`)}</div>
<p aria-live="polite" style="margin-top:12px;min-height:50px;line-height:1.4">${at >= 0 ? g.o[at][1] : ''}</p></div>
<div style="margin-top:auto;padding-top:8px">${solved && html`<div style="padding:0 22px 12px" class="rise"><${Cta} cls="dark" go=${go}>${i < list.length - 1 ? 'Next word' : 'Now build some'}</${Cta}></div>`}<div class="shy" style="height:min(30vw,126px);overflow:hidden"><${Eyes} look="up" roll=${solved}/></div></div></div></div>`;
}

function Build({ s, set, day, back, next }) {
  const l = L.lessonOf(s), b = l.build, i = Math.min(s.sub, 2), g = b.goals[i];
  const [f, setF] = useState(''), [r, setR] = useState(b.r[b.r[0] === g[2] ? 1 : 0]), [e, setE] = useState('');
  const [checked, setChecked] = useState(false), [peeking, setPeeking] = useState(false), [shown, setShown] = useState([]), [said, setSaid] = useState('');
  const [start] = useState(() => s.parts); // labels only show on parts you had never met
  const id = (k) => (k === 'phone' ? 'phon' : k), sp = L.spell(f, r, e), j = L.judge(g, f, r, e), right = checked && j.right;
  const touch = (key, set0, cur, must) => () => {
    if (right) return;
    if (peeking) { setPeeking(false); setChecked(false); setShown([...shown, key]); const p = L.part(id(key)); setSaid(`${L.label(id(key))} is ${p.means}${near(id(key))}. You peeked, so it will be back tomorrow.`); set((o) => L.peek(o, id(key), day)); return; }
    set0(key === cur && !must ? '' : key); setChecked(false); setSaid('');
  };
  const tile = (key, k, set0, cur, must) => { const know = start[id(key)], p = L.part(id(key)); return html`<button class=${`tile ${k} ${key === cur ? 'on' : ''}`} aria-pressed=${key === cur} onClick=${touch(key, set0, cur, must)}>${k === 'front' ? key + '-' : k === 'end' ? '-' + key : key}${(!know || shown.includes(key)) && html`<small>${p.means.split(', ')[0]}</small>`}</button>`; };
  const check = () => {
    if (right) { if (i < 2) { set((o) => ({ ...o, sub: i + 1 })); setF(''); setE(''); setChecked(false); setSaid(''); const n = b.goals[i + 1]; if (r === n[2]) setR(b.r.find((x) => x !== n[2])); } else next(); return; }
    setPeeking(false); setChecked(true); setSaid(''); buzz(j.right ? 'yes' : 'no');
    if (j.right) set((o) => [f, r, e].filter(Boolean).reduce((a, k) => L.learn(a, id(k), day), o));
  };
  const obj = r === 'scope' ? 'spect' : r === 'phone' ? 'phon' : r;
  return html`<div class="screen" style="background:#9ad6f5"><div class="body"><div class="bar"><${Back} x=${true} go=${back}/><div class="steps" role="img" aria-label=${`Word ${i + 1} of 3`}>${[0, 1, 2].map((k) => html`<i class=${k <= i ? 'on' : ''}></i>`)}</div></div>
<div style="padding:8px 24px 0;min-height:104px"><p>Make a word that means</p><h1 class="t30">${g[0]}</h1></div>
<div style="position:relative;width:100%;aspect-ratio:390/212;flex:none"><${Pic} box="0 0 390 212" d=${`<rect y="160" width="390" height="52" fill="#4fa9d8"/><path d="M116 184 L282 184 L328 202 L142 202Z" fill="#2f86b5"/><g transform="translate(195 58) scale(1.12)">${objects[obj]}</g>`}/>
<div class="rootblock">${sp.root}</div>
<button class=${'slot l' + (f ? '' : ' empty')} aria-label=${f ? 'Remove ' + f : 'Empty front'} onClick=${() => { if (!right) { setF(''); setChecked(false); } }}>${f ? sp.front : 'front'}</button>
${b.e.length > 0 && html`<button class=${'slot r' + (e ? '' : ' empty')} aria-label=${e ? 'Remove ' + e : 'Empty end'} onClick=${() => { if (!right) { setE(''); setChecked(false); } }}>${e ? sp.end : 'end'}</button>`}</div>
<div class="sheet" style="gap:9px;padding:14px 18px 8px"><p aria-live="polite" style="min-height:74px;padding:0 6px">${checked ? j.say : peeking ? 'Tap the part you’ve forgotten.' : said || (i === 0 && !f && !e ? 'Tap a part to use it, and swap the middle one too. Labels only show the first time you meet a part.' : `So far you have “${L.literal(f, r, e)}”.`.replace(/“.*”/, `“${sp.word}”`))}</p>
<div class="tiles" style="grid-template-columns:repeat(4,minmax(0,1fr))">${b.f.map((k) => tile(k, 'front', setF, f))}</div><div class="tiles" style="grid-template-columns:repeat(3,minmax(0,1fr))">${b.r.map((k) => tile(k, 'root', setR, r, true))}</div>${b.e.length > 0 && html`<div class="tiles" style="grid-template-columns:repeat(2,minmax(0,1fr))">${b.e.map((k) => tile(k, 'end', setE, e))}</div>`}</div></div>
<div class="foot" style="background:#fff">${right ? html`<${Cta} go=${check}>${i < 2 ? 'Next word' : 'Now crack a long one'}</${Cta}>` : html`<div style="display:grid;grid-template-columns:112px 1fr;gap:10px"><button class="cta line" aria-pressed=${peeking} style=${{ background: peeking ? '#ffd34e' : '#fff' }} onClick=${() => { setPeeking(!peeking); setChecked(false); }}>Peek</button><${Cta} go=${check}>Check</${Cta}></div>`}</div></div>`;
}

function Crack({ s, back, next }) {
  const l = L.lessonOf(s), c = l.crack, [cuts, setCuts] = useState([]), [st, setSt] = useState(0), [msg, setMsg] = useState(''), [pick, setPick] = useState(-1), tries = useRef(0);
  const segs = [0, ...c.cuts].map((a, i) => [c.word.slice(a, [...c.cuts, 99][i]), c.kinds[i]]), n = c.cuts.length, hint = roots[l.root].means.split(',')[0];
  const words = ['', 'one', 'two', 'three', 'four'];
  const check = () => {
    const good = cuts.filter((x) => c.cuts.includes(x)).length; tries.current += 1;
    if (good === n && cuts.length === n) { buzz('yes'); return setSt(1); }
    buzz('no');
    setMsg(!cuts.length ? `Tap a letter first. Look for the part that means ${hint}.` : good === n ? 'All the right cuts are there, and one too many.' : tries.current > 2 && !cuts.includes(c.cuts[0]) ? `One part starts with “${c.word.slice(c.cuts[0], c.cuts[0] + 2)}”.` : tries.current > 3 ? `Try a cut before “${c.word.slice(c.cuts.find((x) => !cuts.includes(x)) ?? c.cuts[0]).slice(0, 3)}”.` : good ? `${cap(words[good])} right, ${good === n ? 'but there are extra ones' : 'but not all of them'}.` : `Not there. Look for the part that means ${hint}.`);
  };
  const toggle = (i) => { if (i) { setCuts(cuts.includes(i) ? cuts.filter((x) => x !== i) : [...cuts, i].slice(-n - 1)); setMsg(''); } };
  const color = roots[l.root].color;
  let band = 0;
  if (st === 0) return html`<div class="screen" style="background:#c2b0ff"><div class="body"><${Bar} back=${back} title="A long one"/>
<div style="padding:14px 22px 0"><h1 class="big" style="font-size:42px;line-height:1.08">Crack it open</h1><p style="font-size:18px;margin-top:8px">It looks like one word, but it’s really ${words[n + 1]}. Tap the letter where each new part starts.</p>
<div class="letters" style="margin-top:30px">${c.word.split('').map((ch, i) => { if (cuts.includes(i)) band++; return html`<button class=${`${cuts.includes(i) ? 'cut' : ''} ${band % 2 ? 'warm' : ''}`} aria-label=${`Cut before letter ${i + 1}, ${ch}`} aria-pressed=${cuts.includes(i)} onClick=${() => toggle(i)}>${ch}</button>`; })}</div>
<p aria-live="polite" style="margin-top:24px;font-size:18px;font-weight:600;min-height:54px">${msg || `One of them means ${hint}.`}</p></div>
<div class="shy" style="margin-top:auto"><${Pic} box="0 0 390 170" d=${'<g fill="#6a4bc9"><rect x="-50" y="122" width="112" height="50" rx="5"/><rect x="70" y="122" width="112" height="50" rx="5"/><rect x="190" y="122" width="112" height="50" rx="5"/><rect x="310" y="122" width="112" height="50" rx="5"/><rect x="250" y="6" width="112" height="50" rx="5"/></g><g fill="#4b2f9e"><rect x="10" y="64" width="112" height="50" rx="5"/><rect x="130" y="64" width="112" height="50" rx="5"/><rect x="250" y="64" width="112" height="50" rx="5"/></g>'}/></div></div><div class="foot" style="background:#4b2f9e"><${Cta} cls="dark" go=${check}>Check the cuts</${Cta}></div></div>`;
  const head = html`<span class="word" style=${{ fontSize: `min(${c.word.length > 12 ? 8.4 : 9.6}vw,40px)` }}>${segs.map(([t, k], i) => html`<span class=${k === 'root' && i && segs[i - 1][1] === 'root' ? 'root2' : k}>${t}</span>`)}</span>`;
  if (st === 1) return html`<div class="screen" style="background:#c2b0ff"><div class="body"><${Bar} back=${back} title=${c.part ? 'One part is new' : 'Look closer'}/>
<div style="padding:16px 22px 0"><h1 aria-label=${c.word}>${head}</h1><p style="font-size:18px;margin-top:14px"><${Rich} t=${c.know}/></p><p style="font-size:18px;margin-top:10px"><${Rich} t=${c.clue}/></p><h2 class="t26" style="margin:20px 0 12px">${c.q}</h2>
<div class="grid2">${c.o.map(([t], i) => html`<button class=${`square ${i === pick ? 'no' : ''}`} onClick=${() => { if (i === c.r) { buzz('yes'); setSt(2); } else { buzz('no'); setPick(i); } }}>${t}</button>`)}</div><p aria-live="polite" style="font-size:18px;margin:16px 0">${pick >= 0 ? c.o[pick][1] : ''}</p></div></div></div>`;
  return html`<div class="screen" style=${{ background: c.scene ? '#c2b0ff' : color }}><div class="body"><${Bar} back=${back} title="Cracked"/>
<div class="pic rise">${c.scene ? html`<${Pic} box="0 0 390 262" d=${street}/>` : html`<${Pic} box="0 0 390 226" d=${`<path d="M0 196 Q90 184 200 194 T390 190 V226 H0Z" fill="#0d4f3c"/><g transform="translate(195 106) scale(2.05)">${finds[c.icon]}</g>`}/>`}</div>
<div class="sheet" style="gap:14px"><h1 class="t30" style="font-size:32px">${c.title}</h1><${Info} t="Where it comes from">${c.from}</${Info}><${Info} t="While you’re here"><b>${c.flip[0]}</b>, ${c.flip[1]}</${Info}></div></div><div class="foot" style="background:#fff"><${Cta} go=${next}>That’s today’s lesson</${Cta}></div></div>`;
}

function Done({ i, s, go }) {
  const l = lessons[i], ids = [...new Set([l.root, l.small, ...l.town, l.crack.part].filter(Boolean))], r = roots[l.root], left = r.dig.length - (s.dug[l.root] || []).length;
  return html`<div class="screen" style=${{ background: r.color }}><div class="body" style="padding:calc(var(--top) + 26px) 24px 0"><h1 class="big" style="font-size:50px;line-height:1.04">That’s ${l.root} for today</h1><p style="margin-top:12px;font-size:18px">You’ve now met these. They’ll come back tomorrow, just before you’d lose them.</p>
<div class="smalls" style="margin-top:20px">${ids.map((id) => html`<button class=${small[id] ? small[id].kind : 'root'} style=${{ background: small[id] && small[id].kind !== 'root' ? (small[id].kind === 'end' ? '#ffd34e' : '#ffffff') : '#0d4f3c', color: !small[id] || small[id].kind === 'root' ? '#fff' : '#10261d' }} onClick=${() => go(roots[id] ? 'family' : 'part', { id })}>${L.label(id)}</button>`)}</div>
<div style="flex:1;display:grid;place-items:center;min-height:150px"><svg aria-hidden="true" viewBox="-56 -50 112 100" style="width:62%;max-height:270px" dangerouslySetInnerHTML=${{ __html: objects[r.obj] }}></svg></div></div>
<div class="foot">${left > 0 && html`<${Cta} cls="dark" go=${() => go('dig', { id: l.root })}>Dig under ${l.root}</${Cta}>`}<button class="textlink" onClick=${() => go('home', {}, true)}>Done for now</button></div></div>`;
}

function Study({ s, set, day, go }) {
  const [list, setList] = useState(() => L.due(s, day).slice(0, 12)), [i, setI] = useState(0), [typed, setTyped] = useState(''), [open, setOpen] = useState(false), [ok, setOk] = useState(false), [wins, setWins] = useState(0), [extra, setExtra] = useState(false), field = useRef(null);
  const known = Object.keys(s.parts), id = list[i], p = id && L.part(id), before = useRef(null);
  const finish = (good) => { before.current = s; setOk(good); setOpen(true); buzz(good ? 'yes' : 'no'); if (field.current) field.current.blur(); set((o) => L.review(o, id, good, day)); };
  const override = () => { setOk(true); set(() => L.review(before.current, id, true, day)); };
  const next = () => { if (ok) setWins(wins + 1); setI(i + 1); setTyped(''); setOpen(false); };
  const color = id ? colorOf(id) : '#79dbd3';
  if (!list.length) return html`<div class="screen"><div class="body" style="padding:calc(var(--top) + 30px) 24px 0"><h1 class="big" style="font-size:44px;line-height:1.06">${known.length ? 'Nothing is fading' : 'Nothing to study yet'}</h1><p style="margin-top:12px;font-size:18px">${known.length ? `Your next part comes back ${L.inDays(Math.min(...known.map((k) => s.parts[k].due)) - day)}.` : 'Meet your first root and it will turn up here tomorrow.'}</p><div style="flex:1;display:grid;place-items:center"><div style="width:100%"><${Eyes} look="up"/></div></div></div><div class="foot" style="padding-bottom:14px"><${Cta} go=${() => (known.length ? (setList([...known].sort((a, b) => L.brightness(s, a, day) - L.brightness(s, b, day) || Math.random() - 0.5).slice(0, 8)), setExtra(true)) : go('home', {}, true))}>${known.length ? 'Practise anyway' : 'Go to today’s root'}</${Cta}></div><${Nav} at="study" go=${go} n=${0}/></div>`;
  if (i >= list.length) return html`<div class="screen" style="background:#79dbd3"><div class="body" style="padding:0 24px;justify-content:center"><h1 class="big" style="font-size:46px;line-height:1.06">${wins === list.length ? 'You kept them all' : `You kept ${wins} of ${list.length}`}</h1><p style="margin-top:14px;font-size:18px">${extra ? 'That was extra practice, so nothing moves further away.' : wins === list.length ? 'They’re bright again, and they can rest for longer this time.' : 'The ones you missed come back tomorrow. The others can rest for longer.'}</p></div><div class="foot"><${Cta} cls="dark" go=${() => go('roots', {}, true)}>See my roots</${Cta}></div></div>`;
  const wait = s.parts[id] ? s.parts[id].due - day : 1, ago = s.parts[id] ? day - s.parts[id].last : 0;
  if (!open) return html`<form class="screen ground" style=${{ background: extra ? color : pale(color) }} onSubmit=${(ev) => { ev.preventDefault(); if (typed.trim()) finish(L.answer(id, typed)); }}><${Bar} x=${true} back=${() => go('home', {}, true)} title=${`${extra ? 'Practice' : 'Fading'}, ${i + 1} of ${list.length}`}/><div class="body" style="padding:0 24px;justify-content:center"><p>${s.parts[id] && s.parts[id].peeked ? 'You peeked at this one.' : ago < 1 ? 'You saw this one today.' : ago === 1 ? 'You saw this one yesterday.' : `Last seen ${ago} days ago.`}</p><h1 class="big" style=${{ fontSize: `min(${L.label(id).length > 7 ? 15 : 24}vw,108px)`, lineHeight: 1.1, letterSpacing: '-2px' }}>${L.label(id)}</h1><label for="answer" class="t26" style="margin:8px 0 10px">What does it mean?</label><input id="answer" class="field" ref=${field} type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck=${false} enterkeyhint="done" placeholder="Type it from memory" value=${typed} onInput=${(ev) => setTyped(ev.target.value)}/></div><div class="foot"><div style="display:grid;grid-template-columns:120px 1fr;gap:10px"><button type="button" class="cta line" onClick=${() => { setTyped(''); finish(false); }}>No idea</button><button type="submit" class="cta dark" style=${{ opacity: typed.trim() ? 1 : 0.55 }}>Check</button></div></div></form>`;
  return html`<div class="screen ground" style=${{ background: color }}><div class="body"><${Bar} x=${true} back=${() => go('home', {}, true)} title=${`${extra ? 'Practice' : 'Fading'}, ${i + 1} of ${list.length}`}/><div class="pic rise"><${Pic} d=${picOf(id)}/></div>
<div class="sheet" style="gap:10px"><p aria-live="polite"><b>${ok ? `You said “${L.tidy(typed)}”. Right${extra ? '.' : `, so it can rest ${L.forDays(wait)}.`}` : typed.trim() ? `You said “${L.tidy(typed)}”. Not quite. Back tomorrow.` : 'No problem. It will be back tomorrow.'}</b>${!ok && typed.trim() ? html` <button style="text-decoration:underline;font-weight:600;min-height:32px" onClick=${override}>I was right</button>` : ''}</p>
<div><h1 class="t30" style="font-size:34px">${L.label(id)} means ${p.means}</h1><p class="note">${p.from}</p></div>${p.words.map((w) => html`<div class=${small[id] && small[id].kind === 'front' ? '' : ''}><${Word} w=${w} size=${27}/><p>${w[3]}</p></div>`)}<p><b>Also hiding in ${p.hidden[0]}</b>, ${p.hidden[1]}</p></div></div><div class="foot" style="background:#fff"><${Cta} go=${next}>Next</${Cta}></div></div>`;
}

function Roots({ s, go, day }) {
  const met = Object.keys(roots).filter((k) => s.parts[k]), fading = L.due(s, day), bits = Object.keys(s.parts).filter((k) => small[k] && !fading.includes(k)), bright = met.filter((k) => !fading.includes(k)), left = 20 - met.length;
  const Card = ({ id }) => { const f = L.brightness(s, id, day), dull = !f, c = colorOf(id), r = roots[id]; return html`<button class=${'card' + (dull ? ' grey' : '')} style=${{ background: mix(pale(c), c, f) }} onClick=${() => (dull ? go('study', {}, true) : go(r ? 'family' : 'part', { id }))}><svg aria-hidden="true" viewBox=${r ? '-54 -48 108 96' : '0 0 390 216'} style=${r ? undefined : 'width:100%'} dangerouslySetInnerHTML=${{ __html: r ? objects[r.obj] : picOf(id) }}></svg><span><b>${L.label(id).split(',')[0]}</b><small>${dull ? 'test me' : L.part(id).means.split(',')[0]}</small></span></button>`; };
  const H = ({ children, link, on }) => html`<div style="display:flex;align-items:center;justify-content:space-between;min-height:44px;margin-top:8px"><h2 class="t26" style="font-size:22px">${children}</h2>${link && html`<button style="min-height:44px;font-weight:600;font-size:16px;text-decoration:underline" onClick=${on}>${link}</button>`}</div>`;
  return html`<div class="screen"><div class="body" style="padding:calc(var(--top) + 12px) 20px 18px;display:block"><div style="display:flex;justify-content:space-between;align-items:center"><h1 class="big" style="font-size:38px;line-height:1.15">My roots</h1><button class="icon" aria-label="About and settings" onClick=${() => go('about')}><${Icon} d="M4 7h16M4 12h16M4 17h16"/></button></div>
<p class="note">${met.length ? 'Colours drain the longer you leave a part.' : 'Every root you meet will hang here in colour.'}</p>
${fading.length > 0 && html`<${H} link=${`Revisit ${fading.length === 1 ? 'it' : 'these ' + fading.length}`} on=${() => go('study', {}, true)}>Fading</${H}><div class="grid3">${fading.slice(0, 9).map((id) => html`<${Card} id=${id}/>`)}</div>${fading.length > 9 && html`<p class="note" style="margin-top:8px">And ${fading.length - 9} more. Study takes them twelve at a time.</p>`}`}
${bright.length > 0 && html`<${H}>Bright roots</${H}><div class="grid3">${bright.map((id) => html`<${Card} id=${id}/>`)}</div>`}
${bits.length > 0 && html`<${H}>Bright small parts</${H}><div class="smalls">${bits.map((id) => { const f = L.brightness(s, id, day), c = small[id].kind === 'root' ? '#9ad6f5' : colorOf(id); return html`<button class=${small[id].kind} style=${{ background: mix(pale(c), c, f), color: f ? '#10261d' : '#46584f' }} onClick=${() => (f ? go('part', { id }) : go('study', {}, true))}>${L.label(id).split(',')[0]}</button>`; })}</div>`}
<${H}>Go wandering</${H}><button style="width:100%;margin-top:8px;border-radius:18px;background:#ffb0c4;padding:12px 18px;text-align:left;display:flex;align-items:center;gap:14px" onClick=${() => go('townview')}><svg aria-hidden="true" width="58" height="52" viewBox="-54 -48 108 96" dangerouslySetInnerHTML=${{ __html: finds.house }}></svg><span style="flex:1"><b class="t26" style="font-size:20px;display:block">The town</b><span style="font-size:15px">${s.found.length} of 14 places found</span></span></button><button style="width:100%;margin-top:8px;border-radius:18px;background:#ff7d47;padding:12px 18px;text-align:left;display:flex;align-items:center;gap:14px" onClick=${() => go('latin', { id: met.length ? roots[met[met.length - 1]].latin : 'specere' })}><svg aria-hidden="true" width="58" height="52" viewBox="-54 -48 108 96" dangerouslySetInnerHTML=${{ __html: finds.key }}></svg><span style="flex:1"><b class="t26" style="font-size:20px;display:block">The Latin rabbit hole</b><span style="font-size:15px">${s.latin.length} of ${Object.keys(latin).length} old words found</span></span></button>
${left > 0 && html`<p class="note" style="margin-top:16px">${left} more root${left === 1 ? '' : 's'} to meet, one lesson at a time.</p>`}</div><${Nav} at="roots" go=${go} n=${fading.length}/></div>`;
}

function Family({ id, s, go, back }) {
  const r = roots[id], [at, set] = useState(Math.min(6, r.family.length - 1)), sel = r.family[at];
  const plain = (w) => (w[0] + w[1] + w[2]).replace(/~/g, '');
  const cur = L.finished(s) ? null : L.lessonOf(s), locks = cur && cur.root === id ? [...cur.guess.map((g) => g.w.map((x) => x[0]).join('')), cur.crack.word] : [];
  const lock = (w) => locks.includes(plain(w)) && s.step < 6;
  return html`<div class="screen"><${Bar} back=${back} title=${`The ${L.label(id).split(',')[0]} family`} h="h1"/><div aria-live="polite" style="padding:2px 24px 10px;min-height:112px;flex:none"><p class="big" style="font-size:36px;line-height:1.15">${plain(sel)}</p>${lock(sel) ? html`<p><b>You’ll meet this one today</b></p><p class="note">What could it mean?</p>` : html`<p><b>${cap(sel[3])}</b></p><p class="note">${cap(sel[4])}</p>`}</div>
<div class="body"><div class="family" style=${{ '--hi': mix(r.color, '#ffffff', 0.68), flex: '1 0 auto', display: 'grid', gridAutoRows: 'minmax(44px,1fr)' }}><div class="stem" aria-hidden="true"></div>${r.family.map((w, i) => html`<button class=${i === at ? 'on' : ''} aria-pressed=${i === at} aria-label=${plain(w)} onClick=${() => set(i)}><span>${''}</span><span class="m" style="grid-column:2;grid-row:1">${w[1]}</span>${w[0] && html`<span class=${'p' + (lock(w) ? ' hid' : '')} style="grid-column:1;grid-row:1">${w[0].replace('~', '')}</span>`}${lock(w) ? html`<em style="grid-column:3;grid-row:1">not met yet</em>` : w[2] && html`<span class="e" style="grid-column:3;grid-row:1">${w[2].replace('~', '')}</span>`}</button>`)}</div></div>
<div style=${{ background: r.color, flex: 'none', position: 'relative', height: 'calc(var(--bot) + 128px)', overflow: 'hidden' }}><svg aria-hidden="true" viewBox="0 0 390 150" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><g fill="#0d4f3c"><path d="M148.200 -1 L253.500 -1 C249 50 238 92 222 160 L186 160 C176 100 156 60 148.200 -1Z"/><path d="M224 98 C262 126 320 108 392 120 L392 130 C320 122 260 148 210 134Z"/><path d="M172 78 C140 114 90 118 34 114 C90 130 150 130 190 114Z"/></g></svg>
<p style="position:absolute;left:24px;top:14px;font-size:14px;line-height:19px">${r.lang || 'Latin'}<br/><b class="t26" style="font-size:23px">${r.latin}</b><br/>${latin[r.latin][1].split(', in')[0].split(', from')[0]}</p>
<button style="position:absolute;right:18px;top:22px;height:50px;padding:0 20px;border-radius:25px;background:#10261d;color:#fff;font-family:var(--g);font-weight:700;font-size:18px" onClick=${() => go('dig', { id })}>Dig down</button></div></div>`;
}

const spots = { 5: [[76, 26], [314, 26], [76, 184], [314, 184], [195, 288]], 4: [[76, 26], [314, 26], [76, 184], [314, 184]], 3: [[76, 26], [314, 26], [195, 288]] };
function Dig({ id, s, set, go, back }) {
  const r = roots[id], dug = s.dug[id] || [], n = r.dig.length, pos = spots[n], [at, setAt] = useState(() => { const k = r.dig.findIndex((d) => !dug.includes(d[0])); return k < 0 ? 0 : k; });
  const d = r.dig[at], has = dug.includes(d[0]), link = d[3].map((x) => x[0]).reverse().find((w) => latin[w]) || r.latin;
  return html`<div class="screen"><${Bar} back=${back} title=${`Under ${r.latin}, ${latin[r.latin][1].split(', in')[0].split(', from')[0]}`} side=${`${dug.length} of ${n}`} h="h1"/><div class="body"><div style="position:relative;width:100%;aspect-ratio:390/438;flex:none"><svg role="img" aria-label=${`${n} things buried among the roots of ${r.latin}`} viewBox="0 0 390 438" style="position:absolute;inset:0;width:100%;height:100%"><g dangerouslySetInnerHTML=${{ __html: digScene(r.color) }}></g>${r.dig.map((x, i) => html`<g class=${dug.includes(x[0]) ? '' : 'sil'} transform=${`translate(${pos[i][0]} ${pos[i][1] + 68})`} dangerouslySetInnerHTML=${{ __html: finds[x[1]] || objects[x[1]] }}></g>`)}</svg>
${r.dig.map((x, i) => html`<button class=${i === at ? 'on' : ''} aria-pressed=${i === at} style=${{ '--c': r.color, position: 'absolute', left: pos[i][0] / 3.9 + '%', top: pos[i][1] / 4.38 + '%', width: '32%', height: '32%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick=${() => setAt(i)}><span class=${'tag' + (dug.includes(x[0]) ? ' dug' : '')}>${x[0]}</span></button>`)}</div>
<div class="sheet" aria-live="polite" style="gap:10px;padding-top:14px">${has ? html`<div class="ladder rise">${d[3].map(([w, m]) => html`<p><b>${w}</b><span>${m}</span></p>`)}<p><b>${d[0]}</b><span>${d[4]}</span></p></div><p class="note">${d[5]}</p>` : html`<h2 class="t30">${d[2]}</h2><p>Have a guess, then dig. Nothing down here is ever tested.</p>`}</div></div>
<div class="foot">${has ? html`<${Cta} go=${() => go('latin', { id: link })}>Follow the ${r.lang || 'Latin'}</${Cta}>` : html`<${Cta} go=${() => { buzz('yes'); set((o) => ({ ...o, dug: { ...o.dug, [id]: [...(o.dug[id] || []), d[0]] } })); }}>Dig it up</${Cta}>`}</div></div>`;
}

function Latin({ id, s, set, back, handle }) {
  const [trail, setTrail] = useState([id]), at = trail[trail.length - 1], e = latin[at], body = useRef(null), total = Object.keys(latin).length;
  useEffect(() => { if (!s.latin.includes(at)) set((o) => (o.latin.includes(at) ? o : { ...o, latin: [...o.latin, at] })); if (body.current) body.current.scrollTop = 0; }, [at]);
  handle.current = trail.length > 1 ? () => setTrail(trail.slice(0, -1)) : null;
  useEffect(() => () => { handle.current = null; }, []);
  const greek = / in Greek/.test(e[1]), last = trail.slice(-3), gloss = (k) => latin[k][1].split(', from')[0];
  return html`<div class="screen"><div class="ground" style=${{ background: e[0], flex: 'none', paddingBottom: '16px' }}><div class="bar"><${Back} go=${back}/><div style="display:flex;overflow:hidden">${last.map((w, i) => html`<button style=${{ minHeight: '44px', padding: '0 5px', fontSize: '15px', fontWeight: i === last.length - 1 ? 600 : 500, textDecoration: i === last.length - 1 ? 'none' : 'underline' }} onClick=${() => setTrail(trail.slice(0, trail.length - last.length + i + 1))}>${w}</button>`)}</div></div><div style="padding:0 24px"><p style="font-size:15px;line-height:20px">${greek ? 'Greek' : 'Latin'}</p><h1 class="big" style=${{ fontSize: at.length > 9 ? '48px' : '56px', lineHeight: 1.03 }}>${at}</h1><p style="font-size:18px;margin-top:2px">${cap(e[1].replace(', in Greek', ''))}</p></div></div>
<div class="body" ref=${body}><div class="rise" key=${at} style="padding:14px 24px 8px"><p>${e[2]}</p><div class="senses" style=${{ '--c': e[0], marginTop: '13px' }}>${e[3].map(([t, ws]) => html`<div><h2>${cap(t)}</h2>${ws.map(([w, h]) => html`<p><b>${w}</b>, ${h}</p>`)}</div>`)}</div></div>
<div style="margin-top:auto;padding:8px 20px calc(var(--bot) + 16px)"><h2 style="font-size:15px;font-weight:500;color:var(--soft);margin:0 4px 6px">Joined to</h2><div class="grid2" style="gap:8px">${e[4].map((k, i) => { const seen = s.latin.includes(k); return html`<button class=${'link' + (seen ? ' seen' : '')} style=${e[4].length % 2 && i === e[4].length - 1 ? 'grid-column:1/-1' : ''} onClick=${() => setTrail([...trail, k])}><b>${k}</b><small>${gloss(k)}</small></button>`; })}</div><p class="note" style="font-size:15px;margin:10px 4px 0">${s.latin.length >= total ? `You’ve found all ${total} old words down here` : `${s.latin.length} of ${total} old words found. Green ones are new`}</p></div></div></div>`;
}

function About({ back, set, go }) {
  const [sure, setSure] = useState(false);
  return html`<div class="screen"><${Bar} back=${back} title="About" h="h1"/><div class="body" style="padding:10px 24px 24px;gap:18px"><div><${Word} w=${['', 'ety', 'mology']} size=${44}/><p style="margin-top:8px">Greek <b>etymos</b> meant true. The Greeks thought that if you dug far enough into a word, you’d find its true meaning.</p></div>
<${Info} t="How it remembers">Everything you meet comes back the next day. Each time you get it right it rests longer: 3 days, a week, 16 days, and on to 6 months. Get it wrong, or peek, and it’s back tomorrow.</${Info}><${Info} t="Where the word histories come from">Checked against Wiktionary’s published etymologies and other dictionaries. Where scholars disagree the app says probably, or leaves it out.</${Info}><${Info} t="Your progress">It’s kept on this phone. The app never goes online.</${Info}><${Info} t="Made with">Gabarito and Instrument Sans (SIL Open Font Licence), Preact (MIT), htm (Apache 2.0)</${Info}>
<button class="cta line" style=${{ background: sure ? '#ffd34e' : 'none' }} onClick=${() => { if (!sure) return setSure(true); set(() => L.fresh()); go('home', {}, true); }}>${sure ? 'Tap again to forget everything' : 'Start again from nothing'}</button></div></div>`;
}

const tabs = ['home', 'study', 'roots'];
function App() {
  const [s, setS] = useState(load), [stack, setStack] = useState([{ name: 'home' }]), [day, setDay] = useState(now), handle = useRef(null), ref = useRef(stack);
  ref.current = stack;
  const set = (f) => setS((o) => { const n = f(o); if (n !== o) store(n); return n; });
  const go = (name, p = {}, root) => setStack((st) => (root ? (name === 'home' ? [{ name }] : [{ name: 'home' }, { name, k: Date.now() }]) : [...st, { name, ...p, k: Date.now() }]));
  const back = () => { if (handle.current) { handle.current(); return true; } if (ref.current.length > 1) { setStack((st) => st.slice(0, -1)); return true; } return false; };
  useEffect(() => { window.appBack = back; const wake = () => { if (!document.hidden) setDay(now()); }; document.addEventListener('visibilitychange', wake); window.addEventListener('focus', wake); window.__wake = wake; return () => {}; });
  const r = stack[stack.length - 1], up = () => { handle.current = null; back(); }, step = () => set((o) => L.advance(o, day));
  const screen = () => {
    if (r.name === 'lesson') {
      if (L.finished(s)) return html`<${Home} s=${s} go=${go} day=${day}/>`;
      const l = L.lessonOf(s), at = L.STEPS[s.step], key = s.lesson + at, home = () => go('home', {}, true);
      if (at === 'meet') return html`<${Meet} key=${key} id=${l.root} go=${go} back=${home} next=${() => { set((o) => L.learn(o, l.root, day)); step(); }} nextText=${`Next: meet ${small[l.small].text}`}/>`;
      if (at === 'small') return html`<${Small} key=${key} id=${l.small} back=${home} next=${() => { set((o) => L.learn(o, l.small, day)); step(); }} nextText=${small[l.small].place ? 'Find where it lives' : 'Back to the town'}/>`;
      if (at === 'town') return html`<${Town} key=${key} s=${s} set=${set} day=${day} back=${home} next=${step}/>`;
      if (at === 'guess') return html`<${Guess} key=${key + s.sub} s=${s} set=${set} day=${day} back=${home} next=${step}/>`;
      if (at === 'build') return html`<${Build} key=${key} s=${s} set=${set} day=${day} back=${home} next=${step}/>`;
      return html`<${Crack} key=${key} s=${s} back=${home} next=${() => { const i = s.lesson; if (l.crack.part) set((o) => L.learn(o, l.crack.part, day)); step(); setStack([{ name: 'home' }, { name: 'done', i }]); }}/>`;
    }
    const p = { s, set, day, go, back: up };
    return { home: () => html`<${Home} ...${p}/>`, study: () => html`<${Study} key=${r.k} ...${p}/>`, roots: () => html`<${Roots} ...${p}/>`, family: () => html`<${Family} key=${r.k} id=${r.id} ...${p}/>`, dig: () => html`<${Dig} key=${r.k} id=${r.id} ...${p}/>`, latin: () => html`<${Latin} key=${r.k} id=${r.id} handle=${handle} ...${p}/>`, townview: () => html`<${TownView} ...${p}/>`, about: () => html`<${About} ...${p}/>`, done: () => html`<${Done} i=${r.i} ...${p}/>`, part: () => html`<${Small} key=${r.id} id=${r.id} back=${up} next=${up} nextText="Back"/>` }[r.name]();
  };
  return screen();
}
window.setInsets = (t, b) => { const d = document.documentElement.style; d.setProperty('--top', t + 'px'); d.setProperty('--bot', b + 'px'); };
render(html`<${App}/>`, document.getElementById('app'));
