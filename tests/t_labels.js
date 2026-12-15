/* Aucun mot coupé dans les cases : tous les dossiers, toutes les pages, 4 écrans, étapes 2, 3 et 5 */
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const res = [];
  for (const [w, h] of [[1024, 768], [390, 844], [768, 1024], [1440, 900]]) for (const lv of ['2', '3', '5']) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, locale: 'fr-FR' })).newPage();
    await p.goto('http://localhost:8765/ensemble/'); await p.waitForTimeout(200); await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Léa'); await p.click(`label:has(input[name=lvl][value="${lv}"])`); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(300);
    const r = await p.evaluate(async () => { const out = []; const cats = CATS.map((c) => c.id);
      for (const c of cats) { U.cat = c; for (let pg = 0; pg < 6; pg++) { U.page[c] = pg; render(); await new Promise((r) => setTimeout(r, 20)); document.querySelectorAll('#main .cell .lbl').forEach((e) => { if (e.offsetParent && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2)) out.push([e.textContent, e.clientWidth - e.scrollWidth, e.style.fontSize || getComputedStyle(e).fontSize]); }); } }
      return out; });
    r.sort((a, b) => a[1] - b[1]); res.push(`${w} L${lv}: ${r.length} coupés ` + r.slice(0, 4).map((x) => `${x[0]}(${x[1]}px,${x[2]})`).join(' '));
    await p.context().close(); }
  console.log(res.join('\n')); if (res.some((x) => !/: 0 coupés/.test(x))) { console.log('ÉCHEC mots coupés'); process.exitCode = 1; } await b.close(); })();
