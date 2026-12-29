# Icones (31): les de la parada del Corb i la guardiola (0.092). El cap del Corb, amb el casc d'un altre, i la guardiola, que riu amb un safir a la boca.
from fig_icones28 import *
import fig_corb
from fig_corb import *
from fig_icones28 import fig

def cap_corb(g):
    """El cap i prou, amb el mocador: el bec obert ha de sortir de la icona."""
    q = lambda x, y, z=0.0: A(x, y, z); fig_corb.cap(g, q(-1.4, 1.0, 0), rot(Z_, 6) @ rot(Y_, 58) @ rot(X_, -8))
    tt = np.linspace(0, 2 * np.pi, 45); g.posa('mo', tubm(np.array([(-2.4 + 6.8 * np.sin(a), -8.6 - 1.1 * np.cos(a) + 0.4 * np.sin(2 * a), 0.0 + 6.2 * np.cos(a)) for a in tt]), 2.2 * (1 + 0.10 * np.sin(5 * tt)), 11), VER, w=1.5, pell=taques('#a63036', VER2, 2.4, 0.3, 4))

def guard(g):
    """La guardiola, amb la boca mig oberta: quatre dents a dalt, tres a baix i un safir gros."""
    T = g.R.T @ rot(Y_, -20) @ rot(X_, 8); X = lambda x, y, z=0.0: g.R.T @ A(0.4, -3.2, 0) + T @ A(x, y, z); D = T @ rot(X_, -34); H = lambda x, y, z=0.0: X(0, 1.6, -7.0) + D @ A(x, y, z + 7.0)
    posts(g, 'po', X, T, 3, 12.6, 10.0, 7.4, -9.0, lambda s: llenya(s, '#6d4734', '#33211a'), FUS, 0.2)
    g.posa('go', caixa(X(0, 0.8, 0), (11.8, 1.0, 6.8), 0.4, T), '#4a0f1a', w=0.6, res=0.2, pla=0.7)
    ta = rugos(treu(tapa(H, D, 13.2, 7.6, 0.6, 0.85), tapa(H, D, 12.0, 6.4, -0.6, 0.85)), 0.16, 2.6, 5); g.posa('ta', ta, '#73503a', w=1.8, res=0.18, rev='#4a1420', pell=llenya(8, '#735139', '#3a271d'))
    g.posa('pa', comu(con(H(-11.6, -1.6, 0), H(11.6, -1.6, 0), 6.2, 6.2), pla(H(0, 0.8, 0), -(D @ A(0, 1, 0)))), '#4a101c', w=0.7, res=0.2, pla=0.6)
    g.posa('cb', caixa(X(0, -4.0, 7.7), (2.4, 5.0, 0.6), 0.2, T), '#6d7180', w=1.5, res=0.17, brill=0.45, pell=rovell(6))
    for i, x in enumerate((-10.2, 10.2)): g.posa('ca%d' % i, cercol(H, D, x, 7.6, 0.6, 1.7, 0.55, 0.85), '#6d7180', w=1.4, res=0.17, brill=0.45, pell=rovell(3 + i)); g.posa('cc%d' % i, caixa(X(x, -4.0, 7.6), (1.7, 5.4, 0.55), 0.2, T), '#6d7180', w=1.4, res=0.17, brill=0.45, pell=rovell(8 + i))
    for i, x in enumerate((-9.4, -5.8, 5.8, 9.4)): p = X(x, 0.8, 6.8); g.posa('db%d' % i, con(p, p + T @ A(0, 3.6 + 0.8 * (i % 2), 0.5), 1.35, 0.14), '#e6dabb', w=1.2, res=0.11, brill=0.4, pell=taques('#ece1c4', '#9a8458', 1.4, 0.24, 3 + i))
    for i, x in enumerate((-10.4, -6.4, -2.2, 2.2, 6.4, 10.4)): p = H(x, 0, 6.3); g.posa('dd%d' % i, con(p, p + D @ A(0, -(3.6 + 1.8 * (i in (1, 4))), 0.8), 1.5, 0.14), '#e6dabb', w=1.2, res=0.11, brill=0.4, pell=taques('#ece1c4', '#9a8458', 1.4, 0.24, 23 + i))
    gema(g, 'gg', X(0.2, 4.0, 6.6), g.R.T, 0.60, SA, -8, 21, 1.1, 1.5); gema(g, 'g1', X(-6.0, 2.6, 2.4), g.R.T, 0.44, SA, 24, 5, 1.0, 1.2); gema(g, 'g2', X(6.2, 2.8, 2.2), g.R.T, 0.46, SA, -22, 8, 1.0, 1.2)
    for s in (-1, 1): p = H(4.4 * s, 2.6, 7.2); B = D @ rot(X_, 12) @ rot(Z_, -16 * s); g.posa('uf%d' % s, ovoide(p, (2.9, 2.2, 1.2), B), '#17131f', w=1.3, res=0.12); g.posa('ul%d' % s, ovoide(p + B @ A(0, -0.1, 0.7), (2.1, 1.4, 0.8), B), '#8fdcff', w=0.7, res=0.09, emet=1, ombra=0); g.posa('un%d' % s, ovoide(p + B @ A(0, -0.2, 1.4), (0.55, 1.1, 0.3), B), '#0a1524', w=0, emet=1, res=0.06); g.posa('ce%d' % s, caixa(p + B @ A(0, 1.9, 0.9), (3.0, 0.8, 1.1), 0.4, B), '#6d7180', w=1.2, res=0.12, brill=0.4, pell=rovell(12 + s))
    g.glow(X(0, 4, 8), 12, '#2f8cff', 0.42)

def fes(v):
    g = fig(U=36 if v == 'corb' else 38, gir=-8, cap=8); (cap_corb if v == 'corb' else guard)(g); return g
NOMS = {'ic_corb': 'corb', 'ic_guardiola': 'guardiola'}
