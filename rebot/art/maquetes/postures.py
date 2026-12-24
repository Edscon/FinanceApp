# postures.py — postures d'atac. Cada una agafa la maqueta d'un enemic ja feta (fig_*.py) i la torna a col·locar: el que està a punt de fer
# s'ha de llegir al cos abans que al terra. El dibuix que en surt es diu com l'enemic, amb «_a» al final.
from peces import *
from mira import hexa, st

# ---------- Eines ----------
def quines(g, noms):
    """Índexs de les peces que comencen per algun d'aquests noms (separats per espais). «=nom» vol dir exactament aquest."""
    L = noms.split(); return [i for i, p in enumerate(g.P) if any(p['nom'] == n[1:] if n[0] == '=' else p['nom'].startswith(n) for n in L)]


def _seves(g, I):
    """Línies, llums i halos que es van posar just després d'aquestes peces: els pertanyen."""
    I = set(I); return [q for q in g.T + g.fan + g.halo if q.get('darrere', 0) - 1 in I]


def _pos(q, f):
    k = 'P' if 'P' in q else 'p'; V = np.atleast_2d(np.asarray(q[k], float)); W = f(V); q[k] = W if k == 'P' else W[0]


def mouN(g, noms, R=None, c=(0, 0, 0), t=(0, 0, 0)):
    """Gira (R, al voltant de c) i mou (t) les peces que es diuen així, amb les seves línies i llums. Torna la transformació."""
    R = np.eye(3) if R is None else R; c, t = A(*c), A(*t); f = lambda V: (np.asarray(V, float) - c) @ R.T + c + t; I = quines(g, noms); assert I, noms
    for q in _seves(g, I): _pos(q, f)
    for i in I: m = g.P[i]['m']; g.P[i]['m'] = Malla(f(m.V), m.F, m.N @ R.T, m.C)
    return f


def treuN(g, noms):
    """Treu peces, amb les seves línies i llums."""
    I = set(quines(g, noms)); assert I, noms
    fora = {id(q) for q in _seves(g, I)}; nou = np.cumsum([0] + [i not in I for i in range(len(g.P))])
    g.T, g.fan, g.halo = ([q for q in L if id(q) not in fora] for L in (g.T, g.fan, g.halo))
    for q in g.T + g.fan + g.halo: q['darrere'] = int(nou[q.get('darrere', 0)])
    g.P = [p for i, p in enumerate(g.P) if i not in I]


def doblega(g, y0, y1, eix, graus, c=None, rigid={}, quiets=''):
    """Inclina o gira el cos: per sota de y0 no es mou, per sobre de y1 fa el gir sencer (eix, graus) al voltant de c, i entremig es doblega.
    rigid: {'noms': punt} per al que no es pot doblegar (una arma): gira tot igual, tant com li tocaria a aquest punt. Torna la transformació."""
    k = A(*eix); k /= np.linalg.norm(k); c = A(*(c or (0, y0, 0))); a = np.radians(graus)
    def gira(V, t): F = (a * t)[:, None]; return V * np.cos(F) + np.cross(k, V) * np.sin(F) + np.outer(V @ k, k) * (1 - np.cos(F))
    quant = lambda V: (lambda u: u * u * (3 - 2 * u))(np.clip((V[:, 1] - y0) / (y1 - y0), 0, 1))
    def f(V, fix=None): V = np.atleast_2d(np.asarray(V, float)); t = quant(V) if fix is None else np.full(len(V), quant(np.atleast_2d(A(*fix)))[0]); return gira(V - c, t) + c
    de = {i: p for noms, p in rigid.items() for i in quines(g, noms)}; Q = set(quines(g, quiets)) if quiets else set()
    for q in g.T + g.fan + g.halo:
        i = q.get('darrere', 0) - 1
        if i not in Q: _pos(q, lambda V: f(V, de.get(i)))
    for i, p in enumerate(g.P):
        if i in Q: continue
        m = p['m']; t = quant(m.V) if i not in de else np.full(len(m.V), quant(np.atleast_2d(A(*de[i])))[0]); p['m'] = Malla(gira(m.V - c, t) + c, m.F, gira(m.N, t), m.C)
    return f


def aixafa(g, ky, kx=None, y=0.0, noms=None, c=(0, 0)):
    """Encongeix o estira des del terra: ky d'alt, kx d'ample (si no es diu, el que cal perquè no perdi volum)."""
    kx = ky ** -0.5 if kx is None else kx; K = A(kx, ky, kx); o = A(c[0], y, c[1]); f = lambda V: (np.asarray(V, float) - o) * K + o; I = range(len(g.P)) if noms is None else quines(g, noms)
    for q in (g.T + g.fan + g.halo if noms is None else _seves(g, I)): _pos(q, f)
    for i in I: m = g.P[i]['m']; N = m.N / K; g.P[i]['m'] = Malla(f(m.V), m.F, N / np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None], m.C)
    return f


def braç(g, nom, sh, co, wr, col, r=(2.0, 1.75, 1.15), ru=0.1, s=7, w=0.95, **o):
    """Braç de nou: espatlla, colze i canell."""
    m = tub([A(*sh), A(*co), A(*wr)], list(r), k=0.6); return g.posa(nom, rugos(m, ru, 0.8, s) if ru else m, col, w=w, **{'res': 0.14, **o})


# ---------- Cripta ----------
def rata(g):
    # Aixeca la forquilla amb totes dues mans, amb el cos enrere i la boca oberta
    PEL, PELL = '#6c5b57', '#b58578'
    treuN(g, 'br1 br2'); R = rot((0, 0, 1), 38) @ rot((1, 0, 0), -14); m = A(8.0, 12.2, 8.6); d = A(0.16, 1, -0.06); d /= np.linalg.norm(d)
    f = mouN(g, 'manec cul pala pua =ma1 ma1d ma1p =ma2 ma2d ma2p', R, m, (-2.6, 10.4, -1.0))
    mouN(g, 'mand gola', rot((1, 0, 0), 17), (0.6, 18.6, 5.2), (0, -0.5, -0.2))
    k1, k2 = f([m + d * 1.6])[0], f([m - d * 4.4])[0]
    braç(g, 'br1', (5.2, 15.2, 1.4), (9.4, 17.6, 4.4), k1 + A(0.6, -1.9, -1.2), PEL); braç(g, 'br2', (-5.0, 14.6, 1.6), (-3.2, 17.0, 7.6), k2 + A(-0.8, -1.7, -1.4), PEL, s=8)
    doblega(g, 3.0, 15.0, (1, 0, 0), -9)


POSES = dict(rata=rata)
