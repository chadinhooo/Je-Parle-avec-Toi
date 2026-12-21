/* 4.24 : documents légaux et vie privée.
   - Pages publiques : politique de confidentialité (FR/EN), conditions et mentions légales (FR/EN) ; lisibles sur téléphone
     et tablette, clair et sombre, sans aucune requête vers un autre site, et disponibles hors ligne.
   - À propos : liens vers ces pages (langue de l'appli), retour à l'appli.
   - Supprimer une personne efface aussi son historique (douleurs, émotions…) et ses photos/voix non partagées.
   - Le réglage « Bouton micro » masque aussi le micro de Questions (décocher = aucun micro). */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = process.env.URL_APPLI || 'http://localhost:8765/ensemble/';
const ORIGIN = new globalThis.URL(URL).origin;
const OUT = __dirname + '/sortie/';
const PAGES = ['confidentialite.html', 'privacy.html', 'conditions.html', 'terms.html'];
function watch(p) {
  const errs = [], foreign = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('request', (r) => { const u = r.url(); if (!u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:')) foreign.push(u); });
  return { errs, foreign };
}
async function start(b, vp, cs = 'light', locale = 'fr-FR') {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale });
  await ctx.addInitScript(() => {
    const o = window.speechSynthesis; if (o) o.speak = (u) => setTimeout(() => u.onend && u.onend(), 10);
    /* faux micro : le bouton de Questions n'apparaît que si le navigateur sait reconnaître la voix */
    if (!window.SpeechRecognition && !window.webkitSpeechRecognition) window.webkitSpeechRecognition = function () { this.start = () => {}; this.stop = () => {}; this.abort = () => {}; };
  });
  const p = await ctx.newPage(), w = watch(p);
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])');
  await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(400);
  return Object.assign({ p, ctx }, w);
}
const openAbout = async (p) => { await p.evaluate(() => openParent()); await p.waitForTimeout(250); await p.click('[data-act="psec"][data-k="about"]'); await p.waitForTimeout(250); };

(async () => {
  const b = await chromium.launch();

  /* 1. Les 4 pages, téléphone et tablette, clair et sombre */
  for (const [vp, cs] of [[{ width: 390, height: 844 }, 'light'], [{ width: 390, height: 844 }, 'dark'], [{ width: 1024, height: 768 }, 'light'], [{ width: 360, height: 740 }, 'dark']]) {
    const ctx = await b.newContext({ viewport: vp, colorScheme: cs });
    for (const pg of PAGES) {
      const p = await ctx.newPage(), w = watch(p);
      const res = await p.goto(URL + pg); await p.waitForTimeout(150);
      const r = await p.evaluate(() => {
        const L = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
        const ratio = (e) => { const s = getComputedStyle(e); let bg = s.backgroundColor, x = e; while (/rgba\(0, 0, 0, 0\)|transparent/.test(bg) && x.parentElement) { x = x.parentElement; bg = getComputedStyle(x).backgroundColor; } const a = L(s.color), c = L(bg); return (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05); };
        const sel = ['body', 'h1', 'p', 'a', 'mark', 'th', 'td', '.meta'];
        const worst = Math.min(...sel.flatMap((s) => [...document.querySelectorAll(s)].slice(0, 6).map(ratio)));
        const back = document.querySelector('a.back'), other = document.querySelector('.top a[hreflang]');
        return { lang: document.documentElement.lang, h1: (document.querySelector('h1') || {}).textContent, over: document.documentElement.scrollWidth > innerWidth + 1,
          worst: Math.round(worst * 100) / 100, back: back && back.getAttribute('href'), backH: back ? Math.round(back.getBoundingClientRect().height) : 0, other: other && other.getAttribute('href'),
          marks: document.querySelectorAll('mark').length, mail: document.querySelectorAll('a[href="mailto:contact.jeparleavectoi@gmail.com"]').length, trou: (document.querySelector('main').innerText.match(/\[[^\]]*\]|compléter|to complete/i) || [])[0] || null, prix: /3[,.]99/.test(document.body.innerText), font: getComputedStyle(document.body).fontFamily, size: parseFloat(getComputedStyle(document.body).fontSize) };
      });
      const tag = `[${vp.width} ${cs}] ${pg}`;
      ok(res.ok() && !!r.h1 && r.lang === (/confid|conditions/.test(pg) ? 'fr' : 'en'), `${tag} : page servie, titre, langue ${r.lang}`, r.h1);
      ok(!r.over && r.size >= 16, `${tag} : pas de défilement de côté, texte ≥ 16 px`, { over: r.over, size: r.size });
      ok(r.worst >= 4.5, `${tag} : contraste ≥ 4,5:1 partout (pire ${r.worst})`);
      ok(r.back === './' && r.backH >= 48 && PAGES.includes(r.other), `${tag} : lien « Retour à l’appli » (≥ 48 px) et lien vers l’autre langue`, r);
      ok(!r.marks && r.mail >= 1 && !r.trou && !r.prix, `${tag} : complète (e-mail de contact, aucun passage à remplir, aucun prix pendant le test gratuit)`, { marks: r.marks, mail: r.mail, trou: r.trou, prix: r.prix });
      ok(!w.foreign.length && !w.errs.length, `${tag} : aucune requête vers un autre site, aucune erreur`, { foreign: w.foreign, errs: w.errs });
      if (vp.width === 390) await p.screenshot({ path: OUT + `t426-${pg.replace('.html', '')}-${cs}.png` });
      await p.close();
    }
    await ctx.close();
  }

  /* 2. À propos : liens dans la langue de l'appli, aller-retour */
  for (const loc of ['fr-FR', 'en-US']) {
    const { p, ctx, errs, foreign } = await start(b, { width: 390, height: 844 }, 'light', loc);
    await openAbout(p);
    const links = await p.$$eval('.about .legal-links a', (a) => a.map((x) => ({ href: x.getAttribute('href'), txt: x.textContent.trim(), h: Math.round(x.getBoundingClientRect().height) })));
    const fr = loc === 'fr-FR';
    ok(links.length === 2 && links[0].href === (fr ? 'confidentialite.html' : 'privacy.html') && links[1].href === (fr ? 'conditions.html' : 'terms.html') && links.every((l) => l.h >= 48),
      `[${loc}] À propos : liens vers la politique et les conditions, dans la langue de l’appli`, links);
    ok(await p.evaluate((fr) => document.querySelector('.about').textContent.includes(fr ? 'Seul le micro' : 'Only the microphone'), fr), `[${loc}] À propos : texte de confidentialité exact (le micro est mentionné)`);
    ok(await p.evaluate((fr) => { const a = window.SpeechRecognition, w = window.webkitSpeechRecognition; window.SpeechRecognition = window.webkitSpeechRecognition = undefined; renderParent(); const t = document.querySelector('.about').textContent; window.SpeechRecognition = a; window.webkitSpeechRecognition = w; renderParent(); return !t.includes(fr ? 'Seul le micro' : 'Only the microphone') && t.includes(fr ? 'Tout reste sur l’appareil.' : 'Everything stays on the device.'); }, fr), `[${loc}] À propos : sans reconnaissance vocale (appli installée), le micro n’est pas cité`);
    await p.screenshot({ path: OUT + `t426-apropos-${loc}.png` });
    await p.click('.about .legal-links a >> nth=0'); await p.waitForLoadState('load'); await p.waitForTimeout(200);
    ok(new globalThis.URL(p.url()).pathname.endsWith(fr ? 'confidentialite.html' : 'privacy.html'), `[${loc}] le lien ouvre la page`, p.url());
    await p.click('a.back'); await p.waitForLoadState('load'); await p.waitForTimeout(600);
    ok(await p.evaluate(() => !!document.querySelector('#app') && typeof P === 'function' && P().name === 'Lina'), `[${loc}] « Retour à l’appli » : l’appli revient, avec la personne`);
    ok(!errs.length && !foreign.length, `[${loc}] aucune erreur, aucune requête vers un autre site`, { errs, foreign });
    await ctx.close();
  }

  /* 3. Supprimer une personne : son historique et ses médias partent, ceux des autres restent */
  { const { p, ctx, errs } = await start(b, { width: 390, height: 844 });
    const setup = await p.evaluate(async () => {
      const keep = P();
      const other = newProfile({ lvl: 3 }); other.name = 'Sami'; S.profiles.push(other);
      const now = Date.now();
      S.log.push({ t: now, p: keep.id, k: 'pain', z: 'ventre', l: 2 }, { t: now, p: other.id, k: 'pain', z: 'tete', l: 3 }, { t: now, p: other.id, k: 'feel', e: 'triste' });
      const blob = new Blob(['x'], { type: 'text/plain' });
      await IDB.put('m-sami-seul', blob); await IDB.put('m-partage', blob); await IDB.put('m-lina', blob);
      other.media = { eau: { photo: 'm-sami-seul', voice: 'm-partage' } };
      keep.media = Object.assign(keep.media || {}, { pain: { photo: 'm-lina' }, lait: { voice: 'm-partage' } });
      save(); return { other: other.id, keep: keep.id };
    });
    await p.evaluate(() => openParent()); await p.waitForTimeout(250);
    await p.click('[data-act="psec"][data-k="kids"]'); await p.waitForTimeout(250);
    await p.click(`[data-act="pedit"][data-id="${setup.other}"]`); await p.waitForTimeout(250);
    await p.click(`[data-act="pdel"][data-id="${setup.other}"]`); await p.waitForTimeout(250);
    const msg = await p.$eval('.dlg-box p', (e) => e.textContent);
    ok(/historique/.test(msg) && /photos/.test(msg) && /voix/.test(msg), 'la question prévient : réglages, historique, photos et voix effacés', msg);
    await p.click('.dlg-box [data-r="1"]'); await p.waitForTimeout(400);
    const r = await p.evaluate(async (s) => ({
      gone: !S.profiles.some((x) => x.id === s.other),
      logOther: S.log.filter((l) => l.p === s.other).length, logKeep: S.log.filter((l) => l.p === s.keep).length,
      seul: !!(await IDB.get('m-sami-seul').catch(() => null)), partage: !!(await IDB.get('m-partage').catch(() => null)), lina: !!(await IDB.get('m-lina').catch(() => null)),
      stored: JSON.parse(localStorage.getItem(STORE)).log.filter((l) => l.p === s.other).length
    }), setup);
    ok(r.gone && r.logOther === 0 && r.stored === 0, 'personne supprimée : son historique (douleurs, émotions) effacé, aussi dans la mémoire', r);
    ok(r.logKeep >= 1, 'l’historique des autres personnes reste', r);
    ok(!r.seul && r.partage && r.lina, 'sa photo est effacée ; une voix aussi utilisée par une autre personne reste', r);
    ok(!errs.length, 'aucune erreur dans la console', errs);
    await ctx.close();
  }

  /* 4. « Bouton micro » décoché : plus de micro dans Questions non plus */
  { const { p, ctx, errs } = await start(b, { width: 390, height: 844 });
    const mic = () => p.evaluate(() => { U.tab = 'ask'; render(); return !!document.querySelector('#main .mic[data-act="listen"]'); });
    ok(await mic(), 'Questions : micro présent quand le réglage est coché (par défaut)');
    await p.evaluate(() => { P().listen = false; save(); });
    ok(!(await mic()), 'Questions : micro masqué quand « Bouton micro » est décoché');
    ok(await p.evaluate(() => !!document.getElementById('askQ')) && await p.getAttribute('#askQ', 'placeholder') === 'Écrivez la question', 'on peut toujours écrire la question au clavier');
    await p.evaluate(() => { U.tab = 'talk'; U.cat = 'home'; render(); });
    ok(await p.evaluate(() => !document.querySelector('#main [data-act="listen"]')), 'Parler : pas de micro non plus');
    ok(!errs.length, 'aucune erreur dans la console', errs);
    await ctx.close();
  }

  /* 5. Hors ligne : les pages restent lisibles (service worker) */
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
    await p.goto(URL); await p.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready); await p.waitForTimeout(1500);
    await ctx.setOffline(true);
    let okAll = true; const seen = [];
    for (const pg of PAGES) { try { await p.goto(URL + pg); seen.push(await p.$eval('h1', (e) => e.textContent)); } catch (e) { okAll = false; seen.push('ERREUR ' + e.message.slice(0, 60)); } }
    ok(okAll && seen.every((h) => h && !/^ERREUR/.test(h)), 'hors ligne : les 4 pages s’ouvrent quand même', seen);
    await ctx.setOffline(false); await ctx.close();
  }
  await b.close();
})();
