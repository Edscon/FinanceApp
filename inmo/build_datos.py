#!/usr/bin/env python3
"""Genera inmo/datos.json a partir de los ficheros de investigación y de los datos abiertos.

Entradas:
  datos/zonas_barcelona.json, datos/zonas_resto.json  precios de oferta (Idealista y otros)
  datos/parametros.json                               normativa, impuestos y costes
  <od>/inc.json                                       Incasòl, renta media de contratos (Socrata qww9-bvhh)
  <od>/ine_hogar.json, <od>/ine_pob.json              INE ADRH 2024: renta por hogar y población

Uso: python3 build_datos.py <carpeta_datos_abiertos>
"""
import json, sys, unicodedata, statistics as S
from pathlib import Path

HERE = Path(__file__).resolve().parent
OD = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / 'datos' / 'abiertos'
FECHA = '2026-12-21'

zonas = json.load(open(HERE / 'datos/zonas_barcelona.json')) + json.load(open(HERE / 'datos/zonas_resto.json'))
par = json.load(open(HERE / 'datos/parametros.json'))
inc = json.load(open(OD / 'inc.json'))
hog = json.load(open(OD / 'ine_hogar.json'))
pob = json.load(open(OD / 'ine_pob.json'))

INC_URL = 'https://analisi.transparenciacatalunya.cat/Habitatge/Lloguers-mitjans-de-contractes-d-habitatge-per-municipi/qww9-bvhh'
INE_URL = 'https://www.ine.es/dynt3/inebase/index.htm?padre=12385'


def norm(n):
    """'Hospitalet de Llobregat, l'' -> 'l'Hospitalet de Llobregat'."""
    if ', ' in n:
        base, art = n.rsplit(', ', 1)
        if len(art) <= 4:
            n = (art + base) if art.endswith("'") else art + ' ' + base
    return n


def key(n):
    n = unicodedata.normalize('NFKD', norm(n).lower()).encode('ascii', 'ignore').decode()
    return ' '.join(n.replace("'", ' ').replace('-', ' ').replace(',', ' ').split())


ALIAS = {'castell-platja-d-aro': "castell d aro platja d aro i s agaro"}
DIST = ['ciutat-vella', 'eixample', 'sants-montjuic', 'les-corts', 'sarria-sant-gervasi', 'gracia',
        'horta-guinardo', 'nou-barris', 'sant-andreu', 'sant-marti']

# Correcciones de precio de venta comprobadas en esta sesión (búsqueda web, 21-12-2026)
VENTA_FIX = {
    'sant-joan-de-les-abadesses': (1732, '2026-10', 'https://realadvisor.es/es/precios-viviendas/17860-sant-joan-de-les-abadesses',
                                   'Precio de venta: estimación automática RealAdvisor (oct-2026), no índice de oferta.'),
    'la-seu-d-urgell': (2731, '2026-07', 'https://www.idealista.com/news/node/904479',
                        'Precio de venta: Idealista, julio de 2026 (+20 % en un año).'),
    'balaguer': (812, '2026-07', 'https://realadvisor.es/es/precios-viviendas/25600-balaguer',
                 'El índice de oferta daba 622 €/m², poco fiable; se usa la estimación de RealAdvisor (jul-2026). Engel & Völkers da 932 €/m².'),
}

inc_by = {}
for r in inc:
    inc_by.setdefault(key(r['nom_territori']), []).append(r)
ine_h = {key(k): v for k, v in hog.items()}
ine_p = {key(k): v for k, v in pob.items()}
tens = {key(k): v for k, v in par['tensionados'].items()}


def pick(rows, any_, per):
    for r in rows:
        if r['any'] == any_ and r['periode'] == per and r.get('renda'):
            return float(r['renda']), int(float(r.get('habitatges') or 0))
    return None


def incasol(z):
    k = ALIAS.get(z['id']) or key(z['municipio'] or z['nombre'])
    rows = inc_by.get(k)
    if not rows:
        return None
    q, f = pick(rows, '2026', 'abril-juny'), '2026-T2'
    if not q or q[1] < 15:
        q2 = pick(rows, '2026', 'gener-juny')
        if q2 and q2[1] >= 15:
            q, f = q2, '2026-S1'
        else:
            q, f = pick(rows, '2025', 'gener-desembre'), '2025'
    if not q:
        return None
    prev = pick(rows, '2025', 'abril-juny') if f == '2026-T2' else pick(rows, '2025', 'gener-juny') if f == '2026-S1' else pick(rows, '2024', 'gener-desembre')
    yoy = round((q[0] / prev[0] - 1) * 100, 1) if prev and prev[1] >= 15 else None
    return {'am': round(q[0]), 'amf': f, 'n': q[1], 'av': yoy}


def r1(x):
    return None if x is None else round(float(x), 1)


out = []
for z in zonas:
    t = z['tipo']
    o = {'id': z['id'], 'nombre': z['nombre'], 'municipio': z['municipio'], 'comarca': z['comarca'],
         'provincia': z['provincia'], 'tipo': t,
         'v': z['venta_m2'], 'vf': z['venta_m2_fecha'], 'vfu': z['venta_m2_fuente'], 'vv': z['venta_var_anual'],
         'a': z['alquiler_m2'], 'af': z['alquiler_m2_fecha'], 'afu': z['alquiler_m2_fuente'], 'av': z['alquiler_var_anual'],
         'am': None, 'amf': None, 'amfu': None, 'amv': None, 'amn': None,
         'r': None, 'ra': None, 'rfu': None, 'p': None, 'pa': None,
         'est': bool(z.get('estacional')), 'tens': None, 'tensDesde': None, 'tensHasta': None, 'tensNota': None,
         'notas': z.get('notas') or ''}
    if z['id'] in VENTA_FIX:
        v, f, u, nota = VENTA_FIX[z['id']]
        o.update(v=v, vf=f, vfu=u)
        o['notas'] = (nota + ' ' + o['notas']).strip()
    # Alquiler medio de contratos (Incasòl); en distritos y provincias, el dato del fichero de zonas
    if t == 'municipio':
        i = incasol(z)
        if i:
            o.update(am=i['am'], amf=i['amf'], amfu=INC_URL, amv=i['av'], amn=i['n'])
    if o['am'] is None and z.get('alquiler_mes_medio'):
        o.update(am=round(z['alquiler_mes_medio']), amf=z.get('alquiler_mes_fecha'), amfu=z.get('alquiler_mes_fuente'))
    # Renta por hogar y población (INE ADRH 2024)
    if t == 'distrito':
        n = DIST.index(z['id'].replace('barcelona-', '')) + 1
        k = key(f'Barcelona distrito {n:02d}')
    elif t == 'municipio':
        k = key(z['municipio'])
        if z['id'] in ALIAS:
            k = ALIAS[z['id']]
    else:
        k = None
    if k and k in ine_h:
        o['r'], o['ra'], o['rfu'] = round(ine_h[k][0]), ine_h[k][1], INE_URL
    if k and k in ine_p:
        o['p'], o['pa'] = ine_p[k][0], ine_p[k][1]
    elif z.get('poblacion'):
        o['p'], o['pa'] = z['poblacion'], z.get('poblacion_anio')
    # Zona tensionada
    if t in ('municipio', 'distrito'):
        tk = key(z['municipio'])
        tv = tens.get(tk)
        if tv:
            o['tens'] = tv.get('tensionado')
            o['tensDesde'] = tv.get('desde')
            o['tensHasta'] = tv.get('hasta')
            o['tensNota'] = tv.get('nota')
    out.append(o)

# Alquiler por m² que falta: se estima con el alquiler medio de contrato (Incasòl) y
# una superficie equivalente calibrada en las zonas que tienen ambos datos.
cal = {}
for o in out:
    if o['tipo'] == 'municipio' and o['a'] and o['am']:
        cal.setdefault(o['provincia'], []).append(o['am'] / o['a'])
allc = [x for v in cal.values() for x in v]
# Una sola mediana para toda Catalunya: por provincia hay pocas zonas y los municipios
# turísticos (alquiler de temporada caro en la oferta) la sesgan.
SUP = S.median(allc)
print('Superficie equivalente (m²): global', round(SUP, 1), {p: round(S.median(v), 1) for p, v in cal.items()})
for o in out:
    if not o['a'] and o['am']:
        s = SUP
        o['a'] = round(o['am'] / s, 1)
        o['aEst'] = True
        o['af'] = o['amf']
        o['afu'] = o['amfu']
        o['aNota'] = (f"Estimado a partir del alquiler medio de los contratos firmados ({o['am']} €/mes, Incasòl) y una superficie equivalente de {s:.0f} m², "
                      "calibrada en los municipios que tienen ambos datos."
                      + (f" Solo {o['amn']} contratos en el periodo: dato poco fiable." if o.get('amn') and o['amn'] < 40 else ''))

# Parámetros del cálculo (claves de DEF en index.html)
C = par['compra']; K = par['costes_anuales']; H = par['hipoteca']; R = par['regulacion']
param = {
    'itp': C['itp_general'], 'itpGT': C['itp_gran_tenedor'], 'ivaNuevo': C['iva_obra_nueva'], 'ajdNuevo': C['ajd_obra_nueva'],
    'itpTramos': [[a, b, t] for a, b, t in C['itp_tramos']],
    'gastosCompra': 2300, 'docs': 300,
    'ibiPct': 0.25, 'basuras': 150, 'comunidad': 60, 'seguro': 200, 'impagoPct': 3.5,
    'mantPct': 5, 'vacioMeses': 0.5, 'agenciaMeses': 1.2,
    'irav': 2.0, 'mejoraTope': 10,
    'ref_lavado': 120, 'ref_parcial': 300, 'ref_integral': 700, 'revalRef': 12,
    'interes': round(H['euribor_12m'] + 0.7, 1), 'ltv': 70,
    'reduccion': 50, 'reduccionTens': 90,
}

regulacion = {
    'resumen': R['resumen'],
    'gran_tenedor_cat': R['gran_tenedor_cat'],
    'indice_url': R['indice_url'],
    'irav': R['irav_2026'], 'irav_mes': R['irav_mes'],
    'actualizacion': R['limite_actualizacion_2026_2027'],
    'prorrogas': R['prorrogas'],
    'temporada': R['temporada'],
    'otras_medidas': R['otras_medidas'],
    'lista': par['tensionados_listas_parciales']['resumen'],
    'lista_url': par['tensionados_listas_parciales']['lista_oficial_url'],
    'iva_reforma': par['reforma']['iva_reforma'],
    'ayudas': par['reforma']['ayudas'],
    'irpf': [{'pct': x['pct'], 'condicion': x['condicion']} for x in par['irpf']['reducciones']],
    'basuras_quien': K['basuras_eur_ano']['quien_paga'],
    'euribor': H['euribor_12m'], 'euribor_fecha': H['euribor_fecha'],
}

fuentes = [
    {'t': 'Idealista: informes mensuales de precio de venta y alquiler de oferta', 'url': 'https://www.idealista.com/sala-de-prensa/informes-precio-vivienda/'},
    {'t': 'Incasòl: alquiler medio de los contratos firmados por municipio (fianzas)', 'url': INC_URL},
    {'t': 'INE: Atlas de Distribución de Renta de los Hogares 2024 (renta por hogar y población)', 'url': INE_URL},
    {'t': 'Generalitat: municipios con tope de alquiler (zonas tensionadas)', 'url': par['tensionados_listas_parciales']['lista_oficial_url']},
    {'t': 'Índice estatal de referencia del alquiler (SERPAVI)', 'url': R['indice_url']},
    {'t': 'Ley de Arrendamientos Urbanos, texto consolidado', 'url': 'https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003'},
    {'t': 'Real Decreto-ley 29/2026 (tope de alquiler, temporada, IRPF, IVA de reformas)', 'url': 'https://www.boe.es/buscar/act.php?id=BOE-A-2026-20823'},
    {'t': 'Código tributario de Catalunya: ITP por tramos y tipo para grandes tenedores', 'url': 'https://www.boe.es/buscar/act.php?id=BOE-A-2024-6951'},
    {'t': 'Ley del IRPF: reducciones por alquiler de vivienda', 'url': 'https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764'},
    {'t': 'Euríbor a 12 meses, ' + H['euribor_fecha'], 'url': 'https://euribor.com.es/euribor-noviembre-2026/'},
]

datos = {'actualizado': FECHA, 'mes': 'diciembre de 2026', 'zonas': out, 'param': param,
         'regulacion': regulacion, 'fuentes': fuentes}
json.dump(datos, open(HERE / 'datos.json', 'w'), ensure_ascii=False, separators=(',', ':'))

# Resumen
print('zonas', len(out))
for k in ('v', 'a', 'am', 'r', 'p'):
    print(k, sum(1 for o in out if o.get(k) is not None), '/', len(out))
print('tens', {str(x): sum(1 for o in out if o['tens'] == x) for x in (True, False, None)})
print('sin r:', [o['id'] for o in out if o['r'] is None])
print('sin a:', [o['id'] for o in out if o['a'] is None])
print('aEst:', sum(1 for o in out if o.get('aEst')))
print('bytes', (HERE / 'datos.json').stat().st_size)
