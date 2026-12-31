# La guardiola: un porquet de ceràmica corrent, com el que hi ha a sobre de qualsevol lleixa. En gran, petit i posat a sobre del seu plafó, i en icona.
# És de terrissa envernissada, amb quatre potes curtes, el morro rodó, la cua cargolada i la ranura al llom, per on li entren els safirs.
from fig_corb import *
from fig_icones28 import fig

ROSA, OMBRA_ = '#bd7177', '#8a4a56'
vernis = lambda s=3, a=0.1: taques(ROSA, OMBRA_, 9.0, a, s, 0.05)

def porquet(g, c, T, k=1.0, w=1.6):
    """Mira cap a +Z. c: el centre del cos."""
    X = lambda x, y, z=0.0: c + T @ (A(x, y, z) * k); r = lambda *v: tuple(x * k for x in v); d = lambda *v: T @ A(*v)
    # el cos i el cap, d'una sola peça, amb la ranura al llom
    cos = U(ovoide(X(0, 0, -1.6), r(12.6, 11.6, 13.4), T), ovoide(X(0, 1.2, 8.6), r(9.2, 8.8, 6.4), T), k=4.2 * k)
    buit = caixa(X(0, 12.0, -2.2), r(1.3, 4.6, 6.4), 0.3 * k, T)
    g.posa('co', treu(cos, buit, k=0.3 * k), ROSA, w=w, res=0.2 * k, brill=0.42, rev='#24121c', pell=vernis(5))
    # el morro, amb els dos forats
    g.posa('mo', con(X(0, 0.6, 9.6), X(0, 0.6, 12.4), 4.6 * k, 4.2 * k), '#bd7177', w=w * 0.75, res=0.16 * k, brill=0.34, pell=vernis(7)); g.posa('mp', ovoide(X(0, 0.6, 16.4), r(5.0, 4.4, 1.7), T), '#cf9292', w=w * 0.75, res=0.14 * k, brill=0.34, pell=taques('#cf9494', '#a8666f', 6.0, 0.1, 9, 0.06))
    for s in (-1, 1): g.posa('na%d' % s, ovoide(X(1.65 * s, 0.6, 17.9), r(0.8, 1.35, 0.55), T), '#3a1722', w=0.5, res=0.09, pla=0.8)
    # la boca, una ratlla i prou
    b = [toca(cos, X(x, y, 40), d(0, 0, -1))[0] + d(0, 0, 0.1) for x, y in ((-5.6, -4.0), (-4.0, -5.4), (-1.6, -6.2), (1.6, -6.2), (4.0, -5.4), (5.6, -4.0))]; g.raya(b, 0.6 * k, marge=2.0)
    # els ulls, dos punts negres pintats
    for s in (-1, 1):
        p, n = toca(cos, X(4.9 * s, 4.7, 40), d(0, 0, -1)); B = base(d(0, 1, 0), n)
        g.posa('ul%d' % s, ovoide(p - n * 0.3 * k, r(1.15, 1.45, 0.75), B), '#170d16', w=0.7, res=0.08, brill=0.4, pla=0.5)
        if s > 0: g.posa('ub%d' % s, ovoide(p + B @ A(-0.36, 0.5, 0.42) * k, r(0.32, 0.36, 0.22), B), '#f3e9e4', w=0, res=0.06, emet=1, ombra=0)
    # les orelles, doblegades cap endavant
    F = [(0.0, 7.4), (1.5, 6.0), (2.8, 3.6), (3.3, 1.0), (2.7, -1.6), (-2.7, -1.6), (-3.3, 1.0), (-2.8, 3.6), (-1.5, 6.0)]; esc = lambda q: [(x * k * q, y * k * q) for x, y in F]
    for s in (-1, 1):
        o = X(6.0 * s, 8.2, 9.2); D = T @ rot(Z_, -30 * s) @ rot(Y_, 16 * s) @ rot(X_, 4); g.posa('or%d' % s, placa(esc(1.0), 0.95 * k, o, D, r=0.45 * k, bisell=0.4 * k), '#ad666d', w=w * 0.8, res=0.14 * k, brill=0.55, pell=vernis(20 + s)); g.posa('oi%d' % s, placa(esc(0.6), 0.5 * k, o + D @ A(0, 0.7, 0.85) * k, D, r=0.2 * k), '#7c3f4c', w=0.6, res=0.13 * k, pla=0.4)
    # les potes, curtes i rodones
    for i, (x, z) in enumerate(((-6.2, 6.0), (6.2, 6.0), (-6.2, -8.6), (6.2, -8.6))): g.posa('po%d' % i, con(X(x, -7.0, z), X(x * 1.04, -12.4, z), 3.7 * k, 3.1 * k), '#b06a70', w=w * 0.85, res=0.17 * k, brill=0.34, pell=vernis(30 + i))
    # la cua
    P = [X(2.4 * np.sin(a), 5.0 + 2.4 * np.cos(a), -14.6 - 0.5 * a) for a in np.linspace(0, 8.6, 34)]; g.posa('cu', tubm(np.array(P), np.linspace(1.05, 0.55, 34) * k, 9), '#ad666d', w=1.0, res=0.12, brill=0.5, pell=vernis(40))
    return X, cos

def gran():
    g = Figura(gir=0, cap=0, U=50, y0=20, alt=50, px=14); T = g.R.T @ rot(X_, 22) @ rot(Y_, -52); X, cos = porquet(g, g.R.T @ A(0.6, -2.0, 0), T, 1.0, 1.7)
    gema(g, 'ge', X(0, 13.6, -3.2), g.R.T, 0.40, SA, 12, 21, 1.1, 1.4); g.glow(X(0, 13.6, -3.4), 7, '#3f9cff', 0.3)
    return g

def petit():
    g = fig(U=39, gir=0, cap=0); T = g.R.T @ rot(X_, 22) @ rot(Y_, -50); X, cos = porquet(g, g.R.T @ A(0.6, -2.4, 0), T, 0.88, 1.9)
    gema(g, 'ge', X(0, 13.8, -3.2), g.R.T, 0.42, SA, 12, 21, 1.1, 1.5)
    return g

def fes(v): return gran() if v == 'gran' else petit()
NOMS = {'ret_guardiola': 'gran', 'ic_guardiola': 'petit'}
