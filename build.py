"""Genera la carpeta 'publicar/' lista para subir a Netlify.

El index.html de salida lleva el CSS, el JS y el ícono incrustados, así que la app
funciona aunque solo se suba ese archivo. Si se suben también los demás archivos
de 'publicar/', además se puede instalar como app y usar sin conexión.

Uso:  python build.py
"""
import base64, os, re, shutil, time
from pathlib import Path

ROOT = Path(__file__).parent
OUT = ROOT / 'publicar'

def read(p):
    return (ROOT / p).read_text(encoding='utf-8')

html = read('index.html')
css = read('css/styles.css')
js = '\n'.join(read(f'js/{f}') for f in ('exercises.js', 'logic.js', 'figures.js', 'app.js'))
assert '</script' not in js.lower(), 'El JS no puede contener </script>'
version = time.strftime('%d/%m/%Y %H:%M') + (' UTC' if os.environ.get('CI') else '')
js = js.replace("'__VERSION__'", f"'{version}'")
icon = 'data:image/png;base64,' + base64.b64encode((ROOT / 'icons/icon-192.png').read_bytes()).decode()

html = html.replace('<link rel="stylesheet" href="css/styles.css">', f'<style>\n{css}\n</style>')
html = re.sub(r'\s*<script src="js/exercises.js"></script>\s*<script src="js/logic.js"></script>\s*<script src="js/figures.js"></script>\s*<script src="js/app.js"></script>',
              lambda m: f'\n  <script>\n{js}\n  </script>', html)
html = html.replace('<link rel="icon" href="icons/icon-192.png">', f'<link rel="icon" href="{icon}">')
html = html.replace('<link rel="apple-touch-icon" href="icons/icon-192.png">', f'<link rel="apple-touch-icon" href="{icon}">')
assert 'css/styles.css' not in html and 'js/app.js' not in html, 'No se incrustaron los archivos'

if OUT.exists():
    shutil.rmtree(OUT)
(OUT / 'icons').mkdir(parents=True)
(OUT / 'index.html').write_text(html, encoding='utf-8')
shutil.copy(ROOT / 'manifest.json', OUT / 'manifest.json')
shutil.copytree(ROOT / 'img', OUT / 'img')  # fotos de ejercicios (se cargan bajo demanda)
shutil.copytree(ROOT / 'vendor', OUT / 'vendor')  # motor 3D (Three.js), se descarga solo si hace falta
for f in ('icon-192.png', 'icon-512.png'):
    shutil.copy(ROOT / 'icons' / f, OUT / 'icons' / f)

# Service worker de la versión publicada: solo los archivos que existen en 'publicar/'.
# La versión cambia en cada build para que los teléfonos descarguen la nueva.
sw = read('sw.js')
sw = re.sub(r"const CACHE = '[^']*';", f"const CACHE = 'mirutina-{int(time.time())}';", sw)
sw = re.sub(r"const FILES = \[[^\]]*\];", "const FILES = ['./', 'index.html', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png', 'vendor/fig3d.js'];", sw)
(OUT / 'sw.js').write_text(sw, encoding='utf-8')

print('Listo:', OUT, '| versión', version)
for p in sorted(OUT.rglob('*')):
    if p.is_file():
        print(f'  {p.relative_to(OUT)}  ({p.stat().st_size // 1024} KB)')
