/* Situations inhabituelles dans Apprendre */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [], res = [];
  const pg = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' })).newPage();
  pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  pg.on('dialog', (d) => d.accept());
  await pg.goto('http://localhost:8765/ensemble/'); await pg.waitForTimeout(250);
  await pg.click('[data-do="next"]'); await pg.fill('input[name=name]', 'Léa'); await pg.click('label:has(input[name=lvl][value="3"])'); await pg.click('button[type=submit]');
  await pg.fill('input[name=a]', '1234'); await pg.fill('input[name=b]', '1234'); await pg.click('button[type=submit]'); await pg.waitForTimeout(2900);
  await pg.click('[data-act=tab][data-tab=learn]');
  const cur = () => pg.evaluate(() => { const x = lCur(); return x ? { sk: x.sk, i: U.L.i, n: U.L.res.length } : null; });
  /* 1. Double appui très rapide sur la bonne réponse : compté une seule fois */
  await pg.evaluate(() => { U.L = null; lStart('see'); });
  const id = await pg.evaluate(() => lCur().id);
  await pg.evaluate((v) => { const el = document.querySelector(`[data-act=lpick][data-v="${v}"]`); el.click(); el.click(); el.click(); }, id);
  await pg.waitForTimeout(100);
  res.push('triple appui → 1 seul résultat: ' + ((await pg.evaluate(() => U.L.res.length)) === 1));
  /* 2. Appuyer sur une autre carte pendant le retour « bravo » : ignoré */
  const before = await pg.evaluate(() => lCur().err);
  await pg.evaluate(() => { const el = [...document.querySelectorAll('[data-act=lpick]')].find((x) => !x.classList.contains('l-ok')); if (el) el.click(); });
  res.push('appui pendant le bravo ignoré: ' + ((await pg.evaluate(() => lCur().err)) === before));
  /* 3. Changer d'onglet au milieu, revenir : on reprend où on en était */
  await pg.evaluate(() => { clearTimeout(U.lNextT); lNext(); });
  const at = await cur();
  await pg.click('[data-act=tab][data-tab=talk]'); await pg.click('[data-act=tab][data-tab=learn]');
  res.push('reprise après changement d’onglet: ' + JSON.stringify(at) + ' = ' + JSON.stringify(await cur()));
  /* 4. Changer d'enfant pendant une séance : la séance de l'autre enfant ne continue pas */
  await pg.evaluate(() => { S.profiles.push(newProfile({ name: 'Tom', lang: 'fr', lvl: 1 })); S.cur = S.profiles[1].id; save(); render(); });
  res.push('autre enfant → accueil d’Apprendre: ' + !!(await pg.$('.l-home')));
  await pg.evaluate(() => { S.cur = S.profiles[0].id; render(); });
  /* 5. Tout masquer sauf 2 mots : pas de plantage, message clair */
  await pg.evaluate(() => { const p = P(); WORDS.forEach((w) => { p.hidden[w.id] = 1; }); delete p.hidden.pomme; delete p.hidden.eau; U.L = null; render(); });
  const acts = await pg.$$eval('.l-act', (e) => e.length);
  await pg.click('.l-go').catch(() => {});
  res.push('vocabulaire presque vide: activités proposées ' + acts + ', toast: ' + (await pg.textContent('#toast')).trim());
  await pg.evaluate(() => { P().hidden = {}; U.L = null; render(); });
  /* 6. Toutes les activités désactivées sauf une */
  await pg.evaluate(() => { const o = P().learn.set.off; ['pron', 'verb', 'guided', 'who', 'link', 'basket', 'two'].forEach((k) => { o[k] = 1; }); U.L = null; render(); });
  await pg.click('.l-go'); res.push('seulement « Remets dans l’ordre »: ' + JSON.stringify(await pg.evaluate(() => Array.from(new Set(U.L.q.map((x) => x.sk))))));
  await pg.evaluate(() => { P().learn.set.off = {}; });
  /* 7. Arrêter tout de suite (croix) sans rien faire : retour à l'accueil, pas de séance vide enregistrée */
  const n0 = await pg.evaluate(() => P().learn.sessions.length);
  await pg.click('[data-act=lstop]');
  res.push('croix sans rien faire → accueil: ' + !!(await pg.$('.l-home')) + ', séances: ' + n0 + ' → ' + (await pg.evaluate(() => P().learn.sessions.length)));
  /* 8. Séance de 4 exercices */
  await pg.evaluate(() => { P().learn.set.len = 4; U.L = null; render(); }); await pg.click('.l-go');
  res.push('séance courte: ' + (await pg.evaluate(() => U.L.q.length)) + ' exercices');
  await pg.click('[data-act=lstop]');
  /* 9. Mot ajouté par l'adulte (avec ses propres mots) utilisé dans les exercices */
  await pg.evaluate(() => { P().custom.push({ id: 'u_test', custom: 1, cat: 'food', k: 'food', ic: 'pomme', fr: { w: 'compote', g: 'f', a: 'part' } }); P().learn.set.focus = ['u_test']; U.L = null; render(); });
  let seenCustom = false;
  for (let k = 0; k < 4 && !seenCustom; k++) { await pg.evaluate(() => { U.L = null; }); await pg.evaluate(() => lStart('see')); seenCustom = await pg.evaluate(() => U.L.q.some((x) => x.id === 'u_test')); }
  res.push('mot de l’adulte « compote » (prioritaire) proposé: ' + seenCustom);
  /* 10. Mode accès moteur : appui long exigé */
  await pg.evaluate(() => { P().holdMs = 600; U.L = null; render(); lStart('see'); });
  const id2 = await pg.evaluate(() => lCur().id);
  await pg.click(`[data-act=lpick][data-v="${id2}"]`, { force: true }); await pg.waitForTimeout(80);
  const quick = await pg.evaluate(() => U.L.res.length);
  const bx = await (await pg.$(`[data-act=lpick][data-v="${id2}"]`)).boundingBox();
  await pg.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await pg.mouse.down(); await pg.waitForTimeout(700); await pg.mouse.up(); await pg.waitForTimeout(80);
  res.push('appui long exigé: appui court ignoré ' + (quick === 0) + ', appui long compté ' + ((await pg.evaluate(() => U.L.res.length)) === 1));
  res.push('ERREURS: ' + (errs.length ? errs.join(' | ') : 'aucune'));
  console.log(res.join('\n')); await b.close();
})();
