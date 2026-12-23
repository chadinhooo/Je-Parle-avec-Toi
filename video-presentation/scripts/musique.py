"""Musique originale du film (fa majeur, 80 bpm) : composée et synthétisée ici, reproductible (graine fixe).
   python3 scripts/musique.py        -> $SONTMP/musique-seule.wav (essai)
   Piano : Salamander Grand (Alexander Holm, CC BY 3.0). Cordes, marimba, kalimba, célesta : fluidsynth + MuseScore_General_Lite (MIT).
   Nappe, basse, percussions, air : synthèse numpy.  Variables : PIANO (dossier des paquets audio-samples-piano-*), SF, SONTMP."""
import tempfile, os, sys, glob, json, struct, subprocess
sys.dont_write_bytecode = True
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

SR = 48000
RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
AUDIO = os.path.join(RACINE, 'public', 'audio')
TMP = os.environ.get('SONTMP', os.path.join(tempfile.gettempdir(), 'son-film'))
PIANO = os.environ.get('PIANO', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ressources', 'piano'))
SFONT = os.environ.get('SF', '/usr/share/sounds/sf3/MuseScore_General_Lite.sf3')
TL = json.load(open(os.path.join(RACINE, 'src', 'timeline.json')))
DUREE = TL['duree']; N = int(DUREE * SR)
BEAT = 60 / TL['bpm']; BAR = 4 * BEAT
os.makedirs(TMP, exist_ok=True)

# ---------- outils ----------
def filtre(x, f, kind='low', ordre=2):
    return sosfilt(butter(ordre, f, kind, fs=SR, output='sos'), x, axis=0)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def pose(dest, t, son, g=1.0, pan=0.0):
    """ajoute `son` (mono ou stéréo) à l'instant t ; pan -1..1 à puissance constante"""
    i = int(round(t * SR))
    if son.ndim == 1:
        a = (pan + 1) * np.pi / 4
        son = np.stack([son * np.cos(a), son * np.sin(a)], 1) * 2 ** .5
    if i < 0: son, i = son[-i:], 0
    n = min(len(son), len(dest) - i)
    if n > 0: dest[i:i + n] += son[:n] * g
def fondu(x, a=.005, r=.02):
    x = x.copy(); na, nr = min(len(x), int(a * SR)), min(len(x), int(r * SR))
    w = lambda n: .5 - .5 * np.cos(np.linspace(0, np.pi, n))
    if na: x[:na] *= w(na)[:, None] if x.ndim > 1 else w(na)
    if nr: x[-nr:] *= w(nr)[::-1, None] if x.ndim > 1 else w(nr)[::-1]
    return x
def reverb_ir(rt60=2.4, pre=.022, graine=7, coupe=4200):
    rng = np.random.default_rng(graine); n = int(rt60 * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-6.91 * t / rt60)[:, None]
    ir = filtre(filtre(ir, coupe), 220, 'high')
    ir *= np.minimum(1, t / .012)[:, None]
    ir = np.concatenate([np.zeros((int(pre * SR), 2)), ir])
    return ir / np.sqrt((ir ** 2).sum(0))
def reverb(x, ir):
    return np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1)

# ---------- piano Salamander ----------
NOMS = {'C': 0, 'D#': 3, 'F#': 6, 'A': 9}
@lru_cache(None)
def echantillon(vel, m):
    d = glob.glob(f'{PIANO}/audio-samples-piano-velocity{vel}-*/package/audio')[0]
    dispo = {12 * (o + 1) + k: f'{n}{o}v{vel}.ogg' for n, k in NOMS.items() for o in range(8)}
    dispo = {k: v for k, v in dispo.items() if os.path.exists(f'{d}/{v}')}
    src = min(dispo, key=lambda k: abs(k - m))
    x, sr = sf.read(f'{d}/{dispo[src]}', always_2d=True)
    x = x[:int(9 * sr)]
    # début du marteau : on enlève le silence de tête
    e = np.abs(x).max(1); i0 = max(0, int(np.argmax(e > e.max() * .02)) - int(.003 * sr))
    x = x[i0:]
    ratio = sr / SR * 2 ** ((m - src) / 12)          # pas de lecture
    pos = np.arange(0, len(x) - 1, ratio)
    y = np.stack([np.interp(pos, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], 1)
    if y.shape[1] == 1: y = np.repeat(y, 2, 1)
    return y / (np.abs(y[:int(.3 * SR)]).max() + 1e-9)
def piano(m, dur, vel=4, coupe=3000, attaque=.012, relache=.6):
    x = echantillon(vel, m)
    n = min(len(x), int((dur + relache) * SR))
    y = fondu(x[:n], attaque, min(relache, n / SR / 2))
    return filtre(y, coupe)

# ---------- fluidsynth (cordes, marimba, kalimba, célesta) ----------
def midi(chemin, prog, notes, ccs):
    """notes : (t, durée, note, vélocité) ; ccs : (t, contrôleur, valeur). 480 ticks = 1 noire à 60 bpm -> 480 ticks/s"""
    ev = [(0, 0, bytes([0xC0, prog]))]
    for t, c, v in ccs: ev.append((int(t * 480), 1, bytes([0xB0, c, int(np.clip(v, 0, 127))])))
    for t, d, n, v in notes:
        ev.append((int(t * 480), 3, bytes([0x90, n, int(np.clip(v, 1, 127))])))
        ev.append((int((t + d) * 480), 2, bytes([0x80, n, 0])))
    ev.sort(key=lambda e: e[:2])
    def var(n):
        b = [n & 127]; n >>= 7
        while n: b.insert(0, 128 | (n & 127)); n >>= 7
        return bytes(b)
    piste = b'\x00\xff\x51\x03' + (1000000).to_bytes(3, 'big'); der = 0
    for t, _, msg in ev: piste += var(t - der) + msg; der = t
    piste += var(int(DUREE * 480) - der if DUREE * 480 > der else 0) + b'\xff\x2f\x00'
    open(chemin, 'wb').write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, 480) + b'MTrk' + struct.pack('>I', len(piste)) + piste)
def fluid(nom, prog, notes, ccs=()):
    mid, wav = f'{TMP}/{nom}.mid', f'{TMP}/{nom}.wav'
    midi(mid, prog, notes, ccs)
    subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.5', '-r', str(SR), '-F', wav, SFONT, mid],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x, _ = sf.read(wav, always_2d=True)
    out = np.zeros((N, 2)); n = min(N, len(x)); out[:n] = x[:n]
    return out

# ---------- synthèse ----------
def nappe(notes, dur, att=1.4, rel=1.6, graine=0):
    """nappe chaude : 3 voix désaccordées par note, harmoniques douces, stéréo"""
    rng = np.random.default_rng(graine); n = int((dur + rel) * SR); t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for m in notes:
        for k, (cents, pan) in enumerate([(-6, -.7), (0, 0), (6, .7)]):
            f = hz(m) * 2 ** (cents / 1200); ph = rng.uniform(0, 6.28)
            v = sum(a * np.sin(2 * np.pi * f * h * t + ph * h) for h, a in [(1, 1), (2, .28), (3, .1), (4, .04)])
            a = (pan + 1) * np.pi / 4
            out += np.stack([v * np.cos(a), v * np.sin(a)], 1) / 3
    env = np.minimum(1, t / att) * np.clip((dur + rel - t) / rel, 0, 1)
    return out * (np.sin(env * np.pi / 2) ** 2)[:, None] / len(notes)
def basse(m, dur):
    n = int((dur + .12) * SR); t = np.arange(n) / SR; f = hz(m)
    v = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + .12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 6)
    return fondu(v * (.35 + .65 * np.exp(-t * 1.6)), .014, .12)
def grosse_caisse():
    t = np.arange(int(.32 * SR)) / SR
    ph = 2 * np.pi * np.cumsum(48 + 62 * np.exp(-t * 32)) / SR
    return fondu(np.sin(ph) * np.exp(-t * 13), .004, .05)
def shaker(rng):
    t = np.arange(int(.09 * SR)) / SR
    x = filtre(rng.standard_normal(len(t)), [4500, 9500], 'band')
    return fondu(x * np.minimum(1, t / .018) * np.exp(-t * 48), .003, .02)
def clap(rng):
    t = np.arange(int(.16 * SR)) / SR
    x = filtre(rng.standard_normal(len(t)), [800, 2800], 'band')
    env = sum(np.where(t >= d, np.exp(-(t - d) * 90), 0) for d in (0, .011, .022))
    return fondu(x * env / 1.6 + .25 * x * np.exp(-t * 25), .002, .03)
def souffle(dur, f0, f1, graine=3, forme=2.0):
    """montée d'air : bruit dont la couleur monte (somme de bandes en fondu enchaîné)"""
    rng = np.random.default_rng(graine); n = int(dur * SR); x = rng.standard_normal((n, 2)); p = np.linspace(0, 1, n)
    fs = np.geomspace(f0, f1, 6); out = np.zeros((n, 2))
    for k, f in enumerate(fs):
        w = np.clip(1 - np.abs(p * 5 - k), 0, 1)
        out += filtre(x, [f * .7, f * 1.4], 'band') * w[:, None] / (f / f0) ** .5
    return fondu(out * (p ** forme)[:, None], .05, .12)

# ---------- la partition ----------
def composer():
    rng = np.random.default_rng(2026)
    h = lambda s=.006: rng.uniform(-s, s)            # humanisation (s)
    pistes = {k: np.zeros((N, 2)) for k in ('piano', 'nappe', 'basse', 'perc', 'air', 'motif')}
    mar, kal, cordes, cel, cc = [], [], [], [], []
    def P(t, m, d, g, vel=4, coupe=3000, pan=None, dest='piano', att=.012):
        pose(pistes[dest], t + h(), piano(m, d, vel, coupe, att), g * rng.uniform(.9, 1.08),
             np.clip((m - 66) / 45, -.4, .4) if pan is None else pan)
    def PAD(t, notes, d, g, att=1.2, rel=1.4):
        pose(pistes['nappe'], t, nappe(notes, d, att, rel, int(t * 10)), g)
    def CORDES(t, notes, d, v=70):
        for m in notes: cordes.append((max(0, t - .12 + h(.012)), d + .2, m, v + rng.integers(-4, 5)))
    def expr(points):
        ts, vs = zip(*points)
        for t in np.arange(ts[0], ts[-1], .05): cc.append((t, 11, np.interp(t, ts, vs)))

    # 0-12 s : piano feutré, beaucoup d'air. Fadd9 | Dm9 | Bbmaj9 | Csus4 -> C
    intro = [(0.45, 53, .5), (0.50, 60, .4), (1.5, 67, .55), (2.25, 69, .5),
             (3.0, 50, .5), (3.04, 57, .4), (4.5, 64, .5), (5.25, 65, .45),
             (6.0, 46, .5), (6.04, 53, .4), (6.75, 62, .4), (7.5, 72, .5), (8.25, 69, .4),
             (9.0, 48, .5), (9.04, 55, .4), (9.08, 65, .45), (10.5, 64, .55), (11.25, 67, .38)]
    for t, m, g in intro: P(t, m, 2.6, g * .8, 4, 2700, att=.025)
    for t, notes in [(0.1, [41, 48, 57]), (3.0, [38, 45, 53]), (6.0, [46, 53, 57]), (9.0, [48, 55, 60])]:
        PAD(t, notes, 2.7 if t < 9 else 2.2, .16, 1.3, 1.1)
    # 12-15 s : suspension, puis montée aérienne
    PAD(13.2, [60, 65, 67, 74], 1.7, .16, 1.6, .7)
    for t, m, g in [(13.5, 67, .22), (13.875, 72, .26), (14.25, 74, .3), (14.625, 77, .34)]: P(t, m, 1.2, g, 4, 4200)
    pose(pistes['air'], 13.2, souffle(1.85, 500, 5000, 3), .016)
    # motif « Je - Parle - avec - Toi » : la4 do5 sol5 fa5
    for i, m in enumerate([69, 72, 79, 77]):
        t = 15.0 + i * BEAT
        P(t, m, 1.6 if i < 3 else 2.6, .9, 6, 5200, dest='motif', att=.006)
        cel.append((t, 1.0, m + 12, 46))
    PAD(15.0, [46, 53, 57, 60, 62], 2.9, .11, .8, .9)                    # Bbmaj9 sous le motif
    P(15.0, 46, 2.8, .2, 4, 2000)
    # 18 : fa add9 ouvert, large
    for k, m in enumerate([29, 41, 48, 57, 67, 72]): P(18.0 + k * .018, m, 3.2, .52 if m < 60 else .46, 6, 4200, dest='piano')
    CORDES(18.0, [41, 48, 57, 67, 72], 3.0, 66); CORDES(21.0, [38, 45, 53, 60, 69], 3.0, 70)
    CORDES(24.0, [34, 53, 57, 62, 72], 1.5, 76); CORDES(25.5, [36, 55, 65, 72, 79], .75, 80); CORDES(26.25, [36, 55, 64, 72, 79], .75, 82)
    expr([(0, 70), (17.8, 62), (19.2, 84), (21, 74), (24, 86), (27, 116)])
    for t, m in [(19.5, 69), (20.25, 72), (21.0, 62), (21.75, 69), (22.5, 72), (23.25, 76)]: P(t, m, 1.4, .3, 4, 3500)
    for i, m in enumerate([58, 65, 69, 72, 60, 67, 72, 76]): P(24.0 + i * BEAT / 2, m, .9, .26 + .022 * i, 6, 3600)
    for t, notes, d in [(18, [53, 57, 60, 67], 2.8), (21, [50, 57, 60, 65], 2.8), (24, [46, 53, 57, 60], 1.3), (25.5, [48, 55, 60, 65], 1.4)]:
        PAD(t, notes, d, .14, .7, .8)
    for t, m, d in [(18, 29, 2.9), (21, 38, 2.9), (24, 34, 1.4), (25.5, 36, 1.45)]: pose(pistes['basse'], t, basse(m, d), .2)
    pose(pistes['air'], 25.6, souffle(1.42, 900, 7000, 5, 2.5), .014)

    # 27-57 s : démo. Une mesure par accord.  (basse, arpège, accord piqué)
    F  = (41, [65, 69, 72, 67], [57, 60, 65]);  CE = (40, [64, 67, 72, 67], [55, 60, 64])
    Dm = (38, [65, 69, 72, 69], [57, 60, 65]);  Bb = (34, [65, 70, 72, 74], [58, 62, 65])
    Gm = (43, [65, 67, 70, 74], [58, 62, 65]);  Cs = (36, [65, 67, 72, 74], [55, 60, 65])
    mesures = [F, CE, Dm, Bb, F, CE, Dm, Bb, Gm, None]
    motifs = [[0, 1, 2, 1, 3, 2, 1, 2], [0, 2, 1, 2, 3, 1, 2, 1]]
    for b, acc in enumerate(mesures):
        t0 = 27 + b * BAR
        for e in range(8):
            t = t0 + e * BEAT / 2
            a = acc if acc else (Bb if e < 4 else Cs)
            leger = 42 <= t < 49.5
            v = (74 if e % 2 == 0 else 58) - (14 if leger else 0)
            mar.append((t + h(.004), .3, a[1][motifs[b % 2][e]], v + int(rng.integers(-5, 6))))
            if 36 <= t < 42 or t >= 49.5:            # kalimba : nouvelle couche
                if e in (1, 3, 6): kal.append((t + h(.005), .5, a[1][(e + 1) % 4] + 12, 52 + int(rng.integers(-5, 6))))
            if e in (3, 6) or (leger and e == 1):
                for m in a[2]: P(t, m, .16, .16, 4, 2600)
            sh = (1.0 if e % 2 else .55) * (.7 if leger else 1)
            pose(pistes['perc'], t + (.012 if e % 2 else 0) + h(.003), shaker(rng), .05 * sh, .35)
            if not leger:
                if e in (0, 4): pose(pistes['perc'], t, grosse_caisse(), .34 if e == 0 else .27)
                if e in (2, 6) and t >= 30: pose(pistes['perc'], t + h(.004), clap(rng), .055 * rng.uniform(.85, 1.1), -.18)
        for k, (dt, d) in enumerate([(0, 1.3), (1.5, .55), (2.25, .7)]):
            a = acc if acc else (Bb if dt < 1.5 else Cs)
            pose(pistes['basse'], t0 + dt, basse(a[0] + (12 if k == 1 else 0), d), .3 if k != 1 else .15)
        a = acc or Bb
        PAD(t0, a[2], BAR - .2, .07, .5, .5)
    # 49,5 : les cordes s'ajoutent (la grille passe à 25 images)
    CORDES(49.5, [58, 65, 74], 1.5, 58); CORDES(51.0, [55, 62, 70], 3.0, 62); CORDES(54.0, [58, 65, 74], 1.5, 62); CORDES(55.5, [60, 67, 77], 1.5, 62)
    expr([(48, 60), (49.4, 70), (52, 90), (57, 78), (61, 72), (61.5, 68)])
    P(51.5, 77, 1.5, .3, 6, 4500); P(51.5, 84, 1.5, .2, 4, 4500)
    # 57-61,5 : on allège
    for t, notes, bass, d in [(57.0, [65, 69, 72, 67], 41, 3.0), (60.0, [62, 65, 69], 38, 1.5)]:
        PAD(t, [bass + 12, notes[0] - 12, notes[1] - 12], d - .2, .13, .6, .8)
        P(t, bass, d, .4, 4, 2200)
        for i, m in enumerate(notes[:int(d / BEAT)]): P(t + i * BEAT, m, 1.4, .34, 4, 3200)
        pose(pistes['basse'], t, basse(bass, d - .1), .17)
    for e in range(4): pose(pistes['perc'], 57 + e * BEAT / 2, shaker(rng), .024, .35)
    # 61,5-79,5 : piano + cordes chaudes. Bbmaj7 | C | Am7 | Dm7 | Bb(add9) | C
    emo = [(61.5, 34, [46, 53], [62, 65, 69, 65], [53, 57, 62, 65]), (64.5, 36, [48, 55], [64, 67, 72, 67], [52, 55, 60, 64]),
           (67.5, 33, [45, 52], [60, 64, 67, 69], [52, 55, 60, 64]), (70.5, 38, [50, 57], [65, 69, 72, 69], [53, 57, 60, 65]),
           (73.5, 34, [46, 53], [62, 65, 72, 70], [53, 58, 60, 65]), (76.5, 36, [48, 55], [64, 67, 72, 76], [55, 60, 64, 67])]
    for t, bass, mg, md, cds in emo:
        doux = .8 if t == 70.5 else 1
        for k, m in enumerate(mg): P(t + k * .03, m, 2.9, .42 * doux, 4, 2600)
        for i, m in enumerate(md): P(t + i * BEAT, m, 1.5, (.36 + .03 * i) * doux, 4, 3200)
        CORDES(t, cds, 3.0, 66); pose(pistes['basse'], t, basse(bass, 2.9), .18)
        PAD(t, cds[:3], 2.8, .08, .9, .9)
    expr([(61.5, 68), (64.5, 84), (67.5, 92), (70.4, 70), (72, 64), (73.5, 88), (76.5, 88), (79.4, 116), (79.5, 96), (81, 112), (83.9, 122), (85, 116), (86.5, 88), (88.6, 40), (89.8, 0)])
    for t, m in [(65.6, 81), (66.0, 84), (69.0, 79), (69.75, 77)]: P(t, m, 1.6, .2, 4, 4000, dest='motif')  # fragments du motif
    for i, m in enumerate([74, 77, 81]):                                        # le sourire (« Encore ! »)
        t = 73.35 + i * .28
        P(t, m, 1.4, .34 + .05 * i, 6, 4800, dest='motif'); kal.append((t, .8, m, 58 + 5 * i))
    # 79,5-84 : grande ouverture
    for t, bass, cds, d in [(79.5, 41, [53, 60, 69, 72, 79], 1.5), (81.0, 34, [53, 62, 70, 72, 77], 1.5),
                            (82.5, 36, [55, 60, 65, 72, 79], .75), (83.25, 36, [55, 60, 64, 72, 79], .75)]:
        CORDES(t, cds, d, 82); CORDES(t, [bass + 12], d, 72)
        pose(pistes['basse'], t, basse(bass, d - .05), .28); PAD(t, cds[:4], d, .18, .35, .5)
        for k, m in enumerate([bass, bass + 12] + cds[1:4]): P(t + k * .02, m, d + .6, .34, 6, 4200)
    for i, m in enumerate([65, 69, 72, 77, 70, 74, 77, 81, 72, 76, 79, 84]):
        P(79.5 + i * BEAT / 2, m, 1.2, .2 + .012 * i, 4, 4500)
    pose(pistes['air'], 78.3, souffle(1.25, 700, 6000, 9, 2.5), .012)
    pose(pistes['air'], 82.8, souffle(1.22, 900, 8000, 11, 2.5), .012)
    # 84 : fa add9 plein et lumineux, tenu
    for k, m in enumerate([29, 41, 48, 57, 60, 67, 72]): P(84.0 + k * .022, m, 5.2, .5 if m < 55 else .42, 6, 4500)
    CORDES(84.0, [41, 53, 60, 69, 72, 79], 4.6, 84)
    PAD(84.0, [53, 57, 60, 67], 3.6, .2, .4, 2.3)
    pose(pistes['basse'], 84.0, basse(29, 3.8), .24); pose(pistes['basse'], 84.0, basse(41, 3.8), .12)
    # signature, deux fois plus vite
    for i, m in enumerate([69, 72, 79, 77]):
        t = 85.5 + i * BEAT / 2
        P(t, m, 4.0 if i == 3 else 1.2, .85, 6, 5500, dest='motif', att=.006)
        cel.append((t, 2.5 if i == 3 else .8, m + 12, 52))
    return pistes, mar, kal, cordes, cel, cc

def render():
    pistes, mar, kal, cordes, cel, cc = composer()
    with ThreadPoolExecutor(4) as ex:
        fm = ex.submit(fluid, 'marimba', 12, mar); fk = ex.submit(fluid, 'kalimba', 108, kal)
        fc = ex.submit(fluid, 'cordes', 49, cordes, cc); fe = ex.submit(fluid, 'celesta', 8, cel)
        mar, kal, cordes, cel = (f.result() for f in (fm, fk, fc, fe))
    def cale(x, db):   # amène le niveau de crête RMS 400 ms d'une piste à une valeur connue
        w = int(.4 * SR); e = np.sqrt((x[:len(x) // w * w] ** 2).reshape(-1, w, 2).mean((1, 2)))
        return x * 10 ** (db / 20) / (np.percentile(e[e > 1e-5], 95) + 1e-12)
    pan = lambda x, l, r: x * np.array([l, r])
    mar = pan(cale(filtre(mar, 180, 'high'), -27), 1.12, .86)
    kal = pan(cale(filtre(kal, 300, 'high'), -33), .8, 1.18)
    cordes = cale(filtre(filtre(cordes, 7000), 110, 'high'), -24)
    cel = cale(filtre(cel, 500, 'high'), -36)
    # largeur des cordes (retard côté, s'annule proprement en mono)
    d = int(.014 * SR); m = cordes.mean(1); side = np.zeros(N); side[d:] = m[:-d]
    cordes = cordes + .22 * np.stack([side, -side], 1)
    nap = filtre(pistes['nappe'], 2200)
    sec = {'piano': pistes['piano'] * .34, 'motif': pistes['motif'] * .36, 'nappe': nap * .55, 'basse': pistes['basse'] * .34,
           'perc': pistes['perc'] * .55, 'air': pistes['air'], 'marimba': mar, 'kalimba': kal, 'cordes': cordes, 'celesta': cel}
    envoi = {'piano': .38, 'motif': .42, 'nappe': .3, 'basse': 0, 'perc': .06, 'air': .5, 'marimba': .2, 'kalimba': .35, 'cordes': .4, 'celesta': .6}
    x = sum(sec.values())
    x += reverb(sum(sec[k] * envoi[k] for k in sec), reverb_ir(2.5)) * .85
    # basses au centre (mono), coupe-bas, moins de bas-médium
    bas = filtre(x, 140); x = x - bas + bas.mean(1, keepdims=True)
    x = filtre(x, 36, 'high')
    s = (x[:, 0] - x[:, 1]) * .5; x += np.stack([-s, s], 1) * .25      # côtés à 75 % : bonne tenue en mono
    x -= .22 * filtre(x, [220, 420], 'band', 1)
    # pendant la démo : musique creusée dans les médiums pour la voix
    t = np.arange(N) / SR
    w = np.interp(t, [0, 26.5, 27.5, 56.5, 58, DUREE], [.2, .2, 1, 1, .3, .3])[:, None]
    x -= .38 * w * filtre(x, [900, 3500], 'band', 1)
    x = fondu(x, .05, 1.4)
    fin = np.interp(t, [0, 88.0, 89.75, DUREE], [1, 1, 0, 0]) ** 1.5
    return (x * fin[:, None]).astype('float64')

def ecrire(chemin, x):
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    sf.write(chemin, x, SR, subtype='PCM_24')

if __name__ == '__main__':
    x = render(); ecrire(f'{TMP}/musique-seule.wav', x * min(1, .9 / np.abs(x).max()))  # essai ; les pistes livrées viennent de mixage.py
    print('musique : crête', np.abs(x).max())
