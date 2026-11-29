/* ---------- Vocabulaire ----------
   Chaque mot : id, cat (onglet), k (nature), fr, en, ic (pictogramme, par défaut = id).
   fr : w (mot), g (m/f), a (part = du/de la, ind = un/une, def = le/la, poss = mon/ma, name = prénom), pl (pluriel)
   en : w, t (mass = some, count = a/an, pl = pluriel, the, my, name, none), gb = variante anglais UK
   Nature → couleur Fitzgerald : person jaune, verb vert, feel bleu, noms orange, social rose, q violet. */

const STARTERS = [
  { id: 'want', lvl: 1, col: 'green', fr: 'Je veux', en: 'I want', next: 'food' },
  { id: 'notwant', lvl: 1, col: 'red', fr: 'Je ne veux pas', en: "I don't want", next: 'food' },
  { id: 'am', lvl: 1, col: 'blue', fr: 'Je suis', en: "I'm", next: 'feel' },
  { id: 'need', lvl: 2, col: 'green', fr: "J'ai besoin de", en: 'I need', next: 'do' },
  { id: 'like', lvl: 2, col: 'green', fr: "J'aime", en: 'I like', next: 'food' },
  { id: 'dislike', lvl: 2, col: 'red', fr: "Je n'aime pas", en: "I don't like", next: 'food' },
  { id: 'where', lvl: 2, col: 'purple', fr: 'Où est… ?', en: 'Where is…?', next: 'people' },
  { id: 'can', lvl: 3, col: 'purple', fr: 'Je peux… ?', en: 'Can I…?', next: 'do' },
  { id: 'itis', lvl: 3, col: 'blue', fr: "C'est", en: "It's", next: 'feel' }
];

const CATS = [
  { id: 'start', fr: 'Je…', en: 'I…', ic: 'st_am' },
  { id: 'food', fr: 'Manger', en: 'Food', ic: 'pomme' },
  { id: 'do', fr: 'Faire', en: 'Do', ic: 'jouer' },
  { id: 'things', fr: 'Objets', en: 'Things', ic: 'ballon' },
  { id: 'people', fr: 'Gens', en: 'People', ic: 'maman' },
  { id: 'places', fr: 'Lieux', en: 'Places', ic: 'maison' },
  { id: 'feel', fr: 'Comment', en: 'How', ic: 'content' },
  { id: 'talk', fr: 'Dire', en: 'Say', ic: 'bonjour' },
  { id: 'mine', fr: 'Mes mots', en: 'My words', ic: 'etoile' },
  { id: 'saved', fr: 'Phrases', en: 'Phrases', ic: 'bulle' }
];

const WORDS = [];
const W = (id, cat, k, fr, en, ic) => WORDS.push({ id, cat, k, fr, en, ic: ic || id });

/* Manger et boire */
W('eau', 'food', 'drink', { w: 'eau', g: 'f', a: 'part' }, { w: 'water', t: 'mass' });
W('lait', 'food', 'drink', { w: 'lait', g: 'm', a: 'part' }, { w: 'milk', t: 'mass' });
W('jus', 'food', 'drink', { w: 'jus', g: 'm', a: 'part' }, { w: 'juice', t: 'mass' });
W('gouter', 'food', 'food', { w: 'goûter', g: 'm', a: 'poss' }, { w: 'snack', t: 'my' });
W('pain', 'food', 'food', { w: 'pain', g: 'm', a: 'part' }, { w: 'bread', t: 'mass' });
W('pates', 'food', 'food', { w: 'pâtes', g: 'f', a: 'part', pl: 1 }, { w: 'pasta', t: 'mass' });
W('riz', 'food', 'food', { w: 'riz', g: 'm', a: 'part' }, { w: 'rice', t: 'mass' });
W('pomme', 'food', 'food', { w: 'pomme', g: 'f', a: 'ind' }, { w: 'apple', t: 'count' });
W('banane', 'food', 'food', { w: 'banane', g: 'f', a: 'ind' }, { w: 'banana', t: 'count' });
W('fraise', 'food', 'food', { w: 'fraises', g: 'f', a: 'part', pl: 1 }, { w: 'strawberries', t: 'pl' });
W('yaourt', 'food', 'food', { w: 'yaourt', g: 'm', a: 'ind' }, { w: 'yogurt', t: 'count', gb: { w: 'yoghurt' } });
W('gateau', 'food', 'food', { w: 'gâteau', g: 'm', a: 'part' }, { w: 'cake', t: 'mass' });
W('chocolat', 'food', 'food', { w: 'chocolat', g: 'm', a: 'part' }, { w: 'chocolate', t: 'mass' });
W('soupe', 'food', 'food', { w: 'soupe', g: 'f', a: 'part' }, { w: 'soup', t: 'mass' });
W('fromage', 'food', 'food', { w: 'fromage', g: 'm', a: 'part' }, { w: 'cheese', t: 'mass' });
W('poulet', 'food', 'food', { w: 'poulet', g: 'm', a: 'part' }, { w: 'chicken', t: 'mass' });
W('frites', 'food', 'food', { w: 'frites', g: 'f', a: 'part', pl: 1 }, { w: 'fries', t: 'pl', gb: { w: 'chips' } });
W('pizza', 'food', 'food', { w: 'pizza', g: 'f', a: 'part' }, { w: 'pizza', t: 'mass' });
W('cereales', 'food', 'food', { w: 'céréales', g: 'f', a: 'part', pl: 1 }, { w: 'cereal', t: 'mass' });
W('biscuit', 'food', 'food', { w: 'biscuit', g: 'm', a: 'ind' }, { w: 'cookie', t: 'count', gb: { w: 'biscuit' } });
W('bonbon', 'food', 'food', { w: 'bonbon', g: 'm', a: 'ind' }, { w: 'candy', t: 'mass', gb: { w: 'sweet', t: 'count' } });
W('carotte', 'food', 'food', { w: 'carottes', g: 'f', a: 'part', pl: 1 }, { w: 'carrots', t: 'pl' });
W('oeuf', 'food', 'food', { w: 'œuf', g: 'm', a: 'ind' }, { w: 'egg', t: 'count' });

/* Faire (actions) */
W('manger', 'do', 'verb', { inf: 'manger' }, { v: 'eat' });
W('boire', 'do', 'verb', { inf: 'boire' }, { v: 'drink' });
W('jouer', 'do', 'verb', { inf: 'jouer' }, { v: 'play' });
W('dormir', 'do', 'verb', { inf: 'dormir' }, { v: 'sleep' });
W('regarder', 'do', 'verb', { inf: 'regarder la télé', w: 'la télé' }, { v: 'watch TV', w: 'TV' }, 'tele');
W('dessiner', 'do', 'verb', { inf: 'dessiner' }, { v: 'draw' });
W('lire', 'do', 'verb', { inf: 'lire' }, { v: 'read' }, 'livre');
W('sortir', 'do', 'verb', { inf: 'sortir' }, { v: 'go out' });
W('bain', 'do', 'verb', { inf: 'prendre le bain', w: 'bain' }, { v: 'take a bath', w: 'bath', gb: { v: 'have a bath' } });
W('musique', 'do', 'verb', { inf: 'écouter de la musique', w: 'musique' }, { v: 'listen to music', w: 'music' });
W('danser', 'do', 'verb', { inf: 'danser' }, { v: 'dance' });
W('reposer', 'do', 'verb', { inf: 'reposer', refl: 1, w: 'me reposer' }, { v: 'rest' });
W('calin', 'do', 'verb', { inf: 'faire un câlin', w: 'câlin' }, { v: 'cuddle', w: 'cuddle' });
W('chanter', 'do', 'verb', { inf: 'chanter' }, { v: 'sing' });
W('pedaler', 'do', 'verb', { inf: 'faire du vélo', w: 'vélo' }, { v: 'ride my bike', w: 'bike' }, 'velo');
W('nager', 'do', 'verb', { inf: 'nager' }, { v: 'swim' });
W('mains', 'do', 'verb', { inf: 'laver les mains', refl: 1, w: 'les mains' }, { v: 'wash my hands', w: 'wash hands' });
W('rentrer', 'do', 'verb', { inf: 'rentrer' }, { v: 'go home' });

/* Objets */
W('tablette', 'things', 'thing', { w: 'tablette', g: 'f', a: 'def' }, { w: 'tablet', t: 'the' });
W('tele', 'things', 'thing', { w: 'télé', g: 'f', a: 'def' }, { w: 'TV', t: 'the' });
W('ballon', 'things', 'thing', { w: 'ballon', g: 'm', a: 'def' }, { w: 'ball', t: 'the' });
W('livre', 'things', 'thing', { w: 'livre', g: 'm', a: 'ind' }, { w: 'book', t: 'count' });
W('doudou', 'things', 'thing', { w: 'doudou', g: 'm', a: 'poss' }, { w: 'teddy', t: 'my' });
W('casque', 'things', 'thing', { w: 'casque', g: 'm', a: 'poss' }, { w: 'headphones', t: 'my', pl: 1 });
W('puzzle', 'things', 'thing', { w: 'puzzle', g: 'm', a: 'ind' }, { w: 'puzzle', t: 'count' });
W('crayons', 'things', 'thing', { w: 'crayons', g: 'm', a: 'poss', pl: 1 }, { w: 'crayons', t: 'my', pl: 1 });
W('cubes', 'things', 'thing', { w: 'cubes', g: 'm', a: 'def', pl: 1 }, { w: 'blocks', t: 'the', pl: 1 });
W('bulles', 'things', 'thing', { w: 'bulles', g: 'f', a: 'def', pl: 1 }, { w: 'bubbles', t: 'pl' });
W('petitevoiture', 'things', 'thing', { w: 'petite voiture', g: 'f', a: 'poss' }, { w: 'toy car', t: 'my' });
W('velo', 'things', 'thing', { w: 'vélo', g: 'm', a: 'poss' }, { w: 'bike', t: 'my' });
W('telephone', 'things', 'thing', { w: 'téléphone', g: 'm', a: 'def' }, { w: 'phone', t: 'the' });
W('manteau', 'things', 'thing', { w: 'manteau', g: 'm', a: 'poss' }, { w: 'coat', t: 'my' });
W('chaussures', 'things', 'thing', { w: 'chaussures', g: 'f', a: 'poss', pl: 1 }, { w: 'shoes', t: 'my', pl: 1 });
W('pyjama', 'things', 'thing', { w: 'pyjama', g: 'm', a: 'poss' }, { w: 'pajamas', t: 'my', pl: 1, gb: { w: 'pyjamas' } });
W('tshirt', 'things', 'thing', { w: 't-shirt', g: 'm', a: 'poss' }, { w: 'T-shirt', t: 'my' });
W('pantalon', 'things', 'thing', { w: 'pantalon', g: 'm', a: 'poss' }, { w: 'pants', t: 'my', pl: 1, gb: { w: 'trousers' } });
W('chaussettes', 'things', 'thing', { w: 'chaussettes', g: 'f', a: 'poss', pl: 1 }, { w: 'socks', t: 'my', pl: 1 });
W('bonnet', 'things', 'thing', { w: 'bonnet', g: 'm', a: 'poss' }, { w: 'hat', t: 'my' });
W('mouchoir', 'things', 'thing', { w: 'mouchoir', g: 'm', a: 'ind' }, { w: 'tissue', t: 'count' });
W('lunettes', 'things', 'thing', { w: 'lunettes', g: 'f', a: 'poss', pl: 1 }, { w: 'glasses', t: 'my', pl: 1 });

/* Gens */
W('maman', 'people', 'person', { w: 'Maman', g: 'f', a: 'name' }, { w: 'Mom', t: 'name', gb: { w: 'Mum' } });
W('papa', 'people', 'person', { w: 'Papa', g: 'm', a: 'name' }, { w: 'Dad', t: 'name' });
W('frere', 'people', 'person', { w: 'frère', g: 'm', a: 'poss' }, { w: 'brother', t: 'my' });
W('soeur', 'people', 'person', { w: 'sœur', g: 'f', a: 'poss' }, { w: 'sister', t: 'my' });
W('mamie', 'people', 'person', { w: 'Mamie', g: 'f', a: 'name' }, { w: 'Grandma', t: 'name', gb: { w: 'Nana' } });
W('papi', 'people', 'person', { w: 'Papi', g: 'm', a: 'name' }, { w: 'Grandpa', t: 'name', gb: { w: 'Grandad' } });
W('bebe', 'people', 'person', { w: 'bébé', g: 'm', a: 'def' }, { w: 'baby', t: 'the' });
W('maitresse', 'people', 'person', { w: 'maîtresse', g: 'f', a: 'def' }, { w: 'teacher', t: 'my' });
W('copain', 'people', 'person', { w: 'copain', g: 'm', a: 'poss' }, { w: 'friend', t: 'my' });
W('copine', 'people', 'person', { w: 'copine', g: 'f', a: 'poss' }, { w: 'friend', t: 'my' });
W('docteur', 'people', 'person', { w: 'docteur', g: 'm', a: 'def' }, { w: 'doctor', t: 'the' });
W('chien', 'people', 'person', { w: 'chien', g: 'm', a: 'def' }, { w: 'dog', t: 'the' });
W('chat', 'people', 'person', { w: 'chat', g: 'm', a: 'def' }, { w: 'cat', t: 'the' });

/* Lieux */
W('maison', 'places', 'place', { w: 'maison', g: 'f', a: 'def' }, { w: 'home', t: 'none', go: 'home', at: 'at home', like: 'being at home' });
W('ecole', 'places', 'place', { w: 'école', g: 'f', a: 'def' }, { w: 'school', t: 'none' });
W('parc', 'places', 'place', { w: 'parc', g: 'm', a: 'def' }, { w: 'park', t: 'the' });
W('dehors', 'places', 'place', { w: 'dehors', adv: 1, like: 'être dehors' }, { w: 'outside', t: 'none', go: 'outside', at: 'outside', like: 'being outside' });
W('chambre', 'places', 'place', { w: 'chambre', g: 'f', a: 'poss', loc: 'dans ma chambre' }, { w: 'room', t: 'my', at: 'in my room' });
W('cuisine', 'places', 'place', { w: 'cuisine', g: 'f', a: 'def', loc: 'dans la cuisine' }, { w: 'kitchen', t: 'the', at: 'in the kitchen' });
W('sdb', 'places', 'place', { w: 'salle de bain', g: 'f', a: 'def', loc: 'dans la salle de bain' }, { w: 'bathroom', t: 'the', at: 'in the bathroom' });
W('toilettes', 'places', 'place', { w: 'toilettes', g: 'f', a: 'def', pl: 1 }, { w: 'bathroom', t: 'the', gb: { w: 'toilet' } });
W('voiture', 'places', 'place', { w: 'voiture', g: 'f', a: 'def', loc: 'dans la voiture' }, { w: 'car', t: 'the', at: 'in the car' });
W('magasin', 'places', 'place', { w: 'magasin', g: 'm', a: 'def' }, { w: 'store', t: 'the', gb: { w: 'shop' } });
W('piscine', 'places', 'place', { w: 'piscine', g: 'f', a: 'def' }, { w: 'pool', t: 'the' });
W('plage', 'places', 'place', { w: 'plage', g: 'f', a: 'def' }, { w: 'beach', t: 'the' });
W('jardin', 'places', 'place', { w: 'jardin', g: 'm', a: 'def' }, { w: 'yard', t: 'the', at: 'in the yard', gb: { w: 'garden', at: 'in the garden' } });

/* Comment (descriptions et ressentis) */
W('content', 'feel', 'feel', { m: 'content' }, { w: 'happy' });
W('triste', 'feel', 'feel', { m: 'triste' }, { w: 'sad' });
W('colere', 'feel', 'feel', { m: 'en colère', inv: 1 }, { w: 'angry' });
W('peur', 'feel', 'feel', { av: 'peur' }, { w: 'scared' });
W('fatigue', 'feel', 'feel', { m: 'fatigué' }, { w: 'tired' });
W('malade', 'feel', 'feel', { m: 'malade' }, { w: 'sick', gb: { w: 'poorly' } });
W('faim', 'feel', 'feel', { av: 'faim' }, { w: 'hungry' });
W('soif', 'feel', 'feel', { av: 'soif' }, { w: 'thirsty' });
W('chaud', 'feel', 'feel', { av: 'chaud', m: 'chaud', after: 1 }, { w: 'hot' });
W('froid', 'feel', 'feel', { av: 'froid', m: 'froid', after: 1 }, { w: 'cold' });
W('calme', 'feel', 'feel', { m: 'calme' }, { w: 'calm' });
W('surpris', 'feel', 'feel', { m: 'surpris' }, { w: 'surprised' });
W('inquiet', 'feel', 'feel', { m: 'inquiet', f: 'inquiète' }, { w: 'worried' });
W('bon', 'feel', 'feel', { m: 'bon', f: 'bonne', before: 1 }, { w: 'good' });
W('grand', 'feel', 'feel', { m: 'grand', before: 1 }, { w: 'big' });
W('petit', 'feel', 'feel', { m: 'petit', before: 1 }, { w: 'little' });

/* Dire (politesse et questions) */
W('bonjour', 'talk', 'social', { p: 'Bonjour' }, { p: 'Hello' });
W('aurevoir', 'talk', 'social', { p: 'Au revoir' }, { p: 'Goodbye' });
W('merci', 'talk', 'social', { p: 'Merci' }, { p: 'Thank you' });
W('svp', 'talk', 'social', { p: "S'il te plaît" }, { p: 'Please' });
W('pardon', 'talk', 'social', { p: 'Pardon' }, { p: 'Sorry' });
W('jetaime', 'talk', 'social', { p: "Je t'aime" }, { p: 'I love you' });
W('bravo', 'talk', 'social', { p: 'Bravo !' }, { p: 'Well done!' });
W('regarde', 'talk', 'social', { p: 'Regarde !' }, { p: 'Look!' });
W('attends', 'talk', 'social', { p: 'Attends' }, { p: 'Wait' });
W('amoi', 'talk', 'social', { p: "C'est à moi", w: 'À moi' }, { p: "It's my turn", w: 'My turn' });
W('atoi', 'talk', 'social', { p: "C'est à toi", w: 'À toi' }, { p: "It's your turn", w: 'Your turn' });
W('jsp', 'talk', 'social', { p: 'Je ne sais pas' }, { p: "I don't know" });
W('quoi', 'talk', 'q', { p: "C'est quoi ?", w: 'Quoi ?' }, { p: 'What is it?', w: 'What?' });
W('qui', 'talk', 'q', { p: "C'est qui ?", w: 'Qui ?' }, { p: 'Who is it?', w: 'Who?' });
W('quand', 'talk', 'q', { p: 'Quand ?' }, { p: 'When?' });
W('pourquoi', 'talk', 'q', { p: 'Pourquoi ?' }, { p: 'Why?' });

/* Mots essentiels : toujours visibles, à la même place, parlent en un appui */
const CORE = [
  { id: 'oui', col: 'green', fr: { w: 'Oui', say: 'Oui.' }, en: { w: 'Yes', say: 'Yes.' } },
  { id: 'non', col: 'red', fr: { w: 'Non', say: 'Non.' }, en: { w: 'No', say: 'No.' } },
  { id: 'stop', col: 'red', fr: { w: 'Stop', say: 'Stop !' }, en: { w: 'Stop', say: 'Stop!' } },
  { id: 'aide', col: 'red', fr: { w: 'Aide', say: 'Aide-moi !', noun: { w: 'aide', g: 'f', a: 'part' } }, en: { w: 'Help', say: 'Help me!', noun: { w: 'help', t: 'none' } } },
  { id: 'toilettes', col: 'orange', fr: { w: 'Toilettes', say: 'Je veux aller aux toilettes.' }, en: { w: 'Toilet', say: 'I need to go to the bathroom.', gb: 'I need to go to the toilet.' }, word: 'toilettes' },
  { id: 'mal', col: 'red', fr: { w: "J'ai mal", say: "J'ai mal." }, en: { w: 'It hurts', say: 'It hurts.' } },
  { id: 'encore', col: 'green', fr: { w: 'Encore', say: 'Encore !' }, en: { w: 'More', say: 'More!' } },
  { id: 'fini', col: 'blue', fr: { w: 'Fini', say: "C'est fini." }, en: { w: 'All done', say: 'All done.' } }
];

/* Corps : zones à toucher */
const BODY = {
  tete: { fr: { w: 'tête', g: 'f' }, en: { w: 'head' } },
  yeux: { fr: { w: 'yeux', g: 'm', pl: 1 }, en: { w: 'eyes', pl: 1 } },
  oreille: { fr: { w: 'oreille', g: 'f' }, en: { w: 'ear' } },
  nez: { fr: { w: 'nez', g: 'm' }, en: { w: 'nose' } },
  dents: { fr: { w: 'dents', g: 'f', pl: 1 }, en: { w: 'teeth', pl: 1 } },
  gorge: { fr: { w: 'gorge', g: 'f' }, en: { w: 'throat' } },
  cou: { fr: { w: 'cou', g: 'm' }, en: { w: 'neck' } },
  poitrine: { fr: { w: 'poitrine', g: 'f' }, en: { w: 'chest' } },
  ventre: { fr: { w: 'ventre', g: 'm' }, en: { w: 'tummy' } },
  dos: { fr: { w: 'dos', g: 'm' }, en: { w: 'back' } },
  fesses: { fr: { w: 'fesses', g: 'f', pl: 1 }, en: { w: 'bottom' } },
  bras: { fr: { w: 'bras', g: 'm' }, en: { w: 'arm' } },
  main: { fr: { w: 'main', g: 'f' }, en: { w: 'hand' } },
  jambe: { fr: { w: 'jambe', g: 'f' }, en: { w: 'leg' } },
  genou: { fr: { w: 'genou', g: 'm' }, en: { w: 'knee' } },
  pied: { fr: { w: 'pied', g: 'm' }, en: { w: 'foot' } }
};
const PAIN_KIND = [
  { id: 'pique', fr: 'Ça pique', en: 'It stings' },
  { id: 'brule', fr: 'Ça brûle', en: 'It burns' },
  { id: 'tape', fr: 'Ça tape', en: "It's throbbing" },
  { id: 'gratte', fr: 'Ça gratte', en: "It's itchy" }
];

/* Émotions et besoins (écran Émotions) */
const EMOTIONS = ['content', 'triste', 'colere', 'peur', 'fatigue', 'calme', 'surpris', 'malade', 'inquiet'];
const NEEDS = [
  { id: 'pause', fr: "J'ai besoin d'une pause", en: 'I need a break', w: { fr: 'Pause', en: 'Break' } },
  { id: 'casque', fr: 'Je veux mon casque', en: 'I want my headphones', w: { fr: 'Casque', en: 'Headphones' } },
  { id: 'bruit', fr: 'Il y a trop de bruit', en: "It's too loud", w: { fr: 'Trop de bruit', en: 'Too loud' } },
  { id: 'lumiere', fr: 'Il y a trop de lumière', en: "It's too bright", w: { fr: 'Trop de lumière', en: 'Too bright' } },
  { id: 'seul', fr: 'Je veux être tranquille', en: 'I want some quiet time', w: { fr: 'Tranquille', en: 'Quiet time' } },
  { id: 'bouger', fr: "J'ai besoin de bouger", en: 'I need to move', w: { fr: 'Bouger', en: 'Move' } },
  { id: 'calin', fr: 'Je veux un câlin', en: 'I want a hug', w: { fr: 'Câlin', en: 'Hug' } },
  { id: 'aide', fr: "Aide-moi, s'il te plaît", en: 'Help me, please', w: { fr: 'Aide', en: 'Help' } }
];

/* Journée : activités possibles */
const ACTIVITIES = {
  reveil: { fr: 'Se réveiller', en: 'Wake up' },
  petitdej: { fr: 'Petit-déjeuner', en: 'Breakfast' },
  habiller: { fr: "S'habiller", en: 'Get dressed', ic: 'tshirt' },
  dents: { fr: 'Les dents', en: 'Brush teeth' },
  ecole: { fr: 'École', en: 'School' },
  repas: { fr: 'Déjeuner', en: 'Lunch' },
  jouer: { fr: 'Jouer', en: 'Play' },
  gouter: { fr: 'Goûter', en: 'Snack' },
  parc: { fr: 'Parc', en: 'Park' },
  bain: { fr: 'Bain', en: 'Bath' },
  diner: { fr: 'Dîner', en: 'Dinner' },
  histoire: { fr: 'Histoire', en: 'Story', ic: 'livre' },
  dodo: { fr: 'Dodo', en: 'Bedtime', ic: 'dormir' },
  voiture: { fr: 'Voiture', en: 'Car' },
  docteur: { fr: 'Docteur', en: 'Doctor' },
  magasin: { fr: 'Courses', en: 'Shopping' },
  piscine: { fr: 'Piscine', en: 'Swimming' },
  tele: { fr: 'Télé', en: 'TV' },
  seance: { fr: 'Séance', en: 'Therapy' },
  musique: { fr: 'Musique', en: 'Music' },
  dessiner: { fr: 'Dessin', en: 'Drawing' },
  mamie: { fr: 'Chez Mamie', en: "Grandma's", gb: "Nana's" }
};
const DEFAULT_DAY = [
  ['reveil', '07:00'], ['petitdej', '07:15'], ['habiller', '07:40'], ['dents', '07:55'], ['ecole', '08:30'],
  ['repas', '12:00'], ['ecole', '13:30'], ['gouter', '16:30'], ['jouer', '17:00'], ['bain', '18:30'],
  ['diner', '19:00'], ['histoire', '19:45'], ['dodo', '20:00']
];

if (typeof module !== 'undefined') module.exports = { STARTERS, CATS, WORDS, CORE, BODY, PAIN_KIND, EMOTIONS, NEEDS, ACTIVITIES, DEFAULT_DAY };
