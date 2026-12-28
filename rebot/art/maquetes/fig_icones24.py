# Icones (24): el tret a L'Eixam dels herois comuns de la 0.082. De cada un, la cosa amb què el fa, i prou.
import importlib
from heroi import *
from fig_icones import *
from fig_icones2 import ona
H = lambda n: importlib.import_module('fig_heroi_' + n)

def fes(v):
    g = fig(U={'llancada': 34, 'trossos': 32, 'espoli': 30, 'virot': 32, 'cercle': 30, 'lluna': 30}.get(v, 28)); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z)
    if v == 'llancada':    # la llança, de baix a dalt, amb l'aire que obre
        R = H('errant'); d = B @ A(0.72, 0.70, 0); R.llanca(g, q(-7.4, -7.6, 0), d, B @ A(0, 0, 1), 5.6, 14.2, 1.5, 1.5); p = B @ A(-0.70, 0.72, 0)
        for i, (s, a, b, r) in enumerate(((1, 2.0, 15.0, 0.75), (-1, 4.0, 16.0, 0.75), (1, 9.0, 18.0, 0.55), (-1, 11.0, 19.0, 0.5))): o = q(-7.4, -7.6, -3) + p * s * (6.2 + 2.6 * (i > 1)); t = np.linspace(0, 1, 13); g.posa('ve%d' % i, tubm(np.array([o + d * (a + (b - a) * u) for u in t]), r * np.sin(np.pi * t) ** 0.7 + 0.05, 7), R.FO[1], w=0.9, emet=0.9, ombra=0, res=0.12)
    elif v == 'trossos':   # el casc, el crani i els ossos que en surten disparats
        R = H('soldat')
        for i, (a, r0, r1, k) in enumerate(((38, 5.0, 16.0, 1.45), (142, 5.0, 15.4, 1.4), (-34, 6.0, 15.6, 1.4), (-146, 6.0, 15.6, 1.45))): e = A(np.cos(np.radians(a)), np.sin(np.radians(a)), 0); os(g, 'os%d' % i, q(*(e * r0)[:2], -5), q(*(e * r1)[:2], -3), k, R.OS_, w=1.4, cap=1.75, res=0.13)
        R.testa(g, q(0.0, -1.0, 2), B @ rot((0, 0, 1), 7) @ rot((0, 1, 0), 10), 'a', 1.42); g.glow(q(0, 0, 0), 14, R.LL, 0.35)
    elif v == 'espoli':    # el sac, amb el que n'ha tret
        R = H('lladre'); T = B @ rot((0, 0, 1), -8); X = lambda *w_: q(0, -11.4, 0) + T @ (A(*w_) * 1.32); g.posa('sac', rugos(U(ovoide(X(0, 6.0, 0), (9.8, 8.2, 8.0), T), con(X(0, 9.5, 0), X(0.4, 13.6, 0), 5.2, 2.9), k=2.0), 0.3, 2.0, 5), R.SAC, w=1.5, res=0.15, pell=drap(R.SAC, R.SAC2, 7, 0.45))
        g.posa('ob', rugos(torn([(1.6, 0), (3.2, 0.1), (5.6, 3.8), (4.6, 4.6), (2.1, 2.1)], X(0.4, 13.2, 0), T), 0.35, 1.6, 4), R.SAC, w=1.35, res=0.14, pell=drap(R.SAC, R.SAC2, 9, 0.45)); g.posa('co', aro(X(0.4, 13.2, 0), 2.6, 4.3, 2.0, T, 0.7), '#a8293c', w=1.3, res=0.12, pell=drap('#a8293c', '#4a0f20', 4))
        os(g, 'os', X(0.2, 12.0, 0), X(3.4, 19.4, 0.6), 1.45, R.OS_, w=1.35, cap=1.6, res=0.12); os(g, 'ot', X(-0.4, 12.0, -0.4), X(-3.4, 17.8, 0.2), 1.3, R.OS_, w=1.3, cap=1.6, res=0.12)
        for i, (x, y, z, a) in enumerate(((-9.6, -11.2, 9, 20), (-4.0, -12.0, 11, -12), (8.6, -11.4, 9, 24), (3.0, -12.0, 12, 6))): g.posa('mo%d' % i, torn([(0, -0.6), (2.7, -0.6), (3.0, 0), (2.7, 0.6), (0, 0.6)], q(x, y, z), B @ rot((0, 0, 1), a) @ rot((1, 0, 0), 38)), R.OR, w=1.25, brill=0.7, res=0.11, pell=R.dor)
        g.glow(q(0, -2, 8), 12, R.LL, 0.35)
    elif v == 'virot':     # un virot de setge, amb la punta que crema
        R = H('mercenaria'); d = B @ A(0.72, 0.70, 0); M = base(d, B @ A(0, 0, 1)); o = q(-10.6, -10.4, 0); K = lambda x, y, z=0.0: o + M @ A(x, y, z); g.posa('as', con(K(0, 0), K(0, 19), 1.35, 1.2), '#c8a878', w=1.45, res=0.12, pell=taques('#d0b080', '#6a4a30', 1.8, 0.2, 3))
        for i, s in enumerate((1, -1)): g.posa('pl%d' % i, placa([(0.5 * s, 7.6), (0.5 * s, 1.4), (4.6 * s, -1.4), (4.2 * s, 5.4)][::s], 0.5, o, M, r=0.06), R.VER, w=1.35, res=0.11, pell=drap(R.VER, R.VER2, 5 + i))
        [g.posa('ll%d' % i, torn([(1.1, -0.7), (2.1, -0.6), (2.1, 0.6), (1.1, 0.7)], K(0, 16.0 + 1.5 * i), M @ rot((0, 0, 1), 9 * (-1) ** i)), R.CUI, w=1.15, res=0.11) for i in range(2)]; F = [(-1.4, 0), (-4.9, 3.0), (-2.6, 6.2), (0, 13.6), (2.6, 6.2), (4.9, 3.0), (1.4, 0)]; tp = K(0, 18.4)
        g.posa('pu', placa(F[::-1], 1.7, tp, M, r=0.06, bisell=0.55), R.FO[1], w=1.5, emet=0.9, ombra=0, res=0.12, pell=lambda V, N: (lambda y: hexa(R.FO[2]) + (hexa(R.FO[1]) - hexa(R.FO[2])) * st(11.0, 5.4, y)[:, None] + (hexa(R.FO[0]) - hexa(R.FO[1])) * st(4.0, 0.3, y)[:, None])(((V - tp) @ M)[:, 1])); g.glow(K(0, 25, 4), 9, R.LL, 0.7)
    elif v == 'cercle':    # tres espelmes negres i el cercle que obren a terra
        R = H('frare'); t = np.linspace(0, 2 * np.pi, 61); g.posa('ce', tubm(np.array([q(12.6 * np.cos(a), -9.0 + 4.4 * np.sin(a), 5 - 7 * np.sin(a)) for a in t]), 0.85 * (1 + 0.18 * np.sin(5 * t)), 8), R.FO[1], w=1.2, emet=0.9, ombra=0, res=0.13)
        for i, (x, y, z, h, r) in enumerate(((-7.0, -8.6, 2, 9.0, 2.7), (7.2, -8.2, 1, 7.4, 2.6), (0.2, -10.4, 7, 13.0, 3.1))): R.espelma(g, 'e%d' % i, q(x, y, z), B @ A(0.05 * (1 - i), 1, 0), h, r, 1.12, 0.3 * (1 - i), 4); g.posa('to%d' % i, rugos(ovoide(q(x, y, z), (r * 1.8, r * 0.5, r * 1.5), B), 0.25, 1.4, 4 + i), R.CER, w=1.2, res=0.12, brill=0.35, pell=R.cera(5 + i))
        g.glow(q(0, -4, 6), 14, R.LL, 0.32)
    elif v == 'lluna':     # la lluna plena, esquinçada per tres urpades
        R = H('llop'); r = 12.6; c = q(0, 0.4, -6); g.posa('ll', rugos(ovoide(c, (r, r, 4.0), B), 0.25, 4, 3), '#f4dc8a', w=1.6, emet=0.7, res=0.17, pell=lambda V, N: hexa('#fff3c0') + (hexa('#b87f30') - hexa('#fff3c0')) * (0.75 * st(0.0, 0.42, soroll3(V * 0.24, 11)) + 0.35 * st(6, r, np.linalg.norm(V - c, axis=1)))[:, None].clip(0, 1))
        for i, (x, k, l) in enumerate(((-6.2, 1.35, 11.0), (0.2, 1.75, 13.6), (6.4, 1.4, 11.4))):
            u = np.linspace(0, 1, 25); y = l * (1 - 2 * u); cx = x + 3.4 * (0.5 - u) + 1.6 * np.sin(np.pi * u); w_ = k * np.sin(np.pi * u) ** 0.7; E = np.stack([cx + w_, y], 1); I = np.stack([cx - w_, y], 1); P = np.vstack([E, I[::-1][1:-1]]); g.posa('ur%d' % i, placa(P[::-1], 0.7, q(0, 0, 3 + i), B, r=0.05), '#15101a', w=1.5, res=0.14, pla=1); P2 = np.vstack([np.stack([cx + w_ * 0.42, y * 0.92], 1), np.stack([cx - w_ * 0.42, y * 0.92], 1)[::-1][1:-1]]); g.posa('uf%d' % i, placa(P2[::-1], 0.3, q(0, 0, 4.2 + i), B, r=0.04), R.FO[2], w=0, emet=1, ombra=0, res=0.12)
        g.glow(c, 16, R.LL, 0.5)
    return g

NOMS = {'ic_t_llancada': 'llancada', 'ic_t_trossos': 'trossos', 'ic_t_espoli': 'espoli', 'ic_t_virot': 'virot', 'ic_t_cercle': 'cercle', 'ic_t_lluna': 'lluna'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
