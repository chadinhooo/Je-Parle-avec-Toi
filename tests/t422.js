/* 4.21+ (audit) : Apparence depuis la fiche enfant, fenêtres enchaînées et bouton Retour, code parent annulé,
   dossier masqué (recherche, suggestions), mot ou dossier supprimé retiré de la phrase et des listes */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = process.env.URL_APPLI || 'http://localhost:8765/ensemble/';
async function start(b, vp, cs = 'light', o = {}) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale: 'fr-FR' });
  await ctx.addInitScript(() => { const o = window.speechSynthesis; if (o) { o.speak = (u) => { setTimeout(() => u.onend && u.onend(), 10); }; } });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])');
  await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(250);
  return { p, errs };
}
const W = (p, ms = 350) => p.waitForTimeout(ms);
const st = (p) => p.evaluate(() => ({ layer: U.layer, hidden: document.querySelector('#layer').hidden, ap: document.body.classList.contains('ap-open'), hs: history.state && history.state.layer || null, href: location.pathname }));
const openParentKids = async (p) => { await p.evaluate(() => openParent()); await W(p, 300); await p.evaluate(() => { U.psec = 'kids'; U.editProfile = P().id; renderParent(); }); };

async function scenario(b, vp, cs) {
  const tag = `${vp.width}x${vp.height} ${cs}`;
  let { p, errs } = await start(b, vp, cs);
  const base = await p.evaluate(() => location.pathname);
  const where = () => p.evaluate(() => location.pathname).catch(() => 'PAGE QUITTÉE');
  const fresh = async () => { await p.context().close(); ({ p, errs } = await start(b, vp, cs)); };

  /* 1. Apparence depuis la fiche enfant */
  await openParentKids(p);
  await p.click('[data-act=goAppearance]'); await W(p, 600);
  let s = await st(p);
  ok(s.layer === 'sheet' && !s.hidden && s.ap, `[${tag}] Apparence s'ouvre depuis la fiche enfant`, s);
  await p.click('[data-act=closeLayer]').catch(() => p.evaluate(() => closeLayer())); await W(p, 700);
  const w1 = await where();
  s = w1 === base ? await st(p) : { href: w1 };
  ok(!s.layer && s.hidden && !s.ap && s.href === base, `[${tag}] Apparence fermée par son bouton : la page reste, pas de fenêtre fantôme`, s);
  await fresh();

  /* 2. Chaîne : parents -> Apparence -> fermer -> rouvrir parents -> fermer */
  await openParentKids(p); await p.click('[data-act=goAppearance]'); await W(p, 500);
  await p.click('[data-act=closeLayer]').catch(() => p.evaluate(() => closeLayer())); await W(p, 700);
  s = (await where()) === base ? await st(p) : { href: 'PAGE QUITTÉE' };
  ok(!s.layer && s.href === base, `[${tag}] Apparence fermée dans la chaîne : la page reste`, s);
  if (s.href === base) { await p.evaluate(() => openParent()); await W(p, 500); s = await st(p); ok(s.layer === 'parent' && !s.hidden, `[${tag}] espace parents rouvert aussitôt après`, s);
    await p.evaluate(() => closeLayer()); await W(p); s = await st(p); ok(!s.layer && s.hidden && !s.hs && s.href === base, `[${tag}] tout est fermé`, s); }
  await fresh();

  /* 3. Retour du navigateur : ferme la fenêtre, puis une 2e ouverte juste après */
  await p.evaluate(() => openSheet(() => '<h2>un</h2>')); await W(p, 200);
  await p.goBack(); await p.evaluate(() => openSheet(() => '<h2>deux</h2>')); await W(p, 500);
  s = await st(p); ok(s.layer === 'sheet' && !s.hidden, `[${tag}] 2e fenêtre ouverte juste après un Retour reste ouverte`, s);
  await p.goBack(); await W(p, 400);
  s = await st(p); ok(!s.layer && s.hidden && s.href === base, `[${tag}] Retour ferme la 2e fenêtre sans quitter la page`, s);

  /* 4. Fermeture par bouton, nouvelle fenêtre aussitôt, puis Retour (le popstate de notre propre fermeture doit être ignoré) */
  await p.evaluate(() => openSheet(() => '<h2>trois</h2>')); await W(p, 200);
  await p.evaluate(() => { closeLayer(); openSheet(() => '<h2>quatre</h2>'); }); await W(p, 500);
  s = await st(p); ok(s.layer === 'sheet' && !s.hidden, `[${tag}] fenêtre rouverte aussitôt après une fermeture : reste ouverte`, s);
  await p.goBack(); await W(p, 500);
  s = (await where()) === base ? await st(p) : { href: 'PAGE QUITTÉE' };
  ok(!s.layer && s.hidden && s.href === base, `[${tag}] Retour ferme cette fenêtre, la page reste`, s);
  if (s.href !== base) await fresh();
  await p.evaluate(() => openSheet(() => '<h2>cinq</h2>')); await W(p, 300);
  s = await st(p); ok(s.layer === 'sheet' && !s.hidden, `[${tag}] une fenêtre s'ouvre encore normalement après`, s);
  await p.evaluate(() => closeLayer()); await W(p);

  /* 5. Deux fenêtres rapides fermées au Retour + Retour dans Apparence */
  await openParentKids(p); await p.click('[data-act=goAppearance]'); await W(p, 500);
  await p.goBack(); await W(p, 500);
  s = (await where()) === base ? await st(p) : { href: 'PAGE QUITTÉE' };
  ok(!s.layer && s.hidden && !s.ap && s.href === base, `[${tag}] Retour ferme Apparence (ouverte depuis la fiche enfant)`, s);
  await fresh();

  /* 6. Code parent annulé : l'action en attente est oubliée */
  await p.evaluate(() => { S.pin = hashPin('1234'); S.pinOff = false; U.unlockUntil = 0; save(); });
  await p.evaluate(() => { U.pinThen = () => { window.__then = 1; }; openLayer('pin', pinPad('x', 'y')); }); await W(p, 200);
  await p.evaluate(() => closeLayer()); await W(p, 300);
  ok(await p.evaluate(() => U.pinThen === null), `[${tag}] pavé du code fermé sans succès : pinThen vidé`);
  await p.evaluate(() => { S.pin = null; S.pinOff = true; save(); });

  /* 7. Dossier masqué */
  const r = await p.evaluate(() => {
    P().catHidden.food = 1; save(); U.edit = false; U.cat = 'home'; render();
    const home = document.querySelector('#main').innerText.includes('Nourriture');
    const hit = findWords('pomme').length, hitAdult = findWords('pomme', true).length;
    P().usage = {}; WORDS.filter((w) => w.cat === 'food').forEach((w) => { P().usage[w.id] = { h: Array(24).fill(5), s: {} }; });
    const sugAll = suggestions(20); P().catHidden = {}; const sugOpen = suggestions(20).filter((i) => word(i) && word(i).cat === 'food').length; P().catHidden.food = 1;
    const sug = suggestions(20); const sugFood = sug.filter((i) => word(i) && word(i).cat === 'food').length;
    U.edit = true; render(); const hitEdit = findWords('pomme').length; const homeEdit = document.querySelector('#main').innerText.includes('Nourriture');
    U.edit = false; P().catHidden = {}; render();
    return { home, hit, hitAdult, sugFood, sugOpen, hitEdit, homeEdit };
  });
  ok(!r.home && r.hit === 0 && r.sugFood === 0, `[${tag}] dossier masqué : invisible, introuvable, pas suggéré`, r);
  ok(r.hitEdit > 0 && r.homeEdit, `[${tag}] dossier masqué : visible et trouvable en mode modification`, r);
  ok(r.hitAdult > 0, `[${tag}] choix de l'adulte (Questions, mots essentiels) : mots du dossier masqué gardés`, r);

  /* 8. Suppression d'un mot : retiré de la phrase, des mots essentiels, de order, catOverride, hidden, usage */
  await p.evaluate(() => {
    const q = P(); q.folders.push({ id: 'f_t', name: 'Zoo', ic: 'etoile', col: 'neutral' });
    q.custom.push({ id: 'cw1', k: 'thing', cat: 'f_t', fr: { w: 'girafe', g: 'f', a: 'def' }, en: { w: 'giraffe' } }, { id: 'cw2', k: 'thing', cat: 'things', fr: { w: 'trottinette', g: 'f', a: 'def' }, en: { w: 'scooter' } });
    q.core.push('w:cw2'); q.order.things = ['cw2']; q.catOverride.cw2 = 'things'; q.hidden.cw2 = 1; q.usage.cw2 = { h: Array(24).fill(1), s: {} }; save(); U.cat = 'things'; render();
    U.hide = 0; delete q.hidden.cw2; tapWord('cw2');
  });
  await W(p, 200);
  const before = await p.evaluate(() => U.toks.filter((x) => x.w && x.w.id === 'cw2').length);
  ok(before === 1, `[${tag}] mot personnalisé présent dans la phrase avant suppression`, before);
  await p.evaluate(() => { window.ask = async () => true; openSheet(() => '<h2>m</h2>'); });
  await p.evaluate(() => { P().hidden.cw2 = 1; return PACT.eDelWord({ dataset: { id: 'cw2' } }); }); await W(p, 400);
  const a = await p.evaluate(() => { const q = P(); return { tok: U.toks.some((x) => x.w && x.w.id === 'cw2'), custom: q.custom.some((c) => c.id === 'cw2'), core: q.core.includes('w:cw2'), order: (q.order.things || []).includes('cw2'), ov: 'cw2' in q.catOverride, hid: 'cw2' in q.hidden, use: 'cw2' in q.usage, layer: U.layer }; });
  ok(!a.tok && !a.custom && !a.core && !a.order && !a.ov && !a.hid && !a.use, `[${tag}] mot supprimé retiré de la phrase et de toutes les listes`, a);
  /* dossier supprimé */
  await p.evaluate(() => { tapWord('cw1'); P().core.push('w:cw1'); P().catHidden.f_t = 1; P().order.f_t = ['cw1']; U.cat = 'f_t'; });
  await p.evaluate(() => { window.ask = async () => true; openSheet(folderSheet('f_t')); }); await W(p, 150);
  await p.evaluate(() => ACT.folderDel({ dataset: { id: 'f_t' } })); await W(p, 400);
  const d = await p.evaluate(() => { const q = P(); return { tok: U.toks.some((x) => x.w && x.w.id === 'cw1'), core: q.core.includes('w:cw1'), cat: 'f_t' in q.catHidden, ord: 'f_t' in q.order, fol: q.folders.some((f) => f.id === 'f_t'), page: U.cat }; });
  ok(!d.tok && !d.core && !d.cat && !d.ord && !d.fol && d.page === 'home', `[${tag}] dossier supprimé : phrase et listes nettoyées, retour à l'accueil`, d);
  /* l'appli marche encore */
  await p.evaluate(() => { U.cat = 'home'; U.edit = false; render(); });
  ok(await p.evaluate(() => document.querySelectorAll('#main button').length > 5), `[${tag}] l'écran affiche encore des cases`);
  ok(!errs.length, `[${tag}] aucune erreur de console`, errs);
  await p.context().close();
}

(async () => {
  const b = await chromium.launch();
  for (const cs of ['light', 'dark']) {
    await scenario(b, { width: 390, height: 844 }, cs);
    await scenario(b, { width: 1024, height: 768 }, cs);
  }
  await b.close();
})();
