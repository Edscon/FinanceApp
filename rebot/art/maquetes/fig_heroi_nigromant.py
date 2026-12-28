# El Nigromant: una cobra que dormia dins d'una tomba reial. La va despertar un llibre, i des de llavors no deixa dormir ningú més.
import sys
from heroi import *
ESC, ESC2, ESC3, PAN, PAN2, ROB, ROB2, ROB3, OR, OR2, FUS, FUS2, OS, OS2, CUI, CUI2, FULL, FULL2, LL, LLB, FERR = '#3d5a48', '#101a1b', '#93b07c', '#e2d2a2', '#82805a', '#33283c', '#120d18', '#4c1d4a', '#d9a045', '#6f4326', '#54402f', '#241a19', '#e2d8c2', '#8b7d70', '#5a2f34', '#2b151d', '#e4dcc4', '#a89a80', '#6dff5a', '#e8ffd8', '#6a6470'
FO = ('#1f9a3a', '#74f25a', '#effff0'); osp = taques(OS, OS2, 1.7, 0.18, 6); dor = taques(OR, OR2, 1.6, 0.16, 5, 0.3); fus = lambda s=1: taques(FUS, FUS2, 1.7, 0.2, s, 0.12, (0.6, 2.4, 0.6))
def escat(c, T, f=1.0, clar=0.0):
    """Escates: una xarxa de rombes a tinta, més clara on toca la llum. c, T: d'on surt la xarxa."""
    def g(V, N):
        L = (V - c) @ T; a = np.arctan2(L[:, 0], L[:, 2]) * 5.0; u, v = (a + L[:, 1] * 1.05) * f, (a - L[:, 1] * 1.05) * f; d = np.minimum(np.abs((u % 1.6) - 0.8), np.abs((v % 1.6) - 0.8)); C = drap(ESC, ESC2, 5, 0.4, -0.05, 0.55)(V, N); C = C + (hexa(ESC3) - C) * (st(0.15, 0.85, N[:, 1] * 0.8 + 0.3 * soroll3(V * 0.7, 9) + clar) * 0.55)[:, None]; return C * (0.62 + 0.38 * st(0.03, 0.17, d))[:, None]
    return g
def panxa(c, T, pas=1.5, esc=None, ample=0.62, inv=1):
    """Per davant, plaques clares de la panxa; pels costats, escates."""
    e = esc or escat(c, T)
    def g(V, N):
        L = (V - c) @ T; n = N @ T * inv; C = e(V, N * inv); m = st(ample - 0.05, ample + 0.05, n[:, 2] / np.maximum(np.hypot(n[:, 0], n[:, 2]), 1e-6)); P = hexa(PAN) + (hexa(PAN2) - hexa(PAN)) * st(0.0, 0.6, soroll3(V * 0.5, 6))[:, None]; q = np.abs(((L[:, 1] + 0.12 * L[:, 0] ** 2 / 4) / pas) % 1 - 0.5); return C + (P * (0.45 + 0.55 * st(0.5, 0.40, q))[:, None] - C) * m[:, None]
    return g

def testa(g, c, T, cara='', k=1.0):
    """Cap de cobra: pla, ample de galtes, amb la caputxa oberta al darrere i dos ullals que no li caben a la boca."""
    X = lambda *v: c + T @ (A(*v) * k); R_ = lambda *r: np.array(r) * k; tz = T @ A(0, 0, 1); ob = {'a': 1.0, 'f': 0.55}.get(cara, 0.16)
    # la caputxa: un full corbat que s'obre com una petxina, amb les costelles marcades i dues marques que cremen
    nu, nv = 45, 40; u = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv); W = np.interp(v, [0, 0.12, 0.34, 0.58, 0.76, 0.90, 1.0], [3.4, 5.4, 11.4, 14.6, 13.0, 7.6, 2.4]); W = np.convolve(np.pad(W, 4, 'edge'), np.ones(9) / 9, 'valid'); Y = -16.5 + 20.5 * v; G = np.array([[X(W[j] * uu, Y[j] - 1.6 * uu * uu * (v[j] - 0.4), -3.4 - 2.2 * np.sin(np.pi * v[j]) + 0.026 * (W[j] * uu) ** 2 + 0.30 * np.cos(uu * 18)) for j in range(nv)] for uu in u])
    def cap_(V, N):
        L = ((V - c) @ T) / k; w = np.interp(L[:, 1], Y, W); uu = np.abs(L[:, 0]) / np.maximum(w, 1); C = drap('#56704f', ESC2, 7, 0.35, 0.0, 0.7)(V, N); C = C + (hexa(PAN2) - C) * (st(0.74, 0.20, uu) * 0.6)[:, None]; C = C * (0.60 + 0.40 * st(0.06, 0.20, np.abs((L[:, 1] * 0.62 + uu * 1.5) % 1 - 0.5)))[:, None]; C = C + (hexa(ESC2) - C) * (st(0.84, 0.98, uu) * 0.85)[:, None]; return C
    g.posa('cpt', graella(G), ESC, rev='#2a3530', w=1.3, pell=cap_)
    def en(uu, vv, e=0.35): j = vv * (nv - 1); i = (uu + 1) / 2 * (nu - 1); j0, i0 = int(j), int(i); p = G[i0, j0]; n = np.cross(G[min(i0 + 1, nu - 1), j0] - G[max(i0 - 1, 0), j0], G[i0, min(j0 + 1, nv - 1)] - G[i0, max(j0 - 1, 0)]); n /= np.linalg.norm(n); n = n if n @ tz > 0 else -n; return p + n * e * k, n
    for s in (-1, 1):
        # la marca de la cobra: un ull obert a cada banda, fet de llum
        q = [en(s * (0.60 + 0.20 * np.cos(a)), 0.60 + 0.125 * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 25)]; g.posa('mk%d' % s, cinta(np.array([p for p, n in q]), 0.80 * k * (0.75 + 0.45 * np.cos(np.linspace(0, 2 * np.pi, 25) - 0.6) ** 2), np.array([n for p, n in q]), 0.2), FO[1], w=0.75, emet=1, ombra=0); p, n = en(s * 0.60, 0.60); g.posa('mp%d' % s, ovoide(p, R_(1.05, 1.5, 0.3), base(T @ A(0, 1, 0), n)), FO[2], w=0.6, emet=1, ombra=0, res=0.07); g.glow(p + n, 5.2 * k, LL, 0.42)
        q = [en(s * (0.60 - 0.12 * t), 0.42 - 0.20 * t) for t in np.linspace(0, 1, 9)]; g.posa('ml%d' % s, cinta(np.array([p for p, n in q]), 0.5 * k * np.linspace(1, 0.1, 9), np.array([n for p, n in q]), 0.2), FO[1], w=0.65, emet=1, ombra=0)
    # el coll
    T0 = rot((0, 0, 1), -4) @ rot((0, 1, 0), -7) @ rot((1, 0, 0), 8); b0 = lambda *v: c + T0 @ (A(*v) * k); P = corba([b0(0, -17, -1.4), 0.65 * b0(0, -11, -1.6) + 0.35 * X(0, -11, -1.6), X(0, -5.5, -1.2), X(0, -0.6, -0.6)], pas=9); g.posa('coll', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.5, 1], [4.1, 3.6, 3.3]) * k, 20), ESC, w=1.15, pell=panxa(c, T, 1.55 * k, ample=0.42, inv=-1))
    # el crani, les celles i el musell
    s = U(ovoide(X(0, 1.6, -0.4), R_(5.0, 3.0, 4.6), T), *[ovoide(X(3.2 * x, 0.6, -0.4), R_(2.6, 2.4, 3.6), T) for x in (-1, 1)], ovoide(X(0, 0.7, 4.2), R_(3.3, 2.0, 3.7), T), *[con(X(1.3 * x, 2.5, 4.9), X(4.5 * x, 3.2, 0.6), 1.0 * k, 1.0 * k) for x in (-1, 1)], k=1.0 * k); s = treu(s, *[ovoide(X(2.75 * x, 1.75, 4.0), R_(1.4, 1.05, 1.4), T @ rot((0, 0, 1), 18 * x)) for x in (-1, 1)], k=0.3 * k); E = escat(X(0, 0, -6), T @ rot((1, 0, 0), 90), 0.9, 0.12); g.posa('cap', rugos(s, 0.08 * k, 1.0 * k, 3), ESC, w=1.2, res=0.12, pell=E)
    [g.posa('nr%d' % x, ovoide(X(1.0 * x, 1.1, 7.5), R_(0.42, 0.28, 0.35), T), '#0b0f10', w=0.4, res=0.06) for x in (-1, 1)]
    J = T @ rot((1, 0, 0), 26 * ob); Yj = lambda *v: X(0, -0.6, -1.6) + J @ (A(v[0], v[1] + 0.6, v[2] + 1.6) * k); g.posa('bar', U(ovoide(Yj(0, -1.6, 0.6), R_(4.1, 1.35, 3.6), J), ovoide(Yj(0, -1.5, 4.0), R_(2.7, 1.1, 3.0), J), k=0.8 * k), PAN, w=1.1, res=0.12, pell=lambda V, N: hexa(PAN) + (hexa(PAN2) - hexa(PAN)) * st(-0.1, 0.5, soroll3(V * 0.6, 3))[:, None])
    g.posa('gol', ovoide(X(0, -0.7 - 0.9 * ob, 2.4), R_(2.9, 0.6 + 1.5 * ob, 3.0), T), '#3c0a1c', w=0, pla=1, res=0.12)
    for x in (-1, 1): g.posa('ul%d' % x, tubm(corba([X(1.75 * x, -0.4, 5.8), X(1.85 * x, -2.4, 6.4), X(1.75 * x, -4.7, 5.6)], pas=7), np.linspace(0.62, 0.06, 15) * k, 9), OS, w=0.85, brill=0.4, pell=osp)
    l0, l1 = Yj(0, -0.55, 4.5), Yj(0.3, -0.7 - 1.0 * ob, 8.6); L = [l0, (l0 + l1) / 2 + T @ A(0, 0.5, 0), l1]; g.posa('lle', tubm(corba(L, pas=6), 0.42 * k, 7), '#c22c5a', w=0.6); [g.posa('ll%d' % x, tubm(corba([l1, l1 + T @ A(0.8 * x, -0.5, 1.0) * k, l1 + T @ A(1.9 * x, -0.2 - 0.5 * ob, 1.5) * k], pas=5), np.linspace(0.36, 0.05, 11) * k, 6), '#c22c5a', w=0.55) for x in (-1, 1)]
    ulls(g, s.infla(0.05), X, T, 2.75, 1.75, FO[1], LL, (1.4 * k, 0.9 * k), 22 if cara != 'f' else -8, 3.4 * k, {'f': 0.5}.get(cara, 1.0), blanc=FO[2])
    for x in (-1, 1): p, n = toca(s.infla(0.05), X(2.7 * x, 1.75, 0), -tz); g.posa('up%d' % x, ovoide(p + n * 0.34, R_(0.17, 0.62, 0.12), base(T @ rot((0, 0, 1), 16 * x) @ A(0, 1, 0), n)), '#0c1a0e', w=0, pla=1, res=0.05)
    # un cèrcol d'or amb una pedra: el que en queda, de quan era rei
    g.posa('dia', torn([(5.0, -0.45), (5.7, -0.4), (5.7, 0.4), (5.0, 0.45)], X(0, 3.0, -0.9), T @ rot((1, 0, 0), -16)).escala((1, 1, 0.92), X(0, 3.0, -0.9)), OR, w=0.95, brill=0.5, res=0.12, pell=dor); q = X(0, 4.5, 3.5); g.posa('dg', placa([(0, 1.7), (-1.0, 0.1), (0, -1.4), (1.0, 0.1)], 0.9 * k, q, base(T @ A(0, 1, -0.35), T @ A(0, 0.35, 1)), r=0.05, bisell=0.5), FO[1], w=0.85, emet=0.9, ombra=0, res=0.07); g.glow(q, 2.6, LL, 0.4); return X

def basto(g, m, d, n, baix, dalt, foc):
    """Fusta retorçada que acaba en una mà d'arrel; a dins, una calavera que crema."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, z=0.0: m + B @ A(x, y, z); t = np.linspace(-baix, dalt, 30); P = np.array([w_(0.35 * np.sin(y * 0.5), y, 0.3 * np.cos(y * 0.62)) for y in t]); g.posa('bas', tubm(P, np.interp(t, [-baix, 0, dalt], [0.62, 0.95, 1.15]) * (1 + 0.10 * np.sin(t * 1.7)), 9), FUS, w=1.1, pell=fus(3)); c = w_(0.2, dalt + 4.4)
    for i, a in enumerate(np.radians((20, 110, 205, 290))): D = B @ A(np.sin(a), 0, np.cos(a)); g.posa('ar%d' % i, tubm(corba([w_(0, dalt - 1.0), c - d * 4.2 + D * 2.8, c - d * 0.6 + D * 4.4, c + d * 3.0 + D * 3.6, c + d * 4.6 + D * 2.2], pas=6), np.linspace(0.95, 0.10, 25), 8), FUS, w=0.95, pell=fus(5 + i))
    R = B @ rot((0, 1, 0), -14); crani(g, 'cb', c, R, 0.98, OS, w=1.0, ull=LL, fons='#0a1a0e', dents=5, pell=osp, em=1); flama3(g, 'ff', c + d * 1.4, 9.6 * foc, FO, 1.55, 0.08); g.glow(c + d * 3, 7.5 * foc, LL, 0.5); g.fanal(c + d * 2 + A(0, 0, 6), LL, 0.6 * foc, 11)
    for i, (y, l) in enumerate(((dalt - 1.6, 1.4), (dalt - 5.6, 1.1))): g.posa('an%d' % i, torn([(0.7, -l / 2), (1.55, -l / 2 + 0.1), (1.55, l / 2 - 0.1), (0.7, l / 2)], w_(0.2, y), B), OR, w=0.85, brill=0.45, res=0.1, pell=dor)
    q = w_(0.4, dalt - 2.6, 1.2); [cinta_vent(g, 'cv%d' % i, [q, q + A(1.6 + i, -2.8, 0.6), q + A(2.0 + 1.6 * i, -6.4 - i, 0.4), q + A(3.6 + 1.6 * i, -9.4 - 1.8 * i, -0.2)], 1.05, ROB3, '#23091f', s=5 + i) for i in (0, 1)]; return w_

def llibre(g, c, B, foc, k=1.0):
    """Un llibre obert, relligat amb pell i cantoneres d'or; les pàgines cremen sense gastar-se."""
    X = lambda *v: c + B @ (A(*v) * k)
    for s in (-1, 1):
        R = B @ rot((0, 0, 1), 17 * s); q = X(3.5 * s, 0.35, 0); g.posa('cu%d' % s, caixa(q, np.array((3.7, 0.36, 4.6)) * k, 0.25 * k, R), CUI, w=1.05, res=0.12, pell=drap(CUI, CUI2, 4 + s)); g.posa('pg%d' % s, caixa(q + R @ A(-0.1 * s, 0.95, 0) * k, np.array((3.3, 0.62, 4.1)) * k, 0.2 * k, R), FULL, w=0.9, res=0.11, pell=lambda V, N, R=R, q=q: (lambda L: (hexa(FULL) + (hexa('#b8f5a0') - hexa(FULL)) * (st(0.85, 1.2, L[:, 1]) * 0.65)[:, None]) * (0.55 + 0.45 * st(0.05, 0.16, np.where(L[:, 1] > 1.3 * k, np.where((np.abs(L[:, 0]) < 2.5 * k) & (np.abs(L[:, 2]) < 3.3 * k), np.abs((L[:, 2] / k * 0.9) % 1 - 0.5), 1), np.abs((L[:, 1] / k * 2.6) % 1 - 0.5))))[:, None])((V - q) @ R))
        for z in (-1, 1): p = q + R @ A(3.2 * s, 0.05, 4.1 * z) * k; g.posa('ct%d%d' % (s, z), caixa(p, np.array((0.75, 0.55, 0.75)) * k, 0.2 * k, R), OR, w=0.7, brill=0.5, res=0.09, pell=dor)
    g.posa('ll', con(X(0, 0.1, -4.7), X(0, 0.1, 4.7), 0.75 * k, 0.75 * k), CUI2, w=0.95, res=0.11)
    if foc: p = X(0, 1.8, 0); flama3(g, 'fl', p, 5.6 * foc, FO, 1.15, -0.1); g.glow(p + A(0, 2, 0), 6.5 * foc, LL, 0.5); g.fanal(p + A(0, 3, 3), LL, 0.55 * foc, 10)
    return X

def fes(pose=''):
    g = Figura(gir=-22, cap=8, U=92, y0=65.5, alt=73.5); o = cosse(pose, a=(0.8, -0.2, 1.0), c=(0.5, -0.3, 0.5)); z = tria(pose, q=0, a=-2.2, f=2.6, c=-1.1, d=0.7); on = tria(pose, q=0.0, a=0.25, f=-0.3, c=0.45, d=-0.45)
    # la cua, enroscada a terra: camina ondulant
    t = np.linspace(0, 1, 60); a = np.radians(20) - t * np.radians(430) + 0.25 * on * np.sin(t * 9); R = np.interp(t, [0, 0.10, 0.75, 1], [0.6, 5.6, 9.4, 15.6]) + on * 1.3 * np.sin(t * 8); rr = np.interp(t, [0, 0.12, 0.45, 0.8, 1], [4.0, 3.9, 3.2, 1.8, 0.15]); y = np.interp(t, [0, 0.10, 0.30, 0.80, 0.93, 1], [9.0, 4.6, 3.2, 1.9, 3.0, 5.6 + 2 * abs(on)]); P = np.stack([np.sin(a) * R, np.maximum(y, rr), np.cos(a) * R * 0.86 - 0.6], 1); tb = tub(P[::4], rr[::4], 0.3)
    def cua(V, N): d = np.linalg.norm(V[:, None] - P[None], axis=2); i = np.argmin(d, 1); C = drap(ESC, ESC2, 5, 0.4, -0.05, 0.55)(V, N); C = C + (hexa(ESC3) - C) * (st(0.2, 0.9, -N[:, 1] + 0.25 * soroll3(V * 0.7, 9)) * 0.5)[:, None]; b = np.abs(((t[i] * 24) % 1) - 0.5); C = C * (0.60 + 0.40 * st(0.03, 0.12, b))[:, None]; return C + (hexa(PAN2) - C) * (st(0.45, 0.75, N[:, 1]) * 0.8)[:, None]
    g.posa('cua', tubm(P, rr, 18), ESC, w=1.2, pell=cua)
    tors = U(ovoide(A(0, 17.4, 0) + o, (5.6, 5.4, 4.6)), con(A(0, 14, 0) + o * 0.8, A(0, 5.0, 0.6), 4.7, 4.4), k=1.4); g.posa('tors', tors, ESC, w=1.1, res=0.15, pell=panxa(A(0, 0, -1.0), np.eye(3), 1.9, ample=0.30))
    # el mantell, obert per davant
    co_ = U(tors.infla(0.7), con(A(-3, 20.6, -0.4) + o, A(-7.0, 19.0, -0.2) + o, 3.0, 3.1), con(A(3, 20.6, -0.4) + o, A(7.0, 19.0, 0) + o, 3.0, 3.1), k=1.2); vc = tria(pose, q=-0.8, a=-5.6, f=6.0, c=-2.4, d=-0.4); Gc = vestit(U(co_, tb.infla(0.3), k=0.8), 21.6 + o[1], 3.0, (5.8, 4.9), (15.0, 13.0), (o[0], o[2] - 0.4), (o[0] * 0.5 + vc * 0.5, -1.4), 1.1, 9, nu=88, nv=34, s=9, a0=30, a1=330, vent=(vc, 1.0, -4), passos=230)
    def rb(V, N): C = drap(ROB, ROB2, 8, 0.42, -0.05, 0.45)(V, N); return C + (hexa('#1c5a2c') - C) * (st(9, 2, V[:, 1] + 2.4 * soroll3(V * 0.35, 4)) * 0.45)[:, None]
    g.posa('mant', graella(esparraca(fina(Gc, 4), 0.20, 12, 5)), ROB, rev=ROB3, w=1.3, plec=0.38, pell=rb)
    for i in (0, -1): V_ = fina(Gc, 4)[i]; m_ = len(V_); c_ = V_[: int(m_ * 0.80)]; g.posa('vor%d' % i, tubm(c_[::3] + A(0, 0, 0.15), 0.42, 7), OR, w=0.8, brill=0.45, pell=dor)
    # collar ample, d'or i pedra verda, com els de les tombes
    for i, (r, y, c1, p1) in enumerate(((7.9, 19.3, OR, dor), (6.9, 20.6, '#2f6a4a', drap('#3f8a5c', '#173a2a', 6)), (5.8, 21.8, OR, dor))): C = A(0, y, 0) + o; g.posa('col%d' % i, torn([(r - 1.8, 0.75), (r - 0.2, -0.75), (r + 0.45, -0.55), (r + 0.35, 0.1), (r - 1.3, 1.45)], C, rot((1, 0, 0), 9)).escala((1, 1, 0.84), C), c1, w=0.95, brill=0.42, res=0.13, pell=p1)
    for i in range(9): a_ = np.radians(-72 + 18 * i); C = A(0, 18.6, 0) + o; p = C + rot((1, 0, 0), 9) @ A(np.sin(a_) * 8.3, 0, np.cos(a_) * 8.3 * 0.84); g.posa('pj%d' % i, ovoide(p + A(0, -1.0, 0.1), (0.62, 1.15, 0.5)), FO[1] if i == 4 else OR, w=0.65, brill=0.4, res=0.09, emet=0.9 if i == 4 else 0, **({} if i == 4 else dict(pell=dor)))
    p, n = toca(tors.infla(0.3), A(0, 10.6, 0) + o * 0.6, (0, 0, -1)); g.posa('cin', torn([(4.6, -0.8), (5.5, -0.7), (5.5, 0.7), (4.6, 0.8)], A(0, 10.4, 0.2) + o * 0.6), CUI, w=0.95, res=0.13, pell=drap(CUI, CUI2, 3)); crani(g, 'csi', p + n * 0.8, base((0, 1, 0), n), 0.52, OS, w=0.8, ull=LL, fons='#0a1a0e', dents=4, pell=osp, em=1)
    # el cap i la caputxa
    cc = A(0, 36.0, 3.0) + o * 1.35; T = rot((0, 0, 1), tria(pose, q=-4, a=-9, f=13, c=-8, d=2)) @ rot((0, 1, 0), tria(pose, q=-7, a=-10, f=-8, c=-8, d=-6)) @ rot((1, 0, 0), tria(pose, q=8, a=9, f=-9, c=9, d=8)); testa(g, cc, T, pose, 1.14); g.fanal(cc + A(0, -3, 11), LL, 0.28, 10)
    # el braç del bastó
    man = drap(ROB, ROB2, 12); pm = escat(A(0, 0, 0), np.eye(3), 1.6); sh = A(6.4, 18.8, 0.6) + o; co, m, d = gest(pose, q=((12.8, 15.6, 2.4), (15.6, 18.4, 7.0), (0.05, 1, 0.02)), a=((13.6, 19.0, 2.6), (18.2, 22.4, 7.6), (0.30, 1, 0.16)), f=((13.0, 16.2, 1.0), (16.8, 19.4, 4.8), (0.34, 1, -0.05)), c=((12.6, 15.6, 1.6), (15.2, 18.6, 6.2), (0.12, 1, 0.06)), d=((13.0, 15.8, 3.2), (15.8, 18.6, 7.8), (0.00, 1, -0.02))); co, m = co + o, m + o; d /= np.linalg.norm(d); basto(g, m, d, (-0.2, 0, 1), tria(pose, q=17.6, a=14, f=16), 13.6, tria(pose, q=1.0, a=1.45, f=0.7)); agafa(g, '1', -1, sh, co, m, d, 0.98, ESC, ROB, 1.45, (2.9, 2.7, 2.6, 4.0), ROB3, man)
    # el braç del llibre, amb la cadena que el lliga a la cintura
    sh = A(-6.4, 18.8, 0.6) + o; co, m, d = gest(pose, q=((-12.6, 13.8, 2.8), (-15.0, 14.8, 8.6), (-0.30, 0.25, 0.95)), a=((-13.6, 16.8, 2.4), (-17.4, 19.6, 8.4), (-0.35, 0.35, 0.9)), f=((-13.0, 14.6, 2.0), (-16.4, 17.0, 6.6), (-0.45, 0.45, 0.8)), c=((-12.4, 13.4, 3.6), (-14.6, 14.2, 9.2), (-0.28, 0.22, 0.95)), d=((-12.8, 14.2, 2.0), (-15.2, 15.4, 7.8), (-0.32, 0.28, 0.95))); co, m = co + o, m + o; d /= np.linalg.norm(d); ma(g, 'mo', m, d, (0.1, 1, -0.15), ESC, 1.55, 0.35, 16, urpa=OS2, polze=-1, w=1.0, g=0.9, pell=pm); maniga(g, 'b2', sh, co, m, ROB, (2.9, 2.7, 2.6, 4.0), ROB3, man)
    Bl = rot((0, 1, 0), 14) @ rot((1, 0, 0), 34) @ rot((0, 0, 1), tria(pose, q=6, a=10, f=16)); cl = m + d * 4.0 + A(0, 1.7, 0.4); X = llibre(g, cl, Bl, tria(pose, q=1.0, a=1.6, f=0.6), 1.0); cadena(g, 'cad', corba([X(-3.0, -0.6, 4.2), X(-1.0, -5.0, 3.4), A(-8.0, 6.6, 8.0) + o * 0.5, A(-4.4, 9.8, 5.2) + o * 0.6], pas=9), FERR, 1.25, w=0.7)
    return g

NOMS = {'nigromant': '', 'nigromant_a': 'a', 'nigromant_f': 'f', 'nigromant_c': 'c', 'nigromant_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
