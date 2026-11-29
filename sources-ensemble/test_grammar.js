/* Test du moteur de grammaire : node sources-ensemble/test_grammar.js */
const D = require('./words.js');
Object.assign(global, D);
const G = require('./grammar.js');
const byId = (id) => D.WORDS.find((w) => w.id === id) || (() => { throw new Error('mot inconnu ' + id); })();
const tok = (s) => s.split(' ').map((x) => (x[0] === '@' ? { t: 'st', id: x.slice(1) } : x === '+' ? { t: 'more' } : x === 'AIDE' ? { t: 'w', w: AIDE } : { t: 'w', w: byId(x) }));
const AIDE = { id: 'aide', k: 'thing', fr: D.CORE[3].fr.noun, en: D.CORE[3].en.noun };

const cases = [
  ['fr', 'f', '@want eau', "Je veux de l'eau."],
  ['fr', 'f', '@am content', 'Je suis contente.'],
  ['fr', 'm', '@am content', 'Je suis content.'],
  ['fr', 'f', '@notwant soupe', 'Je ne veux pas de soupe.'],
  ['fr', 'f', "maman @need AIDE", "Maman, j'ai besoin d'aide."],
  ['fr', 'f', '@want pain', 'Je veux du pain.'],
  ['fr', 'f', '@want pates', 'Je veux des pâtes.'],
  ['fr', 'f', '@want pomme', 'Je veux une pomme.'],
  ['fr', 'f', '@want eau pain', "Je veux de l'eau et du pain."],
  ['fr', 'f', '@want + eau', "Je veux encore de l'eau."],
  ['fr', 'f', '@want parc', 'Je veux aller au parc.'],
  ['fr', 'f', '@notwant ecole', "Je ne veux pas aller à l'école."],
  ['fr', 'f', '@want jouer', 'Je veux jouer.'],
  ['fr', 'f', '@want reposer', 'Je veux me reposer.'],
  ['fr', 'f', '@need toilettes', "J'ai besoin d'aller aux toilettes."],
  ['fr', 'f', '@like chocolat', "J'aime le chocolat."],
  ['fr', 'f', '@like pomme', "J'aime les pommes."],
  ['fr', 'f', '@dislike eau', "Je n'aime pas l'eau."],
  ['fr', 'f', '@like dehors', "J'aime être dehors."],
  ['fr', 'f', '@where maman', 'Où est Maman ?'],
  ['fr', 'f', '@where doudou', 'Où est mon doudou ?'],
  ['fr', 'f', '@where chaussures', 'Où sont mes chaussures ?'],
  ['fr', 'f', '@can tablette', 'Je peux avoir la tablette ?'],
  ['fr', 'f', '@can jouer', 'Je peux jouer ?'],
  ['fr', 'f', '@can parc', 'Je peux aller au parc ?'],
  ['fr', 'f', '@am faim', "J'ai faim."],
  ['fr', 'f', '@am fatigue faim', "Je suis fatiguée et j'ai faim."],
  ['fr', 'f', '@am maison', 'Je suis à la maison.'],
  ['fr', 'f', '@itis bon', "C'est bon."],
  ['fr', 'f', '@itis doudou', "C'est mon doudou."],
  ['fr', 'f', '@want lait chaud', 'Je veux du lait chaud.'],
  ['fr', 'f', '@want soupe chaud', 'Je veux de la soupe chaude.'],
  ['fr', 'f', '@want gateau grand', 'Je veux du grand gâteau.'],
  ['fr', 'f', '@need soeur', "J'ai besoin de ma sœur."],
  ['fr', 'f', '@want chambre', 'Je veux aller dans ma chambre.'],
  ['fr', 'f', 'merci maman', 'Merci Maman.'],
  ['fr', 'f', 'papa @want calin', 'Papa, je veux faire un câlin.'],
  ['fr', 'f', '@want eau @dislike soupe', "Je veux de l'eau. Je n'aime pas la soupe."],
  ['fr', 'f', '@notwant oeuf', "Je ne veux pas d'œuf."],
  ['fr', 'f', '@need mouchoir', "J'ai besoin d'un mouchoir."],
  ['fr', 'f', 'maman', 'Maman !'],
  ['fr', 'f', 'AUTO eau', "Je veux de l'eau."],
  ['fr', 'f', 'AUTO triste', 'Je suis triste.'],
  ['en-US', 'f', '@want eau', 'I want some water.'],
  ['en-US', 'f', '@want pomme', 'I want an apple.'],
  ['en-US', 'f', '@notwant soupe', "I don't want any soup."],
  ['en-US', 'f', 'maman @need AIDE', 'Mom, I need help.'],
  ['en-GB', 'f', 'maman @need AIDE', 'Mum, I need help.'],
  ['en-US', 'f', '@like pomme', 'I like apples.'],
  ['en-US', 'f', '@want parc', 'I want to go to the park.'],
  ['en-US', 'f', '@want maison', 'I want to go home.'],
  ['en-US', 'f', '@want ecole', 'I want to go to school.'],
  ['en-US', 'f', '@am content', "I'm happy."],
  ['en-US', 'f', '@am faim', "I'm hungry."],
  ['en-US', 'f', '@where chaussures', 'Where are my shoes?'],
  ['en-US', 'f', '@where maman', 'Where is Mom?'],
  ['en-US', 'f', '@can jouer', 'Can I play?'],
  ['en-US', 'f', '@can gateau', 'Can I have some cake?'],
  ['en-US', 'f', '@want + eau', 'I want more water.'],
  ['en-US', 'f', '@want + pomme', 'I want another apple.'],
  ['en-US', 'f', '@want jouer', 'I want to play.'],
  ['en-US', 'f', '@want lait chaud', 'I want some hot milk.'],
  ['en-GB', 'f', '@want frites', 'I want some chips.'],
  ['en-US', 'f', 'merci maman', 'Thank you Mom.'],
  ['en-US', 'f', '@need toilettes', 'I need to go to the bathroom.'],
  ['en-GB', 'f', '@need toilettes', 'I need to go to the toilet.']
];
let ok = 0;
for (const [lang, g, src, want] of cases) {
  const auto = src.startsWith('AUTO ');
  const got = G.compose(tok(auto ? src.slice(5) : src), lang, { g, auto });
  if (got === want) ok++; else console.log('ÉCHEC', lang, src, '→', JSON.stringify(got), 'attendu', JSON.stringify(want));
}
const extra = [
  [G.pain('ventre', 2, null, 'fr'), 'J\'ai mal au ventre.'],
  [G.pain('tete', 3, 'tape', 'fr'), 'J\'ai très mal à la tête. Ça tape.'],
  [G.pain('oreille', 1, null, 'fr'), "J'ai un peu mal à l'oreille."],
  [G.pain('dents', 2, null, 'fr'), 'J\'ai mal aux dents.'],
  [G.pain('dents', 3, null, 'en-US'), 'My teeth hurt a lot.'],
  [G.pain('ventre', 1, 'brule', 'en-US'), 'My tummy hurts a little. It burns.'],
  [G.feeling(byId('triste'), 3, 'fr', 'f'), 'Je suis très triste.'],
  [G.feeling(byId('peur'), 1, 'fr', 'f'), "J'ai un peu peur."],
  [G.feeling(byId('fatigue'), 2, 'fr', 'f'), 'Je suis fatiguée.'],
  [G.feeling(byId('inquiet'), 2, 'fr', 'f'), 'Je suis inquiète.'],
  [G.feeling(byId('peur'), 3, 'en-US', 'f'), "I'm very scared."]
];
extra.forEach(([got, want]) => { if (got === want) ok++; else console.log('ÉCHEC', JSON.stringify(got), 'attendu', JSON.stringify(want)); });
const total = cases.length + extra.length;
console.log(ok + '/' + total + ' phrases correctes');
process.exit(ok === total ? 0 : 1);
