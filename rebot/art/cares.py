#!/usr/bin/env python3
"""cares.py — els medallons del rànquing: la cara de cada personatge de la taula, la dels herois i la dels caps finals, damunt d'un fons pintat, i els tres anells que les
volten (maquetes/fig_icones17.py), en un sol full.

Les cares es retallen de les il·lustracions senceres (sortida/fin), no de les del joc. Desa web/assets/art/cares.webp i web/js/taula-cares.js.

  python3 -I art/cares.py
"""
import json, math, os
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
SORT = os.path.join(AQUI, 'sortida')
ART = os.path.join(AQUI, '..', 'web', 'assets', 'art')
TAULA = os.path.join(AQUI, '..', 'web', 'js', 'taula-cares.js')
COSTAT, COLS, GRAN = 132, 8, 4  # píxels de cada casella, columnes, i quant més gros es munta un medalló abans d'encongir-lo
ANELLS = ['ferro', 'esmalt', 'or']
FORA, DINS = 15.7, 12.7  # de l'anell, en unitats de la maqueta: fins on arriba la casella, i el radi de la cara, que queda a sota del ferro

# On té la cara cada un: el centre i el radi, en parts del costat més llarg de la il·lustració; i el color de la llum que té al darrere
CARES = {
    'porquet': (0.505, 0.555, 0.215, '#b5654a'), 'titella': (0.52, 0.365, 0.155, '#8a5fd0'), 'mandragora': (0.515, 0.46, 0.18, '#6d9a4a'),
    'erico': (0.535, 0.56, 0.2, '#a8773e'), 'casera': (0.51, 0.475, 0.245, '#d0843a'), 'garsa': (0.545, 0.455, 0.165, '#3f7fa8'),
    'monjo': (0.525, 0.36, 0.175, '#8f7a3a'), 'mercader': (0.525, 0.385, 0.215, '#b04a4a'), 'cavaller': (0.52, 0.41, 0.205, '#3f8f84'),
    'mirallera': (0.515, 0.275, 0.165, '#8a5fd0'), 'rellotger': (0.515, 0.375, 0.2, '#c08a34'), 'apagallums': (0.52, 0.265, 0.18, '#4a6ad0'),
    'fanaler': (0.54, 0.295, 0.155, '#37a5b8'), 'arlequi': (0.525, 0.41, 0.15, '#c8447a'), 'arna': (0.545, 0.32, 0.155, '#8a5fd0'),
    'roc': (0.525, 0.425, 0.16, '#3aa888'), 'cremallot': (0.52, 0.42, 0.165, '#4a6aa8'), 'pescallunes': (0.535, 0.41, 0.17, '#5a7ec8'),
    'escuder': (0.51, 0.265, 0.12, '#c8963a'), 'carter': (0.485, 0.29, 0.185, '#5f9cc0'),
    'boter': (0.525, 0.31, 0.155, '#b5483a'), 'boletaire': (0.52, 0.375, 0.18, '#5f9a4a'), 'carboner': (0.53, 0.385, 0.135, '#c8662e'), 'timbaler': (0.5, 0.29, 0.155, '#b8823a'),
    'abellaire': (0.515, 0.32, 0.16, '#c8963a'), 'homuncle': (0.51, 0.42, 0.175, '#6a9a3a'), 'cervol': (0.515, 0.455, 0.165, '#2f9a8a'), 'arnau': (0.525, 0.34, 0.155, '#b03a2a'),
    'escura': (0.53, 0.43, 0.15, '#b5743a'), 'moliner': (0.53, 0.45, 0.155, '#5a7ea0'), 'pastor': (0.525, 0.335, 0.175, '#4f8f58'), 'teixidora': (0.525, 0.325, 0.135, '#b03a62'),
    'bus': (0.54, 0.31, 0.155, '#2f9a8a'), 'ocellaire': (0.513, 0.28, 0.15, '#2f7a88'), 'nuvol': (0.52, 0.265, 0.185, '#b8902e'), 'astrologa': (0.525, 0.35, 0.15, '#5a4ac8'),
    'cuinera': (0.535, 0.385, 0.145, '#c8762e'), 'titellaire': (0.53, 0.325, 0.15, '#b8862e'), 'barrinaire': (0.52, 0.345, 0.15, '#b03a4a'), 'penell': (0.54, 0.315, 0.13, '#c8662e'),
    'hivernera': (0.52, 0.355, 0.155, '#4a6ad0'), 'dalla': (0.53, 0.44, 0.14, '#2f9a8a'),
    # Els caps finals de L'Eixam que no són a la taula: la seva cara surt amb el nom, quan entren
    'campana': (0.535, 0.405, 0.19, '#4f8f78'), 'flor': (0.53, 0.385, 0.2, '#7f9a4a'), 'forjador': (0.53, 0.41, 0.165, '#c8662e'), 'espantall': (0.5, 0.37, 0.165, '#c08a3a'),
}


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def fons(i, color):
    """Un tros de paret, desenfocat i tenyit, amb la llum al darrere del cap."""
    m = COSTAT * GRAN
    p = Image.open(os.path.join(SORT, 'joc', 'sala_cripta.png')).convert('RGB')
    q = min(p.size) // 4
    x, y = (i * 97) % (p.width - q), (i * 61) % (p.height - q)
    t = p.crop((x, y, x + q, y + q)).convert('L').resize((m, m), Image.BICUBIC).filter(ImageFilter.GaussianBlur(m / 60))
    t = ImageEnhance.Contrast(t).enhance(1.5)
    c = rgb(color)
    fosc = tuple(round(v * 0.16 + 9) for v in c)
    base = Image.composite(Image.new('RGB', (m, m), tuple(round(v * 0.34 + 12) for v in c)), Image.new('RGB', (m, m), fosc), t)
    llum = Image.new('L', (m, m), 0)
    ImageDraw.Draw(llum).ellipse((m * 0.14, m * 0.08, m * 0.86, m * 0.8), fill=190)
    llum = llum.filter(ImageFilter.GaussianBlur(m / 7))
    return Image.composite(Image.new('RGB', (m, m), tuple(round(v * 0.8 + 16) for v in c)), base, llum)


def medallo(i, nom):
    cx, cy, r, color = CARES[nom]
    m = COSTAT * GRAN
    im = Image.open(os.path.join(SORT, 'fin', nom + '.png')).convert('RGBA')
    s = max(im.size)
    x, y, r = cx * s, cy * s, r * s
    v = math.ceil(max(0, r - x, r - y, x + r - im.width, y + r - im.height)) + 2
    gran = Image.new('RGBA', (im.width + 2 * v, im.height + 2 * v))
    gran.paste(im, (v, v))
    d = gran.convert('RGBa').resize((m, m), Image.LANCZOS, box=(x - r + v, y - r + v, x + r + v, y + r + v)).convert('RGBA')
    f = fons(i, color)
    # L'ombra del cap a la paret, i el cap
    ombra = Image.new('L', (m, m), 0)
    ombra.paste(d.getchannel('A').point(lambda a: a * 0.6), (round(m * 0.03), round(m * 0.045)))
    f = Image.composite(Image.new('RGB', (m, m), (8, 7, 10)), f, ombra.filter(ImageFilter.GaussianBlur(m / 34)))
    f.paste(d, (0, 0), d)
    # Les vores es perden en la fosca
    vora = Image.new('L', (m, m), 150)
    ImageDraw.Draw(vora).ellipse((m * 0.05, m * 0.05, m * 0.95, m * 0.95), fill=0)
    f = Image.composite(Image.new('RGB', (m, m), (8, 7, 10)), f, vora.filter(ImageFilter.GaussianBlur(m / 16)))
    # I fora del cercle, res: un píxel de marge, que la vora la tapa l'anell
    f = f.convert('RGBA')
    a = Image.new('L', (m, m), 0)
    ImageDraw.Draw(a).ellipse((GRAN, GRAN, m - GRAN - 1, m - GRAN - 1), fill=255)
    f.putalpha(a)
    return f.convert('RGBa').resize((COSTAT, COSTAT), Image.LANCZOS).convert('RGBA')


def anell(nom):
    im = Image.open(os.path.join(SORT, 'fin', f'anell_{nom}.png')).convert('RGBA')
    m = json.load(open(os.path.join(SORT, 'fin', f'anell_{nom}.meta.json')))
    k, x, y = m['k'], m['ox'], m['oy']
    return im.convert('RGBa').resize((COSTAT, COSTAT), Image.LANCZOS, box=((x - FORA) * k, (y - FORA) * k, (x + FORA) * k, (y + FORA) * k)).convert('RGBA')


def main():
    noms = list(CARES)
    caselles = [medallo(i, n) for i, n in enumerate(noms)] + [anell(n) for n in ANELLS]
    full = Image.new('RGBA', (COLS * COSTAT, math.ceil(len(caselles) / COLS) * COSTAT))
    for i, c in enumerate(caselles):
        full.paste(c, (i % COLS * COSTAT, i // COLS * COSTAT))
    desti = os.path.join(ART, 'cares.webp')
    full.save(desti, quality=70, alpha_quality=70, method=6)
    print(f'cares: {len(noms)} cares i {len(ANELLS)} anells, {full.width}×{full.height}, {os.path.getsize(desti) / 1e3:.0f} kB')
    with open(TAULA, 'w', encoding='utf8') as f:
        f.write('// Fitxer fet per art/cares.py: no s’edita a mà.\n// Les cares del rànquing són en un sol full (assets/art/cares.webp), en caselles quadrades i per aquest ordre; al darrere, els anells.\n')
        f.write(f'export const COSTAT = {COSTAT};\nexport const COLS = {COLS};\nexport const DINS = {DINS / FORA:.3f}; // quina part de l’anell ocupa la cara\nexport const CARES = {json.dumps(noms)};\nexport const ANELLS = {json.dumps(ANELLS)};\n')


main()
