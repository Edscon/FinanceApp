#!/usr/bin/env python3
"""Descarga y reduce las fotos de los inmuebles de bancos.

Lee fotos_src.json (lo genera build_bancos.py) y guarda en fotos/<id>.webp
una tira vertical con las fotos de cada inmueble, cada una de 480x320.
Las tiras ya descargadas no se vuelven a pedir.

Para publicar, junta las fotos en láminas (rejillas de fotos en un solo WebP),
porque un artifact admite como mucho 512 archivos: f/c<n>.webp son las portadas
y f/x<n>.webp las demás fotos. En bancos.json anota de cada inmueble fo (número
de fotos), fc (posición de la portada) y fx (posición de su segunda foto).

Uso: python3 fotos_bancos.py [--max-fotos N] [--bancos so,al,at,hi,hf,re]

fotos_pendientes.json lista las láminas nuevas o cambiadas que hay que publicar
y las que sobran.
"""
import argparse
import hashlib
import io
import json
import os
import sys
import threading
import time
import urllib.request
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

from PIL import Image

from build_bancos import UA as UA_WEB

import datos

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(HERE, 'fotos')
# Láminas para publicar, fuera del repositorio.
PUB = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'f')
COLS, FC, FX = 4, 8, 10  # columnas, y filas de las láminas de portadas y de las demás fotos (igual en index.html)
MERCADO = ('hf', 're')
PRIMERAS = {'viv': 400, 'gar': 120, 'loc': 120}  # portadas de cada tipo que van en el orden de la lista
# Fotos revisadas y descartadas (personas reconocibles, datos personales...): no se vuelven a usar.
EXCL = os.path.join(HERE, 'fotos_excluidas.json')
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
REF = {'so': 'https://www.solvia.es/', 'al': 'https://www.alisedainmobiliaria.com/', 'at': 'https://www.altamirainmuebles.com/'}
# Hipoges y agencias: identificados como en build_bancos.py y con pocas peticiones a la vez
SEM = {'hi': threading.Semaphore(6), 'hf': threading.Semaphore(4), 're': threading.Semaphore(3)}
W, H, Q = 480, 320, 52


def baja(url, banco):
    if banco in SEM:
        with SEM[banco]:
            return pide(url, {'User-Agent': UA_WEB})
    return pide(url, {'User-Agent': UA, 'Referer': REF[banco], 'Accept': 'image/webp,image/jpeg,image/*,*/*;q=0.8'})


def pide(url, cab):
    for k in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=cab), timeout=30).read()
        except Exception as e:
            if getattr(e, 'code', None) in (403, 404, 410):
                return None
            time.sleep(1 + k * 2)
    return None


def reduce(data):
    im = Image.open(io.BytesIO(data))
    im.draft('RGB', (W * 2, H * 2))
    im = im.convert('RGB')
    w, h = im.size
    if w / h > W / H:
        nw = round(h * W / H)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = round(w * H / W)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    return im.resize((W, H), Image.LANCZOS)


def frames(path):
    try:
        return Image.open(path).size[1] // H
    except Exception:
        return 0


def tarea(t):
    """Una tira vertical con las fotos del inmueble: un solo archivo por inmueble."""
    i, urls = t
    dest = os.path.join(DIR, i + '.webp')
    if os.path.exists(dest) and frames(dest) >= len(urls):
        return frames(dest)
    ims = []
    for u in urls:
        d = baja(u, i[:2])
        try:
            if d:
                ims.append(reduce(d))
        except Exception:
            pass
    if not ims:
        return frames(dest)
    tira = Image.new('RGB', (W, H * len(ims)))
    for k, im in enumerate(ims):
        tira.paste(im, (0, k * H))
    tira.save(dest + '.tmp', 'WEBP', quality=Q, method=6)
    os.replace(dest + '.tmp', dest)
    return len(ims)


def orden(data):
    """Orden de las portadas: primero las que la página enseña al abrir cada tipo; el resto, por zona."""
    zonas = {z['id']: z for z in json.load(open(os.path.join(HERE, 'zonas.json'), encoding='utf-8'))['zonas']}

    def rango(x):  # mismo criterio que la página: más descuento sobre el mercado, y luego precio
        v = (zonas.get(x.get('z')) or {}).get('v')
        m2 = x.get('m2')
        if x['t'] != 'viv' or x.get('pro') or not v or not m2 or m2 < 25:
            return (9, x['p'])
        r = x['p'] / (v * min(m2, 250))
        return (9 if r > 2.5 or r < 0.15 else -0.2 if r < 0.4 else r - 1, x['p'])

    con = [x for x in data['pisos'] if x.get('fo')]
    L = []
    for t in sorted({x['t'] for x in con}):
        g = sorted((x for x in con if x['t'] == t), key=rango)
        agen = [x for x in g if x['b'] in MERCADO]   # las agencias van en sus propias láminas: tienen su sección
        L += agen
        g = [x for x in g if x['b'] not in MERCADO]
        libres = [x for x in g if x.get('sit') not in ('ocu', 'sinpos', 'mor', 'social') and not x.get('esp')]
        top = libres[:PRIMERAS.get(t, 100)]
        ya = {x['id'] for x in top}
        L += top + sorted((x for x in g if x['id'] not in ya),
                          key=lambda x: (x.get('pr') or '', x.get('z') or '', rango(x)))
    return L


def lamina(t):
    """Compone una lámina: rejilla de fotos de 480x320 en un solo WebP."""
    dst, filas, celdas = t
    im = Image.new('RGB', (W * COLS, H * filas), (231, 228, 223))
    for c, i, k in celdas:
        with Image.open(os.path.join(DIR, i + '.webp')) as tira:
            im.paste(tira.convert('RGB').crop((0, k * H, W, (k + 1) * H)), (c % COLS * W, c // COLS * H))
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=Q, method=4)
    b = b.getvalue()
    if os.path.exists(dst) and open(dst, 'rb').read() == b:
        return 0
    open(dst + '.tmp', 'wb').write(b)
    os.replace(dst + '.tmp', dst)
    return 1


def laminas(data):
    """Reparte las fotos en láminas y anota fo, fc y fx en cada inmueble."""
    os.makedirs(PUB, exist_ok=True)
    for x in data['pisos']:
        for k in ('fo', 'fi', 'fz', 'fc', 'fx'):
            x.pop(k, None)
        n = frames(os.path.join(DIR, x['id'] + '.webp'))
        if n:
            x['fo'] = n
    G, e = {}, 0
    nc, nx = COLS * FC, COLS * FX
    for c, x in enumerate(orden(data)):
        x['fc'] = c
        G.setdefault(('c', c // nc), []).append((c % nc, x['id'], 0))
        r = x['fo'] - 1
        if r:
            if e % nx + r > nx:  # las fotos de un inmueble no se parten entre láminas
                e += nx - e % nx
            x['fx'] = e
            for k in range(r):
                G.setdefault(('x', (e + k) // nx), []).append(((e + k) % nx, x['id'], k + 1))
            e += r
    T = [(os.path.join(PUB, '%s%d.webp' % g), FC if g[0] == 'c' else FX, celdas) for g, celdas in G.items()]
    antes = set(os.listdir(PUB))
    with ProcessPoolExecutor() as ex:
        cambia = list(ex.map(lamina, T))
    pend = [t[0] for t, c in zip(T, cambia) if c]
    sobran = sorted(antes - {os.path.basename(t[0]) for t in T})
    for n in sobran:
        os.remove(os.path.join(PUB, n))
    json.dump({'publicar': [{'as': 'f/' + os.path.basename(p), 'path': p} for p in pend],
               'quitar': ['f/' + n for n in sobran]},
              open(os.path.join(HERE, 'fotos_pendientes.json'), 'w'), separators=(',', ':'))
    print('láminas', len(T), '| nuevas o cambiadas', len(pend), '| sobran', len(sobran), file=sys.stderr)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--max-fotos', type=int, default=3, help='fotos por piso o casa (el resto, solo la principal)')
    ap.add_argument('--bancos', default='so,al,at,hi,hf,re')
    a = ap.parse_args()
    os.makedirs(DIR, exist_ok=True)
    src = json.load(open(os.path.join(HERE, 'fotos_src.json')))
    data = datos.cargar()
    tipos = {x['id']: x['t'] for x in data['pisos']}
    ocu = {x['id'] for x in data['pisos'] if x.get('sit') in ('ocu', 'sinpos', 'mor')}
    bancos = a.bancos.split(',')
    excl = json.load(open(EXCL)) if os.path.exists(EXCL) else {}
    T = []
    for i, urls in src.items():
        if i[:2] in bancos and i in tipos:
            ex = excl.get(i, [])   # las de agencias se apuntan por su huella, sin la dirección
            ok = [u for u in urls if u not in ex and hashlib.md5(u.encode()).hexdigest()[:16] not in ex]
            if ok:
                viv = (1 if i in ocu else 2) if i[:2] == 'hi' else 4 if i[:2] in MERCADO else a.max_fotos
                T.append((i, ok[:{'viv': viv, 'loc': 2}.get(tipos[i], 1)]))
    print('inmuebles con fotos en origen', len(T), file=sys.stderr)
    with ThreadPoolExecutor(8) as ex:
        for k, n in enumerate(ex.map(tarea, T)):
            if k % 250 == 0:
                print(k, file=sys.stderr, flush=True)
    laminas(data)
    datos.guardar(data)
    con = [x for x in data['pisos'] if x.get('fo')]
    tam = sum(os.path.getsize(os.path.join(DIR, x['id'] + '.webp')) for x in con)
    print('con foto', len(con), 'de', len(data['pisos']), '| MB', round(tam / 1e6, 1), file=sys.stderr)


if __name__ == '__main__':
    main()
