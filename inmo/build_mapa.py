#!/usr/bin/env python3
"""Genera inmo/mapa.json: límites municipales de Catalunya y distritos y barrios de Barcelona.

Fuentes (paquetes npm, licencia MIT; datos CC-BY):
  es-atlas 0.6.0         es/municipalities.json  (IGN, recintos municipales)
  barcelona-atlas 1.0.0  barcelona/census_tracts.json  (Ajuntament de Barcelona, CartoBCN)

barcelona-atlas viene proyectado a una caja de 960x500 px desde ETRS89 UTM 31N. Se devuelve a
coordenadas geográficas ajustando su contorno al del municipio de Barcelona en es-atlas.

Uso: python3 build_mapa.py <carpeta con es-atlas/ y barcelona-atlas/ descomprimidos>
"""
import json, math, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = Path(sys.argv[1])
ES = json.load(open(SRC / 'es-atlas/package/es/municipalities.json'))
BCN = json.load(open(SRC / 'barcelona-atlas/package/barcelona/census_tracts.json'))

# ---------- TopoJSON ----------
def arcs_of(topo):
    sx, sy = topo['transform']['scale']; tx, ty = topo['transform']['translate']
    out = []
    for arc in topo['arcs']:
        x = y = 0; pts = []
        for dx, dy in arc:
            x += dx; y += dy
            pts.append((x * sx + tx, y * sy + ty))
        out.append(pts)
    return out


def ring(arcs, idx):
    pts = []
    for i in idx:
        a = arcs[i] if i >= 0 else arcs[~i][::-1]
        pts.extend(a if not pts else a[1:])
    return pts


def polys(arcs, g):
    if g['type'] == 'Polygon':
        return [[ring(arcs, r) for r in g['arcs']]]
    if g['type'] == 'MultiPolygon':
        return [[ring(arcs, r) for r in p] for p in g['arcs']]
    return []

# ---------- UTM 31N (ETRS89 / GRS80), serie de Krüger ----------
A_ = 6378137.0; F_ = 1 / 298.257222101; K0 = 0.9996; E0 = 500000.0; L0 = math.radians(3)
n = F_ / (2 - F_)
AA = A_ / (1 + n) * (1 + n**2 / 4 + n**4 / 64)
AL = [n / 2 - 2 * n**2 / 3 + 5 * n**3 / 16, 13 * n**2 / 48 - 3 * n**3 / 5, 61 * n**3 / 240]
BE = [n / 2 - 2 * n**2 / 3 + 37 * n**3 / 96, n**2 / 48 + n**3 / 15, 17 * n**3 / 480]
DE = [2 * n - 2 * n**2 / 3 - 2 * n**3, 7 * n**2 / 3 - 8 * n**3 / 5, 56 * n**3 / 15]
C2 = 2 * math.sqrt(n) / (1 + n)


def fwd(lon, lat):
    p = math.radians(lat); l = math.radians(lon) - L0
    t = math.sinh(math.atanh(math.sin(p)) - C2 * math.atanh(C2 * math.sin(p)))
    xi = math.atan2(t, math.cos(l)); eta = math.atanh(math.sin(l) / math.sqrt(1 + t * t))
    E = E0 + K0 * AA * (eta + sum(a * math.cos(2 * j * xi) * math.sinh(2 * j * eta) for j, a in enumerate(AL, 1)))
    N = K0 * AA * (xi + sum(a * math.sin(2 * j * xi) * math.cosh(2 * j * eta) for j, a in enumerate(AL, 1)))
    return E, N


def inv(E, N):
    xi = N / (K0 * AA); eta = (E - E0) / (K0 * AA)
    xp = xi - sum(b * math.sin(2 * j * xi) * math.cosh(2 * j * eta) for j, b in enumerate(BE, 1))
    ep = eta - sum(b * math.cos(2 * j * xi) * math.sinh(2 * j * eta) for j, b in enumerate(BE, 1))
    chi = math.asin(math.sin(xp) / math.cosh(ep))
    lat = chi + sum(d * math.sin(2 * j * chi) for j, d in enumerate(DE, 1))
    lon = L0 + math.atan2(math.sinh(ep), math.cos(xp))
    return math.degrees(lon), math.degrees(lat)


def dp(pts, tol):
    """Douglas-Peucker sobre un anillo (lon/lat en grados)."""
    if len(pts) < 5:
        return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    st = [(0, len(pts) - 1)]
    while st:
        i, j = st.pop()
        (x1, y1), (x2, y2) = pts[i], pts[j]
        dx, dy = x2 - x1, y2 - y1; L = (dx * dx + dy * dy) ** .5
        m, mi = 0, -1
        for k in range(i + 1, j):
            px, py = pts[k][0] - x1, pts[k][1] - y1
            d = abs(dy * px - dx * py) / L if L else (px * px + py * py) ** .5  # anillo cerrado: distancia al inicio
            if d > m:
                m, mi = d, k
        if m > tol:
            keep[mi] = True; st += [(i, mi), (mi, j)]
    return [p for p, k in zip(pts, keep) if k]


def rnd(pts, d=4):
    out = []
    for x, y in pts:
        q = [round(x, d), round(y, d)]
        if not out or out[-1] != q:
            out.append(q)
    return out


def area(r):
    return sum(r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1] for i in range(len(r) - 1)) / 2


def centroid(pl):
    # centroide del anillo exterior del polígono más grande
    r = max((p[0] for p in pl), key=lambda r: abs(area(r)))
    a = area(r) or 1e-12
    cx = sum((r[i][0] + r[i + 1][0]) * (r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]) for i in range(len(r) - 1)) / (6 * a)
    cy = sum((r[i][1] + r[i + 1][1]) * (r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]) for i in range(len(r) - 1)) / (6 * a)
    return [round(cx, 4), round(cy, 4)]

def cen(pts):
    return sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)


# ---------- municipios de Catalunya ----------
ea = arcs_of(ES)
mun = []
bcn_poly = None
for g in ES['objects']['municipalities']['geometries']:
    if not str(g['id']).startswith(('08', '17', '25', '43')):
        continue
    raw = polys(ea, g)
    pl = []
    for d in (4, 5, 6):  # municipios muy pequeños necesitan más decimales para no quedar vacíos
        pl = [[r for r in (rnd(r0, d) for r0 in p) if len(r) >= 4] for p in raw]
        pl = [p for p in pl if p]
        if pl:
            break
    if not pl:  # demasiado pequeño para la resolución de es-atlas: solo un punto
        pts = [pt for p in raw for r in p for pt in r]
        mun.append({'id': g['id'], 'n': g['properties']['name'], 'g': [], 'c': [round(v, 4) for v in cen(pts)]})
        continue
    mun.append({'id': g['id'], 'n': g['properties']['name'], 'g': pl, 'c': centroid(pl)})
    if g['id'] == '08019':
        bcn_poly = polys(ea, g)

# ---------- Barcelona: de la caja 960x500 a UTM y a lon/lat ----------
ba = arcs_of(BCN)
city = [pt for p in polys(ba, BCN['objects']['city']['geometries'][0]) for r in p for pt in r]
X0, X1 = min(p[0] for p in city), max(p[0] for p in city)
Y0, Y1 = min(p[1] for p in city), max(p[1] for p in city)
utm = [fwd(x, y) for p in bcn_poly for r in p for x, y in r]
e0, e1 = min(u[0] for u in utm), max(u[0] for u in utm)
n0, n1 = min(u[1] for u in utm), max(u[1] for u in utm)
kx = (X1 - X0) / (e1 - e0); ky = (Y1 - Y0) / (n1 - n0)


# Ajuste. fitSize usa una sola escala. El rompeolas del puerto alarga CartoBCN hacia el sur, así que la
# escala sale del ancho (Collserola-Besòs) y se alinea la esquina noroeste.
k = kx
cs = city[::max(1, len(city) // 400)]
segs = [(fwd(*r[i]), fwd(*r[i + 1])) for p in bcn_poly for r in p for i in range(len(r) - 1)]


def dseg(x, y, a, b):
    (ax, ay), (bx, by) = a, b
    dx, dy = bx - ax, by - ay
    t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / ((dx * dx + dy * dy) or 1e-9)))
    return ((x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2) ** .5


def err():
    t = [(e0 + (X - X0) / k, n1 - (Y - Y0) / k) for X, Y in cs]
    d = sorted(min(dseg(x, y, a, b) for a, b in segs) for x, y in t)
    return d[len(d) // 2]


print(f'Barcelona: escala {k:.6f} (alto daría {ky:.6f}); distancia mediana al contorno simplificado de es-atlas {err():.0f} m')


def bcn_ll(X, Y):
    return inv(e0 + (X - X0) / k, n1 - (Y - Y0) / k)  # reflectY: arriba = norte


BARRIS = ["el Raval", "el Barri Gòtic", "la Barceloneta", "Sant Pere, Santa Caterina i la Ribera", "el Fort Pienc",
          "la Sagrada Família", "la Dreta de l'Eixample", "l'Antiga Esquerra de l'Eixample", "la Nova Esquerra de l'Eixample",
          "Sant Antoni", "el Poble-sec", "la Marina del Prat Vermell", "la Marina de Port", "la Font de la Guatlla",
          "Hostafrancs", "la Bordeta", "Sants - Badal", "Sants", "les Corts", "la Maternitat i Sant Ramon", "Pedralbes",
          "Vallvidrera, el Tibidabo i les Planes", "Sarrià", "les Tres Torres", "Sant Gervasi - la Bonanova",
          "Sant Gervasi - Galvany", "el Putxet i el Farró", "Vallcarca i els Penitents", "el Coll", "la Salut",
          "la Vila de Gràcia", "el Camp d'en Grassot i Gràcia Nova", "el Baix Guinardó", "Can Baró", "el Guinardó",
          "la Font d'en Fargues", "el Carmel", "la Teixonera", "Sant Genís dels Agudells", "Montbau", "la Vall d'Hebron",
          "la Clota", "Horta", "Vilapicina i la Torre Llobeta", "Porta", "el Turó de la Peira", "Can Peguera",
          "la Guineueta", "Canyelles", "les Roquetes", "Verdun", "la Prosperitat", "la Trinitat Nova", "Torre Baró",
          "Ciutat Meridiana", "Vallbona", "la Trinitat Vella", "Baró de Viver", "el Bon Pastor", "Sant Andreu",
          "la Sagrera", "el Congrés i els Indians", "Navas", "el Camp de l'Arpa del Clot", "el Clot",
          "el Parc i la Llacuna del Poblenou", "la Vila Olímpica del Poblenou", "el Poblenou",
          "Diagonal Mar i el Front Marítim del Poblenou", "el Besòs i el Maresme", "Provençals del Poblenou",
          "Sant Martí de Provençals", "la Verneda i la Pau"]
# barrio -> distrito (códigos oficiales)
B2D = [1] * 4 + [2] * 6 + [3] * 8 + [4] * 3 + [5] * 6 + [6] * 5 + [7] * 11 + [8] * 13 + [9] * 7 + [10] * 10
DIST = ['ciutat-vella', 'eixample', 'sants-montjuic', 'les-corts', 'sarria-sant-gervasi', 'gracia',
        'horta-guinardo', 'nou-barris', 'sant-andreu', 'sant-marti']
assert len(BARRIS) == 73 and len(B2D) == 73


def bcn_feats(obj, names=None):
    out = []
    for g in BCN['objects'][obj]['geometries']:
        i = int(g['id'])
        pl = [[rnd(dp([bcn_ll(x, y) for x, y in r], 0.00006), 5) for r in p] for p in polys(ba, g)]
        pl = [[r for r in p if len(r) >= 4] for p in pl]
        pl = [p for p in pl if p]
        f = {'id': g['id'], 'g': pl, 'c': centroid(pl)}
        if names:
            f['n'] = names[i - 1]
            f['d'] = 'barcelona-' + DIST[B2D[i - 1] - 1]
        else:
            f['z'] = 'barcelona-' + DIST[i - 1]
        out.append(f)
    return out


mapa = {'fuente': 'IGN (es-atlas) y Ajuntament de Barcelona, CartoBCN (barcelona-atlas), CC-BY',
        'mun': mun, 'dist': bcn_feats('districts'), 'barris': bcn_feats('neighborhoods', BARRIS)}
json.dump(mapa, open(HERE / 'mapa.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('municipios', len(mun), 'distritos', len(mapa['dist']), 'barrios', len(mapa['barris']),
      'bytes', (HERE / 'mapa.json').stat().st_size)
