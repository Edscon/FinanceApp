#!/usr/bin/env python3
"""mapes.py — el quadre de cada mapa a la tria, i el de la masmorra dels safirs: el seu cap final de prop, a la dreta, damunt del seu lloc pintat d'un sol color; cap a l'esquerra es perd en la fosca,
que és on va el text. Surt de les maquetes que ja hi ha: el cap final, exportat gros a sortida/gran, i les coses del camp, a sortida/fin.

Abans:  node tinta/exporta.cjs sortida/gran 26 1.0 campana_a flor_a forjador_a espantall2_a mirallera_a apagallums_a
Desa web/assets/art/mapa_<nom>.webp

  python3 -I art/mapes.py [nom …]
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter, rotate

AQUI = os.path.dirname(os.path.abspath(__file__))
SORT = os.environ.get('SORTIDA') or os.path.join(AQUI, 'sortida')
GRAN = os.environ.get('GRAN') or os.path.join(SORT, 'gran')
ART = os.path.join(AQUI, '..', 'web', 'assets', 'art')
W, H, K = 960, 448, 2  # píxels del quadre, i quant més gros es munta
FOSC = (23, 22, 27)  # el de la targeta

# cel: de dalt a baix. terra: el color de terra. boira: el que es menja les coses de lluny. llum: (color, x, y, radi, força), en parts de l'alçada
# coses: (nom, x, y dels peus, alçada, quant se la menja la boira, girada). cap: (dibuix, x i y del punt que es veu al mig, en parts del dibuix; quant se n'amplia; on cau, x). ALT: a quina alçada en queda el mig:
# el cap s'ha de veure tan sencer com es pugui entre el text, els dos botons de la dreta i el d'entrar, que li tapa els peus. COSTAT: quant se'n va cap a l'esquerra, amb la seva claror
ALT, MIDA, COSTAT = 0.315, 0.63, 0.23
MAPES = {
    'cementiri': dict(cel=('#1f5a5e', '#5f9a86'), terra='#1c3a40', boira='#3f7f78', llum=('#ffd27a', 1.86, 0.36, 0.62, 0.75),
                      coses=[('nit_arbre1', 1.12, 0.92, 0.98, 0.62, 0), ('nit_creu1', 1.42, 0.90, 0.46, 0.5, 0), ('nit_arc', 2.2, 0.9, 0.82, 0.66, 0), ('nit_tomba1', 1.2, 1.02, 0.36, 0.28, 0), ('nit_angel', 2.28, 1.12, 0.78, 0.3, 1)],
                      cap=('campana_a', 0.44, 0.47, 1.55, 1.63)),
    'panta': dict(cel=('#2a5a2c', '#9dbb4c'), terra='#24421f', boira='#6f9a40', llum=('#e6ff8a', 1.7, 0.42, 0.8, 0.6),
                  coses=[('panta_arbre', 1.1, 0.96, 1.05, 0.62, 0), ('panta_cabana', 2.2, 0.86, 0.74, 0.62, 0), ('panta_canyes', 1.34, 1.02, 0.5, 0.35, 0), ('panta_bolet_gros', 2.32, 1.1, 0.56, 0.22, 0)],
                  cap=('flor_a', 0.50, 0.36, 1.5, 1.66)),
    'farga': dict(cel=('#7a2416', '#e8842c'), terra='#4a1a14', boira='#c25a22', llum=('#ffd070', 1.8, 0.7, 0.9, 0.7),
                  coses=[('farga_martinet', 1.14, 0.95, 0.9, 0.6, 0), ('farga_forn', 2.24, 0.92, 0.95, 0.55, 0), ('farga_espases', 1.42, 1.04, 0.42, 0.25, 0)],
                  cap=('forjador_a', 0.50, 0.42, 1.6, 1.64)),
    'vila': dict(cel=('#4b1f52', '#e07a5a'), terra='#35183c', boira='#9a4a62', llum=('#ffc07a', 1.72, 0.5, 0.8, 0.65),
                 coses=[('vila_casa', 1.1, 0.95, 1.0, 0.6, 0), ('vila_pal', 1.42, 0.98, 0.95, 0.45, 0), ('vila_casa', 2.22, 0.93, 0.92, 0.66, 1), ('vila_carbassa', 1.3, 1.05, 0.3, 0.2, 0)],
                 cap=('espantall2_a', 0.46, 0.34, 1.75, 1.64)),
    'geoda': dict(cel=('#2c1f66', '#8f6ae0'), terra='#2a1d55', boira='#6a4cc0', llum=('#f0c8ff', 1.82, 0.36, 0.8, 0.7),
                  coses=[('geoda_gran', 1.12, 0.98, 0.95, 0.5, 0), ('geoda_bastida', 2.24, 0.94, 0.9, 0.62, 0), ('geoda_estalagmites', 1.42, 1.05, 0.5, 0.3, 0)],
                  cap=('mirallera_a', 0.46, 0.27, 1.75, 1.64)),
    # No és cap mapa, sinó la masmorra dels safirs: al lloc del cap final hi ha el fanal
    'masmorra': dict(cel=('#0c1626', '#24507e'), terra='#0e1a2c', boira='#1d4672', llum=('#8fd4ff', 1.72, 0.5, 0.85, 0.9),
                     coses=[('mas_pilar', 1.16, 0.96, 0.92, 0.5, 0), ('mas_mur', 2.2, 0.9, 0.9, 0.6, 0), ('mas_ossos', 1.36, 1.03, 0.3, 0.25, 0), ('mas_cep', 2.26, 1.1, 0.5, 0.22, 0)],
                     cap=('mas_fanal_ences', 0.27, 0.355, 1.32, 1.605)),
    'far': dict(cel=('#0f2a5a', '#5a8ad0'), terra='#12274c', boira='#3f6ab0', llum=('#a8c8ff', 1.9, 0.3, 0.75, 0.5),
                coses=[('far_lent', 1.16, 0.9, 0.7, 0.5, 0)],
                cap=('apagallums_a', 0.50, 0.24, 1.7, 1.71)),
}


def rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


def pinzell(rng, w, h, angle, llarg=46, prim=5):
    """Passades de pinzell ample: soroll estirat en una direcció, girat."""
    n = int(np.hypot(w, h)) + 8
    a = gaussian_filter(rng.standard_normal((n, n)), (prim, llarg))
    a = rotate(a / a.std(), angle, reshape=False, order=1, mode='reflect')
    y, x = (n - h) // 2, (n - w) // 2
    return np.clip(a[y:y + h, x:x + w], -2, 2)


def obre(carpeta, nom):
    im = Image.open(os.path.join(carpeta, nom + '.png')).convert('RGBA')
    return im.crop(im.getbbox())


def posa(L, im, x, y):
    """Pinta `im` (RGBA) damunt del llenç L (h, w, 3), amb el cantó de dalt a l'esquerra a (x, y)."""
    h, w = L.shape[:2]
    a = np.asarray(im, float)
    x0, y0, x1, y1 = max(0, x), max(0, y), min(w, x + a.shape[1]), min(h, y + a.shape[0])
    if x1 <= x0 or y1 <= y0:
        return
    t = a[y0 - y:y1 - y, x0 - x:x1 - x]
    k = t[..., 3:] / 255
    L[y0:y1, x0:x1] = L[y0:y1, x0:x1] * (1 - k) + t[..., :3] * k


def quadre(nom):
    M = MAPES[nom]
    rng = np.random.default_rng(sum(map(ord, nom)))
    w, h = W * K, H * K
    Y, X = np.mgrid[0:h, 0:w].astype(float) / h
    t = np.clip(Y / 0.86, 0, 1)[..., None]
    L = rgb(M['cel'][0]) * (1 - t) + rgb(M['cel'][1]) * t
    # Tres plans de turons o de roca, cada cop més foscos, amb la vora de tinta
    boira = rgb(M['boira'])
    terra = rgb(M['terra'])
    for i, (y0, alt, k) in enumerate(((0.50, 0.12, 0.25), (0.66, 0.09, 0.55), (0.84, 0.05, 0.95))):
        s = rng.uniform(0, 9)
        x = X[0]
        c = y0 + alt * (np.sin(x * 3.1 + s) * 0.6 + np.sin(x * 7.3 + 2 * s) * 0.3 + np.abs(np.sin(x * 11 + s)) * 0.25)
        dins = Y > c[None]
        col = boira * (1 - k) + terra * k
        L = np.where(dins[..., None], col * (1.08 - 0.25 * np.clip((Y - c[None]) / 0.3, 0, 1))[..., None], L)
        vora = np.exp(-((Y - c[None]) / 0.0045) ** 2) * (0.55 + 0.45 * np.sin(x * 23 + s))[None] ** 2
        L = L * (1 - 0.6 * vora[..., None])
        # el que hi ha dret en aquest pla
        for q, (n, cx, cy, ch, b, gir) in enumerate(M['coses']):
            if min(2, int((1 - b) * 4)) != i:
                continue
            im = obre(os.path.join(SORT, 'fin'), n)
            z = ch * h / im.height
            im = im.resize((max(1, round(im.width * z)), round(ch * h)), Image.LANCZOS)
            if gir:
                im = im.transpose(Image.FLIP_LEFT_RIGHT)
            a = np.asarray(im, float).copy()
            a[..., :3] = a[..., :3] * (1 - b) + (boira * 0.5 + terra * 0.5) * b * (0.55 + 0.9 * a[..., :3].mean(-1, keepdims=True) / 255)
            im = Image.fromarray(a.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(b * 2.2 * K))
            posa(L, im, round(cx * h - im.width / 2), round(cy * h - im.height))
    # Pinzellades amples, que es vegin
    L *= (1 + 0.085 * pinzell(rng, w, h, 28, 60, 7) + 0.05 * pinzell(rng, w, h, -40, 34, 4))[..., None]
    # La claror de darrere del cap
    col, lx, ly, r, f = M['llum']
    lx -= COSTAT - 0.13
    g = f * np.exp(-(((X - lx) ** 2 + (Y - ly) ** 2) / r ** 2) * 2.2)[..., None]
    L = 255 - (255 - L.clip(0, 255)) * (1 - g * rgb(col) / 255)
    # El cap final, gros i tallat per la vora, amb l'ombra al fons
    n, px, py, z, cx = M['cap']
    im = Image.open(os.path.join(GRAN, n + '.png')).convert('RGBA')
    z = z * MIDA * h / im.height
    im = im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS)
    x, y = round((cx - COSTAT) * h - px * im.width), round(ALT * h - py * im.height)
    ombra = Image.new('RGBA', im.size, tuple(int(v * 0.25) for v in terra) + (255,))
    ombra.putalpha(im.getchannel('A').point(lambda v: v * 0.7))
    posa(L, ombra.filter(ImageFilter.GaussianBlur(9 * K)), x - 12 * K, y + 8 * K)
    posa(L, im, x, y)
    # Les vores s'enfosqueixen una mica, i l'esquerra es perd del tot
    L *= (1 - 0.34 * np.clip(np.abs(Y - 0.46) * 1.9 - 0.4, 0, 1) ** 1.4)[..., None]
    k = np.clip((X - 0.62) / 0.62, 0, 1)
    k = (k * k * (3 - 2 * k)) * np.clip(1 + 0.10 * pinzell(rng, w, h, 62, 40, 9), 0, 1.2)
    k = np.clip(k, 0, 1)[..., None]
    L = np.array(FOSC) * (1 - k) + L * k
    return Image.fromarray(L.clip(0, 255).astype('uint8')).resize((W, H), Image.LANCZOS)


if __name__ == '__main__':
    for nom in sys.argv[1:] or MAPES:
        quadre(nom).save(os.path.join(ART, f'mapa_{nom}.webp'), quality=86, method=6)
        print(nom, os.path.getsize(os.path.join(ART, f'mapa_{nom}.webp')) // 1024, 'kB')
