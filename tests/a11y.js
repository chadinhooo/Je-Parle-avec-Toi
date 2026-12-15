const { chromium } = require('playwright');
const DARK = process.argv[2] === 'dark', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844);
const AUDIT = () => {
  const out = [];
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const a = m[1].split(',').map((x) => parseFloat(x)); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const bgOf = (el) => { const stack = []; for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); const c = parse(cs.backgroundColor); if (c && c.a > 0) { stack.push(c); if (c.a >= 1) break; } if (cs.backgroundImage !== 'none' && !/gradient/.test(cs.backgroundImage)) return null; } let b = { r: 255, g: 255, b: 255, a: 1 }; if (stack.length && stack[stack.length - 1].a >= 1) b = stack.pop(); while (stack.length) b = blend(stack.pop(), b); return b; };
  const opac = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
  const name = (el) => (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ').filter(Boolean).slice(0, 2).join('.') : el.tagName) + ' «' + (el.textContent || '').trim().slice(0, 18) + '»';
  document.querySelectorAll('#app *, #layer *').forEach((el) => {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight * 2) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') return;
    if (el.dataset && el.dataset.act && !el.closest('[disabled]')) { const tag = el.tagName; if (!['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA', 'LABEL'].includes(tag) && el.getAttribute('tabindex') === null) out.push('CLAVIER ' + tag + '[' + el.dataset.act + '] ' + name(el)); }
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!own) return;
    const o = opac(el); if (o < 0.6) { if (!el.closest('[disabled],.off,.done')) out.push('ESTOMPÉ ' + o.toFixed(2) + ' ' + name(el)); return; }
    const fg = parse(cs.color), bg = bgOf(el); if (!fg || !bg) return;
    const f = blend(fg, bg), L1 = lum(f), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const fs = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700, large = fs >= 24 || (bold && fs >= 18.66);
    if (ratio < (large ? 3 : 4.5) && !el.closest('[disabled]')) out.push('CONTRASTE ' + ratio.toFixed(2) + ' ' + fs + 'px ' + name(el));
    if (fs < 12) out.push('PETIT-TEXTE ' + fs + 'px ' + name(el));
  });
  return [...new Set(out)];
};
(async () => {
  const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: W, height: H }, locale: 'fr-FR', colorScheme: DARK ? 'dark' : 'light' })).newPage();
  pg.setDefaultTimeout(8000); const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto('http://localhost:8765/ensemble/'); await pg.waitForTimeout(300);
  const all = {}; const st = async (n, fn) => { try { if (fn) await pg.evaluate(fn); await pg.waitForTimeout(200); (await pg.evaluate(AUDIT)).forEach((x) => { (all[x] = all[x] || []).push(n); }); } catch (e) { errs.push(n + ': ' + e.message.split('\n')[0]); } };
  await st('onb1'); await pg.click('[data-do=next]'); await st('onb2');
  await pg.fill('input[name=name]', 'Léa'); await pg.click('label:has(input[name=lvl][value="3"])'); await pg.click('button[type=submit]'); await st('onb3');
  await pg.fill('input[name=a]', '1234'); await pg.fill('input[name=b]', '1234'); await pg.click('button[type=submit]'); await pg.waitForTimeout(2900);
  const S = [['accueil', () => { U.tab = 'talk'; U.cat = 'home'; render(); }], ['phrase', () => { U.cat = 'food'; render(); tapStarter('want'); tapWord('pomme'); }],
    ['corps', () => { U.tab = 'body'; render(); }], ['corps-zone', () => { document.querySelector('[data-act=zone]').dispatchEvent(new MouseEvent('click', { bubbles: true })); }],
    ['emotions', () => { U.tab = 'feel'; render(); }], ['journee', () => { U.tab = 'day'; render(); }], ['apprendre', () => { U.tab = 'learn'; U.L = null; render(); }],
    ['l-see', () => { learnFill(P()); P().learn.set.lvl = 1; U.L = null; lStart('see'); }], ['l-order', () => { P().learn.set.lvl = 3; U.L = null; lStart('order'); }], ['l-describe', () => { P().learn.set.lvl = 5; U.L = null; lStart('describe'); }],
    ['l-fin', () => { U.L = null; lStart('see'); U.L.res.push({ sk: 'see', key: 'w:pomme', res: 2, id: 'pomme' }); lFinish(); }], ['questions', () => { U.L = null; P().tabs = ['talk', 'learn', 'body', 'feel', 'ask']; U.tab = 'ask'; render(); }],
    ['parent', () => { openParent(); }]];
  for (const [n, f] of S) await st(n, f);
  for (const s of ['kids', 'learn', 'words', 'day', 'voice', 'report', 'security', 'lang', 'account', 'backup', 'about']) await st('p-' + s, new Function(`U.psec='${s}';renderParent();`));
  const keys = Object.keys(all).sort(); keys.forEach((k) => console.log(k, '←', [...new Set(all[k])].slice(0, 4).join(',')));
  console.log('TOTAL', keys.length, 'ERREURS:', errs.join(' | ') || 'aucune');
  await b.close();
})();
