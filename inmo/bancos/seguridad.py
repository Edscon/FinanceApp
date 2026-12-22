"""Conflictividad de cada zona a partir de los delitos que publican los Mossos d'Esquadra.

Fuente: Dades Obertes de Catalunya, 'Fets penals coneguts' (qnyt-emjc) y 'Àrees bàsiques policials' (i2dd-kfpa).
Cuenta los últimos 12 meses completos en cada área básica policial (ABP) por cada 1.000 habitantes:
  s  delitos que afectan a la convivencia y a la vivienda (ver CONVIVENCIA)
  o  ocupaciones de inmuebles
No entran hurtos, estafas ni tráfico, que dependen del turismo, de internet o de las carreteras.
Los Mossos no publican el dato por barrio: barrios.py reparte el de cada área entre sus barrios.
No se usa ningún dato sobre el origen o la nacionalidad de quien vive en la zona.
Escribe en zonas.json: 'seg' (periodo, media de Catalunya y áreas) y, en cada zona, 'ab' (su área).
Uso: python3 seguridad.py
"""
import collections, json, os, re, sys, urllib.parse, urllib.request
from build_bancos import in_ring, strip_acc

HERE = os.path.dirname(os.path.abspath(__file__))
API = 'https://analisi.transparenciacatalunya.cat/resource/%s.json?%s'
CONVIVENCIA = ['Robatori amb força', 'Robatori amb violència i/o intimidació', 'Lesions', 'Amenaces', 'Danys', 'Contra la salut pública']
OCUPACION = ['Ocupació immobles', 'Usurpació']


def leer(ds, **q):
    with urllib.request.urlopen(API % (ds, urllib.parse.urlencode({'$' + k: v for k, v in q.items()})), timeout=60) as r:
        return json.load(r)


def clave(s):
    s = re.sub(r"\b(l|el|la|les|c|de)\b", ' ', re.sub(r"[^a-z]+", ' ', strip_acc(s.lower().replace('abp ', ''))))
    s = ''.join(s.split())
    return {'altcampbarbera': 'altcampconcabarbera'}.get(s, s)


def main():
    f = os.path.join(HERE, 'zonas.json')
    D = json.load(open(f, encoding='utf-8'))
    Z = D['zonas']
    meses = sorted({(int(x['any']), int(x['mes'])) for x in leer('qnyt-emjc', select='distinct any,mes', where="any>='2024'", limit=60)})[-12:]
    cond = ' or '.join("(any='%d' and mes='%d')" % m for m in meses)
    tipos = ','.join("'%s'" % t for t in CONVIVENCIA + OCUPACION)
    filas = leer('qnyt-emjc', select='rea_b_sica_policial_abp as abp,tipus_de_fet as t,sum(coneguts) as n',
                 where='(%s) and tipus_de_fet in (%s)' % (cond, tipos), group='rea_b_sica_policial_abp,tipus_de_fet', limit=5000)
    N = collections.defaultdict(lambda: [0, 0])
    for x in filas:
        N[clave(x['abp'])][x['t'] in OCUPACION] += int(float(x['n']))
    areas = [{'n': g['nom_abp_mossos'], 'k': clave(g['nom_abp_mossos']), 'g': g['geometria_abp_mossos']['coordinates']} for g in leer('i2dd-kfpa', limit=200)]
    falta = [a['n'] for a in areas if a['k'] not in N]
    if falta:
        sys.exit('áreas sin datos: %s; claves: %s' % (falta, sorted(N)))
    por = {a['k']: i for i, a in enumerate(areas)}
    pob = [0] * len(areas)
    for z in Z:
        z.pop('ab', None)
        if z['id'] == 'barcelona':
            continue
        i = por.get(clave(z['n'])) if z['t'] == 'd' else None
        if i is None:
            la, ln = z['ll']
            i = next((i for i, a in enumerate(areas) if any(in_ring(ln, la, p[0]) for p in a['g'])), None)
        if i is None:   # capital justo en el límite: el área más cercana
            i = min(range(len(areas)), key=lambda i: min((x - ln) ** 2 + (y - la) ** 2 for p in areas[i]['g'] for x, y in p[0]))
        z['ab'] = i
        pob[i] += z.get('p') or 0
    tot = [sum(N[a['k']][j] for a in areas) for j in (0, 1)]
    P = sum(pob)
    cat = [round(1000 * t / P, 2) for t in tot]
    out = []
    for a, p in zip(areas, pob):
        s, o = (round(1000 * v / p, 2) for v in N[a['k']])
        out.append({'n': a['n'].replace('-', ' - '), 'p': p, 's': s, 'o': o, 'i': round((s / cat[0] + o / cat[1]) / 2, 2)})
    for z in Z:
        if z['t'] == 'd':
            out[z['ab']]['n'] = z['n'] + ' (Barcelona)'
    bcn = [out[z['ab']] for z in Z if z['t'] == 'd']
    b = {'n': 'Barcelona', 'p': sum(x['p'] for x in bcn)}
    for c in 'so':
        b[c] = round(sum(x[c] * x['p'] for x in bcn) / b['p'], 2)
    b['i'] = round((b['s'] / cat[0] + b['o'] / cat[1]) / 2, 2)
    out.append(b)
    next(z for z in Z if z['id'] == 'barcelona')['ab'] = len(out) - 1
    D['seg'] = {'desde': '%d-%02d' % meses[0], 'hasta': '%d-%02d' % meses[-1], 'cat': {'s': cat[0], 'o': cat[1]}, 'ab': out}
    open(f, 'w', encoding='utf-8').write(json.dumps(D, ensure_ascii=False, separators=(',', ':')))
    print(D['seg']['desde'], D['seg']['hasta'], 'Catalunya', cat, 'población', P, file=sys.stderr)
    for x in sorted(out, key=lambda x: x['i']):
        print('%5.2f  %6.2f %5.2f  %8d  %s' % (x['i'], x['s'], x['o'], x['p'], x['n']))


if __name__ == '__main__':
    main()
