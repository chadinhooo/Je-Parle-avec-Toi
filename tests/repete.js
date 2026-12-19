/* Tests répétés, pour chasser les bogues rares : node tests/repete.js [tours]
   À chaque tour, de NOUVELLES graines tirées au hasard (affichées, pour pouvoir rejouer un échec) :
   - 30 000 phrases au hasard (3 langues × 3 aides) ;
   - l'enfant simulé (5 profils) ;
   - des appuis au hasard sur téléphone, tablette et ordinateur ;
   - les parcours 4.14 à 4.17 relancés (un test qui passe une fois et échoue la suivante est signalé).
   Rejouer un échec : node tests/t_fuzz_grammar.js <graine> 3000, ou node tests/t_fuzz_ui.js <graine> 14 (serveur lancé). */
const { spawn, spawnSync } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const RACINE = path.join(__dirname, '..'), SORTIE = path.join(__dirname, 'sortie');
fs.mkdirSync(SORTIE, { recursive: true });
const TOURS = Math.max(1, +(process.argv[2] || 2));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css' };
const graine = () => String(1 + Math.floor(Math.random() * 2e9));

function echec(code, out) {
  if (code !== 0) return 'code de sortie ' + code;
  if (/^ÉCHEC/m.test(out)) return 'vérification en échec';
  const mk = out.match(/, (\d+) erreurs\s*$/m);
  if (mk && +mk[1] > 0) return mk[1] + ' erreurs pendant les appuis au hasard';
  return '';
}
const lance = (f, args) => new Promise((ok) => {
  const p = spawn(process.execPath, [path.join(__dirname, f), ...args], { cwd: SORTIE });
  let out = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
  p.on('close', (code) => ok({ code, out }));
});

const serveur = http.createServer((req, res) => {
  let f = path.join(RACINE, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(RACINE)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});

serveur.listen(8765, async () => {
  let ko = 0, n = 0;
  const note = (pb, nom, out) => {
    n++;
    console.log((pb ? 'ÉCHEC ' : 'OK    ') + nom + (pb ? ' : ' + pb : ''));
    if (pb) { ko++; console.log(out.split('\n').filter((l) => /ÉCHEC|Error|erreur/i.test(l)).slice(0, 10).map((l) => '      ' + l).join('\n')); }
  };
  for (let tour = 1; tour <= TOURS; tour++) {
    console.log(`\n— Tour ${tour} / ${TOURS} —`);
    for (let i = 0; i < 3; i++) {
      const sd = graine(), z = spawnSync(process.execPath, [path.join(__dirname, 't_fuzz_grammar.js'), sd, '3400'], { encoding: 'utf8' });
      const out = (z.stdout || '') + (z.stderr || '');
      note(echec(z.status, out), `Phrases au hasard, graine ${sd} : ${(out.trim().split('\n').pop() || '').replace(/^\S+\s+/, '')}`, out);
    }
    const su = graine();
    let r = await lance('t_fuzz_ui.js', [su, '12']); note(echec(r.code, r.out), `Enfant simulé, graine ${su}`, r.out);
    for (const [w, h, l] of [['390', '844', 'fr'], ['1024', '768', 'en-US'], ['844', '390', 'fr'], ['1440', '900', 'en-GB']]) {
      const sm = graine();
      r = await lance('monkey.js', [w, h, '250', sm, l]); note(echec(r.code, r.out), `Appuis au hasard ${w}×${h} ${l}, graine ${sm}`, r.out);
    }
    for (const t of ['t414.js', 't415.js', 't416.js', 't417.js', 't420.js', 't421.js']) { r = await lance(t, []); note(echec(r.code, r.out), `Parcours ${t} (tour ${tour})`, r.out); }
    { const g = graine(); r = await lance('t418.js', [g]); note(echec(r.code, r.out), `Micro et phrases au hasard t418 (graine ${g}, tour ${tour})`, r.out); }
  }
  console.log(ko ? `\n${ko} échec(s) sur ${n} essais.` : `\nTous les essais répétés sont passés (${n} essais, ${TOURS} tours).`);
  serveur.close(); process.exit(ko ? 1 : 0);
});
