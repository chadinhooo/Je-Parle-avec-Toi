const { chromium } = require('playwright');
const URL = process.env.URL_APPLI || 'http://localhost:8781/ensemble/';
const bad = [];
const note = (m, x) => { bad.push(m + ' ' + JSON.stringify(x)); console.log('PB ' + m + ' ' + JSON.stringify(x).slice(0, 400)); };
async function start(b, vp, cs, locale, lvl) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale });
  await ctx.addInitScript(() => { const o = window.speechSynthesis; if (o) o.speak = (u) => { window.__spoken = (window.__spoken || []).concat(u.text); setTimeout(() => u.onend && u.onend(), 10); }; });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Ines'); await p.click(`label:has(input[name=lvl][value="${lvl}"])`);
  await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
  return { p, errs, ctx };
}
(async () => {
  const b = await chromium.launch();
  for (const [vp, cs, loc, tag] of [[{ width: 390, height: 844 }, 'light', 'fr-FR', 'tel-clair-fr'], [{ width: 390, height: 844 }, 'dark', 'en-US', 'tel-sombre-en'], [{ width: 1024, height: 768 }, 'light', 'en-US', 'tab-clair-en'], [{ width: 1024, height: 768 }, 'dark', 'fr-FR', 'tab-sombre-fr']]) {
    const { p, errs, ctx } = await start(b, vp, cs, loc, 5);
    const ids = await p.evaluate(() => WORDS.filter((w) => w.since).map((w) => w.id));
    console.log(tag, ids.length, 'mots since');
    for (const id of ids) {
      await p.evaluate((id) => { const w = word(id), c = effCat(w), l = catIds(c), n = gridSide() * gridSide(); U.cat = c; U.page[c] = Math.max(0, Math.floor(l.indexOf(id) / n)); refreshAny(); }, id);
      await p.waitForTimeout(40);
      const r = await p.evaluate((id) => {
        const el = document.querySelector(`#main .grid .cell[data-id="${id}"]`); if (!el) return { missing: 1 };
        const rc = el.getBoundingClientRect(), g = document.querySelector('#main .grid').getBoundingClientRect();
        const lab = [...el.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim() && !e.closest('svg'));
        const ov = lab.some((e) => e.scrollWidth > e.clientWidth + 2 || e.getBoundingClientRect().right > rc.right + 1 || e.getBoundingClientRect().left < rc.left - 1 || e.getBoundingClientRect().bottom > rc.bottom + 1);
        return { svg: !!el.querySelector('svg, img'), txt: el.textContent.trim(), w: Math.round(rc.width), h: Math.round(rc.height), ov, off: rc.right > innerWidth + 1 || rc.bottom > innerHeight + 1 || rc.left < -1, raw: /undefined|null|\[object|\{|^[a-z]+_[a-z_]+$/.test(el.textContent) };
      }, id);
      if (r.missing) note(tag + ' case absente', id);
      else {
        if (!r.svg || !r.txt) note(tag + ' sans image/texte', [id, r]);
        if (r.ov) note(tag + ' texte deborde', [id, r]);
        if (r.off) note(tag + ' hors ecran', [id, r]);
        if (r.raw) note(tag + ' texte suspect', [id, r]);
        if (r.w < 44 || r.h < 44) note(tag + ' case <44', [id, r.w, r.h]);
      }
    }
    // phrase + Dire pour chaque mot, chaque aide
    for (const help of ['full', 'some', 'word']) {
      const res = await p.evaluate((help) => {
        P().help = help; const out = [];
        for (const w of WORDS.filter((x) => x.since)) {
          for (const st of ['want', 'like']) { try { U.toks = []; U.done = false; tapStarter(st); tapWord(w.id); const s = sentence(); if (!s || /undefined|NaN|\[object|\bnull\b|\{/.test(s)) out.push([w.id, st, s]); } catch (e) { out.push([w.id, st, 'EXC ' + e.message]); } }
        }
        U.toks = []; U.done = false; refreshTalk(); return out;
      }, help);
      if (res.length) note(tag + ' phrases ' + help, res.slice(0, 15));
    }
    // recherche
    const sr = await p.evaluate(() => { const o = []; for (const w of WORDS.filter((x) => x.since)) { const nm = (typeof wname === 'function' ? wname(w) : null); o.push([w.id, nm]); } return o.slice(0, 2); });
    console.log('wname probe', JSON.stringify(sr));
    if (errs.length) note(tag + ' erreurs console', errs);
    await ctx.close();
  }
  await b.close();
  console.log(bad.length ? 'TOTAL PB ' + bad.length : 'RIEN');
})();
