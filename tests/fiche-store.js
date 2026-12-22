/* Images de la fiche Google Play : vraies captures de l'appli, présentées dans l'appareil, + bannière et icône.
   node tests/fiche-store.js [dossier] [port]   (serveur lancé à la racine : python3 -m http.server 8765) */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'app-mobile/fiche-play-store', URL_ = `http://localhost:${process.argv[3] || 8765}/ensemble/`;
const T = (id) => `U.toks = [{ t: 'st', id: 'want' }, { t: 'w', w: word('${id}') }];`;
/* fichier, écran, accroche, fond, couleur du texte, dessins autour, bulle */
const ECRANS = [
  ['1-parler', `U.tab='talk'; U.cat='food'; ${T('pomme')} render()`, ['On touche une image,', 'l’appli parle'], '#FFD23F', ['pomme', 'st:want'], 'Je veux une pomme.'],
  ['2-mots', `U.toks=[]; U.tab='talk'; U.cat='home'; render()`, ['Des centaines de mots', 'bien rangés'], '#FF9D6C', ['chat', 'maman']],
  ['3-emotions', `U.toks=[]; U.tab='feel'; render()`, ['Dire enfin', 'ce qu’on ressent'], '#8DB8FF', ['content', 'colere']],
  ['4-journee', `U.tab='day'; render()`, ['Savoir ce qui', 'vient après'], '#7FD08A', ['ecole', 'gouter']],
  ['5-apprendre', `U.tab='learn'; render()`, ['Apprendre à faire', 'des phrases'], '#C9A8FF', ['jouer', 'livre']],
  ['6-questions', `U.tab='ask'; render()`, ['Poser une question,', 'répondre en images'], '#FFA9BE', ['eau', 'tablette']]
];
/* nom, image L×H, écran de l'appli l×h, largeur dessinée, type d'appareil, écrans gardés */
const APPAREILS = [
  ['telephone', 1080, 1920, 412, 870, 668, 'tel'],
  ['tablette-7-pouces', 1080, 1920, 675, 1080, 790, 'tab'],
  ['tablette-10-pouces', 1920, 1080, 1280, 800, 1290, 'tab'],
  ['ordinateur', 1920, 1080, 1366, 768, 1290, 'ordi'],
  ['pliable-ouvert-carre', 1200, 1200, 840, 760, 890, 'pli', ['1-parler', '3-emotions']],
  ['pliable-ouvert-4-3', 1536, 1152, 960, 720, 1080, 'pli', ['2-mots', '4-journee']],
  ['pliable-ferme', 1080, 1728, 412, 850, 610, 'tel', ['1-parler']]
];
const b64 = (f) => fs.readFileSync(f).toString('base64');
const CSS = `@font-face{font-family:A;font-weight:700;src:url(data:font/woff2;base64,${b64('ensemble/fonts/Atkinson-700.woff2')})}
*{box-sizing:border-box}body{margin:0;overflow:hidden;font:700 16px A;color:#16181D}.f{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center}
h1{font-weight:700;line-height:1.08;letter-spacing:-.02em;margin:0;text-align:center;white-space:nowrap}
.ap{position:relative;background:#16181D;flex:none;box-shadow:0 26px 0 -6px rgba(22,24,29,.16)}.ec{position:relative;overflow:hidden;background:#ECEEF2}.ec img{display:block;width:100%}
.tel{padding:16px;border-radius:78px}.tel .ec{border-radius:62px}.tab{padding:26px;border-radius:52px}.tab .ec{border-radius:28px}.pli{padding:16px;border-radius:44px}.pli .ec{border-radius:30px}
.pli .ec:after{content:"";position:absolute;inset:0 calc(50% - 1px);background:rgba(22,24,29,.13)}
.ordi{padding:20px 20px 24px;border-radius:30px 30px 0 0;box-shadow:none}.ordi .ec{border-radius:12px}.ordi:after{content:"";position:absolute;left:-90px;right:-90px;top:100%;height:30px;background:#2B2F38;border-radius:0 0 26px 26px}
.st{display:flex;justify-content:space-between;align-items:center;height:62px;padding:0 44px;font-size:26px;background:#ECEEF2}.st i{position:absolute;left:50%;top:18px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#16181D}.st b{width:44px;height:22px;border:3px solid #16181D;border-radius:7px;padding:2px}.st b:after{content:"";display:block;width:78%;height:100%;background:#16181D;border-radius:2px}
.d{position:absolute;background:#fff;border:7px solid #16181D;display:grid;place-items:center}.d svg,.d img{width:76%;height:76%;display:block}
.bu{position:absolute;background:#16181D;color:#fff;white-space:nowrap;border-radius:.62em;padding:.42em .7em;line-height:1.1;border:7px solid #fff}
.bu:after{content:"";position:absolute;right:16%;top:100%;width:.62em;height:.5em;background:#16181D;clip-path:polygon(0 0,100% 0,90% 100%)}`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch();
  const entre = async (w, h, r) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: r, colorScheme: 'light', locale: 'fr-FR', serviceWorkers: 'block' }), p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('ERREUR', e.message));
    /* comme dans l'appli installée : pas de micro de reconnaissance vocale */
    await ctx.addInitScript(() => { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; window.SpeechRecognition = window.webkitSpeechRecognition = undefined; });
    await p.clock.install({ time: new Date('2026-12-16T10:05:00') }); await p.goto(URL_); await p.waitForSelector('[data-do=next]');
    await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.clock.runFor(8000);
    return p;
  };
  /* les dessins viennent de l'appli elle-même */
  const p0 = await entre(1280, 800, 1), DES = {};
  for (const id of [...new Set(ECRANS.flatMap((e) => e[4]).concat('jouer', 'maman'))]) {
    DES[id] = await p0.evaluate((i) => { try { const d = document.createElement('div'); d.innerHTML = cellHTML(i); const s = d.querySelector('.pic svg, .pic img'); return s ? s.outerHTML : ''; } catch (e) { return ''; } }, id);
    if (!DES[id]) console.log('dessin absent :', id);
  }
  const LOGO_ = await p0.evaluate(() => LOGO); await p0.context().close();
  const cx = await b.newContext({ deviceScaleFactor: 1 });
  const photo = async (L, H, html, f) => { const q = await cx.newPage(); await q.setViewportSize({ width: L, height: H }); await q.setContent(`<style>${CSS}</style>${html}`); await q.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())])); await q.screenshot({ path: path.join(OUT, f) }); await q.close(); };
  await Promise.all(APPAREILS.map(async ([nom, L, H, w, h, large, type, garde]) => {
    const p = await entre(w, h, Math.max(1, large / w)), haut = H > L;
    for (const [e, js, titre, fond, des, bulle] of ECRANS.filter(([e]) => !garde || garde.includes(e))) {
      await p.evaluate(`(() => { ${js} })()`); await p.clock.runFor(1500);
      const im = (await p.screenshot()).toString('base64'), t = haut ? (L > 1000 ? 98 : 80) : (L > 1600 ? 74 : 76), deux = L / H < 1.2;
      const bez = type === 'tab' ? 52 : type === 'ordi' ? 40 : 32, dw = large + bez, x = (L - dw) / 2, bar = type === 'tel' ? 62 : 0, dh = large * h / w + bar + bez;
      const top = deux ? (haut ? 78 : 46) : 44, ht = t * 1.08 * (deux ? 2 : 1), y = top + ht + (H - top - ht - dh) * .52;
      /* les dessins mordent seulement sur le bord de l'appareil, jamais sur le texte de l'appli */
      const c = Math.min(230, x + bez / 2 - 14), D = (id, g, yy, rot) => DES[id] ? `<div class="d" style="width:${c}px;height:${c}px;border-radius:${c * .24}px;${g}:${x + bez / 2 + 8 - c}px;top:${yy}px;transform:rotate(${rot}deg)">${DES[id]}</div>` : '';
      const bf = type === 'tel' ? 62 : haut ? 58 : 46, bul = bulle ? `<div class="bu" style="font-size:${bf}px;right:${x + bez + large * (type === 'tel' ? .02 : .06)}px;top:${y - bf * .55}px;transform:rotate(-2deg)">${bulle}</div>` : '';
      await photo(L, H, `<div class="f" style="width:${L}px;height:${H}px;background:${fond}"><h1 style="position:absolute;top:${top}px;font-size:${t}px">${titre.join(deux ? '<br>' : ' ')}</h1>
        <div class="ap ${type}" style="position:absolute;left:${x}px;top:${y}px;width:${dw}px"><div class="ec">${bar ? '<div class="st"><span>08:30</span><i></i><b></b></div>' : ''}<img src="data:image/png;base64,${im}"></div></div>
        ${D(des[0], 'left', y + dh * .5, -8)}${D(des[1], 'right', y + dh * .7, 7)}${bul}</div>`, `${nom}-${e}.png`);
    }
    await p.context().close();
  }));
  /* bannière 1024 × 500 */
  const c = (id, l, t, s, r, f) => `<div class="d" style="left:${l}px;top:${t}px;width:${s}px;height:${s}px;border-width:6px;border-radius:${s * .24}px;background:${f};transform:rotate(${r}deg)">${DES[id]}</div>`;
  await photo(1024, 500, `<style>.lg svg{width:104px;height:104px;display:block}</style><div class="f" style="width:1024px;height:500px;background:#FFD23F">
    <div style="position:absolute;left:60px;top:92px"><div class="lg">${LOGO_}</div><h1 style="font-size:62px;text-align:left;margin:18px 0 12px">Je Parle<br>avec Toi</h1><p style="font-size:27px;line-height:1.25;margin:0">Une image, une phrase, une voix.</p></div>
    ${c('st:want', 560, 236, 176, -6, '#DDF3DC')}${c('pomme', 772, 222, 190, 6, '#FFE6D3')}<div class="bu" style="font-size:38px;left:556px;top:96px;transform:rotate(-2deg);border-width:6px">Je veux une pomme.</div></div>`, 'banniere-1024x500.png');
  /* icône 512 × 512, carré plein : Google arrondit lui-même les coins */
  await photo(512, 512, `<img style="display:block;width:512px;height:512px;background:#16181D" src="data:image/png;base64,${b64('ensemble/icon-512.png')}">`, 'icone-512.png');
  await b.close();
})();
