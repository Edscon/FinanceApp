#!/usr/bin/env python3
"""efectes.py — ajunta els esclats pintats (sortida/fin/ef_*.png, de maquetes/fig_esclats.py) en una sola imatge del joc.

Cada dibuix es retalla i es col·loca per prestatges. Desa web/assets/art/efectes.webp i web/js/taula-efectes.js, que diu on és
cada un, d'on penja i quants píxels té per unitat de la maqueta.

  python3 -I art/efectes.py
"""
import json, os
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
FIN = os.path.join(AQUI, 'sortida', 'fin')
DESTI = os.path.join(AQUI, '..', 'web', 'assets', 'art', 'efectes.webp')
TAULA = os.path.join(AQUI, '..', 'web', 'js', 'taula-efectes.js')
AMPLE = 2048
# Quants dibuixos té cada un i a quants píxels per unitat es desa: els que es veuen grossos ja s'amplien prou bé
TIRES = dict(esclat=(5, 6), vapor=(4, 5.6), glac=(3, 6), llot=(4, 6), torb=(4, 6), flamarada=(3, 7), verda=(3, 7), bola=(3, 8), os=(2, 8), martell=(0, 8), pedra_glac=(0, 8))


def retall(nom, K):
    im, m = Image.open(os.path.join(FIN, f'ef_{nom}.png')).convert('RGBA'), json.load(open(os.path.join(FIN, f'ef_{nom}.meta.json')))
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    k = m['k']
    w, h = max(1, round((x1 - x0) * K / k)), max(1, round((y1 - y0) * K / k))
    r = im.convert('RGBa').resize((w, h), Image.LANCZOS, box=(x0, y0, x1, y1)).convert('RGBA')
    return r, round((m['ox'] * k - x0) * w / (x1 - x0), 1), round((m['oy'] * k - y0) * h / (y1 - y0), 1)


def main():
    L = [(f'{n}{i}' if c else n, K) for n, (c, K) in TIRES.items() for i in range(max(1, c))]
    peces = {n: (*retall(n, K), K) for n, K in L}
    x = y = alt = 0
    lloc = {}
    for n in sorted(peces, key=lambda n: -peces[n][0].height):
        im = peces[n][0]
        if x + im.width + 2 > AMPLE:
            x, y, alt = 0, y + alt + 2, 0
        lloc[n] = (x, y)
        x, alt = x + im.width + 2, max(alt, im.height)
    full = Image.new('RGBA', (AMPLE, y + alt))
    for n, (px, py) in lloc.items():
        full.paste(peces[n][0], (px, py))
    full.save(DESTI, quality=77, alpha_quality=84, method=6)
    with open(TAULA, 'w', encoding='utf8') as f:
        f.write('// Fitxer fet per art/efectes.py: no s’edita a mà.\n// nom: [x, y, amplada, alçada, x i y del punt d’on penja, píxels per unitat], tot en píxels d’assets/art/efectes.webp\n')
        f.write('export const EFECTES = {\n')
        for n, K in L:
            im, ox, oy, _ = peces[n]
            f.write(f'  {n}: {json.dumps([*lloc[n], im.width, im.height, ox, oy, K])},\n')
        f.write('};\n')
    print(f'{len(L)} dibuixos, {full.width}×{full.height}, {os.path.getsize(DESTI) / 1e3:.0f} kB')


main()
