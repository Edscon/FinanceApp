# Icones (26): la de combinar peces de la 0.085. Una olla de ferro negre, dues peces trencades que s'hi fonen i foc fred a sota.
from heroi import *
from fig_icones import *
from fig_icones2 import xispes
from fig_icones25 import FO, LL, ferro, FE, FE2

def fes(v):
    g = fig(U=33); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z); T = B @ rot((0, 0, 1), -5) @ rot((1, 0, 0), 20); X = lambda x, y, z=0.0: q(0, -2.6, 0) + T @ A(x, y, z)
    neg = taques('#565d6e', '#262a36', 2.6, 0.32, 4, 0.12)
    # el foc, per darrere i per davant de les potes
    for i, (x, y, z, h, k) in enumerate(((-8.2, -9.6, -5, 9.5, 1.7), (8.0, -9.8, -5, 10.5, 1.8), (-4.0, -11.6, 6, 6.2, 1.35), (0.6, -12.0, 7, 7.4, 1.5), (5.0, -11.4, 6, 5.6, 1.25))): flama3(g, 'fo%d' % i, q(x, y, z), h, FO, k, 0.1 * np.sign(x))
    # l'olla: panxa grossa, coll i vora gruixuda
    pot = torn([(0, -7.6), (4.4, -7.3), (7.8, -5.2), (9.4, -1.6), (9.0, 2.0), (7.4, 4.3), (7.2, 5.4), (9.0, 6.0), (9.2, 7.6), (6.6, 7.8), (6.0, 5.4), (0, 4.6)], X(0, 0), T)
    g.posa('ol', rugos(pot, 0.2, 2.2, 4), '#565d6e', w=1.65, res=0.16, brill=0.55, pell=neg)
    g.posa('cl', aro(X(0, 0.2), 8.7, 9.75, 1.0, T), FE, w=1.2, res=0.14, brill=0.5, pell=ferro(5))
    for i, a in enumerate((-1.0, -0.45, 0.1, 0.65, 1.2)): g.posa('re%d' % i, esfera(X(np.sin(a) * 9.8, 0.2, np.cos(a) * 9.8), 0.75), '#c7cfdd', w=0.8, res=0.09, brill=0.7)
    g.posa('me', ovoide(X(0, 5.9), (6.7, 0.7, 6.7), T), FO[1], w=1.0, emet=0.95, ombra=0, res=0.13, pell=lambda V, N: taques(FO[2], FO[1], 1.8, 0.36, 3)(V, N))
    for x in (-1, 1):   # les nanses, amb l'anella
        g.posa('na%d' % x, aro(X(10.4 * x, 3.4, 0.5), 1.7, 2.7, 0.8, T @ rot((0, 1, 0), 24 * x) @ rot((1, 0, 0), 90)), FE, w=1.2, res=0.12, brill=0.5, pell=ferro(7))
        g.posa('po%d' % x, con(X(6.2 * x, -5.6, 2.0), X(7.8 * x, -10.6, 2.6), 1.5, 0.95), '#464c5c', w=1.25, res=0.13, pell=neg)
    # el tros d'espasa, trencat de dalt, i mitja anella d'or que s'hi enfonsen
    M = T @ rot((0, 0, 1), -20) @ rot((1, 0, 0), -12); o = X(-1.8, 5.6, 1.0)
    g.posa('es', placa([(-2.3, -1), (-2.3, 9.0), (-1.1, 11.6), (-0.3, 9.4), (0.7, 13.2), (1.5, 10.2), (2.3, 11.0), (2.3, -1)], 0.95, o, M, r=0.05, bisell=0.7), AC3, w=1.4, brill=0.8, res=0.13, pell=metall(AC3, AC, 5))
    g.raya([o + M @ A(0, y, 1.0) for y in np.linspace(0.6, 8.0, 14)], 0.5, marge=1.0)
    E = T @ rot((0, 0, 1), 24) @ rot((1, 0, 0), 90) @ rot((0, 0, 1), 0); g.posa('an', aro(X(4.0, 7.4, 1.8), 2.7, 4.3, 1.0, E), OR, w=1.35, res=0.13, brill=0.8)
    g.glow(X(0, 7.4, 2), 12, LL, 0.55); g.glow(q(0, -9, 4), 13, LL, 0.4)
    xispes(g, [(-9.4, 9.6, -1.6, 2.4, 0.7), (-6.6, 13.0, -0.6, 2.2, 0.6), (9.8, 11.0, 1.6, 2.6, 0.7)], FO[2], 4)
    return g

NOMS = {'ic_combina': 'combina'}
