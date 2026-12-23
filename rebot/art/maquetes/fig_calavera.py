# La Calavera: se li va encendre el cap i li ha caigut la mandíbula. L'ha recollida i, ja que la té a la mà, pica amb ella.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-28, cap=7); OS, OS2, DRAP, DRAP2 = '#e2d6bd', '#b9a88c', '#54464c', '#3a2f36'
    # cames i peus d'os
    for s in (-1, 1):
        p = A(2.7 * s, 0, 0.8 + 0.9 * s); Q = rot((0, 1, 0), 26 * s); os(g, 'tib%d' % s, (2.1 * s, 6.6, 0.2), p + A(0, 1.4, 0), 0.62, OS, w=0.75)
        g.posa('tal%d' % s, U(ovoide(p + Q @ A(0, 0.8, -0.3), (0.95, 0.8, 1.2), Q), ovoide(p + Q @ A(0, 0.7, 1.0), (1.15, 0.6, 1.2), Q), k=0.5), OS, w=0.8, res=0.11)
        for k in (-1, 0, 1): dit(g, 'dp%d%d' % (s, k), [p + Q @ A(0.65 * k, 0.65, 1.6), p + Q @ A(0.9 * k, 0.7, 2.7), p + Q @ A(1.05 * k, 0.3, 3.7)], 0.42, 0.32, OS, w=0.65)
    # sudari cremat
    cos = U(ovoide((0, 9.6, 0), (3.6, 5.0, 3.0)), con((-3.9, 13.0, 0), (3.9, 13.0, 0), 1.5, 1.5), k=1.2); G = vestit(cos, 14.4, 3.2, (3.0, 2.8), (7.4, 6.4), (0, 0.4), (-0.6, -0.2), 0.8, 7, nu=54, nv=24, s=4, vent=(-3, 0, -1), passos=190); g.posa('sudari', graella(esparraca(fina(G, 4, True), 0.24, 11, 6, True), True), DRAP, rev=DRAP2, w=1.0, plec=0.34, pell=lambda V, N: (lambda t: hexa(DRAP) * (1 - t) + hexa('#2a2024') * t)(st(6.0, 3.6, V[:, 1] + soroll3(V / 1.5, 3) * 1.4)[:, None]))
    g.posa('coll', con((0, 13.6, 0.6), (0, 16.4, 1.2), 1.15, 1.1), OS2, w=0.8, res=0.13); g.raya([(1.2 * np.sin(a), 14.9, 0.9 + 1.2 * np.cos(a)) for a in np.linspace(-1.2, 1.2, 8)], 0.24, marge=0.5)
    # el cap, un fogó
    T = rot((0, 0, 1), 8) @ rot((0, 1, 0), 2) @ rot((1, 0, 0), 5); c = A(0, 22.0, 1.4); s_, q = crani(g, 'cr', c, T, 1.56, OS, ull=None, fons='#ff7a1e', em=1, dents=6, w=1.1, mida=(1.4, 1.32), ang=17)
    for s in (-1, 1): g.posa('nu%d' % s, ovoide(q(1.6 * s, -0.25, 3.5), (0.85, 0.75, 0.3), T), '#fff0b8', w=0, emet=1, res=0.08); g.glow(q(1.65 * s, -0.1, 4.0), 4.2, '#ff8a2a', 0.5)
    g.raya([q(-1.0, 5.0, 1.5), q(-1.6, 4.0, 3.0), q(-0.9, 3.2, 3.8), q(-1.7, 2.2, 4.1)], 0.42, marge=0.8); g.raya([q(-1.6, 4.0, 3.0), q(-2.9, 3.7, 2.4)], 0.3, marge=0.8); g.raya([q(3.6, 2.2, 1.6), q(3.0, 2.9, 2.2), q(3.2, 3.8, 1.4)], 0.3, marge=0.8)
    for i, (x, y, z, l, k, inc) in enumerate(((-4.6, 3.2, -2.0, 7.6, 0.95, -0.7), (4.4, 3.4, -2.0, 8.0, 0.95, 0.2), (-1.8, 4.6, -1.0, 11.0, 0.95, -0.5), (1.6, 4.8, -1.4, 13.0, 0.95, 0.1))): flama3(g, 'fl%d' % i, q(x / 1.56 * 1.2, y / 1.56 * 1.35, z), l, k=k, inc=inc)
    g.glow(q(0, 6.5, 0), 12, '#ff6a1c', 0.42); g.fanal(q(0, 6.4, 0.5), '#ff8a3a', 0.9, 9.0)
    # la mandíbula, agafada per una barra, amb les dents cap amunt
    k = 1.36; Tm = rot((0, 0, 1), -16) @ rot((0, 1, 0), -6) @ rot((1, 0, 0), 16); m0 = A(9.6, 17.4, 5.6); c2 = m0 - Tm @ (A(-2.95, -3.5, 0.85) * k); u = lambda *w_: c2 + Tm @ (A(*w_) * k)
    md = U(*[con(u(3.1 * s, -1.7, 0.2), u(2.75 * s, -5.0, 1.3), 0.8 * k, 0.85 * k) for s in (-1, 1)], *[ovoide(u(3.1 * s, -1.2, 0.0), A(0.85, 0.75, 1.0) * k, Tm) for s in (-1, 1)], *[con(u(2.75 * s, -5.0, 1.3), u(0.9 * s, -6.2, 3.4), 0.85 * k, 0.95 * k) for s in (-1, 1)], con(u(-0.9, -6.2, 3.4), u(0.9, -6.2, 3.4), 0.95 * k, 0.95 * k), k=0.6 * k)
    g.posa('mand', rugos(md, 0.08, 1.4, 8), OS, w=1.0, res=0.13, pell=taques(OS, '#a4917a', 2.2, 0.28, 5, 0.1))
    for i in range(7): x = (i - 3) * 0.68; g.posa('dm%d' % i, caixa(u(x, -4.95 + 0.05 * abs(x), 3.55 - 0.26 * x * x), A(0.32, 0.66, 0.3) * k, 0.12 * k, Tm @ rot((0, 1, 0), 15 * x)), '#efe5cf', w=0.6, res=0.09)
    ax = u(-3.0, -2.2, 0.4) - u(-2.75, -5.0, 1.3); ax /= np.linalg.norm(ax); sh, co = A(4.4, 13.0, 0.8), A(7.6, 10.4, 1.6); c1 = puny(g, 'ma1', m0, ax, m0 - co, OS, 1.1, 1.0, w=0.75); os(g, 'hum1', sh, co, 0.72, OS); os(g, 'cub1', co, c1, 0.62, OS)
    # l'altra mà, engarfiada
    sh, co, wr = A(-4.4, 13.0, 0.6), A(-9.0, 10.4, 1.4), A(-9.8, 9.6, 6.0); os(g, 'hum2', sh, co, 0.72, OS); os(g, 'cub2', co, wr, 0.62, OS); ma(g, 'ma2', wr, (-0.05, -0.12, 1), (-0.45, 1, 0.1), OS, 0.98, corb=0.62, sep=13, w=0.75, llarg=1.15, polze=1)
    return g

NOMS = {'calavera': 0}
if __name__ == '__main__': fes().fes('calavera')
