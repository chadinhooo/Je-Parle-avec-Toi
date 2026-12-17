/* 4.14 : aide à la phrase selon le niveau.
   Niveaux 1 à 3 : l'appli construit la phrase. Niveau 4 : elle ajoute seulement le petit mot devant un nom.
   Niveau 5 : l'enfant choisit chaque mot (dossier « Petits mots ») ; l'appli conjugue et accorde seulement. */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = 'http://localhost:8765/ensemble/';
const OUT = __dirname + '/sortie/';
async function start(b, vp, cs = 'light', o = {}) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale: 'fr-FR' });
  await ctx.addInitScript(() => { window.__said = []; const o = window.speechSynthesis; if (o) { o.speak = (u) => { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 10); }; } });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Souhail'); await p.click(`label:has(input[name=lvl][value="${o.lvl || 3}"])`); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
  return { p, errs };
}
const sent = (p) => p.evaluate(() => document.getElementById('sent').textContent.trim());
const clear = (p) => p.evaluate(() => { U.toks = []; U.cat = 'home'; render(); });
/* Toucher un mot comme l'enfant : ouvrir son dossier puis appuyer sur la case */
async function tap(p, id) {
  if (id[0] === '@') { await p.evaluate(() => { U.cat = 'start'; render(); }); await p.click(`#main [data-act=starter][data-id=${id.slice(1)}]`); await p.waitForTimeout(120); return; }
  const cat = await p.evaluate((i) => effCat(word(i)), id);
  await p.evaluate((c) => { U.cat = c; U.page[c] = 0; render(); }, cat); await p.waitForTimeout(80);
  const sel = `#main [data-act=word][data-id=${id}]`;
  for (let k = 0; k < 6 && !(await p.$(sel)); k++) { const nx = await p.$('[data-act=page][data-d="1"]:not([disabled])'); if (!nx) break; await nx.click(); await p.waitForTimeout(80); }
  await p.click(sel); await p.waitForTimeout(120);
}
async function say(p, ids) { await clear(p); for (const id of ids.split(' ')) await tap(p, id); return sent(p); }

(async () => {
  const b = await chromium.launch();
  /* 1. Niveau 5 : l'enfant compose mot à mot */
  let { p, errs } = await start(b, { width: 390, height: 844 }, 'dark', { lvl: 5 });
  ok(await p.evaluate(() => P().help) === 'none', 'niveau 5 : aide « mot à mot »', await p.evaluate(() => P().help));
  const homeIds = await p.evaluate(() => homeCats().map((f) => f.id));
  ok(homeIds.includes('small') && homeIds.indexOf('small') === homeIds.length - 1, 'dossier « Petits mots » visible, placé après les autres (aucun dossier ne bouge)', homeIds);
  const smallFR = await p.evaluate(() => catIds('small').map((i) => label(word(i))));
  ok(smallFR.length === 34 && smallFR.includes('ça') && smallFR.includes('la') && !smallFR.includes("don't"), 'Petits mots en français : 34 mots (le, la, ça, me, à, pas, être…)', smallFR.join(' '));
  const g = await p.evaluate(() => P().g), e = g === 'f' ? 'e' : '';
  ok(await say(p, 'sm_ca sm_me sm_rendre content') === `Ça me rend content${e}.`, '« ça » + « me » + « rendre » + « content » → la phrase de l\'enfant, accordée', await sent(p));
  ok(await say(p, '@itis content') === 'C\'est content.', '« C\'est » + « content » : rien n\'est inventé au niveau 5', await sent(p));
  ok(await say(p, 'je sm_vouloir sm_le pomme') === 'Je veux la pomme.', '« je » + « vouloir » + « le » + « pomme » → « Je veux la pomme. » (accord le → la)', await sent(p));
  ok(await say(p, '@want pomme') === 'Je veux pomme.', 'sans déterminant, l\'appli n\'en ajoute pas au niveau 5', await sent(p));
  ok(await say(p, 'il sm_vouloir manger sm_un gateau') === 'Il veut manger un gâteau.', 'conjugaison au sujet choisi (il veut)', await sent(p));
  ok(await say(p, 'hier je manger sm_une pomme') === 'Hier, j\'ai mangé une pomme.', '« hier » → passé composé', await sent(p));
  ok(await say(p, 'je sm_ne sm_aimer sm_pas sm_le soupe') === 'Je n\'aime pas la soupe.', 'négation choisie par l\'enfant (ne… pas), élision', await sent(p));
  await clear(p); await p.evaluate(() => { U.cat = 'small'; render(); }); await p.waitForTimeout(150);
  const tiles = await p.evaluate(() => [...document.querySelectorAll('#main [data-act=word]')].map((c) => { const r = c.getBoundingClientRect(), t = c.querySelector('svg.txt text'); return { w: Math.round(r.width), h: Math.round(r.height), txt: !!t, fs: t ? Math.round(t.getBoundingClientRect().height) : 0 }; }));
  ok(tiles.length > 0 && tiles.every((x) => x.txt && x.w >= 48 && x.h >= 48), 'chaque petit mot a sa tuile écrite, cibles ≥ 48 px', tiles.slice(0, 3));
  await p.screenshot({ path: OUT + 't414-petits-mots-tel-sombre.png' });
  const found = await p.evaluate(() => findWords('ça').map((r) => r.id));
  ok(found.includes('sm_ca'), 'la recherche trouve « ça » au niveau 5', found);
  ok(!errs.length, 'aucune erreur dans la console (niveau 5)', errs);
  await p.context().close();

  /* 2. Niveau 4 : un peu d'aide (petit mot devant le nom), aucun verbe ajouté */
  ({ p, errs } = await start(b, { width: 1024, height: 768 }, 'light', { lvl: 4 }));
  ok(await p.evaluate(() => P().help) === 'some', 'niveau 4 : aide « un peu »', await p.evaluate(() => P().help));
  ok(await say(p, '@want pomme') === 'Je veux une pomme.', '« Je veux » + « pomme » → « une pomme » ajouté', await sent(p));
  ok(await say(p, '@itis content') === 'C\'est content.', '« C\'est » + « content » : pas de « ça me rend » inventé', await sent(p));
  ok(await say(p, '@am faim') === 'J\'ai faim.', '« Je suis » + « faim » → « J\'ai faim. »', await sent(p));
  ok(await say(p, 'je aller ecole') === 'Je vais à l\'école.', '« je » + « aller » + « école » → « à l\'école » ajouté', await sent(p));
  ok(await say(p, 'sm_ca sm_me sm_rendre content') === `Ça me rend content${(await p.evaluate(() => P().g)) === 'f' ? 'e' : ''}.`, 'la phrase complète reste possible mot à mot', await sent(p));
  await clear(p); await p.evaluate(() => { U.cat = 'small'; render(); }); await p.waitForTimeout(150);
  await p.screenshot({ path: OUT + 't414-petits-mots-tablette-clair.png' });
  ok(!errs.length, 'aucune erreur dans la console (niveau 4)', errs);
  await p.context().close();

  /* 3. Niveau 3 : aide complète comme avant, pas de « Petits mots » */
  ({ p, errs } = await start(b, { width: 390, height: 844 }, 'light', { lvl: 3 }));
  ok(await p.evaluate(() => P().help) === 'full', 'niveau 3 : aide complète', await p.evaluate(() => P().help));
  ok(!(await p.evaluate(() => homeCats().some((f) => f.id === 'small'))), 'niveau 3 : pas de dossier « Petits mots »');
  const g3 = await p.evaluate(() => P().g);
  ok(await say(p, '@itis content') === (g3 === 'f' ? 'Ça me rend contente.' : 'Ça me rend content.'), 'niveau 3 : « C\'est » + « content » → « Ça me rend content(e). » comme en 4.13', await sent(p));
  ok(await say(p, 'pomme') === 'Pomme.' || (await sent(p)).length > 0, 'niveau 3 : un mot seul reste dit', await sent(p));

  /* 4. Fiche de la personne : le niveau choisit l'aide conseillée ; l'adulte peut la changer */
  await p.evaluate(() => { openParent(); U.psec = 'kids'; U.editProfile = S.cur; renderParent(); }); await p.waitForTimeout(200);
  const helpTicked = () => p.evaluate(() => (document.querySelector('form[data-form=profile] input[name=help]:checked') || {}).value);
  const lvl = async (v) => { await p.click(`form[data-form=profile] label:has(input[name=lvl][value="${v}"])`); await p.waitForTimeout(80); return helpTicked(); };
  ok(await lvl(5) === 'none', 'niveau 5 coché → « Mot à mot »');
  ok(await lvl(4) === 'some', 'niveau 4 coché → « Un peu »');
  ok(await lvl(2) === 'full', 'niveau 2 coché → « Complète »');
  await lvl(5);
  await p.click('form[data-form=profile] label:has(input[name=who][value="adult"])'); await p.waitForTimeout(80);
  ok(await helpTicked() === 'full', 'adulte niveau 5 → aide complète conseillée (aphasie)');
  await p.click('form[data-form=profile] label:has(input[name=who][value="child"])'); await p.waitForTimeout(80);
  await p.click('form[data-form=profile] label:has(input[name=lvl][value="3"])'); await p.waitForTimeout(80);
  await p.click('form[data-form=profile] label:has(input[name=help][value="none"])'); await p.waitForTimeout(80);
  const desc = await p.evaluate(() => document.getElementById('helpDesc').textContent);
  ok(/Petits mots/.test(desc), 'le texte d\'aide explique le choix', desc);
  await p.screenshot({ path: OUT + 't414-fiche-aide-tel-clair.png', fullPage: false });
  await p.click('form[data-form=profile] button[type=submit]'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => P().help === 'none' && P().lvl === 3), 'enregistré : niveau 3 avec aide « mot à mot » (choix de l\'adulte respecté)', await p.evaluate(() => [P().lvl, P().help]));
  await p.evaluate(() => closeLayer && closeLayer()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => homeCats().some((f) => f.id === 'small')), 'le dossier « Petits mots » apparaît avec cette aide');

  /* 5. Profil d'avant 4.14 (sans réglage d'aide) : aide déduite du niveau, rien d'autre ne change */
  await p.evaluate(() => { const q = P(); q.lvl = 5; q.help = undefined; save(); });
  await p.reload(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => P().help) === 'none', 'ancien profil niveau 5 → aide « mot à mot »', await p.evaluate(() => P().help));
  ok(!errs.length, 'aucune erreur dans la console (niveau 3, fiche)', errs);
  await p.context().close();

  /* 6. Anglais, niveau 5 */
  ({ p, errs } = await start(b, { width: 390, height: 844 }, 'light', { lvl: 5 }));
  await p.evaluate(() => { P().lang = 'en-US'; save(); U.toks = []; render(); }); await p.waitForTimeout(150);
  const smallEN = await p.evaluate(() => catIds('small').map((i) => label(word(i))));
  ok(smallEN.length === 24 && smallEN.includes('the') && smallEN.includes("don't") && !smallEN.includes('la'), 'Little words en anglais : 24 mots', smallEN.join(' '));
  ok(await say(p, 'sm_ca sm_rendre sm_me content') === 'It makes me happy.', '« it » + « make » + « me » + « happy » → « It makes me happy. »', await sent(p));
  ok(await say(p, 'il sm_dont sm_aimer soupe') === 'He doesn\'t like soup.', '« he » + « don\'t » + « like » → « He doesn\'t like soup. »', await sent(p));
  ok(await say(p, '@want sm_un pomme') === 'I want an apple.', '« a » + « apple » → « an apple »', await sent(p));
  await clear(p); await p.evaluate(() => { U.cat = 'small'; render(); }); await p.waitForTimeout(150);
  await p.screenshot({ path: OUT + 't414-little-words-tel-clair.png' });
  ok(!errs.length, 'aucune erreur dans la console (anglais)', errs);
  await p.context().close();
  await b.close();
})();
