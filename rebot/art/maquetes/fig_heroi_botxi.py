# El Botxí: un senglar que feia una feina que no volia fer ningú. Es va posar la caputxa perquè no li veiessin la cara; ara ja no se la sap treure.
import sys
from heroi import *
PELL, PELL2, PELL3, NEG, NEG2, NEG3, CUI, CUI2, FER, FER2, FER3, FUS, FUS2, VER, VER2, OS, OS2, PAN, PAN2, BEN, BEN2, LL = '#75595c', '#33222c', '#ad8a80', '#2b2731', '#0e0b12', '#4c4654', '#6a4231', '#2c1a1d', '#6f6a76', '#26232d', '#a8a6b2', '#5a4334', '#261a1a', '#a3203a', '#3f0c20', '#e6dabf', '#8e7a68', '#34303c', '#15121a', '#b8a78e', '#5f5148', '#ff6a1e'
FO = ('#d8360a', '#ff9a34', '#fff2c8'); osp = taques(OS, OS2, 1.6, 0.18, 6); fer = lambda s=5, m=2.4: taques(FER, FER2, m, 0.17, s, 0.3)
def cuir(s=1, clar=0.0):
    """Pell gruixuda de senglar: clapes i serradures curtes, més clara on toca la llum."""
    def f(V, N): C = drap(PELL, PELL2, s, 0.34, 0.02, 0.62)(V, N); C = C + (hexa(PELL3) - C) * (st(0.10, 0.80, 0.55 * N[:, 1] + 0.30 * soroll3(V * 0.9, s + 5) + clar) * 0.60)[:, None]; return C
    return f
roba = lambda s=1: drap(NEG, NEG2, s, 0.42, -0.05, 0.45)

def testa(g, c, T, cara='', k=1.0):
    """Caputxa negra amb dos forats; el musell i els ullals no hi cabien i surten per sota."""
    X = lambda *v: c + T @ (A(*v) * k); R_ = lambda *r: np.array(r) * k; tz = T @ A(0, 0, 1); ob = {'a': 1.0, 'f': 0.6}.get(cara, 0.10)
    s = U(ovoide(X(0, 1.0, -0.6), R_(5.3, 5.2, 5.0), T), *[ovoide(X(3.4 * x, -2.0, 0.4), R_(2.6, 2.8, 3.2), T) for x in (-1, 1)], k=1.0 * k); g.posa('cap', s, PELL, w=1.1, res=0.14, pell=cuir(3))
    # el musell: llarg, arrugat i amb un disc que fumeja
    m = U(con(X(0, -1.4, 3.0), X(0, -2.0, 8.6), 3.1 * k, 2.35 * k), ovoide(X(0, -0.4, 4.6), R_(2.5, 1.7, 2.8), T), k=0.8 * k); m = treu(m, *[con(X(-3.4, y, z), X(3.4, y, z), 0.34 * k, 0.34 * k) for y, z in ((1.0, 6.2), (0.85, 7.4))], k=0.35 * k); g.posa('mus', rugos(m, 0.10 * k, 1.1 * k, 3), PELL, w=1.15, res=0.12, pell=cuir(8, 0.10)); D = T @ rot((1, 0, 0), 82); q = X(0, -1.9, 8.9); g.posa('nas', torn([(0, -0.7), (2.1, -0.7), (2.75, 0.1), (2.5, 0.75), (0, 0.6)], q, D, ang=lambda a, r, y: 1 + 0.10 * np.cos(2 * a)).escala((k, k, k), q), '#b0736c', w=1.05, res=0.11, pell=taques('#b5776e', '#6e3f46', 1.5, 0.14, 4)); [g.posa('fo%d' % x, ovoide(X(1.05 * x, -1.7, 10.0), R_(0.62, 0.95, 0.75), T @ rot((0, 0, 1), -16 * x)), '#1a0c12', w=0.55, res=0.07) for x in (-1, 1)]
    J = T @ rot((1, 0, 0), 20 * ob); Y = lambda *v: X(0, -3.0, 1.0) + J @ (A(v[0], v[1] + 3.0, v[2] - 1.0) * k); g.posa('bar', U(con(Y(0, -4.3, 2.4), Y(0, -4.5, 7.0), 2.5 * k, 1.55 * k), *[con(Y(2.6 * x, -3.6, 1.6), Y(1.0 * x, -4.4, 6.8), 1.3 * k, 1.0 * k) for x in (-1, 1)], k=0.7 * k), PELL, w=1.1, res=0.13, pell=cuir(9, 0.04)); g.posa('gol', ovoide(X(0, -3.6 - 0.6 * ob, 5.0), R_(2.0, 0.5 + 1.1 * ob, 3.0), T), '#3a0a14', w=0, pla=1, res=0.12)
    for x in (-1, 1):
        # ullals grossos, corbats amunt; l'esquerre, amb un anell d'or, i el dret, escapçat
        P = corba([Y(2.0 * x, -4.0, 5.6), Y(3.5 * x, -3.0, 7.0), Y(4.7 * x, -0.8, 7.4), Y(4.6 * x, 1.6 if x < 0 else 0.5, 6.9)], pas=8); r_ = np.interp(np.linspace(0, 1, len(P)), [0, 0.5, 1], [1.15, 0.95, 0.08 if x < 0 else 0.62]) * k; g.posa('ul%d' % x, tubm(P, r_, 11), OS, w=1.0, brill=0.35, pell=osp)
        if x < 0: i = 13; d = P[i + 1] - P[i - 1]; g.posa('ano', torn([(0.8, -0.42), (1.32, -0.36), (1.32, 0.36), (0.8, 0.42)], P[i], base(d)), '#d9a045', w=0.8, brill=0.5, res=0.08)
        g.posa('dt%d' % x, con(X(1.35 * x, -3.0, 7.0), X(1.5 * x, -4.4, 7.1), 0.42 * k, 0.05), OS, w=0.6, res=0.07, pell=osp)
        # orelles que foraden la caputxa
        a, b = X(4.2 * x, 4.0, -1.2), X((8.0 if x < 0 else 7.2) * x, 6.0, -0.4); L = corba([a, (a + b) / 2 + T @ A(0, 0.8, 0.4), b], pas=7); F = np.array([-0.9, -0.5, 0, 0.5, 0.9]); W = np.interp(np.linspace(0, 1, len(L)), [0, 0.35, 1], [1.5, 2.0, 0.15]) * k; up = T @ A(-0.45 * x, 0.9, 0.0); up /= np.linalg.norm(up); g.posa('or%d' % x, graella(np.array([[L[j] + up * W[j] * u + tz * (0.75 * k * (u * u)) for j in range(len(L))] for u in F])), PELL2, rev='#8a5a5c', w=1.1, pell=cuir(12))
    # la caputxa: tapa de la cella cap amunt i cau pels costats, amb la punta vençuda
    h = U(s.infla(0.75 * k), con(X(0, 4.4, -1.6), X(-0.8, 9.4, -3.6), 3.7 * k, 1.7 * k), con(X(-0.8, 9.4, -3.6), X(-3.4, 11.4, -6.4), 1.7 * k, 0.35 * k), k=1.4 * k); mos = U(ovoide(X(0, -3.4, 5.4), R_(4.1, 3.6, 5.2), T), k=0); h = treu(h, mos, *[ovoide(X(2.35 * x, 1.75, 5.0), R_(1.65, 0.95, 2.0), T @ rot((0, 0, 1), 17 * x)) for x in (-1, 1)], k=0.25 * k); g.posa('cap2', rugos(h, 0.16 * k, 2.0 * k, 4), NEG, w=1.25, res=0.14, pell=roba(6)); f = lambda x, y: toca(h.infla(0.05), X(x, y, 0), -tz)
    for x in (-1, 1): p = X(2.35 * x, 1.75, 4.1); g.posa('ho%d' % x, ovoide(p, R_(1.7, 1.05, 0.5), T @ rot((0, 0, 1), 17 * x)), '#120608', w=0, pla=1, res=0.09)
    fons = ovoide(X(0, 1.75, 0), R_(5.0, 5.0, 4.95), T); ulls(g, fons, X, T, 2.25, 1.65, FO[1], LL, (1.3 * k, 0.66 * k), 20 if cara != 'f' else -8, 3.6 * k, {'f': 0.5}.get(cara, 1.0), blanc=FO[2])
    # costura del mig i quatre punts gruixuts
    Pm = [f(0.0, y) for y in np.linspace(3.2, 7.6, 7)]; g.raya([p for p, n in Pm], 0.7, marge=1.3); [g.posa('pt%d' % i, tubm(np.array([p + n * 0.12 - T @ A(0.75 * k, 0.12 * (-1) ** i, 0.1), p + n * 0.42, p + n * 0.12 + T @ A(0.75 * k, 0.12 * (-1) ** i, -0.1)]), 0.2 * k, 6), BEN, w=0.5) for i, (p, n) in enumerate(Pm[1:5])]; return X

def destral(g, m, d, n, baix, dalt, foc=1.0, k=1.0):
    """Una destral de decapitar: fulla de mitja lluna més gran que el seu cap, amb osques, i el tall roig de tant treballar."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, z=0.0: m + B @ A(x, y, z); t = np.linspace(-baix, dalt + 3.0, 26); g.posa('pal', tubm(np.array([w_(0.12 * np.sin(y * 0.4), y) for y in t]), 0.92 + 0.10 * np.sin(t * 1.3), 10), FUS, w=1.1, pell=taques(FUS, FUS2, 1.7, 0.2, 3, 0.12, (0.6, 2.4, 0.6)))
    Y = lambda x, y: (x * k, dalt + y * k); a = np.radians(np.linspace(-68, 68, 21)); R = 11.2; tall = [(-0.8 + R * np.cos(t_) * 1.16, R * np.sin(t_) * 1.10) for t_ in a]; os_ = {5: 0.90, 6: 0.93, 13: 0.88}; tall = [(x * os_.get(i, 1), y * (0.98 if i in os_ else 1)) for i, (x, y) in enumerate(tall)]
    F = [Y(0.4, -3.2), Y(2.4, -4.0)] + [Y(*p) for p in tall] + [Y(2.4, 4.0), Y(0.4, 3.2)]; g.posa('ful', placa(F, 1.05, m, B, r=0.05, bisell=0.85), FER, w=1.3, brill=0.6, res=0.15, pell=lambda V, N: (lambda C, L: C * (0.62 + 0.38 * st(1.0, 5.5, L[:, 0] / k))[:, None] + (hexa('#ff5a1a') - C) * (st(0.80, 1.02, np.hypot((L[:, 0] / k + 0.8) / 1.16, (L[:, 1] - dalt) / k / 1.10) / R) * 0.85)[:, None])(taques(FER3, FER, 2.6, 0.14, 7, 0.3)(V, N), (V - m) @ B))
    E = np.array([w_(*Y(x * 1.01, y * 1.005), 0.25) for x, y in tall]); g.posa('tal', cinta(E, np.interp(np.linspace(0, 1, 21), [0, 0.12, 0.5, 0.88, 1], [0.15, 0.95, 1.35, 0.95, 0.15]) * k, np.array([B[:, 2]] * 21), 1.0), FO[2], w=0.8, emet=1, ombra=0, pell=lambda V, N: hexa(FO[2]) + (hexa(FO[1]) - hexa(FO[2])) * st(1.06, 0.98, np.hypot((((V - m) @ B)[:, 0] / k + 0.8) / 1.16, (((V - m) @ B)[:, 1] - dalt) / k / 1.10) / R)[:, None]); [g.glow(w_(*Y(*tall[i]), 0.6), 5.2 * foc, LL, 0.42) for i in (3, 7, 11, 15, 18)]; g.fanal(w_(*Y(7, 0), 8), LL, 0.5 * foc, 11)
    # tres esquerdes que cremen, l'ull de la destral i el contrapès
    for i, P in enumerate((((3.4, 1.2), (5.0, 2.4), (6.4, 2.2), (8.4, 4.4)), ((3.6, -1.4), (5.2, -1.6), (6.0, -3.4), (7.8, -4.4)), ((4.6, 0.2), (6.6, -0.2), (7.8, 0.6), (10.2, 0.2)))): g.posa('esq%d' % i, cinta(np.array([w_(*Y(*p), 1.05) for p in P]), np.array([0.12, 0.42, 0.36, 0.14]) * k, np.array([B[:, 2]] * 4), 0.2), FO[1], w=0.5, emet=1, ombra=0)
    g.posa('ull', caixa(w_(*Y(0.4, 0)), np.array((1.9, 3.7, 1.5)) * k, 0.4, B), FER2, w=1.05, res=0.13, brill=0.35, pell=fer(3)); [reblo(g, 'ru%d' % i, w_(*Y(0.6, y), 1.5 * k), B[:, 2], '#d9a045', 0.55, 0.6) for i, y in enumerate((-2.2, 0, 2.2))]; g.posa('pic', con(w_(*Y(-1.2, 0)), w_(*Y(-6.4, 0.8)), 1.6 * k, 0.12), FER, w=1.05, brill=0.5, res=0.12, pell=fer(9)); g.posa('pun', con(w_(*Y(0, 3.2)), w_(*Y(0, 8.0)), 1.25 * k, 0.1), FER, w=1.05, brill=0.5, res=0.12, pell=fer(8)); g.posa('cul', torn([(0, -1.8), (0.9, -1.2), (1.5, 0), (1.5, 1.6), (0.8, 1.9)], w_(0, -baix), B), FER, w=0.95, brill=0.4, res=0.11, pell=fer(6))
    for i, y in enumerate((-2.9, -4.0, 3.0, 4.1)): g.posa('be%d' % i, torn([(0.85, -0.5), (1.35, -0.42), (1.35, 0.42), (0.85, 0.5)], w_(0, y), B @ rot((0, 0, 1), 9 * (-1) ** i)), VER, w=0.75, res=0.1, pell=drap(VER, VER2, 4 + i)); return w_

def fes(pose=''):
    g = Figura(gir=-22, cap=8, U=98, y0=66, alt=74); o = cosse(pose, a=(0.6, 0.4, 0.6), f=(-1.8, -0.4, -1.6)); z = tria(pose, q=0, a=-2.0, f=2.4, c=-0.9, d=0.7)
    # potes curtes, calces esparracades i peülles
    for s, (p, a, t) in zip((-1, 1), peus(pose, 5.0, 4.2)):
        B = rot((0, 1, 0), a) @ rot((1, 0, 0), t); X = lambda *v: p + B @ A(*v); [g.posa('pu%d%d' % (s, x), treu(U(con(X(0.95 * x, 0.2, 1.9), X(0.8 * x, 2.8, 0.4), 1.55, 1.35), con(X(0.95 * x, 0.3, 1.9), X(0.8 * x, 0.4, 3.9), 1.35, 0.55), k=0.5), pla(p, B @ A(0, 1, 0)) if False else esfera(X(0, -60, 0), 60)), '#2a2024', w=1.0, brill=0.35, res=0.11, pell=taques('#3a2e32', '#140e12', 1.6, 0.15, 5)) for x in (-1, 1)]; hp = A(3.8 * s, 10.0, -0.6) + o * 0.6; g.posa('tu%d' % s, con(X(0, 2.4, 0.0), X(0, 5.0, -0.2), 2.1, 2.6), PELL, w=1.05, res=0.14, pell=cuir(15 + s)); g.posa('cal%d' % s, rugos(U(con(hp, X(0, 5.0, -0.2), 4.4, 3.5), k=0.5), 0.25, 1.4, 3 + s), PAN, w=1.1, res=0.15, pell=drap(PAN, PAN2, 5, 0.5)); g.posa('lli%d' % s, torn([(2.7, -0.6), (3.65, -0.5), (3.7, 0.5), (2.8, 0.7)], X(0, 5.0, -0.2), B @ rot((0, 0, 1), 6 * s)), BEN, w=0.85, res=0.12, pell=drap(BEN, BEN2, 7))
    cos_ = U(ovoide(A(0, 19.4, -0.6) + o, (9.2, 6.6, 6.4)), ovoide(A(0, 13.2, 0.8) + o * 0.7, (8.6, 6.0, 7.4)), con(A(0, 22, -0.8) + o, A(0, 26, 0.6) + o * 1.1, 5.8, 5.0), k=1.8); g.posa('cos', rugos(cos_, 0.14, 1.6, 2), PELL, w=1.2, res=0.17, pell=cuir(3)); f = lambda x, y, e=0.0: toca(cos_.infla(e), A(x, y, 0) + o * 0.9, (0, 0, -1))
    # el davantal de cuir: penja de dues corretges i ha vist massa feina
    xs, ys = np.linspace(-1, 1, 19), np.linspace(21.0, 3.6, 26); G = []
    for u in xs:
        col = []; z0 = None
        for y in ys:
            W = np.interp(y, [3.6, 12, 17, 21], [6.6, 7.0, 6.2, 4.0]); x = u * W
            if y > 12.0: p, n = f(x, y, 0.45); z0 = p
            else: p = np.array([x + o[0] * 0.6 * (y / 12) + z * 0.10 * (12 - y), y + o[1] * y / 12, z0[2] - 0.10 * (12 - y) + 0.55 * np.sin(u * 5.2 + 0.6) * (12 - y) / 8.0])
            col.append(p)
        G.append(col)
    def pd(V, N): C = drap(CUI, CUI2, 6, 0.32, 0.0, 0.6)(V, N); C = C + (hexa('#5a1420') - C) * (st(0.20, 0.42, soroll3(V * A(0.34, 0.18, 0.34), 11)) * 0.75)[:, None]; return C + (hexa('#160c10') - C) * (st(7.5, 3.4, V[:, 1]) * 0.55)[:, None]
    Gd = esparraca(np.array(G), 0.10, 8, 5); g.posa('dav', graella(Gd), CUI, rev=CUI2, w=1.2, plec=0.32, pell=pd)
    for s in (-1, 1): P = [f(x * s, y, 0.55) for x, y in ((3.9, 20.6), (5.0, 22.6), (5.2, 24.6))]; g.posa('cor%d' % s, cinta(corba([p for p, n in P], pas=6), 1.0, np.array([P[min(2, int(round(i / 6)))][1] for i in range(13)]), 0.45), CUI, w=0.95, pell=drap(CUI, CUI2, 9 + s)); p, n = f(3.7 * s, 20.0, 0.7); g.posa('ane%d' % s, anella(p + n * 0.3, 0.95, 0.26, n), '#d9a045', w=0.75, brill=0.5)
    C0 = A(0, 12.4, 0.7) + o * 0.7; g.posa('fai', treu(cos_.infla(1.35), caixa(C0 + A(0, 12.4, 0), (20, 10.9, 20), 0.1), caixa(C0 - A(0, 12.4, 0), (20, 10.9, 20), 0.1), k=0.2), VER, w=1.05, res=0.15, pell=drap(VER, VER2, 8, 0.4, -0.05, 0.4)); p, n = f(-4.6, 12.2, 1.5); cinta_vent(g, 'fv', [p, p + A(-0.8, -3.0, 0.6), p + A(-0.4 + z * 0.4, -6.4, 0.4), p + A(-1.8 + z * 0.8, -9.4, -0.2)], 1.7, VER, '#5a1020', s=4); g.posa('nus', ovoide(p + n * 0.2, (1.5, 1.4, 0.9), base((0, 1, 0), n)), VER, w=0.95, res=0.12, pell=drap(VER, VER2, 3))
    # crin de cerres a l'esquena
    for i, y in enumerate(np.linspace(20.5, 28.5, 7)): b = A(-1.8 - 0.4 * i, y, -5.4 + 0.45 * i) + o; g.posa('ce%d' % i, con(b, b + A(-3.4, 3.4, -2.4) + A(0.2 * z, 0, 0), 1.15, 0.06), PELL2, w=0.9, res=0.13, pell=cuir(22 + i, -0.3))
    # l'esclavina de la caputxa
    ce = U(cos_.infla(0.7), con(A(-3, 22.4, -0.4) + o, A(-8.6, 21.0, 0) + o, 3.6, 4.4), con(A(3, 22.4, -0.4) + o, A(8.6, 21.0, 0) + o, 3.6, 4.4), k=1.2); Ge = vestit(ce, 26.4 + o[1], 17.6 + o[1], (6.2, 5.6), (13.4, 10.2), (o[0], o[2] - 0.2), (o[0] + z * 0.3, o[2] - 0.6), 0.9, 10, nu=80, nv=20, s=6, vent=(z * 2.0, 0, -2), passos=170); g.posa('esc', graella(esparraca(fina(Ge, 4, True), 0.40, 13, 6, True), True), NEG, rev=NEG2, w=1.2, plec=0.36, pell=roba(8))
    cc = A(0, 31.0, 3.6) + o * 1.3; T = rot((0, 0, 1), tria(pose, q=-3, a=-8, f=12, c=-6, d=1)) @ rot((0, 1, 0), tria(pose, q=-4, a=-6, f=-6, c=-5, d=-3)) @ rot((1, 0, 0), tria(pose, q=10, a=4, f=-8, c=12, d=10)); testa(g, cc, T, pose, 1.08)
    # els braços: despullats, embenats i amb un grilló trencat a cada canell
    def brac(n, s, sh, co, m, d):
        wr = puny(g, 'm' + n, m, d, m - co, PELL, 0.98, 1.85, ma=-s, w=1.0); u = (wr - co) / np.linalg.norm(wr - co); g.posa('br' + n, rugos(U(ovoide(sh, (4.8, 4.6, 4.6)), con(sh, co, 4.2, 3.1), con(co, wr, 3.5, 2.7), k=1.0), 0.13, 1.5, 6), PELL, w=1.15, res=0.15, pell=cuir(20 + s, 0.05)); [g.posa('bn%s%d' % (n, i), torn([(2.5, -0.62), (3.3 + 0.12 * i, -0.5), (3.35 + 0.12 * i, 0.5), (2.6, 0.62)], wr - u * (3.0 + 1.05 * i), base(u) @ rot((0, 0, 1), 7 * (-1) ** i)), BEN, w=0.8, res=0.11, pell=drap(BEN, BEN2, 5 + i)) for i in range(3)]; g.posa('gr' + n, torn([(2.2, -1.1), (3.25, -1.0), (3.4, 0), (3.25, 1.0), (2.2, 1.1)], wr - u * 1.3, base(u)), FER, w=1.0, brill=0.4, res=0.12, pell=fer(12 + s, 1.8)); return wr - u * 1.3
    sh = A(8.6, 21.0, 0.2) + o; co, m, d = gest(pose, q=((14.6, 16.0, 2.2), (16.4, 18.4, 8.0), (0.03, 1, 0.02)), a=((15.0, 22.6, 1.8), (17.4, 29.0, 5.4), (-0.42, 1, 0.12)), f=((14.6, 17.0, 1.2), (17.2, 20.6, 5.8), (0.30, 1, -0.05)), c=((14.4, 16.0, 1.4), (16.0, 18.6, 7.2), (0.10, 1, 0.05)), d=((14.8, 16.2, 3.0), (16.6, 18.6, 8.8), (-0.03, 1, -0.02))); co, m = co + o, m + o; d /= np.linalg.norm(d); destral(g, m, d, (-0.10, 0, 1), tria(pose, q=17.0, a=15.5, f=16), tria(pose, q=16.5, a=11.5, f=15), tria(pose, q=1.0, a=1.35, f=0.8)); brac('1', 1, sh, co, m, d)
    sh = A(-8.6, 21.0, 0.2) + o; co, m, d = gest(pose, q=((-14.4, 15.4, 2.4), (-15.6, 11.0, 7.4), (0.25, -0.15, 1)), a=((-15.0, 17.6, 1.2), (-17.8, 13.6, 6.2), (0.3, -0.1, 1)), f=((-14.6, 17.0, 1.8), (-17.6, 20.0, 6.0), (-0.3, 0.2, 1)), c=((-14.2, 15.2, 3.6), (-15.0, 11.2, 9.0), (0.25, -0.15, 1)), d=((-14.6, 15.8, 1.4), (-16.2, 11.4, 6.0), (0.25, -0.15, 1))); co, m = co + o, m + o; d /= np.linalg.norm(d); q = brac('2', -1, sh, co, m, d); cadena(g, 'cad', corba([q + A(-3.6, -1.0, 2.2), q + A(-4.4 + z * 0.3, -4.4, 2.6), q + A(-3.8 + z * 0.8, -8.4, 2.0)], pas=6), FER3, 1.7, w=0.8, gruix=0.3)
    return g

NOMS = {'botxi': '', 'botxi_a': 'a', 'botxi_f': 'f', 'botxi_c': 'c', 'botxi_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
