# El cofre que deixa el monstre tranquil de cada mapa: una arca de pedra que era la seva, amb la mateixa cara adormida, les banyes cargolades a banda i banda
# i safirs que li han crescut a l'esquena. Tancada, dorm. Oberta, es desperta: ulls encesos i la boca plena de safirs.
from peces import *
from mira import Figura, hexa, st
from fig_objectes import fig, pedra, roc, MOL, MOL2, NEG

PE, PE2, PE3, BAN, BAN2, OS = '#5f647c', '#363a50', '#868ba4', '#cdb588', '#6f5539', '#e3d9c2'
SA, SB, SC, LLUM = '#1f6fe0', '#4fb2ff', '#d2f6ff', '#2f8cff'
L, H, W = 11.4, 9.4, 7.6


def cargol(g, n, C, B, s, k):
    """Una banya de marrà, amb els anells marcats: surt cap enfora, fa la volta i la punta torna endavant."""
    t = np.linspace(0, 1, 52); a = np.radians(128 - 520 * t); r = np.interp(t, [0, 0.3, 1], [4.7, 4.6, 1.1]) * k
    P = C + np.stack([s * (np.cos(a) * r + 3.4 * k - 0.4 * t * k), np.sin(a) * r - 1.0 * k, (-2.4 + 5.4 * t) * k], 1) @ B.T
    q = np.interp(t, [0, 0.2, 0.7, 1], [2.15, 2.05, 1.2, 0.14]) * k * (1 + 0.05 * np.sin(np.arange(52) * 1.5))
    g.posa(n, tubm(P, q, 14), BAN, w=1.1, brill=0.25, res=0.13, pell=taques(BAN, BAN2, 1.8, 0.2, 4 + s, 0.14)); anells(g, P, q, pas=4, w=0.36)


def safirs(g, n, base_, L_, em=0.22):
    for i, (p, d, l, r) in enumerate(L_): g.posa('%s%d' % (n, i), gemma(base_(*p), d, l, r, 6, 3 + i, 0.42, 0.2), (SB, SA, '#3a92f4')[i % 3], w=0.95, brill=0.95, emet=em, res=0.1)


def arca(obert):
    g = fig(64 if obert else 54, 49 if obert else 41, gir=-20, cap=20)
    pe = lambda s, m=0.9: pedra(PE, PE2, MOL, m, s, 2.2, m2=MOL2)
    # el cos: una pedra sola, buidada, més ampla de baix
    cos = treu(U(caixa((0, 1.9, 0), (L + 0.9, 1.9, W + 0.8), 0.7), caixa((0, H / 2 + 0.9, 0), (L, H / 2, W), 0.9), k=0.8), caixa((0, H + 0.6, 0), (L - 1.7, H - 3.0, W - 1.7), 0.5))
    g.posa('cos', cares(rugos(cos, 0.10, 1.3, 3), 2.2, 0.16, 5, bloc=True), PE, w=1.25, res=0.17, rev='#11131f', pell=pe(4, 0.96))
    # quatre urpes que l'aguanten
    for i, (x, z) in enumerate(((-L + 0.6, W + 0.4), (L - 0.6, W + 0.4), (L + 0.3, -W + 1.4))):
        for j in (-1, 0, 1): g.posa('ur%d%d' % (i, j), U(ovoide((x + 1.5 * j, 1.0, z + 0.7 - 0.3 * abs(j)), (0.95, 1.1, 1.5)), k=0.2), PE3, w=0.85, res=0.12, pell=taques(PE3, PE, 1.6, 0.25, 3 + i + j)); g.posa('un%d%d' % (i, j), con((x + 1.5 * j, 0.7, z + 1.7), (x + 1.55 * j, 0.25, z + 2.9), 0.5, 0.08), OS, w=0.65, res=0.08)
    # la cara: morro ample, narius i els ulls. Dormint, dues ratlles; desperta, encesos
    F = lambda x, y, z=0.0: A(x, y, W + z)
    m = U(ovoide(F(0, 3.9, 0.5), (3.0, 2.3, 2.5)), con(F(0, 9.6, 0.2), F(0, 4.8, 1.3), 1.7, 2.3), k=1.0); g.posa('mo', cares(rugos(m, 0.08, 1.2, 6), 1.8, 0.2, 4), PE3, w=1.15, res=0.14, pell=pedra(PE3, PE, s=6))
    for s in (-1, 1):
        g.posa('na%d' % s, ovoide(toca(m, F(1.35 * s, 4.1, 0), (0, 0, -1))[0], (0.95, 0.36, 0.4), rot((0, 0, 1), 38 * s)), '#0e0f18', w=0.4, pla=1, res=0.08)
        cel = U(con(F(1.5 * s, 8.5, 1.1), F(7.4 * s, 9.9, 0.2), 1.15, 0.55), k=0.3); g.posa('ce%d' % s, rugos(cel, 0.08, 1.0, 5), PE3, w=1.0, res=0.12, pell=pedra(PE3, PE, s=9))
        if obert:
            g.posa('ul%d' % s, ovoide(F(4.6 * s, 7.1, 0.35), (1.9, 0.95, 0.5), rot((0, 0, 1), 16 * s)), SC, w=0.7, emet=1, res=0.08); g.glow(F(4.6 * s, 7.1, 1.6), 4.4, SB, 0.6)
        else:
            pa = ovoide(F(4.7 * s, 7.0, 0.1), (2.1, 1.5, 1.1), rot((0, 0, 1), 10 * s)); g.posa('ul%d' % s, pa, PE3, w=0.9, res=0.1, pell=pedra(PE3, PE, s=5))
            P = np.array([toca(pa, F((4.7 + 2.0 * t) * s, 6.9 - 0.85 * (1 - t * t) + 0.35 * t, 0), (0, 0, -1))[0] for t in np.linspace(-1, 1, 15)]); g.posa('pp%d' % s, tubm(P, 0.34 * (1 - np.linspace(-1, 1, 15) ** 4 * 0.75), 7), '#10111c', w=0, pla=1, res=0.07)
    g.raya([toca(m, F(x, 2.75 + 0.05 * x * x, 0), (0, 0, -1))[0] for x in np.linspace(-2.2, 2.2, 13)], 0.55, marge=1.4)
    # esquerdes de la pedra, amb la llum blava que s'escapa de dins
    for i, Q in enumerate((((-9.6, 9.8), (-8.6, 7.4), (-9.4, 5.6), (-8.2, 3.6)), ((-8.6, 7.4), (-7.0, 6.2)), ((9.2, 9.6), (8.4, 6.8), (9.6, 5.0)), ((8.4, 6.8), (7.2, 4.4), (7.9, 2.9)))): g.raya([F(x, y, 0.12) for x, y in Q], 0.5 - 0.06 * (i % 2), marge=1.2, c=SB)
    # la tapa: mitja closca, amb les banyes als costats i els safirs a l'esquena
    n = 13; a = np.linspace(0, np.pi, n); sec = [(np.cos(t) * W * 1.06, np.sin(t) * 5.8) for t in a]; T0 = np.stack([A(0, 0, 1), A(0, 1, 0), A(-1, 0, 0)], 1); o = A(0, H + 1.5, 0); piv = A(0, H + 1.5, -W)
    G = rot((1, 0, 0), -66) if obert else np.eye(3); tr = lambda P: piv + (np.asarray(P, float) - piv) @ G.T; Y = lambda x, y, z=0.0: tr(o + A(x, y, z)); D = lambda *v: G @ A(*v)
    ta = placa(sec, L + 0.5, o, T0, r=0.6)
    if obert: ta = treu(ta, placa([(x * 0.84, y * 0.84 - 0.5) for x, y in sec], L - 1.4, o, T0, r=0.3))
    g.posa('ta', cares(rugos(ta, 0.10, 1.3, 7), 2.4, 0.18, 8, bloc=True).gira(G, piv), PE, w=1.3, res=0.18, rev='#161a2c', pell=pe(9, 0.80))
    for i, x in enumerate((-7.6, 0.2, 7.8)):   # tres costelles de pedra, com les plaques d'una closca
        g.posa('pq%d' % i, rugos(treu(placa([(u * 1.05, v * 1.08) for u, v in sec], 1.0, o + A(x, 0, 0), T0, r=0.3), placa([(u * 0.96, v * 0.96 - 0.6) for u, v in sec], 2.0, o + A(x, 0, 0), T0, r=0.1)), 0.07, 1.0, i).gira(G, piv), PE3, w=0.95, res=0.14, pell=pedra(PE3, PE, MOL, 0.94, 11 + i, m2=MOL2))
    for s in (-1, 1): cargol(g, 'ba%d' % s, Y((L + 0.2) * s, 2.2, 2.6), G if not obert else G @ rot((1, 0, 0), 40), s, 1.0)
    if obert:
        safirs(g, 'sd', lambda x, y, z: Y(x, y, z), [((-4.0, 5.2, 1.6), D(-0.3, 1, 0.5), 5.0, 1.25), ((4.2, 5.0, 2.0), D(0.35, 1, 0.5), 4.4, 1.15)], 0.3)
        M = U(ovoide((0, H - 0.9, 0), (L - 1.8, 3.4, W - 1.6)), ovoide((0.8, H + 0.7, -0.6), (5.6, 3.0, 4.0)), k=1.0); g.posa('mu', cares(rugos(M, 0.3, 1.0, 5), 1.2, 0.4, 4), SA, w=0.8, brill=0.9, res=0.14, emet=0.3); R = np.random.default_rng(6)
        for i in range(24):
            x, z = R.uniform(-L + 2.6, L - 2.6), R.uniform(-W + 2.2, W - 1.8); p, _ = toca(M, (x, 0, z), (0, -1, 0)); d = A(R.uniform(-0.8, 0.8), 1.0, R.uniform(-0.1, 0.9)); g.posa('g%d' % i, gemma(p - A(0, 0.7, 0), d, R.uniform(2.2, 3.5), R.uniform(0.95, 1.35), 6, i, 0.4), (SB, SA, '#3a92f4', '#8fd4ff')[i % 4], w=0.8, brill=0.95, emet=0.24, res=0.09)
        safirs(g, 'gr', lambda x, y, z: A(x, y, z), [((0.6, H + 1.6, 1.0), (0.12, 1, 0.15), 8.6, 1.9), ((-4.2, H + 0.4, 1.8), (-0.5, 1, 0.3), 6.2, 1.5), ((5.0, H + 0.4, 1.6), (0.55, 1, 0.3), 6.0, 1.5)], 0.34)
        for i, (x, z, a_) in enumerate(((14.6, 7.6, 70), (11.8, 11.4, -64))): g.posa('te%d' % i, gemma((x, 0.9, z), rot((0, 0, 1), a_) @ A(0, 1, 0.1), 3.0, 1.05, 6, 9 + i, 0.4), SB, w=0.85, brill=0.95, emet=0.2, res=0.09)
        g.fanal((0, H + 6, 3), LLUM, 1.5, 14); g.glow(A(0, H + 5, 2), 17, LLUM, 0.48); g.glow(A(0, H + 4, 5), 8, '#bfeaff', 0.36)
        for x, y in ((-10, 21), (7, 27), (12.5, 19), (-3.5, 29)): p = A(x, y, 3); [g.raya([p - d, p + d], 0.36, marge=99, c='#d2f6ff') for d in (A(0, 1.3, 0), A(0.9, 0, 0))]
    else:
        safirs(g, 'sd', lambda x, y, z: Y(x, y, z), [((-4.3, 4.6, 1.0), D(-0.5, 1, 0.3), 8.4, 1.9), ((-1.2, 5.0, 0.4), D(-0.06, 1, 0.1), 11.6, 2.35), ((2.6, 4.9, 0.2), D(0.26, 1, 0.1), 8.6, 1.8), ((5.4, 4.3, 1.4), D(0.62, 1, 0.3), 6.4, 1.5), ((-3.4, 4.3, 3.4), D(-0.35, 0.8, 0.8), 4.6, 1.3), ((3.4, 4.0, 3.8), D(0.3, 0.8, 1.0), 4.2, 1.25)])
        # la llum que s'escapa per la junta
        g.posa('ll', caixa((0, H + 1.45, 0), (L - 0.1, 0.34, W + 0.02), 0.1), SB, w=0.5, emet=0.95, ombra=0, res=0.13)
        g.fanal(Y(-0.6, 9.5, 5), LLUM, 1.0, 11); g.glow(Y(-0.8, 9.0, 3), 10, LLUM, 0.4); g.glow(A(0, H + 1.4, W + 1), 9, LLUM, 0.26)
    return g


def fes(v): return arca(v)
NOMS = {'cofre_calma': 0, 'cofre_calma_obert': 1}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
