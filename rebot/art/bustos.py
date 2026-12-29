#!/usr/bin/env python3
"""bustos.py — el bust de cada heroi, de cara a la graella d'herois i als fragments: la cara i les espatlles damunt del seu lloc pintat (fig_retrats.py), i les quatre
vores de vidre, una per raresa (fig_vidre.py). Tot va en un sol full: amb trenta herois, la graella no pot demanar seixanta fitxers.

Desa web/assets/art/bustos.webp i web/js/taula-bustos.js.

  python3 -I art/bustos.py
"""
import json, math, os, re
from PIL import Image, ImageDraw, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
SORT = os.path.join(AQUI, 'sortida')
ART = os.path.join(AQUI, '..', 'web', 'assets', 'art')
TAULA = os.path.join(AQUI, '..', 'web', 'js', 'taula-bustos.js')
W, H, COLS, GRAN = 300, 330, 6, 2  # píxels de cada casella, columnes, i quant més gros es munta abans d'encongir-lo
OBERT = 1.42  # quant més enllà de la cara es veu, respecte del medalló (cares.py)
ALT = 0.45  # a quina alçada queda la cara
VORES = 4
# El forat de cada vora, en unitats de la maqueta (el mateix que a fig_vidre.py), i quantes n'hi ha a la casella
DINS = [(-3.9, 9.9), (3.8, 8.6), (8.2, 2.4), (5.8, -9.1), (-1.5, -10.8), (-8.2, -3.2)]
VIDRE, MIGX, MIGY = 26.6, .75, -.4  # unitats d'alt que fa una casella amb una vora, i on en té el mig


# Els aspectes tenen de fons el paisatge de la seva temporada (fig_temporada.py)
LLOC = {'neu_fanaler': 'tem_neu', 'gala_arlequi': 'tem_carnaval'}


def cares():
    """On té la cara cada un i de quin color és la seva llum: és a la taula de cares.py."""
    t = open(os.path.join(AQUI, 'cares.py'), encoding='utf8').read()
    return eval(re.search(r'^CARES = (\{.*?^\})', t, re.M | re.S)[1])


def herois():
    t = open(os.path.join(AQUI, 'al_joc.py'), encoding='utf8').read()
    return [h for h in eval(re.search(r'^HEROIS = (dict\(.*?\))', t, re.M | re.S)[1]) if h != 'escuder_sol']


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def bust(nom, cara):
    cx, cy, r, color = cara
    w, h = W * GRAN, H * GRAN
    im = Image.open(os.path.join(SORT, 'gran', nom + '.png')).convert('RGBA')
    s = max(im.size)
    mig = r * s * OBERT  # mitja amplada del que es veu
    x0, y0 = cx * s - mig, cy * s - 2 * mig * H / W * ALT
    x1, y1 = x0 + 2 * mig, y0 + 2 * mig * H / W
    v = math.ceil(max(0, -x0, -y0, x1 - im.width, y1 - im.height)) + 2
    gran = Image.new('RGBA', (im.width + 2 * v, im.height + 2 * v))
    gran.paste(im, (v, v))
    d = gran.convert('RGBa').resize((w, h), Image.LANCZOS, box=(x0 + v, y0 + v, x1 + v, y1 + v)).convert('RGBA')
    # El seu lloc, una mica fosc i desenfocat, que la cara se'n desenganxi
    f = Image.open(os.path.join(SORT, 'fin', f"{LLOC.get(nom, 'retrat_' + nom)}.png")).convert('RGB')
    q = min(f.width * 0.8, f.height * 0.8 * W / H)
    x, y = (f.width - q) / 2, (f.height - q * H / W) * 0.36
    f = f.resize((w, h), Image.LANCZOS, box=(x, y, x + q, y + q * H / W)).filter(ImageFilter.GaussianBlur(w / 220))
    f = Image.blend(f, Image.new('RGB', (w, h), (10, 9, 14)), 0.28)
    llum = Image.new('L', (w, h), 0)
    ImageDraw.Draw(llum).ellipse((w * 0.1, h * 0.06, w * 0.9, h * 0.78), fill=120)
    f = Image.composite(Image.blend(f, Image.new('RGB', (w, h), rgb(color)), 0.75), f, llum.filter(ImageFilter.GaussianBlur(w / 7)))
    ombra = Image.new('L', (w, h), 0)
    ombra.paste(d.getchannel('A').point(lambda a: a * 0.6), (round(w * 0.025), round(w * 0.035)))
    f = Image.composite(Image.new('RGB', (w, h), (8, 7, 10)), f, ombra.filter(ImageFilter.GaussianBlur(w / 40)))
    f.paste(d, (0, 0), d)
    # A baix s'apaga: és on van el nivell i el nom
    fosc = Image.new('L', (1, h))
    fosc.putdata([round(200 * max(0, (j / h - 0.7) / 0.3) ** 1.3) for j in range(h)])
    f = Image.composite(Image.new('RGB', (w, h), (9, 8, 12)), f, fosc.resize((w, h)))
    return f.resize((W, H), Image.LANCZOS).convert('RGBA')


def vora(i):
    im = Image.open(os.path.join(SORT, 'fin', f'vid_{i}.png')).convert('RGBA')
    m = json.load(open(os.path.join(SORT, 'fin', f'vid_{i}.meta.json')))
    k, x, y = m['k'], m['ox'] + MIGX, m['oy'] - MIGY
    a, b = VIDRE * W / H / 2, VIDRE / 2
    t = Image.new('RGBA', (im.width + 200, im.height + 200))
    t.paste(im, (100, 100))
    return t.convert('RGBa').resize((W, H), Image.LANCZOS, box=((x - a) * k + 100, (y - b) * k + 100, (x + a) * k + 100, (y + b) * k + 100)).convert('RGBA')


def main():
    C, noms = cares(), herois()
    caselles = [vora(i) for i in range(VORES)] + [bust(n, C[n]) for n in noms]
    full = Image.new('RGBA', (COLS * W, math.ceil(len(caselles) / COLS) * H))
    for i, c in enumerate(caselles):
        full.paste(c, (i % COLS * W, i // COLS * H))
    desti = os.path.join(ART, 'bustos.webp')
    full.save(desti, quality=80, alpha_quality=84, method=6)
    print(f'bustos: {len(noms)} herois i {VORES} vores, {full.width}×{full.height}, {os.path.getsize(desti) / 1e3:.0f} kB')
    forat = [[round(0.5 + (x - MIGX) / (VIDRE * W / H), 4), round(0.5 - (y - MIGY) / VIDRE, 4)] for x, y in DINS]
    with open(TAULA, 'w', encoding='utf8') as f:
        f.write('// Fitxer fet per art/bustos.py: no s’edita a mà.\n// Els busts dels herois són en un sol full (assets/art/bustos.webp), en caselles iguals: primer les vores de vidre, una per raresa, i després els herois.\n')
        f.write(f'export const W = {W};\nexport const H = {H};\nexport const COLS = {COLS};\nexport const VORES = {VORES};\nexport const FORAT = {json.dumps(forat)}; // el forat del vidre, en parts de la casella\nexport const BUSTOS = {json.dumps(noms)};\n')


main()
