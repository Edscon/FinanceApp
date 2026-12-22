#!/usr/bin/env python3
"""Estima el precio medio de venta (€/m²) de los municipios que no lo tienen publicado.

Los 88 municipios y distritos de zonas.json con precio publicado se dejan como están. Para el resto:
  ve = 1  a partir del coste de la hipoteca respecto a los ingresos que calcula la Generalitat con los precios de
          compraventa (Indicadors territorials de l'Observatori del Territori, 8aaj-ypcb), el alquiler y la renta;
  ve = 2  a partir del alquiler, la renta y las viviendas turísticas, donde ese indicador no llega (municipios pequeños).
Las relaciones se ajustan con los municipios de precio conocido. Error al predecir cada uno sin usar su dato:
8 % de mediana con ve = 1 y 10 % con ve = 2.

Uso: python3 precios.py      (necesita numpy; reescribe zonas.json)
"""
import json
import math
import os
import sys
import urllib.parse
import urllib.request

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
CAMPOS = {'_14_hab_hipoteca_ingressos_perc': 'h', '_28_tur_nombre_huts_100hab': 'tu'}
SUMIN = 1500   # €/año de suministros que el indicador suma a la hipoteca
LAM = .02


def indicadores():
    q = urllib.parse.urlencode({'$select': 'codi_municipi,any,' + ','.join(CAMPOS), '$order': 'any', '$limit': 50000})
    d = json.load(urllib.request.urlopen('https://analisi.transparenciacatalunya.cat/resource/8aaj-ypcb.json?' + q, timeout=60))
    out = {}
    for x in d:   # del más antiguo al más reciente: queda el último valor
        for k, n in CAMPOS.items():
            if x.get('codi_municipi') and float(x.get(k) or 0) > 0:
                out.setdefault(x['codi_municipi'][:5], {})[n] = float(x[k])
    return out


def ajusta(T):
    """Regresión con penalización suave sobre el logaritmo del precio."""
    X, y = np.array([f for f, _ in T]), np.log([v for _, v in T])
    m, s = X.mean(0), X.std(0)
    m[0], s[0] = 0, 1
    A, R = (X - m) / s, np.eye(X.shape[1]) * LAM * len(T)
    R[0, 0] = 0
    b = np.linalg.solve(A.T @ A + R, A.T @ y)
    return lambda f: float((np.array(f) - m) / s @ b)


def main():
    f = os.path.join(HERE, 'zonas.json')
    Z = json.load(open(f, encoding='utf-8'))
    ind = indicadores()
    M = [z for z in Z['zonas'] if z['t'] == 'm']
    for z in M:
        if z.pop('ve', None):
            z['v'] = None

    def f1(z):
        i = ind.get(z['ine'], {})
        if 'h' in i and z.get('r') and z.get('a'):
            return [1, math.log(max(i['h'] / 100 * z['r'] - SUMIN, 500)), math.log(z['a']), math.log1p(i.get('tu', 0))]

    def f2(z):
        if z.get('r') and z.get('a'):
            return [1, math.log(z['a']), math.log(z['r']), math.log1p(ind.get(z['ine'], {}).get('tu', 0))]

    Y = [z for z in M if z.get('v')]

    def par(L):
        return ajusta([(f1(z), z['v']) for z in L if f1(z)]), ajusta([(f2(z), z['v']) for z in L if f2(z)])

    def estima(z, g1, g2):
        a, b = f1(z), f2(z)
        if not b:
            return None, None
        b = g2(b)
        if a and abs(g1(a) - b) < .6:   # si las dos vías se contradicen, vale la del alquiler y la renta
            return math.exp(.75 * g1(a) + .25 * b), 1
        return math.exp(b), 2

    E = {1: [], 2: []}
    for z in Y:
        g = par([q for q in Y if q is not z])
        v, k = estima(z, *g)
        if v:
            E[k].append(abs(v / z['v'] - 1))
            E[2] += [abs(math.exp(g[1](f2(z))) / z['v'] - 1)] if k == 1 else []
    for k in E:
        print('tipo %d: error mediano %.1f %%, tres de cada cuatro por debajo del %.1f %%' % (k, np.median(E[k]) * 100, np.quantile(E[k], .75) * 100), file=sys.stderr)
    g, n = par(Y), {1: 0, 2: 0}
    for z in M:
        if not z.get('v'):
            v, k = estima(z, *g)
            if v:
                z['v'], z['ve'] = int(round(v, -1)), k
                n[k] += 1
    open(f, 'w', encoding='utf-8').write(json.dumps(Z, ensure_ascii=False, separators=(',', ':')))
    print('con precio publicado', len(Y), '| estimados', n, '| sin datos', sum(not z.get('v') for z in M), file=sys.stderr)


if __name__ == '__main__':
    main()
