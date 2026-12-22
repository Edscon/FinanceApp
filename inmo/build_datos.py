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
caps = json.load(open(OD / 'caps_municipi.json'))  # Generalitat, wpyq-we8x: cap de municipi con coordenadas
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
    inc_by.setdefault(r['codi_territorial'][:5], []).append(r)
cap_by_key = {key(c['municipi']): c for c in caps}
PROV = {'08': 'Barcelona', '17': 'Girona', '25': 'Lleida', '43': 'Tarragona'}
ine_h = {key(k): v for k, v in hog.items()}
ine_p = {key(k): v for k, v in pob.items()}
tens = {key(k): v for k, v in par['tensionados'].items()}


def pick(rows, any_, per):
    for r in rows:
        if r['any'] == any_ and r['periode'] == per and r.get('renda'):
            return float(r['renda']), int(float(r.get('habitatges') or 0))
    return None


def incasol(ine):
    """Último periodo con muestra suficiente: 2.º trimestre 2026 o 1.er semestre 2026 con 40 contratos o más;
    si no, el año 2025 (mínimo 5 contratos)."""
    rows = inc_by.get(ine)
    if not rows:
        return None
    q, f = None, None
    for any_, per, lab, nmin in (('2026', 'abril-juny', '2026-T2', 40), ('2026', 'gener-juny', '2026-S1', 40),
                                 ('2025', 'gener-desembre', '2025', 5)):
        c = pick(rows, any_, per)
        if c and c[1] >= nmin:
            q, f = c, lab
            break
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
    # Código INE y cap de municipi (coordenadas)
    if t in ('municipio', 'distrito'):
        c = cap_by_key.get(ALIAS.get(z['id']) or key(z['municipio']))
        if c:
            o['ine'] = c['codi_municipi_ine']
            if t == 'municipio':
                o['ll'] = [round(float(c['latitud']), 5), round(float(c['longitud']), 5)]
                o['comarca'] = o['comarca'] or c['comarca']
        else:
            print('sin cap de municipi:', z['id'])
    # Alquiler medio de contratos (Incasòl); en distritos y provincias, el dato del fichero de zonas
    if t == 'municipio' and o.get('ine'):
        i = incasol(o['ine'])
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

# Resto de municipios de Catalunya: sin precio de venta, con alquiler de contratos, renta y población
lista = par['tensionados_listas_parciales']
SALEN = {key(x) for x in lista['excluidos_salen_2027_03_16_confirmados']}
NUEVOS = {key(x) for x in lista['nuevos_2026_identificados']}
usados = {o.get('ine') for o in out if o['tipo'] == 'municipio'}
ids = {o['id'] for o in out}


def slug(n):
    n = unicodedata.normalize('NFKD', n.lower()).encode('ascii', 'ignore').decode()
    return '-'.join(''.join(ch if ch.isalnum() else ' ' for ch in n).split())


extra = 0
for c in caps:
    ine = c['codi_municipi_ine']
    if ine in usados:
        continue
    nom = c['municipi'][0].upper() + c['municipi'][1:]
    zid = slug(nom)
    if zid in ids:
        zid += '-' + ine
    k = key(c['municipi'])
    o = {'id': zid, 'nombre': nom, 'municipio': nom, 'comarca': c['comarca'], 'provincia': PROV[ine[:2]], 'tipo': 'municipio',
         'ine': ine, 'll': [round(float(c['latitud']), 5), round(float(c['longitud']), 5)], 'extra': True,
         'v': None, 'vf': None, 'vfu': None, 'vv': None, 'a': None, 'af': None, 'afu': None, 'av': None,
         'am': None, 'amf': None, 'amfu': None, 'amv': None, 'amn': None, 'r': None, 'ra': None, 'rfu': None, 'p': None, 'pa': None,
         'est': False, 'tens': None, 'tensDesde': None, 'tensHasta': None, 'tensNota': None, 'notas': ''}
    i = incasol(ine)
    if i:
        o.update(am=i['am'], amf=i['amf'], amfu=INC_URL, amv=i['av'], amn=i['n'])
    if k in ine_h:
        o['r'], o['ra'], o['rfu'] = round(ine_h[k][0]), ine_h[k][1], INE_URL
    if k in ine_p:
        o['p'], o['pa'] = ine_p[k][0], ine_p[k][1]
    if k in SALEN:
        o.update(tens=True, tensHasta='2027-03-15', tensNota='Sale de la lista de zonas tensionadas el 16-03-2027.')
    elif k in NUEVOS:
        o.update(tens=True, tensNota='Entra en la lista de zonas tensionadas en la revisión de 2026.')
    out.append(o); ids.add(zid); extra += 1
print('municipios añadidos sin precio de venta:', extra)

# Alquiler por m² que falta: se estima con el alquiler medio de contrato (Incasòl) y
# una superficie equivalente calibrada en las zonas que tienen ambos datos.
cal = {}
for o in out:
    if o['tipo'] == 'municipio' and o['a'] and o['am'] and not o.get('extra'):
        cal.setdefault(o['provincia'], []).append(o['am'] / o['a'])
allc = [x for v in cal.values() for x in v]
# Una sola mediana para toda Catalunya: por provincia hay pocas zonas y los municipios
# turísticos (alquiler de temporada caro en la oferta) la sesgan.
SUP = S.median(allc)
print('Superficie equivalente (m²): global', round(SUP, 1), {p: round(S.median(v), 1) for p, v in cal.items()})
for o in out:
    # con menos de 15 contratos la media es ruido: se usa la de la comarca (abajo)
    if not o['a'] and o['am'] and (o.get('amn') is None or o['amn'] >= 15):
        o['a'] = round(o['am'] / SUP, 1)
        o['aEst'] = 'inc'  # la página explica la estimación con am, amn y 'sup'
com = {}
for o in out:
    if o['tipo'] == 'municipio' and o['a'] and o.get('comarca'):
        com.setdefault(o['comarca'], []).append(o['a'])
for o in out:
    if not o['a'] and o['tipo'] == 'municipio' and com.get(o.get('comarca')):
        o['a'] = round(S.median(com[o['comarca']]), 1)
        o['aEst'] = 'com'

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

# Compactar: sin campos vacíos y sin repetir las URL de las fuentes comunes
for o in out:
    if o.get('amfu') == INC_URL: o.pop('amfu')
    if o.get('rfu') == INE_URL: o.pop('rfu')
    for k in [k for k, v in o.items() if v is None or v == '' or v is False]:
        o.pop(k)
datos = {'actualizado': FECHA, 'mes': 'diciembre de 2026', 'sup': round(SUP), 'urls': {'inc': INC_URL, 'ine': INE_URL},
         'zonas': out, 'param': param, 'regulacion': regulacion, 'fuentes': fuentes}
json.dump(datos, open(HERE / 'datos.json', 'w'), ensure_ascii=False, separators=(',', ':'))

# Resumen
print('zonas', len(out))
for k in ('v', 'a', 'am', 'r', 'p'):
    print(k, sum(1 for o in out if o.get(k) is not None), '/', len(out))
print('tens', {str(x): sum(1 for o in out if o.get('tens') == x) for x in (True, False, None)})
print('sin r:', sum(1 for o in out if o.get('r') is None), 'sin a:', sum(1 for o in out if o.get('a') is None))
print('aEst:', {k: sum(1 for o in out if o.get('aEst') == k) for k in ('inc', 'com')})
print('bytes', (HERE / 'datos.json').stat().st_size)
