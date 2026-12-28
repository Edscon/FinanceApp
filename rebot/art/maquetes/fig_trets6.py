# El que els herois poc comuns de la 0.081 treuen al camp amb el seu tret: la fossa del Nigromant i la mà que en surt, la destral del Botxí,
# el gripau i l'ampolla de la Bruixa, la marca de la pesta del Metge i el titella que camina. Van al full del seu heroi.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)

def ma_():
    """Una mà d'os que surt de terra i esgarrapa l'aire: el joc en posa unes quantes dins de la fossa."""
    R = H('nigromant'); g = Figura(gir=0, cap=0, U=34, y0=33, alt=40); os(g, 'ra', A(-1.5, -2.0, 0), A(-1.7, 9.6, 0.2), 1.25, R.OS, w=1.15, cap=1.35); os(g, 're', A(1.6, -2.0, -0.6), A(1.5, 9.4, -0.4), 1.05, R.OS, w=1.1, cap=1.35)
    c = A(0, 13.2, 0.6); g.posa('pal', cares(rugos(U(ovoide(c, (3.5, 3.0, 1.7), rot((0, 0, 1), 6)), k=0.3), 0.2, 1.2, 3), 2.0, 0.3, 4), R.OS, w=1.2, res=0.1, pell=R.osp)
    for i, (x, y, a, L, b) in enumerate(((-3.0, 14.6, 24, (4.4, 3.4, 2.8), -40), (-1.0, 15.8, 6, (4.8, 3.8, 3.0), -28), (1.2, 15.6, -10, (4.6, 3.6, 3.0), 30), (3.0, 14.0, -30, (4.0, 3.2, 2.6), 46), (3.6, 11.4, -72, (3.6, 2.8, 0), 60))):
        p = A(x, y, 1.0); an = a
        for j, l in enumerate(L):
            if not l: break
            d = A(-np.sin(np.radians(an)), np.cos(np.radians(an)), 0.30 + 0.25 * j); d /= np.linalg.norm(d); e = p + d * l; ultim = j == len(L) - 1 or not L[j + 1]
            if ultim: g.posa('un%d' % i, con(e - d * l * 0.95, e + d * 1.4, 0.72, 0.05), '#3a3f38', w=0.95, brill=0.5, res=0.08)
            else: os(g, 'di%d%d' % (i, j), p, e, 0.62 - 0.08 * j, R.OS, w=0.95, cap=1.5, res=0.1)
            p = e; an += b
    g.posa('te', cares(rugos(U(*[ovoide(A(x, 0.2, 1.6 + 0.3 * abs(x)), (2.3, 1.8, 2.0)) for x in (-4.4, -1.5, 1.8, 4.6)], k=0.4), 0.3, 1.4, 3), 2.6, 0.4, 5), '#3a3a38', w=1.15, res=0.15, pell=taques('#4a4c46', '#1a1e1c', 2, 0.2, 4)); g.glow(A(0, 3, 4), 8, R.LL, 0.55); g.fanal(A(0, 1, 7), R.LL, 0.7, 12); return g

def fossa():
    """La fossa oberta, vista de dalt: la terra girada a la vora, la llosa que s'ha tombat i, a dins, el foc verd que no escalfa."""
    R = H('nigromant'); g = Figura(gir=0, cap=44, U=92, y0=46, alt=78); q = np.random.default_rng(5); a_, b_ = '#4a463f', '#1c1e1c'
    foc = lambda V, N: (lambda r: hexa('#eaffdc') + (hexa('#4fd84a') - hexa('#eaffdc')) * st(0.10, 0.45, r)[:, None] + (hexa('#0d2a18') - hexa('#4fd84a')) * st(0.42, 0.98, r)[:, None])(np.hypot(V[:, 0] / 27, V[:, 2] / 20) + 0.10 * soroll3(V * 0.22, 4))
    g.posa('fon', placa([(26.5 * np.cos(t) * (1 + 0.05 * np.sin(5 * t)), 19.5 * np.sin(t) * (1 + 0.06 * np.sin(4 * t + 1))) for t in np.linspace(0, 2 * np.pi, 48, endpoint=False)], 0.4, A(0, -3.4, 0), rot((1, 0, 0), 90), r=0.1, suau=True), '#1f6a2c', w=0, emet=0.95, ombra=0, res=0.3, pell=foc)
    for i in range(23):
        t = 2 * np.pi * i / 23 + q.uniform(-0.08, 0.08); r = q.uniform(3.0, 5.0); p = A(29.0 * np.cos(t), -0.4 + 0.5 * r * (0.5 if np.sin(t) > 0 else 0.9), 21.5 * np.sin(t)); g.posa('ro%d' % i, cares(rugos(ovoide(p, (r * 1.25, r * 0.85, r), rot((0, 1, 0), q.uniform(-40, 40))), 0.3, 2.4, i), 4, 0.6, i), a_, w=1.05, res=0.22, pell=taques('#58524a', b_, 3, 0.22, i, 0.2))
    for i in range(11): t = q.uniform(0, 6.28); g.posa('pd%d' % i, cares(ovoide(A(36 * np.cos(t), -1.0, 26 * np.sin(t)), A(1.5, 1.1, 1.3) * q.uniform(0.6, 1.2)), 1.2, 0.3, i), a_, w=0.8, res=0.15, pell=taques('#58524a', b_, 2, 0.22, i))
    T = rot((0, 1, 0), -12) @ rot((0, 0, 1), -11) @ rot((1, 0, 0), -14); c = A(-3.0, 9.0, -25.5); P = [(-7.2, -10), (7.2, -10), (7.4, 4), (6.2, 8.6), (3.4, 11.4), (0, 12.4), (-3.4, 11.4), (-6.2, 8.6), (-7.4, 4)]
    g.posa('llo', cares(rugos(placa(P, 3.2, c, T, r=0.7), 0.25, 3, 4), 8, 0.4, 3), '#6c7068', w=1.2, res=0.2, pell=taques('#7a7f74', '#33383a', 4, 0.2, 5, 0.2)); K = lambda x, y: c + T @ A(x, y, 3.4); g.posa('esq', cinta(np.array([K(*p) for p in ((-6.6, 1.0), (-3.4, 0.0), (-2.0, -3.0), (1.4, -3.6), (3.0, -7.0))]), np.array([0.1, 0.5, 0.45, 0.4, 0.1]), np.array([T[:, 2]] * 5), 0.2), '#15191a', w=0, pla=1, ombra=0)
    crani(g, 'cr', c + T @ A(0.2, 5.0, 3.0), T, 0.62, '#8f948a', w=0.8, dents=4, ull='#1a201e', fons='#1a201e', pell=taques('#979c90', '#50564e', 1.6, 0.2, 6)); g.glow(A(0, 0, 0), 24, R.LL, 0.30); g.fanal(A(0, 6, 0), R.LL, 1.0, 34); return g

def destral():
    """La destral sola: cau de tall, i es queda clavada."""
    R = H('botxi'); g = Figura(gir=0, cap=0, U=66, y0=48, alt=56); d = A(-0.80, -0.60, 0.0); R.destral(g, A(2.0, 24.0, 0), d, (0, 0, -1), 17.0, 15.0, 1.0, 1.35); return g

def gripau(g, o, T, k=1.0, lw=1.0):
    """El que en queda, d'un enemic: un gripau rabassut, ofès, i amb els ulls encara encesos de malefici."""
    R = H('bruixa'); X = lambda *v: o + T @ (A(*v) * k); R_ = lambda *r: A(*r) * k; L = lambda V: (V - o) @ T / k; pa = lambda V, N: st(0.1, 0.5, (N @ T)[:, 2] - 0.55 * (N @ T)[:, 1] - 0.15) * st(8.2, 6.4, L(V)[:, 1]); P_ = lambda s, c=0.0: R.gripau(s, c)
    cos = U(ovoide(X(0, 5.6, -1.6), R_(6.8, 5.2, 6.4), T @ rot((1, 0, 0), -22)), ovoide(X(0, 8.2, 2.6), R_(5.8, 3.9, 4.6), T), k=1.6 * k); g.posa('cos', rugos(cos, 0.14 * k, 1.4 * k, 3), R.PELL, w=1.25 * lw, res=0.13 * k, brill=0.25, pell=R.gripau(3, 0.1, pa))
    for x in (-1, 1):
        g.posa('cu%d' % x, U(ovoide(X(5.6 * x, 3.6, -2.4), R_(2.6, 3.4, 4.2), T @ rot((0, 0, 1), -16 * x)), con(X(5.8 * x, 1.2, -1.0), X(7.0 * x, 0.8, 3.2), 1.3 * k, 1.0 * k), k=0.8 * k), R.PELL, w=1.1 * lw, res=0.12 * k, pell=P_(5 + x)); [g.posa('dp%d%d' % (x, i), con(X(7.0 * x, 0.8, 3.0), X((5.6 + 1.9 * i) * x, 0.4, 5.6 - 0.5 * i), 0.8 * k, 0.45 * k), R.PELL, w=0.9 * lw, res=0.1 * k, pell=P_(6)) for i in range(3)]
        g.posa('br%d' % x, tubm(corba([X(4.0 * x, 5.0, 3.6), X(5.0 * x, 2.6, 5.6), X(4.0 * x, 0.6, 6.4)], pas=7), np.linspace(1.35, 0.95, 15) * k, 10), R.PELL, w=1.05 * lw, pell=P_(7)); [g.posa('dm%d%d' % (x, i), con(X(4.0 * x, 0.7, 6.2), X((2.6 + 1.5 * i) * x, 0.4, 8.6 - 0.3 * abs(i - 1)), 0.72 * k, 0.4 * k), R.PELL, w=0.85 * lw, res=0.1 * k, pell=P_(8)) for i in range(3)]
        g.posa('ub%d' % x, ovoide(X(3.5 * x, 11.2, 2.8), R_(2.3, 2.3, 2.2), T), R.PELL, w=1.1 * lw, res=0.11 * k, pell=P_(9 + x, 0.2)); g.posa('ul%d' % x, esfera(X(3.7 * x, 11.3, 4.0), 1.6 * k), R.FO[1], w=0.7 * lw, emet=1, ombra=0, res=0.09 * k); g.posa('up%d' % x, ovoide(X(3.75 * x, 11.1, 5.5), R_(0.95, 0.42, 0.3), T @ rot((0, 0, 1), -10 * x)), '#1a0618', w=0, pla=1, res=0.06 * k); g.posa('pp%d' % x, ovoide(X(3.6 * x, 12.7, 3.8), R_(2.1, 0.8, 1.7), T @ rot((0, 0, 1), -20 * x)), R.PELL, w=0.95 * lw, res=0.1 * k, pell=P_(4)); g.glow(X(3.7 * x, 11.3, 6), 3.4 * k, R.LL, 0.6)
    g.raya([X(5.0 * np.sin(t), 7.2 - 0.9 * np.cos(2.2 * t), 2.6 + 4.7 * np.cos(t)) for t in np.linspace(-1.05, 1.05, 19)], 0.95 * lw, marge=1.2 * k); [g.raya([X(0.75 * x, 9.4, 7.0), X(1.05 * x, 9.0, 7.0)], 0.9 * lw, marge=0.8 * k) for x in (-1, 1)]
    for i, (x, y) in enumerate(((-3.2, 9.4), (2.4, 10.2), (4.6, 7.8), (-5.0, 6.4), (0.4, 10.8))): p, n = toca(cos, X(x, y, 12), T @ A(0, 0, -1)); g.posa('be%d' % i, ovoide(p, R_(0.55, 0.55, 0.4) * (0.8 + 0.12 * i), base((0, 1, 0), n)), R.PELL3, w=0.6 * lw, res=0.08 * k)
    g.glow(X(0, 6, 4), 9 * k, R.LL, 0.22); g.fanal(X(0, 13, 8), R.LL, 0.5, 11 * k)

def gripau_(): g = Figura(gir=-24, cap=10, U=32, y0=18, alt=23); gripau(g, A(0, 0, 0), np.eye(3)); return g

def ampolla(): R = H('bruixa'); g = Figura(gir=0, cap=0, U=30, y0=33, alt=40); R.flascó(g, A(0, 6.4, 0), rot((0, 0, 1), -16), 1.35, 0.9); return g

def pesta():
    """La marca de la pesta: un crani de rata que fumeja groc, damunt de qui la porta."""
    R = H('metge'); g = Figura(gir=0, cap=0, U=28, y0=27, alt=34); T = rot((0, 0, 1), -5); c = A(0, 6.0, 0)
    for i, P in enumerate((((-2.4, 9.0, -1), (-4.6, 12.0, -1), (-2.6, 15.0, -1), (-4.2, 19.0, -1)), ((1.6, 9.6, -1), (0.2, 13.0, -1), (3.0, 16.0, -1), (1.8, 21.0, -1)), ((4.0, 8.0, -1), (6.2, 10.6, -1), (5.0, 13.2, -1), (7.0, 16.0, -1)))): R.fum(g, 'fu%d' % i, [A(*p) for p in P], (2.0, 2.3, 1.7)[i], w=1.0)
    crani(g, 'cr', c, T, 1.12, '#efe6b8', w=1.25, barra=True, ull=R.LL, dents=4, pell=taques('#f4ecc0', '#a08c4a', 2, 0.2, 6), em=0.25); [g.posa('or%d' % s, ovoide(c + T @ A(4.4 * s, 5.0, -1.2), (2.0, 2.2, 0.8), T @ rot((0, 0, 1), -24 * s)), '#d8c888', w=1.05, res=0.1, pell=taques('#e4d69a', '#8a783c', 2, 0.2, 4)) for s in (-1, 1)]
    g.glow(c + A(0, 1, 6), 8, R.LL, 0.55); return g

def putxi(f):
    """El que s'aixeca amb els fils: l'actor petit, amb corona de paper, i el comandament que el fa ballar tot sol per l'aire."""
    R = H('titellaire'); g = Figura(gir=-22, cap=6, U=44, y0=45, alt=48); z = (1.6, -1.6)[f]; T = rot((0, 0, 1), (-5, 5)[f]); M = R.titella(g, A(0, 14.6 + 0.8 * f, 0), T, 1.75, z); X = rot((0, 0, 1), (9, -8)[f]) @ rot((0, 1, 0), 66); cr = R.creu(g, 'cr', A(0.4, 36.4 - 0.6 * f, 0), X, 1.35)
    for i, (a, b) in enumerate(((0, 4), (1, 0), (2, 1), (3, 2), (4, 3))): R.fil(g, 'fi%d' % i, cr[b], A(*M[a]), 0.0)
    g.glow(A(0, 16, 4), 10, R.LL, 0.22); return g

def fes(v): return dict(ma=ma_, fo=fossa, de=destral, gr=gripau_, am=ampolla, pe=pesta, t1=lambda: putxi(0), t2=lambda: putxi(1))[v]()
NOMS = {'nigromant_x1': 'ma', 'nigromant_x2': 'fo', 'botxi_x1': 'de', 'bruixa_x1': 'gr', 'bruixa_x2': 'am', 'metge_x1': 'pe', 'titellaire_x1': 't1', 'titellaire_x2': 't2'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
