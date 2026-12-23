"""Voix du film : synthèse Supertonic 3 (modèle ouvert, licence OpenRAIL-M), français, 44,1 kHz.
   ASR=<dossier whisper-small> python3 scripts/voix.py <dossier du modèle> [passage…]
   Chaque passage est lu d'un trait (la diction est bien meilleure que phrase par phrase), en plusieurs prises ;
   on garde celle que la reconnaissance vocale relit le mieux. Les silences trouvés servent à caler les images."""
import sys, os, json, re, unicodedata, difflib
import numpy as np, soundfile as sf, sherpa_onnx as so
from scipy.signal import resample_poly
M, W = sys.argv[1].rstrip('/') + '/', os.environ['ASR'].rstrip('/') + '/'
SEULS, PRISES, FILS = sys.argv[2:], int(os.environ.get('PRISES', 4)), int(os.environ.get('FILS', 1))
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'audio', 'voix')
N, A = 4, 1  # narratrice (posée) ; voix de l'appli (plus claire)
P = {
 'n1': (N, .86, "Lina a plein de choses à dire. Une envie. Une peur. Une blague, parfois. Mais pour certains enfants, les mots ne viennent pas toujours."),
 'n2': (N, .88, "Alors, on a imaginé une autre façon de les dire. Je Parle avec Toi. L'application qui transforme des images en phrases, et qui les dit à voix haute."),
 'n3': (N, .88, "On touche une image, puis une autre. La phrase se construit toute seule."),
 'n4': (N, .88, "Montrer où ça fait mal. Partager ce qu'on ressent. Ajouter ses propres mots, avec ses propres photos."),
 'n6': (N, .90, "Quatre images pour débuter. Vingt-cinq pour tout raconter. L'application avance avec l'enfant, étape par étape. Sans publicité. Sans compte. Et même sans Internet."),
 'n8': (N, .86, "À la maison. À l'école. Avant de dormir. L'application ne remplace pas la parole. Elle offre une façon de plus de se comprendre."),
 'n9': (N, .88, "Chaque enfant a quelque chose à dire. Aidons-le, à s'exprimer."),
 'a1': (A, .74, "Je veux de l'eau. J'ai mal au ventre. Je suis contente."),
 'a2': (A, .80, "Je veux Pinpin. Je veux jouer. Encore !"),
}
plat = lambda s: re.sub(r'[^a-z0-9 ]', ' ', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).split()
tts = so.OfflineTts(so.OfflineTtsConfig(max_num_sentences=20, model=so.OfflineTtsModelConfig(num_threads=FILS, supertonic=so.OfflineTtsSupertonicModelConfig(
  duration_predictor=M+'duration_predictor.int8.onnx', text_encoder=M+'text_encoder.int8.onnx', vector_estimator=M+'vector_estimator.int8.onnx',
  vocoder=M+'vocoder.int8.onnx', tts_json=M+'tts.json', unicode_indexer=M+'unicode_indexer.bin', voice_style=M+'voice.bin'))))
rec = so.OfflineRecognizer.from_whisper(encoder=W+'small-encoder.int8.onnx', decoder=W+'small-decoder.int8.onnx', tokens=W+'small-tokens.txt', language='fr', num_threads=FILS)
def relit(x, sr):
    s = rec.create_stream(); s.accept_waveform(16000, resample_poly(x, 16000, sr).astype('float32')); rec.decode_stream(s); return s.result.text.strip()
def morceaux(x, sr, mini=.14):  # passages parlés, séparés par des silences
    e = np.sqrt(np.convolve(x**2, np.ones(882)/882, 'same')); on = e > .012; o = []; i = 0
    for k in np.where(on)[0]:
        if o and k - o[-1][1] < mini*sr: o[-1][1] = int(k)
        else: o.append([int(k), int(k)])
    return [[round(a/sr, 2), round(b/sr, 2)] for a, b in o if b - a > .05*sr]
os.makedirs(OUT, exist_ok=True)
for nom in SEULS or P:
    sid, v, texte = P[nom]; best = None
    for i in range(PRISES):
        g = so.GenerationConfig(); g.sid = sid; g.num_steps = 16; g.speed = v; g.extra['lang'] = 'fr'
        a = tts.generate(texte, g); sr = a.sample_rate; x = np.array(a.samples, dtype='float64'); t = relit(x, sr)
        n = difflib.SequenceMatcher(None, plat(texte), plat(t)).ratio()
        if best is None or n > best[0]: best = (n, x, sr, t)
        if n > .995: break
    n, x, sr, t = best; sf.write(f'{OUT}/{nom}.wav', x * (.8/np.abs(x).max()), sr, subtype='PCM_16')
    json.dump({'texte': texte, 'relecture': t, 'score': round(n, 3), 'duree': round(len(x)/sr, 2), 'morceaux': morceaux(x, sr)}, open(f'{OUT}/{nom}.json', 'w'), ensure_ascii=False)
    print(nom, f'{len(x)/sr:.2f}s', f'{n:.2f}', t, morceaux(x, sr), flush=True)
