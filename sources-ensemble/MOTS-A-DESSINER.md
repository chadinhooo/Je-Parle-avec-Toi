# Mots du quotidien à ajouter, chacun avec son pictogramme

État de départ (4.26.0) : les 277 mots de l'appli ont tous un dessin ou une tuile écrite.
Un mot ajouté à la main par un adulte, sans image choisie, reçoit l'étoile par défaut.
Environ 1 180 mots courants sont connus de la détection (guess.js) mais n'existent pas comme mots de l'appli.
Ci-dessous : ceux qui servent le plus au quotidien. Lot A = d'abord. Lot B = ensuite.

## Lot A : les plus utiles (60)
- Nourriture (12) : tomate, glace, crêpe, poire, raisin, salade, viande, jambon, compote, beurre, sandwich, croissant
- Boissons et repas (6) : café, thé, verre, assiette, fourchette, cuillère
- Maison et objets (14) : lit, table, chaise, porte, fenêtre, clés, sac à dos, brosse à dents, savon, serviette, couverture, tétine, couche, peluche
- Vêtements (6) : veste, robe, pull, short, bottes, baskets
- Santé (5) : médicament, pansement, thermomètre, tousser, mal de tête
- Lieux et transports (9) : boulangerie, supermarché, pharmacie, classe, cantine, bus, train, avion, bateau
- Personnes (4) : oncle, tante, cousin, infirmière
- Météo (4) : soleil, pluie, neige, lune

## Lot B : ensuite (environ 60)
- Animaux (14) : éléphant, singe, tortue, grenouille, girafe, ours, loup, souris, papillon, abeille, araignée, dauphin, serpent, poule
- Nourriture (10) : saucisse, nuggets, confiture, sucre, haricots, petits pois, concombre, pomme de terre, brioche, clémentine
- Vêtements et objets (14) : jupe, casquette, gants, écharpe, pantoufles, montre, trousse, cahier, gourde, valise, tasse, bouteille, couteau, nuage
- Actions (12) : marcher, écrire, couper, laver, nettoyer, pleurer, rire, acheter, payer, conduire, pousser, tirer
- Jeux (8) : toboggan, balançoire, trampoline, cartes, jeu de société, poupée, ciseaux, colle
- Lieux et métiers (6) : zoo, musée, bibliothèque, gare, dentiste, pompier

## Règles pour chaque mot
- Dessin dans pictos.js (grille 64×64, trait d'encre, aplats), comme les autres : aucune licence tierce.
- Mot dans words.js (dossier, nature = couleur Fitzgerald, fiche FR + EN, article et genre justes).
- Mot connu de la détection (test_guess.js) : « piscine » existe déjà, donc un mot ajouté ne crée plus de doublon.
- Test de grammaire à chaque lot ; contrôle visuel du dessin à 64 px, en clair et en sombre.
