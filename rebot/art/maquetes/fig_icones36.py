# Icones (36): els talismans de la 0.112 (la calavera bessona, la cota de malla, la metxa llarga i la pota de llebre) i el pou sense fons.
from fig_atacs import *
from fig_icones11 import llisa

def fes(v):
    if v == 'bessona':     # dues calaveres crescudes juntes, que miren una a cada banda, amb un cèrcol de ferro que les lliga
        g = fig(gir=0, cap=6)
        for i, s in enumerate((-1, 1)): crani(g, 'k%d' % i, (5.3 * s, 0.6 + 0.5 * s, -0.8 * s), rot((0, 1, 0), 27 * s) @ rot((0, 0, 1), -7 * s), 1.34, OSB if s < 0 else '#d9cbb0', w=1.4, ull='#8df0ff' if s < 0 else '#ffb03a', dents=5)
        F = tubm(corba([A(-10.6, 6.4, 3.4), A(-5.6, 8.2, 6.4), A(0, 7.0, 6.6), A(5.6, 9.0, 5.6), A(10.8, 7.8, 2.2)], pas=9), 0.95, 9); g.posa('ce', F, ACR2, w=1.15, res=0.12, brill=0.5, pell=metall(ACR, ACR2, 4))
        for i, (x, y, z) in enumerate(((-7.4, 7.7, 6.4), (0, 7.1, 7.7), (7.6, 8.8, 5.4))): g.posa('r%d' % i, esfera((x, y, z), 1.25), LLA, w=0.95, res=0.1, brill=0.7)
        g.glow((-5.6, 1, 7), 6, '#5fe6ff', 0.3); g.glow((5.6, 1, 7), 6, '#ffa040', 0.3)
    elif v == 'malla':     # la cota: anelles de ferro, la vora de cuir i el coll de llautó
        g = fig(gir=-14, cap=6); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z)
        S = [(-3.6, 10.6), (-9.6, 8.2), (-13.0, 0.8), (-8.6, -1.4), (-7.2, 1.4), (-7.8, -11.6), (0, -12.8), (7.8, -11.6), (7.2, 1.4), (8.6, -1.4), (13.0, 0.8), (9.6, 8.2), (3.6, 10.6), (0, 8.4)]
        def pell(V, N):
            X = V @ g.R.T; u = X[:, 0] / 1.9; w = X[:, 1] / 1.45; k = np.floor(w); a = (u + 0.5 * (k % 2)) % 1 - 0.5; b = w % 1 - 0.5; d = np.sqrt((a * 1.0) ** 2 + (b * 0.9) ** 2); m = st(0.16, 0.24, d) * (1 - st(0.40, 0.48, d)); l = st(-0.2, 0.5, b)
            base = hexa('#33384a')[None] * (0.8 + 0.4 * soroll3(V * 0.3, 5)[:, None] * 0.5); an = hexa('#77808f') + (hexa('#d6dde8') - hexa('#77808f')) * l[:, None]; return base + (an - base) * m[:, None]
        s = placa(S[::-1], 3.4, q(0, 0, 0), T, r=0.8, bisell=1.4); g.posa('co', s, ACR2, w=1.6, res=0.11, brill=0.35, pell=pell)
        g.posa('co2', tubm(np.array([q(x, y, 3.0) for x, y in ((-3.8, 10.4), (-2.2, 8.2), (0, 7.4), (2.2, 8.2), (3.8, 10.4))]), 1.15, 9), LLA, w=1.2, res=0.12, brill=0.6, pell=metall(LLA, LLA2, 4))
        for i, (a, b) in enumerate((((-13.0, 0.7), (-8.6, -1.6)), ((13.0, 0.7), (8.6, -1.6)))): g.posa('m%d' % i, tubm(np.array([q(*a, 1.6), q((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.3, 2.4), q(*b, 1.6)]), 1.35, 9), PELL, w=1.1, res=0.13, pell=taques('#7a4a34', PELL2, 1.8, 0.2, 4 + i))
        C = [q(-8.0, -4.4, 2.8), q(-4.0, -5.4, 3.8), q(0, -5.7, 4.0), q(4.0, -5.4, 3.8), q(8.0, -4.4, 2.8)]; g.posa('cu', tubm(corba(C, pas=8), 1.35, 9), PELL, w=1.15, res=0.13, pell=taques('#7a4a34', PELL2, 1.8, 0.2, 7))
        g.posa('si', placa([(-2.5, -2.3), (2.5, -2.3), (2.5, 2.3), (-2.5, 2.3)], 0.8, q(0, -5.6, 5.0), T, r=0.3, bisell=0.3), LLA, w=1.1, res=0.11, brill=0.7, pell=metall(LLA, LLA2, 3)); g.posa('s2', placa([(-1.2, -1.1), (1.2, -1.1), (1.2, 1.1), (-1.2, 1.1)], 0.4, q(0, -5.6, 6.0), T, r=0.2), PELL2, w=0.8, res=0.1)
    elif v == 'metxa':     # un rotllo de metxa ben llarga, lligat amb un drap vermell; la punta ja crema
        g = fig(gir=-10, cap=30); C = [A((9.6 - 0.0 * t) * np.cos(t), -5.2 + 1.55 * t / (2 * np.pi) * 1.55, (9.6) * np.sin(t)) for t in np.linspace(0.6, 0.6 + 2 * np.pi * 3.9, 150)]
        corda(g, 'ro', C, 1.42, '#c2a06c', w=0.95); e = C[-1]
        corda(g, 'pu', [tuple(p) for p in corba([e, e + A(2.4, 1.0, 2.6), e + A(4.0, 4.6, 3.0), e + A(1.2, 8.4, 2.0), e + A(3.4, 11.6, 1.6)], pas=12)], 1.2, '#c2a06c', w=0.9); p = e + A(3.6, 12.6, 1.6)
        for i, a in enumerate((205, 232)):
            r = np.radians(a); M = [A(np.cos(r) * u, y, -np.sin(r) * u) for u, y in ((7.6, 1.6), (9.6, 4.0), (11.8, 1.8), (11.9, -2.4), (11.4, -6.0), (9.0, -7.2))]; g.posa('dr%d' % i, tubm(corba(M, pas=8), 1.0, 9), VER, w=1.0, res=0.13, pell=taques(VER, VER2, 1.8, 0.24, 5))
        T = g.R.T; g.posa('f1', placa(np.array(estel(9, 5.6, 2.7, 96)), 0.8, p, T, r=0.1), '#ff8a2a', w=1.2, emet=0.75, res=0.12); g.posa('f2', placa(np.array(estel(7, 3.5, 1.7, 80)), 0.8, p + T @ A(0, 0, 1.4), T, r=0.1), '#fff0b8', w=0, emet=1, res=0.1)
        for i, (x, y, r) in enumerate(((-6.4, 3.0, 0.8), (-4.0, 5.6, 0.6), (5.0, 4.6, 0.7), (6.0, -2.0, 0.55))): g.posa('x%d' % i, esfera(p + T @ A(x, y, 1), r), '#ffd98a', w=0.85, emet=1, res=0.09)
        g.glow(p, 11, '#ff9a3a', 0.55); g.fanal(p + A(0, 0, 4), '#ff9a3a', 1.1, 12)
    elif v == 'pota':      # la pota de llebre: el pèl, les ungles i un casquet de llautó amb la seva cadena
        g = fig(gir=-20, cap=8); T = rot((0, 0, 1), 34); q = lambda x, y, z=0.0: A(-0.6, -0.4, 0) + T @ A(x, y, z); pl = taques('#d9cbb2', '#8f7a62', 1.7, 0.2, 6, 0.12, (1.6, 0.5, 1.6))
        s = U(con(q(0, 7.6), q(0, -1.0), 3.3, 3.9), ovoide(q(0.5, -5.2, 0.5), (4.6, 5.8, 4.3), T), k=2.0)
        for i, (x, z) in enumerate(((-2.7, 1.8), (0.2, 3.0), (3.0, 1.9))): s = U(s, ovoide(q(x + 0.5, -9.6, z), (1.75, 2.7, 1.7), T), k=0.8)
        g.posa('po', rugos(s, 0.28, 1.1, 5), '#d9cbb2', w=1.55, res=0.15, pell=pl)
        for i, (x, z) in enumerate(((-2.7, 2.6), (0.2, 3.9), (3.0, 2.7))): g.posa('u%d' % i, con(q(x + 0.5, -11.4, z), q(x + 0.7, -14.4, z + 0.5), 0.75, 0.08), '#3a3036', w=0.8, res=0.09)
        f = lambda x, y: toca(s, q(x, y, 0), A(0, 0, -1))[0]
        for P in (((-2.2, 5.4), (-2.6, 3.0)), ((0.6, 4.4), (0.4, 1.6)), ((2.6, 5.0), (2.8, 2.4)), ((-1.6, 0.2), (-2.2, -2.6)), ((1.9, -0.4), (2.2, -3.2)), ((-0.4, -5.8), (-0.8, -8.0)), ((2.0, -5.9), (2.0, -8.2))): g.raya([f(*p) for p in P], 0.55, marge=1.3)
        g.posa('ca', torn([(0, 0), (4.0, 0), (4.3, 1.2), (3.7, 1.6), (3.5, 3.6), (2.2, 5.0), (0, 5.2)], q(0, 6.6, 0), T), LLA, w=1.4, res=0.14, brill=0.7, pell=metall(LLA, LLA2, 4)); g.posa('an', anella(q(0, 12.8, 0), 1.6, 0.5, (0, 0, 1)), LLA, w=1.0, res=0.1, brill=0.6)
        cadena(g, 'cd', corba([q(0, 13.6, 0.4), q(3.4, 14.6, 1.2), q(6.8, 11.4, 1.6), q(8.2, 6.4, 1.6), q(7.0, 2.6, 2.0)], pas=8), LLA, mida=1.6, w=0.85, gruix=0.24)
        g.posa('pe', ovoide(q(6.8, 0.6, 2.2), (1.5, 1.9, 1.3), T), VER, w=1.0, res=0.1, brill=0.9, pell=taques('#e2404a', '#8f1f30', 1.4, 0.2, 3))
    elif v == 'pou':       # el pou sense fons: pedres tortes al voltant d'un remolí que s'ho empassa tot
        g = fig(gir=0, cap=48); R = np.random.default_rng(7); n = 11; g.posa('fo', torn([(0, -3.0), (10.0, -3.0), (10.6, 0.1), (9.8, 0.3)], (0, 0, 0)), '#0d0a1c', w=0, pla=1, res=0.2, ombra=0)
        for j in range(3):
            for k, (w0, col, d, cua) in enumerate(((1.75, '#4a2fa6', 0, 1.0), (1.05, '#8a6bf0', 0.2, 0.86), (0.42, '#e9dfff', 0.36, 0.6))):
                P = [A(10.0 * (1 - t) ** 1.1 * np.cos(j * 2.0944 + d + t * 4.6), 0.5 + 0.35 * k - 1.2 * t, 10.0 * (1 - t) ** 1.1 * np.sin(j * 2.0944 + d + t * 4.6)) for t in np.linspace(0, cua, 26)]; g.posa('v%d%d' % (j, k), tubm(np.array(P), np.linspace(w0, w0 * 0.25, 26), 8), col, w=0, emet=0.9, res=0.12, ombra=0)
        for i in range(n):
            a = 2 * np.pi * (i + 0.16 * R.uniform(-1, 1)) / n; r = 11.8 + R.uniform(-0.4, 0.4); c = A(r * np.cos(a), R.uniform(0.2, 0.9), r * np.sin(a)); B = rot((0, 1, 0), 90 - np.degrees(a)) @ rot((1, 0, 0), R.uniform(-8, 8)) @ rot((0, 0, 1), R.uniform(-8, 8))
            g.posa('p%d' % i, cares(rugos(caixa(c, (2.9 + R.uniform(-0.4, 0.3), 1.9 + R.uniform(-0.3, 0.4), 2.1 + R.uniform(-0.2, 0.3)), 0.4, B), 0.12, 1.6, i), 1.5, 0.25, i + 2, bloc=True), PE, w=1.35, res=0.15, pell=taques('#a29cac', '#565163', 1.8, 0.2, i + 3, 0.16))
        g.glow((0, 1, 2), 12, '#7a5cff', 0.4); g.fanal((0, 2.5, 0), '#8f6dff', 1.2, 11)
    return g

NOMS = {'ic_' + k: k for k in ('bessona', 'malla', 'metxa', 'pota', 'pou')}
