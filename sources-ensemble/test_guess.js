/* Test de la détection automatique d'un mot ajouté : node sources-ensemble/test_guess.js */
const D = require('./words.js');
Object.assign(global, D);
const GRAMMAR = require('./grammar.js');
global.GRAMMAR = GRAMMAR;
const G = require('./guess.js');
let ok = 0, ko = 0;
const fail = (m) => { ko++; console.log('ÉCHEC', m); };

/* [langue, mot tapé, dossier ouvert (type), attendu] */
const cases = [
  ['fr', 'piscine', null, { k: 'place', a: 'def', g: 'f', known: 'piscine' }],
  ['fr', 'la piscine', null, { k: 'place', a: 'def', g: 'f', bare: 'piscine' }],
  ['fr', 'à la piscine', null, { k: 'place', a: 'def', g: 'f', bare: 'piscine' }],
  ['fr', 'au parc', null, { k: 'place', a: 'def', g: 'm', bare: 'parc' }],
  ['fr', "à l'aquarium", null, { k: 'place', a: 'def', g: 'm', bare: 'aquarium' }],
  ['fr', 'chez Mamie', null, { k: 'place', a: 'chez', bare: 'Mamie' }],
  ['fr', 'chez le dentiste', null, { k: 'place', a: 'chez', bare: 'le dentiste' }],
  ['fr', 'à Paris', null, { k: 'place', a: 'ville', bare: 'Paris' }],
  ['fr', 'Lyon', null, { k: 'place', a: 'ville' }],
  ['fr', 'Carrefour', null, { k: 'place', a: 'ville' }],
  ['fr', 'boulangerie', null, { k: 'place', a: 'def', g: 'f', cat: 'places' }],
  ['fr', 'supermarché', null, { k: 'place', a: 'def', g: 'm' }],
  ['fr', 'zoo', null, { k: 'place', g: 'm' }],
  ['fr', 'IME', null, { k: 'place', a: 'def' }],
  ['fr', 'Jacques', 'place', { k: 'place', a: 'chez' }],
  ['fr', 'Lucas', null, { k: 'person', a: 'name', cat: 'people' }],
  ['fr', 'Léa', null, { k: 'person', a: 'name' }],
  ['fr', 'tonton', null, { k: 'person', a: 'name', g: 'm' }],
  ['fr', 'tata', null, { k: 'person', a: 'name', g: 'f' }],
  ['fr', 'ma tata', null, { k: 'person', a: 'poss', g: 'f', bare: 'tata' }],
  ['fr', 'oncle', null, { k: 'person', a: 'poss', g: 'm' }],
  ['fr', 'orthophoniste', null, { k: 'person', a: 'def' }],
  ['fr', 'infirmière', null, { k: 'person', a: 'def', g: 'f' }],
  ['fr', 'mes grands-parents', null, { k: 'person', a: 'poss', pl: 1 }],
  ['fr', 'yaourt', null, { k: 'food', known: 'yaourt' }],
  ['fr', 'compote', null, { k: 'food', a: 'part', g: 'f' }],
  ['fr', 'croissant', null, { k: 'food', a: 'ind', g: 'm' }],
  ['fr', 'une glace', null, { k: 'food', a: 'ind', g: 'f', bare: 'glace' }],
  ['fr', 'des lasagnes', null, { k: 'food', a: 'part', g: 'f', pl: 1, bare: 'lasagnes' }],
  ['fr', 'épinards', null, { k: 'food', pl: 1, g: 'm' }],
  ['fr', 'du couscous', null, { k: 'food', a: 'part', g: 'm', bare: 'couscous' }],
  ['fr', 'pommes', null, { k: 'food', pl: 1 }],
  ['fr', 'girafe', null, { k: 'animal', g: 'f', cat: 'animals' }],
  ['fr', 'hérisson', null, { k: 'animal', g: 'm' }],
  ['fr', 'chevaux', null, { k: 'animal', pl: 1 }],
  ['fr', 'trampoline', null, { k: 'thing', g: 'm' }],
  ['fr', 'stylos', null, { k: 'thing', pl: 1, g: 'm' }],
  ['fr', 'mon gilet', null, { k: 'thing', a: 'poss', g: 'm', bare: 'gilet' }],
  ['fr', 'mes baskets', null, { k: 'thing', a: 'poss', g: 'f', pl: 1 }],
  ['fr', 'lunettes de soleil', null, { k: 'thing', pl: 1, g: 'f' }],
  ['fr', 'la boîte à musique', null, { k: 'thing', a: 'def', g: 'f', bare: 'boîte à musique' }],
  ['fr', 'petite cuillère', null, { k: 'thing', g: 'f' }],
  ['fr', 'pistolet à eau', null, { k: 'thing', g: 'm' }],
  ['fr', 'faire du vélo', null, { k: 'verb', known: 'pedaler' }],
  ['fr', 'faire du roller', null, { k: 'verb' }],
  ['fr', 'se baigner', null, { k: 'verb' }],
  ["fr", "s'habiller", null, { k: 'verb' }],
  ['fr', 'colorier', null, { k: 'verb', cat: 'do' }],
  ['fr', 'bricoler', null, { k: 'verb' }],
  ['fr', 'descendre', null, { k: 'verb' }],
  ['fr', 'aller au cinéma', null, { k: 'verb' }],
  ['fr', 'jouer au foot', null, { k: 'verb' }],
  ['fr', 'goûter', null, { k: 'food' }],
  ['fr', 'dîner', null, { k: 'food' }],
  ['fr', 'escalier', null, { k: 'thing' }],
  ['fr', 'papier', null, { k: 'thing' }],
  ['fr', 'énervé', null, { k: 'feel' }],
  ['fr', 'peureux', null, { k: 'feel' }],
  ['fr', 'sportif', null, { k: 'feel' }],
  ['fr', 'adorable', null, { k: 'feel' }],
  ['fr', 'gris', null, { k: 'feel', cat: 'colors' }],
  ['fr', 'café', null, { k: 'food' }],
  ['fr', 'été', null, { k: 'thing' }],
  ['fr', 'table', null, { k: 'thing', g: 'f' }],
  ['fr', 'bonne nuit', null, { k: 'social', cat: 'talk' }],
  ['fr', 'je veux du pain', null, { k: 'social' }],
  ["fr", "j'ai mal", null, { k: 'social' }],
  ['fr', "c'est bon", null, { k: 'social' }],
  ['fr', 'merci', null, { k: 'social' }],
  ['fr', 'On y va ?', null, { k: 'social' }],
  ['fr', 'superman', null, { k: 'thing' }],
  ['fr', 'taboulé', 'food', { k: 'food' }],
  ['fr', 'kumquat', 'food', { k: 'food', a: 'part' }],
  ['fr', 'ornithorynque', 'animal', { k: 'animal' }],
  ['fr', 'vélo', null, { k: 'thing', known: 'velo' }],
  ['en', 'pool', null, { k: 'place', t: 'the', known: 'piscine' }],
  ['en', 'the library', null, { k: 'place', t: 'the', bare: 'library' }],
  ['en', 'to the zoo', null, { k: 'place', t: 'the', bare: 'zoo' }],
  ['en', 'school', null, { k: 'place', t: 'none' }],
  ['en', 'church', null, { k: 'place', t: 'none' }],
  ["en", "Grandma's house", null, { k: 'place', t: 'house', bare: 'Grandma' }],
  ["en", "to Grandma's", null, { k: 'place', t: 'none', bare: "Grandma's" }],
  ['en', 'London', null, { k: 'place', t: 'none' }],
  ['en', 'Walmart', null, { k: 'place', t: 'none' }],
  ['en', 'Jack', 'place', { k: 'place', t: 'house' }],
  ['en', 'Lucy', null, { k: 'person', t: 'name' }],
  ['en', 'nana', null, { k: 'person', t: 'name' }],
  ['en', 'my uncle', null, { k: 'person', t: 'my', bare: 'uncle' }],
  ['en', 'aunt', null, { k: 'person', t: 'my' }],
  ['en', 'nurse', null, { k: 'person', t: 'the' }],
  ['en', 'grapes', null, { k: 'food', known: 'raisin' }], /* mot de l'appli depuis 4.27 */
  ['en', 'grape', null, { k: 'food' }],
  ['en', 'pear', null, { k: 'food', t: 'count' }],
  ['en', 'some honey', null, { k: 'food', t: 'mass', bare: 'honey' }],
  ['en', 'a pen', null, { k: 'thing', t: 'count', bare: 'pen' }],
  ['en', 'giraffe', null, { k: 'animal' }],
  ['en', 'scooter', null, { known: 'trottinette' }], /* « faire de la trottinette » depuis 4.27 */
  ['en', 'cherry', null, { k: 'food', known: 'cerise' }],
  ['en', 'knives', null, { k: 'thing', known: 'couteau', pl: 1 }],
  ['en', 'mice', null, { k: 'animal', known: 'souris', pl: 1 }],
  ['fr', 'couteaux', null, { k: 'thing', known: 'couteau', pl: 1 }],
  ['fr', 'la poupée', null, { k: 'thing', known: 'poupee' }],
  ['fr', 'chaussons', null, { k: 'thing', known: 'pantoufles', pl: 1 }],
  ['en', 'trainers', null, { k: 'thing', known: 'baskets', pl: 1 }],
  ['fr', 'pousser', null, { k: 'verb', known: 'pousser' }],
  ['fr', 'cerise', null, { k: 'food', known: 'cerise' }],
  ['fr', 'fourchettes', null, { k: 'thing', known: 'fourchette', pl: 1 }],
  ['fr', 'pharmacie', null, { k: 'place', known: 'pharmacie' }],
  ['fr', 'la trottinette', null, { k: 'thing', a: 'def', g: 'f' }], /* avec article : la chose, pas l'action */
  ['fr', 'trottinette', null, { k: 'verb', known: 'trottinette' }],
  ['en', 'my scooter', null, { k: 'thing', t: 'my' }],
  ['en', 'sneakers', null, { k: 'thing', pl: 1 }],
  ['en', 'trampoline', null, { k: 'thing', t: 'the' }],
  ['en', 'to swim', null, { k: 'verb', vbare: 'swim' }],
  ['en', 'ride my bike', null, { k: 'verb', known: 'pedaler' }],
  ['en', 'go swimming', null, { k: 'verb' }],
  ['en', 'bake', null, { k: 'verb' }],
  ['en', 'play outside', null, { k: 'verb' }],
  ['en', 'tired', null, { k: 'feel', known: 'fatigue' }],
  ['en', 'frustrated', null, { k: 'feel' }],
  ['en', 'grumpy', null, { k: 'feel' }],
  ['en', 'gray', null, { k: 'feel', cat: 'colors' }],
  ['en', 'I want juice', null, { k: 'social' }],
  ['en', 'good night', null, { k: 'social' }],
  ['en', 'ice cream', null, { k: 'food' }],
  ['en', 'hippo', null, { k: 'animal' }],
  ['en', 'kumquat', 'food', { k: 'food', t: 'mass' }],
  ['en', 'YMCA', null, { k: 'place', t: 'the' }]
];
cases.forEach(([lang, w, ctx, exp]) => {
  const g = G.guess(w, lang, ctx);
  const bad = Object.keys(exp).filter((k) => (g || {})[k] !== exp[k]);
  if (!g || bad.length) fail(`${lang} « ${w} » : attendu ${JSON.stringify(exp)}, obtenu ${JSON.stringify(g)}`); else ok++;
});

/* Rien ne doit planter, et le mot reste lisible (pas de mot vide) */
['', ' ', 'a', '?', "l'", 'le', 'la ', 'chez ', 'à ', 'to ', 'the ', "'s house", '123', '🙂', 'Ç', 'ÉCOLE', 'a b c d e f'].forEach((w) => {
  ['fr', 'en-US', 'en-GB'].forEach((lang) => { try { const g = G.guess(w, lang); if (g && g.bare !== undefined && !String(g.bare).trim() && w.trim()) fail(`« ${w} » (${lang}) : mot vide`); else ok++; } catch (e) { fail(`« ${w} » (${lang}) plante : ${e.message}`); } });
});

/* Chaque entrée du dictionnaire donne une phrase correcte, sans « undefined » ni mot vide */
const mk = (lang, w, g) => {
  const fr = lang === 'fr', k = g.k, base = { w: g.bare || w };
  let d;
  if (k === 'verb') d = fr ? { inf: w, w } : { v: g.vbare || w, w: g.vbare || w };
  else if (k === 'feel') d = fr ? { m: w, w } : { w };
  else if (k === 'social') d = { p: w, w };
  else d = Object.assign(base, fr ? { g: g.g || 'm', a: g.a || 'def', pl: g.pl } : { t: g.t || 'the', pl: g.pl });
  return { id: 'u_test', custom: 1, cat: g.cat, k, [fr ? 'fr' : 'en']: d };
};
let sent = 0;
['fr', 'en'].forEach((lang) => {
  Object.keys(G.DICT[lang]).forEach((key) => {
    const g = G.guess(key, lang); if (!g) return fail('aucune proposition pour ' + key);
    const w = mk(lang, key, g), L = lang === 'fr' ? 'fr' : 'en-US';
    const st = k => ({ t: 'st', id: k });
    const start = g.k === 'person' ? 'where' : g.k === 'place' ? 'go' : g.k === 'feel' ? 'am' : 'want';
    let out;
    try { out = GRAMMAR.compose([st(start), { t: 'w', w }], L, { g: 'm' }); } catch (e) { return fail(`${lang} ${key} plante : ${e.message}`); }
    if (!out || /undefined|null|NaN|  /.test(out)) fail(`${lang} ${key} → « ${out} »`); else { ok++; sent++; }
  });
});

/* Genre : mesure des règles seules (sans dictionnaire ni liste d'exceptions) sur des noms courants */
const NOUNS_F = 'aspirine,citerne,vitrine,écuelle,ficelle,cuvette,serrure,facture,rature,bordure,mangeoire,nageoire,pommade,promenade,tornade,randonnée,cheminée,soirée,matinée,fusée,allée,épaule,tartelette,bicyclette,camionnette,galerie,sortie,partie,loterie,écurie,guirlande,lavande,commande,pelouse,ventouse,agrafeuse,berceuse,fermeture,nature,cabine,machine,vitamine,colline,narine,lessive,salive,gencive,locomotive,capsule,pilule,cellule,ampoule,boule,foule,rigole,gondole,coupole,girouette,poussière,théière,soupière,chaudière,glacière,tanière,frontière,prière,bière,étape,grappe,nappe,soucoupe,coupe,tulipe,pipe,équipe,grippe,allumette,raquette,maquette,étiquette,lunette,cacahuète,comète,planète,tempête,fête,tête,bête,noisette,palette,savonnette,caresse,vitesse,adresse,promesse,jeunesse,finesse,faiblesse,tendresse,chance,danse,défense,réponse,dépense,absence,patience,essence,naissance,enfance,confiance,balance,ambiance,distance,ordonnance,liberté,santé,beauté,bonté,fierté,amitié,moitié,pitié,addition,émotion,punition,décision,question,réunion,opinion,station,attention,potion,lotion,invention,flèche,mèche,bûche,ruche,cruche,bouche,louche,touche,niche,affiche,friche,roche,pioche,sacoche,broche,moustache,tache,hache,cache,trace,grimace,surface,menace,éclipse,rivière,salade,chaussette,montagne,campagne,araignée,ligne,vigne,cuisine,usine,farine,chemise,valise,cerise,surprise,église,bise,brise,crise,devise,marquise'.split(',');
const NOUNS_M = 'bouchon,chausson,cornichon,flocon,oignon,moulin,matin,chemin,bassin,marin,bouton,carton,talon,wagon,marteau,râteau,drapeau,pinceau,poteau,plateau,ruisseau,réseau,anneau,voyage,visage,étage,galop,trou,genou,pou,clou,coup,cou,bec,cadre,ordre,cercle,muscle,meuble,sifflet,carnet,filet,chalet,volet,brouillard,épinard,trottoir,arrosoir,orteil,sommeil,appareil,éventail,portail,rail,journal,bocal,signal,animal,métal,tunnel,hamac,tabac,doigt,toit,fruit,bruit,bout,goût,cheveu,pneu,lieu,milieu,bonheur,moteur,ascenseur,kilo,judo,dessert,concert,transport,sport,effort,nord,bord,accord,record,jour,amour,retour,mot,haricot,légume,rhume,album,disque,risque,plastique,vestiaire,salaire,piège,siège,mélange,ange,groupe,monde,lierre,cirque,rêve,fleuve,stade,crocodile,reptile,mobile,rire,sourire,navire,vampire,pollen,examen,diplôme,fantôme,cartable,câble,diable,sucre,arbre,nombre,timbre,membre,litre,mètre,centre,ventre,filtre,monstre,titre,chapitre,orchestre,sel,ciel,miel,hôtel,lit,riz,nez,prix,bras,repas,radis,tapis,pied,dos,os,fil,outil,pull,bol,sol,col,vol,fer,cuir,soir,espoir,devoir,couteau,jeudi,lundi,midi,parapluie,génie,incendie,musée,lycée,squelette,problème,système,thème,poème,programme,téléphone,micro,orage,fromage,nuage,garage,village,coquillage,déguisement,médicament,vêtement,bâtiment,instrument,aliment,moment,tournevis'.split(',');
let gf = 0, gt = 0, gfull = 0;
[[NOUNS_F, 'f'], [NOUNS_M, 'm']].forEach(([L, want]) => L.forEach((n) => { gt++; if (G.genderRule(n) === want) gf++; if (G.gender(n) === want) gfull++; }));
const pr = (x) => Math.round((100 * x) / gt);
console.log(`Genre de ${gt} noms courants : règles seules justes à ${pr(gf)} %, avec dictionnaire et exceptions ${pr(gfull)} %.`);
if (pr(gf) < 80) fail('règles de genre trop souvent fausses (' + pr(gf) + ' %)'); else ok++;

console.log(`${ok}/${ok + ko} vérifications de la détection (${cases.length} mots, ${sent} phrases du dictionnaire)`);
if (ko) process.exit(1);
