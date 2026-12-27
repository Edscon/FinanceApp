# La Vila Buida: el portal que s'obre quan cau l'Espantall i el que hi ha escampat per terra.
from fig_vila import *

def flor(g, p, n, k, c, s=0):
    """Una flor de paper: dues corones de pètals arrugats i el botó."""
    p, n = A(*p), A(*n); B = base(n, (0, 1, 0.01)); R = np.random.default_rng(s)
    for r_, h, m, cc in ((2.0, 0.0, 7, c), (1.25, 0.5, 5, mescla(c, '#fff0dc', 0.28))): g.posa(g.nom('z_'), torn([(0, -0.1 * k), (r_ * 0.6 * k, 0.05 * k), (r_ * k, 0.62 * k), (r_ * 0.94 * k, 0.8 * k), (r_ * 0.5 * k, 0.38 * k), (0, 0.3 * k)], p + B[:, 1] * h * k, B, ang=lambda a, r, y, m=m: 1 + 0.17 * np.cos(m * a + h)), cc, w=0.6, res=0.1, pell=taques(cc, mescla(cc, '#2a1a24', 0.35), 0.9, 0.18, s, 0.2))
    g.posa(g.nom('z_'), esfera(p + B[:, 1] * 0.95 * k, 0.5 * k), MOS, w=0.4, res=0.07)

def cap_nap(g, c, k):
    """El nap gros de dalt de l'arc: té la cara del Napet (fig_napet.py), i mira qui passa."""
    T = rot((0, 0, 1), -4) @ rot((1, 0, 0), 12); q = lambda *p: c + T @ (A(*p) * k); NAP, NAP2 = '#d8c6ae', '#8a4668'
    perf = corba([(0.5, -7.2), (2.2, -6.6), (5.0, -5.0), (7.0, -2.2), (7.5, 0.8), (6.6, 3.8), (4.5, 5.7), (2.2, 6.3)], pas=6); perf = np.vstack([[0, -7.3], perf, [0, 6.2]]) * k; ple = torn(perf, c, T, ang=lambda a, r, y: 1 + 0.026 * np.sin(3 * a + 1) + 0.014 * np.sin(8 * a)); F = lambda a: T @ rot((0, 1, 0), a)
    ull = np.array([(-1.5, -0.9), (0.2, -1.2), (1.6, -0.2), (1.9, 1.5), (0.3, 0.8), (-1.3, 0.5)]) * 1.3 * k; boca = np.array([(-3.4, 1.3), (-2.8, -0.3), (-2.1, 0.4), (-1.4, -1.4), (-0.7, -0.4), (0.0, -1.7), (0.8, -0.5), (1.5, -1.3), (2.4, 0.1), (3.4, 1.4), (2.0, 1.0), (1.2, 0.4), (0.4, 1.1), (-0.5, 0.5), (-1.4, 1.1), (-2.4, 1.0)]) * 1.12 * k
    forats = [placa(ull, 6 * k, c + F(20) @ A(0.2, 0.9, 6) * k, F(20), r=0.03), placa(ull * A(-1, 1), 6 * k, c + F(-20) @ A(-0.2, 0.9, 6) * k, F(-20), r=0.03), placa(boca, 6 * k, q(0, -3.0, 6), T, r=0.03)]; fora = treu(ple, ple.infla(-1.05 * k), *forats)
    def pell(V, N):
        L = (V - c) @ T / k; d = ple(V.astype(f4)) / k; n = 0.55 * soroll3(V * 0.6, 3) + 0.4 * soroll3(V * A(1.6, 0.4, 1.6), 5); t = st(-0.25, 0.25, (L[:, 1] - 1.7) * 0.4 + n * 0.8)[:, None]; C = hexa(NAP) * (1 - t) + hexa(NAP2) * t; u = st(-0.12, -0.24, d)[:, None]; return C * (1 - u) + np.array([1.0, 0.70, 0.30]) * u
    g.posa('nap', fora, NAP, w=1.15, res=0.16, rev='#d96a1c', pell=pell, brill=0.14); g.posa('foc', ple.infla(-1.1 * k), '#ffb03c', w=0, emet=1, res=0.26, pell=lambda V, N: (lambda t: np.array([1.0, 0.86, 0.46]) * (1 - t) + np.array([0.94, 0.40, 0.10]) * t)(st(0.8 * k, 5.6 * k, np.linalg.norm((V - q(0, -1.2, 4.8)) * A(0.9, 1.2, 1), axis=1))[:, None]))
    for i, (a, l, h_, w_, col) in enumerate(((-150, 2.6, 5.6, 1.5, '#51652f'), (140, 3.2, 5.0, 1.5, '#51652f'), (-82, 5.0, 4.4, 1.6, '#6f8542'), (74, 5.2, 4.0, 1.6, '#83964a'), (-20, 2.6, 6.0, 1.5, '#83964a'), (32, 3.4, 4.6, 1.3, '#6f8542'))):
        r = np.radians(a); D = A(np.sin(r), 0, np.cos(r)); fulla(g, g.nom('fn'), [q(*(D * 0.4 + A(0, 5.6, 0))), q(*(D * l * 0.3 + A(0, 5.8 + h_ * 0.62, 0))), q(*(D * l * 0.7 + A(0, 5.8 + h_ * 0.9, 0))), q(*(D * l + A(0, 5.8 + h_ * 0.55, 0)))], w_ * k, col, T @ A(np.cos(r), 0, -np.sin(r)), rev='#465428', plec=0.3, w=0.7)
    g.fanal(q(0, -1.0, 9.0), '#ff9a3a', 0.7, 9.0); g.glow(q(0, -0.6, 7), 12.0, '#ff8a2c', 0.42); g.glow(q(0, -1.4, 7), 6.0, '#ffc46a', 0.3)

def portal():
    """L'arc de la festa major: dos pals, una volta de boix i flors de paper, i els fanalets encesos. El nap de dalt mira qui passa."""
    g = cosa(108, 92, gir=-6, cap=20); R = np.random.default_rng(41); H = 34.0; W = 19.8; ter(g, (0, 0, 3.0), (31, 1.2, 12), 6)
    # els pals, de dos en dos, amb la cinta que s'hi enfila
    for sx in (-1, 1):
        a, b = A(W * sx, 0, 0), A((W - 0.4) * sx, H + 3.0, 0); post(g, a, b, 2.0, 7 + sx, 1.75, w=1.1); post(g, (W + 5.2) * A(sx, 0, 0) + A(0, 0, -3.0), (W + 4.0) * A(sx, 0, 0) + A(0, H + 1.0, -3.0), 1.3, 12 + sx, 1.1, w=0.95)
        for y in (9.0, 25.0): tros(g, A((W - 2.4) * sx, y, 1.8), A((W + 7.4) * sx, y + 1.0, -1.2), 0.8, int(y) + sx, w=0.8, c=FUS, c2=FUS2)
        d = b - a; X = base(d, (0, 0, 1)); g.posa(g.nom('ci'), tubm(np.array([a + d * (0.06 + 0.9 * t) + X @ A(2.15 * np.sin(sx * t * 22), 0, 2.15 * np.cos(sx * t * 22)) for t in np.linspace(0, 1, 170)]), 0.52, 5), (VER, MOS)[sx > 0], w=0.55, res=0.12)
        # la mènsula i el fanalet gros
        m0, m1 = A((W - 1) * sx, H + 0.6, 1.6), A((W + 14.6) * sx, H + 2.4, 1.6); tros(g, m0, m1, 0.95, 21 + sx, 0.75, w=0.85, c=FUS, c2=FUS2); tros(g, A((W + 0.6) * sx, H - 9.0, 1.4), A((W + 9.0) * sx, H + 1.2, 1.4), 0.7, 25 + sx, w=0.75, c=FUS, c2=FUS2)
        p = m1 + A(-1.6 * sx, -0.6, 0); f = fanalet(g, p + A(0, -12.4, 0.8), 1.5, ('#ff9a4a', '#ff7058')[sx > 0], s=2 + sx, inc=4 * sx, forca=0.6); g.posa(g.nom('fi'), tubm(np.array([p, f]), 0.2, 5), '#8d7a58', w=0.4, res=0.08)
    # la volta: dos cèrcols de vímet, el boix i les flors
    pt = lambda t, r: A(np.sin(t) * r, H + 2.0 + np.cos(t) * r * 1.02, 0)
    for r, z, rr in ((W - 1.4, 1.0, 0.95), (W + 2.0, -1.0, 0.85)): g.posa(g.nom('v_'), tubm(np.array([pt(t, r) + A(0, 0, z) for t in np.linspace(-np.pi / 2, np.pi / 2, 60)]), rr, 8), FUS, w=0.8, res=0.15, pell=fusta_(FUS, FUS2, 5, (1, 0, 0)))
    n = 96
    for i in range(n):
        t = -np.pi / 2 - 0.16 + (np.pi + 0.32) * (i + 0.5) / n + R.normal() * 0.02; r = W + 0.3 + R.uniform(-2.0, 3.0); p = pt(np.clip(t, -np.pi / 2, np.pi / 2), r) + A(0, -abs(min(0, np.pi / 2 - abs(t))) * 20, 1.4 + R.uniform(-0.4, 1.2)); a = t + R.uniform(-1.3, 1.3); D = A(np.sin(a), np.cos(a), R.uniform(0.1, 0.7)); l = R.uniform(3.0, 4.8)
        if np.hypot(p[0] + D[0] * l, max(0, p[1] + D[1] * l - H - 2)) < 15.9: D[:2] *= -1
        fulla(g, g.nom('b_'), [p, p + D * l * 0.55, p + D * l + A(0, -0.4, 0.2)], R.uniform(1.0, 1.35), ('#5c7440', '#46592f', '#748a4a')[i % 3], (-D[1], D[0], 0.5), w=0.55, nervi=0.2, plec=0.25)
    for i in range(17): t = -np.pi / 2 + np.pi * (i + 0.5) / 17; \
        flor(g, pt(t, W + 0.8 + 1.3 * (-1) ** i) + A(0, 0, 3.4), (0.35 * np.sin(t), 0.25 + 0.2 * np.cos(t), 1), R.uniform(0.95, 1.25), (VER, '#d8ccb6', MOS, '#b86a8a')[i % 4], i) if abs(i - 8) > 1 else None
    # el nap de dalt, encès, i les cintes
    cap_nap(g, A(0, H + 2 + W * 1.02 + 7.4, 3.4), 1.22)
    for s_, c, l in ((-1, VER, 12.0), (1, MOS, 10.4), (-0.35, '#d8ccb6', 7.0)): o = A(3.4 * s_, H + W + 2.0, 4.4); fulla(g, g.nom('k_'), [o, o + A(2.4 * s_, -l * 0.3, 1.0), o + A(1.4 * s_, -l * 0.65, 0.5), o + A(4.0 * s_, -l, 1.2)], 1.2, c, (1, 0.1 * s_, 0.4), rev=mescla(c, '#201820', 0.45), nervi=0, w=0.6, forma=((0, 0.6), (0.5, 1), (0.9, 1), (1, 0.5)), ona=0.2)
    for sx in (-1, 1): f = cordill(g, A((W + 13.6) * sx, H + 2.6, 2.0), A(13.4 * sx, H + W * 0.86, 2.8), 2.4, 18); penons(g, f, 6, 1.0, 0.04, 0.92, 3 + sx)
    # al peu: garbes, carbasses i espelmes
    garba(g, A(-27.4, 0, 5.0), 1.0, 5, -0.12); q = carbassota(g, (26.0, 0.2, 7.0), rot((0, 1, 0), 14), 0.62, 4, 10); g.posa('ct', tubm(corba([q(0, 13.6, 0), q(0.6, 17.0, 0.4), q(3.4, 19.4, 1.6)], pas=6), np.linspace(1.0, 0.5, 13), 7), '#7a7a44', w=0.7, res=0.1); q = carbassota(g, (33.0, 0.2, 9.6), rot((0, 1, 0), 40), 0.38, 7, 9); g.posa('cu', con(q(0, 13.4, 0), q(1.4, 18.4, 0.6), 0.6, 0.4), '#7a7a44', w=0.6, res=0.1)
    for x, z, h, r_ in ((-16.8, 9.0, 3.4, 0.95), (-14.0, 10.2, 2.0, 0.85), (17.2, 9.6, 2.8, 0.9)): espelma(g, (x, 0.6, z), h, r_, ('#ff8a2a', '#ffcf6a', '#fff6d6'))
    pedres(g, ((-34.0, 7.0, 1.7), (20.6, 12.0, 1.3))); herba(g, ((-35.0, 2.0, 5, 5.0), (36.6, 3.0, 5, 5.0), (-21.0, 12.0, 4, 3.4))); palla(g, ((-24, 12), (9.0, 12.6)), 7, 1.1); return g

# ---------- Per terra ----------
from fig_terres import K, T_, q as t_

def confeti():
    g = T_('cripta', 61); R = np.random.default_rng(6)
    for i in range(70): x, y = R.normal() * 6.0, R.normal() * 3.6; a, b = R.uniform(0, 180), R.uniform(0.42, 0.72); g.posa(g.nom('c_'), caixa(t_(x, y, 0.15), (b, 0.09, b * 0.8), 0.03, rot((0, 1, 0), a) @ rot((1, 0, 0), R.uniform(-14, 14))), ('#c2483e', '#d9a647', '#6f93b0', '#e0d6c2', '#b86a8a')[i % 5], w=0.26, res=0.11)
    for x, y, a, c in ((-7.6, 1.6, 20, VER), (5.4, -2.6, -30, MOS)): P = [t_(x + 1.05 * k * np.cos(np.radians(a)), y + 1.05 * k * np.sin(np.radians(a)) * 0.6 + 0.9 * np.sin(k * 1.9), 0.3 + 0.55 * abs(np.sin(k * 1.9))) for k in np.linspace(0, 8, 40)]; g.posa(g.nom('s_'), cinta(np.array(P), 0.8, A(0.1, 1, 0.3), 0.08), c, w=0.36, res=0.12)
    return g

def llambordes():
    g = T_('cripta', 62); R = np.random.default_rng(8)
    for j in range(4):
        for i in range(5):
            x, y = (i - 2 + 0.5 * (j % 2)) * 5.0 + R.uniform(-0.4, 0.4), (j - 1.5) * 4.0 + R.uniform(-0.3, 0.3)
            if np.hypot(x / 12.0, y / 7.6) > R.uniform(0.8, 1.1): continue
            c = mescla('#7d7580', '#5a5460', R.random()); g.terra(cares(rugos(caixa(t_(x, y, -0.3 + R.uniform(-0.15, 0.25)), (2.2, 0.6, 1.75 / K), 0.5, rot((0, 1, 0), R.uniform(-6, 6))), 0.1, 1.4, i + 5 * j), 1.8, 0.1, i + j, bloc=True), c, w=0.46, res=0.18, pell=taques(c, mescla(c, '#2f2a35', 0.45), 2.0, 0.18, i + j, 0.2))
    return g

def penons_t():
    g = T_('cripta', 63); P = corba([t_(-11, 2.6, 0.2), t_(-5, -1.6, 0.4), t_(1, 1.4, 0.3), t_(6, -2.0, 0.4), t_(11, 0.8, 0.2)], pas=10); g.posa('co', tubm(P, 0.17, 5), '#8d7a58', w=0.34, res=0.1); R = np.random.default_rng(5)
    for i in range(6): p = P[4 + 6 * i]; a = R.uniform(0.6, 2.4); d = A(np.cos(a), 0, np.sin(a)); e = A(-d[2], 0, d[0]); c = FESTA[i % 4]; l = 4.2; g.posa(g.nom('p_'), graella(np.array([[p + e * 1.6 * (2 * u - 1) * (1 - v) + d * l * v + A(0, 0.25 + 0.35 * np.sin(u * 5 + v * 4) * (1 - v), 0) for v in np.linspace(0, 1, 7)] for u in np.linspace(0, 1, 7)])), c, rev=mescla(c, '#201820', 0.3), w=0.42, res=0.12, pell=taques(c, mescla(c, '#2a1c22', 0.45), 1.4, 0.16, i, 0.2))
    return g

def toll():
    """Un toll d'aigua amb bromera, a tocar del safareig."""
    g = T_('cripta', 64); P = [(-9.4, -0.6), (-6.0, -3.6), (-0.6, -3.0), (3.4, -4.6), (8.6, -2.4), (9.6, 1.2), (5.0, 2.6), (1.0, 4.6), (-4.0, 3.2), (-8.0, 3.0)]; g.terra(placa([(x * 1.08, -y * 1.10 / K) for x, y in P], 0.25, (0, -0.2, 0), PLA, r=0.2, suau=True), '#332d33', w=0, res=0.25); g.terra(placa([(x, -y / K) for x, y in P], 0.3, (0, -0.06, 0), PLA, r=0.2, suau=True), '#3c5a6c', w=0.34, res=0.2, brill=0.8, pell=lambda V, N: hexa('#2f4a5c') + (hexa('#86b4c4') - hexa('#2f4a5c')) * (0.7 * st(0.42, 0.62, soroll3(V * A(0.14, 1, 0.5), 4)))[:, None])
    R = np.random.default_rng(3); [g.posa(g.nom('b_'), comu(esfera(t_(x, y, 0.1), r_), pla((0, 0.05, 0), (0, -1, 0))), '#d5e2e6', w=0.3, res=0.09, brill=0.7) for x, y, r_ in zip(R.normal(-3.2, 1.8, 12), R.normal(0.4, 1.0, 12), R.uniform(0.35, 0.95, 12))]; return g

def solcs():
    """Tres solcs, amb brots que ningú no ha aclarit."""
    g = T_('panta', 65); R = np.random.default_rng(9)
    for j, y in enumerate((-5.4, 0.0, 5.4)):
        P = np.array([t_(x, y + 0.5 * np.sin(x * 0.4 + j), -0.5) for x in np.linspace(-13, 13, 34)]); g.terra(rugos(tub(list(P[::3]), list(np.interp(np.linspace(0, 1, 12), [0, 0.12, 0.88, 1], [0.4, 1.7, 1.7, 0.4])), 0.5), 0.28, 0.9, 5 + j), '#4c3f3c', w=0.4, res=0.2, pell=taques('#5a4a44', '#332a2c', 1.4, 0.2, j, 0.24))
        for x in np.linspace(-10, 10, 6) + R.uniform(-0.7, 0.7, 6):
            if R.random() < 0.2: continue
            p = t_(x, y + 0.5 * np.sin(x * 0.4 + j), 1.0); [fulla(g, g.nom('h_'), [p, p + A(0.7 * s_, 1.3, 0.3), p + A(1.7 * s_, 1.5, 0.7)], 0.62, ('#6d8048', '#84934f')[int(s_ > 0)], (0.1, 0.6, 1), nervi=0, w=0.34) for s_ in (-1, 0.15, 1)]
    return g

FA = dict(portal=portal, confeti=confeti, llambordes=llambordes, penons=penons_t, toll=toll, solcs=solcs)
def fes(v): return FA[v]()
NOMS = {'portal_vila': 'portal', 'terra_confeti': 'confeti', 'terra_llambordes': 'llambordes', 'terra_penons': 'penons', 'terra_toll': 'toll', 'terra_solcs': 'solcs'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
