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
    'fanaler': (0.535, 0.315, 0.155, '#2f8fd0'), 'arlequi': (0.505, 0.375, 0.125, '#c8447a'), 'arna': (0.53, 0.33, 0.15, '#8a5fd0'),
    'roc': (0.555, 0.455, 0.15, '#3aa888'), 'cremallot': (0.52, 0.42, 0.165, '#4a6aa8'), 'vibria': (0.545, 0.36, 0.15, '#c8502a'),
    'escuder': (0.51, 0.265, 0.12, '#c8963a'), 'carter': (0.485, 0.29, 0.185, '#5f9cc0'),
    'errant': (0.512, 0.27, 0.115, '#4a6aa8'), 'soldat': (0.525, 0.285, 0.12, '#3f7fc0'), 'lladre': (0.532, 0.325, 0.13, '#b8842e'), 'timbaler': (0.512, 0.335, 0.128, '#b8722a'),
    'abellaire': (0.515, 0.32, 0.16, '#c8963a'), 'homuncle': (0.52, 0.315, 0.15, '#6a9a3a'), 'cervol': (0.525, 0.365, 0.175, '#2f9a8a'), 'arnau': (0.525, 0.34, 0.155, '#b03a2a'),
    'mercenaria': (0.52, 0.268, 0.13, '#6f9a2e'), 'frare': (0.53, 0.335, 0.135, '#7a4ac8'), 'llop': (0.543, 0.268, 0.125, '#b89a2a'), 'nigromant': (0.512, 0.335, 0.142, '#2f9a4a'),
    'botxi': (0.525, 0.338, 0.135, '#c8662e'), 'ocellaire': (0.56, 0.317, 0.155, '#b8762e'), 'gargola': (0.538, 0.346, 0.15, '#2f7ab0'), 'astrologa': (0.515, 0.4, 0.14, '#5a4ac8'),
    'bruixa': (0.527, 0.352, 0.15, '#b03aa0'), 'titellaire': (0.53, 0.322, 0.14, '#b03a4a'), 'metge': (0.525, 0.312, 0.145, '#b89a2a'), 'rei': (0.54, 0.342, 0.155, '#b03a5a'),
    'hivernera': (0.52, 0.36, 0.145, '#4a6ad0'), 'dalla': (0.525, 0.405, 0.13, '#2f9a6a'), 'ofegat': (0.52, 0.44, 0.138, '#2f8f98'), 'filadora': (0.522, 0.4, 0.13, '#b03a78'),
    # Els caps finals de L'Eixam que no són a la taula: la seva cara surt amb el nom, quan entren
    'campana': (0.535, 0.405, 0.19, '#4f8f78'), 'flor': (0.53, 0.385, 0.2, '#7f9a4a'), 'forjador': (0.53, 0.41, 0.165, '#c8662e'), 'espantall': (0.5, 0.37, 0.165, '#c08a3a'),
    'neu_fanaler': (0.535, 0.315, 0.155, '#d0843a'), 'gala_arlequi': (0.505, 0.375, 0.125, '#d09a34'),  # els aspectes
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
