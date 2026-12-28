# La Víbria: un drac que va guardar un tresor tants segles que ja no recorda de qui era. En té prou amb la corona, i la porta penjada d'una banya.
import sys
from heroi import *
ESC, ESC2, ESC3, VEN, VEN2, ALA, ALA2, INT, BAN, BAN2, OR, OR2, LL, LLB, DENT = '#7c1a28', '#2c0b19', '#b83a38', '#a8754a', '#54302a', '#3a1826', '#190b14', '#a8402c', '#3c3440', '#1a141e', '#e4ad4a', '#84502a', '#ff8a22', '#ffd27a', '#efe2c4'
FO = ('#f0521a', '#ffb02e', '#fff4c4')
pel = lambda s=4, m=2.6: taques(ESC, ESC2, m, 0.12, s, 0.3); banya = taques(BAN, BAN2, 2.2, 0.15, 5, 0.3, (1, 0.5, 1)); dor = taques(OR, OR2, 1.7, 0.2, 5)

def escata(g, s_, P, d, r=0.9, w=0.42):
    """Unes quantes escates dibuixades: un arc curt a cada punt, i prou."""
    for x, y in P:
        p, n = toca(s_, A(*x) if np.ndim(x) else A(x, y, 0), d); B = base((0, 1, 0), n); g.raya([p + n * 0.05 + B @ A(np.sin(a) * r, -np.cos(a) * r * 0.9, 0) for a in np.linspace(-1.25, 1.25, 7)], w, marge=0.9)

def testa(g, c, T, obre=16.0, k=1.0, foc=0.4, ull=1.0):
    """El cap: morro llarg, celles que fan ombra als ulls i dues banyes que tiren enrere."""
    X = lambda *v: c + T @ (A(*v) * k); R_ = lambda *r: tuple(np.array(r) * k); tz = T @ A(0, 0, 1)
    dalt = U(ovoide(X(0, 1.6, -0.6), R_(4.3, 3.7, 4.2), T), con(X(0, 1.3, 1.6), X(0, 0.75, 7.2), 3.0 * k, 2.0 * k), ovoide(X(0, 0.95, 8.2), R_(2.2, 1.6, 1.9), T), *[ovoide(X(1.15 * s, 2.0, 8.5), R_(0.85, 0.75, 1.1), T) for s in (-1, 1)], *[con(X(1.5 * s, 3.1, 4.2), X(3.9 * s, 4.5, -0.6), 0.75 * k, 1.25 * k) for s in (-1, 1)], k=0.8 * k)
    dalt = treu(dalt, pla(X(0, -0.5, 0), T @ A(0, 1, 0)), k=0.25 * k); dalt = treu(dalt, *[ovoide(X(1.2 * s, 2.35, 9.7), R_(0.42, 0.38, 0.8), T @ rot((0, 0, 1), 24 * s)) for s in (-1, 1)], k=0.1)
    def pd(V, N): L = (V - c) @ T / k; C = pel(4, 2.8)(V, N); C += (hexa(ESC3) - C) * (st(0.2, 0.75, N @ T[:, 1]) * 0.55)[:, None]; return C + (hexa('#4a0f18') - C) * (st(-0.3, -0.6, N @ T[:, 1]) * st(0.6, 0.1, L[:, 1]))[:, None]
    g.posa('cap', dalt, ESC, w=1.2, res=0.13, pell=pd, brill=0.15)
    # la barra: s'obre més quan bufa
    Tm = T @ rot((1, 0, 0), obre); h = X(0, -0.4, -1.0); Y = lambda *v: h + Tm @ (A(*v) * k); bx = U(ovoide(Y(0, -0.9, 0.9), R_(3.5, 1.9, 3.0), Tm), con(Y(0, -0.8, 2.0), Y(0, -0.55, 7.4), 2.4 * k, 1.55 * k), ovoide(Y(0, -0.6, 8.3), R_(1.7, 1.15, 1.5), Tm), *[con(Y(1.9 * s, -1.3, 1.6), Y(3.6 * s, -3.3, -0.6), 1.1 * k, 0.12 * k) for s in (-1, 1)], con(Y(0, -1.2, 8.0), Y(0, -3.3, 8.6), 1.0 * k, 0.15 * k), k=0.7 * k)
    bx = treu(bx, pla(Y(0, 0, 0), Tm @ A(0, -1, 0)), k=0.2 * k); bx = treu(bx, con(Y(0, 0.5, 2.0), Y(0, 0.5, 7.6), 1.9 * k, 1.05 * k), k=0.2 * k)
    g.posa('barra', bx, ESC, w=1.1, res=0.13, pell=lambda V, N: (lambda C, t: C + (hexa('#ffb040') - C) * t[:, None])(pel(9, 2.4)(V, N), st(0.3, 0.7, N @ Tm[:, 1]) * st(9.0, 3.0, ((V - h) @ Tm / k)[:, 2]) * min(1, foc + 0.3)))
    g.posa('gola', ovoide(X(0, -0.9, 2.8), R_(2.1, 1.0 + 0.05 * obre, 2.6), T), '#ff9a2e', w=0, emet=0.9, ombra=0, res=0.12); g.glow(X(0, -1.2, 6.5), (4.5 + 5 * foc) * k, LL, 0.55); g.fanal(X(0, -2.0, 8), LLB, 0.5 + foc, 9)
    for s in (-1, 1):   # quatre dents grosses per banda, no una filera
        for i, (z, L) in enumerate(((8.6, 1.7), (6.6, 1.2), (4.8, 1.0))): x = np.interp(z, [3, 7, 9], [2.55, 1.85, 1.35]); p = X(x * s, -0.35, z); g.posa('dt%d%d' % (s, i), con(p, p + T @ A(0.08 * s, -L, 0.15) * k, 0.46 * k, 0.05), DENT, w=0.6, res=0.08)
        for i, (z, L) in enumerate(((7.9, 1.3), (5.6, 1.0))): x = np.interp(z, [3, 7, 9], [2.1, 1.5, 1.1]); p = Y(x * s, -0.1, z); g.posa('db%d%d' % (s, i), con(p, p + Tm @ A(0, L, 0) * k, 0.42 * k, 0.05), DENT, w=0.55, res=0.08)
        p, n = toca(dalt, X(2.05 * s, 2.35, 0), -tz, 60); p = p + T @ A(0.35 * s, -0.55, 0.1) * k; Bu = base(T @ A(0, 1, 0), T @ A(0.55 * s, 0.15, 1)); m = [(-1.45 * s, -0.55), (1.45 * s, 0.75 * ull), (1.6 * s, 0.35), (0.7 * s, -0.55 * ull), (-0.5 * s, -0.85 * ull)]; m = m if s < 0 else m[::-1]; m = m[::-1]
        g.posa('ull%d' % s, placa([(x * k, y * k) for x, y in m], 0.6, p, Bu, r=0.05), '#ffe98a', w=0.7, emet=1, ombra=0, res=0.06); g.posa('nin%d' % s, ovoide(p + Bu @ A(0.25 * s, -0.12, 0.42), (0.2 * k, 0.52 * k * ull, 0.2), Bu), '#3a0a08', w=0, ombra=0, res=0.05); g.glow(p + Bu @ A(0, 0, 0.8), 2.8 * k, LL, 0.6)
        # la banya: gruixuda, amb anells només a la base
        P = corba([X(2.3 * s, 4.0, -1.0), X(4.3 * s, 7.2, -3.2), X(5.6 * s, 11.0, -4.4), X(5.0 * s, 15.0, -3.8), X(3.2 * s, 17.4, -2.2)], pas=8); g.posa('bn%d' % s, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.3, 0.75, 1], [1.75, 1.5, 0.85, 0.08]) * k, 12), BAN, w=1.1, brill=0.25, pell=banya)
        for i in (3, 6, 9): d_ = P[i + 1] - P[i - 1]; g.raya([P[i] + base(d_, tz) @ A(np.sin(a), 0, np.cos(a)) * 1.62 * k * (1 - 0.018 * i) for a in np.linspace(-1.5, 1.5, 9)], 0.42, marge=0.9)
        for i, (y, z, L) in enumerate(((1.4, -1.6, 4.4), (-0.9, -1.0, 3.6))): p = X(3.6 * s, y, z); g.posa('ga%d%d' % (s, i), con(p, p + T @ A(L * s, 0.9 - 0.9 * i, -2.6) * k, 1.0 * k, 0.08), BAN, w=0.9, res=0.11, pell=banya)
    return X, P

def ala_plegada(g, s, S_, W, F, mou_=0.0):
    """Una ala mig plegada, que li cau com una capa."""
    E = [S_] + F
    for i in range(len(E) - 1):
        a, b = E[i], E[i + 1]; G = np.zeros((21, 17, 3)); fe = 0.03 if i == 0 else 0.20
        for u in range(21):
            t = u / 20; e = a * (1 - t) + b * t; m = 1 - fe * np.sin(np.pi * t) ** 0.8
            for w in range(17): q = w / 16 * m; G[u, w] = W + (e - W) * q + A(0, 0, -1.5 * np.sin(np.pi * t) * np.sin(np.pi * min(1, q)) ** 0.7)
        # més clara cap a baix, com si li passés la llum del foc
        so = lambda V, N, W=W: (lambda C, d: C + (hexa(INT) - C) * (st(9, 24, d) * 0.75)[:, None])(drap(ALA, ALA2, 6 + i, 0.35)(V, N), np.linalg.norm(V - W, axis=1)); g.posa('me%d%d' % (s, i), graella(fina(G, 2)), ALA, rev=ALA2, w=1.1, grup='ala%d' % s, plec=0.0, pell=so)
    for i, f in enumerate(F): g.posa('os%d%d' % (s, i), tubm(corba([W, W * 0.5 + f * 0.5 + A(0.7 * s, 0.6, 0.5), f], pas=8), np.linspace(0.85, 0.22, 17), 8), ESC2, w=0.85)
    g.posa('hu%d' % s, tubm(corba([S_, (S_ + W) / 2 + A(1.2 * s, -0.8, -0.2), W], pas=8), np.linspace(1.9, 1.2, 17), 11), ESC, w=1.05, pell=pel(12)); g.posa('ur%d' % s, tubm(corba([W, W + A(0.9 * s, 2.4, 0.6), W + A(-0.2 * s, 4.9, 1.4)], pas=7), np.linspace(1.15, 0.08, 15), 9), BAN, w=0.95, pell=banya)

def fes(pose=''):
    g = Figura(gir=-24, cap=8, U=84, y0=60, alt=68); o = cosse(pose, a=(0.8, -0.4, 1.6), f=(-1.6, -0.4, -1.8)); z = tria(pose, q=0, a=-1.6, f=2.6, c=-1.0, d=0.8); ob = tria(pose, q=0.0, a=1.0, f=0.45, c=0.12, d=-0.05)
    # les ales, darrere de tot
    for s in (-1, 1):
        S_ = A(4.0 * s, 18.4, -3.0) + o; W = A((11.2 + 3.4 * ob) * s, 27.5 + 3.0 * ob, -4.6) + o; F = [A((15.6 + 6.5 * ob) * s + z * 0.5, 13.5 + 5.0 * ob, -4.0), A((14.6 + 4.0 * ob) * s + z * 0.8, 4.4 + 4.5 * ob, -5.0), A((8.6 + 2.2 * ob) * s + z * 0.8, 1.4 + 2.5 * ob, -6.0), A(3.0 * s + z * 0.5, 4.6, -5.4)]
        ala_plegada(g, s, S_, W, F)
    # la cua: surt per darrere i torna cap endavant, amb la punta encesa
    P = corba([A(0, 8.4, -4.0) + o * 0.5, A(-5.0, 3.0, -7.4), A(-12.5, 1.5 + z * 0.2, -3.6), A(-17.6, 3.2 + z * 0.4, 1.0), A(-18.4 + z * 0.3, 8.0 + z * 0.5, 2.0)], pas=10); g.posa('cua', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.4, 1], [3.1, 1.9, 0.55]), 13), ESC, w=1.1, pell=pel(14, 2.4)); q = P[-1]; d = P[-1] - P[-4]; d /= np.linalg.norm(d); g.posa('cup', placa([(-0.6, 0), (0.6, 0), (2.4, 2.2), (0.9, 3.0), (0, 5.6), (-0.9, 3.0), (-2.4, 2.2)], 0.8, q, base(d, (0.2, 0, 1)), r=0.08, bisell=0.4), BAN, w=1.05, res=0.12, pell=banya)
    for i in (8, 13, 18, 23, 28): n_ = A(0, 1, 0); r_ = np.interp(i / (len(P) - 1), [0, 0.4, 1], [3.1, 1.9, 0.55]); g.posa('cp%d' % i, con(P[i] + n_ * r_ * 0.7, P[i] + n_ * (r_ + 1.6) + (P[i + 1] - P[i]) * 0.9, 0.8, 0.06), BAN, w=0.8, res=0.1, pell=banya)
    # potes: cuixa grossa i tres urpes
    for s, (p, a, t) in zip((-1, 1), peus(pose, 4.4, 4.6)):
        B = rot((0, 1, 0), a) @ rot((1, 0, 0), t); p = p + A(0, 0.6, 0); X = lambda *v: p + B @ A(*v); hp = A(3.4 * s, 9.4, -0.4) + o * 0.6; ge = (hp + X(0, 3, 0)) / 2 + A(0.9 * s, 0.6, 2.0)
        g.posa('cu%d' % s, U(ovoide((hp + ge) / 2, (3.3, 3.9, 3.6)), con(ge, X(0, 1.8, -0.7), 2.3, 1.6), k=1.2), ESC, w=1.1, res=0.14, pell=pel(5 + s)); g.posa('pe%d' % s, U(ovoide(X(0, 0.8, 0.6), (2.1, 1.5, 2.5), B), *[con(X(0.5 * x, 0.7, 1.2), X(1.45 * x, 0.35, 3.8), 1.05, 0.85) for x in (-1, 0, 1)], k=0.5), ESC, w=1.05, res=0.13, pell=pel(8 + s)); [g.posa('un%d%d' % (s, x), con(X(1.45 * x, 0.5, 4.0), X(1.75 * x, -0.25, 6.0), 0.72, 0.05), BAN, w=0.8, res=0.1, pell=banya) for x in (-1, 0, 1)]
    # el cos i el ventre de plaques
    tors = U(ovoide(A(0, 15.6, 0) + o, (6.1, 5.4, 4.9)), ovoide(A(0, 10.0, 0.3) + o * 0.6, (5.6, 4.0, 4.8)), con(A(0, 18.5, -0.3) + o, A(0, 23.5, 0.4) + o * 1.15, 3.9, 3.0), k=1.7); g.posa('tors', tors, ESC, w=1.15, res=0.15, pell=pel(3, 3.0))
    ve = comu(tors.infla(0.5), U(con(A(0, 25.0, 6.0) + o, A(0, 16.0, 7.6) + o, 3.6, 5.3), con(A(0, 16.0, 7.6) + o, A(0, 8.0, 8.2) + o * 0.6, 5.3, 5.6), k=1.0), k=0.4); calor = lambda V, N: (lambda C, t: C + (hexa('#ffb648') - C) * t[:, None])(taques(VEN, VEN2, 2.4, 0.15, 6, 0.3)(V, N), st(14.0, 22.0, V[:, 1]) * (0.35 + 0.6 * max(0, ob)))
    g.posa('ven', ve, VEN, w=1.0, res=0.13, pell=calor)
    for y, a in ((21.4, 1.9), (18.9, 2.7), (16.1, 3.3), (13.1, 3.5), (10.2, 3.4), (7.8, 2.6)): L = [toca(ve, A(x, y - 0.06 * x * x, 0) + o * (0.6 + 0.4 * (y - 9) / 12), (0, 0, -1), 60)[0] + A(0, 0, 0.08) for x in np.linspace(-a, a, 11)]; g.raya(L, 0.7, marge=1.2)
    escata(g, tors, [((x, y, 0), 0) for x, y in ((-4.7, 17.4), (-4.4, 14.6), (4.6, 16.6), (4.9, 13.4), (-4.9, 11.6))], (0, 0, -1))
    # els braços, amb les urpes obertes
    for s in (-1, 1):
        sh = A(5.8 * s, 18.0, 0.6) + o
        if s > 0: co, wr, d_, n_ = gest(pose, q=((9.8, 13.9, 0.6), (11.4, 13.4, 5.4), (0.35, 0.25, 1), (0.3, 1, -0.4)), a=((12.0, 17.6, 0.4), (15.6, 21.6, 4.4), (0.45, 1, 0.35), (0.2, 0.2, -1)), f=((11.4, 15.0, 0.6), (15.0, 17.4, 3.8), (0.7, 0.6, 0.3), (0, 0.5, -1)), c=((9.6, 13.6, 0.0), (11.0, 12.6, 4.6), (0.3, 0.1, 1), (0.3, 1, -0.2)), d=((9.9, 14.1, 1.2), (11.6, 14.0, 6.2), (0.35, 0.35, 1), (0.3, 1, -0.5)))
        else: co, wr, d_, n_ = gest(pose, q=((-10.0, 13.8, 0.6), (-10.8, 12.0, 5.6), (0.0, -0.3, 1), (-0.4, 1, 0.3)), a=((-12.0, 16.4, 1.0), (-15.2, 18.6, 6.0), (-0.5, 0.7, 0.6), (0, 0.3, -1)), f=((-10.8, 14.4, 2.4), (-11.4, 17.6, 7.4), (0.2, 1, 0.3), (0, 0.2, 1)), c=((-10.0, 14.0, 1.4), (-10.6, 12.8, 6.6), (0.05, -0.15, 1), (-0.4, 1, 0.1)), d=((-10.1, 13.5, 0.0), (-11.0, 11.2, 4.6), (-0.05, -0.45, 1), (-0.4, 1, 0.4)))
        co, wr = co + o, wr + o; g.posa('br%d' % s, U(ovoide(sh, (3.2, 3.3, 3.2)), con(sh, co, 2.6, 1.9), con(co, wr, 2.0, 1.5), k=0.9), ESC, w=1.1, res=0.14, pell=pel(20 + s)); g.posa('ce%d' % s, con(co + A(0, 0, -0.8), co + A(1.4 * s, 0.4, -3.6), 1.0, 0.06), BAN, w=0.85, res=0.1, pell=banya); ma(g, 'ma%d' % s, wr, A(*d_), A(*n_), ESC, 1.28, corb=0.42, sep=17, dits=3, urpa=BAN2, polze=-s if s > 0 else 1, w=1.0, g=1.05, pell=pel(24 + s, 2.0))
        for i in range(3): q = sh + A((1.6 + 1.0 * i) * s, 2.6 - 1.2 * i, 0.0); g.posa('es%d%d' % (s, i), con(q, q + A(1.5 * s, 2.2 - 0.6 * i, -0.8), 0.85, 0.06), BAN, w=0.8, res=0.1, pell=banya)
    # el cap, i la corona penjada d'una banya
    cc = A(0, 26.6, 2.0) + o * 1.3; T = rot((0, 1, 0), tria(pose, q=16, a=10, f=2, c=13, d=18)) @ rot((0, 0, 1), tria(pose, q=-3, a=0, f=12, c=-5, d=-1)) @ rot((1, 0, 0), tria(pose, q=13, a=-4, f=-14, c=15, d=12)); X, Pb = testa(g, cc, T, tria(pose, q=11.0, a=38.0, f=30.0), 1.06, tria(pose, q=0.3, a=1.0, f=0.2), tria(pose, q=1.0, a=1.15, f=0.55))
    i = 15; Bc = base(Pb[i + 1] - Pb[i - 1], T @ A(0, 0, 1)) @ rot((1, 0, 0), 16) @ rot((0, 0, 1), -14); q = Pb[i] - Bc @ A(0, 0.4, 0); g.posa('co', aro(q, 2.0, 2.55, 0.75, Bc, 0.1), OR, w=0.95, brill=0.55, res=0.1, pell=dor)
    for j in range(6): a = 2 * np.pi * j / 6; n_ = A(np.sin(a), 0, np.cos(a)); g.posa('cr%d' % j, con(q + Bc @ (n_ * 2.3 + A(0, 0.5, 0)), q + Bc @ (n_ * 2.75 + A(0, 3.2, 0)), 0.68, 0.12), OR, w=0.8, brill=0.55, res=0.08, pell=dor)
    if pose == 'a':   # bufa
        B_ = g.R.T; b = X(0, -2.6, 9.5)
        for i, (dx, dy, H, a) in enumerate(((0.6, -0.8, 7.5, -118), (3.2, -2.8, 8.0, -104), (-1.6, -3.0, 7.0, -132))): Bf = B_ @ rot((0, 0, 1), a); [g.posa('fb%d%d' % (i, j), placa(np.array([(-0.5, 0.0), (-0.95, 0.5), (-0.7, 1.05), (-0.95, 1.5), (-0.35, 1.35), (0.05, 2.5), (0.3, 1.5), (0.75, 1.7), (0.7, 1.0), (0.9, 0.5), (0.45, 0.0)]) * H / 2.5 * f_, 0.12, b + B_ @ A(dx, dy, 1.0 + 0.2 * j + 0.05 * i), Bf, r=0.03, suau=True), c_, w=0, emet=1, res=0.09, ombra=0) for j, (c_, f_) in enumerate(zip(FO, (1, 0.7, 0.4)))]
        g.glow(b + B_ @ A(1.5, -3.5, 1), 13, LL, 0.6)
    else: R = np.random.default_rng(5); [(g.posa('gu%d' % i, esfera(p, R.uniform(0.2, 0.42)), '#ffd070', w=0.3, emet=1, ombra=0, res=0.06), g.glow(p, 1.5, LL, 0.4)) for i, p in enumerate(X(R.uniform(-2, 2), R.uniform(-3, 3), R.uniform(10, 14)) for _ in range(5))]
    return g

NOMS = {'vibria': '', 'vibria_a': 'a', 'vibria_f': 'f', 'vibria_c': 'c', 'vibria_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
