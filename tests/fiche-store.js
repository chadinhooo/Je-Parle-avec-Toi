/* Images de la fiche Google Play, faites avec les vrais écrans de l'appli.
   node tests/fiche-store.js [dossier] [port]   (serveur lancé à la racine : python3 -m http.server 8765)
   Règles de Google : captures en 9:16 ou 16:9, côtés de 320 à 3 840 px (tablettes : 1 080 au moins), 8 Mo au plus ;
   bannière 1024 × 500 sans transparence ; sur tablette, pas de texte ajouté autour de l'appli : captures plein cadre. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'app-mobile/fiche-play-store', URL_ = `http://localhost:${process.argv[3] || 8765}/ensemble/`;
const RAC = path.join(__dirname, '..', 'ensemble');
const police = `@font-face{font-family:Jak;font-weight:200 800;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, 'polices/PlusJakartaSans.woff2')).toString('base64')})}`;
/* phrase déjà dite (après l'appui sur « Dire ») : tous les dossiers restent en couleur */
const dit = (id) => `U.toks = [{ t: 'st', id: 'want' }, { t: 'w', w: word('${id}') }]; U.done = true;`;
const ECRANS = [
  ['1-parler', 'Des images pour parler', ['#6A63FF', '#3D32D6'], `U.tab='talk'; U.cat='home'; ${dit('pomme')} render()`],
  ['2-mots', 'Les mots de tous les jours', ['#FF8A5C', '#D8402F'], `U.tab='talk'; U.cat='food'; ${dit('eau')} render()`],
  ['3-emotions', 'Dire ses émotions', ['#35B6FF', '#1461D8'], `U.toks=[]; U.tab='feel'; render()`],
  ['4-journee', 'La journée en images', ['#FF6FA3', '#C42672'], `U.tab='day'; { const d = dayState(); d.p.dayDone.ids = d.items.slice(0, d.cur).map((x) => x.id); } render()`],
  ['5-apprendre', 'Apprendre pas à pas', ['#2FD39A', '#0B8A6B'], `U.tab='learn'; for (let i = 0; i < 60 && !(i && /^Où/.test(document.querySelector('.l-q').innerText) && document.querySelectorAll('.l-stage .l-card').length === 3); i++) { U.L = null; ACT.lgo({ dataset: { sk: 'enrich' } }); }`],
  ['6-questions', 'Répondre en images', ['#B57BFF', '#7431D6'], `U.L=null; U.tab='ask'; render(); document.querySelector('[data-id=qq_play]').click()`]
];
/* téléphone : l'écran est photographié à la taille exacte où il sera posé dans le cadre */
const TEL = { w: 400, h: 822, vue: 690, r: 1.5 };
const barre = (c) => `<div class="st" style="color:${c}"><span>10:05</span><i></i><em></em></div>`;
const telephone = (img, titre, [clair, vif]) => `<!doctype html><meta charset="utf-8"><style>${police}
  *{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;background:radial-gradient(900px 860px at 50% 56%,${clair} 0,${vif} 46%,transparent 100%),#17124A;color:#fff;font-family:Jak;display:flex;flex-direction:column;align-items:center;overflow:hidden;-webkit-font-smoothing:antialiased}
  h1{height:326px;width:800px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:106px;line-height:1.04;letter-spacing:-.045em;word-spacing:.06em;font-weight:800;text-wrap:balance;padding-top:26px}
  .tel{width:${TEL.vue + 30}px;padding:3px;border-radius:92px;background:linear-gradient(135deg,#c9cedb,#5a6070 30%,#2b2f3a 60%,#8f96a8);box-shadow:0 60px 110px rgba(10,5,50,.55),0 14px 34px rgba(10,5,50,.35)}
  .f{background:#07080b;border-radius:89px;padding:12px}.vit{border-radius:77px;overflow:hidden;background:#fff}
  .st{height:62px;background:#ECEDF1;display:flex;align-items:center;justify-content:space-between;padding:12px 44px 0;font:700 25px Jak;position:relative}.st i{position:absolute;left:50%;top:17px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#07080b}.st em{width:38px;height:18px;border-radius:6px;background:currentColor}
  img{display:block;width:${TEL.vue}px}.bas{height:34px;display:flex;justify-content:center;align-items:center}.bas b{width:200px;height:8px;border-radius:9px;background:#16181D}
</style><body><h1><span>${titre}</span></h1><div class="tel"><div class="f"><div class="vit">${barre('#16181D')}<img src="data:image/png;base64,${img.toString('base64')}"><div class="bas"><b></b></div></div></div></div>`;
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
  /* bannière : le téléphone en 3D (tranche = couches empilées), la phrase dite. Titre loin des bords (Google peut les couper). Dessinée en 3 fois plus grand puis réduite : bords nets. */
  const L = 284, H = 612, { p } = await ouvre(b, TEL.w, TEL.h, (L - 14) * 3 / TEL.w); await p.evaluate(ECRANS[0][3]); await p.clock.runFor(4000); const ecran = (await p.screenshot()).toString('base64');
  const grand = await (await b.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 3 })).newPage();
  await grand.setContent(`<!doctype html><meta charset="utf-8"><style>${police}*{box-sizing:border-box;margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;color:#fff;font-family:Jak;-webkit-font-smoothing:antialiased;background:radial-gradient(360px 300px at 97% 92%,#FF6F91 0,rgba(255,111,145,0) 100%),radial-gradient(500px 430px at 74% 44%,#7A74FF 0,#4438E0 42%,rgba(40,28,130,0) 100%),#17124A}
    .g{position:absolute;left:60px;top:0;height:500px;display:flex;flex-direction:column;justify-content:center}h1{font-size:84px;line-height:1;letter-spacing:-.045em;word-spacing:.06em;font-weight:800}p{font-size:27px;font-weight:500;margin-top:22px;color:#D3D1FF;letter-spacing:-.01em}
    .sc{position:absolute;inset:0;perspective:1700px}.tel{position:absolute;left:656px;top:-30px;width:${L}px;height:${H}px;transform-style:preserve-3d;transform:rotateX(12deg) rotateY(-25deg) rotateZ(8deg)}.tel>*{position:absolute;inset:0;border-radius:44px}
    .f{background:#07080b;padding:7px;box-shadow:inset 0 0 0 1.5px #767d90}.e{border-radius:37px;overflow:hidden;height:100%;background:#ECEDF1}.e img{display:block;width:100%}
    .st{height:27px;display:flex;align-items:center;justify-content:space-between;padding:5px 20px 0;font:700 10.5px Jak;position:relative}.st i{position:absolute;left:50%;top:8px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#07080b}.st em{width:16px;height:8px;border-radius:2.5px;background:currentColor}
    .om{position:absolute;left:590px;top:380px;width:400px;height:150px;background:rgba(8,3,50,.6);filter:blur(40px);border-radius:50%}
    .v{position:absolute;left:486px;top:334px;display:flex;align-items:center;gap:18px;padding:13px 28px 13px 13px;border-radius:99px;background:#fff;color:#17124A;font-weight:800;font-size:27px;letter-spacing:-.03em;word-spacing:.06em;box-shadow:0 26px 54px rgba(8,3,50,.5)}.v u{width:58px;height:58px;border-radius:50%;background:#F8CE46;display:flex;align-items:center;justify-content:center;gap:4px}.v u i{width:4.5px;border-radius:9px;background:#17124A}</style>
    <div class="om"></div><div class="sc"><div class="tel">${Array.from({ length: 16 }, (_, i) => `<i style="transform:translateZ(${-i * 1.1}px);background:${i % 15 < 2 ? '#a4aabb' : '#434857'}"></i>`).join('')}<div class="f"><div class="e">${barre('#16181D')}<img src="data:image/png;base64,${ecran}"></div></div></div></div>
    <div class="g"><h1>Je Parle<br>avec Toi</h1><p>Des images pour parler.</p></div><div class="v"><u>${[14, 26, 35, 22, 12].map((h) => `<i style="height:${h}px"></i>`).join('')}</u>Je veux une pomme.</div>`);
  await grand.evaluate(() => document.fonts.ready); await grand.waitForTimeout(300); const g3 = (await grand.screenshot()).toString('base64');
  const q = await (await b.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 })).newPage(); await q.setContent('<body style="margin:0"><canvas width="1024" height="500" style="display:block"></canvas>');
  await q.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const r = await createImageBitmap(i, { resizeWidth: 1024, resizeHeight: 500, resizeQuality: 'high' }); document.querySelector('canvas').getContext('2d').drawImage(r, 0, 0); }, g3);
  await q.screenshot({ path: path.join(OUT, 'banniere-1024x500.png') });
  /* icône 512 × 512, carré plein : Google arrondit lui-même les coins */
  await q.setViewportSize({ width: 512, height: 512 }); await q.setContent(`<body style="margin:0;background:#16181D"><img style="display:block;width:512px;height:512px" src="data:image/png;base64,${fs.readFileSync(path.join(RAC, 'icon-512.png')).toString('base64')}">`);
  await q.waitForTimeout(200); await q.screenshot({ path: path.join(OUT, 'icone-512.png') });
  await b.close();
})();
