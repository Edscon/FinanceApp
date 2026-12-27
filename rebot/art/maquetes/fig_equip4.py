# Equipament (4): la icona de la pestanya. Un elm tancat, amb la visera fosca, el rivet de llautó i un plomall vermell: de lluny ha de dir «equip» i no
# s'ha de confondre amb cap de les peces (els cascs que es poden portar són tots oberts).
from peces import *
from fig_icones import *

FE1, FE2, FE3 = '#7d7f8e', '#454653', '#b9bccb'
VERM, VERM2 = '#b3262f', '#5a0f1c'


def elm():
    g = fig(U=30, gir=-14, cap=6); T = g.R.T; B = T @ rot((0, 0, 1), 4) @ rot((0, 1, 0), 30) @ rot((1, 0, 0), 6); o = T @ A(-0.8, -1.6, 0); h = lambda x, y, z=0.0: o + B @ A(x, y, z)
    pl = taques('#8b8d9c', FE2, 3.4, 0.32, 5, 0.14)
    # l'olla de l'elm: volta de dalt, caient recte fins al coll, amb el nas en aresta al davant
    cos = U(ovoide(h(0, 3.2, 0), (7.6, 7.4, 8.4), B), con(h(0, 2.0, 0), h(0, -8.0, 0.6), 7.4, 6.4), k=1.4); cos = U(cos, con(h(0, 5.0, 7.6), h(0, -7.4, 8.2), 0.5, 0.7), k=2.4)
    cos = comu(cos, pla(h(0, -8.4, 0), B @ A(0, -1, 0.0)), 0.25)
    # la ranura dels ulls i els forats de respirar
    ull = lambda s: caixa(h(3.9 * s, 1.5, 7.4), (3.6, 0.95, 4.2), 0.4, B @ rot((0, 0, 1), -9 * s) @ rot((0, 1, 0), 26 * s))
    forats = [con(h(x, y, 3.0), h(x * 1.25, y, 13.0), 0.62, 0.62) for x, y in ((2.3, -2.4), (4.0, -2.9), (2.2, -4.6), (3.9, -5.2), (-2.3, -2.4), (-4.0, -2.9), (-2.2, -4.6), (-3.9, -5.2))]
    dins = ovoide(h(0, 0.8, 1.2), (5.9, 6.4, 6.4), B)
    g.posa('di', dins, '#0c0a10', w=0.5, res=0.16, pla=1)
    g.posa('co', rugos(treu(cos, dins, ull(1), ull(-1), *forats, k=0.25), 0.08, 3.0, 4), FE1, w=1.8, res=0.14, brill=0.65, rev='#17141a', pell=pl)
    # el rivet de llautó: el front, l'aresta i la vora de baix
    toc = lambda x, y, d: toca(cos, h(0, y, 0) + B @ A(np.sin(d), 0, np.cos(d)) * 30, B @ A(-np.sin(d), 0, -np.cos(d)))[0]
    L = np.array([toc(0, 4.2 - 0.5 * abs(np.sin(t)), t) for t in np.radians(np.linspace(-150, 150, 49))]); g.posa('r1', tubm(L, 0.85, 10), OR2, w=1.0, res=0.11, brill=0.75, pell=metall('#dfab4a', '#7a521e', 4))
    L = np.array([toc(0, y, 0) for y in np.linspace(4.2, -8.0, 19)]); g.posa('r2', tubm(L, np.linspace(0.95, 0.7, len(L)), 10), OR2, w=1.0, res=0.11, brill=0.75, pell=metall('#dfab4a', '#7a521e', 4))
    L = np.array([toc(0, -7.8, t) for t in np.radians(np.linspace(-150, 150, 49))]); g.posa('r3', tubm(L, 0.8, 10), OR2, w=1.0, res=0.11, brill=0.75, pell=metall('#c9973c', '#6a4518', 4))
    for i, d in enumerate((-1.05, -0.6, 0.6, 1.05)): p, n = toca(cos, h(0, -0.6 - (abs(d) > 0.8) * 0.4, 0) + B @ A(np.sin(d), 0, np.cos(d)) * 30, B @ A(-np.sin(d), 0, -np.cos(d))); reblo(g, 'b%d' % i, p, n, FE3, 0.6, 0.55)
    # el plomall, que neix dalt de tot i cau enrere
    g.posa('pi', U(con(h(0, 9.8, -0.6), h(0, 12.0, -1.0), 1.3, 0.95), k=0.2), OR, w=1.0, res=0.1, brill=0.7)
    r = np.random.default_rng(3)
    for i in range(13):
        a = (i - 6) / 6.0; e = 1 - 0.28 * abs(a) + r.uniform(-0.06, 0.06)
        P = [h(0.3 * a, 11.4, -1.0), h(1.8 * a, 11.4 + 4.4 * e, -2.6 - 1.2 * e), h(3.0 * a, 11.2 + 3.4 * e, -8.0 * e), h(3.4 * a, 6.4 - 1.4 * e, -12.4 * e)]
        fulla(g, 'pl%d' % i, corba(P, pas=5)[::2], 1.7, VERM if i % 2 else '#cf3a3c', B @ A(np.cos(a), 0.2, 0), w=0.9, pell=taques('#c8323a' if i % 2 else VERM, VERM2, 1.8, 0.32, i))
    g.raya([toc(0, y, d) for y, d in ((3.0, 1.25), (0.6, 1.36), (-2.0, 1.24))], 0.5, marge=0.9); g.raya([toc(0, y, d) for y, d in ((-4.4, -0.95), (-5.8, -1.1))], 0.45, marge=0.9)
    return g


NOMS = {'ic_nav_equip': 'elm'}
def fes(v): return globals()[v]()


if __name__ == '__main__':
    import sys
    for n in sys.argv[1:] or NOMS: print(n)
