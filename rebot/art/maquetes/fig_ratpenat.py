# El ratpenat de la Cripta: petit i poruc, però s'ha posat un crani perquè tothom es pensi una altra cosa. Duu un os a les potes: el trofeu.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-13, cap=5); PEL, PEL2, MEM, MEM2, OS, AMB = '#4b3f49', '#6b5a62', '#5e3d48', '#7d5358', '#e0d4bb', '#ffb03a'
    for s in (-1, 1):
        W = A(11.6 * s, 26.6, -1.4); S_ = A(2.8 * s, 16.4, -1.0); F = [A(2.6 * s, 8.6, -1.4), A(7.0 * s, 5.6, -2.6), A(12.8 * s, 7.2, -1.2), A(17.8 * s, 11.6, 0.8), A(20.4 * s, 18.8, 2.4)]; R = np.random.default_rng(7 + s)
        E = [S_] + F
        for i in range(len(E) - 1):
            a, b = E[i], E[i + 1]; G = np.zeros((15, 13, 3)); fe = 0 if i == 0 else 0.27
            for u in range(15):
                t = u / 14; e = a * (1 - t) + b * t; m = 1 - fe * np.sin(np.pi * t) ** 0.8 - (0.05 * R.uniform(0, 1) if 0 < u < 14 and i else 0)
                for w in range(13): q = w / 12 * m; G[u, w] = W + (e - W) * q + A(0, 0, -1.5 * np.sin(np.pi * t) * np.sin(np.pi * min(1, q)) ** 0.7)
            g.posa('mem%d%d' % (s, i), graella(fina(G, 2)), MEM, rev=MEM2 if s < 0 else MEM2, w=0.95, grup='ala%d' % s, plec=0.0)
        g.posa('hum%d' % s, tubm(corba([S_ + A(-0.6 * s, 0, 0), A(6.4 * s, 20.4, -2.0), W], pas=8), np.linspace(1.25, 0.8, 17), 10), PEL, w=0.9)
        for i, f in enumerate(F[1:]): g.posa('os%d%d' % (s, i), tubm(corba([W, W * 0.5 + f * 0.5 + A(0.7 * s, 0.9, 0.5), f], pas=8), np.linspace(0.62, 0.16, 17), 8), PEL2, w=0.7)
        g.posa('urpa%d' % s, tubm(corba([W, W + A(0.4 * s, 2.0, 0.8), W + A(-0.6 * s, 3.6, 1.6)], pas=6), np.linspace(0.7, 0.05, 13), 8), OS, w=0.7)
    cos = ovoide((0, 12.4, 0.2), (4.6, 5.6, 4.4)); g.posa('cos', rugos(cos, 0.2, 0.7, 4), PEL, w=1.0, res=0.16, pell=taques(PEL, PEL2, 1.4, 0.2, 6, 0.2))
    R = np.random.default_rng(4)
    for i in range(20): a = R.uniform(-1.9, 1.9); y = R.uniform(14.2, 16.4); p = A(np.sin(a) * 3.5, y, np.cos(a) * 3.3); g.posa('floc%d' % i, con(p, p + A(np.sin(a) * 1.3, -3.0 + R.uniform(-0.6, 0.6), np.cos(a) * 1.5), 1.25, 0.08), PEL2 if i % 3 else PEL, w=0.7, res=0.13)
    # cap: orelles enormes i el crani a sobre, massa gros
    T = rot((0, 0, 1), -7) @ rot((1, 0, 0), 9); c = A(0.1, 21.2, 1.2); h = lambda *v: c + T @ A(*v); g.posa('cap', rugos(ovoide(h(0, 0, -1.0), (5.2, 4.8, 4.4), T), 0.18, 0.7, 5), PEL, w=1.0, res=0.15)
    for s in (-1, 1):
        o = h(3.0 * s, 3.0, -1.2); Bo = base(T @ A(0.42 * s, 1, -0.05), T @ A(0.3 * s, 0.0, 1)); fo = np.array([(-1.6, 0), (-2.5, 2.4), (-2.2, 5.0), (-0.4 + 0.6 * s, 9.6), (1.6, 5.6), (2.4, 2.6), (1.6, 0)]); g.posa('or%d' % s, placa(fo, 0.42, o, Bo, r=0.1), PEL, w=1.0, res=0.12); g.posa('oi%d' % s, placa(fo * 0.64 + A(0, 0.9), 0.42, o + Bo @ A(0, 0, 0.2), Bo, r=0.08), '#8a5a5e', w=0.4, res=0.11)
    sk, q = crani(g, 'cr', h(0, -0.2, 2.2), T @ rot((1, 0, 0), 4), 0.98, OS, ull=AMB, dents=4, mida=(1.45, 1.25), ang=16)
    for s in (-1, 1): g.posa('ullal%d' % s, con(q(1.75 * s, -3.9, 3.1), q(1.6 * s, -7.2, 3.7), 0.62, 0.06), '#f2e9d4', w=0.7, res=0.08); g.glow(q(1.65 * s, -0.1, 3.8), 3.0, '#ff9a2a', 0.5)
    g.raya([q(0.8, 4.9, 1.9), q(1.3, 3.9, 3.2), q(0.7, 3.1, 3.9), q(1.4, 2.3, 4.2)], 0.3, marge=0.6); g.raya([q(1.3, 3.9, 3.2), q(2.4, 3.6, 2.8)], 0.22, marge=0.6); g.posa('barb', rugos(ovoide(q(0, -4.6, 1.2), (2.4, 1.7, 2.0), T), 0.16, 0.7, 9), PEL, w=0.85, res=0.13)
    # potes agafades a un os
    a, b = A(-6.4, 3.4, 2.6), A(6.2, 5.0, 2.4); os(g, 'trofeu', a, b, 0.85, OS, w=0.85)
    for s in (-1, 1):
        p = a * (0.5 - 0.17 * s) + b * (0.5 + 0.17 * s); g.posa('pota%d' % s, con((1.9 * s, 8.0, 1.0), p + A(0, 1.5, -0.2), 1.05, 0.62), PEL, w=0.8, res=0.13)
        for k in (-1, 0, 1): x = A(0.72 * k, 0.09 * k, 0); dit(g, 'dt%d%d' % (s, k), [p + x * 0.6 + A(0, 1.5, 0.1), p + x + A(0, 0.95, 1.05), p + x + A(0, -0.35, 1.15), p + x + A(0, -1.05, 0.4)], 0.42, 0.3, PEL2, OS, w=0.65, ku=1.6)
    return g

NOMS = {'ratpenat': 0}
if __name__ == '__main__': fes().fes('ratpenat')
