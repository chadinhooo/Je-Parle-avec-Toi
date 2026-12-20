const { chromium } = require('playwright');
const [W, H, N, SEED, LANG] = [+process.argv[2], +process.argv[3], +process.argv[4], +process.argv[5], process.argv[6] || 'fr'];
let seed = SEED; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const SKIP = new Set(['listen', 'rprint', 'bexport', 'closeLayer']);
(async () => {
  const b = await chromium.launch(); const errs = [];
  const pg = await (await b.newContext({ viewport: { width: W, height: H }, locale: 'fr-FR' })).newPage();
  pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push('console: ' + m.text()));
  pg.on('dialog', (d) => d.dismiss());
  await pg.goto('http://localhost:8781/ensemble/'); await pg.waitForTimeout(250);
  await pg.click(`[data-do=lang][data-v=${LANG}]`); await pg.click('[data-do="next"]'); await pg.fill('input[name=name]', 'Léa'); await pg.click('button[type=submit]');
  await pg.fill('input[name=a]', '1234'); await pg.fill('input[name=b]', '1234'); await pg.click('button[type=submit]'); await pg.waitForTimeout(300);
  const log = []; let lastErr = 0;
  for (let i = 0; i < N; i++) {
    const r = rnd();
    try {
      if (await pg.$('.dlg')) { await pg.click('.dlg [data-r="' + (rnd() < 0.5 ? 0 : 1) + '"]'); continue; }
      if (r < 0.03) { await pg.keyboard.press('Escape'); continue; }
      if (r < 0.05 && !(await pg.$('#layer:not([hidden])'))) { const h = await pg.$('.pen'); if (h) { const bx = await h.boundingBox(); await pg.mouse.move(bx.x + 10, bx.y + 10); await pg.mouse.down(); await pg.waitForTimeout(1600); await pg.mouse.up(); await pg.waitForTimeout(100); if (await pg.$('.pin')) for (const k of '1234') await pg.click(`[data-act=pinKey][data-k="${k}"]`); } continue; }
      if (r < 0.06 && !(await pg.$('#layer:not([hidden])'))) { const bx = await (await pg.$('#who')).boundingBox(); await pg.mouse.move(bx.x + 15, bx.y + 15); await pg.mouse.down(); await pg.waitForTimeout(1600); await pg.mouse.up(); await pg.waitForTimeout(100); if (await pg.$('.pin')) for (const k of '1234') await pg.click(`[data-act=pinKey][data-k="${k}"]`); continue; }
      const els = await pg.$$eval('[data-act]', (es) => es.map((e, j) => { const rr = e.getBoundingClientRect(); const top = document.elementFromPoint(rr.left + rr.width / 2, rr.top + rr.height / 2); return { j, a: e.dataset.act, ok: rr.width > 0 && rr.height > 0 && rr.top >= 0 && rr.bottom <= innerHeight && !e.disabled && top && (e === top || e.contains(top)) }; }).filter((x) => x.ok));
      const pool = els.filter((x) => !SKIP.has(x.a) || rnd() < 0.15);
      if (!pool.length) { await pg.keyboard.press('Escape'); continue; }
      const pick = pool[Math.floor(rnd() * pool.length)];
      log.push(pick.a);
      await pg.evaluate((j) => { const e = document.querySelectorAll('[data-act]')[j]; e.click(); }, pick.j);
      if (rnd() < 0.08) { const inp = await pg.$('input[type=search], #askQ, #wText, input[name=w], input[name=name]'); if (inp && await inp.isVisible()) await inp.fill(['ma', 'eau', 'Tu veux de l’eau ou du jus ?', 'chocolat', 'xyz'][Math.floor(rnd() * 5)]); }
      await pg.waitForTimeout(25);
      if (errs.length > lastErr) { console.log('ERREUR après', log.slice(-6).join(' > '), ':', errs.slice(lastErr).join(' | ')); lastErr = errs.length; }
    } catch (e) { /* élément disparu entre-temps : normal */ }
  }
  const counts = {}; log.forEach((a) => { counts[a] = (counts[a] || 0) + 1; });
  console.log(`${W}x${H} ${LANG} graine ${SEED} : ${log.length} appuis, ${Object.keys(counts).length} actions différentes, ${errs.length} erreurs`);
  await b.close();
})();
