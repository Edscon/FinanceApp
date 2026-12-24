# La Mandràgora: qui la sent cridar es mor, i ella ho sap; per això demana silenci. A l'altra mà, la corretja del gos que la va arrencar.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    """v = 1: el crit, amb les mans a la cara."""
    g = Figura(gir=-22, cap=9, **(dict(U=46, alt=52, y0=45) if v else {})); ARR, ARR2, POT, BLAU, FUL, FLOR, CUIR = '#a58a6c', '#7e6650', '#b8ab94', '#4d6076', '#5f7142', '#b48cff', '#74402f'; R = np.random.default_rng(6)
    # --- pot d'apotecari esquerdat
    O = A(0, 0.9, 0); T = rot((0, 0, 1), 4); q = lambda *v: O + T @ A(*v); perf = [(0, 0), (5.3, 0), (5.7, 0.5), (5.55, 1.4), (5.0, 2.6), (4.8, 6.0), (5.1, 9.2), (5.8, 10.6), (5.7, 11.4), (4.9, 11.9), (4.9, 12.7), (5.5, 13.2), (5.3, 13.6), (4.4, 13.5), (4.2, 12.2), (4.6, 10.6), (4.2, 6.0), (4.5, 1.4), (0, 1.0)]
    pot = torn(perf, O, T); fb = lambda a: T @ rot((0, 1, 0), a); br = [(-2.6, -1.5), (-2.2, 0.6), (-2.9, 1.7), (-1.2, 2.5), (-0.7, 3.9), (0.6, 2.8), (1.9, 3.4), (2.5, 1.5), (2.1, 0.2), (2.7, -1.5)]; os_ = [(-1.6, -1), (1.5, -1.2), (1.9, 0.8), (0.4, 1.5), (-0.9, 1.1)]
    fora = treu(pot, placa(br, 4, O + fb(26) @ A(0, 0, 5), fb(26), r=0.02), placa(np.array(br) * 0.85, 4, O + fb(-52) @ A(0, 0, 5), fb(-52), r=0.02), placa(np.array(os_) * 1.1, 4, O + fb(-30) @ A(0, 13.4, 5), fb(-30), r=0.02))
    def pell(V, N):
        L = (V - O) @ T; y = L[:, 1]; a = np.arctan2(L[:, 0], L[:, 2]); n = soroll3(V * 0.8, 3) * 0.12; f = np.abs(y - 2.3 + n) < 0.28; f |= np.abs(y - 9.7 + n) < 0.24; f |= (np.abs(y - 10.35 + 0.42 * np.sin(a * 11)) < 0.17); C = np.where(f[:, None], hexa(BLAU), hexa(POT)); k = st(0.15, 0.3, soroll3(V * 0.5, 12))[:, None] * 0.35; return C * (1 - k) + hexa('#7d6f5e') * k
    g.posa('pot', rugos(fora, 0.05, 1.5, 4), POT, w=1.15, brill=0.3, res=0.085, rev='#2a2220', pell=pell); g.posa('potf', torn([(0, 0.6), (4.1, 1.0), (4.0, 12.4), (0, 12.4)], O, T), '#1c1514', w=0, pla=1)
    for P, w in (([(28, 4.6), (34, 5.6), (30, 6.8), (37, 7.9)], 0.3), ([(-32, 11.7), (-26, 10.9), (-30, 10.0), (-24, 9.0)], 0.32)): g.raya([q(np.sin(np.radians(a)) * 4.95, y, np.cos(np.radians(a)) * 4.95) for a, y in P], w, marge=0.9)
    # etiqueta: una calavera
    from maq import _poli
    cra = np.array([(-1.0, 0.15), (-1.05, 0.85), (-0.7, 1.4), (0.0, 1.62), (0.7, 1.4), (1.05, 0.85), (1.0, 0.15), (0.62, -0.12), (0.58, -0.62), (0.2, -0.7), (0.15, -0.4), (-0.1, -0.4), (-0.15, -0.7), (-0.58, -0.62), (-0.62, -0.12)])
    def pet(V, N):
        L = (V - O) @ T; x = (np.degrees(np.arctan2(L[:, 0], L[:, 2])) + 8) / 11.4 * 0.86; y = (L[:, 1] - 6.75) * 0.86; f = _poli(x.astype(f4), y.astype(f4), cra) < 0
        for s_ in (-1, 1): f &= np.hypot((x - 0.45 * s_) / 0.32, (y - 0.62) / 0.36) > 1
        f &= ~((np.abs(x) < 0.13) & (np.abs(y - 0.16) < 0.17))
        for s_ in (-1, 1): u_ = x * 0.94 + s_ * (y + 1.12) * 0.34; w_ = -s_ * x * 0.34 + (y + 1.12) * 0.94; f |= (np.abs(w_) < 0.17) & (np.abs(u_) < 1.45); f |= (np.hypot(np.abs(u_) - 1.45, np.abs(w_) - 0.17) < 0.24)
        return np.where(f[:, None], hexa('#3a2a2a'), hexa('#d6c8aa'))
    G = np.array([[O + T @ rot((0, 1, 0), -8 + 31 * a) @ A(0, 6.5 + 2.35 * b * (1 - 0.05 * np.sin(a * 5)) + 0.14 * np.sin(a * 4), 5.02 + 0.4 * abs(a) ** 6) for b in np.linspace(-1, 1, 60)] for a in np.linspace(-1, 1, 90)]); g.posa('etiq', graella(G), '#d8cbae', rev='#a8997c', w=0.62, pell=pet)
    # --- arrels que han rebentat el pot per caminar
    def arrel(nom, P, r0, r1, col=ARR2, w=0.8): P = corba(P, pas=9); t = np.linspace(0, 1, len(P)); g.posa(nom, tubm(P, (r0 + (r1 - r0) * t ** 0.8) * (1 + 0.09 * np.sin(t * 23 + r0 * 9)), 11), col, w=w)
    f1, f2 = lambda *v: O + fb(26) @ A(*v), lambda *v: O + fb(-52) @ A(*v)
    arrel('r1', [f1(0, 2.0, 3.0), f1(0.2, 1.9, 5.6), f1(0.5, 0.5, 7.6), f1(1.2, -0.45, 9.6)], 1.7, 0.4, ARR, 0.95); arrel('r1b', [f1(-0.6, 1.4, 4.5), f1(-1.4, 0.8, 6.6), f1(-2.4, -0.3, 8.2), f1(-3.4, -0.5, 8.6)], 1.0, 0.22, ARR); arrel('r1c', [f1(0.8, 1.6, 4.5), f1(2.2, 0.9, 6.2), f1(3.2, -0.35, 7.4), f1(4.4, -0.55, 7.6)], 0.95, 0.2, ARR)
    arrel('r2', [f2(0, 2.0, 3.0), f2(-0.2, 1.8, 5.6), f2(-0.6, 0.4, 7.6), f2(-1.4, -0.5, 9.2)], 1.6, 0.35, ARR, 0.95); arrel('r2b', [f2(0.6, 1.4, 4.4), f2(1.6, 0.7, 6.4), f2(2.6, -0.4, 7.7), f2(3.3, -0.5, 8.6)], 0.95, 0.2, ARR)
    # --- cos i cara d'arrel
    c = A(-0.7, 21.6, 0.9); Tc = rot((0, 0, 1), 5) @ rot((1, 0, 0), 5); h = lambda *v: c + Tc @ A(*v)
    bas = U(con(q(0, 11.6, 0), h(0, -4.4, 0), 3.7, 3.5), ovoide(h(0, -0.6, 0), (4.5, 4.9, 4.2), Tc), ovoide(h(0.2, 2.6, -0.2), (3.5, 2.4, 3.3), Tc), k=1.8); solc = S(lambda P: bas(P) + (0.20 * np.sin(np.arctan2(P[:, 0] - c[0], P[:, 2] - c[2]) * 9 + 1.6 * np.sin(P[:, 1] * 0.42)) + 0.15 * soroll3(P * A(0.6, 1.6, 0.6), 4)).astype(f4) * 0.8, bas.lo - 0.4, bas.hi + 0.4)
    ulls = [ovoide(h(1.85 * s, 0.35 + 0.35 * v, 4.1), (1.35 + 0.2 * v, 1.0 + 0.75 * v, 1.5), Tc @ rot((0, 0, 1), 16 * s)) for s in (-1, 1)]; bo = ovoide(h(0.05, -3.15 - 0.55 * v, 4.2 - 0.3 * v), (0.95 + 0.85 * v, 0.5 + 2.0 * v, 1.3 + 0.5 * v), Tc); cella = [ovoide(h(1.95 * s, 1.45, 3.75), (2.1, 0.68, 1.05), Tc @ rot((0, 0, 1), 15 * s)) for s in (-1, 1)] + [ovoide(h(1.9 * s, -1.35, 3.1), (1.5, 0.7, 1.0), Tc @ rot((0, 0, 1), 24 * s)) for s in (-1, 1)]; cap = treu(U(solc, *cella, con(h(0, 0.7, 3.8), h(0.05, -1.35, 4.9), 0.5, 0.85), k=0.7), *ulls, bo, k=0.3)
    def pc(V, N): L = (V - c) @ Tc; t = st(-0.2, 0.4, soroll3(V * A(0.9, 0.35, 0.9), 7) + 0.12 * (L[:, 1] - 2.6))[:, None]; C = hexa(ARR) * (1 - t) + hexa(ARR2) * t; k = st(0.35, 0.1, np.minimum.reduce([u(V.astype(f4)) for u in ulls + [bo]]))[:, None]; return C * (1 - 0.75 * k) + hexa('#3a2a26') * 0.75 * k
    g.posa('cap', cap, ARR, w=1.1, res=0.12, pell=pc)
    for s in (-1, 1): g.posa('ull%d' % s, ovoide(h(1.85 * s, 0.35 + 0.35 * v, 3.25), (1.25 + 0.2 * v, 0.95 + 0.7 * v, 0.6), Tc @ rot((0, 0, 1), 16 * s)), '#140d10', w=0, pla=1, res=0.09); g.posa('pup%d' % s, ovoide(h(1.85 * s - 0.42 * (1 - v), 0.18 + 0.45 * v, 3.85), (0.24 + 0.12 * v, 0.42 + 0.12 * v, 0.2), Tc), '#d9b8ff', w=0, emet=1, res=0.05)
    g.posa('bocaf', ovoide(h(0.05, -3.15 - 0.55 * v, 3.3 - 1.2 * v), (0.95 + 0.95 * v, 0.5 + 2.1 * v, 0.5), Tc), '#140d10', w=0, pla=1, res=0.09)
    for a0, y0, y1, o in ((-62, 3.4, -9.0, 0), (-40, 3.6, 1.8, 1), (-36, -2.4, -9.6, 2), (-12, 4.0, 2.2, 3), (10, 3.9, 2.4, 4), (-14, -5.2, -9.8, 5), (34, 3.4, 1.9, 6), (58, 3.0, -4.0, 7), (30, -6.4, -10.0, 8), (-84, 2.0, -7.0, 9)):
        L = []
        for y in np.linspace(y0, y1, max(5, int(abs(y1 - y0) * 1.6))): a = np.radians(a0 + 7 * np.sin(y * 0.8 + o)); d = Tc @ A(np.sin(a), 0, np.cos(a)); L.append(toca(bas, h(0, y, 0), -d)[0] + d * 0.1)
        g.raya(L, 0.32 if o in (0, 2, 7) else 0.25, marge=0.7)
    for i, (a, y, l) in enumerate(((-78, -2.6, 3.2), (84, -4.6, 2.6), (-50, -6.4, 2.2), (70, 1.4, 1.6))): r = np.radians(a); d = A(np.sin(r), 0, np.cos(r)); arrel('pel%d' % i, [h(*(d * 3.0 + A(0, y, 0))), h(*(d * 4.4 + A(0, y - 0.2, 0))), h(*(d * (3.6 + l) + A(0, y - 1.2, 0)))], 0.5, 0.08, ARR2, 0.6)
    if not v:
        # --- dit als llavis: el braç que demana silenci
        wr = h(1.7, -8.2, 6.6); g.posa('br2', U(tub([h(3.0, -5.6, 0.4), h(7.6, -8.6, 2.0), h(5.6, -10.4, 5.4), wr], [1.45, 1.2, 1.05, 0.9], k=0.5), esfera(h(7.8, -8.7, 2.0), 1.35), k=0.5), ARR, w=0.95, res=0.13, pell=pc)
        g.posa('palm2', ovoide(h(1.25, -6.7, 6.9), (1.5, 1.7, 1.0), Tc @ rot((0, 0, 1), 14)), ARR, w=0.9, res=0.1); g.posa('index', tubm(corba([h(0.75, -5.9, 7.2), h(0.45, -4.5, 7.6), h(0.2, -3.0, 7.4), h(0.1, -1.5, 6.9)], pas=9), np.interp(np.linspace(0, 1, 28), [0, 0.3, 0.42, 0.55, 0.9, 1], [0.78, 0.66, 0.76, 0.62, 0.5, 0.18]), 12), ARR, w=0.85); g.raya([h(-0.1, -4.35, 8.25), h(0.4, -4.25, 8.35), h(0.95, -4.4, 8.2)], 0.24, marge=0.6)
        for i, (x, y) in enumerate(((1.75, -5.3), (2.45, -5.9), (2.85, -6.7))): P = corba([h(x, y - 0.3, 7.0), h(x + 0.15, y + 0.75, 7.8), h(x - 0.45, y + 0.3, 8.5), h(x - 1.0, y - 0.5, 8.2)], pas=8); g.posa('dq%d' % i, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.3, 0.7, 1], [0.6, 0.62, 0.55, 0.4]), 11), ARR, w=0.75)
        g.posa('polz', tubm(corba([h(0.3, -7.2, 7.2), h(-0.5, -6.4, 7.9), h(0.1, -5.6, 8.5), h(1.0, -5.7, 8.7)], pas=8), np.interp(np.linspace(0, 1, 25), [0, 0.5, 1], [0.68, 0.62, 0.36]), 11), ARR, w=0.75)
        # --- l'altra mà, amb la corretja i el collar buit
        m = A(-9.8, 12.4, 4.6); co = h(-8.0, -7.4, 0.6); eix = A(0.35, 1, 0.1); c1 = puny(g, 'ma1', m, eix, m - co + A(0, 0.6, 0.6), ARR, 0.3, 0.82, ma=1, w=0.72); g.posa('br1', U(tub([h(-3.0, -5.0, 0.4), co, c1], [1.4, 1.1, 0.85], k=0.5), esfera(co, 1.25), k=0.5), ARR, w=0.95, res=0.13)
        P = corba([m + A(0.9, 3.0, 0.2), m + A(1.6, 3.4, 0.6), m + A(1.0, 1.6, 0.3), m, m + A(-0.6, -2.4, 0.2), m + A(-1.6, -5.0, 0.8), m + A(-1.0, -7.0, 1.2)], pas=9); g.posa('corr', cinta(P, 0.75, A(0.3, 0.1, 1), 0.2), CUIR, w=0.6); cc = m + A(-0.9, -8.9, 1.4); Bk = base((0.12, 1, 0.1), (0.4, 0, 1)); g.posa('collar', aro(cc, 1.7, 2.12, 0.62, Bk @ rot((1, 0, 0), 62)), CUIR, w=0.85, res=0.09, rev='#3c211b')
        for k in range(8): a = np.radians(-150 + 40 * k); d = Bk @ rot((1, 0, 0), 62) @ A(np.sin(a), 0, np.cos(a)); g.posa('pun%d' % k, con(cc + d * 2.05, cc + d * 2.95, 0.3, 0.05), '#b9b2aa', w=0.42, res=0.06, brill=0.4)
        g.posa('anec', anella(cc + A(0.1, 1.75, 0), 0.5, 0.14, (0.3, 0, 1)), '#b58f4a', w=0.4, brill=0.4); g.posa('xapa', torn([(0, -0.1), (0.72, -0.1), (0.72, 0.1), (0, 0.1)], cc + A(0.35, -2.7, 0.9), base((0.2, 0.1, 1), (0, 1, 0))), '#b58f4a', w=0.5, res=0.07, brill=0.5)
    else:   # les dues mans a les galtes; la corretja, a terra
        for e in (-1, 1):
            wr = h(5.0 * e, -6.6, 3.0); g.posa('br%d' % e, U(tub([h(3.2 * e, -5.8, 0.4), h(8.8 * e, -9.4, 0.8), wr], [1.45, 1.2, 0.95], k=0.5), esfera(h(8.8 * e, -9.4, 0.8), 1.3), k=0.5), ARR, w=0.95, res=0.13, pell=pc); ma(g, 'mà%d' % e, wr, Tc @ A(-0.16 * e, 1, 0.12), Tc @ A(0.75 * e, 0.05, 0.75), ARR, k=0.98, corb=0.12, sep=10, polze=-e, llarg=1.12, w=0.75)
        cc = A(-9.6, 0.7, 6.4); Bk = rot((0, 1, 0), 20) @ rot((1, 0, 0), 8); g.posa('collar', aro(cc, 1.7, 2.12, 0.62, Bk), CUIR, w=0.85, res=0.09, rev='#3c211b'); P = corba([cc + A(1.6, 0.3, -1.0), cc + A(3.0, 0.1, -2.4), cc + A(1.6, 0.0, -4.4), cc + A(3.4, 0.0, -6.2)], pas=8); g.posa('corr', cinta(P, 0.75, A(0.2, 1, 0.2), 0.2), CUIR, w=0.6)
        for k in range(8): a = np.radians(-150 + 40 * k); d = Bk @ A(np.sin(a), 0, np.cos(a)); g.posa('pun%d' % k, con(cc + d * 2.05, cc + d * 2.95, 0.3, 0.05), '#b9b2aa', w=0.42, res=0.06, brill=0.4)
    # --- fulles, flors i fruits
    LL = [((-0.6, 0.5), (-4.0, 8.6), (-9.4, 10.0), (-13.4, 5.6), -1.6, '#4a5a37', 2.5, (0.2, 1, 0.5)), ((0.6, 0.5), (4.2, 8.2), (9.6, 9.2), (13.0, 4.4), -1.6, '#4a5a37', 2.5, (-0.2, 1, 0.5)), ((-0.3, 0.6), (-1.6, 7.2), (-3.4, 11.8), (-7.0, 13.4), -1.2, '#53653d', 2.4, (1, 0.4, 0.3)), ((0.3, 0.6), (1.6, 7.0), (3.6, 11.0), (7.4, 12.4), -1.2, '#53653d', 2.4, (1, -0.4, 0.3)),
          ((-0.8, 0.2), (-4.4, 5.6), (-8.6, 5.0), (-11.8, 0.2), 0.8, FUL, 2.4, (0.3, 1, 0.6)), ((0.8, 0.2), (4.6, 5.4), (8.8, 4.4), (11.4, -0.8), 0.8, FUL, 2.4, (-0.3, 1, 0.6)), ((-0.5, 0.0), (-2.9, 4.2), (-5.6, 3.6), (-7.2, -1.0), 2.4, '#6d7f49', 2.0, (0.4, 1, 0.8)), ((0.5, 0.0), (3.0, 4.0), (5.4, 3.0), (6.8, -1.6), 2.4, '#6d7f49', 2.0, (-0.4, 1, 0.8))]
    for i, (p0, p1, p2, p3, z, col, w_, sd) in enumerate(LL): fulla(g, 'fu%d' % i, [h(x * (1 - 0.30 * v), 3.6 + y * (1 + 0.16 * v) + 0.34 * v * abs(x), z * t_) for (x, y), t_ in ((p0, 0.4), (p1, 0.8), (p2, 1.0), (p3, 1.1))], w_, col, Tc @ A(*sd), rev=col, plec=0.22, ona=0.09, forma=((0, 0.16), (0.14, 0.26), (0.35, 0.82), (0.6, 1.0), (0.85, 0.62), (1, 0.03)), w=0.95, omb=0.7, nervi=0.3)
    for i, (a, l, y) in enumerate(((-34, 3.4, 6.6), (30, 3.0, 8.4), (96, 3.4, 11.0), (-96, 1.4, 12.2))):
        r = np.radians(a); d = A(np.sin(r), 0, np.cos(r)); p = h(*(d * l + A(0, y, 0.6))); g.posa('tj%d' % i, tubm(corba([h(*(d * 0.6 + A(0, 4.2, 0.3))), h(*(d * l * 0.6 + A(0, y * 0.75 + 0.8, 0.5))), p], pas=7), 0.2, 7), '#66733f', w=0.45); B = Tc @ base(d * 0.55 + A(0, 0.75, 0.3), (0.1, 0, 1))
        g.posa('fl%d' % i, torn([(0, -0.3), (0.5, -0.2), (0.85, 0.7), (1.5, 1.7), (1.35, 1.75), (0.6, 0.8), (0, 0.2)], p, B, ang=lambda a_, r_, y_: 1 + 0.16 * np.cos(a_ * 5) * (y_ > 0.6)), FLOR, w=0.6, emet=0.8, res=0.08, rev='#e8d6ff'); g.glow(p + B @ A(0, 1.0, 0), 2.6, FLOR, 0.42)
    g.fanal(h(0, 7.4, 5.0), FLOR, 0.6 + 0.4 * v, 6.5); g.glow(h(0, 7.0, 0), 7.5, FLOR, 0.24 + 0.16 * v)
    if v: g.glow(h(0, -3.4, 4), 4.2, FLOR, 0.4)
    return g

NOMS = {'mandragora': 0, 'mandragora_crida': 1}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
