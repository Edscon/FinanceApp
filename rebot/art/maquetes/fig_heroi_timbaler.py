# El Timbaler: tocava sol dalt del coll i l'enemic es va pensar que venia un exèrcit. Des d'aquell dia, quan pica, l'eco li respon de debò.
import sys
from heroi import *
VERM, VERM2, BLAU, BLAU2, BLAN, BLAN2, PELL, PELL2, FUS, FUS2, OR, CUI, CUI2, LL, BOT, PANT, NEG, CORD, BIG, BIG2 = '#b8343a', '#651a28', '#3f5578', '#22304c', '#e6dcc6', '#a99c88', '#e0a684', '#a9674f', '#7a3f34', '#4a2228', '#dcaa4a', '#ffe3a0', '#e59a3c', '#ffb648', '#2f2a34', '#d8cdb4', '#1a151c', '#e2d3ae', '#3a2c30', '#1d1620'
blau = lambda s: drap(BLAU, BLAU2, s, 0.45, -0.05, 0.4)

def cap_timbaler(g, cc, T, cara='', k=1.0, z=0.0):
    """Barretina vermella fins als ulls, que cau enrere, i un bigoti de soldat vell."""
    h = lambda *v: cc + T @ (A(*v) * k); cap = U(ovoide(cc, (4.3 * k, 4.6 * k, 4.2 * k), T), ovoide(h(0, -2.6, 1.0), (3.6 * k, 2.6 * k, 3.4 * k), T), k=0.8 * k); fi = drap(PELL, PELL2, 3, 0.45, 0.0, 0.5); g.posa('cap', cap, PELL, w=1.0, res=0.13, pell=lambda V, N: (lambda C, q: C + (hexa('#4a2a36') - C) * q[:, None])(fi(V, N), st(0.0, 2.2, ((V - cc) @ T)[:, 1] / k) * 0.72)); [g.posa('ore%d' % s, ovoide(h(4.4 * s, -0.8, -0.6), (0.85 * k, 1.4 * k, 1.0 * k), T), PELL, w=0.85, res=0.1) for s in (-1, 1)]
    ulls(g, cap, h, T, 1.9, 0.85, '#ffe6a8', LL, (1.0 * k, 0.55 * k), 13 if cara != 'f' else -14, 2.6 * k, 1.0 if cara != 'f' else 0.5, blanc='#fff4cf')
    g.posa('nas', U(ovoide(h(0.1, -1.1, 4.8), (1.15 * k, 1.1 * k, 1.35 * k), T), con(h(0, 1.0, 3.8), h(0.1, -0.7, 4.7), 0.65 * k, 0.9 * k), k=0.5 * k), PELL, w=0.95, res=0.1, pell=drap('#d98f74', PELL2, 4, 0.7))
    if cara in ('a', 'f'): g.posa('boca', ovoide(h(0.1, -3.9, 3.9), (1.5 * k, 1.0 * k, 0.7 * k), T), '#451420', w=0.8, res=0.09)
    bigoti(g, lambda *v: h(v[0] * 0.92, v[1] - 2.3, v[2] + 4.5), T, BIG, BIG2, k * 0.95, 0.9 if cara != 'f' else 0.2, gr=0.95); g.posa('per', tub([h(0, -4.8, 3.4), h(0, -6.0, 4.0), h(0.2, -7.0, 3.8)], [0.95 * k, 0.7 * k, 0.1], k=0.3), BIG, w=0.85, res=0.1, pell=drap(BIG, BIG2, 6)); [g.posa('pat%d' % s, tub([h(4.0 * s, 0.6, 1.2), h(4.1 * s, -1.6, 1.6), h(3.3 * s, -3.4, 2.4)], [0.7 * k, 0.95 * k, 0.2], k=0.3), BIG, w=0.8, res=0.1) for s in (-1, 1)]
    P = [h(0, 2.6, 0), h(-0.4, 5.6, -0.6), h(-2.6, 8.4 + z * 0.4, -1.8), h(-6.2, 8.8 + z, -2.8), h(-9.4, 6.0 + z * 1.6, -3.0), h(-11.0, 2.4 + z * 2.0, -2.8)]; C = corba(P, pas=9); r = np.interp(np.linspace(0, 1, len(C)), [0, 0.12, 0.3, 0.55, 0.85, 1], [4.75, 4.7, 3.9, 2.9, 2.2, 1.5]) * k; mn = tubm(C, r * (1 + 0.05 * np.sin(np.arange(len(C)) * 1.1)), 18); g.posa('barr', mn, VERM, w=1.2, pell=drap(VERM, VERM2, 7, 0.5, 0.0, 0.4)); e = C[-1]
    g.posa('volta', torn([(4.3, -1.3), (5.15, -1.1), (5.35, 0.2), (5.1, 1.5), (4.2, 1.5)], h(0, 2.5, 0), T @ rot((1, 0, 0), 6) @ rot((0, 0, 1), 4)).escala((k, k, k), h(0, 2.5, 0)), '#8f2630', w=1.05, res=0.12, pell=drap('#a42c34', VERM2, 9, 0.7)); g.posa('nuc', esfera(e, 1.5 * k), VERM, w=0.9, res=0.1, pell=drap(VERM, VERM2, 3)); [g.posa('bor%d' % i, con(e + A(-0.2, -0.8, 0), e + A(-0.9 + 0.6 * i, -4.4 * k, 0.3 * (i % 2)), 0.45 * k, 0.3 * k), OR, w=0.65, res=0.09) for i in range(4)]
    return h

def timbal(g, c, T, r=8.8, l=11.0, cop=0.0):
    """Un timbal de soldat: la caixa de fusta vermella, els cèrcols, la corda en ziga-zaga i la pell encesa, que mira endavant."""
    q = lambda *v: c + T @ A(*v)   # l'eix del timbal és la y
    def caix(V, N): L = (V - c) @ T; a = np.arctan2(L[:, 0], L[:, 2]); C = taques('#8f3c38', '#5a2430', 3.0, 0.2, 4, 0.2)(V, N); tri = np.abs((a * 6 / np.pi) % 2 - 1); return np.where((np.abs(L[:, 1] / l * 2) < 0.30)[:, None], hexa('#2f4568'), np.where(((np.abs(L[:, 1] / l * 2) < 0.38))[:, None], hexa(OR), C))
    g.posa('caixa', torn([(0, -l / 2), (r - 0.3, -l / 2), (r, -l / 4), (r + 0.1, 0), (r, l / 4), (r - 0.3, l / 2), (0, l / 2)], c, T), FUS, w=1.2, res=0.15, pell=caix)
    for s in (-1, 1): g.posa('cer%d' % s, torn([(r - 0.8, s * l / 2 - 0.9), (r + 0.6, s * l / 2 - 0.9), (r + 0.75, s * l / 2), (r + 0.6, s * l / 2 + 0.9), (r - 0.8, s * l / 2 + 0.9)], c, T), OR, w=1.05, brill=0.45, res=0.13, pell=taques(OR, '#94642a', 2.0, 0.2, 5))
    n = 11; Z = []
    for i in range(n * 2): a = np.pi * i / n; y = (l / 2 - 1.0) * (1 if i % 2 else -1); Z.append((a, y))
    for i in range(n * 2): (a, y), (b, y2) = Z[i], (Z[(i + 1) % (2 * n)][0] + (2 * np.pi if i == 2 * n - 1 else 0), Z[(i + 1) % (2 * n)][1]); g.posa('zz%d' % i, tubm(np.array([q(np.sin(a + (b - a) * t) * (r + 0.3), y + (y2 - y) * t, np.cos(a + (b - a) * t) * (r + 0.3)) for t in np.linspace(0, 1, 7)]), 0.26, 6), CORD, w=0.5)
    pc = q(0, l / 2 + 0.55, 0); g.posa('pell', torn([(0, l / 2 + 0.7 - cop), (r * 0.5, l / 2 + 0.6 - cop * 0.5), (r - 0.5, l / 2 + 0.5), (r - 0.5, l / 2 - 0.3), (0, l / 2 - 1.8)], c, T), CUI, w=0.9, emet=0.12, res=0.13, pell=lambda V, N: (lambda d, L: np.where((np.abs(d / r - 0.62) < 0.035)[:, None] | ((d < 0.55 * r) & (np.abs(np.cos(np.arctan2(L[:, 0], L[:, 2]) * 2)) ** 6 * 0.55 * r + 0.16 * r > d))[:, None], hexa('#a34a22'), hexa('#f7d08a') + (hexa('#d98a3c') - hexa('#f7d08a')) * st(0.2 * r, 0.8 * r, d + 1.2 * soroll3(V * 0.5, 4))[:, None] + (hexa('#8f4a22') - hexa('#d98a3c')) * st(0.75 * r, 1.05 * r, d)[:, None]))(np.linalg.norm(V - pc, axis=1), (V - c) @ T))   # la pell, gastada, amb una creu pintada
    g.glow(pc + T @ A(0, 2, 0), r * 1.3, LL, 0.30); g.fanal(pc + T @ A(0, 9, 0), LL, 0.40, 14); return pc

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=72, y0=51, alt=57.5); o = cosse(pose, a=(0.6, 0.4, 0.4)); z = tria(pose, q=0, a=2.0, f=-1.6, c=0.6, d=-0.4); botes(g, pose, (2.5, 9.0 + o[1], -1.0), BOT, 1.8, 4.2, 3.6, 4.4, PANT, r=(2.4, 2.0), doblec='#54484e')
    tors = U(ovoide(A(0, 16.2, -1.0) + o, (5.3, 5.4, 4.3)), ovoide(A(0, 11.0, -1.0) + o * 0.6, (5.0, 3.0, 4.2)), k=1.6); vx = tria(pose, q=-0.5, a=-1.4, f=1.8, c=-1.0, d=-0.8); g.posa('tors', tors, BLAU, w=1.05, res=0.15, pell=blau(4)); G = vestit(tors.infla(0.2), 12.6 + o[1], 4.2, (5.3, 4.4), (8.6, 7.8), (o[0] * 0.8, o[2] * 0.8 - 1), (vx, -1.6), 0.7, 7, nu=62, nv=20, a0=30, a1=330, s=7, vent=(vx * 4, 0, -2), passos=160); g.posa('fald', graella(esparraca(fina(G, 4), 0.12, 9, 5)), BLAU, rev=VERM, w=1.1, plec=0.36, pell=blau(6))
    for i, y in enumerate((19.6, 17.8)):
        for s in (-1, 1): p, n = toca(tors, A(1.7 * s, y, 0) + o, (0, 0, -1)); g.posa('bt%d%d' % (i, s), ovoide(p, (0.55, 0.55, 0.3), base((0, 1, 0), n)), OR, w=0.6, brill=0.6, res=0.07)
    for s in (-1, 1): Pc = [toca(tors.infla(0.3), A(x * s, y, 0) + o, (0, 0, -1)) for x, y in ((-4.0, 19.0), (-1.4, 16.8), (1.6, 14.2), (4.0, 12.0))]; g.posa('ban%d' % s, cinta(corba([p for p, n in Pc], pas=7), 1.7, np.array([Pc[min(3, int(round(i / 7)))][1] for i in range(22)]), 0.35), BLAN, w=0.9, pell=drap(BLAN, BLAN2, 5))
    for s in (-1, 1):   # xarreteres
        e = A(5.9 * s, 20.0, -0.6) + o; g.posa('xa%d' % s, ovoide(e, (2.5, 0.95, 2.3), rot((0, 0, 1), -16 * s)), OR, w=0.9, brill=0.45, res=0.11); [g.posa('xf%d%d' % (s, i), con(e + A(2.3 * np.cos(a) * s, -0.3, 2.1 * np.sin(a)), e + A(2.8 * np.cos(a) * s, -2.0, 2.5 * np.sin(a)), 0.42, 0.34), OR, w=0.6, res=0.09) for i, a in enumerate(np.radians((-30, 10, 50, 88)))]
    g.posa('coll', torn([(2.8, 20.0), (4.0, 19.8), (4.5, 21.2), (4.6, 23.0), (3.3, 22.8)], A(0, 0.3, -0.4) + o), VERM, w=0.95, res=0.12, rev=VERM2, pell=drap(VERM, VERM2, 8))
    cc = A(-0.3, 25.4, 0.8) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -5), a=rot((0, 0, 1), -9), f=rot((0, 0, 1), 13), c=rot((0, 0, 1), -8), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 5) @ rot((1, 0, 0), tria(pose, q=9, a=0, f=-8, c=9, d=9)); cap_timbaler(g, cc, T, pose, 1.0, z)
    # el timbal, penjat al davant i inclinat perquè la pell es vegi
    TT = rot((0, 0, 1), tria(pose, q=-10, a=-4, f=-18, c=-13, d=-7)) @ rot((1, 0, 0), 52); ct = A(1.2, 9.4, 7.2) + o * 0.7; pc = timbal(g, ct, TT, 6.9, 9.6, 0.5 if pose == 'a' else 0.0)
    if pose == 'a':   # les ones del cop, a l'aire
        for i, r_ in enumerate((9.0, 11.6)):
            for a0, a1 in ((200, 250), (300, 344), (20, 60), (118, 160)): P = np.array([pc + TT @ A(np.cos(t) * r_, 1.2 + i * 1.4, -np.sin(t) * r_) for t in np.radians(np.linspace(a0 + 14 * i, a1 + 8 * i, 12))]); g.posa('ona%d%d' % (i, a0), tubm(P, (0.62 - 0.14 * i) * np.sin(np.linspace(0.15, np.pi - 0.15, 12)), 7), '#ffe2a0', w=0.7, emet=0.95, ombra=0)
    # les dues masses
    pm = blau(12)
    def massa(nom, m, d, L=9.4): d = d / np.linalg.norm(d); g.posa(nom + 'p', con(m - d * 3.0, m + d * L, 0.55, 0.45), '#b98a58', w=0.95, res=0.11, pell=taques('#c49762', '#8a6038', 1.4, 0.2, 4)); t = m + d * (L + 1.2); g.posa(nom + 'b', rugos(ovoide(t, (2.1, 2.3, 2.1), base(d)), 0.08, 0.7, 3), '#fff0c4', w=1.0, emet=0.5, ombra=0, res=0.11, pell=drap('#fff3cf', '#f0b45c', 5, 0.6)); g.glow(t, 4.6, LL, 0.5); return d
    sh = A(5.4, 18.8, -0.4) + o; co, m, d = gest(pose, q=((11.4, 14.6, 2.4), (14.0, 17.0, 7.0), (0.10, 1, 0.05)), a=((11.8, 16.0, 3.0), (13.0, 17.6, 9.0), (-0.90, -0.25, 0.45)), f=((11.6, 16.4, 0.6), (15.2, 19.6, 4.0), (0.5, 1, 0.0)), c=((11.2, 14.4, 1.8), (13.6, 16.4, 6.4), (0.16, 1, 0.05)), d=((11.6, 14.8, 3.2), (14.2, 17.6, 7.8), (0.04, 1, 0.05))); co, m = co + o, m + o; d = massa('ma', m, d, 9.4 if pose != 'a' else 7.6); agafa(g, '1', -1, sh, co, m, d, 0.55, BLAN, BLAU, 1.35, (2.6, 2.4, 2.2, 2.7), VERM, pm)
    sh = A(-5.4, 18.8, -0.4) + o; co, m, d = gest(pose, q=((-11.0, 14.6, 2.0), (-12.2, 14.0, 7.4), (0.86, -0.08, 0.50)), a=((-11.8, 21.8, 0.4), (-13.4, 27.4, 3.8), (-0.32, 1, 0.15)), f=((-11.4, 16.2, 1.6), (-13.8, 20.0, 5.0), (-0.6, 0.9, 0)), c=((-10.8, 14.4, 2.8), (-11.8, 13.4, 8.2), (0.86, -0.02, 0.50)), d=((-11.2, 14.8, 1.2), (-12.6, 14.6, 6.6), (0.86, -0.14, 0.50))); co, m = co + o, m + o; d = massa('mb', m, d, 9.4 if pose in ('a', 'f') else 6.6); agafa(g, '2', 1, sh, co, m, d, 0.55, BLAN, BLAU, 1.35, (2.6, 2.4, 2.2, 2.7), VERM, blau(13))
    return g

NOMS = {'timbaler': '', 'timbaler_a': 'a', 'timbaler_f': 'f', 'timbaler_c': 'c', 'timbaler_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
