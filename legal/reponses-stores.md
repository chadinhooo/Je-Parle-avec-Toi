# Réponses toutes prêtes pour Google Play et l'App Store

Valables pour la version 4.34.0 (test gratuit, sans abonnement, avec le micro de dictée), **tant que les comptes (synchronisation) restent
éteints**. Les intitulés exacts des consoles changent parfois : en cas de doute, demande-moi.

Lien de la politique de confidentialité (les deux stores) :
https://chadinhooo.github.io/Je-Parle-avec-Toi/ensemble/confidentialite.html
(la page renvoie vers la version anglaise `privacy.html`).

---

## Google Play Console

### Contenu de l'appli › Règles de confidentialité
Coller le lien ci-dessus.

### Contenu de l'appli › Sécurité des données
- **À partir de la 4.34.0, la réponse change** (à modifier dans la console en même temps que l'envoi de cette version).
- Votre appli collecte-t-elle ou partage-t-elle des données utilisateur ? → **Oui**, une seule : **Audio › Enregistrements vocaux ou sonores**.
  Raison : pour Google, « collecter » veut dire envoyer hors de l'appareil, même par un module et même si l'éditeur ne reçoit rien. Avec le
  micro de « Je parle » et de Questions, la voix peut être envoyée au service de reconnaissance vocale du téléphone (en général Google).
  - Collectée : oui. Partagée : non (l'utilisateur appuie lui-même sur le micro, après un message d'explication et son accord : cas que
    Google ne compte pas comme un partage).
  - Traitée de façon éphémère : **non**, car on ne peut pas garantir ce que fait le service de reconnaissance vocale.
  - Obligatoire ou facultative : **facultative** (on peut écrire la phrase, ou décocher « Bouton micro »).
  - Pourquoi : **fonctionnalités de l'appli**, rien d'autre.
  - Chiffrée pendant l'envoi : l'envoi est fait par le service du téléphone, pas par l'appli. À vérifier au moment de remplir.
  - Suppression des données : l'éditeur n'en a aucune ; renvoyer vers la politique de confidentialité.
  Pas certain : la partie lue de l'aide de Google (24/12/2026) ne parle pas du service de reconnaissance vocale du téléphone. On choisit la réponse prudente.
- À revoir **avant** l'activation des comptes (Firebase).
- Pendant le test gratuit, aucun achat n'est possible. Avec l'abonnement (plus tard) : vérifier dans l'aide de Google s'il faut déclarer
  « Historique des achats » pour les achats traités par Google Play.

### Contenu de l'appli › Annonces
- Votre appli contient-elle des annonces ? → **Non**.

### Contenu de l'appli › Public cible et contenu
- Tranches d'âge : l'appli est utilisée par des enfants avec un adulte. Il faut être honnête et inclure les tranches
  d'enfants concernées (par exemple 5 ans et moins, 6-8, 9-12) **ainsi que** les adolescents et adultes.
- Conséquence : le **programme Familles** de Google s'applique. L'appli le respecte déjà : pas de publicité,
  pas de bibliothèque de statistiques, pas d'identifiant de l'appareil envoyé, politique de confidentialité présente,
  réglages et liens derrière le code parent.

### Contenu de l'appli › Applications de santé : LE POINT À RÉGLER AVANT LE TEST FERMÉ
- Règle de Google (aide « Play Console Requirements » et « Choose a developer account type ») : les applis de santé doivent être publiées
  par un compte **Organisation**, pas par un compte personnel.
- Formulaire santé : la catégorie « Physical Therapy and Rehabilitation » cite les outils qui améliorent l'accessibilité pour les personnes
  handicapées. Une appli de communication par images peut donc être vue comme une appli de santé. Ce n'est pas certain : beaucoup d'applis
  de ce type sont classées en Éducation ou Communication. **Je ne peux pas trancher à la place de Google.**
- Ce qu'on fait : le **test interne** d'abord (il peut commencer avant de remplir ces formulaires), et on pose la question à l'assistance de
  Google (message ci-dessous). On répond ensuite au formulaire selon sa réponse, sans rien cacher (la douleur et le Bilan en font partie).
- Si Google demande un compte Organisation : il faut une entreprise et un numéro D-U-N-S (gratuit chez Dun & Bradstreet, jusqu'à 30 jours
  ouvrables ou plus ; nom et adresse identiques à ceux du compte Google).
- Un compte personnel **ne se change pas** en compte Organisation : il faut un nouveau compte (25 $), puis y transférer l'appli.
  Attention : d'après le forum d'aide de Google (pas une règle officielle), une appli **jamais publiée** (tests seulement) ne se transfère pas.
  L'identifiant `com.jeparleavectoi.app` pourrait donc rester bloqué sur le compte personnel : décider du type de compte AVANT d'envoyer le .aab.
- Pas certain non plus : qu'une micro-entreprise soit acceptée en compte Organisation (le forum conseille plutôt le compte personnel quand
  l'entreprise et la personne ne font qu'un). C'est la 3e question du message.
- Les 12 testeurs pendant 14 jours ne sont demandés qu'aux comptes personnels (guide du forum de Google).
- Applis du même genre, pour appuyer la demande : TD Snap (Éducation sur l'App Store, publiée par une entreprise), PictoComm et Pic-A-Talk
  (Éducation sur Google Play), Choosy (Communication sur Google Play). Leur réponse au formulaire santé n'est pas connue.
- Ne pas cocher « dispositif médical » tant que la question n'est pas tranchée (voir LISEZ-MOI, partie 4a).

Message à l'assistance (Play Console › icône « ? » › Contacter l'assistance) :

> Hello, I am about to publish “Je Parle avec Toi” (com.jeparleavectoi.app), a picture-based communication app (AAC) for children and adults
> who speak little or not at all. Users tap pictures and the app says the sentence aloud. It also lets the user show where it hurts and how
> they feel, and shows the adult a 7-day summary of what was said, stored on the device only. It gives no diagnosis, no treatment and no
> medical advice. Data stays on the device; only the optional dictation microphone may use the phone's speech recognition service. Similar apps on Google Play are listed under Education or Communication (PictoComm, Pic-A-Talk AAC,
> Choosy). Three questions: 1) Which answer should I select in the Health apps declaration for this app? 2) Can it be published from a
> personal developer account, or is an organization account required? 3) I am a sole trader in France (micro-entreprise, with a SIRET and a
> D-U-N-S number): can I open an organization account, and can an app that is still in testing be transferred to it later? Thank you.

(N'envoyer la 3e question telle quelle que si la micro-entreprise existe ; sinon écrire « I plan to register as a sole trader ».)

### Contenu de l'appli › Classification du contenu (questionnaire IARC)
- Pas de violence, pas de contenu sexuel, pas de langage grossier, pas de jeux d'argent.
- Les utilisateurs ne peuvent pas échanger entre eux ni partager de contenu en ligne.
- Résultat attendu : tous publics (PEGI 3).

### Contenu de l'appli › Accès à l'appli
- Pendant le test gratuit → **« Toutes les fonctionnalités sont disponibles sans accès particulier »** (pas de compte, pas de paiement, code
  parent facultatif). Si un champ d'explication est proposé : « Parent area: hold the name at the top of the screen for 2 seconds.
  No code is needed if you choose “Continue without a code” at first launch. »
- Avec l'abonnement (plus tard) : expliquer l'écran d'abonnement et l'essai gratuit ; voir `abonnement-stores.md`.

### Fiche de l'appli
- Tout est dans `app-mobile/fiche-play-store/` : icône, bannière, captures (téléphone, tablettes), textes français et anglais.
- Catégorie : **Éducation**. E-mail public : contact.jeparleavectoi@gmail.com.
- Google affiche aussi, pour un compte personnel, **le nom légal et le pays** du développeur ; l'adresse complète s'il y a de la vente.

### Autorisations Android (pas de formulaire à remplir)
- Déjà là : `INTERNET`, `RECORD_AUDIO` et `MODIFY_AUDIO_SETTINGS` (enregistrer une voix pour un mot, micro de dictée), la facturation Google Play,
  et la vibration.
- Sauvegarde Google du téléphone : permise seulement quand elle est chiffrée (`data_extraction_rules.xml`). C'est une
  fonction du téléphone, l'éditeur ne reçoit rien ; expliqué dans la politique de confidentialité.

---

## App Store Connect (Apple)

### Confidentialité de l'app
- Collecte de données → **à revoir depuis la 4.34.0** : la dictée peut passer par les serveurs d'Apple. Vérifier dans l'aide d'Apple s'il faut
  déclarer « Données audio » ; sinon « Données non collectées ».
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
| `NSMicrophoneUsageDescription` | Le micro sert à enregistrer une voix pour un mot, et à montrer en images la phrase que vous dites. | The microphone is used to record a voice for a word, and to show the sentence you say in pictures. |
| `NSSpeechRecognitionUsageDescription` | La phrase que vous dites est transformée en texte, puis en images. La reconnaissance vocale d’Apple peut passer par Internet. | The sentence you say is turned into text, then into pictures. Apple’s speech recognition may use the internet. |
| `NSCameraUsageDescription` | L’appareil photo sert à prendre la photo d’un mot ou d’une personne. Elle reste sur l’appareil. | The camera is used to take a photo for a word or a person. It stays on the device. |
| `NSPhotoLibraryUsageDescription` | Vos photos servent à illustrer un mot. Elles restent sur l’appareil. | Your photos are used to illustrate a word. They stay on the device. |

### Notes pour l'examen par Apple (App Review)
« Communication aid (AAC) for children and adults who speak little or not at all. No account, no ads. Data stays
on the device; the optional dictation microphone uses Apple's speech recognition. Parent area: long press on the name at the top of the screen. The parent code is
optional (“Continue without a code” at first launch). The app requires the monthly subscription `abonnement_mensuel`
(2-month free introductory offer): the subscription screen appears right after the first setup. Subscription status
is read on the device with StoreKit; there is no server. »
