/* 4.21+ (audit, lot 3 lecteur d'écran et clavier) : fenêtres (rôle, nom, focus, #app inerte, focus rendu), bouton de la phrase,
   zones du corps, pastilles de couleur, barres à bascule, #who au clavier, lien d'évitement.
   Priorité : rien ne change pour quelqu'un qui touche l'écran (pas de contour, pas de clavier virtuel, pas de saut, mêmes fermetures). */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = process.env.URL_APPLI || 'http://localhost:8765/ensemble/';
const W = (p, ms = 350) => p.waitForTimeout(ms);
async function start(b, o) {
  const ctx = await b.newContext(Object.assign({ colorScheme: 'light', locale: 'fr-FR' }, o));
  await ctx.addInitScript(() => { window.__spk = 0; const s = window.speechSynthesis; if (s) { s.speak = (u) => { window.__spk++; setTimeout(() => u.onend && u.onend(), 10); }; } });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])');
  await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await W(p, 300);
  return { p, errs, ctx };
}
const hold = async (p) => { const r = await p.locator('#who').boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await W(p, 1800); await p.mouse.up(); await W(p, 400); };
const state = (p) => p.evaluate(() => {
  const l = document.querySelector('#layer'), root = document.querySelector('#layer .sheet-card') || document.querySelector('#layer .layer-in'), a = document.activeElement, cs = root && getComputedStyle(root);
  const nm = root && (root.getAttribute('aria-label') || (root.getAttribute('aria-labelledby') && (document.getElementById(root.getAttribute('aria-labelledby')) || {}).textContent));
  return { layer: U.layer, hidden: l.hidden, inert: document.querySelector('#app').inert, role: root && root.getAttribute('role'), modal: root && root.getAttribute('aria-modal'), name: nm, tab: root && root.tabIndex,
    focusIsRoot: a === root, tag: a && a.tagName, inLayer: !!(a && a.closest('#layer')), inApp: !!(a && a.closest('#app')), ring: root && root.matches(':focus-visible'), outline: cs && cs.outlineStyle + ' ' + cs.outlineWidth,
    scroll: [Math.round(scrollY), Math.round((document.querySelector('#main') || {}).scrollTop || 0)] };
});
const scrollNow = (p) => p.evaluate(() => [Math.round(scrollY), Math.round((document.querySelector('#main') || {}).scrollTop || 0)]);

const OPENERS = {
  search: async (p) => { await p.tap('[data-act=search]'); },
  appearance: async (p) => { await p.evaluate(() => { U.edit = true; render(); }); await W(p, 300); await p.tap('[data-act=appearance]'); },
  parent: async (p) => { await hold(p); },
  pin: async (p) => { await p.evaluate(() => { S.pin = 'x'; S.pinOff = false; }); await hold(p); },
  timer: async (p) => { await p.evaluate(() => { U.tab = 'day'; render(); }); await W(p, 300); await p.tap('[data-act=timer]'); },
  breathe: async (p) => { await p.evaluate(() => { U.tab = 'feel'; render(); }); await W(p, 300); await p.evaluate(() => ACT.breathe()); },
  addWord: async (p) => { await p.evaluate(() => ACT.addWord()); },
  hear: async (p) => { await p.evaluate(() => ACT.hear()); },
};

async function layersTouch(b, label, ctxOpts) {
  const { p, errs, ctx } = await start(b, ctxOpts);
  const lang = await p.evaluate(() => LANG());
  for (const name of Object.keys(OPENERS)) {
    await p.evaluate(() => { U.edit = false; U.tab = 'talk'; U.cat = 'home'; render(); }); await W(p, 300);
    const before = await scrollNow(p);
    await OPENERS[name](p); await W(p, 500);
    const s = await state(p), tag = `[${label}/${lang}] ${name}`;
    const expectLayer = name === 'search' || name === 'appearance' ? 'sheet' : name;
    ok(!!s.layer && !s.hidden && s.inert === true && s.role === 'dialog' && s.modal === 'true' && !!s.name && s.tab === -1, `${tag} : ouverte, #app inerte, role=dialog, aria-modal, nom, tabindex -1`, s);
    if (name === 'search') ok(s.tag === 'INPUT' && (await p.evaluate(() => document.activeElement.id)) === 'findIn', `${tag} : focus sur la recherche (seule exception)`);
    else ok(s.focusIsRoot && s.tag !== 'INPUT' && s.tag !== 'TEXTAREA' && s.tag !== 'SELECT', `${tag} : focus sur la fenêtre, jamais sur un champ (pas de clavier virtuel)`, { tag: s.tag, root: s.focusIsRoot });
    if (name !== 'search') ok(s.ring === false && /^(none|auto) 0px|^none/.test(s.outline), `${tag} : aucun contour de focus visible après toucher`, { ring: s.ring, outline: s.outline });
    ok(JSON.stringify(s.scroll) === JSON.stringify(before), `${tag} : pas de saut de défilement`, { before, after: s.scroll });
    await p.screenshot({ path: `/tmp/audit/testeur/t424-${label}-${lang}-${name}.png` });
    /* message important : se ferme d'un toucher, même fenêtre ouverte, et la fenêtre reste */
    await p.evaluate(() => toast('Important', true)); await W(p, 150);
    ok(await p.evaluate(() => { const x = document.querySelector('#toast .toast-x'); return !!x && getComputedStyle(x).pointerEvents === 'none' && getComputedStyle(document.querySelector('#toast')).pointerEvents === 'none'; }), `${tag} : le message ne capte aucun toucher (croix visible seulement)`);
    { const tgt = (await p.$('[role=dialog] h2')) || (await p.$('[role=dialog]')); await tgt.tap({ position: { x: 2, y: 2 }, force: true }); } await W(p, 200);
    ok(await p.evaluate(() => !document.querySelector('#toast').classList.contains('show') && !!U.layer), `${tag} : le message important se ferme d'un toucher, la fenêtre reste`);
    /* fermeture par Retour du navigateur */
    if (name !== 'pin') {
      await p.evaluate(() => { window.__op = U.opener; });
      await p.goBack(); await W(p, 500);
      const c = await state(p);
      ok(!c.layer && c.hidden && c.inert === false, `${tag} : Retour du navigateur ferme, #app de nouveau actif`, c);
    }
    /* fermeture par le bouton */
    /* addWord : c'est le bouton « Annuler » du bas qui est touché (il ne fermait pas avant la 4.22) */
    if (name === 'pin') await p.evaluate(() => closeLayer()); // le pavé n'a pas de croix au toucher testée ici : voir ci-dessous
    else { await OPENERS[name](p); await W(p, 500); await p.evaluate(() => { U.opener = null; }); const cb = p.locator(name === 'addWord' ? '#layer .sticky-act button.ghost' : '#layer [data-act=closeLayer], #layer [data-act=wcancel]'); if (await cb.count()) await cb.first().tap(); else { console.log('INFO ' + tag + ' : pas de bouton de fermeture dans la fenêtre (touche le fond)'); await p.touchscreen.tap(4, 4); } await W(p, 400); }
    const c2 = await state(p);
    ok(!c2.layer && c2.hidden && c2.inert === false, `${tag} : fermeture par le bouton`, c2);
    await p.evaluate(() => { S.pin = ''; S.pinOff = true; });
  }
  ok(errs.length === 0, `[${label}/${lang}] aucune erreur console`, errs);
  await ctx.close();
}

(async () => {
  const b = await chromium.launch();
  require('fs').mkdirSync('/tmp/audit/testeur', { recursive: true });

  /* A. Toucher : téléphone clair FR, tablette sombre EN */
  await layersTouch(b, '390-clair', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: 'light', locale: 'fr-FR' });
  await layersTouch(b, '1024-sombre', { viewport: { width: 1024, height: 768 }, hasTouch: true, colorScheme: 'dark', locale: 'en-US' });

  /* B. Toucher : Apparence se ferme en touchant l'écran ; bouton rond « Dire » ; lien d'évitement jamais visible ; noms */
  for (const [vp, loc] of [[{ width: 390, height: 844 }, 'fr-FR'], [{ width: 1024, height: 768 }, 'en-US']]) {
    const { p, errs, ctx } = await start(b, { viewport: vp, hasTouch: true, isMobile: vp.width < 600, locale: loc });
    const L = await p.evaluate(() => LANG()), tag = `[${vp.width}/${L}]`;
    await p.evaluate(() => { U.edit = true; render(); }); await W(p, 300); await p.tap('[data-act=appearance]'); await W(p, 500);
    const ap = await p.evaluate(() => { const panel = document.querySelector('#layer .ap').getBoundingClientRect(); return { open: !!U.layer, panelTop: panel.top, panelLeft: panel.left, w: innerWidth, h: innerHeight }; });
    await p.touchscreen.tap(ap.panelLeft > ap.w / 2 ? 30 : ap.w / 2, ap.panelTop > ap.h / 2 ? 30 : ap.h / 2); await W(p, 500);
    ok(await p.evaluate(() => !U.layer && !document.querySelector('#app').inert), `${tag} Apparence : toucher l'écran la ferme`, ap);
    await p.evaluate(() => { U.edit = false; render(); }); await W(p, 300);
    const sk = await p.evaluate(() => { const e = document.querySelector('.skip-link'); const r = e.getBoundingClientRect(); return { r: r.right, l: r.left, pos: getComputedStyle(e).position, focus: e.matches(':focus') }; });
    ok(sk.r < 0 && !sk.focus, `${tag} lien d'évitement hors écran au toucher`, sk);
    /* phrase : boutons */
    await p.tap('.core-rail button >> nth=0'); await W(p, 300);
    const nm = await p.evaluate(() => { const s = document.querySelector('.bar .say'), r = document.querySelector('.bar .speak'); return { say: s.getAttribute('aria-label'), sent: document.querySelector('#sent').textContent.trim(), hid: r.getAttribute('aria-hidden'), ti: r.tabIndex, btnSay: [...document.querySelectorAll('.bar button')].filter((x) => !x.closest('[aria-hidden]') && x.tabIndex >= 0).length }; });
    ok(/^(Dire|Speak|Say)/.test(nm.say) && nm.say.includes(nm.sent) && nm.hid === 'true' && nm.ti === -1, `${tag} bouton de la phrase nommé « ${nm.say} », rond caché au lecteur d'écran`, nm);
    const n0 = await p.evaluate(() => window.__spk);
    await p.tap('.bar .speak'); await W(p, 400);
    const n1 = await p.evaluate(() => ({ spk: window.__spk, talking: U.talking, done: U.done }));
    await p.evaluate(() => { U.toks = []; render(); });
    ok(n1.spk > n0 || n1.talking || n1.done, `${tag} le bouton rond Dire marche au toucher`, { n0, n1 });
    ok(errs.length === 0, `${tag} aucune erreur console`, errs);
    await ctx.close();
  }

  /* C. Noms : #who, corps, barres, pastilles (FR puis EN) */
  for (const [loc, fr] of [['fr-FR', true], ['en-US', false]]) {
    const { p, errs, ctx } = await start(b, { viewport: { width: 1024, height: 768 }, locale: loc });
    const tag = `[${fr ? 'FR' : 'EN'}]`;
    const who = await p.evaluate(() => document.querySelector('#who').getAttribute('aria-label'));
    ok(who.startsWith('Lina. ') && (fr ? /Maj et Entrée/.test(who) && /maintenez/i.test(who) : /Shift and Enter/.test(who) && /hold/i.test(who)), `${tag} #who : « ${who} »`);
    await p.evaluate(() => { U.tab = 'body'; render(); }); await W(p, 400);
    const z = await p.evaluate(() => [...document.querySelectorAll('g.zone')].map((g) => g.getAttribute('aria-label')));
    const bad = z.filter((x) => !x || /^[a-z_]+( [dg])?$/.test(x) && x === x.toLowerCase() && !/ /.test(x) && /_/.test(x));
    ok(z.length > 5 && bad.length === 0 && z.some((x) => (fr ? /^bras droit$/ : /^right arm$/).test(x)), `${tag} zones du corps nommées`, { n: z.length, ex: z.slice(0, 6), bad });
    const grp = await p.evaluate(() => [...document.querySelectorAll('#main .seg')].map((s) => ({ role: s.getAttribute('role'), lbl: s.getAttribute('aria-label'), pr: [...s.querySelectorAll('button')].map((x) => x.getAttribute('aria-pressed')) })));
    ok(grp.length >= 2 && grp.every((g) => g.role === 'group' && g.lbl && g.pr.includes('true') && g.pr.every((v) => v === 'true' || v === 'false')), `${tag} Corps : barres en group + aria-pressed`, grp);
    await p.click('#main .seg.wide button >> nth=1'); await W(p, 300);
    ok(await p.evaluate(() => [...document.querySelectorAll('#main .seg.wide button')].map((x) => x.getAttribute('aria-pressed')).join()) === 'false,true', `${tag} aria-pressed suit le choix (Symptômes)`);
    await p.evaluate(() => { U.tab = 'feel'; render(); }); await W(p, 300);
    const fg = await p.evaluate(() => { const s = document.querySelector('#main .seg.wide'); return { role: s.getAttribute('role'), pr: [...s.querySelectorAll('button')].map((x) => x.getAttribute('aria-pressed')) }; });
    ok(fg.role === 'group' && fg.pr.includes('true'), `${tag} Émotions : group + aria-pressed`, fg);
    await p.evaluate(() => { U.tab = 'day'; render(); }); await W(p, 300); await p.click('[data-act=timer]'); await W(p, 400);
    const sw = await p.evaluate(() => [...document.querySelectorAll('#layer .swatches button')].map((x) => [x.getAttribute('aria-label'), x.getAttribute('aria-pressed')]));
    const expect = fr ? ['rouge', 'orange', 'vert', 'bleu', 'violet'] : ['red', 'orange', 'green', 'blue', 'purple'];
    ok(JSON.stringify(sw.map((x) => x[0])) === JSON.stringify(expect) && sw.filter((x) => x[1] === 'true').length === 1, `${tag} minuteur : pastilles nommées + aria-pressed`, sw);
    await p.click('#layer [data-act=tColor] >> nth=2'); await W(p, 300);
    ok(await p.evaluate(() => [...document.querySelectorAll('#layer .swatches button')].map((x) => x.getAttribute('aria-pressed')).join()) === 'false,false,true,false,false', `${tag} minuteur : aria-pressed suit le choix`);
    await p.keyboard.press('Escape'); await W(p, 300);
    await p.evaluate(() => { openSheet(folderNewSheet); }); await W(p, 400);
    const fs = await p.evaluate(() => [...document.querySelectorAll('#layer .swatches button')].map((x) => [x.getAttribute('aria-label'), x.getAttribute('aria-pressed')]));
    ok(fs.length >= 5 && fs.every((x) => x[0] && x[0] !== 'neutral' && x[1] !== null) && fs.filter((x) => x[1] === 'true').length === 1, `${tag} nouveau dossier : pastilles traduites + aria-pressed`, fs);
    await p.click('#layer [data-act=fColPick] >> nth=1'); await W(p, 200);
    ok(await p.evaluate(() => document.querySelectorAll('#layer .swatches [aria-pressed=true]').length) === 1, `${tag} nouveau dossier : un seul choix pressé`);
    ok(errs.length === 0, `${tag} aucune erreur console`, errs);
    await ctx.close();
  }

  /* D. Clavier (ordinateur) */
  { const { p, errs, ctx } = await start(b, { viewport: { width: 1024, height: 768 }, locale: 'fr-FR' });
    for (const name of ['search', 'timer', 'parent', 'pin']) {
      await p.evaluate(() => { U.tab = 'talk'; U.cat = 'home'; render(); }); await W(p, 300);
      if (name === 'timer') { await p.evaluate(() => { U.tab = 'day'; render(); }); await W(p, 300); }
      if (name === 'pin') await p.evaluate(() => { S.pin = 'x'; S.pinOff = false; });
      const sel = name === 'search' ? '[data-act=search]' : name === 'timer' ? '[data-act=timer]' : '#who';
      await p.focus(sel);
      if (name === 'parent' || name === 'pin') await p.keyboard.press('Shift+Enter'); else await p.keyboard.press('Enter');
      await W(p, 500);
      const s = await state(p);
      ok(s.inert && s.role === 'dialog' && s.layer, `[clavier] ${name} : ouverte`, s);
      if (name !== 'search') ok(s.focusIsRoot, `[clavier] ${name} : focus sur la fenêtre`, { tag: s.tag });
      const seen = new Set(); let leak = 0;
      for (let i = 0; i < 40; i++) { await p.keyboard.press(i % 7 === 6 ? 'Shift+Tab' : 'Tab'); const a = await p.evaluate(() => ({ app: !!document.activeElement.closest('#app'), lay: !!document.activeElement.closest('#layer'), t: document.activeElement.tagName })); if (a.app) leak++; seen.add(a.lay ? 'layer' : a.t); }
      ok(leak === 0 && seen.has('layer'), `[clavier] ${name} : Tab (40 appuis) reste hors de #app`, { leak, seen: [...seen] });
      if (name === 'pin') { await p.keyboard.press('Escape'); } else await p.keyboard.press('Escape');
      await W(p, 400);
      const c = await state(p);
      const back = await p.evaluate((sel) => document.activeElement === document.querySelector(sel) || document.activeElement.matches(sel), sel);
      ok(!c.layer && c.inert === false, `[clavier] ${name} : Échap ferme, #app actif`, c);
      ok(back, `[clavier] ${name} : focus rendu à l'élément d'origine (${sel})`, await p.evaluate(() => document.activeElement.tagName + '.' + document.activeElement.className));
      await p.evaluate(() => { S.pin = ''; S.pinOff = true; });
    }
    /* Maj+Entrée sur #who sans code ouvre l'espace parents ; avec code, le pavé */
    await p.focus('#who'); await p.evaluate(() => { S.pin = 'x'; S.pinOff = false; }); await p.keyboard.press('Shift+Enter'); await W(p, 400);
    ok(await p.evaluate(() => U.layer === 'pin' && !!document.querySelector('.pin-pad, .pin-keys, .pin') ), '[clavier] Maj+Entrée sur #who ouvre le pavé du code');
    await p.keyboard.press('Escape'); await W(p, 300); await p.evaluate(() => { S.pin = ''; S.pinOff = true; });
    /* Lien d'évitement */
    await p.evaluate(() => { U.tab = 'talk'; U.cat = 'home'; render(); }); await W(p, 300);
    await p.focus('#who'); let hit = false;
    for (let i = 0; i < 12 && !hit; i++) { await p.keyboard.press('Tab'); hit = await p.evaluate(() => document.activeElement.classList.contains('skip-link')); }
    const r = await p.evaluate(() => { const e = document.activeElement.getBoundingClientRect(); return { l: e.left, t: e.top, w: e.width, h: e.height, vis: e.left >= 0 && e.top >= 0 && e.right <= innerWidth }; });
    await p.screenshot({ path: '/tmp/audit/testeur/t424-skip-focus.png' });
    ok(hit && r.vis && r.h >= 40, '[clavier] lien d\'évitement atteint par Tab et visible au focus', r);
    await p.keyboard.press('Enter'); await W(p, 200);
    ok(await p.evaluate(() => !!document.activeElement.closest('.core-rail') && document.activeElement.tagName === 'BUTTON'), '[clavier] le lien met le focus sur le premier mot essentiel');
    ok(await p.evaluate(() => { const e = document.querySelector('.skip-link'); return e.getBoundingClientRect().right < 0; }), '[clavier] lien d\'évitement de nouveau caché après');
    ok(errs.length === 0, '[clavier] aucune erreur console', errs);
    await ctx.close(); }

  /* E. Parcours de base sans erreur : espace parents, minuteur, Respirer */
  { const { p, errs, ctx } = await start(b, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await hold(p); await p.tap('#layer [data-act=psec] >> nth=0'); await W(p, 400); await p.tap('#layer [data-act=closeLayer]'); await W(p, 300);
    await p.evaluate(() => { U.tab = 'day'; render(); }); await W(p, 300); await p.tap('[data-act=timer]'); await W(p, 400);
    await p.tap('#layer [data-act=tAdj] >> nth=0'); await W(p, 300); await p.tap('#layer [data-act=tColor] >> nth=1'); await W(p, 200);
    ok(await p.evaluate(() => !!U.layer && !!document.querySelector('#layer .sheet-card[role=dialog]')), '[parcours] minuteur : la fenêtre garde son rôle après un réglage');
    await p.tap('#layer [data-act=closeLayer]'); await W(p, 300);
    await p.evaluate(() => { U.tab = 'feel'; render(); }); await W(p, 300); await p.evaluate(() => ACT.breathe()); await W(p, 800);
    await p.evaluate(() => closeLayer()); await W(p, 300);
    ok(await p.evaluate(() => !U.layer && !document.querySelector('#app').inert), '[parcours] tout fermé, #app actif');
    ok(errs.length === 0, '[parcours] aucune erreur console', errs);
    await ctx.close(); }
  await b.close();
})();
