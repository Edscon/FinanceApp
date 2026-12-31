#!/usr/bin/env python3
"""anima.py — ajunta els atacs dibuixats fotograma a fotograma (tinta/anima.js, pintats per tinta/anima.cjs) en una sola imatge del joc.

Desa web/assets/art/anima.webp i web/js/taula-anima.js, que diu on és cada fotograma i d'on penja, i posa el que pesa a taula-art.js.

  node art/tinta/anima.cjs && python3 -I art/anima.py
"""
import glob, json, os, re
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(AQUI, 'sortida', 'anima')
ART = os.path.join(AQUI, '..', 'web', 'assets', 'art')
JS = os.path.join(AQUI, '..', 'web', 'js')
AMPLE = 2000
# nom: píxels per unitat del dibuix. Els que al joc surten petits en necessiten menys
K = dict(guadanya=3.4, giratoria=3.2, martell=2.6, puny=3, escut=2.5, fantasma=2.7, cometa=3.2, ganivet=3, glac=2.6, orbe=3, barril=2.8, baldufa=3, oliba=3.6,
         destral=2.8, virot=2.8, ballesta=2.9, tripode=2.9, drac=2.9, ale=2.6, pou=2.7, ninot=2.9)
PER_DEFECTE = 3.4


def retall(f, q):
    im, m = Image.open(f).convert('RGBA'), json.load(open(f[:-4] + '.meta.json'))
    caixa = im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    if not caixa:
        raise SystemExit(f'{f}: és buit')
    x0, y0, x1, y1 = caixa
    s = q / m['k']
    w, h = max(1, round((x1 - x0) * s)), max(1, round((y1 - y0) * s))
    r = im.convert('RGBa').resize((w, h), Image.LANCZOS, box=caixa).convert('RGBA')
    return r, round((m['ox'] * m['k'] - x0) * w / (x1 - x0), 1), round((m['oy'] * m['k'] - y0) * h / (y1 - y0), 1)


def main():
    noms = sorted({re.sub(r'_\d+\.png$', '', os.path.basename(f)) for f in glob.glob(OUT + '/*_*.png')})
    peces = {}
    for nom in noms:
        n = len(glob.glob(f'{OUT}/{nom}_*.png'))
        for i in range(n):
            peces[nom, i] = retall(f'{OUT}/{nom}_{i}.png', K.get(nom, PER_DEFECTE))
    x = y = alt = ample = 0
    lloc = {}
    for c in sorted(peces, key=lambda c: -peces[c][0].height):
        im = peces[c][0]
        if x and x + im.width > AMPLE:
            x, y, alt = 0, y + alt + 2, 0
        lloc[c] = (x, y)
        x, alt = x + im.width + 2, max(alt, im.height)
        ample = max(ample, x - 2)
    full = Image.new('RGBA', (ample, y + alt))
    for c, p in lloc.items():
        full.paste(peces[c][0], p)
    desti = os.path.join(ART, 'anima.webp')
    full.save(desti, quality=70, alpha_quality=70, method=6)
    with open(os.path.join(JS, 'taula-anima.js'), 'w', encoding='utf8') as f:
        f.write('// Fitxer fet per art/anima.py: no s’edita a mà.\n// nom: { k: píxels per unitat, f: els fotogrames, [x, y, amplada, alçada, x i y del punt d’on penja] }, tot en píxels d’assets/art/anima.webp\n')
        f.write('export const ANIMA = {\n')
        for nom in noms:
            L = [[*lloc[nom, i], peces[nom, i][0].width, peces[nom, i][0].height, *peces[nom, i][1:]] for (m, i) in sorted(peces) if m == nom]
            f.write(f'  {nom}: {{ k: {K.get(nom, PER_DEFECTE)}, f: {json.dumps(L)} }},\n')
        f.write('};\n')
    p = os.path.join(JS, 'taula-art.js')
    t = open(p, encoding='utf8').read()
    m = re.search(r'export const PES = (\{.*?\});', t)
    pes = json.loads(m[1])
    pes['anima'] = round(os.path.getsize(desti) / 1000)
    open(p, 'w', encoding='utf8').write(t[:m.start(1)] + json.dumps(dict(sorted(pes.items()))) + t[m.end(1):])
    print(f'{len(peces)} fotogrames de {len(noms)} atacs, {full.width}×{full.height}, {os.path.getsize(desti) / 1e3:.0f} kB')


if __name__ == '__main__':
    main()
