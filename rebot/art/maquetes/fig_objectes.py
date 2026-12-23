# Objectes de les sales (1): pedres de cada zona, columna, murs, cristall, gerra, runa, bronze, bóta, bolet que rebota i drusa.
# Es miren una mica des de dalt, com el terra de la sala. Mida: 1,4 unitats de maqueta per cada unitat del joc.
from peces import *
from mira import Figura, hexa, st

PED, PED2, PED3, MOL, MOL2, NEG = '#8b8794', '#5f5b6c', '#b3aeb6', '#6f8a48', '#4b6236', '#0f0d12'
FUS, FUS2, FE, FE2, OR, OR2 = '#7a5238', '#4f3426', '#6b6d78', '#44454f', '#cf9f48', '#8a6430'

def fig(U=40, y0=None, gir=-16, cap=24, **o): return Figura(gir=gir, cap=cap, U=U, y0=y0 or U - 8, **o)

def pedra(a=PED, b=PED2, molsa=None, tall=0.62, s=4, m=2.4, m2=None):
    """Pell de pedra: dos tons i, si se'n demana, molsa a les cares que miren amunt."""
    def f(V, N):
        c = taques(a, b, m, 0.22, s, 0.12)(V, N)
        if molsa: q = st(tall - 0.06, tall + 0.06, N[:, 1] + 0.42 * soroll3(V * 0.5, s + 3))[:, None]; w = hexa(molsa) + (hexa(m2 or molsa) - hexa(molsa)) * st(0.0, 0.3, soroll3(V * 0.9, s + 7))[:, None]; c = c + (w - c) * q
        return c
    return f

TERRA = pla((0, 0, 0), (0, -1, 0))
def roc(c, r, s, am=0.42, R=None, mida=2.6): return comu(cares(rugos(ovoide(c, r, R), 0.10, 1.2, s), mida, am, s), TERRA)
def clivella(g, s, L, w=0.5, d=(0, 0, -1), **o): P = [toca(s, (x, y, 0), d)[0] for x, y in L]; g.raya(P, w, marge=0.9, **o); return P
def heura(g, nom, P, n=6, k=1.0, cols=('#7f9c48', '#688a3e', '#93ab52'), s=2, tija='#4c5a30'):
    """Una tija que s'enfila amb fulles a banda i banda. P: punts sobre la superfície."""
    C = corba(P, pas=8); R = np.random.default_rng(s); g.posa(nom, tubm(C, 0.30 * k, 7), tija, w=0.55)
    for i in range(n):
        j = int((i + 0.6) / n * (len(C) - 2)); p = C[j]; d = C[j + 1] - C[j]; d /= np.linalg.norm(d); q = np.cross(d, (0, 0.2, 1)); q = q / np.linalg.norm(q) * (1 if i % 2 else -1); e = q * 0.8 + d * 0.35 + A(0, 0, 0.45); fulla(g, '%sf%d' % (nom, i), [p, p + e * 1.5 * k, p + (e + A(0, -0.35, 0)) * 3.0 * k], 1.25 * k * R.uniform(0.85, 1.15), cols[R.integers(0, len(cols))], np.cross(e, (0, 0.1, 1)), plec=0.25, nervi=0.2, w=0.65)

def roca(v):
    g = fig(46, 34)
    if v == 'cripta':
        a = roc((-2.6, 8.2, 0), (11.0, 10.2, 9.4), 11, 0.55); g.posa('a', a, PED, w=1.15, res=0.2, pell=pedra(molsa=MOL, m2=MOL2, tall=0.74)); b = roc((9.4, 3.6, 4.6), (5.4, 4.6, 4.6), 5, 0.5); g.posa('b', b, PED, w=1.0, res=0.16, pell=pedra(s=6)); g.posa('c', roc((-11.6, 2.4, 6.0), (3.4, 2.9, 3.0), 8), PED, w=0.9, res=0.13, pell=pedra(s=9)); g.posa('d', roc((3.6, 1.4, 9.4), (1.8, 1.6, 1.7), 3), PED2, w=0.8, res=0.1)
        clivella(g, a, [(-1.6, 17.2), (-3.0, 14.4), (-1.4, 12.4), (-2.6, 9.6), (-1.2, 7.4)], 0.6); clivella(g, a, [(-1.4, 12.4), (1.6, 11.0), (3.0, 9.0)], 0.42); clivella(g, a, [(-9.0, 7.0), (-7.4, 5.6), (-7.0, 3.6)], 0.4)
        heura(g, 'h', [toca(a, (x, y, 0), (0, 0, -1))[0] for x, y in ((-9.4, 2.4), (-8.6, 6.4), (-6.0, 9.4), (-6.2, 13.0))], 6, 0.95)
    elif v == 'pantà':
        a = roc((-1.6, 7.6, 0), (12.0, 9.0, 9.4), 21, 0.30, mida=3.2); g.posa('a', a, '#6f7a68', w=1.15, res=0.2, pell=pedra('#77806e', '#4c5648', '#7fa044', 0.36, 4, m2='#56782f')); g.posa('b', roc((9.8, 3.0, 5.0), (4.8, 3.8, 4.2), 5, 0.35), '#6f7a68', w=1.0, res=0.16, pell=pedra('#77806e', '#4c5648', '#7fa044', 0.45, 6, m2='#56782f'))
        for i, (x, y, k, c) in enumerate(((-5.6, 6.6, 1.55, 0), (-9.0, 4.4, 1.05, 1), (-2.2, 3.4, 0.95, 0))):   # bolets que hi creixen al costat
            p, n = toca(a, (x, y, 0), (0, 0, -1)); d = A(0.22 * (-1) ** i - 0.1, 1, 0.30); d /= np.linalg.norm(d); B = base(d); p = p + n * 0.7; e = p + d * 3.0 * k; g.posa('t%d' % i, con(p - d * 0.4, e, 0.55 * k, 0.42 * k), '#d8cfae', w=0.65, res=0.08); g.posa('k%d' % i, torn([(0, 1.5 * k), (1.3 * k, 1.1 * k), (2.3 * k, 0.1 * k), (2.2 * k, -0.35 * k), (0, 0.0)][::-1], e, B, suau=False), '#c9e07a', w=0.8, res=0.09, emet=0.25); g.glow(e, 3.6 * k, '#b7f26a', 0.35)
        for i, L in enumerate((((4.0, 15.4), (7.6, 12.0), (9.2, 7.0), (9.0, 2.6)), ((0.8, 16.0), (3.0, 12.0), (3.4, 7.0), (5.0, 2.0)))): C = corba([toca(a, (x, y, 0), (0, 0, -1))[0] for x, y in L], pas=8); g.posa('r%d' % i, tubm(C, np.linspace(1.0, 0.45, len(C)), 9), '#4f4030', w=0.8)
    elif v == 'brasa':
        R = np.random.default_rng(4); H = [(0, 0, 17), (-6.4, 1.2, 12.5), (5.9, 1.8, 13.5), (-3.2, 6.4, 8.4), (3.4, 6.9, 10.2), (9.6, 6.2, 5.6), (-9.6, 6.6, 5.0), (0.2, 12.0, 4.0), (-12.6, 1.0, 6.4), (12.2, 0.6, 8.0)]; hx = lambda r, a0: [(r * np.cos(a), r * np.sin(a)) for a in np.radians(np.arange(0, 360, 60) + a0)]
        for i, (x, z, h) in enumerate(H): T = rot((1, 0, 0), 90) @ rot((0, 0, 1), 0); s = placa(hx(3.75, 0)[::1], h / 2, (x, h / 2, z), rot((0, 0, 1), R.uniform(-3, 3)) @ T, r=0.25); g.posa('h%d' % i, rugos(s, 0.10, 1.0, i), '#4a4048', w=0.95, res=0.14, pell=lambda V, N, h=h: (lambda b: b + (hexa('#7a6a70') - b) * st(0.7, 0.95, N[:, 1])[:, None])(taques('#4d424a', '#2f2830', 2.0, 0.2, 5, 0.12)(V, N)))
        for i, (x, z, h) in enumerate(H[:6]): g.fanal((x + 3.2, h * 0.22 + 0.6, z + 3.4), '#ff6a1e', 0.55, 4.2)
        for i, P in enumerate((((-3.0, 1.6, 9.6), (-3.2, 5.2, 9.0), (-3.4, 8.6, 5.4)), ((3.3, 0.8, 10.4), (3.2, 3.6, 10.2)), ((6.6, 1.0, 10.0), (6.7, 5.0, 9.4)), ((-6.6, 1.0, 9.6), (-6.5, 4.6, 9.0)))): g.posa('l%d' % i, tubm(corba(P, pas=7), 0.42, 7), '#ffb347', w=0, emet=1, ombra=0); g.glow(np.mean(P, 0) + A(0, 0, 1), 4.2, '#ff7a2a', 0.5)
        g.glow(A(0, 2, 12), 9, '#ff6a1e', 0.30)
    elif v == 'geoda':
        n = np.array((-0.30, 0.42, 0.86)); n /= np.linalg.norm(n); q0 = A(-1.5, 7.8, 3.8); B = base(A(0, 1, 0) - n * n[1], n); s = comu(roc((0, 8.0, -1.0), (12.0, 10.0, 10.4), 31, 0.40, mida=3.0), pla(q0, n), 0.1)
        def pell(V, N):
            c = pedra('#6d6488', '#473f60', s=5)(V, N); q = (V - q0) @ B; d = np.hypot(q[:, 0] * 0.84, q[:, 1]) + 0.55 * np.sin(np.arctan2(q[:, 1], q[:, 0]) * 3 + 1) + 0.35 * np.sin(np.arctan2(q[:, 1], q[:, 0]) * 5); t = (N @ n > 0.93) & (np.abs(q[:, 2]) < 0.7)
            for r, k in ((99, '#8d83ad'), (7.6, '#5b4a86'), (6.6, '#c3b4e6'), (6.0, '#7e63b8'), (4.8, '#a78ae0'), (3.6, '#d9c8ff'), (3.0, '#6c4bb0'), (1.7, '#b48cf5')): c = np.where((t & (d < r))[:, None], hexa(k), c)
            return c
        g.posa('a', s, '#6d6488', w=1.15, res=0.15, pell=pell); g.posa('b', roc((10.4, 3.0, 4.6), (4.6, 3.8, 4.2), 7, 0.4), '#6d6488', w=1.0, res=0.15, pell=pedra('#6d6488', '#473f60', s=6)); a = np.linspace(0, 2 * np.pi, 60)
        for r in (6.9, 4.9, 2.6): g.raya([q0 + B @ A((r - 0.55 * np.sin(t * 3 + 1) - 0.35 * np.sin(t * 5)) / 0.84 * np.cos(t), (r - 0.55 * np.sin(t * 3 + 1) - 0.35 * np.sin(t * 5)) * np.sin(t), 0.06) for t in a], 0.24, marge=0.6)
        for i, (x, z, l) in enumerate(((11.6, 9.4, 3.4), (13.4, 8.0, 2.4), (-11.8, 6.4, 3.0))): g.posa('g%d' % i, gemma((x, 0.2, z), (0.2 * (-1) ** i, 1, 0.1), l * 1.4, 0.95, 6, i), '#a98cf0', w=0.75, brill=0.5, emet=0.2)
    elif v == 'torre':
        h = 8.0; T = rot((0, 1, 0), 24); q = lambda *k: A(-1, h, 0) + T @ A(*k); R = np.random.default_rng(6)   # una caixa de recanvis
        for i in range(5):
            y = -6.4 + i * 3.2
            for n, e, r_ in (('f', A(0, y, 7.2), 0), ('r', A(7.2, y, 0), 90)): g.posa('%s%d' % (n, i), rugos(caixa(q(*e), (7.6 if n == 'f' else 7.0, 1.5, 0.7), 0.22, T @ rot((0, 1, 0), r_)), 0.05, 1.0, i), FUS, w=0.8, res=0.15, pell=taques(FUS if i % 2 else '#86593c', FUS2, 1.8, 0.25, i, 0.12, (0.4, 2.2, 0.4)))
        g.posa('din', caixa(q(0, -1.0, 0), (6.6, 6.0, 6.6), 0.2, T), '#1c1310', w=0.6, res=0.2)
        for i, (x, z) in enumerate(((-7.2, 7.4), (7.3, 7.4), (7.3, -7.2), (-7.2, -7.2))): g.posa('c%d' % i, caixa(q(x, 0, z), (1.0, 8.1, 1.0), 0.25, T), '#5f4030', w=0.85, res=0.14); [g.posa('e%d%d' % (i, j), caixa(q(x, y, z), (1.45, 1.35, 1.45), 0.25, T), FE, w=0.75, brill=0.35, res=0.12) for j, y in enumerate((-6.9, 6.9))]
        g.posa('d', con(q(-6.4, -5.6, 8.2), q(6.4, 5.6, 8.2), 0.95, 0.95), '#5f4030', w=0.85, res=0.12)
        for i, (p, r_, n, col, G) in enumerate(((q(-1.6, 8.6, 1.4), 6.2, 12, OR, rot((0, 0, 1), 12) @ rot((1, 0, 0), -26) @ rot((0, 1, 0), -14)), (q(4.4, 8.4, -0.6), 4.4, 10, FE, rot((0, 0, 1), -22) @ rot((1, 0, 0), -30)))): g.posa('g%d' % i, treu(placa(dentat(n, r_ * 0.80, r_), 0.75, p, G, r=0.12), con(p + G @ A(0, 0, -2), p + G @ A(0, 0, 2), r_ * 0.30, r_ * 0.30)), col, w=0.85, brill=0.45, res=0.11, pell=taques(col, OR2 if col == OR else '#7a4a34', 1.6, 0.3, 3 + i, 0.12)); g.posa('a%d' % i, aro(p, r_ * 0.30, r_ * 0.44, 1.05, G @ rot((1, 0, 0), 90)), col, w=0.6, brill=0.4, res=0.09)
        g.posa('mo', tubm(np.array([A(12.0, 1.1, 6.0) + A(1.7 * np.cos(t), 0.0, 1.7 * np.sin(t)) + A(-0.5, 0.0, 0) * t * 0.16 + A(0, 0.55 * t / 6.28, 0) for t in np.linspace(0, 5 * np.pi, 80)]), 0.34, 7), FE, w=0.55, brill=0.4)
    elif v == 'vetlla':
        s = torn([(0, 0), (9.0, 0), (8.0, 2.0), (7.0, 6.0), (6.8, 11.0), (0, 11.0)], (0, 0, 0), ang=lambda a, r, y: 1 + (0.10 + 0.16 * np.clip((4 - y) / 4, 0, 1)) * np.sin(5 * a + 0.7) + 0.05 * np.sin(11 * a)); c = A(0, 11.0, 0)
        g.posa('s', rugos(s, 0.12, 1.0, 3), '#6a4b36', w=1.15, res=0.17, pell=lambda V, N: np.where((N[:, 1] > 0.8)[:, None] & (V[:, 1:2] > 9), hexa('#c39a68') + (hexa('#9b7448') - hexa('#c39a68')) * st(0.0, 0.35, np.sin(np.hypot(V[:, 0], V[:, 2]) * 4.2))[:, None], taques('#6d4d38', '#46301f', 1.5, 0.2, 5, 0.12, (0.5, 3.0, 0.5))(V, N)))
        for i, a in enumerate((-0.9, 0.5, 1.6, 2.6)): e = A(np.sin(a), 0, np.cos(a)); g.posa('a%d' % i, comu(tub([e * 5 + A(0, 3.6, 0), e * 9.6 + A(0, 1.6, 0), e * 13.0 + A(0, 0.2, 0)], (2.4, 1.7, 0.8), k=0.8), TERRA), '#6a4b36', w=1.0, res=0.15, pell=taques('#6d4d38', '#46301f', 1.5, 0.2, 6, 0.12))
        d = A(0.55, 0.80, -0.1); d /= np.linalg.norm(d); p = A(-1.0, 11.0, 1.0); B = base(d, (0.2, 0.3, 0.9)); g.posa('man', con(p + d * 1.0, p + d * 15.0, 0.62, 0.55), '#9a6d44', w=0.8, res=0.11); g.posa('fu', placa([(-1.4, 1.9), (1.2, 1.9), (1.6, -0.2), (4.4, -2.6), (-0.8, -2.6), (-2.4, -1.0)][::-1], 0.8, p + d * 2.2, base(-d, (0.2, 0.3, 0.9)) @ rot((0, 0, 1), 90) @ rot((0, 0, 1), 90), r=0.1, bisell=0.4), FE, w=0.85, brill=0.45, res=0.1)
        for i, (x, y) in enumerate(((-6.0, 5.0), (-4.4, 3.0))): q, n = toca(s, (x, y, 0), (0, 0, -1)); g.posa('b%d' % i, comu(ovoide(q, (2.4, 0.75, 2.0)), pla(q, (0, -1, 0))), '#cf8a4a', w=0.75, res=0.1)
    elif v == 'mina':
        a = roc((-1.0, 8.2, 0), (11.6, 10.0, 9.6), 17, 0.5); g.posa('a', a, '#75614f', w=1.15, res=0.2, pell=pedra('#7d6753', '#4e4034', s=5)); g.posa('b', roc((10.4, 3.2, 4.6), (5.0, 4.2, 4.4), 6, 0.45), '#75614f', w=1.0, res=0.16, pell=pedra('#7d6753', '#4e4034', s=7))
        for i, (x, y, l, r_) in enumerate(((-5.4, 10.6, 5.4, 1.5), (-3.2, 8.4, 4.6, 1.3), (-7.6, 7.8, 4.2, 1.2), (3.6, 5.4, 4.0, 1.2), (5.6, 7.0, 4.6, 1.3), (-4.8, 6.4, 3.2, 1.0))): p, n = toca(a, (x, y, 0), (0, 0, -1)); g.posa('g%d' % i, gemma(p - n * 0.8, n + A(0.3 * (-1) ** i, 0.45, 0), l, r_, 6, i), ('#e07fc8', '#c65fb0')[i % 2], w=0.75, brill=0.5, emet=0.25)
        g.glow(A(-5, 8, 9), 6, '#ff8fe0', 0.3); d = A(-0.52, 0.86, 0.1); d /= np.linalg.norm(d); p = A(9.0, 0.6, 9.0); g.posa('man', con(p, p + d * 17, 0.6, 0.7), '#9a6d44', w=0.8, res=0.11); q = p + d * 15.6; X = base(d, (0.1, 0.1, 1))[:, 0]; g.posa('pic', tubm(corba([q - X * 7.4 - d * 2.6, q - X * 3.6 - d * 0.2, q + d * 0.5, q + X * 3.6 - d * 0.2, q + X * 7.4 - d * 2.6], pas=8), np.interp(np.linspace(-1, 1, 33), [-1, -0.5, 0, 0.5, 1], [0.12, 0.7, 1.05, 0.7, 0.12]), 9), FE, w=0.85, brill=0.5)
    return g

def columna(v):
    g = fig(56, 47); bas = U(caixa((0, 1.5, 0), (9.0, 1.6, 9.0), 0.35), torn([(0, 2.6), (8.0, 2.6), (8.4, 3.6), (7.6, 4.8), (0, 4.8)])); g.posa('bas', rugos(cares(bas, 1.6, 0.16, 4, bloc=True), 0.07, 1.0, 3), PED, w=1.05, res=0.17, pell=pedra(molsa=MOL, m2=MOL2, tall=0.86))
    f = torn([(0, 4.4), (6.6, 4.4), (6.3, 7.0), (5.7, 34.0), (0, 34.0)], ang=lambda a, r, y: 1 - 0.075 * (0.5 + 0.5 * np.cos(12 * a)) ** 0.7); f = rugos(comu(treu(f, ovoide((6.4, 24.0, 3.6), (3.2, 4.2, 3.2))), rugos(pla((0, 31.0, 0), (0.42, 1, 0.16)), 1.4, 3.0, 5)), 0.06, 1.0, 2); g.posa('f', f, PED, w=1.1, res=0.17, pell=pedra(molsa=MOL, m2=MOL2, tall=0.80, s=8))
    clivella(g, f, [(-2.2, 30.6), (-3.2, 27.6), (-1.6, 25.0), (-2.6, 21.6), (-0.8, 18.4)], 0.55); clivella(g, f, [(-1.6, 25.0), (1.0, 23.2)], 0.4)
    # un tros de capitell, caigut al peu
    T = rot((0, 0, 1), -24) @ rot((0, 1, 0), 30); c = A(10.4, 3.6, 6.6); g.posa('cap', comu(rugos(cares(U(caixa(c + T @ A(0, 1.6, 0), (4.4, 1.0, 4.4), 0.3, T), torn([(0, -3.0), (2.8, -3.0), (3.2, -1.0), (4.2, 0.8), (0, 0.8)], c, T), k=0.2), 1.4, 0.14, 9), 0.07, 0.9, 3), TERRA), PED3, w=1.0, res=0.14, pell=pedra(PED3, PED, s=3)); g.posa('p', roc((-9.8, 1.7, 7.6), (2.6, 2.2, 2.2), 4), PED, w=0.85, res=0.11, pell=pedra(s=4))
    heura(g, 'h', [toca(f, (x, y, 0), (0, 0, -1))[0] + A(0, 0, 0.1) for x, y in ((-4.6, 5.0), (-2.6, 9.0), (1.0, 12.4), (3.8, 16.4), (3.2, 20.0))], 8, 1.0); return g

def murs(v):
    """Tros de paret baixa, vist des de dalt i de cara: el mateix aparell que les parets de la sala."""
    R = np.random.default_rng(3 + v); dret = v == 1
    g = Figura(gir=0, cap=40, D=1e5, U=96 if dret else 88, y0=60 if dret else 54); L = 46.5 if dret else 36.4; W = 7.7
    for fil in range(2):
        t = -L; i = 0
        while t < L - 0.5:
            l = R.uniform(11, 17); e = min(L, t + l); e = L if L - e < 6 else e; c, h = (t + e) / 2, (e - t) / 2; H = 3.9; y = H + fil * 7.8; top = fil == 1
            for s in (-1, 1):   # dues filades de fons
                j = R.uniform(-0.35, 0.35, 3); d = A((W / 2) * s, 0, 0) if dret else A(0, 0, (W / 2) * s); ce = (A(0, y, c) if dret else A(c, y, 0)) + d + j * (1, 0.5, 1); hh = A(W / 2 - 0.1, H - 0.08, h - 0.15) if dret else A(h - 0.15, H - 0.08, W / 2 - 0.1)
                if top and ((not dret and s > 0 and i == 1) or (dret and s < 0 and i == 3)): continue   # hi falta una pedra
                if s < 0 and not top: continue
                n = 'b%d%d%d' % (fil, i, s); T = rot((0, 1, 0), R.uniform(-2.5, 2.5)) @ rot((1, 0, 0), R.uniform(-1.5, 1.5)); to = R.random(); a, b = ((PED, PED2), ('#7d7a88', '#56525f'), ('#98939d', '#6a6574'))[int(to * 3)]
                g.posa(n, cares(rugos(caixa(ce, hh, 0.55, T), 0.10, 1.3, i * 7 + fil + 3 * s), 2.2, 0.26, i * 5 + fil + s + 9, bloc=True), a, w=0.95, res=0.2, pell=pedra(a, b, MOL, 1.24 if (i + s) % 3 else 1.06, i + 3 * fil + s + 4, m2=MOL2))
            t = e; i += 1
    for i in range(5): u = R.uniform(-L, L); g.posa('r%d' % i, roc((W + 1.5, 0.9, u) if dret else (u, 0.9, W + 2.2), (1.7, 1.5, 1.5), i), PED2, w=0.75, res=0.12)
    return g

def cristall(v):
    g = fig(46, 35); R = np.random.default_rng(2); C = ('#ff8f2e', '#ffb24d', '#e8621f', '#ffa23c'); g.posa('b', roc((0, 1.6, 0), (9.6, 4.2, 7.6), 4, 0.5), '#5a4a48', w=1.0, res=0.16, pell=pedra('#66534f', '#3c302f', s=4)); g.posa('b2', roc((8.6, 1.4, 5.0), (3.0, 2.4, 2.6), 6), '#5a4a48', w=0.85, res=0.12, pell=pedra('#66534f', '#3c302f', s=6))
    for i, (x, z, d, l, r) in enumerate(((0, 0, (0.05, 1, 0.05), 21, 3.5), (-4.0, 0.8, (-0.42, 1, 0.05), 15, 2.8), (4.2, 0.4, (0.45, 1, 0.0), 16, 2.9), (-1.8, 4.2, (-0.20, 1, 0.45), 11, 2.4), (3.0, 4.4, (0.26, 1, 0.50), 9.6, 2.1), (-7.0, 2.6, (-0.85, 1, 0.3), 9.0, 1.9), (7.2, 2.4, (0.9, 1, 0.25), 9.0, 1.9))): g.posa('g%d' % i, gemma((x, 1.2, z), d, l, r, 6, i + 1), C[i % 4], w=1.0, brill=0.55, emet=0.30); d = A(*d) / np.linalg.norm(d); g.posa('n%d' % i, con(A(x, 2.5, z) + d * l * 0.18 + A(0, 0, r * 0.62), A(x, 2.5, z) + d * l * 0.52 + A(0, 0, r * 0.62), r * 0.22, 0.08), '#fff2c0', w=0, emet=1, res=0.1, ombra=0)
    g.glow(A(0, 9, 5), 15, '#ff8a2a', 0.42); g.glow(A(0, 6, 7), 7, '#ffd27a', 0.42); g.fanal(A(0, 6, 9), '#ff8a2a', 0.8, 9)
    for i, (x, y, z) in enumerate(((-9.0, 17.0, 2), (8.4, 19.5, 2), (11.4, 12.0, 3), (-11.0, 9.6, 3))): g.posa('s%d' % i, gemma((x, y, z), (0.2, 1, 0), 1.9, 0.62, 4, i, punta=0.5), '#ffcf7a', w=0.4, emet=0.8, ombra=0)
    return g

def gerra(v):
    g = fig(40, 33); per = [(0, 0), (4.0, 0), (4.6, 0.8), (6.6, 4.6), (7.9, 9.6), (7.6, 13.6), (5.4, 17.6), (3.9, 19.4), (3.8, 21.0), (4.9, 22.8), (0, 22.8)]; s = torn(per, r=0.0)
    def pell(V, N):
        c = taques('#b0633c', '#83452c', 2.2, 0.22, 4, 0.12)(V, N); y = V[:, 1]; a = np.arctan2(V[:, 0], V[:, 2]); z = np.abs(((a * 7 / np.pi) % 1) - 0.5) * 2; c = np.where(((y > 9.2) & (y < 14.0))[:, None], hexa('#e0c79a'), c); c = np.where(((y > 9.9) & (y < 9.9 + 3.4 * z))[:, None], hexa('#4a2a26'), c); return np.where(((np.abs(y - 9.2) < 0.32) | (np.abs(y - 14.0) < 0.32) | (np.abs(y - 6.4) < 0.4))[:, None], hexa('#4a2a26'), c)
    bo = A(4.6, 17.0, 5.6); g.posa('s', rugos(treu(s, torn([(0, 21.4), (3.6, 21.4), (3.8, 24), (0, 24)]), cares(esfera((5.2, 18.6, 4.6), 2.2), 1.0, 0.8, 4)), 0.05, 1.0, 3), '#b0633c', w=1.15, res=0.13, rev='#2a1512', brill=0.35, pell=pell)
    for q in (-1, 1): g.posa('n%d' % q, tubm(corba([(4.2 * q, 20.0, 0), (7.6 * q, 20.4, 0.2), (8.8 * q, 17.0, 0.2), (7.0 * q, 13.4, 0.2)], pas=8), 0.95, 10), '#a0583a', w=0.95)
    clivella(g, s, [(3.4, 16.4), (2.2, 14.6), (3.4, 12.4), (2.0, 10.4), (2.6, 8.0)], 0.5); clivella(g, s, [(3.4, 12.4), (5.2, 11.2)], 0.36)
    g.posa('dr', torn([(0, 21.6), (4.6, 21.4), (4.9, 22.4), (3.4, 23.6), (0, 24.4)], ang=lambda a, r, y: 1 + 0.05 * np.sin(6 * a) + 0.03 * np.sin(11 * a)), '#cdbd9c', w=0.9, res=0.12, pell=taques('#cdbd9c', '#9c8a6c', 1.6, 0.25, 5, 0.12)); corda(g, 'cor', np.array([(4.25 * np.sin(t), 20.5, 4.25 * np.cos(t)) for t in np.linspace(0, 2 * np.pi, 40)]), 0.55, '#a88a58', w=0.6)
    for i, a in enumerate(np.linspace(0, 2 * np.pi, 13)[:-1]): e = A(np.sin(a), 0, np.cos(a)); g.posa('f%d' % i, con(A(0, 20.2, 0) + e * 4.2, A(0, 18.4 - 0.5 * (i % 2), 0) + e * 5.2, 0.85, 0.5), '#cdbd9c', w=0.6, res=0.11)
    for i, (x, z) in enumerate(((7.6, 6.2), (9.0, 4.0))): g.posa('m%d' % i, torn([(0, -0.28), (1.15, -0.28), (1.15, 0.28), (0, 0.28)], (x, 0.5 + 0.1 * i, z), rot((0, 0, 1), 9)), '#f0bf4c', w=0.6, brill=0.6, res=0.08)
    return g

def runa(v):
    g = fig(56, 44); T = rot((0, 0, 1), 10) @ rot((0, 1, 0), 14); O = A(-3.0, -4.6, 0)   # tres dovelles encara juntes d'una volta caiguda
    for i, (a0, a1, r1, r2) in enumerate(((158, 122, 10.6, 21.4), (121, 86, 10.6, 22.6), (85, 54, 10.8, 20.8))): P = [(r * np.cos(np.radians(a)), r * np.sin(np.radians(a))) for r, L in ((r1, np.linspace(a0, a1, 7)), (r2, np.linspace(a1, a0, 7))) for a in L]; s = comu(cares(rugos(placa(P, 6.2 + 0.5 * (i % 2), O, T, r=0.5), 0.11, 1.3, i), 2.2, 0.16, 5 + i), TERRA); g.posa('d%d' % i, s, PED, w=1.15, res=0.2, pell=pedra(*((PED, PED2), ('#98939d', '#6a6574'), (PED, PED2))[i], MOL, 0.76, 4 + i, m2=MOL2)); o = O + T @ A(16.4 * np.cos(np.radians((a0 + a1) / 2)), 16.4 * np.sin(np.radians((a0 + a1) / 2)), 0); Z = T @ A(0, 0, -1); X, Y = T[:, 0], T[:, 1]
    q = lambda x, y: toca(g_s, O + T @ A(x, y, 0), T @ A(0, 0, -1))[0]; g_s = cares(rugos(placa([(r * np.cos(np.radians(a)), r * np.sin(np.radians(a))) for r, L in ((10.6, np.linspace(121, 86, 7)), (22.6, np.linspace(86, 121, 7))) for a in L], 6.7, O, T, r=0.5), 0.11, 1.3, 1), 2.2, 0.16, 6)
    c = A(16.8 * np.cos(np.radians(103)), 16.8 * np.sin(np.radians(103))); g.raya([q(c[0] + 2.6 * np.cos(t), c[1] + 2.6 * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 30)], 0.75, marge=1.0); [g.raya([q(c[0] + 2.6 * np.cos(t), c[1] + 2.6 * np.sin(t)), q(c[0] + 1.0 * np.cos(t), c[1] + 1.0 * np.sin(t))], 0.6, marge=1.0) for t in np.linspace(0, 2 * np.pi, 7)[:-1]]
    for i, (x, z, r_) in enumerate(((13.6, 5.0, 4.6), (-17.6, 5.4, 3.4), (8.6, 9.4, 2.6), (-9.0, 9.6, 2.4), (17.6, 2.0, 2.6), (1.4, 8.4, 1.8))): g.posa('r%d' % i, roc((x, r_ * 0.7, z), (r_, r_ * 0.85, r_ * 0.9), 3 + i, 0.5), PED, w=0.95, res=0.15, pell=pedra(s=3 + i))
    return g

def bronze(v):
    g = fig(66, 59, gir=-14, cap=16); fu = lambda n, a, b, r, s: g.posa(n, rugos(caixa((A(*a) + A(*b)) / 2, (r, np.linalg.norm(A(*b) - A(*a)) / 2, r), 0.35, base(A(*b) - A(*a), (0.02, 0.1, 1))), 0.08, 1.0, s), FUS, w=1.0, res=0.18, pell=taques('#7d5439', FUS2, 1.7, 0.25, s, 0.12, (0.5, 2.6, 0.5)))
    for q in (-1, 1): fu('a%d' % q, (16.6 * q, 0, 6.4), (15.0 * q, 47.0, 0.8), 1.35, 3 + q); fu('b%d' % q, (16.6 * q, 0, -6.4), (15.0 * q, 47.0, -0.8), 1.35, 6 + q); fu('c%d' % q, (16.2 * q, 12.0, -5.4), (16.2 * q, 12.0, 5.4), 0.95, 9 + q); corda(g, 'l%d' % q, np.array([(15.0 * q + 2.2 * np.sin(t), 44.6 + 0.24 * t, 2.2 * np.cos(t)) for t in np.linspace(0, 4 * np.pi, 60)]), 0.55, '#b0925c', w=0.6)
    fu('v', (-20.0, 47.6, 0), (20.0, 47.0, 0), 2.0, 12); per = [(0, 11.2), (12.6, 11.2), (13.0, 12.6), (11.4, 15.2), (9.4, 20.0), (8.4, 28.0), (7.4, 33.0), (4.8, 36.0), (0, 36.6)]; cam = torn(per); tre = torn([(0, 9.0), (11.6, 9.0), (10.4, 14.4), (8.2, 20.0), (7.2, 28.0), (0, 31.0)])
    pat = lambda V, N: (lambda c, y: np.where(((np.abs(y - 16.0) < 0.35) | (np.abs(y - 31.6) < 0.35) | (np.abs(y - 29.8) < 0.35))[:, None], hexa('#6a4a24'), c))(taques('#c58e3e', '#5d8f7c', 3.0, 0.34, 6, 0.14, (1, 0.8, 1))(V, N), V[:, 1]); g.posa('cam', rugos(treu(cam, tre), 0.05, 1.2, 4), '#c58e3e', w=1.2, res=0.17, rev='#2a1a10', brill=0.6, pell=pat); g.posa('ans', aro((0, 38.2, 0), 1.7, 2.9, 0.9, rot((1, 0, 0), 90)), '#a87430', w=0.9, brill=0.4, res=0.13); corda(g, 'pj', np.array([(2.6 * np.sin(t) * 0.8, 42.0 + 4.6 * np.cos(t), 2.4 * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 30)]), 0.6, '#b0925c', w=0.6)
    g.posa('bat', U(con((0.6, 28, 0), (1.2, 11.0, 0.6), 0.6, 0.8), esfera((1.3, 9.4, 0.6), 2.3), k=0.4), FE, w=1.0, brill=0.5, res=0.14); clivella(g, cam, [(4.6, 12.8), (3.6, 16.4), (4.8, 19.4), (3.6, 23.0)], 0.6); C = corba([(-13.0, 46.4, 2.4), (-12.6, 36, 3.6), (-13.2, 24.0, 4.2), (-12.4, 14.0, 5.0)], pas=8); corda(g, 'est', C, 0.55, '#b0925c', w=0.6); return g

def bota(v):
    g = fig(44, 36, cap=28); per = [(0, 0), (7.0, 0), (8.3, 5.0), (8.7, 10.0), (8.3, 15.0), (7.2, 20.0), (0, 20.0)]; ang = lambda a, r, y: 1 + 0.018 * np.abs(np.sin(8 * a)) ; s = treu(torn(per, ang=ang), torn([(0, 16.6), (6.4, 16.6), (6.2, 22), (0, 22)])); g.posa('s', rugos(s, 0.05, 0.9, 2), FUS, w=1.15, res=0.13, rev=FUS2, pell=taques('#8a5c3c', '#5c3c2a', 1.6, 0.22, 4, 0.12, (0.6, 3.0, 0.6)))
    rr = lambda y: np.interp(y, [0, 5, 10, 15, 20], [7.0, 8.3, 8.7, 8.3, 7.2])
    for a in np.arange(16) * np.pi / 8: g.raya([A(rr(y) * 1.012 * np.sin(a), y, rr(y) * 1.012 * np.cos(a)) for y in np.linspace(0.4, 19.6, 14)], 0.34, marge=0.5)
    for i, y in enumerate((3.4, 15.8)): g.posa('c%d' % i, aro((0, y, 0), rr(y) - 0.4, rr(y) + 0.42, 0.85), FE, w=0.8, brill=0.45, res=0.12, pell=taques(FE, '#7d4f3a', 1.6, 0.30, 3 + i, 0.12)); [reblo(g, 'r%d%d' % (i, j), A((rr(y) + 0.45) * np.sin(a), y, (rr(y) + 0.45) * np.cos(a)), (np.sin(a), 0, np.cos(a)), FE, 0.36) for j, a in enumerate((-0.9, 0.35, 1.3))]
    g.posa('ai', torn([(0, 17.0), (6.6, 17.0), (6.6, 17.6), (0, 17.7)]), '#3f9cc0', w=0.7, brill=0.9, res=0.12, pell=lambda V, N: hexa('#2f7fa8') + (hexa('#7fd0e4') - hexa('#2f7fa8')) * st(0.15, 0.35, np.sin(np.hypot(V[:, 0] - 1.4, (V[:, 2] - 1)) * 2.6))[:, None] * 0.6); g.glow(A(0, 18, 0), 6.5, '#7fd8ff', 0.22)
    d = A(0.62, 0.95, -0.1); d /= np.linalg.norm(d); p = A(1.0, 17.0, 1.6); g.posa('cul', con(p, p + d * 9.4, 0.42, 0.5), '#a97a4c', w=0.75, res=0.1); g.posa('cu2', treu(ovoide(p + A(-0.4, 0.2, 0.2), (2.0, 1.5, 2.0)), ovoide(p + A(-0.4, 1.0, 0.2), (1.6, 1.3, 1.6))), '#a97a4c', w=0.7, res=0.1)
    for i, (x, y, l) in enumerate(((-3.4, 17.6, 4.6), (4.6, 16.4, 3.2))): q, n = toca(torn(per), (x, y, 0), (0, 0, -1)); g.posa('g%d' % i, U(con(q + n * 0.1, q + A(0, -l, 0.7), 0.32, 0.45), esfera(q + A(0, -l - 0.3, 0.75), 0.62), k=0.3), '#7fc8e4', w=0.5, brill=0.7, res=0.09)
    g.posa('bas', torn([(0, 0), (6.0, 0), (5.6, 0.16), (0, 0.2)], (4.0, 0, 5.4), ang=lambda a, r, y: 1 + 0.16 * np.sin(3 * a) + 0.08 * np.sin(5 * a)), '#3f7f9c', w=0.6, brill=0.8, res=0.12); return g

def bolet_salt(v):
    g = fig(48, 36); per = [(0, 0), (4.4, 0), (4.8, 1.2), (3.7, 3.0), (4.5, 4.8), (3.5, 6.6), (4.3, 8.4), (3.3, 10.4), (0, 10.4)]; g.posa('peu', rugos(torn(corba(per[1:-1], pas=6).tolist() and [(0, 0)] + corba(per[1:-1], pas=6).tolist() + [(0, 10.4)]), 0.05, 1.0, 3), '#d9d0b4', w=1.05, res=0.15, pell=taques('#ddd4b8', '#a89c78', 1.8, 0.25, 3, 0.12))   # el peu, com una molla
    T = rot((0, 0, 1), -5); c = A(0.2, 10.6, 0.2); cap = U(torn([(0, -1.0), (8.2, -1.4), (13.0, -1.0), (14.2, 0.6), (13.2, 3.2), (9.8, 6.8), (5.0, 8.8), (0, 9.4)], c, T, r=0.3, ang=lambda a, r, y: 1 + 0.03 * np.sin(4 * a + 1))); V1, V2 = '#5f9a5a', '#2f6350'
    g.posa('cap', rugos(cap, 0.06, 1.6, 4), V1, w=1.25, res=0.17, brill=0.55, pell=lambda V, N: (lambda q, b: np.where((N[:, 1] < -0.55)[:, None], hexa('#d6cda8') * (0.72 + 0.28 * (np.sin(np.arctan2(q[:, 0], q[:, 2]) * 30) > 0))[:, None], b + (hexa(V2) - b) * st(2.2, -0.6, q[:, 1])[:, None] * 0.8))((V - c) @ T, taques(V1, '#7fb863', 3.0, 0.2, 5, 0.14)(V, N)))
    for i, (x, y, r_) in enumerate(((-5.6, 15.4, 2.3), (1.0, 17.6, 2.7), (6.6, 14.8, 2.0), (-10.4, 12.6, 1.5), (-1.6, 13.2, 1.6), (10.6, 12.2, 1.4), (4.2, 12.6, 1.1))): p, n = toca(cap, (x, y, 0), (0, -0.3, -1)); g.posa('t%d' % i, ovoide(p - n * 0.15, (r_, r_ * 0.92, 0.55), base((0, 1, 0.01), n)), '#dff2a8', w=0.75, res=0.1, emet=0.3)
    g.glow(c + A(0, 4, 6), 15, '#b7f26a', 0.26)
    for i, (x, z, k) in enumerate(((-9.6, 5.4, 0.42), (9.4, 5.8, 0.34), (-12.6, 2.4, 0.28))): g.posa('p%d' % i, con((x, 0, z), (x, 6.4 * k * 2, z), 2.4 * k, 1.9 * k), '#d9d0b4', w=0.75, res=0.1); g.posa('q%d' % i, torn([(0, 0), (6.6 * k * 1.4, -0.4), (6.0 * k * 1.4, 1.6 * k * 1.6), (3.0 * k * 1.4, 3.8 * k * 1.6), (0, 4.4 * k * 1.6)], (x, 5.8 * k * 2, z)), V1, w=0.85, res=0.1, brill=0.4)
    return g

def drusa(v):
    g = fig(44, 34); C = ('#7e52d8', '#9a70ec', '#6239b4', '#b18cf6'); R = np.random.default_rng(5); g.posa('b', roc((0, 1.0, 0), (9.4, 3.8, 7.4), 9, 0.5), '#4a4064', w=1.0, res=0.16, pell=pedra('#564a74', '#332a4c', s=4))
    L = [(0, 0, 0.0, 20, 2.3), (-3.0, 0.5, -0.32, 17, 2.0), (3.2, 0.2, 0.34, 17.4, 2.0), (-1.4, 3.4, -0.12, 13, 1.8), (2.4, 3.6, 0.24, 12, 1.7), (-5.6, 1.6, -0.72, 13.4, 1.7), (5.8, 1.4, 0.74, 13.0, 1.7), (-4.4, 4.2, -0.55, 9.4, 1.4), (5.0, 4.4, 0.60, 9.0, 1.4), (0.6, 5.6, 0.08, 7.6, 1.3), (-7.4, 2.6, -1.25, 9.4, 1.2), (7.6, 2.4, 1.3, 9.2, 1.2)]
    for i, (x, z, a, l, r_) in enumerate(L): g.posa('g%d' % i, gemma((x, 1.0, z), (a, 1, 0.10 + 0.09 * z), l, r_, 5, i + 2, punta=0.55), C[i % 4], w=0.95, brill=0.6, emet=0.16)
    g.glow(A(0, 8, 5), 13, '#c79bff', 0.34); g.fanal(A(0, 3, 9), '#ff6fd8', 0.7, 8); return g

FA = {'roca': (roca, 'cripta'), 'roca_panta': (roca, 'pantà'), 'roca_brasa': (roca, 'brasa'), 'roca_geoda': (roca, 'geoda'), 'roca_torre': (roca, 'torre'), 'roca_vetlla': (roca, 'vetlla'), 'roca_mina': (roca, 'mina'), 'columna': (columna, 0), 'mur': (murs, 0), 'mur_dret': (murs, 1), 'cristall': (cristall, 0), 'gerra': (gerra, 0), 'runa': (runa, 0), 'bronze': (bronze, 0), 'bota': (bota, 0), 'bolet_salt': (bolet_salt, 0), 'drusa': (drusa, 0)}
def fes(v): f, a = FA[v]; return f(a)
NOMS = {'roca': 'roca', 'roca_panta': 'roca_panta', 'roca_brasa': 'roca_brasa', 'roca_geoda': 'roca_geoda', 'roca_torre': 'roca_torre', 'roca_vetlla': 'roca_vetlla', 'roca_mina': 'roca_mina', 'columna': 'columna', 'mur': 'mur', 'mur_dret': 'mur_dret', 'cristall': 'cristall', 'gerra': 'gerra', 'runa': 'runa', 'bronze': 'bronze', 'bota': 'bota', 'bolet_salt': 'bolet_salt', 'drusa': 'drusa'}
if __name__ == '__main__': [fes(k).fes(k) for k in NOMS]
