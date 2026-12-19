/* 4.21+ (audit, lot 2 lisibilité) : mots essentiels sur 2 rangées (téléphone vertical), durée des messages, mot grisé visible
   sans animation, contrastes, onglets à 12 px, barre Annuler/Enregistrer collante, puces du Corps, champ de Questions */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = process.env.URL_APPLI || 'http://localhost:8765/ensemble/';
async function start(b, vp, cs = 'light', o = {}) {
  const ctx = await b.newContext(Object.assign({ viewport: vp, colorScheme: cs, locale: 'fr-FR' }, o));
  await ctx.addInitScript(() => { const o = window.speechSynthesis; if (o) { o.speak = (u) => { setTimeout(() => u.onend && u.onend(), 10); }; } });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])');
  await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(300);
  return { p, errs, ctx };
}
const W = (p, ms = 400) => p.waitForTimeout(ms);
const reset = (p, f, a) => p.evaluate(`(() => { (${f ? f.toString() : '() => {}'})(${JSON.stringify(a)}); U.fit = null; U.row1 = false; U.coreOk = false; document.body.classList.remove('core-1row'); save(); render(); })()`).then(() => W(p, 450));
const railInfo = (p) => p.evaluate(() => {
  const q = document.querySelector('.core-rail'), r = q.getBoundingClientRect(), kids = [...q.children].map((c) => c.getBoundingClientRect());
  const tops = [...new Set(kids.map((k) => Math.round(k.top)))];
  return { row1: document.body.classList.contains('core-1row'), n: kids.length, rows: tops.length, h: Math.round(r.height), cols: getComputedStyle(q).gridTemplateColumns.split(' ').length,
    lbl: Math.min(...[...q.querySelectorAll('.core .lbl')].map((e) => parseFloat(getComputedStyle(e).fontSize))), inView: r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1 };
});
const toFolder = (p) => p.evaluate(() => { const f = homeCats().find((x) => x.id !== 'start'); U.cat = f.id; render(); }).then(() => W(p, 350));
const toHome = (p) => p.evaluate(() => { U.cat = 'home'; render(); }).then(() => W(p, 350));
const lum = `const cvx=document.createElement('canvas').getContext('2d');const rgb=(c)=>{cvx.clearRect(0,0,1,1);cvx.fillStyle='#000';cvx.fillStyle=c;cvx.fillRect(0,0,1,1);return [...cvx.getImageData(0,0,1,1).data]};
const lum=(c)=>{const m=rgb(c);const f=(v)=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};
const bgOf=(e)=>{for(;e;e=e.parentElement){const b=getComputedStyle(e).backgroundColor;const a=rgb(b)[3];if(a>=250)return b}return 'rgb(255,255,255)'};
const ratio=(e)=>{const a=lum(getComputedStyle(e).color),b=lum(bgOf(e));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};`;
const ratioOf = (p, sel) => p.evaluate(new Function('sel', lum + 'const e=document.querySelector(sel);return e?ratio(e):null;'), sel);

(async () => {
  const b = await chromium.launch();

  /* 1. Mots essentiels : téléphone vertical */
  { const { p, errs, ctx } = await start(b, { width: 390, height: 844 });
    await reset(p, () => { P().grid = 9; });
    const h = await railInfo(p); await toFolder(p); const f = await railInfo(p); await toHome(p);
    ok(!h.row1 && h.rows === 2 && h.cols === 4 && h.n === 8 && h.lbl >= 12 && h.inView, '[390x844 grille 9] 2 rangées de 4, étiquettes ≥ 12 px', h);
    ok(h.row1 === f.row1 && h.cols === f.cols && h.h === f.h && h.rows === f.rows, '[390x844] même forme de barre à l’accueil et dans un dossier', { h, f });
    ok(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), '[390x844] rien ne déborde sous l’écran');
    await p.setViewportSize({ width: 844, height: 390 }); await W(p, 700);
    const ls = await railInfo(p); ok(!!ls.n && ls.lbl >= 11.5 && ls.inView, '[rotation → horizontal] barre présente, étiquettes ≥ 11,5 px', ls);
    await p.setViewportSize({ width: 390, height: 844 }); await W(p, 700);
    const back = await railInfo(p); ok(back.rows === 2 && back.lbl >= 12, '[retour au vertical] de nouveau 2 rangées de 4', back);
    await p.setViewportSize({ width: 360, height: 640 }); await W(p, 700);
    const sm = await railInfo(p); await toFolder(p); const smf = await railInfo(p); await toHome(p);
    ok(sm.row1 && sm.rows === 1 && sm.inView && smf.row1 === sm.row1 && smf.h === sm.h, '[360x640 petit écran] repli sur 1 rangée, même forme dans un dossier', { sm, smf });
    await p.setViewportSize({ width: 390, height: 844 }); await W(p, 700);
    ok((await railInfo(p)).rows === 2, '[petit écran → grand] on repasse à 2 rangées (pas de repli bloqué)');
    const orig = await p.evaluate(() => P().core.slice());
    for (const n of [3, 5, 7]) { await reset(p, (c) => { P().core = c; }, orig.slice(0, n));
      const r = await railInfo(p); ok(r.n === n && r.inView && r.lbl >= 8.5 && (n <= 4 ? r.rows === 1 : r.rows === 2), `[${n} mots essentiels] barre cohérente`, r); }
    for (const pos of ['bottom', 'side', 'top', 'off']) { await reset(p, (pos) => { P().corePos = pos; }, pos);
      const r = await p.evaluate(() => { const q = document.querySelector('.core-rail'); const r = q && q.getBoundingClientRect(); return { err: false, vis: !!r, w: r && Math.round(r.width), over: document.documentElement.scrollWidth > innerWidth + 1 }; });
      ok(!r.over, `[corePos=${pos}] pas de débordement horizontal`, r); }
    await reset(p, () => { P().corePos = 'auto'; });
    for (const tab of ['learn', 'write', 'ask']) { await p.evaluate((t) => { U.tab = t; U.L = null; render(); }, tab); await W(p, 400);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.querySelectorAll('#main button').length > 0), `[onglet ${tab}] s’affiche sans débordement`); }
    await p.evaluate(() => { U.tab = 'learn'; learnFill(P()); for (const l of [1, 5]) { P().learn.set.lvl = l; U.L = null; lStart(l === 1 ? 'see' : 'describe'); } }); await W(p, 500);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '[Apprendre étape 5] pas de débordement');
    ok(!errs.length, '[1] aucune erreur de console', errs); await ctx.close(); }
  { const { p, errs, ctx } = await start(b, { width: 390, height: 844 }, 'dark');
    await reset(p, () => { P().grid = 4; }); const r = await railInfo(p);
    ok(r.rows === 2 && r.lbl >= 12, '[390x844 grille 4, sombre] 2 rangées, étiquettes ≥ 12 px', r); ok(!errs.length, 'aucune erreur', errs); await ctx.close(); }

  /* 2. Durée des messages */
  { const { p, ctx } = await start(b, { width: 390, height: 844 });
    const shown = () => p.evaluate(() => document.querySelector('#toast').classList.contains('show'));
    await p.evaluate(() => toast('Ok')); await W(p, 3000); const a = await shown(); await W(p, 1000); const a2 = await shown();
    ok(a && !a2, '[toast court] encore là à 3 s, parti à 4 s', { a, a2 });
    await p.evaluate(() => toast('Erreur importante', true)); await W(p, 5500); const c = await shown();
    await p.click('#toast', { force: true }); await W(p, 100); const c2 = await shown();
    ok(c && !c2, '[erreur] encore là à 5,5 s, fermée d’un toucher', { c, c2 });
    await p.evaluate(() => toast('x'.repeat(300))); await W(p, 6500); const d = await shown(); await W(p, 800); const d2 = await shown();
    ok(d && !d2, '[message très long] plafonné à 7 s', { d, d2 }); await ctx.close(); }

  /* 3. Mot grisé : visible sans animation, annonce lecteur d'écran */
  for (const motion of ['no-preference', 'reduce']) {
    const { p, errs, ctx } = await start(b, { width: 390, height: 844 }, 'light', { reducedMotion: motion });
    await p.evaluate(() => { P().help = 'none'; save(); U.cat = 'home'; render(); }); await W(p, 4500); await p.evaluate(() => tapWord('sm_ne')); await W(p, 300);
    const n = await p.evaluate(() => { const e = document.querySelector('#main .cell.nope, .core-rail .cell.nope'); if (!e) return null; const c = getComputedStyle(e); return { op: +c.opacity, out: c.outlineStyle, id: e.dataset.id, aria: e.getAttribute('aria-disabled') }; });
    ok(n && n.op >= 0.39 && n.op <= 0.41 && n.out === 'dashed' && n.aria === 'true', `[${motion}] mot grisé : opacité 0,4 + pointillés`, n);
    if (n) {
      await p.evaluate((id) => nope(id), n.id); await W(p, 120);
      const f = await p.evaluate((id) => { const e = document.querySelector(`#main [data-id="${CSS.escape(id)}"]`); const c = e && getComputedStyle(e); return { cls: e && e.classList.contains('nope-flash'), w: c && c.outlineWidth, sr: document.querySelector('#srlive').textContent, toast: document.querySelector('#toast').classList.contains('show') }; }, n.id);
      ok(f.cls && f.w === '4px' && /ne va pas|fit/.test(f.sr) && !f.toast, `[${motion}] appui : contour épaissi + annonce, rien d’affiché`, f);
      await W(p, 700); ok(await p.evaluate((id) => { const e = document.querySelector(`#main [data-id="${CSS.escape(id)}"]`); return e && !e.classList.contains('nope-flash'); }, n.id), `[${motion}] le contour revient après ~0,5 s`);
    } else ok(false, `[${motion}] aucun mot grisé trouvé après « ne »`);
    ok(!errs.length, `[${motion}] aucune erreur`, errs); await ctx.close();
  }

  /* 4. Contrastes */
  for (const [amb, sel, setup, name] of [['calme', '.pg-card.warn b', () => { openParent(); U.psec = 'learn'; renderParent(); }, '« 0 » Réglages › Apprendre (Calme)'],
    ['contraste', '.btn.danger', () => { openParent(); U.psec = 'report'; renderParent(); }, '« Effacer l’historique » (Contraste)']]) {
    for (const cs of ['light', 'dark']) {
      const { p, errs, ctx } = await start(b, { width: 390, height: 844 }, cs);
      await p.evaluate((amb) => { P().amb = amb; save(); render(); }, amb); await W(p, 300);
      await p.evaluate(setup); await W(p, 700);
      const r = await ratioOf(p, sel);
      ok(r === null ? false : r >= 4.5, `[${cs}] ${name} : contraste ≥ 4,5:1`, r && +r.toFixed(2)); ok(!errs.length, 'aucune erreur', errs); await ctx.close();
    }
  }

  /* 5. Onglets du bas et « Pour toi » à 12 px */
  for (const cs of ['light', 'dark']) {
    const { p, ctx } = await start(b, { width: 390, height: 844 }, cs);
    const s = await p.evaluate(() => ({ tabs: Math.min(...[...document.querySelectorAll('.tab-l')].map((e) => parseFloat(getComputedStyle(e).fontSize))), sug: (document.querySelector('.sug-l') ? parseFloat(getComputedStyle(document.querySelector('.sug-l')).fontSize) : 12), clip: [...document.querySelectorAll('.tab')].some((e) => e.scrollWidth > e.clientWidth + 1) }));
    ok(s.tabs >= 12 && s.sug >= 12, `[${cs}] onglets et « Pour toi » ≥ 12 px`, s);
    await p.evaluate(() => { P().tabs = ['talk', 'learn', 'body', 'feel', 'day', 'ask', 'write']; save(); render(); }); await W(p, 300);
    const m = await p.evaluate(() => ({ n: document.querySelectorAll('.tab').length, tabs: Math.min(...[...document.querySelectorAll('.tab-l')].map((e) => parseFloat(getComputedStyle(e).fontSize))), over: document.documentElement.scrollWidth > innerWidth + 1 }));
    ok(m.n === 7 && m.tabs >= 11.9 && !m.over, `[${cs}] 7 onglets : lisibles et sans débordement`, m); await ctx.close();
  }

  /* 6. Barre Annuler / Enregistrer collante */
  for (const vp of [{ width: 390, height: 844 }, { width: 1024, height: 768 }]) for (const cs of ['light', 'dark']) for (const where of ['fenêtre', 'parents']) {
    const { p, errs, ctx } = await start(b, vp, cs); const tag = `[${vp.width}x${vp.height} ${cs} ${where}]`;
    if (where === 'fenêtre') await p.evaluate(() => ACT.addWord()); else await p.evaluate(() => { openParent(); U.psec = 'words'; U.editWord = 'new'; renderParent(); });
    await W(p, 600);
    const info = () => p.evaluate(() => {
      const bar = document.querySelector('.form .sticky-act'), br = bar.getBoundingClientRect(), btn = [...bar.querySelectorAll('button')].map((x) => x.getBoundingClientRect());
      const els = [...document.querySelectorAll('.form input:not([type=hidden]), .form textarea, .form select')]; const last = els[els.length - 1].getBoundingClientRect();
      const top = document.elementFromPoint(btn[1].left + btn[1].width / 2, btn[1].top + btn[1].height / 2);
      return { barTop: Math.round(br.top), barBottom: Math.round(br.bottom), vh: innerHeight, lastBottom: Math.round(last.bottom), saveOnTop: !!top && !!top.closest('.sticky-act'), btnH: Math.round(btn[1].height), small: btn.map((x) => x.width) };
    });
    const a = await info();
    ok(a.barBottom <= a.vh + 1 && a.saveOnTop && a.btnH >= 44, `${tag} barre visible en bas, bouton Enregistrer touchable`, a);
    await p.evaluate(() => { for (let e = document.querySelector('.form'); e; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = e.scrollHeight; scrollTo(0, document.documentElement.scrollHeight); });
    await W(p, 300); const z = await info();
    ok(z.lastBottom <= z.barTop + 1 || z.lastBottom <= z.vh - 40, `${tag} le dernier champ reste atteignable au-dessus de la barre`, z);
    ok(!errs.length, `${tag} aucune erreur`, errs); await ctx.close();
  }

  /* 7. Corps, tablette : puces à la ligne */
  { const { p, errs, ctx } = await start(b, { width: 1024, height: 768 });
    await p.evaluate(() => { U.tab = 'body'; U.bodySeg = 'pain'; U.pain = { z: 'tete', lr: null, l: 2, k: null, s: null }; render(); }); await W(p, 400);
    const c = await p.evaluate(() => [...document.querySelectorAll('.chips-line')].map((e) => ({ wrap: getComputedStyle(e).flexWrap, cut: e.scrollWidth > e.clientWidth + 1 })));
    ok(c.length >= 2 && c.every((x) => x.wrap === 'wrap' && !x.cut), '[1024x768] puces « Comment ? / Depuis ? » à la ligne, rien de coupé', c); ok(!errs.length, 'aucune erreur', errs); await ctx.close(); }

  /* 8. Questions : texte du champ entier à 390 px */
  for (const lang of ['fr', 'en']) {
    const { p, ctx } = await start(b, { width: 390, height: 844 });
    await p.evaluate((l) => { P().lang = l; P().tabs = ['talk', 'ask']; save(); U.tab = 'ask'; render(); }, lang); await W(p, 400);
    const r = await p.evaluate(() => { const i = document.querySelector('#askQ'), c = getComputedStyle(i), cv = document.createElement('canvas').getContext('2d'); cv.font = c.font;
      return { ph: i.placeholder, text: Math.round(cv.measureText(i.placeholder).width), room: Math.round(i.getBoundingClientRect().width - ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((a, k) => a + parseFloat(c[k]), 0)) }; });
    ok(r.text <= r.room, `[${lang}] texte du champ entier à 390 px`, r); await ctx.close();
  }
  await b.close();
})();
