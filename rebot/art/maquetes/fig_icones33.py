# Icones (33): convidar amics (0.094). Dos companys de camí, l'un darrere l'altre: una caputxa vermella amb els ulls de foc blau i un elm vell que l'acompanya.
from fig_icones28 import *
from fig_icones28 import fig
from fig_baguls import rovell
from fig_icones import OR2, metall

VR, VR2 = '#a3222c', '#4c0d18'

def elm(g, o, B, k=1.0):
    h = lambda x, y, z=0.0: o + B @ A(x, y, z) * k; K = lambda *v: tuple(x * k for x in v)
    cos = U(ovoide(h(0, 3.0, 0), K(7.2, 7.0, 7.6), B), con(h(0, 2.0, 0), h(0, -8.4, 0.6), 7.0 * k, 6.2 * k), k=1.2 * k); cos = U(cos, con(h(0, 5.0, 7.0), h(0, -7.6, 7.6), 0.5 * k, 0.7 * k), k=2.0 * k); cos = comu(cos, pla(h(0, -8.4, 0), B @ A(0, -1, 0)), 0.25)
    dins = ovoide(h(0, 0.8, 0.8), K(5.6, 6.2, 5.9), B); ull = [caixa(h(3.7 * s, 1.2, 6.8), K(3.3, 1.05, 4.2), 0.4 * k, B @ rot(Z_, -10 * s) @ rot(Y_, 26 * s)) for s in (-1, 1)]; f = [con(h(x, y, 2.0), h(x * 1.25, y, 12.0), 0.62 * k, 0.62 * k) for x, y in ((2.4, -3.0), (4.1, -3.8), (2.3, -5.4), (-2.4, -3.0), (-4.1, -3.8), (-2.3, -5.4))]
    capa = U(ovoide(h(0, -13.6, -1.0), K(10.6, 5.4, 6.4), B), con(h(0, -8.0, 0), h(0, -12.0, 0), 5.6 * k, 7.4 * k), k=2.0 * k); g.posa('ea', rugos(comu(capa, pla(h(0, -16.4, 0), B @ A(0, -1, 0)), 0.3), 0.16, 3.0, 5), '#33405e', w=1.6, res=0.17, pell=taques('#3a4a6c', '#161c2e', 2.8, 0.34, 6, 0.12))
    g.posa('ed', dins, '#0c0a10', w=0.5, res=0.16, pla=1)
    g.posa('ec', rugos(treu(cos, dins, *ull, *f, k=0.25 * k), 0.1, 2.6, 4), '#7b7e8e', w=1.75, res=0.15, brill=0.6, rev='#17141a', pell=rovell(6))
    for s in (-1, 1): g.posa('eu%d' % s, ovoide(h(2.9 * s, 1.1, 5.9), K(1.15, 0.52, 0.3), B @ rot(Z_, -12 * s)), '#ffb347', w=0, emet=1, res=0.08)
    toc = lambda y, d: toca(cos, h(0, y, 0) + B @ A(np.sin(d), 0, np.cos(d)) * 30, B @ A(-np.sin(d), 0, -np.cos(d)))[0]
    for i, (P, r) in enumerate((([toc(4.4, t) for t in np.radians(np.linspace(-150, 150, 45))], 0.8), ([toc(y, 0) for y in np.linspace(4.4, -8.0, 17)], 0.85))): g.posa('er%d' % i, tubm(np.array(P), r * k, 10), OR2, w=1.0, res=0.12, brill=0.75, pell=metall('#dfab4a', '#7a521e', 4 + i))

def caputxa(g, o, B, k=1.0):
    """La roba cau de la punta fins a les espatlles; a dins no s'hi veu cap cara, només els ulls."""
    h = lambda x, y, z=0.0: o + B @ A(x, y, z) * k; K = lambda *v: tuple(x * k for x in v); pl = taques(VR, VR2, 2.6, 0.34, 5, 0.12)
    fora = U(ovoide(h(0, 1.0, 0), K(7.8, 9.0, 8.2), B), con(h(0.2, 7.0, -0.6), h(1.8, 14.0, -4.2), 4.4 * k, 0.5 * k), k=2.6 * k)
    dins = U(ovoide(h(0, -0.6, 4.4), K(5.5, 7.6, 8.4), B), con(h(0, 5.0, 6.0), h(0, 9.0, 7.6), 2.6 * k, 0.8 * k), k=1.4 * k)
    esp = U(ovoide(h(0, -11.4, -0.6), K(12.4, 6.2, 7.4), B), con(h(0, -6.0, 0), h(0, -10.0, 0), 6.6 * k, 9.0 * k), k=2.2 * k); esp = comu(esp, pla(h(0, -14.6, 0), B @ A(0, -1, 0)), 0.3)
    g.posa('ce', rugos(esp, 0.16, 3.0, 3), VR, w=1.75, res=0.17, brill=0.12, pell=pl)
    g.posa('cn', ovoide(h(0, -0.8, 1.6), K(6.2, 7.6, 5.0), B), '#0a0b14', w=0, res=0.16, pla=1)
    g.posa('cc', rugos(treu(fora, dins, k=0.5 * k), 0.14, 2.6, 7), VR, w=1.9, res=0.15, brill=0.12, rev='#2a0a12', pell=pl)
    for s in (-1, 1): g.posa('cu%d' % s, ovoide(h(2.35 * s, -0.6, 6.4), K(1.7, 0.72, 0.35), B @ rot(Z_, 24 * s)), '#6fd0ff', w=0, emet=1, res=0.08); g.posa('cv%d' % s, ovoide(h(2.3 * s, -0.6, 6.7), K(0.78, 0.36, 0.3), B @ rot(Z_, 24 * s)), '#f0fbff', w=0, emet=1, res=0.08)
    g.glow(h(0, -0.6, 8.0), 8 * k, '#2f9cff', 0.42)
    # el fermall de llautó i els plecs que fa el pes de la roba
    g.posa('fe', cares(ovoide(h(0, -8.4, 8.2), K(2.1, 2.1, 1.3), B), 1.4, 0.2, 3), OR2, w=1.15, res=0.12, brill=0.75, pell=metall('#dfab4a', '#7a521e', 3))
    t = lambda x, y: toca(U(fora, esp), h(x, y, 30), B @ A(0, 0, -1))[0]
    for P in (((-4.0, -9.6), (-6.4, -11.4), (-7.4, -13.6)), ((4.0, -9.6), (6.2, -11.2), (7.6, -13.6)), ((-2.2, -11.4), (-2.8, -13.8)), ((2.6, -11.6), (3.0, -13.8)), ((2.6, 9.6), (4.8, 7.0), (6.4, 3.0)), ((-3.6, 7.8), (-5.6, 5.0))): g.raya([t(*p) for p in P], 0.5, marge=0.9)

def amics(g):
    T = g.R.T; elm(g, T @ A(8.0, 5.6, -9.0), T @ rot(Z_, -7) @ rot(Y_, -16) @ rot(X_, 4), 0.98); caputxa(g, T @ A(-4.6, -1.0, 2.0), T @ rot(Z_, 5) @ rot(Y_, 14) @ rot(X_, 5), 0.98)

def fes(v): g = fig(U=38, gir=0, cap=4); amics(g); return g
NOMS = {'ic_amics': 'amics'}
