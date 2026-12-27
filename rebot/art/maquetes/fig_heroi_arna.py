# L'Arna: una bruixa que s'embolcalla amb les seves pròpies ales, i les ales, tancades, fan una calavera. Porta la crisàlide on dorm la germana que encara no ha nascut.
import sys
from heroi import *
from maq import Malla
ALA, ALA2, VORA, OSS, OSS2, NEG, PEL, PEL2, CAR, CAR2, OCR, LL, LL2, BRANC = '#6c4a8e', '#38235a', '#b48ad0', '#e9dcc0', '#b39a80', '#120a1c', '#ead9bd', '#a98a6c', '#3b2850', '#241735', '#e0a24a', '#c07cff', '#f8ecff', '#6d5340'

def fes(pose=''):
    g = Figura(gir=-22, cap=8, U=62, y0=49.5, alt=55); dz = tria(pose, q=0, a=0.6, f=-1.6, c=0.5, d=0.5); dy = tria(pose, q=0, a=1.4, f=0, c=-0.4, d=-0.4); dx = tria(pose, q=0, a=0.4, f=-1.8, c=0.3, d=-0.3); o = A(dx, dy, dz)
    ob = tria(pose, q=0.0, a=1.0, f=0.42, c=0.05, d=0.05); ba = tria(pose, q=0, a=0, f=1.6, c=0.9, d=-0.9)
    peus_ = peus(pose, 2.4, 3.4)
    for s, (p, a, ta) in zip((-1, 1), peus_):
        q = A(p[0], p[1] * 0.6, p[2] + 2.0); R = rot((0, 1, 0), a); g.posa('peu%d' % s, U(con(q + A(0, 1.0, 0), q + R @ A(0, 0.75, 3.0), 1.35, 0.85), con(q + A(0, 1.0, 0), A(2.0 * s, 7.0, 0.4) + o * 0.5, 1.2, 1.5), k=0.5), CAR2, w=0.9, res=0.12)
        [dit(g, 'di%d%d' % (s, i), [q + R @ A(0.8 * i, 0.7, 2.6), q + R @ A(1.1 * i, 0.7, 4.0), q + R @ A(1.25 * i, 0.3, 4.9)], 0.55, 0.4, CAR2, OSS, w=0.7) for i in (-1, 0, 1)]
    tors = U(ovoide(A(0, 15.6, 0) + o, (4.4, 5.4, 3.7)), ovoide(A(0, 9.6, 0) + o * 0.6, (3.9, 4.6, 3.4)), k=1.4); g.posa('tors', tors, CAR, w=1.0, res=0.15, pell=drap(CAR, CAR2, 3)); fo = tria(pose, q=0, a=-3, f=6, c=-3, d=-3)
    Gv = vestit(tors.infla(0.3), 13.2 + dy * 0.8, 2.0, (4.2, 3.6), (7.6, 6.4), (dx * 0.7, dz * 0.7), (ba * 0.5, -0.4), 0.9, 7, nu=60, nv=26, s=4, vent=(fo, 0, -2), passos=170); g.posa('fald', graella(esparraca(fina(Gv, 4, True), 0.24, 9, 8, True), True), CAR, rev=NEG, w=1.05, plec=0.36, pell=lambda V, N: np.where(((V[:, 1] > 5.4) & (V[:, 1] < 6.5))[:, None], hexa(OCR), drap('#4a3363', CAR2, 4)(V, N)))
    # les ales: tancades fan de capa i dibuixen una calavera; obertes, omplen el camp
    def ala(s):
        nu, nv = 150, 96; u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); th = np.radians(-3 + 172 * u) * s; plc = 1 + 0.055 * np.cos(u * 34) * v
        baix = 1.1 + 1.0 * np.abs(np.sin(u * np.pi * 5.5)) + 2.2 * np.exp(-((u) / 0.05) ** 2); r = (3.9 + 6.9 * v ** 0.72) * plc * (1 - 0.10 * np.sin(np.pi * v))
        C = np.stack([np.sin(th) * r * 1.04 + dx * (1 - v) + ba * v, 21.6 + dy - (21.6 + dy - baix) * v, np.cos(th) * r * 0.92 + 0.6 + dz * (1 - v) - 0.6 * v], -1)
        f = np.radians(62 - 128 * u); L = v * (20.5 - 5.0 * np.abs(np.sin((u - 0.02) * np.pi * 1.55)) ** 3 - 4.5 * u + 0.9 * np.abs(np.sin(u * np.pi * 6))); O = np.stack([s * (2.6 + L * np.cos(f) * (1.10 if s < 0 else 1.0)) + dx, 19.6 + dy + L * np.sin(f) * 0.96, -1.6 - 2.2 * v + 1.3 * np.cos(u * 30) * v * 0.5 + dz], -1)
        k = np.clip(ob, 0, 1); a_ = th * (1 - k * 0.0); G = C * (1 - k) + O * k
        if 0 < k < 1: G = G + np.stack([s * 2.2 * np.sin(np.pi * k) * v, 2.0 * v * np.sin(np.pi * k), -2.0 * v], -1)
        # el dibuix, en coordenades de l'ala: x és l'arc des del davant, y l'alçada quan està tancada
        x = np.abs(th) * r * 0.98 * 1.0; x = np.where(u < 0.02, 0, x); y = C[..., 1] - dy * (1 - v); so = soroll3(np.stack([x * 0.45, y * 0.45, np.full_like(x, 3.0 * s)], -1).reshape(-1, 3), 5).reshape(nu, nv)
        q = hexa(ALA) + (hexa(ALA2) - hexa(ALA)) * st(-0.05, 0.4, so + 0.25 * (1 - v) + 0.10 * np.cos(u * 34))[..., None]; pinta = lambda q, m, c: q * (1 - m[..., None]) + hexa(c) * m[..., None]
        q = pinta(q, st(0.905, 0.92, v + 0.03 * so) * 1.0, VORA); q = pinta(q, st(0.965, 0.975, v), ALA2); q = pinta(q, st(0.80, 0.815, v + 0.02 * np.cos(u * 60)) * st(0.85, 0.84, v + 0.02 * np.cos(u * 60)), OCR)
        if k < 0.6:
            d1 = np.hypot(x / 6.5, (y - 12.6) / 5.4) + 0.03 * so; jaw = np.maximum(x / (3.7 + 0.12 * (y - 5)), np.abs(y - 6.6) / 3.3) + 0.03 * so; m = np.maximum(st(1.02, 0.97, d1), st(1.03, 0.97, jaw)); q = pinta(q, m, OSS); q = pinta(q, m * st(0.05, 0.35, so) * 0.7, OSS2)
            so_ = np.hypot((x - 3.0) / 2.25, (y - 12.0 - 0.22 * (x - 3.0)) / 2.15); q = pinta(q, st(1.03, 0.95, so_), NEG); q = pinta(q, st(0.62, 0.2, so_) * 0.9, LL); q = pinta(q, st(0.26, 0.16, so_), LL2)
            q = pinta(q, st(1.05, 0.9, np.maximum(x / (0.35 + 0.42 * (10.4 - y)), np.abs(y - 9.2) / 1.25)) * (y < 10.45), NEG); q = pinta(q, (np.abs(np.mod(x + 0.62, 1.24) - 0.62) < 0.14) * (y > 4.0) * (y < 7.2) * (x < 3.4) * 1.0, NEG); q = pinta(q, (np.abs(y - 5.7) < 0.13) * (x < 3.4) * 1.0, NEG)
        else:   # obertes: dues conques buides, una a cada ala
            X_ = v * 20.0 * np.cos(f - np.radians(16)); Y_ = v * 20.0 * np.sin(f - np.radians(16)); d1 = np.hypot((X_ - 12.2) / 5.2, Y_ / 4.7) + 0.05 * so; q = pinta(q, st(1.03, 0.97, d1), OSS); q = pinta(q, st(1.03, 0.97, d1) * st(0.05, 0.35, so) * 0.6, OSS2); d2 = np.hypot((X_ - 12.0) / 3.5, (Y_ + 0.2) / 3.2); q = pinta(q, st(1.03, 0.95, d2), NEG); q = pinta(q, st(0.72, 0.2, d2) * 0.95, LL); q = pinta(q, st(0.30, 0.18, d2), LL2)
        W, Q = G, q; mal = graella(W[::-1] if s > 0 else W); Cc = (Q[::-1] if s > 0 else Q).reshape(-1, 3)
        g.posa('ala%d' % s, Malla(mal.V, mal.F, None, np.clip(Cc, 0, 1)), ALA, w=1.2, plec=0.34, rev='#3a2452' if k < 0.5 else None)
        for uu in (0.16, 0.36, 0.56, 0.76, 0.93) if k > 0.5 else (0.33, 0.47, 0.62): i = int(uu * (nu - 1)); n_ = np.cross(G[min(i + 1, nu - 1), 40] - G[i - 1, 40], G[i, 60] - G[i, 30]); n_ /= np.linalg.norm(n_); n_ *= np.sign(n_ @ (g.R.T @ A(0, 0, 1))) or 1; g.raya([G[i, j] + n_ * 0.06 for j in range(10, int(nv * 0.9), 4)], 0.34, marge=0.9)
    ala(-1); ala(1)
    # coll de pèl, gros i esbufegat
    R = np.random.default_rng(3); cc = A(0, 21.4, 0.6) + o
    for f_, (y, r_, n, l, w_) in enumerate(((-0.6, 4.6, 11, 5.2, 2.1), (1.4, 3.6, 9, 4.6, 1.9))):
        for i in range(n): a = 2 * np.pi * (i + 0.5 * f_) / n; e = A(np.sin(a), 0, np.cos(a)); d = e * 0.95 + A(0, -0.42 + R.uniform(-0.08, 0.08), 0); d /= np.linalg.norm(d); q = cc + A(0, y, 0) + e * A(r_ * 0.7, 0, r_ * 0.62); g.posa('pel%d_%d' % (f_, i), U(ovoide(q + d * 0.8, (w_, w_, w_)), con(q + d, q + d * l * R.uniform(0.9, 1.1), w_ * 0.86, 0.1), k=0.4), PEL, w=0.95, res=0.13, grup='coll%d' % f_, pell=lambda V, N, y=y: hexa(PEL) + (hexa(PEL2) - hexa(PEL)) * st(0.2, -2.8, V[:, 1] - cc[1] - y)[:, None] * 0.8)
    # el cap: pelut, fosc, amb dos ulls enormes que cremen
    T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), 3), f=rot((0, 0, 1), 14), c=rot((0, 0, 1), -6), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 6) @ rot((1, 0, 0), tria(pose, q=6, a=2, f=-8, c=8, d=8)); c = cc + T @ A(0.2, 6.6, 1.0); h = lambda *q: c + T @ A(*q)
    cap = U(ovoide(h(0, 0.3, 0), (5.4, 4.9, 4.7), T), ovoide(h(0, -2.2, 1.6), (3.0, 2.4, 3.2), T), *[con(h(3.0 * s, 0.6, 0.6), h(6.9 * s, -1.6 + 1.3 * i, -1.0), 2.6, 0.3) for s in (-1, 1) for i in (0, 1.4)], con(h(0, 3.0, 1.2), h(0.5, 7.0, 0.6), 1.9, 0.2), con(h(-1.4, 3.2, 0.6), h(-2.3, 6.2, 0), 1.6, 0.2), con(h(1.6, 3.2, 0.6), h(2.8, 6.0, 0), 1.6, 0.2), k=0.7)
    g.posa('cap', cap, CAR, w=1.15, res=0.14, pell=lambda V, N: hexa(CAR) + (hexa(CAR2) - hexa(CAR)) * st(0, 0.4, soroll3(V * 0.6, 4))[:, None] + (hexa(PEL2) - hexa(CAR)) * (st(-1.6, -2.9, ((V - c) @ T)[:, 1]) * 0.75)[:, None])
    tan = pose == 'f'
    for s in (-1, 1):
        x0 = 2.75 if s < 0 else 2.35; E = T @ rot((0, 0, 1), -24 * s) @ rot((0, 1, 0), 26 * s); p = h(x0 * s, 0.5, 3.5); rx, ry = (2.1 if s < 0 else 1.8), (2.75 if not tan else 0.95)
        g.posa('oj%d' % s, ovoide(p - E @ A(0, 0, 0.35), (rx + 0.55, ry + 0.55, 1.35), E), NEG, w=0.9, res=0.1); uv = ovoide(p + E @ A(0, 0, 0.35), (rx, ry, 1.15), E)
        if not tan: uv = treu(uv, pla(p + T @ A(-0.4 * s, 1.35, 0), T @ A(0.55 * s, -1, 0)))
        g.posa('ull%d' % s, uv, LL, w=0.5, emet=1, res=0.08, ombra=0, pell=lambda V, N, p=p, E=E: (lambda d: hexa(LL2) + (hexa('#b45cff') - hexa(LL2)) * st(0.5, 1.7, d)[:, None] + (hexa('#5a1fa0') - hexa('#b45cff')) * st(1.6, 2.7, d)[:, None])(np.linalg.norm(((V - p) @ E - A(0.1, -0.5, 0)) * A(1.25, 0.9, 0), axis=1))); g.glow(p + E @ A(0, 0, 1), 4.6, LL, 0.55)
    g.raya([toca(cap, h(x, 0, 0) - T @ A(0, 3.0 - 0.10 * x * x, 0), T @ A(0, 0, -1))[0] for x in np.linspace(-1.0, 1.0, 7)], 0.4, marge=1.0)
    # antenes de ploma, com dues banyes
    for s in (-1, 1):
        w = tria(pose, q=0, a=1.6, f=-2.4, c=-0.6, d=0.6); P = corba([h(1.9 * s, 3.6, 1.2), h(3.4 * s, 7.6, 2.0), h(6.8 * s, 11.0 + w, 1.4), h(10.6 * s, 11.8 + w, 0.2), h(13.4 * s, 9.6 + w * 1.6, -0.6)], pas=9); n = len(P); t = np.linspace(0, 1, n); Tn = np.gradient(P, axis=0); Tn /= np.linalg.norm(Tn, axis=1)[:, None]; N_ = T @ A(0, 0, 1)
        am = 2.5 * np.interp(t, [0, 0.12, 0.45, 0.85, 1], [0.12, 0.35, 1.0, 0.7, 0.05]); U_ = np.cross(Tn, N_); U_ /= np.linalg.norm(U_, axis=1)[:, None]
        for m_ in (-1, 1):
            vo = [P[i] + U_[i] * m_ * am[i] * (1.0 if i % 4 < 2 else 0.62) + Tn[i] * am[i] * 0.75 * (1.0 if i % 4 < 2 else 0.55) for i in range(2, n, 2)]; G = np.stack([np.array([P[i] + (q - P[i]) * k for i, q in zip(range(2, n, 2), vo)]) for k in np.linspace(0, 1, 7)], 1); g.posa('ap%d%d' % (s, m_), graella(G if m_ * 1 > 0 else G[::-1]), '#f3e6cc', rev='#e2cfae', w=0.85, plec=0, amb=1.25)
        g.posa('an%d' % s, tubm(P, np.linspace(0.7, 0.25, n), 9), OCR, w=0.8)
    # la mà que surt de les ales i la crisàlide de llum
    sh, co, m = A(4.6, 18.0, 2.6) + o, *(A(*v) + o for v in tria(pose, q=((9.4, 14.0, 7.0), (12.6, 17.4, 9.8)), a=((9.6, 17.6, 6.4), (12.6, 22.6, 9.0)), f=((9.6, 15.4, 5.4), (12.8, 19.4, 7.2)), c=((9.2, 13.8, 6.4), (12.4, 16.8, 9.2)), d=((9.4, 14.2, 7.6), (12.4, 17.8, 10.4)))); u = m - co; u /= np.linalg.norm(u)
    g.posa('b1', U(con(sh, co, 1.7, 1.35), con(co, m, 1.35, 1.0), k=0.5), CAR, w=1.0, res=0.12, pell=drap(CAR, CAR2, 4)); ma(g, 'm1', m, A(0.75, 0.05, 0.35), A(-0.1, 1, -0.05), CAR, 1.15, 0.62, 16, urpa=OSS, polze=-1, w=0.9, llarg=1.1)
    k = tria(pose, q=1.0, a=1.25, f=0.8); bl = tria(pose, q=0, a=0.6, f=-2.2, c=-0.9, d=0.9); a0 = m + A(3.0, -0.6, 1.2); q = a0 + A(bl, -6.4 * k, 0.2); g.posa('fil', con(a0, q + A(0, 3.4 * k, 0), 0.22, 0.22), OSS, w=0.55, res=0.06); To = rot((0, 0, 1), 5 + bl * 7) * k
    To_ = rot((0, 0, 1), 5 + bl * 7); cr = torn([(0, -4.4 * k), (0.8 * k, -3.7 * k), (2.3 * k, -1.6 * k), (2.75 * k, 0.4 * k), (2.3 * k, 2.3 * k), (1.1 * k, 3.6 * k), (0.4 * k, 4.2 * k), (0, 4.3 * k)], q, To_, suau=True)
    g.posa('cris', cr, LL, w=1.05, emet=0.85, ombra=0, res=0.12, pell=lambda V, N: (lambda d: hexa('#fff2ff') + (hexa('#d294ff') - hexa('#fff2ff')) * st(0.4, 2.2, d)[:, None] + (hexa('#7430c0') - hexa('#d294ff')) * st(2.0, 3.9, d)[:, None])(np.linalg.norm((V - q - A(0, -0.4, 1.6)) * A(1.1, 0.72, 0.8) / k, axis=1)))
    for i in range(4): y = (-2.4 + 1.7 * i) * k; g.raya([toca(cr, q + To_ @ A(x * k, y + 0.4 * x * k, 0), g.R.T @ A(0, 0, -1))[0] for x in np.linspace(-2.0, 2.0, 11) if abs(x) < 2.5 - 0.34 * abs(-2.4 + 1.7 * i)], 0.4, marge=0.9)
    g.glow(q, 11.0 * k, LL, 0.6); g.fanal(q + A(-1.4, 0, 3.0), LL, 1.1, 12.0); g.fanal(cc + A(0, 2, 5), LL, 0.5, 8.0)
    return g

NOMS = {'arna': '', 'arna_a': 'a', 'arna_f': 'f', 'arna_c': 'c', 'arna_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
