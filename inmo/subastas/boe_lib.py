"""Lectura del Portal de Subastas del BOE (subastas.boe.es)."""
import html, re, time, urllib.parse, urllib.request

BASE = 'https://subastas.boe.es/'
UA = 'Mozilla/5.0 (compatible; subastas-catalunya/1.0; uso personal)'
_last = [0.0]


def get(url, pause=0.6, tries=4):
    for i in range(tries):
        wait = pause - (time.time() - _last[0])
        if wait > 0:
            time.sleep(wait)
        _last[0] = time.time()
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'es-ES,es;q=0.9'})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode('utf-8', errors='replace')
        except Exception as e:  # red o límite del servidor: reintento con espera
            if i == tries - 1:
                raise
            time.sleep(3 * (i + 1))


def text(s):
    s = re.sub(r'<br\s*/?>', '\n', s)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s)
    s = re.sub(r'[ \t\r\f\v]+', ' ', s)
    s = re.sub(r'\s*\n\s*', '\n', s)
    return s.strip()


def search(prov, estado, tipo='I', hits=500):
    q = [('campo[0]', 'SUBASTA.ORIGEN'), ('dato[0]', ''), ('campo[2]', 'SUBASTA.ESTADO.CODIGO'), ('dato[2]', estado),
         ('campo[3]', 'BIEN.TIPO'), ('dato[3]', tipo), ('dato[4]', ''), ('campo[8]', 'BIEN.COD_PROVINCIA'), ('dato[8]', prov),
         ('page_hits', str(hits)), ('sort_field[0]', 'SUBASTA.FECHA_FIN'), ('sort_order[0]', 'asc'), ('accion', 'Buscar')]
    s = get(BASE + 'subastas_ava.php?' + urllib.parse.urlencode(q))
    out = []
    for li in re.findall(r'<li class="resultado-busqueda">(.*?)</li>\s*(?=<li class="resultado-busqueda">|</ul>\s*</div>)', s, re.S):
        m = re.search(r'<h3>\s*SUBASTA\s+([A-Z0-9-]+)', li)
        if not m:
            continue
        h4 = re.search(r'<h4>(.*?)</h4>', li, re.S)
        ps = [text(p) for p in re.findall(r'<p>(.*?)</p>', li, re.S)]
        out.append({'id': m.group(1), 'aut': text(h4.group(1)) if h4 else '', 'p': ps})
    tot = re.search(r'Resultados \d+ a \d+ de (\d+)', s)
    return out, int(tot.group(1)) if tot else len(out)


def kv(s):
    """Pares <th>clave</th><td>valor</td> de una ficha."""
    d = {}
    for k, v in re.findall(r'<th[^>]*>(.*?)</th>\s*<td[^>]*>(.*?)</td>', s, re.S):
        d[text(k).rstrip(':')] = text(v)
    return d


def detail(sid, ver, lote=None):
    u = f'{BASE}detalleSubasta.php?idSub={sid}&ver={ver}'
    if lote:
        u += f'&idLote={lote}'
    return get(u)
