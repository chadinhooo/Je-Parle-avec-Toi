/* 4.12 : retours du test du 15/12 (noms des dossiers, « chez Jacques », tailles, photos, vibration, respiration, image des dossiers) */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = 'http://localhost:8765/ensemble/';
const CONTRAST = () => {
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
  const bgOf = (e) => { while (e) { const c = getComputedStyle(e).backgroundColor; const a = c.match(/[\d.]+/g); if (a && (a.length < 4 || +a[3] > 0.5)) return c; e = e.parentElement; } return getComputedStyle(document.body).backgroundColor; };
  const out = [];
  document.querySelectorAll('.cell .lbl, .core span, h1, h2, .b-word, .b-opts .chip, .bt-n, .tabs span').forEach((e) => { if (!e.offsetParent || !e.textContent.trim()) return; const a = lum(getComputedStyle(e).color), b = lum(bgOf(e)); const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (r < 4.5) out.push(e.textContent.trim().slice(0, 14) + ' ' + r.toFixed(1)); });
  return out;
};
async function start(b, vp, cs = 'light', o = {}) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale: 'fr-FR', userAgent: o.ua });
  if (o.init) await ctx.addInitScript(o.init);
  await ctx.addInitScript(() => { window.__said = []; const o = window.speechSynthesis; if (o) { o.speak = (u) => { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 10); }; } });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  if (o.lang) await p.click(`[data-do=lang][data-v="${o.lang}"]`);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Souhail'); await p.click(`label:has(input[name=lvl][value="${o.lvl || 3}"])`); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
  return { p, errs };
}
const PHOTO = () => { const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const x = c.getContext('2d'); x.fillStyle = '#c33'; x.fillRect(0, 0, 1600, 900); return c.toDataURL('image/jpeg'); };
/* Chaque photo reste dans son cadre (image) et dans son bouton */
const PHOTO_OUT = () => [...document.querySelectorAll('#main img, #layer img')].filter((i) => i.offsetParent).map((i) => {
  const r = i.getBoundingClientRect(), box = i.closest('.pic') || i.parentElement, q = box.getBoundingClientRect(), btn = i.closest('button, .cell, .emo');
  const b2 = btn ? btn.getBoundingClientRect() : q, vis = (a) => ({ l: Math.max(a.left, q.left), t: Math.max(a.top, q.top), r: Math.min(a.right, q.right), b: Math.min(a.bottom, q.bottom) });
  /* ce qui se voit = l'image coupée par son cadre (overflow hidden) */
  const v = getComputedStyle(box).overflow === 'hidden' ? vis(r) : { l: r.left, t: r.top, r: r.right, b: r.bottom };
  return (v.l < b2.left - 1 || v.t < b2.top - 1 || v.r > b2.right + 1 || v.b > b2.bottom + 1) ? (btn ? btn.textContent.trim().slice(0, 12) : '?') : null;
}).filter(Boolean);

(async () => {
  const b = await chromium.launch();
  /* 1. Noms des dossiers clairs, en français et en anglais */
  let { p, errs } = await start(b, { width: 1024, height: 768 });
  const names = await p.evaluate(() => [...document.querySelectorAll('#main .grid.home .cell .lbl')].map((e) => e.textContent));
  ok(['Débuts de phrase', 'Nourriture et boissons', 'Actions', 'Jeux et loisirs'].every((n) => names.includes(n)) && !names.some((n) => /Je veux, je suis|Manger, boire|^Faire$/.test(n)), 'accueil : dossiers aux noms clairs (Débuts de phrase, Actions…)', names);
  /* 2. Bandeau du dossier sur téléphone : 2 lignes au plus */
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
  await p.evaluate(() => { U.cat = 'food'; render(); }); await p.waitForTimeout(150);
  const hd = await p.evaluate(() => { const e = document.querySelector('.bt-n'), lh = parseFloat(getComputedStyle(e).lineHeight) || 20; return { lines: Math.round(e.getBoundingClientRect().height / lh), txt: e.textContent, home: getComputedStyle(document.querySelector('.home-btn span')).display }; });
  ok(hd.lines <= 2 && hd.home === 'none', 'téléphone : « Nourriture et boissons » tient sur 2 lignes, maison sans le mot', hd);
  await p.context().close();

  /* 3. « Chez Jacques » : ajout dans Lieux, exemple, phrase, puis changement après coup */
  ({ p, errs } = await start(b, { width: 390, height: 844 }));
  await p.evaluate(() => { U.cat = 'places'; U.edit = true; render(); }); await p.waitForTimeout(150);
  await p.evaluate(() => { U.pcat = 'places'; U.editWord = 'new'; openSheet(() => wordForm()); }); await p.waitForTimeout(150);
  await p.fill('form[data-form=word] input[name=w]', 'Jacques'); await p.waitForTimeout(100);
  const prev = await p.textContent('#wPrev');
  ok(/Je vais chez Jacques\./.test(prev), 'nouveau lieu « Jacques » : « chez… » choisi d’office, exemple juste', prev);
  await p.fill('form[data-form=word] input[name=w]', 'piscine'); await p.waitForTimeout(80);
  await p.click('form[data-form=word] .det-place label:has(input[value="1"])'); await p.waitForTimeout(80);
  ok(/Je vais à la piscine\./.test(await p.textContent('#wPrev')), 'nouveau lieu « piscine » + « la » : « Je vais à la piscine. »', await p.textContent('#wPrev'));
  await p.fill('form[data-form=word] input[name=w]', 'Jacques'); await p.waitForTimeout(80);
  ok(/à la Jacques/.test(await p.textContent('#wPrev')), 'un choix fait à la main n’est plus changé tout seul', await p.textContent('#wPrev'));
  await p.click('form[data-form=word] .det-place label:has(input[value="5"])'); await p.waitForTimeout(80);
  await p.click('form[data-form=word] button[type=submit]'); await p.waitForTimeout(300);
  const j = await p.evaluate(() => { const w = P().custom.find((c) => c.fr && c.fr.w === 'Jacques'); return w && { id: w.id, s: GRAMMAR.compose([{ t: 'st', id: 'go' }, { t: 'w', w }], 'fr', { g: 'm' }) }; });
  ok(j && j.s === 'Je vais chez Jacques.', 'mot enregistré : « Je vais chez Jacques. »', j);
  /* mot déjà enregistré avec « le » (comme sur la tablette) : on le corrige dans sa fiche */
  await p.evaluate(() => { P().custom.push({ id: 'u_old', custom: 1, cat: 'places', k: 'place', ic: 'etoile', fr: { w: 'Jacques', g: 'm', a: 'def' } }); save(); closeLayer(); });
  await p.waitForTimeout(200);
  await p.evaluate(() => openSheet(wordSheet('u_old'))); await p.waitForTimeout(150);
  ok(/au Jacques/.test(await p.textContent('#wdPrev')), 'fiche du mot : on voit la phrase actuelle (« au Jacques »)', await p.textContent('#wdPrev'));
  await p.click('label:has(input[name=wdet][value="5"])'); await p.waitForTimeout(150);
  ok(/Je vais chez Jacques\./.test(await p.textContent('#wdPrev')) && await p.evaluate(() => word('u_old').fr.a === 'chez' && word('u_old').fr.w === 'Jacques'), 'fiche du mot : « chez… » corrige la phrase et reste enregistré', await p.textContent('#wdPrev'));
  ok(!errs.length, 'ajout et correction d’un lieu : aucune erreur', errs);
  await p.context().close();

  /* 4. Tailles : « Grands mots » et « Grande image » se voient nettement, téléphone et tablette, 4 à 25 cases */
  for (const [vp, nm] of [[{ width: 390, height: 844 }, 'téléphone'], [{ width: 1024, height: 768 }, 'tablette'], [{ width: 1280, height: 800 }, 'grande tablette']]) {
    ({ p, errs } = await start(b, vp, 'dark'));
    const rows = [];
    for (const g of [4, 9, 16, 25]) {
      const m = await p.evaluate(async (g) => {
        const meas = async (pic, lbl) => { P().grid = g; P().picSize = pic; P().lblSize = lbl; U.fit = null; save(); applyTheme(); U.cat = 'food'; render(); await new Promise((r) => setTimeout(r, 60));
          const c = document.querySelector('#main .grid:not(.home) .cell:not(.empty)'), s = c.querySelector('.pic svg, .pic img').getBoundingClientRect();
          return { fs: parseFloat(getComputedStyle(c.querySelector('.lbl')).fontSize), pic: s.width * s.height }; };
        const n = await meas('normal', 'normal'), lg = await meas('normal', 'large'), bg = await meas('big', 'normal');
        return { lbl: +(lg.fs / n.fs).toFixed(2), pic: +(bg.pic / n.pic).toFixed(2), fs: n.fs };
      }, g);
      rows.push(g + ':' + JSON.stringify(m));
      ok(m.lbl >= 1.2 && m.pic >= 1.15 && m.fs >= 10, `${nm} ${g} cases : mot ×${m.lbl} (Grands mots), image ×${m.pic} (Grande image)`, m);
    }
    const t4 = await p.evaluate(async () => { P().grid = 4; P().picSize = 'normal'; P().lblSize = 'normal'; U.fit = null; save(); applyTheme(); U.cat = 'start'; render(); await new Promise((r) => setTimeout(r, 60)); return parseFloat(getComputedStyle(document.querySelector('#main .grid:not(.home) .cell .lbl')).fontSize); });
    ok(t4 >= 20, `${nm} 4 cases : « Je veux » écrit assez grand (${t4} px)`);
    ok(!errs.length, `${nm} : aucune erreur`, errs);
    await p.context().close();
  }

  /* 5. Photos : jamais en dehors de leur case (Parler 4 à 25 cases, Émotions, J'ai besoin, Journée) */
  for (const [vp, cs] of [[{ width: 390, height: 844 }, 'dark'], [{ width: 1024, height: 768 }, 'light'], [{ width: 1280, height: 800 }, 'dark']]) {
    ({ p, errs } = await start(b, vp, cs));
    await p.evaluate((src) => { URLS.k1 = src; const p = P(); ['eau', 'lait', 'emo:content', 'emo:triste', 'need:pause', 'cat:food', 'cat:people', 'st:want', 'core:oui'].forEach((k) => { p.media[k] = { photo: 'k1' }; }); save(); render(); }, await p.evaluate(PHOTO));
    const bad = [];
    for (const g of [4, 9, 16, 25]) for (const pic of ['normal', 'big']) {
      await p.evaluate(([g, pic]) => { P().grid = g; P().picSize = pic; U.fit = null; save(); applyTheme(); U.tab = 'talk'; U.cat = 'food'; render(); }, [g, pic]); await p.waitForTimeout(60);
      bad.push(...(await p.evaluate(PHOTO_OUT)).map((x) => `${g}/${pic}/${x}`));
      await p.evaluate(() => { U.cat = 'home'; render(); }); await p.waitForTimeout(40); bad.push(...(await p.evaluate(PHOTO_OUT)).map((x) => `accueil/${x}`));
      await p.evaluate(() => { U.cat = 'food'; U.toks = [{ t: 'st', id: 'want' }, { t: 'w', w: word('eau') }]; render(); }); await p.waitForTimeout(40); bad.push(...(await p.evaluate(PHOTO_OUT)).map((x) => `phrase/${x}`));
      await p.evaluate(() => { U.toks = []; });
    }
    for (const seg of ['feel', 'need']) { await p.evaluate((seg) => { U.tab = 'feel'; U.feelSeg = seg; U.emo = 'content'; render(); }, seg); await p.waitForTimeout(60); bad.push(...(await p.evaluate(PHOTO_OUT)).map((x) => seg + '/' + x)); }
    ok(!bad.length, `${vp.width}×${vp.height} ${cs} : chaque photo reste dans sa case`, bad.slice(0, 6));
    ok(!errs.length, `${vp.width} photos : aucune erreur`, errs);
    await p.context().close();
  }

  /* 6. Vibration : navigateur Android, appli installée, iPhone (Safari) */
  ({ p, errs } = await start(b, { width: 390, height: 844 }, 'light', { init: () => { window.__vib = []; navigator.vibrate = (x) => { window.__vib.push(x); return true; }; } }));
  await p.evaluate(() => { U.cat = 'food'; render(); }); await p.click('#main .grid .cell[data-id=eau]'); await p.waitForTimeout(100);
  let v = await p.evaluate(() => window.__vib.slice());
  ok(v.length >= 1 && (Array.isArray(v[0]) ? v[0][0] : v[0]) >= 35, 'Android (navigateur) : un appui fait vibrer au moins 35 ms', v);
  await p.evaluate(() => { window.__vib = []; P().haptics = false; save(); }); await p.click('#main .grid .cell[data-id=lait]'); await p.waitForTimeout(80);
  ok((await p.evaluate(() => window.__vib.length)) === 0, 'vibration réglée sur « Non » : rien');
  await p.evaluate(() => { P().haptics = true; save(); U.apK = 'haptics'; openSheet(appearanceSheet); }); await p.waitForTimeout(120);
  await p.click('[data-act=buzzTest]'); await p.waitForTimeout(80);
  ok((await p.evaluate(() => window.__vib.length)) === 1 && /Vibration envoyée/.test(await p.textContent('#toast')), 'Apparence › « Tester la vibration » vibre et explique', await p.textContent('#toast'));
  await p.context().close();
  ({ p, errs } = await start(b, { width: 390, height: 844 }, 'light', { init: () => { window.__hap = []; window.Capacitor = { isNativePlatform: () => true, Plugins: { Haptics: { impact: (o) => { window.__hap.push(['impact', o.style]); return Promise.resolve(); }, vibrate: (o) => { window.__hap.push(['vibrate', o.duration]); return Promise.resolve(); } }, TextToSpeech: { speak: () => Promise.resolve(), stop: () => Promise.resolve() }, NativePurchases: { getPurchases: async () => ({ purchases: [{ productIdentifier: 'abonnement_mensuel', purchaseState: 'PURCHASED' }] }), getProducts: async () => ({ products: [] }), addListener: () => ({ remove() {} }) } } }; } }));
  await p.evaluate(() => { U.cat = 'food'; render(); }); await p.click('#main .grid .cell[data-id=eau]'); await p.waitForTimeout(100);
  ok((await p.evaluate(() => window.__hap.some((h) => h[0] === 'impact'))), 'appli installée : le vibreur du téléphone (Haptics) est utilisé', await p.evaluate(() => window.__hap));
  ok(!errs.length, 'appli installée : aucune erreur', errs);
  await p.context().close();
  ({ p, errs } = await start(b, { width: 390, height: 844 }, 'light', { ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', init: () => { try { delete Navigator.prototype.vibrate; } catch (e) { /* */ } } }));
  await p.evaluate(() => { window.__tick = 0; document.addEventListener('change', (e) => { if (e.target.closest('.ios-tick')) window.__tick++; }, true); U.cat = 'food'; render(); });
  await p.click('#main .grid .cell[data-id=eau]'); await p.waitForTimeout(80); await p.click('#main .grid .cell[data-id=lait]'); await p.waitForTimeout(80);
  ok((await p.evaluate(() => window.__tick)) === 2 && (await p.evaluate(() => !navigator.vibrate)), 'iPhone (Safari, pas de navigator.vibrate) : le petit clic du système est déclenché à chaque appui', await p.evaluate(() => window.__tick));
  ok(await p.evaluate(() => { const l = document.querySelector('.ios-tick'); const r = l.getBoundingClientRect(); return l.getAttribute('aria-hidden') === 'true' && r.right < 0; }), 'iPhone : l’interrupteur caché ne se voit pas et n’est pas lu par le lecteur d’écran');
  ok(!errs.length, 'iPhone : aucune erreur', errs);
  await p.context().close();

  /* 7. Respirer : cercle, anneau, voix, souffle, rythme, fin */
  for (const [vp, cs] of [[{ width: 390, height: 844 }, 'light'], [{ width: 1024, height: 768 }, 'dark']]) {
    ({ p, errs } = await start(b, vp, cs, { init: () => { window.__osc = 0; const A = window.AudioContext; if (A) { const o = A.prototype.createBufferSource; A.prototype.createBufferSource = function () { window.__osc++; return o.call(this); }; } } }));
    await p.evaluate(() => { U.tab = 'feel'; U.feelSeg = 'calm'; render(); });
    await p.click('[data-act=breathe]'); await p.waitForTimeout(400);
    let st = await p.evaluate(() => ({ ph: document.querySelector('.breathe').dataset.phase, w: document.querySelector('#bWord').textContent, n: document.querySelector('#bCount').textContent, said: window.__said.slice(), osc: window.__osc }));
    ok(st.ph === 'in' && st.w === 'Inspire…' && st.n === '4' && st.said.includes('Inspire') && st.osc >= 1, `${vp.width} respirer : « Inspire… », compte 4, voix et souffle`, st);
    await p.waitForTimeout(4200);
    st = await p.evaluate(() => ({ ph: document.querySelector('.breathe').dataset.phase, said: window.__said.slice(-1)[0], off: document.querySelector('.b-prog').style.strokeDashoffset }));
    ok(st.ph === 'hold' && st.said === 'Garde l’air', `${vp.width} respirer : puis « Garde l’air… »`, st);
    ok(!(await p.evaluate(CONTRAST)).length, `${vp.width} ${cs} respirer : textes lisibles`, await p.evaluate(CONTRAST));
    await p.screenshot({ path: __dirname + `/sortie/t412-respirer-${vp.width}-${cs}.png` });
    await p.click('[data-act=brSnd]'); await p.waitForTimeout(50);
    ok(await p.evaluate(() => P().brSound === false && document.querySelector('[data-act=brSnd]').getAttribute('aria-pressed') === 'false'), `${vp.width} respirer : son coupé d’un appui`);
    await p.click('[data-act=brPace][data-v=court]'); await p.waitForTimeout(200);
    st = await p.evaluate(() => ({ pace: P().brPace, n: document.querySelector('#bCount').textContent, ph: document.querySelector('.breathe').dataset.phase }));
    ok(st.pace === 'court' && st.n === '3' && st.ph === 'in', `${vp.width} respirer : rythme « Plus court » (3 secondes)`, st);
    await p.click('.b-stop'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => !U.layer), `${vp.width} respirer : « J’ai fini » ferme`);
    ok(!errs.length, `${vp.width} respirer : aucune erreur`, errs);
    await p.context().close();
  }
  /* fin des 5 respirations (horloge accélérée) */
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' }), pg = await ctx.newPage(), e2 = [];
    pg.on('pageerror', (e) => e2.push(e.message));
    await pg.clock.install(); await pg.goto(URL); await pg.clock.runFor(400);
    await pg.click('[data-do=next]'); await pg.fill('input[name=name]', 'Souhail'); await pg.click('label:has(input[name=lvl][value="3"])'); await pg.click('button[type=submit]'); await pg.click('[data-do=nopin]'); await pg.clock.runFor(600);
    await pg.evaluate(() => { P().brPace = 'court'; P().brSound = false; U.tab = 'feel'; U.feelSeg = 'calm'; render(); });
    await pg.click('[data-act=breathe]'); await pg.clock.runFor(5 * 8000 + 2500);
    const d = await pg.evaluate(() => ({ ph: document.querySelector('.breathe').dataset.phase, done: !document.querySelector('.b-done').hidden, dots: document.querySelectorAll('#bTurns i.on').length }));
    ok(d.ph === 'done' && d.done && d.dots === 5, 'respirer : après 5 respirations, « Bravo, c’est fini. » et « Encore une fois »', d);
    await pg.click('.b-done [data-act=breathe]'); await pg.clock.runFor(300);
    ok(await pg.evaluate(() => document.querySelector('.breathe').dataset.phase === 'in' && document.querySelectorAll('#bTurns i.on').length === 0), 'respirer : « Encore une fois » recommence');
    ok(!e2.length, 'respirer (fin) : aucune erreur', e2);
    await ctx.close();
  }

  /* 8. Image d'un dossier : visible en mode modification, depuis l'accueil et depuis le dossier */
  for (const vp of [{ width: 390, height: 844 }, { width: 1024, height: 768 }]) {
    ({ p, errs } = await start(b, vp));
    await p.evaluate(() => { U.edit = true; U.cat = 'home'; render(); }); await p.waitForTimeout(100);
    ok(await p.evaluate(() => [...document.querySelectorAll('#main .grid.home .cell.folder')].every((c) => c.querySelector('.badge.ed'))), `${vp.width} mode modification : un crayon sur chaque dossier`);
    await p.evaluate(() => { U.cat = 'food'; render(); }); await p.waitForTimeout(100);
    await p.click('.fold-ed'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => !!document.querySelector('[data-act=icOpen][data-k="cat:food"]') && !!document.querySelector('input[data-photo="cat:food"]')), `${vp.width} dans un dossier : « Modifier ce dossier » ouvre l’image et la photo du dossier`);
    await p.click('[data-act=icOpen][data-k="cat:food"]'); await p.waitForTimeout(150);
    await p.click('.ic-grid [data-ic=burger], .ic-grid button:has(svg)'); await p.waitForTimeout(150);
    ok(await p.evaluate(() => !!P().icons['cat:food']), `${vp.width} l’image du dossier est changée`, await p.evaluate(() => P().icons['cat:food']));
    ok(!errs.length, `${vp.width} image du dossier : aucune erreur`, errs);
    await p.context().close();
  }

  /* 9. Anglais : noms des dossiers et lieu « Jack's house » */
  ({ p, errs } = await start(b, { width: 1024, height: 768 }, 'light', { lang: 'en-US' }));
  const en = await p.evaluate(() => [...document.querySelectorAll('#main .grid.home .cell .lbl')].map((e) => e.textContent));
  ok(['Sentence starters', 'Food and drinks', 'Actions'].every((n) => en.includes(n)), 'anglais : dossiers aux noms clairs', en);
  ok(!errs.length, 'anglais : aucune erreur', errs);
  await p.context().close();
  await b.close();
})();
