# El Metge de la pesta: una rata. Va arribar al poble el mateix dia que la malaltia i va dir que en sabia. Tothom hi va anar. Encara té la llista.
import sys
from heroi import *
CUI, CUI2, CUI3, ABR, ABR2, ABR3, BAR, BAR2, PEL, PEL2, ROS, ROS2, OR, OR2, FER, FER2, FER3, FUS, FUS2, VER, VER2, PAP, PAP2, LL = '#8a5a34', '#3a2119', '#c08a54', '#3a3f49', '#14161d', '#5c6470', '#2f3038', '#101117', '#6e625c', '#2e2628', '#c98a86', '#6e3f46', '#d9a045', '#6f4326', '#6f6a76', '#26232d', '#a8a6b2', '#4f3a2c', '#231817', '#a3203a', '#3f0c20', '#d8cba4', '#8a7a58', '#ffd21e'
FO = ('#b88a08', '#ffe03a', '#fffbd0'); dor = taques(OR, OR2, 1.6, 0.16, 5, 0.3); fer = lambda s=5, m=2.2: taques(FER, FER2, m, 0.17, s, 0.3); fus = lambda s=1: taques(FUS, FUS2, 1.7, 0.2, s, 0.12, (0.6, 2.4, 0.6))
def cuir(s=1, clar=0.0):
    """Cuir vell: esquerdat, fosc als plecs i gastat on més s'ha tocat."""
    def f(V, N): C = drap(CUI, CUI2, s, 0.45, 0.02, 0.55)(V, N); return C + (hexa(CUI3) - C) * (st(0.10, 0.80, 0.6 * N[:, 1] + 0.35 * soroll3(V * 0.9, s + 5) + clar) * 0.62)[:, None]
    return f
abric = lambda s=1: (lambda V, N: (lambda C: C + (hexa(ABR3) - C) * (st(0.35, 0.95, 0.7 * N[:, 1] + 0.4 * soroll3(V * 0.5, s + 4)) * 0.45)[:, None])(drap(ABR, ABR2, s, 0.40, -0.02, 0.5)(V, N)))

def testa(g, c, T, cara='', k=1.0, z=0.0):
    """Màscara de cuir amb un bec llarg que cau, dos vidres rodons encesos i un barret pla amb les orelles que el foraden."""
    X = lambda *v: c + T @ (A(*v) * k); R_ = lambda *r: np.array(r) * k; tz = T @ A(0, 0, 1)
    s = U(ovoide(X(0, 0.6, -0.4), R_(5.3, 5.3, 5.2), T), ovoide(X(0, -1.0, 2.6), R_(4.0, 3.7, 3.4), T), k=1.2 * k); g.posa('cap', s, CUI, w=1.2, res=0.13, pell=cuir(3))
    # el bec: dues meitats cosides, corbat avall, amb la punta de llautó
    P = corba([X(0, -0.6, 3.2), X(0, -0.7, 7.4), X(0, -2.4, 11.6), X(0, -6.0, 14.8), X(0, -9.4, 16.0)], pas=9); t = np.linspace(0, 1, len(P)); r_ = np.interp(t, [0, 0.25, 0.55, 0.85, 1], [3.6, 2.9, 2.1, 1.05, 0.15]) * k; g.posa('bec', tubm(P, r_, 20), CUI, w=1.2, pell=lambda V, N: cuir(8, 0.05)(V, N) * (0.70 + 0.30 * st(0.05, 0.22, np.abs(np.min(np.linalg.norm(V[:, None] - P[None], axis=2), axis=1) * 0 + ((np.argmin(np.linalg.norm(V[:, None] - P[None], axis=2), axis=1) / 4.0) % 1) - 0.5)))[:, None])
    i0 = int(len(P) * 0.74); g.posa('pun', tubm(P[i0:], r_[i0:] + 0.22 * k, 18), OR, w=1.05, brill=0.55, pell=dor); u = P[i0 + 1] - P[i0 - 1]; g.posa('anp', torn([(r_[i0] - 0.2, -0.55), (r_[i0] + 0.55 * k, -0.45), (r_[i0] + 0.55 * k, 0.45), (r_[i0] - 0.2, 0.55)], P[i0], base(u)), OR, w=0.95, brill=0.5, res=0.1, pell=dor)
    lat = T @ A(1, 0, 0)
    for x in (-1, 1):
        # la costura del bec, amb punts, i dos forats per respirar
        L = [toca(U(*[esfera(P[i], r_[i]) for i in range(0, len(P), 2)], k=0.5), P[i] + lat * 9 * x * k, -lat * x) for i in range(6, 24, 3)]; [g.posa('co%d%d' % (x, i), tubm(np.array([p + n * 0.05 + T @ A(0, 0.75, 0.2) * k, p + n * 0.3, p + n * 0.05 - T @ A(0, 0.75, 0.2) * k]), 0.2 * k, 6), PAP, w=0.5) for i, (p, n) in enumerate(L)]
        # les ulleres: vidre groc, cèrcol gruixut de llautó i reblons
        p, n = toca(s, X(2.75 * x, 1.5, 0), -tz); n = n + T @ A(0.12 * x, 0.10, 0.4); n /= np.linalg.norm(n); B = base(T @ A(0, 1, 0), n); g.posa('ce%d' % x, torn([(1.75, -0.5), (2.65, -0.5), (2.85, 0.5), (2.55, 1.15), (1.95, 1.2), (1.7, 0.7)], p, B @ rot((1, 0, 0), 90)).escala((k, k, k), p), OR, w=1.1, brill=0.55, res=0.1, pell=dor); [reblo(g, 'rb%d%d' % (x, i), p + (B @ A(np.cos(a) * 2.35, np.sin(a) * 2.35, 1.1)) * k, n, '#f0cf7a', 0.3, 0.4) for i, a in enumerate(np.radians(np.arange(15, 375, 60)))]
        q = p + n * 0.75 * k; a_ = {'f': 0.55}.get(cara, 1.0); g.posa('vi%d' % x, ovoide(q, R_(1.95, 1.95, 0.55), B), FO[1], w=0.7, emet=1, ombra=0, res=0.09, pell=lambda V, N, q=q, B=B: (lambda L: hexa(FO[2]) + (hexa(FO[1]) - hexa(FO[2])) * st(0.5, 1.2, np.hypot(L[:, 0], L[:, 1] / a_))[:, None] + (hexa(FO[0]) - hexa(FO[1])) * st(1.3, 1.9, np.hypot(L[:, 0], L[:, 1] / a_))[:, None])((V - q) @ B / k)); g.glow(q + n, 5.0 * k, LL, 0.6)
        g.posa('co_%d' % x, cinta(np.array([toca(s.infla(0.12 * k), X(0, y, z_) + lat * 12 * x, -lat * x)[0] for y, z_ in ((1.6, 2.2), (1.9, 0.4), (2.1, -1.4), (2.2, -3.0))]), 1.1 * k, np.array([lat * x] * 4), 0.35), CUI2, w=0.9)
    # el barret: ala ampla i rígida, copa baixa, cinta vermella; les orelles de rata surten per dos forats
    H = T @ rot((0, 0, 1), -6 + z) @ rot((1, 0, 0), -7); h = lambda *v: X(0, 4.3, -0.5) + H @ (A(*v) * k); g.posa('ala', torn([(0, -0.45), (6.2, -0.5), (11.2, -0.1), (11.9, 0.35), (11.3, 0.75), (5.8, 0.45), (0, 0.5)], h(0, 0, 0), H, ang=lambda a, r, y: 1 + 0.045 * np.cos(2 * a) + 0.02 * np.cos(5 * a)).escala((k, k, k), h(0, 0, 0)), BAR, w=1.25, res=0.14, rev=BAR2, pell=drap('#40424c', BAR2, 5, 0.42)); g.posa('cop', torn([(0, 0.2), (5.7, 0.2), (5.4, 2.4), (5.0, 4.6), (4.3, 5.7), (0, 5.4)], h(0, 0, 0), H, ang=lambda a, r, y: 1 + 0.05 * np.cos(2 * a + 1.2)).escala((k, k, k), h(0, 0, 0)), BAR, w=1.2, res=0.14, pell=drap('#40424c', BAR2, 6, 0.42)); g.posa('cin', torn([(5.0, 0.5), (5.95, 0.55), (5.75, 2.3), (5.0, 2.2)], h(0, 0, 0), H).escala((k, k, k), h(0, 0, 0)), VER, w=0.95, res=0.12, pell=drap(VER, VER2, 7, 0.6))
    for x in (-1, 1):
        a = h(5.6 * x, 2.4, -1.2); D = H @ rot((0, 0, 1), -34 * x) @ rot((0, 1, 0), 14 * x); e = a + D @ A(0, 3.2, 0) * k; O = comu(ovoide(e, R_(3.1, 3.9, 0.9), D), ovoide(e, R_(9, 9, 9), D)); O = treu(O, ovoide(e + D @ A(0, -0.1, 0.95) * k, R_(2.3, 3.0, 0.75), D), k=0.15 * k)
        if x > 0: O = treu(O, ovoide(e + D @ A(2.6, 1.9, 0) * k, R_(0.95, 0.75, 3), D), k=0.1 * k)
        g.posa('or%d' % x, O, PEL, w=1.1, res=0.12, pell=lambda V, N, e=e, D=D: (lambda L, C: C + (taques(ROS, ROS2, 1.6, 0.16, 5)(V, N) - C) * (st(1.0, 0.86, np.hypot(L[:, 0] / 2.45, (L[:, 1] + 0.1) / 3.15)) * st(-0.1, 0.1, L[:, 2] + 0.35))[:, None])((V - e) @ D / k, taques(PEL, PEL2, 1.3, 0.2, 7, 0.3)(V, N)))
    # una ploma i la llista de malalts enganxada a la cinta
    q = h(-4.6, 1.4, 3.6); Bq = H @ rot((0, 1, 0), -52) @ rot((0, 0, 1), 9); g.posa('pap', placa([(-1.5, -1.9), (1.5, -1.7), (1.4, 2.4), (-1.3, 2.6)], 0.25, q, Bq, r=0.05), PAP, w=0.85, res=0.09, pell=taques(PAP, PAP2, 1.4, 0.12, 4)); [g.raya([q + Bq @ A(xx, 1.6 - 0.85 * i, 0.2) for xx in np.linspace(-1.0, 0.9 - 0.3 * (i % 2), 5)], 0.4, marge=1.2) for i in range(4)]; return X

def encenser(g, p, d0, k=1.0, foc=1.0):
    """Un encenser de llautó penjat de tres cadenes: a dins hi crema sofre, i el fum surt groc."""
    B = base(d0, (0.2, 0, 1)); X = lambda *v: p + B @ (A(*v) * k); c = X(0, -8.6, 0)
    for i in range(3): a = 2 * np.pi * i / 3 + 0.5; cadena(g, 'ec%d' % i, np.array([p + (c + B @ A(np.sin(a) * 3.0, 1.6, np.cos(a) * 3.0) * k - p) * t for t in np.linspace(0.02, 1, 9)]), FER3, 0.85 * k, w=0.55)
    g.posa('ea', anella(p, 0.95 * k, 0.28 * k, B[:, 2]), OR, w=0.8, brill=0.5); xs = [(0, -4.2), (0.9, -4.0), (1.4, -3.2), (3.2, -2.1), (3.9, 0.0), (3.6, 1.1), (0, 1.1)]; bol = torn(xs, c, B).escala((k, k, k), c); g.posa('eb', bol, OR, w=1.1, brill=0.5, res=0.12, pell=dor); g.posa('ev', torn([(3.0, 0.6), (4.15, 0.7), (4.2, 1.5), (3.0, 1.6)], c, B).escala((k, k, k), c), OR, w=0.95, brill=0.55, res=0.1, pell=dor)
    tap = torn([(0, 1.5), (3.5, 1.5), (3.2, 3.0), (2.0, 4.4), (0.7, 5.2), (0.9, 6.0), (0, 6.6)], c, B).escala((k, k, k), c); f = [ovoide(c + B @ (rot((0, 1, 0), a) @ A(0, 2.9, 2.9)) * k, np.array((0.62, 1.0, 1.5)) * k, B @ rot((0, 1, 0), a)) for a in range(0, 360, 60)]; g.posa('eq', esfera(c + B @ A(0, 2.6, 0) * k, 2.3 * k), FO[1], w=0, emet=1, ombra=0, res=0.12); g.posa('et', treu(tap, *f, k=0.1), OR, w=1.05, brill=0.5, res=0.11, pell=dor); g.glow(c + A(0, 2.4, 1), 6.2 * k * foc, LL, 0.6); g.fanal(c + A(0, 3, 5), LL, 0.55 * foc, 11); return c, B

def fum(g, n, P, r, w=0.8, cols=FO):
    """Fum gruixut: un rínxol de tinta que s'aprima, clar per dins."""
    C = corba(P, pas=9); t = np.linspace(0, 1, len(C)); g.posa(n, tubm(C, r * np.interp(t, [0, 0.15, 0.6, 1], [0.35, 1.0, 0.7, 0.04]) * (1 + 0.16 * np.sin(t * 15)), 11), cols[1], w=w, emet=0.85, ombra=0, pell=lambda V, N: hexa(cols[1]) + (hexa(cols[0]) - hexa(cols[1])) * st(0.2, -0.6, N[:, 1] * -1)[:, None] * 0.7 + (hexa(cols[2]) - hexa(cols[1])) * st(0.35, 0.8, -N[:, 1])[:, None] * 0.6)

def serra(g, m, d, n, k=1.0):
    """Serra d'ossos: arc de ferro, fulla fina de dents i un mànec de fusta gastat."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, z_=0.0: m + B @ (A(x, y, z_) * k); g.posa('smn', U(con(w_(0, -2.7), w_(0, 2.2), 0.95 * k, 0.85 * k), esfera(w_(0.3, -3.2), 1.2 * k), k=0.4), FUS, w=1.0, res=0.11, pell=fus(6)); g.posa('sar', tubm(corba([w_(0, 2.0), w_(0.2, 4.0), w_(3.4, 5.0), w_(3.9, 9.4), w_(3.4, 14.6), w_(0.3, 15.6)], pas=8), 0.62 * k, 9), FER, w=1.05, brill=0.5, pell=fer(4))
    D = [(0.55, 3.6)] + [(0.55, 15.4)] + [(-0.6 - (0.85 if i % 2 else 0.0), 15.4 - i * 0.62) for i in range(20)]; g.posa('sfu', placa([(x * k, y * k) for x, y in D], 0.4 * k, m, B, r=0.03), FER3, w=1.0, brill=0.6, res=0.09, pell=lambda V, N: (lambda C, L: C + (hexa('#7a1226') - C) * (st(0.2, -0.5, L[:, 0] / k) * st(-0.1, 0.25, soroll3(V * 0.55, 4)) * 0.75)[:, None])(taques(FER3, FER, 2.0, 0.14, 7, 0.3)(V, N), (V - m) @ B)); [reblo(g, 'sr%d' % i, w_(0.3, y, 0.55), B[:, 2], OR, 0.5, 0.55) for i, y in enumerate((3.7, 15.3))]

def fes(pose=''):
    g = Figura(gir=-24, cap=8, U=92, y0=61.5, alt=69); o = cosse(pose); z = tria(pose, q=0, a=-2.2, f=2.8, c=-1.1, d=0.7); on = tria(pose, q=0, a=-1.0, f=1.2, c=-0.6, d=0.6)
    botes(g, pose, (2.8, 9.4 + o[1], -0.4), '#2a2226', 1.9, 3.8, 3.4, 4.6, PEL2, r=(2.2, 1.7), punta=1.15, doblec='#4a3a36')
    # la cua de rata, per sota de l'abric
    C = corba([A(-2.0, 7.0, -4.6) + o * 0.5, A(-8.0, 3.4, -7.0), A(-14.0, 2.2, -5.0), A(-18.4, 4.6 + 0.8 * on, -2.4), A(-19.4 + on, 9.4 + 1.2 * on, -1.0), A(-16.6 + 1.4 * on, 12.2 + on, -0.6)], pas=9); t = np.linspace(0, 1, len(C)); g.posa('cua', tubm(C, np.interp(t, [0, 0.5, 1], [1.45, 0.95, 0.12]), 11), ROS, w=1.05, pell=lambda V, N: taques(ROS, ROS2, 1.4, 0.15, 5)(V, N) * (0.70 + 0.30 * st(0.05, 0.25, np.abs(((np.argmin(np.linalg.norm(V[:, None] - C[None], axis=2), axis=1) / 2.4) % 1) - 0.5)))[:, None])
    tors = U(ovoide(A(0, 17.2, 0) + o, (5.6, 5.8, 4.7)), ovoide(A(0, 11.6, 0) + o * 0.7, (5.2, 4.0, 4.6)), k=1.6); g.posa('tors', tors, ABR, w=1.1, res=0.15, pell=abric(4)); f = lambda x, y, e=0.0: toca(tors.infla(e), A(x, y, 0) + o * 0.9, (0, 0, -1))
    # l'abric: llarg, creuat, dues fileres de botons
    vc = tria(pose, q=-0.8, a=-5.6, f=5.6, c=-2.6, d=-0.4); Gc = vestit(tors.infla(0.6), 16.6 + o[1], 1.8, (6.6, 5.6), (11.6, 10.0), (o[0] * 0.9, o[2] * 0.9), (vc * 0.5, -0.8), 1.0, 9, nu=88, nv=30, s=7, a0=9, a1=351, vent=(vc, 0.8, -3), passos=220); g.posa('abr', graella(esparraca(fina(Gc, 4), 0.14, 12, 5)), ABR, rev='#2a1216', w=1.3, plec=0.38, pell=lambda V, N: (lambda K: K + (hexa('#4a4420') - K) * (st(6.0, 1.5, V[:, 1] + 2 * soroll3(V * 0.4, 6)) * 0.4)[:, None])(abric(8)(V, N)))
    for x in (-1, 1):
        for i, y in enumerate((18.8, 16.0)): p, n = f(2.2 * x, y, 0.35); g.posa('bt%d%d' % (x, i), ovoide(p, (0.72, 0.72, 0.4), base((0, 1, 0), n)), OR, w=0.7, brill=0.6, res=0.07, pell=dor)
    Pm = [f(0.2 + 0.10 * (20 - y), y, 0.12)[0] for y in np.linspace(20.6, 12, 9)]; g.raya(Pm, 0.95, marge=1.3)
    C0 = A(0, 12.6, 0) + o * 0.75; g.posa('cnt', torn([(4.8, -0.95), (6.6, -0.85), (6.75, 0), (6.6, 0.85), (4.8, 0.95)], C0).escala((1, 1, 0.88), C0), CUI, w=1.0, res=0.13, pell=cuir(5)); p, n = toca(torn([(0, -1), (6.7, -1), (6.7, 1), (0, 1)], C0).escala((1, 1, 0.88), C0), C0, (0, 0, -1)); Bs = base((0, 1, 0), n); g.posa('siv', treu(caixa(p + n * 0.2, (1.75, 1.5, 0.45), 0.2, Bs), caixa(p, (0.95, 0.75, 2.4), 0.12, Bs)), OR, w=0.95, brill=0.5, res=0.1, pell=dor)
    # flascons a la bandolera
    Pb = [f(x, y, 0.75) for x, y in ((-4.8, 20.4), (-2.6, 18.4), (0.4, 16.2), (3.2, 14.2), (4.8, 12.9))]; Cb = corba([p for p, n in Pb], pas=6); Nb = np.array([Pb[min(4, int(round(i / 6)))][1] for i in range(len(Cb))]); g.posa('ban', cinta(Cb, 1.35, Nb, 0.45), CUI, w=1.0, pell=cuir(9))
    for i, (j, col) in enumerate(((4, '#ff4a5c'), (10, FO[1]), (16, '#5adfff'))): p, n = Cb[j], Nb[j]; q = p + n * 1.1 + A(0, -0.6, 0); g.posa('fs%d' % i, U(ovoide(q, (0.95, 1.25, 0.95)), con(q, q + A(0, 1.9, 0), 0.7, 0.55), k=0.3), col, w=0.85, emet=0.55, ombra=0, brill=0.5, res=0.09); g.posa('ft%d' % i, con(q + A(0, 1.8, 0), q + A(0, 2.6, 0), 0.62, 0.6), PAP2, w=0.7, res=0.08); g.glow(q, 1.9, col, 0.35)
    # l'esclavina i el coll alt
    ce = U(tors.infla(0.6), con(A(-3, 20.0, -0.4) + o, A(-7.2, 18.6, 0) + o, 3.0, 3.6), con(A(3, 20.0, -0.4) + o, A(7.2, 18.6, 0) + o, 3.0, 3.6), k=1.2); Ge = vestit(ce, 22.4 + o[1], 14.4 + o[1], (6.0, 5.2), (12.2, 9.6), (o[0], o[2] - 0.2), (o[0] + z * 0.4, o[2] - 0.6), 0.8, 9, nu=80, nv=20, s=5, a0=30, a1=330, vent=(z * 2.0, 0, -2), passos=170); g.posa('esc', graella(esparraca(fina(Ge, 4), 0.20, 12, 6)), ABR, rev='#2a1216', w=1.2, plec=0.36, pell=abric(12)); g.posa('col', torn([(3.6, 20.4), (5.2, 20.2), (6.4, 22.0), (7.0, 25.0), (6.4, 25.2), (4.6, 22.6)], A(0, 0, -0.4) + o, ang=lambda a, r, y: 1 + 0.03 * np.cos(5 * a)), ABR, w=1.1, res=0.13, rev='#3a1a20', pell=abric(14))
    cc = A(0, tria(pose, q=29.4, f=27.6), 2.4) + o * 1.3; T = rot((0, 0, 1), tria(pose, q=-5, a=-10, f=12, c=-8, d=-1)) @ rot((0, 1, 0), tria(pose, q=14, a=10, f=6, c=13, d=15)) @ rot((1, 0, 0), tria(pose, q=6, a=2, f=-10, c=8, d=6)); testa(g, cc, T, pose, 1.0, z)
    man = abric(16); gu = '#5a3a2a'
    # la mà del bastó amb l'encenser
    sh = A(6.6, 18.8, 0.6) + o; co, m, d = gest(pose, q=((12.8, 15.2, 2.4), (15.2, 17.8, 7.4), (0.04, 1, 0.02)), a=((13.6, 19.2, 1.8), (18.0, 23.0, 6.0), (0.55, 1, 0.12)), f=((13.0, 16.0, 1.0), (16.4, 19.4, 5.0), (0.36, 1, -0.05)), c=((12.6, 15.2, 1.6), (14.8, 18.2, 6.6), (0.10, 1, 0.04)), d=((13.0, 15.4, 3.2), (15.4, 18.0, 8.2), (0.00, 1, -0.03))); co, m = co + o, m + o; d /= np.linalg.norm(d); B = base(d, (0, 0, 1)); w_ = lambda x, y, q=0.0: m + B @ A(x, y, q); ba, da = tria(pose, q=17.0, a=12.5, f=15.5), tria(pose, q=17.0, a=13.0, f=15.5)
    P = np.r_[np.array([w_(0.2 * np.sin(y * 0.5), y) for y in np.linspace(-ba, da, 24)]), corba([w_(0, da), w_(0.5, da + 2.6), w_(3.0, da + 4.2), w_(5.6, da + 3.0), w_(6.0, da + 0.8)], pas=6)[1:]]; g.posa('bas', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.45, 0.7, 1], [0.7, 0.95, 1.0, 0.5]), 10), FUS, w=1.1, pell=fus(3)); [g.posa('bn%d' % i, torn([(0.7, -0.55), (1.45, -0.45), (1.45, 0.45), (0.7, 0.55)], w_(0.1, y), B), OR, w=0.85, brill=0.45, res=0.1, pell=dor) for i, y in enumerate((da - 0.6, -ba + 1.6))]
    ec, Be = encenser(g, P[-1] + A(0, -1.2, 0), A(*tria(pose, q=(0.04, 1, 0), a=(-0.62, 1, -0.1), f=(0.45, 1, 0), c=(0.16, 1, 0), d=(-0.10, 1, 0))), 0.98, tria(pose, q=1.0, a=1.5, f=0.7)); s_ = tria(pose, q=1, a=2.2, f=-1.4, c=1.5, d=0.6); fum(g, 'fu0', [ec + A(-0.6, 5.0, 2.6), ec + A(1.6 * s_, 8.0, 2.6), ec + A(-0.4 * s_ + 0.8, 11.4, 2.0), ec + A(2.8 * s_, 15.2, 1.6), ec + A(1.6 * s_, 18.2, 1.0)], 1.5); fum(g, 'fu1', [ec + A(2.8, 3.4, 2.2), ec + A(5.0 + 0.6 * s_, 6.0, 2.0), ec + A(4.2 + s_, 9.4, 1.4), ec + A(6.6 + s_, 12.0, 0.8)], 1.05)
    agafa(g, '1', -1, sh, co, m, d, 1.0, gu, ABR, 1.45, (2.8, 2.5, 2.4, 3.6), '#2a1216', man)
    # la mà de la serra, baixa i a punt
    sh = A(-6.6, 18.8, 0.6) + o; co, m, d = gest(pose, q=((-12.6, 14.4, 2.4), (-14.6, 12.4, 7.8), (-0.42, 1, 0.42)), a=((-13.4, 18.4, 1.0), (-17.0, 22.4, 5.4), (-0.55, 1, 0.25)), f=((-13.0, 15.0, 1.6), (-16.4, 16.0, 6.0), (-0.85, 1, 0.1)), c=((-12.2, 14.0, 3.4), (-13.8, 12.2, 9.0), (-0.40, 1, 0.45)), d=((-12.8, 14.8, 1.4), (-15.0, 12.6, 6.6), (-0.46, 1, 0.40))); co, m = co + o, m + o; d /= np.linalg.norm(d); serra(g, m, d, (0.25, 0.1, 1), 0.95); agafa(g, '2', 1, sh, co, m, d, 0.92, gu, ABR, 1.45, (2.8, 2.5, 2.4, 3.6), '#2a1216', man)
    return g

NOMS = {'metge': '', 'metge_a': 'a', 'metge_f': 'f', 'metge_c': 'c', 'metge_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
