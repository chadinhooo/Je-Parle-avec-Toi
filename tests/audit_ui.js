const { chromium } = require('playwright');
const VPS = [[390, 614], [375, 560], [390, 844], [844, 390], [1024, 768]];
const CHECK = () => {
  const vw = innerWidth, out = [];
  const clipAnc = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const cs = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(cs.overflowX) && p.getBoundingClientRect().right <= vw + 1) return true; } return false; };
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && r.bottom > 0 && r.top < innerHeight * 3; };
  const name = (el) => (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ').filter(Boolean).slice(0, 2).join('.') : el.tagName) + ' «' + (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24) + '»';
  document.querySelectorAll('#app *, #layer *').forEach((el) => {
    if (!vis(el)) return;
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1 && !clipAnc(el)) out.push('DÉBORDE ' + name(el) + ' (' + Math.round(r.right - vw) + 'px)');
  });
  document.querySelectorAll('.lbl, .tab-l, .btn > span, .chip, .p-row .grow, .qq .grow, .said span, .board-title span, .crumb span, .seg button, .seg label').forEach((el) => {
    if (!vis(el)) return;
    if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2) out.push('COUPÉ ' + name(el));
  });
  document.querySelectorAll('button, [data-act], label.btn, input, select').forEach((el) => {
    if (!vis(el) || el.closest('.toks') || el.matches('g, g *, svg *, input[type=radio], input[type=checkbox], input[hidden], [hidden]')) return;
    const r = el.getBoundingClientRect();
    if (r.width < 40 || r.height < 40) out.push('PETIT ' + name(el) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
  });
  return [...new Set(out)];
};
(async () => {
  const b = await chromium.launch(); const all = {}; const errs = [];
  for (const [w, h] of VPS) {
    const pg = await (await b.newContext({ viewport: { width: w, height: h }, locale: 'fr-FR', colorScheme: w === 390 && h === 614 ? 'dark' : 'light' })).newPage();
    pg.on('pageerror', (e) => errs.push(`${w}x${h} ${e.message}`));
    await pg.goto('http://localhost:8765/ensemble/'); await pg.waitForTimeout(250);
    await pg.click('[data-do="next"]'); await pg.fill('input[name=name]', 'Marie-Charlotte'); await pg.click('label:has(input[name=lvl][value="5"])'); await pg.click('button[type=submit]');
    await pg.fill('input[name=a]', '1234'); await pg.fill('input[name=b]', '1234'); await pg.click('button[type=submit]'); await pg.waitForTimeout(2900);
    const st = async (n, fn) => { try { if (fn) await fn(); await pg.waitForTimeout(120); const r = await pg.evaluate(CHECK); r.forEach((x) => { (all[x] = all[x] || new Set()).add(n + '@' + w + 'x' + h); }); } catch (e) { errs.push(`${n} ${w}x${h}: ${e.message.split('\n')[0]}`); } };
    const act = (s) => pg.click(s);
    await st('accueil');
    await st('dossier-manger', () => act('[data-act=folder][data-id=food]'));
    await st('phrase', async () => { await act('[data-act=folder][data-id=home]'); await act('[data-act=folder][data-id=start]'); await pg.evaluate(() => { tapStarter('youcan'); tapWord('aider'); }); });
    await st('discuter', async () => { await act('[data-act=folder][data-id=home]'); await act('[data-act=folder][data-id=talk]'); });
    await st('mes-phrases', async () => { await act('[data-act=folder][data-id=home]'); await act('[data-act=folder][data-id=saved]'); });
    await st('recherche', async () => { await act('[data-act=folder][data-id=home]'); await act('[data-act=search]'); await pg.fill('#findIn', 'ma'); });
    await st('corps', async () => { await pg.keyboard.press('Escape'); await act('[data-act=tab][data-tab=body]'); await act('g.zone[data-zone=ventre]'); });
    await st('symptomes', () => act('[data-act=bseg][data-seg=sym]'));
    await st('emotions', async () => { await act('[data-act=tab][data-tab=feel]'); await act('[data-act=emo][data-id=content]'); });
    await st('besoins', () => act('[data-act=fseg][data-seg=need]'));
    await st('journee', () => act('[data-act=tab][data-tab=day]'));
    await st('minuteur', () => act('[data-act=timer]'));
    await st('questions', async () => { await pg.keyboard.press('Escape'); await pg.evaluate(() => { P().tabs = ['talk', 'learn', 'body', 'feel', 'ask']; render(); }); await act('[data-act=tab][data-tab=ask]'); });
    await st('question-posee', async () => { await act('[data-act=askQuick][data-id=qq_go]'); });
    await st('reponse', () => act('[data-act=answer][data-id=parc]'));
    await st('ecrire', async () => { await act('[data-act=askBack]'); });
    await st('apprendre', async () => { await act('[data-act=tab][data-tab=learn]'); });
    for (const [lv, sk] of [[1, 'see'], [1, 'pairs'], [1, 'find'], [2, 'who'], [2, 'link'], [2, 'basket'], [2, 'two'], [3, 'order'], [3, 'pron'], [3, 'verb'], [3, 'guided'], [4, 'enrich'], [4, 'gap'], [4, 'connect'], [4, 'change'], [5, 'describe'], [5, 'fix'], [5, 'tell'], [5, 'say2']]) await st('app-' + sk, async () => { await pg.evaluate(([l, k]) => { learnFill(P()); P().learn.set.lvl = l; U.L = null; lStart(k); if (k === 'fix') { const x = lCur(); if (x) { x.step = 1; render(); } } }, [lv, sk]); });
    await st('app-accueil5', async () => { await pg.evaluate(() => { U.L = null; P().learn.set.lvl = 5; render(); }); });
    await st('app-fin', async () => { await pg.evaluate(() => { lStart('order'); U.L.res.push({ sk: 'see', key: 'w:pomme', res: 2, id: 'pomme' }); U.L.learned = ['pomme']; U.L.said = ['Le garçon mange une pomme']; lFinish(); }); });
    await st('app-livre', async () => { await act('[data-act=lhomeL]'); await act('[data-act=lbook]'); });
    await st('app-retour', async () => { await act('[data-act=lhomeL]'); await act('[data-act=tab][data-tab=talk]'); });
    await st('parents', async () => { const bx = await (await pg.$('#who')).boundingBox(); await pg.mouse.move(bx.x + 20, bx.y + 20); await pg.mouse.down(); await pg.waitForTimeout(1700); await pg.mouse.up(); await pg.waitForTimeout(100); for (const k of '1234') await act(`[data-act=pinKey][data-k="${k}"]`); });
    for (const sec of ['kids', 'learn', 'words', 'voice', 'report', 'lang', 'security', 'backup']) await st('p-' + sec, async () => { if (!(await pg.$(`.p-row[data-k=${sec}]`))) await act('[data-act=psec][data-k=""]'); await act(`.p-row[data-k=${sec}]`); });
    await st('p-about', async () => { if (!(await pg.$('.p-row[data-k=about]'))) await act('[data-act=psec][data-k=""]'); await pg.evaluate(() => logErr(new Error('essai du journal'))); await act('.p-row[data-k=about]'); await pg.evaluate(() => { document.querySelector('.err-log').open = true; }); });
    await st('p-profil', async () => { if (!(await pg.$('.p-row[data-k=kids]'))) await act('[data-act=psec][data-k=""]'); await act('.p-row[data-k=kids]'); await act('[data-act=pedit]'); });
    await st('modif-accueil', async () => { await act('.p-head [data-act=closeLayer]'); await act('[data-act=tab][data-tab=talk]'); const bx = await (await pg.$('.pen')).boundingBox(); await pg.mouse.move(bx.x + 10, bx.y + 10); await pg.mouse.down(); await pg.waitForTimeout(1700); await pg.mouse.up(); await pg.waitForTimeout(150); });
    await st('modif-mot', async () => { await act('[data-act=folder][data-id=food]'); await act('[data-act=folderOpen]'); await act('[data-act=word][data-id=eau]'); });
    await pg.context().close();
  }
  const keys = Object.keys(all).sort();
  console.log(keys.length + ' problèmes distincts');
  keys.forEach((k) => console.log(k, '←', [...all[k]].slice(0, 4).join(', ') + (all[k].size > 4 ? ' …+' + (all[k].size - 4) : '')));
  console.log('ERREURS:', errs.length ? errs.join('\n') : 'aucune'); await b.close();
})();
