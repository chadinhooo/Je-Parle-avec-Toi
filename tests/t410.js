const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const CONTRAST = () => {
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
  const bgOf = (e) => { while (e) { const c = getComputedStyle(e).backgroundColor; const a = c.match(/[\d.]+/g); if (a && (a.length < 4 || +a[3] > 0.5)) return c; e = e.parentElement; } return getComputedStyle(document.body).backgroundColor; };
  const out = [];
  document.querySelectorAll('.cell .lbl, .core span, .hello, h1, .top b, .sug-it span, .tabs span').forEach((e) => { if (!e.offsetParent || !e.textContent.trim() || e.closest('.l-sheet')) return; const a = lum(getComputedStyle(e).color), b = lum(bgOf(e)); const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (r < 4.5) out.push(e.textContent.trim().slice(0, 14) + ' ' + r.toFixed(1)); });
  return out;
};
async function start(b, vp, cs, lang = 'fr') {
  const p = await (await b.newContext({ viewport: vp, colorScheme: cs, locale: lang === 'fr' ? 'fr-FR' : lang })).newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { window.__said = []; const o = window.speechSynthesis; if (o) { o.speak = (u) => { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 10); }; } });
  await p.goto('http://localhost:8765/ensemble/'); await p.waitForTimeout(250);
  if (lang !== 'fr') await p.click(`[data-do=lang][data-v="${lang}"]`);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Léa'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(500);
  return { p, errs };
}
(async () => {
  const b = await chromium.launch();
  /* 1. Ambiances : contraste du texte, clair et sombre, 3 tailles */
  for (const vp of [{ width: 390, height: 844 }, { width: 1024, height: 768 }, { width: 1440, height: 900 }]) for (const cs of ['light', 'dark']) {
    const { p, errs } = await start(b, vp, cs);
    for (const a of ['douce', 'calme', 'contraste', 'vive']) { await p.evaluate((a) => { P().amb = a; save(); render(); }, a); await p.waitForTimeout(120); const bad = await p.evaluate(CONTRAST); ok(!bad.length, `${vp.width} ${cs} ambiance ${a} : texte lisible (4,5:1)`, bad.slice(0, 3)); }
    ok(!errs.length, `${vp.width} ${cs} : aucune erreur`, errs); await p.context().close();
  }
  /* 2. Apparence : un texte d'aide sous chaque réglage, clair/sombre dans le panneau */
  let { p, errs } = await start(b, { width: 390, height: 844 }, 'light');
  await p.evaluate(() => openSheet(appearanceSheet)); await p.waitForTimeout(200);
  const keys = await p.evaluate(() => [...document.querySelectorAll('[data-act=apPick]')].map((b) => [b.dataset.k, b.textContent]));
  const groups = [];
  for (const [k, title] of keys) { await p.click(`[data-act=apPick][data-k=${k}]`); await p.waitForTimeout(60); groups.push([title, await p.evaluate(() => { const s = document.querySelector('.ap-g small'); return s ? s.textContent.trim() : ''; })]); }
  ok(groups.length === 12 && groups.every((g) => g[1]), 'Apparence : chaque réglage a son texte d’aide (' + groups.length + ' réglages)', groups.filter((g) => !g[1]).map((g) => g[0]));
  ok(groups[0][0] === 'Clair ou sombre' && groups[1][0] === 'Ambiance de l’écran', 'Apparence : « Clair ou sombre » puis « Ambiance de l’écran »', groups.slice(0, 3).map((g) => g[0]));
  await p.click('[data-act=apPick][data-k=amb]'); await p.waitForTimeout(60);
  ok((await p.evaluate(() => document.querySelector('.ap-g').innerText)).includes('Fort contraste'), 'ambiances : Normale, Calme, Fort contraste, Vive');
  await p.click('[data-act=apPick][data-k=theme]'); await p.waitForTimeout(60);
  await p.click('[data-act=apSet][data-k=theme][data-v=dark]'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => S.theme === 'dark' && document.documentElement.dataset.theme === 'dark'), 'choisir « Sombre » dans le panneau change l’écran', await p.evaluate(() => [S.theme, document.documentElement.dataset.theme]));
  await p.evaluate(() => closeLayer());
  /* 3. Recherche « mcdo » et prononciation */
  await p.evaluate(() => { U.find = 'mcdo'; }); const found = await p.evaluate(() => findWords('mcdo').map((r) => r.id));
  ok(found.includes('fastfood') && found.includes('hamburger'), 'recherche « mcdo » : fast-food et hamburger', found);
  ok((await p.evaluate(() => findWords('peluche').map((r) => r.id))).includes('doudou'), 'recherche « peluche » : doudou');
  const sug = await p.evaluate(() => suggestPictos('McDo'));
  ok(sug[0] === 'burger', 'nouveau mot « McDo » : image burger proposée', sug.slice(0, 3));
  ok(await p.evaluate(() => pron('Mon frère aime le McDo.', 'fr')) === 'Mon frère aime le Mac Do.', 'voix : « McDo » dit « Mac Do »');
  ok(await p.evaluate(() => pron('Je vais chez Inès.', 'fr')) === 'Je vais chez Inès.', 'voix : le reste de la phrase inchangé');
  /* nouveau mot avec prononciation, via l'espace parents */
  await p.evaluate(() => { openParent(); U.psec = 'words'; U.pcat = 'places'; U.editWord = 'new'; renderParent(); }); await p.waitForTimeout(150);
  await p.fill('form[data-form=word] input[name=w]', 'Chez Mamou'); await p.fill('form[data-form=word] input[name=say]', 'Ché Mamou'); await p.click('form[data-form=word] button[type=submit]'); await p.waitForTimeout(300);
  /* depuis 4.21, « Chez Mamou » est compris : lieu « chez… », case « Mamou » */
  ok(await p.evaluate(() => P().pron['Chez Mamou'] === 'Ché Mamou' && P().custom.some((c) => c.fr && c.fr.w === 'Mamou' && c.fr.a === 'chez')), 'nouveau mot avec sa prononciation enregistrée');
  ok(await p.evaluate(() => pron(GRAMMAR.compose([{ t: 'st', id: 'go' }, { t: 'w', w: P().custom.find((c) => c.fr && c.fr.w === 'Mamou') }], 'fr', { g: 'm' }), 'fr')) === 'Je vais Ché Mamou.', 'phrase dite : « Je vais Ché Mamou. »');
  await p.evaluate(() => { U.psec = 'voice'; renderParent(); }); await p.waitForTimeout(150);
  ok((await p.evaluate(() => document.querySelectorAll('.pron-row').length)) === 1, 'Voix › Prononciation : la correction est listée');
  await p.fill('form[data-form=pron] input[name=w]', 'Yanis'); await p.fill('form[data-form=pron] input[name=say]', 'Ya-niss'); await p.click('form[data-form=pron] button[type=submit]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => P().pron.Yanis === 'Ya-niss' && __said.includes('Ya-niss')), 'ajout depuis Voix : enregistré et prononcé tout de suite', await p.evaluate(() => __said));
  await p.click('.pron-row:has(b:text("Yanis")) [data-act=pronDel]'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => !P().pron.Yanis), 'suppression d’une correction');
  /* 4. Image d'un dossier depuis l'espace parents */
  await p.evaluate(() => { U.psec = 'words'; U.pcat = 'food'; renderParent(); }); await p.waitForTimeout(150);
  ok(!!(await p.$('.fold-card [data-act=folderEdit]')), 'Mots : bouton « Modifier ce dossier »');
  await p.click('.fold-card [data-act=folderEdit]'); await p.waitForTimeout(300);
  const fs = await p.evaluate(() => (document.querySelector('.sheet-card') || document.body).innerText);
  ok(/Image du dossier/.test(fs) && /Changer l’image/.test(fs) && /photo/i.test(fs), 'feuille du dossier : image en premier, pictogramme ou photo', fs.slice(0, 160));
  await p.click('[data-act=icOpen][data-k="cat:food"]'); await p.waitForTimeout(200);
  await p.fill('#icFind', 'burger'); await p.waitForTimeout(150); await p.click('#icSug [data-ic=burger]'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => P().icons['cat:food'] === 'burger'), 'image du dossier « Manger, boire » changée en burger');
  await p.evaluate(() => closeLayer()); await p.evaluate(() => { U.edit = false; render(); });
  ok(await p.evaluate(() => document.querySelector('.cell.folder[data-id=food] .pic').innerHTML.includes('M10 30 Q10 12 32 12')), 'accueil : le dossier montre la nouvelle image');
  ok(!errs.length, 'parcours : aucune erreur', errs);
  await b.close();
})();
