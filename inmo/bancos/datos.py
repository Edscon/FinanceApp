"""Lee y guarda los inmuebles.

Los de bancos van a bancos.json. Los de agencias van a agencias.json, que no se sube al repositorio:
Housfy y RE/MAX solo permiten el uso privado de sus anuncios. La página junta los dos al abrirse.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
AGENCIAS = {'hf': 'Housfy', 're': 'RE/MAX'}
_f = lambda n: os.path.join(HERE, n)


def cargar():
    d = json.load(open(_f('bancos.json'), encoding='utf-8'))
    if os.path.exists(_f('agencias.json')):
        a = json.load(open(_f('agencias.json'), encoding='utf-8'))
        d['fuentes'].update(a['fuentes'])
        d['pisos'] += a['pisos']
        d['actualizado'] = max(d['actualizado'], a['actualizado'])
    return d


def guardar(d):
    noms = set(AGENCIAS.values())
    n = 0
    for fich, es in (('bancos.json', False), ('agencias.json', True)):
        p = [x for x in d['pisos'] if (x['b'] in AGENCIAS) == es]
        if es and not p:
            continue
        s = json.dumps({**d, 'fuentes': {k: v for k, v in d['fuentes'].items() if (k in noms) == es}, 'pisos': p}, ensure_ascii=False, separators=(',', ':'))
        open(_f(fich), 'w', encoding='utf-8').write(s)
        n += len(s)
    return n
