/* 4.21 : mot ajouté rempli tout seul (type, rubrique, le / la, chez…, prénom) d'après le mot tapé */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = 'http://localhost:8765/ensemble/';
async function start(b, vp, cs = 'light', o = {}) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale: o.lang === 'en-US' ? 'en-US' : 'fr-FR' });
  await ctx.addInitScript(() => { window.__said = []; const o = window.speechSynthesis; if (o) { o.speak = (u) => { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 10); }; } });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  if (o.lang) await p.click(`[data-do=lang][data-v="${o.lang}"]`);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', o.name || 'Lina'); await p.click(`label:has(input[name=lvl][value="${o.lvl || 3}"])`);
  if (o.g) await p.click(`label:has(input[name=g][value="${o.g}"])`).catch(() => {});
  await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(250);
  return { p, errs };
}
const F = 'form[data-form=word]';
/* fermer la fiche d'abord (retour de l'historique), puis rouvrir l'ajout */
const openForm = async (p, cat) => {
  if (await p.evaluate(() => !!U.layer)) { await p.evaluate(() => closeLayer()); await p.waitForTimeout(250); }
  await p.evaluate((c) => { U.pcat = c; U.editWord = 'new'; openSheet(() => wordForm()); }, cat); await p.waitForTimeout(150);
};
const type = (p, w) => p.fill(`${F} input[name=w]`, w).then(() => p.waitForTimeout(80));
const state = (p) => p.evaluate((F) => {
  const f = document.querySelector(F), k = (f.querySelector('input[name=k]:checked') || {}).value, grp = detGroup(k);
  const det = grp ? f.querySelector(`.det-${grp} input:checked`) : null;
  return { k, cat: f.cat.value, det: det ? det.closest('label').textContent.trim() : null, hint: document.querySelector('#wGuess').textContent, ex: document.querySelector('#wPrev').textContent, detShown: grp ? !f.querySelector('.det-' + grp).hidden : null };
}, F);
const save = async (p) => { await p.click(`${F} button[type=submit]`); await p.waitForTimeout(250); return p.evaluate(() => P().custom[P().custom.length - 1]); };

(async () => {
  const b = await chromium.launch();
  /* 1. Téléphone, français, depuis « Mes mots » */
  let { p, errs } = await start(b, { width: 390, height: 844 }, 'light', { g: 'f' });
  await openForm(p, 'mine');
  await type(p, 'piscine');
  let s = await state(p);
  ok(s.k === 'place' && s.det === 'la' && s.cat === 'places' && s.detShown, '« piscine » : Lieu, « la », rubrique Lieux', s);
  ok(/existe déjà/.test(s.hint) && /Lieux/.test(s.hint), '« piscine » : prévient que le mot existe déjà dans Lieux', s.hint);
  ok(/Je vais à la piscine\./.test(s.ex), 'exemple « Je vais à la piscine. »', s.ex);
  /* « boulangerie » est un mot de l'appli depuis 4.27 : on teste avec « mairie » (dictionnaire) */
  await type(p, 'mairie'); s = await state(p);
  ok(s.k === 'place' && s.det === 'la' && /vérifiez/.test(s.hint) && /à la mairie/.test(s.ex), '« mairie » : Lieu, « la », message « vérifiez »', s);
  let w = await save(p);
  ok(w && w.cat === 'places' && w.k === 'place' && w.fr.w === 'mairie' && w.fr.g === 'f' && w.fr.a === 'def', 'enregistré : mairie, Lieux, la', w);
  ok(await p.evaluate((id) => GRAMMAR.compose([{ t: 'st', id: 'go' }, { t: 'w', w: word(id) }], 'fr', { g: 'f' }), w.id) === 'Je vais à la mairie.', 'phrase « Je vais à la mairie. »');
  ok(await p.evaluate((id) => catIds('places').includes(id) && label(word(id)) === 'mairie', w.id), 'la case « mairie » est dans Lieux');
  await openForm(p, 'mine'); await type(p, 'mairie'); s = await state(p);
  ok(/déjà ajouté/.test(s.hint), 'retaper « mairie » : « Vous avez déjà ajouté ce mot »', s.hint);

  const cases = [
    ['la trottinette', { k: 'thing', det: 'la', cat: 'things' }, /Je veux la trottinette\./, { w: 'trottinette', g: 'f', a: 'def' }],
    ['des lasagnes', { k: 'food', det: 'des', cat: 'food' }, /Je veux des lasagnes\./, { w: 'lasagnes', g: 'f', a: 'part', pl: 1 }],
    ['mes baskets', { k: 'thing', det: 'mes', cat: 'things' }, /Je veux mes baskets\./, { w: 'baskets', g: 'f', a: 'poss', pl: 1 }],
    ['tonton', { k: 'person', det: 'prénom', cat: 'people' }, /Où est Tonton \?/, { w: 'Tonton', a: 'name' }],
    ['Lucas', { k: 'person', det: 'prénom', cat: 'people' }, /Où est Lucas \?/, { w: 'Lucas', a: 'name' }],
    ['mes grands-parents', { k: 'person', det: 'mes', cat: 'people' }, /Où sont mes grands-parents \?/, { w: 'grands-parents', a: 'poss', pl: 1 }],
    ['chez Mamie Jo', { k: 'place', det: 'chez…', cat: 'places' }, /Je vais chez Mamie Jo\./, { w: 'Mamie Jo', a: 'chez' }],
    ['à Lyon', { k: 'place', det: 'à (ville)', cat: 'places' }, /Je vais à Lyon\./, { w: 'Lyon', a: 'ville' }],
    ['faire du roller', { k: 'verb', cat: 'do' }, /Je veux faire du roller\./, { inf: 'faire du roller' }],
    ['se baigner', { k: 'verb', cat: 'do' }, /Je veux me baigner\./, { inf: 'se baigner' }],
    ['sportif', { k: 'feel', cat: 'feel' }, /Je veux sportif|./, { m: 'sportif', w: 'sportif' }],
    ['bonne nuit', { k: 'social', cat: 'talk' }, /./, { p: 'bonne nuit' }]
  ];
  for (const [txt, exp, ex, data] of cases) {
    await openForm(p, 'mine'); await type(p, txt); s = await state(p);
    const bad = Object.keys(exp).filter((k) => s[k] !== exp[k]);
    ok(!bad.length && ex.test(s.ex), `« ${txt} » rempli tout seul`, s);
    w = await save(p);
    const d = w.fr, badD = Object.keys(data).filter((k) => d[k] !== data[k]);
    ok(!badD.length, `« ${txt} » enregistré comme il faut`, d);
  }
  /* description : le texte de la case n'est plus vide, y compris pour un mot enregistré avant */
  ok(await p.evaluate(() => { const w = P().custom.find((c) => c.k === 'feel'); return label(w); }) === 'sportif', 'description ajoutée : case « sportif »');
  ok(await p.evaluate(() => label({ id: 'u_old2', custom: 1, k: 'feel', cat: 'feel', fr: { m: 'rêveur' } })) === 'rêveur', 'description enregistrée avant (seulement « m ») : texte affiché');
  ok(await p.evaluate(() => GRAMMAR.compose([{ t: 'st', id: 'am' }, { t: 'w', w: P().custom.find((c) => c.k === 'feel') }], 'fr', { g: 'f' })) === 'Je suis sportive.', 'phrase « Je suis sportive. » (fille)');

  /* 2. Un choix fait à la main n'est plus changé */
  await openForm(p, 'mine'); await type(p, 'Jules');
  await p.click(`${F} label:has(input[name=k][value=thing])`); await p.waitForTimeout(80);
  await type(p, 'piscine'); s = await state(p);
  ok(s.k === 'thing', 'type choisi à la main (Objet) : gardé quand le mot change', s);
  await p.selectOption(`${F} select[name=cat]`, 'play'); await p.waitForTimeout(80);
  await type(p, 'boulangerie'); s = await state(p);
  ok(s.cat === 'play', 'rubrique choisie à la main : gardée', s);
  await openForm(p, 'mine'); await type(p, 'gaufre');
  await p.click(`${F} .det-noun label:has(input[value="3"])`); await p.waitForTimeout(80);
  await type(p, 'gaufres'); s = await state(p);
  ok(s.det === 'un', '« le / la » choisi à la main : gardé', s);

  /* 3. Dossier ouvert : il compte pour un mot inconnu ; un dossier créé par l'adulte est gardé */
  await openForm(p, 'food'); await type(p, 'kumquat'); s = await state(p);
  ok(s.k === 'food' && s.cat === 'food' && /du kumquat/.test(s.ex), 'mot inconnu tapé dans Nourriture : « Je veux du kumquat. »', s);
  await openForm(p, 'places'); await type(p, 'Jacques'); s = await state(p);
  ok(s.k === 'place' && s.det === 'chez…', 'prénom tapé dans Lieux : « chez… »', s);
  const fid = await p.evaluate(() => { const id = 'f_test'; P().folders.push({ id, name: 'Vacances', ic: 'etoile', col: 'neutral' }); save(); return id; });
  await openForm(p, fid); await type(p, 'plage'); s = await state(p);
  ok(s.cat === fid && s.k === 'place', 'dossier « Vacances » créé par l’adulte : gardé, type Lieu quand même', s);
  ok(!errs.length, 'aucune erreur (téléphone, clair)', errs);
  await p.context().close();

  /* 4. Anglais, tablette en sombre */
  ({ p, errs } = await start(b, { width: 1024, height: 768 }, 'dark', { lang: 'en-US', name: 'Sam' }));
  const en = [
    ['blueberries', { k: 'food', det: 'some', cat: 'food' }, /I want some blueberries\./, { w: 'blueberries', t: 'mass', pl: 1 }], /* « grapes » est un mot de l'appli depuis 4.27 */
    ['the library', { k: 'place', det: 'the', cat: 'places' }, /I'm going to the library\./, { w: 'library', t: 'the' }],
    ["Grandma's house", { k: 'place', det: "…'s house", cat: 'places' }, /I'm going to Grandma's house\./, { w: 'Grandma', t: 'house' }],
    ['to swim', { k: 'verb', cat: 'do' }, /I want to swim\./, { v: 'swim' }],
    ['my uncle', { k: 'person', det: 'my', cat: 'people' }, /Where is my uncle\?/, { w: 'uncle', t: 'my' }],
    ['nana', { k: 'person', det: 'name', cat: 'people' }, /Where is Nana\?/, { w: 'Nana', t: 'name' }],
    ['school', { k: 'place', det: '—', cat: 'places' }, /I'm going to school\./, { w: 'school', t: 'none' }]
  ];
  for (const [txt, exp, ex, data] of en) {
    await openForm(p, 'mine'); await type(p, txt); s = await state(p);
    const bad = Object.keys(exp).filter((k) => s[k] !== exp[k]);
    ok(!bad.length && ex.test(s.ex), `"${txt}" filled in automatically`, s);
    if (txt === 'school') { ok(/already in/.test(s.hint), '"school" : already in the app', s.hint); continue; }
    w = await save(p);
    const badD = Object.keys(data).filter((k) => w.en[k] !== data[k]);
    ok(!badD.length, `"${txt}" saved correctly`, w.en);
  }
  /* la ligne d'aide se lit bien en sombre (contraste 4,5:1) */
  await openForm(p, 'mine'); await type(p, 'Lucy');
  const c = await p.evaluate(() => {
    const lum = (x) => { const m = x.match(/[\d.]+/g).map(Number); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
    const e = document.querySelector('#wGuess'); let bg = e; while (bg && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(bg).backgroundColor)) bg = bg.parentElement;
    const a = lum(getComputedStyle(e).color), z = lum(getComputedStyle(bg || document.body).backgroundColor);
    return { r: (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05), txt: e.textContent };
  });
  ok(c.r >= 4.5 && c.txt.length > 0, 'ligne d’aide lisible en sombre', c);
  await p.screenshot({ path: process.env.SHOT_DIR ? process.env.SHOT_DIR + '/t421-tablette-sombre.png' : '/dev/null' }).catch(() => {});
  ok(!errs.length, 'aucune erreur (tablette, sombre, anglais)', errs);
  await p.context().close();
  await b.close();
})();
