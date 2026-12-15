/* Joue chaque activité de chaque étape comme un enfant (avec une erreur de temps en temps) */
const { chromium } = require('playwright');
const OUT = process.argv[2] || 's15', W = +(process.argv[3] || 390), H = +(process.argv[4] || 760), LANGC = process.argv[5] || 'fr';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const errs = [], res = [];
  const pg = await (await b.newContext({ viewport: { width: W, height: H }, locale: 'fr-FR', deviceScaleFactor: 2 })).newPage();
  pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await pg.goto('http://localhost:8765/ensemble/'); await pg.waitForTimeout(250);
  if (LANGC !== 'fr') await pg.click(`[data-do=lang][data-v=${LANGC}]`);
  await pg.click('[data-do="next"]'); await pg.fill('input[name=name]', 'Léa'); await pg.click('label:has(input[name=lvl][value="3"])'); await pg.click('button[type=submit]');
  await pg.fill('input[name=a]', '1234'); await pg.fill('input[name=b]', '1234'); await pg.click('button[type=submit]'); await pg.waitForTimeout(2900);
  await pg.evaluate(() => { window.CL = (act, key, val) => { const e = [...document.querySelectorAll(`[data-act=${act}]`)].find((x) => x.dataset[key] === String(val)); if (!e) throw new Error('pas trouvé ' + act + ' ' + key + '=' + val); e.click(); }; U.tab = 'learn'; render(); });
  const ev = (fn, a) => pg.evaluate(fn, a);
  async function solve(mistake) {
    const it = await ev(() => { const x = lCur(); return x && JSON.parse(JSON.stringify(Object.assign({}, x, { toks: x.toks && x.toks.map((t) => (t.t === 'st' ? 'st:' + t.id : t.w.id)), tiles: x.tiles && x.tiles.map((t) => (t.x.t === 'st' ? 'st:' + t.x.id : t.x.w.id)) }))); });
    if (!it) return null;
    const pick = (v) => ev(([v]) => CL('lpick', 'v', v), [v]);
    const wrongPick = async (right) => { const o = await ev(([r]) => { const e = [...document.querySelectorAll('[data-act=lpick]')].find((x) => x.dataset.v !== String(r)); if (e) { e.click(); return true; } return false; }, [right]); return o; };
    switch (it.sk) {
      case 'see': if (mistake) await wrongPick(it.id); await pick(it.id); break;
      case 'two': case 'pron': case 'verb': case 'gap': case 'connect': case 'change': case 'say2': if (mistake) await wrongPick(it.ans); await pick(it.ans); break;
      case 'who': { const r = it.byAct ? String(it.ans) : it.sc[it.ans].v; if (mistake) await wrongPick(r); await pick(r); break; }
      case 'pairs': case 'link': for (const a of it.a) { await ev(([a]) => CL('lpair', 'v', a), [a]); const bb = it.mode === 'word' ? a : it.pair[a]; await ev(([bb]) => { const e = [...document.querySelectorAll('[data-act=lpair][data-side=b]')].find((x) => x.dataset.v === bb); e.click(); }, [bb]); } break;
      case 'basket': for (let k = 0; k < it.q.length; k++) { const side = await ev(() => lCur().q[lCur().pos][1]); if (mistake && k === 0) await ev(([s]) => CL('lbk', 'v', 1 - s), [side]); await ev(([s]) => CL('lbk', 'v', s), [side]); } break;
      case 'order': case 'guided': for (let k = 0; k < it.toks.length; k++) { const i = await ev(() => { const x = lCur(); return x.tiles.findIndex((tl, j) => !(x.used || []).includes(j) && tokId(tl.x) === tokId(x.toks[x.pos])); }); await ev(([i]) => CL('ltile', 'i', i), [i]); } break;
      case 'enrich': for (let k = 0; k < it.steps.length; k++) { const r = await ev(() => { const x = lCur(); const s = x.steps[x.done.length]; return x.sc[s]; }); if (mistake && k === 0) await wrongPick(r); await pick(r); } break;
      case 'fix': await ev(([i]) => CL('lword2', 'i', i), [it.wi]); await pick(it.right); break;
      case 'describe': {
        const sc = it.sc, ids = [sc.s, sc.sa, sc.v, sc.m, sc.o, sc.oa, sc.l, sc.t].filter(Boolean).concat(sc.y ? ['parceque', sc.y] : []);
        if (mistake) { await ev(() => ACT.ladd({ dataset: { v: 'chat' } })); await ev(() => CL('lcheck', 'act', 'lcheck')).catch(() => ev(() => ACT.lcheck())); await ev(() => { const x = lCur(); x.toks = []; }); }
        for (const id of ids) await ev(([id]) => ACT.ladd({ dataset: { v: id } }), [id]);
        await ev(() => ACT.lcheck());
        break;
      }
      case 'tell': for (let k = 0; k < it.steps.length; k++) { const st = it.steps[k]; await ev(([k]) => CL('ltell', 'v', k), [k]); await ev(([s]) => { const e = [...document.querySelectorAll('[data-act=ltell][data-k=who]')].find((x) => x.dataset.v === s); e.click(); }, [it.s]); await ev(([v]) => { const e = [...document.querySelectorAll('[data-act=ltell][data-k=v]')].find((x) => x.dataset.v === v); e.click(); }, [st.v]); await ev(([c]) => { const e = [...document.querySelectorAll('[data-act=ltell][data-k=x]')].find((x) => x.dataset.v === c); e.click(); }, [st.c]); } break;
      case 'find': { await ev(([c]) => CL('lfolder', 'id', c), [it.cat]); const n = await ev(() => Math.floor(catIds(lCur().cat).indexOf(lCur().id) / (gridSide() * gridSide()))); for (let k = 0; k < n; k++) await ev(() => CL('lpage', 'd', 1)); await ev(([v]) => CL('lword', 'v', v), [it.id]); break; }
    }
    await pg.waitForTimeout(120);
    const done = await ev(() => !!(U.L.lock || U.L.done));
    return { sk: it.sk, done };
  }
  const examples = {};
  for (const lv of [1, 2, 3, 4, 5]) {
    await ev(([l]) => { P().learn = P().learn || {}; learnFill(P()); P().learn.set.lvl = l; U.L = null; render(); }, [lv]);
    await pg.screenshot({ path: `${OUT}/L${lv}-accueil.png` });
    const acts = await ev(() => [...document.querySelectorAll('.l-act')].map((e) => e.dataset.sk));
    res.push(`Étape ${lv} (${await ev(() => t('lvl' + LLV()))}) : activités ${acts.join(', ')}`);
    for (const sk of acts) {
      await ev(([s]) => { U.L = null; lStart(s); }, [sk]); await pg.waitForTimeout(150);
      await pg.screenshot({ path: `${OUT}/L${lv}-${sk}.png` });
      const prompt = await ev(() => (document.querySelector('.l-q b') || {}).textContent);
      let ok = 0, n = 0;
      for (let k = 0; k < 3; k++) { const r = await solve(k === 1); if (!r) break; n++; if (r.done) ok++; await ev(() => { clearTimeout(U.lNextT); if (U.L && !U.L.done) lNext(); }); }
      const said = await ev(() => (U.L && U.L.said) || []);
      examples[sk] = { prompt, said: said.slice(0, 2) };
      res.push(`   ${sk.padEnd(9)} ${ok}/${n} réussis · consigne « ${prompt} »${said.length ? ' · ex. « ' + said[0] + ' »' : ''}`);
      await ev(() => { if (U.L && !U.L.done) ACT.lstop(); U.L = null; });
    }
  }
  res.push('ERREURS: ' + (errs.length ? errs.slice(0, 8).join(' | ') : 'aucune'));
  console.log(res.join('\n'));
  require('fs').writeFileSync(`${OUT}/exemples.json`, JSON.stringify(examples, null, 1));
  await b.close();
})();
