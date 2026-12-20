# Être en règle avant de publier « Je Parle avec Toi »

Guide préparé le 20/12/2026 pour la version 4.24.0. Il dit ce qui est déjà prêt, ce que tu dois compléter
et les points à faire vérifier. **Je ne suis pas avocat** : ces documents sont de bons brouillons, écrits d'après
ce que fait vraiment l'appli, mais une relecture par un professionnel reste conseillée avant de vendre
(voir la partie 6).

## 1. Ce qui est déjà prêt

| Document | Où | À quoi il sert |
|---|---|---|
| Politique de confidentialité (FR) | `ensemble/confidentialite.html` | Obligatoire (RGPD, Google Play, App Store) |
| Privacy policy (EN) | `ensemble/privacy.html` | Même chose pour les pays anglophones |
| Conditions d'utilisation et mentions légales (FR) | `ensemble/conditions.html` | Mentions légales obligatoires en France + règles d'usage |
| Terms of use and legal notice (EN) | `ensemble/terms.html` | Même chose en anglais |
| Registre des traitements | `legal/registre-des-traitements.md` | Document interne RGPD (à garder, pas à publier) |
| Réponses pour les stores | `legal/reponses-stores.md` | Ce qu'il faut cocher dans Google Play et l'App Store |

Ces 4 pages sont en ligne (liens ci-dessous) et dans l'appli : Espace parents › À propos. Elles marchent aussi
sans Internet.

- https://chadinhooo.github.io/Je-Parle-avec-Toi/ensemble/confidentialite.html : c'est **ce lien** qu'on donne
  à Google Play et à l'App Store (« URL de la politique de confidentialité »).
- https://chadinhooo.github.io/Je-Parle-avec-Toi/ensemble/conditions.html

Ce qui rend l'appli simple à mettre en règle : **rien ne part chez toi**. Pas de compte, pas de publicité,
pas de statistiques, pas de serveur. Tu ne reçois aucune donnée des familles, donc la plupart des obligations
lourdes du RGPD (consentement, analyse d'impact, sous-traitants, délégué à la protection des données)
ne s'appliquent pas tant que ça reste comme ça.

## 2. Ce que tu dois compléter (les passages surlignés en jaune)

Dans les 4 pages, remplace chaque `[ … ]` surligné :

1. **Ton identité d'éditeur** : nom et prénom (ou nom de l'entreprise), statut, numéro SIREN/SIRET, adresse, téléphone.
   Pour vendre, tu agis en professionnel : ces mentions sont obligatoires et doivent être exactes.
2. **Une adresse e-mail de contact.** Conseil : crée une adresse dédiée (par exemple contact@ ton futur nom de domaine,
   ou une adresse Gmail/Outlook réservée à l'appli), plutôt que ton adresse personnelle.
3. **Le directeur de la publication** : c'est toi, si tu es seul.
4. **Le téléphone de l'hébergeur** (GitHub), demandé par la loi dans les mentions légales : à recopier depuis le site de GitHub.
5. **Le prix** : rempli (essai gratuit de 2 mois géré par le store, puis 3,99 € par mois). Reste le passage sur le
   **droit de rétractation**, à faire vérifier par un juriste (partie 3 des conditions).
6. **Le médiateur de la consommation** (partie 10 des conditions) : voir la partie 4 ci-dessous.

Dis-moi simplement tes informations quand tu les as : je les mets en place, partout et en deux langues.

## 3. Avant de vendre : les démarches

1. **Un statut pour vendre.** Le plus simple : micro-entreprise (auto-entrepreneur), à déclarer gratuitement sur
   formalites.entreprises.gouv.fr. Tu obtiens un numéro SIRET. Activité : édition de logiciels. Le régime fiscal exact
   (BNC ou BIC) se confirme à la déclaration ou avec un comptable.
2. **Les impôts.** Pour les ventes dans l'Union européenne, Google et Apple collectent en général la TVA à ta place ;
   tu déclares ensuite ce qu'ils te versent (URSSAF). À vérifier au moment de créer les comptes développeur.
3. **Le nom.** Avant de dépenser de l'argent en communication, vérifie que « Je Parle avec Toi » / « I Talk With You »
   est libre : base des marques de l'INPI (data.inpi.fr), base européenne (EUIPO), et recherche dans les stores.
   Pour le protéger : dépôt de marque à l'INPI (environ 190 € pour une classe, à vérifier sur inpi.fr ;
   classes utiles : 9 pour le logiciel, éventuellement 41 pour l'éducation).
4. **Les comptes développeur** : Google Play (paiement unique) et Apple Developer (99 $ par an).
5. **Garde des preuves de création** : l'historique Git du projet date chaque modification (pictogrammes, code).
   C'est utile si quelqu'un copie l'appli.

## 4. Les points à faire vérifier par un professionnel

### a) Dispositif médical : le point le plus important

En Europe, un logiciel destiné à « compenser un handicap » peut être considéré comme un **dispositif médical**
(règlement européen 2017/745). Une appli de communication pour des personnes autistes non verbales ou aphasiques
après un AVC pourrait entrer dans cette définition. À ma connaissance, certains logiciels de communication vendus
en Europe sont déclarés comme dispositifs médicaux de classe I (la classe la plus simple).

**Je ne peux pas trancher ce point.** Si c'est le cas, il faudra avant de vendre en Europe : un dossier technique,
une analyse des risques, une déclaration de conformité et le marquage CE (classe I : pas d'organisme extérieur à
payer, mais un vrai travail de documentation), plus une inscription dans la base européenne EUDAMED.

Ce que je te conseille :
- poser la question à l'ANSM (ansm.sante.fr) ou à un consultant en réglementation des dispositifs médicaux ;
  la BPI, la CCI ou les incubateurs santé proposent souvent un premier rendez-vous gratuit ;
- en attendant, dans la fiche des stores et le site, **parler d'« aide à la communication »** et éviter les mots
  « soigne », « traitement », « thérapie », « rééducation », « diagnostic », « médical ».

### b) Le médiateur de la consommation

En France, un professionnel qui vend à des particuliers doit proposer gratuitement un médiateur de la consommation
en cas de litige. Quand la vente passe par Google Play ou l'App Store, c'est Google ou Apple qui vend : l'obligation
peut alors ne pas te concerner directement. À faire confirmer. Si elle te concerne, il faut adhérer à un médiateur
(le coût varie selon le médiateur) et mettre son nom et son site dans les conditions.

### c) Une relecture générale

Un avocat en droit du numérique peut relire les 4 pages en une fois. Moins cher : les permanences juridiques
gratuites des CCI, des maisons de la justice et du droit, ou des incubateurs.

## 5. Avant d'envoyer l'appli sur les stores (technique)

- **Autorisations du téléphone.** L'appli installée ne déclare pas encore l'accès au micro ni à l'appareil photo.
  Sur Android, l'enregistrement d'une voix ne peut pas marcher sans l'autorisation `RECORD_AUDIO`. Sur iPhone,
  Apple refuse une appli qui utilise le micro ou l'appareil photo sans phrase d'explication. Les phrases sont prêtes
  dans `legal/reponses-stores.md` ; je les ajouterai au moment de préparer les stores, avec un essai sur un vrai téléphone.
- **Module micro de l'appli installée** (`@capacitor-community/speech-recognition`) : pas encore installé.
  Quand il le sera, il faudra revoir les réponses sur les données dans les stores (voir `reponses-stores.md`).
- **Fiche du store** : mettre le lien de la politique de confidentialité, cocher « pas de publicité ».

## 6. Si un jour tu actives les comptes (synchronisation)

Tout change, car des données d'enfants partiraient sur Internet. Il faudra alors, **avant** d'activer :
- mettre à jour la politique de confidentialité et les réponses aux stores ;
- prévoir l'accord des parents ; en France, un enfant de moins de 15 ans ne peut pas consentir seul ;
- signer l'accord de traitement des données de Google (Firebase) et choisir des serveurs en Europe ;
- faire une analyse d'impact (AIPD), car il s'agit de personnes vulnérables ;
- garder le bouton « Supprimer mon compte » (déjà prévu) et ajouter une page Web pour demander la suppression,
  exigée par Google Play pour les applis avec comptes.

## 7. Résumé : ta liste

- [ ] Créer la micro-entreprise (SIRET)
- [ ] Créer une adresse e-mail de contact dédiée
- [ ] M'envoyer : nom, statut, SIRET, adresse, téléphone, e-mail, prix → je complète les 4 pages
- [ ] Vérifier que le nom est libre (INPI, EUIPO, stores), puis déposer la marque
- [ ] Poser la question « dispositif médical ? » à l'ANSM ou à un spécialiste
- [ ] Faire confirmer le point « médiateur de la consommation »
- [ ] (Conseillé) Faire relire les 4 pages par un juriste
- [ ] Préparer les stores avec `legal/reponses-stores.md`
- [ ] Créer l'abonnement dans les deux consoles avec `legal/abonnement-stores.md`, puis le tester avec un compte de test
