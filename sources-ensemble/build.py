"""Assemble l'appli Ensemble en un seul fichier : python3 sources-ensemble/build.py"""
import pathlib
here = pathlib.Path(__file__).parent
out = here.parent / 'ensemble' / 'index.html'
shell = (here / 'shell.html').read_text()
css = (here / 'style.css').read_text()
js = '\n'.join((here / f).read_text() for f in ['i18n.js', 'words.js', 'grammar.js', 'guess.js', 'pictos.js', 'body.js', 'ui.js', 'app.js', 'learn.js', 'parent.js', 'cloud.js', 'pay.js'])
js = js.replace("if (typeof module !== 'undefined')", "if (false)")
html = shell.replace('/*STYLE*/', css).replace('/*SCRIPT*/', js)
# Politique de sécurité (CSP) : seul le script de l'appli (reconnu par son empreinte) et les fichiers du site peuvent
# s'exécuter. Les adresses Google servent seulement aux comptes (Firebase). Autre domaine de connexion : l'ajouter dans frame-src.
import hashlib, base64
sha = base64.b64encode(hashlib.sha256(js.encode('utf-8')).digest()).decode()
CSP = ("default-src 'self'; script-src 'self' 'sha256-" + sha + "' https://apis.google.com; style-src 'self' 'unsafe-inline'; "
       "img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; "
       "connect-src 'self' data: blob: https://*.googleapis.com; frame-src https://*.firebaseapp.com https://*.web.app https://accounts.google.com; "
       "worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'")
html = html.replace('/*CSP*/', CSP)
out.write_text(html)
print(out, len(html) // 1024, 'Ko')

# Variante d'aperçu (page Artifact) : sans squelette HTML, polices intégrées, hauteur 100 %
import sys, base64, re
if len(sys.argv) > 2 and sys.argv[1] == '--apercu':
    fonts = here.parent / 'ensemble' / 'fonts'
    a = html
    for w in ('400', '700'):
        b64 = base64.b64encode((fonts / f'Atkinson-{w}.woff2').read_bytes()).decode()
        a = a.replace(f"url('fonts/Atkinson-{w}.woff2')", f"url(data:font/woff2;base64,{b64})")
    a = re.sub(r'<!doctype html>\s*<html[^>]*>\s*<head>\s*', '', a)
    a = re.sub(r'<meta charset[^>]*>\s*<meta http-equiv="Content-Security-Policy"[^>]*>\s*<meta name="viewport"[^>]*>\s*', '', a)
    a = re.sub(r'<link rel="(manifest|icon|apple-touch-icon|preload)"[^>]*>\s*', '', a)
    a = a.replace('<script src="cloud-config.js"></script>\n', '')
    a = a.replace('</head>\n<body>\n', '').replace('</body>\n</html>', '')
    a = a.replace('#app { height: 100vh; height: 100dvh;', '#app { height: 100%;')
    pathlib.Path(sys.argv[2]).write_text(a)
    print('aperçu', sys.argv[2], len(a) // 1024, 'Ko')
