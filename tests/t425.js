/* 4.23 : réglage par personne « Tout autoriser » (sous « Aide pour faire la phrase »).
   Par défaut rien ne change (mots grisés en mot à mot). Coché : aucun mot grisé, pas d'étape guidée, tout s'ajoute.
   L'interrupteur n'apparaît que si l'aide n'est pas « Complète ». Anciennes données (sans le champ) : comme avant. */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = process.env.URL_APPLI || 'http://localhost:8765/ensemble/';
const OUT = __dirname + '/sortie/';
async function start(b, vp, cs = 'light', locale = 'fr-FR', lvl = 5) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale });
  await ctx.addInitScript(() => { const o = window.speechSynthesis; if (o) o.speak = (u) => setTimeout(() => u.onend && u.onend(), 10); });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Souhail'); await p.click(`label:has(input[name=lvl][value="${lvl}"])`);
  await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
  return { p, errs, ctx };
}
const sent = (p) => p.evaluate(() => document.getElementById('sent').textContent.trim());
const show = (p, id) => p.evaluate((id) => { const w = word(id), c = effCat(w), ids = catIds(c), n = gridSide() * gridSide(); U.cat = c; U.page[c] = Math.max(0, Math.floor(ids.indexOf(id) / n)); refreshTalk(); }, id);
const cell = (p, id) => p.evaluate((id) => { const el = document.querySelector(`#main .grid .cell[data-id="${id}"]`); return el ? { nope: el.classList.contains('nope'), dis: el.getAttribute('aria-disabled') === 'true' } : null; }, id);
const touch = async (p, id) => { await show(p, id); await p.click(`#main .grid .cell[data-id="${id}"]`, { force: true }); await p.waitForTimeout(150); };
const clear = (p) => p.evaluate(() => { U.toks = []; U.done = false; refreshTalk(); });
/* Ouvre la fiche de la personne dans l'espace parents, comme l'adulte */
async function openForm(p) {
  await p.evaluate(() => openParent()); await p.waitForTimeout(250);
  await p.click('[data-act="psec"][data-k="kids"]'); await p.waitForTimeout(250);
  await p.click('[data-act="pedit"]'); await p.waitForTimeout(250);
}
const rowState = (p) => p.evaluate(() => { const r = document.getElementById('freeRow'); const i = r && r.querySelector('input[name=free]'); return r ? { hidden: r.hidden, visible: !!(r.offsetParent), checked: i.checked, label: r.querySelector('.switch span:last-child').textContent, help: r.querySelector('small').textContent } : null; });
const pickHelp = (p, v) => p.click(`form[data-form=profile] label:has(input[name=help][value="${v}"])`).then(() => p.waitForTimeout(150));

(async () => {
  const b = await chromium.launch();
  { const { p, errs, ctx } = await start(b, { width: 390, height: 844 });
    ok(await p.evaluate(() => P().help === 'none' && !P().free), 'niveau 5 : mot à mot, « Tout autoriser » décoché par défaut');
    /* 1. Par défaut : comme avant */
    await touch(p, 'je'); await touch(p, 'sm_ne'); await show(p, 'eau');
    ok((await cell(p, 'eau') || {}).nope === true, 'par défaut : après « ne », « eau » reste grisé', await cell(p, 'eau'));
    await clear(p);

    /* 2. La fiche : l'interrupteur suit le choix de l'aide */
    await openForm(p);
    let r = await rowState(p);
    ok(r && !r.hidden && r.visible && !r.checked && r.label === 'Tout autoriser' && /grisé/.test(r.help), 'fiche (mot à mot) : « Tout autoriser » visible, décoché, avec son explication', r);
    await pickHelp(p, 'full'); r = await rowState(p);
    ok(r && r.hidden && !r.visible, 'aide « Complète » : l’interrupteur se cache (inutile)', r);
    await pickHelp(p, 'some'); r = await rowState(p);
    ok(r && !r.hidden && r.visible, 'aide « Un peu » : l’interrupteur revient', r);
    await pickHelp(p, 'none');
    await p.screenshot({ path: OUT + 't425-fiche-390.png' });
    await p.click('#freeRow .switch'); await p.waitForTimeout(100);
    ok((await rowState(p)).checked, 'un toucher sur le libellé coche l’interrupteur');
    await p.click('form[data-form=profile] button[type=submit]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => P().free === true && P().help === 'none'), 'enregistré pour cette personne (free = vrai, aide inchangée)');
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem(STORE)).profiles.find((x) => x.id === S.cur).free === true), 'gardé dans la mémoire de l’appareil');
    await p.evaluate(() => closeLayer()); await p.waitForTimeout(300);

    /* 3. Coché : rien n'est grisé, tout s'ajoute */
    await touch(p, 'je'); await touch(p, 'sm_ne'); await show(p, 'eau');
    const e = await cell(p, 'eau');
    ok(e && !e.nope && !e.dis, 'coché : après « ne », « eau » n’est plus grisé', e);
    ok(await p.evaluate(() => document.querySelectorAll('#main .cell.nope, #main [aria-disabled=true].cell').length === 0), 'coché : aucun mot grisé sur l’écran');
    await touch(p, 'eau');
    ok(await p.evaluate(() => U.toks.length === 3 && U.toks[2].w && U.toks[2].w.id === 'eau'), '« eau » s’ajoute à la phrase', await sent(p));
    ok((await sent(p)).length > 0, 'la phrase reste affichée et dite telle quelle', await sent(p));
    await clear(p);
    await touch(p, 'je'); await touch(p, 'sm_ne'); await touch(p, 'sm_vouloir');
    ok(await p.evaluate(() => U.cat !== 'small' || !document.querySelector('#main .cell.spot')), 'coché : pas d’étape guidée imposée après « ne » + verbe');
    await clear(p);
    await touch(p, 'sm_pas'); await touch(p, 'sm_pas');
    ok(await p.evaluate(() => U.toks.length === 2), 'coché : même petit mot deux fois possible (« pas pas »)');
    await clear(p);

    /* 4. Décoché de nouveau : retour au mot à mot guidé */
    await openForm(p); await p.click('#freeRow .switch'); await p.click('form[data-form=profile] button[type=submit]'); await p.waitForTimeout(300);
    await p.evaluate(() => closeLayer()); await p.waitForTimeout(300);
    await touch(p, 'je'); await touch(p, 'sm_ne'); await show(p, 'eau');
    ok(await p.evaluate(() => P().free === false) && (await cell(p, 'eau') || {}).nope === true, 'décoché : « eau » de nouveau grisé après « ne »');

    /* 5. Anciennes données sans le champ : comme avant */
    await clear(p);
    await p.evaluate(() => { delete P().free; save(); });
    await p.reload(); await p.waitForTimeout(500);
    await touch(p, 'je'); await touch(p, 'sm_ne'); await show(p, 'eau');
    ok((await cell(p, 'eau') || {}).nope === true, 'profil enregistré avant 4.23 : mots grisés comme avant');
    ok(!errs.length, 'téléphone : aucune erreur dans la console', errs);
    await ctx.close();
  }
  /* 6. Anglais, tablette, sombre : textes et affichage */
  for (const [vp, cs, loc] of [[{ width: 1024, height: 768 }, 'dark', 'en-US'], [{ width: 390, height: 844 }, 'dark', 'fr-FR'], [{ width: 360, height: 740 }, 'light', 'en-GB']]) {
    const { p, errs, ctx } = await start(b, vp, cs, loc);
    await openForm(p);
    const r = await rowState(p), en = loc.startsWith('en');
    ok(r && r.visible && r.label === (en ? 'Allow every word' : 'Tout autoriser'), `[${vp.width} ${cs} ${loc}] libellé traduit`, r);
    const fit = await p.evaluate(() => { const r = document.getElementById('freeRow').getBoundingClientRect(); const s = document.querySelector('#freeRow .switch').getBoundingClientRect(); return { inView: r.left >= 0 && r.right <= innerWidth + 1, h: Math.round(s.height) }; });
    ok(fit.inView && fit.h >= 48, `[${vp.width} ${cs} ${loc}] dans l’écran, zone de toucher ≥ 48 px`, fit);
    await p.locator('#freeRow').scrollIntoViewIfNeeded();
    await p.screenshot({ path: OUT + `t425-${vp.width}-${cs}-${loc}.png` });
    ok(!errs.length, `[${vp.width} ${cs} ${loc}] aucune erreur dans la console`, errs);
    await ctx.close();
  }
  await b.close();
})();
