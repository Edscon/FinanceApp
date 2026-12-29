# Icones (29): la de l'Arena (0.090). El casc de qui hi va aguantar més: a dins encara hi ha algú, i encara mira.
from fig_icones28 import *

BR, BR2 = '#a07a3c', '#4e3a26'

def arena(g):
    """Un casc de gladiador amb la reixeta tancada i la crinera vermella, i dues espases creuades al darrere."""
    T = g.R.T @ rot(Y_, 16) @ rot(X_, 6); o = g.R.T @ A(0, -1.2, 0); q = lambda x, y, z=0.0: o + T @ A(x, y, z)
    for s in (-1, 1):   # les espases, creuades
        B = g.R.T @ rot(Z_, 44 * s); c = g.R.T @ A(0, -1.6, -6 - 1.4 * s); p = lambda y, x=0.0, z=0.0: c + B @ A(x, y, z)
        g.posa('es%d' % s, placa([(-1.9, -4), (1.9, -4), (1.75, 21.4), (0, 25.4), (-1.75, 21.4)], 0.55, p(0), B, r=0.1, bisell=0.5), '#a9adb8', w=1.45, res=0.14, brill=0.7, pell=taques('#b2b6c0', '#5c5f70', 2.2, 0.26, 3 + s, 0.12))
        g.posa('gu%d' % s, caixa(p(-13.0), (4.6, 1.05, 1.2), 0.4, B), BR, w=1.4, res=0.14, brill=0.5, pell=taques(BR, BR2, 1.6, 0.26, 4)); g.posa('pu%d' % s, con(p(-13.6), p(-18.2), 1.05, 1.05), '#5a3028', w=1.3, res=0.14); g.posa('po%d' % s, esfera(p(-19.4), 1.75), BR, w=1.35, res=0.14, brill=0.5, pell=taques(BR, BR2, 1.4, 0.26, 5)); g.posa('fd%d' % s, placa([(-1.9, -12.6), (1.9, -12.6), (1.9, -3), (-1.9, -3)], 0.5, p(0), B, r=0.1), '#a9adb8', w=1.2, res=0.16, brill=0.6)
    # la crinera, d'orella a orella
    nu, nv = 22, 7; G = np.zeros((nu, nv, 3))
    for i, a in enumerate(np.linspace(-0.30, np.pi + 0.30, nu)):
        for j, t in enumerate(np.linspace(0, 1, nv)): r = 9.0 + t * (4.4 + 0.6 * np.sin(i * 2.3)); G[i, j] = q(r * np.cos(a), 1.4 + r * np.sin(a) * 1.02, -0.8 - 1.3 * np.sin(t * 3))
    m = graella(G); g.posa('cr', m, '#a02a2a', w=1.6, rev='#3c1014', res=0.16, pell=taques('#b03030', '#5a161c', 1.6, 0.22, 6, 0.2, (0.6, 0.6, 1)))
    for i in range(2, nu - 2, 2): g.raya([G[i, 1], G[i, 4], G[i, 6]], 0.75, marge=1.2)
    # el casc
    g.posa('fo', ovoide(q(0, -1.0, 1.0), (7.4, 8.6, 6.8), T), '#0d090c', w=0, emet=0.9, res=0.2)
    casc = treu(U(ovoide(q(0, 1.4, 0), (9.4, 9.6, 9.2), T), torn([(0, -9.5), (8.2, -9.6), (9.0, -4.0), (9.4, 1.0), (0, 1.0)], q(0, 0, 0), T), k=0.8), ovoide(q(0, 0.8, 0), (8.0, 8.4, 7.8), T), caixa(q(0, -9.6, 9.0), (1.15, 9.6, 6.0), 0.3, T), caixa(q(0, -1.1, 9.0), (6.9, 2.5, 6.0), 0.9, T), caixa(q(0, -14.6, 0), (14, 5.2, 14), 0.1, T))
    g.posa('ca', rugos(casc, 0.10, 2.0, 5), FE_, w=1.7, res=0.17, **fef(5))
    g.posa('al', cares(rugos(torn([(8.6, 1.9), (12.8, 1.2), (13.2, 2.0), (12.6, 2.6), (8.9, 3.3)], q(0, 0.2, 0.6), T), 0.08, 1.6, 6), 2.2, 0.12, 6, bloc=True), BR, w=1.55, res=0.17, brill=0.5, pell=taques(BR, BR2, 2.0, 0.28, 7, 0.12))
    for i, x in enumerate((-5.1, -2.55, 0, 2.55, 5.1)): z = np.sqrt(max(1, 9.0 ** 2 - x * x)); g.posa('ba%d' % i, con(q(x, 1.6, z), q(x, -3.9, z), 0.5, 0.5), '#8a90a0', w=0.9, res=0.12, **{**fef(8), 'brill': 0.6})
    for s in (-1, 1):
        e = q(3.4 * s, -1.2, 6.6); g.posa('ul%d' % s, ovoide(e, (1.75, 1.15, 0.7), T @ rot(Z_, -14 * s)), '#ff8a2a', w=0, emet=1, res=0.09); g.posa('um%d' % s, ovoide(e + T @ A(0, 0, 0.6), (0.9, 0.6, 0.4), T @ rot(Z_, -14 * s)), '#fff0c0', w=0, emet=1, res=0.07); g.glow(e + T @ A(-0.6 * s, 0, 3), 3.4, '#ff7a1e', 0.6)
        g.posa('ga%d' % s, cares(rugos(placa([(1.3, -2.6), (7.6, -2.0), (8.0, -7.0), (5.0, -11.4), (1.3, -9.4)] if s > 0 else [(-1.3, -2.6), (-1.3, -9.4), (-5.0, -11.4), (-8.0, -7.0), (-7.6, -2.0)], 0.5, q(0, -0.6, 7.0), T, r=0.3), 0.06, 1.4, 7), 2.0, 0.1, 7), FE_, w=1.45, res=0.16, **fef(9 + s)); [reblo(g, 'rb%d%d' % (s, k), q(x * s, y, 7.8), T[:, 2], BR, 0.7) for k, (x, y) in enumerate(((6.2, -4.6), (4.2, -9.4)))]

def fes(v): g = fig(U=42, gir=-10, cap=9); arena(g); return g
NOMS = {'ic_arena': 'arena'}
