# El Pont de la Vila Buida: ningú no hi passa sense pagar. La sala, la barana que falta, la porta, els fanals i el que el Troll s'ha quedat.
from sala import *
from fig_sales import PAL
from fig_portes import dins, llindar, brancals, dovelles, BUIT, IMP, CALID
from fig_guarnits import FE, FE2, OR, FU, FU2, fe, fusta, clau, drap
from fig_objectes import fig
from fig_terres import T_, q as qt

BARANA, GRUIX = 9.0, 8.4          # alçada i gruix de la barana
PILARS = (14, 72, 130, 188, 246)  # on hi ha els pilarets: entre l'un i l'altre hi cap un tros sense barana
VERM, CREM = '#94382f', '#c3b196'  # la barrera del peatge
BUIT0, BUIT1, BOIRA = '#0a111f', '#15263b', '#4f7f9c'
G0 = 22.0                          # mig tros sense barana
ARC = ([(-1.9, 0.75), (-1.0, 1.15), (0, 1.3), (1.0, 1.15), (1.9, 0.75)], [(-1.25, -1.3)] + [(-1.25 * np.cos(t), -0.75 + 1.1 * np.sin(t)) for t in np.linspace(0, np.pi, 9)] + [(1.25, -1.3)])   # el segell del peatge: un pont

def pellbuit(llav=3, k=1.0):
    """L'abisme: blau fosc, amb la boira del riu que hi passa. Es pinta pel punt de la pantalla, no pel de la maqueta."""
    def f(V, N):
        x, y = V[:, 0], (V[:, 2] - V[:, 1]) * K; Z = 0 * x + llav; n = 0.6 * soroll3(np.c_[x / 9, y / 26, Z], llav) + 0.4 * soroll3(np.c_[x / 4, y / 10, Z], llav + 1)
        c = hexa(BUIT0) + (hexa(BUIT1) - hexa(BUIT0)) * st(-0.30, 0.25, n)[:, None]; return c + (hexa(BOIRA) - c) * (0.34 * k * st(0.06, 0.44, n))[:, None]
    return f

def filades(g, bandes_, h=(7.2, 9.2), w=(7.5, 13.5), buit=0.7):
    """Llambordes velles, en filades de barana a barana. bandes_: trossos de terra (x0, x1) on n'hi ha."""
    R = g.rg; ys = [-7.0]
    while ys[-1] < RH + 18: ys.append(ys[-1] + R.uniform(*h))
    Y = lambda k, x: ys[k] + 1.5 * np.sin(x / 29 + 0.33 * k) + 0.7 * np.sin(x / 11 + 0.8 * k)
    for k in range(len(ys) - 1):
        for xa, xb in bandes_:
            x = xa - R.uniform(0, 7)
            while x < xb:
                l = R.uniform(*w); a, b = max(x, xa), min(x + l, xb); x += l
                if xb - b < 4: b = x = xb
                if b - a < 4 or R.random() < 0.010: continue
                X = np.linspace(a + buit / 2, b - buit / 2, 4); P = np.r_[np.c_[X, Y(k, X) + buit / 2 + R.uniform(-0.25, 0.45, 4)], np.c_[X, Y(k + 1, X) - buit / 2 - R.uniform(-0.25, 0.45, 4)][::-1]]
                if R.random() < 0.45: i = int(R.choice((0, 3, 4, 7))); v = P[i] - P.mean(0); P = retalla(P, P[i] - v / np.linalg.norm(v) * R.uniform(1.0, 2.6), v)
                P = retalla(P, (0, -3), (0, -1))
                if len(P) < 3 or area(P) < 11: continue
                m = P.mean(0); T = rot((1, 0, 0), R.uniform(-2.2, 2.2)) @ rot((0, 0, 1), R.uniform(-2.2, 2.2)) @ PLA; t1, t2 = g.tons(R.uniform(0.35, 1.0)); sd = int(R.integers(1, 999)); V = np.c_[P[:, 0] - m[0], -(P[:, 1] - m[1]) / K]; V = V if np.sum(V[:, 0] * np.roll(V[:, 1], -1) - V[:, 1] * np.roll(V[:, 0], -1)) > 0 else V[::-1]
                g.terra(rugos(placa(V, 2.0, lloc(m[0], m[1]) + A(0, R.uniform(-0.40, 0.30) - 2.0, 0), T, r=1.2), 0.15, 2.5, sd), t1, res=0.42, pell=g.pellterra(t1, t2, sd))

def pilaret(g, x, z, s=1.0, bola=True):
    """El pilar de la barana, amb una bola de pedra a dalt."""
    g.bloc(A(x, 5.0, z), A(5.2, 5.4, 5.4) * s, w=0.75, inc=1.2, tall=0.4); g.bloc(A(x, 11.4, z), A(5.7, 1.3, 5.9) * s, w=0.75, inc=1.2, tall=0.35, mol=0.86)
    if bola: a, b = g.pedra(0.8); sd = int(g.rg.integers(1, 99)); g.paret(rugos(U(torn([(0, 0), (2.4, 0), (1.5, 0.9), (1.5, 1.4), (0, 1.4)], (x, 12.6, z)), esfera((x, 16.2, z), 3.0 * s), k=0.3), 0.10, 1.6, sd), a, w=0.75, res=0.24, pell=g.pellparet(a, b, sd, 0.92))

def barana(g, q, z0, z1):
    """Un tros de barana de costat: les cobertes, ben posades."""
    R = g.rg; x = (RW / 2 + GRUIX / 2) * q; g.paret(caixa((x, BARANA / 2 - 1.2, (z0 + z1) / 2), (GRUIX / 2 - 0.4, BARANA / 2 - 1.0, (z1 - z0) / 2), 0.2), '#14151d', res=0.9, w=0); z = z0
    while z < z1 - 0.1: l = R.uniform(10, 18); e = z1 if z1 - z - l < 7 else z + l; g.bloc(A(x + R.uniform(-0.25, 0.25), BARANA - 1.9 + R.uniform(-0.25, 0.25), (z + e) / 2), A(GRUIX / 2 + 0.35, 2.2, (e - z) / 2 - 0.12), inc=1.2, rad=0.9, tall=0.45, mol=0.99, w=0.74); z = e

def sala():
    g = Sala(PAL['pont'], 111); R = g.rg; p = g.pal; zf = RH / K + BARANA; via = (RW / 2 - 22.2, RW / 2 + 22.2); mv = 6.3
    g.fons('#393430'); filades(g, ((6.8, via[0] - mv), (via[0] + mv, via[1] - mv), (via[1] + mv, RW - 6.8)))
    for xc in via:   # el pas de les rodes: lloses gastades pel mig
        y = -4.0
        while y < RH + 14:
            l = R.uniform(19, 33); P = A((xc - mv, y), (xc + mv, y), (xc + mv, y + l), (xc - mv, y + l)) + R.uniform(-0.45, 0.45, (4, 2)) + A((0.5, 0.45), (-0.5, 0.45), (-0.5, -0.45), (0.5, -0.45)); y += l
            pe = lambda a, b, sd: (lambda f0: lambda V, N: f0(V, N) * (1 - 0.24 * np.exp(-((V[:, 0] + RW / 2 - xc - 0.9 * np.sin(V[:, 2] * 0.05 + xc)) / 2.0) ** 2))[:, None])(g.pellterra(a, b, sd))
            for q in g.esmicola(P, 0.24): t = g.tons(R.uniform(0.45, 1.0)); g.llosa(q, R.uniform(-0.1, 0.4), col=t, inc=0.7, gr=2.0, pell=pe)
    for q in (0, 1):   # la vorada, a tocar de les baranes
        y = -4.0
        while y < RH + 14: l = R.uniform(13, 23); a, b = (0.0, 6.4) if q == 0 else (RW - 6.4, RW); P = A((a, y), (b, y), (b, y + l), (a, y + l)) + R.uniform(-0.35, 0.35, (4, 2)) + A((0, 0.45), (0, 0.45), (0, -0.45), (0, -0.45)); y += l; [g.llosa(k, R.uniform(0.3, 0.9), col=g.tons(R.uniform(0.2, 0.8)), inc=1.0, gr=2.0) for k in g.esmicola(P, 0.16)]
    g.pedretes(18, r=(0.5, 1.3)); g.mates(15, lambda R: ((R.uniform(0.8, 7) if R.random() < 0.5 else RW - R.uniform(0.8, 7)), R.uniform(12, RH - 4)), ('#7c8a42', '#5f6c33', '#94944c'), (2.0, 3.6), 0.8)
    # el buit, a banda i banda i a baix
    g.paret(caixa((0, -34.0, RH / 2 / K), (RW / 2 + 16, 1.0, RH / K), 0.2), BUIT0, w=0, emet=1, res=1.6, pell=pellbuit(5))
    # la torre del peatge: carreus, mènsules i un cos que vola
    g.paret(caixa((0, ALT / 2 - 1.2, -4.4), (RW / 2 + 10, ALT / 2 - 1.2, 3.0), 0.2), '#101119', res=0.9, w=0); g.dalt(files=(8.0, 7.6), w=(14, 26), cim=(18, 32), vol=2.4)
    for x in np.arange(-RW / 2 + 5.5, RW / 2, 11.9): g.bloc(A(x + R.uniform(-0.4, 0.4), 14.2, 1.1), A(1.8, 1.7, 1.7), w=0.68, inc=1.0, tall=0.3)
    for q in (-1, 1):
        zs = [2.0] + [(y / K) for y in PILARS] + [zf + 2]
        for i in range(len(zs) - 1): barana(g, q, zs[i] + (0 if i == 0 else 5.2), zs[i + 1] - (5.2 if i < len(zs) - 2 else 0))
        [pilaret(g, (RW / 2 + GRUIX / 2 + 0.4) * q, y / K) for y in PILARS]; pilaret(g, (RW / 2 + GRUIX / 2 + 0.4) * q, zf + 5.6)
    g.paret(caixa((0, 1.0, zf + 5.6), (RW / 2 + 4, BARANA - 2.4, 5.0), 0.2), '#14151d', res=0.9, w=0); x = -RW / 2 + 2
    while x < RW / 2 - 2: l = R.uniform(13, 24); e = RW / 2 - 2 if RW / 2 - 2 - x - l < 9 else x + l; g.bloc(A((x + e) / 2, BARANA - 1.9 + R.uniform(-0.25, 0.25), zf + 5.6 + R.uniform(-0.3, 0.3)), A((e - x) / 2 - 0.12, 2.2, 5.6), inc=1.0, rad=0.9, tall=0.45, mol=0.99, w=0.74); x = e
    return g

def trenc(q=-1):
    """El tros on falta la barana: la vora s'ha esfondrat i a sota només hi ha boira. q: costat (−1, l'esquerra). L'origen és la ratlla de la paret, al mig del tros."""
    g = Peca(PAL['pont'], 17, U=36, alt=76, y0=38); R = g.rg; p = g.pal; m = -q; L = lambda x, y, h=0.0: A(x * m, h, (y + h * K) / K)
    def plat(P, gr, h, r=0.5, T=np.eye(3)):
        P = np.asarray(P, float); c = P.mean(0); V = np.c_[(P[:, 0] - c[0]) * m, -(P[:, 1] - c[1]) / K]; V = V if np.sum(V[:, 0] * np.roll(V[:, 1], -1) - V[:, 1] * np.roll(V[:, 0], -1)) > 0 else V[::-1]; return placa(V, gr, L(c[0], c[1], h) + A(0, -gr, 0), T @ PLA, r=r)
    ys = np.linspace(-G0 + 0.4, G0 - 0.4, 13) + np.r_[0, R.uniform(-0.8, 0.8, 11), 0]; vor = 0.8 + 5.4 * np.sin(np.pi * (ys + G0) / (2 * G0)) ** 0.6 + R.uniform(-1.0, 1.0, 13) * np.r_[0.2, np.ones(11), 0.2]
    # el buit: es veu sencer per l'obertura
    g.posa('buit', plat([(-GRUIX - 3.4, -G0 + 0.4)] + list(zip(vor, ys)) + [(-GRUIX - 3.4, G0 - 0.4)], 0.3, -22.0, 0.05), BUIT0, w=0, emet=1, res=0.5, pell=pellbuit(9, 1.25))
    # el tall: el gruix del pont, per filades, que es perd avall
    fosc = lambda a, b, sd: (lambda f0: lambda V, N: (lambda c, t: c + (hexa(BUIT0) - c) * t)(f0(V, N), (0.94 * st(1.0, -13.0, V[:, 1]))[:, None]))(taques(a, b, 2.6, 0.2, sd, 0.14))
    for fil, (h0, h1) in enumerate(((0.2, -3.4), (-3.6, -8.2), (-8.4, -13.6))):
        x = -GRUIX - 1.0 - (fil % 2) * 2.4
        while x < 1.6: w_ = R.uniform(3.6, 6.4); x1 = min(x + w_, 2.2); a, b = g.pedra(R.uniform(0.2, 0.9)); sd = int(R.integers(1, 99)); g.posa(g.nom('s_'), cares(rugos(caixa(A((x + x1) / 2 * m, (h0 + h1) / 2, -G0 / K - 1.6 + R.uniform(-0.5, 0.6)), ((x1 - x) / 2 - 0.12, (h0 - h1) / 2 - 0.1, 2.0), 0.5), 0.14, 1.6, sd), 2.0, 0.35, sd, bloc=True), a, w=0.6 if fil < 2 else 0.4, res=0.26, pell=fosc(a, b, sd)); x = x1
    for i in range(12):   # la vora que mira cap aquí: se'n veu el gruix
        if vor[i + 1] - vor[i] < 0.12: continue
        a, b = g.pedra(R.uniform(0.2, 0.8)); sd = i + 40; p0, p1 = L(vor[i], ys[i]), L(vor[i + 1], ys[i + 1]); d = p1 - p0; l = np.linalg.norm(d); d /= l; n = A(d[2], 0, -d[0]) * m; n = n if n[0] * m > 0 else -n
        g.posa(g.nom('s_'), cares(rugos(caixa((p0 + p1) / 2 + n * 1.4 + A(0, -4.6, 0), (l / 2 + 0.25, 5.0, 1.6), 0.4, np.c_[d, A(0, 1, 0), np.cross(d, A(0, 1, 0))]), 0.12, 1.5, sd), 2.0, 0.3, sd, bloc=True), a, w=0.5, res=0.28, pell=fosc(a, b, sd))
    # lloses de la vora, vençudes cap a fora
    for i in range(12):
        x0, x1 = vor[i], vor[i + 1]; e = R.uniform(8.0, 10.6); P = [(x0 - 0.2, ys[i] + 0.25), (x0 + (e - x0) * 0.55, ys[i] + R.uniform(-0.2, 0.5)), (e, ys[i] + R.uniform(0.2, 0.7)), (e + R.uniform(-0.8, 0.6), ys[i + 1] - 0.3), (x1 + (e - x1) * 0.5, ys[i + 1] + R.uniform(-0.6, 0.2)), (x1 - 0.2, ys[i + 1] - 0.2)]
        a, b = g.tons(R.random()); sd = int(R.integers(1, 99)); g.posa(g.nom('v_'), cares(rugos(plat(P, 1.5, 0.75 + R.uniform(-0.2, 0.4), 0.4, rot((0, 0, 1), 4.0 * m * R.uniform(0.3, 1.5))), 0.12, 1.7, sd), 2.2, 0.3, sd, bloc=True), a, w=0.62, res=0.24, pell=taques(a, b, 3.0, 0.2, sd, 0.16))
    # els dos caps de barana, trencats
    for z, x, w_, h, l, a_ in ((-G0 / K - 3.6, -4.2, 4.6, 7.6, 3.9, 3), (-G0 / K - 2.0, -5.4, 3.0, 3.4, 2.6, -8), ): g.bloc(A(x * m, h / 2, z), A(w_, h / 2, l), inc=4.0, rad=0.9, tall=0.75, mol=0.95, w=0.78, col=g.pedra(0.75))
    g.bloc(A(-3.2 * m, BARANA - 0.2, -G0 / K - 5.4), A(3.6, 2.0, 3.2), inc=7.0, rad=0.9, tall=0.8, w=0.78, col=g.pedra(0.9))
    yb = G0 - BARANA * K; coberta = lambda P, h, gr, sd, k: g.paret(cares(rugos(plat([(x, y + (BARANA - h) * K) for x, y in P], gr, h, 0.6, rot((0, 0, 1), 2.0 * (sd % 3 - 1))), 0.14, 1.8, sd), 2.4, 0.5, sd, bloc=True), g.pedra(k)[0], w=0.76, res=0.26, pell=g.pellparet(*g.pedra(k), sd, 0.95))
    coberta([(-8.8, yb + 3.0), (-6.4, yb + 0.2), (-4.0, yb + 2.2), (-1.8, yb - 0.6), (0.4, yb + 1.8), (0.5, yb + 9.6), (-8.8, yb + 9.6)], BARANA + 0.3, 2.1, 21, 0.75); coberta([(-7.6, yb - 2.8), (-5.0, yb - 4.4), (-2.6, yb - 2.6), (-1.2, yb + 3.4), (-7.9, yb + 3.4)], BARANA * 0.45, 2.2, 22, 0.3)
    for i, (x, y, r) in enumerate(((3.6, -19.2, 1.7), (8.4, -16.4, 1.1), (11.0, -10.6, 0.8), (9.6, 13.6, 1.5), (6.0, 18.8, 1.2), (12.2, 16.8, 0.7), (11.8, 3.0, 0.9), (-6.6, -18.6, 1.3))): g.posa(g.nom('r_'), cares(rugos(ovoide(L(x, y, 0) + A(0, r * 0.7, 0), (r, r * 0.75, r * 0.9), rot((0, 1, 0), 40 * i)), 0.12, 1.4, i), 1.6, 0.4, i), g.pedra(0.7)[0], w=0.5, res=0.16, pell=taques('#857c76', '#5f5a5e', 1.8, 0.2, i, 0.16))
    # un pal amb un drap vermell: algú va voler avisar
    b = L(5.2, -21.6, 0); g.posa('pal', rugos(con(b, b + A(-1.2 * m, 14.4, 0.6), 0.62, 0.5), 0.08, 1.2, 3), FU, w=0.62, res=0.15, pell=taques('#8d6c49', FU2, 1.5, 0.16, 4, 0.14, (0.5, 3, 0.5))); t = b + A(-1.1 * m, 13.2, 0.6); nu, nv = 26, 10; G = np.zeros((nu, nv, 3))
    for i in range(nu):
        for j in range(nv): u, v = i / (nu - 1), j / (nv - 1) - 0.5; G[i, j] = t + A((0.4 + 7.4 * u) * -m, -2.9 * u * u + 0.55 * np.sin(u * 7.0) - v * (3.4 - 1.3 * u), 0.5 + 1.0 * np.sin(u * 6.0 + v))
    G = esparraca(G, 0.18, 4, 5); g.posa('drap', graella(G if m < 0 else G[::-1]), VERM, w=0.62, rev='#6e2a25', plec=0.4, pell=taques('#a8443a', '#7c2d27', 1.6, 0.18, 4, 0.14, (2, 0.6, 1))); g.posa('nus', ovoide(t, (0.95, 1.1, 0.95)), '#a8443a', w=0.5, res=0.13)
    return g

def forat():
    """Falten lloses i, a sota, hi passa el riu."""
    from fig_forats import pou_, vora, N_, RX, RZ
    g = N_('pont', 97); p = g.pal; R = g.rg; pou_(g, RX, RZ, 17, '#3a4556', '#0f1e30', 'pedra', 97); [g.posa(g.nom('o_'), tubm(corba([(x - l, -16.2, z), (x, -16.2, z + 0.8), (x + l, -16.2, z - 0.3)], pas=7), np.r_[np.linspace(0.05, 0.42, 7), np.linspace(0.42, 0.05, 8)], 6), c, w=0, emet=1) for x, z, l, c in ((-4.0, -17.5, 5.0, '#4f7f9c'), (5.0, -13.0, 4.0, '#6fa3bd'), (-1.0, -9.5, 6.0, '#3d6680'), (6.4, -20.5, 2.6, '#8fc0d4'))]
    vora(g, RX, RZ, 14, 5.4, [(p['terra1'], p['terra2']), (p['terra2'], p['terra3']), (mescla(p['terra1'], p['terra2'], 0.5), p['terra3'])], 97, inclina=11); return g

def porta():
    """La porta de la torre: el rastell a mig aixecar i la barrera del peatge, amunt. De moment."""
    g = Peca(PAL['pont'], 15, U=60, alt=58, y0=47); R = g.rg; dins(g, '#2b2d38', '#07080e'); llindar(g); brancals(g); dovelles(g, clau=2.2); f = taques('#5a5d68', FE2, 1.8, 0.28, 5, 0.13); o = dict(w=0.62, brill=0.3, res=0.16, pell=f)
    for x in np.linspace(-6.8, 6.8, 5): yt = IMP + np.sqrt(max(0, 9.6 ** 2 - x * x)); yb = 12.6 + 0.5 * np.cos(x * 2); g.posa(g.nom('k_'), U(con((x, yt, -0.4), (x, yb + 2.0, -0.4), 0.66, 0.66), con((x, yb + 2.1, -0.4), (x, yb - 0.6, -0.4), 1.05, 0.06), k=0.15), FE, **o)
    [g.posa(g.nom('k_'), con((-8.8, y, -0.1), (8.8, y, -0.1), 0.6, 0.6), FE, **o) for y in (17.0, 21.2)]; [reblo(g, g.nom('r_'), (x, y, 0.5), (0, 0, 1), '#a4a7b2', 0.62, 0.36) for x in np.linspace(-6.8, 6.8, 5) for y in (17.0, 21.2)]
    # la barrera
    p0 = A(16.6, 6.2, 4.4); d = A(0.13, 1, -0.05); d /= np.linalg.norm(d); g.posa('po', cares(rugos(caixa((16.6, 3.6, 2.4), (2.0, 3.8, 1.5), 0.3), 0.1, 1.4, 3), 1.6, 0.16, 3, bloc=True), FU, **fusta(4, (0.5, 3, 0.5))); g.posa('ba', cares(con(p0 - d * 4.2, p0 + d * 29, 1.25, 0.85), 1.0, 0.07, 3), CREM, w=0.8, res=0.15, pell=lambda V, N: hexa(CREM) + (hexa(VERM) - hexa(CREM)) * st(-0.08, 0.08, np.sin(((V - p0) @ d) * 0.92 + V[:, 0] * 0.5 + 0.5) + 0.2 * soroll3(V * 1.2, 3))[:, None])
    g.posa('cp', rugos(caixa(p0 - d * 5.4, (2.1, 1.9, 1.7), 0.4, base(d, (0, 0, 1))), 0.06, 1.4, 5), '#5a5d68', **o); reblo(g, 'ei', p0 + A(0, 0, 1.2), (0, 0, 1), '#b9bcc6', 1.05, 0.45); a = p0 + d * 28.6; corda(g, 'co', corba([a, a + A(1.8, -9, 1.0), a + A(1.2, -20, 1.6), A(19.4, 5.0, 4.0)], pas=14), 0.34, '#a08a5a', w=0.35); clau(g, (18.0, 5.0, 4.0), r=0.5)
    # l'escut de la torre: una moneda
    c = A(0, 30.2, 4.2); T = rot((1, 0, 0), -30); g.posa('mo', torn([(0, -0.5), (3.3, -0.5), (3.6, -0.2), (3.6, 0.3), (3.3, 0.6), (2.8, 0.6), (2.7, 0.35), (0, 0.35)], c, T @ rot((1, 0, 0), 90)), OR, w=0.75, brill=0.5, res=0.13, pell=taques('#c79a3f', '#8a6428', 1.8, 0.24, 6, 0.14)); [g.raya([c + T @ A(*v, 0.9) for v in Q], 0.5, marge=1.2) for Q in ARC]
    return g

def farol(g, f, k=1.0, T=np.eye(3), nom='f'):
    """Un fanal de carrer: quatre vidres, barret de ferro i una corona petita."""
    f = np.asarray(f, float); Q = lambda *v: f + T @ (A(*v) * k); n = lambda s: nom + s; ma_ = taques('#4d4a52', '#6d4a3a', 1.6, 0.28, 5, 0.13); o = dict(w=0.68, brill=0.3, res=0.13, pell=ma_); quad = lambda a: [(a, a), (-a, a), (-a, -a), (a, -a)]; GI = rot((0, 1, 0), 45) if False else np.eye(3)
    g.posa(n('v'), con(Q(0, -2.5, 0), Q(0, 2.3, 0), 1.5 * k, 2.35 * k), '#ffca6a', w=0, emet=1, res=0.16, pell=lambda V, N: hexa('#ff9a34') + (hexa('#fff0b8') - hexa('#ff9a34')) * st(2.9, 0.4, np.hypot(V[:, 0] - f[0], V[:, 1] - f[1] + 0.3) / k)[:, None])
    g.posa(n('b'), U(caixa(Q(0, -2.9, 0), (1.75 * k, 0.42 * k, 1.75 * k), 0.15, T), con(Q(0, -3.2, 0), Q(0, -4.3, 0), 0.75 * k, 0.12 * k), k=0.2), '#4d4a52', **o); [g.posa(n('p%d' % i), con(Q(1.55 * a, -2.7, 1.55 * b), Q(2.2 * a, 2.5, 2.2 * b), 0.26 * k, 0.26 * k), '#4d4a52', w=0.5, brill=0.3, res=0.1) for i, (a, b) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1)))]
    [g.posa(n('m%d' % i), con(Q(*a), Q(*b), 0.17 * k, 0.17 * k), '#4d4a52', w=0.4, brill=0.3, res=0.09) for i, (a, b) in enumerate((((0, -2.7, 1.62), (0, 2.5, 2.3)), ((-1.8, 0.1, 1.9), (1.8, 0.1, 1.9))))]
    g.posa(n('t'), U(placa([(x * k, z * k) for x, z in quad(2.9)], 0.3 * k, Q(0, 2.8, 0), T @ PLA, r=0.1), torn([(0, 0), (2.5 * k, 0), (1.5 * k, 1.5 * k), (0.8 * k, 2.1 * k), (0.8 * k, 2.8 * k), (0, 2.8 * k)], Q(0, 3.0, 0), T), k=0.2), '#4d4a52', **o); g.posa(n('a'), anella(Q(0, 6.5, 0), 0.85 * k, 0.24 * k, T @ A(0.2, 0, 1)), '#4d4a52', w=0.5, brill=0.3); g.fanal(Q(0, 0, 5), '#ffb45a', 1.0, 9); g.glow(Q(0, 0, 0), 11 * k, '#ff9a3a', 0.44); g.glow(Q(0, 0, 0), 4.4 * k, '#ffd894', 0.42)

def llum(costat=False):
    """Els fanals del pont continuen encesos: algú els deu cuidar."""
    g = Peca(PAL['pont'], 16, U=36, alt=46, y0=36); F = '#4d4a52'; f_ = dict(w=0.7, brill=0.35, res=0.15, pell=taques(F, '#6d4a3a', 1.8, 0.28, 5, 0.13))
    if costat:   # un pal dret damunt de la barana, amb el braç cap a dins
        x = -4.4; g.posa('ba', torn([(0, 0), (2.3, 0), (2.3, 0.8), (1.5, 1.3), (1.0, 2.6), (0.9, 3.4), (0, 3.4)], (x, BARANA + 0.2, 0)), F, **f_); g.posa('pa', con((x, BARANA + 3, 0), (x, 29.0, 0), 0.74, 0.6), F, **f_); g.posa('br', tub([(x, 26.4, 0), (x + 1.2, 29.6, 0), (x + 5.0, 30.4, 0), (x + 8.4, 29.0, 0)], (0.6, 0.56, 0.5, 0.42), k=0.3), F, **f_); g.posa('vo', tubm(corba([(x, 22.6, 0), (x + 2.8, 23.6, 0), (x + 3.8, 26.4, 0), (x + 2.2, 28.4, 0)], pas=6), 0.32, 7), F, w=0.45, brill=0.3); g.posa('pu', U(esfera((x, 29.8, 0), 1.1), con((x, 30.4, 0), (x, 32.4, 0), 0.5, 0.05), k=0.2), OR, w=0.55, brill=0.5, res=0.13); farol(g, (x + 8.4, 20.9, 0), 1.08)
    else: g.posa('pl', placa([(-1.8, -3.0), (1.8, -3.0), (1.8, 2.4), (0, 4.0), (-1.8, 2.4)], 0.4, (0, 18.6, 0.8), r=0.15), F, **f_); g.posa('br', tub([(0, 17.0, 0.9), (0, 18.8, 3.4), (0, 19.8, 5.6), (0, 18.6, 6.8)], (0.7, 0.62, 0.54, 0.42), k=0.3), F, **f_); [clau(g, (0, y, 1.3), r=0.5) for y in (20.6, 16.4)]; farol(g, (0, 10.6, 6.4), 1.08)
    return g

def peatge():
    """El tauler de preus. Han ratllat l'últim i n'han escrit un de més car."""
    g = Peca(PAL['pont'], 45, U=40, alt=42, y0=31); [clau(g, (x, 20.6, 1.0), r=0.6) for x in (-6.0, 6.0)]; [cadena(g, g.nom('c_'), [A(x, 20.2, 1.4), A(x * 1.04, 16.2, 1.7)], '#787c88', 0.72, w=0.42) for x in (-6.0, 6.0)]
    for i, (y, w) in enumerate(((14.2, 8.4), (10.2, 8.8), (6.2, 8.2))): c1 = ('#8a6846', '#7c5c3e', '#92704c')[i]; g.posa(g.nom('p_'), cares(rugos(caixa((0.2 * (i - 1), y, 1.6), (w, 1.86, 0.62), 0.2, rot((0, 0, 1), (-1.0, 0.8, -0.6)[i])), 0.10, 1.6, i), 2.0, 0.16, i, bloc=True), c1, w=0.72, res=0.18, pell=taques(c1, FU2, 1.8, 0.18, i + 3, 0.14, (3.4, 0.5, 0.5)))
    [g.posa(g.nom('t_'), caixa((x, 10.2, 0.8), (0.8, 6.2, 0.5), 0.15), FU2, w=0.45, res=0.16) for x in (-6, 6)]; [clau(g, (x, y, 2.3), r=0.4) for x in (-6, 6) for y in (14.2, 10.2, 6.2)]
    c = A(-3.4, 11.8, 2.3); g.posa('mo', torn([(0, 0), (2.8, 0), (2.9, 0.25), (2.4, 0.5), (2.2, 0.32), (0, 0.32)], c, rot((1, 0, 0), 90)), '#c79a3f', w=0.6, brill=0.35, res=0.13, pell=taques('#c79a3f', '#8f6a2c', 1.4, 0.24, 6, 0.14)); [g.raya([c + A(x, y, 0.6) for x, y in Q], 0.42, marge=1.0) for Q in ARC]
    P_ = '#ddd0b4'; [g.raya([A(1.5 + 1.5 * k, 13.4, 2.5), A(1.6 + 1.5 * k, 10.0, 2.5)], 0.85, marge=1.2, c=P_) for k in range(3)]; g.raya([A(0.4, 10.6, 2.6), A(3.2, 11.8, 2.6), A(6.0, 13.0, 2.6)], 0.95, marge=1.2, c='#b5402f'); [g.raya([A(-4.7 + 1.45 * k, 7.8, 2.5), A(-4.6 + 1.45 * k + 0.2 * (k % 2), 4.7, 2.5)], 0.95, marge=1.2, c='#d9533f') for k in range(7)]; return g

def bustia():
    """La caixa de les monedes: ferrada, amb pany i una ranura gastada de tant pagar."""
    g = Peca(PAL['pont'], 46, U=40, alt=42, y0=31); c = A(0, 9.4, 2.4); g.posa('ca', cares(rugos(caixa(c, (5.4, 5.6, 2.6), 0.5), 0.08, 1.6, 3), 2.0, 0.14, 3, bloc=True), FU, **fusta(4, (0.5, 3.2, 0.5))); g.posa('ta', cares(rugos(U(caixa(c + A(0, 6.2, 0.2), (5.9, 0.8, 3.1), 0.4), comu(torn([(0, -5.7), (2.5, -5.7), (2.7, -5.4), (2.7, 5.4), (2.5, 5.7), (0, 5.7)], c + A(0, 6.4, -0.2), rot((0, 0, 1), 90)), pla(c + A(0, 6.6, 0), (0, -1, 0))), k=0.3), 0.07, 1.6, 5), 2.0, 0.12, 5, bloc=True), FU, **fusta(6))
    [g.posa(g.nom('b_'), caixa((x, 10.8, 5.15), (0.75, 7.0, 0.32), 0.12), FE, **fe(4, 1.6)) for x in (-3.7, 3.7)]; [clau(g, (x, y, 5.6), r=0.42) for x in (-3.7, 3.7) for y in (5.0, 9.2, 13.4)]; g.posa('ra', caixa((0, 13.0, 5.0), (2.2, 0.9, 0.5), 0.2), FE, **fe(5, 1.6)); g.posa('fe', caixa((0, 13.0, 5.45), (1.5, 0.26, 0.2), 0.08), '#0c0a0c', w=0.3, res=0.1)
    k = A(0, 7.0, 5.6); g.posa('ar', tubm(np.array([k + A(1.0 * np.sin(t), 1.5 + 1.3 * np.cos(t), 0) for t in np.linspace(-1.75, 1.75, 18)]), 0.3, 8), '#8b8d98', w=0.45, brill=0.45); g.posa('ca2', rugos(U(caixa(k, (1.6, 1.4, 0.7), 0.4), ovoide(k + A(0, -0.8, 0), (1.5, 1.2, 0.75)), k=0.3), 0.05, 1.2, 3), OR, w=0.62, brill=0.45, res=0.13); g.posa('pa', U(esfera(k + A(0, 0.1, 0.75), 0.36), con(k + A(0, 0, 0.75), k + A(0, -0.9, 0.7), 0.2, 0.32), k=0.05), '#141014', w=0, pla=1, res=0.08)
    [g.posa(g.nom('s_'), tub([(4.4 * e, 3.4, 0.4), (4.4 * e, 2.2, 2.6), (4.4 * e, 3.6, 4.4)], 0.55, k=0.3), FE, w=0.55, brill=0.35, res=0.15) for e in (-1, 1)]; return g

def rems():
    """Dos rems creuats i una corda: abans es passava en barca, i no cobraven."""
    g = Peca(PAL['pont'], 47, U=42, alt=44, y0=33)
    for e, z in ((1, 1.4), (-1, 2.5)):
        a, b = A(-7.6 * e, 2.8, z), A(7.2 * e, 21.6, z); d = (b - a) / np.linalg.norm(b - a); X = base(d, (0, 0, 1)); g.posa(g.nom('m_'), con(a + d * 7.0, b, 0.62, 0.56), FU, w=0.62, res=0.15, pell=taques('#94724e', FU2, 1.5, 0.16, 3 + e, 0.14, (1.6 * e, 1.8, 0.5))); g.posa(g.nom('e_'), con(b - d * 0.4, b + d * 1.6, 0.85, 0.72), VERM, w=0.55, res=0.14)
        g.posa(g.nom('p_'), rugos(placa([(-0.7, 8.2), (-1.7, 5.6), (-2.0, 1.0), (-1.3, -0.6), (1.3, -0.6), (2.0, 1.0), (1.7, 5.6), (0.7, 8.2)][::-1][::-1], 0.32, a, X, r=0.2, suau=True), 0.06, 1.5, 4), FU, w=0.68, res=0.15, pell=lambda V, N, a=a, d=d, e=e: (lambda c, t: c + (hexa(VERM) - c) * (0.85 * (np.abs(t - 3.4) < 1.0))[:, None])(taques('#a07d56', '#6b4f36', 1.5, 0.16, 6 + e, 0.14, (1.6 * e, 1.8, 0.5))(V, N), (V - a) @ d)); clau(g, tuple(a + (b - a) * 0.72 + A(0, -0.9, 0)), r=0.5)
    P = [A(0.2 + (3.5 - 0.10 * k) * np.sin(t), 14.4 + (3.6 - 0.1 * k) * np.cos(t) - 0.35 * k, 3.6 + 0.3 * k) for k in range(4) for t in np.linspace(0, 2 * np.pi, 26)[:-1]]; corda(g, 'co', np.array(P + [A(0.6, 12.0, 4.8), A(0.4, 7.4, 4.6)]), 0.5, '#a08a5a', w=0.42); clau(g, (0.2, 18.4, 3.0), r=0.6); return g

def carro():
    """Una roda de carro partida. La resta va anar avall."""
    g = T_('pont', 78, 46, 42, 21); Rm = 8.6; o = qt(0, 0, 0.7); T = rot((0, 0, 1), 3) @ rot((0, 1, 0), 24); P = lambda a, r, h=0.0: o + T @ A(np.sin(a) * r, h, np.cos(a) * r); pe = taques('#86674a', FU2, 1.8, 0.18, 4, 0.14); a0, a1 = 0.55, 5.6
    g.posa('ll', rugos(tub([P(a, Rm) for a in np.linspace(a0, a1, 40)], 1.05, k=0.5), 0.10, 1.4, 3), '#86674a', w=0.62, res=0.2, pell=pe); g.posa('fe', tubm(np.array([P(a, Rm + 0.95) for a in np.linspace(a0 + 0.05, a1 - 0.02, 60)]), 0.42, 7), FE, w=0.5, brill=0.3, pell=taques(FE, FE2, 1.8, 0.3, 4, 0.13)); g.posa('bo', torn([(0, -1.0), (2.0, -1.0), (2.1, 0.4), (1.5, 1.5), (0, 1.7)], o, T), '#7a5c40', w=0.6, res=0.17, pell=pe); g.posa('ei', torn([(0, 1.5), (0.95, 1.5), (0.8, 2.1), (0, 2.1)], o, T), FE, w=0.5, brill=0.35, res=0.13)
    for k in range(8):
        a = a0 + 0.12 + k * (2 * np.pi / 8); f = (1.0, 1.0, 0.52, 1.0, 1.0, 1.0, 0.7, 0.4)[k]; e = P(a, 1.7 + (Rm - 2.4) * f, 0.1 if f == 1 else 0.5); g.posa(g.nom('r_'), cares(tub([P(a, 1.7, 0.2), P(a, 1.7 + (Rm - 2.4) * f * 0.5, 0.25), e], (0.62, 0.56, 0.62 if f == 1 else 0.42), k=0.1), 1.0, 0.10, k), '#86674a', w=0.5, res=0.15, pell=pe)
    for i, (x, y, a, l) in enumerate(((9.8, 6.6, 20, 4.6), (12.6, 1.6, -48, 3.2), (5.4, 10.2, 65, 2.6))): d = A(np.cos(np.radians(a)), 0, np.sin(np.radians(a))); p = qt(x, y, 0.5); g.posa(g.nom('e_'), cares(rugos(con(p - d * l / 2, p + d * l / 2, 0.72, 0.42), 0.12, 1.2, i), 1.0, 0.2, i), '#86674a', w=0.5, res=0.15, pell=pe)
    return g

def fardells():
    """Tot el que el Troll s'ha cobrat en espècies: una caixa, un sac i una bóta petita. Ningú no ho ha tornat a buscar."""
    g = fig(46, 38, gir=-22, cap=26); T = rot((0, 1, 0), 9); c, h = A(-2.4, 5.8, 0.6), A(8.4, 5.6, 6.6); C = lambda *v: c + T @ A(*v)
    for i, y in enumerate((-3.75, 0.0, 3.75)):   # posts de la caixa, amb escletxes fosques
        for n, (p, q) in enumerate((((0, y, h[2] - 0.6), (h[0] - 0.1, 1.72, 0.6)), ((h[0] - 0.6, y, 0), (0.6, 1.72, h[2] - 0.1)), ((0.6 - h[0], y, 0), (0.6, 1.72, h[2] - 0.1)))): c1 = ('#8a6846', '#7c5c3e', '#94724e')[(i + n) % 3]; g.posa('x%d%d' % (i, n), cares(rugos(caixa(C(*p), q, 0.2, T), 0.10, 1.6, i + 5 * n), 2.0, 0.14, i, bloc=True), c1, w=0.8, res=0.19, pell=taques(c1, FU2, 1.8, 0.18, i + n * 4, 0.14, (3.4, 0.5, 0.5) if n == 0 else (0.5, 0.5, 3.4)))
    g.posa('xi', caixa(c, h - 0.9, 0.2, T), '#17100c', w=0, res=0.4)
    [g.posa('mc%d' % e, cares(rugos(caixa(C(-h[0] - 0.35, 0, 5.2 * e), (0.55, h[1], 1.2), 0.2, T), 0.08, 1.4, 5 + e), 1.6, 0.14, 3, bloc=True), '#6f5338', w=0.7, res=0.18, pell=taques('#785a3d', FU2, 1.6, 0.18, 10 + e, 0.14, (0.5, 3, 0.5))) for e in (-1, 1)]
    for i, x in enumerate(np.linspace(-6.6, 6.6, 5)): c1 = ('#94724e', '#836242', '#8d6b48')[i % 3]; g.posa('t%d' % i, cares(rugos(caixa(C(x, h[1] + 0.3, 0), (1.55, 0.6, h[2] + 0.3), 0.2, T), 0.10, 1.6, i + 30), 2.0, 0.14, i, bloc=True), c1, w=0.75, res=0.19, pell=taques(c1, FU2, 1.8, 0.18, i + 9, 0.14, (0.5, 0.5, 3.4)))
    for e in (-1, 1): g.posa('m%d' % e, cares(rugos(caixa(C(7.2 * e, 0, h[2] + 0.35), (1.25, h[1], 0.55), 0.2, T), 0.08, 1.4, 3 + e), 1.6, 0.14, 3, bloc=True), '#6f5338', w=0.8, res=0.18, pell=taques('#785a3d', FU2, 1.6, 0.18, 8 + e, 0.14, (0.5, 3, 0.5))); [reblo(g, 'k%d%d' % (e, j), C(7.2 * e, y, h[2] + 0.95), T @ A(0, 0, 1), '#9a9da8', 0.55, 0.34) for j, y in enumerate((-3.9, 0, 3.9))]
    # el sac, a sobre, lligat amb la cinta vermella i crema del peatge
    s = C(-2.6, h[1] + 0.8, -0.6); k = s + A(0.5, 9.0, 0.1); cos = U(ovoide(s + A(0, 4.0, 0), (5.6, 4.4, 4.9)), ovoide(s + A(0.8, 1.8, 0.6), (6.2, 2.5, 5.2)), con(s + A(0.2, 6.0, 0), k + A(0, 0.4, 0), 3.6, 1.25), k=1.4); g.posa('sa', rugos(comu(cos, pla(s, (0, -1, 0))), 0.16, 2.2, 6), '#a38d68', w=0.95, res=0.19, pell=taques('#ad9670', '#7d6a4c', 2.4, 0.18, 6, 0.14, (0.8, 2.0, 0.8)))
    B = rot((0, 0, 1), -9) @ rot((1, 0, 0), 10); nu, nv = 72, 14; G = np.zeros((nu, nv, 3))
    for i, t in enumerate(np.linspace(0, 2 * np.pi, nu)):
        for j, v in enumerate(np.linspace(0, 1, nv)): r_ = (1.25 + 2.5 * v ** 0.8) * (1 + (0.10 + 0.16 * v) * np.sin(7 * t + 0.6)); G[i, j] = k + B @ A(np.sin(t) * r_, 0.2 + 3.6 * v - 0.7 * v * np.sin(3 * t + 1), np.cos(t) * r_ * 0.9)
    g.posa('bs', graella(G, True), '#b39c74', w=0.8, rev='#5f4f38', plec=0.5, pell=taques('#b39c74', '#8a7654', 1.6, 0.18, 7, 0.14, (0.8, 2.4, 0.8)))
    g.posa('li', torn([(0, -0.62), (1.75, -0.62), (2.05, 0), (1.75, 0.62), (0, 0.62)], k + A(0, 0.1, 0), B), VERM, w=0.6, res=0.13); [g.raya([k + A(x0, -1.2, 2.2), k + A(x1, -3.4, 3.8), k + A(x2, -5.6, 5.0)], 0.42, marge=1.6) for x0, x1, x2 in ((-1.2, -2.6, -3.2), (-0.2, -0.4, -0.7), (0.9, 1.6, 1.9))]
    g.posa('ci', tubm(corba([k + A(0.9, 0, 1.9), k + A(2.6, -1.6, 3.6), k + A(2.4, -4.6, 5.3), k + A(3.6, -6.6, 5.6)], pas=8), 0.42, 7), VERM, w=0.45); t = k + A(3.7, -7.2, 5.8); g.posa('et', placa([(-1.3, -1.9), (1.3, -1.9), (1.3, 1.0), (0, 1.9), (-1.3, 1.0)], 0.16, t, rot((0, 0, 1), 14) @ rot((1, 0, 0), -18), r=0.05), '#d9caa9', w=0.55, res=0.11); g.raya([t + A(-0.6, -0.4, 0.5), t + A(0.7, -0.1, 0.5)], 0.3, marge=0.8, c='#a8382c'); g.raya([t + A(-0.4, -1.1, 0.5), t + A(0.6, -0.8, 0.5)], 0.3, marge=0.8, c='#a8382c')
    # la bóta, al costat
    b = A(11.4, 0, 5.4); g.posa('bo', torn([(0, 0), (3.0, 0), (3.9, 2.2), (4.15, 4.4), (3.9, 6.6), (3.1, 8.6), (2.6, 8.6), (2.5, 8.1), (0, 8.1)], b, suau=False), '#7a5838', w=0.95, res=0.18, pell=lambda V, N: (lambda c0, u: c0 * (1 - 0.5 * (u < 0.07))[:, None])(taques('#83603e', FU2, 1.6, 0.18, 9, 0.14, (0.5, 3.2, 0.5))(V, N), (np.arctan2(V[:, 0] - b[0], V[:, 2] - b[2]) * 9 / np.pi) % 1)); [g.posa('ce%d' % i, torn([(r - 0.15, -0.5), (r + 0.18, -0.5), (r + 0.22, 0.5), (r - 0.15, 0.5)], b + A(0, y, 0)), FE, w=0.6, brill=0.35, res=0.15, pell=taques(FE, FE2, 1.8, 0.3, i, 0.13)) for i, (y, r) in enumerate(((2.0, 3.85), (6.7, 3.88)))]
    return g

FA = dict(sala=sala, forat=forat, porta=porta, llum=llum, llum_c=lambda: llum(True), trenc_e=lambda: trenc(-1), trenc_d=lambda: trenc(1), peatge=peatge, bustia=bustia, rems=rems, carro=carro, fardells=fardells)
def fes(v): return FA[v]()
NOMS = {'sala_pont': 'sala', 'forat_pont': 'forat', 'porta_pont': 'porta', 'llum_farola': 'llum', 'llum_farola_c': 'llum_c', 'barana_e': 'trenc_e', 'barana_d': 'trenc_d', 'paret_peatge': 'peatge', 'paret_bustia': 'bustia', 'paret_rems': 'rems', 'terra_carro': 'carro', 'roca_pont': 'fardells'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
