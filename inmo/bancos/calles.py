"""Calles de Catalunya a partir de Overture Maps (datos de OpenStreetMap, licencia ODbL).

Genera dos cosas:
  calles.json.gz    índice de calles por municipio y distrito; build_bancos.py lo usa para situar los
                    inmuebles que solo dan el nombre de la calle (Solvia).
  v/vias.json       carreteras principales, para dibujar el mapa.
  v/<n>.json        calles por zonas; v/indice.json dice qué rectángulo cubre cada archivo.
Las líneas van en formato polyline (5 decimales).
Uso: python3 calles.py [segmentos.parquet]     necesita: pip install pyarrow shapely requests
Las calles cambian poco: basta con repetirlo una o dos veces al año.
"""
import collections, glob, gzip, io, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, pyarrow as pa, pyarrow.compute as pc, pyarrow.parquet as pq, requests, shapely
from shapely.geometry import MultiPolygon, Polygon
from build_bancos import calle_norm

HERE = os.path.dirname(os.path.abspath(__file__))
S3 = 'https://overturemaps-us-west-2.s3.amazonaws.com/'
BB = (0.12, 40.50, 3.36, 42.90)
GRANDES = {'motorway': 0, 'trunk': 0, 'primary': 1, 'secondary': 1}
CALLES = {'tertiary', 'residential', 'living_street', 'pedestrian', 'unclassified'}
MAX_PUNTOS = 60_000   # puntos por archivo de calles, antes de simplificar


class Remoto(io.RawIOBase):
    """Archivo remoto leído por trozos, para no bajar el mundo entero."""
    def __init__(self, clave, n):
        self.clave, self.n, self.p, self.s = clave, n, 0, requests.Session()

    def readable(self): return True
    def seekable(self): return True
    def tell(self): return self.p

    def seek(self, o, w=0):
        self.p = o if w == 0 else self.p + o if w == 1 else self.n + o
        return self.p

    def read(self, n=-1):
        n = self.n - self.p if n < 0 else n
        if n == 0 or self.p >= self.n:
            return b''
        for i in range(5):
            try:
                r = self.s.get(S3 + self.clave, headers={'Range': 'bytes=%d-%d' % (self.p, min(self.n, self.p + n) - 1)}, timeout=120)
                r.raise_for_status()
                break
            except requests.RequestException:
                if i == 4:
                    raise
        self.p += len(r.content)
        return r.content


def descargar(destino):
    t = requests.get(S3, params={'list-type': '2', 'prefix': 'release/', 'delimiter': '/'}, timeout=60).text
    rel = sorted(re.findall(r'<Prefix>(release/2[^<]*)</Prefix>', t))[-1]
    t = requests.get(S3, params={'list-type': '2', 'prefix': rel + 'theme=transportation/type=segment/', 'max-keys': '1000'}, timeout=60).text
    arch = [(a, int(b)) for a, b in re.findall(r'<Key>([^<]*\.parquet)</Key>.*?<Size>(\d+)</Size>', t)]

    def grupos(a):
        m = pq.ParquetFile(Remoto(*a)).metadata
        ix = {m.schema.column(i).path: i for i in range(m.num_columns)}
        out = []
        for g in range(m.num_row_groups):
            e = {c: m.row_group(g).column(ix['bbox.' + c]).statistics for c in ('xmin', 'xmax', 'ymin', 'ymax')}
            if e['xmin'].min <= BB[2] and e['xmax'].max >= BB[0] and e['ymin'].min <= BB[3] and e['ymax'].max >= BB[1]:
                out.append((a, g))
        return out

    def leer(ag):
        t = pq.ParquetFile(Remoto(*ag[0])).read_row_group(ag[1], columns=['geometry', 'bbox', 'subtype', 'class', 'names'])
        b = t['bbox'].combine_chunks()
        return t.filter(pc.and_(pc.and_(pc.less_equal(b.field('xmin'), BB[2]), pc.greater_equal(b.field('xmax'), BB[0])),
                                pc.and_(pc.less_equal(b.field('ymin'), BB[3]), pc.greater_equal(b.field('ymax'), BB[1]))))
    with ThreadPoolExecutor(16) as ex:
        G = [g for l in ex.map(grupos, arch) for g in l]
    with ThreadPoolExecutor(6) as ex:
        pq.write_table(pa.concat_tables(list(ex.map(leer, G))), destino)
    print(rel, 'segmentos en', destino, file=sys.stderr)


def polyline(c):
    """c: enteros [lng, lat] * 1e5."""
    out = []
    for v in np.r_[c[:1], np.diff(c, axis=0)][:, ::-1].ravel().tolist():
        v = ~(v << 1) if v < 0 else v << 1
        while v >= 0x20:
            out.append(chr((0x20 | (v & 0x1f)) + 63))
            v >>= 5
        out.append(chr(v + 63))
    return ''.join(out)


def lineas(gs, tol):
    """Une los tramos seguidos, simplifica y codifica."""
    if not len(gs):
        return []
    m = shapely.line_merge(shapely.multilinestrings(gs[shapely.get_type_id(gs) == 1]))
    out = []
    for q in shapely.simplify(shapely.get_parts(m), tol):
        c = np.round(shapely.get_coordinates(q) * 1e5).astype(int)
        c = c[np.r_[True, np.any(np.diff(c, axis=0) != 0, axis=1)]]
        if len(c) > 1:
            out.append(polyline(c))
    return out


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/segmentos.parquet'
    if not os.path.exists(src):
        descargar(src)
    t = pq.read_table(src, columns=['geometry', 'subtype', 'class', 'names'])
    t = t.filter(pc.equal(t['subtype'], 'road'))
    clase = np.array([c or '' for c in t['class'].to_pylist()])
    nombre = [(n or {}).get('primary') for n in t['names'].to_pylist()]
    g = shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False))
    # municipio o distrito de cada tramo
    zonas = json.load(open(os.path.join(HERE, 'zonas.json'), encoding='utf-8'))['zonas']
    mapa = json.load(open(os.path.join(HERE, 'mapa.json'), encoding='utf-8'))
    ine = {z['ine']: z['id'] for z in zonas if z['t'] == 'm'}
    forma = lambda G: shapely.make_valid(MultiPolygon([Polygon(p[0], p[1:]) for p in G if len(p[0]) > 3]))
    ids = [ine[f['id']] for f in mapa['mun'] if f['g'] and f['id'] in ine and f['id'] != '08019'] + [f['z'] for f in mapa['dist']]
    pol = [forma(f['g']) for f in mapa['mun'] if f['g'] and f['id'] in ine and f['id'] != '08019'] + [forma(f['g']) for f in mapa['dist']]
    a, b = shapely.STRtree(pol).query(shapely.line_interpolate_point(g, 0.5, normalized=True), predicate='intersects')
    zona = dict(zip(a.tolist(), b.tolist()))
    # índice de calles
    C = collections.defaultdict(list)
    for i, z in zona.items():
        if nombre[i]:
            q = calle_norm(nombre[i])
            if q[1]:
                C[(ids[z], q[0], q[1])].append(i)
    idx = collections.defaultdict(dict)
    for (z, via, n), ii in C.items():
        gs = g[ii]
        x0, y0, x1, y1 = shapely.total_bounds(gs)
        ext = float(np.hypot((x1 - x0) * 83000, (y1 - y0) * 111000))
        largo = shapely.length(gs)
        cen = shapely.centroid(shapely.multilinestrings(gs))
        k = int(np.argmin(shapely.distance(gs, cen)))
        p = shapely.line_interpolate_point(gs[k], shapely.line_locate_point(gs[k], cen))
        idx[z].setdefault(n, []).append([via, round(p.y, 5), round(p.x, 5), round(ext), round(float(largo.sum()) * 95000)])
    with gzip.GzipFile(os.path.join(HERE, 'calles.json.gz'), 'wb', 9, mtime=0) as f:
        f.write(json.dumps(idx, ensure_ascii=False, separators=(',', ':')).encode())
    print('calles', sum(len(v) for v in idx.values()), file=sys.stderr)
    # líneas para el mapa
    os.makedirs(os.path.join(HERE, 'v'), exist_ok=True)
    for f in glob.glob(os.path.join(HERE, 'v', '*.json')):
        os.remove(f)
    dentro = np.zeros(len(g), bool)
    dentro[list(zona)] = True
    guarda = lambda n, o: open(os.path.join(HERE, 'v', n), 'w').write(json.dumps(o, separators=(',', ':')))
    guarda('vias.json', [lineas(g[dentro & np.isin(clase, [k for k, v in GRANDES.items() if v == n])], 3e-4) for n in (0, 1)])
    ix = np.where(dentro & np.isin(clase, list(CALLES)))[0]
    med = shapely.get_coordinates(shapely.line_interpolate_point(g[ix], 0.5, normalized=True))
    npt = shapely.get_num_coordinates(g[ix])
    trozos = []

    def parte(sel):
        """Divide por la mitad hasta que cada archivo pese poco."""
        if npt[sel].sum() > MAX_PUNTOS:
            m = med[sel]
            e = 0 if np.ptp(m[:, 0]) * 0.75 > np.ptp(m[:, 1]) else 1
            c = np.median(m[:, e])
            parte(sel[m[:, e] <= c])
            parte(sel[m[:, e] > c])
            return
        l = lineas(g[ix[sel]], 5e-5)
        x0, y0, x1, y1 = shapely.total_bounds(g[ix[sel]])
        guarda('%d.json' % len(trozos), l)
        trozos.append([round(float(v), 4) for v in (y0, x0, y1, x1)])
    parte(np.arange(len(ix)))
    guarda('indice.json', trozos)
    tam = [os.path.getsize(f) for f in glob.glob(os.path.join(HERE, 'v', '*.json'))]
    print('mapa:', len(tam), 'archivos', round(sum(tam) / 1e6, 1), 'MB, mayor', round(max(tam) / 1e3), 'KB', file=sys.stderr)


if __name__ == '__main__':
    main()
