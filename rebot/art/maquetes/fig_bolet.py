# El Bolet: el metge del pantà li va dir que deixés la pipa. El metge ja no hi és.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-26, cap=9); TRO, TRO2, BAR, BAR2, FUM, MAO, BRA = '#bfae8f', '#8f7c66', '#6d3f4e', '#4d2d3c', '#a7bd78', '#5e3b2b', '#ff9a3a'
    # peus i cos: una soca tova
    for s in (-1, 1): g.posa('peu%d' % s, U(con((2.9 * s, 1.1, 0.6), (3.9 * s, 0.85, 3.0), 1.5, 1.15), k=0), TRO2, w=0.95, res=0.14)
    cos = torn([(0, 0.7), (5.2, 0.9), (6.5, 3.4), (6.3, 7.2), (5.1, 11.4), (4.6, 15.6), (0, 16.6)], ang=lambda a, r, y: 1 + 0.03 * np.sin(5 * a + y * 0.3)); g.posa('cos', rugos(cos, 0.12, 1.6, 3), TRO, w=1.1, res=0.17, pell=lambda V, N: hexa(TRO) + (hexa('#8c7a5e') - hexa(TRO)) * st(5.0, 1.2, V[:, 1] + 1.6 * soroll3(V / 1.4, 4))[:, None])
    R = np.random.default_rng(3)
    for i in range(12): a = R.uniform(-1.6, 1.5); y = R.uniform(0.8, 2.4); g.raya([toca(cos, (0, y + t * 2.6, 0), (-np.sin(a + 0.04 * np.sin(t * 6)), 0, -np.cos(a)))[0] for t in np.linspace(0, 1, 7)], 0.2, marge=0.6)
    # cara
    f = lambda x, y: toca(cos, (x, y, 0), (0, 0, -1)); g.posa('nas', U(ovoide(f(0.2, 9.4)[0] + A(0, 0, 0.5), (1.35, 1.75, 1.5)), k=0), '#b08e74', w=0.95, res=0.12, brill=0.2)
    for s in (-1, 1):
        p, n = f(2.35 * s + 0.1, 11.4); B = base((0, 1, 0), n + A(0.2 * s, 0, 0)); g.posa('con%d' % s, ovoide(p - B @ A(0, 0, 0.25), (1.5, 1.05, 0.6), B @ rot((0, 0, 1), 10 * s)), '#2a1a1e', w=0.6, res=0.1, omb=0.5); g.posa('ull%d' % s, ovoide(p + B @ A(0.1, -0.15, 0.25), (0.72, 0.5, 0.2), B), '#ffd56a', w=0, emet=1, res=0.07); g.posa('nin%d' % s, ovoide(p + B @ A(0.25, -0.2, 0.48), (0.2, 0.36, 0.1), B), '#2a130a', w=0, emet=1, res=0.05)
        g.posa('parp%d' % s, con(p + B @ A(-1.5 * s, 0.35, 0.35), p + B @ A(1.6 * s, 1.0, 0.1), 0.62, 0.5), TRO, w=0.75, res=0.1); g.posa('bos%d' % s, ovoide(p + B @ A(0, -1.15, -0.02), (1.35, 0.5, 0.4), B), TRO2, w=0.6, res=0.1)
    g.raya([f(x, 6.35 - 0.10 * (x - 0.4) ** 2)[0] for x in np.linspace(-2.6, 2.8, 14)], 0.55, marge=0.6); g.raya([f(-2.7, 5.9)[0], f(-3.1, 6.6)[0], f(-3.0, 7.4)[0]], 0.3, marge=0.6)
    # barret: el capell caigut fins a les celles
    T = rot((0, 0, 1), -9) @ rot((1, 0, 0), 2); o = A(0.1, 17.3, -0.4); h = lambda *q: o + T @ A(*q); cp = torn([(0, 9.8), (3.2, 9.2), (7.2, 6.6), (10.2, 2.8), (11.6, -0.8), (11.2, -2.0), (9.6, -1.6), (6.0, 0.6), (4.0, 1.2), (0, 1.2)], o, T, ang=lambda a, r, y: 1 + 0.035 * np.sin(3 * a + 0.6) + 0.02 * np.sin(7 * a)); g.posa('capell', rugos(cp, 0.14, 2.4, 5), BAR, w=1.2, res=0.2, brill=0.25, pell=lambda V, N: np.where((N @ T[:, 1] < -0.15)[:, None], hexa('#8b7466'), hexa(BAR) + (hexa(BAR2) - hexa(BAR)) * st(0.0, 0.4, soroll3(V / 2.6, 6))[:, None]))
    for k in range(46): a = 2 * np.pi * k / 46; g.raya([h(np.sin(a) * r, y, np.cos(a) * r) for r, y in ((5.0, 0.6), (7.4, -0.45), (9.4, -1.65), (10.8, -2.05))], 0.2, marge=0.7)
    for i, (a, t, r) in enumerate(((-58, 0.72, 1.5), (-18, 0.5, 1.9), (26, 0.78, 1.35), (-34, 0.2, 1.25), (58, 0.42, 1.2), (6, 0.92, 0.8), (-86, 0.45, 1.3), (-72, 0.93, 0.8), (44, 0.12, 0.9))):
        a = np.radians(a); th = t * 1.35; dd = T @ A(np.sin(a) * np.sin(th), np.cos(th), np.cos(a) * np.sin(th)); p, n = toca(cp, h(0, 1.5, 0), -dd); g.posa('taca%d' % i, rugos(ovoide(p - n * 0.1, (r, r * 0.9, 0.55), base((0, 1, 0), n)), 0.12, 0.7, i), '#d6cbb0', w=0.7, res=0.12)
    # faldilla del bolet, com un coll vell
    G = np.array([[A(np.sin(a) * r, y + 0.28 * np.sin(a * 9 + j), np.cos(a) * r) for j, (r, y) in enumerate(((4.6, 16.2), (5.8, 15.8), (6.9, 15.0), (7.4, 14.2)))] for a in np.linspace(0, 2 * np.pi, 60, endpoint=False)][::-1]); g.posa('coll', graella(esparraca(fina(G, 3, True), 0.3, 13, 5, True), True), '#cbbb9b', rev='#7a6856', w=0.8, plec=0.0)
    # la pipa: del racó de la boca fins a la mà
    b = f(1.6, 6.1)[0]; cz = A(9.4, 5.4, 10.0); P = corba([b, b + A(1.8, -0.3, 1.8), A(6.6, 4.5, 9.6), A(8.6, 4.1, 10.0)], pas=10); g.posa('canya', tubm(P, np.linspace(0.34, 0.5, len(P)), 9), MAO, w=0.7, brill=0.3); g.posa('casso', treu(torn([(0, -2.1), (1.2, -2.0), (1.75, -0.8), (1.8, 0.8), (1.55, 1.9), (0, 1.9)], cz), torn([(0, -0.4), (1.15, -0.4), (1.15, 3), (0, 3)], cz)), MAO, w=0.95, brill=0.4, res=0.11, rev='#24130e'); g.posa('brasa', ovoide(cz + A(0, 1.3, 0), (1.15, 0.5, 1.15)), BRA, w=0, emet=1, res=0.09); g.fanal(cz + A(0, 3.0, 0.4), BRA, 0.8, 4.0); g.glow(cz + A(0, 1.8, 0), 3.4, BRA, 0.45)
    sh, co, wr = A(5.6, 8.6, 1.2), A(9.6, 4.6, 3.4), A(10.0, 3.4, 7.4); g.posa('br2', rugos(tub([sh, co, wr], [1.15, 1.0, 0.85], k=0.5), 0.1, 0.8, 4), TRO2, w=0.9, res=0.12); ma(g, 'ma2', wr, (-0.12, 0.1, 1), (0.3, -1, 0), TRO2, 0.85, corb=0.62, sep=14, dits=3, polze=-1, w=0.75)
    sh, co, wr = A(-5.8, 8.4, 1.2), A(-9.4, 6.0, 0.4), A(-7.0, 3.6, 4.4); g.posa('br1', rugos(tub([sh, co, wr], [1.15, 1.0, 0.85], k=0.5), 0.1, 0.8, 5), TRO2, w=0.9, res=0.12); ma(g, 'ma1', wr, (0.85, 0.1, 0.55), (-0.3, 0.2, 1), TRO2, 0.85, corb=0.3, sep=14, dits=3, polze=1, w=0.75)
    # el fum, que ja és verí
    for i, (P, r0) in enumerate((([(9.4, 8.0, 10.0), (8.6, 10.4, 10.0), (10.8, 12.8, 9.8), (10.6, 15.6, 9.4), (12.6, 18.4, 9.0), (11.6, 21.4, 8.6), (9.6, 21.6, 8.6), (9.9, 19.9, 8.7)], 1.0), ([(9.6, 7.8, 9.4), (10.8, 9.6, 9.0), (9.6, 12.2, 8.6), (12.8, 14.4, 8.2), (13.0, 17.0, 8.0)], 0.7))): C = corba(P, pas=9); t = np.linspace(0, 1, len(C)); g.posa('fum%d' % i, tubm(C, r0 * np.interp(t, [0, 0.15, 0.55, 0.85, 1], [0.5, 0.95, 1.25, 0.8, 0.12]), 12), FUM, w=0.8, emet=0.4, ombra=0)
    g.glow((11.0, 15.0, 10), 7.0, '#b8d86a', 0.3)
    # bolets petits a la falda
    for i, (x, z, k) in enumerate(((-6.6, 3.4, 1.0), (-8.2, 1.4, 0.7), (6.8, -0.6, 0.8))): p = A(x, 0, z); g.posa('bt%d' % i, con(p + A(0, 0.4, 0), p + A(0.2, 2.4 * k, 0), 0.7 * k, 0.5 * k), TRO, w=0.65, res=0.11); g.posa('bc%d' % i, torn([(0, 1.6 * k), (1.1 * k, 1.1 * k), (1.8 * k, 0), (1.5 * k, -0.25 * k), (0, 0.1)], p + A(0.2, 2.4 * k, 0)), BAR, w=0.75, res=0.1, brill=0.3)
    return g

NOMS = {'bolet': 0}
if __name__ == '__main__': fes().fes('bolet')
