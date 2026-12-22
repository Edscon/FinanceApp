"""Nombres y contornos de barrio de Overture Maps (OpenStreetMap, ODbL) para barrios.py."""
import re
from concurrent.futures import ThreadPoolExecutor
import pyarrow as pa, pyarrow.compute as pc, pyarrow.parquet as pq, requests
from calles import BB, Remoto, S3

SUB = ['neighborhood', 'macrohood', 'microhood']


def baja(destino):
    t = requests.get(S3, params={'list-type': '2', 'prefix': 'release/', 'delimiter': '/'}, timeout=60).text
    rel = sorted(re.findall(r'<Prefix>(release/2[^<]*)</Prefix>', t))[-1]
    T = []
    for tipo in ('division', 'division_area'):
        t = requests.get(S3, params={'list-type': '2', 'prefix': rel + 'theme=divisions/type=%s/' % tipo, 'max-keys': '1000'}, timeout=60).text
        G = []
        for clave, n in re.findall(r'<Key>([^<]*\.parquet)</Key>.*?<Size>(\d+)</Size>', t):
            m = pq.ParquetFile(Remoto(clave, int(n))).metadata
            ix = {m.schema.column(i).path: i for i in range(m.num_columns)}
            for g in range(m.num_row_groups):
                st = lambda c: m.row_group(g).column(ix['bbox.' + c]).statistics
                if st('xmin').min <= BB[2] and st('xmax').max >= BB[0] and st('ymin').min <= BB[3] and st('ymax').max >= BB[1]:
                    G.append((clave, int(n), g))

        def lee(a):
            t = pq.ParquetFile(Remoto(a[0], a[1])).read_row_group(a[2], columns=['geometry', 'bbox', 'subtype', 'names'])
            b = t['bbox'].combine_chunks()
            m = pc.and_(pc.and_(pc.less_equal(b.field('xmin'), BB[2]), pc.greater_equal(b.field('xmax'), BB[0])),
                        pc.and_(pc.less_equal(b.field('ymin'), BB[3]), pc.greater_equal(b.field('ymax'), BB[1])))
            t = t.filter(m)
            t = t.filter(pc.is_in(t['subtype'], pa.array(SUB)))
            return pa.table({'geometry': t['geometry'], 'subtype': t['subtype'], 'nombre': pa.array([(n or {}).get('primary') for n in t['names'].to_pylist()], pa.string())})
        with ThreadPoolExecutor(6) as ex:
            T += list(ex.map(lee, G))
    pq.write_table(pa.concat_tables(T), destino)
