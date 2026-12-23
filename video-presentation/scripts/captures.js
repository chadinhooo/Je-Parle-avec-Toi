/* Captures de la vraie appli pour le film : on la pilote comme un enfant ou un parent le ferait, rien n'est dessiné à la main.
   1. à la racine du dépôt : python3 -m http.server 8765
   2. node video-presentation/scripts/captures.js [tablette|telephone]
   Sortie : public/captures/<appareil>/<état>.png et src/captures.json (position, en fraction d'écran, de ce qui est touché). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const RAC = path.join(__dirname, '..'), URL_ = 'http://localhost:8765/ensemble/', PHOTO = path.join(RAC, 'public/photos/pinpin.jpg');
const APPAREILS = { tablette: [1024, 768], telephone: [390, 780] };

async function ouvre(b, [w, h], niveau, theme = 'light') {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, colorScheme: theme, locale: 'fr-FR', serviceWorkers: 'block' }), p = await ctx.newPage();
  p.on('pageerror', (e) => { console.log('ERREUR', e.message); process.exitCode = 1; });
  await ctx.addInitScript(() => { /* comme dans l'appli installée : pas de micro de reconnaissance ; hasard fixe ; voix muette mais suivie mot à mot */
    window.SpeechRecognition = window.webkitSpeechRecognition = undefined; let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    window.__dit = []; speechSynthesis.speak = (u) => { window.__u = u; if (u.text.trim()) window.__dit.push(u.text); u.onstart && u.onstart({}); };
  });
  await p.clock.install({ time: new Date('2026-12-15T08:10:00') }); await p.goto(URL_); await p.waitForSelector('[data-do=next]');
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click(`label:has(input[name=lvl][value="${niveau}"])`); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.clock.runFor(8000);
  return p;
}
(async () => {
  const b = await chromium.launch({ channel: 'chromium', args: ['--lang=fr-FR'], env: { ...process.env, LANGUAGE: 'fr', LANG: 'fr_FR.UTF-8' } }), seul = process.argv[2], fJson = path.join(RAC, 'src/captures.json');
  const J = fs.existsSync(fJson) ? JSON.parse(fs.readFileSync(fJson)) : {};
  await Promise.all(Object.entries(APPAREILS).filter(([n]) => !seul || n === seul).map(async ([nom, taille]) => {
    const [W, H] = taille, dir = path.join(RAC, 'public/captures', nom), out = {}; fs.mkdirSync(dir, { recursive: true });
    let p = await ouvre(b, taille, 3);
    const calme = async () => { await p.clock.runFor(1200); await p.evaluate(() => document.activeElement && document.activeElement.blur()); };
    /* trouve un bouton par son texte (visible) ou un sélecteur ; rend sa place à l'écran */
    const place = (q) => p.evaluate(([q, W, H]) => {
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.bottom > 0 && r.top < H && getComputedStyle(e).visibility !== 'hidden'; };
      const e = /^[.#[]/.test(q) ? [...document.querySelectorAll(q)].find(vis) : [...document.querySelectorAll('.cell,button,[role=button],label')].filter(vis).filter((e) => e.innerText.trim().toLowerCase() === q.toLowerCase()).pop();
      if (!e) throw new Error('introuvable : ' + q); document.querySelectorAll('[data-film]').forEach((x) => x.removeAttribute('data-film')); e.setAttribute('data-film', '');
      const r = e.getBoundingClientRect(); return [r.x / W, r.y / H, r.width / W, r.height / H].map((x) => +x.toFixed(4));
    }, [q, W, H]);
    const photo = async (id, zones = {}) => { const z = {}; for (const [k, q] of Object.entries(zones)) z[k] = await place(q); await p.screenshot({ path: path.join(dir, id + '.png') }); out[id] = { zones: z, dit: await p.evaluate(() => window.__dit.slice(-1)[0] || '') }; };
    /* état « doigt posé » : le vrai style :active de l'appli */
    const touche = async (id, q) => {
      const [x, y, w, h] = await place(q); await p.mouse.move((x + w / 2) * W, (y + h / 2) * H); await p.mouse.down(); await p.clock.runFor(300); await p.waitForTimeout(120);
      await p.screenshot({ path: path.join(dir, id + '-appui.png') }); await p.mouse.up(); await p.mouse.move(2, H - 2); await calme();
    };
    const mot = async (i) => { await p.evaluate((i) => { const u = window.__u, m = [...u.text.matchAll(/\S+/g)][i]; u.onboundary && u.onboundary({ charIndex: m.index, name: 'word' }); }, i); await p.waitForTimeout(60); };
    const fin = async () => { await p.evaluate(() => { const u = window.__u; u && u.onend && u.onend({}); }); await calme(); };

    /* 1. Je veux de l'eau */
    await photo('accueil', { debuts: 'Débuts de phrase', nourriture: 'Nourriture et boissons', barre: '.bar' });
    await touche('accueil', 'Débuts de phrase'); await fin();
    await photo('debuts', { jeveux: 'Je veux' }); await touche('debuts', 'Je veux'); await fin();
    await photo('nourriture', { eau: 'eau', barre: '.bar' }); await touche('nourriture', 'eau'); await fin();
    await photo('phrase', { dire: '.bar .speak', barre: '.bar', texte: '.bar .sent' }); await touche('phrase', '.bar .speak');
    for (let i = 0; i < 4; i++) { await mot(i); await photo('dire-' + i, { dire: '.bar .speak' }); }
    await fin(); await photo('dite', { barre: '.bar', corps: 'Corps', encore: 'Encore' });
    /* 2. Corps, puis émotions */
    await touche('dite', 'Corps'); await fin(); await photo('corps', { ventre: '[data-zone=ventre]' }); await touche('corps', '[data-zone=ventre]'); await photo('corps-dit', { ventre: '[data-zone=ventre]' }); await fin();
    await p.evaluate(() => { U.tab = 'feel'; render(); }); await fin(); await photo('emotions', { contente: 'contente' }); await touche('emotions', 'contente'); await photo('emotions-dit', { contente: 'contente' }); await fin();
    /* 3. Je veux jouer ; Encore */
    await p.evaluate(() => { U.tab = 'talk'; U.cat = 'home'; U.toks = []; render(); }); await calme();
    /* 4. Un mot à soi, avec sa photo (étape 2 : 9 grandes cases) */
    await p.context().close(); p = await ouvre(b, taille, 2);
    await p.evaluate(() => { U.pcat = 'things'; U.editWord = 'new'; openSheet(() => wordForm()); }); await calme();
    await photo('fiche-0', { mot: '[name=w]' });
    const M = 'Pinpin'; await p.click('[name=w]');
    for (let i = 1; i <= M.length; i++) { await p.keyboard.type(M[i - 1]); await p.clock.runFor(600); await p.waitForTimeout(60); await photo('fiche-' + i); }
    await p.evaluate(() => document.querySelector('[name=photo]').scrollIntoView({ block: 'center' })); await calme(); await photo('fiche-photo', { photo: '[name=photo]' });
    await p.setInputFiles('[name=photo]', PHOTO); await calme(); await photo('fiche-choisie', { photo: '[name=photo]', garder: 'Enregistrer' });
    await touche('fiche-choisie', 'Enregistrer'); await p.waitForTimeout(500); await p.clock.runFor(6000); await fin();
    const cat = await p.evaluate(() => { const c = P().custom[P().custom.length - 1]; return { id: c.id, cat: c.cat, k: c.k }; }); console.log(nom, 'mot ajouté', JSON.stringify(cat));
    await p.evaluate(() => { U.tab = 'talk'; U.cat = 'start'; U.toks = []; render(); }); await calme(); await place('Je veux'); await p.click('[data-film]'); await fin();
    await p.evaluate((c) => { U.cat = c; U.page[c] = 0; render(); }, cat.cat); await calme();
    for (let i = 0; i < 9 && !(await p.evaluate(() => [...document.querySelectorAll('.cell')].some((e) => e.innerText.trim() === 'Pinpin'))); i++) { await p.evaluate((c) => { U.page[c] = (U.page[c] || 0) + 1; refreshTalk(); }, cat.cat); await calme(); }
    await photo('pinpin', { pinpin: 'Pinpin', barre: '.bar' }); await touche('pinpin', 'Pinpin'); await fin(); await photo('pinpin-phrase', { dire: '.bar .speak', barre: '.bar' });
    await touche('pinpin-phrase', '.bar .speak'); for (let i = 0; i < 3; i++) { await mot(i); await photo('pinpin-dire-' + i); } await fin(); await photo('pinpin-dite');
    /* 5. les cinq étapes, du même dossier et de l'accueil */
    for (const n of [1, 2, 3, 4, 5]) {
      if (process.env.SANS_ETAPES) break; const q = await ouvre(b, taille, n);
      await q.screenshot({ path: path.join(dir, `etape-${n}.png`) });
      await q.evaluate(() => { U.cat = 'food'; render(); }); await q.clock.runFor(1200); await q.screenshot({ path: path.join(dir, `etape-${n}-mots.png`) }); await q.context().close();
    }
    const s = await ouvre(b, taille, 3, 'dark'); await s.screenshot({ path: path.join(dir, 'sombre.png') }); await s.context().close();
    J[nom] = out; console.log(nom, Object.keys(out).length, 'états ;', [...new Set(Object.values(out).map((x) => x.dit))].join(' | '));
  }));
  fs.writeFileSync(fJson, JSON.stringify(J, null, 1)); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
