/* Enfant simulé (test répété, dans le navigateur) : node tests/t_fuzz_ui.js [graine] [phrases]
   Pour plusieurs profils (niveau 2 phrase complète, niveau 4 « un peu », niveau 5 « mot à mot », français et anglais),
   l'enfant compose des phrases au hasard : il ouvre des dossiers, tourne les pages, touche des mots et des débuts de phrase,
   essaie parfois un mot grisé, puis fait dire la phrase. À chaque appui on vérifie :
   - un mot grisé ne s'ajoute jamais ; un mot actif s'ajoute toujours ;
   - la phrase affichée n'est jamais cassée (undefined, espace double, élision devant une consonne, « N'eau »…) ;
   - quand des mots sont grisés, il en reste toujours au moins un possible quelque part (jamais bloqué) ;
   - aucune erreur dans la console. */
const { chromium } = require('playwright');
const SEED = +(process.argv[2] || 7), SENT = +(process.argv[3] || 18);
let seed = SEED >>> 0;
const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };

function broken(s, fr) {
  const out = [];
  if (/undefined|null|NaN|\[object/.test(s)) out.push('mot technique');
  if (/\s{2,}/.test(s)) out.push('espace double');
  if (/'\s|\s'/.test(s)) out.push('apostrophe détachée');
  if (fr && /(^|[\s,])(j|m|t|s|n|l|d|c|qu)'(?![aeiouyhéèêëàâäîïôöûüœæ])/i.test(s)) out.push('élision devant une consonne');
  if (fr && /(^|\s)(de|à) (le|les) /i.test(s)) out.push('« de le » non contracté');
  if (fr && /(^|\s)n'(?:eau|oeuf|œuf|orange|ours|oiseau|école|ami)/i.test(s)) out.push('« n’ » devant un nom');
  if (/(^|\s)(pas|ne|le|la|les|de|un|une|not|the|a)\s\2(\s|[.?!]|$)/i.test(s)) out.push('petit mot répété');
  return out;
}

async function profile(b, { lvl, lang, vp }) {
  const ctx = await b.newContext({ viewport: vp, locale: 'fr-FR' });
  await ctx.addInitScript(() => { const o = window.speechSynthesis; if (o) o.speak = (u) => setTimeout(() => u.onend && u.onend(), 5); });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8765/ensemble/'); await p.waitForTimeout(250);
  await p.click(`[data-do=lang][data-v="${lang}"]`);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Sam'); await p.click(`label:has(input[name=lvl][value="${lvl}"])`); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(400);
  await p.evaluate(() => { const t = document.querySelector('.toast'); if (t) t.remove(); });
  return { p, errs };
}
const state = (p) => p.evaluate(() => ({ n: U.toks.length, s: (document.getElementById('sent') || {}).textContent || '', cat: U.cat }));
/* Jamais bloqué : s'il y a une règle, au moins un mot visible du vocabulaire la respecte */
const noDeadEnd = (p) => p.evaluate(() => {
  const R = nextRule();
  if (!R) return true;
  return homeCats().some((f) => catIds(f.id).some((id) => { const w = word(id); return w && !P().hidden[id] && R.ok(w); }));
});

(async () => {
  const b = await chromium.launch();
  const PROFILES = [
    { lvl: 5, lang: 'fr', vp: { width: 390, height: 844 } },
    { lvl: 4, lang: 'fr', vp: { width: 1024, height: 768 } },
    { lvl: 2, lang: 'fr', vp: { width: 390, height: 844 } },
    { lvl: 5, lang: 'en-US', vp: { width: 1024, height: 768 } },
    { lvl: 5, lang: 'en-GB', vp: { width: 390, height: 844 } }
  ];
  for (const pr of PROFILES) {
    const name = `niveau ${pr.lvl} ${pr.lang} ${pr.vp.width}`, fr = pr.lang === 'fr';
    const { p, errs } = await profile(b, pr);
    let taps = 0, nopeTries = 0, sentences = 0;
    const heard = [];
    const bad = [];
    for (let k = 0; k < SENT; k++) {
      const len = 1 + Math.floor(rnd() * 6);
      for (let j = 0; j < len; j++) {
        /* Aller dans un dossier : souvent depuis l'accueil, parfois on reste */
        const st = await state(p);
        if (st.cat === 'home' || rnd() < 0.45) {
          await p.evaluate(() => { U.cat = 'home'; refreshTalk(); });
          const folders = await p.$$('#main .grid.home .cell.folder');
          if (!folders.length) break;
          const lit = [];
          for (const f of folders) if (!(await f.evaluate((e) => e.classList.contains('dim')))) lit.push(f);
          const small = pr.lvl >= 4 && rnd() < 0.4 ? await p.$('#main .grid.home .cell.folder[data-id=small]') : null;
          await (small || (lit.length && rnd() < 0.9 ? pick(lit) : pick(folders))).click();
          await p.waitForTimeout(40);
        }
        if (rnd() < 0.25) { const nx = await p.$('#main [data-act=page][data-d="1"]:not([disabled])'); if (nx) { await nx.click(); await p.waitForTimeout(30); } }
        const cells = await p.$$('#main .grid:not(.home) .cell[data-act=word], #main .grid:not(.home) .cell[data-act=starter]');
        if (!cells.length) continue;
        const active = [], grey = [];
        for (const c of cells) ((await c.evaluate((e) => e.classList.contains('nope'))) ? grey : active).push(c);
        const before = await state(p);
        if (grey.length && rnd() < 0.3) {
          const g = pick(grey), id = await g.getAttribute('data-id');
          await g.click({ force: true }); await p.waitForTimeout(30); nopeTries++;
          const after = await state(p);
          if (after.n !== before.n || after.s !== before.s) bad.push(`mot grisé « ${id} » ajouté : ${JSON.stringify(before.s)} → ${JSON.stringify(after.s)}`);
          continue;
        }
        if (!active.length) { if (!(await noDeadEnd(p))) bad.push('bloqué : aucun mot possible après ' + JSON.stringify(before.s)); continue; }
        const c = pick(active), id = await c.getAttribute('data-id');
        await c.click(); await p.waitForTimeout(35); taps++;
        const after = await state(p);
        if (!(after.n === before.n + 1 || after.n === 1)) bad.push(`« ${id} » pas ajouté (${before.n} → ${after.n})`);
        const pb = broken(after.s, fr);
        if (pb.length) bad.push(`${JSON.stringify(after.s)} (après « ${id} ») : ${pb.join(', ')}`);
        if (!(await noDeadEnd(p))) bad.push('bloqué après ' + JSON.stringify(after.s));
      }
      /* Dire la phrase, puis une nouvelle phrase */
      const sp = await p.$('.bar [data-act=speak]'), said = await state(p);
      if (sp) { await sp.click(); await p.waitForTimeout(40); sentences++; if (said.n && heard.length < 8) heard.push(said.s); }
      if (rnd() < 0.2) { await p.click('.bar [data-act=clear]'); await p.waitForTimeout(30); }
    }
    ok(!bad.length, `${name} : ${sentences} phrases, ${taps} appuis, ${nopeTries} essais sur des mots grisés, rien de cassé`, bad.slice(0, 8));
    heard.forEach((h) => console.log('     ~ ' + h));
    ok(!errs.length, `${name} : aucune erreur`, errs.slice(0, 5));
    await p.context().close();
  }
  await b.close();
})();
