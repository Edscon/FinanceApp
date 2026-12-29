#!/usr/bin/env python3
"""botiga.py — els quatre fons pintats de la botiga, el podi de l'Arena i l'asta del passi: retalla el marc de la maqueta i desa web/assets/art/botiga_<nom>.webp
(o ret_podi.webp i ret_passi.webp)

Abans:  node tinta/exporta.cjs sortida/fin 14 0.9 botiga_avui botiga_cofres botiga_herois botiga_monedes   (maquetes/fig_botiga.py)
        node tinta/exporta.cjs sortida/fin 14 0.9 ret_podi   (maquetes/fig_podi.py)
        node tinta/exporta.cjs sortida/fin 14 1.0 passi_pal   (maquetes/fig_passi.py)

  python3 -I art/botiga.py [nom …]
"""
import os
import sys

import numpy as np
from PIL import Image, ImageEnhance

AQUI = os.path.dirname(os.path.abspath(__file__))
FIN = os.path.join(os.environ.get('SORTIDA') or os.path.join(AQUI, 'sortida'), 'fin')
ART = os.path.join(AQUI, '..', 'web', 'assets', 'art')
W, H = 760, 512  # el doble de com es veu en un mòbil

for nom in sys.argv[1:] or ('avui', 'cofres', 'herois', 'monedes', 'podi', 'passi'):
    if nom == 'passi':  # va sol, sense marc ni fons
        im = Image.open(os.path.join(FIN, 'passi_pal.png')).convert('RGBA')
        im = im.crop(im.getbbox())
        im = im.resize((900, round(900 * im.height / im.width)), Image.LANCZOS)
        im.save(os.path.join(ART, 'ret_passi.webp'), quality=84, method=6)
        print(nom, im.size, os.path.getsize(os.path.join(ART, 'ret_passi.webp')) // 1024, 'KB')
        continue
    podi = nom == 'podi'
    im = Image.open(os.path.join(FIN, 'ret_podi.png' if podi else f'botiga_{nom}.png')).convert('RGB')
    w, h = im.size
    m = round(w * 0.016)  # el marc de la maqueta
    im = im.crop((m, m, w - m, h - m)).resize((W, round(W * (h - 2 * m) / (w - 2 * m))), Image.LANCZOS)
    im = im.crop((0, im.height - H, W, im.height)) if im.height > H else im
    if podi:  # més fosc, i sobretot el fons: el que s'hi ha de veure són els herois que hi pugen
        a = np.asarray(im, np.float32) / 255
        y = np.linspace(0, 1, im.height)[:, None, None]
        flama = np.clip((a[..., :1] - 0.86) / 0.14, 0, 1) * (y < 0.24)
        a = a * (np.clip(0.44 + 0.5 * y, 0, 0.72) * (1 - flama) + 0.96 * flama)
        im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    im = ImageEnhance.Color(im).enhance(0.92)
    on = os.path.join(ART, 'ret_podi.webp' if podi else f'botiga_{nom}.webp')
    im.save(on, quality=80, method=6)
    print(nom, im.size, os.path.getsize(on) // 1024, 'KB')
