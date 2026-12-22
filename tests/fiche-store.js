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
  /* bannière : un mur d'images incliné, les deux images touchées, la phrase dite. Titre et phrase loin des bords (Google peut les couper). */
  const MUR = [['chat', 'maman', 'ballon', 'maison', 'dormir'], ['manger', 'content', 'eau', 'chien', 'gateau'], ['jouer', 'st:want', 'pomme', 'ecole', 'papa'], ['doudou', 'dessiner', 'banane', 'parc', 'velo'], ['ballon', 'chat', 'maman', 'livre', 'eau']];
  const FOND = { yellow: '#FFF5CC', green: '#E3F4E1', blue: '#E1EDFF', orange: '#FFEBD8', pink: '#FDE5EE', purple: '#EEE5FA', red: '#FDE2E2' };
  const { p } = await ouvre(b, 1024, 500, 1);
  const mur = await p.evaluate(([m, F]) => { U.toks = []; return m.map((r) => '<div class="r">' + r.map((id) => { const d = document.createElement('div'); d.innerHTML = cellHTML(id); const c = d.firstElementChild; return `<div class="t${id === 'st:want' || id === 'pomme' ? ' on' : ''}" style="background:${F[c.className.match(/c-(\w+)/)[1]]}">${d.querySelector('.pic').innerHTML}<b>${d.querySelector('.lbl').textContent}</b></div>`; }).join('') + '</div>').join(''); }, [MUR, FOND]);
  const son = await p.evaluate(() => UI('speak'));
  const q = await (await b.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 })).newPage();
  await q.setContent(`<!doctype html><meta charset="utf-8"><style>${police}*{box-sizing:border-box;margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;background:#2B50D8;color:#fff;font-family:Atk}
    .g{position:absolute;left:60px;top:0;height:500px;display:flex;flex-direction:column;justify-content:center}h1{font-size:90px;line-height:.94;letter-spacing:-.035em}p{font-size:30px;line-height:1.25;margin-top:24px}
    .m{position:absolute;left:520px;top:-172px;transform:rotate(-11deg)}.r{display:flex;gap:16px;margin-bottom:16px}.r:nth-child(even){margin-left:82px}.r:nth-child(1),.r:nth-child(5){margin-left:-20px}
    .t{width:148px;height:148px;border-radius:30px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font-size:20px;color:#16181D}.t svg{width:84px;height:84px;display:block}.r:nth-child(4) b{display:none}.r:nth-child(4) svg{width:96px;height:96px}.on{outline:7px solid #F8CE46;outline-offset:-2px}
    .bul{position:absolute;left:528px;top:368px;background:#fff;color:#16181D;border-radius:32px;font-weight:700;font-size:33px;display:flex;align-items:center;gap:22px;padding:15px 16px 15px 30px;white-space:nowrap}
    .bul i{width:62px;height:62px;border-radius:50%;background:#F8CE46;display:grid;place-items:center}.bul i svg{width:32px;height:32px}.bul:after{content:"";position:absolute;left:46px;bottom:-24px;border:0 solid transparent;border-top:26px solid #fff;border-right:34px solid transparent}</style>
    <div class="m">${mur}</div><div class="g"><h1>Je Parle<br>avec Toi</h1><p>Des images pour parler.</p></div><div class="bul">Je veux une pomme.<i>${son}</i></div>`);
  await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: path.join(OUT, 'banniere-1024x500.png') });
  /* icône 512 × 512, carré plein : Google arrondit lui-même les coins */
  await q.setViewportSize({ width: 512, height: 512 }); await q.setContent(`<body style="margin:0;background:#16181D"><img style="display:block;width:512px;height:512px" src="data:image/png;base64,${fs.readFileSync(path.join(RAC, 'icon-512.png')).toString('base64')}">`);
  await q.waitForTimeout(200); await q.screenshot({ path: path.join(OUT, 'icone-512.png') });
  await b.close();
})();
