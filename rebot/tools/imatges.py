#!/usr/bin/env python3
"""Prepara les il·lustracions dels personatges per al joc.

De cada original (PNG amb el fons transparent) en treu la boira del voltant, el retalla, i en fa dues còpies:
  art/personatges/<id>.webp          a mida completa, per guardar-la
  web/assets/personatges/<id>.webp   la que fa servir el joc
La mida, el punt on toca a terra i les llums de cada personatge són a art/personatges.json; el resultat s'escriu a
web/js/imatges-taula.js. Si un heroi encara no té la imatge de quan és una bola, se'n fa una amb el seu cap.

Ús: python3 -I tools/imatges.py                        torna a fer-ho tot
    python3 -I tools/imatges.py fanaler imatge.png     hi afegeix (o canvia) una imatge
Cal Pillow i numpy.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'art', 'personatges')
OUT = os.path.join(ROOT, 'web', 'assets', 'personatges')
CONF = os.path.join(ROOT, 'art', 'personatges.json')
PX = 13  # píxels per unitat del joc: prou per al retrat del campament en una pantalla fina


def sense_fons(im):
    """Si la imatge ve amb el fons blanc, el treu. Les clarors es queden, mig transparents."""
    from scipy import ndimage
    im = im.convert('RGBA')
    a = np.array(im).astype(np.float32)
    if a[..., 3].min() < 250:
        return im
    lo = a[..., :3].min(axis=2)
    # Blanc de fora, i els forats grans que han quedat tancats entre un braç i el cos
    lab, n = ndimage.label(lo > 246)
    mides = np.bincount(lab.ravel())
    vora = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    minim = a.shape[0] * a.shape[1] * 0.0005
    fora = np.isin(lab, [i for i in range(1, n + 1) if i in vora or mides[i] > minim])
    # El fons arriba fins al contorn: també la claror i la vora suavitzada
    zona = ndimage.binary_propagation(fora, mask=lo > 40)
    prop = ndimage.distance_transform_edt(~fora) < a.shape[0] * 0.09
    zona &= prop
    al = np.where(zona, 1 - lo / 255, 1)[..., None]
    rgb = np.where(zona[..., None], (a[..., :3] - (1 - al) * 255) / np.maximum(al, 0.02), a[..., :3])
    return Image.fromarray(np.concatenate([np.clip(rgb, 0, 255), al * 255], axis=2).round().astype(np.uint8))


def neta(im):
    """Treu la boira que envolta la figura i la retalla."""
    a = np.array(im.convert('RGBA')).astype(np.float32)
    a[..., 3] = np.clip((a[..., 3] - 80) / 168, 0, 1) * 255
    al = a[..., 3]
    ys, xs = np.where(al > 24)
    m = 3
    y0, y1, x0, x1 = max(0, ys.min() - m), ys.max() + 1 + m, max(0, xs.min() - m), xs.max() + 1 + m
    return Image.fromarray(a.astype(np.uint8)).crop((x0, y0, x1, y1))


def redueix(im, w, h):
    """Redueix amb el color multiplicat per la transparència, perquè les vores no agafin color de fora."""
    a = np.array(im).astype(np.float32)
    k = a[..., 3:4] / 255
    p = np.concatenate([a[..., :3] * k, a[..., 3:4]], axis=2)
    ch = [Image.fromarray(p[..., i]).resize((w, h), Image.LANCZOS) for i in range(4)]
    p = np.stack([np.array(c) for c in ch], axis=2)
    al = np.clip(p[..., 3:4], 0, 255)
    rgb = np.where(al > 0.5, p[..., :3] / np.maximum(al / 255, 1e-3), 0)
    return Image.fromarray(np.concatenate([np.clip(rgb, 0, 255), al], axis=2).round().astype(np.uint8))


def peus(im):
    """Centre horitzontal del que toca a terra."""
    al = np.array(im)[..., 3]
    h = al.shape[0]
    xs = np.where(al[int(h * 0.9):] > 128)[1]
    return float(xs.min() + xs.max()) / 2


def bola(im, cap):
    """La forma de bola, feta amb el cap de la figura: una rodona amb el contorn de tinta."""
    x, y, r, fons = cap
    n = 640
    k = n / (r * 2)
    big = im.crop((int(x - r), int(y - r), int(x + r), int(y + r))).resize((n, n), Image.LANCZOS)
    s = 4
    m = Image.new('L', (n * s, n * s))
    ImageDraw.Draw(m).ellipse((20 * s, 20 * s, (n - 20) * s, (n - 20) * s), fill=255)
    m = m.resize((n, n), Image.LANCZOS)
    a = np.array(big).astype(np.float32)
    # Fora de la silueta, el color del personatge: la rodona queda plena
    base = np.zeros_like(a)
    base[..., :3] = tuple(int(fons[i:i + 2], 16) for i in (1, 3, 5))
    k2 = a[..., 3:4] / 255
    rgb = a[..., :3] * k2 + base[..., :3] * (1 - k2)
    # Volum: més fosca cap a baix i a l'esquerra
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32) / n - 0.5
    d = np.sqrt((xx - 0.08) ** 2 + (yy + 0.1) ** 2)
    shade = np.clip(1.04 - np.clip(d - 0.22, 0, 1) * 1.7, 0.4, 1.04)[..., None]
    rgb = np.clip(rgb * shade, 0, 255)
    img = Image.fromarray(np.dstack([rgb, np.array(m)]).astype(np.uint8))
    ring = Image.new('RGBA', (n * 2, n * 2))
    ImageDraw.Draw(ring).ellipse((22, 22, n * 2 - 22, n * 2 - 22), outline=(11, 11, 14, 255), width=66)
    img.alpha_composite(ring.resize((n, n), Image.LANCZOS))
    return img


def main():
    conf = json.load(open(CONF, encoding='utf8'))
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(SRC, exist_ok=True)
    if len(sys.argv) == 3:
        ident, path = sys.argv[1:]
        if ident not in conf:
            sys.exit(f'{ident} no és a art/personatges.json')
        neta(sense_fons(Image.open(path))).save(os.path.join(SRC, ident + '.webp'), quality=95, method=6, exact=True)
    rows = []

    def desa(ident, im, h, base, cx, llums, centre=False):
        k = h / im.height
        w = im.width * k
        small = redueix(im, round(w * PX), round(h * PX)) if h * PX < im.height else im
        f = os.path.join(OUT, ident + '.webp')
        small.save(f, quality=88, method=6, alpha_quality=92)
        r = dict(x=round(-cx * k, 2), y=round(base - h, 2), w=round(w, 2), h=round(h, 2))
        if llums:
            r['llums'] = [[round((x - cx) * k, 2), round(base - h + y * k, 2), rr, a, c] for x, y, rr, a, c in llums]
        rows.append((ident, r))
        print(f'{ident:22} {w:5.1f} × {h:4.1f} unitats · {os.path.getsize(f) // 1024} KB')

    for ident, c in conf.items():
        src = os.path.join(SRC, ident + '.webp')
        if not os.path.exists(src):
            continue
        im = Image.open(src).convert('RGBA')
        desa(ident, im, c['alt'], c.get('base', 3), c.get('centre', peus(im)), c.get('llums', []))
        if c.get('cap') and not os.path.exists(os.path.join(SRC, ident + '_bola.webp')):
            b = bola(im, c['cap'])
            desa(ident + '_bola', b, 17.5, 2.75, b.width / 2, [])
    with open(os.path.join(ROOT, 'web', 'js', 'imatges-taula.js'), 'w', encoding='utf8') as f:
        f.write('// Fet per tools/imatges.py a partir d’art/personatges.json: no s’edita a mà.\n')
        f.write('// Cada il·lustració: on va respecte al punt que toca a terra i quines llums porta [x, y, radi, força, color].\n')
        f.write('export const IMATGES = {\n')
        for ident, r in rows:
            f.write(f'  {ident}: {json.dumps(r, ensure_ascii=False)},\n')
        f.write('};\n')


main()
