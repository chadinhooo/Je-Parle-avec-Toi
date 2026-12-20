# Créer l'abonnement dans Google Play et l'App Store

L'appli (version 4.25.0) sait déjà afficher l'offre, lancer l'essai, s'abonner, restaurer et vérifier l'abonnement.
Il reste à créer le produit dans les deux consoles, **avec exactement les noms ci-dessous**, sinon l'appli ne le
trouvera pas (elle affichera « L'offre ne se charge pas »).

Rien de tout ça n'a encore été essayé avec un vrai store : il faudra le tester avec un compte de test (étapes plus bas).

## Les noms à recopier exactement

| Quoi | Valeur |
|---|---|
| Identifiant du produit (Google et Apple) | `abonnement_mensuel` |
| Google : forfait de base (base plan) | `mensuel` (renouvellement automatique, tous les 1 mois) |
| Google : offre d'essai | `essai-2-mois` (essai gratuit de 2 mois, nouveaux clients) |
| Apple : groupe d'abonnements | `Je Parle avec Toi` |
| Prix | 3,99 € en France (les stores proposent les prix des autres pays) |

## Ce que fait l'appli (pour savoir quoi vérifier)

- Un seul écran, « Abonnement mensuel », comme sur un site : juste après le premier lancement, puis chaque fois qu'il
  n'y a pas d'abonnement en cours. Rien d'autre n'est accessible (ton choix : « abonnement ou rien »).
- Le texte de l'offre (durée de l'essai, prix) vient **du store**, pas de l'appli : si tu changes le prix dans la console,
  l'appli affiche le nouveau prix toute seule.
- Sur cet écran : le gros bouton (essai ou abonnement), le texte du renouvellement, et 4 petits liens : Restaurer mes
  achats (obligatoire chez Apple : nouveau téléphone, appli réinstallée), Exporter une sauvegarde (rien n'est effacé),
  Confidentialité, Conditions. Pas de code : Google et Apple demandent déjà le mot de passe ou Face ID pour payer.
- « Gérer l'abonnement » (arrêter, changer de carte) : Espace parents › Abonnement.
- Règle stricte : le store dit « non » → écran d'abonnement tout de suite. Sans réseau : le dernier « oui » vaut 3 jours
  (Android) ou jusqu'à la fin de la période payée + 1 jour (iPhone), et plus du tout si l'horloge du téléphone est reculée.
  Jamais de réponse du store → écran d'abonnement.
- Limite honnête : sans serveur, une version piratée de l'appli (modifiée par quelqu'un qui s'y connaît) peut contourner
  la vérification, comme pour presque toutes les applis. Un utilisateur normal ne peut pas.

## Comment tester sans payer

1. **Sur le site** : ajoute `?abonnement=demo` à l'adresse (faux store, marqué « Démo »). `?abonnement=off` pour sortir.
2. **Appli Android de test de GitHub** (Releases) : elle utilise aussi le faux store « Démo ». Dans la démo,
   « Gérer l'abonnement » propose d'arrêter l'abonnement, pour voir l'écran de pause.
3. **Vrai store, sans payer** : comptes de test (voir plus bas). C'est la seule façon de vérifier le vrai achat.

> La version envoyée sur les stores doit être construite **sans** `ABONNEMENT=demo`
> (ce réglage est seulement dans les fabrications de test de GitHub : `.github/workflows/android.yml` et `ios.yml`).

## Google Play Console

Avant : compte développeur Google Play, et un **profil de paiement marchand** (il faut la micro-entreprise pour vendre).
Google n'autorise la création d'abonnements qu'après l'envoi d'une première version de l'appli qui contient le module
d'achat (la 4.25.0 l'a).

1. **Monétiser › Produits › Abonnements › Créer un abonnement** : ID `abonnement_mensuel`, nom « Abonnement Je Parle avec Toi ».
2. **Ajouter un forfait de base** : ID `mensuel`, type « Renouvellement automatique », période « 1 mois ».
   Prix : 3,99 € pour la France, puis laisser Google calculer les autres pays. **Activer**.
3. Dans le forfait, **Ajouter une offre** : ID `essai-2-mois`, éligibilité « Acquisition de nouveaux clients »
   (jamais eu cet abonnement), une phase « Essai sans frais » de 2 mois. **Activer**.
4. Réglages de l'abonnement : **délai de grâce** activé (par exemple 7 jours : l'appli reste ouverte pendant que Google
   réessaie un paiement refusé) et **suspension de compte** activée (Google garde l'abonnement le temps que le moyen de
   paiement soit réparé ; pendant ce temps l'appli est en pause, et « Gérer l'abonnement » mène à Google Play).
5. **Paramètres › Test de licence** : ajoute ton adresse Gmail. Avec ce compte, les achats sont des tests sans paiement
   réel, et l'essai et les mois passent en quelques minutes.
6. Les nouveaux comptes personnels doivent faire un **test fermé** (Google demande en ce moment au moins 12 testeurs
   pendant 14 jours avant la mise en production : vérifier le chiffre du moment dans la console).
7. Formulaire « Accès à l'appli » et « Sécurité des données » : voir `reponses-stores.md`.

## App Store Connect (Apple)

Avant : Apple Developer Program (99 $ par an), **Accords, taxes et banque** : signer l'accord « Applications payantes »
et remplir banque et impôts. S'inscrire au **Small Business Program** (commission de 15 % au lieu de 30 %).

1. **Ton appli › Monétisation › Abonnements** : créer le groupe `Je Parle avec Toi`.
2. **Créer un abonnement** : nom de référence « Abonnement mensuel », ID produit `abonnement_mensuel`, durée « 1 mois ».
   Disponibilité : tous les pays. Prix : 3,99 € (France), Apple propose les autres pays.
3. **Localisations** (français et anglais) : nom « Abonnement mensuel » / « Monthly subscription », et une phrase :
   « Toutes les fonctions de l'appli » / « Every feature of the app ».
4. **Offre de lancement** (Introductory Offer) : type « Gratuit », durée « 2 mois », tous les pays, sans date de fin.
5. **Délai de grâce de facturation** (Billing Grace Period) : activer (par exemple 16 jours).
6. **Informations pour l'examen** : une capture de l'écran d'abonnement et une note (voir `reponses-stores.md`).
7. Le **premier** abonnement s'envoie **avec une version de l'appli** : dans la page de la version, rubrique
   « Achats intégrés et abonnements », cocher `abonnement_mensuel`.
8. Dans la fiche de l'appli : ajouter le lien vers les conditions d'utilisation (Apple l'exige pour un abonnement),
   par exemple dans la description : « Conditions d'utilisation : (lien vers conditions.html) ».
9. Dans Xcode (Mac), **Signing & Capabilities** : vérifier que « In-App Purchase » est présent, sinon l'ajouter.
10. **Tester** : **Utilisateurs et accès › Sandbox** : créer un compte de test, puis essayer avec TestFlight.

## Ce qui n'a pas été vérifié

- Aucun achat réel ni de test dans un vrai store (il faut les produits créés, un vrai téléphone et les comptes de test).
- Le module d'achat (@capgo/native-purchases 8.11.2) a été branché d'après son code source et testé avec des réponses
  imitées ; ses vraies réponses sur téléphone peuvent différer. À vérifier pendant le test fermé / TestFlight.
