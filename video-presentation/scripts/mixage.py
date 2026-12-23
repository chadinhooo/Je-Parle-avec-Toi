"""Mixage final : voix + musique (baissée sous la voix) + effets -> public/audio/.
   python3 scripts/mixage.py   (refait la musique et les effets à partir de musique.py et effets.py)
   Outils : numpy, scipy, soundfile, pyloudnorm, rubberband."""
import json, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, sosfilt, lfilter
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import musique, effets
from musique import SR, N, TL, AUDIO, TMP, filtre, pose, fondu, reverb, reverb_ir, ecrire

LUFS, CRETE = -16.0, -1.7            # sonie visée, plafond de crête vraie (marge sous -1,5 dBTP)
VOIX_LUFS = {'narration': -17.0, 'appli': -18.5}
metre = pyln.Meter(SR)
metre_court = pyln.Meter(SR, block_size=0.4)

def eq(x, f, gain_db, q=.9):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); c = np.cos(w)
    b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)
def enveloppe(x, att, rel):
    """suiveur de crête (pas de 1 ms)"""
    pas = SR // 1000; n = int(np.ceil(len(x) / pas))
    p = np.abs(np.pad(x, (0, n * pas - len(x)))).reshape(n, pas).max(1)
    ka, kr = np.exp(-1 / att), np.exp(-1 / rel); y = np.empty(n); e = 0.
    for i, v in enumerate(p):
        k = ka if v > e else kr; e = k * e + (1 - k) * v; y[i] = e
    return np.interp(np.arange(len(x)), np.arange(n) * pas, y)
def compresse(x, seuil_db, ratio, att, rel, sc=None):
    e = 20 * np.log10(enveloppe(x if sc is None else sc, att, rel) + 1e-9)
    return x * 10 ** (-np.maximum(0, e - seuil_db) * (1 - 1 / ratio) / 20)

def voix(v):
    x, sr = sf.read(f"{AUDIO}/voix/{v['fichier']}.wav")
    if x.ndim > 1: x = x.mean(1)
    x = x[int(v['de'] * sr):int(v['a'] * sr)]
    x = resample_poly(x, SR, sr)
    if v['etire'] != 1:
        e, s = f'{TMP}/{v["id"]}_in.wav', f'{TMP}/{v["id"]}_out.wav'
        sf.write(e, x, SR, subtype='FLOAT')
        subprocess.run(['rubberband', '-q', '-3', '-t', str(v['etire']), e, s], check=True, capture_output=True)
        x, _ = sf.read(s)
    x = fondu(x, .012, .045)
    x = np.pad(x, (0, int(.12 * SR)))
    x *= .25 / (np.abs(x).max() + 1e-9)
    if v['qui'] == 'narration':
        x = filtre(x, 80, 'high', 3)
        x = eq(eq(x, 180, 1.5), 4000, 1.5)
        s = filtre(x, [5500, 9500], 'band')                      # dé-esseur : seule la bande sifflante est réduite
        x = x - (s - compresse(s, -34, 3, 1, 60))
    else:
        x = filtre(x, [250, 7000], 'band', 3)
        x = eq(x, 2200, 1.5, 1.1)                                # petit haut-parleur
    x = compresse(x, -20, 2.2, 6, 120)
    st = np.stack([x, x], 1)
    st = st + reverb(st, reverb_ir(.35, .008, 31, 6000)) * (.05 if v['qui'] == 'narration' else .055)
    g = VOIX_LUFS[v['qui']] - metre_court.integrated_loudness(st)
    st, _ = limite(st * 10 ** (g / 20), -4.5)               # pointes de voix adoucies avant le mixage
    return st * 10 ** ((VOIX_LUFS[v['qui']] - metre_court.integrated_loudness(st)) / 20)

def baisse(intervalles, t):
    """gain (dB) de la musique : attaque ~150 ms (anticipée), retour ~500 ms ; les petits silences restent baissés"""
    g = np.zeros(N)
    for a, b, prof in intervalles:
        y = np.interp(t, [a - .2, a - .02, b + .12, b + .72], [0, 1, 1, 0])
        g = np.minimum(g, -prof * (.5 - .5 * np.cos(np.pi * y)))
    return uniform_filter1d(g, int(.04 * SR))

def crete_vraie(x): return 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-12)
def limite(x, plafond_db=CRETE):
    plafond = 10 ** (plafond_db / 20)
    up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)[:len(x) * 4].reshape(len(x), 4).max(1)
    g = np.minimum(1, plafond / (up + 1e-12))
    w = int(.008 * SR)
    g = minimum_filter1d(g, 2 * w + 1)                       # anticipation
    g = uniform_filter1d(g, w)
    g = np.minimum(g, uniform_filter1d(minimum_filter1d(g, int(.08 * SR)), int(.08 * SR)))   # retour doux
    return x * g[:, None], g

def intervalle(v, x):
    m = np.abs(x).max(1); idx = np.where(m > m.max() * .03)[0]
    return v['debut'] + idx[0] / SR, v['debut'] + idx[-1] / SR
def rms(x): return 10 * np.log10(np.mean(x ** 2) + 1e-15)

def main():
    t = np.arange(N) / SR
    mus = musique.render(); fx = effets.render()
    narr, appli, sons = np.zeros((N, 2)), np.zeros((N, 2)), []
    for v in TL['voix']:
        x = voix(v); a, b = intervalle(v, x)
        pose(narr if v['qui'] == 'narration' else appli, v['debut'], x)
        sons.append((v, x, a, b))
    # niveau de la musique : sans voix elle porte le film ; sous la voix elle est baissée de 7 à 9 dB
    g_mus = 10 ** ((-20.0 - metre.integrated_loudness(mus)) / 20)
    mus *= g_mus
    # nuances d'ensemble (dB) : un peu en retrait sous « Encore ! » et dans le final, qui porte sinon trop fort
    mus *= 10 ** (np.interp(t, [0, 14.6, 15, 18, 18.6, 72.6, 73.4, 74.4, 75.2, 79.6, 81.2, 90],
                               [0, 0, -1.5, -1.5, 0, 0, -3.5, -3.5, 0, 0, -3.5, -3.5]) / 20)[:, None]
    profs = {}
    for v, x, a, b in sons:                                    # profondeur par réplique : voix >= 11 dB au-dessus
        i, j = int(a * SR), int(b * SR)
        ecart = rms(x[i - int(v['debut'] * SR):j - int(v['debut'] * SR)]) - rms(mus[i:j])
        profs[v['id']] = float(np.clip(11.5 - ecart, 7.0, 9.0))
    d_tout = baisse([(a, b, profs[v['id']]) for v, _, a, b in sons], t)
    d_appli = baisse([(a, b, profs[v['id']]) for v, _, a, b in sons if v['qui'] == 'appli'], t)
    mus_d = mus * 10 ** (d_tout / 20)[:, None]
    # si une réplique reste sous 10,5 dB d'écart, on creuse localement un peu plus
    extra = []
    for v, x, a, b in sons:
        i, j = int(a * SR), int(b * SR); o = int(v['debut'] * SR)
        manque = 10.2 - (rms(x[i - o:j - o]) - rms(mus_d[i:j]))
        if manque > 0: extra.append((a, b, float(manque))); profs[v['id']] += manque
    if extra: mus_d *= 10 ** (baisse(extra, t) / 20)[:, None]
    # effets : crêtes entre -12 et -18 dB sous la crête courante de la voix
    crete_voix = 20 * np.log10(np.percentile(np.abs(narr)[np.abs(narr) > 1e-3], 99.5))
    g_fx = 10 ** ((crete_voix - 11.0 - 20 * np.log10(np.abs(fx).max())) / 20)
    fx = fx * g_fx
    tete = fondu(np.ones((N, 2)), .03, .12)
    brut = (mus_d + fx + narr + appli) * tete
    # sonie finale
    g = 10 ** ((LUFS - metre.integrated_loudness(brut)) / 20)
    for _ in range(4):
        mix, _ = limite(brut * g)
        g *= 10 ** ((LUFS - metre.integrated_loudness(mix)) / 20)
    mix, gl = limite(brut * g)
    red = 20 * np.log10(gl.min())
    sans, _ = limite((mus * 10 ** (d_appli / 20)[:, None] + fx + appli) * tete * g)
    ecrire(f'{AUDIO}/mix.flac', mix); ecrire(f'{AUDIO}/mix-sans-voix-off.flac', sans)
    for nom, x in [('musique', mus_d), ('effets', fx), ('narration', narr), ('voix-appli', appli)]:
        y = x * tete * g * gl[:, None]                        # même limiteur : la somme des pistes = mix.flac
        p = np.abs(y).max()
        if p > .98: print('attention', nom, 'crête', p); y *= .98 / p
        ecrire(f'{AUDIO}/pistes/{nom}.flac', y)
    env = {}
    for v, x, a, b in sons:
        if v['qui'] != 'appli': continue
        pas = SR // 30; m = x.mean(1); n = int(np.ceil((b - v['debut']) * 30)) + 2
        r = np.array([np.sqrt(np.mean(m[i * pas:(i + 1) * pas] ** 2)) if i * pas < len(m) else 0 for i in range(n)])
        r = np.clip(r / r.max(), 0, 1); r[-1] = 0
        env[v['id']] = {'debut': v['debut'], 'valeurs': [round(float(q), 3) for q in r]}
    json.dump(env, open(f'{AUDIO}/enveloppe-voix.json', 'w'), separators=(',', ':'))
    json.dump({'gain': g, 'limiteur_db': red, 'intervalles': {v['id']: [a, b] for v, _, a, b in sons},
               'baisse_db': profs}, open(f'{TMP}/mix-info.json', 'w'))
    print('gain maître %.1f dB, limiteur max %.1f dB, LUFS %.2f, crête vraie %.2f dBTP' %
          (20 * np.log10(g), red, metre.integrated_loudness(mix), crete_vraie(mix)))

if __name__ == '__main__':
    main()
