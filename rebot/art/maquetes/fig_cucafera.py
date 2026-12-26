# La Cucafera: la bèstia de closca de la festa. Es va enfonsar al pantà amb els qui la portaven a sota i encara passeja: per sota la closca se'ls veuen les cames.
# El coll és una manxa de fusta i lona que s'allarga per mossegar; quan el treu, el cos es queda sense cap (cucafera_a) i el cap va a part (cucafera_cap, _mos).
from peces import *
from mira import Figura, hexa, st

VERD, VERD2, MOLSA, VORA, CRESTA, BOCA, DENT, FUS, LONA, OFEG, LLUM = '#3e6250', '#27443c', '#66753a', '#c4a862', '#9a3f30', '#a92f30', '#e9dfbd', '#8d6644', '#8c7a58', '#86a497', '#c4ff86'
O_, RX, RZ, HC = A(-2.0, 6.8, -2.2), 9.0, 8.8, 13.4   # la closca


def meridia(f): return np.sin(f) ** 0.92, np.cos(f) * (1 + 0.06 * np.sin(2 * f))


def closca_(g, trenc=False):
    """La cúpula d'escates: cada escata munta sobre la de sota i té la vora pintada."""
    NU, NV, FI, NR = 460, 200, 1.70, 8; a = -np.arange(NU) / NU * 2 * np.pi; f = np.linspace(0.02, FI, NV); AA, FF = np.meshgrid(a, f, indexing='ij'); t = FF / FI * NR; j0 = np.minimum(np.floor(t).astype(int), NR - 1); L = 1.8
    n_ = [max(6, int(round(18 * np.sin(min((j + 0.9) / NR * FI, np.pi / 2))))) for j in range(NR)]; R = np.random.default_rng(5); q0 = R.random(NR); to = R.random((NR, 40))
    s_, r_, k_, fet = np.zeros_like(t), np.zeros_like(t), np.zeros_like(t), np.zeros(t.shape, bool)
    for dj in (1, 0):
        j = np.maximum(j0 - dj, 0); nj = np.array(n_)[j]; u = AA / (2 * np.pi) * nj + np.array(q0)[j]; i = np.floor(u).astype(int) % nj; x = np.abs((u % 1) - 0.5) * 2; s = (t - j) / L; rr = np.where(s > 0.42, np.sqrt(x * x + (np.maximum(s - 0.42, 0) / 0.58) ** 2), x); q = ((rr < 1) | (dj == 0)) & ~fet
        s_[q], r_[q], k_[q], fet = s[q], rr[q], to[j, i][q], fet | q
    m = meridia(FF); al = 0.12 + 0.75 * s_ - 0.22 * st(0.72, 1.0, r_); P = np.stack([np.sin(AA) * m[0] * (RX + al), m[1] * (HC + al), np.cos(AA) * m[0] * (RZ + al)], 2) + O_; V = P.reshape(-1, 3)
    c = hexa(VERD) * (0.80 + 0.36 * k_.reshape(-1, 1)); ve = (k_ > 0.86).reshape(-1, 1); c = np.where(ve, hexa('#7d7a45') * 0.95, c); so = soroll3(V * 0.32, 3) * 0.6 + soroll3(V * 0.9, 5) * 0.4
    c += (hexa(MOLSA) - c) * (st(0.12, 0.3, so + 0.02 * (14 - V[:, 1])) * 0.7)[:, None]; c += (hexa(VERD2) - c) * (st(0.5, 0.05, s_).reshape(-1, 1) * 0.55)
    ed = (st(0.77, 0.83, r_) * st(0.40, 0.5, s_)).reshape(-1) * st(-0.42, -0.2, so); c += (hexa(VORA) - c) * ed[:, None] * 0.9; c += (hexa('#3a332a') - c) * (st(9.2, 6.6, V[:, 1] + so * 2.4) * 0.75)[:, None]
    M = graella(P, True)
    if trenc:   # un forat, amb les costelles de dins
        d = V - (O_ + A(-2.2, 11.4, 5.2)); d = np.linalg.norm(d * A(1, 0.9, 1), axis=1) + soroll3(V * 0.55, 8) * 2.2; M = Malla(M.V, M.F[~(d[M.F] < 4.3).all(1)])
    g.posa('closca', M, VERD, w=1.15, rev='#140f10', pell=lambda V_, N: c, brill=0.12)


def testa(g, q, T, obre=30, mal=False, k=1.0, llum=1.0):
    """El cap: morro llarg de cocodril fet de fusta i cartró. q: del lloc del cap (z endavant) al món; T: el seu gir."""
    X = lambda *w: q(*(A(*w) * k)); o_ = X(0, 0, 0); loc = lambda V: (V - o_) @ T / k; w_ = lambda z: np.interp(z, [0, 2.5, 5.5, 8, 9.6, 10.8], [3.05, 2.55, 1.85, 1.55, 1.75, 1.2])
    dalt = U(ovoide(X(0, 1.5, -0.3), A(3.5, 2.9, 3.4) * k, T), con(X(0, 1.2, 1.8), X(0, 0.75, 8.4), 2.5 * k, 1.55 * k), ovoide(X(0, 0.95, 9.3), A(1.95, 1.5, 1.7) * k, T), *[ovoide(X(1.0 * s, 1.95, 9.5), A(0.72, 0.7, 0.85) * k, T) for s in (-1, 1)], k=0.9 * k); dalt = treu(dalt, pla(X(0, -0.1, 0), T @ A(0, 1, 0.0)), k=0.25 * k)
    def pd(V, N):
        L, n = loc(V), N @ T; b = soroll3(V * 0.6, 9); C = np.broadcast_to(hexa('#4b7058'), (len(V), 3)).copy(); C += (hexa(VERD2) - C) * (st(0.10, 0.3, b) * 0.7)[:, None]; C += (hexa(VORA) - C) * (st(0.10, 0.02, np.abs(L[:, 1] - 0.38)) * (L[:, 2] > -1.5) * 0.85)[:, None]; bo = st(-0.35, -0.6, n[:, 1]) * st(-2.2, -1.2, L[:, 2]) * st(0.45, 0.2, L[:, 1]); return C + (hexa(BOCA) - C) * bo[:, None]
    g.posa('cap', rugos(dalt, 0.06, 0.8, 3), VERD, w=1.05, res=0.12, pell=pd, brill=0.2)
    # mandíbula: gira al voltant de la frontissa
    Tm = T @ rot((1, 0, 0), obre) @ (rot((0, 0, 1), 9) if mal else np.eye(3)); h = X(0, -0.2, -0.6); Y = lambda *w: h + Tm @ (A(*w) * k); lm = lambda V: (V - h) @ Tm / k; bx = U(ovoide(Y(0, -0.7, 0.7), A(3.05, 1.5, 2.7) * k, Tm), con(Y(0, -0.75, 2.2), Y(0, -0.5, 8.6), 2.05 * k, 1.35 * k), ovoide(Y(0, -0.45, 9.2), A(1.6, 1.0, 1.4) * k, Tm), k=0.8 * k); bx = treu(bx, pla(Y(0, 0.0, 0), Tm @ A(0, -1, 0)), k=0.2 * k); bx = treu(bx, U(ovoide(Y(0, 0.25, 2.2), A(2.2, 1.0, 2.6) * k, Tm), con(Y(0, 0.3, 3.0), Y(0, 0.4, 8.6), 1.35 * k, 0.75 * k), k=0.5 * k), k=0.2 * k)
    def pb(V, N): L, n = lm(V), N @ Tm; C = np.broadcast_to(hexa('#a08a56'), (len(V), 3)).copy(); C += (hexa('#6e6440') - C) * (st(0.0, 0.25, soroll3(V * 0.7, 4)) * 0.8)[:, None]; bo = st(0.25, 0.5, n[:, 1]) * st(-0.75, -0.45, L[:, 1] + 0.35); return C + (hexa(BOCA) - C) * bo[:, None]
    g.posa('barra', bx, '#a08a56', w=1.0, res=0.12, pell=pb); g.posa('llengua', U(ovoide(Y(0, 0.05, 3.2), A(1.35, 0.55, 3.0) * k, Tm @ rot((1, 0, 0), -6)), ovoide(Y(0, 0.25, 5.9), A(1.0, 0.42, 1.5) * k, Tm @ rot((1, 0, 0), -12)), k=0.6 * k), '#c4524a', w=0.7, res=0.11, brill=0.3)
    R = np.random.default_rng(3)
    for s in (-1, 1):
        for i, z in enumerate((2.0, 3.35, 4.7, 6.0, 7.3, 8.7, 10.0)):
            l = (1.0, 1.3, 1.15, 1.45, 1.2, 1.9, 1.35)[i] * R.uniform(0.9, 1.1)
            if mal and (s, i) in ((-1, 2), (-1, 4), (1, 5)): continue
            p = X(s * (w_(z) - 0.42), 0.12, z); g.posa('dd%d%d' % (s, i), con(p, p + T @ A(-0.10 * s, -l, 0.08) * k, 0.46 * k, 0.07 * k), DENT, w=0.55, res=0.08, brill=0.15)
        for i, z in enumerate((2.7, 4.0, 5.3, 6.6, 7.9, 9.2)):
            l = (0.9, 1.05, 1.2, 1.0, 1.1, 1.7)[i] * R.uniform(0.9, 1.1); p = Y(s * (w_(z) * 0.86 - 0.42), -0.12, z); g.posa('db%d%d' % (s, i), con(p, p + Tm @ A(-0.06 * s, l, 0.05) * k, 0.42 * k, 0.07 * k), DENT, w=0.55, res=0.08, brill=0.15)
        # frontissa, ull pintat, cella de fusta i banya
        reblo(g, 'fr%d' % s, X(3.15 * s, -0.1, -0.5), T @ A(s, 0, 0), FUS, 0.85 * k, 0.6); g.posa('nas%d' % s, ovoide(X(1.12 * s, 2.25, 10.05), A(0.34, 0.3, 0.42) * k, T), '#160d0c', w=0, pla=1, res=0.06)
        e, n = toca(dalt, X(2.25 * s, 2.75, 1.7), T @ A(-0.82 * s, -0.12, -0.50)); B = base(T @ A(0, 1, 0), n + T @ A(0, -0.1, 0.25)); u = lambda *w: e + B @ (A(*w) * k)
        if mal and s == -1:   # l'ull que mira cap aquí ja no hi és: en penja la molla
            g.posa('conca', ovoide(u(0, 0, 0), A(1.25, 1.2, 0.35) * k, B), '#120c0c', w=0.7, pla=1, res=0.08); c0 = u(0, 0, 0.2); P = [c0 + A(np.cos(i * 1.15) * 0.42 + 0.05 * i, -0.13 * i, np.sin(i * 1.15) * 0.42 + 0.07 * i) for i in range(24)]; g.posa('molla', tubm(corba(P, pas=3), 0.11, 6), '#8f8b82', w=0.45); e = P[-1] + A(0.1, -1.1, 0.3); B = base((0.3, 1, 0), (0.5, -0.4, 0.8)); u = lambda *w: e + B @ (A(*w) * k)
        g.posa('ull%d' % s, ovoide(u(0, 0, 0.15), A(1.18, 1.10, 0.62) * k, B), '#e3d8ae', w=0.8, res=0.08, brill=0.3, omb=0.7); g.posa('ir%d' % s, ovoide(u(-0.12 * s, -0.1, 0.60), A(0.66, 0.66, 0.22) * k, B), '#c98a26', w=0.45, res=0.06, omb=0.4); g.posa('ni%d' % s, ovoide(u(-0.12 * s, -0.1, 0.75), A(0.20, 0.44, 0.14) * k, B), '#120c0c', w=0, pla=1, res=0.05); g.posa('br%d' % s, esfera(u(-0.36, 0.16, 0.84), 0.14 * k), '#ffffff', w=0, emet=1, res=0.04)
        if not (mal and s == -1): g.posa('ce%d' % s, tubm(corba([u(-1.75 * s, 0.05, 0.35), u(-0.95 * s, 0.62, 0.78), u(0.2 * s, 1.02, 0.80), u(1.5 * s, 1.35, 0.25), u(2.5 * s, 1.5, -0.5)], pas=7), np.interp(np.linspace(0, 1, 29), [0, 0.25, 0.6, 1], [0.34, 0.62, 0.72, 0.2]) * k, 10), VERD2, w=0.8)
        b0 = X(1.9 * s, 3.6, -1.6); g.posa('ba%d' % s, tubm(corba([b0, X(2.7 * s, 5.4, -3.0), X(2.6 * s, 6.2, -5.2), X(1.8 * s, 6.0, -6.8)], pas=8), np.interp(np.linspace(0, 1, 25), [0, 0.4, 1], [0.95, 0.72, 0.1]) * k, 11), '#cbb98a' if not (mal and s > 0) else '#a08a62', w=0.8)
    for i, (y, z, l) in enumerate(((3.05, 5.2, 1.3), (3.7, 3.4, 1.9), (4.35, 0.6, 2.6), (3.9, -1.9, 2.9))):
        if mal and i in (1, 3): continue
        g.posa('pu%d' % i, placa([(-0.9, -0.5), (0.95, -0.5), (0.3, 0.5), (-0.55, 1.0)], 0.26 * k, X(0, y - 0.4, z), np.stack([T @ A(0, 0, 1), T @ A(0, 1, 0), T @ A(1, 0, 0)], 1), r=0.05, suau=True).escala((k * l * 0.75,) * 3, X(0, y - 0.4, z)), CRESTA, w=0.75, res=0.1)
    if llum: p = X(0, -1.0, 1.4); g.posa('gola', ovoide(p, A(1.75, 1.0, 1.0) * k, T), LLUM, w=0, emet=1, res=0.1); g.fanal(X(0, -0.9, 4.0), LLUM, 0.85 * llum, 5.0 * k); g.glow(X(0, -0.9, 3.0), 5.4 * k, '#9dff5e', 0.42 * llum); g.glow(X(0, -0.9, 2.0), 2.6 * k, '#e6ffb0', 0.5 * llum)


def manxa(g, nom, P, r0, r1, pas=2.0):
    """El coll: lona plegada entre arcs de fusta."""
    P = corba(P, pas=26); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(2, round(L[-1] / pas)); s = np.linspace(0, L[-1], n * 14 + 1); C = np.stack([np.interp(s, L, P[:, i]) for i in range(3)], 1); x = s / L[-1] * n; r = np.interp(s / L[-1], [0, 1], [r0, r1]); pl = np.abs(((x + 0.5) % 1) - 0.5) * 2   # 1 a l'arc, 0 al plec
    pl = np.abs((x % 1) - 0.5) * 2; to = np.random.default_rng(4).random(n + 1); q = np.repeat(np.minimum(x.astype(int), n), 26); q = np.r_[q, 0, n]; col = np.where((q % 2 == 0)[:, None], hexa('#8b7a57'), hexa('#4f6a52')) * (0.86 + 0.22 * to[q])[:, None]
    g.posa(nom, tubm(C, r * (0.80 + 0.24 * pl ** 1.5), 26), LONA, w=0.95, pell=lambda V, N: col * (1 - 0.35 * st(0.05, 0.3, soroll3(V * 0.7, 6))[:, None]))
    T = np.gradient(C, axis=0)
    for i in range(n + 1): k = min(i * 14, len(C) - 1); g.posa(nom + 'a%d' % i, anella(C[k], r[k] * 1.05, 0.26, T[k]), FUS, w=0.7, brill=0.1)
    return C, r


def cames(g, L):
    """Els qui la porten: pantalons arromangats, pell d'ofegat i espardenyes de betes."""
    for i, (x, z, a, ge) in enumerate(L):
        Q = rot((0, 1, 0), a); p = A(x, 0, z); f = lambda *w: p + Q @ A(*w); ta, ge = f(0, 1.35, -0.2), f(*ge); d = ge - ta; g.posa('cu%d' % i, tub([ta, ta + d * 0.5 + A(0, 0, -0.35), ge], [0.82, 1.28, 1.05], k=0.4), OFEG, w=0.8, res=0.12, pell=taques(OFEG, '#5f7d74', 1.5, 0.25, 3 + i, 0.1)); u = d / np.linalg.norm(d)
        g.posa('pa%d' % i, torn([(0, 0), (1.55, 0.05), (1.8, 0.5), (1.65, 1.0), (1.75, 3.6), (0, 3.6)], ta + d * 0.72, base(u, Q @ A(0, 0, 1))), '#4a4640', w=0.85, res=0.13)
        g.posa('es%d' % i, comu(U(ovoide(f(0, 0.62, 0.3), (1.12, 0.85, 1.35), Q), ovoide(f(0, 0.5, 1.75), (1.05, 0.72, 1.35), Q), k=0.7), pla((0, 0.02, 0), (0, -1, 0))), '#b59c6a', w=0.85, res=0.11); g.posa('so%d' % i, comu(U(ovoide(f(0, 0.12, 0.3), (1.25, 0.5, 1.5), Q), ovoide(f(0, 0.12, 1.75), (1.2, 0.5, 1.55), Q), k=0.8), pla((0, 0.0, 0), (0, -1, 0))), '#7d6540', w=0.7, res=0.11)
        B = base(u, Q @ A(0, 0, 1))
        for s in (-1, 1): t = np.linspace(0, 1, 26); an = s * (0.3 + t * 5.2); P = np.array([ta + d * (0.02 + 0.52 * q) + B @ (A(np.sin(b), 0, np.cos(b)) * (np.interp(q, [0, 0.55, 1], [0.92, 1.28, 1.36]))) for q, b in zip(t, an)]); g.posa('be%d%d' % (i, s), tubm(P, 0.17, 6), '#2b2327', w=0.35)


def fes(v=0):
    """v: 0, passeja; 1, cos sense cap, mentre el coll és fora; 2, ferida; 3, el cap obert; 4, el cap que ha mossegat; 5, un tros de coll; 6, ferida i sense cap."""
    if v == 5:
        g = Figura(gir=0, cap=16, U=10, alt=10, y0=5); manxa(g, 'coll', [(0, -1.35, 0), (0, 0, 0), (0, 1.35, 0)], 2.15, 2.15, 1.35); return g
    if v in (3, 4):   # l'origen és la punta del morro: on mossega
        g = Figura(gir=0, cap=0, U=34, alt=34, y0=24); T = rot((0, 0, 1), -18) @ rot((0, 1, 0), 62) @ rot((1, 0, 0), 46 if v == 3 else 58); c = -(T @ A(0, 0.2, 10.4)) + A(0, 0.6 if v == 3 else -1.0, 0); testa(g, lambda *w: c + T @ A(*w), T, 40 if v == 3 else 3, llum=1.0 if v == 3 else 0)
        if v == 4: g.glow(c + T @ A(0, -0.2, 4), 4.5, '#9dff5e', 0.3)
        return g
    atac, mal = v in (1, 6), v in (2, 6); g = Figura(gir=-22, cap=10, U=48, alt=48, y0=42.5); R = np.random.default_rng(7)
    cames(g, [(-5.8, 4.0, -26, (0.3, 7.2, -0.8)), (2.8, 4.4, 24, (-0.5, 7.2, -0.6)), (-7.8, -3.4, -44, (0.8, 7.0, 0.2)), (4.6, -3.4, 40, (-0.8, 7.0, 0))] if not atac else [(-7.8, 3.6, -42, (0.9, 6.2, -2.4)), (4.4, 4.6, 38, (-0.9, 6.2, -2.4)), (-8.8, -3.6, -58, (0.8, 6.2, -1.8)), (5.8, -3.8, 52, (-0.8, 6.2, -1.8))])
    n0 = marca(g); closca_(g, mal)
    # el faldó de lona podrida i l'arc de fusta de la vora, amb algues que pengen
    q = lambda a, r=1.0, y=0.0: O_ + A(np.sin(np.radians(a)) * RX * r, y, np.cos(np.radians(a)) * RZ * r); G = vestit(ovoide(O_ + A(0, -2, 0), (RX * 0.7, 3, RZ * 0.7)), O_[1] - 0.4, 2.2, (RX * 0.95, RZ * 0.95), (RX * 1.0, RZ * 1.0), (O_[0], O_[2]), None, 0.5, 15, nu=110, nv=16, s=3, passos=60); g.posa('faldo', graella(esparraca(fina(G, 3, True), 0.62, 21, 5, True, 0.1), True), '#4a4433', rev='#1c1815', w=0.9, plec=0.4, pell=taques('#4a4433', '#37402f', 2.0, 0.1, 6))
    g.posa('arc', anella(O_ + A(0, -0.25, 0), 1.0, 0.055, A(0, 1, 0)).escala((RX * 1.0, 8.5, RZ * 1.0), O_ + A(0, -0.25, 0)), FUS, w=0.9)
    for i, a in enumerate((-78, -52, -30, -8, 12, 47, 66, 88)):
        l = R.uniform(2.4, 5.2); p = q(a, 1.05, -0.1); c = [p, p + A(0.2, -l * 0.35, 0.3), p + A(-0.3 + 0.5 * (i % 2), -l * 0.7, 0.1), p + A(0.3 * (i % 3 - 1), -l, 0.3)]; g.posa('alga%d' % i, tubm(corba(c, pas=7), np.interp(np.linspace(0, 1, 22), [0, 0.3, 0.7, 1], [0.5, 0.34, 0.44, 0.06]), 7), ('#5d7038', '#46602f', '#76803e')[i % 3], w=0.6)
    # la cresta
    for i, (fi, h) in enumerate(((0.78, 2.6), (0.40, 3.9), (0.02, 4.9), (-0.38, 4.4), (-0.78, 3.4))):
        if mal and i in (0, 2): h = 1.0
        di = A(np.sin(0.42), 0, np.cos(0.42)); m = meridia(abs(fi)); p = O_ + di * np.sign(fi) * m[0] * RX + A(0, m[1] * HC + 0.2, 0); up = di * np.sin(fi) * 0.8 + A(0, np.cos(fi), 0); up /= np.linalg.norm(up); tg = np.cross(np.cross(up, di), up); B = np.stack([tg, up, np.cross(tg, up)], 1)
        g.posa('cr%d' % i, placa([(-2.3, -1.0), (2.5, -1.0), (1.9, h * 0.22), (0.9, h * 0.5), (-1.3, h), (-1.0, h * 0.5), (-1.9, h * 0.22)], 0.36, p, B, r=0.08, suau=True), CRESTA, w=0.85, res=0.12, pell=taques(CRESTA, '#6b2a26', 1.4, 0.2, 4)); [g.raya([p + B @ A(-0.5 + 0.7 * k, 0.1, 0.4), p + B @ A(-0.7 + 0.35 * k, h * 0.6, 0.4)], 0.24, marge=0.6) for k in (0, 1)]
    # l'espiell: un forat a la closca, i algú a dins
    a, fi = np.radians(-34), 1.06; m = meridia(fi); n = A(np.sin(a) * m[0] / RX, m[1] / HC * 0.8, np.cos(a) * m[0] / RZ); n /= np.linalg.norm(n); p = O_ + A(np.sin(a) * m[0] * RX, m[1] * HC, np.cos(a) * m[0] * RZ) + n * 0.75; B = base((0, 1, 0), n); P = lambda *w: p + B @ A(*w)
    g.posa('espfons', ovoide(P(0, 0, 0), (2.0, 1.45, 0.35), B), '#0c0a0b', w=0, pla=1, res=0.1); g.posa('espmarc', treu(ovoide(P(0, 0, 0.0), (2.5, 1.95, 0.62), B), ovoide(P(0, 0, 0.3), (1.85, 1.32, 2.2), B), k=0.1), FUS, w=0.8, res=0.1)
    for s in (-1, 1): g.posa('ullp%d' % s, ovoide(P(0.72 * s, 0.0, 0.42), (0.42, 0.34, 0.12), B @ rot((0, 0, 1), 14 * s)), '#d8ffa0', w=0, emet=1, res=0.05)
    g.glow(P(0, 0, 0.6), 3.4, '#9dff5e', 0.26)
    if mal:   # costelles de fusta al forat, i la claror que se n'escapa
        for i in range(6): b = np.radians(-62 + 19 * i); T_ = np.linspace(0.25, 1.35, 16); g.posa('cost%d' % i, tubm(np.array([O_ + A(np.sin(b) * meridia(t)[0] * (RX - 0.9), meridia(t)[1] * (HC - 0.9), np.cos(b) * meridia(t)[0] * (RZ - 0.9)) for t in T_]), 0.34, 8), FUS, w=0.7)
        p = O_ + A(-1.6, 8.2, 2.6); g.posa('dinsl', ovoide(p, (4.0, 3.6, 2.2)), '#4a7a24', w=0, emet=0.85, res=0.2); g.fanal(O_ + A(-2.0, 10.2, 4.0), LLUM, 0.8, 4.0); g.glow(O_ + A(-2.2, 11.2, 5.4), 5.4, '#9dff5e', 0.45)
    # coll i cap
    b0 = O_ + A(np.sin(np.radians(26)) * RX * 0.90, 2.8, np.cos(np.radians(26)) * RZ * 0.90)
    if atac:
        C, r = manxa(g, 'coll', [b0 - A(0.9, 0.6, 1.4), b0 + A(0.9, 1.0, 1.6), b0 + A(1.8, 3.8, 2.6)], 2.75, 2.45); p, d = C[-1], C[-1] - C[-3]; d /= np.linalg.norm(d); g.posa('buit', ovoide(p, (2.0, 0.5, 2.0), base(d, (0, 0, 1))), '#0e0b0c', w=0, pla=1, res=0.12); g.glow(p + d, 5.0, '#9dff5e', 0.4); mou(g, n0, rot((0, 0, 1), 4) @ rot((1, 0, 0), -7), (0, 5.0, 0), (0, -0.5, 0))
    else:
        cap = b0 + (A(-0.6, 15.2, 3.4) if not mal else A(3.6, 7.8, 4.6)); K = [b0 - A(0.9, 0.6, 1.4), b0 + A(1.6, 1.8, 3.6), b0 + A(1.8, 6.6, 4.4), b0 + A(-0.8, 11.0, 2.2), cap - A(0.7, 0.3, 2.5)] if not mal else [b0 - A(0.9, 0.6, 1.4), b0 + A(1.0, 3.6, 2.2), b0 + A(0.2, 8.2, 1.6), b0 + A(2.0, 9.8, 2.2), cap - A(1.4, -0.9, 2.2)]
        manxa(g, 'coll', K, 2.75, 2.15); T = rot((0, 1, 0), 20) @ rot((1, 0, 0), 11) @ rot((0, 0, 1), -5) if not mal else rot((0, 1, 0), 30) @ rot((1, 0, 0), 34) @ rot((0, 0, 1), -14); testa(g, lambda *w: cap + T @ A(*w), T, 27 if not mal else 44, mal)
    return g


NOMS = {'cucafera': 0, 'cucafera_a': 1, 'cucafera_ferit': 2, 'cucafera_cap': 3, 'cucafera_mos': 4, 'cucafera_coll': 5, 'cucafera_ferit_a': 6}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
