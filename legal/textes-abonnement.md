# Textes de l'abonnement, à remettre dans les pages légales avant la vente

Pendant le test gratuit (à partir de la 4.33.0), les 4 pages d'`ensemble/` disent que l'appli est gratuite et ne parlent plus de paiement.
Avant de fabriquer la version « avec » abonnement, remettre les passages ci-dessous à leur place, retirer les phrases sur la période de test,
et compléter l'éditeur : nom, statut, SIRET, adresse, téléphone, médiateur. Le lancement « Version Play Store » › « avec » s'arrête tout seul
si la partie 3 des conditions ne parle pas de l'abonnement mensuel. Rien n'a été relu par un juriste.

## `conditions.html` : partie 3 (entière)

```html
<h2>3. Accès, essai gratuit et abonnement</h2>
<p>L’appli installée depuis Google Play ou l’App Store fonctionne avec un <b>abonnement mensuel de 3,99 €</b> (prix TTC en France ; le prix exact dans votre pays est celui affiché par le store avant de valider). Il donne accès à toutes les fonctions, pour toutes les personnes enregistrées sur l’appareil.</p>
<ul>
<li><b>Essai gratuit de 2 mois</b>, avec toutes les fonctions. Il se lance depuis l’appli ; le store demande un moyen de paiement mais ne prélève rien pendant l’essai. L’essai n’est proposé qu’une fois par compte Google ou Apple (c’est le store qui en décide).</li>
<li>À la fin de l’essai, l’abonnement <b>commence automatiquement</b>, puis <b>se renouvelle chaque mois</b>, sauf s’il est arrêté au moins 24 heures avant la fin de la période en cours. On peut l’arrêter à tout moment (Espace parents › Abonnement › Gérer l’abonnement, ou dans les réglages du store) ; l’accès reste ouvert jusqu’à la fin de la période en cours.</li>
<li>L’appli vérifie l’abonnement auprès du store à chaque ouverture. Sans connexion, elle reste ouverte 30 jours après la dernière vérification ; ensuite, il faut se reconnecter une fois.</li>
<li>Sans abonnement en cours, seul l’écran d’abonnement s’affiche : l’appli ne peut plus être utilisée, mais <b>rien n’est effacé</b>. L’écran d’abonnement permet toujours d’exporter une sauvegarde, et tout revient en reprenant l’abonnement (« Restaurer mes achats » sur un nouvel appareil).</li>
<li>Le paiement, les reçus et les remboursements sont gérés par Google Play ou l’App Store, selon leurs conditions de vente. L’éditeur ne voit pas et ne garde pas vos coordonnées bancaires.</li>
<li>Si le prix change, le store vous prévient avant, selon ses règles.</li>
</ul>
<p><b>Droit de rétractation.</b> L’abonnement donne accès tout de suite à un contenu numérique. En vous abonnant, vous demandez que l’accès commence immédiatement et vous reconnaissez que le droit de rétractation de 14 jours ne s’applique plus une fois l’accès commencé (article L221-28, 13° du Code de la consommation). Pendant l’essai gratuit, vous pouvez résilier à tout moment sans rien payer. Les demandes de remboursement suivent les règles de Google Play ou de l’App Store.</p>
<p>La version Web sert d’aperçu ; elle peut changer ou s’arrêter à tout moment.</p>
```

## `conditions.html` : partie 8 (paragraphe)

```html
<p>Voir la <a href="confidentialite.html">politique de confidentialité</a>. En résumé : aucune publicité, aucun traceur, aucun compte, tout reste sur votre appareil. L’abonnement est géré par Google Play ou l’App Store ; l’appli vérifie seulement auprès d’eux, depuis l’appareil, s’il est en cours.</p>
```

## `conditions.html` : partie 10 (paragraphe)

```html
<p>Ces conditions peuvent évoluer avec l’appli ; la date en haut de la page indique la dernière version. Elles sont soumises au droit français. En cas de désaccord, écrivez d’abord à l’éditeur pour trouver une solution amiable. Le nom et le site du médiateur de la consommation, que vous pourrez saisir gratuitement, seront indiqués ici avant le lancement de l’abonnement payant. À défaut d’accord, les tribunaux compétents sont ceux prévus par la loi.</p>
```

## `terms.html` : partie 3 (entière)

```html
<h2>3. Access, free trial and subscription</h2>
<p>The app installed from Google Play or the App Store works with a <b>monthly subscription of €3.99</b> (price including VAT in France; the exact price in your country is the one shown by the store before you confirm). It gives access to every feature, for everyone set up on the device.</p>
<ul>
<li><b>2-month free trial</b>, with every feature. It starts from the app; the store asks for a payment method but charges nothing during the trial. The trial is offered only once per Google or Apple account (the store decides).</li>
<li>When the trial ends, the subscription <b>starts automatically</b>, then <b>renews every month</b>, unless it is turned off at least 24 hours before the end of the current period. You can stop it at any time (Parents’ area › Subscription › Manage subscription, or in the store’s settings); access stays open until the end of the current period.</li>
<li>The app checks the subscription with the store each time it opens. Without a connection, it stays open for 30 days after the last check; after that, it needs to go online once.</li>
<li>Without a current subscription, only the subscription screen is shown: the app can no longer be used, but <b>nothing is deleted</b>. The subscription screen still lets you export a backup, and everything comes back when the subscription resumes (“Restore purchases” on a new device).</li>
<li>Payment, receipts and refunds are handled by Google Play or the App Store, under their terms of sale. The publisher does not see or keep your bank details.</li>
<li>If the price changes, the store tells you beforehand, under its own rules.</li>
</ul>
<p><b>Right of withdrawal.</b> The subscription gives immediate access to digital content. By subscribing, you ask for access to start straight away and you acknowledge that the 14-day right of withdrawal no longer applies once access has started (EU/UK consumer law). During the free trial, you can cancel at any time without paying anything. Refund requests follow the rules of Google Play or the App Store.</p>
<p>The web version is a preview; it may change or stop at any time.</p>
```

## `terms.html` : partie 8 (paragraphe)

```html
<p>See the <a href="privacy.html">privacy policy</a>. In short: no ads, no trackers, no account, everything stays on your device. The subscription is handled by Google Play or the App Store; the app only asks them, from the device, whether it is current.</p>
```

## `confidentialite.html` : « En bref », ligne de l’abonnement

```html
<li>Dans l’appli installée, <b>l’abonnement</b> (essai gratuit, paiement, vérification qu’il est en cours) passe par Google Play ou l’App Store. L’éditeur ne reçoit ni vos coordonnées bancaires ni ce que vous faites dans l’appli.</li>
```

## `confidentialite.html` : partie 2, ligne du tableau

```html
<tr><td>État de l’abonnement (appli installée) : la dernière réponse du store, « en cours » ou non, avec une date</td><td>Savoir si l’appli est ouverte, même sans connexion</td><td>Jusqu’à la suppression de l’appli ; mis à jour à chaque ouverture</td></tr>
```

## `confidentialite.html` : partie 3, « L’abonnement »

```html
<h3>L’abonnement (appli installée)</h3>
<p>L’essai gratuit, le paiement, le renouvellement et les remboursements sont traités par Google (Google Play) ou Apple (App Store), avec votre compte et votre moyen de paiement, selon leurs propres règles de confidentialité. L’appli demande au store, depuis l’appareil, si un abonnement est en cours, et garde seulement la réponse (voir la partie 2) : elle n’envoie rien à l’éditeur. Les stores fournissent à l’éditeur des rapports de ventes (montants, pays, dates) et les informations nécessaires au suivi d’une commande (par exemple son numéro), jamais vos coordonnées bancaires.</p>
```

## `privacy.html` : « In short », ligne de l’abonnement

```html
<li>In the installed app, <b>the subscription</b> (free trial, payment, checking that it is current) goes through Google Play or the App Store. The publisher receives neither your bank details nor what you do in the app.</li>
```

## `privacy.html` : partie 2, ligne du tableau

```html
<tr><td>Subscription status (installed app): the store’s last answer, “current” or not, with a date</td><td>Knowing whether the app is open, even offline</td><td>Until the app is deleted; updated each time the app opens</td></tr>
```

## `privacy.html` : partie 3, « The subscription »

```html
<h3>The subscription (installed app)</h3>
<p>The free trial, payment, renewal and refunds are handled by Google (Google Play) or Apple (App Store), with your account and payment method, under their own privacy rules. The app asks the store, from the device, whether a subscription is current, and keeps only the answer (see part 2): it sends nothing to the publisher. The stores give the publisher sales reports (amounts, countries, dates) and the information needed to follow up an order (for example its number), never your bank details.</p>
```
