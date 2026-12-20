/* ---------- Vocabulaire ----------
   Chaque mot : id, cat (onglet), k (nature), fr, en, ic (pictogramme, par défaut = id).
   fr : w (mot), g (m/f), a (part = du/de la, ind = un/une, def = le/la, poss = mon/ma, name = prénom), pl (pluriel)
   en : w, t (mass = some, count = a/an, pl = pluriel, the, my, name, none), gb = variante anglais UK
   Nature → couleur Fitzgerald : person et pron jaune, verb vert, feel bleu (adjectifs, couleurs), noms et animal orange,
   social rose, q violet, conj (mots pour relier) et time (hier, demain) neutres. */

const STARTERS = [
  { id: 'want', lvl: 1, col: 'green', fr: 'Je veux', en: 'I want', next: 'food' },
  { id: 'notwant', lvl: 1, col: 'red', fr: 'Je ne veux pas', en: "I don't want", next: 'food' },
  { id: 'am', lvl: 1, col: 'blue', fr: 'Je suis', en: "I'm", next: 'feel' },
  { id: 'need', lvl: 2, col: 'green', fr: "J'ai besoin de", en: 'I need', next: 'do' },
  { id: 'like', lvl: 2, col: 'green', fr: "J'aime", en: 'I like', next: 'food' },
  { id: 'dislike', lvl: 2, col: 'red', fr: "Je n'aime pas", en: "I don't like", next: 'food' },
  { id: 'where', lvl: 3, col: 'purple', fr: 'Où est… ?', en: 'Where is…?', next: 'people' },
  { id: 'youcan', lvl: 3, col: 'purple', fr: 'Tu peux… ?', en: 'Can you…?', next: 'do' },
  { id: 'see', lvl: 2, col: 'green', fr: 'Je vois', en: 'I see', next: 'people' },
  { id: 'can', lvl: 3, col: 'purple', fr: 'Je peux… ?', en: 'Can I…?', next: 'do' },
  { id: 'itis', lvl: 2, col: 'blue', fr: "C'est", en: "It's", next: 'feel' },
  { id: 'go', lvl: 4, col: 'green', fr: 'Je vais', en: "I'm going to", next: 'places' },
  { id: 'did', lvl: 4, col: 'green', fr: "J'ai fait", en: 'I did', next: 'do' }
];

const CATS = [
  { id: 'start', lvl: 2, fr: 'Débuts de phrase', en: 'Sentence starters', ic: 'st_want' },
  { id: 'who', lvl: 4, fr: 'Il, elle, nous…', en: 'He, she, we…', ic: 'pr_il' },
  { id: 'food', lvl: 1, fr: 'Nourriture et boissons', en: 'Food and drinks', ic: 'pomme' },
  { id: 'do', lvl: 1, fr: 'Actions', en: 'Actions', ic: 'aller' },
  { id: 'play', lvl: 1, fr: 'Jeux et loisirs', en: 'Games and hobbies', ic: 'jouer' },
  { id: 'animals', lvl: 1, fr: 'Animaux', en: 'Animals', ic: 'chat' },
  { id: 'things', lvl: 2, fr: 'Objets et vêtements', en: 'Things and clothes', ic: 'doudou' },
  { id: 'people', lvl: 1, fr: 'Personnes', en: 'People', ic: 'maman' },
  { id: 'places', lvl: 2, fr: 'Lieux', en: 'Places', ic: 'maison' },
  { id: 'feel', lvl: 2, fr: 'Émotions et descriptions', en: 'Feelings and describing', ic: 'content' },
  { id: 'colors', lvl: 2, fr: 'Couleurs', en: 'Colors', ic: 'couleurs' },
  { id: 'link', lvl: 4, fr: 'Temps et mots-liens', en: 'Time and linking words', ic: 'lien' },
  { id: 'talk', lvl: 2, fr: 'Politesse et questions', en: 'Social and questions', ic: 'bonjour' },
  { id: 'saved', lvl: 2, fr: 'Mes phrases', en: 'My phrases', ic: 'etoile' },
  { id: 'mine', lvl: 1, fr: 'Mes mots', en: 'My words', ic: 'mesmots' },
  { id: 'small', lvl: 1, fr: 'Petits mots', en: 'Little words', ic: 'petitsmots' }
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

/* Faire (actions). pp : participe passé (« J'ai fait »), etre : auxiliaire être, you : forme après « Tu peux… ? » */
W('manger', 'do', 'verb', { inf: 'manger', pp: 'mangé', you: 'me donner à manger' }, { v: 'eat', past: 'ate', you: 'give me something to eat' });
W('boire', 'do', 'verb', { inf: 'boire', pp: 'bu', you: 'me donner à boire' }, { v: 'drink', past: 'drank', you: 'give me something to drink' });
W('aller', 'do', 'verb', { inf: 'aller', pp: 'allé', etre: 1, y: 1, you: 'venir avec moi' }, { v: 'go', past: 'went', you: 'come with me' });
W('aider', 'do', 'verb', { inf: 'aider', pp: 'aidé', you: "m'aider" }, { v: 'help', past: 'helped', you: 'help me' });
W('voir', 'do', 'verb', { inf: 'voir', pp: 'vu', you: 'venir voir' }, { v: 'see', past: 'saw', you: 'come and see' }, 'regarde');
W('regard', 'do', 'verb', { inf: 'regarder', pp: 'regardé', you: 'regarder' }, { v: 'look', past: 'looked', you: 'look' }, 'regarde');
W('ecouter', 'do', 'verb', { inf: 'écouter', pp: 'écouté', you: "m'écouter" }, { v: 'listen', past: 'listened', you: 'listen to me' });
W('parler', 'do', 'verb', { inf: 'parler', pp: 'parlé', you: 'parler avec moi' }, { v: 'talk', past: 'talked', you: 'talk with me' });
W('donner', 'do', 'verb', { inf: 'donner', pp: 'donné', you: 'me le donner' }, { v: 'give', past: 'gave', you: 'give it to me' });
W('prendre', 'do', 'verb', { inf: 'prendre', pp: 'pris', you: 'me prendre dans tes bras' }, { v: 'take', past: 'took', you: 'pick me up' });
W('ouvrir', 'do', 'verb', { inf: 'ouvrir', pp: 'ouvert', you: 'ouvrir, s’il te plaît' }, { v: 'open', past: 'opened', you: 'open it' });
W('fermer', 'do', 'verb', { inf: 'fermer', pp: 'fermé', you: 'fermer, s’il te plaît' }, { v: 'close', past: 'closed', you: 'close it' });
W('arreter', 'do', 'verb', { inf: 'arrêter', pp: 'arrêté', you: 'arrêter' }, { v: 'stop', past: 'stopped', you: 'stop' });
W('attendre', 'do', 'verb', { inf: 'attendre', pp: 'attendu', you: "m'attendre" }, { v: 'wait', past: 'waited', you: 'wait for me' }, 'attends');
W('chercher', 'do', 'verb', { inf: 'chercher', pp: 'cherché', you: "m'aider à chercher" }, { v: 'look for it', past: 'looked for it', you: 'help me look for it' }, 'ou');
W('dormir', 'do', 'verb', { inf: 'dormir', pp: 'dormi', you: 'rester avec moi' }, { v: 'sleep', past: 'slept', you: 'stay with me' });
W('sortir', 'do', 'verb', { inf: 'sortir', pp: 'sorti', etre: 1, you: 'sortir avec moi' }, { v: 'go out', past: 'went out', you: 'go out with me' });
W('promener', 'do', 'verb', { inf: 'promener', refl: 1, w: 'promenade', pp: 'promené' }, { v: 'go for a walk', w: 'walk', past: 'went for a walk' });
W('bain', 'do', 'verb', { inf: 'prendre le bain', w: 'bain', pp: 'pris mon bain', you: 'me donner le bain' }, { v: 'take a bath', w: 'bath', past: 'took a bath', you: 'give me a bath', gb: { v: 'have a bath', past: 'had a bath' } });
W('mains', 'do', 'verb', { inf: 'laver les mains', refl: 1, w: 'les mains', pp: 'lavé les mains', inv: 1 }, { v: 'wash my hands', w: 'wash hands', past: 'washed my hands' });
W('brosser', 'do', 'verb', { inf: 'brosser les dents', refl: 1, w: 'les dents', pp: 'brossé les dents', inv: 1 }, { v: 'brush my teeth', w: 'brush teeth', past: 'brushed my teeth' }, 'dents');
W('habiller', 'do', 'verb', { inf: 'habiller', refl: 1, w: "m'habiller", pp: 'habillé', you: "m'aider à m'habiller" }, { v: 'get dressed', past: 'got dressed', you: 'help me get dressed' }, 'tshirt');
W('changer', 'do', 'verb', { inf: 'changer', refl: 1, w: 'me changer', pp: 'changé' }, { v: 'get changed', past: 'got changed' }, 'pyjama');
W('asseoir', 'do', 'verb', { inf: 'asseoir', refl: 1, w: "m'asseoir", pp: 'assis', pf: 'assise' }, { v: 'sit down', past: 'sat down' });
W('lever', 'do', 'verb', { inf: 'lever', refl: 1, w: 'me lever', pp: 'levé' }, { v: 'get up', past: 'got up' }, 'reveil');
W('coucher', 'do', 'verb', { inf: 'coucher', refl: 1, w: 'me coucher', pp: 'couché' }, { v: 'go to bed', past: 'went to bed' }, 'dodo');
W('reposer', 'do', 'verb', { inf: 'reposer', refl: 1, w: 'me reposer', pp: 'reposé' }, { v: 'rest', past: 'rested' });
W('calin', 'do', 'verb', { inf: 'faire un câlin', w: 'câlin', pp: 'fait un câlin', you: 'me faire un câlin' }, { v: 'cuddle', w: 'cuddle', past: 'had a cuddle', you: 'give me a cuddle' });
W('bisou', 'do', 'verb', { inf: 'faire un bisou', w: 'bisou', pp: 'fait un bisou', you: 'me faire un bisou' }, { v: 'give a kiss', w: 'kiss', past: 'gave a kiss', you: 'give me a kiss' });
W('ranger', 'do', 'verb', { inf: 'ranger', pp: 'rangé', you: "m'aider à ranger" }, { v: 'tidy up', past: 'tidied up', you: 'help me tidy up' });
W('cuisiner', 'do', 'verb', { inf: 'cuisiner', pp: 'cuisiné', you: 'cuisiner avec moi' }, { v: 'cook', past: 'cooked', you: 'cook with me' });
W('telephoner', 'do', 'verb', { inf: 'téléphoner', pp: 'téléphoné' }, { v: 'make a call', w: 'phone call', past: 'made a call' }, 'telephone');
W('rentrer', 'do', 'verb', { inf: 'rentrer', pp: 'rentré', etre: 1, you: 'me ramener à la maison' }, { v: 'go home', past: 'went home', you: 'take me home' });

/* Jouer (activités et jouets) */
W('jouer', 'play', 'verb', { inf: 'jouer', pp: 'joué', you: 'jouer avec moi' }, { v: 'play', past: 'played', you: 'play with me' });
W('regarder', 'play', 'verb', { inf: 'regarder la télé', w: 'la télé', pp: 'regardé la télé', you: 'allumer la télé' }, { v: 'watch TV', w: 'TV', past: 'watched TV', you: 'turn on the TV' }, 'tele');
W('jeuvideo', 'play', 'verb', { inf: 'jouer aux jeux vidéo', w: 'jeux vidéo', pp: 'joué aux jeux vidéo' }, { v: 'play video games', w: 'video games', past: 'played video games' });
W('lire', 'play', 'verb', { inf: 'lire', pp: 'lu', you: 'me lire une histoire' }, { v: 'read', past: 'read', you: 'read me a story' }, 'lire_v');
W('dessiner', 'play', 'verb', { inf: 'dessiner', pp: 'dessiné', you: 'dessiner avec moi' }, { v: 'draw', past: 'drew', you: 'draw with me' });
W('peindre', 'play', 'verb', { inf: 'faire de la peinture', w: 'peinture', pp: 'fait de la peinture' }, { v: 'paint', w: 'painting', past: 'painted' });
W('musique', 'play', 'verb', { inf: 'écouter de la musique', w: 'musique', pp: 'écouté de la musique', you: 'mettre de la musique' }, { v: 'listen to music', w: 'music', past: 'listened to music', you: 'put some music on' });
W('danser', 'play', 'verb', { inf: 'danser', pp: 'dansé', you: 'danser avec moi' }, { v: 'dance', past: 'danced', you: 'dance with me' });
W('chanter', 'play', 'verb', { inf: 'chanter', pp: 'chanté', you: 'chanter avec moi' }, { v: 'sing', past: 'sang', you: 'sing with me' });
W('construire', 'play', 'verb', { inf: 'construire', pp: 'construit', you: 'construire avec moi' }, { v: 'build', past: 'built', you: 'build with me' }, 'cubes');
W('cachecache', 'play', 'verb', { inf: 'jouer à cache-cache', w: 'cache-cache', pp: 'joué à cache-cache', you: 'jouer à cache-cache' }, { v: 'play hide and seek', w: 'hide and seek', past: 'played hide and seek' });
W('courir', 'play', 'verb', { inf: 'courir', pp: 'couru', you: 'courir avec moi' }, { v: 'run', past: 'ran', you: 'run with me' }, 'bouger');
W('sauter', 'play', 'verb', { inf: 'sauter', pp: 'sauté' }, { v: 'jump', past: 'jumped' });
W('pedaler', 'play', 'verb', { inf: 'faire du vélo', w: 'vélo', pp: 'fait du vélo' }, { v: 'ride my bike', w: 'bike', past: 'rode my bike' }, 'velo');
W('nager', 'play', 'verb', { inf: 'nager', pp: 'nagé' }, { v: 'swim', past: 'swam' });

/* Objets */
W('tablette', 'play', 'thing', { w: 'tablette', g: 'f', a: 'def' }, { w: 'tablet', t: 'the' });
W('tele', 'things', 'thing', { w: 'télé', g: 'f', a: 'def' }, { w: 'TV', t: 'the' });
W('ballon', 'play', 'thing', { w: 'ballon', g: 'm', a: 'def' }, { w: 'ball', t: 'the' });
W('livre', 'play', 'thing', { w: 'livre', g: 'm', a: 'ind' }, { w: 'book', t: 'count' });
W('doudou', 'things', 'thing', { w: 'doudou', g: 'm', a: 'poss' }, { w: 'teddy', t: 'my' });
W('casque', 'things', 'thing', { w: 'casque', g: 'm', a: 'poss' }, { w: 'headphones', t: 'my', pl: 1 });
W('puzzle', 'play', 'thing', { w: 'puzzle', g: 'm', a: 'ind' }, { w: 'puzzle', t: 'count' });
W('crayons', 'play', 'thing', { w: 'crayons', g: 'm', a: 'poss', pl: 1 }, { w: 'crayons', t: 'my', pl: 1 });
W('cubes', 'play', 'thing', { w: 'cubes', g: 'm', a: 'def', pl: 1 }, { w: 'blocks', t: 'the', pl: 1 });
W('bulles', 'play', 'thing', { w: 'bulles', g: 'f', a: 'def', pl: 1 }, { w: 'bubbles', t: 'pl' });
W('petitevoiture', 'play', 'thing', { w: 'petite voiture', g: 'f', a: 'poss' }, { w: 'toy car', t: 'my' });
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
W('garcon', 'people', 'person', { w: 'garçon', g: 'm', a: 'def' }, { w: 'boy', t: 'the' });
W('fille', 'people', 'person', { w: 'fille', g: 'f', a: 'def' }, { w: 'girl', t: 'the' });
W('docteur', 'people', 'person', { w: 'docteur', g: 'm', a: 'def' }, { w: 'doctor', t: 'the' });

/* Animaux (noms) */
W('chien', 'animals', 'animal', { w: 'chien', g: 'm', a: 'def' }, { w: 'dog', t: 'the' });
W('chat', 'animals', 'animal', { w: 'chat', g: 'm', a: 'def' }, { w: 'cat', t: 'the' });
W('oiseau', 'animals', 'animal', { w: 'oiseau', g: 'm', a: 'ind' }, { w: 'bird', t: 'count' });
W('poisson', 'animals', 'animal', { w: 'poisson', g: 'm', a: 'ind' }, { w: 'fish', t: 'count', plw: 'fish' });
W('lapin', 'animals', 'animal', { w: 'lapin', g: 'm', a: 'ind' }, { w: 'rabbit', t: 'count' });
W('vache', 'animals', 'animal', { w: 'vache', g: 'f', a: 'ind' }, { w: 'cow', t: 'count' });
W('cochon', 'animals', 'animal', { w: 'cochon', g: 'm', a: 'ind' }, { w: 'pig', t: 'count' });
W('canard', 'animals', 'animal', { w: 'canard', g: 'm', a: 'ind' }, { w: 'duck', t: 'count' });
W('cheval', 'animals', 'animal', { w: 'cheval', g: 'm', a: 'ind', pw: 'chevaux' }, { w: 'horse', t: 'count' });
W('mouton', 'animals', 'animal', { w: 'mouton', g: 'm', a: 'ind' }, { w: 'sheep', t: 'count', plw: 'sheep' });
W('lion', 'animals', 'animal', { w: 'lion', g: 'm', a: 'ind' }, { w: 'lion', t: 'count' });

/* Lieux */
W('maison', 'places', 'place', { w: 'maison', g: 'f', a: 'def' }, { w: 'home', t: 'none', go: 'home', at: 'at home', like: 'being at home' });
W('ecole', 'places', 'place', { w: 'école', g: 'f', a: 'def' }, { w: 'school', t: 'none' });
W('parc', 'places', 'place', { w: 'parc', g: 'm', a: 'def' }, { w: 'park', t: 'the' });
W('dehors', 'places', 'place', { w: 'dehors', adv: 1, like: 'être dehors' }, { w: 'outside', t: 'none', go: 'outside', at: 'outside', like: 'being outside' });
W('chambre', 'places', 'place', { w: 'chambre', g: 'f', a: 'poss', loc: 'dans ma chambre' }, { w: 'room', t: 'my', at: 'in my room' });
W('cuisine', 'places', 'place', { w: 'cuisine', g: 'f', a: 'def', loc: 'dans la cuisine' }, { w: 'kitchen', t: 'the', at: 'in the kitchen' });
W('sdb', 'places', 'place', { w: 'salle de bain', g: 'f', a: 'def', loc: 'dans la salle de bain' }, { w: 'bathroom', t: 'the', at: 'in the bathroom' });
W('toilettes', 'places', 'place', { w: 'toilettes', g: 'f', a: 'def', pl: 1 }, { w: 'bathroom', t: 'the', at: 'in the bathroom', gb: { w: 'toilet', at: 'in the toilet' } });
W('voiture', 'places', 'place', { w: 'voiture', g: 'f', a: 'def', loc: 'dans la voiture' }, { w: 'car', t: 'the', at: 'in the car' });
W('magasin', 'places', 'place', { w: 'magasin', g: 'm', a: 'def' }, { w: 'store', t: 'the', gb: { w: 'shop' } });
W('piscine', 'places', 'place', { w: 'piscine', g: 'f', a: 'def' }, { w: 'pool', t: 'the' });
W('plage', 'places', 'place', { w: 'plage', g: 'f', a: 'def' }, { w: 'beach', t: 'the' });
W('jardin', 'places', 'place', { w: 'jardin', g: 'm', a: 'def' }, { w: 'yard', t: 'the', at: 'in the yard', gb: { w: 'garden', at: 'in the garden' } });

/* Comment (descriptions et ressentis)
   ca / it : ce que dit « C'est » + ce ressenti (« Ça me rend content », « It makes me happy »), # = l'adjectif accordé */
W('content', 'feel', 'feel', { m: 'content', ca: 'ça me rend #' }, { w: 'happy', it: 'it makes me happy' });
W('triste', 'feel', 'feel', { m: 'triste' }, { w: 'sad' });
W('colere', 'feel', 'feel', { m: 'en colère', inv: 1, ca: 'ça me met en colère' }, { w: 'angry', it: 'it makes me angry' });
W('peur', 'feel', 'feel', { av: 'peur', ca: 'ça me fait peur' }, { w: 'scared', it: 'it scares me' });
W('fatigue', 'feel', 'feel', { m: 'fatigué', ca: 'ça me fatigue' }, { w: 'tired', it: 'it makes me tired' });
W('malade', 'feel', 'feel', { m: 'malade', ca: 'ça me rend malade' }, { w: 'sick', it: 'it makes me sick', gb: { w: 'poorly', it: 'it makes me feel ill' } });
W('faim', 'feel', 'feel', { av: 'faim', ca: 'ça me donne faim' }, { w: 'hungry', it: 'it makes me hungry' });
W('soif', 'feel', 'feel', { av: 'soif', ca: 'ça me donne soif' }, { w: 'thirsty', it: 'it makes me thirsty' });
W('chaud', 'feel', 'feel', { av: 'chaud', m: 'chaud', after: 1 }, { w: 'hot' });
W('froid', 'feel', 'feel', { av: 'froid', m: 'froid', after: 1 }, { w: 'cold' });
W('calme', 'feel', 'feel', { m: 'calme' }, { w: 'calm' });
W('surpris', 'feel', 'feel', { m: 'surpris', ca: 'ça me surprend' }, { w: 'surprised', it: "it's surprising" });
W('inquiet', 'feel', 'feel', { m: 'inquiet', f: 'inquiète', ca: "ça m'inquiète" }, { w: 'worried', it: 'it worries me' });
W('bon', 'feel', 'feel', { m: 'bon', f: 'bonne', before: 1 }, { w: 'good' });
W('grand', 'feel', 'feel', { m: 'grand', before: 1 }, { w: 'big' });
W('petit', 'feel', 'feel', { m: 'petit', before: 1 }, { w: 'little' });

W('beau', 'feel', 'feel', { m: 'beau', f: 'belle', before: 1 }, { w: 'beautiful' });
W('propre', 'feel', 'feel', { m: 'propre', after: 1 }, { w: 'clean' });
W('sale', 'feel', 'feel', { m: 'sale', after: 1 }, { w: 'dirty' });
W('casse', 'feel', 'feel', { m: 'cassé', after: 1 }, { w: 'broken' });
W('gentil', 'feel', 'feel', { m: 'gentil', f: 'gentille' }, { w: 'kind' });
/* Comment ? (manière) : se place après le verbe */
W('joyeusement', 'feel', 'adv', { w: 'joyeusement' }, { w: 'happily' }, 'adv_joie');
W('vite', 'feel', 'adv', { w: 'vite' }, { w: 'fast' }, 'adv_vite');
W('doucement', 'feel', 'adv', { w: 'doucement' }, { w: 'gently' }, 'adv_doux');
W('lentement', 'feel', 'adv', { w: 'lentement' }, { w: 'slowly' }, 'adv_lent');

/* Couleurs (adjectifs placés après le nom : « un ballon rouge ») */
W('rouge', 'colors', 'feel', { m: 'rouge', after: 1 }, { w: 'red' }, 'col_rouge');
W('bleu', 'colors', 'feel', { m: 'bleu', after: 1 }, { w: 'blue' }, 'col_bleu');
W('jaune', 'colors', 'feel', { m: 'jaune', after: 1 }, { w: 'yellow' }, 'col_jaune');
W('vert', 'colors', 'feel', { m: 'vert', after: 1 }, { w: 'green' }, 'col_vert');
W('orange', 'colors', 'feel', { m: 'orange', after: 1, inv: 1 }, { w: 'orange' }, 'col_orange');
W('rose', 'colors', 'feel', { m: 'rose', after: 1 }, { w: 'pink' }, 'col_rose');
W('violet', 'colors', 'feel', { m: 'violet', f: 'violette', after: 1 }, { w: 'purple' }, 'col_violet');
W('noir', 'colors', 'feel', { m: 'noir', after: 1 }, { w: 'black' }, 'col_noir');
W('blanc', 'colors', 'feel', { m: 'blanc', f: 'blanche', after: 1 }, { w: 'white' }, 'col_blanc');
W('marron', 'colors', 'feel', { m: 'marron', after: 1, inv: 1 }, { w: 'brown' }, 'col_marron');

/* Qui ? Pronoms sujets : pr = personne (1 je … 6 ils), g = genre */
W('je', 'who', 'pron', { w: 'je', pr: 1 }, { w: 'I', pr: 1 }, 'pr_je');
W('tu', 'who', 'pron', { w: 'tu', pr: 2 }, { w: 'you', pr: 2 }, 'pr_tu');
W('il', 'who', 'pron', { w: 'il', pr: 3, g: 'm' }, { w: 'he', pr: 3 }, 'pr_il');
W('elle', 'who', 'pron', { w: 'elle', pr: 3, g: 'f' }, { w: 'she', pr: 3 }, 'pr_elle');
W('on', 'who', 'pron', { w: 'on', pr: 3, on: 1 }, { w: 'we', pr: 4 }, 'pr_nous');
W('nous', 'who', 'pron', { w: 'nous', pr: 4 }, { w: 'we', pr: 4 }, 'pr_nous');
W('vous', 'who', 'pron', { w: 'vous', pr: 5 }, { w: 'you all', pr: 5, sw: 'you' }, 'pr_vous');
W('ils', 'who', 'pron', { w: 'ils', pr: 6, g: 'm' }, { w: 'they', pr: 6 }, 'pr_ils');
W('elles', 'who', 'pron', { w: 'elles', pr: 6, g: 'f' }, { w: 'they', pr: 6, lw: 'they (girls)' }, 'pr_elles');

/* Relier et situer dans le temps */
W('hier', 'link', 'time', { w: 'hier', tense: 'past' }, { w: 'yesterday', tense: 'past' }, 't_hier');
W('aujourdhui', 'link', 'time', { w: "aujourd'hui", tense: 'now' }, { w: 'today', tense: 'now' }, 't_auj');
W('demain', 'link', 'time', { w: 'demain', tense: 'fut' }, { w: 'tomorrow', tense: 'fut' }, 't_demain');
W('maintenant', 'link', 'time', { w: 'maintenant', tense: 'now' }, { w: 'now', tense: 'now' }, 't_maint');
W('et', 'link', 'conj', { w: 'et' }, { w: 'and' }, 'c_et');
W('parceque', 'link', 'conj', { w: 'parce que', el: 1 }, { w: 'because' }, 'c_parceque');
W('apres', 'link', 'conj', { w: 'après', j: 'et après' }, { w: 'then', j: 'and then' }, 'c_apres');
W('mais', 'link', 'conj', { w: 'mais' }, { w: 'but' }, 'c_mais');
W('alors', 'link', 'conj', { w: 'alors' }, { w: 'so' }, 'c_alors');
W('quandc', 'link', 'conj', { w: 'quand' }, { w: 'when' }, 'c_quand');

/* Discuter : politesse, réactions, se faire comprendre, questions */
W('bonjour', 'talk', 'social', { p: 'Bonjour' }, { p: 'Hello' });
W('aurevoir', 'talk', 'social', { p: 'Au revoir' }, { p: 'Goodbye' });
W('merci', 'talk', 'social', { p: 'Merci' }, { p: 'Thank you' });
W('svp', 'talk', 'social', { p: "S'il te plaît" }, { p: 'Please' });
W('pardon', 'talk', 'social', { p: 'Pardon' }, { p: 'Sorry' });
W('daccord', 'talk', 'social', { p: "D'accord" }, { p: 'OK' });
W('peutetre', 'talk', 'social', { p: 'Peut-être' }, { p: 'Maybe' });
W('jsp', 'talk', 'social', { p: 'Je ne sais pas' }, { p: "I don't know" });
W('moiaussi', 'talk', 'social', { p: 'Moi aussi' }, { p: 'Me too' });
W('quelquechose', 'talk', 'social', { p: "J'ai quelque chose à dire", w: 'J’ai un truc à dire', chime: 1 }, { p: 'I have something to say', w: 'Something to say', chime: 1 });
W('pasfini', 'talk', 'social', { p: "Attends, je n'ai pas fini", w: 'Pas fini' }, { p: "Wait, I'm not finished", w: 'Not finished' });
W('comprendspas', 'talk', 'social', { p: 'Je ne comprends pas', w: 'Pas compris' }, { p: "I don't understand", w: "Don't understand" });
W('repete', 'talk', 'social', { p: 'Tu peux répéter ?', w: 'Répète' }, { p: 'Can you say that again?', w: 'Say it again' });
W('pasdire', 'talk', 'social', { p: "Ce n'est pas ce que je voulais dire", w: 'Pas ça' }, { p: "That's not what I meant", w: 'Not what I meant' });
W('letemps', 'talk', 'social', { p: 'Laisse-moi le temps', w: 'Le temps' }, { p: 'Give me time', w: 'Give me time' });
W('arrete', 'talk', 'social', { p: "Arrête, s'il te plaît", w: 'Arrête' }, { p: 'Please stop', w: 'Stop it' });
W('amoi', 'talk', 'social', { p: "C'est à moi", w: 'À moi' }, { p: "It's my turn", w: 'My turn' });
W('atoi', 'talk', 'social', { p: "C'est à toi", w: 'À toi' }, { p: "It's your turn", w: 'Your turn' });
W('regarde', 'talk', 'social', { p: 'Regarde !' }, { p: 'Look!' });
W('super', 'talk', 'social', { p: 'Super !' }, { p: 'Great!' });
W('drole', 'talk', 'social', { p: "C'est drôle !", w: 'Drôle' }, { p: "That's funny!", w: 'Funny' });
W('bravo', 'talk', 'social', { p: 'Bravo !' }, { p: 'Well done!' });
W('ohnon', 'talk', 'social', { p: 'Oh non !' }, { p: 'Oh no!' });
W('beurk', 'talk', 'social', { p: 'Beurk !' }, { p: 'Yuck!' });
W('jetaime', 'talk', 'social', { p: "Je t'aime" }, { p: 'I love you' });
W('attends', 'talk', 'social', { p: 'Attends' }, { p: 'Wait' });
W('beautemps', 'talk', 'social', { p: 'Il fait beau', w: 'Il fait beau', n: { w: 'soleil', g: 'm', a: 'part' } }, { p: "It's sunny", w: "It's sunny", n: { w: 'sun', t: 'the' } }, 'meteo_soleil');
W('pluie', 'talk', 'social', { p: 'Il pleut', w: 'Il pleut', n: { w: 'pluie', g: 'f', a: 'part' } }, { p: "It's raining", w: "It's raining", n: { w: 'rain', t: 'mass' } }, 'meteo_pluie');
W('quoi', 'talk', 'q', { p: "C'est quoi ?", w: 'Quoi ?' }, { p: 'What is it?', w: 'What?' });
W('qui', 'talk', 'q', { p: "C'est qui ?", w: 'Qui ?' }, { p: 'Who is it?', w: 'Who?' });
W('ou', 'talk', 'q', { p: 'Où ?' }, { p: 'Where?' });
W('quand', 'talk', 'q', { p: 'Quand ?' }, { p: 'When?' });
W('pourquoi', 'talk', 'q', { p: 'Pourquoi ?' }, { p: 'Why?' });
W('comment', 'talk', 'q', { p: 'Comment ?' }, { p: 'How?' });

/* Émotions en plus (écran Émotions, à ajouter par l'adulte) */
W('fier', 'emo', 'feel', { m: 'fier', f: 'fière', ca: 'ça me rend #' }, { w: 'proud', it: 'it makes me proud' });
W('frustre', 'emo', 'feel', { m: 'frustré', ca: "c'est frustrant" }, { w: 'frustrated', it: "it's frustrating" });
W('excite', 'emo', 'feel', { m: 'excité', ca: 'ça me rend tout #', caf: 'ça me rend toute excitée' }, { w: 'excited', it: "it's exciting" });
W('ennuie', 'emo', 'feel', { se: "m'ennuie", m: 'ennuyé', ca: "c'est ennuyeux" }, { w: 'bored', it: "it's boring" });
W('decu', 'emo', 'feel', { m: 'déçu', ca: 'ça me déçoit' }, { w: 'disappointed', it: "it's disappointing" });
W('gene', 'emo', 'feel', { m: 'gêné', ca: 'ça me gêne' }, { w: 'embarrassed', it: "it's embarrassing" });
W('timide', 'emo', 'feel', { m: 'timide', ca: 'ça me rend timide' }, { w: 'shy', it: 'it makes me shy' });
W('degoute', 'emo', 'feel', { m: 'dégoûté', ca: 'ça me dégoûte' }, { w: 'disgusted', it: "it's disgusting" });
W('stresse', 'emo', 'feel', { m: 'stressé', ca: 'ça me stresse' }, { w: 'stressed', it: "it's stressful" });
W('perdu', 'emo', 'feel', { m: 'perdu', ca: "ça m'embrouille" }, { w: 'confused', it: "it's confusing" });
W('jaloux', 'emo', 'feel', { m: 'jaloux', f: 'jalouse', ca: 'ça me rend #' }, { w: 'jealous', it: 'it makes me jealous' });
W('enerve', 'emo', 'feel', { m: 'énervé', ca: "ça m'énerve" }, { w: 'annoyed', it: "it's annoying" });
W('seule', 'emo', 'feel', { m: 'seul', ca: 'je me sens #' }, { w: 'lonely', be: 'alone', it: 'I feel lonely' });

/* Ajouts 4.10 (placés après les autres mots de leur dossier : aucun mot existant ne change de place) */
W('hamburger', 'food', 'food', { w: 'hamburger', g: 'm', a: 'ind' }, { w: 'burger', t: 'count' }, 'burger');
W('soda', 'food', 'food', { w: 'soda', g: 'm', a: 'ind' }, { w: 'soda', t: 'count', gb: { w: 'fizzy drink' } });
W('chips', 'food', 'food', { w: 'chips', g: 'f', a: 'part', pl: 1 }, { w: 'chips', t: 'pl', gb: { w: 'crisps' } });
W('fastfood', 'places', 'place', { w: 'fast-food', g: 'm', a: 'def' }, { w: 'fast food restaurant', t: 'the' }, 'burger');
W('restaurant', 'places', 'place', { w: 'restaurant', g: 'm', a: 'def' }, { w: 'restaurant', t: 'the' });
W('cinema', 'places', 'place', { w: 'cinéma', g: 'm', a: 'def' }, { w: 'movies', t: 'the', gb: { w: 'cinema' } });
W('hopital', 'places', 'place', { w: 'hôpital', g: 'm', a: 'def' }, { w: 'hospital', t: 'the' });
W('robot', 'play', 'thing', { w: 'robot', g: 'm', a: 'def' }, { w: 'robot', t: 'the' });
W('dinosaure', 'play', 'thing', { w: 'dinosaure', g: 'm', a: 'def' }, { w: 'dinosaur', t: 'the' });
W('camion', 'play', 'thing', { w: 'camion', g: 'm', a: 'def' }, { w: 'truck', t: 'the', gb: { w: 'lorry' } });

/* Petits mots (4.14) : pour composer soi-même la phrase quand l'aide est réduite (réglage « Aide pour faire la phrase »).
   Dossier visible seulement si l'aide n'est pas complète (quel que soit le niveau). only : mot propre à une langue (« la », « don't »).
   Rôles (r) : det (d = def, ind, part, poss, dem ; pl = pluriel), prep, clit (me, te), tonic (moi), neg, dont. */
const SM = (id, k, fr, en, more) => { W(id, 'small', k, fr, en, 'txt'); Object.assign(WORDS[WORDS.length - 1], more || {}, !fr ? { only: 'en' } : !en ? { only: 'fr' } : {}); };
SM('sm_le', 'small', { w: 'le', r: 'det', d: 'def' }, { w: 'the', r: 'det', d: 'def' });
SM('sm_la', 'small', { w: 'la', r: 'det', d: 'def', g: 'f' }, null);
SM('sm_les', 'small', { w: 'les', r: 'det', d: 'def', pl: 1 }, null);
SM('sm_un', 'small', { w: 'un', r: 'det', d: 'ind' }, { w: 'a', r: 'det', d: 'ind' });
SM('sm_une', 'small', { w: 'une', r: 'det', d: 'ind', g: 'f' }, null);
SM('sm_des', 'small', { w: 'des', r: 'det', d: 'ind', pl: 1 }, null);
SM('sm_du', 'small', { w: 'du', r: 'det', d: 'part' }, { w: 'some', r: 'det', d: 'part' });
SM('sm_mon', 'small', { w: 'mon', r: 'det', d: 'poss', p: 'm' }, { w: 'my', r: 'det', d: 'poss' });
SM('sm_ma', 'small', { w: 'ma', r: 'det', d: 'poss', p: 'm', g: 'f' }, null);
SM('sm_mes', 'small', { w: 'mes', r: 'det', d: 'poss', p: 'm', pl: 1 }, null);
SM('sm_ton', 'small', { w: 'ton', r: 'det', d: 'poss', p: 't' }, { w: 'your', r: 'det', d: 'poss' });
SM('sm_ce', 'small', { w: 'ce', r: 'det', d: 'dem' }, { w: 'this', r: 'det', d: 'dem' });
SM('sm_ca', 'pron', { w: 'ça', pr: 3 }, { w: 'it', pr: 3 });
SM('sm_me', 'small', { w: 'me', r: 'clit' }, { w: 'me', r: 'obj' });
SM('sm_te', 'small', { w: 'te', r: 'clit' }, null);
SM('sm_moi', 'small', { w: 'moi', r: 'tonic' }, null);
SM('sm_toi', 'small', { w: 'toi', r: 'tonic' }, null);
SM('sm_a', 'small', { w: 'à', r: 'prep' }, { w: 'to', r: 'prep' });
SM('sm_de', 'small', { w: 'de', r: 'prep' }, null);
SM('sm_at', 'small', null, { w: 'at', r: 'prep' });
SM('sm_dans', 'small', { w: 'dans', r: 'prep' }, { w: 'in', r: 'prep' });
SM('sm_sur', 'small', { w: 'sur', r: 'prep' }, { w: 'on', r: 'prep' });
SM('sm_sous', 'small', { w: 'sous', r: 'prep' }, null);
SM('sm_avec', 'small', { w: 'avec', r: 'prep' }, { w: 'with', r: 'prep' });
SM('sm_pour', 'small', { w: 'pour', r: 'prep' }, { w: 'for', r: 'prep' });
SM('sm_ne', 'small', { w: 'ne', r: 'neg' }, null, { col: 'red' });
SM('sm_pas', 'small', { w: 'pas', r: 'neg' }, { w: 'not', r: 'neg' }, { col: 'red' });
SM('sm_dont', 'small', null, { w: "don't", r: 'dont' }, { col: 'red' });
SM('sm_etre', 'verb', { inf: 'être', pp: 'été', cop: 1 }, { v: 'be', past: 'was', cop: 1 });
SM('sm_avoir', 'verb', { inf: 'avoir', pp: 'eu' }, { v: 'have', past: 'had' });
SM('sm_faire', 'verb', { inf: 'faire', pp: 'fait' }, { v: 'do', past: 'did' });
SM('sm_vouloir', 'verb', { inf: 'vouloir', pp: 'voulu' }, { v: 'want', past: 'wanted', to: 1 });
SM('sm_pouvoir', 'verb', { inf: 'pouvoir', pp: 'pu' }, { v: 'can', past: 'could', modal: 1 });
SM('sm_aimer', 'verb', { inf: 'aimer', pp: 'aimé', gen: 1 }, { v: 'like', past: 'liked', to: 1, gen: 1 });
SM('sm_rendre', 'verb', { inf: 'rendre', pp: 'rendu', cop: 2 }, { v: 'make', past: 'made' });
SM('sm_sentir', 'verb', { inf: 'sentir', w: 'me sentir', refl: 1, pp: 'senti', cop: 1 }, { v: 'feel', past: 'felt', cop: 1 });

/* Mots du quotidien (4.27) : placés après tous les mots de leur dossier. since = version d'ajout :
   pour un profil déjà créé, ils viennent aussi après ses propres mots (fillProfile), donc rien ne bouge. */
const WN = (...a) => { W(...a); WORDS[WORDS.length - 1].since = 427; };
/* Nourriture */
WN('tomate', 'food', 'food', { w: 'tomate', g: 'f', a: 'ind' }, { w: 'tomato', t: 'count', plw: 'tomatoes' });
WN('poire', 'food', 'food', { w: 'poire', g: 'f', a: 'ind' }, { w: 'pear', t: 'count' });
WN('raisin', 'food', 'food', { w: 'raisin', g: 'm', a: 'part' }, { w: 'grapes', t: 'pl' });
WN('cerise', 'food', 'food', { w: 'cerises', g: 'f', a: 'part', pl: 1 }, { w: 'cherries', t: 'pl' });
WN('clementine', 'food', 'food', { w: 'clémentine', g: 'f', a: 'ind' }, { w: 'clementine', t: 'count' }, 'orangef');
WN('salade', 'food', 'food', { w: 'salade', g: 'f', a: 'part' }, { w: 'salad', t: 'mass' });
WN('glace', 'food', 'food', { w: 'glace', g: 'f', a: 'ind' }, { w: 'ice cream', t: 'mass' });
WN('jambon', 'food', 'food', { w: 'jambon', g: 'm', a: 'part' }, { w: 'ham', t: 'mass' });
WN('viande', 'food', 'food', { w: 'viande', g: 'f', a: 'part' }, { w: 'meat', t: 'mass' });
WN('saucisse', 'food', 'food', { w: 'saucisse', g: 'f', a: 'ind' }, { w: 'sausage', t: 'count' });
WN('sandwich', 'food', 'food', { w: 'sandwich', g: 'm', a: 'ind' }, { w: 'sandwich', t: 'count', plw: 'sandwiches' });
WN('crepe', 'food', 'food', { w: 'crêpe', g: 'f', a: 'ind' }, { w: 'pancake', t: 'count' });
WN('compote', 'food', 'food', { w: 'compote', g: 'f', a: 'part' }, { w: 'applesauce', t: 'mass', gb: { w: 'fruit purée' } });
WN('croissant', 'food', 'food', { w: 'croissant', g: 'm', a: 'ind' }, { w: 'croissant', t: 'count' });
WN('cafe', 'food', 'drink', { w: 'café', g: 'm', a: 'part' }, { w: 'coffee', t: 'mass' });
WN('the', 'food', 'drink', { w: 'thé', g: 'm', a: 'part' }, { w: 'tea', t: 'mass' });
WN('pommedeterre', 'food', 'food', { w: 'pommes de terre', g: 'f', a: 'part', pl: 1 }, { w: 'potatoes', t: 'pl' });
WN('haricots', 'food', 'food', { w: 'haricots verts', g: 'm', a: 'part', pl: 1 }, { w: 'green beans', t: 'pl' });
WN('petitspois', 'food', 'food', { w: 'petits pois', g: 'm', a: 'part', pl: 1 }, { w: 'peas', t: 'pl' });
WN('confiture', 'food', 'food', { w: 'confiture', g: 'f', a: 'part' }, { w: 'jam', t: 'mass', gb: { w: 'jam' } });
WN('beurre', 'food', 'food', { w: 'beurre', g: 'm', a: 'part' }, { w: 'butter', t: 'mass' });
/* Objets et vêtements */
WN('table', 'things', 'thing', { w: 'table', g: 'f', a: 'def' }, { w: 'table', t: 'the' });
WN('chaise', 'things', 'thing', { w: 'chaise', g: 'f', a: 'ind' }, { w: 'chair', t: 'count' });
WN('porte', 'things', 'thing', { w: 'porte', g: 'f', a: 'def' }, { w: 'door', t: 'the' });
WN('fenetre', 'things', 'thing', { w: 'fenêtre', g: 'f', a: 'def' }, { w: 'window', t: 'the' });
WN('cle', 'things', 'thing', { w: 'clés', g: 'f', a: 'def', pl: 1 }, { w: 'keys', t: 'the', pl: 1 });
WN('sac', 'things', 'thing', { w: 'sac', g: 'm', a: 'poss' }, { w: 'bag', t: 'my' });
WN('savon', 'things', 'thing', { w: 'savon', g: 'm', a: 'def' }, { w: 'soap', t: 'the' });
WN('serviette', 'things', 'thing', { w: 'serviette', g: 'f', a: 'def' }, { w: 'towel', t: 'the' });
WN('couche', 'things', 'thing', { w: 'couche', g: 'f', a: 'ind' }, { w: 'diaper', t: 'count', gb: { w: 'nappy', plw: 'nappies' } });
WN('biberon', 'things', 'thing', { w: 'biberon', g: 'm', a: 'poss' }, { w: 'bottle', t: 'my' });
WN('tetine', 'things', 'thing', { w: 'tétine', g: 'f', a: 'poss' }, { w: 'pacifier', t: 'my', gb: { w: 'dummy' } });
WN('medicament', 'things', 'thing', { w: 'médicament', g: 'm', a: 'poss' }, { w: 'medicine', t: 'my' });
WN('thermometre', 'things', 'thing', { w: 'thermomètre', g: 'm', a: 'def' }, { w: 'thermometer', t: 'the' }, 'fievre');
WN('robe', 'things', 'thing', { w: 'robe', g: 'f', a: 'poss' }, { w: 'dress', t: 'my' });
WN('jupe', 'things', 'thing', { w: 'jupe', g: 'f', a: 'poss' }, { w: 'skirt', t: 'my' });
WN('bottes', 'things', 'thing', { w: 'bottes', g: 'f', a: 'poss', pl: 1 }, { w: 'boots', t: 'my', pl: 1 });
WN('gants', 'things', 'thing', { w: 'gants', g: 'm', a: 'poss', pl: 1 }, { w: 'gloves', t: 'my', pl: 1 });
WN('echarpe', 'things', 'thing', { w: 'écharpe', g: 'f', a: 'poss' }, { w: 'scarf', t: 'my' });
WN('chapeau', 'things', 'thing', { w: 'chapeau', g: 'm', a: 'poss', pw: 'chapeaux' }, { w: 'sun hat', t: 'my' });
WN('parapluie', 'things', 'thing', { w: 'parapluie', g: 'm', a: 'def' }, { w: 'umbrella', t: 'the' });
WN('ordinateur', 'things', 'thing', { w: 'ordinateur', g: 'm', a: 'def' }, { w: 'computer', t: 'the' });
WN('ciseaux', 'things', 'thing', { w: 'ciseaux', g: 'm', a: 'def', pl: 1 }, { w: 'scissors', t: 'the', pl: 1 });
WN('colle', 'things', 'thing', { w: 'colle', g: 'f', a: 'def' }, { w: 'glue', t: 'the' });
WN('verre', 'things', 'thing', { w: 'verre', g: 'm', a: 'ind' }, { w: 'glass', t: 'count', plw: 'glasses' });
WN('assiette', 'things', 'thing', { w: 'assiette', g: 'f', a: 'ind' }, { w: 'plate', t: 'count' });
WN('fourchette', 'things', 'thing', { w: 'fourchette', g: 'f', a: 'ind' }, { w: 'fork', t: 'count' });
WN('cuillere', 'things', 'thing', { w: 'cuillère', g: 'f', a: 'ind' }, { w: 'spoon', t: 'count' });
WN('brosse', 'things', 'thing', { w: 'brosse à dents', g: 'f', a: 'poss', pw: 'brosses à dents' }, { w: 'toothbrush', t: 'my', plw: 'toothbrushes' }, 'dents');
WN('couverture', 'things', 'thing', { w: 'couverture', g: 'f', a: 'poss' }, { w: 'blanket', t: 'my' });
WN('pull', 'things', 'thing', { w: 'pull', g: 'm', a: 'poss' }, { w: 'sweater', t: 'my', gb: { w: 'jumper' } });
WN('short', 'things', 'thing', { w: 'short', g: 'm', a: 'poss' }, { w: 'shorts', t: 'my', pl: 1 });
WN('pansement', 'things', 'thing', { w: 'pansement', g: 'm', a: 'ind' }, { w: 'bandage', t: 'count', gb: { w: 'plaster' } });
WN('arbre', 'things', 'thing', { w: 'arbre', g: 'm', a: 'ind' }, { w: 'tree', t: 'count' });
WN('fleur', 'things', 'thing', { w: 'fleur', g: 'f', a: 'ind' }, { w: 'flower', t: 'count' });
WN('soleil', 'things', 'thing', { w: 'soleil', g: 'm', a: 'def' }, { w: 'sun', t: 'the' });
WN('lune', 'things', 'thing', { w: 'lune', g: 'f', a: 'def' }, { w: 'moon', t: 'the' });
/* Actions */
WN('marcher', 'do', 'verb', { inf: 'marcher', pp: 'marché', you: 'marcher avec moi' }, { v: 'walk', past: 'walked', you: 'walk with me' });
WN('ecrire', 'do', 'verb', { inf: 'écrire', pp: 'écrit', you: "m'aider à écrire" }, { v: 'write', past: 'wrote', you: 'help me write' });
WN('pleurer', 'do', 'verb', { inf: 'pleurer', pp: 'pleuré' }, { v: 'cry', past: 'cried' });
WN('rire', 'do', 'verb', { inf: 'rire', pp: 'ri', you: 'me faire rire' }, { v: 'laugh', past: 'laughed', you: 'make me laugh' });
WN('nettoyer', 'do', 'verb', { inf: 'nettoyer', pp: 'nettoyé', you: "m'aider à nettoyer" }, { v: 'clean', past: 'cleaned', you: 'help me clean' });
WN('couper', 'do', 'verb', { inf: 'couper', pp: 'coupé', you: 'couper, s’il te plaît' }, { v: 'cut', past: 'cut', you: 'cut it' });
WN('courses', 'do', 'verb', { inf: 'faire les courses', w: 'courses', pp: 'fait les courses', you: 'faire les courses avec moi' }, { v: 'go shopping', w: 'shopping', past: 'went shopping', you: 'go shopping with me' });
WN('conduire', 'do', 'verb', { inf: 'conduire', pp: 'conduit' }, { v: 'drive', past: 'drove' });
WN('douche', 'do', 'verb', { inf: 'prendre une douche', w: 'douche', pp: 'pris une douche', you: "m'aider à prendre ma douche" }, { v: 'take a shower', w: 'shower', past: 'took a shower', you: 'help me take a shower', gb: { v: 'have a shower', past: 'had a shower', you: 'help me have a shower' } });
/* Lieux et transports */
WN('boulangerie', 'places', 'place', { w: 'boulangerie', g: 'f', a: 'def' }, { w: 'bakery', t: 'the', plw: 'bakeries' });
WN('pharmacie', 'places', 'place', { w: 'pharmacie', g: 'f', a: 'def' }, { w: 'pharmacy', t: 'the', plw: 'pharmacies', gb: { w: "chemist's" } });
WN('classe', 'places', 'place', { w: 'classe', g: 'f', a: 'poss', loc: 'en classe' }, { w: 'classroom', t: 'my', go: 'to class', at: 'in class' });
WN('lit', 'places', 'place', { w: 'lit', g: 'm', a: 'poss', loc: 'au lit' }, { w: 'bed', t: 'my', go: 'to bed', at: 'in bed' });
WN('bus', 'places', 'thing', { w: 'bus', g: 'm', a: 'def' }, { w: 'bus', t: 'the', plw: 'buses' });
WN('train', 'places', 'thing', { w: 'train', g: 'm', a: 'def' }, { w: 'train', t: 'the' });
WN('avion', 'places', 'thing', { w: 'avion', g: 'm', a: 'def' }, { w: 'plane', t: 'the', gb: { w: 'aeroplane' } });
WN('bateau', 'places', 'thing', { w: 'bateau', g: 'm', a: 'def', pw: 'bateaux' }, { w: 'boat', t: 'the' });
WN('moto', 'places', 'thing', { w: 'moto', g: 'f', a: 'def' }, { w: 'motorcycle', t: 'the', gb: { w: 'motorbike' } });
/* Personnes */
WN('oncle', 'people', 'person', { w: 'oncle', g: 'm', a: 'poss' }, { w: 'uncle', t: 'my' });
WN('tante', 'people', 'person', { w: 'tante', g: 'f', a: 'poss' }, { w: 'aunt', t: 'my' });
WN('cousin', 'people', 'person', { w: 'cousin', g: 'm', a: 'poss' }, { w: 'cousin', t: 'my' });
WN('cousine', 'people', 'person', { w: 'cousine', g: 'f', a: 'poss' }, { w: 'cousin', t: 'my' });
WN('infirmiere', 'people', 'person', { w: 'infirmière', g: 'f', a: 'def' }, { w: 'nurse', t: 'the' });
WN('police', 'people', 'person', { w: 'policier', g: 'm', a: 'def' }, { w: 'police officer', t: 'the' });
WN('pompier', 'people', 'person', { w: 'pompier', g: 'm', a: 'def' }, { w: 'firefighter', t: 'the' });
/* Animaux */
WN('poule', 'animals', 'animal', { w: 'poule', g: 'f', a: 'ind' }, { w: 'chicken', t: 'count' });
WN('chevre', 'animals', 'animal', { w: 'chèvre', g: 'f', a: 'ind' }, { w: 'goat', t: 'count' });
WN('ane', 'animals', 'animal', { w: 'âne', g: 'm', a: 'ind' }, { w: 'donkey', t: 'count' });
WN('souris', 'animals', 'animal', { w: 'souris', g: 'f', a: 'ind' }, { w: 'mouse', t: 'count', plw: 'mice' });
WN('tortue', 'animals', 'animal', { w: 'tortue', g: 'f', a: 'ind' }, { w: 'turtle', t: 'count', gb: { w: 'tortoise' } });
WN('ours', 'animals', 'animal', { w: 'ours', g: 'm', a: 'ind' }, { w: 'bear', t: 'count' });
WN('singe', 'animals', 'animal', { w: 'singe', g: 'm', a: 'ind' }, { w: 'monkey', t: 'count' });
WN('elephant', 'animals', 'animal', { w: 'éléphant', g: 'm', a: 'ind' }, { w: 'elephant', t: 'count' });
WN('girafe', 'animals', 'animal', { w: 'girafe', g: 'f', a: 'ind' }, { w: 'giraffe', t: 'count' });
WN('serpent', 'animals', 'animal', { w: 'serpent', g: 'm', a: 'ind' }, { w: 'snake', t: 'count' });
WN('grenouille', 'animals', 'animal', { w: 'grenouille', g: 'f', a: 'ind' }, { w: 'frog', t: 'count' });
WN('abeille', 'animals', 'animal', { w: 'abeille', g: 'f', a: 'ind' }, { w: 'bee', t: 'count' });
WN('papillon', 'animals', 'animal', { w: 'papillon', g: 'm', a: 'ind' }, { w: 'butterfly', t: 'count', plw: 'butterflies' });
WN('escargot', 'animals', 'animal', { w: 'escargot', g: 'm', a: 'ind' }, { w: 'snail', t: 'count' });
/* Jeux et loisirs */
WN('toboggan', 'play', 'verb', { inf: 'faire du toboggan', w: 'toboggan', pp: 'fait du toboggan' }, { v: 'go down the slide', w: 'slide', past: 'went down the slide' });
WN('balancoire', 'play', 'verb', { inf: 'faire de la balançoire', w: 'balançoire', pp: 'fait de la balançoire' }, { v: 'go on the swing', w: 'swing', past: 'went on the swing' });
WN('trottinette', 'play', 'verb', { inf: 'faire de la trottinette', w: 'trottinette', pp: 'fait de la trottinette' }, { v: 'ride my scooter', w: 'scooter', past: 'rode my scooter' });
WN('foot', 'play', 'verb', { inf: 'jouer au foot', w: 'foot', pp: 'joué au foot' }, { v: 'play soccer', w: 'soccer', past: 'played soccer', gb: { v: 'play football', w: 'football', past: 'played football' } });
WN('cadeau', 'play', 'thing', { w: 'cadeau', g: 'm', a: 'ind', pw: 'cadeaux' }, { w: 'present', t: 'count' });
WN('anniversaire', 'play', 'social', { p: "C'est mon anniversaire", w: 'Anniversaire', n: { w: 'anniversaire', g: 'm', a: 'poss' } }, { p: "It's my birthday", w: 'Birthday', n: { w: 'birthday', t: 'my' } });
/* Météo */
WN('neige', 'talk', 'social', { p: 'Il neige', w: 'Il neige', n: { w: 'neige', g: 'f', a: 'part' } }, { p: "It's snowing", w: "It's snowing", n: { w: 'snow', t: 'mass' } });

/* Mots du quotidien, 2e lot (4.28) */
const WN2 = (...a) => { W(...a); WORDS[WORDS.length - 1].since = 428; };
WN2('loup', 'animals', 'animal', { w: 'loup', g: 'm', a: 'ind' }, { w: 'wolf', t: 'count', plw: 'wolves' });
WN2('dauphin', 'animals', 'animal', { w: 'dauphin', g: 'm', a: 'ind' }, { w: 'dolphin', t: 'count' });
WN2('requin', 'animals', 'animal', { w: 'requin', g: 'm', a: 'ind' }, { w: 'shark', t: 'count' });
WN2('trousse', 'things', 'thing', { w: 'trousse', g: 'f', a: 'poss' }, { w: 'pencil case', t: 'my', plw: 'pencil cases' });
WN2('cahier', 'things', 'thing', { w: 'cahier', g: 'm', a: 'poss' }, { w: 'notebook', t: 'my', gb: { w: 'exercise book', plw: 'exercise books' } });
WN2('gourde', 'things', 'thing', { w: 'gourde', g: 'f', a: 'poss' }, { w: 'water bottle', t: 'my', plw: 'water bottles' });
WN2('valise', 'things', 'thing', { w: 'valise', g: 'f', a: 'poss' }, { w: 'suitcase', t: 'my' });
WN2('tasse', 'things', 'thing', { w: 'tasse', g: 'f', a: 'poss' }, { w: 'mug', t: 'my' });
WN2('couteau', 'things', 'thing', { w: 'couteau', g: 'm', a: 'ind', pw: 'couteaux' }, { w: 'knife', t: 'count', plw: 'knives' });
WN2('montre', 'things', 'thing', { w: 'montre', g: 'f', a: 'poss' }, { w: 'watch', t: 'my', plw: 'watches' });
WN2('casquette', 'things', 'thing', { w: 'casquette', g: 'f', a: 'poss' }, { w: 'cap', t: 'my' });
WN2('pantoufles', 'things', 'thing', { w: 'chaussons', g: 'm', a: 'poss', pl: 1 }, { w: 'slippers', t: 'my', pl: 1 });
WN2('baskets', 'things', 'thing', { w: 'baskets', g: 'f', a: 'poss', pl: 1 }, { w: 'sneakers', t: 'my', pl: 1, gb: { w: 'trainers' } });
WN2('oreiller', 'things', 'thing', { w: 'oreiller', g: 'm', a: 'poss' }, { w: 'pillow', t: 'my' });
WN2('lampe', 'things', 'thing', { w: 'lampe', g: 'f', a: 'def' }, { w: 'lamp', t: 'the' });
WN2('poubelle', 'things', 'thing', { w: 'poubelle', g: 'f', a: 'def' }, { w: 'trash can', t: 'the', plw: 'trash cans', gb: { w: 'bin', plw: 'bins' } });
WN2('poupee', 'play', 'thing', { w: 'poupée', g: 'f', a: 'poss' }, { w: 'doll', t: 'my' });
WN2('pousser', 'do', 'verb', { inf: 'pousser', pp: 'poussé', you: 'me pousser' }, { v: 'push', past: 'pushed', you: 'push me' });
WN2('tirer', 'do', 'verb', { inf: 'tirer', pp: 'tiré', you: 'tirer avec moi' }, { v: 'pull', past: 'pulled', you: 'pull with me' });
WN2('acheter', 'do', 'verb', { inf: 'acheter', pp: 'acheté', you: "m'acheter ça" }, { v: 'buy', past: 'bought', you: 'buy me this' });
WN2('payer', 'do', 'verb', { inf: 'payer', pp: 'payé' }, { v: 'pay', past: 'paid' });
WN2('zoo', 'places', 'place', { w: 'zoo', g: 'm', a: 'def' }, { w: 'zoo', t: 'the' });
WN2('musee', 'places', 'place', { w: 'musée', g: 'm', a: 'def' }, { w: 'museum', t: 'the' });
WN2('bibliotheque', 'places', 'place', { w: 'bibliothèque', g: 'f', a: 'def' }, { w: 'library', t: 'the', plw: 'libraries' });
WN2('gare', 'places', 'place', { w: 'gare', g: 'f', a: 'def' }, { w: 'train station', t: 'the', plw: 'train stations', gb: { w: 'station', plw: 'stations' } });
WN2('supermarche', 'places', 'place', { w: 'supermarché', g: 'm', a: 'def' }, { w: 'supermarket', t: 'the' });
WN2('dentiste', 'people', 'person', { w: 'dentiste', g: 'm', a: 'def' }, { w: 'dentist', t: 'the' });
WN2('coiffeur', 'people', 'person', { w: 'coiffeur', g: 'm', a: 'def' }, { w: 'hairdresser', t: 'the' });

/* Ordre d'affichage de certains dossiers (sinon : ordre ci-dessus) */
const FOLDER_ORDER = {
  play: ['jouer', 'ballon', 'tablette', 'regarder', 'livre', 'lire', 'dessiner', 'bulles', 'musique', 'jeuvideo', 'crayons', 'peindre', 'danser', 'chanter', 'cubes', 'construire', 'puzzle', 'petitevoiture', 'cachecache', 'courir', 'sauter', 'robot', 'dinosaure', 'camion', 'pedaler', 'nager',
    'toboggan', 'balancoire', 'trottinette', 'foot', 'cadeau', 'anniversaire', 'poupee']
};

/* Étapes de langage (1 à 5). Une étape montre ses mots et ceux des étapes d'avant.
   1 Premiers mots : demander, refuser, choisir en un appui (objets du quotidien, personnes, animaux familiers).
   2 Deux mots : début de phrase + mot ; couleurs, grand/petit, plus de verbes et de lieux.
   3 Petites phrases : 3-4 mots, description (adjectifs), questions où/quoi/qui.
   4 Phrases complètes : parler des autres (il, elle, nous), du passé et du futur, relier (et, parce que, après).
   5 Raconter : tous les pronoms, mais, alors, quand ; tout le vocabulaire. */
const LVL1 = ['eau', 'lait', 'jus', 'gouter', 'pain', 'pomme', 'banane', 'gateau', 'manger', 'boire', 'dormir', 'aider', 'sortir', 'calin', 'bain', 'arreter',
  'jouer', 'ballon', 'tablette', 'regarder', 'livre', 'dessiner', 'bulles', 'musique', 'maman', 'papa', 'frere', 'soeur', 'mamie', 'papi', 'maitresse', 'chien',
  'chat', 'oiseau', 'poisson', 'doudou', 'casque', 'manteau', 'chaussures', 'maison', 'ecole', 'parc', 'dehors', 'content', 'triste', 'colere', 'fatigue', 'faim',
  'soif', 'malade', 'peur', 'bonjour', 'aurevoir', 'merci', 'svp', 'jsp', 'regarde', 'amoi', 'atoi'];
const LVL3 = ['soupe', 'poulet', 'oeuf', 'carotte', 'fromage', 'cereales', 'regard', 'ecouter', 'parler', 'prendre', 'ouvrir', 'fermer', 'attendre', 'mains',
  'brosser', 'habiller', 'reposer', 'rentrer', 'bisou', 'nager', 'pedaler', 'tshirt', 'pantalon', 'chaussettes', 'bonnet', 'docteur', 'piscine', 'plage', 'chaud',
  'froid', 'calme', 'quoi', 'qui', 'ou', 'sdb', 'cuisine', 'magasin', 'jardin', 'lunettes', 'mouchoir', 'telephone', 'velo', 'tele', 'surpris', 'inquiet', 'bon',
  'peutetre', 'moiaussi', 'drole', 'beurk', 'orange', 'rose', 'violet', 'noir', 'blanc', 'marron', 'beau', 'propre', 'sale', 'casse', 'gentil', 'cheval',
  'mouton', 'lion', 'garcon', 'fille',
  /* 4.27 */ 'cafe', 'the', 'beurre', 'confiture', 'arbre', 'fleur', 'soleil', 'lune', 'conduire', 'couper', 'nettoyer', 'jambon', 'viande', 'compote', 'thermometre', 'ordinateur', 'ciseaux', 'colle', 'parapluie', 'chapeau', 'echarpe', 'gants', 'moto', 'police',
  'pompier', 'chevre', 'ane', 'escargot', 'abeille', 'serpent', 'anniversaire',
  /* 4.28 */ 'loup', 'dauphin', 'requin', 'trousse', 'cahier', 'valise', 'couteau', 'montre', 'lampe', 'poubelle', 'acheter', 'payer', 'musee', 'bibliotheque', 'gare', 'coiffeur'];
const LVL4 = ['telephoner', 'cuisiner', 'ranger', 'lever', 'coucher', 'chercher', 'promener', 'asseoir', 'changer', 'construire', 'cachecache', 'peindre', 'sauter',
  'jeuvideo', 'pourquoi', 'quand', 'comment', 'pasdire', 'je', 'tu', 'il', 'elle', 'nous', 'hier', 'aujourdhui', 'demain', 'maintenant', 'et', 'parceque', 'apres',
  'joyeusement', 'vite', 'doucement', 'lentement', 'beautemps', 'pluie', 'neige'];
const LVL5 = ['on', 'vous', 'ils', 'elles', 'mais', 'alors', 'quandc'];
WORDS.forEach((w) => { w.lvl = w.cat === 'small' ? 1 : LVL1.includes(w.id) ? 1 : LVL3.includes(w.id) ? 3 : LVL4.includes(w.id) ? 4 : LVL5.includes(w.id) ? 5 : 2; });
/* Ancienne échelle (1 à 3) → nouvelle : aucun mot connu ne disparaît */
const LVL_FROM_V1 = { 1: 1, 2: 3, 3: 5 };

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
  oreille: { fr: { w: 'oreille', g: 'f' }, en: { w: 'ear' }, lr: 1 },
  nez: { fr: { w: 'nez', g: 'm' }, en: { w: 'nose' } },
  dents: { fr: { w: 'dents', g: 'f', pl: 1 }, en: { w: 'teeth', pl: 1 } },
  gorge: { fr: { w: 'gorge', g: 'f' }, en: { w: 'throat' } },
  cou: { fr: { w: 'cou', g: 'm' }, en: { w: 'neck' } },
  poitrine: { fr: { w: 'poitrine', g: 'f' }, en: { w: 'chest' } },
  ventre: { fr: { w: 'ventre', g: 'm' }, en: { w: 'tummy' } },
  dos: { fr: { w: 'dos', g: 'm' }, en: { w: 'back' } },
  fesses: { fr: { w: 'fesses', g: 'f', pl: 1 }, en: { w: 'bottom' } },
  bras: { lr: 1, fr: { w: 'bras', g: 'm' }, en: { w: 'arm' } },
  main: { lr: 1, fr: { w: 'main', g: 'f' }, en: { w: 'hand' } },
  jambe: { lr: 1, fr: { w: 'jambe', g: 'f' }, en: { w: 'leg' } },
  genou: { lr: 1, fr: { w: 'genou', g: 'm' }, en: { w: 'knee' } },
  pied: { lr: 1, fr: { w: 'pied', g: 'm' }, en: { w: 'foot' } }
};
const PAIN_KIND = [
  { id: 'pique', fr: 'Ça pique', en: 'It stings' },
  { id: 'brule', fr: 'Ça brûle', en: 'It burns' },
  { id: 'tape', fr: 'Ça tape', en: "It's throbbing" },
  { id: 'gratte', fr: 'Ça gratte', en: "It's itchy" }
];

/* Émotions et besoins (écran Émotions). L'adulte peut en ajouter, masquer, réordonner. */
const EMOTIONS = ['content', 'triste', 'colere', 'peur', 'fatigue', 'calme', 'surpris', 'malade', 'inquiet'];
const EMO_BANK = ['fier', 'frustre', 'excite', 'ennuie', 'decu', 'gene', 'timide', 'degoute', 'stresse', 'perdu', 'jaloux', 'enerve', 'seule', 'faim', 'soif', 'chaud', 'froid'];
const NEEDS = [
  { id: 'pause', fr: "J'ai besoin d'une pause", en: 'I need a break', w: { fr: 'Pause', en: 'Break' } },
  { id: 'casque', fr: 'Je veux mon casque', en: 'I want my headphones', w: { fr: 'Casque', en: 'Headphones' } },
  { id: 'bruit', fr: 'Il y a trop de bruit', en: "It's too loud", w: { fr: 'Trop de bruit', en: 'Too loud' } },
  { id: 'lumiere', fr: 'Il y a trop de lumière', en: "It's too bright", w: { fr: 'Trop de lumière', en: 'Too bright' } },
  { id: 'seul', fr: 'Je veux être tranquille', en: 'I want some quiet time', w: { fr: 'Tranquille', en: 'Quiet time' } },
  { id: 'bouger', fr: "J'ai besoin de bouger", en: 'I need to move', w: { fr: 'Bouger', en: 'Move' } },
  { id: 'calin', fr: 'Je veux un câlin', en: 'I want a hug', w: { fr: 'Câlin', en: 'Hug' } },
  { id: 'aide', fr: "Aide-moi, s'il te plaît", en: 'Help me, please', w: { fr: 'Aide', en: 'Help' } },
  { id: 'trop', fr: "C'est trop pour moi", en: "It's too much for me", w: { fr: "C'est trop", en: 'Too much' } },
  { id: 'touche', fr: 'Ne me touche pas', en: "Don't touch me", w: { fr: 'Pas toucher', en: "Don't touch" } },
  { id: 'letemps', fr: 'Laisse-moi le temps', en: 'Give me time', w: { fr: 'Le temps', en: 'Time' }, ic: 'attends' },
  { id: 'coin', fr: 'Je veux aller dans mon coin calme', en: 'I want to go to my calm corner', w: { fr: 'Coin calme', en: 'Calm corner' } },
  { id: 'dehors', fr: 'Je veux aller dehors', en: 'I want to go outside', w: { fr: 'Dehors', en: 'Outside' } },
  { id: 'asseoir', fr: "Je veux m'asseoir", en: 'I want to sit down', w: { fr: "M'asseoir", en: 'Sit down' } },
  { id: 'doudou', fr: 'Je veux mon doudou', en: 'I want my teddy', w: { fr: 'Doudou', en: 'Teddy' } },
  { id: 'eteindre', fr: 'Tu peux éteindre la lumière ?', en: 'Can you turn off the light?', w: { fr: 'Éteindre', en: 'Lights off' } },
  { id: 'medicament', fr: "J'ai besoin de mon médicament", en: 'I need my medicine', w: { fr: 'Médicament', en: 'Medicine' } }
];
const NEEDS_DEFAULT = ['pause', 'casque', 'bruit', 'lumiere', 'seul', 'bouger', 'calin', 'aide'];
const SYMPTOMS = [
  { id: 'vomir', fr: "J'ai envie de vomir", en: 'I feel like throwing up', gb: 'I feel sick', w: { fr: 'Vomir', en: 'Throw up', gb: 'Feel sick' } },
  { id: 'tourne', fr: "J'ai la tête qui tourne", en: 'I feel dizzy', w: { fr: 'La tête tourne', en: 'Dizzy' } },
  { id: 'respire', fr: "J'ai du mal à respirer", en: "I can't breathe well", w: { fr: 'Respirer', en: 'Breathing' } },
  { id: 'fievre', fr: "Je crois que j'ai de la fièvre", en: 'I think I have a fever', gb: 'I think I have a temperature', w: { fr: 'Fièvre', en: 'Fever', gb: 'Temperature' } },
  { id: 'tombe', fr: 'Je suis tombé', ff: 'Je suis tombée', en: 'I fell over', w: { fr: 'Tombé', ff: 'Tombée', en: 'Fell' } },
  { id: 'cogne', fr: 'Je me suis cogné', ff: 'Je me suis cognée', en: 'I bumped myself', w: { fr: 'Cogné', ff: 'Cognée', en: 'Bumped' } },
  { id: 'saigne', fr: 'Ça saigne', en: "It's bleeding", w: { fr: 'Ça saigne', en: 'Bleeding' } },
  { id: 'toux', fr: 'Je tousse', en: "I'm coughing", w: { fr: 'Je tousse', en: 'Cough' } },
  { id: 'nezcoule', fr: "J'ai le nez qui coule", en: 'I have a runny nose', w: { fr: 'Nez qui coule', en: 'Runny nose' } },
  { id: 'ventreva', fr: "J'ai la diarrhée", en: 'I have diarrhea', gb: 'I have diarrhoea', w: { fr: 'Diarrhée', en: 'Diarrhea', gb: 'Diarrhoea' } },
  { id: 'maldormi', fr: "J'ai mal dormi", en: "I didn't sleep well", w: { fr: 'Mal dormi', en: 'Bad sleep' } },
  { id: 'medicament', fr: "J'ai besoin de mon médicament", en: 'I need my medicine', w: { fr: 'Médicament', en: 'Medicine' } },
  { id: 'docteur', fr: 'Je veux voir le docteur', en: 'I want to see the doctor', w: { fr: 'Docteur', en: 'Doctor' } }
];
const PAIN_SINCE = [
  { id: 'now', fr: 'Ça vient de commencer', en: 'It just started', w: { fr: 'Juste maintenant', en: 'Just now' } },
  { id: 'morning', fr: 'Ça a commencé ce matin', en: 'It started this morning', w: { fr: 'Ce matin', en: 'This morning' } },
  { id: 'yesterday', fr: 'Ça a commencé hier', en: 'It started yesterday', w: { fr: 'Hier', en: 'Yesterday' } },
  { id: 'days', fr: 'Ça dure depuis plusieurs jours', en: "It's been going on for days", w: { fr: 'Plusieurs jours', en: 'Several days' } }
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

if (typeof module !== 'undefined') module.exports = { FOLDER_ORDER, STARTERS, CATS, WORDS, CORE, BODY, PAIN_KIND, EMOTIONS, EMO_BANK, NEEDS, NEEDS_DEFAULT, SYMPTOMS, PAIN_SINCE, ACTIVITIES, DEFAULT_DAY };
