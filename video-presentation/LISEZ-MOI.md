# Le film de présentation de « Je Parle avec Toi »

90 secondes, en deux formats : 16:9 (1920 × 1080) et vertical 9:16 (1080 × 1920), recomposé scène par scène.
Le film est écrit en code (Remotion). Changer un texte, une couleur ou une durée, puis relancer le rendu suffit : rien n'est figé.

## Regarder et modifier

Il faut Node.js 20 ou plus (nodejs.org). Dans ce dossier :

1. `npm install`
2. `npm run studio` ouvre le film dans le navigateur, avec une ligne de temps.
3. `npm run rendu` fabrique les deux vidéos dans `out/` (`npm run rendu -- 169` ou `-- 916` pour une seule, `-- essai` pour un essai rapide).

| Pour changer… | Ouvrir… |
|---|---|
| les textes à l'écran | la scène dans `src/scenes/` (S1 à S5) |
| les durées et l'heure des voix | `src/timeline.json` |
| les couleurs | `src/theme.ts` |
| les personnages, les décors | `src/perso/`, `src/scenes/Decor.tsx`, `src/scenes/Decor2.tsx` |
| les écrans de l'appli | relancer `scripts/captures.js` après une nouvelle version de l'appli |
| la musique, les sons, le mélange | `scripts/musique.py`, `scripts/effets.py`, `scripts/mixage.py` (Python) |
| la voix | `scripts/voix.py` (modèle à télécharger : sherpa-onnx, « supertonic-3 »), ou une autre voix (ci-dessous) |

## Remplacer la voix (ElevenLabs ou une vraie personne)

1. Faire lire `scripts/texte-voix.txt` d'un seul trait et l'enregistrer en MP3 ou WAV.
2. `pip install numpy scipy soundfile pyloudnorm imageio-ffmpeg`, puis `python3 scripts/poser-la-voix.py ma-voix.mp3`.

L'outil retrouve chaque phrase en comparant la nouvelle voix à la première (`scripts/repere-voix.flac`), la cale sur son image, baisse la musique dessous et refait les deux films, les versions sans voix et les sous-titres dans `out/nouvelle-voix/`. Les images ne sont pas recalculées.
`controle.txt` signale les phrases à écouter. Pour en refaire une seule, nommer son fichier avec son numéro (`07.mp3`) et le donner aussi à l'outil.

## Ce qui est vrai dans le film

- Tous les écrans sont de vraies captures de l'appli, faites par `scripts/captures.js`. Les phrases dites sont celles que l'appli fabrique.
- Montré : phrases, corps, émotions, mot et photo ajoutés, 4 à 25 images, les cinq étapes.
- Pas montré, parce que pas prêt ou pas certain : abonnement, comptes en ligne, micro dans l'appli installée, présence sur les stores.
- Le film ne promet aucun effet médical et dit que l'appli ne remplace pas la parole.
- Lina, ses parents et Noé sont des dessins, pas de vraies personnes.
- La narration et la voix de l'appli sont des voix de synthèse. Dans la vraie appli, la voix est celle du téléphone ou de la tablette : elle sonne donc autrement.

## Crédits et licences

À recopier dans la description de la vidéo (le premier est obligatoire) :

> Piano : Salamander Grand Piano, Alexander Holm, CC BY 3.0. Photo du lapin : Mockup Graphics, Unsplash. Voix de synthèse.

| Ressource | Origine | Licence |
|---|---|---|
| Dessins, animations, musique, effets sonores | créés pour ce film | à toi |
| Pictogrammes et écrans | l'appli | à toi |
| Notes de piano | Salamander Grand Piano, Alexander Holm (paquets npm audio-samples-piano) | CC BY 3.0, crédit obligatoire |
| Autres instruments | MuseScore General | MIT |
| Voix de synthèse | modèle Supertonic 3 | OpenRAIL-M : usage commercial permis, usages trompeurs interdits ; dire que la voix est synthétique |
| Voix ElevenLabs (si tu la poses) | ton compte elevenlabs.io | usage commercial avec une offre payante seulement ; dire que la voix est synthétique |
| Police | Atkinson Hyperlegible, Braille Institute | OFL |
| Photo du doudou | Mockup Graphics, Unsplash (aUkYaG12Dgs) | licence Unsplash, gratuite, usage commercial permis |
| Remotion | remotion.dev | gratuit pour une personne seule et les entreprises de 3 personnes au plus ; payant au-delà |

## Refaire le son

`pip install numpy scipy soundfile pyloudnorm sherpa-onnx`, puis fluidsynth, rubberband et la banque MuseScore General (paquets `fluidsynth`, `rubberband-cli`, `musescore-general-soundfont-small`).
Les notes de piano sont dans `ressources/piano` du dossier zippé (pas sur GitHub). Sinon : `npm pack audio-samples-piano-velocity4@1.0.5 audio-samples-piano-velocity6@1.0.5 audio-samples-piano-velocity8@1.0.5`, chacun décompressé dans `ressources/piano/<nom du paquet>-1.0.5/`.
`python3 scripts/mixage.py` refait `public/audio/mix.flac` (−16 LUFS, crête sous −1,5 dBTP).
