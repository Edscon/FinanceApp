# El Drac: la bèstia de foc del correfoc. L'última nit van carregar-li massa pólvora i no s'ha apagat mai. Qui el portava encara és a dins: per la reixa de la
# panxa s'hi veuen dues brases, i les botes li fumegen.
from peces import *
from mira import Figura, hexa, st

ESC, ESC2, CANT, PANXA, PANXA2, ALA, ALA2, BANYA, BOCA, DENT, FE, FOC, CUIR = '#3d4354', '#252837', '#c4663a', '#b9743c', '#7c4428', '#7a2c2c', '#4a1e24', '#c23a26', '#b5402c', '#eadfc0', '#5a5560', '#ffb347', '#57413a'


def escates(g, nom, punt, radi, NR, n, L=1.8, s=5, res=(380, 170), alt=0.8, c1=ESC, c2=ESC2, vora=CANT, crema=0.0, **k):
    """Escates que munten l'una sobre l'altra, amb el cantell encès. punt(angle, t, gruix): on cau cada punt; radi(t): amplada, per saber quantes n'hi caben."""
    NU, NV = res; a = -np.arange(NU) / NU * 2 * np.pi; t = np.linspace(0.0, 1, NV); AA, TT = np.meshgrid(a, t, indexing='ij'); q = TT * NR; j0 = np.minimum(np.floor(q).astype(int), NR - 1); R = np.random.default_rng(s); q0 = R.random(NR); to = R.random((NR, 60))
    r0 = np.array([float(radi((j + 0.9) / NR)) for j in range(NR)]); n_ = np.maximum(6, np.round(n * r0 / r0.max())).astype(int); s_, r_, k_, fet = np.zeros_like(q), np.zeros_like(q), np.zeros_like(q), np.zeros(q.shape, bool)
    for dj in (1, 0):
        j = np.maximum(j0 - dj, 0); nj = n_[j]; u = AA / (2 * np.pi) * nj + q0[j]; i = np.floor(u).astype(int) % nj; x = np.abs((u % 1) - 0.5) * 2; e = (q - j) / L; f = np.maximum(e - 0.34, 0) / 0.66; rr = np.maximum(x * 0.72 + f * 0.86, np.hypot(x, f) * 0.92); z = ((rr < 1) | (dj == 0)) & ~fet
        s_[z], r_[z], k_[z], fet = e[z], rr[z], to[j, i][z], fet | z
    al = 0.10 + alt * s_ - 0.25 * st(0.74, 1.0, r_); V = punt(AA, TT, al).reshape(-1, 3)
    c = hexa(c1) * (0.78 + 0.40 * k_.reshape(-1, 1)); so = soroll3(V * 0.4, 3) * 0.6 + soroll3(V * 1.1, 5) * 0.4; c += (hexa(c2) - c) * (st(0.55, 0.05, s_).reshape(-1, 1) * 0.6); c += (hexa('#17131a') - c) * (st(0.12, 0.34, so) * 0.55)[:, None]
    ed = (st(0.78, 0.86, r_) * st(0.34, 0.5, s_)).reshape(-1) * st(-0.34, -0.1, so); c += (hexa(vora) - c) * ed[:, None] * 0.85
    if crema: f = soroll3(V * 0.26, 11) + 0.25 * soroll3(V * 1.2, 2); c += (hexa('#ff8a2c') - c) * (st(crema, crema + 0.05, f))[:, None]; c += (hexa('#1a0d0c') - c) * st(crema + 0.07, crema + 0.10, f)[:, None]
    g.posa(nom, graella(V.reshape(NU, NV, 3), True), c1, w=1.1, rev='#120e12', pell=lambda V_, N: c, brill=0.15, **k)


def ala(g, s, W, S_, F, nom='', mal=False, forats=()):
    """Ala de ratpenat feta de canya i lona, amb pedaços."""
    E = [S_] + F; R = np.random.default_rng(3 + s)
    for i in range(len(E) - 1):
        a, b = E[i], E[i + 1]; G = np.zeros((21, 17, 3)); fe = 0.02 if i == 0 else 0.24
        if mal and i: fe = (0, 0.90, 0.72, 0.93, 0.62)[i]
        for u in range(21):
            t = u / 20; e = a * (1 - t) + b * t; m = 1 - fe * np.sin(np.pi * t) ** (0.8 if not mal else 0.30) - (0.07 * R.uniform(0, 1) if 0 < u < 20 and i else 0)
            for w in range(17): q = w / 16 * m; G[u, w] = W + (e - W) * q + A(0, 0, -1.4 * np.sin(np.pi * t) * np.sin(np.pi * min(1, q)) ** 0.7)
        so = lambda V, N: (lambda c: c + (hexa('#1f1216') - c) * (st(0.05, 0.4, soroll3(V * 0.5, 4 + i)) * 0.6)[:, None])(hexa(ALA) + (hexa('#a34a34') - hexa(ALA)) * st(0.35, 0.95, np.linalg.norm(V - W, axis=1) / 15)[:, None] * 0.6); g.posa('mem%d%d' % (s, i), graella(fina(G, 2)), ALA, rev=ALA2, w=0.95, grup='ala%d' % s, plec=0.0, pell=so)
    for i, f in enumerate(F[1:] if len(F) > 3 else F): g.posa('osa%d%d' % (s, i), tubm(corba([W, W * 0.5 + f * 0.5 + A(0.5 * s, 0.8, 0.5), f], pas=8), np.linspace(0.62, 0.2, 17), 8), '#9a7148', w=0.7); g.posa('punt%d%d' % (s, i), con(f, f + (f - W) / np.linalg.norm(f - W) * 1.3, 0.34, 0.05), DENT, w=0.55, res=0.09)
    g.posa('hum%d' % s, tubm(corba([S_, (S_ + W) / 2 + A(1.4 * s, -0.4, -0.2), W], pas=8), np.linspace(1.35, 0.85, 17), 10), ESC2, w=0.95); g.posa('urpa%d' % s, tubm(corba([W, W + A(0.7 * s, 1.8, 0.6), W + A(0.1 * s, 3.8, 1.6)], pas=7), np.linspace(0.8, 0.06, 15), 9), DENT, w=0.75)
    for t in (0.3, 0.55, 0.8): p = S_ * (1 - t) + W * t + A(1.4 * s * 4 * t * (1 - t), -0.4, 0); corda(g, 'lli%d%d' % (s, t * 100), [p + A(-0.9, 0.5, 0.9), p + A(0, -0.2, 1.35), p + A(0.9, -0.7, 0.8)], 0.2, '#b7a06a', w=0.45)
    # un pedaç cosit
    if not mal:
        c = W * 0.42 + F[2] * 0.33 + F[1] * 0.25 + A(0, 0, 0.35); B = base((0.25 * s, 1, 0), (0.15 * s, 0, 1)); g.posa('ped%d' % s, placa([(-1.7, -1.4), (1.5, -1.7), (1.8, 1.2), (-1.4, 1.6)], 0.14, c, B, r=0.05), '#9b7f52' if s > 0 else '#4d6660', w=0.7, res=0.12)
        for x, y in ((-1.7, 0.2), (0.2, 1.5), (1.75, -0.2), (-0.1, -1.6)): g.raya([c + B @ A(x * 0.72, y * 0.72, 0.3), c + B @ A(x * 1.22, y * 1.22, 0.3)], 0.24, marge=0.9)


def bengala(g, nom, p, d, l=3.4, viu=1.0, s=1):
    """Un canó de pirotècnia lligat a la forca, encès: guspires que li surten de la punta."""
    d = A(*d) / np.linalg.norm(d); B = base(d, (0.2, 0.3, 1)); q = p + d * l
    g.posa(nom, con(p - d * 0.6, q, 0.72, 0.72), '#c9b083', w=0.75, res=0.1, pell=lambda V, N: np.where((np.floor(((V - p) @ d) / 0.95).astype(int) % 2 == 0)[:, None], hexa('#a8332c'), hexa('#d9c79c')) * (1 - 0.62 * st(l - 1.6, l, (V - p) @ d))[:, None]); g.posa(nom + 'b', ovoide(q, (0.62, 0.3, 0.62), B), '#ffe9a8', w=0, emet=1, res=0.07)
    R = np.random.default_rng(s); n = int(26 * viu)
    for i in range(n):
        a, b = R.uniform(0, 6.28), R.uniform(0.0, 0.75) ** 0.8; u = d * np.cos(b * 1.3) + B @ A(np.sin(a), 0, np.cos(a)) * np.sin(b * 1.3); r0, r1 = R.uniform(0.6, 3.6) * viu, R.uniform(0.6, 1.5); o = q + u * r0 + A(0, -0.05 * r0 * r0, 0); g.posa(nom + 'g%d' % i, con(o, o + u * r1 + A(0, -0.12 * r0, 0), 0.17, 0.03), ('#fff2c4', '#ffc85e', '#ff8c33')[i % 3], w=0, emet=1, res=0.05, ombra=0)
    g.glow(q + d * 1.0, 5.2 * viu, '#ff8a2a', 0.42); g.glow(q + d * 0.4, 2.4 * viu, '#fff0b8', 0.65); g.fanal(q + d * 1.4, FOC, 0.9 * viu, 6.0)


def testa(g, c, T, obre=32, mal=False, foc=1.0):
    X = lambda *w: c + T @ A(*w); loc = lambda V: (V - c) @ T
    dalt = U(ovoide(X(0, 1.9, -0.5), (3.7, 3.3, 3.7), T), con(X(0, 1.5, 1.6), X(0, 1.05, 6.2), 2.8, 1.95), ovoide(X(0, 1.2, 7.2), (2.15, 1.65, 1.8), T), con(X(0, 0.9, 8.4), X(0, -0.9, 9.4), 1.05, 0.3), *[ovoide(X(1.2 * s, 2.35, 7.3), (0.95, 0.9, 1.15), T) for s in (-1, 1)], *[con(X(1.5 * s, 3.3, 3.6), X(2.9 * s, 4.1, -0.4), 0.75, 1.2) for s in (-1, 1)], k=0.8); dalt = treu(dalt, pla(X(0, -0.1, 0), T @ A(0, 1, 0)), pla(X(0, 0, 11), T @ A(0, 0, -1)), k=0.2); dalt = U(dalt, con(X(0, 0.5, 8.6), X(0, -1.3, 9.2), 0.8, 0.12), k=0.4)
    def pd(V, N):
        L, n = loc(V), N @ T; b = soroll3(V * 0.7, 9); C = hexa(ESC) * (0.95 + 0.25 * st(-0.2, 0.3, soroll3(V * 1.5, 2)))[:, None]; C += (hexa('#17131a') - C) * (st(0.08, 0.34, b) * 0.6)[:, None]; C += (hexa(CANT) - C) * (st(5.2, 8.2, L[:, 2] - 0.8 * L[:, 1]) * 0.75)[:, None]; bo = st(-0.35, -0.6, n[:, 1]) * st(-2.4, -1.2, L[:, 2]) * st(0.4, 0.15, L[:, 1]); return C + (hexa(BOCA) - C) * bo[:, None]
    g.posa('cap', rugos(dalt, 0.07, 0.8, 3), ESC, w=1.08, res=0.12, pell=pd, brill=0.2)
    Tm = T @ rot((1, 0, 0), obre) @ (rot((0, 0, 1), 11) if mal else np.eye(3)); h = X(0, -0.2, -0.9); Y = lambda *w: h + Tm @ A(*w); lm = lambda V: (V - h) @ Tm; bx = U(ovoide(Y(0, -0.8, 0.8), (3.2, 1.7, 2.8), Tm), con(Y(0, -0.8, 2.0), Y(0, -0.6, 6.6), 2.3, 1.6), ovoide(Y(0, -0.75, 7.2), (1.75, 1.25, 1.5), Tm), con(Y(0, -1.2, 7.4), Y(0, -3.0, 7.9), 1.0, 0.25), k=0.8); bx = treu(bx, pla(Y(0, 0, 0), Tm @ A(0, -1, 0)), k=0.2); bx = treu(bx, U(ovoide(Y(0, 0.25, 2.2), (2.35, 1.1, 2.5), Tm), con(Y(0, 0.3, 2.6), Y(0, 0.4, 6.8), 1.6, 1.0), k=0.5), k=0.2)
    def pb(V, N): L, n = lm(V), N @ Tm; C = hexa(PANXA) * (0.9 + 0.2 * st(-0.2, 0.3, soroll3(V, 2)))[:, None]; C += (hexa(PANXA2) - C) * (st(0.0, 0.25, soroll3(V * 0.7, 4)) * 0.8)[:, None]; bo = st(0.25, 0.5, n[:, 1]) * st(-0.8, -0.45, L[:, 1] + 0.35); return C + (hexa(BOCA) - C) * bo[:, None]
    g.posa('barra', bx, PANXA, w=1.02, res=0.12, pell=pb); R = np.random.default_rng(3); w_ = lambda z: np.interp(z, [0, 2, 5, 7, 8.4], [3.2, 2.75, 2.1, 2.0, 1.2])
    for s in (-1, 1):
        for i, z in enumerate((2.0, 3.6, 5.2, 6.8, 8.0)):
            if mal and (s, i) in ((-1, 1), (1, 3)): continue
            l = (1.2, 1.5, 1.4, 2.3, 1.2)[i] * R.uniform(0.9, 1.1); p = X(s * (w_(z) - 0.45), 0.12, z); g.posa('dd%d%d' % (s, i), con(p, p + T @ A(-0.1 * s, -l, 0.1), 0.52, 0.07), DENT, w=0.58, res=0.08, brill=0.15)
        for i, z in enumerate((2.6, 4.2, 5.8, 7.2)): l = (1.1, 1.3, 1.2, 1.9)[i] * R.uniform(0.9, 1.1); p = Y(s * (w_(z) * 0.92 - 0.5), -0.12, z); g.posa('db%d%d' % (s, i), con(p, p + Tm @ A(-0.06 * s, l, 0.05), 0.5, 0.07), DENT, w=0.58, res=0.08, brill=0.15)
        reblo(g, 'fr%d' % s, X(3.35 * s, -0.1, -0.8), T @ A(s, 0, 0), FE, 0.8, 0.6); g.posa('nas%d' % s, ovoide(X(1.45 * s, 2.55, 8.0), (0.42, 0.42, 0.42), T), '#ff7a24', w=0, emet=1, res=0.06)
        # ulls de vidre amb una brasa a dins
        e, n = toca(dalt, X(2.3 * s, 2.55, 2.1), T @ A(-0.85 * s, -0.1, -0.45)); B = base(T @ A(0, 1, 0), n + T @ A(0, 0, 0.35)); u = lambda *w: e + B @ A(*w); viu = not (mal and s == -1)
        g.posa('ull%d' % s, ovoide(u(0, 0, 0.0), (1.15, 0.82, 0.5), B @ rot((0, 0, 1), 16 * s)), '#ffc04a' if viu else '#1a1216', w=0.8, emet=1 if viu else 0, res=0.07); viu and g.posa('ni%d' % s, ovoide(u(-0.1 * s, 0, 0.42), (0.17, 0.66, 0.16), B), '#2a0c08', w=0, pla=1, emet=1, res=0.05); viu and g.glow(u(0, 0, 0.9), 2.7, '#ff9a30', 0.5)
        g.posa('ce%d' % s, tubm(corba([u(-1.7 * s, -0.25, 0.45), u(-0.8 * s, 0.42, 0.85), u(0.4 * s, 0.98, 0.8), u(1.9 * s, 1.7, 0.1)], pas=7), np.interp(np.linspace(0, 1, 22), [0, 0.3, 0.7, 1], [0.35, 0.7, 0.8, 0.4]), 10), ESC2, w=0.8)
        # banyes: la gran cap enrere i dues de petites a la galta
        gran = [X(2.3 * s, 4.0, -0.8), X(3.6 * s, 6.6, -2.0), X(4.9 * s, 9.2, -4.0), X(4.4 * s, 12.2, -5.0)]; pc = lambda V, N: hexa(BANYA) + (hexa('#2a1518') - hexa(BANYA)) * st(5.0, 11.5, loc(V)[:, 1])[:, None]
        P = corba(gran, pas=9); P = P[:15] if mal and s == 1 else P; g.posa('ba%d' % s, tubm(P, np.interp(np.linspace(0, 1, 28), [0, 0.4, 1], [1.35, 1.0, 0.1])[:len(P)], 12), BANYA, w=0.9, pell=pc); [g.raya(P[k] + (B @ A(0, 0, 0)) * 0 + (g.R.T @ np.stack([np.cos(np.linspace(0.2, 2.9, 7)) * 1.0, np.zeros(7), np.sin(np.linspace(0.2, 2.9, 7)) * 1.0])).T * np.interp(k / 27, [0, 0.4, 1], [1.4, 1.05, 0.1]), 0.2, marge=0.8) for k in (4, 8, 12)]
        for i, (a, b) in enumerate((((3.1, 0.9, -1.6), (6.0, 1.8, -4.0)), ((3.0, 2.4, -2.4), (5.8, 4.9, -5.0)))): g.posa('bg%d%d' % (s, i), tubm(corba([X(a[0] * s, a[1], a[2]), X((a[0] + b[0]) / 2 * s, (a[1] + b[1]) / 2 - 0.5, (a[2] + b[2]) / 2), X(b[0] * s, b[1], b[2])], pas=8), np.linspace(1.0, 0.08, 17), 10), BANYA, w=0.8, pell=lambda V, N: hexa(BANYA) + (hexa('#2a1518') - hexa(BANYA)) * st(3.6, 6.0, np.abs(loc(V)[:, 0]))[:, None])
    for i, (y, z, l) in enumerate(((3.9, 3.6, 1.7), (4.8, 1.4, 2.5), (5.2, -1.2, 3.1))): B = np.stack([T @ A(0, 0, 1), T @ A(0, 1, 0), T @ A(1, 0, 0)], 1); g.posa('cr%d' % i, placa(np.array([(-1.1, -0.6), (1.1, -0.6), (0.35, 0.5), (-0.7, 1.15)]) * l * 0.75, 0.24, X(0, y - 0.35, z), B, r=0.05, suau=True), BANYA, w=0.75, res=0.1)
    if foc: p = X(0, -1.3, 1.0); g.posa('gola', ovoide(p, (2.0, 1.3, 1.3), T), '#ffdf8a', w=0, emet=1, res=0.1); g.posa('gola2', ovoide(X(0, -1.2, 2.6), (1.5, 0.9, 1.3), T), '#ff9b3a', w=0, emet=1, res=0.1); g.fanal(X(0, -1.2, 4.6), FOC, 1.0 * foc, 6.0); g.glow(X(0, -1.4, 3.6), 7.0, '#ff7a1e', 0.46 * foc); g.glow(X(0, -1.3, 2.4), 3.4, '#fff0b8', 0.5 * foc)
    return X


def fes(v=0):
    """v: 0, passeja; 1, traca: ales obertes i tots els canons encesos; 2, ferit: una ala que ja només és el filferro i una banya trencada; 3, ferit i amb la traca encesa."""
    foc, mal = v in (1, 3), v in (2, 3); g = Figura(gir=-20, cap=7, U=62 if foc else 52, alt=54, y0=48.5); R = np.random.default_rng(6)
    # --- les botes de qui el porta, socarrimades, i els camals que fumegen
    for s, x, z, a in ((-1, -3.2, 2.0, -20), (1, 3.4, 3.4, 24)) if not foc else ((-1, -4.8, 2.4, -34), (1, 4.8, 3.6, 34)):
        t = bota(g, 'bota%d' % s, (x, 0, z), a, '#3a2f30', 1.35, 2.9); g.posa('cama%d' % s, con(t, (x * 0.62, 8.0, 0.4), 1.75, 2.3), '#4a3b3a', w=0.95, res=0.14, pell=taques('#4a3b3a', '#241a1c', 1.6, 0.05, 4 + s)); g.posa('voraf%d' % s, torn([(1.2, -0.2), (1.9, -0.25), (2.05, 0.2), (1.2, 0.3)], t + A(0, 0.4, 0), ang=lambda a_, r, y: 1 + 0.1 * np.sin(7 * a_)), '#ff8a30', w=0.45, emet=0.9, res=0.11); g.glow(t + A(0, 0.4, 0.8), 2.6, '#ff7a1e', 0.35)
    n0 = marca(g)
    # --- cua, amb un canó lligat a la punta
    P = corba([(-3.0, 8.0, -4.6), (-9.0, 3.4, -4.8), (-14.6, 2.0, -1.6), (-16.4, 5.2, 1.4), (-14.2, 8.8, 2.2)], pas=10); g.posa('cua', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.3, 0.75, 1], [2.9, 2.0, 1.1, 0.5]), 14), ESC, w=1.0, pell=taques(ESC, ESC2, 1.3, 0.05, 7))
    for k in range(6, len(P) - 3, 5): d = P[k + 1] - P[k]; d /= np.linalg.norm(d); up = A(0, 1, -0.3) - d * (A(0, 1, -0.3) @ d); up /= np.linalg.norm(up); h = np.interp(k / len(P), [0, 1], [2.6, 1.0]); r = np.interp(k / (len(P) - 1), [0, 0.3, 0.75, 1], [2.9, 2.0, 1.1, 0.5]); g.posa('pc%d' % k, con(P[k] + up * r * 0.8, P[k] + up * (r + h) - d * 0.6, 0.8 * h / 2, 0.08), BANYA, w=0.7, res=0.1)
    d = P[-1] - P[-3]; g.posa('pal', placa([(-0.2, -0.6), (0.2, -0.6), (1.9, 1.4), (0.6, 1.5), (0, 3.6), (-0.6, 1.5), (-1.9, 1.4)], 0.3, P[-1], base(d, (0.3, 0, 1)), r=0.06), BANYA, w=0.8, res=0.1)
    # --- cos d'escates
    yk, rk, zk = [0, 0.12, 0.35, 0.62, 0.85, 1], [3.0, 4.6, 6.4, 7.7, 7.5, 6.2], [0.6, 0.5, 0.0, 0.0, 0.2, 0.3]
    def prof(t): r = np.interp(t, np.linspace(0, 1, 41), nd_suau(np.interp(np.linspace(0, 1, 41), yk, rk))); return r, r * 0.92, 22.6 - 16.4 * t, np.interp(t, yk, zk)
    def pcos(a, t, al): rx, rz, y, z0 = prof(t); return np.stack([np.sin(a) * (rx + al), y, z0 + np.cos(a) * (rz + al)], 2)
    escates(g, 'cos', pcos, lambda t: prof(np.array([t]))[0][0], 9, 19, crema=0.30 if mal else 0); cos = U(*[ovoide((0, 22.6 - 16.4 * t, float(prof(np.array([t]))[3][0])), (float(prof(np.array([t]))[0][0]), 2.4, float(prof(np.array([t]))[1][0]))) for t in np.linspace(0, 1, 9)], k=1.0)
    # faldó de lona cremada
    G = vestit(ovoide((0, 5.4, 0), (4.6, 3, 4.4)), 6.9, 2.6, (6.4, 6.0), (7.4, 6.9), (0, 0.2), None, 0.6, 11, nu=90, nv=16, s=5, passos=60); g.posa('faldo', graella(esparraca(fina(G, 3, True), 0.6, 17, 6, True, 0.05), True), '#4b2a28', rev='#1a1013', w=0.95, plec=0.4, pell=lambda V, N: (lambda c: c + (hexa('#ff8a34') - c) * (st(3.9, 2.9, V[:, 1] + soroll3(V * 1.3, 4) * 1.6) * 0.75)[:, None])(np.broadcast_to(hexa('#4b2a28'), (len(V), 3)) * (0.75 + 0.35 * st(3.0, 7.0, V[:, 1]))[:, None]))
    # --- la panxa: plaques que munten l'una sobre l'altra
    for i, y in enumerate((7.6, 10.0, 12.4, 14.8, 17.2, 19.6, 21.8)):
        t = (22.6 - y) / 16.4; rx, rz, _, z0 = (float(q[0]) for q in prof(np.array([t]))); pl = treu(ovoide((0, y, z0 + 0.7), (rx * 0.90, 2.35, rz + 1.55), rot((1, 0, 0), 9)), pla((0, 0, z0 + rz * 0.30), (0, 0, 1))); g.posa('panxa%d' % i, rugos(pl, 0.08, 1.4, 3 + i), PANXA, w=0.95, res=0.16, pell=lambda V, N, y=y: (lambda c: c + (hexa(PANXA2) - c) * (0.85 * st(0.5, -1.4, V[:, 1] - y + soroll3(V * 0.7, 6) * 0.9))[:, None])(np.broadcast_to(hexa(PANXA), (len(V), 3))))
    # la reixa: una graella de ferro i dues brases que miren
    y = 14.4; t = (22.6 - y) / 16.4; zf = float(prof(np.array([t]))[1][0]) + 2.35; B = base((0, 1, -0.02), (0.02, 0.02, 1)); P_ = lambda *w: A(0.3, y, zf) + B @ A(*w); vm = 1.35 if mal else 1.0
    g.posa('rfons', caixa(P_(0, 0, -0.1), (2.75, 1.9, 0.5), 0.3, B), '#0d080a', w=0, pla=1, res=0.12); g.posa('rmarc', treu(caixa(P_(0, 0, 0.1), (3.2, 2.35, 0.55), 0.35, B), caixa(P_(0, 0, 0.3), (2.55, 1.72, 1.8), 0.2, B)), FE, w=0.85, res=0.11, brill=0.4)
    for s in (-1, 1): g.posa('ullp%d' % s, ovoide(P_(0.98 * s, 0.05, 0.42), (0.58 * vm, 0.40 * vm, 0.12), B @ rot((0, 0, 1), 16 * s)), '#ffb24a', w=0, emet=1, res=0.05); g.glow(P_(0.98 * s, 0, 0.8), 1.9, '#ff7a1e', 0.55)
    for x in (-1.75, 0.0, 1.75): g.posa('rv%d' % (x * 100), con(P_(x, -1.8, 0.62), P_(x, 1.8, 0.62), 0.15, 0.15), FE, w=0.45, res=0.07, brill=0.3)
    for yy in (-0.9, 0.9): g.posa('rh%d' % (yy * 10), con(P_(-2.6, yy, 0.72), P_(2.6, yy, 0.72), 0.15, 0.15), FE, w=0.45, res=0.07, brill=0.3)
    for sx in (-1, 1):
        for sy in (-1, 1): reblo(g, 'rr%d%d' % (sx, sy), P_(2.9 * sx, 2.05 * sy, 0.66), B[:, 2], '#8a8590', 0.3)
    # --- coll: escates darrere, panxa davant
    top = A(1.6, 32.4, 3.4) if not foc else A(0.6, 33.0, 0.2); top = A(3.6, 29.6, 4.4) if mal else top; K = corba([(0, 20.6, 0.4), (-0.7, 24.6, 0.0), (0.2, 28.4, 0.4), top - A(0.2, 1.0, 1.4)] if not mal else [(0, 20.6, 0.4), (-0.6, 24.6, 0.2), (0.8, 28.0, 1.0), top - A(0.8, 0.6, 1.6)], pas=16); r = np.interp(np.linspace(0, 1, len(K)), [0, 0.3, 1], [5.4, 3.8, 2.9])
    D = np.gradient(K, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; FX = np.cross(D, A(0, 0, 1)); FX /= np.linalg.norm(FX, axis=1)[:, None]; FZ = np.cross(FX, D); U_ = np.linspace(1, 0, len(K)); iv = lambda t, M: np.stack([np.interp(t.ravel(), U_[::-1], M[::-1, q]).reshape(t.shape) for q in range(3)], -1)
    def pcoll(a, t, al): rr = (np.interp(t.ravel(), U_[::-1], r[::-1]).reshape(t.shape) + al)[..., None]; return iv(t, K) + (iv(t, FZ) * np.cos(a)[..., None] + iv(t, FX) * np.sin(a)[..., None]) * rr
    escates(g, 'coll', pcoll, lambda t: np.interp(t, U_[::-1], r[::-1]), 7, 15, s=8, res=(260, 130), alt=0.7)
    for i in range(4, len(K) - 4, 5):
        d = K[i + 1] - K[i]; d /= np.linalg.norm(d); f = A(0.32, 0, 1); f = f - d * (f @ d); f /= np.linalg.norm(f); B = base(d, f); g.posa('gorja%d' % i, treu(ovoide(K[i] + f * 0.55, (r[i] * 0.80, 1.75, r[i] + 0.75), B @ rot((1, 0, 0), 8)), pla(K[i] + f * r[i] * 0.35, f)), PANXA, w=0.85, res=0.14, pell=taques(PANXA, PANXA2, 1.3, 0.3, i))
        for a in (-150, -118, 118, 150): r_ = np.radians(a); o = B @ A(np.sin(r_), 0, np.cos(r_)); g.posa('ep%d%d' % (i, a), con(K[i] + o * r[i] * 0.86, K[i] + o * (r[i] + 1.1) - d * 1.0, 0.95, 0.15), ESC2, w=0.65, res=0.12)
    # --- ales
    for s in (-1, 1):
        S_ = A(5.0 * s, 20.6, -2.0)
        if foc: W = A(12.6 * s, 30.4, -2.6); F = [A(6.4 * s, 13.6, -3.4), A(12.6 * s, 11.6, -2.6), A(19.6 * s, 15.0, -0.8), A(25.0 * s, 22.6, 0.6), A(26.0 * s, 31.4, 1.4)]
        else: W = A(10.2 * s, 31.0, -3.4); F = [A(5.8 * s, 13.0, -3.8), A(9.4 * s, 10.8, -3.6), A(14.0 * s, 13.8, -2.0), A(17.0 * s, 20.4, -0.6), A(17.4 * s, 28.0, 0.4)]
        if mal and s == -1: W = A(-10.6, 27.0, -3.0); F = [A(-6.0, 12.4, -3.8), A(-9.6, 8.6, -3.6), A(-14.6, 10.6, -2.0), A(-17.8, 16.0, -0.6), A(-18.6, 22.4, 0.4)]
        ala(g, s, W, S_, F, mal=mal and s == -1)
    # --- cap i forques de ferro amb els canons
    T = rot((0, 1, 0), 16) @ rot((1, 0, 0), 10) @ rot((0, 0, 1), -5) if not foc else rot((0, 1, 0), 12) @ rot((1, 0, 0), -16) @ rot((0, 0, 1), 5); T = rot((0, 1, 0), 22) @ rot((1, 0, 0), 24) @ rot((0, 0, 1), -13) if mal else T; X = testa(g, top, T, 30 if not foc else 46, mal)
    for s in (-1, 1):
        if s == -1: continue   # la d'aquí taparia la cara
        a, b, c = X(2.3 * s, 0.7, 5.0), X(4.6 * s, 0.3, 6.8), X(5.4 * s, 0.6, 8.8); g.posa('forca%d' % s, tubm(corba([a, b, c], pas=8), 0.28, 8), FE, w=0.6, brill=0.3); bengala(g, 'ben%d' % s, c, T @ A(0.42 * s, 0.34, 1), 2.8, 1.0 if not foc else 1.7, 5 + s)
    if foc:
        for i, (p, d) in enumerate(((A(12.6, 34.0, -1.0), (0.35, 1, 0.2)), (A(-12.6, 34.0, -1.0), (-0.35, 1, 0.2)), (P[-1] + A(0, 2.4, 0.4), (0.1, 1, 0.3)))):
            if not (mal and i == 1): bengala(g, 'bx%d' % i, p, d, 2.6, 1.6, 11 + i)
        mou(g, n0, rot((1, 0, 0), -5), (0, 6, 0), (0, 0.3, 0))
    else: bengala(g, 'bx', P[-1] + A(0.2, 2.6, 0.3), (0.1, 1, 0.3), 2.2, 0.8, 11)
    if mal: g.fanal(A(-6.0, 17.0, 5.0), FOC, 0.6, 5.0); mou(g, n0, rot((0, 0, 1), -4), (0, 6, 0))
    return g


def nd_suau(q): k = np.array([1, 2, 3, 2, 1]) / 9; return np.convolve(np.r_[[q[0]] * 2, q, [q[-1]] * 2], k, 'valid')


NOMS = {'drac': 0, 'drac_a': 1, 'drac_ferit': 2, 'drac_ferit_a': 3}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
