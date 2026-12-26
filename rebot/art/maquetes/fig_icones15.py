# Icones (15): el que hi ha escampat pel camp de L'Eixam. L'altar, la pedra que crida i l'ídol, reduïts al gest que els fa reconèixer;
# i les coses que cauen: l'esclat, el temps aturat i la fúria. Aquestes tres es veuen a terra, de pressa i de lluny: una silueta i un color cada una.
from fig_llocs import *
from fig_icones import estel, fusta, metall, OR, OR2, OR3, FU, FU2
from fig_icones11 import llisa


def full(U, y0, gir=-8, cap=10): return cosa(U, y0, gir=gir, cap=cap, px=30)

def ofrena():
    """Dues mans de pedra que ofereixen la flama."""
    g = full(31, 38.6); P = pedra(PED, PED2, MOL, 0.93, 6, m2=MOL2)
    for sx in (-1, 1):
        a, b = A(4.9 * sx, 9.4, -0.6), A(3.7 * sx, 15.4, -0.2)
        g.posa(g.nom('br_'), comu(cares(rugos(con(a, b, 3.5, 2.6), 0.09, 1.3, 4 + sx), 1.9, 0.12, 5 + sx), pla((0, 9.6, 0), (0, -1, 0))), PED, w=1.6, res=0.14, pell=P)
        g.posa(g.nom('an_'), aro(a + (b - a) * 0.62, 2.3, 3.6, 1.0, base(b - a), 0.2), DAUR, w=1.3, res=0.11, brill=0.6, pell=taques(DAUR, DAUR2, 1.8, 0.3, 7, 0.14))
        n = A(0.42 * sx, -0.30, -0.86); ma(g, g.nom('ma_'), b + A(0, 0.2, 0), A(0.40 * sx, 0.93, 0.10), n, PED, k=2.5, corb=0.22, sep=13, polze=sx, w=1.45, g=1.12, res=0.13, pell=P)
    c = A(0, 26.4, 3.0); r = 4.4; f = U(esfera(c, r), con(c + A(0, r * 0.3, 0), c + A(-r * 0.10, 7.4, 0), r * 0.78, r * 0.24), con(c + A(-r * 0.1, 6.4, 0), c + A(r * 0.24, 10.8, 0), r * 0.28, 0.10), k=r * 0.3)
    g.posa('ll', f, NIT[1], w=1.4, res=0.13, emet=1, ombra=0, pell=lambda V, N: (lambda u: hexa(NIT[2]) + (hexa(NIT[0]) - hexa(NIT[2])) * st(0.28, 1.05, u)[:, None])(np.hypot(V[:, 0] - c[0], (V[:, 1] - c[1]) * 0.8) / r))
    g.fanal(c + A(0, 0, r), NIT[1], 1.5, 15); g.glow(c + A(0, 1, r), 15, NIT[0], 0.45); return g

def crida():
    """La pedra, només la cara: les parpelles caigudes i la boca que crida, amb la cadena trencada penjant-ne."""
    g = full(34, 30.6, -12, 8); P = pedra('#8a8492', '#4d495a', MOL, 0.92, 5, m2=MOL2); T = rot((0, 0, 1), -5)
    s = U(con((0, 2.6, 0), (0.6, 16, 0), 10.6, 9.0), ovoide((1.0, 21.0, -0.4), (7.8, 8.6, 6.4), T), k=3.6); s = comu(s, pla((0, 0.6, 0), (0, -1, 0))); s = comu(s, pla((0, 0, 8.4), (0, 0.05, 1)), 0.5); s = cares(rugos(s, 0.16, 1.8, 11), 3.0, 0.42, 12); fora = s
    z0 = lambda x, y: toca(fora, (x, y, 0), (0, 0, -1))[0][2]
    con_ = [ovoide((0.6 + 4.1 * q, 19.4, z0(0.6 + 4.1 * q, 19.4) + 0.4), (3.2, 2.1, 1.7), rot((0, 0, 1), 14 * q)) for q in (-1, 1)]
    cella = [con((0.6 + 1.0 * q, 20.2, z0(0.6 + 1.0 * q, 20.2)), (0.6 + 6.6 * q, 23.0, z0(0.6 + 6.6 * q, 23.0) - 0.4), 1.5, 1.05) for q in (-1, 1)]; parp = [ovoide((0.6 + 4.1 * q, 18.8, z0(0.6 + 4.1 * q, 18.8) - 0.8), (2.6, 1.5, 1.3)) for q in (-1, 1)]
    a = np.linspace(0, 2 * np.pi, 17); L = [A(0.4 + 6.0 * np.cos(t), 10.2 + 5.6 * np.sin(t)) for t in a]; llavi = U(*[con(A(*p[:2], z0(*p[:2]) - 0.4), A(*q[:2], z0(*q[:2]) - 0.4), 1.35, 1.35) for p, q in zip(L, L[1:])], k=0.5)
    s = U(treu(s, *con_, k=0.8), *cella, *parp, llavi, k=0.7); s = treu(s, ovoide((0.4, 10.2, 9.0), (5.1, 4.9, 5.8)), k=0.4); g.posa('pe', s, '#8a8492', w=1.7, res=0.17, rev='#1a1218', pell=P)
    g.posa('go', ovoide((0.4, 10.2, 5.0), (4.7, 4.6, 1.0)), '#200c10', w=0, pla=1, res=0.12, ombra=0, emet=1, pell=lambda V, N: hexa('#ffa05a') + (hexa('#8a1418') - hexa('#ffa05a')) * st(0.4, 5.0, np.hypot(V[:, 0] - 0.4, V[:, 1] - 9.4))[:, None])
    for i, x in enumerate((-3.0, -1.0, 1.1, 3.1)): g.posa(g.nom('de_'), cares(caixa((0.4 + x, 13.7 - 0.13 * x * x, 6.8), (0.86, 1.5, 0.8), 0.25), 1.0, 0.12, i), PED3, w=1.1, res=0.1, pell=pedra('#d6d0cf', PED3, s=i))
    for i, x in enumerate((-2.2, 0.1, 2.3)): g.posa(g.nom('de_'), cares(caixa((0.4 + x, 6.5 + 0.16 * x * x, 6.9), (0.92, 1.3, 0.8), 0.25), 1.0, 0.12, 5 + i), PED3, w=1.1, res=0.1, pell=pedra('#d6d0cf', PED3, s=5 + i))
    g.fanal((0.4, 10, 9.4), ROIG[1], 1.6, 11); g.glow((0.4, 10.2, 10), 11, ROIG[0], 0.42)
    F = lambda x, y, d=0.1: (lambda pn: pn[0] + pn[1] * d)(toca(s, (x, y, 0), (0, 0, -1)))
    for q in (-1, 1): g.raya([F(0.6 + q * x, y) for x, y in ((1.6, 18.2), (3.1, 17.4), (4.7, 17.4), (6.2, 18.4))], 0.95, marge=1.0)
    clivella(g, s, [(-7.0, 13.4), (-5.6, 11.0), (-7.6, 8.0), (-6.8, 5.0)], 0.7); clivella(g, s, [(3.6, 25.2), (2.4, 23.2), (3.8, 21.8)], 0.7)
    vol = np.array([(lambda pn: pn[0] + pn[1] * 1.0)(toca(U(fora, llavi, k=0.5), (0.4, 4.6 - 3.4 * k, 0), A(-np.sin(u), 0, -np.cos(u)))) for k, u in zip(np.linspace(0, 1, 26), np.radians(np.linspace(-88, 90, 26)))])
    cadena(g, 'c1', vol, '#aab0be', 3.2, w=1.1, gruix=0.21); return g

def idol():
    """El cap de l'ídol: les mans als ulls, la boca plena i la corona que li va petita."""
    g = full(36, 17.6, -9, 8); PB = lambda s, m=2.6: taques(DAUR, DAUR2, m, 0.34, s, 0.14); c = A(0, 0, 0)
    cap_ = U(ovoide((0, 0.6, 0), (9.8, 8.0, 7.8)), ovoide((0, -5.0, 1.6), (9.9, 6.4, 7.4)), ovoide((0, -0.6, 8.2), (2.0, 1.6, 1.6)), k=1.4); boca = comu(ovoide((0, -4.0, 8.4), (8.2, 5.6, 6.0)), pla((0, -3.0, 0), (0, 1, 0)), 0.3)
    g.posa('cp', rugos(treu(cap_, boca, k=0.25), 0.07, 1.3, 7), DAUR, w=1.7, res=0.16, brill=0.6, rev='#2a1408', pell=PB(8))
    for sx in (-1, 1): g.posa('or%d' % sx, treu(U(ovoide((10.0 * sx, 0.4, -0.8), (1.9, 3.8, 2.4)), ovoide((10.3 * sx, -5.0, -0.2), (1.5, 3.1, 1.6)), k=0.8), ovoide((11.0 * sx, 0.6, 0.9), (1.0, 2.1, 1.3))), DAUR, w=1.4, res=0.12, brill=0.6, pell=PB(11 + sx))
    g.posa('bo', ovoide((0, -6.2, 5.2), (7.4, 3.8, 1.8)), '#7a3a10', w=0, pla=1, res=0.12, ombra=0, emet=1, pell=lambda V, N: hexa('#ffb23a') + (hexa('#7a2a08') - hexa('#ffb23a')) * st(1.0, 6.4, np.abs(V[:, 0]))[:, None])
    for i, (x, y, a, r_) in enumerate(((-5.2, -5.4, 58, 2.1), (-3.2, -7.4, 74, 2.3), (-0.6, -8.2, 92, 2.4), (2.2, -7.9, 80, 2.4), (4.6, -6.2, 100, 2.2), (-2.0, -5.0, 30, 2.3), (1.6, -5.2, -22, 2.3))): g.posa(g.nom('mo_'), torn([(0, -0.36), (r_, -0.36), (r_, 0.36), (0, 0.36)], (x, y, 8.6 - 0.085 * x * x), rot((0, 1, 0), 8 * x) @ rot((0, 0, 1), a * 0.35) @ rot((1, 0, 0), 62)), ('#ffd766', '#f0b23a')[i % 2], w=1.0, brill=0.8, res=0.09, emet=0.35)
    for i, x in enumerate((-5.4, -2.75, 0.0, 2.75, 5.4)): g.posa(g.nom('dt_'), caixa((x, -3.6, 8.7 - 0.075 * x * x), (1.16, 1.25, 0.5), 0.25, rot((0, 1, 0), 8 * x)), '#fff0bc' if i != 3 else '#c9d0dc', w=1.0, brill=0.8, res=0.09)
    for sx in (-1, 1):
        a, b = A(12.4 * sx, -9.6, 5.4), A(8.6 * sx, -1.6, 9.6); g.posa('bv%d' % sx, rugos(con(a, b, 2.8, 2.1), 0.05, 1.1, 5), DAUR, w=1.5, res=0.13, brill=0.6, pell=PB(17 + sx, 2.2)); u = b - a; g.posa('bz%d' % sx, aro(a + u * 0.66, 1.9, 2.95, 0.95, base(u), 0.2), '#c23631', w=1.2, res=0.11, brill=0.7)
        ma(g, 'ma%d' % sx, b + A(-0.3 * sx, 0.4, 0.4), (-0.66 * sx, 0.75, 0.0), (0.20 * sx, 0.10, 1), '#efc56c', k=1.62, corb=0.12, sep=8, polze=0, w=1.15, g=1.08, res=0.1, brill=0.6, pell=taques('#f0c66e', '#c8963e', 1.6, 0.3, 5 + sx, 0.12))
    o = A(0.8, 8.0, -0.6); R0 = rot((0, 0, 1), -9); g.posa('kr', aro(o, 4.4, 5.4, 1.3, R0, 0.2), '#ffd362', w=1.3, res=0.11, brill=0.85)
    for i in range(5): a = 2 * np.pi * i / 5 + 0.3; p = o + R0 @ A(4.9 * np.sin(a), 1.0, 4.9 * np.cos(a)); g.posa(g.nom('kr_'), con(p, p + R0 @ A(0.5 * np.sin(a), 3.6, 0.5 * np.cos(a)), 1.05, 0.3), '#ffd362', w=1.1, res=0.1, brill=0.85); g.posa(g.nom('kr_'), esfera(p + R0 @ A(0.5 * np.sin(a), 3.9, 0.5 * np.cos(a)), 0.85), '#c23631' if i % 2 else '#fff0bc', w=0.9, res=0.08, brill=0.8)
    g.fanal((0, -5, 10.5), '#ffb23a', 1.1, 10); g.glow((0, -5, 10), 10, '#ffa02a', 0.35); return g

def esclat():
    """Una bola que es parteix: la llum ja surt per les esquerdes i empeny els trossos enfora."""
    g = full(36, 18.0, -10, 8); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z)
    P = [(r * np.cos(np.radians(a)), r * np.sin(np.radians(a))) for a, r in [(a + d, r) for a, R1 in ((96, 16.4), (58, 11.4), (24, 15.4), (-14, 11.0), (-50, 15.6), (-86, 11.4), (-122, 16.0), (-158, 11.0), (168, 15.4), (132, 11.6)) for d, r in ((17, 6.2), (0, R1))]]
    P = sorted(P, key=lambda p: np.arctan2(p[1], p[0])); g.posa('es', placa(P, 0.8, q(0, 0, -5.0), B, r=0.1), '#ffd24a', w=1.5, res=0.13, emet=1, ombra=0, pell=lambda V, N: (lambda u: hexa('#fff3b0') + (hexa('#ff9a2a') - hexa('#fff3b0')) * st(6.0, 15.0, u)[:, None])(np.hypot(*(V @ B)[:, :2].T)))
    g.posa('nu', esfera(q(0, 0, 0), 6.6), '#fffbe0', w=0, emet=1, res=0.16, ombra=0, pell=lambda V, N: hexa('#ffffff') + (hexa('#ffd85a') - hexa('#ffffff')) * st(3.0, 6.6, np.hypot(*(V @ B)[:, :2].T))[:, None])
    D = np.array([(-0.72, 0.60, 0.42), (0.36, 0.86, 0.44), (0.88, 0.02, 0.42), (0.40, -0.80, 0.44), (-0.66, -0.62, 0.44), (0.0, 0.0, 1.0)]); D = D / np.linalg.norm(D, axis=1)[:, None]
    fora = lambda i, R0, R1, ob: S_tros(D, i, R0, R1, ob, B)
    for i in range(5): d = B @ D[i]; e = (2.9, 2.3, 3.0, 2.4, 2.8)[i] * d; g.posa('t%d' % i, cares(rugos(fora(i, 5.9, 8.3, 0.16).mou(e), 0.05, 1.2, i), 2.0, 0.14, 3 + i), '#4a4658', w=1.5, res=0.13, brill=0.35, rev='#ffcf5a', pell=taques('#5c576c', '#343043', 2.2, 0.3, 4 + i, 0.14))
    for i, (a, r, k) in enumerate(((74, 14.4, 1.2), (6, 14.6, 0.9), (-68, 14.4, 1.0), (-140, 14.4, 1.25), (150, 14.6, 1.1), (114, 14.6, 0.8))): t = np.radians(a); g.posa('b%d' % i, cares(ovoide(q(np.cos(t) * r, np.sin(t) * r, 1.0), A(1.2, 0.9, 0.9) * k, rot((0, 0, 1), a)), 0.9, 0.25, i), '#5c576c', w=1.0, res=0.09)
    g.glow(q(0, 0, 6), 13, '#ffd66a', 0.5); return g

def S_tros(D, i, R0, R1, ob, B):
    """Un tros de closca: la part de la bola que és més a prop de la direcció i que de cap altra."""
    import maq
    N = [D[i] - D[j] for j in range(len(D)) if j != i]
    def f(P):
        Q = np.asarray(P) @ B; r = np.linalg.norm(Q, axis=-1); d = np.maximum(r - R1, R0 - r)
        for n in N: d = np.maximum(d, -(Q @ (n / np.linalg.norm(n))) + ob * 5)
        return d
    return maq.S(f, A(-R1, -R1, -R1) * 1.05, A(R1, R1, R1) * 1.05)

def temps():
    """Un rellotge de sorra ajagut i glaçat: la sorra s'ha quedat a mig caure."""
    g = full(40, 20.0, -10, 8); B = g.R.T; T = B @ rot((0, 0, 1), -58); q = lambda x, y, z=0.0: T @ A(x, y, z); GL, GL2 = '#c9f2ff', '#5fb4ea'
    for y, n in ((-10.2, 'a'), (10.2, 'b')): g.posa('t' + n, torn([(0, y - 1.5), (7.6, y - 1.5), (8.1, y - 0.9), (8.1, y + 0.9), (7.6, y + 1.5), (0, y + 1.5)], (0, 0, 0), T), OR, w=1.6, res=0.15, brill=0.7, pell=metall('#e8b653', OR2, 4))
    p = [(0, -8.7), (5.6, -8.7), (6.6, -6.4), (5.6, -3.4), (2.3, -1.1), (1.3, 0), (2.3, 1.1), (5.6, 3.4), (6.6, 6.4), (5.6, 8.7), (0, 8.7)]
    def pell(V, N):
        L = V @ T; x, y = L[:, 0], L[:, 1]; w = V @ B; o = taques('#dcf7ff', '#7cc6ee', 2.4, 0.3, 6)(V, N); sorra = (np.abs(y) > 1.0) & (w[:, 1] - 0.55 * w[:, 0] * 0 < (-1.4 + (y > 0) * 2.6)); return np.where(sorra[:, None], taques('#4f9fe0', '#2f6fb8', 1.6, 0.3, 4)(V, N), o)
    g.posa('v', torn(p, (0, 0, 0), T, r=0.1), GL, w=1.6, res=0.14, brill=1.0, emet=0.28, pell=pell)
    for i, a in enumerate((0.95, 2.6, 4.0, 5.4)): e = A(np.sin(a), 0, np.cos(a)) * 7.0; g.posa('c%d' % i, con(T @ (e + A(0, -9, 0)), T @ (e + A(0, 9, 0)), 0.85, 0.85), OR, w=1.2, res=0.13, brill=0.6, pell=metall('#e8b653', OR2, 6))
    # el gebre que se n'ha apoderat: uns cristalls a cada tapa
    for i, (x, y, an, L, w_) in enumerate(((-6.2, -11.0, 150, 6.4, 1.7), (-1.6, -11.6, 178, 7.6, 2.0), (3.4, -11.0, 205, 5.6, 1.6), (-4.6, 11.0, 28, 5.8, 1.6), (0.6, 11.6, 2, 7.2, 1.9), (5.4, 11.0, -26, 5.4, 1.5))):
        g.posa('k%d' % i, placa([(-w_ * 0.8, -1.6), (-w_, L * 0.45), (0.1, L), (w_, L * 0.4), (w_ * 0.8, -1.6)], 1.3, q(x, y, 1.6), T @ rot((0, 0, 1), an), r=0.1, bisell=0.7), GL, w=1.3, res=0.11, brill=0.9, emet=0.35, pell=taques('#e6fbff', GL2, 2.0, 0.3, 3 + i))
    g.glow(B @ A(0, 0, 8), 13, '#8fe0ff', 0.42); return g

def furia():
    """Un bitxo encès. Qui se'l menja no atura ningú."""
    g = full(30, 15.0, -8, 6); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z)
    F = [(1.6, -12.6), (6.6, -10.6), (9.6, -5.6), (9.4, 0.0), (7.6, 4.2), (9.0, 9.4), (4.6, 6.6), (2.6, 13.4), (-0.8, 8.4), (-3.4, 11.0), (-4.4, 5.0), (-8.2, 7.6), (-8.0, 1.6), (-10.0, -3.6), (-7.2, -9.4), (-3.0, -12.2)]
    g.posa('f0', placa(llisa(F, [5, 7, 9, 11]), 1.2, q(0, 0, -3.4), B, r=0.2), '#ff7a26', w=1.6, res=0.14, emet=1, ombra=0, pell=lambda V, N: (lambda u: hexa('#ffd05a') + (hexa('#f0461a') - hexa('#ffd05a')) * st(3.0, 12.0, u)[:, None])(np.hypot((V @ B)[:, 0], (V @ B)[:, 1] + 3)))
    C = corba([q(5.0, 6.4, 1), q(4.6, 2.4, 1.6), q(2.4, -2.4, 2), q(-1.6, -6.2, 2), q(-6.6, -8.0, 1.4), q(-10.6, -6.4, 0.8)], pas=10); n = len(C); t = np.linspace(0, 1, n); r = 4.3 * (1 - t ** 2.2) ** 0.72 * np.clip(0.80 + t * 1.6, 0, 1) + 0.12
    g.posa('b', tubm(C, r, 20), '#d3202c', w=1.7, brill=1.0, pell=taques('#e02a33', '#8e1220', 3.0, 0.32, 4)); k = np.arange(4, n - 14); g.posa('ll', tubm(np.array([C[i] + B @ A(-r[i] * 0.42, r[i] * 0.36, r[i] * 0.80) for i in k]), 0.62 * np.sin(np.linspace(0.15, np.pi - 0.1, len(k))) + 0.05, 8), '#ffd9cf', w=0, emet=1, ombra=0)
    d = C[0] - C[4]; d = d / np.linalg.norm(d); R = base(d, B @ A(0, 0, 1)); o = C[0]
    g.posa('ca', torn([(0, 1.7), (1.9, 1.5), (3.7, 0.4), (4.6, -1.4), (3.9, -1.9), (2.0, -0.6), (0, -0.2)], o, R, ang=lambda a, qq, y: 1 + 0.16 * np.cos(5 * a) * (qq > 2.2)), '#5f8f3a', w=1.5, res=0.13, pell=taques('#76a648', '#3f6a2c', 1.8, 0.3, 5))
    g.posa('cu', tubm(corba([o + R @ A(0, 0.8, 0), o + R @ A(0.4, 3.6, 0.2), o + R @ A(2.0, 6.4, 0.4)], pas=8), np.linspace(1.15, 0.8, 17), 10), '#5f8f3a', w=1.4, pell=taques('#76a648', '#3f6a2c', 1.8, 0.3, 6))
    g.glow(q(0, 0, 6), 13, '#ff6a2a', 0.42); return g

FA = dict(ofrena=ofrena, crida=crida, idol=idol, esclat=esclat, temps=temps, furia=furia)
def fes(v): return FA[v]()
NOMS = {'ic_ofrena': 'ofrena', 'ic_crida': 'crida', 'ic_idol': 'idol', 'ic_esclat': 'esclat', 'ic_temps': 'temps', 'ic_furia': 'furia'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
