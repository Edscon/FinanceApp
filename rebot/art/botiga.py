#!/usr/bin/env python3
"""botiga.py — els quatre fons pintats de la botiga, el podi de l'Arena, l'asta del passi i la parada del Corb: retalla el marc de la maqueta i desa
web/assets/art/botiga_<nom>.webp (o ret_podi.webp, ret_passi.webp, ret_corb.webp, ret_guardiola.webp lot_<nom>.webp i, els paisatges del passi de temporada, tem_<nom>.webp)

Abans:  node tinta/exporta.cjs sortida/fin 14 0.9 botiga_avui botiga_cofres botiga_herois botiga_monedes   (maquetes/fig_botiga.py)
        node tinta/exporta.cjs sortida/fin 14 0.9 ret_podi   (maquetes/fig_podi.py)
        node tinta/exporta.cjs sortida/fin 14 1.0 passi_pal   (maquetes/fig_passi.py)
        node tinta/exporta.cjs sortida/fin 14 1.0 ret_corb ret_guardiola   (maquetes/fig_corb.py)
        node tinta/exporta.cjs sortida/fin 14 0.9 lot_franc lot_neu …   (maquetes/fig_lots.py)
        node tinta/exporta.cjs sortida/fin 14 0.9 tem_neu tem_carnaval   (maquetes/fig_temporada.py)

Els packs d'heroi porten al darrere el lloc de cada un, lloc_<heroi>.webp: un tros apaïsat del fons del seu retrat (maquetes/fig_retrats*.py).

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

LOTS = ('franc', 'neu', 'garsa', 'farga', 'caldera', 'preso', 'celler', 'veta', 'niu', 'tresor')
TEMPORADES = ('neu', 'carnaval')
# A quina alçada del retrat es retalla, de 0 (dalt de tot) a 1
LLOCS = {'vibria': 0.42, 'arnau': 0.45, 'astrologa': 0.36, 'hivernera': 0.5, 'dalla': 0.3, 'ofegat': 0.4, 'filadora': 0.2, 'arna': 0.2, 'escuder': 0.5, 'cervol': 0.5, 'homuncle': 0.5, 'ocellaire': 0.5,
         'gargola': 0.42, 'rei': 0.4, 'cremallot': 0.5, 'carter': 0.5, 'timbaler': 0.45, 'abellaire': 0.5, 'nigromant': 0.5, 'botxi': 0.4, 'bruixa': 0.45, 'titellaire': 0.5, 'metge': 0.4}
SOLS = {'passi': ('passi_pal', 'ret_passi', 900), 'corb': ('ret_corb', 'ret_corb', 640), 'guardiola': ('ret_guardiola', 'ret_guardiola', 580)}

for nom in sys.argv[1:] or ('avui', 'cofres', 'herois', 'monedes', *SOLS, 'podi', *LOTS, *(f'tem_{t}' for t in TEMPORADES), *(f'lloc_{h}' for h in LLOCS)):
    if nom in SOLS:  # van sols, sense marc ni fons
        de, a, ample = SOLS[nom]
        im = Image.open(os.path.join(FIN, de + '.png')).convert('RGBA')
        im = im.crop(im.getbbox())
        im = im.resize((ample, round(ample * im.height / im.width)), Image.LANCZOS)
        im.save(os.path.join(ART, a + '.webp'), quality=84, method=6)
        print(nom, im.size, os.path.getsize(os.path.join(ART, a + '.webp')) // 1024, 'KB')
        continue
    if nom.startswith('lloc_'):
        im = Image.open(os.path.join(FIN, f'retrat_{nom[5:]}.png')).convert('RGB')
        m = round(im.width * 0.014)
        w, h = im.width - 2 * m, round((im.width - 2 * m) * 0.56)
        y = m + round((im.height - 2 * m - h) * LLOCS[nom[5:]])
        im = im.crop((m, y, m + w, y + h)).resize((700, 392), Image.LANCZOS)
        im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(0.94)).enhance(0.9)
        on = os.path.join(ART, nom + '.webp')
        im.save(on, quality=78, method=6)
        print(nom, im.size, os.path.getsize(on) // 1024, 'KB')
        continue
    if nom.startswith('tem_'):  # els paisatges: tan amples com el plafó
        im = Image.open(os.path.join(FIN, nom + '.png')).convert('RGB')
        m = round(im.width * 0.008)
        im = im.crop((m, m, im.width - m, im.height - m))
        im = im.resize((900, round(900 * im.height / im.width)), Image.LANCZOS)
        im.save(os.path.join(ART, nom + '.webp'), quality=80, method=6)
        print(nom, im.size, os.path.getsize(os.path.join(ART, nom + '.webp')) // 1024, 'KB')
        continue
    if nom in LOTS:  # apaïsats, un punt més foscos: a sobre hi va el que porta el lot
        im = Image.open(os.path.join(FIN, f'lot_{nom}.png')).convert('RGB')
        m = round(im.width * 0.008)
        im = im.crop((m, m, im.width - m, im.height - m))
        im = im.resize((round(276 * im.width / im.height), 276), Image.LANCZOS)
        im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(0.94)).enhance(0.9)
        on = os.path.join(ART, f'lot_{nom}.webp')
        im.save(on, quality=80, method=6)
        print(nom, im.size, os.path.getsize(on) // 1024, 'KB')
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
