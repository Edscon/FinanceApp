"""Genera subastas.json con las subastas de inmuebles en Catalunya del Portal de Subastas del BOE.

Uso: python3 -I build_subastas.py [carpeta_cache]
Lee zonas.json (precios medios por municipio y distrito) para comparar con el mercado.
"""
import json, os, re, sys, time, unicodedata, hashlib
from datetime import datetime, timezone, timedelta
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import boe_lib as B

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = sys.argv[1] if len(sys.argv) > 1 else None
PROVS = {'08': 'Barcelona', '17': 'Girona', '25': 'Lleida', '43': 'Tarragona'}
ESTADOS = ['EJ', 'PU']


def cached(key, fn, max_age=None):
    """Caché de desarrollo; sin carpeta de caché, siempre descarga."""
    if not CACHE:
        return fn()
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, hashlib.sha1(key.encode()).hexdigest() + '.html')
    if os.path.exists(p) and (max_age is None or time.time() - os.path.getmtime(p) < max_age):
        return open(p, encoding='utf-8').read()
    s = fn()
    open(p, 'w', encoding='utf-8').write(s)
    return s


def num(s):
    """'283.089,75 €' -> 283089.75"""
    if not s:
        return None
    m = re.search(r'-?\d[\d.]*(?:,\d+)?', s.replace(' ', ''))
    if not m:
        return None
    try:
        return float(m.group(0).replace('.', '').replace(',', '.'))
    except ValueError:
        return None


def iso(s):
    m = re.search(r'ISO:\s*([0-9T:+-]+)', s or '')
    return m.group(1) if m else None


def strip_acc(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')


# ---------- superficie a partir de la descripción ----------
W = {'un': 1, 'uno': 1, 'una': 1, 'dos': 2, 'tres': 3, 'cuatro': 4, 'cinco': 5, 'seis': 6, 'siete': 7, 'ocho': 8, 'nueve': 9,
     'diez': 10, 'once': 11, 'doce': 12, 'trece': 13, 'catorce': 14, 'quince': 15, 'dieciseis': 16, 'diecisiete': 17,
     'dieciocho': 18, 'diecinueve': 19, 'veinte': 20, 'veintiun': 21, 'veintiuno': 21, 'veintiuna': 21, 'veintidos': 22,
     'veintitres': 23, 'veinticuatro': 24, 'veinticinco': 25, 'veintiseis': 26, 'veintisiete': 27, 'veintiocho': 28,
     'veintinueve': 29, 'treinta': 30, 'cuarenta': 40, 'cincuenta': 50, 'sesenta': 60, 'setenta': 70, 'ochenta': 80,
     'noventa': 90, 'cien': 100, 'ciento': 100, 'doscientos': 200, 'doscientas': 200, 'trescientos': 300, 'trescientas': 300,
     'cuatrocientos': 400, 'cuatrocientas': 400, 'quinientos': 500, 'quinientas': 500, 'seiscientos': 600, 'seiscientas': 600,
     'setecientos': 700, 'setecientas': 700, 'ochocientos': 800, 'ochocientas': 800, 'novecientos': 900, 'novecientas': 900}


def words_num(ws):
    """Lee hacia atrás palabras numéricas ('ciento cuarenta y un') -> 141."""
    tot, seen, i = 0, False, len(ws) - 1
    while i >= 0:
        w = ws[i]
        if w in W:
            tot += W[w]; seen = True
        elif w == 'mil':
            # 'mil doscientos' -> leer multiplicador anterior
            mult = 0; j = i - 1
            while j >= 0 and (ws[j] in W or ws[j] == 'y'):
                if ws[j] in W: mult += W[ws[j]]
                j -= 1
            tot += (mult or 1) * 1000; seen = True; i = j; continue
        elif w == 'y' and seen:
            pass
        else:
            break
        i -= 1
    return tot if seen else None


def superficie(desc):
    t = strip_acc(desc.lower())
    t = re.sub(r'\s+', ' ', t)
    cands = []
    for m in re.finditer(r'(?<![\d.,])(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d{1,5}(?:[.,]\d{1,2})?)\s*(?:m2|m²|m\.?\s?c\.?|mts?\.?2?|metros? cuadrados?|metros)(?![a-z])', t):
        g = m.group(1)
        v = float(g.replace('.', '').replace(',', '.')) if re.match(r'^\d{1,3}(\.\d{3})+', g) else float(g.replace(',', '.'))
        cands.append((m.start(1), v))
    for m in re.finditer(r'((?:[a-z]+ ){1,8})metros?(?: [a-z ]{0,60}?decimetros)? cuadrados', t):
        ws = m.group(1).split()
        v = words_num(ws)
        if v:
            # posición de la primera palabra numérica
            k = len(ws)
            while k > 0 and (ws[k - 1] in W or ws[k - 1] in ('y', 'mil')):
                k -= 1
            cands.append((m.start(1) + len(' '.join(ws[:k])) + (1 if k else 0), float(v)))
    for m in re.finditer(r'superficie(?: util| construida)?(?: de|:)? (\d{1,4}(?:[.,]\d{1,2})?) ?m\b', t):
        cands.append((m.start(1), float(m.group(1).replace(',', '.'))))
    if not cands:
        return None
    cands.sort()
    for key in ('construida', 'util', 'superficie', 'cabida', 'mide', 'ocupa'):
        for pos, v in cands:
            if key in t[max(0, pos - 70):pos] and 4 <= v <= 5000:
                return round(v, 1)
    v = cands[0][1]
    return round(v, 1) if 4 <= v <= 5000 else None


# ---------- municipios y zonas ----------
STOP = {'el', 'la', 'les', 'els', 'l', 'lo', 'los', 'las', 'de', 'del', 'd', 'i', 'y', 's', 'sa', 'ses', 'es'}


def nkey(s):
    s = strip_acc((s or '').lower()).replace('·', '').replace('l.l', 'll')
    s = re.sub(r"[’'`´]", ' ', s)
    ws = [w for w in re.split(r'[^a-z0-9ñç]+', s) if w and w not in STOP]
    return ''.join(ws)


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


def load_zonas():
    Z = json.load(open(os.path.join(HERE, 'zonas.json'), encoding='utf-8'))['zonas']
    idx = {}
    for z in Z:
        if z['t'] != 'm':
            continue
        for k in {nkey(z['n'])}:
            if k and (k not in idx or z.get('p', 0) > idx[k].get('p', 0)):
                idx[k] = z
    return {z['id']: z for z in Z}, idx


ALIAS = {'sancugatvalles': 'santcugatvalles', 'sanboillobregat': 'santboillobregat', 'sanadrianbesos': 'santadriabesos',
         'hospitalet': 'hospitaletllobregat', 'villanuevageltru': 'vilanovageltru', 'gerona': 'girona', 'lerida': 'lleida',
         'sanfeliuguixols': 'santfeliuguixols', 'sanfeliullobregat': 'santfeliullobregat', 'santcarlesrapita': 'rapita',
         'sancarlesrapita': 'rapita', 'cabreraigualada': 'cabreraanoia', 'rosello': 'rossello'}


def match_zona(loc, cp, ZI, NK):
    k = nkey(re.sub(r'\(([^)]*)\)', r' \1 ', loc or ''))
    k = ALIAS.get(k, k)
    z = NK.get(k)
    if not z and k.startswith('san') and not k.startswith('sant'):
        z = NK.get('sant' + k[3:])
    if not z and len(k) >= 6:
        c = [v for kk, v in NK.items() if kk.startswith(k) or k.startswith(kk) and len(kk) >= 6]
        if len(c) == 1:
            z = c[0]
    if z and z.get('ine') == '08019':
        d = BCN_CP.get((cp or '').strip())
        if d and ('barcelona-' + d) in ZI:
            return ZI['barcelona-' + d], True
    return z, False


# ---------- tipo de bien ----------
TIPOS = {'vivienda': 'vivienda', 'garaje': 'garaje', 'trastero': 'trastero', 'local comercial': 'local',
         'nave industrial': 'nave', 'solar': 'solar', 'finca rustica': 'rustica'}


def btipo(h):
    m = re.search(r'\(([^)]*)\)', h)
    t = strip_acc((m.group(1) if m else '').lower()).strip()
    return TIPOS.get(t, 'otro')


def parse_bienes(s):
    out = []
    i = s.find('Datos del bien subastado')
    blk = s[i:] if i >= 0 else s
    parts = re.split(r'<h4>(.*?)</h4>', blk, flags=re.S)
    for h, body in zip(parts[1::2], parts[2::2]):
        h = B.text(h)
        if 'Bien' not in h and 'Lote' not in h:
            continue
        tb = re.search(r'<table>(.*?)</table>', body, re.S)
        d = B.kv(tb.group(1)) if tb else {}
        out.append((h, d))
    return out


def info_previa(s):
    """Texto informativo de la autoridad antes de los datos del bien."""
    i = s.find('Datos del bien subastado')
    if i < 0:
        return ''
    j = s.rfind('<div class="caja', 0, i)
    seg = s[max(0, i - 4000):i]
    ems = re.findall(r'<em>(.*?)</em>', seg, re.S)
    return B.text(' '.join(ems))[:1500] if ems else ''


def pujas(s5):
    t = strip_acc(B.text(s5).lower())
    if 'ha recibido alguna puja' in t:
        return 'si'
    if 'no ha recibido' in t or 'sin pujas' in t:
        return 'no'
    m = re.search(r'puja maxima actual[^0-9]{0,80}([\d.]+,\d{2}) ?€', t)
    if m:
        return num(m.group(1))
    return None


def clean(o):
    return {k: v for k, v in o.items() if v not in (None, '', [], {}, False)}


def main():
    ZI, NK = load_zonas()
    lista = {}
    for p in PROVS:
        for e in ESTADOS:
            rs, tot = B.search(p, e)
            if tot > len(rs):
                print('aviso: más resultados que los leídos', p, e, tot, len(rs))
            for r in rs:
                lista.setdefault(r['id'], {**r, 'est': e})
            print(p, e, len(rs))
    out, nolot = [], 0
    for n, (sid, r) in enumerate(sorted(lista.items())):
        s1 = cached(sid + '/1', lambda: B.detail(sid, 1), 3600 * 6)
        s2 = cached(sid + '/2', lambda: B.detail(sid, 2), 3600 * 24 * 7)
        s3 = cached(sid + '/3', lambda: B.detail(sid, 3), 3600 * 6)
        s5 = cached(sid + '/5', lambda: B.detail(sid, 5), 3600 * 2)
        g, a = B.kv(s1), B.kv(s2)
        estado_txt = next((x for x in r['p'] if x.startswith('Estado:')), '')
        exp = next((x.split(':', 1)[1].strip() for x in r['p'] if x.startswith('Expediente:')), '')
        base = {
            'id': sid, 'url': f'{B.BASE}detalleSubasta.php?idSub={sid}',
            'est': r['est'], 'estTxt': estado_txt.replace('Estado:', '').strip(),
            'tipoSub': g.get('Tipo de subasta', ''), 'origen': sid.split('-')[1][:2],
            'aut': a.get('Descripción') or r['aut'], 'autDir': a.get('Dirección', ''), 'autTel': a.get('Teléfono', ''),
            'autMail': a.get('Correo electrónico', ''), 'exp': exp,
            'ini': iso(g.get('Fecha de inicio')), 'fin': iso(g.get('Fecha de conclusión')),
            'reclamada': num(g.get('Cantidad reclamada')), 'boe': g.get('Anuncio BOE', ''),
            'pujas': pujas(s5), 'info': info_previa(s3),
        }
        lotes = g.get('Lotes', '')
        groups = []
        if lotes and not lotes.lower().startswith('sin'):
            nl = int(num(lotes) or 0)
            for l in range(1, nl + 1):
                sl = cached(f'{sid}/3/{l}', lambda: B.detail(sid, 3, l), 3600 * 6)
                bl = parse_bienes(sl)
                m = re.search(r'Datos relacionados con la subasta del lote.*?<table>(.*?)</table>', sl, re.S)
                lv = B.kv(m.group(1)) if m else {}
                vals = {'Valor subasta': lv.get('Valor Subasta') or lv.get('Valor subasta'),
                        'Tasación': lv.get('Valor de tasación') or lv.get('Tasación'),
                        'Puja mínima': lv.get('Puja mínima'), 'Tramos entre pujas': lv.get('Tramos entre pujas'),
                        'Importe del depósito': lv.get('Importe del depósito')}
                groups.append((l, vals, [(h, d) for h, d in bl if 'Inmueble' in h]))
        else:
            groups.append((None, g, [(h, d) for h, d in parse_bienes(s3) if 'Inmueble' in h]))
        for lote, vals, bienes in groups:
            if not bienes:
                nolot += 1
                continue
            bs = []
            for h, d in bienes:
                desc = d.get('Descripción', '')
                prov = d.get('Provincia', '')
                b = {'tipo': btipo(h), 'desc': desc[:1800], 'dir': d.get('Dirección', ''), 'cp': d.get('Código Postal', ''),
                     'loc': d.get('Localidad', ''), 'prov': prov, 'rc': d.get('Referencia catastral', ''),
                     'vh': d.get('Vivienda habitual', ''), 'pos': d.get('Situación posesoria', ''), 'vis': d.get('Visitable', ''),
                     'cargas': d.get('Cargas', ''), 'titulo': d.get('Título jurídico', ''), 'extra': d.get('Información adicional', '')[:800],
                     'm2': superficie(desc)}
                z, approx = match_zona(b['loc'], b['cp'], ZI, NK)
                if z:
                    b['zona'] = z['id']
                    if approx:
                        b['zAprox'] = True
                bs.append(clean(b))
            cat = [b for b in bs if strip_acc(b.get('prov', '').lower()) in ('barcelona', 'girona', 'lleida', 'tarragona')]
            if not cat:
                continue
            o = dict(base)
            if lote:
                o['lote'] = lote
                o['url'] += f'&idLote={lote}'
            o.update({'valor': num(vals.get('Valor subasta')), 'tasacion': num(vals.get('Tasación')),
                      'pujaMin': num(vals.get('Puja mínima')), 'tramos': num(vals.get('Tramos entre pujas')),
                      'deposito': num(vals.get('Importe del depósito')), 'bienes': bs})
            out.append(clean(o))
        if n % 10 == 0:
            print(n, sid, len(out))
    now = datetime.now(timezone(timedelta(hours=1)))
    res = {'actualizado': now.strftime('%Y-%m-%dT%H:%M'), 'fuente': 'Portal de Subastas de la Agencia Estatal BOE (subastas.boe.es)',
           'subastas': out}
    path = os.path.join(HERE, 'subastas.json')
    json.dump(res, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('subastas', len(out), 'sin inmuebles', nolot, 'bytes', os.path.getsize(path))


if __name__ == '__main__':
    main()
