"""Conflictividad y capacidad económica por barrio: una sección censal, unas 1.500 personas.

Los Mossos solo publican delitos por área policial (varios municipios o un distrito de Barcelona), así que:
  1. Se parte de los delitos y ocupaciones de cada área (seguridad.py, en zonas.json).
  2. Se reparten entre sus secciones según el paro y la pobreza de cada una. El peso de cada dato sale de comparar
     las áreas policiales entre sí. Es una ESTIMACIÓN: no hay recuento de delitos por barrio.
  3. Se sube el nivel de los barrios con problemas de seguridad publicados en los medios (DOC), con el enlace a la noticia.
     El nivel 'muy alto' solo se da por esas noticias, nunca por la estimación.
No se usa el origen ni la nacionalidad de nadie. La capacidad económica (renta) va aparte y no puntúa en la conflictividad.

Fuentes: INE, Atlas de distribución de renta de los hogares 2024; INE, Censo 2021; INE, seccionado 2024;
nombres de barrio de Overture Maps y OpenStreetMap (ODbL); Mossos d'Esquadra.
Escribe barrios.json (una fila por sección), barrios_mapa.json (contornos, en el mismo orden) y anota en bancos.json la sección de cada inmueble (q).
Uso: python3 barrios.py               todo (descarga los datos la primera vez en .ine/)
     python3 barrios.py --asignar     solo vuelve a situar los inmuebles de bancos.json en su sección
Necesita: pip install pyarrow shapely requests pyshp pyproj numpy
"""
import collections, csv, glob, io, json, math, os, re, sys, zipfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests, shapely
import datos
from shapely.geometry import shape
from shapely.strtree import STRtree
from build_bancos import UA, busca_calle, calle_norm

HERE = os.path.dirname(os.path.abspath(__file__))
DAT = os.path.join(HERE, '.ine')
TABLAS = {'08': 30896, '17': 31016, '25': 31079, '43': 31223}   # INE: +0 renta, +5 umbrales relativos de pobreza
DIST = ['ciutat-vella', 'eixample', 'sants-montjuic', 'les-corts', 'sarria-sant-gervasi', 'gracia', 'horta-guinardo', 'nou-barris', 'sant-andreu', 'sant-marti']
NIVEL = (0.75, 1.25)   # por debajo, bajo; por encima, alto (1 = media de Catalunya)
LIM = (0.4, 3)         # cuánto puede alejarse una sección de su área policial

BCN = '''el Raval|el Gòtic|la Barceloneta|Sant Pere, Santa Caterina i la Ribera|el Fort Pienc|la Sagrada Família|la Dreta de l'Eixample|
l'Antiga Esquerra de l'Eixample|la Nova Esquerra de l'Eixample|Sant Antoni|el Poble-sec|la Marina del Prat Vermell|la Marina de Port|la Font de la Guatlla|
Hostafrancs|la Bordeta|Sants-Badal|Sants|les Corts|la Maternitat i Sant Ramon|Pedralbes|Vallvidrera, el Tibidabo i les Planes|Sarrià|les Tres Torres|
Sant Gervasi - la Bonanova|Sant Gervasi - Galvany|el Putxet i el Farró|Vallcarca i els Penitents|el Coll|la Salut|la Vila de Gràcia|
el Camp d'en Grassot i Gràcia Nova|el Baix Guinardó|Can Baró|el Guinardó|la Font d'en Fargues|el Carmel|la Teixonera|Sant Genís dels Agudells|Montbau|
la Vall d'Hebron|la Clota|Horta|Vilapicina i la Torre Llobeta|Porta|el Turó de la Peira|Can Peguera|la Guineueta|Canyelles|les Roquetes|Verdun|
la Prosperitat|la Trinitat Nova|Torre Baró|Ciutat Meridiana|Vallbona|la Trinitat Vella|Baró de Viver|el Bon Pastor|Sant Andreu|la Sagrera|
el Congrés i els Indians|Navas|el Camp de l'Arpa del Clot|el Clot|el Parc i la Llacuna del Poblenou|la Vila Olímpica del Poblenou|el Poblenou|
Diagonal Mar i el Front Marítim del Poblenou|el Besòs i el Maresme|Provençals del Poblenou|Sant Martí de Provençals|la Verneda i la Pau'''.replace('\n', '').split('|')
NO_BARRIO = re.compile(r"^(Placeta|Jardins?\b|Jardí|Jardi |Districte|Rodal|el Rodal|Pol[ií]gon|Disseminat|Plaça|plaça|Avinguda|Carrer|Passeig|Rambla de Mod|Parc |Barris Mar|Prologis|"
                       r"Comunitat de|Mercat |Pati |Can Roqueta|Est$|Oest$|Nord$|Sud$|Gran plaça|Terrant|Instituts|Cementiri|Cemetiri|Pla dels Màrtirs|Creu de Conill|Barri Universitari)")

# Barrios con problemas de seguridad publicados en los medios. b: nombres de barrio; p: puntos, si el mapa no trae el nombre.
# l=1: nivel medio como mínimo. l=2: un nivel más que la estimación (medio como mínimo, alto como máximo). l=3: muy alto.
A, N = 'https://es.ara.cat/', 'https://naciodigital.cat/'
DOC = [
    dict(m='17079', b=['Font de la Pólvora', 'Vila-roja'], l=3, t='Operativo de los Mossos con más de 600 agentes contra una red de marihuana y armas (mayo de 2026).',
         u='https://en.ara.cat/society/police-macro-operation-in-girona-against-marijuana-cultivation-600-agents-deployed_1_5748419.html'),
    dict(m='17079', b=['Santa Eugènia', 'Can Gibert del Pla', 'Sant Narcís', 'Hortes'], l=1,
         t='Nueva comisaría compartida en Can Burrassó para reforzar la policía de proximidad en Santa Eugènia, Sant Narcís y Can Gibert del Pla.',
         u=N + 'girona/societat-girona/girona-inaugura-la-comissaria-compartida-de-santa-eugenia-que-reforcara-la-presencia-policial-a-tres-barris-de-la-ciutat.html'),
    dict(m='08015', b=['Sant Roc'], l=3, t='Tiroteo con una niña herida (junio de 2026), que los Mossos ven probablemente vinculado al narcotráfico.',
         u='https://www.vilaweb.cat/noticies/mossos-probable-tiroteig-badalona-narcotrafic/'),
    dict(m='08194', b=['la Mina'], l=3, t='Tiroteos y operativos de los Mossos por armas y venta de droga (el último publicado, en julio de 2026).',
         u='https://en.ara.cat/society/three-arrested-and-six-firearms-seized-in-mossos-operation-for-shooting-in-mina-in-may_25_5798360.html'),
    dict(m='43148', b=['Campclar'], l=3, t='Operativo conjunto de Mossos y Guàrdia Urbana con tres detenidos (febrero de 2026). El alcalde pidió a la Generalitat un plan contra la violencia en el barrio.',
         u='https://www.diarimes.com/ca/tarragona/260206/tres-detinguts-i-denuncies-durant-dispositiu-conjunt-dels-mossos-campclar_207985.html'),
    dict(m='25120', b=['la Mariola', 'Blocs la Mariola', 'Blocs Joan Carles', 'Blocs Gaspar de Portolà', 'Blocs Ruiz de Alda', 'Santa Maria de Gardeny'], l=3,
         t='Operativo de unos 200 agentes contra redes de marihuana y armas, centrado en la Mariola (2026).',
         u='https://www.diaridetarragona.com/sucesos/257960/macrooperativo-mossos-mafias-marihuana-lleida.html'),
    dict(m='25120', b=['Balàfia', 'Nova Balàfia', 'Pardinyes', 'Príncep de Viana - Clot', 'el Clot de les Granotes'], l=2,
         t='Altercados y dispositivo especial de seguridad en Balàfia, Pardinyes y el Clot (agosto de 2026).',
         u='https://www.3cat.cat/3catinfo/que-esta-passant-a-lleida-mediacio-entre-policia-i-comunitats-per-evitar-mes-aldarulls/noticia/3425378/'),
    dict(m='08187', b=['Can Puiggener'], l=2, t='Tiroteo con una persona herida (mayo de 2026).', u='https://www.vilaweb.cat/noticies/tiroteig-barri-can-puiggener-sabadell/'),
    dict(m='08279', b=['Can Parellada'], l=2, t='Tiroteo con dos guardias civiles heridos (octubre de 2026).',
         u=A + 'sociedad/sucesos/investigan-detenidos-tiroteo-terrassa-confundieron-agentes-grupo-criminal-rival_1_5867678.html'),
    dict(m='08279', b=['la Maurina'], l=2, t='Cierre policial de un piso de venta de droga, después de meses de colas visibles en la calle.',
         u='https://www.apd.cat/en/barcelona/terrassa/months-of-visible-queues-to-buy-drugs-close-a-flat-in-la-maurina-with-the-first-joint-operation-by-mossos_14124_102.html'),
    dict(m='08121', b=['Rocafonda', 'Cerdanyola', 'el Palau-Escorxador'], l=2, t='Operativo Kanpai de los Mossos centrado en Cerdanyola, Rocafonda y Palau, con siete detenidos.',
         u='https://www.tvmataro.cat/successos/cinc-detinguts-vintena-denuncies-operatiu-kanpai-mataro-maresme-seguretat'),
    dict(m='08113', b=['les Escodines'], l=2, t='Los vecinos denuncian la degradación del barrio y muchos pisos vacíos u ocupados.',
         u='https://www.3cat.cat/3catinfo/veins-de-manresa-denuncien-la-degradacio-del-barri-on-van-violar-en-grup-una-menor/noticia-amp/2935425/'),
    dict(m='08101', b=['Collblanc', 'la Torrassa', 'la Florida', 'Pubilla Cases', 'Santa Eulàlia'], l=2,
         t='Las noticias sobre el Plan Bastió de los Mossos señalan estos cinco barrios como los que concentran más delitos de la ciudad (2026).',
         u='https://www.apd.cat/en/barcelona/hospitalet-llobregat/28-arrests-in-just-three-weeks-curb-violent-robberies-on-scooters-in-l-hospitalet_14079_102.html'),
    dict(m='43123', p=[(41.14751, 1.12308)], n='Mas Pellicer', l=2, t='Un sindicato policial pidió más medios por el aumento de la delincuencia en Mas Pellicer (julio de 2024).',
         u='https://www.diarimes.com/ca/reus/240731/csif-demana-mes-mitjans-per-fer-front-repunt-criminalitat-barri-pellicer-reus_147971.html'),
    dict(m='43155', p=[(40.8137, 0.5250), (40.8160, 0.5242)], n='Centre històric', l=2, t='Vecinos y comerciantes del centro histórico piden más policía por drogas, peleas e incivismo (octubre de 2026).',
         u='https://www.diarimes.com/ca/ebre/baix-ebre/261028/veinat-centre-historic-tortosa-reclama-mes-presencia-policial-efectiva-per-frenar-l-incivisme_240339.html'),
    dict(m='08019', b=['el Besòs i el Maresme', 'Verdun', 'el Bon Pastor', 'les Roquetes'], l=2, t='Betevé recoge tiroteos en 2026 en el Besòs i el Maresme, Verdun, el Bon Pastor y les Roquetes.',
         u='https://beteve.cat/tiroteig-barcelona/'),
]


# ---------- descargas ----------
def baja(url, nombre):
    f = os.path.join(DAT, nombre)
    if not os.path.exists(f):
        os.makedirs(DAT, exist_ok=True)
        with requests.get(url, headers={'User-Agent': UA}, stream=True, timeout=120) as r:
            r.raise_for_status()
            with open(f + '.tmp', 'wb') as o:
                for b in r.iter_content(1 << 20):
                    o.write(b)
        os.replace(f + '.tmp', f)
        print('bajado', nombre, os.path.getsize(f), file=sys.stderr)
    return f


def descargas():
    L = [('https://www.ine.es/jaxiT3/files/t/es/csv_bdsc/%d.csv' % (t + k), '%d.csv' % (t + k)) for t in TABLAS.values() for k in (0, 5)]
    L += [('https://www.ine.es/censos2021/C2021_Indicadores.csv', 'censo.csv'), ('https://www.ine.es/prodyser/cartografia/seccionado_2024.zip', 'seccionado.zip')]
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda a: baja(*a), L))
    if not glob.glob(os.path.join(DAT, 'seccionado', '*.shp')):
        zipfile.ZipFile(os.path.join(DAT, 'seccionado.zip')).extractall(os.path.join(DAT, 'seccionado'))
    f = os.path.join(DAT, 'barrios.parquet')
    if not os.path.exists(f):
        import overture_barrios
        overture_barrios.baja(f)


# ---------- lectura ----------
def num(s):
    return float(s.replace('.', '').replace(',', '.')) if s and s not in ('.', '..') else None


def lee_ine():
    D = collections.defaultdict(dict)
    for t in TABLAS.values():
        for k in (0, 5):
            with open(os.path.join(DAT, '%d.csv' % (t + k)), encoding='utf-8-sig') as f:
                for x in csv.reader(f, delimiter=';'):
                    if x[-2] != '2024':
                        continue
                    if k == 0:
                        c = {'Renta neta media por persona': 'rp', 'Renta neta media por hogar': 'rh'}.get(x[3])
                    else:
                        c = 'po' if x[3] == 'Total' and 'debajo 60%' in x[4] else None
                    if c:
                        D[(x[2] or x[1] or x[0]).split()[0]][c] = num(x[-1])
    with open(os.path.join(DAT, 'censo.csv'), encoding='utf-8') as f:
        for x in csv.DictReader(f):
            if x['ccaa'] == '09':
                d = D[x['cpro'] + x['cmun'] + x['dist'] + x['secc']]
                d['pob'], d['par'] = num(x['t1_1'].replace('.', ',')) or 0, float(x['t10_1']) * 100 if x['t10_1'] else None
    return D


def secciones():
    import shapefile
    from pyproj import Transformer
    T = Transformer.from_crs(25830, 4326, always_xy=True)
    D, S = lee_ine(), []
    for s in shapefile.Reader(glob.glob(os.path.join(DAT, 'seccionado', '*.shp'))[0], encoding='utf-8').iterShapeRecords():
        a = s.record.as_dict()
        if a['CCA'] == '09':
            g = shapely.transform(shape(s.shape.__geo_interface__), lambda q: np.column_stack(T.transform(q[:, 0], q[:, 1])))
            S.append(dict(id=a['CUSEC'], mun=a['CUMUN'], g=shapely.make_valid(g), **{k: D.get(a['CUSEC'], {}).get(k) for k in ('rp', 'rh', 'po', 'pob', 'par')}))
    # secciones nuevas o sin dato: el valor de su distrito o municipio
    for n in (7, 5):
        G = collections.defaultdict(list)
        for s in S:
            if s['par'] is not None and s['pob']:
                G[s['id'][:n]].append((s['par'], s['pob']))
        for s in S:
            d = D.get(s['id'][:n], {})
            if s['par'] is None and G.get(s['id'][:n]):
                s['par'] = np.average(*[list(v) for v in zip(*G[s['id'][:n]])][:1], weights=[p for _, p in G[s['id'][:n]]])
            for k in ('rp', 'rh', 'po'):
                if s[k] is None:
                    s[k] = d.get(k)
    for s in S:
        s['pob'] = s['pob'] or 1000
    return S


# ---------- nombres de barrio ----------
def nombres(S):
    import pyarrow.parquet as pq
    t = pq.read_table(os.path.join(DAT, 'barrios.parquet'))
    mun = collections.defaultdict(list)
    for i, s in enumerate(S):
        mun[s['mun']].append(i)
    arbol = STRtree([s['g'] for s in S])
    areas, puntos = collections.defaultdict(list), collections.defaultdict(list)
    for g, sub, n in zip(shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False)), t['subtype'].to_pylist(), t['nombre'].to_pylist()):
        if not n or NO_BARRIO.search(n):
            continue
        c = g.representative_point()
        i = arbol.query(c, predicate='within')
        if not len(i):
            continue
        m = S[i[0]]['mun']
        if m == '08019' and (n not in BCN or g.geom_type == 'Point'):
            continue
        (puntos if g.geom_type == 'Point' else areas)[m].append((n, g, m == '08019' or sub == 'neighborhood'))
    for m, I in mun.items():
        for i in I:
            s, mejor = S[i], None
            ar = s['g'].area
            for n, g, barrio in areas.get(m, []):
                if barrio and g.intersects(s['g']):
                    f = g.intersection(s['g']).area / ar
                    if f >= 0.4 and (not mejor or (round(f, 1), -g.area) > mejor[:2]):
                        mejor = (round(f, 1), -g.area, n)
            if not mejor and len(I) > 3:
                c = s['g'].representative_point()
                d = sorted((((g.x - c.x) * 83000) ** 2 + ((g.y - c.y) * 111000) ** 2, n) for n, g, b in puntos.get(m, []))
                if d and d[0][0] <= 600 ** 2:
                    mejor = (0, 0, d[0][1])
            s['n'] = mejor[2] if mejor else ''


# ---------- estimación ----------
def pesos(X, y, w):
    """Mínimos cuadrados ponderados con pesos no negativos: más paro o más pobreza nunca baja el resultado."""
    F, s = np.c_[np.ones(len(y)), X], np.sqrt(w)
    libre = [1, 2]
    while True:
        c = [0] + libre
        b = np.zeros(3)
        b[c] = np.linalg.lstsq(F[:, c] * s[:, None], y * s, rcond=None)[0]
        neg = [j for j in libre if b[j] < 0]
        if not neg:
            return b
        libre.remove(min(neg, key=lambda j: b[j]))


def estimar(S, ZD):
    AB, cat = ZD['seg']['ab'], ZD['seg']['cat']
    ine = {z['ine']: z for z in ZD['zonas'] if z['t'] == 'm'}
    zid = {z['id']: z for z in ZD['zonas']}
    G = collections.defaultdict(list)
    for s in S:
        z = zid['barcelona-' + DIST[int(s['id'][5:7]) - 1]] if s['mun'] == '08019' else ine.get(s['mun'])
        s['z'], s['ab'] = (z['id'], z['ab']) if z else (None, None)
        if z and s['par'] is not None and s['po'] is not None:
            G[z['ab']].append(s)
    med = {i: np.average([(s['par'], s['po']) for s in L], axis=0, weights=[s['pob'] for s in L]) for i, L in G.items()}
    I = [i for i in G if not AB[i]['n'].startswith(('Ciutat Vella', 'Eixample ('))]   # el turismo del centro de Barcelona falsearía la relación
    X, w = np.array([med[i] for i in I]), np.array([sum(s['pob'] for s in G[i]) for i in I])
    B = {}
    for q in 'so':
        y = np.log([AB[i][q] for i in I])
        B[q] = pesos(X, y, w)
        err = np.array([y[k] - np.r_[1, X[k]] @ pesos(np.delete(X, k, 0), np.delete(y, k), np.delete(w, k)) for k in range(len(y))])
        print('peso de paro y pobreza en', {'s': 'delitos', 'o': 'ocupaciones'}[q], B[q][1:].round(3), '· explica fuera de muestra el',
              round(100 * (1 - np.average(err ** 2, weights=w) / np.average((y - np.average(y, weights=w)) ** 2, weights=w))), '%', file=sys.stderr)
    for i, L in G.items():
        for q in 'so':
            f = np.exp(np.clip([B[q][1:] @ (np.array([s['par'], s['po']]) - med[i]) for s in L], np.log(LIM[0]), np.log(LIM[1])))
            f /= np.average(f, weights=[s['pob'] for s in L])
            for s, k in zip(L, f):
                s['e' + q] = AB[i][q] * k
    for s in S:
        s['i'] = (s['es'] / cat['s'] + s['eo'] / cat['o']) / 2 if 'es' in s else None
        s['e'] = None if s['i'] is None else 0 if s['i'] < NIVEL[0] else 1 if s['i'] < NIVEL[1] else 2
        s['l'], s['d'] = s['e'], -1
    for k, d in enumerate(DOC):
        P = [shapely.Point(x, y) for y, x in d.get('p', ())]
        T = [s for s in S if s['mun'] == d['m'] and (s['n'] in d.get('b', ()) or any(s['g'].contains(p) for p in P))]
        falta = set(d.get('b', ())) - {s['n'] for s in T}
        print('documentado', d['m'], sorted({s['n'] or s['id'] for s in T}), len(T), 'secciones', '· sin sección: %s' % sorted(falta) if falta else '', file=sys.stderr)
        for s in T:
            e = s['e'] or 0
            s['l'], s['d'] = 3 if d['l'] == 3 else max(1, min(2, e + 1)) if d['l'] == 2 else max(1, e), k
            if d.get('n'):
                s['n'] = d['n']


# ---------- salida ----------
def cod(v):
    v = ~(v << 1) if v < 0 else v << 1
    o = ''
    while v >= 0x20:
        o += chr((0x20 | (v & 0x1f)) + 63)
        v >>= 5
    return o + chr(v + 63)


def linea(P):
    o, a, b = '', 0, 0
    for x, y in P:
        u, v = round(y * 1e5), round(x * 1e5)
        o += cod(u - a) + cod(v - b)
        a, b = u, v
    return o


def red(v, n=0):
    return None if v is None else round(float(v), n) if n else round(float(v))


def main():
    fz, fb = os.path.join(HERE, 'zonas.json'), os.path.join(HERE, 'barrios.json')
    ZD = json.load(open(fz, encoding='utf-8'))
    if '--asignar' not in sys.argv:
        descargas()
        S = secciones()
        nombres(S)
        estimar(S, ZD)
        P = [s['pob'] for s in S if s['rp']]
        cat = {'rp': round(float(np.average([s['rp'] for s in S if s['rp']], weights=P))), 'rh': round(float(np.average([s['rh'] for s in S if s['rp']], weights=P))),
               'par': round(float(np.average([s['par'] for s in S if s['par'] is not None], weights=[s['pob'] for s in S if s['par'] is not None])), 1),
               'po': round(float(np.average([s['po'] for s in S if s['po'] is not None], weights=[s['pob'] for s in S if s['po'] is not None])), 1)}
        ZI = sorted({s['z'] for s in S if s['z']})
        o = np.argsort([s['rp'] or 0 for s in S])
        ac = np.cumsum([S[i]['pob'] if S[i]['rp'] else 0 for i in o])
        q5 = [round(S[o[np.searchsorted(ac, ac[-1] * f)]]['rp']) for f in (0.2, 0.4, 0.6, 0.8)]   # quintas partes de la población según renta
        # filas: nombre, zona, renta por persona, renta por hogar, pobreza %, paro %, delitos y ocupaciones estimados, índice, nivel, nivel estimado, noticia
        json.dump({'cat': cat, 'nivel': NIVEL, 'renta': q5, 'doc': [{'l': d['l'], 't': d['t'], 'u': d['u']} for d in DOC], 'zonas': ZI,
                   'sec': [[s['n'][:1].upper() + s['n'][1:], ZI.index(s['z']) if s['z'] else -1, red(s['rp']), red(s['rh']), red(s['po']), red(s['par']), red(s.get('es'), 1),
                            red(s.get('eo'), 2), red(s['i'], 2), s['l'], s['e'], s['d']] for s in S]}, open(fb, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        # contornos: todos los anillos juntos, para dibujarlos con la regla par-impar
        g = shapely.coverage_simplify([s['g'] for s in S], 0.00015)
        json.dump([[linea(r.coords) for p in shapely.get_parts(q) if p.geom_type == 'Polygon' and p.area > 2e-9 for r in (p.exterior, *p.interiors)] for q in g],
                  open(os.path.join(HERE, 'barrios_mapa.json'), 'w'), separators=(',', ':'))
        import pickle
        pickle.dump([(s['g'], s['pob'], s['id']) for s in S], open(os.path.join(DAT, 'geo.pkl'), 'wb'))
        print('secciones', len(S), 'por nivel', dict(collections.Counter(s['l'] for s in S)), 'media', cat, file=sys.stderr)
    asignar(json.load(open(fb, encoding='utf-8')))


def asignar(B):
    """Sección de cada inmueble: q = fila de barrios.json. qa: 1 = por la calle; 2 = todo el municipio es igual;
    3 = la calle y las coordenadas del anuncio caen en zonas distintas, y se toma la menos favorable."""
    import pickle
    G = pickle.load(open(os.path.join(DAT, 'geo.pkl'), 'rb'))
    S, arbol = B['sec'], STRtree([g[0] for g in G])
    zona = collections.defaultdict(list)
    for i, s in enumerate(S):
        z = B['zonas'][s[1]] if s[1] >= 0 else ''
        zona[z].append(i)
        if z.startswith('barcelona-'):
            zona['barcelona'].append(i)
    D = datos.cargar()
    n = collections.Counter()
    fe = os.path.join(HERE, '.mercado', 'exacto.json')   # agencias: agencias.json lleva la posición redondeada
    EX = json.load(open(fe)) if os.path.exists(fe) else {}

    def donde(la, ln):
        i = arbol.query(shapely.Point(ln, la), predicate='within')
        return int(i[0]) if len(i) else None

    def km(a, b):
        return math.hypot((a[1] - b[1]) * 83, (a[0] - b[0]) * 111)

    def dudosa(x, q):
        """Secciones candidatas si la calle queda a más de 300 m de las coordenadas del anuncio."""
        T = busca_calle(x['z'], x['dir']) if x.get('dir') else []
        if not T or min(km(x['ll'], t[1:3]) - t[4] / 2000 for t in T) <= 0.3:
            return []
        d = set(calle_norm(x['dir'])[1].split())
        C = [donde(t[1], t[2]) for t in T]
        for i in zona.get(x['z'], []):   # 'Mariola' también es el barrio de La Mariola
            c = G[i][0].centroid
            if S[i][0] and d <= set(calle_norm(S[i][0])[1].split()) and km(x['ll'], (c.y, c.x)) < 1.5:
                C.append(i)
        return [i for i in C if i is not None and (S[i][9] != S[q][9] or quinta(S[i][2]) != quinta(S[q][2]))]

    def quinta(v):
        return None if v is None else sum(v >= c for c in B['renta'])

    for x in D['pisos']:
        x.pop('q', None), x.pop('qa', None)
        if x.get('ll'):
            ll = EX.get(x['id']) or x['ll']
            q = donde(*ll)
            if q is None:
                q = int(arbol.nearest(shapely.Point(ll[1], ll[0])))
            if x.get('la') == 2 and B['zonas'][S[q][1]] != x['z']:   # la manzana roza el límite: la sección más cercana de su municipio
                p = shapely.Point(ll[1], ll[0])
                q = min(zona.get(x['z']) or [q], key=lambda i: G[i][0].distance(p))
            x['q'] = q
            if x.get('la'):
                x['qa'] = 1
            n['por la manzana' if x.get('la') == 2 else 'por la calle' if x.get('la') else 'exactos'] += 1
            C = [] if x.get('la') else dudosa(x, q)
            if C:
                x['q'], x['qa'] = max([q] + C, key=lambda i: (S[i][9], -(S[i][2] or 1e9))), 3
                n['de ellos, con ubicación dudosa'] += 1
            continue
        # calle con varios tramos: vale si todos caen en zonas del mismo nivel
        T = [(donde(t[1], t[2]), t[4]) for t in busca_calle(x['z'], x['dir'])] if x.get('dir') else []
        T = [t for t in T if t[0] is not None]
        if T and len({S[q][9] for q, _ in T}) == 1:
            x['q'], x['qa'] = max(T, key=lambda t: t[1])[0], 1
            n['por la calle, varios tramos'] += 1
            continue
        I = zona.get(x['z'], [])
        P = collections.Counter()
        for i in I:
            P[S[i][9]] += G[i][1]
        if P and P.most_common(1)[0][1] >= 0.9 * sum(P.values()):
            l = P.most_common(1)[0][0]
            x['q'], x['qa'] = max((i for i in I if S[i][9] == l), key=lambda i: G[i][1]), 2
            n['municipio de un solo nivel'] += 1
        else:
            n['sin barrio'] += 1
    datos.guardar(D)
    print('inmuebles', dict(n), file=sys.stderr)


if __name__ == '__main__':
    main()
