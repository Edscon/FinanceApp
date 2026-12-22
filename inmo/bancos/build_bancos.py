"""Genera bancos.json: pisos, garajes, trasteros y locales de bancos en venta en Catalunya.

Fuentes: Solvia (Sabadell, Haya, BBVA, Cajamar, Unicaja, Ibercaja), Aliseda (Blackstone, antigua
Catalunya Caixa y Banco Popular; también vende parte de Sareb, marcada con 'sa'), Altamira (doValue, antigua cartera de Santander)
e Hipoges (carteras de fondos y otra parte de Sareb).
Uso: python3 build_bancos.py            lee las webs y rehace bancos.json
     python3 build_bancos.py --repasar  solo corrige y sitúa los inmuebles que ya hay
     python3 build_bancos.py --hipoges  lee solo Hipoges y cambia sus inmuebles, sin tocar los demás
Lee zonas.json (precios medios por municipio y distrito), mapa.json (contornos) y calles.json.gz (calles.py).
Después: python3 barrios.py --asignar (barrio de cada inmueble) y python3 fotos_bancos.py (fotos).
"""
import collections, difflib, gzip, html, json, math, os, re, sys, time, unicodedata, urllib.request, urllib.error
from datetime import datetime, timezone, timedelta

import datos

HERE = os.path.dirname(os.path.abspath(__file__))
UA = 'Mozilla/5.0 (compatible; pisos-bancos-catalunya/1.0; uso personal)'
PAUSE = 0.5
PROV = {'8': 'Barcelona', '17': 'Girona', '25': 'Lleida', '43': 'Tarragona'}


def req(url, data=None, headers=None, tries=4):
    h = {'User-Agent': UA, 'Accept': 'application/json, text/plain, */*', 'Accept-Language': 'es-ES,es;q=0.9'}
    h.update(headers or {})
    body = json.dumps(data).encode() if data is not None else None
    for i in range(tries):
        try:
            time.sleep(PAUSE)
            r = urllib.request.Request(url, data=body, headers=h, method='POST' if body else 'GET')
            with urllib.request.urlopen(r, timeout=60) as f:
                return json.loads(f.read().decode('utf-8'))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
            if i == tries - 1:
                raise
            print('  reintento', i + 1, url[:90], e, file=sys.stderr)
            time.sleep(3 * (i + 1))


def strip_acc(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s or '') if unicodedata.category(c) != 'Mn')


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', strip_acc((s or '').lower())).strip('-')


def num(v):
    try:
        v = float(v)
        return v if v > 0 else None
    except (TypeError, ValueError):
        return None


def title(s):
    s = re.sub(r'\s+', ' ', (s or '').strip())
    if s and s.upper() == s:
        low = {'de', 'del', 'la', 'las', 'el', 'els', 'les', 'i', 'y', 'd', 'l'}
        s = ' '.join(w if i and w.lower() in low else w.capitalize() for i, w in enumerate(s.lower().split(' ')))
    return s


# ---------- zonas ----------
STOP = {'el', 'la', 'les', 'els', 'l', 'lo', 'los', 'las', 'de', 'del', 'd', 'i', 'y', 's', 'sa', 'ses', 'es'}


def nkey(s):
    s = strip_acc((s or '').lower()).replace('·', '').replace('l.l', 'll')
    s = re.sub(r"[’'`´]", ' ', s)
    return ''.join(w for w in re.split(r'[^a-z0-9ñç]+', s) if w and w not in STOP)


BCN_CP = {'08001': 'ciutat-vella', '08002': 'ciutat-vella', '08003': 'ciutat-vella', '08004': 'sants-montjuic',
          '08005': 'sant-marti', '08006': 'sarria-sant-gervasi', '08007': 'eixample', '08008': 'eixample',
          '08009': 'eixample', '08010': 'eixample', '08011': 'eixample', '08012': 'gracia', '08013': 'eixample',
          '08014': 'sants-montjuic', '08015': 'eixample', '08016': 'nou-barris', '08017': 'sarria-sant-gervasi',
          '08018': 'sant-marti', '08019': 'sant-marti', '08020': 'sant-marti', '08021': 'sarria-sant-gervasi',
          '08022': 'sarria-sant-gervasi', '08023': 'gracia', '08024': 'gracia', '08025': 'eixample', '08026': 'sant-marti',
          '08027': 'sant-andreu', '08028': 'les-corts', '08029': 'les-corts', '08030': 'sant-andreu', '08031': 'nou-barris',
          '08032': 'horta-guinardo', '08033': 'nou-barris', '08034': 'les-corts', '08035': 'horta-guinardo',
          '08036': 'eixample', '08037': 'gracia', '08038': 'sants-montjuic', '08039': 'sant-marti', '08040': 'sants-montjuic',
          '08041': 'horta-guinardo', '08042': 'nou-barris'}
ALIAS = {'sancugatvalles': 'santcugatvalles', 'sanboillobregat': 'santboillobregat', 'sanadrianbesos': 'santadriabesos',
         'hospitalet': 'hospitaletllobregat', 'villanuevageltru': 'vilanovageltru', 'gerona': 'girona', 'lerida': 'lleida',
         'sanfeliuguixols': 'santfeliuguixols', 'sanfeliullobregat': 'santfeliullobregat', 'santcarlesrapita': 'rapita',
         'sancarlesrapita': 'rapita', 'cabreraigualada': 'cabreraanoia', 'rosello': 'rossello', 'rodabara': 'rodabera',
         'calonge': 'calongesantantoni', 'segurcalafell': 'calafell', 'empuriabrava': 'castelloempuries',
         'santacolomagramanet': 'santacolomagramenet', 'santaeulaliaronsana': 'santaeulaliaroncana',
         'rieralbigues': 'biguesriellsfai', 'palauplegamans': 'palausolitaplegamans', 'montroigmontroigcamp': 'montroigcamp',
         'santjaumedenveja': 'santjaumeenveja', 'vandelloslhospitaletlinfant': 'vandelloshospitaletinfant', 'castellodempuries': 'castelloempuries',
         'lescala': 'escala', 'santasusana': 'santasusanna', 'santamargarida': 'santamargaridamontbui', 'plaermita': 'vallboi', 'mafet': 'agramunt', 'plamanlleu': 'aiguamurcia'}

ZONAS = json.load(open(os.path.join(HERE, 'zonas.json'), encoding='utf-8'))['zonas']
ZI = {z['id']: z for z in ZONAS}
NK = {}
for z in ZONAS:
    if z['t'] == 'm':
        k = nkey(z['n'])
        if not k and z['n'].strip().lower() == 'les':
            k = 'les'
        if k and (k not in NK or z.get('p', 0) > NK[k].get('p', 0)):
            NK[k] = z
_M = json.load(open(os.path.join(HERE, 'mapa.json'), encoding='utf-8'))
DIST = _M['dist']
_INE = {z['ine']: z['id'] for z in ZONAS if z['t'] == 'm'}
FORMAS = {_INE[f['id']]: f['g'] for f in _M['mun'] if f['g'] and f['id'] in _INE and f['id'] != '08019'}
FORMAS.update({f['z']: f['g'] for f in DIST})
FORMAS['barcelona'] = [p for f in DIST for p in f['g']]


def in_ring(x, y, ring):
    ins = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            ins = not ins
        j = i
    return ins


def bcn_district(lat, lng):
    for d in DIST:
        for poly in d['g']:
            if poly and in_ring(lng, lat, poly[0]):
                return d['z']
    return None


def match_zona(loc, cp=None, ll=None):
    k = nkey(re.sub(r'\(([^)]*)\)', r' \1 ', loc or ''))
    if not k and (loc or '').strip().lower() == 'les':
        k = 'les'
    k = ALIAS.get(k, k)
    z = NK.get(k)
    if not z and k.startswith('san') and not k.startswith('sant'):
        z = NK.get('sant' + k[3:])
    if not z and len(k) >= 6:
        c = [v for kk, v in NK.items() if kk.startswith(k) or (k.startswith(kk) and len(kk) >= 6)]
        if len(c) == 1:
            z = c[0]
    if z and z.get('ine') == '08019':
        d = bcn_district(*ll) if ll else None
        if not d and BCN_CP.get((cp or '').strip()):
            d = 'barcelona-' + BCN_CP[cp.strip()]
        if d and d in ZI:
            return ZI[d]
    return z


# ---------- calles: situar los inmuebles que solo dan el nombre de la calle ----------
VIAS = {'c': 'c', 'cl': 'c', 'calle': 'c', 'carrer': 'c', 'cr': 'c', 'carrero': 'c', 'av': 'av', 'avda': 'av', 'avd': 'av', 'avinguda': 'av',
        'avenida': 'av', 'pl': 'pl', 'pz': 'pl', 'pza': 'pl', 'plaza': 'pl', 'placa': 'pl', 'placeta': 'pl', 'pso': 'ps', 'ps': 'ps', 'pg': 'ps',
        'passeig': 'ps', 'paseo': 'ps', 'psg': 'pt', 'pj': 'pt', 'ptge': 'pt', 'pas': 'pt', 'passatge': 'pt', 'pasaje': 'pt', 'psaje': 'pt',
        'ctra': 'ct', 'cra': 'ct', 'crta': 'ct', 'carretera': 'ct', 'rda': 'rd', 'ronda': 'rd', 'ronde': 'rd', 'trv': 'tv', 'travessera': 'tv',
        'travesia': 'tv', 'travessia': 'tv', 'cami': 'cm', 'camino': 'cm', 'cno': 'cm', 'rbla': 'rb', 'rb': 'rb', 'rambla': 'rb', 'bda': 'bx',
        'baixada': 'bx', 'bajada': 'bx', 'pujada': 'bx', 'via': 'vi', 'ur': 'ur', 'urb': 'ur', 'urbanizacion': 'ur', 'urbanitzacio': 'ur',
        'pol': 'ur', 'poligono': 'ur', 'poligon': 'ur', 'sector': 'ur', 'barri': 'ur', 'barrio': 'ur', 'grup': 'ur', 'grupo': 'ur', 'lugar': 'ur'}
C_STOP = {'de', 'del', 'd', 'la', 'les', 'los', 'las', 'el', 'els', 'l', 'lo', 'i', 'y', 'en', 'na', 's', 'sa', 'a', 'n', 'al', 'den'}
C_IGUAL = {'san': 'sant', 'sto': 'sant', 'sta': 'santa', 'dr': 'doctor', 'dra': 'doctora', 'mn': 'mossen', 'mosen': 'mossen', 'gral': 'general',
           'iglesia': 'esglesia', 'mayor': 'major', 'rio': 'riu', 'nuestra': 'mare', 'ntra': 'mare', 'senora': 'deu', 'sra': 'deu',
           'virgen': 'mare deu', 'verge': 'mare deu', 'juan': 'joan', 'jose': 'josep', 'jaime': 'jaume', 'pedro': 'pere', 'pablo': 'pau',
           'antonio': 'antoni', 'luis': 'lluis', 'francisco': 'francesc', 'miguel': 'miquel', 'jorge': 'jordi', 'carlos': 'carles',
           'enrique': 'enric', 'fernando': 'ferran', 'felipe': 'felip', 'martin': 'marti', 'lorenzo': 'llorenc', 'nueva': 'nova', 'nuevo': 'nou',
           'estacion': 'estacio', 'fuente': 'font', 'constitucion': 'constitucio', 'cataluna': 'catalunya', 'union': 'unio', 'paz': 'pau',
           'libertad': 'llibertat', 'puente': 'pont', 'molino': 'moli', 'gerona': 'girona', 'lerida': 'lleida', 'cruz': 'creu',
           'angeles': 'angels', 'rey': 'rei', 'reyes': 'reis', 'carmen': 'carme', 'salud': 'salut', 'vicente': 'vicenc', 'esteban': 'esteve',
           'nicolas': 'nicolau', 'padre': 'pare', 'maragall': 'maragall', 'joaquin': 'joaquim', 'lucia': 'llucia', 'cristobal': 'cristofol'}


def calle_norm(s):
    """'C/ San José, 12' -> ('c', 'sant josep')"""
    s = re.sub(r'\([^)]*\)?', ' ', s or '')
    s = re.sub(r'(?i)\b(bº|nº|s/n|esq\.?|bajos?|bxs?)(?=\s|\d|$).*', ' ', s)
    w = [x for x in re.split(r'[^a-z0-9]+', strip_acc(s.lower().replace('·', '').replace('l.l', 'll'))) if x]
    via = ''
    while len(w) > 1 and w[0] in VIAS:
        via = via or VIAS[w[0]]
        w = w[1:]
    w = ' '.join(C_IGUAL.get(x, x) for x in w if x not in C_STOP).split()
    while len(w) > 1 and w[-1].isdigit():
        w = w[:-1]
    return via, ' '.join(w)


CALLES = None


def busca_calle(zona, direccion):
    """Tramos [zona, lat, lng, extensión m, largo m] de la calle, o [] si no se encuentra con seguridad."""
    global CALLES
    if CALLES is None:
        with gzip.open(os.path.join(HERE, 'calles.json.gz'), 'rt', encoding='utf-8') as f:
            CALLES = json.load(f)
    zs = [k for k in CALLES if k.startswith('barcelona-')] if zona == 'barcelona' else [zona]
    via, q = calle_norm(direccion)
    if len(q) < 3 or q.isdigit():
        return []
    D = {}
    for z in zs:
        for n, l in CALLES.get(z, {}).items():
            D.setdefault(n, []).extend([z] + t for t in l)
    k = q if q in D else None
    if not k:
        junto = q.replace(' ', '')
        k = next((n for n in D if n.replace(' ', '') == junto), None)
    if not k:
        orden = lambda n: ' '.join(sorted(n.split()))
        O = {orden(n): n for n in D}
        c = difflib.get_close_matches(orden(q), list(O), n=2, cutoff=0.88)
        r = [difflib.SequenceMatcher(None, orden(q), x).ratio() for x in c]
        if c and (len(c) == 1 or r[0] - r[1] >= 0.02):
            k = O[c[0]]
    if not k and len(q) >= 6:   # 'Bartrina' por 'Joaquim Bartrina', si solo hay una calle así
        p = set(q.split())
        c = [n for n in D if p < set(n.split())]
        if len(c) == 1:
            k = c[0]
    if not k:
        return []
    T = D[k]
    mismo = [t for t in T if t[1] == (via or 'c')]
    if mismo:
        T = mismo
    elif len({t[1] for t in T}) > 1:
        return []
    return [[t[0]] + t[2:] for t in T]


def _a_tramo(ax, ay, bx, by):
    """Distancia del origen al segmento a-b."""
    dx, dy = bx - ax, by - ay
    t = max(0, min(1, -(ax * dx + ay * dy) / ((dx * dx + dy * dy) or 1)))
    return math.hypot(ax + t * dx, ay + t * dy)


def dist_municipio(ll, zid):
    """Metros del punto al contorno del municipio (0 si está dentro). None si no hay contorno."""
    G = FORMAS.get(zid)
    if not G:
        return None
    if any(p and in_ring(ll[1], ll[0], p[0]) for p in G):
        return 0
    pts = [[((x - ll[1]) * 83000, (y - ll[0]) * 111000) for x, y in p[0]] for p in G if p]
    return min(_a_tramo(*a, *b) for r in pts for a, b in zip(r, r[1:]))


SUBTIPO = {'Locales': 'Local', 'Local Comercial': 'Local', 'Duplex': 'Dúplex', 'Chalet pareado': 'Chalet pareado', 'Chalet Pareado': 'Chalet pareado',
           'Casa Planta Baja': 'Casa', 'Bajo': 'Planta baja', 'Otros': '', 'Garaje moto': 'Plaza de moto', 'Garaje y Trastero': 'Garaje y trastero'}


def repasar(pisos):
    """Corrige errores de los anuncios y completa la ubicación. Se puede repetir sobre los mismos datos."""
    out, n = [], collections.Counter()
    vecinos = {}   # calles de Barcelona con anuncios de distrito conocido, para las que faltan en el índice
    for x in pisos:
        if x.get('ll') and not x.get('la') and x.get('dir') and (x.get('z') or '').startswith('barcelona-'):
            vecinos.setdefault(calle_norm(x['dir'])[1], set()).add(x['z'])
    for x in pisos:
        if x.pop('la', None):   # ubicación aproximada de una pasada anterior: se vuelve a calcular
            x.pop('ll', None)
            if x['z'].startswith('barcelona-') and x['b'] == 'so':
                x['z'] = 'barcelona'
        if x['id'].startswith('al-srb'):   # código de Sareb en Aliseda
            x['sa'] = True
        if x.get('s') in SUBTIPO:
            x['s'] = SUBTIPO[x['s']]
            if not x['s']:
                del x['s']
        if x.get('z') not in ZI:
            z = match_zona(x['mun'], x.get('cp'), x.get('ll'))
            if not z:   # Altamira mezcla inmuebles de Madrid, Irun, Albacete...
                n['fuera de Catalunya'] += 1
                continue
            x['z'] = z['id']
        if x.get('p0') and x['p0'] > 25 * x['p']:   # valores de relleno (1.000.000.000 €)
            del x['p0']
            n['precio anterior falso'] += 1
        if x.get('ll'):
            d = dist_municipio(x['ll'], x['z'])
            if d is not None and d > 500:
                del x['ll']
                n['coordenadas equivocadas'] += 1
        if not x.get('ll') and x.get('dir'):
            T = busca_calle(x['z'], x['dir'])
            v = vecinos.get(calle_norm(x['dir'])[1], ())
            if not T and x['z'] == 'barcelona' and len(v) == 1:
                x['z'], x['la'] = next(iter(v)), 1
                n['distrito por calle'] += 1
            if T and x['z'] == 'barcelona':   # la calle da el distrito
                tot = sum(t[4] for t in T)
                D = collections.Counter()
                for t in T:
                    D[t[0]] += t[4]
                z, l = D.most_common(1)[0]
                if l >= 0.85 * tot:
                    x['z'] = z
                    n['distrito por calle'] += 1
                    T = [t for t in T if t[0] == z]
                    x['la'] = 1
            if T:
                T.sort(key=lambda t: -t[4])
                if len(T) == 1 and T[0][3] <= 1200:   # más larga no dice dónde está
                    x['ll'], x['la'] = T[0][1:3], 1
                    n['situados por calle'] += 1
        out.append(x)
    n['sin distrito'] = sum(x['z'] == 'barcelona' for x in out)
    print('repaso', dict(n), file=sys.stderr)
    return out


def rec(**k):
    return {a: b for a, b in k.items() if b not in (None, '', [], False, 0)}


# ---------- Solvia ----------
SOL_H = {'Content-Type': 'application/json', 'x-solv-idioma': '1', 'x-solv-version': '1',
         'x-solv-tracking': '6b1f0c2e-3a4d-4e5f-9a8b-7c6d5e4f3a2b', 'x-solv-client': 'solvia', 'x-solv-land': '',
         'Origin': 'https://www.solvia.es'}
SOL_CAT = {'Viviendas': 'viv', 'Garajes': 'gar', 'Trasteros': 'tra', 'Locales y Oficinas': 'loc'}


def solvia():
    out = []
    for pid, pn in PROV.items():
        page, n = 0, 0
        while True:
            d = req('https://www.solvia.es/api/inmuebles/v2/buscarInmuebles',
                    {'tipoOperacion': 'COMPRA', 'idProvincia': pid, 'paginacion': {'numeroPagina': page, 'tamanoPagina': 200}},
                    SOL_H)
            I = d.get('inmuebles') or []
            for x in I:
                t = SOL_CAT.get((x.get('categoriaTipoVivienda') or {}).get('nombre'))
                p = num(x.get('precio'))
                if not t or not p or not x.get('mostrarPrecio', True) or x.get('tipoTransaccion') != 'Compra':
                    continue
                pob = (x.get('poblacion') or {}).get('nombre') or ''
                promo = (x.get('promocion') or {}).get('id')
                sub = (x.get('tipoVivienda') or {}).get('nombre') or ''
                p0 = max(num(x.get('primerPrecioPublicacion')) or 0, num(x.get('precioAntes')) or 0)
                hab = x.get('dormitorios') or x.get('totalDormitorios') or 0
                z = match_zona(pob)
                if not z and nkey(pob) in ('madrid', 'valencia', 'zaragoza'):
                    continue
                out.append(rec(
                    id='so-%s' % x.get('idVivienda'), b='so', t=t, s=sub, mun=title(pob), pr=pn,
                    z=z['id'] if z else None, dir=title(x.get('direccion')),
                    p=round(p), p0=round(p0) if p0 > p * 1.01 else None,
                    m2=round(num(x.get('m2')) or num(x.get('totalM2')) or 0) or None,
                    hab=hab, ban=x.get('banyos') or x.get('totalBanyos'),
                    ref=bool(x.get('reformar')), res=bool(x.get('reservado')), sit='sinpos' if x.get('sinPosesion') else None,
                    sub=bool(x.get('enSubasta')), esp=bool(x.get('situacionEspecial')), nov=bool(x.get('novedad')),
                    img=(x.get('listaImagenesInmueble_vPC') or [])[:4],
                    url='https://www.solvia.es/es/propiedades/comprar/%s-%s-%s-dormitorios-%s-%s' % (
                        slug(sub) or 'inmueble', slug(pob) or 'catalunya', hab, promo, x.get('idVivienda'))))
                n += 1
            if not I or not (d.get('paginacion') or {}).get('hayPaginaSiguiente'):
                break
            page += 1
        print('Solvia', pn, n, file=sys.stderr)
    return out


# ---------- Aliseda ----------
ALI_T = {10: 'viv', 2: 'gar', 9: 'tra', 1: 'loc', 6: 'loc'}
ALI_EXT = [('Ascensor', 'Ascensor'), ('Terraza', 'Terraza'), ('Piscina', 'Piscina'), ('PiscinaComunitaria', 'Piscina'),
           ('Garage', 'Plaza de garaje'), ('Trastero', 'Trastero'), ('AireAcondicionado', 'Aire acondicionado'),
           ('Calefaccion', 'Calefacción'), ('JardinPropio', 'Jardín'), ('JardinComunitario', 'Jardín')]
ALI_SUB = {36: 'Piso', 32: 'Casa', 31: 'Chalet adosado', 39: 'Chalet pareado', 6: 'Piso turístico', 47: 'Loft',
           4: 'Garaje', 3: 'Local', 16: 'Oficina', 30: 'Trastero'}


def ali_extra(x):
    """(obra nueva, renta actual al mes, fin de contrato AAAA-MM, alquilado según el texto).

    redComercial = 'Obra nueva' es el canal de venta, no el estado: lo llevan pisos de los años 70. Solo cuenta lo que
    dice la propia promoción, y no si está alquilado (ya no es una primera entrega)."""
    t = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', x.get('Description') or x.get('description') or '')))
    m = re.search(r'Renta actual:?\s*([\d.,]+)\s*€', t, re.I)
    f = re.search(r'fin de contrato:?\s*\d{1,2}/(\d{2})/(\d{4})', t, re.I) or re.match(r'(\d{2})/(\d{4})$', x.get('FechaFinContratoAlquiler') or '')
    ra = num(x.get('PrecioAlquiler')) or (num(m[1]) if m else None)
    alq = bool(m) or 'ALQUILADO' in (x.get('posesion') or '').upper()
    promo = x.get('Estrenar') in (1, '1') or bool(x.get('EstadoObra')) or (
        str(x.get('id'))[:3] in ('vtr', 'vpa') and re.search(r'obra nueva', t, re.I) and (x.get('EnergyRating') or '').strip()[:2] not in ('E', 'F', 'G'))
    return bool(promo) and not alq, round(ra) if ra else None, '%s-%s' % (f[2], f[1]) if f else None, bool(m)


def aliseda():
    out = []
    for tipo, t in ALI_T.items():
        page, n = 1, 0
        while True:
            d = req('https://laravel.alisedainmobiliaria.com/api/v2/new-search?tipo=%d&comunidad=cataluna&page=%d' % (tipo, page),
                    headers={'Origin': 'https://www.alisedainmobiliaria.com'})
            for x in d.get('data') or []:
                op = x.get('operacion') or {}
                ad = x.get('address') or {}
                p = num(op.get('Precio'))
                if not p:
                    continue
                pn = PROV.get(str(ad.get('FkProvincia')), '')
                if not pn:
                    continue
                lat, lng = num(ad.get('Latitude')), num(ad.get('Longitude'))
                ll = [round(lat, 5), round(lng, 5)] if lat and lng and 40 < lat < 43.5 and 0 < lng < 3.5 else None
                cp = ad.get('PostalCode') or ''
                z = match_zona(ad.get('Ciudad'), cp, ll)
                via = ' '.join(w for w in [(ad.get('TipoVia') or '').replace('psaje', 'Pasaje'), title(ad.get('StreetName')),
                                           ad.get('StreetNumber') if str(ad.get('StreetNumber') or '').strip() not in ('', '0', 'S/N', 's/n') else ''] if w)
                pos = (x.get('posesion') or '').upper()
                se = x.get('situacionEspecial') or ''
                sit = {'ocupado': 'ocu', 'sin-posesion': 'sinpos', 'moratoria': 'mor', 'alquiler-social-obligatorio': 'social',
                       'alquilado-con-renta': 'alq'}.get(se) or ('ocu' if 'OKUPA' in pos or 'OCUPA' in pos else 'sinpos' if 'SIN POSES' in pos
                                                            else 'alq' if 'ALQUILADO' in pos else 'lib' if pos in ('LIBRE', 'CON POSESION') else None)
                p0 = num(op.get('PrecioAnterior')) or 0
                nue, ra, rf, alq = ali_extra(x)
                out.append(rec(
                    id='al-%s' % x.get('id'), b='al', t=t, s=ALI_SUB.get(x.get('FkSubtipo'), ''), mun=title(ad.get('Ciudad')), pr=pn,
                    z=z['id'] if z else None, dir=via, cp=cp, ll=ll,
                    p=round(p), p0=round(p0) if p0 > p * 1.01 else None,
                    m2=round(num(x.get('ConstructedArea')) or num(x.get('SuperficieTotal')) or num(x.get('UsableArea')) or 0) or None,
                    hab=x.get('Bedrooms'), ban=x.get('Bathrooms'),
                    sit=sit or ('alq' if alq else None), ra=ra, rf=rf, pro=bool(x.get('Proindiviso')), sa=x.get('servicer') == 'sareb', nue=nue,
                    fp=op.get('FechaPublicacion'), ext=[n for k, n in ALI_EXT if x.get(k) in (1, True, '1', 'S', 'Si', 'SI')],
                    ce=(x.get('EnergyRating') or '').strip().upper()[:1] or None,
                    img=[i.get('Uri') for i in sorted(x.get('imagenes') or [], key=lambda i: i.get('Orden') or '') if i.get('Uri')][:4]
                    or ([x['Imagen']] if x.get('Imagen') else []),
                    url='https://www.alisedainmobiliaria.com/inmueble/%s' % x.get('id')))
                n += 1
            if not d.get('next_page_url') or page >= (d.get('last_page') or 1):
                break
            page += 1
        print('Aliseda tipo', tipo, n, 'de', d.get('total'), file=sys.stderr)
    return out


# ---------- Altamira ----------
ALT_T = {1: 'viv', 3: 'gar', 2: 'tra', 4: 'loc', 6: 'loc'}


def alt_url(g):
    N = 1
    seg = 'segunda-mano/'
    if g.get('tipo') == 3:
        r = '%s/%s/%s/%s/%s/%s/%s' % (slug(g.get('tipologia')), slug(g.get('usoprincipal')), slug(g.get('provinciaurl')),
                                      slug(g.get('poblacionurl')), g.get('referencia'), g.get('cinmueble'), N)
    elif g.get('promo01') == 1 or g.get('promosegundamano01') == 1:
        r = '%s/%s/%s/%s/%s' % (slug(g.get('provinciaurl')), slug(g.get('poblacionurl')), slug(g.get('titulo')), g.get('cactivo'), N)
    else:
        r = 'venta-de-%s/%s/%s/%s%s/%s/%s' % (slug(g.get('tipologia')), slug(g.get('provinciaurl')), slug(g.get('poblacionurl')),
                                              seg, slug(g.get('referencia')), g.get('cinmueble'), N)
    return 'https://www.altamirainmuebles.com/' + r


def altamira():
    out, seen = [], set()
    for tip, t in ALT_T.items():
        for pid, pn in PROV.items():
            page, n = 1, 0
            while True:
                d = req('https://www.altamirainmuebles.com/nodejs/getResultados',
                        {'buscador': {'idGestion': 1, 'idTipologia': tip, 'idProvincia': int(pid), 'idPoblacion': None},
                         'filtros': {'pagina': page, 'limite': '12'}, 'totalPaginacion': -1, 'user': None},
                        {'Content-Type': 'text/plain;charset=UTF-8', 'Origin': 'https://www.altamirainmuebles.com'})
                M = d.get('minifichas') or []
                tot = int(d.get('totalResultados') or 0)
                for g in M:
                    key = (g.get('cactivo'), g.get('cinmueble'))
                    p = num(g.get('precio'))
                    if key in seen or not p or g.get('preciovisible') == 0 or g.get('venta01') != 1:
                        continue
                    seen.add(key)
                    lat, lng = num(g.get('latitud')), num(g.get('longitud'))
                    ll = [round(lat, 5), round(lng, 5)] if lat and lng and 40 < lat < 43.5 and 0 < lng < 3.5 else None
                    z = match_zona(g.get('poblacion'), g.get('cp'), ll)
                    p0 = num(g.get('precioventaanterior')) or 0
                    sub = title(g.get('tipologia'))
                    out.append(rec(
                        id='at-%s-%s' % key, b='at', t=t, s=sub, mun=title(g.get('poblacion')), pr=pn,
                        z=z['id'] if z else None, dir=title(g.get('calle')), cp=g.get('cp'), ll=ll,
                        p=round(p), p0=round(p0) if p0 > p * 1.01 else None,
                        m2=round(num(g.get('superficie')) or 0) or None, hab=g.get('numhab'), ban=g.get('numbanos'),
                        sit={2: 'ocu', 1: 'alq'}.get(g.get('csituaciontecnica')), sub=g.get('subasta01') == 1,
                        nue=g.get('promo01') == 1, url=alt_url(g),
                        img=[f.get('urlfotogrande') or f.get('urlfoto') for f in (g.get('fotos') or []) if f.get('urlfotogrande') or f.get('urlfoto')][:4]))
                    n += 1
                if not M or page * 12 >= tot or page > 60:
                    break
                page += 1
            if n:
                print('Altamira tipo', tip, pn, n, file=sys.stderr)
    return out


# ---------- Hipoges ----------
# Se leen las páginas públicas de resultados (?page=N), que su robots.txt permite, con pausa larga. La API y ?sort= no están permitidas.
HIP_T = {'pisos-y-casas': 'viv', 'garajes': 'gar', 'trasteros': 'tra', 'locales-y-naves': 'loc', 'oficinas': 'loc'}
HIP_PAUSE = 8      # su servidor compone cada página: se piden pocas y despacio
HIP_SUB = {'flat': 'Piso', 'house': 'Casa', 'house_independent': 'Casa independiente', 'house_terraced': 'Casa adosada', 'house_semi_detached': 'Casa pareada',
           'penthouse': 'Ático', 'duplex': 'Dúplex', 'studio': 'Estudio', 'ground_floor': 'Planta baja', 'garage': 'Garaje', 'storage': 'Trastero',
           'office': 'Oficina', 'retail': 'Local', 'commercial': 'Local', 'premises': 'Local', 'industrial': 'Nave', 'warehouse': 'Nave'}


def hip_pagina(ruta):
    """Datos de una página de resultados. Si la web rechaza la petición dos veces, se para: no se insiste."""
    copia = os.path.join(HERE, '.hipoges', re.sub(r'[^a-z0-9]+', '_', ruta) + '.json')   # para seguir donde se quedó
    if os.path.exists(copia) and time.time() - os.path.getmtime(copia) < 86400:
        return json.load(open(copia, encoding='utf-8'))
    for i in range(3):
        try:
            time.sleep(HIP_PAUSE)
            r = urllib.request.Request('https://realestate.hipoges.com/es/venta/' + ruta, headers={'User-Agent': UA, 'Accept-Language': 'es-ES,es;q=0.9'})
            with urllib.request.urlopen(r, timeout=60) as f:
                s = f.read().decode('utf-8')
            m = re.search(r'<script id="serverApp-state" type="application/json">(.*?)</script>', s, re.S)
            d = json.loads(m[1]).get('GET_ASSETS') if m else None
            if not isinstance(d, dict) or 'result' not in d:
                raise ValueError('página sin datos')
        except urllib.error.HTTPError as e:
            if e.code == 404:   # no hay inmuebles de ese tipo en la provincia
                d = {'total': 0, 'result': []}
            elif e.code in (403, 429) and i:
                raise RuntimeError('Hipoges rechaza la lectura (%d)' % e.code)
            else:
                err = e
                d = None
        except (urllib.error.URLError, TimeoutError, ValueError) as e:
            err, d = e, None
        if d is not None:
            os.makedirs(os.path.dirname(copia), exist_ok=True)
            json.dump(d, open(copia, 'w', encoding='utf-8'), ensure_ascii=False)
            return d
        print('  reintento', i + 1, ruta, err, file=sys.stderr, flush=True)
        time.sleep(60)
    raise RuntimeError('Hipoges no responde: %s %s' % (ruta, err))


def hip_situacion(x, txt):
    """Situación del inmueble según el anuncio: (sit, proindiviso, especial)."""
    t = strip_acc(html.unescape(re.sub(r'<[^>]+>', ' ', txt or '')).lower())
    pos = strip_acc(str((x.get('_operation') or {}).get('possessionStatus') or '').lower())
    pro = bool(re.search(r'proindiviso|mitad indivisa|parte indivisa|cuota indivisa|nuda propiedad', t))
    if re.search(r'rent|alquil', pos) or re.search(r'(actualmente|encuentra|esta|inmueble|vivienda|piso|casa) (?:se encuentra |esta )?(?:actualmente )?(?:alquilad|arrendad)|con inquilino', t):
        return 'alq', pro, False
    if re.search(r'occupied|ocupad|squat', pos) or re.search(r'(inmueble|vivienda|propiedad|activo|piso|casa|encuentra|esta) (?:se encuentra |esta )?(?:actualmente )?ocupad|ocupad[oa] (?:ilegal|por terceros|sin titulo)|okupa', t):
        return 'ocu', pro, False
    if re.search(r'sin posesi|no (?:se )?(?:dispone|tiene|tenemos|disponemos) (?:de )?(?:la )?posesi', t):
        return 'sinpos', pro, False
    return None, pro, bool(re.search(r'sin acceso al interior|no (?:es )?visitable|no se puede visitar', t))


def hipoges():
    out, seen = [], set()
    for tipo, t in HIP_T.items():
        for pn in PROV.values():
            page, n, tot = 1, 0, 0
            while True:
                d = hip_pagina('%s/espana/%s%s' % (tipo, pn.lower(), '?page=%d' % page if page > 1 else ''))
                M = d.get('result') or []
                tot = d.get('total') or 0
                nuevos = 0
                for x in M:
                    a, op, ad, f = (x.get(k) or {} for k in ('_assetInfo', '_operation', '_address', '_features'))
                    cod = a.get('propertyCode')
                    p = num(op.get('_price'))
                    if not cod or cod in seen:
                        continue
                    seen.add(cod)
                    nuevos += 1
                    if not p or 'catalu' not in str((ad.get('_regionId') or {}).get('name')).lower() or op.get('subType') != 'reo':
                        continue
                    lng, lat = ((x.get('_location') or {}).get('coordinates') or [None, None])[:2]
                    lat, lng = num(lat), num(lng)
                    ll = [round(lat, 5), round(lng, 5)] if lat and lng and 40 < lat < 43.5 and 0 < lng < 3.5 else None
                    mun = ad.get('town') or (ad.get('_cityId') or {}).get('name')
                    z = match_zona(mun, None, ll)
                    txt = next((q.get('value') for q in (x.get('_presentation') or {}).get('descriptions') or [] if q.get('language') == 'spanish'), '')
                    sit, pro, esp = hip_situacion(x, txt)
                    p0 = num(op.get('_prevPrice')) or 0
                    ft = f.get('featuresType') or ''
                    sub = 'Ático' if f.get('featuresPenthouse') else 'Dúplex' if f.get('featuresDuplex') else HIP_SUB.get(ft, '')
                    if ft not in HIP_SUB:
                        HIP_RAROS[ft] += 1
                    out.append(rec(
                        id='hi-%s' % slug(cod), b='hi', t=t, s=sub, mun=title(mun), pr=pn, z=z['id'] if z else None,
                        dir=title(' '.join(w for w in (ad.get('streetType'), ad.get('streetName')) if w)), ll=ll,
                        p=round(p), p0=round(p0) if p0 > p * 1.01 else None,
                        m2=round(num(f.get('featuresAreaConstructed')) or num(f.get('featuresAreaUsable')) or 0) or None,
                        hab=f.get('featuresBedroomNumber'), ban=f.get('featuresBathroomNumber'), sit=sit, pro=pro, esp=esp,
                        ref=f.get('featuresConservation') in ('toRestore', 'toReform', 'bad'),
                        sa='sareb' in str(a.get('propertySchema')).lower(),
                        ext=[e for k, e in HIP_EXT if f.get(k)], ce=(f.get('featuresEnergyCertificateRating') or '').strip().upper()[:1] or None,
                        img=[i['url'] for i in a.get('images') or [] if i.get('url')][:4],
                        url='https://realestate.hipoges.com/es/detail/%s' % cod))
                    n += 1
                if not M or not nuevos or page * 20 >= tot or page > 80:
                    break
                page += 1
            print('Hipoges', tipo, pn, n, 'de', tot, file=sys.stderr, flush=True)
    if HIP_RAROS:
        print('Hipoges, tipos sin nombre:', dict(HIP_RAROS), file=sys.stderr)
    return out


HIP_RAROS = collections.Counter()
HIP_EXT = [('featuresLiftAvailable', 'Ascensor'), ('featuresParkingAvailable', 'Plaza de garaje'), ('featuresStorage', 'Trastero'), ('featuresTerrace', 'Terraza'),
           ('featuresConditionedAir', 'Aire acondicionado'), ('featuresHeating', 'Calefacción'), ('featuresGarden', 'Jardín'), ('featuresPool', 'Piscina')]


FUENTES = [('Solvia', 'so', solvia), ('Aliseda', 'al', aliseda), ('Altamira', 'at', altamira), ('Hipoges', 'hi', hipoges)]


def guardar(d):
    n = datos.guardar(d)
    print('total', len(d['pisos']), 'bytes', n, d['fuentes'], file=sys.stderr)


def saca_fotos(L):
    """Separa las direcciones de las fotos, que van a fotos_src.json."""
    imgs = {}
    for r in L:
        ex = list(dict.fromkeys(r.pop('ext', None) or []))
        if ex:
            r['ext'] = ex
        i = r.pop('img', None)
        if i:
            imgs[r['id']] = i
    return imgs


def main():
    fs = os.path.join(HERE, 'fotos_src.json')
    now = datetime.now(timezone(timedelta(hours=1))).strftime('%Y-%m-%dT%H:%M')
    if '--repasar' in sys.argv or '--hipoges' in sys.argv:   # trabaja sobre el bancos.json que ya hay
        d = datos.cargar()
        if '--hipoges' in sys.argv:
            L = hipoges()
            if not L:
                sys.exit('Hipoges no ha dado ningún inmueble: no se cambia nada')
            imgs = {k: v for k, v in (json.load(open(fs)) if os.path.exists(fs) else {}).items() if not k.startswith('hi-')}
            imgs.update(saca_fotos(L))
            json.dump(imgs, open(fs, 'w'), separators=(',', ':'))
            d['pisos'] = [x for x in d['pisos'] if x['b'] != 'hi'] + L
            d['fuentes']['Hipoges'] = len(L)
            d['actualizado'] = now
        d['pisos'] = repasar(d['pisos'])
        d['fuentes'].update({k: sum(x['b'] == b for x in d['pisos']) for k, b, _ in FUENTES if d['fuentes'].get(k) is not None})
        guardar(d)
        return
    allr, fuentes = [], {}
    for name, b, fn in FUENTES:
        try:
            r = fn()
            allr += r
            fuentes[name] = len(r)
        except Exception as e:  # una fuente caída no debe tumbar las demás
            print('ERROR', name, e, file=sys.stderr)
            fuentes[name] = None
    allr = repasar(allr)
    for name, b, _ in FUENTES:
        if fuentes[name] is not None:
            fuentes[name] = sum(x['b'] == b for x in allr)
    imgs = saca_fotos(allr)
    if os.path.exists(os.path.join(HERE, 'bancos.json')):   # las agencias las lee build_mercado.py: aquí se conservan
        propios, d = {b for _, b, _ in FUENTES}, datos.cargar()
        otros = [x for x in d['pisos'] if x['b'] not in propios]
        fuentes = {**{k: v for k, v in d['fuentes'].items() if k not in fuentes}, **fuentes}
        viejas = json.load(open(fs)) if os.path.exists(fs) else {}
        imgs.update({x['id']: viejas[x['id']] for x in otros if x['id'] in viejas})
        allr += otros
    json.dump(imgs, open(fs, 'w'), separators=(',', ':'))
    guardar({'actualizado': now, 'fuentes': fuentes, 'pisos': allr})


if __name__ == '__main__':
    main()
