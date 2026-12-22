/* Passe l'appli sur les tailles d'écran Android courantes (téléphones, pliables, tablettes), dans les deux sens.
   Ce n'est PAS un essai sur de vrais appareils (ni voix, ni clavier, ni réglages des marques).
   python3 -m http.server 8765 à la racine, puis : node tests/tailles.js [dossier des captures] */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || '/tmp/tailles';
const TAILLES = [['tel-pliable-ferme', 280, 653], ['tel-tres-petit', 320, 568], ['tel-petit', 360, 640], ['tel-long', 360, 780], ['tel-samsung', 384, 854],
  ['tel-pixel', 412, 915], ['tel-grand', 430, 932], ['pliable-ouvert', 673, 841], ['tablette-7', 600, 960], ['tablette-8', 800, 1280],
  ['tablette-10', 834, 1112], ['tablette-12', 1024, 1366], ['chromebook', 768, 1366]];
const ECRANS = [['accueil', () => { U.tab = 'talk'; U.cat = 'home'; render(); }],
  ['dossier', () => { U.tab = 'talk'; U.cat = homeCats().find((x) => x.id !== 'start').id; render(); }],
  ['nourriture', () => { U.tab = 'talk'; U.cat = 'food'; render(); }],
  ['apprendre', () => { U.tab = 'learn'; render(); }], ['corps', () => { U.tab = 'body'; render(); }],
  ['emotions', () => { U.tab = 'feel'; render(); }], ['journee', () => { U.tab = 'day'; render(); }],
  ['questions', () => { U.tab = 'ask'; render(); }], ['parents', () => { openParent(); }],
  ['chercher', () => { U.tab = 'talk'; U.cat = 'home'; render(); ACT.search(); }],
  ['je-parle', () => { U.tab = 'talk'; U.cat = 'home'; render(); document.querySelector('[data-act=listen]')?.click(); }],
  ['ajouter-un-mot', () => { U.tab = 'talk'; render(); U.pcat = 'mine'; U.editWord = 'new'; openSheet(() => wordForm()); }],
  ...['profiles', 'words', 'voice', 'look', 'backup', 'about'].map((k) => ['parents-' + k, new Function(`openParent(); U.psec = '${k}'; renderParent();`)])];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const soucis = []; let n = 0;
  const liste = TAILLES.flatMap(([nom, w, h]) => [[nom + '-debout', w, h], [nom + '-couche', h, w]]);
  async function essaie([nom, w, h], lang) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: lang === 'fr' ? 'fr-FR' : 'en-US', hasTouch: true });
    await ctx.addInitScript(() => { const s = window.speechSynthesis; if (s) s.speak = (u) => setTimeout(() => u.onend && u.onend(), 10); });
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('http://localhost:8765/ensemble/'); await p.waitForTimeout(300);
    if (lang !== 'fr') await p.click(`[data-do=lang][data-v="${lang}"]`);
    await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])');
    await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(300);
    await p.waitForFunction(() => !document.querySelector('#toast.show'), null, { timeout: 9000 }).catch(() => {});
    for (const [ecran, fn] of ECRANS) {
      if (await p.evaluate(() => !!U.layer)) { await p.evaluate(() => closeLayer()); await p.waitForTimeout(250); }
      await p.evaluate(fn); await p.waitForTimeout(350);
      const m = await p.evaluate(() => {
        const vis = (e) => e.getClientRects().length && e.clientWidth > 0;
        const coupes = [...document.querySelectorAll('#main .cell .lbl, #main .bt-n, #tabs .tab-l')].filter((e) => vis(e) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2)).map((e) => e.textContent.trim());
        const petites = [...document.querySelectorAll('#main .cell:not(.empty), #tabs button, .core-rail button')].filter((e) => { const r = e.getBoundingClientRect(); return vis(e) && (r.width < 40 || r.height < 40); }).length;
        const large = document.documentElement.scrollWidth - innerWidth;
        const onglets = [...document.querySelectorAll('#tabs button')].filter((e) => { const r = e.getBoundingClientRect(); return vis(e) && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1); }).length;
        /* bouton de fenêtre impossible à atteindre : hors écran et aucun parent ne défile */
        const defile = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p); if (/auto|scroll/.test(o.overflowY + o.overflowX) && (p.scrollHeight > p.clientHeight || p.scrollWidth > p.clientWidth)) return true; } return false; };
        const perdus = [...document.querySelectorAll('button, input, select')].filter((e) => { const r = e.getBoundingClientRect(); return vis(e) && !e.closest('details:not([open])') && !e.closest('[inert]') && !e.closest('.skip-link') && !e.classList.contains('skip-link') && (r.bottom > innerHeight + 2 || r.right > innerWidth + 2) && !defile(e); }).map((e) => (e.textContent || e.getAttribute('aria-label') || e.name || e.tagName).trim().slice(0, 20));
        return { coupes, petites, large, onglets, perdus };
      });
      await p.screenshot({ path: path.join(OUT, `${nom}-${lang}-${ecran}.png`) }); n++;
      const dit = [m.coupes.length && `mots coupés : ${m.coupes.slice(0, 4).join(', ')} (${m.coupes.length})`, m.petites && `${m.petites} boutons de moins de 40 px`, m.large > 1 && `déborde de ${m.large} px en largeur`, m.onglets && `${m.onglets} onglets hors écran`, m.perdus.length && `inaccessibles : ${m.perdus.slice(0, 4).join(', ')} (${m.perdus.length})`].filter(Boolean);
      if (dit.length) soucis.push(`${nom} ${w}×${h} ${lang} ${ecran} : ${dit.join(' ; ')}`);
    }
    if (errs.length) soucis.push(`${nom} ${lang} : ERREURS ${JSON.stringify(errs.slice(0, 3))}`);
    await ctx.close();
  }
  const travail = liste.flatMap((t) => [[t, 'fr'], [t, 'en-US']]);
  await Promise.all([0, 1, 2, 3].map(async () => { while (travail.length) { const [t, l] = travail.shift(); await essaie(t, l).catch((e) => soucis.push(`${t[0]} ${l} : essai interrompu ${e.message.split('\n')[0]}`)); } }));
  await b.close();
  console.log(soucis.sort().join('\n') || 'aucun souci trouvé');
  console.log(`${liste.length} écrans (tailles × sens), 2 langues, ${n} captures, ${soucis.length} lignes à regarder`);
  fs.writeFileSync(path.join(OUT, 'soucis.txt'), soucis.join('\n'));
})();
