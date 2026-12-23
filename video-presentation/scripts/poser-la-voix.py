"""Pose une nouvelle voix de narration sur les deux films, sans refaire les images.

   python3 scripts/poser-la-voix.py VOIX/        (un dossier, ou un ou plusieurs fichiers mp3 / wav)

   - un seul fichier avec tout le texte (scripts/texte-voix.txt) : découpé tout seul, en le comparant à la 1re voix du film (repere-voix.flac) ;
   - plusieurs fichiers : mis bout à bout dans l'ordre de leur nom ;
   - un fichier nommé 01.mp3 à 26.mp3 : remplace seulement cette phrase-là.
   Il faut : pip install numpy scipy soundfile pyloudnorm imageio-ffmpeg"""
import argparse, json, pathlib, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
ICI = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(ICI))
import numpy as np, soundfile as sf
from scipy.fft import dct
from scipy.signal import resample_poly
import musique, effets, mixage
from musique import SR, TL, N

RACINE = ICI.parent; AUDIO = RACINE / 'public/audio'
# (réplique du film, heure de l'image, durée avec la 1re voix, texte) : une ligne par phrase de texte-voix.txt
PHRASES = [
    ('v01', 1.60, 1.86, 'Lina a plein de choses à dire.'), ('v02', 4.44, .56, 'Une envie.'), ('v03', 5.87, .56, 'Une peur.'),
    ('v04', 7.12, 1.75, 'Une blague, parfois.'), ('v05', 9.93, 3.32, 'Mais pour certains enfants, les mots ne viennent pas toujours.'),
    ('v06', 14.93, 3.01, 'Alors, on a imaginé une autre façon de les dire.'), ('v07', 18.20, 1.19, 'Je Parle avec Toi.'),
    ('v08', 21.32, 4.88, "L'application qui transforme des images en phrases, et qui les dit à voix haute."),
    ('v09', 27.23, 2.48, 'On touche une image, puis une autre.'), ('v10', 30.53, 2.14, 'La phrase se construit toute seule.'),
    ('v11', 36.13, 1.49, 'Montrer où ça fait mal.'), ('v12', 39.22, 1.35, "Partager ce qu'on ressent."),
    ('v13', 42.21, 3.05, 'Ajouter ses propres mots, avec ses propres photos.'),
    ('v14', 49.72, 1.59, 'Quatre images pour débuter.'), ('v14', 51.72, 1.62, 'Vingt-cinq pour tout raconter.'),
    ('v15', 53.62, 3.17, "L'application avance avec l'enfant, étape par étape."),
    ('v16', 57.31, 1.13, 'Sans publicité.'), ('v16', 58.85, .65, 'Sans compte.'), ('v16', 59.95, 1.32, 'Et même sans Internet.'),
    ('v17', 62.00, .85, 'À la maison.'), ('v18', 66.50, .67, "À l'école."), ('v19', 71.00, .99, 'Avant de dormir.'),
    ('v20', 74.70, 2.32, "L'application ne remplace pas la parole."), ('v20', 77.45, 2.51, 'Elle offre une façon de plus de se comprendre.'),
    ('v21', 81.38, 1.62, 'Chaque enfant a quelque chose à dire.'), ('v22', 83.78, 1.48, "Aidons-le à s'exprimer.")]
AVANT, APRES, ECART = .10, .16, .14        # marges autour d'une phrase, silence minimum entre deux phrases (s)
VITE = 1.18                                # au-delà, une phrase accélérée s'entend

def outil_ffmpeg():
    if shutil.which('ffmpeg'): return 'ffmpeg'
    import imageio_ffmpeg; return imageio_ffmpeg.get_ffmpeg_exe()
FF = outil_ffmpeg()
def ffmpeg(*a): 
    r = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *map(str, a)], capture_output=True, text=True)
    if r.returncode: sys.exit('ffmpeg : ' + r.stderr[-800:])
def lire(f, tmp, *filtre):
    s = tmp / 'lu.wav'; ffmpeg('-i', f, '-vn', *filtre, '-ac', 1, '-ar', SR, '-c:a', 'pcm_f32le', s); return sf.read(s)[0]

def sons(x, trou=.10):
    """morceaux de parole [début, fin] en secondes, séparés par des silences d'au moins `trou`"""
    pas = SR // 100; n = len(x) // pas
    if not n: return []
    e = 10 * np.log10((x[:n * pas].reshape(n, pas) ** 2).mean(1) + 1e-12)
    e = np.convolve(e, [.25, .5, .25], 'same'); fort = np.percentile(e[e > e.max() - 45], 80)
    oui, m = e > max(fort - 30, np.percentile(e, 3) + 6 if e.min() > -90 else -90), []
    for i in np.flatnonzero(oui):
        if m and i / 100 - m[-1][1] < trou: m[-1][1] = (i + 1) / 100
        else: m.append([i / 100, (i + 1) / 100])
    return [k for k in m if k[1] - k[0] >= .05]

def empreinte(x, sr=16000, pas=320):
    """MFCC (26 bandes, 13 coefficients + variations), une ligne toutes les 20 ms, sans le timbre moyen de la voix"""
    n = 512; x = np.append(x[0], x[1:] - .97 * x[:-1]); k = (len(x) - n) // pas + 1
    t = np.lib.stride_tricks.sliding_window_view(x, n)[::pas][:k] * np.hanning(n)
    f = np.linspace(2595 * np.log10(1 + 100 / 700), 2595 * np.log10(1 + 7000 / 700), 28); f = 700 * (10 ** (f / 2595) - 1) / sr * n; h = np.arange(n // 2 + 1)
    banc = np.array([np.clip(np.minimum((h - f[i]) / (f[i + 1] - f[i]), (f[i + 2] - h) / (f[i + 2] - f[i + 1])), 0, None) for i in range(26)])
    c = dct(np.log(np.abs(np.fft.rfft(t, axis=1)) ** 2 @ banc.T + 1e-8), axis=1, norm='ortho')[:, 1:14]
    c = (c - c.mean(0)) / (c.std(0) + 1e-9); return np.hstack([c, np.gradient(c, axis=0) * 1.5])

def aligne(A, B):
    """chemin le moins cher entre deux empreintes (déformation du temps) : pour chaque ligne de A, la ligne de B qui lui répond"""
    n, m = len(A), len(B); C = np.sqrt(np.maximum((A ** 2).sum(1)[:, None] + (B ** 2).sum(1)[None] - 2 * A @ B.T, 0))
    D = np.full((n + 1, m + 1), np.inf); D[0, 0] = 0; T = np.zeros((n + 1, m + 1), np.int8)
    for s in range(2, n + m + 1):                             # une diagonale à la fois
        i = np.arange(max(1, s - m), min(n, s - 1) + 1); j = s - i; c = C[i - 1, j - 1]
        o = np.stack([D[i - 1, j - 1] + 1.6 * c, D[i - 1, j] + 1.1 * c, D[i, j - 1] + 1.1 * c]); q = o.argmin(0); D[i, j] = o[q, np.arange(len(i))]; T[i, j] = q
    r = np.zeros(n); i, j = n, m
    while i > 0 and j > 0:
        r[i - 1] = j - 1; q = T[i, j]; i -= q != 2; j -= q != 1
    return r

def decoupe(x, repere):
    """cherche chaque phrase du repère (la 1re voix, qui dit le même texte) dans la nouvelle voix, puis coupe au silence le plus proche"""
    m, K = sons(x, .05), len(PHRASES)
    if len(m) < K: sys.exit(f"Je ne trouve que {len(m)} morceaux de parole pour {K} phrases. Refaire la voix avec le texte complet, ou un fichier par phrase (01.mp3, 02.mp3…).")
    y = np.concatenate([x[int(a * SR):int(b * SR)] for a, b in m]); parle = np.cumsum([0] + [b - a for a, b in m])      # sans les silences
    ref, sr = sf.read(repere); fins = np.cumsum([int(q[2] * 100) for q in PHRASES]) / 100
    ech = lambda z, s: resample_poly(z, 16000, s) / (np.abs(z).max() + 1e-9)
    r = aligne(empreinte(ech(ref, sr)), empreinte(ech(y, SR)))
    vu = np.array([np.median(r[int(f * 50) - 6:int(f * 50) + 6]) / 50 for f in fins[:-1]])                             # fin de chaque phrase, silences enlevés
    trou = np.array([m[i + 1][0] - m[i][1] for i in range(len(m) - 1)])
    J = np.full((K, len(m)), np.inf); D = np.zeros((K, len(m)), int); J[0, 0] = 0
    for k in range(1, K):
        c = (np.abs(parle[1:-1] - vu[k - 1]) / .3) ** 1.5 + 1.2 * np.exp(-trou / .15)
        for j in range(k, len(m)):
            i = int(J[k - 1, :j].argmin()); J[k, j] = J[k - 1, i] + c[j - 1]; D[k, j] = i
    j = int(J[K - 1].argmin()); g = [j]
    for k in range(K - 1, 0, -1): j = D[k, j]; g.append(j)
    g = g[::-1] + [len(m)]; doute = [abs(parle[g[k + 1]] - vu[k]) > .35 for k in range(K - 1)] + [False]
    return [(m[g[k]][0], m[g[k + 1] - 1][1], doute[k] or (k > 0 and doute[k - 1])) for k in range(K)]

def coupe(x, a, b): return x[max(0, int((a - AVANT) * SR)):int((b + APRES) * SR)]

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    kit = (RACINE.parent / 'FILMS').is_dir()          # dossier préparé pour Cowork : FILMS, VOIX et RESULTAT à côté de l'outil
    p.add_argument('voix', nargs='*', default=[str(RACINE.parent / 'VOIX')] if kit else [])
    p.add_argument('--films', default=str(RACINE.parent / 'FILMS' if kit else RACINE / 'out')); p.add_argument('--sortie', default=str(RACINE.parent / 'RESULTAT' if kit else RACINE / 'out/nouvelle-voix'))
    o = p.parse_args(); sortie = pathlib.Path(o.sortie); (sortie / 'phrases').mkdir(parents=True, exist_ok=True); (AUDIO / 'pistes').mkdir(parents=True, exist_ok=True)
    fichiers = sorted(f for v in map(pathlib.Path, o.voix) for f in (v.iterdir() if v.is_dir() else [v]) if f.suffix.lower() in ('.mp3', '.wav', '.m4a', '.flac', '.ogg', '.opus', '.aac'))
    if not fichiers: sys.exit('Aucun fichier son trouvé (mp3 ou wav).')
    seul = {int(f.stem) - 1: f for f in fichiers if re.fullmatch(r'\d{1,2}', f.stem) and 1 <= int(f.stem) <= len(PHRASES)}
    longs = [f for f in fichiers if f not in seul.values()]; tmp = pathlib.Path(tempfile.mkdtemp(prefix='voix-')); prises, doutes = {}, set()
    if longs:
        x = np.concatenate([y for f in longs for y in (lire(f, tmp), np.zeros(SR))])
        for i, (a, b, d) in enumerate(decoupe(x, ICI / 'repere-voix.flac')): prises[i] = coupe(x, a, b); doutes |= {i} if d else set()
    for i, f in seul.items():
        x = lire(f, tmp); m = sons(x)
        if not m: sys.exit(f'{f.name} est vide.')
        prises[i] = coupe(x, m[0][0], m[-1][1])
    manque = [str(i + 1) for i in range(len(PHRASES)) if i not in prises]
    if manque: sys.exit('Il manque les phrases : ' + ', '.join(manque))
    # --- caler chaque phrase sur son image
    debut = {v['id']: v['debut'] for v in TL['voix']}; heures = sorted(debut.values()) + [TL['duree'] - .8]
    lignes, voix, srt = [], [v for v in TL['voix'] if v['qui'] == 'appli'], []
    for rid in dict.fromkeys(q[0] for q in PHRASES):
        ix = [i for i, q in enumerate(PHRASES) if q[0] == rid]; fin = next(h for h in heures if h > debut[rid] + .01) - ECART + .1
        for vite in np.arange(1, 1.605, .01):
            t, pos = 0, []
            for i in ix:
                d = len(prises[i]) / SR / vite; t = max(PHRASES[i][1] - AVANT, t); pos.append((i, t, d)); t += d - APRES / vite + ECART - AVANT / vite
            if t - ECART + AVANT / vite <= fin: break
        for i, t, d in pos:
            nom = f'e{i + 1:02d}'; s = tmp / (nom + '.wav'); sf.write(s, prises[i], SR, subtype='FLOAT')
            x = lire(s, tmp, '-af', f'atempo={vite:.3f}') if vite > 1.001 else prises[i]
            sf.write(AUDIO / f'voix/{nom}.wav', x / (np.abs(x).max() + 1e-9) * .9, SR); shutil.copy(AUDIO / f'voix/{nom}.wav', sortie / 'phrases' / f'{i + 1:02d}.wav')
            voix.append({'id': nom, 'fichier': nom, 'de': 0, 'a': len(x) / SR, 'debut': round(float(t), 3), 'etire': 1, 'qui': 'narration', 'texte': PHRASES[i][3]})
            alerte = '  <-- TROP LONGUE : refaire cette phrase plus vite' if vite > VITE else ''
            brut = len(prises[i]) / SR - AVANT - APRES; r = brut / PHRASES[i][2]
            if i in doutes and i not in seul or not .5 < r < 2: alerte += '  <-- découpe pas sûre : écouter phrases/%02d.wav' % (i + 1)
            lignes.append(f'{i + 1:02d}  {t + AVANT:6.2f} s  dure {d - (AVANT + APRES) / vite:4.2f} s  vitesse x{vite:.2f}  {PHRASES[i][3]}{alerte}')
    voix.sort(key=lambda v: v['debut']); TL['voix'] = voix
    # --- mélange : musique et effets déjà fabriqués s'ils sont là (dossier sources-son), sinon refaits
    for nom, mod in (('musique', musique), ('effets', effets)):
        f = AUDIO / f'sources-son/{nom}.flac'
        if f.exists(): mod.render = lambda f=f: sf.read(f)[0][:N]
    mixage.main()
    for son, fin in (('mix', ''), ('mix-sans-voix-off', '-sans-voix')):
        for forme in ('16x9', '9x16'):
            film = pathlib.Path(o.films) / f'je-parle-avec-toi-{forme}.mp4'
            if film.exists(): ffmpeg('-i', film, '-i', AUDIO / f'{son}.flac', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-t', TL['duree'], '-movflags', '+faststart', sortie / f'je-parle-avec-toi-{forme}{fin}.mp4')
            else: print('film introuvable :', film)
    # --- sous-titres
    h = lambda s: '%02d:%02d:%02d,%03d' % (s // 3600, s // 60 % 60, s % 60, round(s * 1000) % 1000)
    def deux(s):
        m = s.split(' ');  return s if len(s) <= 42 else min((' '.join(m[:i]) + '\n' + ' '.join(m[i:]) for i in range(1, len(m))), key=lambda c: abs(c.index('\n') * 2 - len(c)))
    for k, v in enumerate(voix):
        a = v['debut']; b = max(a + (v['a'] - v['de']) * v['etire'], a + .9); s = voix[k + 1]['debut'] if k + 1 < len(voix) else TL['duree']
        srt.append(f"{k + 1}\n{h(a)} --> {h(min(b, s - .04))}\n{deux(('' if v['qui'] == 'narration' else '[L’appli] ') + v['texte'])}\n")
    (sortie / 'je-parle-avec-toi.srt').write_text('\n'.join(srt), encoding='utf-8')
    (sortie / 'controle.txt').write_text('\n'.join(lignes) + '\n', encoding='utf-8'); print('\n'.join(lignes)); print('Films :', sortie)
    shutil.rmtree(tmp, ignore_errors=True)

if __name__ == '__main__': main()
