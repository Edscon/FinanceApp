# postures.py — postures d'atac. Cada una agafa la maqueta d'un enemic ja feta (fig_*.py) i la torna a col·locar: el que està a punt de fer
# s'ha de llegir al cos abans que al terra. El dibuix que en surt es diu com l'enemic, amb «_a» al final.
from peces import *
from mira import hexa, st

POSES = {}
def postura(f): POSES[f.__name__] = f; return f   # si no demana la maqueta (cap argument), se la fa ella mateixa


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
@postura
def rata(g):
    # Aixeca la forquilla amb totes dues mans, amb el cos enrere i la boca oberta
    PEL, PELL = '#6c5b57', '#b58578'
    treuN(g, 'br1 br2'); R = rot((0, 0, 1), 38) @ rot((1, 0, 0), -14); m = A(8.0, 12.2, 8.6); d = A(0.16, 1, -0.06); d /= np.linalg.norm(d)
    f = mouN(g, 'manec cul pala pua =ma1 ma1d ma1p =ma2 ma2d ma2p', R, m, (-2.6, 10.4, -1.0))
    mouN(g, 'mand gola', rot((1, 0, 0), 17), (0.6, 18.6, 5.2), (0, -0.5, -0.2))
    k1, k2 = f([m + d * 1.6])[0], f([m - d * 4.4])[0]
    braç(g, 'br1', (5.2, 15.2, 1.4), (9.4, 17.6, 4.4), k1 + A(0.6, -1.9, -1.2), PEL); braç(g, 'br2', (-5.0, 14.6, 1.6), (-3.2, 17.0, 7.6), k2 + A(-0.8, -1.7, -1.4), PEL, s=8)
    doblega(g, 3.0, 15.0, (1, 0, 0), -9)


@postura
def ratpenat(g):
    # Tanca les ales amunt i es deixa caure de cap, amb l'os al davant
    for s in (-1, 1): mouN(g, 'mem%d hum%d os%d urpa%d' % (s, s, s, s), rot((0, 0, 1), 26 * s) @ rot((0, 1, 0), 24 * s), (2.8 * s, 16.4, -1.0))
    mouN(g, 'trofeu pota dt', rot((1, 0, 0), -62), (0, 8.4, 0.6), (0, 0.6, 0.6)); mouN(g, 'cap or oi cr ullal barb', rot((1, 0, 0), -16), (0, 17.0, 0))
    doblega(g, -30, -20, (1, 0, 0), 30, c=(0, 13.0, 0))


@postura
def ull(g):
    # Els ganxos s'obren del tot, s'enfila sobre els nervis i la nineta s'encén
    aixafa(g, 1.24, 1.0, noms='nerv tronc'); mouN(g, 'ull llu parp cercol gan car cad', t=(0, 2.4, 0)); c = A(0, 21.0, 0); T = rot((0, 0, 1), -5) @ rot((1, 0, 0), 3); h = lambda *v: c + T @ A(*v)
    aixafa(g, 1.1, 1.1, y=21.0, noms='cercol gan car', c=(0, 4)); mouN(g, 'parp', t=T @ A(0, 0, -1.1))
    g.posa('foc', ovoide(h(0, 0, 7.75), (1.7, 3.6, 0.6), T), '#fff8dc', w=0, emet=1, res=0.09); R = np.random.default_rng(8)
    for i in range(13): a = i * 2 * np.pi / 13 + R.uniform(-0.15, 0.15); k = R.uniform(5.2, 6.6); u = lambda q: h(np.cos(a) * q, np.sin(a) * q, 9.6 - q * 0.12); g.posa('llamp%d' % i, con(u(k), u(k - R.uniform(1.6, 3.0)), 0.3, 0.05), '#ffd873', w=0, emet=1, res=0.07, ombra=0)
    g.glow(h(0, 0, 9), 15.0, '#ff8a2a', 0.5); g.glow(h(0, 0, 9.4), 6.0, '#fff0b0', 0.7); g.fanal(h(0, 0, 13), '#ffa94a', 1.0, 9.0)


@postura
def calavera(g):
    # Arrenca un tros del foc del cap i se'l posa a la mà, a punt de llançar-lo
    OS = '#e2d6bd'; treuN(g, 'hum2 cub2 ma2'); sh, co, wr = A(-4.4, 13.0, 0.6), A(-10.2, 14.0, -1.0), A(-12.0, 19.0, 2.6); os(g, 'hum2', sh, co, 0.72, OS); os(g, 'cub2', co, wr, 0.62, OS)
    ma(g, 'ma2', wr, (-0.3, 0.72, 0.62), (0.12, -0.62, 0.8), OS, 1.05, corb=0.34, sep=17, w=0.75, llarg=1.15, polze=1); p = wr + A(-1.2, 3.6, 3.6)
    flama3(g, 'bola', p, 8.6, k=1.2, inc=0.35); g.glow(p + A(0, 3.0, 0.5), 9.0, '#ff6a1c', 0.5); g.fanal(p + A(0, 2.6, 2.0), '#ff8a3a', 1.0, 8.0)
    aixafa(g, 1.04, 1.1, y=25.0, noms='fl', c=(0, 1)); doblega(g, 2.0, 14.0, (1, 0, 0.35), -9)


@postura
def guardia(g):
    # Arrenca la làpida de terra per deixar-la caure amb tot el pes
    FE = '#858790'; treuN(g, 'avl'); p = A(2.2, 0.35, 8.6); B = base((0.03, 1, -0.09), (0.16, 0.08, 1)); q = lambda x, y, z=0.0: p + B @ A(x, y, z)
    f = mouN(g, 'lapida creu cera fl dl', rot((0, 0, 1), -34) @ rot((1, 0, 0), -10), q(0, 8), (7.6, 9.4, -1.0)); w = f([q(-6.7, 6.9, -1.5)])[0]
    g.posa('avl', tub([(5.0, 16.6, 0.4), (6.0, 12.4, 2.8), w], [2.0, 1.85, 1.5], k=0.5), FE, w=0.95, brill=0.25)
    # l'altra mà deixa l'estendard i aguanta la pedra per dalt
    doblega(g, 3.0, 17.0, (1, 0, 0.5), -7, rigid={'pal punta drap =ma1 ma1d ma1p =av =br': (-9.6, 11.0, 1.0)})


@postura
def llot():
    # S'alça com una onada, amb les dues mans amunt i la gola oberta
    import fig_llot; return fig_llot.fes(atac=1)


def _rateta(g, nom, p, k, T, col='#4a3a3c'):
    """Un cap de rata que treu el morro."""
    c = A(*p); h = lambda *v: c + T @ (A(*v) * k); g.posa(nom, rugos(U(ovoide(h(0, 0, 0), A(1.9, 1.7, 2.0) * k, T), con(h(0, -0.3, 1.2), h(0, -0.7, 3.4), 1.2 * k, 0.55 * k), k=0.7 * k), 0.08, 0.6, 3), col, w=0.8, res=0.1); g.posa(nom + 'n', ovoide(h(0, -0.6, 3.9), A(0.42, 0.36, 0.36) * k, T), '#c08078', w=0.45, res=0.07)
    for s in (-1, 1): g.posa(nom + 'o%d' % s, ovoide(h(1.6 * s, 1.7, -0.4), A(1.15, 1.35, 0.35) * k, T @ rot((0, 0, 1), -24 * s)), '#8a5f5e', w=0.65, res=0.08); g.posa(nom + 'u%d' % s, ovoide(h(0.85 * s, 0.45, 1.65), A(0.4, 0.36, 0.25) * k, T), '#ff6a3a', w=0, emet=1, res=0.05); g.glow(h(0.85 * s, 0.45, 2.0), 1.8 * k, '#ff5a2a', 0.42)


@postura
def taut(g):
    # La tapa s'obre de bat a bat, una mà s'agafa a la vora i les rates treuen el cap
    OS = '#dccfb3'; B = base((-0.07, 1, -0.10), (0.02, 0.10, 1)); o = A(-0.6, 17.6, 0); q = lambda x, y, z=0.0: o + B @ A(x, y, z); treuN(g, 'dit'); mouN(g, 'tapa fx rf cr', rot(B[:, 1], 74), q(7.7, 0, 3.7))
    os(g, 'bra', q(1.6, 5.0, -0.6), q(-4.6, 3.0, 2.2), 0.62, OS); ma(g, 'mav', q(-4.8, 2.9, 2.6), B @ A(-0.8, 0.1, 0.6), B @ A(0.55, 0.1, 0.83), OS, 0.95, corb=0.62, sep=11, llarg=1.1, polze=1, w=0.75)
    for i, (x, y, z, k, a, b) in enumerate(((-1.8, -6.4, 2.0, 1.15, -14, 8), (2.4, -9.8, 2.4, 1.3, 12, -6), (-1.6, -12.6, 3.0, 1.05, -4, 10))): _rateta(g, 'rt%d' % i, q(x, y, z), k, B @ rot((0, 1, 0), a) @ rot((0, 0, 1), b), '#5a4644' if i % 2 else '#4a3a3e')
    aixafa(g, 1.25, 1.25, y=28.4, noms='ull nin', c=(-2.0, 1.0)); g.glow(q(0, -2, 2), 11.0, '#ff5a2a', 0.22)


@postura
def enterramorts(g):
    # Aixeca la pala per sobre del barret
    ABR, ABR2 = '#4a4a55', '#33323d'; treuN(g, 'br1 av1 pu1'); m = A(-8.4, 10.4, 6.0); d = A(-0.10, 1, -0.24); d /= np.linalg.norm(d)
    f = mouN(g, 'manec pala ansa =ma1 ma1d ma1p', rot((0, 0, 1), 16) @ rot((1, 0, 0), -4), m, (-2.8, 8.8, -3.4)); sh, co = A(-5.8, 15.4, -0.6), A(-11.6, 13.4, -1.6); c1 = f([m - d * 0.0])[0] + A(1.0, -2.0, -1.0)
    g.posa('br1', tub([sh, co], [2.3, 2.1]), ABR, w=1.0); g.posa('av1', con(co, c1, 2.1, 1.7), ABR, w=1.0); g.posa('pu1', torn([(0, -0.7), (2.0, -0.7), (2.2, 0.7), (0, 0.7)], c1 * 0.9 + co * 0.1, base(c1 - co, (0, 1, 0))), ABR2, w=0.75, res=0.13)
    doblega(g, 3.0, 17.0, (1, 0, -0.3), 8, rigid={'manec pala ansa =ma1 ma1d ma1p': (-10, 18, 2), 'ff': (9.4, 9.6, 8.4)})


@postura
def banyut(g):
    # La destral amunt i les banyes al davant
    PEL, FE = '#5d4641', '#827c7b'; treuN(g, 'hum1 av1 gri1'); m = A(-10.0, 12.6, 7.6); f = mouN(g, 'manec fulla ull_ =ma1 ma1d ma1p', rot((0, 0, 1), 10) @ rot((1, 0, 0), 4), m, (-3.2, 8.6, -4.6)); c1 = f([m])[0] + A(0.7, -2.6, -1.3); co = A(-15.4, 16.0, -2.4)
    g.posa('hum1', rugos(tub([(-8.4, 19.4, -0.6), co], [3.9, 2.9], k=0.6), 0.14, 0.9, 7), PEL, w=1.05, res=0.18); g.posa('av1', rugos(tub([co, c1], [3.0, 1.9]), 0.12, 0.9, 8), PEL, w=1.05, res=0.17); g.posa('gri1', aro(c1 * 0.72 + co * 0.28, 2.0, 2.65, 0.95, base(c1 - co, (0, 1, 0))), FE, w=0.85, brill=0.35, res=0.13)
    mouN(g, 'cap conc ull1 ull-1 anell orella banya esq cri tup', rot((1, 0, 0), 12), (0, 20.0, 0), (0, -1.0, 0.8)); doblega(g, 6.0, 20.0, (1, 0, -0.35), 9)


# ---------- Pantà ----------
@postura
def gripau(g):
    # El sac del coll se li infla fins a dalt: ve el rauc
    treuN(g, 'br1 =ma1 ma1d ma1p'); VERD = '#6f7f45'; aixafa(g, 1.46, 1.42, y=9.6, noms='sac', c=(0.2, 5.6)); aixafa(g, 1.0, 1.04, noms='cos ber'); mouN(g, 'tija petal pet =ma2 ma2d ma2p br2', rot((0, 0, 1), -16), (7.0, 12.0, 2.2), (0.9, 0.4, 0))
    sh, co, wr = A(-7.4, 12.4, 1.8), A(-12.2, 10.4, 2.6), A(-13.4, 14.6, 5.0); g.posa('br1', tub([sh, co, wr], [1.9, 1.5, 1.15], k=0.6), VERD, w=0.95, brill=0.25); ma(g, 'ma1', wr, (-0.35, 0.9, 0.3), (-0.2, -0.3, -0.9), VERD, 0.95, corb=0.12, sep=22, dits=4, polze=1, w=0.8)
    g.glow((0.2, 9.6, 13.0), 11.0, '#e6ee86', 0.34); doblega(g, 4.0, 16.0, (1, 0, 0), -10)


@postura
def bolet(g):
    # Agafa aire, el barret se li aixeca i les espores surten per sota
    mouN(g, 'capell taca', rot((0, 0, 1), 4) @ rot((1, 0, 0), -9), (0, 17.0, 0), (0, 2.6, 0)); mouN(g, 'coll', t=(0, 1.0, 0)); aixafa(g, 1.0, 1.07, noms='cos'); aixafa(g, 1.35, 1.3, y=7.4, noms='fum', c=(9.4, 9.8)); R = np.random.default_rng(12)
    for i in range(26):
        a = R.uniform(-2.0, 2.0); r = R.uniform(9.0, 14.5); y = R.uniform(13.0, 19.5) - 0.25 * (r - 9); k = R.uniform(0.35, 1.0) * (1.5 if i % 4 == 0 else 1); p = A(np.sin(a) * r, y, np.cos(a) * r); g.posa('esp%d' % i, rugos(esfera(p, k), 0.1, 0.5, i), '#d3e08a' if i % 3 else '#a9bf63', w=0.6, emet=0.45, res=0.09, ombra=0)
    for a, r in ((-1.0, 12), (0.2, 12), (1.2, 12)): g.glow((np.sin(a) * r, 15.5, np.cos(a) * r), 7.0, '#cfe07a', 0.34)


@postura
def cargol(g):
    # Estira el coll cap endavant i obre la boca
    f = doblega(g, 4.5, 12.0, (1, 0, 0.12), 26, c=(0, 4.5, 7.5), quiets='closca mer fin torre mt =pal =band'); k = lambda *v: f([A(*v)])[0]; n = k(0.3, 12.0, 15.6) - k(0.3, 12.0, 14.6); n /= np.linalg.norm(n); u = k(0.3, 13.0, 14.6) - k(0.3, 12.0, 14.6); B = base(u / np.linalg.norm(u), n)
    o = k(0.3, 12.6, 14.7); g.posa('gola', ovoide(o, (2.5, 2.3, 0.9), B), '#2a1015', w=0.85, res=0.09, brill=0.3)
    for i, x in enumerate((-1.6, -0.8, 0.0, 0.8, 1.6)):
        for s in (-1, 1): y = 1.95 * s * np.sqrt(max(0.0, 1 - (x / 2.5) ** 2)); g.posa('dent%d%d' % (i, s), con(o + B @ A(x, y, 0.55), o + B @ A(x * 0.9, y - 1.25 * s, 0.85), 0.46, 0.05), '#f0e6cf', w=0.5, res=0.07)


@postura
def mosquit(g):
    # Ales amunt i l'agulla a punt
    for s in (-1, 1): mouN(g, 'ala%d0 ala%d1' % (s, s), rot((0, 0, 1), 16 * s), (1.6 * s, 18.0, -2.6))
    mouN(g, 'cap viro agulla gota ulle vid bri corr =ala copa cin siv', rot((0, 1, 0), 30) @ rot((1, 0, 0), -14), (0, 20.0, 0.5), (0.4, 0.6, 0.6)); mouN(g, 'pap ban', rot((1, 0, 0), 30), (0, 15.0, -1.6)); mouN(g, 'bossa nansa cru md', rot((1, 0, 0), 24), (0, 16.0, 2.0), (-1.5, 0.6, -1.0))
    doblega(g, -30, -20, (1, 0, -0.4), 13, c=(0, 16.0, 0))


@postura
def trito(g):
    # Galtes plenes i tres raigs alhora, amb el trident enlaire
    BLAU, AIG = '#4f8487', '#8fe6e0'; treuN(g, 'raig go br1'); m = A(-8.6, 11.6, 5.6); d = A(-0.10, 1, -0.06); d /= np.linalg.norm(d)
    f = mouN(g, 'pal creu pu =ma1 ma1d ma1p', rot((0, 0, 1), 15), m, (-2.8, 6.4, -2.6)); sh, co = A(-4.6, 14.6, 1.0), A(-10.4, 13.2, -0.6); g.posa('br1', tub([sh, co, f([m])[0] + A(0.8, -1.3, -0.8)], [1.7, 1.45, 1.05], k=0.5), BLAU, w=0.95, res=0.13, brill=0.35)
    c = A(0.3, 20.0, 1.8); T = rot((0, 0, 1), 5) @ rot((1, 0, 0), 5); p = c + T @ A(0, -1.8, 6.6)
    for i, a in enumerate((-46, 8, 62)): r = np.radians(a); D = A(np.sin(r), -0.12, np.cos(r)); P = corba([p, p + D * 4 + A(0, 0.5, 0), p + D * 9 + A(0, -0.6, 0), p + D * 13 + A(0, -3.2, 0)], pas=8); g.posa('raig%d' % i, tubm(P, np.linspace(0.7, 0.4, len(P)), 10), AIG, w=0.6, emet=0.55, brill=0.6, ombra=0); [g.posa('go%d%d' % (i, j), ovoide(P[-1] + D * e + A(0, -e * 0.7, 0), (k, k * 1.3, k)), AIG, w=0.5, emet=0.55, res=0.08, ombra=0) for j, (e, k) in enumerate(((1.4, 0.6), (2.6, 0.38)))]
    g.glow(p + A(1, -0.5, 4), 9.0, '#7fe0d8', 0.42); g.fanal(p + A(0, -0.5, 6), '#7fe0d8', 0.7, 5.0); aixafa(g, 0.98, 1.07, y=18.0, noms='cap', c=(0.3, 1.8)); doblega(g, 4.0, 16.0, (1, 0, 0), 7, rigid={'pal creu pu =ma1 ma1d ma1p': (-10, 18, 3)})


@postura
def aranya(g):
    # Deixa la mitja i s'alça: potes de davant enlaire, agulles com punyals i ullals oberts
    NEG, MAR, OS = '#3b3039', '#b05a34', '#dccfb4'; treuN(g, 'fv fh =fil pt-12 pt12 pm ag bo ds'); mig = lambda V, N, q: hexa(NEG) + (hexa(MAR) - hexa(NEG)) * st(1.9, 1.3, np.linalg.norm(V - q, axis=1))[:, None]
    for s in (-1, 1):
        P = corba([(3.0 * s, 9.0, 3.4), (8.6 * s, 15.0, 5.6), (13.4 * s, 23.4, 6.4), (14.6 * s, 29.6, 8.4), (11.6 * s, 34.0, 11.0)], pas=8); r = np.interp(np.linspace(0, 1, len(P)), [0, 0.35, 0.5, 0.8, 1], [1.15, 1.0, 1.15, 0.62, 0.12]); g.posa('pt%d2' % s, tubm(P, r, 10), NEG, w=0.95, pell=lambda V, N, q=P[17]: mig(V, N, q))
        for i in range(7, len(P) - 4, 4): t = P[i + 1] - P[i]; t /= np.linalg.norm(t); n = np.cross(t, A(0, 0, 1)); n /= np.linalg.norm(n); g.raya([P[i] + n * r[i] * 0.9 * s, P[i] + n * (r[i] + 0.9) * s + t * 0.5], 0.22, marge=1.2)
        h_ = A(9.4 * s, 9.0, 12.6); P = corba([(2.6 * s, 8.0, 5.4), (7.0 * s, 12.6, 8.6), (10.4 * s, 12.0, 11.0), h_], pas=8); g.posa('pm%d' % s, tubm(P, np.interp(np.linspace(0, 1, 25), [0, 0.45, 1], [1.0, 0.95, 0.5]), 10), NEG, w=0.95, pell=lambda V, N, q=P[9]: mig(V, N, q)); d = A(0.42 * s, -0.86, 0.35); d /= np.linalg.norm(d)
        g.posa('ag%d' % s, con(h_ - d * 2.4, h_ + d * 8.6, 0.56, 0.12), OS, w=0.6, emet=0.25, brill=0.4, res=0.09); g.posa('bo%d' % s, esfera(h_ - d * 2.4, 0.72), OS, w=0.65, brill=0.4, res=0.09)
        for k in (-1, 1): dit(g, 'ds%d%d' % (s, k), [h_ + A(-0.4 * s, 0.4 * k, -0.5), h_ + A(0.2 * s, 0.75 * k, 0.45), h_ + A(0.55 * s, 0.15 * k, 0.5)], 0.42, 0.24, '#594853', w=0.65)
        mouN(g, 'que%d =ull%d' % (s, s), rot((0, 0, 1), 24 * s), (1.0 * s, 7.8, 7.6), (0.2 * s, 0.3, 0.2))
    g.posa('gola', ovoide((0, 7.0, 8.4), (1.5, 1.8, 0.9)), '#3a0f0f', w=0.5, res=0.09); doblega(g, 2.0, 11.0, (1, 0, 0), -15, quiets='pt-10 pt10 pt-11 pt11 cap_')
