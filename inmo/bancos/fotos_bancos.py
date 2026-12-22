#!/usr/bin/env python3
"""Descarga y reduce las fotos de los inmuebles de bancos.

Lee fotos_src.json (lo genera build_bancos.py) y guarda en fotos/<id>.webp
una tira vertical con las fotos de cada inmueble, cada una de 480x320.
Anota en bancos.json cuántas fotos tiene la tira (campo fo). Las tiras ya
descargadas no se vuelven a pedir.

Uso: python3 fotos_bancos.py [--max-fotos N] [--bancos so,al,at] [--solo-nuevas]

fotos_map.json guarda el nombre corto de cada foto publicada (f/<nombre>.webp);
fotos_pendientes.json lista las que faltan por publicar tras cada ejecución.
"""
import argparse
import io
import json
import os
import shutil
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(HERE, 'fotos')
# Copia para publicar: nombres cortos y estables (f/<n>.webp).
PUB = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'f')
MAPF = os.path.join(HERE, 'fotos_map.json')
# Fotos revisadas y descartadas (personas reconocibles, datos personales...): no se vuelven a usar.
EXCL = os.path.join(HERE, 'fotos_excluidas.json')
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'


def b36(n):
    s = ''
    while True:
        n, r = divmod(n, 36)
        s = B36[r] + s
        if not n:
            return s
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
REF = {'so': 'https://www.solvia.es/', 'al': 'https://www.alisedainmobiliaria.com/', 'at': 'https://www.altamirainmuebles.com/'}
W, H, Q = 480, 320, 52


def baja(url, banco):
    for k in range(3):
        try:
            r = urllib.request.Request(url, headers={'User-Agent': UA, 'Referer': REF[banco],
                                                     'Accept': 'image/webp,image/jpeg,image/*,*/*;q=0.8'})
            return urllib.request.urlopen(r, timeout=30).read()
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--max-fotos', type=int, default=3, help='fotos por piso o casa (el resto, solo la principal)')
    ap.add_argument('--bancos', default='so,al,at')
    ap.add_argument('--solo-nuevas', action='store_true',
                    help='descarga solo las fotos de inmuebles que aún no tienen nombre en fotos_map.json')
    a = ap.parse_args()
    os.makedirs(DIR, exist_ok=True)
    src = json.load(open(os.path.join(HERE, 'fotos_src.json')))
    data = json.load(open(os.path.join(HERE, 'bancos.json'), encoding='utf-8'))
    tipos = {x['id']: x['t'] for x in data['pisos']}
    bancos = a.bancos.split(',')
    mapa = json.load(open(MAPF)) if os.path.exists(MAPF) else {}
    excl = json.load(open(EXCL)) if os.path.exists(EXCL) else {}
    T = []
    for i, urls in src.items():
        if a.solo_nuevas and i in mapa:
            continue
        if i[:2] in bancos and i in tipos:
            ok = [u for u in urls if u not in excl.get(i, [])]
            if ok:
                T.append((i, ok[:{'viv': a.max_fotos, 'loc': 2}.get(tipos[i], 1)]))
    print('inmuebles con fotos en origen', len(T), file=sys.stderr)
    with ThreadPoolExecutor(8) as ex:
        for k, n in enumerate(ex.map(tarea, T)):
            if k % 250 == 0:
                print(k, file=sys.stderr, flush=True)
    os.makedirs(PUB, exist_ok=True)
    mapa = {k: (v if isinstance(v, list) else [v, 0]) for k, v in mapa.items()}  # id -> [nombre corto, fotos]
    sig = max([int(v[0], 36) for v in mapa.values()] + [-1]) + 1
    pend = []  # archivos nuevos o cambiados que hay que publicar
    for x in data['pisos']:
        src = os.path.join(DIR, x['id'] + '.webp')
        n = frames(src)
        x.pop('fo', None)
        x.pop('fi', None)
        if not n:
            if mapa.get(x['id'], [0, 0])[1]:  # publicada en otra sesión: se conserva
                x['fi'], x['fo'] = mapa[x['id']]
            continue
        if x['id'] not in mapa:
            mapa[x['id']] = [b36(sig), n]
            sig += 1
        mapa[x['id']][1] = n
        dst = os.path.join(PUB, mapa[x['id']][0] + '.webp')
        if not os.path.exists(dst) or open(dst, 'rb').read() != open(src, 'rb').read():
            shutil.copyfile(src, dst + '.tmp')  # copia real: el publicador no acepta enlaces
            os.replace(dst + '.tmp', dst)
            pend.append(mapa[x['id']][0])
        x['fi'], x['fo'] = mapa[x['id']][0], n
    json.dump(mapa, open(MAPF, 'w'), separators=(',', ':'))
    json.dump([{'as': 'f/%s.webp' % p, 'path': os.path.join(PUB, p + '.webp')} for p in pend],
              open(os.path.join(HERE, 'fotos_pendientes.json'), 'w'), separators=(',', ':'))
    print('fotos nuevas o cambiadas para publicar', len(pend), file=sys.stderr)
    s = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(HERE, 'bancos.json'), 'w', encoding='utf-8').write(s)
    con = [x for x in data['pisos'] if x.get('fo')]
    tam = sum(os.path.getsize(os.path.join(DIR, x['id'] + '.webp')) for x in con)
    print('con foto', len(con), 'de', len(data['pisos']), '| MB', round(tam / 1e6, 1), file=sys.stderr)


if __name__ == '__main__':
    main()
