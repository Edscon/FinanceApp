#!/usr/bin/env python3
"""icona.py — la icona de l'aplicació, amb el dibuix del Fanaler de prop i un fons a pinzellades.

En fa totes les mides: les d'Android (la clàssica, i la de dues capes amb la versió d'un sol color), la de la pantalla
d'arrencada, la de la fitxa de la botiga i la de la web de seguiment. Abans calen els dibuixos:

  maquetes/fes.sh icona_heroi fanaler
  node tinta/exporta.cjs sortida/icona 30 0.95 icona_heroi && node tinta/exporta.cjs sortida/gran 20 0.8 fanaler
  python3 -I art/icona.py
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
ARREL = os.path.join(AQUI, '..')
RES = os.path.join(ARREL, 'android', 'res')
CLASSICA = dict(mdpi=48, hdpi=72, xhdpi=96, xxhdpi=144, xxxhdpi=192)
CAPA = dict(xhdpi=216, xxhdpi=324, xxxhdpi=432)   # 108 dp; se'n veuen com a molt els 72 del mig
TROS = (4.4, 23.3, 25.4)                          # el tros del dibuix que es veu (centre i costat), en unitats de la maqueta
TROS_CAPA = (4.9, 22.4, 28.6 * 1.5)               # el mateix per a la icona de dues capes, que molts telèfons retallen en rodó
CLAR, MIG, FOSC = '#f2c468', '#b4702c', '#34180f'  # llum d'espelma: fa ressaltar la caputxa lila i la flama blava


def dibuix(carpeta, nom):
    im = Image.open(os.path.join(AQUI, 'sortida', carpeta, nom + '.png')).convert('RGBA')
    m = json.load(open(os.path.join(AQUI, 'sortida', carpeta, nom + '.meta.json')))
    return im, m['k'], m['ox'], m['oy']


def heroi(n, tros):
    """El Fanaler en un quadrat de n píxels."""
    cx, cy, costat = tros
    im, k, ox, oy = dibuix('icona', 'icona_heroi')
    q = int(costat * k); t = Image.new('RGBA', (q, q))
    t.paste(im, (int((costat / 2 - cx - ox) * k), int((costat / 2 + cy - oy) * k)))
    return t.convert('RGBa').resize((n, n), Image.LANCZOS).convert('RGBA')


def fons(n, zoom=1.0):
    """Pinzellades que envolten el cap, de la claror a la fosca. `zoom` < 1: la capa sencera, amb més marge."""
    N = 1024; R = np.random.default_rng(11); hexa = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
    im = Image.new('RGB', (N, N), FOSC); cx, cy = N * (0.5 - 0.06 * zoom), N * (0.5 - 0.10 * zoom)
    P = R.random((1500, 2)) * 1.1 - 0.05
    for i, (x, y) in enumerate(P):
        x, y = x * N, y * N; d = np.hypot(x - cx, (y - cy)) / (N * 0.66 * zoom); d = np.clip(d + R.normal(0, 0.07), 0, 1)
        c = hexa(CLAR) + (hexa(MIG) - hexa(CLAR)) * min(1, d * 2.1) if d < 0.476 else hexa(MIG) + (hexa(FOSC) - hexa(MIG)) * (d - 0.476) / 0.524
        a = np.arctan2(y - cy, x - cx) + np.pi / 2 + R.normal(0, 0.22); l, w = N * zoom * R.uniform(0.07, 0.17), N * zoom * R.uniform(0.012, 0.03)
        t = np.linspace(-1, 1, 9); u, v = np.array([np.cos(a), np.sin(a)]), np.array([-np.sin(a), np.cos(a)]); g = w * np.sqrt(np.clip(1 - np.abs(t) ** 3, 0, 1)) * (1 + 0.25 * R.normal(0, 1, 9)); b = l * 0.10 * (1 - t ** 2)
        m = np.array([x, y]) + np.outer(t * l, u) - np.outer(b, v); ImageDraw.Draw(im).polygon([tuple(p) for p in np.vstack([m + g[:, None] * v, (m - g[:, None] * v)[::-1]])], fill=tuple(int(q) for q in np.clip(c * R.uniform(0.9, 1.08), 0, 255)))
    im = im.filter(ImageFilter.GaussianBlur(1.4)).resize((n, n), Image.LANCZOS); a = np.asarray(im, float); Y, X = np.mgrid[0:n, 0:n] / n - 0.5
    return Image.fromarray((a * (1 - 0.55 * np.clip(np.hypot(X, Y) / zoom * 1.5 - 0.55, 0, 1))[..., None]).astype('uint8')).convert('RGBA')


def sencera(n, cantons=True):
    im = fons(max(n, 512)); im.alpha_composite(heroi(im.width, TROS)); im = im.resize((n, n), Image.LANCZOS)
    if cantons:
        m = Image.new('L', (n * 4, n * 4)); ImageDraw.Draw(m).rounded_rectangle((0, 0, n * 4 - 1, n * 4 - 1), n * 4 * 0.2, fill=255); im.putalpha(m.resize((n, n), Image.LANCZOS))
    return im


def un_color(im):
    """Per a les icones amb tema d'Android 13: la roba i la llum plenes; la foscor i les línies, buides."""
    a = np.asarray(im, float) / 255; l = a[..., :3].max(-1); llum = a[..., 2] > a[..., 0] * 1.5; k = np.where(llum, np.clip((a[..., 0] - 0.36) / 0.2, 0, 1), np.clip((l - 0.19) / 0.12, 0, 1)); k = k * k * (3 - 2 * k)
    o = np.full(a.shape, 255.0); o[..., 3] = 255 * k * np.clip((a[..., 3] - 0.7) / 0.25, 0, 1)
    return Image.fromarray(o.astype('uint8'))


def sencer(n):
    """El Fanaler de cos sencer dins del cercle que deixa veure la pantalla d'arrencada (dos terços de la imatge)."""
    im, _, _, _ = dibuix('gran', 'fanaler'); a = np.asarray(im)[..., 3] > 170; f, c = np.where(a.any(1))[0], np.where(a.any(0))[0]
    x, y = (c[0] + c[-1]) / 2, (f[0] + f[-1]) / 2; Y, X = np.nonzero(a); k = n * 0.33 / np.hypot(X - x, Y - y).max()
    im = im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA'); o = Image.new('RGBA', (n, n)); o.paste(im, (round(n / 2 - x * k), round(n / 2 - y * k))); return o


def desa(im, *lloc):
    f = os.path.join(*lloc); os.makedirs(os.path.dirname(f), exist_ok=True); im.save(f, optimize=True)


if __name__ == '__main__':
    for d, n in CLASSICA.items(): desa(sencera(n), RES, f'mipmap-{d}', 'ic_launcher.png')
    for d, n in CAPA.items():
        h = heroi(n, TROS_CAPA)
        desa(h, RES, f'mipmap-{d}', 'ic_launcher_heroi.png'); desa(un_color(h), RES, f'mipmap-{d}', 'ic_launcher_mono.png')
        desa(fons(n, 1 / 1.5).convert('RGB'), RES, f'mipmap-{d}', 'ic_launcher_fons.png'); desa(sencer(n), RES, f'mipmap-{d}', 'inici_heroi.png')
    desa(sencera(512, False).convert('RGB'), ARREL, 'botiga', 'icona-512.png'); desa(sencera(512), ARREL, 'seguiment', 'shots', '36-icona.png')
    print('icones desades a android/res, botiga i seguiment')
