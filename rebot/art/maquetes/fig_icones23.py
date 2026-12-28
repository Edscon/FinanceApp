# Icones (23): el tret a L'Eixam dels herois poc comuns de la 0.081. De cada un, la cosa amb què el fa, i prou.
import importlib
from heroi import *
from fig_icones import *
from fig_icones2 import ona
H = lambda n: importlib.import_module('fig_heroi_' + n)

def fes(v):
    g = fig(U={'gripaus': 29, 'pesta': 34, 'titelles': 34, 'fossa': 30, 'redoble': 30, 'sentencia': 40}.get(v, 28)); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z)
    if v == 'redoble':     # el timbal de guerra, picat amb un os
        R = H('timbaler'); T = B @ rot((0, 0, 1), -8) @ rot((1, 0, 0), 46); c = q(0, -3.4, 0); pc = R.timbal(g, c, T, 9.0, 8.4, 0.7); h = pc + q(1.2, 0.4, 1.8); e = h + q(7.6, 9.4, 3)
        os(g, 'mal', h, e, 1.25, R.OS, w=1.35, cap=1.75, res=0.12); d = (e - h) / np.linalg.norm(e - h); [g.posa('ve%d' % i, torn([(1.1, -0.6), (1.75, -0.5), (1.75, 0.5), (1.1, 0.6)], h + d * (6.4 + 1.5 * i), base(d, (0, 0, 1)) @ rot((0, 0, 1), 9 * (-1) ** i)), R.VER, w=1.0, res=0.11, pell=drap(R.VER, R.VER2, 4 + i)) for i in range(2)]
        [ona(g, 'o%d' % i, pc + q(-1.0, 0.6, 0), r, R.FO[1], 118 + 6 * i, 158 + 2 * i, 0.95 - 0.12 * i) for i, r in enumerate((10.4, 13.2))]; g.glow(pc + q(0, 0, 4), 11, R.LL, 0.4)
    elif v == 'titelles':  # la creu de fusta, els fils vermells i l'actor, que ho sap tot i no pot dir res
        R = H('titellaire'); T = B @ rot((0, 0, 1), 9) @ rot((0, 1, 0), 40) @ rot((1, 0, 0), 34); L = R.creu(g, 'cr', q(0.2, 11.0, 0), T, 1.9); p = q(0.4, -5.6, 1); M = B @ rot((0, 0, 1), -6)
        crani(g, 'cap', p, M, 1.45, R.OS, w=1.45, barra=True, ull=R.LL, dents=5, pell=taques(R.OS, R.OS2, 2.2, 0.24, 6)); g.glow(p + q(0, 0.4, 8), 8, R.LL, 0.42); K = 1.45
        g.posa('cor', placa([(-3.6 * K, 0), (3.6 * K, 0), (4.3 * K, 4.6 * K), (1.9 * K, 2.4 * K), (0, 5.4 * K), (-1.9 * K, 2.4 * K), (-4.3 * K, 4.6 * K)], 0.8, p + M @ A(0, 4.2 * K, 2.6), M, r=0.1), R.OR, w=1.35, brill=0.4, res=0.12, pell=R.dor)
        for i, (a, x, y) in enumerate(((L[0], -5.6, 3.4), (L[1], 5.6, 3.4), (L[4], 0.0, 12.6))): b = p + M @ A(x, y, 2); P = np.linspace(a, b, 9); g.posa('fi%d' % i, tubm(P, 0.42, 7), '#ff3a50', w=0.8, emet=1, ombra=0)
    elif v == 'fossa':     # la llosa, la terra remoguda i la mà que en surt
        R = H('nigromant'); T = B @ rot((0, 0, 1), 8); c = q(2.6, 1.6, -4); P = [(-8.2, -13), (8.2, -13), (8.4, 3), (7.2, 8.0), (4.0, 11.2), (0, 12.4), (-4.0, 11.2), (-7.2, 8.0), (-8.4, 3)]
        g.posa('llo', cares(rugos(placa(P, 3.4, c, T, r=0.8), 0.25, 3, 4), 8, 0.4, 3), '#6c7068', w=1.55, res=0.17, pell=taques('#7f8478', '#343a3a', 4, 0.2, 5, 0.2)); crani(g, 'cr', c + T @ A(0.4, 4.2, 3.0), T, 0.86, '#969b8f', w=1.1, dents=4, ull='#1a201e', fons='#1a201e', pell=taques('#a2a799', '#545a52', 2, 0.2, 6))
        g.posa('esq', cinta(np.array([c + T @ A(x, y, 3.5) for x, y in ((8.0, -1.0), (5.0, -2.0), (4.0, -5.0), (1.0, -6.0))]), np.array([0.2, 0.7, 0.6, 0.1]), np.array([T[:, 2]] * 4), 0.2), '#15191a', w=0, pla=1, ombra=0); o = q(-4.6, -10.4, 4); M = B @ rot((0, 0, 1), 10) @ rot((0, 1, 0), 14)
        ma(g, 'ma', o + M @ A(0, 8.4, 0), M @ A(0, 1, 0), M @ A(0, 0, -1), R.OS, k=1.75, corb=0.42, sep=17, urpa='#3a3f38', w=1.25, g=0.95, pell=R.osp); [os(g, 'av%d' % i, o + M @ A(x, -3, 0), o + M @ A(x, 8.2, 0.2), 1.15, R.OS, w=1.3, cap=1.3) for i, x in enumerate((-1.4, 1.5))]
        g.posa('te', cares(rugos(U(*[ovoide(q(x, -11.0 - 0.02 * x * x, 5.4), (3.2, 2.2, 2.4), B) for x in (-10.0, -6.4, -2.6, 1.4, 5.4, 9.2)], k=0.5), 0.3, 1.8, 3), 3.6, 0.4, 5), '#3f3d3a', w=1.5, res=0.16, pell=taques('#524f49', '#1c1e1c', 2.4, 0.2, 4)); flama3(g, 'f1', q(8.4, -9.4, 6.4), 8.4, R.FO, 1.2, 0.05); flama3(g, 'f2', q(-11.0, -9.6, 6.4), 5.6, R.FO, 1.15, -0.05); g.glow(q(-2, -6, 6), 13, R.LL, 0.42)
    elif v == 'sentencia': # la destral, caient de tall
        R = H('botxi'); d = B @ A(-0.62, 0.78, 0); R.destral(g, q(4.4, -6.4, 0), d, B @ A(0, 0, 1), 12.0, 12.4, 1.0, 1.22)
    elif v == 'gripaus':   # qui era un monstre fa un moment
        import fig_trets6 as F; F.gripau(g, q(0, -9.6, -2), B @ rot((0, 1, 0), 14) @ rot((1, 0, 0), 6), 1.42, 1.2)
    elif v == 'pesta':     # l'encenser que gronxa i el fum que no s'atura
        R = H('metge'); d = B @ A(-0.24, 1, 0); d /= np.linalg.norm(d); c, M = R.encenser(g, q(-3.4, 13.6, 0), d, 1.75, 1.0)
        for i, (P, r) in enumerate(((((3.0, -2.2, 3), (7.2, 0.4, 3), (6.0, 5.0, 2), (10.4, 8.6, 1)), 2.6), (((-2.6, -1.6, -4), (-7.6, 0.6, -4), (-7.0, 5.6, -4), (-11.0, 9.4, -4)), 2.3), (((4.8, -5.0, 4), (9.0, -5.4, 4), (11.0, -2.4, 3), (14.2, -1.6, 2)), 1.8))): R.fum(g, 'fu%d' % i, [q(*p) for p in P], r, w=1.3)
        g.glow(q(0, -3, 8), 12, R.LL, 0.4)
    return g

NOMS = {'ic_t_redoble': 'redoble', 'ic_t_titelles': 'titelles', 'ic_t_fossa': 'fossa', 'ic_t_sentencia': 'sentencia', 'ic_t_gripaus': 'gripaus', 'ic_t_pesta': 'pesta'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
