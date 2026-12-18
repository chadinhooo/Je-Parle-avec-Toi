/* 4.16 : mot à mot logique. « ne » + « eau » ne donne plus « N'eau » : après « ne », seuls les verbes restent actifs,
   puis l'étape « pas » s'ouvre toute seule. Les mots qui ne peuvent pas suivre sont grisés, à leur place, et ne s'ajoutent pas. */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = 'http://localhost:8765/ensemble/';
const OUT = __dirname + '/sortie/';
async function start(b, vp, cs = 'light', lvl = 5) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale: 'fr-FR' });
  await ctx.addInitScript(() => { const o = window.speechSynthesis; if (o) o.speak = (u) => setTimeout(() => u.onend && u.onend(), 10); });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Souhail'); await p.click(`label:has(input[name=lvl][value="${lvl}"])`); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
  return { p, errs };
}
const sent = (p) => p.evaluate(() => document.getElementById('sent').textContent.trim());
/* Ouvre le dossier du mot, à la bonne page, comme l'enfant qui le cherche */
const show = (p, id) => p.evaluate((id) => {
  const w = word(id), c = effCat(w), ids = catIds(c), n = gridSide() * gridSide();
  U.cat = c; U.page[c] = Math.max(0, Math.floor(ids.indexOf(id) / n)); refreshTalk();
}, id);
const cell = (p, id) => p.evaluate((id) => { const el = document.querySelector(`#main .grid .cell[data-id="${id}"]`); return el ? { nope: el.classList.contains('nope'), dis: el.getAttribute('aria-disabled') === 'true', spot: el.classList.contains('spot') } : null; }, id);
const touch = async (p, id) => { await show(p, id); await p.click(`#main .grid .cell[data-id="${id}"]`); await p.waitForTimeout(150); };

(async () => {
  const b = await chromium.launch();
  let { p, errs } = await start(b, { width: 390, height: 844 });
  ok(await p.evaluate(() => P().help === 'none'), 'niveau 5 : l’enfant compose mot à mot');

  /* 1. « je » puis « ne » : les verbes restent actifs, « eau » est grisé et ne s'ajoute pas */
  await touch(p, 'je'); await touch(p, 'sm_ne');
  ok(await sent(p) === 'Je ne.', 'je + ne → « Je ne. »', await sent(p));
  await show(p, 'sm_vouloir');
  const v = await cell(p, 'sm_vouloir');
  ok(v && !v.nope, 'après « ne » : « veux » reste actif', v);
  await show(p, 'eau');
  const e = await cell(p, 'eau');
  ok(e && e.nope && e.dis, 'après « ne » : « eau » grisé (et signalé comme indisponible)', e);
  await p.click('#main .grid .cell[data-id="eau"]', { force: true }); await p.waitForTimeout(150);
  ok(await sent(p) === 'Je ne.' && await p.evaluate(() => U.toks.length === 2), 'appui sur « eau » : rien ne s’ajoute, jamais « N’eau »', await sent(p));
  await p.evaluate(() => { U.cat = 'home'; refreshTalk(); });
  const lit = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#main .grid.home .cell.folder')].map((c) => [c.dataset.id, !c.classList.contains('dim')])));
  ok(lit.do && lit.small && !lit.food && !lit.start, 'accueil : Actions et Petits mots en couleur, Nourriture et Débuts de phrase grisés', lit);
  await p.evaluate(() => { U.cat = 'start'; refreshTalk(); });
  ok(await p.evaluate(() => [...document.querySelectorAll('#main .grid .cell[data-act=starter]')].every((c) => c.classList.contains('nope'))), 'après « ne » : débuts de phrase grisés');

  /* 2. L'étape : « mange » → « Petits mots » s'ouvre, « pas » mis en avant, le reste grisé */
  await touch(p, 'manger');
  ok(await sent(p) === 'Je ne mange.', '« Je ne mange. »', await sent(p));
  const st = await p.evaluate(() => [U.cat, U.spot]);
  ok(st[0] === 'small' && st[1] === 'sm_pas', 'étape suivante : « Petits mots » ouvert, « pas » mis en avant', st);
  const pas = await cell(p, 'sm_pas');
  ok(pas && pas.spot && !pas.nope, '« pas » visible, en évidence et actif', pas);
  ok(await p.evaluate(() => [...document.querySelectorAll('#main .grid .cell[data-act=word]')].filter((c) => c.dataset.id !== 'sm_pas').every((c) => c.classList.contains('nope'))), 'les autres petits mots sont grisés en attendant « pas »');
  await p.screenshot({ path: OUT + 't416-etape-pas.png' });
  await p.click('#main .grid .cell[data-id="sm_pas"]'); await p.waitForTimeout(150);
  ok(await sent(p) === 'Je ne mange pas.', '« Je ne mange pas. »', await sent(p));
  ok(await p.evaluate(() => [...document.querySelectorAll('#main .cell.nope')].map((c) => c.dataset.id).join() === 'sm_pas'), 'après « pas » : seul « pas » reste grisé (pas deux fois de suite)', await p.evaluate(() => [...document.querySelectorAll('#main .cell.nope')].map((c) => c.dataset.id)));

  /* 3. La suite de la phrase compte : « ne veux pas de eau » → « Je ne veux pas d'eau. » */
  await p.evaluate(() => { U.toks = []; U.done = false; refreshTalk(); });
  for (const id of ['je', 'sm_ne', 'sm_vouloir', 'sm_pas', 'sm_de', 'eau']) await touch(p, id);
  ok(await sent(p) === 'Je ne veux pas d’eau.' || await sent(p) === "Je ne veux pas d'eau.", 'je ne veux pas de eau → « Je ne veux pas d’eau. »', await sent(p));
  /* Passé et futur : « pas » après l'auxiliaire */
  await p.evaluate(() => { U.toks = []; U.done = false; refreshTalk(); });
  for (const id of ['hier', 'je', 'sm_ne', 'manger', 'sm_pas']) await touch(p, id);
  ok(/^Hier, je n.ai pas mangé\.$/.test(await sent(p)), 'hier je ne mange pas → « Hier, je n’ai pas mangé. »', await sent(p));
  await p.evaluate(() => { U.toks = []; U.done = false; refreshTalk(); });
  for (const id of ['demain', 'je', 'sm_ne', 'manger', 'sm_pas']) await touch(p, id);
  ok(await sent(p) === 'Demain, je ne vais pas manger.', '« Demain, je ne vais pas manger. »', await sent(p));
  /* « ne pas » + verbe à l'infinitif */
  await p.evaluate(() => { U.toks = []; U.done = false; refreshTalk(); });
  for (const id of ['je', 'sm_vouloir', 'sm_ne', 'sm_pas', 'manger']) await touch(p, id);
  ok(await sent(p) === 'Je veux ne pas manger.', '« Je veux ne pas manger. »', await sent(p));

  /* 4. Petits mots de liaison : « un » attend un nom, « à » n'est pas suivi de « de » */
  await p.evaluate(() => { U.toks = []; U.done = false; refreshTalk(); });
  await touch(p, 'je'); await touch(p, 'sm_vouloir'); await touch(p, 'sm_un');
  await show(p, 'manger'); const m = await cell(p, 'manger');
  await show(p, 'gateau'); const g = await cell(p, 'gateau');
  ok(m && m.nope && g && !g.nope, 'après « un » : « manger » grisé, « gâteau » actif', [m, g]);
  await touch(p, 'gateau');
  ok(await sent(p) === 'Je veux un gâteau.', '« Je veux un gâteau. »', await sent(p));
  await p.evaluate(() => { U.toks = []; U.done = false; refreshTalk(); });
  await touch(p, 'sm_a'); await show(p, 'sm_de'); const de = await cell(p, 'sm_de'); await show(p, 'sm_la'); const la = await cell(p, 'sm_la');
  ok(de && de.nope && la && !la.nope, 'après « à » : « de » grisé, « la » actif', [de, la]);
  /* Effacer le dernier mot : tout redevient actif */
  await p.click('[data-act=back]'); await p.waitForTimeout(120);
  ok(await p.evaluate(() => !U.toks.length && !document.querySelector('#main .cell.nope')), 'effacer : plus rien de grisé');
  /* Mots essentiels : toujours actifs, même en pleine phrase */
  await p.evaluate(() => { U.toks = []; U.done = false; refreshTalk(); }); await touch(p, 'sm_ne');
  ok(await p.evaluate(() => [...document.querySelectorAll('.core-rail .core')].every((c) => !c.classList.contains('nope') && !c.classList.contains('dim'))), 'mots essentiels toujours actifs après « ne »');
  ok(!errs.length, 'téléphone : aucune erreur', errs);
  await p.context().close();

  /* 5. Sombre, tablette : même étape */
  for (const [name, vp, cs] of [['tel-sombre', { width: 390, height: 844 }, 'dark'], ['tablette', { width: 1024, height: 768 }, 'light']]) {
    ({ p, errs } = await start(b, vp, cs));
    for (const id of ['je', 'sm_ne', 'manger']) await touch(p, id);
    ok(await p.evaluate(() => U.cat === 'small' && U.spot === 'sm_pas') && (await cell(p, 'sm_pas')).spot, `${name} : étape « pas » mise en avant`);
    await p.screenshot({ path: OUT + 't416-' + name + '.png' });
    ok(!errs.length, `${name} : aucune erreur`, errs);
    await p.context().close();
  }

  /* 6. Anglais : « don't » attend un verbe */
  ({ p, errs } = await start(b, { width: 390, height: 844 }));
  await p.evaluate(() => { P().lang = 'en-US'; save(); render(); }); await p.waitForTimeout(150);
  await touch(p, 'je'); await touch(p, 'sm_dont');
  await show(p, 'eau'); const w = await cell(p, 'eau');
  await show(p, 'sm_vouloir'); const want = await cell(p, 'sm_vouloir');
  ok(w && w.nope && want && !want.nope, 'anglais : après « don’t », « water » grisé, « want » actif', [w, want]);
  await touch(p, 'sm_vouloir'); await touch(p, 'eau');
  ok(await sent(p) === "I don't want water.", '« I don’t want water. »', await sent(p));
  ok(!errs.length, 'anglais : aucune erreur', errs);
  await p.context().close();

  /* 7. Niveau 3 (phrase complète) : rien ne change, rien n'est bloqué */
  ({ p, errs } = await start(b, { width: 390, height: 844 }, 'light', 3));
  await p.evaluate(() => { U.cat = 'start'; refreshTalk(); });
  await p.click('#main .grid .cell[data-act=starter][data-id=notwant]'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !document.querySelector('#main .cell.nope')), 'niveau 3 : aucun mot bloqué');
  await touch(p, 'eau');
  ok(await sent(p) === 'Je ne veux pas d’eau.' || await sent(p) === "Je ne veux pas d'eau.", 'niveau 3 : « Je ne veux pas d’eau. » comme avant', await sent(p));
  ok(!errs.length, 'niveau 3 : aucune erreur', errs);
  await b.close();
})();
