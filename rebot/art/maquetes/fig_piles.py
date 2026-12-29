# Els munts de monedes de la botiga (0.088): com més gros el lot, més gros el munt. Cada un es reconeix per on va a parar: solts, crescuts d'una pedra, dins
# d'un sac, dins d'un elm, dins d'un taüt. Els granats creixen damunt d'una calavera; les torxes van soles, en feix i en un braser, i les claus, penjades d'una anella.
from heroi import *
from fig_icones import *
from fig_icones2 import xispes
from fig_monedes import tallada, pedra_, GR, SA
from fig_icones27 import gema, llenya, VE, VE2, OS_, OS2
Z_, X_, Y_ = (0, 0, 1), (1, 0, 0), (0, 1, 0)

def punxa(g, nom, p, d, l, r, cols, s=1, w=1.4):   # un cristall dret, amb les arestes vives, com els de les monedes
    R = np.random.default_rng(s); n = 6; a = (np.arange(n) + R.uniform(-0.18, 0.18, n)) / n * 2 * np.pi; h = l * (0.60 + R.uniform(-0.10, 0.10, n))
    P = [(np.sin(t) * r * 0.74, 0, np.cos(t) * r * 0.74) for t in a] + [(np.sin(t) * r, y, np.cos(t) * r) for t, y in zip(a, h)] + [(0.22 * r * np.sin(a[1]), l, 0.22 * r * np.cos(a[1]))]
    tallada(g, nom, P, np.asarray(p, float), base(d, g.R.T @ A(0, 0, 1)), *cols, w=w, s=s)
def roca(g, nom, c, r, s=4): g.posa(nom, cares(rugos(ovoide(c, r), 0.25, 1.8, s), 2.2, 0.4, s), '#5a5866', w=1.45, res=0.17, pell=taques('#6a6878', '#2f2d3a', 2.4, 0.32, s))

def tres(g, cols, L):
    q = lambda x, y, z=0.0: g.R.T @ A(x, y, z)
    for i, (x, y, z, k, gz, ll) in enumerate(L): gema(g, 'g%d' % i, q(x, y, z), g.R.T, k, cols, gz, 3 + 2 * i, ll, 1.5 if k > 0.6 else 1.25)
def drusa(g, cols, llum, L, crani_=False):
    q = lambda x, y, z=0.0: g.R.T @ A(x, y, z)
    if crani_:
        s, C = crani(g, 'cr', q(-0.6, -5.4, 3.4), g.R.T @ rot(Y_, -10) @ rot(Z_, 6), 1.42, '#d3c7ac', w=1.45, barra=False, dents=6, ull=cols[2], fons='#22040a', pell=taques('#d9cdb2', '#8f7f64', 2.2, 0.28, 4))
        for i, x in enumerate((-1, 1)): g.glow(q(-0.6 + 2.2 * x, -5.4, 9), 3.4, cols[2], 0.5)
    else: roca(g, 'r0', q(0, -10.4, 0), (10.6, 3.4, 6.4), 4); roca(g, 'r1', q(-7.6, -11.6, 4.0), (4.4, 2.4, 3.6), 6); roca(g, 'r2', q(7.0, -11.8, 4.6), (3.8, 2.0, 3.2), 8)
    for i, (x, y, z, gz, l, r) in enumerate(L): punxa(g, 'p%d' % i, q(x, y, z), g.R.T @ rot(Z_, gz) @ A(0, 1, 0.12), l, r, cols, 3 + i, 1.5 if r > 2.4 else 1.25)
    g.glow(q(0, -1, 5), 15, llum, 0.26)
def munt(g, X, T, cols, L):   # el que sobresurt d'un recipient
    for i, (x, y, z, k, gz, ll) in enumerate(L): gema(g, 'm%d' % i, X(x, y, z), g.R.T, k, cols, gz, 4 + i, ll, 1.25)

def sac(g):
    T = g.R.T @ rot(Z_, 5); X = lambda x, y, z=0.0: g.R.T @ A(-1.2, -2.0, 0) + T @ A(x, y, z); pe = taques('#7a5a40', '#3a281d', 3.0, 0.34, 4)
    s = U(ovoide(X(0, -5.2, 0), (10.2, 6.6, 7.6), T), con(X(0, -3.0, 0), X(0.4, 5.0, 0), 8.2, 5.0), k=3.0)
    g.posa('sa', rugos(s, 0.30, 2.2, 5), '#7a5a40', w=1.7, res=0.18, pell=pe)
    for i, (a, b) in enumerate((((-3.4, 3.6), (-6.6, -4.6)), ((0.2, 3.4), (-0.6, -3.8)), ((3.6, 3.6), (6.4, -3.6)))): g.raya([toca(s, X(a[0] + (b[0] - a[0]) * t + 0.5 * np.sin(t * 5), a[1] + (b[1] - a[1]) * t, 30), T @ A(0, 0, -1))[0] for t in np.linspace(0, 1, 12)], 0.6, marge=1.2)
    munt(g, X, T, SA, [(-4.2, 6.6, -1.2, 0.46, 26, 1.0), (3.8, 6.8, -1.6, 0.48, -30, 1.1), (0.0, 8.0, 0.4, 0.60, 4, 1.15)])
    g.posa('vo', rugos(torn([(4.2, 3.6), (6.0, 3.4), (7.0, 4.8), (6.6, 6.2), (5.4, 6.4), (4.6, 5.4)], X(0.3, 0), T), 0.35, 1.5, 6), '#8a6749', w=1.5, res=0.15, pell=taques('#8a6749', '#453022', 2.2, 0.32, 7))
    corda(g, 'co', [X(0.3 + 5.9 * np.sin(a), 2.8, 5.9 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 26)], 0.6, VE)
    cinta_vent(g, 'd1', [X(4.6, 2.8, 4.2), X(7.6, 1.4, 5.4), X(8.4, -1.6, 6.0), X(11.0, -3.4, 5.4)], 1.7, VE, VE2, s=3, ona=0.5, w=1.1)
    q = lambda x, y, z=0.0: g.R.T @ A(x, y, z)
    for i, (x, y, z, k, gz) in enumerate(((-10.2, -11.2, 7, 0.38, 30), (9.6, -11.6, 7, 0.42, -24), (5.0, -13.0, 9, 0.28, 60))): gema(g, 't%d' % i, q(x, y, z), g.R.T, k, SA, gz, 11 + i, 1.1, 1.2)
    g.glow(X(0, 6, 5), 10, '#2f8cff', 0.26)

def elm(g):         # un elm del revés, amb la visera penjant, ple fins a dalt
    T = g.R.T @ rot(Z_, -8); X = lambda x, y, z=0.0: g.R.T @ A(-0.6, -2.6, 0) + T @ A(x, y, z); fe = lambda s: taques('#8b92a6', '#343844', 2.4, 0.32, s, 0.12)
    s = torn([(0, -9.6), (4.2, -9.2), (7.6, -7.0), (9.4, -3.2), (9.8, 1.6), (9.9, 4.6), (8.4, 4.6), (8.2, 1.6), (0, 0.4)], X(0, 0), T)
    g.posa('el', rugos(s, 0.10, 2.4, 4), '#7a8092', w=1.7, res=0.17, brill=0.7, pell=fe(4)); g.posa('vo', aro(X(0, 4.6), 8.3, 10.5, 0.85, T), '#c39a4e', w=1.35, res=0.15, brill=0.7, pell=metall('#c79d50', '#6d4a28'))
    P = np.array([X(9.9 * np.sin(a) * np.cos(b) * 1.03, -9.6 * np.sin(b) * 1.02 + 0.6, 9.9 * np.cos(a) * np.cos(b) * 1.03) for a in (0.02,) for b in np.linspace(0.0, 1.35, 15)]); g.posa('cr', tubm(P, np.linspace(1.0, 0.7, 15), 9), '#c39a4e', w=1.1, res=0.12, brill=0.7, pell=metall('#c79d50', '#6d4a28', 5))
    for k in (-1, 1): g.posa('ul%d' % k, placa([(-2.6, 0.6), (2.6, 1.1), (2.4, -0.5), (-2.4, -0.9)][::1], 1.0, X(4.2 * k, -2.0, 8.6), T @ rot(Y_, 25 * k) @ rot(Z_, 5 * k), r=0.1), '#0c0b12', w=0.8, pla=1, res=0.1)
    for i, a in enumerate((-1.2, -0.75, 0.75, 1.2)): g.posa('re%d' % i, esfera(X(10.5 * np.sin(a), 4.6, 10.5 * np.cos(a)), 0.7), '#e2c27a', w=0.8, res=0.09, brill=0.8)
    munt(g, X, T, SA, [(-5.6, 6.4, -1.0, 0.52, 34, 1.0), (5.4, 6.6, -1.2, 0.54, -28, 1.05), (-2.2, 8.0, 2.6, 0.50, 10, 1.1), (2.8, 7.4, 3.4, 0.44, -48, 1.0), (0.8, 11.2, -0.6, 0.66, -6, 1.2)])
    q = lambda x, y, z=0.0: g.R.T @ A(x, y, z)
    for i, (x, y, z, k, gz) in enumerate(((-11.0, -11.6, 6, 0.40, 28), (10.6, -11.4, 6, 0.46, -20), (-6.4, -13.4, 9, 0.28, 70), (6.0, -13.2, 9, 0.30, -64))): gema(g, 't%d' % i, q(x, y, z), g.R.T, k, SA, gz, 11 + i, 1.1, 1.2)
    g.glow(X(0, 8, 5), 13, '#2f8cff', 0.3)

def taut(g):        # un taüt obert, dret contra la fosca, que vessa
    T = g.R.T @ rot(Z_, 7) @ rot(X_, -6); X = lambda x, y, z=0.0: g.R.T @ A(0.6, 0.4, 0) + T @ A(x, y, z); F = [(-3.6, 12.6), (3.6, 12.6), (7.2, 6.4), (4.2, -12.6), (-4.2, -12.6), (-7.2, 6.4)][::-1]; k = 0.80
    cos = treu(placa(F, 3.4, X(0, 0, 0), T, r=0.2), placa([(x * k, y * 0.88) for x, y in F], 3.4, X(0, 0, 1.6), T, r=0.1)); g.posa('ta', rugos(cos, 0.1, 2.2, 4), '#6b4432', w=1.65, res=0.18, pell=taques('#6b4432', '#2f1c17', 1.8, 0.3, 4, 0.12, (0.6, 4.0, 1)))
    g.posa('fo', placa([(x * 0.84, y * 0.9) for x, y in F], 0.3, X(0, 0, -1.4), T, r=0.1), '#0c0f22', w=0.6, res=0.18, pla=1)
    # la tapa, corredissa, repenjada al costat
    D = T @ rot(Z_, 20); o = X(-9.4, -1.6, -3.6); g.posa('tp', rugos(placa([(x * 1.02, y * 1.0) for x, y in F], 0.8, o, D, r=0.2), 0.1, 2.2, 6), '#7a4f3a', w=1.6, res=0.18, pell=taques('#7a4f3a', '#38221b', 1.8, 0.3, 6, 0.12, (0.6, 4.0, 1)))
    for i, y in enumerate((8.6, -8.4)): g.posa('fe%d' % i, caixa(X(0, y, 3.5), ((4.9, 4.7)[i], 0.8, 0.35), 0.12, T), '#6d7180', w=1.15, res=0.13, brill=0.5, pell=taques('#7d8294', '#343844', 1.8, 0.3, 3 + i))
    munt(g, X, T, SA, [(-2.6, 3.4, 1.4, 0.46, 24, 1.1), (2.6, 4.4, 1.2, 0.44, -26, 1.1), (0.0, 0.4, 2.6, 0.56, 4, 1.1), (-3.0, -3.4, 2.8, 0.46, 40, 1.0), (3.0, -2.8, 3.0, 0.48, -34, 1.0), (0.2, -6.0, 4.0, 0.56, -10, 1.0), (-2.6, -9.0, 5.0, 0.46, 30, 1.0), (3.2, -8.8, 5.0, 0.46, -44, 1.0)])
    q = lambda x, y, z=0.0: g.R.T @ A(x, y, z)
    for i, (x, y, z, k_, gz) in enumerate(((-6.0, -12.6, 8, 0.46, 30), (7.6, -12.2, 7, 0.52, -18), (0.8, -13.6, 10, 0.42, 66), (12.0, -12.8, 5, 0.32, 40), (-11.2, -13.2, 7, 0.32, -30))): gema(g, 't%d' % i, q(x, y, z), g.R.T, k_, SA, gz, 15 + i, 1.05, 1.2)
    g.glow(X(0, 0, 8), 16, '#2f8cff', 0.3)

def torxes(g, L, lligat=False):
    from fig_monedes import FUS, FUS2, PELL, PELL2, ACR, ACR2
    q = lambda x, y, z=0.0: g.R.T @ A(x, y, z); fe = dict(brill=0.35, pell=taques(ACR2, '#33394a', 1.6, 0.3, 4, 0.12))
    for i, (x, y, z, gz, k) in enumerate(L):
        R = g.R.T @ rot(Z_, gz); c = q(x, y, z); h = lambda a, b, d=0.0: c + R @ (A(a, b, d) * k); pr = lambda P: [(r * k, u * k) for r, u in P]
        g.posa('ma%d' % i, rugos(con(h(0, -11.0), h(0, 3.4), 1.7 * k, 2.1 * k), 0.14, 1.3, 4 + i), FUS, w=1.4, res=0.13, pell=taques(FUS, FUS2, 1.4, 0.2, 5 + i, 0.14, (3.0, 0.5, 3.0)))
        g.posa('ce%d' % i, torn(pr([(0, -0.5), (2.8, -0.5), (3.1, 0.2), (4.4, 2.0), (4.9, 3.4), (0, 3.0)]), h(0, 2.4), R), ACR2, w=1.35, res=0.13, **fe)
        for j in range(5): a = j * 2 * np.pi / 5 + 0.5; g.posa('pu%d%d' % (i, j), con(h(4.4 * np.sin(a), 5.0, 4.4 * np.cos(a)), h(4.9 * np.sin(a), 8.2, 4.9 * np.cos(a)), 0.7 * k, 0.12 * k), ACR, w=0.9, res=0.1, **fe)
        flama3(g, 'fl%d' % i, h(0, 5.0) - g.R.T @ A(0, 0, 1.0), 12.5 * k, ['#e0480e', '#ffa02e', '#ffeaa0'], 1.55 * k, -0.02 * gz * 0.3); g.glow(h(0, 9.5), 10 * k, '#ff8a2a', 0.34); g.fanal(h(0, 8.5, 4), '#ff8a2a', 0.8, 12)

def clauet(g, nom, c, R, k, s=4):   # una clau com la de les monedes, penjada de l'ull; k: mida
    from fig_monedes import LLA, LLA2, LLF
    h = lambda x, y, z=0.0: c + R @ (A(x, y - 9.4, z) * k); pr = lambda P: [(r * k, u * k) for r, u in P]; m = dict(brill=0.5, pell=taques(LLA, LLA2, 1.7, 0.3, s, 0.10))
    for i, (x, y, r) in enumerate(((0, 11.0, 2.7), (-3.4, 6.7, 2.7), (3.4, 6.7, 2.7))): g.posa('%san%d' % (nom, i), anella(h(x, y), r * k, 1.0 * k, R[:, 2]), LLA, w=1.15, res=0.11, **m)
    g.posa(nom + 'co', torn(pr([(0, -1.3), (2.0, -1.2), (2.5, -0.3), (1.9, 0.7), (1.2, 1.5), (0, 1.8)]), h(0, 3.7), R), LLA, w=1.0, res=0.1, **m); g.posa(nom + 'ge', ovoide(h(0, 7.7, 0.9), (1.2 * k, 1.55 * k, 0.9 * k), R), LLF, w=0.8, res=0.08, brill=1.0, emet=0.85)
    g.posa(nom + 'ca', con(h(0, 3.2), h(0, -12.6), 1.3 * k, 1.16 * k), LLA, w=1.15, res=0.1, **m); g.posa(nom + 'ar', torn(pr([(0, -0.6), (1.75, -0.5), (1.95, 0), (1.75, 0.5), (0, 0.6)]), h(0, 0.6), R), LLA, w=0.85, res=0.09, **m)
    pal = pr([(0.4, 0), (6.4, 0), (6.4, 2.0), (4.5, 2.0), (4.5, 3.0), (6.0, 3.0), (6.0, 5.6), (0.4, 5.6)]); g.posa(nom + 'de', placa(pal, 0.95 * k, h(0, -12.2), R, r=0.12 * k), LLA, w=1.15, res=0.1, **m); g.glow(h(0, 7.7, 2), 3.2 * k, LLF, 0.36)
def claus(g, L, r, c):   # una anella de ferro amb el seu manat de claus. L: (angle de l'anella, gir, profunditat, mida)
    T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); fe = dict(brill=0.4, pell=taques('#6a7186', '#262a36', 1.8, 0.32, 4, 0.12)); o = q(*c)
    for i, (a, gz, z, k) in enumerate(L):
        t = np.radians(a); clauet(g, 'k%d' % i, o + T @ A(np.sin(t) * r, -np.cos(t) * r, z), T @ rot(Z_, gz), k, 4 + i)
    g.posa('an', anella(o, r, 0.95, T @ rot(Y_, 14) @ A(0, 0, 1)), '#5a6072', w=1.45, res=0.13, **fe); g.posa('pi', esfera(o + T @ A(0, r, 0), 1.5), '#6a7186', w=1.1, res=0.11, **fe)
    g.posa('nu', torn([(0.9, -0.9), (1.9, -0.7), (2.1, 0), (1.9, 0.7), (0.9, 0.9)], o + T @ A(-0.72 * r, 0.7 * r, 0.4), T @ rot(Z_, 46)), VE, w=0.95, res=0.1)
    cinta_vent(g, 'd1', [o + T @ A(-0.8 * r, 0.66 * r, 1.4), o + T @ A(-1.3 * r, 0.2 * r, 2.0), o + T @ A(-1.3 * r, -0.5 * r, 1.6), o + T @ A(-1.75 * r, -1.0 * r, 1.0)], 1.7, VE, VE2, s=3, ona=0.5, w=1.05)

def fes(v):
    g = fig(U=(42 if v in ('saf6', 'cla3') else 36), gir=-12, cap=9 if v[:3] != 'tor' else 6); q = lambda x, y, z=0.0: g.R.T @ A(x, y, z)
    if v == 'saf2': tres(g, SA, [(-4.4, 1.4, 0, 0.84, 16, 1.15), (6.8, -3.4, 2, 0.60, -24, 1.1), (-5.8, -10.0, 5, 0.38, 58, 1.0), (4.0, 8.8, -2, 0.40, -38, 1.0)])
    elif v == 'gra2': tres(g, GR, [(-3.6, 2.2, 0, 0.86, 8, 1.0), (7.0, -4.6, 2, 0.60, -30, 1.0), (-6.6, -9.8, 5, 0.42, 40, 1.0)])
    elif v == 'saf3': drusa(g, SA, '#2f8cff', [(0.6, -9.6, 0, -3, 23.0, 3.9), (-5.4, -9.8, 1.6, 20, 15.0, 3.0), (6.4, -9.6, 1.4, -22, 16.0, 3.1), (-9.4, -10.4, 3.4, 40, 9.0, 2.1), (10.2, -10.4, 3.2, -44, 9.4, 2.1), (2.8, -10.6, 5.0, -10, 9.0, 2.2), (-2.4, -11.0, 5.4, 12, 7.4, 1.9)])
    elif v == 'gra3': drusa(g, GR, '#ff2f4a', [(-1.4, -9.6, 0, 6, 20.0, 4.6), (6.0, -9.6, 1.0, -24, 16.0, 3.7), (-7.4, -10.0, 2.0, 34, 11.5, 2.9), (3.0, -10.8, 5.0, -8, 9.4, 2.6), (10.6, -10.8, 3.6, -50, 8.4, 2.0)])
    elif v == 'gra4': drusa(g, GR, '#ff2f4a', [(-0.4, -1.4, -1.0, 2, 17.0, 3.9), (-5.2, -1.8, -0.4, 24, 14.0, 3.2), (4.8, -1.6, -0.4, -24, 14.6, 3.3), (-8.8, -4.8, 0.0, 50, 11.0, 2.5), (8.4, -4.8, 0.0, -52, 11.4, 2.5), (-9.8, -12.4, 4.0, 40, 7.0, 2.0), (9.6, -12.6, 4.0, -34, 7.6, 2.1)], True); roca(g, 'r0', q(0, -13.2, -1.0), (11.4, 2.0, 5.0), 4)
    elif v == 'saf4': sac(g)
    elif v == 'saf5': elm(g)
    elif v == 'saf6': taut(g)
    elif v == 'cla2': claus(g, [(-34, -30, -1.6, 0.74), (36, 30, -0.6, 0.74), (2, 2, 1.6, 0.86)], 5.4, (0.6, 7.6, 0))
    elif v == 'cla3': claus(g, [(-78, -66, -3.4, 0.62), (80, 66, -3.2, 0.62), (-50, -40, -1.4, 0.68), (52, 40, -1.0, 0.68), (-18, -14, 1.2, 0.74), (22, 14, 2.6, 0.76)], 6.6, (0, 6.0, 0))
    elif v == 'tor2': torxes(g, [(-3.4, -3.4, -3.0, 26, 0.86), (3.4, -3.4, -2.4, -26, 0.86), (0, -2.0, 1.6, 0, 0.94)]); corda(g, 'co', [q(4.6 * np.sin(a), -6.4 + 0.4 * np.sin(2 * a), 0.4 + 5.0 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 26)], 0.75, VE); cinta_vent(g, 'd1', [q(2.8, -6.4, 5.4), q(5.4, -8.0, 6.0), q(5.8, -11.0, 5.8), q(8.4, -12.6, 5.2)], 1.8, VE, VE2, s=3, ona=0.5, w=1.1)
    elif v == 'tor3':   # un braser de ferro amb un manat de torxes
        torxes(g, [(-7.0, 1.2, -4.0, 30, 0.66), (7.0, 1.2, -4.0, -30, 0.66), (-3.2, 3.0, -1.6, 13, 0.72), (3.4, 3.0, -1.4, -13, 0.72), (0, 4.6, 1.0, 0, 0.76)]); T = g.R.T; X = lambda x, y, z=0.0: q(0, -6.4, 0) + T @ A(x, y, z); fe = lambda s: taques('#6a7186', '#262a36', 2.2, 0.32, s, 0.12)
        g.posa('br', rugos(torn([(0, -5.6), (5.0, -5.4), (7.8, -2.6), (9.0, 1.8), (9.2, 3.4), (7.8, 3.4), (0, 2.0)], X(0, 0), T), 0.12, 2.2, 4), '#5a6072', w=1.65, res=0.17, brill=0.5, pell=fe(4)); g.posa('vo', aro(X(0, 3.2), 7.8, 10.0, 0.95, T), '#6a7186', w=1.35, res=0.15, brill=0.55, pell=fe(6))
        for i, a in enumerate((-1.15, -0.6, 0, 0.6, 1.15)): g.posa('re%d' % i, esfera(X(10.0 * np.sin(a), 3.2, 10.0 * np.cos(a)), 0.72), '#c39a4e', w=0.8, res=0.09, brill=0.7)
        for i, x in enumerate((-1, 1)): g.posa('po%d' % i, con(X(5.6 * x, -4.4, 3.0), X(8.0 * x, -8.8, 4.0), 1.4, 0.8), '#464c5c', w=1.25, res=0.13, pell=fe(8 + i))
        cinta_vent(g, 'd1', [X(-4.6, 3.2, 9.4), X(-5.2, 0.6, 10.4), X(-4.4, -2.6, 10.0), X(-6.0, -6.0, 9.6)], 2.4, VE, VE2, s=3, ona=0.5, w=1.15)
    return g

NOMS = {'ic_saf2': 'saf2', 'ic_saf3': 'saf3', 'ic_saf4': 'saf4', 'ic_saf5': 'saf5', 'ic_saf6': 'saf6', 'ic_gra2': 'gra2', 'ic_gra3': 'gra3', 'ic_gra4': 'gra4', 'ic_tor2': 'tor2', 'ic_tor3': 'tor3', 'ic_cla2': 'cla2', 'ic_cla3': 'cla3'}
