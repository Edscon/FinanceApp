# El Caliu: es va escapar de la foguera a mitja nit. Vol tornar-hi, però portant més coses per cremar.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-26, cap=8); CAR, CAR2, FOC, FOC2, CLAR = '#322b31', '#57494f', '#ff6a1a', '#ffb52e', '#fff0b0'
    c = A(0, 11.8, 0); T = rot((0, 0, 1), -7) @ rot((1, 0, 0), 4); h = lambda *q: c + T @ A(*q)
    cos = cares(U(ovoide(c, (7.8, 7.6, 6.8), T), ovoide(h(0, -4.0, 0.2), (6.4, 4.4, 5.8), T), k=1.5), 0.5, 0.62, 21, 20)
    # boca i ulls: forats per on es veu el foc de dins
    up = [(x, 0.5 + 0.055 * x * x) for x in np.linspace(-5.2, 5.2, 13)]; lo = [(x, -3.7 + 0.155 * x * x) for x in np.linspace(5.2, -5.2, 13)]; boca = placa(up + lo, 3.2, h(0.2, -3.0, 6.6), T, r=0.2); ulls = [placa(np.array([(-1.9, -0.9), (1.5, -1.0), (1.9, 0.0), (-1.7, 1.5)]) * A(-s, 1)[:2], 3.0, h(2.6 * s, 1.5, 6.0), T, r=0.25) for s in (-1, 1)]
    clv = [caixa(h(*p), (l, 0.34, 1.6), 0.1, T @ rot((0, 0, 1), a)) for p, l, a in (((-6.4, 3.6, 3.4), 1.9, 58), ((-5.4, -5.0, 4.2), 1.7, -30), ((0.4, 6.6, 4.6), 1.6, 78))]
    g.posa('cos', rugos(treu(cos, boca, *ulls, *clv, k=0.2), 0.07, 0.9, 3), CAR, w=1.15, res=0.14, brill=0.25, rev='#ff7a22', pell=lambda V, N: hexa(CAR) + (hexa(CAR2) - hexa(CAR)) * st(0.05, 0.35, soroll3(V / 1.7, 7))[:, None])
    g.posa('foc', ovoide(h(0, -0.8, -0.2), (6.9, 7.2, 5.9), T), FOC, w=0, emet=1, res=0.2, pell=lambda V, N: (lambda t: hexa(FOC) * (1 - t) + hexa(CLAR) * t)(st(-0.2, 0.75, soroll3(V / 1.5, 4) * 0.6 + 0.35 - 0.10 * np.abs(((V - c) @ T)[:, 1] + 3.0))[:, None]))
    for i, (x, l, w_) in enumerate(((-4.0, 1.7, 0.8), (-2.3, 2.6, 0.95), (-0.5, 1.9, 0.75), (1.2, 2.7, 0.95), (3.0, 1.8, 0.85), (4.5, 1.3, 0.6))): p = h(x, -1.9 + 0.055 * x * x, 5.8 - 0.10 * x * x); g.posa('dd%d' % i, cares(con(p + T @ A(0, 0.5, 0), p - T @ A(0.1, l, 0), w_, 0.12), 0.4, 0.3, i), CAR2, w=0.65, res=0.09)
    for i, (x, l, w_) in enumerate(((-3.2, 1.5, 0.8), (-1.4, 2.1, 0.9), (0.5, 1.5, 0.8), (2.2, 2.0, 0.85))): p = h(x, -6.4 + 0.14 * x * x, 5.9 - 0.10 * x * x); g.posa('de%d' % i, cares(con(p - T @ A(0, 0.4, 0), p + T @ A(0.1, l, 0), w_, 0.12), 0.4, 0.3, i + 9), CAR2, w=0.65, res=0.09)
    for s in (-1, 1): p = h(2.4 * s + 0.3, 1.25, 6.0); g.posa('nin%d' % s, ovoide(p, (0.5, 0.62, 0.25), T), '#3a0f08', w=0, emet=1, res=0.06)
    R = np.random.default_rng(12)
    for i, (x, y, a) in enumerate(((-4.4, 0.2, 200), (4.9, -0.6, -20), (-1.0, 5.0, 120), (3.6, 4.6, 40), (-6.0, -3.2, 230), (5.6, -4.6, -60), (-3.2, -7.4, 260), (2.6, -7.6, -80), (-6.2, 1.2, 170))):
        P = []; q = A(x, y); a = np.radians(a)
        for _ in range(6): P.append(toca(cos, h(q[0], q[1], 0), T @ A(0, 0, -1))[0]); a += R.uniform(-0.75, 0.75); q = q + A(np.cos(a), np.sin(a)) * 0.62; q = q / max(1, np.hypot(q[0] / 5.6, (q[1] + 1) / 6.4))
        g.raya(P, 0.75, c='#ff5a14', marge=0.7); g.raya(P, 0.36, c='#ffc44a', marge=0.75)
    # cabells de flama
    for i, (x, y, z, l, k, inc) in enumerate(((-3.6, 5.2, -1.2, 9.0, 0.9, -0.5), (3.6, 4.8, -1.2, 8.0, 0.9, 0.55), (0.0, 5.8, -0.6, 15.0, 0.82, 0.25))): flama3(g, 'cab%d' % i, h(x, y, z), l, ('#ff5a14', '#ffab2c', '#ffeaa0'), k, inc)
    g.glow(h(0, 9, 0), 13.0, '#ff7a1e', 0.30); g.glow(h(0, -3, 7), 6.0, '#ff8a2a', 0.34); g.fanal(h(0, -2.5, 11.0), '#ff8a3a', 0.7, 6.0)
    # cames curtes
    for s in (-1, 1): q = A(3.6 * s, 0, 1.0 + 0.9 * s); Q = rot((0, 1, 0), 24 * s); g.posa('cama%d' % s, con((3.3 * s, 5.4, 0.2), q + A(0, 1.4, 0), 1.5, 1.2), CAR, w=0.9, res=0.13); g.posa('peu%d' % s, cares(comu(ovoide(q + Q @ A(0, 0.9, 1.2), (1.9, 1.5, 2.7), Q), pla((0, 0.05, 0), (0, -1, 0))), 0.8, 0.35, 5 + s), CAR, w=0.95, res=0.12, pell=taques(CAR, CAR2, 1.5, 0.15, 6, 0.1))
    # una mà aixeca la flama com un trofeu; l'altra, al maluc
    sh, co, wr = A(7.0, 12.6, 1.4), A(12.4, 11.0, 3.4), A(13.4, 16.4, 5.8); g.posa('br2', rugos(tub([sh, co, wr], [1.35, 1.2, 1.0], k=0.4), 0.12, 0.8, 4), CAR, w=0.95, res=0.12); ma(g, 'ma2', wr, (0.15, 1, 0.35), (0.25, 0.35, -1), CAR2, 0.92, corb=0.5, sep=26, dits=3, polze=1, w=0.8); p = wr + A(0.4, 4.3, 2.0); flama3(g, 'fl', p, 6.4, k=1.05, inc=-0.2); g.glow(p + A(0, 2, 0), 5.4, '#ff8a2a', 0.45); g.fanal(p + A(-1.0, 1.4, 3), '#ffa040', 0.7, 5.5)
    sh, co, m = A(-7.0, 12.0, 1.4), A(-12.2, 9.0, 0.4), A(-8.2, 5.4, 4.0); c1 = puny(g, 'ma1', m, (0.2, 1, 0.1), m - co, CAR2, 0.25, 0.95, dits=3, w=0.8, ma=-1); g.posa('br1', rugos(tub([sh, co, c1], [1.35, 1.2, 1.0], k=0.4), 0.12, 0.8, 5), CAR, w=0.95, res=0.12)
    for i, (x, y) in enumerate(((-9.0, 24.0), (7.6, 27.4), (-5.6, 30.2), (9.4, 30.0), (2.6, 35.0))): g.posa('gu%d' % i, ovoide(g.R.T @ A(x, y, 0), (0.28, 0.36, 0.28)), '#ffcf6a', w=0, emet=1, res=0.07, ombra=0)
    return g

NOMS = {'caliu': 0}
if __name__ == '__main__': fes().fes('caliu')
