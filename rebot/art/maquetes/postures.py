# postures.py — postures d'atac. Cada una agafa la maqueta d'un enemic ja feta (fig_*.py) i la torna a col·locar: el que està a punt de fer
# s'ha de llegir al cos abans que al terra. El dibuix que en surt es diu com l'enemic, amb «_a» al final.
from peces import *
from mira import hexa, st

POSES = {}
def postura(f): POSES[f.__name__.rstrip('_')] = f; return f   # si no demana la maqueta (cap argument), se la fa ella mateixa; «corda_» és l'enemic, que «corda» ja és una eina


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


def full(g, U=None, alt=None, y0=None):
    """Fa més gran el full perquè hi càpiga una arma alçada. El personatge no canvia de mida."""
    g.U, g.alt, g.y0 = U or g.U, alt or g.alt, y0 or g.y0; g.W, g.H = int(g.U * g.px), int(g.alt * g.px)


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


# ---------- Brasa ----------
@postura
def bomba(g):
    # La metxa ja és a baix: el ferro s'esquerda, es veu el foc de dins i s'agafa el cap amb totes dues mans
    PELL, CORD = '#6b6470', '#b79a66'; c = A(0, 12.4, 0); T = rot((0, 0, 1), 7) @ rot((1, 0, 0), -4); h = lambda *q: c + T @ A(*q); es = esfera(c, 9.02); treuN(g, 'metxa fl gu ma2 br2 ma1 br1 suor')
    g.posa('foc', esfera(h(0, 0, -0.9), 8.25), '#ff8a26', w=0, emet=1, res=0.2, pell=lambda V, N: hexa('#ffd25e') + (hexa('#f2571a') - hexa('#ffd25e')) * st(1.0, 5.0, np.hypot(((V - c) @ T)[:, 0], (((V - c) @ T)[:, 1] + 3.7) * 1.6))[:, None]); R = np.random.default_rng(4)
    for x, y, a, n in ((-4.6, -1.6, 150, 7), (4.6, -1.6, 25, 7), (-0.4, 4.6, 80, 5), (-3.6, -6.0, 235, 5), (3.4, -6.2, -60, 5), (-6.6, 3.2, 100, 5), (6.6, 2.4, 60, 5)):
        P = []; q = A(x, y); a = np.radians(a)
        for _ in range(n):
            if np.hypot(*q) > 8.3: break
            P.append(toca(es, h(q[0], q[1], 0), T @ A(0, 0, -1))[0]); a += R.uniform(-0.9, 0.9); q = q + A(np.cos(a), np.sin(a)) * 0.95
        if len(P) > 2: g.raya(P, 0.85, c='#ff5a14', marge=0.7); g.raya(P, 0.4, c='#ffd26a', marge=0.75)
    f = aixafa(g, 1.06, 1.10, y=4.0, noms='cos dins foc cercol rb coll ull nin cel d1 d-1'); p = f([h(0.1, 10.4, 0.2)])[0]
    corda(g, 'metxa', corba([p - A(0, 0.6, 0), p + A(0.2, 1.0, 0.2), p + A(1.0, 1.9, 0.5)], pas=8), 0.8, CORD, w=0.7); q = p + A(1.0, 1.2, 0.8); flama3(g, 'fl', q, 9.0, k=1.35, inc=0.15); g.glow(q + A(0, 3, 0), 12.0, '#ff8a2a', 0.5); g.glow(q + A(0, 1.6, 0), 5.0, '#ffe6b0', 0.6); g.glow(h(0, -3.6, 9), 8.0, '#ff7a1e', 0.42); g.fanal(q + A(0, 2.0, 3.0), '#ffa040', 1.3, 11.0); g.fanal(h(0, -4, 13), '#ff8a2a', 0.8, 7.0)
    for i, (x, y) in enumerate(((5.4, 4.0), (-4.6, 5.0), (6.6, 0.6), (-6.4, 1.8), (3.6, 7.6), (-2.6, 8.6), (8.6, 5.6))): g.posa('gu%d' % i, ovoide(q + g.R.T @ A(x, y, 0), (0.3, 0.3, 0.3)), '#ffd070', w=0, emet=1, res=0.07, ombra=0)
    for s in (-1, 1):
        sh, co, wr = f([h(8.3 * s, 1.6, 1.4)])[0], A(16.2 * s, 15.6, 2.0), A(10.6 * s, 20.0, 4.4); g.posa('br%d' % s, tub([sh, co, wr], [1.05, 0.95, 0.85], k=0.4), PELL, w=0.9, res=0.12); ma(g, 'ma%d' % s, wr, (-0.86 * s, 0.62, 0.05), (0.45 * s, 0.55, 0.70), PELL, 1.15, corb=0.30, sep=15, w=0.8, polze=s)


@postura
def caliu(g):
    # S'abalança amb les urpes enlaire i les flames enrere
    CAR, CAR2 = '#322b31', '#57494f'; treuN(g, 'br2 ma2 fl br1 ma1'); aixafa(g, 1.22, 1.12, y=16.8, noms='cab'); mouN(g, 'de', t=(0, -0.7, 0.3))
    for s in (-1, 1):
        sh, co, wr = A(7.0 * s, 12.8, 1.4), A(13.2 * s, 14.4, 0.6), A(13.8 * s, 20.4, 4.2); g.posa('br%d' % s, rugos(tub([sh, co, wr], [1.4, 1.25, 1.05], k=0.4), 0.12, 0.8, 5 + s), CAR, w=0.95, res=0.12); ma(g, 'ma%d' % s, wr, (-0.30 * s, 0.82, 0.48), (0.1 * s, 0.42, -0.9), CAR2, 1.2, corb=0.42, sep=27, dits=3, polze=-s, llarg=1.1, w=0.85, urpa='#ffb52e'); g.glow(wr + A(-0.8 * s, 4.0, 2.6), 4.6, '#ff8a2a', 0.34)
    doblega(g, 3.0, 13.0, (1, 0, -0.25), 13)


@postura
def follet(g):
    # Aparta la careta robada, ensenya la cara de debò i alça el punyal
    cos = tub([(0.2, 21.0, 0), (-0.4, 15.4, 0), (1.2, 9.6, -0.4), (-1.2, 5.2, -0.4)], [7.0, 5.8, 3.9, 2.2], k=2.4)
    mouN(g, 'mascara llag pal =ma2 ma2d ma2p pu2', rot((0, 0, 1), -26) @ rot((0, 1, 0), 34), (3.9, 20.4, 7.0), (8.4, -5.4, -2.4))
    mouN(g, 'punyal creu pom =ma1 ma1d ma1p pu1', rot((0, 0, 1), -152), (-11.4, 11.6, 3.0), (-1.4, 10.6, 2.6)); mouN(g, 'ullv ninv boca dv', t=(1.9, 0.2, 0.7)); aixafa(g, 1.32, 1.24, y=19.6, noms='ullv ninv boca dv', c=(-0.4, 6.4))
    p, n = toca(cos, (4.0, 22.6, 0), (0, 0, -1)); B = base((0, 1, 0), n); g.posa('ullw', placa([(2.4, -0.7), (0.7, -1.5), (-1.7, -1.1), (-2.5, 0.2), (-0.4, 1.2), (1.6, 1.1)][::-1], 0.35, p, B @ rot((0, 0, 1), 20), r=0.1, suau=True), '#fff6ff', w=0.6, emet=1, res=0.08); g.posa('ninw', ovoide(p + B @ A(-0.5, -0.15, 0.45), (0.40, 0.95, 0.2), B), '#2a0f4a', w=0, emet=1, res=0.05); g.glow(p + B @ A(0, 0, 1), 4.2, '#ffffff', 0.35)
    aixafa(g, 1.10, 1.06, y=21.0, noms='ll0 ll1 ll2 cl'); g.glow((0, 20, 8), 9.0, '#c9a8ff', 0.30)


@postura
def braser(g):
    # Alça el braser tant com pot i el foc creix: és el que torna la vida als altres
    PELL, FE, FE2 = '#a8705a', '#6c676d', '#48444c'; treuN(g, 'hum ma-1 ma1 av gri cad'); full(g, alt=58, y0=54.6); H = 6.6; o = A(0.2, 27.8 + H, 1.4); To = rot((0, 0, 1), 3); u = lambda *q: o + To @ A(*q)
    mouN(g, 'bol rb car fl nansa', t=(0, H, 0)); aixafa(g, 1.42, 1.2, y=30.4 + H, noms='fl', c=(0.2, 1.4)); mouN(g, 'cap cel b0 b1 b2 big', rot((1, 0, 0), -15), (0.3, 18.0, 3.0), (0, -0.4, 0.3))
    for s in (-1, 1):
        k = u(10.9 * s, 0.6, 0.2); sh, co = A(8.0 * s, 17.0, -0.6), A(13.8 * s, 24.6, -0.4); g.posa('hum%d' % s, rugos(tub([(6.6 * s, 15.6, -0.6), sh, co], [3.4, 3.2, 2.5], k=0.8), 0.07, 1.2, 5), PELL, w=1.05, res=0.15); c1 = puny(g, 'ma%d' % s, k, (0, 0, 1), k - co, PELL, 0.48, 1.35, w=0.85, ma=s); g.posa('av%d' % s, tub([co, c1], [2.4, 1.6]), PELL, w=1.05, res=0.15); t = c1 * 0.72 + co * 0.28; g.posa('gri%d' % s, aro(t, 1.7, 2.35, 0.9, base(c1 - co, (0, 0, 1))), FE, w=0.8, brill=0.35, res=0.12)
        cadena(g, 'cad%d' % s, corba([t + A(0.6 * s, -1.6, 0.6), (15.4 * s, 20.6, 3.0), (12.0 * s, 12.6, 5.6), (7.2 * s, 9.2, 6.0)], pas=8), FE2, 1.25, w=0.55)
    R = np.random.default_rng(3)
    for i in range(16): a = R.uniform(-1.3, 1.3); r = R.uniform(9, 17); g.posa('es%d' % i, ovoide(u(0, 6, 1) + g.R.T @ A(np.sin(a) * r, np.cos(a) * r * 0.75, 4), A(1, 1.3, 1) * R.uniform(0.2, 0.42)), '#ffd070', w=0, emet=1, res=0.07, ombra=0)
    g.glow(u(0, 8.0, 2), 19.0, '#ff7a1e', 0.30)


# ---------- Geoda ----------
def _maniga(g, k, sh, co, wr, col, puny_, volant):
    """Màniga de casaca amb puny d'or i volant de blonda."""
    sh, co, wr = A(*sh), A(*co), A(*wr); u = wr - co; u /= np.linalg.norm(u); g.posa('hum%s' % k, tub([sh, co], [2.1, 1.9]), col, w=1.0, res=0.14); g.posa('av%s' % k, con(co, wr - u * 0.4, 1.8, 1.5), col, w=1.0, res=0.13); g.posa('pun%s' % k, torn([(0, -1.4), (1.7, -1.4), (2.3, 0.0), (2.1, 0.25), (0, 0)], wr - u * 0.2, base(u, (0, 0.3, 1))), puny_, w=0.8, res=0.12)
    g.posa('pum%s' % k, torn([(0, -0.6), (1.5, -0.5), (2.0, 0.75), (0, 0.4)], wr + u * 0.1, base(u, (0, 0.3, 1)), ang=lambda a, r, y: 1 + 0.10 * np.sin(11 * a)), volant, w=0.65, res=0.11)


@postura
def mirall(g):
    # Es tapa amb el mirall i el fa servir d'ariet: només treu els ulls per sobre
    CAS, OS = '#5f4486', '#ddd0b8'; o = A(8.6, 16.4, 8.6); B = base((-0.05, 1, 0.06), (0.05, 0.02, 1)); m = lambda x, y, z=0.0: o + B @ A(x, y, z); treuN(g, 'ma1 ma2 pinta pua hum av pun manec')
    f = mouN(g, 'vidre dors marc vol coron cv ' + ' '.join('per%d' % i for i in range(10)), rot((0, 1, 0), -12) @ rot((0, 0, 1), 9) @ rot((1, 0, 0), 13), o, (-7.4, -6.6, 5.4))
    for s in (-1, 1): q, q2 = f([m(5.1 * s, 0.6), m(5.1 * s, 2.6)]); co = A(10.6 * s + 0.6, 8.6, 5.6); c1 = puny(g, 'ma%d' % s, q, q2 - q, A(-0.45 * s, 0.05, 0.9), OS, 0.75, 1.0, w=0.8, ma=-s); _maniga(g, s, (5.0 * s, 13.8, 0.4), co, c1, CAS, '#b98a46', '#eee8ea')
    doblega(g, 3.0, 15.0, (1, 0, 0.12), 11)


@postura
def prisma(g):
    # Posa l'espelma darrere del vidre: hi entra llum blanca i en surten els tres colors
    HAB, OR, PELL = '#3f3a6b', '#c79d4a', '#a99bb4'; c = A(0.1, 26.0, 0.6); T = rot((0, 0, 1), -7) @ rot((1, 0, 0), 5); h = lambda *q: c + T @ A(*q); treuN(g, 'man-1 man1 bocam ma-1 ma1 gem'); m = A(0.4, 9.0, 9.2); e = A(-11.6, 20.6, 5.4)
    mouN(g, 'cera deg fl', t=e - m); aixafa(g, 1.25, 1.25, y=e[1] + 2.8, noms='fl', c=(e[0], e[2]))
    for s, co, wr in ((-1, A(-9.4, 12.2, 2.0), None), (1, A(9.6, 11.6, 3.0), A(13.4, 15.2, 6.6))):
        if wr is None: wr = puny(g, 'ma-1', e + A(0, -1.4, 0), (0, 1, 0), (-0.5, 0.2, 0.7), PELL, 1.05, 0.95, w=0.75)
        else: ma(g, 'ma1', wr, (0.35, 0.72, 0.6), (0.2, 0.4, -0.9), PELL, 1.0, corb=0.12, sep=17, polze=-1, w=0.75)
        u = wr - co; u /= np.linalg.norm(u); g.posa('man%d' % s, tub([A(4.4 * s, 13.4, 1.4), co, wr - u * 0.8], [2.0, 2.5, 2.7], k=0.9), HAB, w=1.0, res=0.15); g.posa('bocam%d' % s, torn([(0, -0.6), (2.6, -0.6), (3.0, 0.5), (2.5, 0.6), (0, 0.2)], wr - u * 0.3, base(u, (0, 1, 0.2))), OR, w=0.75, res=0.12)
    p0 = e + A(0.2, 5.4, 0.4); p1 = h(-4.6, 0.6, 2.2); g.posa('blanca', con(p0, p1, 0.45, 0.75), '#fffdf4', w=0, emet=1, ombra=0, res=0.1); g.glow((p0 + p1) / 2, 4.0, '#ffffff', 0.4); o = h(4.4, -1.4, 2.4)
    for i, (x, y, z, col) in enumerate(((17.6, 27.6, 9.0, '#ff5a78'), (18.0, 21.6, 12.0, '#ffc64a'), (15.6, 15.8, 15.0, '#59d8ff'))): p = A(x, y, z); d = p - o; g.posa('raig%d' % i, con(o, p, 0.32, 1.05), col, w=0, emet=1, ombra=0, res=0.11); g.posa('nucli%d' % i, con(o + A(0, 0, 0.5), p + A(0, 0, 0.9), 0.1, 0.42), '#ffffff', w=0, emet=1, ombra=0, res=0.08); g.glow(p, 4.6, col, 0.5); g.glow((o + p) / 2, 4.0, col, 0.3)
    aixafa(g, 1.22, 1.16, y=26.1, noms='blanc iris nin bri', c=(0.1, 3.6)); g.glow(h(0, 0, 4), 10.0, '#e6dcff', 0.34)


@postura
def reflex(g):
    # Mig cos ja és fora: les dues urpes al davant i la boca de bat a bat
    FOSC, FOSC2 = '#33203f', '#4b2e58'; c = A(2.2, 21.0, 6.0); treuN(g, 'dv br1 br2 ma2'); aixafa(g, 1.45, 1.16, y=19.6, noms='boca dd de', c=(2.2, 9.6)); aixafa(g, 1.15, 1.15, y=21.9, noms='ull', c=(2.2, 9.8)); mouN(g, 'capu cara coll ull boca dd de', rot((1, 0, 0), 9), c, (-1.4, -2.2, 3.4))
    for s, co, wr in ((-1, A(-9.8, 14.6, 5.0), A(-10.2, 20.6, 11.0)), (1, A(11.8, 13.4, 6.4), A(13.0, 19.6, 11.6))): g.posa('br%d' % s, tub([A(4.4 * s + 0.8, 16.2, 3.0), co, wr], [2.2, 1.9, 1.4], k=0.5), FOSC, w=1.0, res=0.14); ma(g, 'ma%d' % s, wr, (-0.22 * s, 0.72, 0.62), (0.1 * s, 0.55, -0.82), FOSC2, 1.35, corb=0.36, sep=22, urpa='#ffb8ec', polze=-s, llarg=1.12, w=0.85)
    g.fanal((1, 16, 14), '#ff5fd0', 0.7, 8.0)


@postura
def diapaso(g):
    # Alça el diapasó i deixa anar la nota amb tota la panxa
    SOB, PELL = '#e3dad6', '#bda2ae'; full(g, alt=50, y0=46.6); treuN(g, 'br2'); m = A(10.0, 12.0, 5.6); f = mouN(g, 'manec bola forca =ma2 ma2d ma2p', rot((0, 0, 1), -11), m, (1.6, 5.6, -0.6)); w = f([m + A(0.5, 0.6, -2.6)])[0]
    g.posa('br2', tub([(6.2, 13.8, 0.2), (12.4, 12.0, 0.6), w], [2.6, 2.7, 2.5], k=0.6), SOB, w=1.0, res=0.15); c = A(0.1, 20.4, 1.0); T = rot((0, 0, 1), 5) @ rot((1, 0, 0), -17); h = lambda *q: c + T @ A(*q)
    n_ = 'cap gola lleng camp dents cel ton cr'; aixafa(g, 1.10, 1.06, y=16.5, noms=n_, c=(0.1, 1.0)); mouN(g, n_, rot((1, 0, 0), -7), (0, 17.0, 0)); aixafa(g, 1.0, 1.05, noms='cos sotana sobrep'); p = h(0, -3.2, 9.0)
    for i, r in enumerate((5.0, 8.4, 11.8)): g.raya([p + g.R.T @ A(np.cos(a) * r, np.sin(a) * r * 0.86 - 0.4 * i, 0) for a in np.linspace(np.radians(196), np.radians(300), 26)], 0.75 - 0.14 * i, c='#e9d2ff', marge=60, a=0.95 - 0.2 * i)
    g.glow(p, 8.0, '#c9a0ff', 0.36)


# ---------- Torre ----------
def _cap_a(d, e):
    """Gir que porta la direcció d a la direcció e."""
    d, e = A(*d) / np.linalg.norm(d), A(*e) / np.linalg.norm(e); k = np.cross(d, e); return rot(k, np.degrees(np.arctan2(np.linalg.norm(k), d @ e)))


@postura
def corda_(g):
    # A la baioneta: el mosquet baixat amb totes dues mans, el cos endavant i la mandíbula oberta
    VER, VER2, FUS, BLA, OR, FE = '#a5382f', '#7c2824', '#b58d5c', '#e8dfd0', '#cfa148', '#8d8b92'; esc = lambda c, s=3: taques(c, FUS, 1.7, 0.36, s, 0.05)
    treuN(g, 'culata cano anl baion gall ma2 br2 av2 pu2 br1 av1 col1 pu1 ma1'); mouN(g, 'mand d2 bar', t=(0, -1.15, 0.35)); f = doblega(g, 7.5, 16.0, (1, 0, -0.10), 13); m0 = A(-6.6, 11.0, 1.6); d = A(0.40, -0.13, 0.90); d /= np.linalg.norm(d)
    B = base(d, (-0.9, 0, 0.40)); q = lambda x, y, z=0.0: m0 + B @ A(x, y, z); g.posa('culata', placa([(-0.5, -1.5), (2.0, -1.5), (1.2, 3.6), (0.62, 6.2), (0.62, 17.0), (-0.62, 17.0), (-0.62, 6.2), (-0.7, 3.6)], 0.62, m0, B, r=0.2), '#6f4a32', w=0.95, res=0.12); g.posa('cano', con(q(-0.75, 6.0), q(-0.6, 20.6), 0.48, 0.44), FE, w=0.75, brill=0.5, res=0.09)
    for y in (9.0, 15.0): g.posa('anl%d' % y, torn([(0, -0.35), (1.0, -0.35), (1.0, 0.35), (0, 0.35)], q(-0.2, y), B), OR, w=0.55, brill=0.5, res=0.09)
    g.posa('baion', placa([(-0.62, 0), (0.62, 0), (0.55, 5.0), (0, 8.0), (-0.55, 5.0)], 0.28, q(-0.6, 19.6), B @ rot((0, 1, 0), 28), r=0.03, bisell=0.4), '#c9c7cd', w=0.8, brill=0.7, res=0.08)
    for n, s, y, co, u_ in (('1', -1, 3.6, A(-10.2, 11.4, -1.0), 1), ('2', 1, 11.6, A(6.4, 9.6, 8.0), 1)):
        sh = f([(6.0 * s, 15.6, 0.2)])[0]; m = q(0.0, y); c = puny(g, 'ma' + n, m, d, m - co, BLA, 0.85, 1.08, w=0.8, ma=u_); g.posa('br' + n, con(sh, co, 1.75, 1.6), VER, w=1.0, res=0.13, pell=esc(VER, 7)); u = c - co; u /= np.linalg.norm(u); g.posa('av' + n, con(co, c - u * 0.3, 1.65, 1.45), VER, w=1.0, res=0.13, pell=esc(VER, 8)); g.posa('col' + n, esfera(co, 1.75), VER2, w=0.8, res=0.13); g.posa('pu' + n, torn([(0, -1.0), (1.85, -1.0), (1.95, 0.3), (0, 0.3)], c - u * 0.3, base(u, (0, 1, 0))), OR, w=0.7, brill=0.4, res=0.11)


@postura
def engranatge(g):
    # Carrega el puny per sobre del cap i esbufega vapor
    BRO, FE, CUIR = '#b98a48', '#77747c', '#5a3b2c'; c = A(0, 16.0, 0); treuN(g, 'esp hum col ma av puny'); aixafa(g, 1.45, 1.35, y=25.0, noms='fum', c=(-7.0, -2.4)); doblega(g, 8.0, 16.0, (0, 0, 1), 7, c=(0, 8, 0)); T = rot((0, 0, 1), 14)
    for s, sh, co, m, ax in ((-1, c + T @ A(-8.6, 2.4, 0.4), A(-16.4, 19.6, -1.6), A(-13.0, 26.6, 3.6), (1, 0.35, 0.3)), (1, c + T @ A(8.4, -0.4, 0.4), A(13.6, 12.0, 5.0), A(10.0, 9.0, 12.4), (1, 0.2, -0.2))):
        g.posa('esp%d' % s, torn([(0, -1.1), (2.4, -1.1), (2.4, 1.1), (0, 1.1)], sh, base(sh - c, (0, 0, 1)), ang=lambda a, r, y: 1 + 0.10 * np.sign(np.cos(9 * a)) * (r > 1.5)), BRO, w=0.9, brill=0.45, res=0.12); g.posa('hum%d' % s, con(sh, co, 1.1, 1.0), FE, w=0.9, brill=0.45, res=0.12); g.posa('col%d' % s, esfera(co, 1.55), BRO, w=0.85, brill=0.45, res=0.12)
        c1 = puny(g, 'ma%d' % s, m, ax, m - co, CUIR, 0.45, 1.75, ma=s, w=0.95); g.posa('av%d' % s, con(co, c1, 1.15, 1.5), FE, w=0.95, brill=0.45, res=0.13); u = c1 - co; u /= np.linalg.norm(u); g.posa('puny%d' % s, torn([(0, -1.6), (2.0, -1.6), (2.5, 0.4), (2.2, 0.8), (0, 0.6)], c1 - u * 0.4, base(u, (0, 1, 0))), BRO, w=0.85, brill=0.45, res=0.12, pell=taques(BRO, '#5f8a78', 1.9, 0.34, 7, 0.06))


@postura
def sorra(g):
    # El rei fa trontollar el rellotge a cops: s'aguanta en dues potes i la sorra s'escampa
    aixafa(g, 1.32, 1.32, y=11.0, noms='rei cor cp cq', c=(-1.5, 2.0)); g.glow((0, 10, 5), 9.0, '#ffd060', 0.34); g.fanal((0, 12, 10), '#ffc040', 0.6, 8.0); doblega(g, -30, -20, (0, 0, 1), 12, c=(6.6, 0, 0)); R = np.random.default_rng(6)
    for i, (y0, r, a0, a1, w_) in enumerate(((1.6, 11.0, -2.3, 1.5, 0.95), (4.2, 12.6, -1.5, 2.1, 0.75), (7.4, 11.6, -2.6, 0.5, 0.6))):
        t = np.linspace(a0, a1, 46); P = np.stack([np.sin(t) * r, y0 + 2.4 * (t - a0) / (a1 - a0) + 0.35 * np.sin(t * 5), np.cos(t) * r * 0.9], 1); g.posa('vol%d' % i, tubm(P, w_ * np.sin(np.linspace(0.12, np.pi - 0.05, 46)) ** 0.7, 9), '#e9b548', w=0.65, emet=0.4, ombra=0)
    for i in range(30): a = R.uniform(-2.4, 2.2); r = R.uniform(9.5, 15); g.posa('gr%d' % i, esfera((np.sin(a) * r, R.uniform(0.6, 12), np.cos(a) * r * 0.9), R.uniform(0.18, 0.42)), '#f2c860', w=0.35, emet=0.5, ombra=0, res=0.08)


@postura
def pendol(g):
    # La destral puja fins a l'altra punta: el que ve ara és el cop
    mouN(g, 'vara fulla disc crn sang', rot((0, 0, 1), -92), (0, 23.6, 4.6), (0, 0, 0.6)); mouN(g, 'cad1 pes1', rot((0, 0, 1), 40), (6.6, 27.0, 1.6)); mouN(g, 'cad-1 pes-1', rot((0, 0, 1), -16) @ rot((1, 0, 0), 24), (-6.6, 27.0, 1.6)); T = rot((0, 0, 1), -5); c = A(0, 24.4, 0.2) + T @ A(0, 6.2, 4.1)
    for s in (-1, 1): g.glow(c + T @ A(1.75 * s, 0.15, 1.6), 4.2, '#ff7a1a', 0.55)
    g.raya([A(0, 23.6, 5.4) + A(np.sin(a), -np.cos(a), 0) * 17.5 for a in np.radians(np.linspace(-56, -8, 26))], 0.7, c='#e8dccb', marge=60, a=0.55); g.raya([A(0, 23.6, 5.4) + A(np.sin(a), -np.cos(a), 0) * 13.5 for a in np.radians(np.linspace(-48, -14, 20))], 0.45, c='#e8dccb', marge=60, a=0.45); doblega(g, 6.0, 30.0, (0, 0, 1), -8)


# ---------- Hort ----------
@postura
def porquet(g):
    # Abaixa la llança i s'aguanta l'olla amb l'altra pota: ve l'envestida
    PELL, PEU = '#ad7a69', '#4b3b3a'; treuN(g, 'br1 br2 ma1 ma2'); d = A(0.33, 0.94, -0.04); m = A(8.6, 10.4, 7.8); e = A(0.34, -0.14, 0.93); e /= np.linalg.norm(e); p = A(-9.4, 8.4, 4.0); L = 'ast ptast man_ agafa poma fpoma ceba'; mouN(g, L, _cap_a(d, e), m, p - m)
    doblega(g, 2.0, 13.0, (1, 0, 0), 11, quiets=L); sh, co = A(-6.8, 11.6, 3.4), A(-11.6, 9.4, -0.8); c1 = puny(g, 'ma1', p, e, p - co, PEU, 0.42, 1.3, dits=2, ma=1, w=0.85); g.posa('br1', tub([sh, co, c1], [2.3, 2.1, 1.5], k=0.7), PELL, w=1.0)
    k = A(9.4, 18.4, 3.6); co = A(11.4, 13.2, 3.0); c2 = puny(g, 'ma2', k, (0.1, 0.1, 1), k - co, PEU, 0.42, 1.25, dits=2, ma=-1, w=0.85); g.posa('br2', tub([A(6.8, 12.0, 3.4), co, c2], [2.3, 2.1, 1.5], k=0.7), PELL, w=1.0)


@postura
def mandragora(g):
    # Deixa de demanar silenci: allarga les dues mans, amb el collar obert a punt
    ARR = '#a58a6c'; c = A(-0.7, 21.6, 0.9); T = rot((0, 0, 1), 5) @ rot((1, 0, 0), 5); h = lambda *v: c + T @ A(*v); treuN(g, 'br1 br2 palm2 index dq polz'); m = A(-9.8, 12.4, 4.6); f = mouN(g, 'corr collar pun anec xapa =ma1 ma1d ma1p', rot((0, 0, 1), -14) @ rot((1, 0, 0), -30), m, (-3.4, 7.4, 6.0)); w = f([m + A(0.4, 0.4, -1.8)])[0]
    co = A(-12.6, 14.4, 2.0); g.posa('br1', U(tub([h(-3.0, -5.0, 0.4), co, w], [1.4, 1.15, 0.9], k=0.5), esfera(co, 1.3), k=0.5), ARR, w=0.95, res=0.13); co, wr = A(10.4, 13.0, 3.4), A(11.4, 18.0, 9.6); g.posa('br2', U(tub([h(3.0, -5.6, 0.4), co, wr], [1.45, 1.2, 0.95], k=0.5), esfera(co, 1.35), k=0.5), ARR, w=0.95, res=0.13); ma(g, 'ma2', wr, (-0.15, 0.70, 0.66), (0.1, 0.5, -0.84), ARR, 1.25, corb=0.34, sep=21, polze=-1, llarg=1.25, w=0.8)
    doblega(g, 12.0, 20.0, (1, 0, 0), 10, c=(0, 12, 0))


# ---------- Pont ----------
@postura
def titella(g):
    # La mà morta s'alça d'una estrebada i els fils li surten dels dits com un fuet
    FUS, FIL, OC = '#a07a55', '#cfa8ff', '#b0853c'; treuN(g, 'br1 av1 =co1 palma dm =fil0 pun-1'); sh, co, wr = A(-2.7, 17.7, 0.2), A(-9.6, 18.6, 1.0), A(-12.4, 24.6, 4.6)
    g.posa('br1', con(sh, co, 0.8, 0.7), FUS, w=0.8, res=0.12); g.posa('av1', con(co, wr, 0.68, 0.58), FUS, w=0.8, res=0.12); g.posa('co1', ovoide(co, (1.05, 1.05, 1.05)), '#7d5c40', w=0.75, res=0.11, brill=0.2); ma(g, 'ma1', wr, (0.35, 0.80, 0.50), (-0.35, 0.45, -0.8), FUS, 0.85, corb=0.20, sep=20, polze=1, llarg=1.15, w=0.7); g.posa('fil0', tubm(corba([A(-7.4, 35.6, 1.4), A(-10.2, 31.0, 3.0), wr + A(0, 0.5, 0)], pas=12), 0.1, 6), FIL, w=0, emet=1, ombra=0)
    for i, (a, b, c_, r) in enumerate(((A(-3.0, 31.0, 12.0), A(8.0, 25.0, 17.0), A(15.6, 13.0, 15.0), 0.26), (A(-6.0, 27.0, 14.0), A(3.0, 17.0, 20.0), A(12.0, 6.0, 17.0), 0.30), (A(-10.0, 22.0, 13.0), A(-6.6, 11.0, 19.0), A(3.4, 3.4, 18.0), 0.26))): P = corba([wr + A(0.6 - 0.5 * i, 3.4, 2.6), a, b, c_], pas=14); g.posa('fuet%d' % i, tubm(P, r * np.interp(np.linspace(0, 1, len(P)), [0, 0.6, 1], [0.7, 1.25, 0.25]), 8), '#e6cfff', w=0.45, emet=1, ombra=0); [g.glow(P[k], 3.6, FIL, 0.30) for k in range(6, len(P), 9)]
    g.fanal((4, 20, 18), FIL, 0.55, 9.0); doblega(g, 9.0, 18.0, (1, 0, 0.5), 8, quiets='creu fuet')


@postura
def cavaller(g):
    # Alça el batall per sobre de l'espatlla: el pròxim que toqui la campana seràs tu
    FE, FE2, CUIR = '#77706e', '#5f5a5c', '#755544'; g.T2 = []; treuN(g, 'brac avant colze ma2'); b0, b1 = A(4.4, 3.7, 10.2), A(1.6, 17.2, 9.4); d = (b1 - b0) / np.linalg.norm(b1 - b0); m = b0 + d * 11.6; p = A(-12.4, 17.0, 6.6); f = mouN(g, 'barra bola anella ma1', _cap_a(d, (0.50, -0.80, 0.18)), m, p - m); w = f([m - A(0, 0, 2.4)])[0]
    for s, co, c in ((-1, A(-12.6, 11.2, 0.4), None), (1, A(9.8, 10.4, 5.0), None)):
        if s > 0: q = A(7.0, 12.6, 11.4); c = puny(g, 'ma2', q, (0.95, 0.25, 0.1), q - co, CUIR, 0.35, 1.2, guant=FE, ma=1, w=0.8)
        else: c = p + (co - p) / np.linalg.norm(co - p) * 2.4
        g.posa('brac%d' % s, tub([A(6.3 * s, 14.4, 0.4), co], [1.9, 1.6]), CUIR, w=0.85); g.posa('avant%d' % s, tub([co, c + (co - c) * 0.12], [1.62, 1.25]), FE, w=0.85, brill=0.14); g.posa('colze%d' % s, ovoide(co + A(0.35 * s, 0, 0.2), (1.9, 1.9, 1.9)), FE2, w=0.8, brill=0.2)
    doblega(g, 7.0, 16.0, (1, 0, -0.3), 7, rigid={'barra bola anella =ma1 ma1d ma1p ma1g': (-10, 14, 5)})


# ---------- Presó ----------
@postura
def cera(g):
    # Alça la candela, la flama del cap li creix i es vessa endavant
    ROBA, TEAL = '#4a4150', '#74e8de'; c, T = A(1.2, 24.6, 0.9), rot((0, 0, 1), -12) @ rot((0, 1, 0), -7) @ rot((1, 0, 0), 9); q = lambda *v: c + T @ A(*v); fl = q(0.2, 6.0, 0.1); aixafa(g, 1.42, 1.3, y=fl[1], noms='fl', c=(fl[0], fl[2])); h0 = A(7.8, 18.6, 5.8); t = A(3.2, 7.6, 2.4); mouN(g, 'esp ble2 fb =ma2 ma2d ma2p', t=t); aixafa(g, 1.7, 1.55, y=h0[1] + t[1] + 2.2, noms='fb', c=(h0[0] + t[0], h0[2] + t[2])); treuN(g, 'man2')
    k = h0 + t; w = k - A(0.55, 0.3, 1) / np.linalg.norm(A(0.55, 0.3, 1)) * 2.0; co = A(8.6, 17.6, 0.6); g.posa('man2', tub([(3.3, 18.4, 0.2), co, w], [1.35, 1.5, 1.95], k=0.7), ROBA, w=0.95); g.glow(k + A(0, 4.6, 0), 8.0, TEAL, 0.45); g.fanal(k + A(0, 4.4, 1.2), TEAL, 0.9, 7.0); g.glow(fl + A(0, 3, 0), 11.0, '#ff8a32', 0.40); doblega(g, 6.0, 20.0, (1, 0, -0.2), 9, rigid={'pal viro ganxo punx baula con anc =ma1 ma1d ma1p': (-7, 14, 4)})


@postura
def grillo(g):
    # Llança l'argolla: el braç estirat i la cadena que corre darrere
    PELL, PELL2, CAD = '#a3b0a4', '#74857c', '#8b939e'; inc = rot((0, 0, 1), -7) @ rot((1, 0, 0), 4); C = A(-0.4, 12.4, 0); q = lambda *u: C + inc @ A(*u); treuN(g, 'ag c2 c3 ma1 br1 be'); h2 = A(10.4, 8.2, 5.4); h1 = A(-5.6, 15.0, 15.4); s1, co = q(-6.6, 3.0, 0.6), A(-11.6, 13.0, 7.8)
    d1 = A(0.80, -0.10, 0.60); d1 /= np.linalg.norm(d1); c1 = puny(g, 'ma1', h1, d1, h1 - co, PELL, 0.62, 1.28, ma=1, w=0.8); g.posa('br1', tub([s1, (s1 + co) / 2 + A(0, 0.5, 0), co, co * 0.6 + c1 * 0.4, c1], [1.85, 1.75, 1.35, 1.62, 1.12], k=0.45), PELL, w=0.95, res=0.15, pell=taques(PELL, PELL2, 1.8, 0.2, 9, 0.14))
    for i, t in enumerate((0.42, 0.62, 0.82)): g.posa('be%d' % i, torn([(0, -0.55), (1.62, -0.5), (1.74, 0), (1.62, 0.5), (0, 0.55)], co + (c1 - co) * t, base(c1 - co) @ rot((0, 0, 1), (-9, 8, -5)[i])), '#b7a98c', w=0.55, res=0.12, pell=taques('#b7a98c', '#8b7d63', 1.4, 0.2, i, 0.14))
    import fig_grillo; ar = A(12.6, 15.4, 18.6); D = ar - (h1 + d1 * 4); D /= np.linalg.norm(D); e = fig_grillo.argolla(g, 'ag', ar, (-0.25, 0.15, 1), D, 3.6, 62); cadena(g, 'c3', corba([h1 + d1 * 1.4, h1 + d1 * 4.4 + A(0, 0.8, 0), (h1 + d1 * 4 + e) / 2 + A(0, 1.4, 0), e], pas=9), CAD, 1.62, w=0.6, gruix=0.24)
    cadena(g, 'c2', corba([h2 + A(-0.2, -0.6, 0.3), A(8.6, 3.0, 8.8), A(1.6, 3.6, 13.4), A(-7.0, 8.4, 15.4), h1 - d1 * 1.6], pas=10), CAD, 1.62, w=0.6, gruix=0.24)
    for r, a0, a1, w_ in ((6.4, 3.5, 4.5, 0.55), (8.2, 3.6, 4.3, 0.4)): g.raya([ar + g.R.T @ A(r * np.sin(t), r * 0.92 * np.cos(t), 0) for t in np.linspace(a0, a1, 18)], w_, marge=60, c='#c8ccd2', a=0.7)
    doblega(g, 4.0, 14.0, (1, 0, 0), 7, quiets='ag c2 c3 =ma1 ma1d ma1p br1 be c1')


# ---------- Caps finals (la mateixa postura val per a les dues fases) ----------
@postura
def campana(g):
    # L'home de dins tira la campana enrere d'una estrebada: la boca queda oberta cap a tu i la llengua surt a cridar
    O = A(0, 11.0, 0); T = rot((0, 0, 1), -5) @ rot((1, 0, 0), -23); f = mouN(g, 'campana fosc llu cel cer ansa jou ferro rf cor fil d-1 d1 pal foc tros', rot((1, 0, 0), -16) @ rot((0, 0, 1), 5), O, (0, 2.8, -1.0)); treuN(g, 'av cad'); c = A(0.8, 9.2, 5.6)
    for s in (-1, 1): a = np.radians(46 * s); os(g, 'av%d' % s, f([O + T @ A(np.sin(a) * 10.8, -0.6, np.cos(a) * 10.8 - 0.6)])[0], A(4.2 * s, 9.4, -1.6), 0.8, '#ddd0b4')
    mouN(g, 'batm bate', rot((1, 0, 0), 26), (0.9, 7.6, 5.4), (0, -0.8, 0)); t = A(-0.8, 0.8, 5.0); mouN(g, 'bat', rot((1, 0, 0), -12), c, t); c = c + t; aixafa(g, 1.24, 1.24, y=c[1], noms='bat', c=(c[0], c[2])); cadena(g, 'cad', np.array([f([O + T @ A(0.4, 9.0, 0.5)])[0], c + A(0, 4.4, -0.7)]), '#57525a', 1.2, w=0.5)
    M = f([O + T @ A(0, 1.0, 6.0)])[0]
    for r, w_ in ((17.6, 0.75), (20.6, 0.55), (23.4, 0.4)):
        for s in (-1, 1): g.raya([M + g.R.T @ A(s * r * np.cos(t_), r * np.sin(t_) * 0.8, 0) for t_ in np.linspace(-0.42, 0.30, 20)], w_, marge=60, c='#f2dfb0', a=0.75)


@postura
def flor(g):
    # La tija es doblega i la flor s'aboca sobre teu, amb la gola oberta; la trampa es llança pel costat
    CAP, BRA = 'pet llavi gola den ull iris nin par sep llengua', 'cir1 cir2 reg broc pom nansa got lob pu-1 pu1'; q0 = A(13.2, 13.0, 7.2); X = A(0.42, 0.05, 0.9)
    doblega(g, 5.0, 22.0, (1, 0, 0.12), 24, rigid={CAP: (0.2, 25.0, 2.6)}, quiets=BRA); C = quines(g, 'gola'); m = g.P[C[0]]['m'].V.mean(0); aixafa(g, 1.10, 1.10, y=m[1], noms=CAP, c=(m[0], m[2])); aixafa(g, 1.12, 1.12, y=m[1], noms='gola den', c=(m[0], m[2]))
    for s in (-1, 1): mouN(g, 'lob%d pu%d' % (s, s), rot(X, 17 * s), q0)
    aixafa(g, 1.32, 1.32, y=q0[1], noms='lob pu-1 pu1', c=(q0[0], q0[2])); mouN(g, 'cir2 lob pu-1 pu1', rot((0, 1, 0), -20) @ rot((0, 0, 1), 16), (2.0, 8.6, 1.6)); mouN(g, 'cir1 reg broc pom nansa got', rot((0, 0, 1), -17), (-2.0, 9.0, 1.6)); g.glow(m + A(0, 0, 5), 8.0, '#ff5a3a', 0.28)


def _col(g, nom): return g.P[quines(g, nom)[0]]['col']
def _menys(g, noms): F = set(quines(g, noms)); return ' '.join('=' + p['nom'] for i, p in enumerate(g.P) if i not in F)
def _uni(*v): v = A(*v); return v / np.linalg.norm(v)


@postura
def forjador(g):
    # Alça el martell per sobre del cap i el foc se li escapa per la boca del forn
    FE, FE2 = _col(g, 'br2'), _col(g, 'co2'); treuN(g, 'br2 av2 co2 =ma2 ma2d ma2p'); aixafa(g, 1.22, 1.12, y=8.2, noms='fl', c=(0, 4.4)); h, d = A(11.6, 12.0, 5.2), _uni(0.30, 1, 0.12); p, e = A(13.4, 26.6, 4.4), _uni(-0.40, 0.88, -0.24); mouN(g, 'manec martell', _cap_a(d, e), h, p - h)
    for i, (x, y, z, l, inc) in enumerate(((-1.9, 7.2, 8.6, 8.6, -0.40), (1.9, 7.4, 8.6, 10.2, 0.34), (0.1, 6.8, 10.0, 6.8, -0.05))): flama3(g, 'fo%d' % i, (x, y, z), l, k=1.22, inc=inc)
    if quines(g, 'fx'): aixafa(g, 1.35, 1.2, y=29.4, noms='fx', c=(-5.9, -2.6))
    mouN(g, _menys(g, 'pota manec martell'), rot((1, 0, 0), 7) @ rot((0, 0, 1), 3), (0, 6.0, 0)); co = A(14.2, 20.6, 0.6); sh = A(7.4, 18.2, 1.6); c2 = puny(g, 'ma2', p, e, p - co, FE2, 0.52, 1.3, ma=-1, w=0.8); g.posa('br2', tub([sh, co], [2.0, 1.8]), FE, w=0.95, brill=0.2); g.posa('co2', ovoide(co, (2.35, 2.35, 2.35)), FE2, w=0.85, brill=0.3); g.posa('av2', con(co, c2, 1.75, 1.4), FE, w=0.95, brill=0.2)
    g.glow((0, 11, 11), 14.0, '#ff7a24', 0.34); g.fanal((0, 11, 14), '#ff8a30', 0.7, 7.0)


@postura
def cucut_rei(g):
    # Abaixa les banyes, obre les ales i aixeca una pota: la casa sencera envesteix
    CAP = 'cs ban bra cor cp cj'; mouN(g, CAP, rot((1, 0, 0), 46) @ rot((0, 0, 1), -9), (1.0, 26.6, 5.0), (-0.8, -2.6, 3.4))
    for s in (-1, 1): c = (8.4 * s, 19.0, -1.2); n = 'ala%d' % s; mouN(g, n, rot((0, 0, 1), 66 * s) @ rot((0, 1, 0), -14 * s), c); aixafa(g, 1.75, 1.75, y=c[1], noms=n, c=(c[0], c[2]))
    mouN(g, 'cad0 bol0 bp0', rot((0, 0, 1), -64), (-1.6, 9.6, 4.2)); mouN(g, 'cad1 bol1 bp1', rot((0, 0, 1), 48), (1.8, 9.6, 4.2)); mouN(g, _menys(g, 'cuix plo tar dp'), rot((0, 0, 1), 5) @ rot((1, 0, 0), 7), (0, 9.0, 0)); mouN(g, 'cuix1 plo1 tar1 dp1', rot((1, 0, 0), -20), (4.4, 9.5, 0), (0.8, 2.6, 3.0))
    for s in (-1, 1): p = g.P[quines(g, '=csu%d' % s)[0]]['m'].V.mean(0); g.glow(p + A(0, 0, 1.4), 3.6, _col(g, 'csu'), 0.55)


@postura
def rellotger(g):
    # Alça la busca llarga com una llança, a punt de clavar-la; l'altra mà colpeja a terra
    FE, FE2, OR = _col(g, 'hu2'), _col(g, 'hc2'), _col(g, 'cz2'); I = quines(g, '=va2')[0]; V = g.P[I]['m'].V; boig = V[:, 0].max() - V[:, 0].min() > 9; d = _uni(*(A(0.42, 1, 0.1) if boig else A(0.16, 1, 0.05))); m = A(15.6, 20.0, 9.4); e = _uni(-0.74, -0.40, 0.54); p = A(18.6, 27.4, 6.4)
    treuN(g, 'hu2 hc2 cz2 av2 pu2 =ma2 ma2d ma2p'); mouN(g, 'va2 ful2 for2 pom2', _cap_a(d, e), m, p - m); sh, co = A(10.8, 24.0, 2.0), A(18.4, 21.6, -1.6); Rx = rot((1, 0, 0), 90)
    g.posa('hu2', con(sh, co, 1.7, 1.5), FE, w=0.95, brill=0.45, res=0.12); g.posa('hc2', con(sh * 0.62 + co * 0.38, sh * 0.2 + co * 0.8, 2.15, 2.0), FE2, w=0.9, brill=0.4, res=0.12); g.posa('cz2', torn([(0, -1.3), (2.1, -1.3), (2.3, 0), (2.1, 1.3), (0, 1.3)], co, rot((0, 1, 0), 20) @ Rx), OR, w=0.9, brill=0.5, res=0.11)
    wr = puny(g, 'ma2', p, e, p - co, FE2, 0.62, 1.45, w=0.9, ma=1); u = _uni(*(wr - co)); g.posa('av2', con(co, wr, 1.25, 1.4), FE, w=0.95, brill=0.45, res=0.12); g.posa('pu2', torn([(0, -1.2), (1.9, -1.2), (2.2, 0.2), (2.2, 0.8), (0, 0.8)], wr - u * 0.2, base(u, (0.1, 0.2, 1))), OR, w=0.8, brill=0.5, res=0.11)
    LL = _col(g, 'ull1')
    for s in (-1, 1): q = g.P[quines(g, '=ull%d' % s)[0]]['m'].V.mean(0); g.glow(q + A(0, 0, 1.2), 5.2, LL, 0.5)
    g.fanal((0, 34, 14), LL, 0.6, 8.0)


@postura
def mirallera(g):
    # Alça el mirall i se'l posa al davant: el que hi surti reflectit, ho tornarà; el cristall de l'altra mà creix
    VIO, VIO2, REV, PELL = '#5a4688', '#7a62b4', '#1e172e', '#cdc2da'; LL = _col(g, 'cq1'); g_ = 'mn1 can1 =ma1 ma1d ma1p cq'; mouN(g, g_, rot((0, 0, 1), -20) @ rot((1, 0, 0), -10), (-4.9, 24.4, 0)); c = g.P[quines(g, '=cq1')[0]]['m'].V.mean(0); aixafa(g, 1.55, 1.55, y=c[1] - 2.0, noms='cq', c=(c[0], c[2])); g.glow(c + A(0, 1.0, 1.5), 11.0, LL, 0.42)
    w0 = g.P[quines(g, '=ma2')[0]]['m'].V.mean(0); t = A(-4.6, 6.0, 4.4); treuN(g, 'mn2'); G = 'dors vidre marc per cm =ma2 ma2d ma2p' + (' vol' if quines(g, 'vol') else ''); G = ' '.join(n for n in G.split() if quines(g, n)); G = G.replace('marc', '=marc'); mouN(g, G, None, t=t); aixafa(g, 1.12, 1.12, y=24.0, noms='gor', c=(0, -3.0))
    sh, co, wr = A(4.9, 24.4, 0), A(9.6, 21.4, 2.6), w0 + t - A(0, 0.4, 1.9); u = _uni(*(wr - co)); g.posa('mn2', treu(U(con(sh, co, 1.6, 1.35), con(co, wr, 1.35, 2.3), con(wr - u * 0.6 + A(0, -1.4, 0), wr - u * 1.6 + A(-0.3, -8.0, 0), 1.9, 0.25), k=1.4), con(wr - u * 1.6, wr + u * 2.0, 1.2, 2.4)), VIO, w=1.0, res=0.13, rev=REV, pell=lambda V, N: hexa(VIO) + (hexa(VIO2) - hexa(VIO)) * st(0.05, 0.4, soroll3(V * 0.45, 4))[:, None])
    k = g.P[quines(g, '=vidre')[0]]['m'].V.mean(0); g.glow(k + A(1.0, 1.0, 2.0), 10.0, '#eef2ff', 0.45); g.fanal(k + A(1.0, 1.0, 5.0), LL, 0.9, 8.0)
    for i, (x, y, l) in enumerate(((-2.6, 2.4, 7.0), (0.0, 0.4, 9.0), (2.4, -2.0, 7.0))): g.raya([k + A(x, y, 1.4) + g.R.T @ (A(0.80, -0.60, 0) * s_) for s_ in np.linspace(0, l, 8)], 0.8, marge=60, c='#ffffff', a=0.5)


@postura
def apagallums(g):
    # Abaixa l'apagador cap a tu, com qui apaga una espelma; tu ets l'espelma
    PELL = _col(g, '=ma2'); m = A(13.5, 21.8, 7.0); e = _uni(-0.74, -0.06, 0.66); x = A(0, -1, 0); x = _uni(*(x - e * (x @ e))); R = np.stack([x, e, np.cross(x, e)], 1); q = A(19.3, 36.8, 7.0); treuN(g, '=ma2 ma2d ma2p'); mouN(g, 'basto bc', R, m); f = lambda v: m + R @ (v - m); G = 'anp apaga' + (' fum1' if quines(g, 'fum1') else ''); mouN(g, G, rot((1, 0, 0), -10) @ rot((0, 0, 1), -8), q, f(q) - q); a = f(q); aixafa(g, 1.28, 1.28, y=a[1], noms=G, c=(a[0], a[2]))
    co = A(11.4, 20.6, 1.4); puny(g, 'ma2', m, e, m - co + A(0, 0.4, 0), PELL, 0.62, 1.12, w=0.8); I = [i for i, p in enumerate(g.P) if p['nom'].startswith('fla') and p['m'].V[:, 0].mean() < -9]
    for i in I: g.P[i]['nom'] = 'esp' + g.P[i]['nom']
    G = 'plat peu cera ble =ma1 ma1d ma1p mn1 fum2 espfla'; mouN(g, ' '.join(n for n in G.split() if quines(g, n)), rot((0, 0, 1), -15) @ rot((1, 0, 0), -8), (-6.8, 26.4, 0.8), (0, 0.6, 0)); LL = _col(g, 'anell2')
    for s in (-1, 1): p = g.P[quines(g, '=ull%d' % s)[0]]['m'].V.mean(0); g.glow(p + A(0, 0, 0.6), 3.6, LL, 0.6)
    g.glow(a + A(0, -8.0, 1.0), 8.5, LL, 0.42); g.fanal(a + A(0, -10.0, 1.0), LL, 0.8, 7.0)


def _passa(g, de, a):
    """Les llums i les línies que es van posar darrere d'una peça passen a ser d'una altra."""
    I, J = set(quines(g, de)), quines(g, a)[-1]
    for q in g.T + g.fan + g.halo:
        if q.get('darrere', 0) - 1 in I: q['darrere'] = J + 1


def _palla(g, nom, p, d, n=8, l=2.0, ob=0.7, llav=3):
    R = np.random.default_rng(llav); d = _uni(*d)
    for i in range(n): v = d + R.normal(size=3) * ob; v /= np.linalg.norm(v); a = A(*p) + R.normal(size=3) * 0.35; L = l * R.uniform(0.6, 1.1); g.posa('%s%d' % (nom, i), tubm(corba([a, a + v * L * 0.5, a + v * L + A(0, -0.12 * L, 0)], pas=5), np.linspace(0.17, 0.08, 11), 6), '#bd964e' if i % 3 else '#9a7436', w=0.42)


@postura
def espantall(g):
    # Enfila la forca endavant, el cap se li'n va enrere de riure i el corb aixeca el vol
    CUIR = _col(g, '=ma1'); ROBA = _col(g, 'man1'); COR = 'ccos cbec cala cull cnin cpot ccua'; ul = [q for q in _seves(g, quines(g, 'ccua'))]; J = quines(g, '=cua')[-1]
    for q in ul:
        if 'P' not in q: q['darrere'] = J + 1
    p0 = g.P[quines(g, 'ccos')[0]]['m'].V.mean(0); treuN(g, 'cala'); mouN(g, 'ccos cbec cull cnin cpot ccua', rot((0, 0, 1), -10) @ rot((1, 0, 0), 10), p0, (2.4, 8.6, 2.0)); c = p0 + A(2.4, 8.8, 1.4); al = [(0, 1.0), (2.4, 2.6), (5.6, 3.6), (8.6, 2.4), (7.2, 1.7), (7.8, 0.2), (6.0, 0.4), (6.0, -1.4), (4.3, -0.7), (3.8, -2.4), (2.4, -1.3), (0.4, -1.6)]
    for s, gz, gy in ((-1, -16, 30), (1, 24, 22)): g.posa('cala%d' % s, placa([(x * s, y) for x, y in al][::-s], 0.3, c + A(0.7 * s, 0.6, 0), rot((0, 0, 1), gz * -s * (1 if s > 0 else -1) * (1 if s > 0 else 1)) @ rot((0, 1, 0), gy * s), r=0.06), '#393544', w=0.85, res=0.1)
    treuN(g, '=ma1 ma1d ma1p man1 pc'); d = _uni(2.8, 25.8, -1.4); m = A(-12.4, 0.2, 4.6) + d * 16.0; e = _uni(0.52, -0.30, 0.80); p = A(-7.8, 15.4, 8.6); mouN(g, 'manec virolla pua', _cap_a(d, e), m, p - m); FORCA = 'manec virolla pua'
    f = doblega(g, 3.0, 17.0, (1, 0, -0.25), 12, quiets=FORCA + ' ' + ' '.join(COR.split())); sh, co = f([(-3.4, 16.9, 0.4)])[0], A(-10.2, 13.4, 1.6); c1 = puny(g, 'ma1', p, e, p - co, CUIR, 0.5, 1.15, ma=1, w=0.8); g.posa('man1', tub([sh, co, c1 + (co - c1) * 0.4], [2.0, 1.75, 1.7], k=0.7), ROBA, w=0.95); _palla(g, 'pc', c1 + (co - c1) * 0.2, c1 - co)
    G = 'nap foc cua fulla fcap'; n = g.P[quines(g, '=nap')[0]]['m'].V.mean(0); mouN(g, ' '.join(k for k in G.split() if quines(g, k)), rot((0, 0, 1), 13) @ rot((1, 0, 0), -9), n - A(0, 5.0, 0), (0.6, 0.6, 1.0)); g.glow(n + A(0.8, 0, 6), 10.0, '#ff7a1c', 0.34)


@postura
def troll(g):
    # Arrenca la barrera i l'alça com un garrot: qui no paga, rep
    PELL = _col(g, 'br1'); G = 'barrera' + (' cercol' if quines(g, 'cercol') else '') + (' este' if quines(g, 'este') else ''); d = _uni(0.10, 1, -0.10); m = A(-11.4, 10.0, 6.4); e = _uni(0.34, -0.92, -0.18); p = A(-17.2, 20.6, 6.6); treuN(g, 'br1 av1 =ma1 ma1d ma1p'); mouN(g, G, _cap_a(d, e), m, p - m)
    mouN(g, _menys(g, 'peu ungla ' + G), rot((1, 0, 0), 7) @ rot((0, 0, 1), -3), (0, 5.0, 0)); sh, co = A(-8.4, 14.8, 0.8), A(-15.8, 14.6, 0.8); g.posa('br1', tub([sh, co], [3.3, 2.7], k=0.5), PELL, w=1.05); c1 = puny(g, 'ma1', p, e, p - co, PELL, 1.0, 1.6, ma=-1, w=0.9); g.posa('av1', tub([co, c1], [2.75, 2.0]), PELL, w=1.05)
    mouN(g, ' '.join(n for n in 'barra dent ullal lleng'.split() if quines(g, n)), rot((1, 0, 0), 9), (0.3, 14.6, 6.0), (0, -1.0, 0.2))


@postura
def carceller(g):
    # Fa anar la clau de totes les cel·les com una maça
    import fig_carceller
    PELL, CUIR2 = _col(g, 'br1'), _col(g, 'mun1'); f2 = bool(quines(g, 'cd0')); treuN(g, 'canya trevol dents vir =ma1 ma1d ma1p br1 av1 mun1')
    k0, d, fr, co = (A(-14.6, 23.0, 4.6), _uni(-0.30, 0.94, 0.12), (0.5, 0.15, 1), A(-15.2, 15.4, -1.0)) if not f2 else (A(-10.4, 16.4, 12.0), _uni(0.62, -0.26, 0.74), (0.3, 1, 0.1), A(-14.6, 14.2, 3.4))
    fig_carceller.clau_gran(g, k0, d, fr); mouN(g, _menys(g, 'bota cama canya trevol dents vir'), rot((1, 0, 0), 6), (0, 6.0, 0)); c1 = puny(g, 'ma1', k0, d, k0 - co + (A(0.6, 0, 1.4) if not f2 else A(0, 0, 0)), PELL, 0.75, 1.5, ma=1, w=0.85); sh = A(-7.2, 17.6, 0.8)
    bras = lambda k, a, co, c: (g.posa('br' + k, tub([a, co], [3.1, 2.6], k=0.4), PELL, w=1.0), g.posa('av' + k, tub([co, c], [2.55, 1.75]), PELL, w=1.0), g.posa('mun' + k, torn([(0, -1.3), (2.15, -1.3), (2.35, 1.3), (0, 1.3)], (co + c * 1.6) / 2.6, base(c - co, (0, 1, 0.1))), CUIR2, w=0.85, res=0.16)); bras('1', sh, co, c1)
    if f2:   # i la cadena, com un fuet
        full(g, U=g.U + 18); treuN(g, 'cd ce agx agy =ma2 ma2d ma2p br2 av2 mun2'); h, co = A(15.8, 22.0, 6.0), A(14.6, 15.6, 0.2); c2 = puny(g, 'ma2', h, (0.6, 0.7, 0.3), h - co, PELL, 0.6, 1.45, ma=1, w=0.85); bras('2', A(7.2, 17.6, 0.8), co, c2); C = corba([h + A(0.3, 1.0, 0.4), h + A(4.6, 7.6, 1.0), h + A(11.0, 6.0, 4.0), h + A(11.4, -3.4, 8.0), h + A(5.0, -9.4, 11.0)], pas=10); cadena(g, 'cd', C, '#8b929c', 1.75, w=0.6, gruix=0.24); g.posa('agx1', anella(C[-1] + A(-1.4, -1.6, 0.8), 2.6, 0.55, (0.3, 0.5, 1)), '#77706c', w=0.8, brill=0.35)
        for r, a0, a1, w_ in ((13.5, -0.9, 0.1, 0.55), (15.6, -0.8, -0.1, 0.4)): g.raya([h + A(3, -1, 4) + g.R.T @ A(r * np.cos(t), r * np.sin(t), 0) for t in np.linspace(a0, a1, 18)], w_, marge=60, c='#c8ccd2', a=0.6)


for _b in 'campana flor forjador cucut_rei rellotger mirallera apagallums espantall troll carceller'.split(): POSES[_b + '2'] = POSES[_b]
POSES['apagallums_clar'] = POSES['apagallums2_clar'] = POSES['apagallums']


# ---------- Herois: a punt de saltar («_a») i rebent un cop («_f») ----------
def ajup(g, y0, d, rigid=''):
    """Flexiona les cames: el que hi ha per sota de y0 s'escurça i la resta baixa d unitats. rigid: el que baixa tot igual (una arma llarga)."""
    k = 1 - d / y0; f = lambda V: np.where((V[:, 1] < y0)[:, None], V * A(1, k, 1), V - A(0, d, 0)); q0 = lambda V: V - A(0, d, 0); I = set(quines(g, rigid)) if rigid else set()
    for q in g.T + g.fan + g.halo: _pos(q, q0 if q.get('darrere', 0) - 1 in I else f)
    for i, p in enumerate(g.P): m = p['m']; p['m'] = Malla((q0 if i in I else f)(m.V), m.F, m.N, m.C)


# fins on arriben les cames; el braç esquerre amb tot el que porta, i d'on penja; el dret, igual
HEROIS = {
    'fanaler': (9.5, 'b2 m2 perx pf ble fl', (-5.4, 18.4, 0.6), 'b1 m1 lla ner', (5.6, 18.6, 0.8)),
    'guilla': (10.0, 'b2 p2 m2 full grd mang pom', (-5.0, 18.0, 0.2), 'b1 p1 m1 mon', (5.0, 18.0, 0.4)),
    'arna': (10.0, 'b2 m2 p1c p1a p1t', (-3.4, 18.8, 1.8), 'b1 m1 bas bq fil cris', (3.6, 18.8, 1.4)),
    'roc': (9.0, 'hu1 av1 d1', (-9.4, 20.0, 0.4), 'av2 m2 fust capi vol', (9.6, 19.4, 0.4)),
    'cremallot': (9.0, 'b2 m2 cu fm', (-5.0, 18.0, 1.0), 'b1 m1 pal peuc nu- nu5 nu1 br pla esp fc fum', (5.0, 18.0, 0.8)),
    'pescallunes': (8.6, '', None, 'b1 m1', (5.4, 18.0, 1.0)),
    'escuder': (11.0, 'ma1 brac1 avant1 colze1 llanca punta gallardet', (-6.6, 18.0, 0.0), 'ma2 brac2 avant2 colze2 elm forat plomall m2d', (6.6, 18.2, 0.0)),
    'escuder_sol': (5.6, 'ma1 br1 clau', (-2.6, 11.6, 0.3), 'ma2 br2 md', (2.6, 11.6, 0.4)),
    'carter': (6.4, 'br1 pu1 dq', (-4.8, 16.2, 0.8), 'br2 pu2 dp full', (4.6, 16.2, 0.8)),
}
_gir = lambda x=0, y=0, z=0: rot((0, 0, 1), z) @ rot((0, 1, 0), y) @ rot((1, 0, 0), x)
# què fa cada braç quan apunta
APUNTA = {
    'fanaler': (_gir(-10, 0, 17), _gir(0, -28, 24)),       # tira el fanal endavant i la perxa enrere
    'guilla': (_gir(12, 0, -50), _gir(0, -24, -8)),        # alça el sabre
    'arna': (_gir(0, 14, -22), _gir(24, 0, -8)),           # la llum del bastó va davant
    'roc': (_gir(-34, 0, 0), _gir(-14, 0, 40)),            # alça la columna i avança el puny
    'cremallot': (_gir(0, 0, -8), _gir(34, -10, 0)),       # el canelobre, com una forca
    'pescallunes': (None, _gir(0, -14, 34)),               # agafa la canya per llançar
    'escuder': (_gir(58, -16, 0), _gir(0, 0, 6)),          # abaixa la llança
    'escuder_sol': (_gir(62, -14, -10), _gir(0, 0, 14)),
    'carter': (_gir(0, 0, -22), _gir(-20, 18, 42)),        # la carta, a punt de volar
}


def _ales(g):
    for n, s in (('al', -1), ('ad', 1)):
        for k in ('1', '2'): mouN(g, '=%s%s' % (n, k), rot((0, 0, 1), 20 * s) @ rot((0, 1, 0), 12 * s), (2.0 * s, 20.0, -2.0))


MES = {'arna': _ales, 'pescallunes': lambda g: mouN(g, 'can no lluna ham =fil', rot((0, 0, 1), 15) @ rot((1, 0, 0), -8), (-2.0, 14.0, -1.0))}


def _heroi(nom, ferit):
    y0, E, e0, D, d0 = HEROIS[nom]
    def f(g):
        full(g, U=g.U + 10, alt=g.alt + 4)  # inclinats, el canelobre i la llança sortien del full
        Re, Rd = (_gir(0, 0, -24), _gir(0, 0, 24)) if ferit else APUNTA[nom]; d = y0 * (0.10 if ferit else 0.24); L = [(n, R, p) for n, R, p in ((E, Re, e0), (D, Rd, d0)) if n]
        for n, R, p in L: mouN(g, n, R, p)
        if nom in MES and not ferit: MES[nom](g)
        ajup(g, y0, d, ' '.join(n for n, _, _ in L)); doblega(g, y0 * 0.35, y0 + 9, (-0.6, 0, 1) if ferit else (0.75, 0, -0.85), 17 if ferit else 14, rigid={n: (p[0], p[1] - d, p[2]) for n, _, p in L})
    return f


FERITS = {n: _heroi(n, True) for n in HEROIS}
POSES.update({n: _heroi(n, False) for n in HEROIS})
# Els ferits de fig_ferits.py ataquen com quan estan sencers
POSES.update({f'{n}_ferit': POSES[n] for n in ('banyut', 'gripau', 'cavaller', 'mirall')})
