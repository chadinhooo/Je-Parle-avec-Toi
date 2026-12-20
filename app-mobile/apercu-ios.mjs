/* Pour les captures d'écran du simulateur iPhone / iPad (GitHub uniquement, jamais dans l'appli publiée) :
   ajoute à www/index.html un petit script qui crée un profil de démonstration (Léa, étape 3)
   puis fait défiler quelques écrans, un toutes les 6 secondes, pendant que GitHub prend les captures. */
import { readFileSync, writeFileSync } from 'node:fs';
const f = 'www/index.html';
const tour = `<script>
(function () {
  var K = 'ensemble-state-v1';
  /* faux store de démo : abonnement actif pour les captures (l'offre est montrée à la fin) */
  if (!localStorage.getItem('jpat-fakestore')) localStorage.setItem('jpat-fakestore', JSON.stringify({ sub: true, trialUsed: true, trial: true }));
  if (!localStorage.getItem(K)) {
    localStorage.setItem(K, JSON.stringify({ v: 1, pin: null, pinOff: true, theme: 'auto', cur: 'demo', log: [],
      profiles: [{ id: 'demo', name: 'Léa', g: 'f', who: 'child', lang: 'fr', lvl: 3, lvV: 2, grid: 16, tabs: ['talk', 'learn', 'body', 'feel', 'day'] }] }));
  }
  var steps = [
    function () { U.cat = 'home'; U.tab = 'talk'; render(); },
    function () { U.cat = 'food'; render(); tapWord('eau'); },
    function () { U.tab = 'learn'; render(); },
    function () { U.tab = 'feel'; render(); },
    function () { U.tab = 'talk'; U.cat = 'home'; render(); openSheet(appearanceSheet); },
    function () { closeLayer(); setTimeout(openParent, 600); },
    function () { closeLayer(); var f = JSON.parse(localStorage.getItem('jpat-fakestore') || '{}'); f.sub = false; localStorage.setItem('jpat-fakestore', JSON.stringify(f)); payCheck(); },
  ];
  window.addEventListener('load', function () {
    steps.forEach(function (s, i) { setTimeout(function () { try { s(); } catch (e) { console.log(e); } }, 8000 + i * 6000); });
  });
})();
</script>`;
writeFileSync(f, readFileSync(f, 'utf8').replace('</body>', tour + '\n</body>'));
console.log('Visite de démonstration ajoutée (captures iOS)');
