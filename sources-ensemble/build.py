"""Assemble l'appli Ensemble en un seul fichier : python3 sources-ensemble/build.py"""
import pathlib
here = pathlib.Path(__file__).parent
out = here.parent / 'ensemble' / 'index.html'
shell = (here / 'shell.html').read_text()
css = (here / 'style.css').read_text()
js = '\n'.join((here / f).read_text() for f in ['i18n.js', 'words.js', 'grammar.js', 'pictos.js', 'body.js', 'app.js', 'parent.js'])
js = js.replace("if (typeof module !== 'undefined')", "if (false)")
html = shell.replace('/*STYLE*/', css).replace('/*SCRIPT*/', js)
out.write_text(html)
print(out, len(html) // 1024, 'Ko')
