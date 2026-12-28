# Les quatre monedes, i els dos dibuixos que coronen la pantalla del final de partida: el de quan s'hi cau i el de quan s'arriba al final. Els granats i els safirs són germans: dos trossos de pedra tallats de qualsevol manera, un de
# rodó i vermell com una brasa que s'apaga, i un d'allargat i blau de fred. La torxa és la que obre camí als mapes, i la clau, la dels cofres.
from fig_icones2 import *
from fig_camp import cosa, lapida, esquerda, terros, pedres, herba, sorra, pedra, MOL, MOL2, PED, PED2, PED3, TER, RO, RO2, NEG, roc
from fig_atacs import FUS, FUS2, LLA, LLA2, VER, VER2, ACR, ACR2, PELL, PELL2, LLF, FRED
from heroi import cinta_vent, drap
from scipy.spatial import ConvexHull


def tallada(g, nom, pts, c, T, fosc, mig, clar, viva, L=(-0.5, 0.66, 0.56), w=1.6, s=1):
    """Una pedra tallada: les cares, planes, cada una amb la seva claror, i les vores amb la llum que hi passa."""
    P = np.array(pts, float); H = ConvexHull(P); V, F, N, M = [], [], [], []; cen = P.mean(0); R = np.random.default_rng(s)
    eq = np.round(H.equations, 2); clau = {}
    for t, e in zip(H.simplices, eq):
        n = e[:3]; tri = P[t]
        if np.dot(np.cross(tri[1] - tri[0], tri[2] - tri[0]), n) < 0: tri = tri[::-1]
        k = clau.setdefault(tuple(e), R.uniform(-0.42, 0.34)); m = np.linspace(0, 1, 31)
        # cada cara, en trossos petits, perquè la pintura hi pugui canviar
        G = [[tri[0] * (1 - a - b) + tri[1] * a + tri[2] * b for b in m if a + b <= 1.0001] for a in m]; ix = len(V); I_ = []
        for f in G: I_.append(list(range(ix, ix + len(f)))); ix += len(f); V += f; N += [n] * len(f); M += [k] * len(f)
        for i in range(30):
            for j in range(len(I_[i + 1])):
                F.append([I_[i][j], I_[i + 1][j], I_[i][j + 1]])
                if j + 1 < len(I_[i + 1]): F.append([I_[i + 1][j], I_[i + 1][j + 1], I_[i][j + 1]])
    V, F, N, M = map(np.array, (V, F, N, M)); l = np.asarray(L, float); l /= np.linalg.norm(l); W = V @ T.T + c; NW = N @ T.T
    E = np.unique(np.sort(np.concatenate([H.simplices[:, [0, 1]], H.simplices[:, [1, 2]], H.simplices[:, [0, 2]]]), axis=1), axis=0); viu = []
    for a, b in E:
        q = [i for i, t in enumerate(H.simplices) if a in t and b in t]
        if len(q) == 2 and np.dot(H.equations[q[0], :3], H.equations[q[1], :3]) < 0.985: viu.append((P[a], P[b]))
    d = np.full(len(V), 9.0)
    for a, b in viu: u = b - a; t = np.clip((V - a) @ u / (u @ u), 0, 1); d = np.minimum(d, np.linalg.norm(V - a - t[:, None] * u, axis=1))
    x = np.clip(NW @ (l), -1, 1) + M; y = (V[:, 1] - V[:, 1].min()) / np.ptp(V[:, 1]); z = soroll3(V * np.array([1.1, 0.25, 1.1]) @ rot((0, 0, 1), 24).T * 0.8, s)
    o = hexa(fosc) + (hexa(mig) - hexa(fosc)) * st(-0.35, 0.55, x + 0.35 * (y - 0.5) + 0.22 * z)[:, None]; o = o + (hexa(clar) - o) * (0.9 * st(0.50, 1.0, x + 0.15 * z))[:, None]
    o = o + (hexa(fosc) - o) * (0.66 * st(0.4, 3.0, d) * st(1.15, 0.2, x))[:, None]   # el cor, fosc: la llum es queda a les arestes
    v = 0.20 + 0.26 * soroll3(V * 0.55, s + 7); o = o + (hexa(viva) - o) * (0.95 * st(v + 0.16, v * 0.6, d) * st(-0.5, 0.35, x))[:, None]
    g.posa(nom, Malla(W, F, NW, np.clip(o, 0, 1)), mig, w=w, brill=0.55, emet=0.16)
    # la tinta només passa per les arestes que queden a l'ombra, i s'hi trenca
    for i, (a, b) in enumerate(viu):
        m_ = (a + b) / 2; n_ = (m_ - cen) @ T.T; n_ /= np.linalg.norm(n_)
        if n_ @ l > 0.42: continue
        u = R.uniform(0.0, 0.25), R.uniform(0.62, 1.0); g.raya([(a * (1 - q) + b * q) @ T.T + c + n_ * 0.06 for q in np.linspace(*u, 5)], 0.34, marge=0.5)
    return W

def pedra_(vora, taula, fons, zt=4.2, zf=-3.6): return [(x, y, z) for x, y, z in vora] + [(x, y, zt) for x, y in taula] + [(x, y, zf) for x, y in fons]

GR, SA = ('#2a030c', '#9c1029', '#e8485a', '#ffb39c'), ('#050d2c', '#1450b4', '#4fb2ff', '#d2f6ff')

def granat():
    g = fig(U=28, gir=-12, cap=9); T = g.R.T
    a = pedra_([(-9.0, 5.2, 0.2), (-1.2, 9.8, -0.6), (7.4, 7.0, 0.6), (8.6, -0.6, -0.4), (1.4, -11.2, 0.2), (-6.0, -4.4, 0.8)], [(-4.6, 4.2), (3.4, 5.0), (3.8, -0.6), (-1.6, -3.0)], [(-4, 3), (4, 4), (3, -3), (-2, -4)], 4.6)
    tallada(g, 'a', a, T @ A(-0.4, 0.8, 0), T, *GR, s=3)
    b = pedra_([(-3.0, 1.0, 0), (0.2, 3.4, 0), (2.8, 0.8, 0), (0.6, -3.2, 0)], [(-0.9, 0.9), (1.2, 0.9), (0.2, -1.0)], [(0, 0.5), (0.5, -0.5), (-0.5, -0.5)], 1.7, -1.4)
    tallada(g, 'b', b, T @ A(8.2, -7.6, 1.4), T @ rot((0, 0, 1), 34), *GR, w=1.25, s=5)
    g.glow(T @ A(0, 0, 5), 9.0, '#ff2f4a', 0.22); return g

def safir():
    g = fig(U=28, gir=-12, cap=9); T = g.R.T
    a = pedra_([(-6.6, 4.6, 0.2), (0.6, 12.0, -0.4), (6.8, 5.8, 0.6), (6.2, -5.4, -0.2), (-0.6, -11.6, 0.4), (-7.6, -4.4, 0.6)], [(-2.6, 4.2), (3.0, 5.2), (2.2, -5.6), (-3.2, -3.6)], [(-3, 4), (3, 4), (2, -5), (-3, -4)], 4.8)
    tallada(g, 'a', a, T @ A(1.0, 0.0, 0), T @ rot((0, 0, 1), -18), *SA, s=8)
    b = pedra_([(-1.9, 1.8, 0), (0.6, 4.0, 0), (2.0, 0.2, 0), (-0.4, -3.4, 0)], [(-0.6, 1.3), (0.8, 1.0), (-0.1, -1.1)], [(0, 1), (0.5, -1), (-0.5, -1)], 1.6, -1.4)
    tallada(g, 'b', b, T @ A(-8.0, -7.4, 1.4), T @ rot((0, 0, 1), 22), *SA, w=1.25, s=6)
    g.glow(T @ A(0, 0, 5), 9.0, '#2f8cff', 0.26); return g

def torxa():
    g = fig(U=28, gir=-14, cap=6); T = g.R.T; R = T @ rot((0, 0, 1), -30); c = T @ A(-2.4, -2.6, 0); h = lambda x, y, z=0.0: c + R @ A(x, y, z)
    # el mànec, gruixut i gastat, amb el cuir on s'agafa
    g.posa('ma', cares(rugos(U(con(h(0, -9.0), h(0.2, -3.0), 2.3, 2.0), con(h(0.2, -3.4), h(0, 3.4), 2.0, 2.3), k=0.4), 0.16, 1.3, 4), 1.4, 0.2, 5, bloc=True), FUS, w=1.5, res=0.13, pell=taques(FUS, FUS2, 1.4, 0.2, 5, 0.14, (3.0, 0.5, 3.0)))
    for i in range(3): y = -7.0 + i * 1.75; g.posa('cu%d' % i, torn([(1.7, -0.8), (2.65, -0.7), (2.8, 0), (2.65, 0.7), (1.7, 0.8)], h(0.05, y), R @ rot((0, 0, 1), 10)), PELL if i % 2 else '#74493a', w=0.8, res=0.11, pell=taques('#74493a', PELL2, 1.0, 0.2, i))
    # la gàbia de ferro
    fe = dict(brill=0.35, pell=taques(ACR2, '#33394a', 1.6, 0.3, 4, 0.12))
    g.posa('ce', torn([(0, -0.5), (3.0, -0.5), (3.3, 0.2), (4.9, 2.0), (5.6, 3.5), (5.0, 3.8), (0, 3.2)], h(0, 2.4), R), ACR2, w=1.4, res=0.13, **fe)
    for i in range(6): a = i * np.pi / 3 + 0.35; s_, k_ = np.sin(a), np.cos(a); g.posa('pu%d' % i, tubm(corba([h(5.0 * s_, 5.2, 5.0 * k_), h(6.1 * s_, 7.4, 6.1 * k_), h(5.3 * s_, 9.8, 5.3 * k_)], pas=6), np.linspace(0.8, 0.16, 13), 7), ACR, w=0.9, res=0.1, **fe)
    # el drap vermell que hi penja
    cinta_vent(g, 'dr', [h(2.4, 0.4, 2.2), h(5.0, -0.8, 3.0), h(6.0, -4.0, 2.6), h(8.6, -5.4, 2.0)], 2.2, VER, VER2, s=2, ona=0.5, w=1.1); g.posa('nu', torn([(2.0, -0.8), (3.1, -0.7), (3.3, 0), (3.1, 0.7), (2.0, 0.8)], h(0, 0.7), R), VER, w=0.9, res=0.1, pell=drap(VER, VER2, 4, 0.5))
    # la flama
    F = [(-3.4, 0), (-5.4, 3.4), (-4.2, 7.0), (-5.0, 10.0), (-2.4, 9.0), (-1.4, 13.6), (0.6, 17.0), (0.8, 12.6), (2.6, 10.4), (3.8, 12.6), (4.6, 8.0), (5.4, 4.0), (3.4, 0)]; B = T
    for i, (col, k) in enumerate((('#c8320e', 1.0), ('#ff7a1e', 0.80), ('#ffc24a', 0.56), ('#fff6cf', 0.30))): g.posa('fl%d' % i, placa(np.array(F) * np.array([k * 1.24, k * 0.98]), 0.2, h(0, 4.6) + B @ A(0, 0.4 * i, -3.0 + 0.5 * i if i == 0 else -1.0 + 0.4 * i), B, r=0.05, suau=True), col, w=1.5 if i == 0 else 0, emet=1, res=0.16, ombra=0)
    g.fanal(h(0, 8.5, 4), '#ff8a2a', 1.4, 12); g.glow(h(0, 9.5), 13, '#ff8a2a', 0.36); return g

def clau():
    g = fig(U=30, gir=-14, cap=8); T = g.R.T; R = T @ rot((0, 0, 1), 38); c = T @ A(0.4, 0.2, 0); h = lambda x, y, z=0.0: c + R @ A(x, y, z); m = dict(brill=0.5, pell=taques(LLA, LLA2, 1.7, 0.3, 4, 0.10))
    # l'ull: tres anelles amb una llàgrima al mig, com la flama d'un fanal
    for i, (x, y, r) in enumerate(((0, 11.0, 2.7), (-3.4, 6.7, 2.7), (3.4, 6.7, 2.7))): g.posa('an%d' % i, anella(h(x, y), r, 0.98, R[:, 2]), LLA, w=1.35, res=0.12, **m)
    g.posa('co', torn([(0, -1.3), (2.0, -1.2), (2.5, -0.3), (1.9, 0.7), (1.2, 1.5), (0, 1.8)], h(0, 3.7), R), LLA, w=1.2, res=0.11, **m); g.posa('ge', ovoide(h(0, 7.7, 0.9), (1.15, 1.5, 0.9), R), LLF, w=0.9, res=0.09, brill=1.0, emet=0.85)
    # la canya i les dents
    g.posa('ca', cares(rugos(con(h(0, 3.2), h(0, -12.6), 1.25, 1.12), 0.08, 1.0, 5), 1.2, 0.10, 6), LLA, w=1.35, res=0.11, **m)
    for i, y in enumerate((0.6, -1.5)): g.posa('ar%d' % i, torn([(0, -0.6), (1.75, -0.5), (1.95, 0), (1.75, 0.5), (0, 0.6)], h(0, y), R), LLA, w=0.95, res=0.1, **m)
    pal = [(0.4, 0), (6.4, 0), (6.4, 2.0), (4.5, 2.0), (4.5, 3.0), (6.0, 3.0), (6.0, 5.6), (0.4, 5.6)]
    g.posa('de', treu(placa(pal, 0.95, h(0, -12.2), R, r=0.12), caixa(h(2.7, -9.5), (0.8, 0.8, 3.0), 0.1, R)), LLA, w=1.35, res=0.11, **m)
    # el drap lligat al coll
    g.posa('nu', torn([(1.0, -0.75), (1.9, -0.6), (2.1, 0), (1.9, 0.6), (1.0, 0.75)], h(0, 2.2), R), VER, w=0.9, res=0.1, pell=drap(VER, VER2, 4, 0.5))
    cinta_vent(g, 'd1', [h(-1.2, 2.2, 1.6), h(-3.6, 0.0, 2.2), h(-4.0, -3.4, 1.8), h(-6.0, -6.0, 1.2)], 1.5, VER, VER2, s=3, ona=0.5, w=1.05)
    cinta_vent(g, 'd2', [h(-0.6, 1.8, 1.8), h(-1.9, -0.8, 2.6), h(-1.9, -4.0, 2.4)], 1.1, VER, VER2, s=5, ona=0.4, w=0.95)
    g.glow(h(0, 7.7, 2), 4.2, LLF, 0.42); return g

def perd():
    """S'ha acabat: una llosa torta amb una flama apagada gravada, la bufanda de l'heroi enganxada a la pedra i el seu fanal a terra, encara fumejant."""
    g = cosa(44, 30, gir=-10, cap=10); T = rot((0, 0, 1), -5) @ rot((1, 0, 0), -5); O = A(-2.4, 0.6, -0.6); z = -0.42
    P = [(8.4, 0), (8.6, 8.0), (8.1, 14.2), (6.4, 18.2), (3.0, 20.6), (-0.6, 21.2), (-3.4, 20.0), (-4.2, 17.6), (-6.4, 17.4), (-8.2, 14.4), (-8.7, 7.0), (-8.4, 0)]; I_ = [(6.1, 3.6), (6.2, 8.0), (5.7, 13.4), (4.2, 16.0), (0.8, 17.4), (-2.0, 16.4), (-3.0, 15.0), (-5.2, 14.6), (-6.2, 12.6), (-6.3, 7.0), (-6.1, 3.6)]
    g.posa('b', cares(rugos(caixa((-2.2, 0.7, 0.2), (11.6, 1.5, 4.4), 0.4, rot((0, 0, 1), -2)), 0.1, 1.3, 5), 1.8, 0.14, 6, bloc=True), PED2, w=1.2, res=0.15, pell=pedra('#7d7a88', '#454253', MOL, 0.9, 8, m2=MOL2))
    f, q = lapida(g, P, O, T, 2.7, 3, col='#8b8896', col2='#4d4a5a', marc=I_, w=1.5)
    # la flama gravada, partida per la mateixa esquerda que la pedra
    fl = [(0.2, 15.0), (1.5, 12.6), (3.1, 10.4), (3.2, 7.6), (1.8, 5.6), (-0.8, 5.4), (-2.8, 6.8), (-3.2, 9.4), (-1.9, 11.0), (-1.4, 9.4), (-0.4, 11.6)]; g.posa('ll', placa(np.array(fl)[::-1], 0.42, O + T @ A(0, 0, 2.2), T, r=0.1), '#a5a2b0', w=0.8, res=0.09, pell=pedra('#aaa7b5', '#6d6a7a', s=4))
    esquerda(g, q, [(8.0, 15.4), (5.4, 13.4), (4.6, 11.0), (1.6, 9.6), (0.6, 6.8), (-1.8, 5.2), (-2.2, 2.4)], 0.62); esquerda(g, q, [(4.6, 11.0), (6.6, 8.6), (6.0, 6.4)], 0.42); esquerda(g, q, [(0.6, 6.8), (2.6, 4.6)], 0.36)
    # la bufanda: enganxada a l'escantell, cau pel davant i el vent se'n porta l'altra punta
    o = lambda x, y, d=0.0: O + T @ A(x, y, d); cinta_vent(g, 'b1', [o(-3.6, 19.4, 1.6), o(-6.0, 18.4, 3.6), o(-6.8, 13.6, 4.2), o(-5.8, 9.2, 4.0), o(-7.2, 5.4, 4.0)], 2.3, VER, VER2, s=2, ona=0.42, w=1.25); cinta_vent(g, 'b2', [o(-3.8, 19.0, 0.6), o(-7.6, 19.4, 0.8), o(-11.2, 16.8, 1.2), o(-14.4, 18.0, 0.8), o(-18.0, 15.6, 0.4)], 2.0, VER, VER2, s=4, ona=0.62, w=1.25)
    # el fanal, tombat
    Tl = rot((0, 0, 1), 74) @ rot((0, 1, 0), 24); c = A(12.0, 3.4, 5.6); k = 1.42; pr = lambda L: [(r * k, y * k) for r, y in L]; h = lambda *v: c + Tl @ (A(*v) * k); fe = dict(brill=0.32, pell=taques(LLA, LLA2, 1.6, 0.3, 4, 0.1))
    g.posa('fv', torn(pr([(0, -2.5), (1.75, -2.5), (1.85, 2.1), (0, 2.1)]), c, Tl), '#1b2230', w=0.6, res=0.12, brill=0.6)
    g.posa('fb', torn(pr([(0, -3.5), (2.5, -3.5), (2.75, -3.0), (2.3, -2.4), (0, -2.3)]), c, Tl), LLA, w=1.2, res=0.12, **fe); g.posa('ft', torn(pr([(0, 2.0), (2.8, 2.0), (2.9, 2.45), (1.7, 3.5), (1.0, 4.0), (0.9, 4.7), (0, 4.8)]), c, Tl), LLA, w=1.2, res=0.12, **fe)
    for i in range(5): a = 0.5 + i * 2 * np.pi / 5; g.posa('fp%d' % i, con(h(2.1 * np.sin(a), -2.6, 2.1 * np.cos(a)), h(2.1 * np.sin(a), 2.2, 2.1 * np.cos(a)), 0.3 * k, 0.3 * k), LLA, w=0.8, res=0.1, **fe)
    g.posa('fa', anella(h(0, 5.6, 0), 1.25 * k, 0.26 * k, Tl @ A(0.4, 0, 1)), LLA, w=0.85, brill=0.3); g.posa('fc', con(h(0, -2.2, 0.6), h(0, -0.8, 0.8), 0.5, 0.36), '#cfc6b2', w=0.5, res=0.1)
    C = corba([h(0.6, 0.6, 2.4), c + A(1.0, 5.6, 2.4), c + A(-0.9, 9.4, 2.0), c + A(1.3, 13.0, 1.6), c + A(0.2, 17.2, 1.2)], pas=8); t = np.linspace(0, 1, len(C)); g.posa('fu', tubm(C, np.interp(t, [0, 0.2, 0.6, 1], [0.25, 0.85, 0.7, 0.06]), 8), '#7e8a99', w=0.55, emet=0.5, ombra=0)
    sorra(g, (-2.0, -1.4, 5.0), (15.5, 2.5, 6.4), 4, w=1.2); sorra(g, (10.6, -1.5, 4.4), (8.0, 2.2, 5.0), 7, w=1.1); terros(g, ((-11.4, 7.6, 1.1), (3.4, 9.4, 0.9), (17.2, 4.0, 1.0))); pedres(g, ((-14.6, 4.2, 1.5), (6.2, 9.6, 1.2)))
    herba(g, ((-13.0, 2.0, 5, 6.0), (8.2, 0.4, 4, 5.0), (17.6, 1.6, 4, 4.4), (-7.6, 9.2, 3, 2.8))); g.glow(A(-1, 10, 6), 14, '#4a6a94', 0.16); return g

def guany():
    """S'ha acabat bé: el fanal dalt de la pedra, encès com no ho havia estat mai, amb la bufanda lligada i el llorer de llautó al voltant."""
    g = cosa(44, 30, gir=-10, cap=8); FE = dict(brill=0.4, pell=taques(LLA, LLA2, 1.7, 0.3, 4, 0.1))
    for i, (y, w_, h_, d_) in enumerate(((0.9, 12.6, 1.8, 5.4), (4.0, 8.6, 1.6, 4.4))): g.posa('gr%d' % i, cares(rugos(caixa((0.3 * i, y, 0), (w_, h_, d_), 0.4, rot((0, 0, 1), (-1.5, 2)[i])), 0.1, 1.3, 5 + i), 1.8, 0.14, 6 + i, bloc=True), PED, w=1.35, res=0.15, pell=pedra('#8b8896', '#4d4a5a', MOL, 0.9, 8 + i, m2=MOL2))
    T = rot((0, 0, 1), 0) @ rot((0, 1, 0), 18); o = A(0.2, 13.6, 0); k = 2.15; pr = lambda L: [(r * k, y * k) for r, y in L]; q = lambda *v: o + T @ (A(*v) * k)
    # el llorer: dues branques que pugen pels costats
    for s in (-1, 1):
        C = corba([A(2.4 * s, 5.4, 3.4), A(8.6 * s, 7.4, 2.2), A(12.6 * s, 13.2, 1.0), A(11.8 * s, 20.0, 0.4), A(8.4 * s, 25.0, 0)], pas=8); g.posa('br%d' % s, tubm(C, np.linspace(0.62, 0.2, len(C)), 7), LLA, w=0.9, res=0.1, **FE); D = np.gradient(C, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]
        for i, j in enumerate(range(5, len(C), 3)):
            for v in (-1, 1):
                n = np.cross(D[j], A(0, 0, 1)); d = D[j] * 0.80 + n * v * 0.66; d /= np.linalg.norm(d); L = 5.6 - 0.16 * i; X = base(d, A(0.25 * v * s, 0.1, 1)); f = [(0, 0), (0.75, 1.1), (1.05, 2.3), (0.8, 3.7), (0, L), (-0.8, 3.7), (-1.05, 2.3), (-0.75, 1.1)]
                g.posa('fu%d_%d_%d' % (s, i, v), placa(f, 0.42, C[j] + A(0, 0, 0.5 + 0.12 * (i % 2)), X, r=0.16, suau=True), ('#e6bd62', LLA)[(v == s) * 1], w=0.95, res=0.11, brill=0.35, pell=taques('#e9c26a' if v != s else '#c08a34', LLA2, 1.6, 0.22, i + 3)); g.raya([C[j] + A(0, 0, 1.0) + d * k_ for k_ in (0.8, 2.2, L * 0.72)], 0.24, marge=0.8)
    # el fanal, amb la flama que en surt per dalt
    g.posa('fb', torn(pr([(0, -3.7), (2.6, -3.7), (2.8, -3.1), (2.3, -2.4), (0, -2.3)]), o, T), LLA, w=1.4, res=0.13, **FE); g.posa('ft', torn(pr([(0, 2.1), (2.8, 2.1), (3.0, 2.5), (1.8, 3.5), (1.0, 4.0), (0.9, 4.6), (0, 4.7)]), o, T), LLA, w=1.4, res=0.13, **FE)
    for i in range(5): a = 0.3 + i * 2 * np.pi / 5; g.posa('fp%d' % i, con(q(2.15 * np.sin(a), -2.6, 2.15 * np.cos(a)), q(2.15 * np.sin(a), 2.2, 2.15 * np.cos(a)), 0.27 * k, 0.27 * k), LLA, w=0.9, res=0.11, **FE)
    g.posa('fa', anella(q(0, 5.7, 0), 1.2 * k, 0.24 * k, T @ A(0.35, 0, 1)), LLA, w=0.95, brill=0.35); flama3(g, 'fl', q(0, -2.4, 0), 10.6, FRED, 1.25)
    cinta_vent(g, 'b1', [q(-1.6, 4.0, 1.4), q(-3.6, 3.4, 2.2), q(-4.2, 0.6, 2.4), q(-5.4, -1.8, 2.2), q(-5.0, -4.6, 2.0)], 2.0, VER, VER2, s=2, ona=0.5, w=1.2); g.posa('nu', torn(pr([(0.8, 3.3), (1.45, 3.4), (1.6, 3.8), (1.4, 4.2), (0.8, 4.3)]), o, T), VER, w=0.95, res=0.1, pell=drap(VER, VER2, 4, 0.5))
    cinta_vent(g, 'b2', [q(1.2, 3.8, 1.6), q(3.2, 4.2, 1.8), q(5.2, 3.0, 1.6), q(7.2, 3.8, 1.2)], 1.7, VER, VER2, s=5, ona=0.6, w=1.15)
    herba(g, ((-12.0, 3.4, 4, 4.4), (12.4, 2.6, 5, 4.8))); g.fanal(q(0, -0.3, 1.0), LLF, 1.7, 18); g.glow(q(0, -0.2, 0), 17, LLF, 0.40); return g

NOMS = {'ic_granat': 'granat', 'ic_safir': 'safir', 'ic_torxa': 'torxa', 'ic_clau': 'clau', 'fi_perd': 'perd', 'fi_guany': 'guany'}
def fes(v): return globals()[v]()
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
