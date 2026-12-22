"""Lee las fichas públicas de Solvia y completa lo que el listado no dice: ocupación, renta del contrato,
venta de solo una parte, vivienda protegida, lotes y posición aproximada según la referencia catastral.

robots.txt de www.solvia.es permite /es/propiedades/ y no permite /api/ ni /ajax/. Este programa solo usa las fichas.

  python3 solvia_fichas.py --leer      lee las fichas (una copia queda en .solvia/) y las aplica
  python3 solvia_fichas.py --aplicar   aplica las copias ya leídas
  --calles segmentos.parquet   acerca cada punto a su calle (el archivo que baja calles.py)
Necesita pyproj, pyarrow y shapely. Después: barrios.py --asignar (barrio de cada inmueble).
"""
import collections, concurrent.futures as cf, difflib, gzip, json, os, re, sys, time, urllib.request
import build_mercado, datos
from build_bancos import ZI, calle_norm, dist_municipio, strip_acc, UA

DIR = os.path.join(datos.HERE, '.solvia')
_f = lambda i: os.path.join(DIR, i + '.json')


# ---------- lectura ----------
def ficha(x):
    """'ok', 'sin' (el anuncio ya no está) o el error."""
    for _ in range(2):
        try:
            r = urllib.request.Request(x['url'], headers={'User-Agent': UA, 'Accept-Encoding': 'gzip'})
            with urllib.request.urlopen(r, timeout=40) as q:
                b = q.read()
                b = gzip.decompress(b) if q.headers.get('Content-Encoding') == 'gzip' else b
            s = re.search(r'id="ng-state"[^>]*>([\s\S]*?)</script>', b.decode('utf8', 'replace'))[1]
            for a, c in (('&q;', '"'), ('&s;', "'"), ('&l;', '<'), ('&g;', '>'), ('&a;', '&')):
                s = s.replace(a, c)
            d = json.loads(s)
            if not d.get('propertyBasicDetail'):
                if not d.get('errorResponse'):
                    raise ValueError('página sin datos')
                json.dump({'sin': 1}, open(_f(x['id']), 'w'))
                return 'sin'
            d = d['propertyBasicDetail']
            c = d.get('caracteristicas') or {}
            json.dump({'t': d.get('textoDescripcion'), 'esp': d.get('enSituacionEspecial'), 'rc': c.get('refCatastral'), 'vpo': c.get('vpo'),
                       'p': d.get('precio'), 'm2': d.get('m2')}, open(_f(x['id']), 'w', encoding='utf-8'), ensure_ascii=False)
            return 'ok'
        except Exception as e:
            err = repr(e)[:80]
            time.sleep(3)
    return err


def leer(P, dias=1):
    os.makedirs(DIR, exist_ok=True)
    P = [x for x in P if not os.path.exists(_f(x['id'])) or time.time() - os.path.getmtime(_f(x['id'])) > dias * 86400]
    n = collections.Counter()
    with cf.ThreadPoolExecutor(5) as e:
        for i, r in enumerate(e.map(ficha, P), 1):
            n[r] += 1
            if i % 200 == 0:
                print(i, 'de', len(P), dict(n), file=sys.stderr, flush=True)
    print('leídas', dict(n), file=sys.stderr)


# ---------- texto del anuncio ----------
SIN_VISITA = r'estado ocupacional'


def situacion(txt):
    """sit, ra (renta €/mes), rf (fin del contrato), pro (solo una parte), lo (lote), ref, cd y us según el texto de Solvia."""
    t = re.sub(r'\s+', ' ', strip_acc((txt or '').lower()))
    d = {}
    if re.search(r'(?:se (?:vende|comercializa)|a la venta|somos propietarios|(?<!cuota de )participacion|propiedad compartida)[^.]{0,60}?\b(?!100 ?%)\d{1,2}(?:[.,]\d+)? ?%'
                 r'|en proindiviso|proindiviso:|(?:regimen de|% de) proindiviso|\b(?:un|una|de la) mitad indivisa|participacion indivisa|en copropiedad|^\W*copropiedad|del usufructo|usufructuario|nuda propiedad', t):
        d['pro'] = True
    g = build_mercado.situacion(txt)
    d['ref'] = g.get('ref') or bool(re.search(r'estado ruinoso|en ruinas|realiza\w* (?:un )?derribo', t))
    d['cd'] = g.get('cd')
    if re.search(r'(?<!registralmente )en construccion\b|\d ?% de construccion|obras paralizadas', t):
        d['us'] = 'obra'
    elif 'local en bruto' in t:
        d['us'] = 'local'
    if re.search(r'\blote formado|\bconjunto de (?:inmuebles|pisos|viviendas)|se comercializan \d+ ', t):
        d['lo'] = True
    if re.search(r'renta mensual actual|\balquilad[oa]\b(?! por temporada)|el arrendatario se encuentra', t):
        d['sit'] = 'alq'
        m = re.search(r'renta mensual actual[^.]{0,40}? es de (\d[\d.]*(?:,\d+)?)', t)
        if m:
            v = m[1].rstrip('.')
            v = v.replace('.', '').replace(',', '.') if ',' in v or re.fullmatch(r'\d\.\d{3}', v) else v
            if 10 <= float(v) < 10000:
                d['ra'] = round(float(v))
        f = re.search(r'vencimiento del contrato (?:el )?\d{1,2}[/-](\d{1,2})[/-](20\d\d|21\d\d)', t)
        d['rf'] = '2099-12' if 'renta antigua' in t else '%s-%02d' % (f[2], int(f[1])) if f else None
    elif re.search(r'(?:se encuentra|esta) ocupad[oa]\b', t):
        d['sit'] = 'ocu'
    elif re.search(SIN_VISITA, t):   # dice que hay alguien, pero no con qué derecho
        d['sit'] = 'den'
    return {k: v for k, v in d.items() if v}


# ---------- posición ----------
_T = None


def posicion(rc):
    """Centro aproximado (unos 100 m) de la manzana de una referencia catastral urbana, sin consultar el Catastro.
    4866308DG8446F: hoja DG 8-4-4-6 = 484 km este y 4646 km norte; manzana 48-66 = hectómetros 8 y 6.
    Las manzanas se numeraron en ED50: para pasar a ETRS89 se restan 93 y 204 m."""
    global _T
    m = re.fullmatch(r'(\d)(\d)(\d)(\d)\d\d\d([A-F])([D-H])(\d)(\d)(\d)(\d)[A-Z]\d{4}[A-Z]{2}', rc or '')
    if not m:
        return None
    if not _T:
        from pyproj import Transformer
        _T = Transformer.from_crs(25831, 4326, always_xy=True).transform
    a, b, c, d, L, M, X, Y, x, y = m.groups()
    de, dn = (int(a) - int(x) + 5) % 10 - 5, (int(c) - int(y) + 5) % 10 - 5
    if abs(de) > 1 or abs(dn) > 1:
        return None
    e = ('ABCDEF'.index(L) + 1) * 100 + int(X) * 10 + int(x) + de + int(b) / 10 + .05
    n = 4300 + 'DEFGH'.index(M) * 100 + int(Y) * 10 + int(y) + dn + int(d) / 10 + .05
    o, l = _T(e * 1000 - 93, n * 1000 - 204)
    return [round(l, 5), round(o, 5)]


def metros(a, b):
    return round((((a[0] - b[0]) * 111000) ** 2 + ((a[1] - b[1]) * 83000) ** 2) ** .5)


class Calles:
    """Tramos de calle de Overture (el mismo archivo que usa calles.py), para acercar el punto de la manzana a su calle."""
    def __init__(self, src):
        import pyarrow.compute as pc, pyarrow.parquet as pq, shapely
        t = pq.read_table(src, columns=['geometry', 'subtype', 'names'])
        t = t.filter(pc.equal(t['subtype'], 'road'))
        nom = pc.struct_field(t['names'], 'primary')
        t, nom = t.filter(pc.is_valid(nom)), pc.drop_null(nom)
        self.g, self.nom, self.sh = shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False)), nom.to_pylist(), shapely
        self.arbol, self.norm = shapely.STRtree(self.g), {}

    def misma(self, n, q):
        if n not in self.norm:
            self.norm[n] = calle_norm(n)[1]
        k = self.norm[n]
        return k and (k == q or k.replace(' ', '') == q.replace(' ', '') or (len(q) > 5 and (set(q.split()) < set(k.split()) or set(k.split()) < set(q.split()) and len(k) > 5))
                      or difflib.SequenceMatcher(None, k, q).ratio() >= .88)

    def acerca(self, ll, dire, radio=200, dentro=12):
        """Punto de la calle más cercano a la manzana, metido unos metros hacia ella. None si la calle no pasa cerca."""
        q, sh = calle_norm(dire or '')[1], self.sh
        if len(q) < 3:
            return None
        # en metros alrededor del punto
        p = sh.Point(ll[1], ll[0])
        I = [i for i in self.arbol.query(p.buffer(radio / 80000)) if self.misma(self.nom[i], q)]
        if not I:
            return None
        L = sh.transform(self.g[I], lambda c: (c - [ll[1], ll[0]]) * [83000, 111000])
        d = sh.distance(L, sh.Point(0, 0))
        k = int(d.argmin())
        if d[k] > radio:
            return None
        c = sh.line_interpolate_point(L[k], sh.line_locate_point(L[k], sh.Point(0, 0)))
        f = max(0, 1 - dentro / d[k]) if d[k] > dentro else 1
        return [round(ll[0] + c.y * f / 111000, 5), round(ll[1] + c.x * f / 83000, 5)]


def aplicar(D, calles=None):
    out, n = [], collections.Counter()
    for x in D['pisos']:
        if x['b'] != 'so' or not os.path.exists(_f(x['id'])):
            out.append(x)
            continue
        f = json.load(open(_f(x['id']), encoding='utf-8'))
        if f.get('sin'):
            n['anuncio retirado'] += 1
            continue
        out.append(x)
        s = situacion(f['t'])
        for k in ('sit', 'ra', 'rf', 'pro', 'lo'):
            if k == 'sit' and x.get('sit') == 'sinpos' and not s.get('sit'):
                continue
            x.pop(k, None)
        x.update(s)
        n['situación: ' + (s.get('sit') or 'no consta')] += 1
        n['con renta'] += 'ra' in s
        n['solo una parte'] += 'pro' in s
        n['lote'] += 'lo' in s
        n['obra o local'] += 'us' in s
        n['para reformar'] += 'ref' in s
        x.pop('esp', None)
        if str(f.get('esp')) == '1' and not s.get('sit') and not s.get('pro'):   # si el texto explica el motivo, sobra
            x['esp'] = True
            n['especial sin explicar'] += 1
        if f.get('vpo'):
            x['vp'] = True
            n['protegida'] += 1
        # el precio de la ficha es el de una sola finca: en los lotes manda el del listado
        p = round(f.get('p') or 0)
        if p and p != x['p'] and .8 < p / x['p'] < 1.25 and 'lo' not in s and 'pro' not in s:
            if p < x['p'] * .99:
                x['p0'] = max(x.get('p0') or 0, x['p'])
            x['p'] = p
            if x.get('p0') and x['p0'] <= p * 1.01:
                del x['p0']
            n['precio cambiado'] += 1
        ll = posicion(f.get('rc'))
        if not ll:
            n['sin referencia catastral útil'] += 1
            continue
        z = x['z']
        if z == 'barcelona' or z.startswith('barcelona-'):   # la manzana da el distrito
            d, z = min((dist_municipio(ll, i), i) for i in ZI if i.startswith('barcelona-'))
        else:
            d = dist_municipio(ll, z)
        if d is None or d > 350:   # hoja en el borde de la cuadrícula o referencia equivocada
            n['posición fuera del municipio'] += 1
            continue
        if x.get('ll') and metros(ll, x['ll']) > 300:
            n['movido más de 300 m'] += 1
        elif not x.get('ll'):
            n['antes sin posición'] += 1
        if z != x['z']:
            n['distrito corregido'] += x['z'] != 'barcelona'
            n['distrito nuevo'] += x['z'] == 'barcelona'
            x['z'] = z
        c = calles and calles.acerca(ll, x.get('dir'))
        n['ajustado a su calle'] += bool(c)
        x['ll'], x['la'] = c or ll, 2
    D['pisos'] = out
    return n


if __name__ == '__main__':
    D = datos.cargar()
    if '--leer' in sys.argv:
        leer([x for x in D['pisos'] if x['b'] == 'so' and x['t'] == 'viv'])
    c = Calles(sys.argv[sys.argv.index('--calles') + 1]) if '--calles' in sys.argv else None
    n = aplicar(D, c)
    D['fuentes']['Solvia'] = sum(x['b'] == 'so' for x in D['pisos'])
    for k, v in n.most_common():
        print('%5d %s' % (v, k), file=sys.stderr)
    if '--aplicar' in sys.argv or '--leer' in sys.argv:
        datos.guardar(D)
