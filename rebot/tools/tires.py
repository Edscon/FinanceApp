#!/usr/bin/env python3
"""tires.py — ajunta les captures de les fases antigues del seguiment en una sola imatge per fase.

La web de seguiment (un artifact) admet 512 fitxers com a molt. De les fases dels plans ja acabats (`plegades`, a fases.json) i de la versió de
partida, totes les captures d'una fase queden de costat en un JPEG (shots/tira-….jpg); a fases.json, cada captura passa de `fitxer` a `x` i `w`,
el tros de la tira que li toca, i les originals s'esborren (són a l'historial de git). Tornar-lo a passar només toca les fases que encara no en tenen.

Ús, des de rebot/: python3 -I tools/tires.py      (demana Pillow)
"""
import json, os
from PIL import Image

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'seguiment')
ALT, VORA = 800, 4   # píxels d'alt de la tira (a la web se'n veuen 320) i de separació entre captures


def tira(f, nom):
    L = f.get('captures') or []
    if not L or 'tira' in f: return []
    ims = [Image.open(os.path.join(DIR, c['fitxer'])).convert('RGB') for c in L]
    ims = [im.resize((max(1, round(im.width * ALT / im.height)), ALT), Image.LANCZOS) for im in ims]
    o = Image.new('RGB', (sum(im.width for im in ims) + VORA * (len(ims) - 1), ALT), (11, 11, 14)); x = 0; usades = []
    for c, im in zip(L, ims):
        o.paste(im, (x, 0)); usades.append(c.pop('fitxer')); c['x'], c['w'] = x, im.width; x += im.width + VORA
    f['tira'] = dict(fitxer=f'shots/{nom}.jpg', w=o.width, h=ALT); o.save(os.path.join(DIR, f['tira']['fitxer']), quality=80, optimize=True, progressive=True)
    return usades


if __name__ == '__main__':
    p = os.path.join(DIR, 'fases.json'); d = json.load(open(p, encoding='utf8')); fora = []
    for i, f in enumerate(d['pla'][:d.get('plegades', 0)]): fora += tira(f, f'tira-{i + 1:02d}')
    for i, f in enumerate(d['base']['fases']): fora += tira(f, f'tira-base-{i}')
    queden = {c['fitxer'] for f in d['pla'] + d['base']['fases'] + [d['idees']] for c in f.get('captures') or [] if 'fitxer' in c}
    for f in set(fora) - queden: os.remove(os.path.join(DIR, f))
    json.dump(d, open(p, 'w', encoding='utf8'), ensure_ascii=False, indent=1); print(f'{len(set(fora))} captures en tires; en queden {len(queden)} de soltes')
