#!/usr/bin/env python3
"""marcs.py — passa els marcs de les targetes (sortida/fin/marc_*.png) a una sola imatge del joc.

Tots són el mateix quadrat, un al costat de l'altre. El joc (web/js/marcs.js) en fa nou trossos: les quatre cantonades, que no
canvien de mida, i el mig de cada costat, que es repeteix. Desa web/assets/art/marcs.webp i web/js/taula-marcs.js.

  python3 -I art/marcs.py
"""
import json, os
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
FIN = os.path.join(AQUI, 'sortida', 'fin')
DESTI = os.path.join(AQUI, '..', 'web', 'assets', 'art', 'marcs.webp')
TAULA = os.path.join(AQUI, '..', 'web', 'js', 'taula-marcs.js')
NOMS = 'ferro esmalt or coure espines trena ametista'.split()
COSTAT, CANTO, VORA, K = 44, 15, 5, 7  # unitats de la maqueta: el quadrat sencer, cada cantonada i on passa el mig del llistó; i píxels per unitat


def main():
    full = Image.new('RGBA', (COSTAT * K * len(NOMS), COSTAT * K))
    for i, n in enumerate(NOMS):
        im, m = Image.open(os.path.join(FIN, f'marc_{n}.png')).convert('RGBA'), json.load(open(os.path.join(FIN, f'marc_{n}.meta.json')))
        assert im.size == (COSTAT * m['k'],) * 2, (n, im.size)
        full.paste(im.convert('RGBa').resize((COSTAT * K,) * 2, Image.LANCZOS).convert('RGBA'), (i * COSTAT * K, 0))
    full.save(DESTI, 'WEBP', quality=88, method=6, alpha_quality=92)
    with open(TAULA, 'w', encoding='utf8') as f:
        f.write('// taula-marcs.js — escrita per art/marcs.py. No la toquis a mà: torna a passar l\'eina.\n')
        f.write('// Els marcs són a assets/art/marcs.webp, un al costat de l\'altre i per aquest ordre. Mides en unitats de la maqueta.\n')
        f.write(f"export const MARCS = {json.dumps(NOMS)};\n".replace('"', "'"))
        f.write(f'export const [COSTAT, CANTO, VORA, K] = [{COSTAT}, {CANTO}, {VORA}, {K}]; // el quadrat, cada cantonada, on passa el mig del llistó i els píxels per unitat\n')
    print(os.path.getsize(DESTI) // 1024, 'KB', full.size)


if __name__ == '__main__':
    main()
