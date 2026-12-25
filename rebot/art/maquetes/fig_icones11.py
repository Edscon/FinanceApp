# Icones (11): les set menes dels atacs de L'Eixam. Es veuen molt petites, a sobre dels enemics i a les targetes:
# una sola forma, grossa, de cara i d'un sol color, que no es confongui amb cap de les altres. I l'imant, que crida totes les cuques.
from peces import *
from fig_icones import *


def llisa(P, punxes, pas=7):
    """Un contorn tancat amb corbes suaus, tret dels punts de `punxes`, que queden aguts."""
    n = len(P); punxes = sorted(punxes); out = []
    for i, a in enumerate(punxes):
        b = punxes[(i + 1) % len(punxes)]; L = [P[(a + j) % n] for j in range((b - a) % n + 1 or n + 1)]
        out += [tuple(p[:2]) for p in (corba(np.array([(x, y, 0) for x, y in L]), pas=pas) if len(L) > 2 else L)][:-1]
    return out


def fes(v):
    g = fig(gir=-14, cap=8); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); gir = lambda a: T @ rot((0, 0, 1), a)
    def peca(n, P, gr, c, R, col, col2, bis=0.0, w=1.6, r=0.3, emet=0.3, brill=0.35, s=4):
        g.posa(n, placa(P, gr, c, R, r=r, bisell=bis), col, w=w, res=0.14, emet=emet, brill=brill, pell=taques(col, col2, 3.0, 0.3, s, 0.14))

    if v == 'foc':
        P = [(0.4, -11.2), (5.8, -9.4), (8.8, -4.8), (8.0, 0.2), (6.2, 3.4), (7.2, 7.4), (3.4, 5.0), (2.6, 8.6), (-0.8, 12.4), (-0.8, 7.6), (-3.8, 4.6), (-5.6, 1.6), (-8.0, 5.0), (-8.8, -1.2), (-8.4, -6.0), (-5.2, -9.8)]
        peca('a', llisa(P, [5, 8, 12]), 2.2, q(0, 0, 0), T, '#ff7a26', '#d9421a', emet=0.45)
        D = [(0.2, -9.6), (3.8, -8.2), (5.2, -4.6), (3.6, -1.0), (3.2, 2.2), (0.8, 0.4), (-0.6, 5.0), (-2.2, 0.2), (-4.8, -2.6), (-4.6, -6.6), (-3.0, -8.8)]
        peca('b', llisa(D, [4, 6]), 1.4, q(0, 0, 1.8), T, '#ffc24a', '#ff9a2e', w=0.9, emet=0.8, s=6)
        g.posa('c', ovoide(q(0.2, -6.4, 3.0), A(2.3, 2.9, 1.0), T), '#fff6d2', w=0, emet=1, res=0.12)
        g.glow(q(0, -1, 3), 13, '#ff8a3a', 0.4)
    elif v == 'glac':
        def cristall(n, x, y, an, L, w, z, s):
            peca(n, [(-w * 0.62, -L * 0.22), (-w, L * 0.12), (-w * 0.92, L * 0.66), (0.12 * w, L), (w, L * 0.58), (w * 0.86, L * 0.04), (w * 0.4, -L * 0.24)], 2.4, q(x, y, z), gir(an), '#8fd8ff', '#4aa0dc', bis=0.75, w=1.5, r=0.12, emet=0.3, brill=0.8, s=s)
            g.raya([q(x, y, z) + gir(an) @ A(0.1 * w, -L * 0.14, 2.6), q(x, y, z) + gir(an) @ A(0.02 * w, L * 0.46, 2.6), q(x, y, z) + gir(an) @ A(0.1 * w, L * 0.9, 1.2)], 0.4, marge=0.9)
        cristall('e', -4.4, -5.8, 27, 12.2, 3.3, -1.2, 3); cristall('d', 4.6, -6.0, -31, 11.0, 3.2, -0.6, 5); cristall('m', 0, -6.6, -2, 18.6, 4.5, 1.2, 7)
        g.glow(q(0, 0, 4), 13, '#8fdcff', 0.35)
    elif v == 'llamp':
        P = [(-0.6, 12.4), (-9.0, -2.4), (-2.4, -1.8), (-5.2, -12.8), (9.4, 3.8), (2.8, 3.4), (8.4, 12.4)]
        peca('a', P, 2.6, q(0, 0, 0), T, '#9a72f2', '#6a45c8', bis=0.9, w=1.7, r=0.2, emet=0.45, brill=0.6)
        peca('b', [(x * 0.5 + 0.1, y * 0.6 + 0.2) for x, y in P], 1.2, q(0, 0, 2.0), T, '#ece2ff', '#c3a8ff', w=0.6, r=0.1, emet=0.95)
        g.glow(q(0, 0, 4), 13, '#a988ff', 0.4)
    elif v == 'veri':
        gota = U(esfera(q(-0.6, -3.8, 0), 7.2), con(q(-0.6, -1.4, 0), q(1.6, 12.0, 0), 5.6, 0.35), k=2.6)
        g.posa('a', gota, '#8fd03a', w=1.7, res=0.16, emet=0.32, brill=0.8, pell=taques('#a4e04a', '#5a9a22', 3.4, 0.34, 4, 0.14))
        g.posa('b', ovoide(q(-3.2, -2.0, 6.0), A(1.5, 2.7, 0.7), gir(-18)), '#f2ffd0', w=0, emet=1, res=0.1)
        for i, (x, y, r) in enumerate(((8.4, -6.4, 2.1), (7.6, 1.2, 1.3), (-8.2, 4.4, 1.7))): g.posa('p%d' % i, esfera(q(x, y, 1), r), '#a4e04a', w=1.3, res=0.1, emet=0.4, brill=0.8)
        g.glow(q(0, -2, 4), 13, '#a2dc4e', 0.35)
    elif v == 'tall':
        # Una mitja lluna: el rastre d'una fulla que passa, amb tres gotes que en salten
        t0, t1 = np.radians(214), np.radians(20); a = np.linspace(t0, t1, 26); m = np.sin(np.linspace(0, np.pi, 26)) ** 0.85
        fora = [(3.6 + 13.6 * np.cos(x), -5.4 + 13.6 * np.sin(x)) for x in a]; dins = [(3.6 + (13.6 - 7.8 * k) * np.cos(x), -5.4 + (13.6 - 7.8 * k) * np.sin(x)) for x, k in zip(a, m)]
        peca('a', fora + dins[::-1][1:-1], 2.6, q(-1.4, 0.6, 0), gir(8), '#ff4458', '#b8182c', bis=0.8, w=1.7, r=0.12, emet=0.4, brill=0.7)
        mig = [(3.6 + (13.0 - 1.4 * k) * np.cos(x), -5.4 + (13.0 - 1.4 * k) * np.sin(x)) for x, k in zip(a, m)]
        g.posa('f', tubm(np.array([q(-1.4, 0.6, 2.0) + gir(8) @ A(x, y, 0) for x, y in mig[3:-3]]), 0.95 * np.sin(np.linspace(0.1, np.pi - 0.1, 20)), 8), '#ffe3e0', w=0, emet=1)
        for i, (x, y, r) in enumerate(((4.4, -5.8, 2.5), (9.0, -8.6, 1.8), (-0.4, -10.6, 1.7))): g.posa('g%d' % i, U(esfera(q(x, y, 1), r), con(q(x, y, 1), q(x + r * 1.3, y + r * 2.2, 1), r * 0.8, 0.12), k=0.5), '#e0253c', w=1.2, res=0.1, brill=0.7, emet=0.3)
        g.glow(q(0, 0, 4), 13, '#ff5468', 0.35)
    elif v == 'cop':
        R0 = [12.6, 9.4, 11.8, 9.0, 12.2, 9.8, 11.4, 9.2, 10.6]; n = len(R0)
        pt = lambda r, k: (r * np.cos(np.radians(96 + k * 360 / n)), r * np.sin(np.radians(96 + k * 360 / n)))
        P = [p for i in range(n) for p in (pt(R0[i], i), pt(6.1, i + 0.5))]
        peca('a', P, 2.4, q(0, 0, 0), T, '#f3d596', '#c9924a', bis=0.7, w=1.7, r=0.15, emet=0.35, brill=0.4)
        peca('b', [(x * 0.56, y * 0.56) for x, y in P], 1.2, q(0, 0, 2.2), gir(14), '#fffaf0', '#ffe2ac', w=0.8, r=0.12, emet=0.85)
        g.glow(q(0, 0, 4), 13, '#f2cf8a', 0.35)
    elif v == 'esperit':
        # Un follet: el cap rodó i una cua que es cargola cap amunt
        L = corba(np.array([(-2.2, -4.8, 0), (3.0, -5.6, 0), (6.4, -1.6, 0), (4.8, 3.2, 0), (0.6, 5.8, 0), (-0.6, 9.0, 0), (2.8, 12.0, 0)], float), pas=9); m = len(L)
        r = np.interp(np.linspace(0, 1, m), [0, 0.12, 0.3, 0.6, 0.85, 1], [6.8, 6.8, 5.8, 3.6, 1.9, 0.3]); C = [q(x, y) for x, y, _ in L]
        g.posa('a', U(esfera(C[0], 6.8), *[con(C[i], C[i + 1], r[i], r[i + 1]) for i in range(m - 1)], k=0.8), '#35d6bd', w=1.7, res=0.16, emet=0.45, brill=0.5, pell=taques('#5cf0d8', '#1d9a90', 3.4, 0.34, 4, 0.14))
        g.posa('b', ovoide(q(-1.8, -5.0, 6.6), A(3.2, 3.4, 0.8), T), '#e8fffa', w=0, emet=1, res=0.12)
        for i, (x, y, r) in enumerate(((-8.8, 4.6, 1.8), (-6.0, 9.2, 1.2))): g.posa('p%d' % i, esfera(q(x, y, 1), r), '#5cf0d8', w=1.2, res=0.1, emet=0.6)
        g.glow(q(0, -2, 4), 13, '#4fe6cf', 0.4)
    elif v == 'iman':
        # Una ferradura de ferro roig, gastada, amb les puntes d'acer; de cap per amunt, amb dues cuques que hi van
        G = gir(-24); a = np.radians(np.linspace(180, 360, 19)); pt = lambda r, x: (r * np.cos(x), r * np.sin(x) - 2.6)
        def tros(y0, y1): return [[(s * 9.6, y0), (s * 9.6, y1), (s * 4.2, y1), (s * 4.2, y0)] for s in (-1, 1)]
        cos = [(-9.6, 4.4)] + [pt(9.6, x) for x in a] + [(9.6, 4.4), (4.2, 4.4)] + [pt(4.2, x) for x in a[::-1]] + [(-4.2, 4.4)]
        peca('a', cos, 3.0, q(0, -1.2, 0), G, '#d23a44', '#8e1f2c', w=1.7, r=0.8, emet=0.18, brill=0.6)
        for i, P in enumerate(tros(4.6, 9.8)): g.posa('p%d' % i, placa(P, 3.2, q(0, -1.2, 0), G, r=0.6), '#dfe4ea', w=1.7, res=0.14, emet=0.2, brill=0.9, pell=taques('#eef2f6', '#98a2ae', 3.0, 0.3, 6, 0.14))
        g.raya([q(0, -1.2, 3.2) + G @ A(x, y, 0) for x, y in [pt(7.9, x) for x in np.radians(np.linspace(196, 262, 7))]], 0.55, marge=0.9)
        for i, (x, y, r) in enumerate(((1.6, 10.6, 2.0), (10.6, 8.4, 1.5), (5.4, 13.2, 1.2))): g.posa('c%d' % i, esfera(q(x + 1.4, y - 0.4, 1), r), '#8dffd0', w=1.2, res=0.1, emet=0.85)
        g.glow(q(5, 9, 4), 10, '#7df0d8', 0.4)
    return g


NOMS = {('ic_' if m == 'iman' else 'ic_mn_') + m: m for m in ('foc', 'glac', 'llamp', 'veri', 'tall', 'cop', 'esperit', 'iman')}
if __name__ == '__main__':
    import sys
    D = {m: k for k, m in NOMS.items()}
    for m in sys.argv[1:] or D: fes(m).fes(D[m])
