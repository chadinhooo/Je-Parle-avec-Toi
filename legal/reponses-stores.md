# Réponses toutes prêtes pour Google Play et l'App Store

Valables pour la version 4.32.0, **tant que les comptes (synchronisation) restent éteints** et sans module micro
dans l'appli installée. Les intitulés exacts des consoles changent parfois : en cas de doute, demande-moi.

Lien de la politique de confidentialité (les deux stores) :
https://chadinhooo.github.io/Je-Parle-avec-Toi/ensemble/confidentialite.html
(la page renvoie vers la version anglaise `privacy.html`).

---

## Google Play Console

### Contenu de l'appli › Règles de confidentialité
Coller le lien ci-dessus.

### Contenu de l'appli › Sécurité des données
- Votre appli collecte-t-elle ou partage-t-elle des données utilisateur ? → **Non**.
  Raison : tout est traité sur l'appareil ; rien n'est envoyé à l'éditeur ni à un tiers par l'appli
  (pour Google, « collecter » veut dire envoyer hors de l'appareil).
- À revoir **avant** : l'ajout du module micro dans l'appli installée (la voix passe par le service de
  reconnaissance de Google) ou l'activation des comptes (Firebase).
- Abonnement : l'achat passe par la facturation Google Play ; l'appli n'envoie rien à l'éditeur. **À vérifier dans l'aide
  de Google au moment de remplir** s'il faut déclarer « Historique des achats » pour les achats traités par Google Play.

### Contenu de l'appli › Annonces
- Votre appli contient-elle des annonces ? → **Non**.

### Contenu de l'appli › Public cible et contenu
- Tranches d'âge : l'appli est utilisée par des enfants avec un adulte. Il faut être honnête et inclure les tranches
  d'enfants concernées (par exemple 5 ans et moins, 6-8, 9-12) **ainsi que** les adolescents et adultes.
- Conséquence : le **programme Familles** de Google s'applique. L'appli le respecte déjà : pas de publicité,
  pas de bibliothèque de statistiques, pas d'identifiant de l'appareil envoyé, politique de confidentialité présente,
  réglages et liens derrière le code parent.

### Contenu de l'appli › Applications de santé
- Google demande de déclarer les fonctions liées à la santé. Cocher la catégorie la plus proche de
  « aide à la communication / accessibilité / handicap » proposée dans la liste du moment.
- Ne pas cocher « dispositif médical » tant que la question n'est pas tranchée (voir LISEZ-MOI, partie 4a).
  Si l'appli devient un dispositif médical déclaré, Google demandera la preuve (marquage CE).

### Contenu de l'appli › Classification du contenu (questionnaire IARC)
- Pas de violence, pas de contenu sexuel, pas de langage grossier, pas de jeux d'argent.
- Les utilisateurs ne peuvent pas échanger entre eux ni partager de contenu en ligne.
- Résultat attendu : tous publics (PEGI 3).

### Contenu de l'appli › Accès à l'appli
- L'appli demande un abonnement (essai gratuit de 2 mois géré par Google Play). Indiquer pour les testeurs de Google :
  « Après le premier lancement, l'écran d'abonnement s'affiche : “Commencer l'essai gratuit” donne accès à tout.
  Espace parents : appui long sur le prénom en haut de l'écran. Code parent facultatif (on peut continuer sans code
  au premier lancement). »
- Créer l'abonnement : voir `abonnement-stores.md`.

### Autorisations Android (pas de formulaire à remplir)
- Déjà là : `INTERNET`, `RECORD_AUDIO` et `MODIFY_AUDIO_SETTINGS` (enregistrer une voix pour un mot), la facturation Google Play,
  et la vibration.
- Sauvegarde Google du téléphone : permise seulement quand elle est chiffrée (`data_extraction_rules.xml`). C'est une
  fonction du téléphone, l'éditeur ne reçoit rien ; expliqué dans la politique de confidentialité.

---

## App Store Connect (Apple)

### Confidentialité de l'app
- Collecte de données → **« Données non collectées »** (Data Not Collected).
  Abonnement : l'achat est traité par Apple (StoreKit) et l'appli n'envoie rien à l'éditeur. **À vérifier dans l'aide
  d'Apple au moment de remplir** si « Achats » doit être déclaré dans ce cas.
- URL de la politique de confidentialité : le lien ci-dessus.

### Catégorie
- Conseillé : **Éducation** (principale). Éviter « Médecine » tant que la question du dispositif médical n'est pas
  tranchée : Apple y demande des justificatifs.
- Catégorie « Enfants » (Kids) : **pas conseillée au début**. Elle donne de la visibilité, mais l'examen est plus
  strict. L'appli s'adresse aussi aux adultes (aphasie, AVC).

### Classification par âge
- Répondre « Aucun » à tous les contenus sensibles → 4+.

### Chiffrement (export)
- L'appli n'utilise que le chiffrement standard du système → `ITSAppUsesNonExemptEncryption` = **NO**.

### Phrases d'explication (en place : `fr.lproj` et `en.lproj/InfoPlist.strings`)
Apple les affiche quand l'appli demande l'accès. Sans elles, l'appli est refusée ou se ferme quand on utilise la fonction.

| Clé | Français | Anglais |
|---|---|---|
| `NSMicrophoneUsageDescription` | Le micro sert à enregistrer une voix pour un mot. | The microphone is used to record a voice for a word. |
| `NSCameraUsageDescription` | L’appareil photo sert à prendre la photo d’un mot ou d’une personne. Elle reste sur l’appareil. | The camera is used to take a photo for a word or a person. It stays on the device. |
| `NSPhotoLibraryUsageDescription` | Vos photos servent à illustrer un mot. Elles restent sur l’appareil. | Your photos are used to illustrate a word. They stay on the device. |

Si le module micro est ajouté un jour : compléter la phrase du micro et ajouter `NSSpeechRecognitionUsageDescription`
(« Votre phrase est transformée en images. La reconnaissance vocale d’Apple peut passer par Internet. » / “Your sentence is
turned into pictures. Apple’s speech recognition may use the Internet.”).

### Notes pour l'examen par Apple (App Review)
« Communication aid (AAC) for children and adults who speak little or not at all. No account, no ads, no data collected:
everything stays on the device. Parent area: long press on the name at the top of the screen. The parent code is
optional (“Continue without a code” at first launch). The app requires the monthly subscription `abonnement_mensuel`
(2-month free introductory offer): the subscription screen appears right after the first setup. Subscription status
is read on the device with StoreKit; there is no server. »
