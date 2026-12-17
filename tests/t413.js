/* 4.13 : phrases qui ont du sens (« C'est » + content → « Ça me rend contente »), tous les onglets possibles,
   onglets conseillés selon le niveau, cases « Onglets visibles » bien alignées */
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
const tabsInfo = (p) => p.evaluate(() => [...document.querySelectorAll('#tabs .tab')].filter((t) => t.offsetParent).map((t) => { const l = t.querySelector('.tab-l'), r = t.getBoundingClientRect(); return { t: l.textContent, w: Math.round(r.width), h: Math.round(r.height), cut: l.scrollWidth > l.clientWidth + 1, out: r.bottom > innerHeight + 1 || r.right > innerWidth + 1 }; }));

(async () => {
  const b = await chromium.launch();
  /* 1. Dans l'appli : « C'est » puis « content » (dossier proposé ensuite : Émotions et descriptions) */
  let { p, errs } = await start(b, { width: 390, height: 844 }, 'dark');
  await p.evaluate(() => { U.cat = 'start'; render(); }); await p.waitForTimeout(150);
  await p.click('#main [data-act=starter][data-id=itis]'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => U.cat) === 'feel', '« C\'est » ouvre ensuite « Émotions et descriptions »', await p.evaluate(() => U.cat));
  await p.click('#main [data-act=word][data-id=content]'); await p.waitForTimeout(250);
  const s1 = await sent(p), g = await p.evaluate(() => P().g);
  ok(s1 === (g === 'f' ? 'Ça me rend contente.' : 'Ça me rend content.'), '« C\'est » + « content » : une phrase qui a du sens', s1);
  await p.evaluate(() => { U.toks = []; U.cat = 'start'; render(); }); await p.waitForTimeout(100);
  await p.click('#main [data-act=starter][data-id=itis]'); await p.waitForTimeout(200);
  await p.click('#main [data-act=word][data-id=peur]'); await p.waitForTimeout(200);
  ok(await sent(p) === 'Ça me fait peur.', '« C\'est » + « peur » → « Ça me fait peur. »', await sent(p));
  await p.screenshot({ path: OUT + 't413-cest-peur-sombre.png' });
  /* Toutes les phrases d'un mot avec chaque début de phrase : aucune erreur, aucun « undefined », pas de « ?, » */
  const bad = await p.evaluate(() => {
    const out = [];
    /* Les « Petits mots » (4.14) sont dits tels que l'enfant les a choisis : ils sont vérifiés dans t414 */
    STARTERS.forEach((st) => WORDS.filter((w) => w.cat !== 'small').forEach((w) => ['fr', 'en-US', 'en-GB'].forEach((lang) => ['m', 'f'].forEach((g) => {
      let s; try { s = GRAMMAR.compose([{ t: 'st', id: st.id }, { t: 'w', w }], lang, { g }); } catch (e) { s = 'ERREUR ' + e.message; }
      if (/ERREUR|undefined|null|NaN|\?,|  |C'est (content|avoir|en colère|fatigué|malade)|It's (happy|scared|hungry|angry)|d'y[aeiou]|l'y[aeiou]|être (rouge|bleu|vert|jaune)/.test(s)) out.push(st.id + '+' + w.id + ' ' + lang + ' : ' + s);
    }))));
    return out;
  });
  ok(!bad.length, 'chaque début de phrase × chaque mot (FR, EN US, EN UK, fille/garçon) : aucune phrase cassée', bad.slice(0, 8));
  ok(!errs.length, 'aucune erreur dans la console', errs);
  await p.context().close();

  /* 2. Fiche de la personne : niveau → onglets conseillés ; tous les onglets possibles */
  ({ p, errs } = await start(b, { width: 390, height: 844 }, 'dark', { lvl: 3 }));
  ok(JSON.stringify(await p.evaluate(() => P().tabs)) === JSON.stringify(['talk', 'learn', 'body', 'feel', 'day', 'ask']), 'nouveau profil niveau 3 : onglets conseillés (avec Questions)', await p.evaluate(() => P().tabs));
  await p.evaluate(() => { openParent(); U.psec = 'kids'; U.editProfile = S.cur; renderParent(); }); await p.waitForTimeout(200);
  const ticked = () => p.evaluate(() => [...document.querySelectorAll('input[name=tabs]:checked')].map((c) => c.value).join(','));
  await p.click('form[data-form=profile] label:has(input[name=lvl][value="1"])'); await p.waitForTimeout(100);
  ok(await ticked() === 'talk,learn,body,feel,day', 'niveau 1 : Parler, Apprendre, Corps, Émotions, Journée', await ticked());
  await p.click('form[data-form=profile] label:has(input[name=lvl][value="5"])'); await p.waitForTimeout(100);
  ok(await ticked() === 'talk,learn,body,feel,day,ask,write', 'niveau 5 : les 7 onglets', await ticked());
  await p.click('form[data-form=profile] label:has(input[name=lvl][value="3"])'); await p.waitForTimeout(100);
  await p.click('form[data-form=profile] label:has(input[name=who][value="adult"])'); await p.waitForTimeout(100);
  ok(await ticked() === 'talk,learn,body,feel,day,ask,write', 'adulte niveau 3 : Écrire en plus', await ticked());
  await p.click('form[data-form=profile] label:has(input[name=who][value="child"])'); await p.waitForTimeout(100);
  ok(await ticked() === 'talk,learn,body,feel,day,ask', 'enfant niveau 3 : sans Écrire', await ticked());
  /* pastilles alignées : l'icône et le mot sur la même ligne, au milieu */
  const al = await p.evaluate(() => [...document.querySelectorAll('.checks .chk')].map((l) => { const i = l.querySelector('.ui').getBoundingClientRect(), s = l.querySelector('span').getBoundingClientRect(), r = l.getBoundingClientRect(); return Math.round(Math.abs((i.top + i.bottom) / 2 - (s.top + s.bottom) / 2) + Math.abs((r.top + r.bottom) / 2 - (s.top + s.bottom) / 2)); }));
  ok(al.every((d) => d <= 3), 'cases « Onglets visibles » : icône et mot centrés', al);
  await p.evaluate(() => document.querySelector('.checks').scrollIntoView({ block: 'center' })); await p.waitForTimeout(100);
  await p.screenshot({ path: OUT + 't413-onglets-fiche-sombre.png' });
  /* tout cocher : les 7 sont gardés */
  await p.evaluate(() => document.querySelectorAll('input[name=tabs]').forEach((c) => { c.checked = true; }));
  await p.click('form[data-form=profile] button[type=submit]'); await p.waitForTimeout(300);
  ok((await p.evaluate(() => P().tabs)).length === 7, 'les 7 onglets cochés sont tous gardés', await p.evaluate(() => P().tabs));
  await p.evaluate(() => closeLayer()); await p.waitForTimeout(400);
  for (const [vp, tag] of [[{ width: 390, height: 844 }, 'téléphone'], [{ width: 360, height: 740 }, 'petit téléphone'], [{ width: 1024, height: 768 }, 'tablette'], [{ width: 844, height: 390 }, 'téléphone à l\'horizontale'], [{ width: 768, height: 1024 }, 'tablette debout']]) {
    await p.setViewportSize(vp); await p.waitForTimeout(350);
    const ti = await tabsInfo(p);
    ok(ti.length === 7 && ti.every((x) => !x.cut && !x.out && x.w >= 48 && x.h >= 48), tag + ' : 7 onglets visibles, mots entiers, cibles ≥ 48 px', ti.map((x) => x.t + ' ' + x.w + '×' + x.h + (x.cut ? ' coupé' : '') + (x.out ? ' dehors' : '')));
    if (tag === 'téléphone à l\'horizontale' || tag === 'petit téléphone') await p.screenshot({ path: OUT + 't413-7onglets-' + tag.replace(/\W+/g, '-') + '.png' });
  }
  /* chaque onglet s'ouvre */
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(250);
  for (const x of ['talk', 'learn', 'body', 'feel', 'day', 'ask', 'write']) { await p.click(`#tabs [data-tab=${x}]`); await p.waitForTimeout(200); }
  ok(await p.evaluate(() => U.tab) === 'write', 'chaque onglet s\'ouvre, jusqu\'à Écrire');
  ok(!errs.length, 'aucune erreur dans la console', errs);
  await p.context().close();

  /* 3. Un profil déjà enregistré garde ses onglets (pas de changement surprise) */
  ({ p, errs } = await start(b, { width: 390, height: 844 }));
  const kept = await p.evaluate(() => { const q = fillProfile({ name: 'Ancien', lvl: 2, lvV: 2, ltab: 2, tabs: ['talk', 'feel'] }); return q.tabs.join(','); });
  ok(kept === 'talk,feel', 'profil existant : ses onglets ne changent pas', kept);
  await p.context().close();
  await b.close();
})();
