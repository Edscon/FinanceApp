# La rata lladre: ha robat una forquilla en algun banquet i es pensa que és una llança. Ara defensa el que no és seu.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-30, cap=8); PEL, PEL2, PELL, OS, FE = '#6c5b57', '#9a8677', '#b58578', '#dccfb4', '#9a9592'
    pel = lambda V, N: (lambda t: hexa(PEL) * (1 - t) + hexa(PEL2) * t)(st(0.45, 0.62, N[:, 2] - np.abs(V[:, 0]) * 0.07 - np.maximum(V[:, 1] - 13, 0) * 0.12 + 0.12 * soroll3(V / 1.4, 5))[:, None])
    P = corba([(0, 3.2, -4.0), (-5.0, 1.5, -6.0), (-10.6, 1.8, -4.6), (-13.8, 5.6, -2.8), (-13.0, 10.6, -3.0), (-9.8, 12.4, -4.4)], pas=10); r = np.interp(np.linspace(0, 1, len(P)), [0, 0.5, 1], [1.3, 0.85, 0.14]); g.posa('cua', tubm(P, r, 11), PELL, w=0.9); anells(g, P, r, 4)
    for s in (-1, 1):
        p = A(3.5 * s, 0, 1.0 + 0.6 * s); Q = rot((0, 1, 0), 24 * s); q = lambda *v: p + Q @ A(*v); g.posa('peu%d' % s, U(con(q(0, 0.8, -1.4), q(0, 0.7, 2.0), 0.9, 0.9)), PELL, w=0.85, res=0.12)
        for k in (-1, 0, 1): dit(g, 'dp%d%d' % (s, k), [q(0.62 * k, 0.7, 1.8), q(0.95 * k, 0.75, 3.0), q(1.2 * k, 0.4, 4.1)], 0.5, 0.36, PELL, OS, w=0.75, ku=1.8)
        g.posa('cuixa%d' % s, rugos(ovoide((3.7 * s, 4.3, 0.2), (3.0, 3.9, 3.8)), 0.12, 0.9, 6), PEL, w=0.9, res=0.17)
    cos = U(ovoide((0, 8.4, 0.4), (5.9, 6.3, 5.8)), ovoide((-0.3, 14.6, -1.8), (5.6, 5.2, 5.4)), k=2.6); g.posa('cos', rugos(cos, 0.16, 0.8, 4), PEL, w=1.05, res=0.18, pell=pel)
    # cinturó de corda amb un formatge robat
    corda(g, 'cinta', [toca(cos, (0, 8.0 + 0.7 * np.cos(a), 0), (-np.sin(a), 0, -np.cos(a)))[0] for a in np.linspace(-2.9, 2.9, 40)], 0.52, '#a58a5c', w=0.6)
    # cap: tot musell i dents, orelles rebregades
    c = A(0.6, 19.6, 4.0); T = rot((0, 0, 1), -6) @ rot((0, 1, 0), 4) @ rot((1, 0, 0), 13); h = lambda *v: c + T @ A(*v)
    cap = U(ovoide(c, (4.6, 4.0, 4.6), T), con(h(0, -0.7, 2.6), h(0, -1.5, 8.6), 2.8, 1.35), k=1.2); boca = placa([(-1.0, -2.5), (3.4, -3.3), (9.4, -2.75), (9.4, -2.15), (3.2, -2.35), (-1.0, -2.0)], 3, c, T @ rot((0, 1, 0), -90)); g.posa('cap', rugos(treu(cap, boca), 0.1, 0.8, 2), PEL, w=1.05, res=0.13, rev='#2a1716', pell=lambda V, N: (lambda t: hexa(PEL) * (1 - t) + hexa(PEL2) * t)(st(0.1, 0.35, -(N @ (T @ A(0, 1, 0))) + 0.1 * soroll3(V, 3))[:, None]))
    g.posa('mand', con(h(0, -2.9, 2.0), h(0, -3.75, 6.4), 1.75, 0.8), PEL2, w=0.9, res=0.13); g.posa('gola', ovoide(h(0, -2.2, 4.6), (1.4, 0.7, 3.2), T), '#3a1a1c', w=0, res=0.15)
    g.posa('nas', ovoide(h(0, -1.05, 9.8), (0.95, 0.75, 0.7), T), '#d09a8e', w=0.75, brill=0.5, res=0.1)
    for s in (-1, 1): g.posa('inc%d' % s, caixa(h(0.44 * s, -3.75, 8.55), (0.42, 1.35, 0.3), 0.12, T @ rot((1, 0, 0), -8)), OS, w=0.65, res=0.09)
    for s in (-1, 1):
        p, n = toca(cap, h(2.35 * s, 0.75, 0), T @ A(0, 0, -1)); n = n + T @ A(0.35 * s, 0, 0); B = base(T @ A(0, 1, 0), n); g.posa('conca%d' % s, ovoide(p - B @ A(0, 0, 0.1), (1.35, 1.1, 0.6), B @ rot((0, 0, 1), 12 * s)), '#1a0f10', w=0.6, res=0.09); g.posa('ull%d' % s, ovoide(p + B @ A(-0.2 * s, -0.12, 0.45), (0.5, 0.55, 0.2), B), '#ff7a3c', w=0, emet=1, res=0.07); s < 0 and g.glow(p + B @ A(0, 0, 1), 2.4, '#ff5a2b', 0.45)
        g.posa('cella%d' % s, con(h(0.7 * s, 1.0, 4.4), h(3.7 * s, 2.5, 2.7), 0.72, 0.5), PEL, w=0.8, res=0.11)
        # orella: una amb un mos i un anell robat
        o = h(3.1 * s, 2.5, -0.6); Bo = base(T @ A(0.62 * s, 1, -0.15), T @ A(0.42 * s, 0.05, 1)); fo = np.array([(-1.2, 0), (-2.7, 1.7), (-3.2, 4.2), (-2.2, 6.4), (0.2, 7.2), (2.2, 6.2), (3.0, 4.0), (2.5, 1.6), (1.2, 0)]); fo = fo if s > 0 else np.array([(-1.2, 0), (-2.7, 1.7), (-3.1, 3.6), (-1.6, 4.4), (-2.9, 5.2), (-2.0, 6.7), (0.3, 7.2), (2.2, 6.2), (3.0, 4.0), (2.5, 1.6), (1.2, 0)])
        g.posa('or%d' % s, placa(fo, 0.42, o, Bo, r=0.12, suau=s > 0), PEL, w=1.0, res=0.12); g.posa('oi%d' % s, placa(np.array([(-0.7, 0.8), (-1.9, 2.2), (-2.1, 4.2), (-1.0, 5.6), (0.4, 5.9), (1.6, 5.0), (2.0, 3.4), (1.5, 1.6), (0.7, 0.8)]) * (1 if s > 0 else 0.86), 0.42, o + Bo @ A(0, 0, 0.16), Bo, r=0.1, suau=True), PELL, w=0.4, res=0.12)
        for k in range(3): g.raya([h((1.0 + t * 4.6) * s, -1.5 + (0.9 - 0.75 * k) * t * 1.7 - 0.9 * t * t, 8.0 - 2.0 * t) for t in np.linspace(0, 1, 12)], 0.17, marge=40)
    g.posa('anell', anella(h(-5.9, 6.2, -1.4), 0.95, 0.24, (0.5, 0, 1)), '#c99a45', w=0.6, brill=0.5)
    # la forquilla, agafada amb les dues mans
    d = A(0.16, 1, -0.06); d /= np.linalg.norm(d); m = A(8.0, 12.2, 8.6); Bf = base(d, (0.25, 0, 1)); g.posa('manec', con(m - d * 9.0, m + d * 9.0, 0.62, 0.42), FE, w=0.85, brill=0.45, res=0.12); g.posa('cul', ovoide(m - d * 10.2, (1.25, 2.3, 0.45), Bf), FE, w=0.85, brill=0.45, res=0.12)
    f = m + d * 10.4; g.posa('pala', placa([(-0.45, -2.2), (0.45, -2.2), (1.3, -0.8), (2.35, 0.6), (2.35, 1.6), (-2.35, 1.6), (-2.35, 0.6), (-1.3, -0.8)], 0.42, f, Bf, r=0.12), FE, w=0.9, brill=0.45, res=0.11)
    for i, x in enumerate((-1.95, -0.65, 0.65, 1.95)): b = 1.5 if i == 3 else 0.0; dit(g, 'pua%d' % i, [f + Bf @ A(x, 1.2, 0), f + Bf @ A(x, 3.4, 0.1), f + Bf @ A(x + b * 0.5, 5.4, 0.3 + b * 0.2), f + Bf @ A(x + b * 1.4, 6.8 - b * 0.5, 0.5 + b * 0.7)], 0.4, 0.26, FE, w=0.75, brill=0.45)
    sh, co = A(5.2, 15.2, 1.4), A(9.6, 10.6, 3.0); m1 = m + d * 1.6; c1 = puny(g, 'ma1', m1, d, m1 - co, PELL, 0.5, 1.08, w=0.85); g.posa('br1', rugos(tub([sh, co, c1], [2.0, 1.75, 1.15], k=0.6), 0.1, 0.8, 7), PEL, w=0.95, res=0.14)
    sh, co = A(-5.0, 14.6, 1.6), A(-5.6, 8.6, 6.4); m2 = m - d * 4.4; c2 = puny(g, 'ma2', m2, d, m2 - co, PELL, 0.55, 1.08, w=0.85); g.posa('br2', rugos(tub([sh, co, c2], [2.0, 1.75, 1.15], k=0.6), 0.1, 0.8, 8), PEL, w=0.95, res=0.14)
    return g

NOMS = {'rata': 0}
if __name__ == '__main__': fes().fes('rata')
