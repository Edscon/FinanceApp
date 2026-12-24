# Icones (1): marcador, monedes i tipus de sala. Coses petites, de formes grosses, que s'han de llegir a la mida d'una ungla.
# Totes fan uns 22 de costat i es miren de cara, una mica des de dalt. Centre a (0, 0, 0).
from peces import *
from mira import Figura, hexa, st

OR, OR2, OR3 = '#dba544', '#8f6428', '#f6d888'
AC, AC2, AC3 = '#9ea7b6', '#5f6675', '#d3dae4'
FU, FU2 = '#8a5e3e', '#553826'
CU, CU2 = '#7f4c34', '#4b2c22'
BO, BO2 = '#e2d7bf', '#a4917a'
VE, VE2 = '#c0343f', '#741d2c'
PE, PE2 = '#8b8794', '#5f5b6c'
CY, LI, RO, NEG = '#62eaff', '#b48cf5', '#ec86d4', '#120e14'

def fig(U=28, gir=-14, cap=10, **o): return Figura(gir=gir, cap=cap, U=U, y0=U / 2, px=30, **o)
def cara(s, x, y): return toca(s, (x, y, 0), (0, 0, -1))
def estel(n, r0, r1, gir=90): return [((r0, r1)[i % 2] * np.cos(np.radians(gir + i * 180 / n)), (r0, r1)[i % 2] * np.sin(np.radians(gir + i * 180 / n))) for i in range(2 * n)]
def cor(k=1.14, c=(0, 0.4, 0), T=None):
    T = np.eye(3) if T is None else T; q = lambda *v: A(*c) + T @ (A(*v) * k); return U(con(q(-4.3, 3.0, 0), q(0, -8.9, 0.2), 5.2 * k, 0.7 * k), con(q(4.3, 3.0, 0), q(0, -8.9, 0.2), 5.2 * k, 0.7 * k), k=0.6 * k)
def fusta(s=1, a=FU, b=FU2, eix=(3.0, 0.5, 1)): return taques(a, b, 1.5, 0.22, s, 0.12, eix)
def metall(a=AC, b=AC2, s=3): return taques(a, b, 2.4, 0.34, s, 0.12)

def disc(g, nom, c, R, r=9.6, h=1.5, col=OR, col2=OR2, dents=36):
    """Moneda o medalla: vora aixecada i serrells al cantell. L'eix és la y de R."""
    s = torn([(0, -h), (r - 0.5, -h), (r, -h + 0.5), (r, h - 0.5), (r - 0.5, h), (r * 0.80, h), (r * 0.76, h * 0.45), (0, h * 0.45)], c, R, ang=(lambda a, q, y: 1 - 0.018 * (0.5 + 0.5 * np.cos(dents * a)) * (q > r * 0.9)) if dents else None)
    g.posa(nom, s, col, w=1.5, res=0.14, brill=0.6, pell=metall(col, col2)); return s

def espasa_(g, n, c, d, fr=(0, 0, 1), L=13.0, amp=1.5, k=1.0, fulla=AC3, fulla2=AC, guarda=OR, puny_=CU, sang=False):
    """Espasa sencera: c és la creu; d, cap on va la punta."""
    B = base(d, fr); c = np.asarray(c, float); q = lambda *v: c + B @ (A(*v) * k); P = np.array([(-amp, 0), (-amp * 1.05, L * 0.55), (-amp * 0.95, L * 0.82), (0, L), (amp * 0.95, L * 0.82), (amp * 1.05, L * 0.55), (amp, 0)]) * k
    g.posa(n + 'f', placa(P, 0.8 * k, c, B, r=0.04, bisell=0.55), fulla, w=1.1, brill=0.5, res=0.11, pell=metall(fulla, fulla2, 5))
    g.posa(n + 'g', U(con(q(-3.4, 0, 0), q(3.4, 0, 0), 0.85 * k, 0.85 * k), esfera(q(-3.6, 0, 0), 1.1 * k), esfera(q(3.6, 0, 0), 1.1 * k), k=0.3), guarda, w=1.1, brill=0.5, res=0.12); g.posa(n + 'm', con(q(0, -0.6, 0), q(0, -4.6, 0), 0.95 * k, 0.8 * k), puny_, w=1.0, res=0.12)
    for i in range(3): y = -1.5 - i * 1.15; g.raya([q(np.sin(a) * 0.92, y + 0.3 * np.sin(a), np.cos(a) * 0.92) for a in np.linspace(-1.4, 1.4, 9)], 0.4, marge=0.6)
    g.posa(n + 'p', esfera(q(0, -5.3, 0), 1.35 * k), guarda, w=1.0, brill=0.5, res=0.12); return q

def corona_(g, c, k=1.0, col=OR, col2=OR2, punxes=5, gemmes=('#e2404a', CY, '#7fd06a'), vellut=None):
    c = A(*c); r = 8.8 * k; h = 6.2 * k; n = punxes * 24; a = np.linspace(0, 2 * np.pi, n + 1); f = np.abs(((a * punxes / (2 * np.pi)) % 1) - 0.5) * 2   # 1 a la punta
    G = np.stack([np.stack([c + A(np.sin(t) * (r + o + 1.4 * k * y * (0.4 + 0.6 * p)), -4.6 * k + (h + 5.4 * k * p ** 1.5) * y, np.cos(t) * (r + o + 1.4 * k * y * (0.4 + 0.6 * p))) for y in np.linspace(0, 1, 16)]) for t, p in zip(a[::-1], f[::-1]) for o in (0,)])
    g.posa('cor', graella(G), col, w=1.5, brill=0.5, rev=col2, pell=metall(col, col2)); g.posa('cer', aro(c + A(0, -4.0 * k, 0), r - 0.4, r + 0.9 * k, 1.35 * k), col, w=1.4, brill=0.6, res=0.15)
    for i in range(punxes): t = 2 * np.pi * i / punxes; g.posa('b%d' % i, esfera(c + A(np.sin(t) * (r + 1.6 * k), 7.6 * k, np.cos(t) * (r + 1.6 * k)), 1.25 * k), OR3 if col == OR else col, w=1.1, brill=0.7, res=0.13)
    for i, m in enumerate(gemmes): t = (i - (len(gemmes) - 1) / 2) * 0.72; e = A(np.sin(t), 0, np.cos(t)); g.posa('g%d' % i, ovoide(c + A(0, -4.0 * k, 0) + e * (r + 1.1 * k), (1.35 * k, 1.35 * k, 0.8 * k), base((0, 1, 0), e)), m, w=0.9, brill=0.9, res=0.1, emet=0.18)
    if vellut: g.posa('vel', ovoide(c + A(0, -1.5 * k, 0), (r - 0.8, 5.4 * k, r - 0.8)), vellut, w=1.0, res=0.2)

def fes(v):
    g = fig()
    if v == 'heart': g.posa('c', cor(), VE, w=1.7, res=0.15, brill=0.9, pell=taques(VE, '#a42b3b', 4.0, 0.30, 4, 0.3))
    elif v in ('heartEmpty', 'heartHalf'):
        s = cor(); f = treu(s, cor(0.86, (0, 0.5, 5.4)), k=0.3); x = pla((0, 0, 0), (1, 0, 0)); y = pla((0, 0, 0), (-1, 0, 0))
        if v == 'heartEmpty': g.posa('c', f, '#4a404c', w=1.7, res=0.15, pell=lambda V, N: np.where((V[:, 2] < 4.6)[:, None] & (np.abs(V[:, :1]) < 9.4) & (N[:, 2:] > 0.2), hexa('#1d181f'), hexa('#544955')))
        else: g.posa('b', comu(f, y), '#4a404c', w=1.7, res=0.15, pell=lambda V, N: np.where((V[:, 2] < 4.6)[:, None] & (np.abs(V[:, :1]) < 9.4) & (N[:, 2:] > 0.2), hexa('#1d181f'), hexa('#544955'))); g.posa('a', comu(s, x), VE, w=1.7, res=0.15, brill=0.9, pell=taques(VE, '#a42b3b', 4.0, 0.30, 4, 0.3))
    elif v == 'coin':
        R = rot((0, 1, 0), 20) @ rot((1, 0, 0), 84); s = disc(g, 'd', (0, 0, 0), R, 10.6, 1.8); F = [(-1.6, -5.4), (-3.6, -2.6), (-3.0, 0.6), (-1.2, 2.0), (-0.6, 5.6), (2.0, 2.6), (3.6, -0.6), (3.2, -3.6), (1.4, -5.4)]
        g.posa('f', placa(F, 0.8, R @ A(0, 1.0, 0), R @ rot((1, 0, 0), -90), r=0.3, suau=True), OR3, w=1.1, brill=0.6, res=0.12)
    elif v == 'spark':
        T = rot((0, 0, 1), 8); g.posa('a', placa([(x * (1.0 if i % 2 else 1), y) for i, (x, y) in enumerate(estel(4, 12.4, 4.4))], 2.6, (0, 0, 0), T, r=0.05, bisell=0.9), '#46d3ee', w=1.6, res=0.13, brill=0.6, emet=0.22); g.posa('b', placa(estel(4, 6.8, 2.2), 0.5, (0, 0, 3.0), T, r=0.05), '#f2ffff', w=0, emet=1, res=0.09); g.glow((0, 0, 3), 12, CY, 0.5)
    elif v == 'vidres':
        for i, (x, y, z, d, l, r_, c) in enumerate(((0, -10.6, 0, (0.03, 1, 0.05), 22.0, 4.3, RO), (-5.0, -10.0, 1.6, (-0.34, 1, 0.12), 14.6, 3.3, '#c45fc0'), (5.2, -10.0, 1.4, (0.36, 1, 0.12), 15.6, 3.4, '#d871cf'), (1.8, -10.4, 5.0, (0.12, 1, 0.42), 8.6, 2.6, '#f7a9e6'))): g.posa('g%d' % i, gemma((x, y, z), d, l, r_, 6, i + 1), c, w=1.4, brill=0.7, emet=0.12)
        g.glow((0, 0, 6), 11, '#ff8fe0', 0.42)
    elif v == 'stun':
        g = fig(cap=26); g.posa('an', anella((0, -1, 0), 8.6, 0.55, (0.10, 1, 0.12)), BO, w=1.1, emet=0.3)
        for i, (a, k) in enumerate(((0.25, 1.15), (2.4, 0.95), (4.4, 0.9))): g.posa('e%d' % i, placa(np.array(estel(5, 5.2, 2.3, 90 + 16 * i)) * k, 1.6, A(np.sin(a) * 8.6, -0.4 + 0.4 * i, np.cos(a) * 8.6), g.R.T, r=0.1, bisell=0.7), OR3, w=1.35, brill=0.5, res=0.11, emet=0.15)
    elif v == 'skull': crani(g, 'c', (0, 1.0, -2.0), rot((0, 1, 0), 0), 2.05, BO, w=1.5, ull=None, ang=12)
    elif v == 'hard':
        for i in (-1, 1): os(g, 'o%d' % i, (-9.2 * i, -8.4, -4.0), (9.2 * i, 6.4, -4.0), 1.55, BO, w=1.3)
        crani(g, 'c', (0, 1.6, 1.0), np.eye(3), 1.62, BO, w=1.45, ull='#ff8a3a')
    elif v == 'elite':
        crani(g, 'c', (0, -1.6, 0), np.eye(3), 1.72, BO, w=1.45, ull='#ff3b30')
        for q in (-1, 1): C = corba([(5.4 * q, 2.6, -1.0), (9.4 * q, 4.6, -1.0), (10.8 * q, 8.0, 0.4), (8.6 * q, 11.6, 1.6)], pas=9); W = np.linspace(2.1, 0.25, len(C)); g.posa('h%d' % q, tubm(C, W, 11), '#8d6f55', w=1.35, pell=taques('#9a7b5e', '#5a4334', 1.4, 0.2, 3)); anells(g, C, W, 4, 0.4)
        g.glow((0, -2, 6), 7, '#ff3b30', 0.28)
    elif v == 'combat':
        for q in (-1, 1): d = A(0.72 * q, 0.74, 0); espasa_(g, 'e%d' % q, A(-5.0 * q, -5.0, 1.2 * q), d, L=17.0, amp=1.9, k=1.14)
    elif v == 'cofre':
        g = fig(gir=-20, cap=16); g.posa('b', caixa((0, -5.2, 0), (9.8, 4.6, 6.4), 0.5), FU, w=1.5, res=0.17, pell=fusta(2)); g.posa('t', comu(con((-9.8, -0.6, 0), (9.8, -0.6, 0), 6.6, 6.6), comu(pla((0, -0.4, 0), (0, -1, 0)), comu(pla((10.3, 0, 0), (1, 0, 0)), pla((-10.3, 0, 0), (-1, 0, 0))))), FU, w=1.5, res=0.17, pell=fusta(5))
        for i, x in enumerate((-7.4, 7.4)): g.posa('f%d' % i, U(caixa((x, -5.2, 0), (1.35, 4.9, 6.9), 0.25), comu(con((x - 1.3, -0.6, 0), (x + 1.3, -0.6, 0), 7.1, 7.1), comu(comu(pla((x + 1.35, 0, 0), (1, 0, 0)), pla((x - 1.35, 0, 0), (-1, 0, 0))), pla((0, -0.4, 0), (0, -1, 0))))), OR, w=1.2, res=0.16, brill=0.5, pell=metall(OR, OR2))
        g.posa('l', caixa((0, -0.6, 0), (10.2, 0.75, 6.9), 0.2), OR, w=1.1, res=0.15, brill=0.4, pell=metall(OR, OR2)); g.posa('p', caixa((0, -1.8, 7.2), (2.2, 2.6, 0.7), 0.5), OR3, w=1.2, res=0.12, brill=0.6); g.posa('q', U(esfera((0, -1.2, 7.8), 0.75), con((0, -1.6, 7.8), (0, -3.0, 7.8), 0.4, 0.55)), NEG, w=0, pla=1, res=0.08)
    elif v == 'font':
        s = torn([(0, -10.4), (3.6, -9.8), (6.6, -7.4), (7.7, -3.8), (6.8, 0.0), (4.4, 4.0), (1.8, 8.2), (0.2, 11.6)], suau=True); g.posa('g', s, '#54cfe6', w=1.6, res=0.15, brill=1.0, emet=0.16, pell=taques('#5fd8ee', '#2f8fb4', 3.4, 0.34, 4)); g.glow((0, -3, 6), 12, CY, 0.36)
        for i, (x, y, r_) in enumerate(((-9.6, -6.6, 1.7), (9.8, -4.0, 1.35))): g.posa('s%d' % i, U(esfera((x, y, 2), r_), con((x, y, 2), (x * 1.02, y + r_ * 2.1, 2), r_ * 0.7, 0.1), k=0.4), '#7fe4f4', w=1.0, brill=1.0, res=0.1, emet=0.2)
    elif v in ('repte',):
        g = fig(cap=14); vidre(g)
    elif v == 'maleida':
        crani(g, 'c', (0, -2.4, 0), np.eye(3), 1.66, '#cfc3d6', w=1.45, ull='#c79bff')
        for i, (x, h, z) in enumerate(((-6.4, 7.0, -1.4), (6.6, 7.4, -1.4), (-3.0, 8.8, -1.0), (3.4, 8.4, -1.0), (0.2, 10.8, -0.4))): flama3(g, 'f%d' % i, (x, 1.8 - 0.05 * x * x, z), h, ('#7b3fd0', '#b06af2', '#ecd4ff'), k=1.0, inc=0.1 * np.sign(x))
        g.glow((0, 6, 2), 11, '#a65cff', 0.42)
    elif v == 'altar':
        g = fig(gir=-18, cap=18); pel = taques(PE, PE2, 2.2, 0.24, 3); g.posa('b', cares(caixa((0, -9.4, 0), (9.6, 2.0, 7.4), 0.4), 1.8, 0.2, 4, bloc=True), PE, w=1.5, res=0.17, pell=pel); g.posa('m', cares(caixa((0, -5.2, 0), (5.4, 3.0, 4.4), 0.4), 1.8, 0.2, 7, bloc=True), PE, w=1.3, res=0.16, pell=pel); g.posa('t', cares(caixa((0, -1.2, 0), (10.6, 1.7, 7.8), 0.4), 1.8, 0.2, 9, bloc=True), PE, w=1.5, res=0.17, pell=pel)
        flama3(g, 'f', (0, 0.6, 1.0), 12.4, ('#c0203a', '#ff5a4a', '#ffd9b0'), k=1.25, inc=0.1); g.glow((0, 5, 2), 11, '#ff3b4a', 0.45); g.fanal((0, 5, 4), '#ff4a4a', 0.8, 8)
        for i, (x, l) in enumerate(((-4.0, 4.2), (2.4, 5.6), (5.2, 3.2))): g.posa('s%d' % i, tubm(corba([(x, 0.6, 7.7), (x + 0.1, -1.4, 8.1), (x - 0.1, 0.4 - l, 8.0)], pas=6), 0.62, 8), '#a31d2c', w=0.7, brill=0.7)
    elif v == 'plus': a, b = 3.0, 9.4; g.posa('m', placa([(-a, b), (a, b), (a, a), (b, a), (b, -a), (a, -a), (a, -b), (-a, -b), (-a, -a), (-b, -a), (-b, a), (-a, a)], 3.0, (0, 0, 0), r=0.2, bisell=0.8), OR3, w=2.6, res=0.15, brill=0.7, emet=0.1, pell=taques('#ffdf8a', '#c98f34', 4.0, 0.32, 4))
    elif v == 'botiga':   # la parada del mercader: el tendal ratllat i el taulell ple
        g = fig(gir=-16, cap=12); pel = fusta(4, eix=(3, 0.6, 1)); g.posa('t', caixa((0, -7.0, 1.0), (9.2, 3.8, 3.6), 0.3), FU, w=1.5, res=0.16, pell=fusta(5, eix=(0.6, 3, 0.6))); g.posa('ta', caixa((0, -2.8, 1.2), (10.2, 0.8, 4.4), 0.3), '#a8754c', w=1.3, res=0.15, pell=pel)
        for q in (-1, 1): g.posa('p%d' % q, con((8.6 * q, -10.8, 3.4), (8.6 * q, 5.4, 3.8), 0.8, 0.8), FU2, w=1.2, res=0.13)
        g.posa('fo', caixa((0, 1.0, -3.2), (8.6, 7.0, 0.4), 0.2), '#241a1c', w=0, pla=1, res=0.2); n = 6; xs = np.linspace(-10.8, 10.8, n * 8 + 1); ona_ = lambda x: 1.5 * np.abs(np.sin((x + 10.8) / 21.6 * n * np.pi)) ** 0.7
        G = np.stack([np.stack([A(x * k, y - (ona_(x) if j == 4 else 0), z) for j, (y, z, k) in enumerate(((11.4, -2.6, 0.82), (10.0, 1.0, 0.88), (7.6, 4.2, 0.95), (5.4, 5.8, 1.0), (3.6, 6.2, 1.0)))]) for x in xs]); g.posa('te', graella(G[::-1]), VE, w=1.55, rev='#5a1622', pell=lambda V, N: np.where((np.floor((V[:, 0] / np.interp(V[:, 1], (3, 5.4, 7.6, 10, 11.4), (1, 1, 0.95, 0.88, 0.82)) + 10.8) / 21.6 * n).astype(int) % 2 == 0)[:, None], taques(VE, VE2, 2.8, 0.3, 4)(V, N), taques('#eadfc4', '#b8a78a', 2.8, 0.3, 5)(V, N)))
        g.posa('a', esfera((-5.4, -0.5, 2.6), 1.7), '#5fd0ea', w=1.1, res=0.12, brill=1.0, emet=0.2); g.posa('b', torn([(0, -2.0), (1.7, -2.0), (2.0, -0.4), (0.9, 1.2), (0.9, 2.4), (0, 2.4)], (0.2, 0.0, 3.4)), '#8b5fd0', w=1.1, res=0.12, brill=0.9); disc(g, 'mo', (5.4, -0.4, 3.0), rot((0, 0, 1), 12) @ rot((1, 0, 0), 78), 1.9, 0.5, dents=0)
    elif v == 'cap': g = fig(cap=16); corona_(g, (0, -2.6, 0), 1.0, gemmes=('#ff4a3a',), punxes=5); g.glow((0, -5, 11), 6, '#ff5a3a', 0.4)
    elif v == 'next':
        g = fig(gir=30, cap=26); pel = taques(PE, PE2, 2.2, 0.24, 3); E = [(-10.4, 5.0), (-5.0, 5.0), (-5.0, 0.6), (0.4, 0.6), (0.4, -3.8), (5.8, -3.8), (5.8, -8.2), (11.0, -8.2), (11.0, -11.0), (-10.4, -11.0)]
        g.posa('e', rugos(placa(E, 6.2, (0, 0, 0), r=0.35), 0.09, 1.2, 4), PE, w=1.5, res=0.17, pell=pel); [g.raya([(x, y - 2.2, 6.3), (x + 2.6, y - 2.0, 6.3), (x + 4.6, y - 2.3, 6.3)], 0.5, marge=0.6) for x, y in ((-10.0, 1.4), (-4.4, -3.2), (1.0, -7.4))]
        B = g.R.T; P = [(-1.5, 6.5), (1.5, 6.5), (1.5, 0.6), (4.6, 0.6), (0, -5.0), (-4.6, 0.6), (-1.5, 0.6)]; g.posa('f', placa(np.array(P) * 0.9, 0.9, B @ A(6.0, 5.6, 8.0), B @ rot((0, 0, 1), 40), r=0.2), CY, w=1.4, res=0.12, emet=0.5, brill=0.4); g.glow(B @ A(6.0, 5.6, 9.0), 6.5, CY, 0.4)
    return g

def vidre(g, sorra='#f0bf4c', k=1.0):
    """Rellotge de sorra: dues ampolles de vidre, quatre columnes i dues tapes."""
    for y, n in ((-10.0, 'a'), (10.0, 'b')): g.posa('t' + n, torn([(0, y - 1.3), (8.4, y - 1.3), (8.8, y - 0.8), (8.8, y + 0.8), (8.4, y + 1.3), (0, y + 1.3)]), FU, w=1.4, res=0.16, pell=fusta(3, eix=(1, 1, 1)))
    p = [(0, -8.7), (5.6, -8.7), (6.3, -6.6), (5.4, -3.6), (2.2, -1.2), (1.0, 0), (2.2, 1.2), (5.4, 3.6), (6.3, 6.6), (5.6, 8.7), (0, 8.7)]
    def pell(V, N): y = V[:, 1]; r = np.hypot(V[:, 0], V[:, 2]); q = ((y < -4.6) | ((y > 0.4) & (y < 4.8)) | (r < 1.4))[:, None]; return np.where(q, taques(sorra, '#c98f2e', 1.4, 0.3, 4)(V, N), taques('#b9d2dc', '#7f9fb0', 2.4, 0.3, 6)(V, N))
    g.posa('v', torn(p, suau=False, r=0.1), '#b9d2dc', w=1.4, res=0.14, brill=1.0, pell=pell)
    for i, a in enumerate((0.75, 2.4, 3.9, 5.4)): e = A(np.sin(a), 0, np.cos(a)) * 7.5; g.posa('c%d' % i, con(e + A(0, -9, 0), e + A(0, 9, 0), 0.75, 0.75), FU, w=1.1, res=0.14, pell=fusta(6, eix=(0.6, 3, 0.6)))

NOMS = {'ic_heart': 'heart', 'ic_heartEmpty': 'heartEmpty', 'ic_heartHalf': 'heartHalf', 'ic_coin': 'coin', 'ic_spark': 'spark', 'ic_vidres': 'vidres', 'ic_stun': 'stun', 'ic_skull': 'skull', 'ic_hard': 'hard', 'ic_elite': 'elite',
        'ic_combat': 'combat', 'ic_cofre': 'cofre', 'ic_font': 'font', 'ic_repte': 'repte', 'ic_maleida': 'maleida', 'ic_altar': 'altar', 'ic_cap': 'cap', 'ic_next': 'next', 'ic_botiga': 'botiga', 'ic_plus': 'plus'}
