#!/usr/bin/env python3
"""atacs.py — ajunta les eines dels atacs de L'Eixam (sortida/fin/at_*.png, de maquetes/fig_atacs.py i fig_robada.py) en una sola imatge del joc.

Són fetes com els herois: maqueta, llum pintada i tinta. Desa web/assets/art/atacs.webp i web/js/taula-atacs.js, que diu on és cada una
i d'on penja, i posa el que pesa a taula-art.js.

  maquetes/fes.sh at_dalla at_martell … && node tinta/exporta.cjs sortida/fin 14 0.9 at_dalla at_martell …
  python3 -I art/atacs.py
"""
import json, os, re
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
FIN = os.path.join(AQUI, 'sortida', 'fin')
ART = os.path.join(AQUI, '..', 'web', 'assets', 'art')
JS = os.path.join(AQUI, '..', 'web', 'js')
AMPLE = 1024
# nom: (unitats del joc per cada unitat de la maqueta quan es posa a escala 1, píxels per unitat del joc)
NOMS = dict(
    torna=(1.4, 5), escut=(0.92, 4), dalla=(1.25, 5.2), martell=(1.28, 4), puny=(1.25, 4), cometa=(1.15, 4), ganivet=(1.13, 4), tallant=(1.1, 4),
    baldufa=(1.1, 4), barril=(1.15, 4), pedra=(1.25, 4), glac=(1.1, 4), fantasma=(1.05, 4), abella=(1.15, 4), abella2=(1.15, 4), orbe=(1.2, 4),
    robada=(0.46, 8), robada2=(0.46, 8))


def retall(nom, u, K):
    im, m = Image.open(os.path.join(FIN, f'at_{nom}.png')).convert('RGBA'), json.load(open(os.path.join(FIN, f'at_{nom}.meta.json')))
    # Els halos s'acaben molt a poc a poc: el llindar és baix perquè no se'n vegi la vora
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    k, q = m['k'], u * K / m['k']
    w, h = max(1, round((x1 - x0) * q)), max(1, round((y1 - y0) * q))
    r = im.convert('RGBa').resize((w, h), Image.LANCZOS, box=(x0, y0, x1, y1)).convert('RGBA')
    return r, round((m['ox'] * k - x0) * w / (x1 - x0), 1), round((m['oy'] * k - y0) * h / (y1 - y0), 1), K


def main():
    peces = {n: retall(n, *v) for n, v in NOMS.items()}
    x = y = alt = ample = 0
    lloc = {}
    for nom in sorted(peces, key=lambda n: -peces[n][0].height):
        im = peces[nom][0]
        if x and x + im.width > AMPLE:
            x, y, alt = 0, y + alt + 2, 0
        lloc[nom] = (x, y)
        x, alt = x + im.width + 2, max(alt, im.height)
        ample = max(ample, x - 2)
    full = Image.new('RGBA', (ample, y + alt))
    for nom, p in lloc.items():
        full.paste(peces[nom][0], p)
    desti = os.path.join(ART, 'atacs.webp')
    full.save(desti, quality=80, alpha_quality=88, method=6)
    with open(os.path.join(JS, 'taula-atacs.js'), 'w', encoding='utf8') as f:
        f.write('// Fitxer fet per art/atacs.py: no s’edita a mà.\n// nom: [x, y, amplada, alçada, x i y del punt d’on penja, píxels per unitat], tot en píxels d’assets/art/atacs.webp\n')
        f.write('export const ATACS = {\n')
        for nom, (im, ox, oy, K) in peces.items():
            f.write(f'  {nom}: {json.dumps([*lloc[nom], im.width, im.height, ox, oy, K])},\n')
        f.write('};\n')
    # El que pesa, amb els altres
    p = os.path.join(JS, 'taula-art.js')
    t = open(p, encoding='utf8').read()
    m = re.search(r'export const PES = (\{.*?\});', t)
    pes = json.loads(m[1])
    pes['atacs'] = round(os.path.getsize(desti) / 1000)
    open(p, 'w', encoding='utf8').write(t[:m.start(1)] + json.dumps(dict(sorted(pes.items()))) + t[m.end(1):])
    print(f'{len(peces)} dibuixos, {full.width}×{full.height}, {os.path.getsize(desti) / 1e3:.0f} kB')


if __name__ == '__main__':
    main()
