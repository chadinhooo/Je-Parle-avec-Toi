/* Phrases au hasard (test répété, sans navigateur) : node tests/t_fuzz_grammar.js [graine] [nombre]
   Des milliers de suites de mots tirées au hasard, pour chaque langue (fr, en-US, en-GB) et chaque aide (complète, un peu, mot à mot).
   La phrase produite ne doit jamais être cassée : pas de « undefined », pas d'espace double, pas d'élision devant une consonne
   (« j'm »), « de le » toujours contracté, une majuscule au début et un point à la fin. Toute erreur est affichée avec sa graine. */
const path = require('path');
const D = require(path.join(__dirname, '../sources-ensemble/words.js'));
Object.assign(global, D);
const G = require(path.join(__dirname, '../sources-ensemble/grammar.js'));

const SEED = +(process.argv[2] || 1), N = +(process.argv[3] || 1500);
let seed = SEED >>> 0;
const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];

const LANGS = ['fr', 'en-US', 'en-GB'], HELPS = ['full', 'some', 'none'];
const AIDE = { id: 'aide', k: 'thing', fr: D.CORE[3].fr.noun, en: D.CORE[3].en.noun };
const isFR = (l) => l === 'fr';
const usable = (w, lang, help) => {
  if (w.only && w.only !== (isFR(lang) ? 'fr' : 'en')) return false;
  if (w.cat === 'small' && help === 'full') return false;
  return !!(isFR(lang) ? w.fr : w.en);
};

function problems(s, lang) {
  const out = [];
  if (typeof s !== 'string') return ['pas un texte'];
  if (!s) return out;
  if (/undefined|null|NaN|\[object|function/.test(s)) out.push('mot technique');
  if (/\s{2,}/.test(s)) out.push('espace double');
  if (/\s[,.]/.test(s) || /,[^\s]/.test(s.replace(/\d,\d/g, ''))) out.push('virgule ou point mal placé');
  if (/(,,|\.\.|,\.|\.,)/.test(s)) out.push('ponctuation doublée');
  if (/'\s|\s'/.test(s)) out.push('apostrophe détachée');
  if (!/^(\p{Lu}|[0-9«“"])/u.test(s)) out.push('pas de majuscule');
  if (!/[.?!]$/.test(s)) out.push('pas de point final');
  if (isFR(lang)) {
    if (/(^|[\s,])(j|m|t|s|n|l|d|c|qu)'(?![aeiouyhéèêëàâäîïôöûüœæ])/i.test(s)) out.push('élision devant une consonne');
    if (/(^|\s)(de|à) (le|les) /i.test(s)) out.push('« de le » ou « à le » non contracté');
  }
  return out;
}

let n = 0, bad = 0;
const shown = [];
for (const lang of LANGS) for (const help of HELPS) {
  const words = D.WORDS.filter((w) => usable(w, lang, help)), starters = D.STARTERS;
  for (let i = 0; i < N; i++) {
    const len = 1 + Math.floor(rnd() * 6), toks = [];
    for (let j = 0; j < len; j++) {
      const r = rnd();
      if (r < 0.12) toks.push({ t: 'st', id: pick(starters).id });
      else if (r < 0.15) toks.push({ t: 'more' });
      else if (r < 0.17) toks.push({ t: 'w', w: AIDE });
      else toks.push({ t: 'w', w: pick(words) });
    }
    const g = pick(['m', 'f']);
    let s, err = null;
    try { s = G.compose(toks, lang, { g, auto: help === 'full', subj: rnd() < 0.5, help }); } catch (e) { err = e.message; }
    n++;
    const pb = err ? ['plantage : ' + err] : problems(s, lang);
    if (pb.length) {
      bad++;
      if (shown.length < 25) shown.push(`${lang} ${help} [${toks.map((x) => (x.t === 'st' ? '@' + x.id : x.t === 'more' ? '+' : x.w.id)).join(' ')}] → ${JSON.stringify(s)} : ${pb.join(', ')}`);
    }
  }
}
shown.forEach((l) => console.log('ÉCHEC ' + l));
console.log(`${bad ? 'ÉCHEC' : 'OK  '} ${n} phrases au hasard (graine ${SEED}) : ${bad} cassée(s)`);
if (bad) process.exitCode = 1;
