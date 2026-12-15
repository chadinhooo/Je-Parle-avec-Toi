// v4.9.2 : code facultatif dès le premier lancement, « Code oublié ? », création d'un code plus tard.
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const hold = async (p, sel) => { const bb = await (await p.$(sel)).boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(1800); await p.mouse.up(); await p.waitForTimeout(250); };
async function onb(b, withPin, lang) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' })).newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8765/ensemble/'); await p.waitForTimeout(250);
  if (lang) await p.click(`[data-do=lang][data-v="${lang}"]`);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Léa'); await p.click('label:has(input[name=lvl][value="2"])'); await p.click('button[type=submit]');
  if (withPin) { await p.fill('input[name=a]', '1234'); await p.fill('input[name=b]', '1234'); await p.click('button[type=submit]'); }
  else { const txt = await p.evaluate(() => document.querySelector('.onb').innerText); ok(/Continuer sans code/.test(txt) || /Continue without a code/.test(txt), 'premier lancement : bouton « Continuer sans code » proposé'); await p.click('[data-do=nopin]'); }
  await p.waitForTimeout(600); return { p, errs };
}
(async () => {
  const b = await chromium.launch();
  /* 1. Sans code dès le départ */
  let { p, errs } = await onb(b, false);
  ok(await p.evaluate(() => !S.pin && S.pinOff === true && U.layer == null), 'sans code : appli prête, aucun code enregistré');
  await p.click('#who'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => U.layer !== 'parent'), 'sans code : appui court sans effet');
  await hold(p, '#who');
  ok(await p.evaluate(() => U.layer === 'parent') && !(await p.$('.pin-keys')), 'sans code : appui long → réglages, sans clavier');
  await p.evaluate(() => { U.psec = 'security'; renderParent(); });
  let txt = await p.evaluate(() => document.querySelector('.p-body').innerText);
  ok(/Créer un code/.test(txt) && !/Code actuel/.test(txt), 'Sécurité : « Créer un code », sans « Code actuel »');
  await p.click('label:has(input[name=pinOff][value="0"])'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => S.pinOff === true) && /Créez d’abord un code/.test(await p.evaluate(() => document.getElementById('toast').textContent)), '« Oui » sans code : refusé avec explication');
  await p.fill('form[data-form=pin] input[name=a]', '4321'); await p.fill('form[data-form=pin] input[name=b]', '4321'); await p.click('form[data-form=pin] button[type=submit]'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => !!S.pin && S.pinOff === false && document.querySelector('input[name=pinOff][value="0"]').checked), 'code créé : enregistré et demandé à nouveau');
  await p.evaluate(() => { closeLayer(); U.unlockUntil = 0; }); await hold(p, '#who');
  ok(!!(await p.$('.pin-keys')), 'après création : l’appui long demande le code');
  ok(!errs.length, 'parcours sans code : aucune erreur console', errs);
  /* 2. Code oublié */
  ({ p, errs } = await onb(b, true));
  await hold(p, '#who');
  ok(!!(await p.$('[data-act=pinForgot]')), 'clavier du code : lien « Code oublié ? »');
  await p.click('[data-act=pinForgot]'); await p.waitForTimeout(200);
  txt = await p.evaluate(() => document.querySelector('.l-pin').innerText);
  const n = await p.evaluate(() => gateN), words = await p.evaluate(() => document.querySelector('.l-pin b').textContent);
  ok(/écrivez ce nombre en chiffres/.test(txt) && !txt.includes(String(n)), 'vérification adulte : nombre écrit en lettres, jamais en chiffres', words);
  await p.fill('input[name=x]', String(n === 99 ? 98 : n + 1)); await p.click('form[data-form=pinGate] button[type=submit]'); await p.waitForTimeout(200);
  ok(/pas le bon nombre/.test(await p.evaluate(() => document.querySelector('.l-pin').innerText)) && (await p.evaluate(() => U.layer)) === 'pin', 'mauvais nombre : refusé, nouveau nombre proposé');
  const n2 = await p.evaluate(() => gateN);
  await p.fill('input[name=x]', String(n2)); await p.click('form[data-form=pinGate] button[type=submit]'); await p.waitForTimeout(200);
  ok(!!(await p.$('form[data-form=pinReset]')) && /Rien d’autre n’est effacé/.test(await p.evaluate(() => document.querySelector('.l-pin').innerText)), 'bon nombre : choix d’un nouveau code');
  await p.fill('input[name=a]', '1111'); await p.fill('input[name=b]', '2222'); await p.click('form[data-form=pinReset] button[type=submit]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => U.layer === 'pin' && S.pin === hashPin('1234')), 'deux codes différents : refusé, ancien code inchangé');
  await p.fill('input[name=a]', '5678'); await p.fill('input[name=b]', '5678'); await p.click('form[data-form=pinReset] button[type=submit]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => U.layer === 'parent' && S.pin === hashPin('5678') && S.profiles[0].name === 'Léa'), 'nouveau code enregistré, réglages ouverts, données gardées');
  await p.evaluate(() => { closeLayer(); U.unlockUntil = 0; }); await hold(p, '#who');
  for (const k of '1234') await p.click(`[data-act=pinKey][data-k="${k}"]`); await p.waitForTimeout(200);
  ok(await p.evaluate(() => U.layer === 'pin'), 'ancien code refusé');
  for (const k of '5678') await p.click(`[data-act=pinKey][data-k="${k}"]`); await p.waitForTimeout(200);
  ok(await p.evaluate(() => U.layer === 'parent'), 'nouveau code accepté');
  /* 3. Trois erreurs → attente */
  await p.evaluate(() => { closeLayer(); U.unlockUntil = 0; }); await hold(p, '#who'); await p.click('[data-act=pinForgot]');
  for (let i = 0; i < 3; i++) { const g = await p.evaluate(() => gateN); await p.fill('input[name=x]', String(g === 99 ? 98 : g + 1)); await p.click('form[data-form=pinGate] button[type=submit]'); await p.waitForTimeout(150); }
  const g = await p.evaluate(() => gateN); await p.fill('input[name=x]', String(g)); await p.click('form[data-form=pinGate] button[type=submit]'); await p.waitForTimeout(150);
  ok(!(await p.$('form[data-form=pinReset]')) && /30 secondes/.test(await p.evaluate(() => document.querySelector('.l-pin').innerText)), '3 erreurs : 30 secondes d’attente, même avec le bon nombre');
  ok(!errs.length, 'code oublié : aucune erreur console', errs);
  /* 4. Anglais */
  ({ p, errs } = await onb(b, true, 'en-US'));
  await hold(p, '#who'); await p.click('[data-act=pinForgot]'); await p.waitForTimeout(150);
  txt = await p.evaluate(() => document.querySelector('.l-pin').innerText);
  ok(/type this number in digits: [a-z]+(-[a-z]+)?/.test(txt), 'anglais : nombre en lettres', txt.split('\n').find((l) => /digits/.test(l)));
  ok(!errs.length, 'anglais : aucune erreur console', errs);
  await b.close();
})();
