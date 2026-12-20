/* 4.15 : textes des réglages courts, et Apparence qui montre l'effet en direct.
   Le panneau ne cache plus l'écran : l'écran de la personne rétrécit au-dessus (vertical) ou à gauche (horizontal). */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = 'http://localhost:8765/ensemble/';
const OUT = __dirname + '/sortie/';
async function start(b, vp, cs = 'light') {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale: 'fr-FR' });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Souhail'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
  return { p, errs };
}
/* Cases de la grille et mots essentiels : visibles, et rien sous le panneau */
const LOOK = () => {
  const card = document.querySelector('.sheet-card').getBoundingClientRect();
  const cells = [...document.querySelectorAll('#main .grid .cell')].map((c) => c.getBoundingClientRect()).filter((r) => r.height > 0);
  const core = [...document.querySelectorAll('.core-rail .core')].map((c) => c.getBoundingClientRect()).filter((r) => r.height > 0);
  const under = (r) => r.bottom > card.top + 1 && r.right > card.left + 1 && r.left < card.right - 1;
  const cut = [...document.querySelectorAll('#main .grid .cell .lbl')].filter((l) => l.scrollWidth > l.clientWidth + 1).map((l) => l.textContent);
  return { cells: cells.length, core: core.length, hidden: cells.filter(under).length + core.filter(under).length, w: Math.round(cells[0].width), cut, scroll: document.querySelector('.sheet-card').scrollHeight > document.querySelector('.sheet-card').clientHeight + 1, side: card.left > 0 && card.top < 2 };
};

(async () => {
  const b = await chromium.launch();
  /* 1. Textes courts : aucun texte d'aide trop long, plus de mention « iOS » */
  let { p, errs } = await start(b, { width: 390, height: 844 });
  const long = await p.evaluate(() => {
    const out = [];
    for (const lang of ['fr', 'en']) for (const [k, v] of Object.entries(I18N[lang])) {
      if (typeof v !== 'string') continue;
      if (/iOS/.test(v)) out.push([lang, k, 'iOS']);
      if (/_help$|^lvl_desc_|^help_desc_/.test(k) && v.length > 90) out.push([lang, k, v.length]);
    }
    return out;
  });
  ok(!long.length, 'textes d’aide : 90 signes au plus, aucune mention d’iOS (FR et EN)', long);
  await p.context().close();

  /* 2. Aperçu en direct sur chaque appareil */
  const cases = [['tel', { width: 390, height: 844 }, 'light'], ['tel-sombre', { width: 390, height: 844 }, 'dark'], ['tel-horizontal', { width: 844, height: 390 }, 'dark'], ['tablette', { width: 1024, height: 768 }, 'light'], ['tablette-portrait', { width: 768, height: 1024 }, 'dark'], ['ordinateur', { width: 1440, height: 900 }, 'light']];
  for (const [name, vp, cs] of cases) {
    ({ p, errs } = await start(b, vp, cs));
    await p.evaluate(() => { U.cat = 'things'; U.edit = true; render(); }); await p.waitForTimeout(200);
    const real = await p.evaluate(() => { const r = document.querySelector('#main .grid .cell').getBoundingClientRect(); return [Math.round(r.width), innerHeight]; });
    await p.click('[data-act=appearance]'); await p.waitForTimeout(250);
    ok(await p.evaluate(() => document.body.classList.contains('ap-open')), `${name} : le panneau Apparence s’ouvre en mode aperçu`);
    let l = await p.evaluate(LOOK);
    ok(l.cells >= 4 && l.core === 8 && l.hidden === 0, `${name} : grille et 8 mots essentiels visibles, rien sous le panneau`, l);
    ok(!l.cut.length, `${name} : aucun mot coupé dans l’aperçu`, l.cut);
    ok(!l.scroll, `${name} : le panneau tient sans défiler`, l);
    ok(l.side === vp.width > vp.height, `${name} : panneau ${vp.width > vp.height ? 'à droite' : 'en bas'}`, l);
    if (vp.width < vp.height) ok(l.w === real[0], `${name} : cases de même largeur que le vrai écran`, [l.w, real[0]]);
    const small = await p.evaluate(() => [...document.querySelectorAll('.ap-k, .ap-o, .sheet-card .ib')].filter((x) => { const r = x.getBoundingClientRect(); return r.height > 0 && r.height < 44; }).length);
    ok(small === 0, `${name} : boutons du panneau assez grands`, small);
    /* Changer le nombre de cases : l'écran change tout de suite */
    await p.click('[data-act=apPick][data-k=grid]'); await p.waitForTimeout(100);
    await p.click('[data-act=apSet][data-k=grid][data-v="9"]'); await p.waitForTimeout(250);
    l = await p.evaluate(LOOK);
    ok(l.cells <= 9 && l.cells >= 4 && l.hidden === 0 && await p.evaluate(() => P().grid === 9 && document.querySelector('[data-act=apPick].on').dataset.k === 'grid'), `${name} : « 9 cases » se voit tout de suite, le réglage reste choisi`, l);
    await p.click('[data-act=apSet][data-k=grid][data-v="25"]'); await p.waitForTimeout(250);
    l = await p.evaluate(LOOK);
    /* Aperçu réduit à 25 cases : sur téléphone, une case de 22 px de haut ne peut pas montrer « strawberries » en entier
       (dossier plein depuis 4.27). Les mots coupés se vérifient sur le vrai écran, une fois le panneau fermé (plus bas). */
    ok(l.cells >= 4 && l.hidden === 0 && await p.evaluate(() => P().grid === 25), `${name} : « 25 cases » se voit tout de suite`, l);
    const shown = l.cells;
    await p.screenshot({ path: OUT + 't415-' + name + '.png' });
    /* Taille des images, sombre : changement visible sans fermer */
    await p.click('[data-act=apPick][data-k=picSize]'); await p.waitForTimeout(100);
    await p.click('[data-act=apSet][data-k=picSize][data-v=big]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.body.dataset.pic === 'big' && U.layer === 'sheet'), `${name} : « grandes images » appliqué, panneau toujours ouvert`);
    /* Fermer : l'écran reprend toute sa taille */
    await p.click('.sheet-card [data-act=closeLayer]'); await p.waitForTimeout(250);
    const after = await p.evaluate(() => [document.body.classList.contains('ap-open'), Math.round(document.getElementById('app').getBoundingClientRect().height), Math.round(document.getElementById('app').getBoundingClientRect().width), innerWidth, innerHeight]);
    ok(!after[0] && after[1] === after[4] && after[2] === after[3], `${name} : fermé, l’écran reprend toute la place`, after);
    const realN = await p.evaluate(() => document.querySelectorAll('#main .grid .cell').length);
    ok(realN === shown, `${name} : l’aperçu montrait le même nombre de cases que le vrai écran`, [shown, realN]);
    const realCut = await p.evaluate(() => [...document.querySelectorAll('#main .grid .cell .lbl')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
    ok(!realCut.length, `${name} : vrai écran à 25 cases (grandes images) : aucun mot coupé`, realCut);
    ok(!errs.length, `${name} : aucune erreur`, errs);
    await p.context().close();
  }

  /* 3. Toucher l'écran au-dessus du panneau le ferme ; bouton retour aussi */
  ({ p, errs } = await start(b, { width: 390, height: 844 }));
  await p.evaluate(() => { U.edit = true; render(); }); await p.waitForTimeout(150);
  await p.click('[data-act=appearance]'); await p.waitForTimeout(200);
  await p.mouse.click(195, 200); await p.waitForTimeout(250);
  ok(await p.evaluate(() => !U.layer && !document.body.classList.contains('ap-open')), 'toucher l’écran au-dessus du panneau le ferme');
  await p.click('[data-act=appearance]'); await p.waitForTimeout(200);
  await p.goBack(); await p.waitForTimeout(250);
  ok(await p.evaluate(() => !U.layer && !document.body.classList.contains('ap-open') && Math.round(document.getElementById('app').getBoundingClientRect().height) === innerHeight), 'bouton retour : panneau fermé, écran entier');

  /* 4. En anglais : titres et aides en anglais */
  await p.evaluate(() => { P().lang = 'en-US'; save(); render(); }); await p.waitForTimeout(150);
  await p.click('[data-act=appearance]'); await p.waitForTimeout(200);
  const en = await p.evaluate(() => [document.querySelector('.ap h2').textContent, [...document.querySelectorAll('[data-act=apPick]')].map((x) => x.textContent).slice(0, 2), document.querySelector('.ap-g small').textContent]);
  ok(en[0] === 'Appearance' && !/[éèàç]/.test(en[1].join('') + en[2]), 'anglais : panneau en anglais', en);
  ok(!errs.length, 'aucune erreur', errs);
  await b.close();
})();
