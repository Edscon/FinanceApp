# El Banyut: va trencar les cadenes del laberint i es va quedar la destral del botxí. Encara porta els grillons.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-28, cap=8); PEL, PEL2, MUS, BAN, FE, CUIR, MAO = '#5d4641', '#86695a', '#8f7063', '#ddcda9', '#827c7b', '#5a3a2b', '#6d4c36'
    for s in (-1, 1):
        x, z = 5.0 * s, 0.4 + 1.2 * s; g.posa('cuixa%d' % s, rugos(ovoide((x, 6.6, z), (3.6, 4.6, 4.0)), 0.16, 0.8, 5), PEL, w=1.0, res=0.18); g.posa('cama%d' % s, rugos(U(con((x * 1.06, 5.0, z - 1.2), (x * 1.1, 2.0, z + 0.2), 2.0, 1.55), k=0.5), 0.14, 0.7, 6), PEL, w=0.9, res=0.15)
        for i in range(5): a = -1.6 + 0.8 * i; p = A(x * 1.1 + 1.4 * np.sin(a), 2.6, z + 0.2 + 1.4 * np.cos(a)); g.posa('fl%d%d' % (s, i), con(p, p + A(0.5 * np.sin(a), -1.9, 0.5 * np.cos(a)), 0.85, 0.08), PEL2 if i % 2 else PEL, w=0.6, res=0.12)
        g.posa('peu%d' % s, torn([(0, 0.05), (2.2, 0.05), (2.25, 0.5), (1.6, 2.0), (0, 2.1)], (x * 1.12, 0, z + 0.9)).escala((0.95, 1, 1.15), (x * 1.12, 0, z + 0.9)), '#332a29', w=0.9, brill=0.35, res=0.13); g.raya([(x * 1.12 + 0.05, y, z + 0.9 + r) for y, r in ((0.1, 2.7), (1.0, 2.35), (1.9, 1.9))], 0.4, marge=0.6)
    tors = U(ovoide((0, 11.2, 0.4), (6.7, 5.4, 5.6)), ovoide((0, 17.6, -0.4), (9.4, 6.4, 6.8)), ovoide((0, 21.6, -2.6), (7.0, 4.0, 4.8)), k=2.4); pit = lambda V, N: (lambda t: hexa(PEL) * (1 - t) + hexa(PEL2) * t)(st(0.30, 0.52, N[:, 2] - np.abs(V[:, 0]) * 0.045 - np.maximum(V[:, 1] - 20, 0) * 0.2 + 0.12 * soroll3(V / 1.6, 5))[:, None]); g.posa('tors', rugos(tors, 0.12, 1.4, 4), PEL, w=1.15, res=0.2, pell=pit)
    f = lambda x, y: toca(tors, (x, y, 0), (0, 0, -1))[0]; g.raya([f(x, 15.3 - 0.028 * (abs(x) - 3.4) ** 2 * (1 if abs(x) > 3.4 else 1.6)) for x in np.linspace(-7.0, 7.0, 26)], 0.42, marge=0.7); g.raya([f(0.1, y) for y in np.linspace(17.6, 9.6, 12)], 0.32, marge=0.6); g.raya([f(x, 12.6) for x in np.linspace(-3.0, 3.0, 9)], 0.24, marge=0.6)
    # cinturó, faldó i una calavereta de sivella
    g.posa('cint', treu(tors.infla(0.55), pla((0, 7.6, 0), (0, 1, 0)), pla((0, 10.0, 0), (0, -1, 0))), CUIR, w=0.9, res=0.17); u = np.linspace(-1, 1, 13); w_ = np.linspace(0, 1, 14); G = np.array([[(3.6 * a * (1 - 0.12 * b) - 0.8 * b, 8.8 - 6.4 * b, 6.0 + 0.6 * np.cos(a * 1.4) + 1.2 * b * (1 - b) + 0.35 * np.sin(a * 6 + b * 2) * b) for b in w_] for a in u]); g.posa('faldo', graella(esparraca(fina(G, 4), 0.24, 5, 9)), '#7a3a34', rev='#4a2422', w=0.95, plec=0.3)
    crani(g, 'siv', A(0.1, 9.0, 6.4), rot((1, 0, 0), -4), 0.42, '#d8cab0', ull=None, dents=4, w=0.7)
    # cap ajupit, a punt d'envestir
    c = A(0.5, 21.4, 6.8); T = rot((0, 0, 1), 5) @ rot((1, 0, 0), 20); h = lambda *q: c + T @ A(*q); cap = U(ovoide(h(0, 0.2, 0), (4.5, 4.2, 4.4), T), con(h(0, -1.4, 2.4), h(0, -2.8, 5.6), 3.1, 2.75), con(h(-1.3, -3.0, 6.4), h(1.3, -3.0, 6.4), 2.0, 2.0), k=1.4)
    cap = U(cap, *[con(h(0.7 * s, 1.0, 4.0), h(3.7 * s, 2.3, 2.6), 1.05, 0.9) for s in (-1, 1)], k=0.6); cap = treu(cap, *[ovoide(h(1.35 * s, -2.5, 8.3), (0.55, 0.8, 0.9), T @ rot((0, 0, 1), -28 * s)) for s in (-1, 1)], *[ovoide(h(2.1 * s, 0.25, 4.3), (1.25, 0.8, 1.1), T @ rot((0, 0, 1), 20 * s)) for s in (-1, 1)], k=0.2)
    mus = lambda V, N: (lambda t: hexa(PEL) * (1 - t) + hexa(MUS) * t)(st(3.6, 5.2, ((V - c) @ T)[:, 2] + 0.6 * soroll3(V, 3))[:, None]); g.posa('cap', rugos(cap, 0.1, 1.0, 3), PEL, w=1.1, res=0.14, rev='#1a0f10', pell=mus)
    for s in (-1, 1): g.posa('conc%d' % s, ovoide(h(2.1 * s, 0.25, 3.6), (1.3, 0.85, 0.6), T @ rot((0, 0, 1), 20 * s)), '#1a0d0e', w=0, pla=1, res=0.1); g.posa('ull%d' % s, ovoide(h(2.0 * s, 0.1, 4.15), (0.62, 0.42, 0.2), T @ rot((0, 0, 1), 20 * s)), '#ff6a34', w=0, emet=1, res=0.07)
    g.glow(h(-2.0, 0.1, 5), 3.0, '#ff5a2b', 0.5); g.raya([h(x, -4.35 - 0.1 * abs(x), 8.0 - 0.32 * x * x) for x in np.linspace(-2.5, 2.5, 14)], 0.45, marge=1.0); g.posa('anell', anella(h(0, -4.5, 8.2), 1.5, 0.36, T @ A(0, 0.35, 1)), '#c99a45', w=0.75, brill=0.55)
    for s in (-1, 1):
        fo = np.array([(-0.7, 0), (-1.7, 1.6), (-1.5, 3.6), (0.2, 5.6), (1.3, 3.4), (1.2, 1.4), (0.6, 0)]); B = base(T @ A(s, -0.28, -0.2), T @ A(0.1 * s, 0.3, 1)); g.posa('orella%d' % s, placa(fo, 0.45, h(3.8 * s, 1.2, -0.4), B, r=0.14, suau=True), PEL2, w=0.9, res=0.12)
        P = corba([h(2.6 * s, 3.0, 0.2), h(6.6 * s, 4.2, 0.6), h(9.8 * s, 7.0, 0.6), h(10.2 * s, 11.6, -0.6)], pas=10) if s < 0 else corba([h(2.6, 3.0, 0.2), h(5.6, 3.9, 0.6), h(8.4, 5.6, 0.8)], pas=12); r = np.linspace(2.0, 0.12, len(P)) if s < 0 else np.linspace(2.0, 1.35, len(P)); g.posa('banya%d' % s, tubm(P, r, 13), BAN, w=1.05, brill=0.25, pell=lambda V, N: hexa(BAN) * 1.0 + (hexa('#97805f') - hexa(BAN)) * st(5.5, 11.0, np.abs(((V - c) @ T)[:, 1]) + 0.5 * soroll3(V, 2))[:, None]); anells(g, P, r, 4, 0.24, ini=3, fi=8 if s < 0 else 4)
    e = h(8.4, 5.6, 0.8); d = T @ A(0.75, 0.6, 0.1); d /= np.linalg.norm(d)
    for i in range(6): a = i * 1.05; B = base((0, 0, 1), d); p = e + B @ A(np.cos(a) * 0.85, np.sin(a) * 0.85, -0.3); g.posa('esq%d' % i, con(p, p + d * (1.0 + 0.5 * (i % 3)), 0.5, 0.06), BAN, w=0.6, res=0.09)
    R = np.random.default_rng(5)
    for i in range(22): a = np.radians(-118 + 236 * i / 21 + R.uniform(-5, 5)); p = h(np.sin(a) * 4.4, R.uniform(-0.6, 2.8) * np.cos(a * 0.5), -2.0 + 0.6 * np.cos(a)); q = T @ A(np.sin(a) * 2.6, 0.7 - 1.6 * abs(np.sin(a)), -0.6); g.posa('cri%d' % i, con(p, p + q * 1.35, 1.35, 0.08), PEL if i % 3 else '#46332f', w=0.75, res=0.14)
    for i, (x, l, dx) in enumerate(((-1.0, 3.2, -0.7), (0.1, 3.9, 0.2), (1.1, 3.0, 0.8))): dit(g, 'tup%d' % i, [h(x, 3.8, 0.8), h(x + dx * 0.6, 4.2, 3.2), h(x + dx, 2.2, 4.8 + 0.1 * l)], 1.15, 0.3, '#46332f' if i % 2 else PEL, w=0.75)
    # destral de botxí, a l'espatlla
    m = A(-10.0, 12.6, 7.6); d = A(-0.12, 1, -0.42); d /= np.linalg.norm(d); Bd = base(d, (0.34, 0.1, 1)); g.posa('manec', con(m - d * 6.4, m + d * 18.6, 0.72, 0.66), MAO, w=0.9, res=0.14); o = m + d * 15.2
    fu = [(0.3, -2.0), (3.2, -2.6), (6.0, -5.4), (7.6, -2.6), (8.0, 0.2), (7.4, 3.2), (6.0, 5.2), (3.2, 2.4), (0.3, 2.0)]; g.posa('fulla', placa([(-x, y) for x, y in fu], 0.75, o, Bd, r=0.05, bisell=0.32), FE, w=1.1, brill=0.45, res=0.14, pell=taques(FE, '#5f5554', 2.0, 0.3, 4, 0.08)); g.posa('fulla2', placa([(x * 0.62, y * 0.62) for x, y in fu], 0.75, o, Bd, r=0.05, bisell=0.32), FE, w=1.0, brill=0.45, res=0.14)
    g.posa('ull_', torn([(0, -2.3), (1.35, -2.3), (1.45, 0), (1.35, 2.3), (0, 2.3)], o, Bd), '#5f5a5b', w=0.85, brill=0.35, res=0.13); g.raya([o + Bd @ A(-x, y, 0.8) for x, y in ((6.2, -4.0), (6.9, -1.6), (7.1, 0.6), (6.6, 3.0), (5.9, 4.1))], 0.24, marge=0.7)
    co = A(-13.0, 13.6, 0.4); g.posa('hum1', rugos(tub([(-8.4, 19.4, -0.6), co], [3.9, 2.9], k=0.6), 0.14, 0.9, 7), PEL, w=1.05, res=0.18); c1 = puny(g, 'ma1', m, d, m - co + A(0, -0.4, 0), MUS, 0.7, 1.55, w=0.9); g.posa('av1', rugos(tub([co, c1], [3.0, 1.9]), 0.12, 0.9, 8), PEL, w=1.05, res=0.17); g.posa('gri1', aro(c1 * 0.72 + co * 0.28, 2.0, 2.65, 0.95, base(c1 - co, (0, 1, 0))), FE, w=0.85, brill=0.35, res=0.13)
    # l'altre puny, al davant
    co = A(13.0, 13.8, 0.2); wr = A(12.2, 11.8, 6.4); g.posa('hum2', rugos(tub([(8.4, 19.4, -0.6), co], [3.9, 2.9], k=0.6), 0.14, 0.9, 9), PEL, w=1.05, res=0.18); g.posa('av2', rugos(tub([co, wr], [3.0, 2.0]), 0.12, 0.9, 3), PEL, w=1.05, res=0.17); puny(g, 'ma2', wr + A(0.1, 0.4, 3.4), (1, 0.12, 0.1), (0.05, 0.12, 1), MUS, 0.42, 1.55, ma=1, w=0.9); B = base(wr - co, (0, 1, 0)); g.posa('gri2', aro(wr * 0.86 + co * 0.14, 2.05, 2.7, 0.95, B), FE, w=0.85, brill=0.35, res=0.13)
    cadena(g, 'cad', corba([wr * 0.86 + co * 0.14 + A(0.3, -2.7, 0.2), (12.4, 6.2, 5.6), (13.4, 3.0, 5.2)], pas=8), FE, 1.5, w=0.65)
    return g

NOMS = {'banyut': 0}
if __name__ == '__main__': fes().fes('banyut')
