// Règle de sécurité (CSP) : l'appli marche normalement, et un script injecté est bloqué.
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' })).newPage();
  const errs = [], viol = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') (/Content Security Policy/.test(m.text()) ? viol : errs).push(m.text().slice(0, 160)); });
  await p.goto('http://localhost:8765/ensemble/'); await p.waitForTimeout(300);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Léa'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]');
  await p.fill('input[name=a]', '1234'); await p.fill('input[name=b]', '1234'); await p.click('button[type=submit]'); await p.waitForTimeout(600);
  for (const tab of ['learn', 'body', 'feel', 'day', 'talk']) { const t = await p.$(`[data-act=tab][data-tab=${tab}], [data-tab=${tab}]`); if (t) { await t.click(); await p.waitForTimeout(250); } }
  ok(viol.length === 0 && errs.length === 0, 'appli normale : aucune violation, aucune erreur ' + JSON.stringify(viol.concat(errs)));
  const r = await p.evaluate(async () => {
    const s = document.createElement('script'); s.textContent = 'window.__inj = 1'; document.body.appendChild(s);
    const d = document.createElement('div'); d.innerHTML = '<img src="data:x" onerror="window.__inj2 = 1">'; document.body.appendChild(d);
    let net = 'ok'; try { await fetch('https://example.com/'); } catch (e) { net = 'bloqué'; }
    await new Promise((res) => setTimeout(res, 300));
    return { inj: window.__inj, inj2: window.__inj2, net, sync: typeof say === 'function' };
  });
  ok(r.inj === undefined, 'script ajouté dans la page : bloqué');
  ok(r.inj2 === undefined, 'attribut onerror injecté : bloqué');
  ok(r.net === 'bloqué', 'envoi vers un site non autorisé : bloqué');
  ok(viol.length >= 2, 'les blocages sont signalés par le navigateur (' + viol.length + ')');
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exit(1); });
