# L'Eixam: el terra del camp de nit. És un quadrat de L × L unitats que es repeteix sense costures: tot el que toca una vora
# es torna a posar a l'altra banda, i el soroll dels colors dona la volta. El tall net de les vores el fa art/terrenys.py.
from sala import *
from maq import _hash3

L, M = 256.0, 8.0   # costat i marge que sobra per lligar les vores

def lloc(x, y, h=0.0): return A(x - L / 2, h, (y + h * K) / K)

def sp(x, y, mida, s=1):
    """Soroll que es repeteix cada L unitats."""
    n = int(round(L / mida)); u, v = np.asarray(x) / L * n, np.asarray(y) / L * n; i, j = np.floor(u).astype(np.int64), np.floor(v).astype(np.int64); f, g = u - i, v - j; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g); out = 0
    for a in (0, 1):
        for b in (0, 1): out = out + (f if a else 1 - f) * (g if b else 1 - g) * _hash3((i + a) % n, (j + b) % n, 0 * i + 7, s)
    return out * 2 - 1

def torca(x, y, s, k=15.0):
    """Els mateixos punts, empesos d'aquí i d'allà: així les taques no surten a escaire."""
    x, y = np.asarray(x), np.asarray(y); return x + k * sp(x, y, 42.67, s + 31) + 0.4 * k * sp(x, y, 14.2, s + 32), y + k * sp(x, y, 42.67, s + 33) + 0.4 * k * sp(x, y, 14.2, s + 34)

class Camp(Sala):
    def __init__(s, pal, llav=1, px=8):
        Figura.__init__(s, gir=0, cap=45, D=1e7, px=px, U=L + 2 * M, alt=L + 2 * M, y0=M, llum=(0.20, 0.80, 0.66), fi=0.5); s.L = s.R @ s.L; s.pal, s.llav, s.rg, s.n, s.calma = pal, llav, np.random.default_rng(llav), 0, 0.0

    def linies(s, ib, zb, N, M_):
        """La línia del que hi ha a terra es trenca i s'afina: el camp ha de fer de fons."""
        out = []
        for q in Figura.linies(s, ib, zb, N, M_):
            if 'f' not in q or not s.P[q['f'] - 1]['nom'].startswith('t_') or len(q['P']) < 4: out.append(q); continue
            P = q['P']; x, y = P[:, 0] / s.px - M, P[:, 1] / s.px - M; v = 0.6 * sp(x, y, 21.33, s.llav + 4) + 0.4 * sp(x, y, 6.4, s.llav + 5) + 0.22; g = q['g'] * (0.40 + 0.60 * st(0, 0.5, v)); ok = np.r_[False, v > 0, False]; i0 = np.nonzero(ok[1:] & ~ok[:-1])[0]; i1 = np.nonzero(~ok[1:] & ok[:-1])[0]
            for a, b in zip(i0, i1):
                if b - a >= 6: out.append({**q, 'P': P[a:b], 'g': g[a:b], 'v': bool(q['v']) and a == 0 and b == len(P)})
        return out

    def copies(s, x, y, r):
        """El lloc i les seves repeticions que es veuen al full."""
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                a, b = x + i * L, y + j * L
                if -M - r < a < L + M + r and -M - r < b < L + M + r: yield a, b

    def verd(s, x, y): a, b = torca(x, y, s.llav, 20); return 0.66 * sp(a, b, 64, s.llav + 2) + 0.34 * sp(a, b, 25.6, s.llav + 3)   # on creix l'herba

    TB = 0.27   # a partir d'aquí, el terreny baix és aigua

    def bassa(s, x, y): a, b = torca(x, y, s.llav + 70, 22); return 0.62 * sp(a, b, 51.2, s.llav + 12) + 0.38 * sp(a, b, 25.6, s.llav + 13)   # on s'entolla l'aigua (només als llocs que en tenen)

    def sol(s):
        """Terra xopa trepitjada, a grans pinzellades, amb clapes de molsa."""
        p = s.pal; h = lambda k: hexa(p[k])
        def f(V, N):
            x, y = V[:, 0] + L / 2, V[:, 2] * K; a, b = torca(x, y, s.llav + 50, 17); n1 = 0.6 * sp(a, b, 36.57, s.llav) + 0.4 * sp(a, b, 12.8, s.llav + 1); n2 = 0.7 * sp(b, a, 28.44, s.llav + 6) + 0.3 * sp(b, a, 9.14, s.llav + 7); v = s.verd(x, y) + 0.10 * sp(x, y, 4.0, s.llav + 8); w = lambda t: t[:, None]
            c = h('terra2') + (h('terra1') - h('terra2')) * w(st(-0.14, 0.14, n1)); c = c + (h('terra3') - c) * w(0.62 * st(0.16, 0.34, n2)); m = h('molsa2') + (h('molsa') - h('molsa2')) * w(st(0.0, 0.34, v + 0.25 * sp(a, b, 9.85, s.llav + 9)))
            c = c + (h('terra3') - c) * w(0.55 * st(0.02, 0.09, v) * (1 - st(0.10, 0.17, v)))   # la vora de la molsa fa una mica d'ombra
            c = c + (m - c) * w(0.86 * st(0.07, 0.13, v))
            if 'aigua1' not in p: return c
            # aigua quieta als clots: fang a la vora, fosca al mig i quatre pinzellades de claror
            q, T = s.bassa(x, y), s.TB; c = c + (h('fang') - c) * w(0.8 * st(T - 0.11, T - 0.03, q)); ca = h('aigua1') + (h('aigua2') - h('aigua1')) * w(st(T + 0.01, T + 0.17, q + 0.04 * n1))
            ca = ca + (h('aigua3') - ca) * w(0.18 * st(0.56, 0.66, sp(x, y * 6, 12.8, s.llav + 14)) * st(T + 0.04, T + 0.11, q)); ca = ca + (h('aigua3') - ca) * w(0.42 * st(T + 0.002, T + 0.012, q) * (1 - st(T + 0.014, T + 0.034, q)))
            return c + (ca - c) * w(st(T - 0.012, T + 0.004, q))
        s.terra(caixa((0, -2.6, (L / 2) / K), (L / 2 + M + 1, 2.6, (L / 2 + M) / K + 5), 0.2), p['terra2'], w=0, res=0.8, pell=f)

    def pedra(s, x, y, r, sd, col=None):
        """Una pedra plana mig enterrada."""
        for a, b in s.copies(x, y, r + 2):
            R = np.random.default_rng(sd); n = int(R.integers(5, 8)); an = np.sort(R.uniform(0, 2 * np.pi, n) * 0.35 + np.linspace(0, 2 * np.pi, n, False)); P = np.c_[np.cos(an) * r * R.uniform(0.82, 1.12, n), np.sin(an) * r * 0.86 * R.uniform(0.82, 1.12, n)]; V = np.c_[P[:, 0], -P[:, 1] / K]; k = R.random()
            c1 = mescla(s.pal['pedra2'], s.pal['pedra1'], k); c2 = mescla(c1, s.pal['pedra3'], 0.42); T = rot((1, 0, 0), R.uniform(-2.5, 2.5)) @ rot((0, 0, 1), R.uniform(-2.5, 2.5)) @ PLA; f0 = taques(c1, c2, 5.0, 0.16, sd % 97, 0.18); o = lloc(a, b); mo = hexa(s.pal['molsa2'])
            def pell(V_, N, o=o, f0=f0): q = V_ - o; c = f0(q, N); m = st(0.05, 0.22, soroll3(q * 0.16, sd % 89) + 0.35 * soroll3(q * 0.5, 3) - 0.10)[:, None]; return c + (mo - c) * m * 0.7
            s.terra(rugos(placa(V, 1.3, o + A(0, -0.75 + R.uniform(-0.2, 0.35), 0), T, r=0.7), 0.13, 2.6, sd % 83), c1, res=0.42, pell=pell, w=0.42, ta=0.75)

    def pedreta(s, x, y, k, sd, col=None):
        for a, b in s.copies(x, y, 3): R = np.random.default_rng(sd); c = mescla(s.pal['pedra2'], s.pal['pedra1'], R.random()) if col is None else col; s.terra(cares(ovoide(lloc(a, b) + A(0, k * 0.35, 0), (k, k * 0.7, k * R.uniform(0.8, 1.2)), rot((0, 1, 0), R.uniform(0, 180))), 1.6, 0.4, sd % 61), c, w=0.40, res=0.22, ta=0.85)

    def mata(s, x, y, H, sd):
        """Una mata d'herba."""
        for a, b in s.copies(x, y, H + 3):
            if 'vidre' in s.pal:   # a la Geoda, en lloc d'herba hi creixen cristalls
                R = np.random.default_rng(sd); P = lloc(a, b); m = int(R.integers(2, 5))
                for j in range(m): t = (j - (m - 1) / 2) * 0.62 + R.uniform(-0.2, 0.2); l = H * R.uniform(0.42, 0.85) * (1 - 0.22 * abs(j - (m - 1) / 2)); s.posa(s.nom('h_'), gemma(P + A((j - (m - 1) / 2) * 1.3, -0.2, R.uniform(-0.8, 0.8)), (np.sin(t), 1, R.uniform(-0.1, 0.5)), l, R.uniform(0.55, 0.95), 6, sd + j), s.pal['herba' if R.random() < 0.4 else 'herba2'], w=0.30, tinta=s.pal['junt'], ta=0.6, canto=0.5, brill=0.5, res=0.2)
                continue
            R = np.random.default_rng(sd); m = int(R.integers(4, 8)); P = lloc(a, b); C = [s.pal[k] for k in ('herba', 'herba2', 'herba2')]; vent = R.uniform(-0.25, 0.25)
            for j in range(m):
                t = (j - (m - 1) / 2) * 0.36 + vent + R.uniform(-0.12, 0.12); e = P + A((j - (m - 1) / 2) * 1.15, 0, R.uniform(-0.7, 0.7)); l = H * R.uniform(0.6, 1.1) * (1 - 0.32 * abs(j - (m - 1) / 2) / m * 2)
                s.posa(s.nom('h_'), tubm(corba([e, e + A(np.sin(t) * l * 0.30, l * 0.6, 0.4), e + A(np.sin(t) * l * 1.0, l * 0.95, 1.3)], pas=4), np.r_[np.linspace(0.85, 0.7, 4), np.linspace(0.6, 0.05, 5)], 5), C[int(R.integers(3))], w=0.26, tinta=s.pal['junt'], ta=0.5, canto=0.5)

    def nenufar(s, x, y, r, sd):
        """Una fulla de nenúfar sobre l'aigua."""
        for a, b in s.copies(x, y, r + 2):
            R = np.random.default_rng(sd); a0 = R.uniform(0, 6.28); an = np.linspace(a0 + 0.34, a0 + 6.28 - 0.34, 15); P = np.r_[[(0.0, 0.0)], np.c_[np.cos(an) * r, np.sin(an) * r * 0.9]]; V = np.c_[P[:, 0], -P[:, 1] / K]; c = mescla('#4f7a44', '#6d8f4a', R.random())
            s.terra(placa(V, 0.3, lloc(a, b) + A(0, 0.12, 0), PLA, r=0.1), c, res=0.3, w=0.34, ta=0.8, pell=taques(c, mescla(c, '#2f4a35', 0.5), 2.4, 0.2, sd % 71, 0.16))
            if R.random() < 0.3: s.terra(esfera(lloc(a + r * 0.25, b + r * 0.1) + A(0, 0.5, 0), 0.62), '#e9e2d3', res=0.2, w=0.3, ta=0.8)

    def solc(s, x, y, a, l, sd):
        """Una esquerda de la terra."""
        for u, v in s.copies(x, y, l + 2):
            R = np.random.default_rng(sd); n = 12; t = np.linspace(0, 1, n); d = A(np.cos(a), np.sin(a)); z = np.cumsum(R.normal(0, 0.55, n)) * np.sin(np.pi * t) ** 0.5; s.raya([lloc(u + d[0] * l * (q - 0.5) - d[1] * k, v + (d[1] * l * (q - 0.5) + d[0] * k) * 0.8, 0.05) for q, k in zip(t, z)], 0.34, marge=1.0, c=s.pal['junt'], a=0.42)

def dispers(R, n, d, mida=L):
    """n punts que no s'acosten a menys de d (comptant que el camp dona la volta)."""
    P = []
    for _ in range(6000):
        q = R.uniform(0, mida, 2)
        if all(np.hypot(*((q - p + mida / 2) % mida - mida / 2)) > d for p in P): P.append(q)
        if len(P) == n: break
    return P

PAL_CAMP = dict(
    nit=dict(terra1='#4b524f', terra2='#3e4645', terra3='#2e3639', junt='#0d1316', fang='#333c3b', fred='#4a6a78', molsa='#55633f', molsa2='#414f3b', herba='#75875a', herba2='#566a45', pedra1='#6c7078', pedra2='#545862', pedra3='#3b3f49'),
    farga=dict(terra1='#544c49', terra2='#463f3e', terra3='#322d2f', junt='#120e10', fang='#3a3232', fred='#6a5a58', molsa='#302a2d', molsa2='#272327', herba='#8a7858', herba2='#665a44', pedra1='#66626c', pedra2='#504d58', pedra3='#383640', carbo='#1f1c22'),
    panta=dict(terra1='#505641', terra2='#414736', terra3='#2f352b', junt='#0e130f', fang='#2e3023', fred='#55776a', molsa='#4d5b37', molsa2='#3c4830', herba='#7f8f58', herba2='#586b40', pedra1='#6b7166', pedra2='#535950', pedra3='#3a403a', aigua1='#34594f', aigua2='#213e3f', aigua3='#9fd0bd'),
    vila=dict(terra1='#5a5052', terra2='#4b4348', terra3='#383238', junt='#141013', fang='#3b3438', fred='#5d5f7c', molsa='#5d5a40', molsa2='#494634', herba='#8b8a56', herba2='#666a42', pedra1='#7d7580', pedra2='#625b68', pedra3='#45404c', llamb=0.10),
    geoda=dict(terra1='#4a4362', terra2='#3b3452', terra3='#2a243e', junt='#110d1b', fang='#2c2640', fred='#56608e', molsa='#57497c', molsa2='#443a64', herba='#a78be0', herba2='#7d5fc4', pedra1='#6a6186', pedra2='#514969', pedra3='#38314e', vidre=True),
)

def camp(pal='nit', llav=11):
    g = Camp(PAL_CAMP[pal], llav); R = g.rg; g.sol(); aig = 'aigua1' in g.pal; bs = lambda x, y: float(g.bassa(A(x), A(y))[0]) - g.TB if aig else -1.0   # per sobre de zero, hi ha aigua
    ll = g.pal.get('llamb')
    if ll is not None:   # a la Vila: llambordes a trencajunt, a clapes, on el carrer encara es conserva
        nx, ny = 16, 20
        for j in range(ny):
            for i in range(nx):
                x, y = (i + 0.5 * (j % 2) + 0.5) * L / nx + R.uniform(-1.0, 1.0), (j + 0.5) * L / ny + R.uniform(-0.8, 0.8); v = float(g.bassa(A(x), A(y))[0]) + R.uniform(-0.05, 0.05)
                if v > ll: g.pedra(x, y, R.uniform(6.5, 7.5), 2000 + j * nx + i)
                elif v > ll - 0.10 and R.random() < 0.4: g.pedra(x + R.uniform(-2, 2), y + R.uniform(-2, 2), R.uniform(4.0, 6.0), 2600 + j * nx + i)
    # Pedres en rengles trencats, com un camí que ja no hi és
    for i, (x, y) in enumerate(dispers(R, 5 if aig else 0 if ll is not None else 7, 62)):
        a = R.uniform(0, 6.28)
        for j in range(int(R.integers(2, 5))):
            r = R.uniform(5.0, 10.5); u, v = x + np.cos(a) * j * 17 + R.uniform(-3, 3), y + np.sin(a) * j * 14 + R.uniform(-3, 3)
            if max(bs(u + dx, v + dy) for dx, dy in ((0, 0), (r, 0), (-r, 0), (0, r), (0, -r))) < -0.03: g.pedra(u, v, r, 100 + i * 10 + j)
    sec = 'carbo' in g.pal   # a la Farga: terra cremada, bocins de carbó i quatre herbes seques
    for i, (x, y) in enumerate(dispers(R, 74 if sec else 46, 14 if sec else 18)):
        k = R.uniform(0.6, 1.7)
        if bs(x, y) < -0.02: g.pedreta(x, y, k, 400 + i, g.pal['carbo'] if sec and i % 5 < 3 else None)
    n = 0
    for i, (x, y) in enumerate(dispers(R, 300 if aig else 120 if sec else 260, 8)):
        v = float(g.verd(A(x), A(y))[0]); q = bs(x, y); r1, r2, h1, h2 = R.random(), R.random(), R.uniform(4.6, 7.6), R.uniform(3.2, 5.0)   # l'herba alta és a les vores de la molsa; a dins, curta
        if q > -0.035: continue
        if q > -0.13 and r1 < 0.8: g.mata(x, y, h1 * 1.1, 600 + i); n += 1; continue   # i a la vora de l'aigua, espessa
        if ll is not None and float(g.bassa(A(x), A(y))[0]) > ll - 0.05 and r2 < 0.75: continue   # entre les llambordes, l'herba just treu el cap
        if 0.03 < v < 0.17 or (v >= 0.17 and r1 < 0.45) or (v > -0.12 and r2 < 0.07): g.mata(x, y, h1 if v < 0.17 else h2, 600 + i); n += 1
    for i, (x, y) in enumerate(dispers(R, 16, 40)):
        a, l = R.uniform(0, 3.14), R.uniform(8, 22)
        if bs(x, y) < -0.1: g.solc(x, y, a, l, 900 + i)
    if aig:
        for i, (x, y) in enumerate(dispers(R, 150, 7.5)):
            r = R.uniform(2.0, 3.8)
            if bs(x, y) > 0.045 and R.random() < 0.5: g.nenufar(x, y, r * 0.85, 1200 + i)
    print('mates', n); return g

def porta():
    """La porta del camp: una reixa de ferro que algú ha deixat oberta, entre dos pilars amb un fanal encès i una campana que no toca ningú."""
    from fig_sales import PAL as PS
    from fig_portes import llindar, CALID
    from fig_guarnits import FE, FE2
    g = Peca(PS['cripta'], 17, U=56, alt=50, y0=40); R = g.rg; fe = lambda s_=3, w=0.7, res=0.17: dict(w=w, brill=0.35, res=res, pell=taques(FE, FE2, 2.0, 0.24, s_, 0.13)); llindar(g, 10.5)
    for q in (-1, 1):   # pilars
        h = 18.0 / 4
        for i in range(4): e = 0.3 if i % 2 else 0.0; g.bloc(A((12.3 + e / 2) * q, h * (i + 0.5), 0), A(2.75 + e / 2 + R.uniform(-0.1, 0.1), h / 2 - 0.08, 3.0), w=0.8, inc=1.4)
        g.bloc(A(12.4 * q, 1.3, 0.6), A(3.6, 1.3, 3.8), w=0.8); g.bloc(A(12.3 * q, 18.9, 0), A(3.7, 0.95, 3.9), w=0.8, inc=0.8); g.bloc(A(12.3 * q, 20.3, 0), A(2.6, 0.55, 2.8), w=0.7, inc=0.8)
        llanterna(g, 'l%d' % (q + 1), A(12.3 * q, 24.6, 0.4), rot((0, 1, 0), 14 * q), 1.08, '#5d5a58', CALID, 0.8, w=0.8, ansa=False)
    y0 = 13.2; ar = lambda r, a, z=1.6: A(np.sin(a) * r, y0 + np.cos(a) * r, z); lim = np.radians(88)
    for r, k in ((10.3, 0.62), (8.3, 0.5)): g.posa(g.nom('a_'), tubm(np.array([ar(r, t) for t in np.linspace(-lim, lim, 44)]), k, 9), FE, **fe(int(r)))
    for i, t in enumerate(np.radians(np.linspace(-80, 80, 15))):
        g.posa(g.nom('b_'), con(ar(8.3, t), ar(10.3, t), 0.3, 0.3), FE, **fe(5, 0.5, 0.14))
        if i % 2 == 1 and abs(t) < 1.25: d = ar(1, t, 0) - A(0, y0, 0); g.posa(g.nom('p_'), U(con(ar(10.3, t), ar(12.0, t), 0.34, 0.34), con(ar(11.7, t), ar(12.5, t), 0.35, 0.92), con(ar(12.5, t), ar(15.0, t), 0.92, 0.04), k=0.12), FE, **fe(i, 0.65, 0.15))
    for q in (-1, 1):   # els batents, oberts cap enfora
        a = np.radians(66 if q < 0 else 74); d = A(np.cos(a) * -q, 0, np.sin(a)); o = A(9.0 * q, 0, 2.2); pt = lambda s_, y: o + d * s_ + A(0, y, 0); dalt = lambda s_: 12.6 + 7.0 * np.sqrt(max(0, 1 - (1 - s_ / 8.4) ** 2))
        for i, s_ in enumerate(np.linspace(0.3, 8.4, 6)): y1 = dalt(s_); gx = 0.5 if i in (0, 5) else 0.36; g.posa(g.nom('v_'), U(con(pt(s_, 0.9), pt(s_, y1), gx, gx), con(pt(s_, y1), pt(s_, y1 + 0.7), gx, 0.8), con(pt(s_, y1 + 0.7), pt(s_, y1 + 2.5), 0.8, 0.04), k=0.1), FE, **fe(i + 7, 0.66, 0.16))
        for y in (2.0, 7.6, 12.2): g.posa(g.nom('h_'), con(pt(0.1, y), pt(8.6, y), 0.42, 0.42), FE, **fe(int(y) + 3, 0.62, 0.16))
        for s0 in (2.0, 5.2, 7.4): g.posa(g.nom('c_'), anella(pt(s0, 9.9), 1.35 if s0 < 7 else 0.8, 0.24, np.cross(d, A(0, 1, 0))), FE, **fe(4, 0.5, 0.14))
    # campana petita, amb verdet, penjada de la clau de l'arc
    c = A(0.2, 15.9, 1.7); T = rot((0, 0, 1), 7); g.posa('an', anella(A(0, 20.9, 1.7), 0.85, 0.24, A(1, 0, 0.2)), FE, w=0.5, brill=0.3); g.posa('ca', torn([(0, 0.4), (2.2, 0.3), (2.75, 0), (2.8, 0.45), (2.15, 1.4), (1.75, 2.8), (1.35, 3.8), (0.6, 4.3), (0, 4.35)], c, T), '#a07c3e', w=0.78, brill=0.5, res=0.16, pell=taques('#a98444', '#5d8272', 1.6, 0.22, 6, 0.13)); g.posa('ba', esfera(c + T @ A(0.5, -0.45, 0.4), 0.72), '#6d5a3c', w=0.55, brill=0.4, res=0.14)
    # l'esbarzer que puja pel pilar de la dreta, i herba als peus
    for P_, r in ((((16.6, 0, 3.4), (14.6, 4.5, 3.9), (11.0, 8.0, 3.7), (12.8, 12.5, 3.6), (15.0, 16.0, 3.4), (13.0, 19.8, 4.3)), 0.42), (((9.6, 0, 3.6), (12.6, 3.8, 4.0), (15.6, 8.4, 3.4), (13.8, 11.0, 3.6)), 0.34)):
        C = corba([A(*v) for v in P_], pas=9); g.posa(g.nom('e_'), tubm(C, np.linspace(r, 0.12, len(C)), 7), '#4a3a30', w=0.55, res=0.14)
        for j in range(4, len(C) - 1, 4): s_ = 1 if j % 8 else -1; v = C[j]; fulla(g, g.nom('f_'), [v, v + A(0.9 * s_, 0.5, 0.7), v + A(1.9 * s_, 0.0, 0.9)], 0.8, ('#6b7a3c', '#7d5a34', '#53632f')[j % 3], (0, 0.5, 1), nervi=0, w=0.42)
    for x, z, n, H in ((-16.2, 3.0, 6, 5.0), (-9.6, 4.4, 5, 3.4), (16.8, 3.6, 5, 3.8), (9.0, 4.6, 4, 2.8)):
        for j in range(n): t = (j - (n - 1) / 2) * 0.34 + R.uniform(-0.1, 0.1); e = A(x + (j - (n - 1) / 2) * 0.7, 0, z + R.uniform(-0.5, 0.5)); l = H * R.uniform(0.65, 1.1); g.posa(g.nom('g_'), tubm(corba([e, e + A(np.sin(t) * l * 0.3, l * 0.6, 0.3), e + A(np.sin(t) * l, l * 0.95, 0.9)], pas=4), np.r_[np.linspace(0.55, 0.42, 4), np.linspace(0.36, 0.04, 5)], 5), ('#6f8250', '#566a45', '#45573a')[j % 3], w=0.36, res=0.14)
    for x, y, z in ((-17.6, 12.0, 4.0), (-6.4, 9.0, 11.0), (6.0, 4.6, 12.0), (17.4, 21.6, 4.0), (-8.4, 26.4, 4.0)): g.posa(g.nom('u_'), esfera(A(x, y, z), 0.34), '#d9fff0', w=0, emet=1, res=0.12); g.glow(A(x, y, z), 1.9, '#8dffd0', 0.75)   # cuques de llum
    return g

FA = dict(camp_nit=lambda: camp('nit', 11), camp_panta=lambda: camp('panta', 23), camp_farga=lambda: camp('farga', 37), camp_vila=lambda: camp('vila', 53), camp_geoda=lambda: camp('geoda', 71))
def fes(v): return FA[v]()
NOMS = {'camp_nit': 'camp_nit', 'camp_panta': 'camp_panta', 'camp_farga': 'camp_farga', 'camp_vila': 'camp_vila', 'camp_geoda': 'camp_geoda'}
