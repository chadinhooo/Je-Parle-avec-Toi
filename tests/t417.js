/* 4.17 (fusion) : Je parle, l’appli montre. */
/* 4.15 : « Je parle, l'appli montre ». L'adulte dit (ou écrit) une phrase, l'appli l'affiche en pictogrammes.
   Le micro du navigateur ne peut pas être testé ici : on passe par la case « écrivez la phrase » (même moteur). */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = 'http://localhost:8765/ensemble/';
const OUT = __dirname + '/sortie/';
async function start(b, vp, cs, lang) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale: 'fr-FR' });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Souhail'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
  if (lang) await p.evaluate((l) => { P().lang = l; U.lidx = null; render(); }, lang);
  return { p, errs };
}
const parse = (p, s) => p.evaluate((x) => listenParse(x).map((r) => (r.unk ? '?' + r.unk : r.id)).join(' '), s);

(async () => {
  const b = await chromium.launch();
  let { p, errs } = await start(b, { width: 390, height: 844 }, 'light');
  ok(!!(await p.$('.home-head [data-act=hear]')), 'bouton micro sur l’accueil');
  const s1 = await parse(p, 'On va au parc après le goûter');
  ok(s1 === 'on aller parc apres gouter', '« On va au parc après le goûter »', s1);
  const s2 = await parse(p, "Tu veux de l'eau ?");
  ok(/^tu (sm_)?vouloir eau$/.test(s2), '« Tu veux de l’eau ? » (verbe conjugué, l’ enlevé)', s2);
  const s3 = await parse(p, 'On va chez mamie');
  ok(/mamie/.test(s3), '« mamie » trouvé', s3);
  const s4 = await parse(p, 'ce soir on mange au mcdo');
  ok(/fastfood|hamburger/.test(s4), 'synonyme : « mcdo »', s4);
  const s5 = await parse(p, 'On va faire du trampoline');
  ok(/\?trampoline/.test(s5), 'mot inconnu → case écrite', s5);
  /* Dans l'appli : écrire la phrase et voir les images */
  await p.click('.home-head [data-act=hear]'); await p.waitForTimeout(150);
  await p.fill('#listenIn', 'On va au parc après le goûter, puis on fait du trampoline');
  await p.click('[data-form=listen] button[type=submit]'); await p.waitForTimeout(200);
  const tiles = await p.$$eval('.lrow .cell .lbl', (a) => a.map((x) => x.textContent.trim()));
  ok(tiles.length >= 6 && tiles.includes('trampoline'), 'phrase affichée en images', tiles);
  await p.screenshot({ path: OUT + 't417-tel-clair.png' });
  /* Ajouter le mot inconnu (pas de code parent dans ce test) */
  await p.click('.lrow .unk[data-w=trampoline]'); await p.waitForTimeout(200);
  ok(await p.inputValue('.sheet-card input[name=w]') === 'trampoline', 'toucher « trampoline » ouvre l’ajout du mot, déjà rempli');
  await p.click('.sheet-card form[data-form=word] button[type=submit]'); await p.waitForTimeout(300);
  const after = await p.$$eval('.lrow .cell', (a) => a.map((x) => x.className));
  ok(after.length >= 6 && !after.some((c) => /unk/.test(c)), 'après l’ajout : retour à la phrase, « trampoline » a sa case', after.length);
  ok(!errs.length, 'aucune erreur (téléphone, clair)', errs);
  await p.context().close();

  ({ p, errs } = await start(b, { width: 1024, height: 768 }, 'dark'));
  await p.click('.home-head [data-act=hear]'); await p.waitForTimeout(150);
  await p.fill('#listenIn', 'Maman arrive, on va manger des pâtes');
  await p.click('[data-form=listen] button[type=submit]'); await p.waitForTimeout(200);
  const t2 = await p.$$eval('.lrow .cell .lbl', (a) => a.map((x) => x.textContent.trim()));
  ok(t2.length >= 4, 'tablette sombre : phrase en images', t2);
  await p.screenshot({ path: OUT + 't417-tablette-sombre.png' });
  ok(!errs.length, 'aucune erreur (tablette, sombre)', errs);
  await p.context().close();

  ({ p, errs } = await start(b, { width: 390, height: 844 }, 'light', 'en-US'));
  const e1 = await parse(p, "We're going to the park after snack");
  ok(/aller/.test(e1) && /parc/.test(e1) && /gouter/.test(e1), 'anglais : « We’re going to the park after snack »', e1);
  const e2 = await parse(p, 'Do you want some water?');
  ok(/vouloir/.test(e2) && /eau/.test(e2), 'anglais : « Do you want some water? »', e2);
  ok(!errs.length, 'aucune erreur (anglais)', errs);
  await b.close();
})();
