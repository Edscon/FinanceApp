# Les portes de cada lloc, la reixa que les tanca i els llums de les parets. Totes les portes tenen el mateix buit: 18 d'ample i 24 d'alt, acabat en arc.
from sala import *
from fig_sales import PAL, arrel

BUIT, IMP = 9.0, 15.0   # mig ample del buit i alçada on comença l'arc

def dins(g, a='#2b2833', b='#07060a', c=None, fons=27.0, ample=10.6, graons=4):
    """El que es veu per la porta: graons que es perden a la fosca. c: claror que hi ve del fons."""
    if Peca.CAP < 40:   # de cara: un passadís d'arcs, cada cop més fosc
        t = np.radians(np.linspace(-90, 90, 20)); f = lambda r: np.r_[[(-r, -1)], np.c_[np.sin(t) * r, IMP + np.cos(t) * r], [(r, -1)]]
        for i in range(6):
            z = -3.5 - i * 7.0; k = mescla(a, b, min(1, 0.10 + i * 0.22)); g.posa(g.nom('d_'), placa(np.r_[f(13.0), f(8.7)[::-1]][::-1], 0.9, (0, 0, z), r=0.3), k, w=0.5 if i < 4 else 0, emet=0.7, res=0.4, pell=lambda V, N, k=k: hexa(k) * (1 + 0.25 * soroll3(V * 0.24, 3))[:, None]); g.posa(g.nom('d_'), caixa((0, -0.8, z - 2.6), (10.6, 0.8, 3.6), 0.2), k, w=0, emet=0.7, res=0.5)
        return   # el fons queda obert: el joc hi pinta la claror de la dificultat triada
    for i in range(graons + 1):
        z0 = 1.6 - i * fons / (graons + 1); z1 = z0 - fons / (graons + 1); t = i / max(graons, 1); k = mescla(a, b, min(1, t * 1.25)); g.posa(g.nom('d_'), caixa((0, -0.8 - 0.9 * i, (z0 + z1) / 2), (ample, 0.8, (z0 - z1) / 2 + 0.9), 0.25), k, w=0.42 if i < 3 else 0, emet=0.75, res=0.35, pell=lambda V, N, k=k, t=t: ((hexa(k) + (hexa(b) - hexa(k)) * (st(0, -15, V[:, 2]) if not graons else 0 * V[:, 2])[:, None]) * (1 + 0.22 * soroll3(V * (0.22, 0.4, 0.3), 3 + i))[:, None]) + (0 if c is None else hexa(c) * (0.30 * st(-18, -2, V[:, 2]) * (1 - np.abs(V[:, 0]) / (ample + 3)))[:, None]))

def arc(ri, re, z0, z1, a0=-90, a1=90, y=IMP, n=24):
    """Un tros d'arc extrudit, com a polígon: serveix per fer dovelles."""
    t = np.radians(np.linspace(a0, a1, n)); P = np.r_[np.c_[np.sin(t) * re, y + np.cos(t) * re], np.c_[np.sin(t[::-1]) * ri, y + np.cos(t[::-1]) * ri]]; c = P.mean(0); return P - c, (c[0], c[1], (z0 + z1) / 2), (z1 - z0) / 2

def dovelles(g, ri=BUIT, re=14.0, n=9, z=(-3.0, 3.0), clau=1.9, jit=0.5, tall=0.28, **o):
    R = g.rg
    for i in range(n):
        d = 180 / n; a = -90 + i * d; mig = i == n // 2 and n % 2; P, c, w = arc(ri - (0.5 if mig else 0), re + (clau if mig else R.uniform(-jit, jit)), z[0], z[1] + (0.9 if mig else R.uniform(-0.2, 0.3)), a + 0.5, a + d - 0.5, n=8); col = g.pedra(); sd = int(R.integers(1, 999)); g.paret(cares(rugos(placa(P[::-1], w, c, r=0.5), 0.13, 1.8, sd), 2.4, tall, sd, bloc=True), col[0], w=0.8, res=0.26, pell=g.pellparet(*col, sd), **o)

def brancals(g, x=11.6, w=2.6, alt=IMP, z=(-3.0, 3.0), files=3, base_=True):
    R = g.rg; h = alt / files
    for q in (-1, 1):
        for i in range(files): e = 0.35 if i % 2 else 0.0; g.bloc(A((x + e / 2) * q, h * (i + 0.5), sum(z) / 2 + R.uniform(-0.15, 0.2)), A(w + e / 2 + R.uniform(-0.1, 0.1), h / 2 - 0.08, (z[1] - z[0]) / 2), w=0.8, inc=1.6)
        if base_: g.bloc(A((x + 0.2) * q, 1.3, 0.8), A(w + 0.9, 1.3, 3.6), w=0.8)

def llindar(g, w=11.5, col=None): g.bloc(A(0, 0.3, 4.0), A(w, 0.55, 2.2), w=0.6, inc=0.8, col=col, tall=0.2)

def espelma(g, p, h=2.6, r=0.62, c=('#3fd2ff', '#a8f2ff', '#ffffff'), cera='#d9d2c2'):
    p = np.asarray(p, float); g.posa(g.nom('e_'), rugos(torn([(0, 0), (r * 1.25, 0), (r * 1.1, 0.3), (r, 0.5), (r * 0.98, h), (r * 0.5, h - 0.15), (0, h - 0.15)], p), 0.07, 0.6, int(h * 10)), cera, w=0.5, res=0.12); flama3(g, g.nom('f_'), p + A(0, h - 0.1, 0), 2.7, c, 0.72); g.glow(p + A(0, h + 1.2, 0), 4.6, c[0], 0.40)

def porta_cripta():
    """Arc de pedra amb una calavera a la clau: és la porta d'un panteó."""
    g = Peca(PAL['cripta'], 5); dins(g); llindar(g); brancals(g); dovelles(g); de_cara = Peca.CAP < 40; crani(g, 'k', A(0, 28.0 if de_cara else 28.8, 4.7), rot((1, 0, 0), 6 if de_cara else -26), 0.60 if de_cara else 0.66, '#b9ad95' if de_cara else '#cfc4ae', w=0.75, ull='#62eaff', rug=0.13 if de_cara else 0.07)
    if de_cara: [g.raya([A(x, y, 40) for x, y in L], 0.3, marge=60) for L in ()]
    [espelma(g, A(x, 2.5, 3.75), h, 0.55) for x, h in ((-13.2, 3.4), (-11.6, 2.2), (12.9, 2.9))]
    return g

def porta_panta():
    """Dos arbres vells que s'han fet amics per damunt del forat."""
    g = Peca(PAL['panta'], 6, U=52, alt=48, y0=37); R = g.rg; dins(g, '#26301f', '#060805'); T = '#5d4a34'; pe = lambda s_: (lambda f: lambda V, N: (lambda c, k: c + (hexa('#5f7538') - c) * k[:, None])(f(V, N), st(0.72, 0.86, N[:, 1] * 0.7 + 0.5 * soroll3(V * 0.24, 6))))(taques(T, '#413223', 1.7, 0.16, s_, 0.14, (0.6, 2.4, 0.6)))
    tronc = lambda P, r0, r1, s_, n=12: (lambda C: g.paret(rugos(tub(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.12, 0.5, 1], [r0 * 1.25, r0, (r0 + r1) / 2, r1]), k=1.2), 0.32, 1.7, s_), T, w=0.85, res=0.26, pell=pe(s_)))(corba(P, pas=5))
    tronc([(-12.6, -0.5, 0.6), (-12.2, 8, 0.2), (-11.4, 16, 0.0), (-8.0, 23.6, 0.2), (-1.0, 27.2, 1.2), (5.0, 28.4, 1.6), (9.0, 31.5, 0.6)], 3.0, 0.9, 3); tronc([(12.4, -0.5, 0.4), (12.6, 7, 0.0), (11.8, 14, -0.4), (9.4, 21, -0.6), (4.6, 25.8, -0.6), (-3.0, 29.0, -1.2), (-8.4, 32.0, -1.8)], 3.1, 0.9, 8)
    for q, L in ((-1, ((-12, 3, 2), (-14, 1.0, 5), (-18.5, 0.4, 8.6))), (-1, ((-12, 2.4, 2.4), (-10.6, 0.9, 6), (-12.6, 0.4, 10.4))), (1, ((12.6, 3, 2), (15.4, 1.0, 4.4), (20, 0.4, 7))), (1, ((12, 2.4, 2.4), (11.4, 0.8, 6.4), (14.2, 0.4, 10.6)))): arrel(g, [A(*p) for p in L], 1.35, 0.3, T, 0.7)
    for p, d, r in (((-14.6, 9.5, 2.2), (-0.7, 0.25, 0.7), 2.5), ((-14.4, 6.2, 2.4), (-0.6, 0.2, 0.8), 1.8), ((14.8, 12.4, 1.6), (0.7, 0.2, 0.7), 2.3), ((14.6, 16.0, 1.0), (0.7, 0.2, 0.7), 1.6), ((-4.4, 28.2, 2.2), (-0.2, 0.7, 0.8), 1.7)):   # bolets de soca que fan llum
        p = A(*p); g.posa(g.nom('b_'), comu(torn([(0, -0.5), (r * 0.6, -0.42), (r, 0.0), (r * 0.86, 0.6), (r * 0.4, 1.0), (0, 1.1)], p, base(A(0, 1, 0.25), (0, 0, 1))), esfera(p, r * 2)), '#c9e86a', w=0.6, emet=0.35, res=0.14, pell=lambda V, N, p=p, r=r: hexa('#8fb548') + (hexa('#dff59a') - hexa('#8fb548')) * st(0.35, 1.0, np.hypot(V[:, 0] - p[0], V[:, 2] - p[2]) / r)[:, None]); g.glow(p, r * 2.4, '#b7f26a', 0.34)
    for x, y in ((-6.2, 24.4), (-2.4, 26.0), (3.0, 26.6), (6.8, 23.4)):   # penjolls
        n = int(R.integers(2, 5)); P = [A(x + 0.5 * np.sin(k * 1.7 + x), y - k * 1.6, 2.6) for k in range(n + 1)]; g.posa(g.nom('l_'), tubm(corba(P, pas=5), 0.2, 5), '#40552c', w=0.3); [fulla(g, g.nom('l_'), [P[k], P[k] + A(0.9 * q, -0.5, 0.4), P[k] + A(1.7 * q, -1.7, 0.6)], 0.75, ('#74903f', '#587434')[k % 2], (0, 0.4, 1), nervi=0, w=0.42) for k in range(1, n + 1) for q in (-1, 1)]
    return g

def porta_brasa():
    """Boca de forn: planxa de ferro reblada, punxes i columnes de basalt."""
    g = Peca(PAL['brasa'], 7); R = g.rg; dins(g, '#3a1a12', '#0a0504', '#ff6a1e'); hx = lambda r: [(r * np.cos(a), r * np.sin(a)) for a in np.radians(np.arange(0, 360, 60))]
    for x, z, h, r in ((12.4, -0.6, 20, 3.4), (15.8, 0.8, 12.6, 2.6), (12.9, 3.6, 6.4, 2.5)):
        for q in (-1, 1): a, b = g.pedra(); hh = h * R.uniform(0.92, 1.08); g.paret(rugos(placa(hx(r), hh / 2, (x * q, hh / 2, z), PLA @ rot((0, 0, 1), R.uniform(-5, 5)), r=0.35), 0.10, 1.4, int(R.integers(99))), a, w=0.82, res=0.26, pell=g.pellparet(a, b, int(R.integers(99))))
    F = '#4d4a50'; t = np.radians(np.linspace(-90, 90, 30)); P = np.r_[[(-13.4, 0), (-13.4, IMP)], np.c_[np.sin(t) * 13.4, IMP + np.cos(t) * 13.4], [(13.4, IMP), (13.4, 0), (BUIT, 0), (BUIT, IMP)], np.c_[np.sin(t[::-1]) * BUIT, IMP + np.cos(t[::-1]) * BUIT], [(-BUIT, IMP), (-BUIT, 0)]]
    g.paret(rugos(placa(P[::-1], 0.9, (0, 0, 1.6), r=0.25), 0.07, 1.6, 4), F, w=0.8, res=0.24, brill=0.3, pell=taques(F, '#6b4334', 2.6, 0.24, 5, 0.13))
    [reblo(g, g.nom('r_'), (np.sin(a) * 11.2, IMP + np.cos(a) * 11.2, 2.5), (0, 0, 1), '#77737c', 0.66, 0.4) for a in np.radians(np.linspace(-78, 78, 9))]; [reblo(g, g.nom('r_'), (11.2 * q, y, 2.5), (0, 0, 1), '#77737c', 0.66, 0.4) for q in (-1, 1) for y in (3.4, 8.2, 13)]
    [g.paret(con(A(np.sin(a) * 13.0, IMP + np.cos(a) * 13.0, 1.2), A(np.sin(a) * (17.4 if i % 2 == 0 else 15.8), IMP + np.cos(a) * (17.4 if i % 2 == 0 else 15.8), 1.8), 0.95, 0.06), '#5c5860', w=0.62, brill=0.4, res=0.16) for i, a in enumerate(np.radians(np.linspace(-60, 60, 7)))]
    g.fanal(A(0, 5, -3), '#ff6a1e', 0.9, 12); g.glow(A(0, 3, 0), 13, '#ff6a1e', 0.30); return g

def porta_geoda():
    """Una geoda tallada per la meitat: pedra per fora, àgata al tall i dents de cristall a la boca."""
    g = Peca(PAL['geoda'], 8, U=48, alt=46, y0=36); R = g.rg; dins(g, '#241c36', '#07050c', '#8a5ae0'); t = np.radians(np.linspace(-90, 90, 34)); f = lambda r: np.r_[[(-r, 0)], np.c_[np.sin(t) * r, IMP + np.cos(t) * r], [(r, 0)]]; Pl = lambda ri, re: np.r_[f(re), f(ri)[::-1]][::-1]
    a, b = g.pedra(0.6); g.paret(cares(rugos(placa(Pl(10.6, 15.6), 3.4, (0, 0, -0.8), r=1.6), 0.5, 3.4, 5), 3.0, 0.4, 6), a, w=0.85, res=0.30, pell=g.pellparet(a, b, 7)); d = lambda V: np.where(V[:, 1] > IMP, np.hypot(V[:, 0], V[:, 1] - IMP), np.abs(V[:, 0])) + 0.45 * soroll3(V * 0.22, 5); B = [(0, '#c9b3f5'), (10.4, '#7a5fc0'), (11.0, '#e6dcff'), (11.6, '#9a7fe0'), (12.5, '#5e4696'), (13.1, '#cbb8f0'), (13.6, '#6a50a4'), (14.4, '#463470')]
    def ag(V, N):
        r = d(V); c = np.zeros((len(V), 3))
        for q, k in B: c = c + (hexa(k) - c) * st(q - 0.12, q + 0.12, r)[:, None]
        return c
    g.paret(rugos(placa(Pl(9.8, 14.4), 0.7, (0, 0, 2.7), r=0.3), 0.08, 1.2, 3), '#9a7fe0', w=0.7, res=0.15, brill=0.35, pell=ag)
    for i, u in enumerate(np.linspace(0.03, 0.97, 30)):   # dents
        L = 2 * IMP + np.pi * 10; s_ = u * L; p, n = ((-10.6, s_), (1, 0.25)) if s_ < IMP else ((10.6, L - s_), (-1, 0.25)) if s_ > L - IMP else (lambda q: ((np.sin(q) * 10.6, IMP + np.cos(q) * 10.6), (-np.sin(q), -np.cos(q))))(-np.pi / 2 + (s_ - IMP) / 10); g.posa(g.nom('g_'), gemma(A(p[0], p[1], 2.6 + R.uniform(-1.2, 0.6)), (n[0], n[1] + R.uniform(-0.3, 0.3), 0.55), R.uniform(2.0, 3.6), R.uniform(0.62, 1.05), 6, i), ('#a78df0', '#8a6cd8', '#c6b2ff')[i % 3], w=0.5, brill=0.5, emet=0.18)
    for q in (-1, 1): [g.posa(g.nom('g_'), gemma(A((14.2 + dx) * q, 0.2, 3.2 + dz), (0.34 * q + ex, 1.0, 0.3), l, r, 6, k), ('#a78df0', '#8a6cd8', '#c6b2ff')[k % 3], w=0.6, brill=0.5, emet=0.15) for k, (dx, dz, ex, l, r) in enumerate(((0, 0, 0, 9.5, 1.9), (2.4, 1.2, 0.2 * q, 6.6, 1.5), (-1.8, 1.8, -0.2 * q, 5.4, 1.3), (1.0, 2.8, 0.1, 4.0, 1.1)))]
    g.fanal(A(0, 8, 6), '#b48cf5', 0.5, 12); g.glow(A(0, 8, 0), 13, '#b48cf5', 0.22); return g

def porta_torre():
    """Mitja roda dentada de llautó sobre dos muntants de ferro, amb un rellotge parat a la clau."""
    g = Peca(PAL['maquina'], 9, U=48, alt=46, y0=36); dins(g, '#2a251d', '#070605'); L, F = '#b08a48', '#565b66'
    for q in (-1, 1):
        g.paret(rugos(caixa((11.9 * q, IMP / 2, 0), (2.5, IMP / 2, 2.9), 0.4), 0.06, 1.8, 5), F, w=0.82, brill=0.3, res=0.24, pell=taques(F, '#6b4a3c', 2.8, 0.26, 4 + q, 0.13)); g.paret(caixa((11.9 * q, 1.4, 0.4), (3.2, 1.4, 3.7), 0.4), F, w=0.8, brill=0.3, res=0.24); g.paret(caixa((11.9 * q, IMP - 0.4, 0.3), (3.1, 1.1, 3.5), 0.4), L, w=0.75, brill=0.45, res=0.2, pell=taques(L, '#5f8a78', 2.4, 0.32, 6, 0.13)); [reblo(g, g.nom('r_'), ((11.9 + dx) * q, y, 3.0), (0, 0, 1), '#8d8f9a', 0.58, 0.38) for dx in (-1.4, 1.4) for y in (4.6, 9.0, 12.2)]
    n = 22; P = []; w = 2 * np.pi / n
    for i in range(-6, 7):
        for f, r in ((-0.27, 13.4), (-0.19, 16.2), (0.19, 16.2), (0.27, 13.4)):
            a = (i + f) * w
            if abs(a) <= np.pi / 2 + 0.02: P.append((np.sin(a) * r, IMP + np.cos(a) * r))
    t = np.linspace(np.pi / 2, -np.pi / 2, 30); P = np.r_[[(-13.4, IMP)], P, [(13.4, IMP)], np.c_[np.sin(t) * BUIT, IMP + np.cos(t) * BUIT]]
    g.paret(rugos(placa(P[::-1], 1.5, (0, 0, 0.9), r=0.25), 0.06, 1.6, 3), L, w=0.82, res=0.22, brill=0.45, pell=taques(L, '#5f8a78', 2.8, 0.30, 8, 0.14)); g.raya([(np.sin(a) * 12.6, IMP + np.cos(a) * 12.6, 2.45) for a in np.linspace(-1.5, 1.5, 40)], 0.34, marge=0.8); [reblo(g, g.nom('r_'), (np.sin(a) * 10.8, IMP + np.cos(a) * 10.8, 2.4), (0, 0, 1), '#e0c07a', 0.6, 0.38) for a in np.radians((-72, -48, -26, 26, 48, 72))]
    c = A(0, 27.4, 2.6); T = rot((1, 0, 0), -14); g.paret(torn([(0, -1), (4.5, -1), (4.8, -0.4), (4.8, 0.6), (4.2, 1.1), (3.9, 0.7), (0, 0.7)], c, T @ rot((1, 0, 0), 90)), L, w=0.8, brill=0.5, res=0.18); g.paret(torn([(0, 0), (3.85, 0), (3.85, 0.25), (0, 0.3)], c + T @ A(0, 0, 0.6), T @ rot((1, 0, 0), 90)), '#e6dcc2', w=0.4, res=0.16, brill=0.1); q = lambda a, r: c + T @ A(np.sin(a) * r, np.cos(a) * r, 0.98)
    [g.raya([q(a, r) for r in np.linspace(2.9, 3.6, 4)], 0.34 if i % 3 else 0.6, marge=1.0) for i, a in enumerate(np.arange(12) * np.pi / 6)]; g.raya([q(np.radians(-52), r) for r in np.linspace(-0.6, 2.3, 8)], 0.62, marge=1.0); g.raya([q(np.radians(-6), r) for r in np.linspace(-0.6, 3.1, 8)], 0.42, marge=1.0); return g

def porta_vetlla():
    """Dos troncs i un travesser lligat amb corda, amb un crani de bou que mira qui entra."""
    g = Peca(PAL['vetlla'], 10, U=52, alt=48, y0=38); R = g.rg; dins(g, '#22312a', '#050807')
    def tronc(a, b, r, sd, punta=True):
        a, b = A(*a), A(*b); c1, c2 = g.pedra(R.uniform(0.3, 1)); d = (b - a) / np.linalg.norm(b - a); s_ = con(a, b, r, r * 0.92)
        if punta: s_ = U(s_, con(b - d * 0.4, b + d * r * 1.9, r * 0.92, 0.35), k=0.3)
        eix = 0.5 + 3.0 * np.abs(d); g.paret(rugos(s_, 0.15, 1.3, sd), c1, w=0.85, res=0.24, pell=taques(c1, c2, 1.7, 0.16, sd, 0.14, tuple(eix))); X = base(d, (0, 0.3, 1))
        for i in range(4): u = R.uniform(-0.6, 0.6); k0 = R.uniform(0.08, 0.5); L = np.linalg.norm(b - a); g.raya([a + d * L * (k0 + t * 0.38) + X @ A(np.sin(u + 0.1 * np.sin(t * 6)), 0, np.cos(u)) * r * 0.985 for t in np.linspace(0, 1, 9)], 0.28, marge=1.0)
    for q in (-1, 1): tronc((12.0 * q, 0, 0.4), (12.4 * q, 28.5 + q, 0.0), 2.9, 5 + q); tronc((17.0 * q, 0, 0.0), (17.0 * q, 21 - q, -0.4), 2.1, 9 + q); [g.paret(cares(rugos(ovoide(((12.4 + dx) * q, 0.9, z), (r, r * 0.8, r)), 0.12, 1.4, int(9 + dx)), 1.8, 0.35, int(8 + dx)), '#6a7378', w=0.7, res=0.2) for dx, z, r in ((-1.0, 4.0, 1.7), (2.2, 4.2, 2.0), (4.8, 3.2, 1.5))]
    tronc((-17.6, 25.4, 2.6), (17.2, 26.4, 2.6), 1.9, 21, False)
    for q in (-1, 1): [corda(g, g.nom('c_'), np.array([A(12.3 * q, 25.9 + o, 1.2) + A(np.sin(t) * 3.2, (np.cos(t * 1.0) * 2.3) * k, np.cos(t) * 2.4 + 0.9) for t in np.linspace(-1.9, 1.9, 40)]), 0.42, '#a08a5a', w=0.42) for o, k in ((-0.7, 1), (0.3, -1), (0.9, 0.5))]
    c, T, O = A(0, 29.6, 5.0), rot((1, 0, 0), -24), '#cdbf9f'; q = lambda *v: c + T @ (A(*v) * 0.74)   # crani de bou
    v = lambda *n: np.array(n) * 0.86; s_ = treu(U(ovoide(q(0, 1.6, -0.4), v(3.1, 2.7, 2.2), T), con(q(0, 0.4, 0.5), q(0, -5.4, 1.2), 1.72, 1.08), con(q(-1.9, 1.0, 0.7), q(1.9, 1.0, 0.7), 0.95, 0.95), k=0.95), *[ovoide(q(1.75 * e, -0.1, 2.0), v(0.95, 0.85, 1.3), T @ rot((0, 0, 1), -24 * e)) for e in (-1, 1)], *[ovoide(q(0.55 * e, -5.2, 2.2), v(0.36, 0.75, 0.9), T) for e in (-1, 1)], k=0.17); g.posa('bou', rugos(s_, 0.05, 1.1, 3), O, w=0.75, res=0.14, pell=taques(O, '#9d8b6c', 1.9, 0.28, 4, 0.1)); [g.posa('bu%d' % e, ovoide(q(1.7 * e, -0.1, 1.1), v(1.0, 0.9, 0.5), T), '#15100d', w=0, pla=1, res=0.12) for e in (-1, 1)]
    for e in (-1, 1): B_ = corba([q(2.2 * e, 2.4, -0.2), q(5.0 * e, 2.9, 0.4), q(7.0 * e, 5.0, 1.0), q(6.6 * e, 8.4, 1.3)], pas=8); g.posa('ba%d' % e, tubm(B_, np.linspace(1.0, 0.1, len(B_)), 10), '#8a7a62', w=0.72, pell=taques('#8f7f66', '#4d4136', 2.2, 0.1, 5, 0.3)); anells(g, B_[:14], np.linspace(0.96, 0.52, 14), 3, 0.2)
    return g

def porta_mina():
    """Boca de galeria: puntals, llinda i un quinqué; les vies surten de dins."""
    g = Peca(PAL['mina'], 11, U=52, alt=46, y0=36); R = g.rg; dins(g, '#33291f', '#080605', graons=0); B = ('#7a5c40', '#523c29')
    big = lambda c, h, eix, a=0, w=0.85: g.paret(cares(rugos(caixa(c, h, 0.5, rot((0, 0, 1), a)), 0.12, 1.6, int(R.integers(99))), 2.4, 0.24, int(R.integers(99)), bloc=True), B[0], w=w, res=0.26, pell=taques(B[0], B[1], 1.8, 0.16, int(R.integers(99)), 0.14, eix))
    for q in (-1, 1): big((11.6 * q, 11.4, 0.4), (2.5, 12.0, 2.5), (0.5, 3.4, 0.5), 2.4 * q); big((15.6 * q, 8, -0.6), (1.6, 8.4, 1.6), (0.5, 3.4, 0.5), -3 * q); big((8.6 * q, 21.4, 1.4), (1.0, 3.6, 1.0), (0.5, 3.0, 0.5), 45 * q, 0.7)
    big((0, 25.6, 0.8), (16.4, 2.3, 2.9), (3.6, 0.5, 0.5), -1.2); big((0.6, 29.4, -0.6), (12.2, 1.5, 2.2), (3.6, 0.5, 0.5), 1.6)
    for q in (-1, 1): g.paret(caixa((11.8 * q, 25.6, 1.0), (1.2, 2.7, 3.2), 0.2), '#5a5f6a', w=0.65, brill=0.35, res=0.18, pell=taques('#5f6470', '#7a4c3a', 1.8, 0.28, 3, 0.13)); [reblo(g, g.nom('r_'), (11.8 * q, y, 4.1), (0, 0, 1), '#9a9ca6', 0.5, 0.36) for y in (24.2, 27.0)]
    for x, z, h in ((-1.8, 5.2, 0), (0.2, 1.4, 0), (-0.4, -3.0, -0.4), (0.3, -7.6, -0.8), (0, -12.4, -1)): g.posa(g.nom('d_'), rugos(caixa((x * 0.3, 0.4, z), (7.6, 0.55, 1.2), 0.25, rot((0, 1, 0), x * 1.4)), 0.1, 1.2, int(z + 20)), mescla('#6b5038', '#0c0907', np.clip((2 - z) / 13, 0, 0.92)), w=0.5, res=0.22, emet=0.3)
    for q in (-1, 1): g.posa(g.nom('d_'), tubm(np.array([(5.0 * q, 1.5, z) for z in np.linspace(9.5, -22, 60)]), 0.62, 8), '#888b96', w=0.55, brill=0.3, emet=0.25, pell=lambda V, N: hexa('#888b96') + (hexa('#0c0a0a') - hexa('#888b96')) * st(4, -12, V[:, 2])[:, None])
    cadena(g, 'cd', [(-14.6, 23.4, 4.0), (-14.6, 19.6, 4.2)], '#6b6f7a', 0.9); llanterna(g, 'll', (-14.6, 15.4, 4.2), np.eye(3), 0.72, '#5d5a58', ('#ff9a2e', '#ffd070', '#fff6d8'), 0.8, w=0.7); return g

def porta_fons():
    """Pedra negra d'una sola peça, amb signes que encara fan llum."""
    g = Peca(PAL['fons'], 12); dins(g, '#1a1d30', '#030306'); llindar(g); brancals(g, 11.8, 2.9, files=2); dovelles(g, re=14.6, n=5, clau=2.6, tall=0.24); q = lambda x, y, z=3.3: A(x, y, z)
    for x in (-1, 1): [g.raya([q(x * 11.8 + a * 0.8, y0 + b * 0.8, 3.12) for a, b in S_], 0.7, marge=2.5, c='#9dbeff', a=0.95) for y0, F in ((11.2, ([(-1.3, 1.9), (1.3, 0.7), (-1.3, -0.5), (1.3, -1.7)],)), (5.6, ([(0, 1.9), (1.5, 0), (0, -1.9), (-1.5, 0), (0, 1.9)], [(-0.12, 0), (0.12, 0)]))) for S_ in F]; g.glow(A(x * 11.8, 8.5, 3.4), 6.5, '#8fb4ff', 0.30)
    c = A(0, 27.2, 4.4); g.posa('ull', torn([(0, -0.6), (3.3, -0.6), (3.5, 0), (2.9, 0.55), (0, 0.45)], c, rot((1, 0, 0), 68)), '#2a2f45', w=0.75, res=0.16); g.posa('iris', torn([(0, 0), (2.3, 0), (2.1, 0.4), (0, 0.5)], c + A(0, 0.3, 0.5), rot((1, 0, 0), 68)), '#9dbeff', w=0.5, emet=0.9, res=0.14); g.posa('nina', ovoide(c + A(0, 0.55, 1.0), (0.55, 1.75, 0.35), rot((1, 0, 0), -22)), '#0a0c16', w=0, pla=1, res=0.1); g.fanal(c + A(0, 0, 5), '#8fb4ff', 0.6, 8); g.glow(c, 9, '#8fb4ff', 0.42); return g

def porta_pou():
    """El Pou: un corriol amb la corda sempre humida i una claror lila que puja de baix."""
    g = Peca(PAL['pou'], 15, U=52, alt=50, y0=36); R = g.rg; dins(g, '#241f30', '#050407'); brancals(g, 12.4, 2.8); dovelles(g, 9.6, 15.0, 9); B = ('#6f5440', '#4a3629')
    for i in range(13): a = i * 2 * np.pi / 13; c = A(np.sin(a) * 9.6, 2.6 + R.uniform(-0.15, 0.25), 9.5 + np.cos(a) * 9.6 * 0.86); col = g.pedra(); sd = int(R.integers(999)); g.paret(cares(rugos(caixa(c, (2.35, 2.7, 1.7), 0.6, rot((0, 1, 0), np.degrees(a))), 0.12, 1.6, sd), 2.0, 0.24, sd, bloc=True), col[0], w=0.78, res=0.22, pell=g.pellparet(*col, sd))
    g.posa('fo', torn([(0, 0), (8.6, 0), (8.6, 0.3), (0, 0.3)], (0, 0.6, 9.5)), '#1a1030', w=0, emet=1, res=0.4, pell=lambda V, N: hexa('#0c0814') + (hexa('#8a4fe0') - hexa('#0c0814')) * st(8, 0, np.hypot(V[:, 0], V[:, 2] - 9.5))[:, None])
    for q in (-1, 1): g.paret(cares(rugos(caixa((11.4 * q, 11.5, 9.5), (1.1, 11.5, 1.3), 0.3, rot((0, 0, 1), 1.5 * q)), 0.1, 1.5, 5), 2.0, 0.2, 4, bloc=True), B[0], w=0.8, res=0.2, pell=taques(*B, 1.7, 0.16, 4 + q, 0.14, (0.5, 3.2, 0.5)))
    g.paret(rugos(con((-14, 20.4, 9.5), (13, 20.4, 9.5), 1.7, 1.7), 0.08, 1.4, 3), B[0], w=0.8, res=0.2, pell=taques(*B, 1.7, 0.16, 7, 0.14, (3.2, 0.5, 0.5))); [corda(g, g.nom('c_'), np.array([A(-3.2 + 0.2 * t + 0.0 * k, 20.4 + 2.2 * np.sin(t), 9.5 + 2.2 * np.cos(t)) for t in np.linspace(0, 6.28 * 5, 160)]), 0.52, '#a08a5a', w=0.4) for k in (0,)]; corda(g, 'cb', np.array([A(3.1, y, 11.7) for y in np.linspace(20.4, 9.0, 40)]), 0.5, '#a08a5a', w=0.4)
    g.paret(tub([(13, 20.4, 9.5), (15.2, 20.4, 9.5), (15.4, 16.4, 9.9), (17.4, 16.2, 9.9)], 0.62, k=0.2), '#5f636e', w=0.7, brill=0.4, res=0.17); c = A(3.1, 3.6, 11.7); g.posa('ga', treu(torn([(0, 0), (2.1, 0), (2.7, 4.2), (0, 4.2)], c), torn([(0, 0.6), (1.8, 0.6), (2.3, 5), (0, 5)], c)), B[0], w=0.72, res=0.16, pell=taques(*B, 1.4, 0.16, 9, 0.14, (0.5, 2.6, 0.5))); [g.posa(g.nom('a_'), aro(c + A(0, y, 0), r - 0.15, r + 0.16, 0.24), '#5f636e', w=0.5, brill=0.4, res=0.14) for y, r in ((0.9, 2.25), (3.4, 2.62))]; g.posa('an', tubm(np.array([c + A(2.6 * np.cos(t), 4.0 + 1.9 * np.sin(t), 0) for t in np.linspace(0, np.pi, 16)]), 0.26, 7), '#5f636e', w=0.5)
    g.fanal(A(0, 4, 9.5), '#a35cff', 1.0, 12); g.glow(A(0, 5, 9), 13, '#a35cff', 0.42); return g

def reixa():
    """Rastell de ferro que tanca la porta mentre hi ha enemics."""
    g = Peca(PAL['cripta'], 13, U=30, alt=34, y0=26); F = '#6a6d78'; pe = taques(F, '#7d4f3a', 2.0, 0.24, 5, 0.13)
    for i, x in enumerate((-7.2, -3.6, 0, 3.6, 7.2)): g.posa(g.nom('v_'), U(con((x, 1.6, 0), (x, 27, 0), 0.78, 0.78), con((x, 1.8, 0), (x, -0.2, 0.1), 0.95, 0.05), k=0.15), F, w=0.72, brill=0.4, res=0.17, pell=pe)
    for y in (5.0, 11.0, 17.0, 23.0): g.posa(g.nom('h_'), rugos(caixa((0, y, 0.55), (9.6, 0.72, 0.42), 0.2), 0.04, 1.0, int(y)), F, w=0.68, brill=0.4, res=0.17, pell=pe); [reblo(g, g.nom('r_'), (x, y, 1.05), (0, 0, 1), '#a4a7b2', 0.52, 0.34) for x in (-7.2, -3.6, 0, 3.6, 7.2)]
    return g

# --- llums de paret. `costat`: penja d'un braç que surt de la paret esquerra; si no, és a la paret del fons.
BLAU, CALID, FRED = ('#2fc4ff', '#8ceeff', '#ffffff'), ('#ff7a1e', '#ffc24a', '#fff3c4'), ('#5f86ff', '#a9c4ff', '#ffffff')

def llum(tipus, costat=False, cols=CALID):
    g = Peca(PAL['cripta'], 14, U=34, alt=40, y0=30); F = '#54565f'; pe = taques(F, '#7d4f3a', 1.8, 0.28, 5, 0.13); fe = dict(w=0.7, brill=0.35, res=0.15, pell=pe)
    if costat: g.posa('pl', caixa((-1.2, 23.6, 0), (1.6, 0.6, 2.2), 0.2), F, **fe); g.posa('br', tub([(-1.2, 24.2, 0), (2.0, 25.6, 0), (5.2, 25.4, 0), (6.6, 23.6, 0)], (0.7, 0.62, 0.55, 0.5), k=0.3), F, **fe); g.posa('tb', tub([(0.4, 22.6, 0), (2.4, 23.4, 0), (3.6, 25.2, 0)], 0.4, k=0.2), F, **fe); o = A(6.6, 14.6, 0)
    else: g.posa('pl', placa([(-1.7, -3.4), (1.7, -3.4), (1.7, 2.6), (0, 4.0), (-1.7, 2.6)][::1], 0.4, (0, 11.6, 0.7), r=0.15), F, **fe); g.posa('br', tub([(0, 9.4, 0.8), (0, 9.0, 3.0), (0, 11.0, 4.6)], (0.7, 0.62, 0.7), k=0.3), F, **fe); [reblo(g, g.nom('r_'), (0, y, 1.2), (0, 0, 1), '#a4a7b2', 0.5, 0.34) for y in (13.8, 9.2)]; o = A(0, 12.6, 4.8)
    if tipus == 'torxa':
        if costat: o = A(6.6, 17.4, 0); [g.posa(g.nom('c_'), con(o + A(np.sin(a) * 2.0, 0.6, np.cos(a) * 2.0), (6.6, 23.4, 0), 0.2, 0.2), F, w=0.5, brill=0.3, res=0.12) for a in (0.5, 2.6, 4.7)]
        g.posa('cp', treu(torn([(0, -2.0), (0.8, -1.9), (1.9, -0.8), (2.5, 0.8), (2.6, 1.4), (0, 1.4)], o), torn([(0, 0.4), (2.1, 0.7), (2.2, 2), (0, 2)], o)), F, **fe); g.posa('an', aro(o + A(0, 0.9, 0), 2.35, 2.95, 0.36), '#8b8d98', w=0.6, brill=0.45, res=0.14); [g.posa(g.nom('b_'), cares(ovoide(o + A(x, 0.9, z), (0.95, 0.7, 0.9)), 1.0, 0.3, k), '#3a2a24', w=0.4, res=0.14) for k, (x, z) in enumerate(((-0.9, 0.4), (0.9, 0.5), (0, -0.7), (0.1, 1.0)))]
        flama3(g, 'f', o + A(0, 0.9, 0.2), 8.6, cols, 0.92, 0.1); g.fanal(o + A(0, 3.6, 2), cols[0], 1.0, 9); g.glow(o + A(0, 3.8, 0), 11, cols[0], 0.44); g.glow(o + A(0, 2.8, 0), 4.6, cols[1], 0.42)
    elif tipus == 'oli':
        if not costat: o = o + A(0, 0.4, 0.4)
        llanterna(g, 'll', o + A(0, 1.6 if costat else 1.2, 0), np.eye(3), 1.12, '#6a5a3e', cols, 1.0, w=0.75)
    elif tipus == 'brasa':
        if costat: o = A(6.6, 16.6, 0); [cadena(g, g.nom('c_'), [o + A(np.sin(a) * 2.5, 1.8, np.cos(a) * 2.5), A(6.6, 23.4, 0)], F, 0.7, w=0.4) for a in (0.5, 2.6, 4.7)]
        g.posa('fo', torn([(0, -1.6), (1.6, -1.5), (2.2, -0.6), (0, -0.6)], o), F, **fe); [g.posa(g.nom('v_'), tub([o + A(np.sin(a) * 1.5, -1.2, np.cos(a) * 1.5), o + A(np.sin(a) * 2.6, 0.6, np.cos(a) * 2.6), o + A(np.sin(a) * 2.9, 2.6, np.cos(a) * 2.9)], 0.3, k=0.1), F, w=0.5, brill=0.35, res=0.13) for a in np.arange(8) * np.pi / 4 + 0.2]; g.posa('a1', aro(o + A(0, 2.4, 0), 2.6, 3.15, 0.34), F, w=0.6, brill=0.4, res=0.14); r = np.random.default_rng(3)
        [g.posa(g.nom('b_'), cares(ovoide(o + A(r.uniform(-1.5, 1.5), 0.4 + r.uniform(0, 1.9), r.uniform(-1.4, 1.6)), (1.0, 0.85, 1.0)), 1.1, 0.4, k), ('#ff8a2e', '#ffb84a', '#d9501c')[k % 3], w=0.45, emet=0.7, res=0.14) for k in range(14)]; flama3(g, 'f', o + A(0.2, 2.0, 0.4), 5.4, cols, 1.1, 0.1); g.fanal(o + A(0, 3.2, 2), cols[0], 1.0, 9); g.glow(o + A(0, 2.4, 0), 10.5, cols[0], 0.46)
    elif tipus == 'bolet':
        g.P = []; g.T = []; L = ((0, 0, 3.6, 1.0), (-3.4, -3.0, 2.4, 0.8), (3.2, -3.8, 2.1, 0.8), (1.4, 4.0, 1.9, 0.7)); o = A(2.0, 19.0, 0) if costat else A(0, 12.2, 1.6)
        for k, (dx, dy, r, h) in enumerate(L):
            if costat: p = A(1.2 + r * 0.75 + (0.9 if k == 0 else 0), 23.4 - k * 0.3, dx * 1.5); a = A(-1.0, p[1] - 3.4, p[2])
            else: p = o + A(dx, dy, r * 0.62); a = A(p[0] * 0.6, p[1] - 3.2 * h, 0.2)
            g.posa(g.nom('p_'), tub([a, (a + p) / 2 + A(0, -0.7, 0.3), p + A(0, -0.5, 0)], (r * 0.30, r * 0.26, r * 0.24), k=0.2), '#c9c7a0', w=0.6, res=0.15); g.posa(g.nom('b_'), torn([(0, -0.35 * r), (r * 0.55, -0.32 * r), (r, -0.12 * r), (r * 0.94, 0.18 * r), (r * 0.6, 0.52 * r), (0, 0.66 * r)], p, rot((1, 0, 0), 12)), '#86a83e', w=0.72, emet=0.12, res=0.13, pell=lambda V, N, p=p, r=r: hexa('#5f8436') + (hexa('#ecfbb0') - hexa('#5f8436')) * np.maximum(0.55 * st(0.80, 1.0, np.hypot(V[:, 0] - p[0], V[:, 2] - p[2]) / r), st(0.26, 0.31, soroll3(V * 1.25, 5 + k)))[:, None]); g.glow(p, r * 2.6, '#b7f26a', 0.36)
        g.fanal((A(5, 25, 6) if costat else o + A(0, 1, 6)), '#b7f26a', 0.6, 8)
    elif tipus == 'cristall':
        if costat: o = A(6.6, 19.0, 0); C = ((0, 0, 0, -1.0, 0, 8.2, 1.7), (-1.6, 0.4, 0.4, -0.9, -0.25, 5.6, 1.2), (1.5, 0.5, 0.3, -0.9, 0.3, 5.0, 1.1)); g.posa('ar', aro(o + A(0, 1.2, 0), 1.7, 2.4, 0.5), F, **fe); [g.posa(g.nom('c_'), con(o + A(np.sin(a) * 2.0, 1.4, np.cos(a) * 2.0), (6.6, 23.6, 0), 0.22, 0.22), F, w=0.5, brill=0.3, res=0.12) for a in (0.5, 2.6, 4.7)]
        else: C = ((0, 0, 0, 1.0, 0, 9.0, 1.8), (-1.8, -0.2, 0.3, 0.9, -0.36, 6.4, 1.3), (1.8, -0.2, 0.4, 0.9, 0.38, 5.8, 1.25), (0.4, -0.4, 1.4, 0.8, 0.1, 4.4, 1.1)); g.posa('ar', aro(o + A(0, 0.2, 0), 2.0, 2.8, 0.55), F, **fe)
        [g.posa(g.nom('g_'), gemma(o + A(dx, dy, dz), (ex, ey, 0.25), l, r, 6, k + 2), ('#c6b2ff', '#a78df0', '#8f74e0', '#b7a0fa')[k % 4], w=0.62, brill=0.5, emet=0.42) for k, (dx, dy, dz, ey, ex, l, r) in enumerate(C)]; m = o + A(0, -3 if costat else 4, 0); g.fanal(m + A(0, 0, 5), '#c9a8ff', 0.7, 8); g.glow(m, 11, '#c9a8ff', 0.46)
    return g

FA = {'porta_' + k: globals()['porta_' + k] for k in ('cripta', 'panta', 'brasa', 'geoda', 'torre', 'vetlla', 'mina', 'fons', 'pou')}; FA['reixa'] = reixa
for n_, (t_, c_) in dict(blau=('torxa', BLAU), calid=('torxa', CALID), fred=('torxa', FRED), oli=('oli', CALID), brasa=('brasa', CALID), bolet=('bolet', CALID), cristall=('cristall', CALID)).items():
    FA['llum_' + n_] = lambda t_=t_, c_=c_: llum(t_, False, c_); FA['llum_' + n_ + '_c'] = lambda t_=t_, c_=c_: llum(t_, True, c_)
def fes(v): return FA[v]()
NOMS = {'porta_cripta': 'porta_cripta', 'porta_panta': 'porta_panta', 'porta_brasa': 'porta_brasa', 'porta_geoda': 'porta_geoda', 'porta_torre': 'porta_torre', 'porta_vetlla': 'porta_vetlla', 'porta_mina': 'porta_mina', 'porta_fons': 'porta_fons', 'porta_pou': 'porta_pou', 'reixa': 'reixa', 'llum_blau': 'llum_blau', 'llum_blau_c': 'llum_blau_c', 'llum_calid': 'llum_calid', 'llum_calid_c': 'llum_calid_c', 'llum_fred': 'llum_fred', 'llum_fred_c': 'llum_fred_c', 'llum_oli': 'llum_oli', 'llum_oli_c': 'llum_oli_c', 'llum_brasa': 'llum_brasa', 'llum_brasa_c': 'llum_brasa_c', 'llum_bolet': 'llum_bolet', 'llum_bolet_c': 'llum_bolet_c', 'llum_cristall': 'llum_cristall', 'llum_cristall_c': 'llum_cristall_c'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
