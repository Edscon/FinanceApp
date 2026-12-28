# El que els herois comuns de la 0.082 treuen al camp amb el seu tret: la llança del Cavaller errant, els ossos del Soldat, el sac del Lladre,
# el virot de la Mercenària, l'espelma del Monjo i les urpades i la lluna de l'Home llop. Van al full del seu heroi. El que surt disparat mira cap a la dreta.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)
DR = A(1.0, 0.0, 0.0)

def llanca():
    """La llança sola, ajaguda, a punt de travessar qui hi hagi."""
    R = H('errant'); g = Figura(gir=0, cap=0, U=70, y0=11, alt=22); R.llanca(g, A(-15.0, 0, 0), DR, (0, 0, 1), 11.0, 33.0, 1.12, 1.4); q = A(-19.0, -0.6, -1.0); cinta_vent(g, 'cv', [q, q + A(-3.6, 1.6, -1.0), q + A(-7.0, -1.2, -1.4), q + A(-10.4, 1.4, -1.6)], 2.0, R.VER, R.VER2, s=4, w=1.0); return g

def femur():
    R = H('soldat'); g = Figura(gir=0, cap=0, U=26, y0=6, alt=12); os(g, 'fe', A(-8.4, -0.8, 0), A(8.4, 0.8, 0), 1.75, R.OS_, w=1.25, cap=1.75, res=0.12); g.glow(A(0, 0, 3), 6, R.LL, 0.25); return g

def calavera():
    R = H('soldat'); g = Figura(gir=-14, cap=0, U=34, y0=25, alt=33); R.testa(g, A(0, 8.0, 0), rot((0, 0, 1), 7), 'a', 1.02); return g

def munt():
    """Tot ell, a terra: el casc, els ossos i l'alabarda, esperant que passi el mal moment."""
    R = H('soldat'); g = Figura(gir=-20, cap=12, U=52, y0=30, alt=36); G = np.random.default_rng(6)
    for i, (x, z, a, b, l, r) in enumerate(((-7, -4, 24, 8, 9, 1.4), (6, -5, -30, 6, 9, 1.4), (-4, 2, -16, 4, 8, 1.3), (7, 3, 34, 3, 8, 1.2), (0, 6, 8, 2, 9, 1.3), (-10, 5, 62, 2, 6, 1.0), (11, 7, -58, 2, 5.6, 1.0), (1, -7, 74, 12, 8, 1.3))):
        c = A(x, 1.8 + 0.42 * b, z); d = A(np.cos(np.radians(a)), 0.18 * (-1) ** i, np.sin(np.radians(a))); os(g, 'os%d' % i, c - d * l, c + d * l, r, R.OS_, w=1.05, cap=1.6, res=0.13)
    for i, (y, w_) in enumerate(((4.4, 7.4), (6.4, 7.8), (8.4, 7.2))): t = np.linspace(-2.5, 2.5, 25); g.posa('co%d' % i, tubm(np.array([A(-5.6, y, 0.4) + rot((0, 0, 1), 16) @ A(w_ * 0.66 * np.sin(a), -0.5 * np.cos(a), 4.6 * np.cos(a)) for a in t]), 0.72, 8), R.OS_, w=0.95, pell=R.osp)
    R.testa(g, A(3.0, 11.6, 3.4), rot((0, 0, 1), -13) @ rot((1, 0, 0), 8), '', 0.92); R.rodella(g, A(-12.4, 7.4, 6.0), rot((0, 1, 0), -24) @ rot((0, 0, 1), 20) @ rot((1, 0, 0), -26), 0.62); g.glow(A(-3, 6, 6), 10, R.LL, 0.4); g.fanal(A(-3, 5, 9), R.LL, 0.7, 12); return g

def sac():
    """El que ha tret d'una tomba: un sac lligat, amb un canell que surt i unes quantes monedes."""
    R = H('lladre'); g = Figura(gir=-20, cap=8, U=32, y0=24, alt=30); T = rot((0, 0, 1), -7); X = lambda *v: T @ A(*v)
    g.posa('sac', rugos(U(ovoide(X(0, 6.0, 0), (7.4, 6.2, 6.4), T), con(X(0, 9.5, 0), X(0.4, 13.6, 0), 4.0, 2.2), k=1.6), 0.24, 1.6, 5), R.SAC, w=1.25, res=0.14, pell=drap(R.SAC, R.SAC2, 7, 0.45)); g.posa('ob', rugos(torn([(1.2, 0), (2.4, 0.1), (4.4, 3.0), (3.6, 3.6), (1.6, 1.6)], X(0.4, 13.4, 0), T), 0.3, 1.4, 4), R.SAC, w=1.1, res=0.13, pell=drap(R.SAC, R.SAC2, 9, 0.45))
    g.posa('co', aro(X(0.4, 13.4, 0), 2.0, 3.3, 1.5, T, 0.6), '#a8293c', w=1.0, res=0.11, pell=drap('#a8293c', '#4a0f20', 4)); os(g, 'os', X(0.2, 12.0, 0), X(2.6, 20.0, 0.6), 1.05, R.OS_, w=1.05, cap=1.6, res=0.11); os(g, 'ot', X(-0.4, 12.0, -0.4), X(-2.8, 18.0, 0.2), 0.95, R.OS_, w=1.0, cap=1.6, res=0.11)
    for i, (x, z, a) in enumerate(((-6.4, 6.6, 20), (-2.6, 8.2, -12), (6.6, 5.8, 34), (3.6, 8.0, 6))): g.posa('mo%d' % i, torn([(0, -0.35), (1.75, -0.35), (1.9, 0), (1.75, 0.35), (0, 0.35)], A(x, 0.7 + 0.2 * i, z), rot((0, 0, 1), a) @ rot((1, 0, 0), 18)), R.OR, w=0.9, brill=0.7, res=0.09, pell=R.dor)
    g.glow(A(0, 6, 6), 9, R.LL, 0.35); g.fanal(A(0, 4, 11), R.LL, 0.7, 10); return g

def virot():
    """Un virot de setge: asta de fusta, ploma vermella i la punta que crema de verd."""
    R = H('mercenaria'); g = Figura(gir=0, cap=0, U=40, y0=7, alt=14); a, b = A(-14.0, 0, 0), A(8.0, 0, 0); g.posa('as', con(a, b, 0.82, 0.74), '#c8a878', w=1.1, res=0.1, pell=taques('#d0b080', '#6a4a30', 1.6, 0.2, 3, 0.12, (2.4, 0.6, 0.6)))
    for i, s in enumerate((1, -1)): g.posa('pl%d' % i, placa([(-1.0, 0.3 * s), (-6.0, 0.3 * s), (-7.6, 3.2 * s), (-2.6, 2.7 * s)][::-s], 0.35, a + A(8.0, 0, 0), np.eye(3), r=0.05), R.VER, w=0.95, res=0.09, pell=drap(R.VER, R.VER2, 5 + i))
    [g.posa('ll%d' % i, torn([(0.7, -0.45), (1.35, -0.4), (1.35, 0.4), (0.7, 0.45)], A(5.6 + 1.0 * i, 0, 0), base(DR, (0, 0, 1)) @ rot((0, 0, 1), 9 * (-1) ** i)), R.CUI, w=0.8, res=0.09) for i in range(2)]; F = [(-0.9, 0), (-3.1, 1.9), (-1.6, 4.2), (0, 9.6), (1.6, 4.2), (3.1, 1.9), (0.9, 0)]; tp = b - A(0.4, 0, 0)
    g.posa('pu', placa(F[::-1], 1.1, tp, base(DR, (0, 0, 1)), r=0.05, bisell=0.55), R.FO[1], w=1.15, emet=0.9, ombra=0, res=0.09, pell=lambda V, N: hexa(R.FO[2]) + (hexa(R.FO[1]) - hexa(R.FO[2])) * st(8.0, 4.0, V[:, 0] - tp[0])[:, None] + (hexa(R.FO[0]) - hexa(R.FO[1])) * st(2.8, 0.2, V[:, 0] - tp[0])[:, None]); g.glow(A(13, 0, 2), 7, R.LL, 0.7); return g

def espelma(): R = H('frare'); g = Figura(gir=0, cap=8, U=16, y0=19, alt=23); R.espelma(g, 'e', A(0, 0.2, 0), A(0.06, 1, 0), 8.4, 2.1, 1.05, 0.0, 4); g.posa('toll', rugos(ovoide(A(0, 0.2, 0.3), (4.2, 0.9, 3.4)), 0.25, 1.2, 4), R.CER, w=0.95, res=0.1, brill=0.35, pell=R.cera(5)); return g

def urpada():
    """Tres urpades que esquincen l'aire: gruixudes al mig, acabades en no-res."""
    R = H('llop'); g = Figura(gir=0, cap=0, U=46, y0=23, alt=46)
    for i, (r, a0, a1, k) in enumerate(((19.0, -62, 58, 1.9), (14.0, -66, 64, 2.5), (9.2, -60, 60, 1.8))):
        t = np.radians(np.linspace(a0, a1, 33)); u = np.linspace(0, 1, 33); w_ = k * np.sin(np.pi * u) ** 0.8 * (1 + 0.12 * np.sin(u * 23 + i)); E = np.stack([(r + w_) * np.cos(t) - 8, (r + w_) * np.sin(t)], 1); I = np.stack([(r - w_ * 0.55) * np.cos(t) - 8, (r - w_ * 0.55) * np.sin(t)], 1); P = np.vstack([E, I[::-1][1:-1]])
        g.posa('ur%d' % i, placa(P, 0.5, A(0, 0, 0.4 * i), np.eye(3), r=0.05), R.FO[1], w=1.35, emet=0.9, ombra=0, res=0.14, pell=lambda V, N, r=r: hexa(R.FO[2]) + (hexa(R.FO[0]) - hexa(R.FO[2])) * st(0.3, -1.0, np.hypot(V[:, 0] + 8, V[:, 1]) - r)[:, None])
    g.glow(A(6, 0, 4), 14, R.LL, 0.32); return g

def lluna():
    """La lluna plena que li surt al darrere: pedra groga, cràters i un núvol esquinçat."""
    R = H('llop'); g = Figura(gir=0, cap=0, U=50, y0=25, alt=50); r = 19.0; g.posa('ll', rugos(ovoide(A(0, 0, -6), (r, r, 5.0)), 0.25, 5, 3), '#f4dc8a', w=1.3, emet=0.75, res=0.24, pell=lambda V, N: hexa('#fff3c0') + (hexa('#c8923a') - hexa('#fff3c0')) * (0.75 * st(0.0, 0.42, soroll3(V * A(0.16, 0.16, 0.05), 11)) + 0.35 * st(10, r, np.hypot(V[:, 0] + 3, V[:, 1] - 4)))[:, None].clip(0, 1))
    for i, (x, y, q) in enumerate(((-7, 6, 3.2), (6, 9, 2.0), (8, -4, 3.6), (-4, -8, 2.4), (-11, -2, 1.6), (1, 1.6, 1.7))): t = np.linspace(-0.4, 3.3, 15); g.raya([A(x + q * np.cos(a), y + q * 0.86 * np.sin(a), 0.4) for a in t], 0.75, marge=6)
    g.glow(A(0, 0, -8), 23, R.LL, 0.55); return g

def fes(v): return dict(ll=llanca, fe=femur, ca=calavera, mu=munt, sa=sac, vi=virot, es=espelma, ur=urpada, lu=lluna)[v]()
NOMS = {'errant_x1': 'll', 'soldat_x1': 'fe', 'soldat_x2': 'ca', 'soldat_x3': 'mu', 'lladre_x1': 'sa', 'mercenaria_x1': 'vi', 'frare_x1': 'es', 'llop_x1': 'ur', 'llop_x2': 'lu'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
