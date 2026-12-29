# Icones (28): les de la masmorra dels safirs (0.089). L'espelma blava amb què s'hi entra, el feix i el canelobre dels lots i el fanal del botó de l'inici.
# La cera és d'os vell, amb regalims; el ferro, el dels carcellers, i el foc, el dels safirs.
from heroi import *
from fig_icones import *
from fig_icones2 import xispes
from fig_icones27 import gema, VE, VE2
from fig_monedes import SA
Z_, X_, Y_ = (0, 0, 1), (1, 0, 0), (0, 1, 0)
CE, CE2 = '#d9cfb8', '#8d8069'
FE_, FE2_ = '#6a7186', '#2b303e'
BLAUS = ['#1f6fe6', '#6fc4ff', '#f0fbff']
fef = lambda s=4, **o: {**dict(brill=0.45, pell=taques(FE_, FE2_, 1.8, 0.32, s, 0.12)), **o}

def ble(g, nom, p, h, inc=0.10):   # la flama d'una espelma: una llàgrima que s'inclina una mica, amb la punta partida
    B = g.R.T; F = [(-0.10, 0.0), (-0.30, 0.10), (-0.40, 0.30), (-0.33, 0.52), (-0.16, 0.70), (-0.14, 0.86), (-0.02 + inc, 1.12), (0.05 + inc * 0.6, 0.84), (0.19, 0.66), (0.34, 0.48), (0.39, 0.28), (0.29, 0.09), (0.10, 0.0)]
    for i, (c, s, dy) in enumerate(zip(BLAUS, (1, 0.68, 0.38), (0, 0.06, 0.12))): g.posa(nom + str(i), placa(np.array(F) * h * s * np.array([1.08, 1]), 0.12, np.asarray(p, float) + B @ A(0, dy * h, 0.2 * i), B, r=0.03, suau=True), c, w=0, emet=1, res=0.09, ombra=0)

def cera(g, nom, c, R, r, h, s=3, k=1.0, regalims=5, foc=1.0):
    """Una espelma gastada: c és el peu; R, cap on s'aixeca; r i h, el gruix i l'alçada. La cera s'ha fos més d'un costat."""
    q = lambda x, y, z=0.0: c + R @ A(x, y, z); rg = np.random.default_rng(s)
    m = U(con(q(0, 0), q(0, h), r * 1.06, r * 0.94), torn([(0, -0.35 * r), (r * 1.16, -0.2 * r), (r * 1.10, 0.28 * r), (0, 0.4 * r)], q(0, h), R), k=0.4 * k)
    for i in range(regalims):
        a = -1.25 + 2.5 * (i + rg.uniform(0.2, 0.8)) / regalims; l = rg.uniform(0.25, 0.74) * h; e = rg.uniform(0.22, 0.32) * r
        m = U(m, con(q(r * 1.06 * np.sin(a), h - 0.05 * r, r * 1.06 * np.cos(a)), q(r * 1.10 * np.sin(a), h - l, r * 1.10 * np.cos(a)), e, e * 1.35), k=0.13 * r)
    g.posa(nom, rugos(m, 0.10 * k, 1.8, s), CE, w=1.45 * min(1, 0.5 + 0.5 * k), res=0.13, brill=0.25, pell=taques(CE, CE2, 2.2 * k, 0.3, s))
    g.posa(nom + 'p', torn([(0, 0), (r * 0.72, 0), (r * 0.66, 0.12 * r), (0, 0.05 * r)], q(0, h + 0.27 * r), R), '#7fb8e8', w=0.6, res=0.12, emet=0.35)
    g.posa(nom + 'b', con(q(0, h + 0.1 * r), q(0.10 * r, h + 0.95 * r), 0.13 * r, 0.10 * r), '#1a1518', w=0.6, res=0.1)
    if foc: ble(g, nom + 'f', q(0.05 * r, h + 0.42 * r) + g.R.T @ A(0, 0, 1.0 * r), foc * r); g.glow(q(0, h + 1.9 * r, 1), 3.6 * foc * r ** 0.5, '#2f8cff', 0.42); g.fanal(q(0, h + 1.7 * r, r), '#5ab4ff', 0.9, 5.5 * r)

def espelma(g):
    """En un portaespelmes de ferro, amb l'ansa per agafar-lo de nit."""
    T = g.R.T @ rot(Z_, 5) @ rot(X_, 10); X = lambda x, y, z=0.0: g.R.T @ A(-1.4, -8.4, 0) + T @ A(x, y, z)
    g.posa('pl', rugos(torn([(0, -1.5), (6.2, -1.4), (9.4, 0.3), (10.6, 2.0), (9.7, 2.3), (8.4, 1.1), (0, 0.5)], X(0, 0), T), 0.10, 2.0, 3), FE_, w=1.65, res=0.16, **fef(3))
    g.posa('go', torn([(0, 0), (5.6, 0.2), (5.3, 2.6), (5.9, 3.2), (4.8, 3.3), (0, 2.8)], X(0, 0.4), T), FE_, w=1.3, res=0.14, **fef(5))
    g.posa('an', anella(X(12.4, 1.8, 1.6), 3.2, 1.0, T @ rot(Y_, 10) @ A(0, 0, 1)), FE_, w=1.4, res=0.12, **fef(6))
    cera(g, 'ce', X(0, 2.2), T, 4.1, 10.4, 4, 1.0, 6, 2.6)
    g.posa('gt', rugos(ovoide(X(-4.4, 2.0, 5.4), (2.4, 0.8, 1.7), T), 0.1, 1.6, 4), CE, w=1.0, res=0.12, pell=taques(CE, CE2, 2.0, 0.3, 5))

def feix(g):
    """Tres espelmes lligades amb un cordill vermell. No n'hi ha cap d'encesa sencera: la del mig, per veure-les."""
    q = lambda x, y, z=0.0: g.R.T @ A(x, y, z)
    for i, (x, y, z, gz, r, h, f) in enumerate(((-3.2, -13.0, -2.2, 15, 3.0, 17.4, 0), (3.6, -13.0, -1.8, -15, 3.0, 16.0, 0), (0.2, -13.6, 1.8, -1, 3.3, 15.4, 3.1))): cera(g, 'c%d' % i, q(x, y, z), g.R.T @ rot(Z_, gz), r, h, 4 + i, 0.9, 5, f)
    corda(g, 'co', [q(0.1 + 5.9 * np.sin(a), -7.0 + 0.5 * np.sin(2 * a), 0.6 + 5.6 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 26)], 0.75, VE); corda(g, 'c_', [q(0.1 + 5.9 * np.sin(a), -8.5 + 0.4 * np.cos(2 * a), 0.6 + 5.6 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 26)], 0.75, VE)
    cinta_vent(g, 'd1', [q(3.2, -7.8, 6.0), q(6.4, -9.2, 6.8), q(7.4, -12.4, 6.6), q(10.2, -13.8, 6.0)], 1.7, VE, VE2, s=3, ona=0.5, w=1.1)

def canelobre(g):
    """Una calavera que fa de canelobre: hi han anat posant espelmes, l'una damunt de la cera de l'altra."""
    q = lambda x, y, z=0.0: g.R.T @ A(x, y, z); T = g.R.T @ rot(Y_, -10) @ rot(Z_, 4)
    crani(g, 'cr', q(-0.4, -6.6, 2.0), T, 1.36, '#cfc3a8', w=1.45, barra=False, dents=6, ull='#6fc4ff', fons='#07101f', pell=taques('#d3c7ac', '#8a7a60', 2.2, 0.28, 4))
    g.posa('ta', rugos(U(ovoide(q(-0.6, -0.6, 0.6), (7.6, 2.0, 6.4), T), con(q(-6.6, -1.0, 4.0), q(-7.4, -6.4, 4.4), 1.0, 0.7), con(q(5.4, -1.0, 4.6), q(6.2, -5.0, 5.0), 1.0, 0.7), con(q(-2.0, -1.0, 6.4), q(-1.8, -3.6, 7.4), 1.0, 0.8), k=1.1), 0.16, 1.7, 5), CE, w=1.35, res=0.15, brill=0.2, pell=taques(CE, CE2, 2.2, 0.3, 6))
    for i, (x, y, z, gz, r, h) in enumerate(((-6.0, -0.4, -0.6, 9, 1.9, 6.4), (5.8, -0.4, -0.4, -10, 1.9, 5.0), (-3.0, 0.4, 2.6, 4, 1.8, 3.6), (0.4, 0.4, -1.2, -1, 2.3, 9.4), (3.0, 0.2, 3.2, -5, 1.7, 3.2))): cera(g, 'c%d' % i, q(x, y, z), g.R.T @ rot(Z_, gz), r, h, 4 + i, 0.62, 4, (3.4, 3.4, 2.9, 3.7, 2.9)[i])

def fanal(g):
    """El fanal de la masmorra, de prop."""
    T = g.R.T @ rot(Z_, 6) @ rot(Y_, 30); o = g.R.T @ A(0, -12.4, 0); q = lambda x, y, z=0.0: o + T @ A(x, y, z); H = 13.6; r0, r1 = 5.6, 7.6
    g.posa('ba', cares(rugos(U(caixa(q(0, 0.7, 0), (7.2, 0.9, 7.2), 0.3, T), caixa(q(0, 2.1, 0), (6.0, 0.8, 6.0), 0.3, T), k=0.2), 0.06, 1.4, 2), 2.2, 0.1, 3, bloc=True), FE_, w=1.5, res=0.16, **fef(2))
    flama3(g, 'fl', q(0, 3.4, 0), 12.0, BLAUS, 2.2); flama3(g, 'f2', q(-2.6, 3.2, 1.6), 7.0, BLAUS, 1.5, -0.12); flama3(g, 'f3', q(2.8, 3.2, 1.4), 7.8, BLAUS, 1.5, 0.12); g.fanal(q(0, 9.0, 0), '#6fc4ff', 1.5, 20); g.glow(q(0, 9.0, 4), 17, '#2f8cff', 0.55)
    for i, (a, b) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))): g.posa('p%d' % i, caixa(q((r0 + r1) / 2 * a, 2.2 + H / 2, (r0 + r1) / 2 * b), (1.15, H / 2 + 0.3, 1.15), 0.2, T @ rot(Z_, -8.2 * a) @ rot(X_, 8.2 * b)), FE_, w=1.4, res=0.15, **fef(4 + i))
    yt = 2.4 + H; tp = [(9.4, 0), (9.4, 1.4), (6.0, 4.4), (2.6, 6.4)]
    g.posa('te', cares(rugos(U(*[caixa(q(0, yt + (y0 + y1) / 2, 0), ((a0 + a1) / 2 * 0.98, (y1 - y0) / 2 + 0.15, (a0 + a1) / 2 * 0.98), 0.35, T) for (a0, y0), (a1, y1) in zip(tp[:-1], tp[1:])], k=0.2), 0.08, 1.6, 4), 2.4, 0.12, 5, bloc=True), FE_, w=1.6, res=0.17, **fef(9))
    g.posa('an', anella(q(0, yt + 8.8, 0), 2.7, 0.85, T @ A(0.4, 0, 1)), FE_, w=1.35, res=0.12, **fef(10))
    for i, (x, y, z, k, gz) in enumerate(((-10.6, -13.0, 7, 0.40, 28), (10.4, -13.0, 7, 0.44, -26))): gema(g, 't%d' % i, g.R.T @ A(x, y, z), g.R.T, k, SA, gz, 11 + i, 1.1, 1.25)

QUE = dict(espelma=espelma, esp2=feix, esp3=canelobre, masmorra=fanal)
def fes(v): g = fig(U=36, gir=-12, cap=9); QUE[v](g); return g
NOMS = {'ic_espelma': 'espelma', 'ic_esp2': 'esp2', 'ic_esp3': 'esp3', 'ic_masmorra': 'masmorra'}
