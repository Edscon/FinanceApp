# Els paisatges del passi de temporada (0.093): un per a cada temporada, apaïsats. A l'esquerra hi va el títol i a la dreta l'heroi, dret, que és on el terra
# fa un replà; el que s'ha de veure de lluny (el poble, el rei de palla) és al mig.
from fig_lots import *

def ampla(pal, llav): g = Escena(U=150, alt=66, y0=57, px=9); g.pal, g.llav, g.rg = PAL[pal], llav, np.random.default_rng(llav); return g
def nevat(a, b, neu='#a9bce4', neu2='#5a70a8', s=1, k=(0.18, 0.5)):
    """El color de sota i, on la peça mira amunt, neu."""
    f, n = taques(a, b, 5, 0.18, s, 0.2), taques(neu, neu2, 7, 0.14, s + 1, 0.4)
    return lambda V, N: (lambda C: C + (n(V, N) - C) * st(k[0], k[1], N[:, 1] + 0.16 * soroll3(V * 0.3, s))[:, None])(f(V, N))
def avet(g, x, z, h, s=1, a='#24424a', b='#101c28', y=-2.0):
    """Un avet carregat de neu: branques que pengen, pis damunt de pis, cada un més curt."""
    R = np.random.default_rng(s); g.posa(g.nom('at_'), con((x, y - 2, z), (x, y + h * 0.5, z), h * 0.042, h * 0.026), '#3a2c2a', w=0.8, res=0.6); n = 6
    for i in range(n):
        t = i / (n - 1); r = h * (0.265 - 0.20 * t); y0 = y + h * (0.13 + 0.68 * t); H_ = h * (0.27 - 0.06 * t); f0 = R.uniform(0, 6.28); m = int(R.integers(8, 11))
        vora = lambda a_, r_, yy, f0=f0, m=m, i=i: 1 + 0.17 * np.cos(m * a_ + f0) + 0.07 * np.cos((2 * m + 1) * a_ + i)
        c = (x + R.uniform(-0.012, 0.012) * h, y0, z); g.posa(g.nom('av_'), rugos(torn([(0, H_ * 0.12), (r * 0.62, 0.02 * H_), (r * 1.02, -H_ * 0.24), (r * 0.98, -H_ * 0.10), (r * 0.52, H_ * 0.34), (r * 0.16, H_ * 0.86), (0, H_)], c, rot((0, 0, 1), R.uniform(-3, 3)), ang=vora), 0.012 * h, 0.11 * h, s * 7 + i), a, w=0.95 if h > 30 else 0.7, res=max(0.42, h * 0.013), rev=b, pell=nevat(a, b, s=s + i, k=(0.34, 0.62)))
def casa(g, x, z, w, h, t, s=1, paret='#2c3044', col='#ffb04a', neu=True, sostre=('#8fa4d4', '#4a5f98')):
    """Una casa de poble, de cara: paret, finestres enceses i teulada."""
    R = np.random.default_rng(s); g.posa(g.nom('pa_'), caixa((x, h / 2 - 3, z), (w, h / 2 + 3, 5), 0.4), paret, w=0.8, res=0.8, pell=taques(paret, '#171a2a', 6, 0.2, s, 0.2))
    P = [(x - w * 1.22, h - 1.2), (x + w * 1.22, h - 1.2), (x + w * 0.2, h + t), (x - w * 0.2, h + t)]; silueta(g, P, z + 4, sostre[0] if neu else '#3d2a35', w=0.85, h=6, pell=taques(*sostre, 7, 0.14, s, 0.3) if neu else taques('#4a323c', '#241822', 5, 0.2, s, 0.2))
    if neu:
        for i in range(6): xx = x - w * 1.1 + 2.2 * w * i / 5; g.posa(g.nom('vo_'), ovoide((xx, h - 1.4, z + 8), (w * 0.27, 1.25 + 0.5 * R.random(), 1.6)), sostre[0], w=0.6, res=0.4)
    for a, b in ((-0.48, 0.52), (0.42, 0.52), (-0.02, 0.98 + t / h * 0.36)): finestreta(g, x + a * w, h * b, z + (5.6 if b < 0.9 else 9), 1.5, 2.2, col, 0.32)
    xf = x + w * 0.52; g.posa(g.nom('xe_'), caixa((xf, h + t * 0.72, z + 2), (1.5, t * 0.42, 1.6), 0.2), '#4a3c44', w=0.7, res=0.4); [g.glow(A(xf + 1.6 * i + 0.9 * np.sin(i), h + t * 1.2 + 3.4 * i, z + 2), 2.6 + 1.2 * i, '#9aa2c4', 0.2 * (1 - 0.11 * i)) for i in range(7)]
def camit(g, P, a, b, w0, w1, y=-0.4, s=2):
    """Un camí trepitjat, que s'estreny cap al fons."""
    C = corba([A(x, y, z) for x, z in P], pas=10); q = np.linspace(0, 1, len(C)); W = w0 + (w1 - w0) * q ** 0.7; G = np.stack([C + np.outer(W * u, (1, 0, 0)) + A(0, -0.9 * (1 - u * u) + 0.8 * u * u, 0) for u in np.linspace(-1, 1, 9)], 1); g.posa('cami', graella(G[::-1]), a, w=0.55, rev=b, res=0.8, pell=taques(a, b, 4, 0.24, s, 0.24, (1.8, 1, 0.6)))

def neu():
    """La gran nevada: tot és blanc i ningú no surt, i els fanals del camí han de cremar tota la nit."""
    g = ampla('fons', 331); R = g.rg; cel(g, '#2f4478', '#0a0f26', '#5a72aa', s=91, estrelles=46, terra_=4); lluna(g, (14, 21, -204), 17.5, '#b9d2f6', '#7f9fd4', '#7fb0f0', 0.30)
    # ella: la reina òliba, enorme, darrere les muntanyes. Només se'n veu l'ombra, la corona de gel i els ulls
    k0, x0, y0 = 0.78, 14, 17.0; q = lambda x, y: (x0 + k0 * x, y0 + k0 * y); cap_ = [(-9.6, -9), (-11.2, -2), (-10.6, 4.4), (-13.0, 12.6), (-7.0, 9.6), (-6.2, 18.0), (-3.0, 11.2), (0, 22.5), (3.0, 11.2), (6.2, 18.0), (7.0, 9.6), (13.0, 12.6), (10.6, 4.4), (11.2, -2), (9.6, -9), (17, -13), (30, -22), (42, -44), (-42, -44), (-30, -22), (-17, -13)]
    silueta(g, [q(*v) for v in cap_][::-1], -190, '#141d3c', w=0.9, pell=lambda V, N: hexa('#101732') + (hexa('#2a3c6c') - hexa('#101732')) * st(44, 8, V[:, 1])[:, None])
    for s in (-1, 1):
        ex, ey = q(4.5 * s, 1.4)
        for r, c_, z in ((3.0, '#0a1026', -184), (2.2, '#6fe0ff', -182.6), (1.3, '#e8fcff', -181.6)): g.posa(g.nom('oq_'), ovoide((ex, ey, z), (r, r * (0.92 if r > 2.5 else 0.80), 0.5), rot((0, 0, 1), 14 * s)), c_, w=0.4 if r > 2.5 else 0, emet=0 if r > 2.5 else 1, ombra=0, res=0.22)
        g.posa(g.nom('op_'), con((ex, ey - 1.5, -180.6), (ex, ey + 1.5, -180.6), 0.34, 0.34), '#0a1026', w=0, ombra=0, res=0.18); g.posa(g.nom('oc_'), con((*q(1.6 * s, 2.4), -180), (*q(10.2 * s, 7.0), -180), 1.2, 0.6), '#141d3c', w=0.5, ombra=0, res=0.25); g.glow(A(ex, ey, -178), 7, '#6fe0ff', 0.5)
    g.posa('ob', con((*q(0, -0.4), -180), (*q(0, -4.8), -179), 1.2, 0.12), '#0a1026', w=0.4, ombra=0, res=0.2)
    munts(g, -170, '#24335e', [(-66, 40, 32), (-26, 30, 13), (56, 34, 17), (82, 40, 36)]); munts(g, -140, '#1a2548', [(-88, 32, 24), (92, 34, 24)]); terra_nua(g, '#6478ac', '#2c3c70', 5)
    for x, z, w, h, t, s in ((-11, -112, 8.4, 6.4, 7.4, 1), (13, -122, 9.4, 7.6, 8.0, 2), (35, -112, 8.4, 6.0, 7.0, 3), (1, -100, 6.0, 5.0, 5.4, 4)): casa(g, x, z, w, h, t, s, '#1f2440')
    # el camí: només les petjades, que vénen del poble i s'aturen
    for i, (x, z) in enumerate(corba([(9, 0, -88), (12, 0, -52), (3, 0, -18), (10, 0, 10), (-8, 0, 34)], pas=7)[:, [0, 2]]): k = 1 + 0.006 * (z + 88); g.posa(g.nom('pj_'), ovoide((x + 1.7 * k * (-1) ** i, 0.2 - 0.5 * st(-20, 40, np.array([z]))[0], z), (0.8 * k, 0.3, 1.9 * k)), '#26365f', w=0, res=0.2, ombra=0)
    for x, z, h, s in ((-34, -96, 26, 11), (-46, -84, 32, 12), (-26, -108, 20, 13), (50, -98, 28, 14), (60, -84, 34, 15), (44, -110, 20, 16), (-58, -70, 38, 17), (72, -66, 42, 18)): avet(g, x, z, h, s, '#1c3044', '#0c1426')
    for x, z, h, s in ((-71, -30, 60, 21), (-49, -44, 47, 22), (-84, -6, 66, 23), (81, -26, 60, 24), (-33, -62, 33, 25)): avet(g, x, z, h, s, '#1a333c', '#0a131e')
    for x, z, k, inc in ((-31, 14, 1.0, -3), (24, -8, 0.8, 2), (-8, -40, 0.62, -2), (23, -70, 0.5, 1)):   # els fanals del camí
        H_ = 25 * k; T = rot((0, 0, 1), inc); o = A(x, -1, z); top = o + T @ A(0, H_, 0); br = top + T @ A(4.6 * k, 1.6 * k, 0); g.posa(g.nom('pl_'), con(o, top + T @ A(0, 3 * k, 0), 0.95 * k, 0.7 * k), '#4a3730', w=0.95 * k + 0.2, res=0.3, pell=nevat('#5a4238', '#2a1e20', s=3, k=(0.5, 0.8))); g.posa(g.nom('pb_'), tubm(corba([top - A(0, 2 * k, 0), top + T @ A(2.0 * k, 1.8 * k, 0), br], pas=6), 0.5 * k, 8), '#3a3440', w=0.8 * k + 0.2)
        c = br + A(0.4 * k, -5.4 * k, 0); g.posa(g.nom('fc_'), con(br, c + A(0, 3 * k, 0), 0.22, 0.22), '#2a2630', w=0.4, res=0.2); farol(g, c, 0.78 * k, nom=g.nom('fr_')); g.posa(g.nom('fn_'), ovoide(c + A(0, 3.5 * k, 0.2), (2.3 * k, 0.9 * k, 2.2 * k)), '#eef3ff', w=0.6, res=0.25); g.glow(c + A(0, 0, 2), 17 * k, '#ffa53a', 0.7); g.fanal(c + A(0, -3, 9 * k), '#ff9d3a', 0.85, 34 * k); g.posa(g.nom('mu_'), rugos(ovoide(o + A(0, -0.4, 1), (5.0 * k, 2.0 * k, 4.0 * k)), 0.3, 3, int(x) + 90), '#7f93c4', w=0.7, res=0.4)
    for i, (x, y, z, r) in enumerate(((56, -13, 26, 30), (78, -7, 2, 15), (-66, -8, 34, 16), (-44, -8, 46, 10), (-86, -7, 22, 15))): g.posa(g.nom('ne_'), rugos(ovoide((x, y, z), (r * 1.5, r * 0.52, r)), 0.5, 7, i), '#7388bc', w=0.6, res=0.6, pell=taques('#7c90c4', '#34467c', 10, 0.16, i, 0.3))
    for i in range(64): x, y, z = R.uniform(-76, 76), R.uniform(-4, 58), R.uniform(10, 62); g.posa(g.nom('fl_'), esfera((x, y, z), R.choice((0.3, 0.45, 0.7), p=(0.5, 0.35, 0.15))), '#f4f8ff', w=0, emet=0.9, ombra=0, res=0.24)
    g.fanal(A(56, 30, 40), '#a8c0ff', 0.7, 60); return g

def mascara_(g, c, k, T, col, b, tipus=0, ull='#ffb84a'):
    """Una careta plantada en un pal: la que riu, la que plora i la del bec."""
    q = lambda x, y, z=0.0: A(*c) + T @ (A(x, y, z) * k); V = ovoide(q(0, 0, 0), (4.6 * k, 5.8 * k, 2.4 * k), T); m = treu(V, ovoide(q(0, 0, -1.6), (4.2 * k, 5.4 * k, 2.4 * k), T)); g.posa(g.nom('mc_'), m, col, w=1.05, res=0.28 * k + 0.1, brill=0.45, rev='#160d14', pell=lambda V_, N: (lambda C: C + (hexa(b) - C) * (((V_ - q(0, 0, 0)) @ T[:, 0]) > 0)[:, None])(taques(col, '#8a6a4a', 5, 0.14, 3)(V_, N)))
    for s in (-1, 1): g.posa(g.nom('mu_'), ovoide(q(1.75 * s, 1.2, 2.2), (1.25 * k, 0.72 * k, 0.6 * k), T @ rot((0, 0, 1), (18, -20, 8)[tipus] * s)), ull, w=0.55, emet=1, ombra=0, res=0.2)
    if tipus == 2: g.posa(g.nom('mb_'), tubm(corba([q(0, 0.4, 2.0), q(0.4, -0.6, 5.0), q(0.7, -4.2, 7.0)], pas=8), np.linspace(1.6, 0.25, 17) * k, 10), '#c9a254', w=0.95)
    else: L = [q(x, (-2.6 - 1.1 * (1 - (x / 2.4) ** 2) if tipus == 0 else -3.6 + 1.1 * (1 - (x / 2.4) ** 2)), 2.25 - 0.12 * x * x) for x in np.linspace(-2.4, 2.4, 9)]; g.posa(g.nom('ml_'), tubm(np.array(L), 0.42 * k, 7), '#1a0d12', w=0.3)
def gent(g, x, z, h, s, col='#241a28', torxa_=0, mira=False):
    """Algú d'esquena, disfressat, que mira el foc. torxa_: el costat on n'aixeca una. mira: és l'únic que s'ha girat."""
    R = np.random.default_rng(s); inc = R.uniform(-5, 5); T = rot((0, 0, 1), inc); q = lambda a, b, c=0.0: A(x, 0, z) + T @ A(a * h, b * h, c * h); pe = taques(col, '#0c0812', 5, 0.2, s, 0.2, (1.6, 0.5, 1))
    cos = torn([(0, -0.22 * h), (0.33 * h, -0.22 * h), (0.27 * h, 0.22 * h), (0.235 * h, 0.50 * h), (0.13 * h, 0.64 * h), (0, 0.68 * h)], (x, 0, z), T, ang=lambda a, r, y: 1 + 0.09 * np.cos(9 * a + s) * np.clip((0.55 * h - y) / h, 0, 1))
    g.posa(g.nom('gc_'), rugos(cos, 0.2, 3, s), col, w=1.0, res=0.36, pell=pe); g.posa(g.nom('gp_'), ovoide(q(0, 0.79), (0.150 * h, 0.17 * h, 0.15 * h), T), col, w=1.0, res=0.28, pell=pe)
    os_ = dict(w=0.9, res=0.2, pell=taques('#b8a684', '#5c4836', 2, 0.24, s)); tb = lambda P, r0, r1, c_, **o: g.posa(g.nom('gd_'), tubm(corba([q(*v) for v in P], pas=7), np.linspace(r0, r1, 7 * (len(P) - 1) + 1) * h, 10), c_, **o)
    for d in (-1, 1):   # banyes de boc, orelles d'ase, el barret de dues puntes o les banyes d'un cérvol
        if s % 4 == 0: tb([(0.08 * d, 0.90), (0.20 * d, 1.02), (0.25 * d, 1.16), (0.17 * d, 1.25)], 0.048, 0.010, '#b8a684', **os_)
        elif s % 4 == 1: g.posa(g.nom('go_'), ovoide(q(0.12 * d, 1.06), (0.050 * h, 0.17 * h, 0.035 * h), T @ rot((0, 0, 1), -16 * d)), '#4a3a40', w=0.95, res=0.22, pell=taques('#564448', '#1e1620', 3, 0.2, s))
        elif s % 4 == 2: tb([(0.03 * d, 0.88), (0.14 * d, 1.06), (0.28 * d, 1.05), (0.33 * d, 0.92)], 0.095, 0.022, ('#6e1c2c', '#8a6426')[d > 0], w=0.95, res=0.24, pell=taques(*(('#7a2032', '#2c0a16'), ('#96702c', '#40280f'))[d > 0], 3, 0.2, s)); g.posa(g.nom('gj_'), esfera(q(0.335 * d, 0.885), 0.042 * h), '#d9a23e', w=0.8, res=0.2, brill=0.6)
        else: tb([(0.07 * d, 0.92), (0.12 * d, 1.08), (0.24 * d, 1.20), (0.23 * d, 1.36)], 0.030, 0.008, '#b8a684', **os_); tb([(0.12 * d, 1.08), (0.06 * d, 1.18), (0.07 * d, 1.27)], 0.022, 0.006, '#b8a684', **os_); tb([(0.21 * d, 1.17), (0.31 * d, 1.21), (0.35 * d, 1.30)], 0.022, 0.006, '#b8a684', **os_)
    if mira: mascara_(g, q(0, 0.775, 0.12), h * 0.030, T @ rot((0, 1, 0), -10), '#efe4cc', '#efe4cc', 1, '#ff8a2a')
    if torxa_: m = q(0.30 * torxa_, 0.86, 0.02); g.posa(g.nom('gb_'), tub([q(0.18 * torxa_, 0.52), q(0.31 * torxa_, 0.62), m], [0.085 * h, 0.078 * h, 0.06 * h], k=0.8), col, w=0.95, res=0.28, pell=pe); fusta_(g, con(m - T @ A(0, 0.16 * h, 0), m + T @ A(0.03 * h * torxa_, 0.30 * h, 0), 0.026 * h, 0.034 * h), s, (1, 1, 1), '#6a4834', '#2a1a1a'); flama3(g, g.nom('gf_'), m + T @ A(0.03 * h * torxa_, 0.27 * h, 0), 0.34 * h, CALID, 0.9, 0.06); g.glow(m + A(0, 0.4 * h, 1), 0.62 * h, '#ff9a34', 0.5); g.fanal(m + A(0, 0.4 * h, 3), '#ff9a3a', 0.9, 1.3 * h)
def carnaval():
    """L'última nit de Carnaval: el rei de palla ja és damunt de la pira i ningú no es treu la careta."""
    g = ampla('vila' if 'vila' in PAL else 'fons', 337); R = g.rg; cel(g, '#5a2c4a', '#120b24', '#8a4648', s=95, estrelles=34, terra_=4); lluna(g, (41, 44, -200), 7.0, '#ffe2b4', '#c89468', '#ffa060', 0.32); terra_nua(g, '#3c2a34', '#170f1c', 7)
    for x, z, w, h, t, s in ((-30, -120, 12, 26, 14, 1), (-6, -132, 11, 22, 13, 2), (38, -128, 12, 24, 14, 3), (64, -110, 13, 28, 15, 4), (-58, -96, 14, 30, 16, 5)): casa(g, x, z, w, h, t, s, '#2a1c30', '#ffa63e', False)
    for x, z, w, h, t, s in ((-80, -50, 16, 40, 20, 6), (90, -54, 17, 42, 20, 7)): casa(g, x, z, w, h, t, s, '#2e2030', '#ffb04a', False)
    # la pira i el rei de palla
    c = A(12, -1, -40); fus_ = lambda m, s: fusta_(g, m, 20 + s, (1, 1, 1), '#6a4834', '#2a1a1a')
    for i in range(16): a = 2 * np.pi * i / 16; p = c + A(13 * np.cos(a), -1, 9 * np.sin(a)); fus_(con(p, c + A(2.4 * np.cos(a + 0.6), 14 + 3 * np.sin(i * 2.1), 1.8 * np.sin(a + 0.6)), 1.05, 0.7), i)
    pal = taques('#a0743a', '#4e301c', 1.6, 0.34, 5, 0.3, (2.2, 0.4, 2.2)); o = dict(w=1.05, res=0.4, pell=pal); fus_(con(c + A(0, 6, -1.5), c + A(0, 41, -1.5), 0.9, 0.7), 40); fus_(con(c + A(-15, 29, -1), c + A(15, 30.6, -1), 0.75, 0.75), 41)
    g.posa('rk', rugos(torn([(0, 10), (5.4, 10.4), (4.6, 16), (3.8, 22), (5.0, 29), (3.2, 32), (0, 32.6)], c), 0.3, 2.2, 3), '#a0743a', **o); g.posa('rm', rugos(torn([(0, 9.4), (8.6, 8.4), (6.4, 15), (4.4, 21.5), (4.1, 21.5), (0, 20)], c, ang=lambda a, r, y: 1 + 0.10 * np.cos(9 * a)), 0.2, 3, 5), '#7a1f30', w=1.05, res=0.4, rev='#2a0a14', pell=taques('#6e1c2c', '#2c0a16', 4, 0.2, 3, 0.2, (1.6, 0.4, 1.6)))
    for s in (-1, 1): m = c + A(14.4 * s, 29.8 + 0.8 * s, 0); g.posa(g.nom('rb_'), rugos(tub([c + A(3.4 * s, 29.6, 0), c + A(9 * s, 30.2, 0.4), m], [2.3, 2.0, 1.7], k=0.8), 0.25, 2, 7 + s), '#a0743a', **o); [g.posa(g.nom('rp_'), con(m, m + A(3.6 * s * np.cos(q) , 3.4 * np.sin(q) - 0.6, 1.2 * np.sin(3 * q)), 0.42, 0.12), '#d9b060', w=0.6, res=0.18) for q in np.linspace(-1.2, 1.1, 8)]
    g.posa('rc', rugos(ovoide(c + A(0, 37, 0.6), (5.2, 5.6, 4.6)), 0.3, 2.2, 9), '#a0743a', **o); mascara_(g, c + A(0, 36.6, 4.0), 1.0, rot((0, 1, 0), -8), '#d8c6a4', '#7a1f30', 0, '#ffb03a'); g.posa('ro', U(*[con(c + A(5.2 * np.sin(a), 41.4, 4.2 * np.cos(a)), c + A(7.0 * np.sin(a), 47.6, 5.4 * np.cos(a)), 1.7, 0.25) for a in np.linspace(0, 2 * np.pi, 8)[:-1]], torn([(4.6, 40.6), (5.6, 40.6), (5.6, 43), (4.6, 43)], c), k=0.3), '#d9a23e', w=1.0, res=0.3, brill=0.6, pell=taques('#b8832e', '#5c3a18', 3, 0.24, 11))
    for i, (dx, h, dz) in enumerate(((-13, 12, 3), (-7.5, 19, 7), (0.5, 13, 11), (8, 21, 7), (14, 13, 3), (-17, 6, 6), (18, 6, 6))): flama3(g, g.nom('ff_'), c + A(dx, 0, dz), h, CALID, 2.0, 0.05 * (i - 2))
    g.glow(c + A(0, 14, 12), 40, '#ff8a34', 0.55); g.fanal(c + A(0, 8, 20), '#ff8a34', 1.15, 85)
    # garlandes de fanals de paper, de casa a casa
    for k, (p, q, n, cau) in enumerate((((-80, 44, -30), (2, 55, -60), 8, 9), ((-6, 56, -58), (84, 47, -34), 9, 10), ((-86, 27, -12), (-30, 40, -70), 6, 6))):
        L = [A(*p) + (A(*q) - A(*p)) * t - A(0, cau * 4 * t * (1 - t), 0) for t in np.linspace(0, 1, 40)]; g.posa(g.nom('ga_'), tubm(np.array(L), 0.22, 5), '#1c1218', w=0.3, ombra=0)
        for i in range(n): x, y, z = L[int(39 * (i + 0.5) / n)]; r = 2.5 if i % 2 else 2.0; col = ('#ff8a34', '#e8483a', '#ffc45a')[(i + k) % 3]; g.posa(g.nom('gf_'), torn([(0, -r * 1.05), (r * 0.5, -r), (r, -r * 0.2), (r * 0.94, r * 0.4), (r * 0.42, r), (0, r * 1.05)], (x, y - r * 1.25, z), ang=lambda a, r_, yy: 1 + 0.05 * np.cos(10 * a)), col, w=0.75, emet=0.75, ombra=0, res=0.3); g.glow(A(x, y - r * 1.2, z + 2), r * 3.6, col, 0.42)
    # la gent, d'esquena, i les caretes plantades
    for i, (x, z, h, tx, mi) in enumerate(((-34, 8, 19, -1, 0), (-22, -6, 17, 0, 0), (-46, 22, 23, 0, 0), (-9, 14, 18, 0, 0), (31, -6, 17, 1, 0), (40, 6, 18.5, 0, 0), (1.5, 26, 20, 0, 1), (25, 20, 19, 0, 0), (-60, 36, 27, -1, 0), (-28, 34, 22, 0, 0))): gent(g, x, z, h, i + 2, ('#241a2c', '#321822', '#1e1828')[i % 3], tx, bool(mi))
    for x, z, h, k, tp, a, col, b in ((-69, 14, 34, 1.1, 1, 22, '#cdbfa2', '#2c2840'), (71, -8, 30, 1.0, 2, -20, '#a87a2c', '#5e1828')): fus_(con((x, -4, z), (x + 1, h, z), 0.9, 0.75), int(x)); mascara_(g, (x + 1, h + 1, z + 2), k, rot((0, 1, 0), a), col, b, tp); [g.posa(g.nom('ci_'), graella(np.stack([np.array([(x + 1 + s * (3 + 0.9 * j) + 0.5 * np.sin(j * 1.3 + s) + dx, h - 3 - 2.3 * j, z + 1.4) for j in range(7)]) for dx in (0, 1.3)], 1)), c_, w=0.6, rev='#2a0f18', res=0.3) for s, c_ in ((-1, '#a02a3c'), (1, '#d0943a'))]
    g.fanal(A(56, 30, 40), '#ffb070', 0.5, 50)
    for i in range(60): t = R.random(); x, y, z = 12 + R.normal(0, 8 + 26 * t), 6 + 52 * t, R.uniform(-30, 40); g.posa(g.nom('es_'), esfera((x, y, z), R.choice((0.3, 0.45, 0.65), p=(0.5, 0.35, 0.15))), R.choice(('#ffd070', '#ff9a3a', '#ff6a2a')), w=0, emet=1, ombra=0, res=0.22)
    return g

def fes(v): return {'neu': neu, 'carnaval': carnaval}[v]()
NOMS = {'tem_neu': 'neu', 'tem_carnaval': 'carnaval'}
