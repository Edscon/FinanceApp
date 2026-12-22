"""Escribe agencias.json: las viviendas del mercado normal (agencias) en venta en Catalunya.

Fuentes: Housfy y RE/MAX. Son las que dejan leer sus anuncios (robots.txt) y guardarlos para uso privado
(condiciones de uso). Idealista, Fotocasa, Habitaclia, pisos.com, Yaencontre, Indomio, Tecnocasa, donpiso, Redpiso,
Engel & Völkers y Century 21 no lo permiten o lo bloquean, y no se leen. Solo se guardan datos del anuncio
(precio, medidas, zona, situación) y el enlace: ni la descripción ni los datos de los agentes.

Uso: python3 build_mercado.py     lee los anuncios nuevos y rehace los de estas fuentes, sin tocar los de bancos
Las fichas leídas se guardan en .mercado/ para no volver a pedirlas (7 días; las retiradas, 30).
Después: python3 barrios.py --asignar y python3 fotos_bancos.py.
"""
import collections, hashlib, html, json, math, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone, timedelta

import datos
from build_bancos import ZONAS, HERE, UA, guardar, match_zona, num, rec, repasar, saca_fotos, strip_acc, title

CACHE = os.path.join(HERE, '.mercado')
EXACTO = os.path.join(CACHE, 'exacto.json')   # coordenadas sin redondear, solo para situar el barrio
DIA = 86400


class SinRedir(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):
        return None


ABRE = urllib.request.build_opener(SinRedir)


def baja(url, seg=60):
    """Texto de la página; '' si el anuncio ya no está (redirección o 404); None si no responde."""
    for k in range(3):
        try:
            time.sleep(0.3)
            r = urllib.request.Request(urllib.parse.quote(url, safe=":/%?=&#+,;@'()!*~"), headers={'User-Agent': UA, 'Accept-Language': 'es-ES,es;q=0.9'})
            with ABRE.open(r, timeout=seg) as f:
                return f.read().decode('utf-8', 'replace')
        except urllib.error.HTTPError as e:
            if e.code in (301, 302, 404, 410):
                return ''
            if e.code in (403, 429):
                return None
        except (urllib.error.URLError, TimeoutError, OSError):
            pass
        time.sleep(5 * (k + 1))
    return None


def fich(url):
    return os.path.join(CACHE, hashlib.md5(url.encode()).hexdigest()[:16] + '.json')


def ficha(url, saca):
    f = fich(url)
    if os.path.exists(f):
        d = json.load(open(f, encoding='utf-8'))
        if time.time() - os.path.getmtime(f) < (7 if d else 30) * DIA:
            return d
    s = baja(url)
    if s is None:
        return None
    d = saca(s) if s else {}
    json.dump(d or {}, open(f, 'w', encoding='utf-8'), ensure_ascii=False)
    return d


def lee(urls, saca, n, nombre):
    os.makedirs(CACHE, exist_ok=True)
    with ThreadPoolExecutor(n) as ex:
        R = list(ex.map(lambda u: ficha(u, saca), urls))
    print(nombre, len(urls), 'anuncios |', sum(bool(r) for r in R), 'en venta |', sum(r == {} for r in R), 'retirados |',
          sum(r is None for r in R), 'sin respuesta', file=sys.stderr)
    return [(u, r) for u, r in zip(urls, R) if r]


# ---------- situación según el texto ----------
def llano(t):
    return re.sub(r'\s+', ' ', strip_acc(html.unescape(re.sub(r'<[^>]+>|\\r|\\n', ' ', t or ''))).lower())


MES = {m: i + 1 for i, m in enumerate('enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split())}


def situacion(txt):
    """Situación según el anuncio: sit, ra (alquiler €/mes), rf (fin del contrato), pro (solo una parte) y ref (a reformar)."""
    t = llano(txt)
    d = {'pro': bool(re.search(r'proindiviso|mitad indivisa|parte indivisa|cuota indivisa|nuda propiedad', t))}
    d['ref'] = bool(re.search(r'(?:para|a|por) (?:reformar|rehabilitar)|reforma a tu gusto|ideal para actualizar|oportunidad para actualizar|(?:necesita|requiere|precisa)(?: de)?(?: una)? (?:reforma|rehabilit)|(?:reforma|rehabilitacion) integral(?! (?:realizada|reciente|hecha|en (?:19|20)|de (?:19|20)|terminada|finalizada))', t)
                    and not re.search(r'(?:tras|con|sometid[oa] a|por su|recien|despues de) (?:una )?reforma integral|(?:totalmente|completamente|recien) reformad|reformad[oa] (?:integralmente|completamente|totalmente|recientemente|en (?:19|20))', t))
    # lo que no es una vivienda corriente (local, casa sin terminar, caseta en una finca), sin cédula y sin ascensor
    if re.search(r'planta baja industrial|correspondientes al local|(?:vivienda|piso|casa) de \d+ ?m[²2]? y (?:un )?local', t):
        d['us'] = 'mixto'
    elif re.search(r'\bes un local\b|local con permiso|\bcomo local\b|convertir(?:lo|se)? en (?:una )?vivienda|cambio de uso|\bvende\W+(?:este |un )?(?:\w+ )?local\b', t) \
            and not re.search(r'(?:debajo|aparte|ademas|por separado|misma finca)[^.]{0,60}\blocal\b', t):
        d['us'] = 'local'
    elif not re.search(r'obra nueva(?! el iva)', t) and re.search(r'(?:actualmente|todavia|aun) en construccion|obra parada|a medio construir|(?:casa|vivienda|chalet|obra|proyecto)(?: \w+)? (?:por|sin) (?:terminar|acabar)', t):
        d['us'] = 'obra'
    elif re.search(r'finca (?:plana|rustica)|\bolivos\b|suelo rustico|terreno rustico', t):
        d['us'] = 'rus'   # solo cuenta si la casa es pequeña (ver anuncio)
    d['cd'] = 2 if re.search(r'cedula[^.]{0,25}(?:en tramite|pendiente)', t) else 1 if re.search(r'(?:\bsin|\bno (?:dispone|tiene|cuenta)[^.]{0,25}) cedula|cedula[^.]{0,25}caducad', t) else 0
    d['nas'] = bool(re.search(r'\bsin ascensor|no (?:tiene|dispone de|hay) ascensor', t))
    antigua = re.search(r'renta antigua|contrato (?:de alquiler )?(?:indefinido|vitalicio)', t)
    if antigua or re.search(r'(?:actualmente|encuentra|esta|inmueble|vivienda|piso|casa|barcelona,?|unidades actualmente) (?:se encuentra |esta |actualmente )?(?:alquilad[oa]s?|arrendad[oa]s?)\b|^\W*alquilad[oa]\b|(?:con|tiene|hay) inquilin|inquilinos? (?:con|buen)|contrato de (?:alquiler|arrendamiento) (?:vigente|en vigor)', t):
        d['sit'] = 'alq'
        m = re.search(r'(?:renta|alquiler|alquilad[oa]|arrendad[oa]|mensualidad|rentabilidad)[^.€]{0,60}?(?<![\d.,])(\d{3,4}|\d\.\d{3})(?:,\d\d?)?\s*(?:€|euros?)(?:\s*(?:/|al |por )?\s*mes| mensual)?', t)
        if m and not re.search(r'edificio (?:en venta|con \d)|\d (?:unidades|viviendas) ', t):
            d['ra'] = int(m[1].replace('.', ''))
        F = ['%s-%02d' % (y, MES[k]) for k, y in re.findall(r'hasta (?:el )?(?:\d{1,2} de )?(%s) (?:de |del )?(?:ano )?(20[2-9]\d)' % '|'.join(MES), t)]
        F += ['%s-%02d' % (y, int(k)) for k, y in re.findall(r'hasta (?:el )?\d{1,2}[/-](0?[1-9]|1[0-2])[/-](20[2-9]\d)', t)]
        d['rf'] = '2099-12' if antigua else max(F) if F else None
    elif re.search(r'(?:vivienda|piso|casa|inmueble|propiedad|encuentra|esta) (?:se encuentra |esta )?(?:actualmente )?(?:ocupad[oa](?! por (?:su|el|la) propiet)|okupad)|ocupad[oa] (?:ilegal|por terceros|sin titulo)|sin posesion', t):
        d['sit'] = 'ocu'
    return {k: v for k, v in d.items() if v}


# ---------- Housfy ----------
HF_T = {'piso': ('viv', 'Piso'), 'casa': ('viv', 'Casa'), 'atico': ('viv', 'Ático'), 'duplex': ('viv', 'Dúplex'), 'bajo': ('viv', 'Planta baja'),
        'estudio': ('viv', 'Estudio'), 'local': ('loc', 'Local'), 'garaje': ('gar', 'Garaje'), 'trastero': ('tra', 'Trastero')}
HF_EXT = [('hasElevator', 'Ascensor'), ('hasGarage', 'Plaza de garaje'), ('hasStorage', 'Trastero'), ('hasTerrace', 'Terraza'), ('hasBalcony', 'Balcón'),
          ('hasAirConditioning', 'Aire acondicionado'), ('hasHeating', 'Calefacción'), ('hasPrivateGarden', 'Jardín'), ('hasSwimmingPool', 'Piscina')]


def hf_saca(s):
    i = s.find('"propProperty":')
    if i < 0:
        return {}
    o, _ = json.JSONDecoder().raw_decode(s[i + 15:])
    a, f, sp, pr = (o.get(k) or {} for k in ('address', 'features', 'specifications', 'prices'))
    if 'Cataluña' not in ((a.get('location') or {}).get('pathName') or '') or o.get('operationTypeCode') != 'sale' or o.get('isSold') or not o.get('shouldShow'):
        return {}
    eur = lambda k: ((pr.get(k) or {}).get('amount') or 0) / 100
    x = situacion(o.get('description'))
    if f.get('occupancy') == 'rented':
        x.setdefault('sit', 'alq')
    x['ref'] = x.get('ref') or f.get('isReformTotalRequired')
    F = sorted(o.get('photos') or [], key=lambda p: (not p.get('isMain'), p.get('position') or 99))
    return rec(id=o['id'], tipo=o.get('typeCode'), mun=((a['location'].get('city') or {}).get('name')), prov=((a['location'].get('state') or {}).get('name')),
               cp=a.get('postalCode'), calle=a.get('streetName') if a.get('propertyAddressVisibilityTypeId') != 3 else None,
               ver=a.get('propertyAddressVisibilityTypeId'), la=a.get('latitude'), ln=a.get('longitude'),
               p=eur('price'), p0=eur('firstInitialPrice'), m2=sp.get('sizeBuilt') or sp.get('size'), hab=f.get('numberOfBedrooms'), ban=f.get('numberOfBathrooms'),
               ce=sp.get('energyRating'), ac=sp.get('constructionYear'), pu=(o.get('publishedDate') or '')[:10], res=o.get('isReserved'),
               vpo=f.get('isStateSubsidized'), **x,
               ext=[e for k, e in HF_EXT if f.get(k)], img=[p['url'] for p in F if p.get('url')][:12])


def housfy():
    M = re.findall(r'<loc>([^<]*)', baja('https://housfy.com/sitemap/prod/sitemap/es/sitemaps/properties.xml') or '')
    U = sorted({u for u in M if '/venta-' in u and '/p/madrid/' not in u})
    out = []
    for u, d in lee(U, hf_saca, 3, 'Housfy'):
        t = HF_T.get(d.get('tipo'))
        if t and not d.get('res'):
            out.append(anuncio('hf', d, u, *t))
    return out


# ---------- RE/MAX ----------
RM_T = {'piso': ('viv', 'Piso'), 'atico': ('viv', 'Ático'), 'casa': ('viv', 'Casa'), 'casa-individual': ('viv', 'Casa'), 'casa-rural': ('viv', 'Casa rural'),
        'chalet-adosado': ('viv', 'Casa adosada'), 'chalet-individual': ('viv', 'Chalet'), 'chalet-pareado': ('viv', 'Chalet pareado'), 'duplex': ('viv', 'Dúplex'),
        'estudio': ('viv', 'Estudio'), 'local-comercial': ('loc', 'Local'), 'oficina': ('loc', 'Oficina'), 'garaje': ('gar', 'Garaje'), 'trastero': ('tra', 'Trastero')}
RM_PR = {'barcelona', 'girona', 'tarragona', 'lleida'}
RM_EXT = [('ascensor', 'Ascensor'), ('parking', 'Plaza de garaje'), ('garaje', 'Plaza de garaje'), ('almacen', 'Trastero'), ('trastero', 'Trastero'), ('terraza', 'Terraza'),
          ('balcon', 'Balcón'), ('aire acondicionado', 'Aire acondicionado'), ('calefaccion', 'Calefacción'), ('jardin', 'Jardín'), ('piscina', 'Piscina')]


def rm_saca(s):
    ll = re.search(r'lat: ?(4\d\.\d+)[\s\S]{0,40}?lng: ?(-?\d\.\d+)', s)
    t = re.sub(r'(?s)<(script|style|svg).*?</\1>', '', s)
    t = re.sub(r'(\| ?)+', '|', re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '|', t)))).replace(' m|2', ' m²')
    i = t.rfind('|Detalles|')
    if i < 0 or not re.search(r'\|Precio: ', t):
        return {}
    det = t[i + 10:t.find('|Ubicación|', i)].split('|')
    val = lambda k: next((x.split(':', 1)[1].strip() for x in det if x.lower().startswith(k)), '')
    n = lambda k: num(re.sub(r'[^\d,]', '', val(k).replace(' m²', '')).replace(',', '.'))
    j = t.rfind('|Descripción|', 0, i)
    desc = t[j + 13:i] if j >= 0 else ''
    x = [strip_acc(e).lower() for e in det if ':' not in e]
    img = re.findall(r'https://fotos15\.apinmo\.com/\d+/\d+/\d+-\d+\.jpg', s)
    m = re.search(r'"image": "https://fotos15\.apinmo\.com/(\d+/\d+)/', s)   # las demás fotos son de otros anuncios
    img = [u for u in dict.fromkeys(img) if m and '/%s/' % m[1] in u]
    loc = re.search(r'"addressLocality": ?"([^"]+)"', s)
    return rec(mun=html.unescape(loc[1]) if loc else None, la=float(ll[1]) if ll else None, ln=float(ll[2]) if ll else None,
               p=n('precio'), m2=n('superficie construida'), hab=n('habitaciones'), ban=n('ba'), ce=val('certificaci')[:1], **situacion(desc),
               ext=[b for a, b in RM_EXT if any(a in e for e in x)], img=img[:12])


def remax():
    G = re.findall(r'<loc>([^<]*)', baja('https://www.remax.es/sitemap-general.xml') or '')
    U = set()
    for g in G:
        m = re.search(r'sitemap-fichas-v-([a-z-]+)\.xml', g)
        if m and m[1] in RM_T:
            U |= {u for u in re.findall(r'<loc>([^<]*)', baja(g) or '') if len(u.split('/')) > 8 and u.split('/')[6] in RM_PR}
    out = []
    for u, d in lee(sorted(U), rm_saca, 2, 'RE/MAX'):
        q = u.strip('/').split('/')
        d.update(id=q[-1], prov=q[6].capitalize())
        d.setdefault('mun', q[7].replace('-', ' '))
        out.append(anuncio('re', d, u, *RM_T[q[5]]))
    return out


# ---------- formato común ----------
_MAPA = []


def contorno(s):
    """Descodifica un contorno de barrios_mapa.json (diferencias en base 64, 5 decimales; igual que linea() en index.html)."""
    P, v, r, k = [], [0, 0], 0, 0
    i = 0
    for ch in s:
        c = ord(ch) - 63
        r |= (c & 31) << k
        k += 5
        if c < 32:
            v[i] += ~(r >> 1) if r & 1 else r >> 1
            i, r, k = 1 - i, 0, 0
            if i == 0:
                P.append((v[0] / 1e5, v[1] / 1e5))
    return P


def zona_punto(ll):
    """Municipio o distrito por el contorno de su sección censal: hay anuncios que dan el nombre de un núcleo (Miami Platja, Rupit)."""
    if not _MAPA:
        B = json.load(open(os.path.join(HERE, 'barrios.json'), encoding='utf-8'))
        for s, g in zip(B['sec'], json.load(open(os.path.join(HERE, 'barrios_mapa.json')))):
            _MAPA.append((B['zonas'][s[1]] if s[1] >= 0 else None, [contorno(t) for t in g]))
    la, ln = ll
    for z, G in _MAPA:
        for P in G:
            dentro = False
            for (a, b), (c, d) in zip(P, P[1:] + P[:1]):
                if (a > la) != (c > la) and ln < (d - b) * (la - a) / (c - a) + b:
                    dentro = not dentro
            if dentro:
                return next((q for q in ZONAS if q['id'] == z), None)
    return None


def anuncio(b, d, url, t, s):
    ll = [d['la'], d['ln']] if d.get('la') and d.get('ln') and 40.4 < d['la'] < 42.9 and 0.1 < d['ln'] < 3.4 else None
    m2 = num(d.get('m2'))
    p, p0 = num(d.get('p')), num(d.get('p0')) or 0
    calle = re.sub(r'(?i)[ ,]+(?:n[ºo°.]? ?)?\d+\w?$', '', d.get('calle') or '')
    z = match_zona(d.get('mun'), d.get('cp'), ll) or (zona_punto(ll) if ll else None)
    if t == 'viv' and (m2 or 0) > 1500:   # es la parcela, no la casa
        if p and p / m2 < 150:   # y a ese precio, un terreno anunciado como casa
            return None
        m2 = None
    ext = [e for e in d.get('ext') or [] if not (d.get('nas') and e == 'Ascensor')] + (['Sin ascensor'] if d.get('nas') and t == 'viv' else [])
    return p and rec(id='%s-%s' % (b, re.sub(r'[^a-z0-9]+', '-', str(d['id']).lower()).strip('-')), b=b, t=t, s=s, mun=title(d.get('mun')), pr=d.get('prov'),
                     z=z['id'] if z else None, dir=title(calle), cp=d.get('cp'), ll=[round(v, 5) for v in ll] if ll else None, _red=d.get('ver') in (2, 3),
                     p=round(p), p0=round(p0) if p0 > p * 1.005 else None, m2=round(m2) if m2 and m2 > 8 else None,
                     hab=int(num(d.get('hab')) or 0), ban=int(num(d.get('ban')) or 0), sit=d.get('sit'), vp=bool(d.get('vpo')) and p < 350000,   # por encima es un error del anuncio
                      ra=d.get('ra'), rf=d.get('rf'),
                     pro=d.get('pro'), ref=d.get('ref'), ce=d['ce'].upper() if re.fullmatch('[A-Ga-g]', d.get('ce') or '') else None,
                     ac=d.get('ac') if 1800 < (d.get('ac') or 0) < 2030 else None, pu=d.get('pu'), ext=ext,
                     us=d.get('us') if t == 'viv' and (d.get('us') != 'rus' or (m2 or 999) < 60) else None, cd=d.get('cd') if t == 'viv' else None, img=d.get('img'), url=url)


def dist(a, b):
    return math.hypot((a[1] - b[1]) * 83000, (a[0] - b[0]) * 111000)


def sin_repetir(L, ya):
    """Quita el mismo piso anunciado dos veces: mismo tipo, precio y habitaciones, medida parecida y a menos de 250 m."""
    K, out, n = collections.defaultdict(list), [], 0
    for x in ya:
        K[(x['t'], x['p'])].append(x)
    for x in L:
        igual = [y for y in K[(x['t'], x['p'])] if x.get('ll') and y.get('ll') and dist(x['ll'], y['ll']) < 250 and x.get('hab') == y.get('hab')
                 and abs((x.get('m2') or 0) - (y.get('m2') or 0)) <= 6]
        if igual:
            n += 1
            continue
        K[(x['t'], x['p'])].append(x)
        out.append(x)
    print('repetidos', n, file=sys.stderr)
    return out


FUENTES = [('Housfy', 'hf', housfy), ('RE/MAX', 're', remax)]


def main():
    fs = os.path.join(HERE, 'fotos_src.json')
    d = datos.cargar()
    imgs = json.load(open(fs)) if os.path.exists(fs) else {}
    for name, b, fn in FUENTES:
        try:
            L = [x for x in fn() if x]
        except Exception as e:   # una fuente caída no debe tumbar la otra
            print('ERROR', name, repr(e)[:300], file=sys.stderr)
            L = []
        if not L:
            print('ERROR', name, 'no ha dado ningún anuncio: se dejan los que había', file=sys.stderr)
            continue
        resto = [x for x in d['pisos'] if x['b'] != b]
        L = repasar(sin_repetir(L, resto))
        ex = json.load(open(EXACTO)) if os.path.exists(EXACTO) else {}
        for x in L:   # el anunciante no da el número: se guarda redondeado a unos 100 m
            if x.pop('_red', None) and x.get('ll') and not x.get('la'):
                ex[x['id']] = x['ll']
                x['ll'] = [round(v, 3) for v in x['ll']]
        json.dump(ex, open(EXACTO, 'w'), separators=(',', ':'))
        imgs = {k: v for k, v in imgs.items() if k[:2] != b}
        imgs.update(saca_fotos(L))
        d['pisos'] = resto + L
        d['fuentes'][name] = len(L)
    d['actualizado'] = datetime.now(timezone(timedelta(hours=1))).strftime('%Y-%m-%dT%H:%M')
    json.dump(imgs, open(fs, 'w'), separators=(',', ':'))
    guardar(d)


if __name__ == '__main__':
    main()
