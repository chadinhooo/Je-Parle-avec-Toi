/* Images de la fiche Google Play : vraies captures de l'appli, bannière, icône.
   node tests/fiche-store.js [dossier] [port]   (serveur lancé à la racine : python3 -m http.server 8765) */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'app-mobile/fiche-play-store', URL_ = `http://localhost:${process.argv[3] || 8765}/ensemble/`;
/* nom, largeur, hauteur, échelle, écrans (tous si absent). Google veut du 9:16 ou 16:9 ; pliables : 1:1, 4:3 et 10:16. */
const TAILLES = [['telephone', 440, 770, 2], ['tablette-7-pouces', 675, 1200, 1.6], ['tablette-10-pouces', 1280, 720, 1.5], ['ordinateur', 1440, 810, 4 / 3],
  ['pliable-ouvert-carre', 800, 800, 1.5, ['1-parler', '3-emotions']], ['pliable-ouvert-4-3', 1024, 768, 1.5, ['2-nourriture', '4-journee']], ['pliable-ferme', 450, 720, 2.4, ['2-nourriture']]];
/* téléphone : une phrase d'accroche au-dessus de la vraie capture (fond uni, moins de 20 % de l'image) */
const ACCROCHES = { '1-parler': ['Une image. Une phrase.<br>Une voix.', '#DDF1DB'], '2-nourriture': ['Des centaines de mots<br>au bout du doigt', '#FFE6D3'], '3-emotions': ['Dire enfin<br>ce qu’on ressent', '#DCE8FF'],
  '4-journee': ['Sa journée en images,<br>étape par étape', '#FFF1BF'], '5-apprendre': ['Des phrases,<br>un pas à la fois', '#DDF1DB'], '6-questions': ['Poser une question,<br>répondre en images', '#F0E0F5'] };
const T = (...ids) => `U.toks = [{ t: 'st', id: 'want' }, ...${JSON.stringify(ids)}.map((i) => ({ t: 'w', w: word(i) }))];`;
const ECRANS = [
  ['1-parler', `U.tab='talk'; U.cat='home'; ${T('pomme')} render()`],
  ['2-nourriture', `U.tab='talk'; U.cat='food'; ${T('eau')} render()`],
  ['3-emotions', `U.toks=[]; U.tab='feel'; render()`],
  ['4-journee', `U.tab='day'; render()`],
  ['5-apprendre', `U.tab='learn'; render()`],
  ['6-questions', `U.tab='ask'; render()`]
];
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch();
  await Promise.all(TAILLES.map(async ([nom, w, h, r, garde]) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: r, colorScheme: 'light', locale: 'fr-FR', serviceWorkers: 'block' }), p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('ERREUR', nom, e.message));
    /* comme dans l'appli installée : pas de micro de reconnaissance vocale */
    await ctx.addInitScript(() => { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; window.SpeechRecognition = window.webkitSpeechRecognition = undefined; });
    await p.clock.install({ time: new Date('2026-12-16T10:05:00') }); await p.goto(URL_); await p.waitForSelector('[data-do=next]');
    await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.clock.runFor(8000);
    for (const [e, js] of ECRANS.filter(([e]) => !garde || garde.includes(e))) { const x = await p.evaluate(`(() => { ${js}; return document.querySelector('#toast.show') ? 'message affiché' : ''; })()`); await p.clock.runFor(1500); await p.screenshot({ path: path.join(OUT, `${nom}-${e}.png`) }); if (x) console.log(nom, e, x); }
    await ctx.close();
  }));
  /* habille les captures de téléphone : 1080 × 1920 */
  const hx = await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 }), hp = await hx.newPage(), police = fs.readFileSync('ensemble/fonts/Atkinson-700.woff2').toString('base64');
  for (const [e, [titre, fond]] of Object.entries(ACCROCHES)) {
    const f = path.join(OUT, `telephone-${e}.png`);
    await hp.setContent(`<style>@font-face{font-family:A;font-weight:700;src:url(data:font/woff2;base64,${police})}body{margin:0;height:1920px;background:${fond};color:#16181D;font:700 80px/1.1 A;text-align:center;overflow:hidden}
      h1{font:inherit;margin:0;height:320px;display:grid;place-items:center}.c{width:880px;height:1540px;margin:0 auto;border:10px solid #16181D;border-radius:52px;overflow:hidden;box-sizing:content-box}img{display:block;width:880px;height:1540px}</style><h1><span>${titre}</span></h1><div class="c"><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"></div>`);
    await hp.evaluate(() => Promise.all([document.fonts.ready, document.querySelector('img').decode()])); await hp.screenshot({ path: f });
  }
  await hx.close();
  /* bannière 1024 × 500 : les images de l'appli, à plat */
  const ctx = await b.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1, colorScheme: 'light', locale: 'fr-FR', serviceWorkers: 'block' }), p = await ctx.newPage(); await p.goto(URL_); await p.waitForSelector('[data-do=next]');
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(400);
  await p.evaluate(() => {
    const cell = (id) => cellHTML(id).replace('<button ', '<div ').replace('</button>', '</div>');
    document.body.insertAdjacentHTML('beforeend', `<style>#ban{position:fixed;inset:0;z-index:999999;background:#F4F5F7;color:#16181D;display:grid;grid-template-columns:430px 1fr;align-items:center;gap:44px;padding:0 64px;box-sizing:border-box;font-family:inherit}
      #ban .logo{width:92px;height:92px;margin:0}#ban .logo svg{width:92px;height:92px;display:block}#ban h1{font-size:54px;line-height:1.05;margin:18px 0 12px;letter-spacing:-.01em}#ban p{font-size:25px;line-height:1.3;margin:0;color:#4A4F5A}
      #ban .g{display:grid;grid-template-columns:repeat(2,196px);gap:16px;justify-content:center}#ban .cell{width:196px;height:180px;box-sizing:border-box;padding:12px;opacity:1}#ban .cell .pic{width:104px;height:104px;flex:none}#ban .cell .lbl{font-size:24px!important;line-height:1.15}
      </style><div id="ban"><div><div class="logo">${LOGO}</div><h1>Je Parle avec Toi</h1><p>On touche des images,<br>l’appli dit la phrase.</p></div><div class="g">${['st:want', 'pomme', 'maman', 'jouer'].map(cell).join('')}</div></div>`);
    document.querySelectorAll('#ban .dim, #ban .nope').forEach((e) => e.classList.remove('dim', 'nope'));
  });
  await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, 'banniere-1024x500.png') });
  /* icône 512 × 512, carré plein : Google arrondit lui-même les coins */
  await p.setViewportSize({ width: 512, height: 512 }); await p.evaluate(() => { document.body.innerHTML = '<div style="position:fixed;inset:0;z-index:999999;background:#16181D url(icon-512.png) center/100% 100% no-repeat"></div>'; });
  await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, 'icone-512.png') });
  await b.close();
})();
