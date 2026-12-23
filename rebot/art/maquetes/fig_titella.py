# El Titella: el titellaire no hi és; ara la creueta la porta ell mateix i es fa ballar tot sol. No sap parar.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-22, cap=6); OC, PR, OSCR, MASC, FUS, FIL, VERM = '#b0853c', '#5a3a50', '#3a2b3a', '#ddd2c2', '#a07a55', '#cfa8ff', '#9c3a34'
    # --- cames de fusta: una clavada, l'altra estirada amunt pel fil
    ma, ra = A(-1.5, 10.4, 0.2), A(-3.0, 6.2, 1.2); ta = A(-2.6, 1.7, 0.2); mb, rb = A(2.3, 10.6, 0.6), A(6.0, 9.8, 4.6); tb = A(6.6, 5.0, 2.6)
    for n, p, k, t, Tx in (('a', ma, ra, ta, rot((0, 1, 0), -34)), ('b', mb, rb, tb, rot((0, 1, 0), 38) @ rot((1, 0, 0), 48))):
        g.posa('cu' + n, con(p, k, 0.85, 0.7), FUS, w=0.8, res=0.12); g.posa('ti' + n, con(k, t, 0.68, 0.58), FUS, w=0.8, res=0.12); g.posa('ge' + n, ovoide(k, (1.05, 1.05, 1.05)), '#7d5c40', w=0.75, res=0.11, brill=0.2)
        s = lambda *v: t + Tx @ A(*v); P = corba([s(0, -0.3, -0.9), s(0, -0.95, 0.4), s(0, -1.05, 2.0), s(0, -0.6, 3.6), s(0, 0.7, 4.5), s(0, 1.3, 3.8)], pas=8); g.posa('sa' + n, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.25, 0.6, 0.85, 1], [0.95, 1.02, 0.8, 0.45, 0.22]), 11), PR if n == 'a' else OC, w=0.9); g.posa('co' + n, torn([(0.6, -0.2), (1.2, -0.3), (1.5, 0.5), (1.2, 0.6), (0.6, 0.4)], t + Tx @ A(0, 0.5, 0), base(k - t, (0, 0, 1))), OC if n == 'a' else PR, w=0.65, res=0.11); g.posa('ca' + n, esfera(s(0, 1.3, 3.8), 0.55), '#d0a24a', w=0.55, res=0.08, brill=0.5)
    # --- calces bombades a ratlles i gipó
    rat = lambda cx: lambda V, N: (lambda t: hexa(OC) * (1 - t) + hexa(PR) * t)(st(-0.12, 0.12, np.sin(np.arctan2(V[:, 0] - cx[0], V[:, 2] - cx[2]) * 5))[:, None])
    for s, cx in ((-1, A(-1.7, 11.0, 0.3)), (1, A(2.3, 11.1, 0.9))): g.posa('pan%d' % s, ovoide(cx, (2.35, 2.3, 2.25), rot((0, 0, 1), 8 * s)), PR, w=0.9, res=0.13, pell=rat(cx))
    mig = lambda k=0.0: lambda V, N: (lambda t: hexa(OC) * (1 - t) + hexa(PR) * t)(st(-0.06, 0.06, V[:, 0] - 0.3 - k * (V[:, 1] - 15))[:, None])
    tors = U(ovoide((0.3, 15.0, 0.1), (2.75, 3.3, 2.3)), ovoide((0.2, 17.4, 0), (3.2, 1.8, 2.2)), k=1.2); g.posa('gipo', tors, OC, w=0.95, res=0.13, pell=mig()); g.raya([(0.3, y, z) for y, z in ((18.6, 1.9), (17, 2.45), (15, 2.6), (13, 2.2))], 0.32, marge=0.6)
    for y in (16.6, 15.2, 13.8): p, n = toca(tors, (0.95, y, 0), (0, 0, -1)); g.posa('bot%d' % (y * 10), ovoide(p, (0.32, 0.32, 0.22)), '#d0a24a', w=0.4, res=0.07, brill=0.5)
    for k in range(9): a = np.radians(-180 + 40 * k); d = A(np.sin(a), 0, np.cos(a)); B = base(-d * 0.88 + A(0, 0.5, 0), d * 0.5 + A(0, 0.88, 0)); g.posa('gorg%d' % k, placa([(-1.3, 0.3), (1.3, 0.3), (0.15, -4.3), (-0.15, -4.3)], 0.18, A(0.2, 19.6, 0.2) + d * 1.0, B, r=0.04), OC if k % 2 else PR, w=0.75, res=0.1); g.posa('casc%d' % k, esfera(A(0.2, 19.6, 0.2) + d * 1.0 - B[:, 1] * 4.5, 0.4), '#d0a24a', w=0.45, res=0.07, brill=0.5)
    g.posa('coll', con((0.2, 18.6, 0.1), (0.3, 20.6, 0.4), 0.85, 0.85), FUS, w=0.6, res=0.12)
    # --- cap: màscara pintada dins la caputxa
    c = A(0.3, 24.2, 0.8); T = rot((0, 0, 1), 8) @ rot((0, 1, 0), 8) @ rot((1, 0, 0), 4); q = lambda *v: c + T @ A(*v); meitat = lambda V, N: (lambda t: hexa(OC) * (1 - t) + hexa(PR) * t)(st(-0.06, 0.06, (V - c) @ T[:, 0])[:, None])
    caput = treu(ovoide(q(0, 0.3, -0.3), (4.7, 5.0, 4.5), T), ovoide(q(0, -0.4, 4.2), (3.55, 4.35, 3.4), T)); g.posa('caput', caput, OC, w=1.05, res=0.14, pell=meitat, rev='#1c141c')
    mas = ovoide(q(0, -0.45, 1.5), (3.45, 4.2, 3.1), T); f = lambda x, y: toca(mas, q(x, y, 0), T @ A(0, 0, -1)); L = lambda *P: [f(x, y)[0] for x, y in P]
    rom = lambda V, N: (lambda l: np.where((((np.abs(l[:, 0] + 1.35) / 0.85 + np.abs(l[:, 1] - 0.35) / 2.3) < 1) & (l[:, 2] > 0))[:, None], hexa(VERM), np.where(((np.hypot(l[:, 0] - 1.95, l[:, 1] + 1.35) < 0.72) & (l[:, 2] > 0))[:, None], hexa('#c98474'), hexa(MASC))))((V - c) @ T)
    g.posa('mascara', mas, MASC, w=0.9, res=0.09, pell=rom, brill=0.25, omb=0.6); p, n = f(-1.35, 0.3); B = base(T @ A(0, 1, 0), n); g.posa('ullb', placa([(-0.78, 0.0), (-0.2, 0.55), (0.5, 0.5), (0.85, 0.05), (0.3, -0.45), (-0.4, -0.42)], 0.12, p, B, r=0.03, suau=True), '#17101a', w=0.0, res=0.06, pla=1, omb=0); g.posa('llumb', esfera(p + B @ A(0.18, 0.05, 0.1), 0.24), '#e9d2ff', w=0, emet=1, res=0.05)
    g.raya(L((0.65, 0.05), (1.1, 0.62), (1.7, 0.72), (2.3, 0.2)), 0.5, marge=0.6)
    g.raya(L((0.75, 1.55), (1.4, 1.95), (2.2, 1.55)), 0.26, marge=0.6)
    g.raya(L((-2.2, -2.0), (-1.4, -2.65), (-0.2, -2.95), (1.0, -2.7), (2.0, -1.75), (2.25, -1.35)), 0.42, marge=0.6); g.raya(L((-2.45, -1.85), (-2.05, -2.15)), 0.36, marge=0.6); g.raya(L((-0.5, -3.35), (0.25, -3.38)), 0.22, marge=0.6); g.raya(L((0.0, 0.3), (0.12, -0.7), (-0.2, -0.95)), 0.24, marge=0.6)
    g.raya(L((0.2, 3.5), (-0.15, 2.9), (0.25, 2.5), (-0.05, 1.9)), 0.24, marge=0.6); g.raya(L((0.25, 2.5), (0.7, 2.3)), 0.2, marge=0.6); g.raya(L((-2.3, 1.9), (-1.4, 2.5), (-0.5, 2.0)), 0.26, marge=0.6)
    # banyes de la caputxa: l'una penja, l'altra la fa anar un fil
    ha = [q(-2.2, 2.6, -0.4), q(-5.0, 6.0, -0.6), q(-7.6, 5.6, 0.0), q(-8.6, 1.8, 0.6)]; hb = [q(2.2, 2.6, -0.4), q(4.4, 5.6, -0.6), q(6.6, 6.8, -0.2), q(8.8, 5.0, 0.4)]
    for n, P, col in (('a', ha, OC), ('b', hb, PR)): P = corba(P, pas=12); g.posa('banya' + n, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.25, 0.6, 1], [2.9, 2.35, 1.4, 0.35]), 14), col, w=1.0); g.posa('casb' + n, U(esfera(P[-1] + A(0, -0.5, 0), 0.95)), '#d0a24a', w=0.75, res=0.09, brill=0.5); g.raya([P[-1] + A(-0.5, -0.8, 0.75), P[-1] + A(0.5, -0.8, 0.75)], 0.3, marge=0.5)
    # --- la creueta i el braç que la porta
    a0, a1 = A(-7.4, 35.6, 1.4), A(10.4, 33.2, 0.4); ax = a1 - a0; ax /= np.linalg.norm(ax); g.posa('creu1', cares(con(a0, a1, 0.62, 0.62), 0.5, 0.1, 3), '#6e4d38', w=0.9, res=0.12); x0 = a0 + ax * 7.4; g.posa('creu2', cares(con(x0 + A(-1.4, 0.1, -4.6), x0 + A(1.8, -0.1, 5.4), 0.55, 0.55), 0.5, 0.1, 5), '#6e4d38', w=0.85, res=0.12); g.posa('creun', ovoide(x0, (0.95, 0.95, 0.95)), '#8a6a45', w=0.6, res=0.12)
    h = a0 + ax * 16.0; sh, co = A(3.2, 17.7, 0.2), A(9.0, 21.0, 1.4); c2 = puny(g, 'ma2', h, ax, (-0.1, 1, -0.12), FUS, 0.6, 0.85, ma=1, w=0.75); g.posa('br2', con(sh, co, 0.8, 0.7), FUS, w=0.8, res=0.12); g.posa('av2', con(co, c2, 0.68, 0.6), FUS, w=0.8, res=0.12); g.posa('co2', ovoide(co, (1.05, 1.05, 1.05)), '#7d5c40', w=0.75, res=0.11, brill=0.2)
    sh1, co1, wr = A(-2.7, 17.7, 0.2), A(-7.6, 14.8, 1.6), A(-10.4, 19.8, 3.2); g.posa('br1', con(sh1, co1, 0.8, 0.7), FUS, w=0.8, res=0.12); g.posa('av1', con(co1, wr, 0.68, 0.58), FUS, w=0.8, res=0.12); g.posa('co1', ovoide(co1, (1.05, 1.05, 1.05)), '#7d5c40', w=0.75, res=0.11, brill=0.2)
    for s, p, e in ((1, sh, co), (-1, sh1, co1)): g.posa('mus%d' % s, U(ovoide(p + (e - p) * 0.12, (2.0, 1.75, 1.75)), k=0.3), OC if s < 0 else PR, w=0.9, res=0.12); g.posa('pun%d' % s, torn([(0.7, 0), (1.25, 0), (1.05, 1.0), (0.7, 1.0)], p + (e - p) * 0.38, base(p - e, (0, 0, 1))), PR if s < 0 else OC, w=0.6, res=0.11)
    # la mà morta, penja del canell
    g.posa('palma', ovoide(wr + A(-0.7, -0.5, 0.3), (0.85, 1.15, 0.6), rot((0, 0, 1), -40)), FUS, w=0.75, res=0.1)
    for i in range(4): p = wr + A(-1.35 + 0.32 * i, -1.0 - 0.28 * i, 0.75 - 0.32 * i); g.posa('dm%d' % i, tub([p, p + A(-0.6 + 0.12 * i, -1.0, 0.1), p + A(-0.55 + 0.18 * i, -2.1, 0.0)], [0.36, 0.33, 0.24], k=0.12), FUS, w=0.55, res=0.08)
    g.posa('dmp', tub([wr + A(0.1, -0.7, 0.7), wr + A(0.35, -1.7, 1.0), wr + A(0.2, -2.4, 1.0)], [0.38, 0.34, 0.24], k=0.12), FUS, w=0.55, res=0.08)
    # els fils
    for i, (p, e) in enumerate(((a0 + ax * 0.6, wr + A(0, 0.4, 0)), (x0 + A(1.7, -0.1, 5.2), rb + A(0, 0.9, 0.3)), (x0 + A(-1.3, 0.1, -4.4), corba(ha, pas=12)[24] + A(0, 1.0, 0)), (a0 + ax * 12.0, corba(hb, pas=12)[30] + A(0, 0.8, 0)), (x0 + A(1.0, -0.1, 3.0), tb + A(0, 0.6, 2.6)))): g.posa('fil%d' % i, tubm(corba([p, (p + e) / 2 + A(0.12, 0, 0), e], pas=12), 0.1, 6), FIL, w=0, emet=1, ombra=0); g.glow(e, 1.7, FIL, 0.42)
    # i un de tallat
    p = a0 + ax * 3.2; g.posa('filt', tubm(corba([p, p + A(0.1, -2.4, 0.2), p + A(0.7, -4.2, 0.4), p + A(0.2, -5.4, 0.3)], pas=9), 0.1, 6), FIL, w=0, emet=1, ombra=0)
    g.fanal(x0 + A(1.6, -1.6, 5.0), FIL, 0.45, 7.0); g.glow(h, 4.6, FIL, 0.3); g.glow(x0, 5.0, FIL, 0.22)
    return g

NOMS = {'titella': 0}
if __name__ == '__main__': fes().fes('titella')
