/* Images de la fiche Google Play, faites avec les vrais écrans de l'appli.
   node tests/fiche-store.js [dossier] [port] [appareil]   (serveur lancé à la racine : python3 -m http.server 8765)
   Règles de Google : captures en 9:16 ou 16:9, côtés de 320 à 3 840 px (tablettes : 1 080 au moins), 8 Mo au plus ;
   ordinateur en 16:9, pliable ouvert carré ou 4:3, pliable fermé 10:16 (reprises des tailles de la Play Console, 22/12) ; bannière 1024 × 500 sans transparence ; sur tablette, Google demande de ne pas ajouter de texte : tablette en relief, sans titre.
   Style : fond clair et neutre, titre noir et gris, téléphone en relief, une seule touche de bleu (la bulle). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'app-mobile/fiche-play-store', URL_ = `http://localhost:${process.argv[3] || 8765}/ensemble/`;
const RAC = path.join(__dirname, '..', 'ensemble'), b64 = (f) => fs.readFileSync(f).toString('base64');
/* phrase déjà dite (après l'appui sur « Dire ») : tous les dossiers restent en couleur */
const dit = (id) => `U.toks = [{ t: 'st', id: 'want' }, { t: 'w', w: word('${id}') }]; U.done = true;`;
const ECRANS = [
  ['1-parler', 'Des images', 'pour parler.', `U.tab='talk'; U.cat='home'; ${dit('pomme')} render()`],
  ['2-mots', 'Les mots', 'de tous les jours.', `U.tab='talk'; U.cat='food'; ${dit('eau')} render()`],
  ['3-emotions', 'Dire', 'ses émotions.', `U.toks=[]; U.tab='feel'; render()`],
  ['4-journee', 'La journée', 'en images.', `U.tab='day'; { const d = dayState(); d.p.dayDone.ids = d.items.slice(0, d.cur).map((x) => x.id); } render()`],
  ['5-apprendre', 'Apprendre', 'pas à pas.', `U.tab='learn'; for (let i = 0; i < 60 && !(i && /^Où/.test(document.querySelector('.l-q').innerText) && document.querySelectorAll('.l-stage .l-card').length === 3); i++) { U.L = null; ACT.lgo({ dataset: { sk: 'enrich' } }); }`],
  ['6-questions', 'Répondre', 'en images.', `U.L=null; U.tab='ask'; render(); document.querySelector('[data-id=qq_play]').click()`]
];
const TEL = [400, 822], SEUL = process.argv[4]; /* 3e mot : une seule sorte d'appareil (ex. pliable) */

/* téléphone en relief : la tranche est faite de couches empilées ; toutes les mesures suivent sa largeur --w */
const CSS = `@font-face{font-family:Int;font-weight:100 900;src:url(data:font/woff2;base64,${b64(path.join(__dirname, 'polices/Inter.woff2'))})}
  *{box-sizing:border-box;margin:0}body{overflow:hidden;position:relative;font-family:Int;color:#1D1D1F;-webkit-font-smoothing:antialiased}h1{letter-spacing:-.055em;font-weight:700}
  .sc{position:absolute;inset:0}.tel{position:absolute;width:var(--w);height:calc(var(--w)*2.135);transform-style:preserve-3d}.tel>*{position:absolute;inset:0;border-radius:calc(var(--w)*.155)}
  .f{background:#050506;padding:calc(var(--w)*.026);box-shadow:inset 0 0 0 calc(var(--w)*.007) #c3c6cd,inset 0 0 0 calc(var(--w)*.0105) #3a3b40}.e{border-radius:calc(var(--w)*.132);overflow:hidden;height:100%;display:flex;flex-direction:column}.e img{display:block;width:100%}
  .st{flex:none;height:calc(var(--w)*.1);display:flex;align-items:center;justify-content:space-between;padding:calc(var(--w)*.02) calc(var(--w)*.07) 0;font:600 calc(var(--w)*.038)/1 Int;position:relative}.st i{position:absolute;left:50%;top:calc(var(--w)*.032);width:calc(var(--w)*.036);height:calc(var(--w)*.036);margin-left:calc(var(--w)*-.018);border-radius:50%;background:#050506}.st svg{height:calc(var(--w)*.034);display:block}
  .bs{flex:1;display:flex;align-items:center;justify-content:center}.bs b{width:30%;height:calc(var(--w)*.011);border-radius:9px;background:currentColor}`;
const ETAT = '<svg viewBox="0 0 58 14" fill="currentColor"><rect x="0" y="9" width="3" height="5" rx="1"/><rect x="4.6" y="6" width="3" height="8" rx="1"/><rect x="9.2" y="3" width="3" height="11" rx="1"/><rect x="13.8" y="0" width="3" height="14" rx="1"/><rect x="26.7" y="1.2" width="26" height="11.6" rx="3.6" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".55"/><rect x="28.9" y="3.4" width="19" height="7.2" rx="1.8"/><rect x="54.4" y="5" width="2" height="4" rx="1" opacity=".55"/></svg>';
const tel = (img, w, sombre, css) => `<div class="tel" style="--w:${w}px;${css}">${Array.from({ length: 18 }, (_, i) => `<i style="transform:translateZ(${(-i * w * 0.0042).toFixed(2)}px);background:${i < 2 || i > 15 ? '#dfe1e6' : '#a9acb4'}"></i>`).join('')}<div class="f"><div class="e" style="background:${sombre ? '#0F1114' : '#ECEDF1'};color:${sombre ? '#fff' : '#1D1D1F'}"><div class="st"><span>10:05</span><i></i>${ETAT}</div><img src="data:image/png;base64,${img}"><div class="bs" style="background:${sombre ? '#1A1D22' : '#fff'}"><b></b></div></div></div></div>`;
const capture = (img, noir, gris, k) => { const s = k % 2 ? 1 : -1; return `<!doctype html><meta charset="utf-8"><style>${CSS}body{width:1080px;height:1920px;background:linear-gradient(180deg,#FBFBFD 0,#F2F3F7 50%,#E3E6ED 100%)}
  h1{position:absolute;left:0;right:0;top:104px;text-align:center;font-size:118px;line-height:1.02}h1 s{text-decoration:none;color:#86868B}.sc{perspective:4200px;filter:drop-shadow(${-26 * s}px 54px 54px rgba(35,40,65,.30)) drop-shadow(0 10px 16px rgba(35,40,65,.14))}</style>
  <h1>${noir}<br><s>${gris}</s></h1><div class="sc">${tel(img, 684, 0, `left:${198 + 8 * s}px;top:402px;transform:rotateX(7deg) rotateY(${19 * s}deg) rotateZ(${-3 * s}deg)`)}</div>`; };
/* tablette, ordinateur, pliable ouvert : même relief, sans titre.
   [largeur et hauteur de l'image, largeur et hauteur de l'appareil, inclinaisons x y z, largeur d'écran de l'appli, écrans gardés] */
const PLATS = {
  'tablette-7-pouces': [1080, 1920, 950, 1540, 6, 15, 2, 600], 'tablette-10-pouces': [1920, 1080, 1610, 954, 9, 12, 1.5, 1280],
  ordinateur: [1920, 1080, 1500, 900, 0, 0, 0, 1366],
  'pliable-ouvert-carre': [1200, 1200, 1010, 950, 8, 14, 2, 840, ['1-parler', '3-emotions']], 'pliable-ouvert-4-3': [1536, 1152, 1300, 965, 8, 13, 1.5, 960, ['2-mots', '4-journee']]
};
const bords = (nom) => { const [, , w, h, , , , vw] = PLATS[nom], u = Math.min(w, h), ordi = nom === 'ordinateur', b = u * (ordi ? 0.022 : nom.startsWith('pli') ? 0.018 : 0.026), bar = ordi ? 0 : u * 0.034; return { u, b, bar, vh: Math.floor(vw * (h - 2 * b - bar) / (w - 2 * b)) }; };
const plat = (nom, img, k) => { const s = k % 2 ? 1 : -1, [W, H, w, h, rx, ry, rz] = PLATS[nom], { u, b, bar } = bords(nom), ordi = nom === 'ordinateur', pli = nom.startsWith('pli');
  return `<!doctype html><meta charset="utf-8"><style>${CSS}body{width:${W}px;height:${H}px;background:linear-gradient(180deg,#FBFBFD 0,#F2F3F7 50%,#E3E6ED 100%)}
  .sc{perspective:${W < H ? 4600 : 5200}px;filter:drop-shadow(${ordi ? 0 : -24 * s}px 46px 48px rgba(35,40,65,.30)) drop-shadow(0 10px 16px rgba(35,40,65,.14))}.tab{position:absolute;left:${(W - w) / 2 + (ordi ? 0 : 6 * s)}px;top:${ordi ? 62 : (H - h) / 2 - 12}px;width:${w}px;height:${h}px;transform-style:preserve-3d;transform:rotateX(${rx}deg) rotateY(${ry * s}deg) rotateZ(${-rz * s}deg)}.tab>*{position:absolute;inset:0;border-radius:${u * 0.058}px}
  .tab .f{padding:${b}px;box-shadow:inset 0 0 0 4px #c3c6cd,inset 0 0 0 6px #3a3b40}.tab .e{border-radius:${u * 0.036}px;background:#ECEDF1;position:relative}.tab .st{height:${bar}px;padding:${bar * 0.2}px ${u * 0.03}px 0;font-size:${bar * 0.56}px}.tab .st svg{height:${bar * 0.5}px}.tab .e img{flex:none}.tab .bs{background:#fff}
  ${ordi ? `.tab>*{border-radius:34px 34px 0 0}.tab .e{border-radius:15px 15px 4px 4px}.tab>.cl{inset:auto;left:-125px;top:${h}px;width:${w + 250}px;height:38px;border-radius:4px 4px 30px 30px;background:linear-gradient(180deg,#f4f5f8 0,#d3d6dd 34%,#a4a8b2 100%)}.tab>.cl:after{content:"";position:absolute;left:50%;top:0;width:250px;height:15px;margin-left:-125px;border-radius:0 0 14px 14px;background:linear-gradient(180deg,#a9adb7,#c9ccd4)}` : ''}
  ${pli ? '.tab .e:after{content:"";position:absolute;top:0;bottom:0;left:50%;width:46px;margin-left:-23px;background:linear-gradient(90deg,rgba(30,34,50,0),rgba(30,34,50,.035) 42%,rgba(30,34,50,.075) 50%,rgba(255,255,255,.10) 56%,rgba(30,34,50,0))}' : ''}</style>
  <div class="sc"><div class="tab">${ordi ? '' : Array.from({ length: 16 }, (_, i) => `<i style="transform:translateZ(${-i * 1.7}px);background:${i < 2 || i > 13 ? '#dfe1e6' : '#a9acb4'}"></i>`).join('')}<div class="f"><div class="e">${ordi ? '' : `<div class="st"><span>10:05</span>${ETAT}</div>`}<img src="data:image/png;base64,${img}"><div class="bs"></div></div></div>${ordi ? '<div class="cl"></div>' : ''}</div></div>`; };
/* pliable fermé : le téléphone, sans titre */
const ferme = (img) => `<!doctype html><meta charset="utf-8"><style>${CSS}body{width:1080px;height:1728px;background:linear-gradient(180deg,#FBFBFD 0,#F2F3F7 50%,#E3E6ED 100%)}.sc{perspective:4200px;filter:drop-shadow(26px 54px 54px rgba(35,40,65,.30)) drop-shadow(0 10px 16px rgba(35,40,65,.14))}</style><div class="sc">${tel(img, 716, 0, 'left:174px;top:88px;transform:rotateX(7deg) rotateY(-19deg) rotateZ(3deg)')}</div>`;
const banniere = (clair, sombre) => `<!doctype html><meta charset="utf-8"><style>${CSS}body{width:1024px;height:500px;background:linear-gradient(115deg,#F7F8FB 0,#EDEFF5 50%,#DCE0EA 100%)}
  .g{position:absolute;left:62px;top:0;height:500px;display:flex;flex-direction:column;justify-content:center}h1{font-size:86px;line-height:.98}p{font-size:28px;margin-top:22px;color:#6E6E73;letter-spacing:-.02em;font-weight:500}
  .sc{perspective:1800px;filter:drop-shadow(-14px 30px 30px rgba(35,40,65,.30))}.bu{position:absolute;left:474px;top:350px;background:#0A7AFF;color:#fff;font-weight:600;font-size:27px;letter-spacing:-.025em;padding:19px 28px 20px;border-radius:33px;box-shadow:0 22px 44px rgba(10,60,150,.28)}</style>
  <div class="sc">${tel(sombre, 226, 1, 'left:792px;top:34px;transform:rotateX(14deg) rotateY(-27deg) rotateZ(9deg) translateZ(-110px)')}</div><div class="sc">${tel(clair, 268, 0, 'left:590px;top:-16px;transform:rotateX(14deg) rotateY(-27deg) rotateZ(9deg)')}</div>
  <div class="g"><h1>Je Parle<br>avec Toi</h1><p>Des images pour parler.</p></div><div class="bu">Je veux une pomme.</div>`;

async function ouvre(b, w, h, r, theme = 'light') {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: r, colorScheme: theme, locale: 'fr-FR', serviceWorkers: 'block' }), p = await ctx.newPage();
  p.on('pageerror', (e) => { console.log('ERREUR', e.message); process.exitCode = 1; });
  /* comme dans l'appli installée : pas de micro de reconnaissance vocale ; hasard fixe : mêmes images à chaque fois */
  await ctx.addInitScript(() => { window.SpeechRecognition = window.webkitSpeechRecognition = undefined; let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
  await p.clock.install({ time: new Date('2026-12-15T10:05:00') }); await p.goto(URL_); await p.waitForSelector('[data-do=next]');
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.clock.runFor(8000);
  return p;
}
async function ecran(p, js) {
  await p.evaluate(js); await p.clock.runFor(4000);
  if (await p.evaluate(() => !!document.querySelector('#toast.show'))) { console.log('ERREUR message affiché'); process.exitCode = 1; }
  return (await p.screenshot()).toString('base64');
}
/* dessinée plus grande, puis réduite à la taille voulue : bords nets malgré le relief */
async function compose(b, html, [w, h], [fw, fh], fichier) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3 }), g = await c.newPage(); await g.setContent(html); await g.evaluate(() => document.fonts.ready); await g.waitForTimeout(300); const x = (await g.screenshot({ timeout: 240000 })).toString('base64'); await c.close();
  const d = await b.newContext({ viewport: { width: fw, height: fh }, deviceScaleFactor: 1 }), q = await d.newPage(); await q.setContent(`<body style="margin:0"><canvas width="${fw}" height="${fh}" style="display:block"></canvas>`);
  await q.evaluate(async ([s, W, H]) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); document.querySelector('canvas').getContext('2d').drawImage(await createImageBitmap(i, { resizeWidth: W, resizeHeight: H, resizeQuality: 'high' }), 0, 0); }, [x, fw, fh]);
  await q.screenshot({ path: path.join(OUT, fichier) }); await d.close();
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(); let accueil;
  await Promise.all(['telephone', ...Object.keys(PLATS)].filter((x) => !SEUL || x.startsWith(SEUL)).map(async (nom) => {
    const P = PLATS[nom], p = P ? await ouvre(b, P[7], bords(nom).vh, nom === 'tablette-7-pouces' ? 2.6 : 2.2) : await ouvre(b, ...TEL, 2.6);
    for (const [k, [e, noir, gris, js]] of ECRANS.entries()) {
      if (P && P[8] && !P[8].includes(e)) continue;
      const img = await ecran(p, js), f = `${nom}-${e}.png`;
      if (P) { await compose(b, plat(nom, img, k), [P[0], P[1]], nom.startsWith('pli') ? [P[0], P[1]] : [P[0] * 1.5, P[1] * 1.5], f); continue; }
      if (!k) { accueil = img; await compose(b, ferme(img), [1080, 1728], [1080, 1728], 'pliable-ferme-1-parler.png'); }
      await compose(b, capture(img, noir, gris, k), [1080, 1920], [1620, 2880], f);
    }
  }));
  if (SEUL) { await b.close(); return; }
  /* bannière : titre loin des bords (Google peut les couper) */
  const nuit = await ouvre(b, ...TEL, 1.7, 'dark'); await compose(b, banniere(accueil, await ecran(nuit, ECRANS[2][3])), [1024, 500], [1024, 500], 'banniere-1024x500.png');
  /* icône 512 × 512, carré plein : Google arrondit lui-même les coins (passée ensuite en RGBA) */
  const q = await (await b.newContext({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 })).newPage(); await q.setContent(`<body style="margin:0;background:#16181D"><img style="display:block;width:512px;height:512px" src="data:image/png;base64,${b64(path.join(RAC, 'icon-512.png'))}">`);
  await q.waitForTimeout(200); await q.screenshot({ path: path.join(OUT, 'icone-512.png') });
  await b.close();
})();
