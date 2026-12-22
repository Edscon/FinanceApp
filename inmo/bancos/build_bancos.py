"""Genera bancos.json: pisos, garajes, trasteros y locales de bancos en venta en Catalunya.

Fuentes: Solvia (Sabadell, Haya, BBVA, Cajamar, Unicaja, Ibercaja), Aliseda (Blackstone, antigua
Catalunya Caixa y Banco Popular) y Altamira (doValue, antigua cartera de Santander).
Uso: python3 -I build_bancos.py
Lee zonas.json (precios medios por municipio y distrito) y mapa.json (distritos de Barcelona).
"""
import json, os, re, sys, time, unicodedata, urllib.request, urllib.error
from datetime import datetime, timezone, timedelta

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
         'rieralbigues': 'biguesriellsfai', 'mafet': 'agramunt', 'plamanlleu': 'aiguamurcia'}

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
DIST = json.load(open(os.path.join(HERE, 'mapa.json'), encoding='utf-8'))['dist']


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
                out.append(rec(
                    id='al-%s' % x.get('id'), b='al', t=t, s=ALI_SUB.get(x.get('FkSubtipo'), ''), mun=title(ad.get('Ciudad')), pr=pn,
                    z=z['id'] if z else None, dir=via, cp=cp, ll=ll,
                    p=round(p), p0=round(p0) if p0 > p * 1.01 else None,
                    m2=round(num(x.get('ConstructedArea')) or num(x.get('SuperficieTotal')) or num(x.get('UsableArea')) or 0) or None,
                    hab=x.get('Bedrooms'), ban=x.get('Bathrooms'),
                    sit=sit, pro=bool(x.get('Proindiviso')),
                    nue=bool(x.get('Estrenar')) or (x.get('redComercial') or '') == 'Obra nueva',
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


def main():
    allr, fuentes = [], {}
    for name, fn in [('Solvia', solvia), ('Aliseda', aliseda), ('Altamira', altamira)]:
        try:
            r = fn()
            allr += r
            fuentes[name] = len(r)
        except Exception as e:  # una fuente caída no debe tumbar las demás
            print('ERROR', name, e, file=sys.stderr)
            fuentes[name] = None
    now = datetime.now(timezone(timedelta(hours=1))).strftime('%Y-%m-%dT%H:%M')
    imgs = {}
    for r in allr:
        ex = list(dict.fromkeys(r.pop('ext', None) or []))
        if ex:
            r['ext'] = ex
        i = r.pop('img', None)
        if i:
            imgs[r['id']] = i
    json.dump(imgs, open(os.path.join(HERE, 'fotos_src.json'), 'w'), separators=(',', ':'))
    out = {'actualizado': now, 'fuentes': fuentes, 'pisos': allr}
    s = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(HERE, 'bancos.json'), 'w', encoding='utf-8').write(s)
    print('total', len(allr), 'bytes', len(s), fuentes, file=sys.stderr)


if __name__ == '__main__':
    main()
