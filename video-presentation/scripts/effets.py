"""Effets sonores et ambiance du film, synthétisés (numpy), accordés en fa majeur, placés d'après src/timeline.json.
   python3 scripts/effets.py   -> $SONTMP/effets-seuls.wav (essai)
   Les niveaux de NIVEAU sont les crêtes visées (dBFS) avant le mixage."""
import numpy as np
import sys
sys.dont_write_bytecode = True
from musique import SR, N, TL, AUDIO, filtre, pose, fondu, hz, reverb, reverb_ir, ecrire, TMP

def temps(d): return np.arange(int(d * SR)) / SR
def bruit(n, g): return np.random.default_rng(g).standard_normal(n)
def partiels(f, d, liste, att=.003):
    t = temps(d); v = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in liste)
    return fondu(v * np.minimum(1, t / att), .001, min(.05, d / 4))
def bois(m, d=.3, g=1):   # petite lame de bois + choc feutré
    x = partiels(hz(m), d, [(1, 1, 18), (2.76, .25, 45), (5.4, .08, 90)])
    n = len(x); choc = filtre(bruit(n, m), [700, 2600], 'band') * np.exp(-temps(d)[:n] * 260)
    return fondu(x + .5 * choc, .001, .04)
def verre_note(m, d=.9): return partiels(hz(m), d, [(1, 1, 6), (2.32, .2, 11), (3.9, .07, 18)], .004)
def air(d, f0, f1, g, pic=.6, largeur=1.6):
    """souffle dont la couleur glisse de f0 à f1, enveloppe en cloche dont le sommet est à `pic`"""
    n = int(d * SR); x = np.stack([bruit(n, g), bruit(n, g + 1)], 1); p = np.linspace(0, 1, n)
    fs = np.geomspace(f0, f1, 7); out = 0
    for k, f in enumerate(fs):
        w = np.clip(1 - np.abs(p * 6 - k), 0, 1)[:, None]
        out = out + filtre(x, [f / largeur ** .5, f * largeur ** .5], 'band') * w / (f / min(f0, f1)) ** .5
    env = np.where(p < pic, np.sin(p / pic * np.pi / 2) ** 2, np.cos((p - pic) / (1 - pic) * np.pi / 2) ** 2)
    return out * env[:, None]

def effet(type_, t, rang):
    """retourne liste de (décalage, son, gain, pan)"""
    if type_ == 'pensee':
        m = [81, 84, 86][rang % 3]
        return [(0, verre_note(m, .8), 1, [-.3, .3, 0][rang % 3]), (.07, verre_note(m + 3 if m == 81 else m + 5, .6), .45, 0), (0, air(.35, 900, 2200, 20), .25, 0)]
    if type_ == 'bulle_vide': return [(0, air(1.1, 500, 260, 30, .4, 2.2), 1, 0)]
    if type_ == 'plongeon': return [(0, air(1.4, 220, 3200, 40, .72, 2.0), 1, 0)]
    if type_ == 'case': return [(0, bois([57, 60, 67, 65][rang % 4]), 1, [-.45, -.15, .15, .45][rang % 4])]
    if type_ == 'titre':
        out = [(0, air(1.4, 3500, 7000, 50, .12, 1.8), .12, 0)]
        for i, m in enumerate([84, 89, 91, 93, 96, 101]): out.append((.02 + i * .085, verre_note(m, 1.1), .42 - .03 * i, (-1) ** i * .55))
        return out
    if type_ == 'tablette': return [(0, air(1.0, 300, 2400, 60, .8), 1, 0)]
    if type_ == 'appui':
        x = partiels(hz(53), .09, [(1, .8, 60), (2, .25, 90)], .002)
        x = x + .7 * filtre(bruit(len(x), 70 + rang), [1200, 4200], 'band') * np.exp(-temps(.09) * 210)
        return [(0, fondu(x, .001, .02), 1, 0)]
    if type_ == 'phrase': return [(0, partiels(hz(72), .25, [(1, 1, 14), (2, .15, 25)], .012), .9, -.1), (.13, partiels(hz(77), .5, [(1, 1, 9), (2, .12, 18)], .012), 1, .1)]
    if type_ == 'glisse': return [(0, air(.55, 700, 2600, 80 + rang, .45), 1, 0)]
    if type_ == 'frappe':
        d = .06; x = filtre(bruit(int(d * SR), 90 + rang), [1500, 5000], 'band') * np.exp(-temps(d) * 170)
        return [(0, fondu(x + .4 * partiels(190 + 9 * (rang % 4), d, [(1, 1, 90)]), .001, .012), .8 + .2 * (rang % 2), .15)]
    if type_ == 'photo':
        clic = fondu(filtre(bruit(int(.035 * SR), 101), [1800, 6000], 'band') * np.exp(-temps(.035) * 160), .001, .008)
        return [(0, air(.5, 1400, 3800, 100, .25), .7, 0), (.02, clic, .8, 0)]
    if type_ == 'pose': return [(0, bois(53, .25), 1, -.1)]
    if type_ == 'zoom': return [(0, air(1.2, 350, 1800, 110, .6), 1, 0)]
    if type_ == 'coche':
        m = [81, 84, 89][rang % 3]
        return [(0, verre_note(m, .7), 1, -.2 + .2 * rang), (0, bois(m - 12, .15), .25, 0)]
    if type_ == 'bulle':
        d = .2; tt = temps(d); f = hz(65) * (1 + .9 * np.minimum(1, tt / .06))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 24) * np.minimum(1, tt / .006)
        return [(0, fondu(x, .002, .05), 1, 0)]
    if type_ == 'verre':
        choc = partiels(hz(45), .18, [(1, 1, 35), (2.4, .4, 60)])
        return [(0, choc, 1, .2), (.005, verre_note(96, .6), .28, .2), (.005, verre_note(89, .5), .15, .25)]
    if type_ == 'page':
        d = .6; x = air(d, 1800, 4200, 120 + rang, .55, 2.4)
        grain = np.abs(filtre(bruit(len(x), 121), 45)); grain /= grain.max()
        return [(0, fondu(x * (.35 + grain)[:, None], .02, .08), 1, 0)]
    if type_ == 'rassemble':
        out = [(0, air(1.8, 250, 3000, 130, .88, 2.0), 1, 0), (0, air(1.8, 5000, 900, 140, .8), .4, 0)]
        for i, m in enumerate([65, 69, 72, 77]): out.append((.55 + i * .28, verre_note(m, .5), .07 + .02 * i, (.6 - .4 * i) * (1 - i / 4)))
        return out
    if type_ == 'sourire': return [(0, partiels(hz(72), .9, [(1, 1, 4), (2, .15, 9)], .03), .8, -.15), (.2, partiels(hz(81), 1.1, [(1, 1, 3.5), (2, .1, 8)], .03), .8, .15)]
    if type_ == 'signature':
        t_ = temps(3.2); h = sum(np.sin(2 * np.pi * hz(m) * t_ + i) for i, m in enumerate([89, 93, 96]))
        return [(0, fondu(h * np.sin(np.pi * np.minimum(1, t_ / 3.2)) ** 2, .1, .3), 1, 0)]
    raise ValueError(type_)

#        type : (crête dBFS, envoi réverbe)
NIVEAU = {'pensee': (-23, .5), 'bulle_vide': (-23, .25), 'plongeon': (-17, .3), 'case': (-19, .25), 'titre': (-24, .6), 'tablette': (-20, .25),
          'appui': (-18, .08), 'phrase': (-22, .3), 'glisse': (-24, .2), 'frappe': (-23, .08), 'photo': (-22, .15), 'pose': (-20, .2),
          'zoom': (-22, .3), 'coche': (-21, .35), 'bulle': (-21, .25), 'verre': (-21, .3), 'page': (-22, .2), 'rassemble': (-16, .4),
          'sourire': (-25, .45), 'signature': (-38, .6)}

def ambiance(x):
    """air de pièce : matin (0-13 s) un peu plus clair, soir (70,5-79,5 s) plus sourd"""
    for t0, t1, coupe, db, g in [(0, 13.2, 2600, -54, 201), (70.5, 79.6, 1100, -52, 202)]:
        n = int((t1 - t0) * SR)
        a = np.stack([bruit(n, g), bruit(n, g + 7)], 1)
        a = filtre(filtre(a, coupe), 120, 'high')
        a *= 10 ** (db / 20) / np.sqrt((a ** 2).mean())
        a *= (1 + .15 * np.sin(2 * np.pi * .11 * temps(n / SR)[:n]))[:, None]
        pose(x, t0, fondu(a, 1.5, 1.8))

def render():
    sec, env = np.zeros((N, 2)), np.zeros((N, 2)); rangs = {}
    for e in TL['effets']:
        ty = e['type']; r = rangs.get(ty, 0); rangs[ty] = r + 1
        parts = effet(ty, e['t'], r)
        longueur = max(int(d * SR) + len(s) for d, s, _, _ in parts)
        bloc = np.zeros((longueur, 2))
        for d, s, g, pan in parts: pose(bloc, d, s, g, pan)
        db, envoi = NIVEAU[ty]
        bloc *= 10 ** (db / 20) / (np.abs(bloc).max() + 1e-12)
        pose(sec, e['t'], fondu(bloc, .002, .01)); pose(env, e['t'], bloc * envoi)
    x = sec + reverb(env, reverb_ir(1.6, .012, 11, 5500)) * .7
    x = filtre(x, 90, 'high'); x = filtre(x, 9500)
    ambiance(x)
    return fondu(x, .02, .3)

if __name__ == '__main__':
    x = render(); ecrire(f'{TMP}/effets-seuls.wav', x); print('effets : crête', 20 * np.log10(np.abs(x).max()))
