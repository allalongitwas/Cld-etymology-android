// Builds js/lexicon.js: every front + root + end that is a real English word, with how it is spelled.
// Run: node tools/make-lexicon.mjs <word-list.json>   (word list: npm package an-array-of-english-words)
import fs from 'node:fs';
const words = new Set(JSON.parse(fs.readFileSync(process.argv[2])));
const fronts = { '': [''], trans: ['trans', 'tran', 'tra'], re: ['re'], in: ['in', 'im'], sub: ['sub', 'sup', 'sus', 'su'], con: ['con', 'com', 'cor'], pre: ['pre'], contra: ['contra'], inter: ['inter'], ex: ['ex', 'e'], per: ['per'], de: ['de'], ob: ['ob', 'op', 'o'], dis: ['dis', 'di'], pro: ['pro'] };
const roots = {
  port: { '': ['port'], er: ['port'], able: ['port'], ion: ['portat'], ive: ['port'] },
  mit: { '': ['mit', 'miss'], er: ['mitt', 'miss'], able: ['mitt', 'miss'], ion: ['miss'], ive: ['miss'] },
  spect: { '': ['spect', 'pect'], er: ['spect'], able: ['spect'], ion: ['spect'], ive: ['spect'] },
  struct: { '': ['struct'], er: ['struct'], able: ['struct'], ion: ['struct'], ive: ['struct'] },
  dict: { '': ['dict'], er: ['dict'], able: ['dict'], ion: ['dict'], ive: ['dict'] },
  ven: { '': ['vene', 'vent'], er: ['ven', 'vent'], able: ['vent'], ion: ['vent'], ive: ['vent'] },
  duct: { '': ['duct', 'duce'], er: ['duct', 'duc'], able: ['duct', 'duc'], ion: ['duct'], ive: ['duct', 'duc'] },
  ject: { '': ['ject'], er: ['ject'], able: ['ject'], ion: ['ject'], ive: ['ject'] },
  tract: { '': ['tract'], er: ['tract'], able: ['tract'], ion: ['tract'], ive: ['tract'] },
  script: { '': ['script', 'scribe'], er: ['scrib'], able: ['scrib'], ion: ['script'], ive: ['script'] },
  rupt: { '': ['rupt'], er: ['rupt'], able: ['rupt'], ion: ['rupt'], ive: ['rupt'] },
  vert: { '': ['vert', 'verse'], er: ['vert'], able: ['vert', 'vers'], ion: ['vers'], ive: ['vers'] },
  voc: { '': ['voke'], er: ['vok'], able: ['voc', 'vok'], ion: ['vocat'], ive: ['vocat'] }
};
const ends = { '': [''], er: ['er', 'or'], able: ['able', 'ible'], ion: ['ion'], ive: ['ive'] };
const skip = new Set('venter transmittible traduce traducer traduction transverter traversable remissible revoker rejectible indictor inventible subvene subduct subtractor comport conducible constructible corruptor intermitter eventer educe educable extractible evoker demiss pervert perverter perversion perversive destruct disport obvert distracter distractor distractible interruptor interrupter provokable provoker proscriber proscription contractible invoker convoker inducer tranship reverter transductive transect transcriber transcribable diverter reversible1 converted scriber scribable tractive vocable vocative transportive transmissive transduce transductor traducible transduct transduction traductive traject trajection transversable transversion remittable remissive reductor rejective rescript revertible immit immission inspectable inspective instructible indiction indicter inventable inductor inducible injective injectable inscriber inscribable inscriptive inversive invocable invocative subduce subduction substruct substruction subvention subjectable submittable suspectable suspector suspecter subscribable subscriptive committer committable constructer constructable conductible conject convocative corrupter corruptive premiss prevene prescript prescriptive prescriber prerupt contradictable contradictive contradicter contradictor contravener intermit intermittor intermissive interdictor interdictive interjector interscribe interruptive exporter exportable evener educt eductor educible eduction eductive ejective ejectable escribe eruptible evert evertor eversible eversion evocable permitter pervertible deportable demit demission demissive destructor deductor detractive deject omitter omissible omissive obvention overt obversion dismissible dismission disject disjection distractable distractive divertible diverter promissor promissive prospection producible proscript proscriptive protractible protractive provocable specter missable missible subtracter subverter transmittable describable descriptor extractable extractive contractable contractive convertor converter impeller misser rejectable respective1 retractive scriptor projectable projective objectionable submissible prescribable transportable1'.split(' '));
const out = {}, extra = JSON.parse(fs.existsSync('tools/extra.json') ? fs.readFileSync('tools/extra.json') : '{}');
for (const f in fronts) for (const r in roots) for (const e in ends) {
  if (!f && !e) continue;
  const spelt = e === 'er' && ['struct', 'spect', 'dict', 'ven', 'duct', 'ject', 'tract', 'rupt'].includes(r) ? ['or', 'er'] : ends[e];
  for (const a of fronts[f]) for (const b of roots[r][e]) for (const c of spelt) {
    const w = a + b + c;
    if (words.has(w) && !skip.has(w) && !out[`${f}|${r}|${e}`]) out[`${f}|${r}|${e}`] = [a, b, c].join('+');
  }
}
Object.assign(out, extra);
fs.writeFileSync('app/src/main/assets/www/js/lexicon.js', '// Made by tools/make-lexicon.mjs. front|root|end: how the real word is spelled.\nexport const lexicon = ' + JSON.stringify(out).replace(/","/g, '",\n  "').replace('{', '{\n  ') + ';\n');
console.log(Object.keys(out).length); console.log(Object.values(out).map((x) => x.replace(/\+/g, '')).join(' '));
