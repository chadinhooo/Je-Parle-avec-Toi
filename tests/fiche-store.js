/* Images de la fiche Google Play, faites avec les vrais écrans de l'appli.
   node tests/fiche-store.js [dossier] [port]   (serveur lancé à la racine : python3 -m http.server 8765)
   Règles de Google : captures en 9:16 ou 16:9, côtés de 320 à 3 840 px (tablettes : 1 080 au moins), 8 Mo au plus ;
   bannière 1024 × 500 sans transparence ; sur tablette, pas de texte ajouté autour de l'appli : captures plein cadre. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'app-mobile/fiche-play-store', URL_ = `http://localhost:${process.argv[3] || 8765}/ensemble/`;
const RAC = path.join(__dirname, '..', 'ensemble');
const police = [400, 700].map((g) => `@font-face{font-family:Atk;font-weight:${g};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(RAC, `fonts/Atkinson-${g}.woff2`)).toString('base64')})}`).join('');
/* phrase déjà dite (après l'appui sur « Dire ») : tous les dossiers restent en couleur */
const dit = (id) => `U.toks = [{ t: 'st', id: 'want' }, { t: 'w', w: word('${id}') }]; U.done = true;`;
const ECRANS = [
  ['1-parler', 'Des images pour parler', '#F8CE46', `U.tab='talk'; U.cat='home'; ${dit('pomme')} render()`],
  ['2-mots', 'Les mots de tous les jours', '#FFB887', `U.tab='talk'; U.cat='food'; ${dit('eau')} render()`],
  ['3-emotions', 'Dire ce qu’on ressent', '#A3C8FF', `U.toks=[]; U.tab='feel'; render()`],
  ['4-journee', 'La journée en images', '#F8B4CB', `U.tab='day'; { const d = dayState(); d.p.dayDone.ids = d.items.slice(0, d.cur).map((x) => x.id); } render()`],
  ['5-apprendre', 'Apprendre pas à pas', '#A2DCA9', `U.tab='learn'; for (let i = 0; i < 60 && !(i && /^Où/.test(document.querySelector('.l-q').innerText) && document.querySelectorAll('.l-stage .l-card').length === 3); i++) { U.L = null; ACT.lgo({ dataset: { sk: 'enrich' } }); }`],
  ['6-questions', 'Répondre en images', '#CBB7F5', `U.L=null; U.tab='ask'; render(); document.querySelector('[data-id=qq_play]').click()`]
];
/* téléphone : l'écran est photographié à la taille exacte où il sera posé dans le cadre */
const TEL = { w: 400, h: 822, vue: 690, r: 1.5 };
const telephone = (img, titre, fond) => `<!doctype html><meta charset="utf-8"><style>${police}
  *{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;background:${fond};color:#16181D;font-family:Atk;display:flex;flex-direction:column;align-items:center;overflow:hidden}
  h1{height:324px;width:900px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:104px;line-height:1.02;letter-spacing:-.02em;text-wrap:balance;padding-top:30px}
  .tel{width:${TEL.vue + 32}px;background:#16181D;border-radius:78px;padding:16px;box-shadow:0 26px 60px rgba(22,24,29,.22)}
  .vit{border-radius:62px;overflow:hidden;background:#fff}.haut{height:50px;background:var(--h);display:flex;justify-content:center;align-items:center}.haut i{width:20px;height:20px;border-radius:50%;background:#16181D}
  img{display:block;width:${TEL.vue}px}.bas{height:32px;display:flex;justify-content:center;align-items:center}.bas i{width:190px;height:7px;border-radius:9px;background:#16181D}
</style><body><h1><span>${titre}</span></h1><div class="tel"><div class="vit" style="--h:#ECEDF1"><div class="haut"><i></i></div><img src="data:image/png;base64,${img.toString('base64')}"><div class="bas"><i></i></div></div></div>`;
const TAILLES = [['telephone', TEL.w, TEL.h, (TEL.vue / TEL.w) * TEL.r], ['tablette-7-pouces', 603, 1072, 2], ['tablette-10-pouces', 1280, 720, 2]];
async function ouvre(b, w, h, r) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: r, colorScheme: 'light', locale: 'fr-FR', serviceWorkers: 'block' }), p = await ctx.newPage();
  p.on('pageerror', (e) => { console.log('ERREUR', e.message); process.exitCode = 1; });
  /* comme dans l'appli installée : pas de micro de reconnaissance vocale ; hasard fixe : mêmes images à chaque fois */
  await ctx.addInitScript(() => { window.SpeechRecognition = window.webkitSpeechRecognition = undefined; let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
  await p.clock.install({ time: new Date('2026-12-15T10:05:00') }); await p.goto(URL_); await p.waitForSelector('[data-do=next]');
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.clock.runFor(8000);
  return { ctx, p };
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch();
  await Promise.all(TAILLES.map(async ([nom, w, h, r]) => {
    const { ctx, p } = await ouvre(b, w, h, r);
    const cadre = nom === 'telephone' && await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: TEL.r })).newPage();
    for (const [e, titre, fond, js] of ECRANS) {
      await p.evaluate(js); await p.clock.runFor(4000);
      if (await p.evaluate(() => !!document.querySelector('#toast.show'))) { console.log('ERREUR message affiché', nom, e); process.exitCode = 1; }
      const f = path.join(OUT, `${nom}-${e}.png`), img = await p.screenshot(cadre ? {} : { path: f });
      if (cadre) { await cadre.setContent(telephone(img, titre, fond)); await cadre.evaluate(() => document.fonts.ready); await cadre.screenshot({ path: f }); }
    }
    await ctx.close();
  }));
  /* bannière : deux images touchées, une phrase dite. Rien d'important près des bords (Google peut les couper). */
  const { p } = await ouvre(b, 1024, 500, 1);
  const cases = await p.evaluate(() => { U.toks = []; return ['st:want', 'pomme'].map((id) => { const d = document.createElement('div'); d.innerHTML = cellHTML(id); return { svg: d.querySelector('.pic').innerHTML, t: d.querySelector('.lbl').textContent }; }); });
  const son = await p.evaluate(() => UI('speak'));
  await p.setViewportSize({ width: 1024, height: 500 }); const q = await (await b.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 })).newPage();
  await q.setContent(`<!doctype html><meta charset="utf-8"><style>${police}*{box-sizing:border-box;margin:0}body{width:1024px;height:500px;background:#F8CE46;color:#16181D;font-family:Atk;display:grid;grid-template-columns:372px 452px;justify-content:center;align-items:center;gap:52px}
    h1{font-size:74px;line-height:.98;letter-spacing:-.025em}p{font-size:27px;line-height:1.25;margin-top:20px}.d{display:grid;grid-template-columns:1fr 1fr;gap:16px}
    .c{height:206px;border-radius:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-weight:700;font-size:27px}.c svg{width:120px;height:120px;display:block}
    .s{grid-column:1/3;background:#16181D;color:#fff;border-radius:26px;height:112px;display:flex;align-items:center;justify-content:space-between;padding:0 20px 0 28px;font-weight:700;font-size:32px;white-space:nowrap}.s b{flex:none;width:72px;height:72px;border-radius:50%;background:#F8CE46;color:#16181D;display:grid;place-items:center}.s b svg{width:36px;height:36px}</style>
    <div><h1>Je Parle avec Toi</h1><p>On touche des images,<br>l’appli dit la phrase.</p></div>
    <div class="d"><div class="c" style="background:#E3F4E1">${cases[0].svg}${cases[0].t}</div><div class="c" style="background:#FFEBD8">${cases[1].svg}${cases[1].t}</div><div class="s">Je veux une pomme.<b>${son}</b></div></div>`);
  await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: path.join(OUT, 'banniere-1024x500.png') });
  /* icône 512 × 512, carré plein : Google arrondit lui-même les coins */
  await q.setViewportSize({ width: 512, height: 512 }); await q.setContent(`<body style="margin:0;background:#16181D"><img style="display:block;width:512px;height:512px" src="data:image/png;base64,${fs.readFileSync(path.join(RAC, 'icon-512.png')).toString('base64')}">`);
  await q.waitForTimeout(200); await q.screenshot({ path: path.join(OUT, 'icone-512.png') });
  await b.close();
})();
