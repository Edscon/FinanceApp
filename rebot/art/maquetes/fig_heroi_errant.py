# El Cavaller errant: va anar a justar fa molts anys i ningú no li ha dit que la justa s'ha acabat. El cavall ja no hi és; la llança, encara.
import sys
from heroi import *
FER, FER2, FER3, ROV, VER, VER2, OS, OS2, CUI, CUI2, DRA, DRA2, OR, OR2, NEG, LL = '#7d8292', '#2b2d3a', '#c3cad8', '#7a4a34', '#a8263a', '#470e20', '#d9cfb8', '#80725f', '#5f4030', '#2a1a18', '#39465c', '#171d2b', '#c8963e', '#6f4a20', '#0f1018', '#bfe0ff'
FO = ('#6fb4ff', '#d8efff', '#ffffff')
def ferro(s=1, rov=0.0, k=0.5):
    """Acer vell: ombra blava, llum freda a dalt i òxid on fa anys que no hi passa cap drap."""
    def f(V, N):
        C = hexa(FER2) + (hexa(FER) - hexa(FER2)) * st(-0.45, 0.35, soroll3(V * k, s) + 0.5 * N[:, 1] + 0.12)[:, None]; C = C + (hexa(FER3) - C) * (st(0.40, 0.85, N[:, 1] + 0.5 * soroll3(V * 0.6, s + 4)) * 0.55)[:, None]
        return C + (hexa(ROV) - C) * (st(0.30, 0.55, soroll3(V * 0.42, s + 9) + rov) * 0.65)[:, None]
    return f
dor = taques(OR, OR2, 1.8, 0.2, 6, 0.3); roba = lambda s=1: drap(DRA, DRA2, s, 0.40, -0.05, 0.45)

def elm(g, c, T, cara='', k=1.0, z=0.0):
    """Elm de justa: una quilla de ferro que tapa fins als ulls. A dins no s'hi veu ningú; només una claror."""
    X = lambda *v: c + T @ (A(*v) * k); R_ = lambda *r: np.array(r) * k; tz = T @ A(0, 0, 1); obre = {'a': 1.25, 'f': 0.55}.get(cara, 1.0)
    quil = lambda f: (lambda a, r, y: 1 + f * np.maximum(np.cos(a), 0) ** 6 + 0.05 * np.maximum(-np.cos(a), 0)); E = lambda P: [(r * k, y * k) for r, y in P]
    # la part de baix, amb la quilla endavant i el llavi aixecat
    baix = torn(E([(0, -7.2), (3.9, -7.2), (4.7, -5.6), (5.7, -2.6), (6.1, 0.2), (6.35, 1.7), (5.5, 2.0), (4.9, 0.6), (0, 0.4)]), X(0, 0, 0), T @ rot((1, 0, 0), -7), ang=quil(0.34)); g.posa('elb', treu(baix, esfera(X(-6.6, -2.6, 4.6), 1.9 * k), k=0.5 * k), FER, w=1.35, brill=0.55, res=0.14, pell=ferro(3))
    # el fosc de dins i la ranura de llum
    g.posa('elf', torn(E([(0, 0.2), (5.0, 0.2), (5.0, 4.6), (0, 4.6)]), X(0, 0, 0.1), T, ang=quil(0.20)), NEG, w=0, pla=1, res=0.16)
    a = np.radians(np.linspace(-78, 78, 25)); ra = lambda t: 5.15 * (1 + 0.21 * np.maximum(np.cos(t), 0) ** 6); P = np.array([X(ra(t) * np.sin(t), 2.75, 0.1 + ra(t) * np.cos(t)) for t in a]); N = np.array([T @ A(np.sin(t), 0, np.cos(t)) for t in a]); W = np.interp(np.degrees(np.abs(a)), [0, 30, 62, 78], [1.75, 1.65, 1.1, 0.2]) * k * obre
    g.posa('ran', cinta(P, W, N, 0.3), FO[1], w=0, emet=1, ombra=0, pell=lambda V, N_: hexa(FO[2]) + (hexa(FO[0]) - hexa(FO[2])) * st(0.25, 0.90, np.abs(((V - X(0, 2.75, 0)) @ T)[:, 1]) / k)[:, None]); [g.glow(X(6.2 * np.sin(t), 2.7, 6.4 * np.cos(t)), r * k * obre, LL, f) for t, r, f in ((-0.55, 4.0, 0.42), (0.0, 5.4, 0.62), (0.55, 4.0, 0.42))]; g.fanal(X(0, 2.4, 10), LL, 0.55 * obre, 9)
    # la part de dalt: plana, inclinada enrere, amb un cop de maça
    dalt = torn(E([(0, 3.75), (6.0, 3.75), (6.15, 4.3), (5.6, 5.6), (4.4, 7.6), (2.4, 8.7), (0, 9.0)]), X(0, 0, 0), T @ rot((1, 0, 0), -6), ang=quil(0.24)); g.posa('eld', treu(dalt, ovoide(X(4.6, 8.6, 1.6), R_(2.3, 1.7, 2.2), T @ rot((0, 0, 1), -34)), k=0.6 * k), FER, w=1.35, brill=0.6, res=0.14, pell=ferro(5))
    t_ = np.radians(np.linspace(-120, 120, 13)); [reblo(g, 'er%d' % i, X(6.2 * (1 + 0.24 * max(np.cos(t), 0) ** 6) * np.sin(t), 4.0 + 0.6 * np.cos(t), 6.2 * (1 + 0.24 * max(np.cos(t), 0) ** 6) * np.cos(t)), T @ A(np.sin(t), 0.2, np.cos(t)), OR, 0.46 * k, 0.55) for i, t in enumerate(t_) if i % 2 == 0]
    # la quilla: un cordó de llautó; i els forats per respirar, a una sola banda
    Q = np.array([X(0, y, z_) for y, z_ in ((1.2, 8.15), (-1.2, 7.8), (-3.4, 6.95), (-5.6, 5.8), (-7.0, 5.1))]); g.posa('cor', tubm(corba(Q, pas=6), 0.42 * k, 8), OR, w=0.8, brill=0.5, pell=dor); f = lambda x, y: toca(baix, X(x, y, 14), -tz)
    for i, (x, y) in enumerate(((2.6, -1.4), (3.9, -1.0), (2.7, -3.0), (3.9, -2.6), (2.5, -4.5), (3.6, -4.1))): p, n = f(x, y); g.posa('fr%d' % i, ovoide(p, R_(0.42, 0.62, 0.25), base(T @ A(0.2, 1, 0), n)), NEG, w=0, pla=1, res=0.07)
    # el plomall: vermell, llarg i pelat de tant vent
    b = X(0, 8.6, -1.6); g.posa('plb', torn([(0, -0.6 * k), (1.2 * k, -0.6 * k), (0.95 * k, 0.8 * k), (0, 1.0 * k)], b, T), OR, w=0.9, brill=0.5, res=0.1, pell=dor)
    for i, (h, l, o, am) in enumerate(((7.4, 9.0, 0.0, 2.7), (5.0, 11.5, 0.9, 2.4), (2.6, 9.6, -0.9, 2.0))): fulla(g, 'pl%d' % i, [b + T @ A(0, 0.4, 0), b + T @ A(o - 0.5, h * 0.75, -1.8) * k, b + T @ A(o * 1.6 - 2.6 - 0.5 * z, h, -l * 0.55) * k, b + T @ A(o * 2.2 - 6.0 - 1.4 * z, h * 0.42 - 1.0, -l) * k], am * k, VER, T @ A(0.55, 0.75, 0.5), rev=VER2, plec=0.4, nervi=0.3, w=1.0, ona=0.5)
    return X

def llanca(g, m, d, n, baix, dalt, k=1.0, foc=1.0):
    """La llança de justa: un con gruixut de ratlles vermelles i os, amb la rodella que guarda la mà. La punta es va trencar i hi ha lligat un ferro."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, z=0.0: m + B @ A(x, y, z); L = dalt
    def rat(V, N):
        q = (V - m) @ B; u = np.mod(np.arctan2(q[:, 0], q[:, 2]) / (2 * np.pi) + q[:, 1] / (9.5 * k), 1.0); C = np.where((u < 0.5)[:, None], drap(VER, VER2, 4, 0.5)(V, N), taques(OS, OS2, 1.8, 0.2, 5)(V, N)); return C + (hexa('#4a3626') - C) * (st(0.18, 0.42, soroll3(V * 0.5, 13)) * 0.8)[:, None]
    g.posa('lla', torn([(0, -baix), (1.3 * k, -baix), (1.75 * k, -baix + 2.0 * k), (1.15 * k, -2.6 * k), (1.0 * k, 2.2 * k), (2.75 * k, 4.6 * k), (2.5 * k, 8.0 * k), (1.35 * k, L), (0, L)], m, B), OS, w=1.25, res=0.14, pell=rat)
    g.posa('rod', torn([(0.8 * k, 1.9 * k), (4.6 * k, 1.0 * k), (5.0 * k, 1.5 * k), (4.4 * k, 2.6 * k), (2.6 * k, 4.4 * k), (0.8 * k, 4.6 * k)], m, B), FER, w=1.25, brill=0.55, res=0.13, pell=ferro(12)); [reblo(g, 'rr%d' % i, w_(3.7 * k * np.sin(a_), 3.2 * k, 3.7 * k * np.cos(a_)), B @ A(np.sin(a_), 0.8, np.cos(a_)), OR, 0.42 * k, 0.5) for i, a_ in enumerate(np.radians(np.arange(-90, 91, 45)))]
    # la punta: estelles, un drap lligat i un ferro que crema de fred
    for i, a_ in enumerate(np.radians((0, 75, 150, 215, 290))): g.posa('est%d' % i, con(w_(0.7 * k * np.sin(a_), L - 1.0 * k, 0.7 * k * np.cos(a_)), w_(1.7 * k * np.sin(a_), L + (2.4 + 0.9 * (i % 2)) * k, 1.7 * k * np.cos(a_)), 0.62 * k, 0.06), '#c8a878', w=0.8, res=0.1, pell=taques('#d0b080', '#6a4a30', 1.4, 0.2, i))
    F = [(-0.8, 0.0), (-2.3, 3.0), (-1.3, 5.2), (0, 10.6), (1.3, 5.2), (2.3, 3.0), (0.8, 0.0)]; p0 = w_(0, L + 0.4 * k); g.posa('pun', placa([(x * k, y * k) for x, y in F][::-1], 0.8 * k, p0, B, r=0.05, bisell=0.55), FER3, w=1.2, brill=0.7, res=0.12, pell=lambda V, N: (lambda C, y: C + (hexa(FO[1]) - C) * (st(5.0 * k, 10.5 * k, y) * 0.85)[:, None])(ferro(15)(V, N), ((V - p0) @ B)[:, 1])); g.glow(w_(0, L + 8.0 * k, 0.6), 5.0 * k * foc, LL, 0.45)
    [g.posa('llg%d' % i, torn([(0.9 * k, -0.5 * k), (1.95 * k, -0.42 * k), (1.95 * k, 0.42 * k), (0.9 * k, 0.5 * k)], w_(0, L + (0.0 + 0.95 * i) * k), B @ rot((0, 0, 1), 9 * (-1) ** i)), CUI, w=0.8, res=0.1, pell=drap(CUI, CUI2, 4 + i)) for i in range(2)]; return w_

def targa(g, c, T, k=1.0):
    """L'escut petit de justa, amb l'osca per a la llança, la ferradura pintada i tres fletxes que no va notar."""
    X = lambda x, y, z=0.0: c + T @ (A(x, y, z) * k); P = [(-6.4, 6.0), (-3.4, 7.0), (0, 6.4), (2.4, 6.9), (3.0, 4.4), (5.0, 4.0), (6.4, 6.4), (7.0, 1.0), (5.8, -4.4), (2.4, -8.4), (-0.4, -9.6), (-3.4, -8.0), (-6.2, -3.6), (-7.0, 1.6)]; Q = [(x * k, y * k) for x, y in P]
    g.posa('tar', placa(Q[::-1], 0.9 * k, c, T, r=0.2), FUS_, w=1.35, res=0.15, pell=lambda V, N: (lambda q, C: C + (hexa(FUS2_) - C) * (st(0.12, 0.40, soroll3(V * 0.55, 7)) * 0.85)[:, None])((V - c) @ T, drap(DRA, DRA2, 5, 0.4)(V, N))); M = np.array([X(x * 0.99, y * 0.99, 0.5) for x, y in corba(P + [P[0]], pas=4)]); g.posa('tav', tubm(M, 0.72 * k, 8), FER, w=1.1, brill=0.5, pell=ferro(18))
    a_ = np.radians(np.linspace(-150, 150, 19)); H_ = np.array([X(-0.4 + 3.3 * np.sin(t), -0.8 + 3.7 * np.cos(t) * (1.12 if np.cos(t) < 0 else 1), 1.05) for t in a_]); g.posa('fer', cinta(H_, np.interp(np.linspace(0, 1, 19), [0, 0.15, 0.5, 0.85, 1], [1.0, 1.35, 1.7, 1.35, 1.0]) * k, np.array([T[:, 2]] * 19), 0.35 * k), OS, w=1.0, brill=0.2, pell=taques(OS, OS2, 1.6, 0.2, 5)); [g.posa('fc%d' % i, ovoide(X(-0.4 + 3.3 * np.sin(t), -0.8 + 3.8 * np.cos(t), 1.35), A(0.3, 0.45, 0.2) * k, T), NEG, w=0, pla=1, res=0.06) for i, t in enumerate(np.radians((-115, -65, 65, 115)))]
    for i, (x, y, dx, dy, l) in enumerate(((-4.4, 3.2, -0.42, 0.42, 9.0), (-3.6, -5.0, -0.62, -0.10, 7.4), (4.2, -1.6, 0.30, 0.50, 5.0))):
        p = X(x, y, 0.8); d = T @ A(dx, dy, 0.85); d /= np.linalg.norm(d); e = p + d * l * k; g.posa('fl%d' % i, con(p, e, 0.36 * k, 0.32 * k), '#9a7a52', w=0.85, res=0.08)
        if i < 2: [g.posa('fp%d%d' % (i, j), placa([(0, 0), (1.5 * k, 0.8 * k), (1.5 * k, 3.4 * k), (0, 2.6 * k)], 0.12, e - d * 3.0 * k, base(d) @ rot((0, 1, 0), 120 * j + 20), r=0.03), OS, w=0.75, res=0.08) for j in range(3)]
    return X
FUS_, FUS2_ = '#6a4a34', '#8a6a4a'

def fes(pose=''):
    g = Figura(gir=-24, cap=8, U=96, y0=62, alt=70); o = cosse(pose, a=(0.9, -0.5, 0.9)); z = tria(pose, q=0, a=-2.2, f=2.6, c=-1.0, d=0.8)
    # botes de ferro, amb la punta llarga, i les cuixeres
    for s, (p, a, t) in zip((-1, 1), peus(pose, 4.2, 4.6)):
        Q = rot((0, 1, 0), a) @ rot((1, 0, 0), t); X = lambda *v: A(*p) + Q @ A(*v); g.posa('sa%d' % s, comu(U(con(X(0, 1.5, -0.6), X(0, 1.3, 3.4), 1.9, 1.5), con(X(0, 1.2, 3.4), X(0, 0.8, 6.8), 1.4, 0.35), k=0.6), pla(X(0, 0.05, 0), Q @ A(0, -1, 0)), 0.1), FER, w=1.15, brill=0.5, res=0.13, pell=ferro(20 + s, 0.05)); [g.raya([X(1.8 * np.sin(v), 1.3 + 1.7 * np.cos(v), zz) for v in np.linspace(-1.2, 1.2, 7)], 0.7, marge=1.2) for zz in (1.4, 3.0)]
        hp = A(3.6 * s, 11.0, 0) + o * 0.7; kn = X(0.2 * s, 7.2, 0.6); g.posa('gr%d' % s, torn([(0, 1.6), (2.0, 1.6), (2.6, 3.2), (2.2, 6.4), (0, 6.6)], X(0, 0, -0.3), Q), FER, w=1.15, brill=0.5, res=0.13, pell=ferro(23 + s)); g.posa('cu%d' % s, con(kn, hp, 2.3, 3.0), CUI, w=1.0, res=0.14, pell=drap(CUI, CUI2, 6 + s)); g.posa('ge%d' % s, U(ovoide(kn + Q @ A(0, 0, 1.0), (2.2, 1.9, 1.9), Q), con(kn + Q @ A(0, 0, 1.4), kn + Q @ A(1.6 * s, 0.4, 3.0), 1.1, 0.2), k=0.4), FER, w=1.05, brill=0.55, res=0.12, pell=ferro(26 + s))
    tors = U(ovoide(A(0, 19.0, 0.2) + o, (7.4, 6.4, 6.2)), ovoide(A(0, 13.0, 0) + o * 0.7, (5.6, 4.0, 5.0)), con(A(0, 20, 5.0) + o, A(0, 14.4, 5.4) + o * 0.8, 1.6, 0.9), k=1.2); g.posa('tor', tors, FER, w=1.3, brill=0.55, res=0.15, pell=ferro(1)); f = lambda x, y, e=0.0: toca(tors.infla(e), A(x, y, 0) + o * 0.9, (0, 0, -1))
    g.raya([f(0.0, y, 0.05)[0] for y in np.linspace(23.4, 14.0, 9)], 0.9, marge=1.3); [reblo(g, 'rt%d%d' % (s, i), *f(4.6 * s, y, 0.05), OR, 0.5, 0.55) for s in (-1, 1) for i, y in enumerate((21.6, 18.4))]
    # la sobrevesta: mitja, blava, apedaçada, només de la cintura avall
    C0 = A(0, 12.6, 0) + o * 0.75; G = vestit(tors.infla(0.6), 12.4 + o[1] * 0.7, 3.4, (6.4, 5.6), (10.6, 8.6), (o[0] * 0.7, o[2] * 0.7), (z * 0.4, -0.6), 1.0, 8, nu=84, nv=24, s=5, a0=24, a1=336, vent=(z * 1.2, 0, -2.5), passos=190); g.posa('sob', graella(esparraca(fina(G, 4), 0.30, 12, 5)), DRA, rev=DRA2, w=1.25, plec=0.36, pell=lambda V, N: (lambda C: C + (hexa('#7c5a3a') - C) * ((soroll3(V * A(0.20, 0.24, 0.20), 21) > 0.42) * 0.9)[:, None])(roba(5)(V, N)))
    for i, (x, zz, gy) in enumerate(((-4.2, 5.0, -34), (0.0, 6.4, 0), (4.2, 5.0, 34))): g.posa('fa%d' % i, placa([(-2.1, 0.6), (2.1, 0.6), (2.5, -3.2), (1.4, -5.6), (-1.4, -5.6), (-2.5, -3.2)][::-1], 0.4, C0 + A(x, -0.6, zz - 0.6), rot((0, 1, 0), gy) @ rot((1, 0, 0), -14), r=0.14), FER, w=1.1, brill=0.5, res=0.12, pell=ferro(30 + i, 0.06))
    g.posa('cnt', torn([(4.8, -1.0), (7.0, -0.9), (7.15, 0), (7.0, 0.9), (4.8, 1.0)], C0).escala((1, 1, 0.9), C0), CUI, w=1.05, res=0.13, pell=drap(CUI, CUI2, 3)); p, n = f(0.2, 12.6, 1.4); g.posa('siv', treu(caixa(p + n * 0.3, (1.9, 1.6, 0.5), 0.2, base((0, 1, 0), n)), caixa(p + n * 0.3, (1.0, 0.8, 2), 0.1, base((0, 1, 0), n))), OR, w=0.95, brill=0.5, res=0.1, pell=dor)
    # la bufanda vermella, que ve d'algú, i el gorjal
    g.posa('gor', torn([(3.4, 0), (6.2, -0.6), (6.6, 0.4), (5.0, 2.8), (3.6, 3.6)], A(0, 23.6, 0.2) + o), FER, w=1.1, brill=0.5, res=0.13, pell=ferro(8)); g.posa('buf', rugos(torn([(3.6, -1.0), (5.6, -1.0), (6.2, 0.2), (5.4, 1.5), (3.6, 1.6)], A(0, 26.2, 0.4) + o * 1.1, rot((1, 0, 0), 8)), 0.35, 1.8, 5), VER, w=1.15, res=0.14, pell=drap(VER, VER2, 6, 0.45)); q0 = A(-3.4, 26.0, -4.4) + o * 1.1
    cinta_vent(g, 'bv0', [q0, q0 + A(-4.6 - z * 0.4, -0.6, -2.4), q0 + A(-10.4 - z * 1.0, -1.8 + 0.5 * z, -3.4), q0 + A(-16.0 - z * 1.4, -0.4 + z, -4.0)], 2.6, VER, VER2, s=5, w=1.15); cinta_vent(g, 'bv1', [q0, q0 + A(-4.0, -2.6, -2.8), q0 + A(-8.6 - z * 0.8, -5.6, -3.8), q0 + A(-12.6 - z * 1.2, -7.0 + z, -4.2)], 2.0, VER, VER2, s=8, w=1.1)
    cc = A(0, 33.6, 1.8) + o * 1.35; T = rot((0, 0, 1), tria(pose, q=-3, a=-9, f=12, c=-6, d=1)) @ rot((0, 1, 0), tria(pose, q=10, a=6, f=4, c=9, d=11)) @ rot((1, 0, 0), tria(pose, q=9, a=12, f=-10, c=11, d=9)); elm(g, cc, T, pose, 1.06, z)
    # la mà de la llança
    sh = A(7.8, 20.6, 0) + o; co, m, d = gest(pose, q=((13.4, 14.6, 1.6), (15.8, 14.6, 7.2), (0.13, 1, 0.02)), a=((13.6, 17.0, -2.6), (15.6, 16.4, 4.2), (0.74, 0.60, 0.42)), f=((13.6, 15.4, 0.6), (16.8, 16.0, 5.2), (0.44, 1, -0.05)), c=((13.0, 14.4, 0.6), (15.2, 14.2, 6.0), (0.19, 1, 0.04)), d=((13.4, 14.8, 2.6), (16.0, 14.8, 8.2), (0.08, 1, 0.0))); co, m = co + o, m + o; d /= np.linalg.norm(d); llanca(g, m, d, (-0.15, 0, 1), tria(pose, q=11.0, a=9.0, f=9.5), tria(pose, q=31.0, a=25.0, f=28.0), tria(pose, q=1.0, a=1.0, f=0.95), tria(pose, q=1.0, a=1.6, f=0.7)); wr = puny(g, 'm1', m, d, m - co, CUI, 1.0, 1.75, ma=1, w=1.0)
    g.posa('ba1', con(sh, co, 2.6, 2.3), CUI, w=1.0, res=0.14, pell=drap(CUI, CUI2, 8)); g.posa('av1', con(co, wr + (co - wr) * 0.12, 2.5, 2.9), FER, w=1.15, brill=0.55, res=0.13, pell=ferro(14)); g.posa('cz1', U(ovoide(co, (2.6, 2.5, 2.5)), con(co, co + A(2.6, -0.6, -1.4), 1.2, 0.2), k=0.4), FER, w=1.1, brill=0.55, res=0.12, pell=ferro(15))
    # l'espatllera de tres llaunes, a la dreta
    for i, (dy, r) in enumerate(((-3.4, 4.0), (-1.5, 4.6), (0.6, 5.0))): e = sh + A(0.9 + 0.2 * i, dy + 0.8, 0); R_ = rot((0, 0, 1), -26); g.posa('es%d' % i, torn([(0, -1.4), (r, -1.8), (r + 0.25, -1.2), (r - 0.5, 0.6), (r * 0.55, 2.2), (0, 2.7)], e, R_), FER, w=1.15, brill=0.55, res=0.13, pell=ferro(33 + i, 0.04 * i))
    # l'altra mà, tancada damunt d'unes regnes que ja no porten enlloc; i la targa, al davant de l'espatlla
    sh = A(-7.8, 20.6, 0) + o; co, m, d = gest(pose, q=((-12.6, 13.6, 1.0), (-13.4, 8.6, 5.4), (0.75, 0.35, 0.5)), a=((-13.4, 15.4, -1.0), (-16.6, 11.6, 2.6), (0.7, 0.5, 0.4)), f=((-13.0, 16.0, 1.0), (-15.6, 18.6, 5.6), (0.5, 0.8, 0.2)), c=((-12.4, 13.6, 2.4), (-12.8, 8.8, 7.4), (0.75, 0.35, 0.5)), d=((-12.8, 13.8, -0.4), (-14.0, 8.8, 3.6), (0.75, 0.35, 0.5))); co, m = co + o, m + o; d /= np.linalg.norm(d); wr = puny(g, 'm2', m, d, m - co, CUI, 0.6, 1.75, ma=-1, w=1.0); g.posa('ba2', con(sh, co, 2.6, 2.3), CUI, w=1.0, res=0.14, pell=drap(CUI, CUI2, 8)); g.posa('av2', con(co, wr + (co - wr) * 0.12, 2.5, 2.9), FER, w=1.15, brill=0.55, res=0.13, pell=ferro(16)); g.posa('cz2', ovoide(co, (2.6, 2.5, 2.5)), FER, w=1.1, brill=0.55, res=0.12, pell=ferro(17))
    for i, (x1, y1) in enumerate(((-2.4, -7.0), (1.6, -6.2))): P = corba([m + d * 1.0, m + A(-1.6 + i * 1.8, -3.0, 1.4), m + A(x1 + z * 0.4, y1, 0.8 + 0.6 * i)], pas=9); g.posa('rg%d' % i, cinta(P, 0.95, A(0.2, 0.1, 1), 0.3), CUI, w=0.85, pell=drap(CUI, CUI2, 12 + i)); g.posa('ra%d' % i, anella(P[-1] + A(0, -0.8, 0), 0.95, 0.27, A(0.2, 0, 1)), OR, w=0.8, brill=0.5, res=0.08)
    TS = rot((0, 1, 0), tria(pose, q=-30, a=-36, f=-20, c=-28, d=-32)) @ rot((1, 0, 0), -10) @ rot((0, 0, 1), tria(pose, q=5, a=9, f=14, c=5, d=5)); targa(g, sh + A(-2.8, -1.2, 5.4) + TS @ A(0, 0, 0.8), TS, 0.92)
    return g

NOMS = {'errant': '', 'errant_a': 'a', 'errant_f': 'f', 'errant_c': 'c', 'errant_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
