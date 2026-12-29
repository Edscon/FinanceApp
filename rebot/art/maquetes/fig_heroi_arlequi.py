# L'Arlequí: feia riure una cort que ja no hi és. Algú li va trencar la màscara d'un cop de destral, i a sota no hi havia cara: hi havia una fosca que riu. Balla, i qui el segueix amb la mirada ja ha perdut.
import sys
from heroi import *
VER, VER2, NIT, NIT2, POR, POR2, OR, OR2, ACER, GUA, LL = '#8c1e34', '#420d1e', '#322b48', '#171226', '#efe6d8', '#9c8d9e', '#c3913f', '#6b431e', '#a7b2c6', '#cfc2b3', '#ff4a94'
BRASA, FOSCA, PINT, RIU, PUNTA, PUNTA2 = '#ff3f8c', '#0d0714', '#8a1a33', '#ffe3ee', '#5a1a34', '#260a1a'  # la llum de dins de la màscara, el rombe pintat, els ulls i la tercera punta del barret
tela = lambda c1, c2, s: drap(c1, c2, s, 0.4, 0.0, 0.42)
mig = lambda c, T, s=1, k=0: lambda V, N: (lambda e, x: (hexa(VER) + (hexa(VER2) - hexa(VER)) * e) * (1 - x) + (hexa(NIT) + (hexa(NIT2) - hexa(NIT)) * e) * x)(st(0.0, 0.42, soroll3(V * 0.4, 3 + k))[:, None], (((V - c) @ T)[:, 0] * s > 0).astype(float)[:, None])

def rombes(c, T, w, h, r=4.4):
    """Tela de rombes, amb un fil d'or a les juntes."""
    def f(V, N):
        L = (V - c) @ T; u = np.arctan2(L[:, 0], L[:, 2]) * r / w; v = L[:, 1] / h; p, q = u + v, u - v; e = st(0.0, 0.45, soroll3(V * 0.45, 5))[:, None]; k = ((np.floor(p) + np.floor(q)) % 2)[:, None]
        C = (hexa(VER) + (hexa(VER2) - hexa(VER)) * e) * (1 - k) + (hexa(NIT) + (hexa(NIT2) - hexa(NIT)) * e) * k; d = np.minimum(np.abs(p - np.round(p)), np.abs(q - np.round(q))); return np.where((d < 0.075)[:, None], hexa(OR), C)
    return f

def cascavell(g, n, p, r, d=(0, -1, 0)):
    d = A(*d) / np.linalg.norm(d); g.posa(n, U(esfera(p, r), con(p - d * r * 0.7, p - d * r * 1.35, r * 0.4, r * 0.3), k=0.2), OR, w=0.85, brill=0.6, res=0.1); v = g.R.T @ A(0, 0, 1); g.raya([p + v * r * 0.98 + d * r * 0.1 + np.cross(v, d) * r * x for x in (-0.55, 0, 0.55)], 0.4, marge=1.0)

def gorgera(g, n, c, T, r0, r1, dents, amp, cau=0.9, s=0.0, w=1.0):
    """Coll de tela emmidonada, fet tot de plecs."""
    a, v = np.meshgrid(np.linspace(0, 2 * np.pi, dents * 16 + 1), np.linspace(0, 1, 9), indexing='ij'); o = np.cos(dents * a + s); r = r0 + (r1 - r0) * v * (1 + 0.06 * np.sin(2 * a + s)); y = amp * o * v - cau * v; G = c + np.stack([np.sin(a) * r, y, np.cos(a) * r * 0.94], -1) @ T.T
    k = (st(0.35, -0.9, o) * (0.45 + 0.55 * (1 - v)))[..., None]; C = hexa(POR) * (1 - k) + hexa(POR2) * k; M_ = graella(G[::-1]); g.posa(n, Malla(M_.V, M_.F, None, C[::-1].reshape(-1, 3)), POR, rev='#c9b9c6', w=w, plec=0.3)

def cap_arlequi(g, c, T, cara='', k=1.0, vol=0.0, llarg=1.0):
    """La màscara, el barret de dues puntes i la llum que riu a dins. vol: cap on se'n van les puntes. llarg: com són de llargues."""
    q = lambda *v: c + T @ (A(*v) * k)
    g.posa('cap', U(ovoide(q(0, 0.6, -1.0), (5.7 * k, 5.5 * k, 5.0 * k), T), con(q(0, -3.0, -1.0), q(0, -5.0, -0.8), 3.4 * k, 3.6 * k), k=0.8), VER, w=1.1, res=0.14, pell=mig(c, T))
    M = U(ovoide(q(0, 0.3, 0.6), (4.8 * k, 5.0 * k, 4.8 * k), T), con(q(0, -2.2, 2.8), q(0, -5.0, 3.6), 2.9 * k, 1.1 * k), k=1.4); M = comu(M, pla(q(0, 0, 0.9), T @ A(0, 0, -1)), 0.25)
    ta = cara == 'f'; al = np.array([(-2.05, 2.05), (0.0, 1.15), (1.75, -0.35), (0.9, -1.0), (-0.9, -0.45)]) if not ta else np.array([(-1.5, 0.2), (0, 0.75), (1.5, 0.1), (1.2, -0.45), (0, 0.05), (-1.2, -0.35)])
    ulls = [placa([(x * -s * k * 1.02, y * k * 1.15) for x, y in al][::1 if s < 0 else -1], 3.2 * k, q(2.1 * s, 1.0, 4.4), T, r=0.06) for s in (-1, 1)]
    ob = 1.25 if cara == 'a' else 1.0; bo = [(-3.5, 1.15), (-2.4, 0.15), (-1.0, -0.42), (0.6, -0.42), (2.1, 0.2), (3.3, 1.35), (2.7, -0.75), (1.3, -1.95 * ob), (-0.2, -2.25 * ob), (-1.7, -1.75 * ob), (-3.0, -0.4)] if not ta else [(-2.2, -1.2), (-1.0, -0.1), (0.6, -0.1), (1.9, -1.1), (0.9, -0.95), (-0.9, -0.95)]; boca = placa([(x * k, y * k) for x, y in bo][::-1], 3.6 * k, q(0.1, -2.35, 4.6), T, r=0.05)
    tros_ = placa([(x * k, y * k) for x, y in [(-9, -1.9), (-3.1, -1.5), (-2.0, -0.2), (-0.35, 0.3), (-0.95, 1.7), (0.75, 2.9), (-0.1, 4.2), (0.9, 6.0), (0.4, 9), (-9, 9)]], 9.0 * k, q(0, 0, 1.0), T, r=0.05)
    def pell(V, N):
        L = (V - c) @ T / k; e = st(0.05, 0.45, soroll3(V * 0.5, 4))[:, None] * 0.55; C = hexa(POR) + (hexa(POR2) - hexa(POR)) * e; x, y = L[:, 0], L[:, 1]; r = st(1.03, 0.97, np.abs(x - 2.3) / 2.5 + np.abs(y - 0.75) / 4.3)[:, None]; C = C * (1 - r) + hexa(PINT) * r; t = st(1.03, 0.97, np.abs(x + 2.3) / 2.5 + np.abs(y - 0.75) / 4.3)[:, None]; return C * (1 - t) + hexa('#241c3a') * t
    g.posa('mas', treu(M, *ulls, boca, tros_, k=0.08), POR, w=1.25, res=0.1, rev='#8c7c8c', pell=pell)
    g.posa('dins', ovoide(q(0, -0.2, 1.0), (4.72 * k, 4.5 * k, 4.0 * k), T), NIT2, w=0, emet=1, ombra=0, res=0.16, pell=lambda V, N: (lambda d: hexa(FOSCA) + (hexa(BRASA) - hexa(FOSCA)) * d[:, None])(st(-0.7, -2.4, ((V - c) @ T)[:, 1] / k)))
    for s, m_ in ((-1, 1.18), (1, 0.95)): g.posa('foc%d' % s, placa([(x * -s * k * m_, y * k * m_ * 1.1) for x, y in (al if ta else np.array([(-1.9, 1.75), (-0.2, 0.75), (1.55, -0.55), (0.7, -0.95), (-0.9, -0.5)]))][::1 if s < 0 else -1], 0.25 * k, q(2.1 * s, 0.95, 4.75 if s < 0 else 4.35), T, r=0.05), RIU, w=0, emet=1, res=0.07, ombra=0)
    if not ta: [g.posa('den%d' % i, con(q(x, -1.4, z), q(x * 0.96, -4.0 + 0.12 * x * x, z - 0.2), 0.2 * k, 0.2 * k), POR, w=0.3, res=0.07, ombra=0, emet=0.25) for i, (x, z) in enumerate(((-2.2, 4.0), (-1.05, 4.35), (0.1, 4.5), (1.25, 4.4), (2.35, 4.0)))]
    n0 = q(0.45, 0.0, 5.0); g.posa('nas', con(n0, q(0.35, -1.0, 6.9), 0.9 * k, 0.36 * k), POR, w=0.9, res=0.08); vf = lambda x, y: toca(ovoide(q(0, 0.3, 0.6), (4.8 * k, 5.0 * k, 4.8 * k), T), q(x, y, 0), T @ A(0, 0, -1), 60)[0]
    for P_ in ([(0.75, 2.9), (1.7, 2.7), (2.2, 3.3), (3.0, 3.1)], [(-2.0, -0.2), (-1.6, -1.2), (-2.1, -1.6)], [(3.6, -1.4), (3.0, -2.0), (3.4, -2.7)]): g.raya([vf(*z_) for z_ in P_], 0.5, marge=1.0)
    [g.glow(q(2.1 * s, 0.9, 5.4), (3.6 if s < 0 else 2.6) * k, LL, 0.6 if s < 0 else 0.4) for s in (-1, 1)]; g.glow(q(0.1, -3.2, 5.4), 4.6 * k, LL, 0.4); g.fanal(q(0, -5.5, 8.5), LL, 0.35, 6.0 * k)
    # la vora del barret, a ones, i les dues puntes
    a = np.linspace(0, 2 * np.pi, 73); TB = T @ rot((1, 0, 0), -14); o = q(0, 3.3, -0.7); g.posa('vora', tubm(np.array([o + TB @ A(5.35 * k * np.sin(t), 0.55 * k * np.cos(6 * t), 5.1 * k * np.cos(t)) for t in a]), 0.92 * k, 9), OR, w=0.95, brill=0.45, pell=drap(OR, OR2, 6, 0.6, 0.15, 0.5))
    if llarg:
        for s, P, col, c2 in ((0, [(0.2, 4.0, -2.6), (0.8, 9.4, -4.2), (-0.8 - vol * 0.4, 14.6, -6.4), (-4.4 - vol, 17.0 + vol * 0.4, -8.2), (-7.6 - vol * 1.2, 15.6 + vol, -8.6)], PUNTA, PUNTA2), (-1, [(-1.8, 3.4, -0.6), (-5.6, 8.2, -0.8), (-10.8 - vol * 0.5, 11.8 + vol * 0.4, -0.8), (-15.8 - vol, 10.8 + vol * 0.9, -0.6), (-18.4 - vol * 1.1, 5.8 + vol * 1.5, -0.2)], VER, VER2), (1, [(2.0, 3.4, -0.6), (6.0, 8.0, -0.8), (11.0 - vol * 0.5, 10.8 + vol * 0.5, -0.8), (15.2 - vol, 8.6 + vol, -0.4), (16.6 - vol * 1.3, 3.8 + vol * 1.5, 0.0)], NIT, NIT2)):
            C = corba([q(*(A(*P[0]) + (A(*p) - A(*P[0])) * A(llarg ** 0.6, llarg, 1))) for p in P], pas=11); n = len(C); t = np.linspace(0, 1, n); r = k * np.interp(t, [0, 0.12, 0.4, 0.75, 1], [3.8, 3.9, 2.7, 1.45, 0.6]) * (1 + 0.05 * np.sin(t * 19)); g.posa('pun%d' % s, tubm(C, r, 16), col, w=1.2, pell=tela(col, c2, 8 + s)); D = np.gradient(C, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; v = g.R.T @ A(0, 0, 1)
            for x, i0, i1 in ((0.35, 0.10, 0.62), (-0.42, 0.34, 0.86)): I = range(int(n * i0), int(n * i1)); g.raya([C[i] + r[i] * (np.cross(D[i], v) * x + v * np.sqrt(1 - x * x)) for i in I], 0.4, marge=0.9)
            cascavell(g, 'cas%d' % s, C[-1] + D[-1] * 1.5 * k, 1.55 * k, D[-1])
    return q

def falc(g, n, m, d, front, k=1.0, mir=1):
    """Una falç de mitja lluna: el mànec, l'anella d'or i la fulla, que surt cap enfora."""
    B = base(d, front); W = lambda x, y, z=0: m + B @ (A(x * mir, y, z) * k); g.posa(n + 'm', con(W(0, -3.0), W(0, 3.0), 0.72 * k, 0.72 * k), '#5b2a3a', w=0.85, res=0.12); cascavell(g, n + 'p', W(0, -4.0), 1.0 * k, -(B @ A(0, 1, 0))); g.posa(n + 'a', torn([(0, 2.6), (1.5, 2.6), (1.75, 3.1), (1.5, 3.7), (0, 3.7)], m, B).escala((k, k, k), m) if k != 1 else torn([(0, 2.6), (1.5, 2.6), (1.75, 3.1), (1.5, 3.7), (0, 3.7)], m, B), OR, w=0.95, brill=0.55, res=0.1)
    th = np.radians(np.linspace(214, -28, 27)); t = np.linspace(0, 1, 27); O = np.stack([6.4 + 8.4 * np.cos(th), 9.4 + 9.2 * np.sin(th)], 1); w_ = 3.7 * np.sin(np.pi * (0.20 + 0.80 * t)) ** 0.75; w_[-1] = 0.04; I = O - np.stack([np.cos(th), np.sin(th)], 1) * w_[:, None]; pts = np.vstack([[(-0.95, 3.2)], O, I[::-1], [(0.95, 3.2)]]) * k * A(mir, 1); pts = pts if mir < 0 else pts
    s2 = np.sum(pts[:, 0] * np.roll(pts[:, 1], -1) - pts[:, 1] * np.roll(pts[:, 0], -1)); g.posa(n + 'f', placa(pts if s2 > 0 else pts[::-1], 0.55 * k, m, B, r=0.04, bisell=0.4), ACER, w=1.15, brill=0.6, res=0.13, pell=lambda V, N: (lambda f, r: (hexa('#5d677d') * (1 - f) + hexa('#d3dce9') * f) * (1 - r) + hexa('#7e4128') * r)(st(-0.15, 0.4, soroll3(V * A(0.4, 0.3, 0.4), 5) + 0.18)[:, None], st(0.16, 0.36, soroll3(V * 0.75, 11))[:, None] * 0.75))
    J = (O * 0.42 + I * 0.58)[3:-5] * k * A(mir, 1); g.raya([m + B @ A(x, y, 0.62 * k) for x, y in J], 0.42, marge=0.7)

def fes(pose=''):
    g = Figura(gir=-24, cap=8, U=80, y0=57, alt=64); dz = tria(pose, q=0, a=0.8, f=-1.8, c=0.5, d=0.5); dy = tria(pose, q=0, a=-1.0, f=-0.6, c=-0.3, d=-0.3); dx = tria(pose, q=-0.4, a=1.0, f=-2.0, c=0.3, d=-0.3); o = A(dx, dy, dz)
    # cames de dos colors, amb sabata de punta girada i cascavell
    PE = tria(pose, q=((A(-3.0, 0, -1.6), -34, 0), (A(4.2, 0, 2.6), 24, 0)), **{k: peus(k, 3.4, 4.8) for k in 'afcd'})
    for s, (p, a, ta), c1, c2 in zip((-1, 1), PE, (NIT, VER), (NIT2, VER2)):
        n0 = marca(g); Q = rot((0, 1, 0), a); b = A(p[0], 0, p[2]); t = bota(g, 'bo%d' % s, b, a, c1, 1.62, 3.0, punta=1.2); C = corba([b + Q @ A(0, 1.1, 5.0), b + Q @ A(0, 1.5, 6.9), b + Q @ A(0, 3.0, 7.7), b + Q @ A(0, 4.0, 6.8)], pas=6); g.posa('pt%d' % s, tubm(C, np.linspace(1.25, 0.42, len(C)), 10), c1, w=0.95); cascavell(g, 'cp%d' % s, C[-1] + A(0, 0.2, 0) - Q @ A(0, 0, 0.8), 0.85, Q @ A(0, 0.2, -1))
        g.posa('do%d' % s, torn([(0, -0.9), (2.1, -0.9), (2.75, 0.8), (2.4, 1.3), (0, 1.1)], t, Q, ang=lambda a_, r, y: 1 + 0.10 * np.cos(6 * a_) * (y > 0.3)), OR, w=0.95, res=0.12, brill=0.3, pell=drap(OR, OR2, 5, 0.6, 0.15, 0.5)); m = mou(g, n0, Q @ rot((1, 0, 0), ta) @ Q.T, p * A(1, 0, 1) + Q @ A(0, 0, 4.0), A(0, p[1] * 0.35, 0)) if ta else (lambda v: v)
        h = A(2.1 * s, 10.4, 0) + o * 0.5; tt = m(t); kn = h * 0.5 + tt * 0.5 + A(0.5 * s, 0, 1.0); c1, c2 = (VER, VER2) if s < 0 else (NIT, NIT2); g.posa('ca%d' % s, tub([h, kn, tt], [2.6, 2.05, 1.6], k=0.8), c1, w=1.0, res=0.13, pell=tela(c1, c2, 4 + s))
    tors = U(ovoide(A(0, 16.4, 0) + o, (4.7, 4.2, 3.8)), ovoide(A(0, 12.2, 0) + o * 0.7, (3.6, 3.0, 3.2)), k=1.6); g.posa('tors', tors, VER, w=1.05, res=0.10, pell=rombes(A(0, 11.0, 0) + o * 0.8, np.eye(3), 1.75, 2.55, 4.3))
    # el faldó de puntes, cada una amb el seu cascavell
    nu, nv, D = 8 * 20 + 1, 14, 8; a, v = np.meshgrid(np.linspace(0, 2 * np.pi, nu), np.linspace(0, 1, nv), indexing='ij'); u = a * D / (2 * np.pi); f = 1 - np.abs(2 * (u - np.floor(u)) - 1); L = 1.9 + (5.4 + 1.3 * np.sin(np.floor(u) * 2.3)) * f; r = 3.7 + (2.6 + 1.8 * f) * v ** 0.8; C0 = A(0, 11.6, 0) + o * 0.7
    vx = tria(pose, q=0.4, a=-2.4, f=2.4, c=-1.2, d=-1.2); G = C0 + np.stack([np.sin(a) * r + vx * v * v, -L * v + 0.0 * a, np.cos(a) * r * 0.9 + 0.2 * v], -1); par = (np.floor(np.clip(u, 0, D - 1e-6)) % 2)[..., None]; e = st(0.0, 0.42, soroll3(G.reshape(-1, 3) * 0.45, 6)).reshape(nu, nv, 1); c_ = (hexa(NIT) + (hexa(NIT2) - hexa(NIT)) * e) * (1 - par) + (hexa(VER) + (hexa(VER2) - hexa(VER)) * e) * par; vo = (v > 0.86)[..., None]; c_ = np.where(vo, hexa(OR), c_); M_ = graella(G[::-1]); g.posa('fal', Malla(M_.V, M_.F, None, c_[::-1].reshape(-1, 3)), VER, rev='#2a1626', w=1.05, plec=0.3)
    for i in range(D):
        j = int((i + 0.5) * 20); p = G[j, -1]
        if np.cos(a[j, 0]) > -0.5: cascavell(g, 'cf%d' % i, p + A(0, -0.7, 0), 0.85)
    g.posa('cint', torn([(0, -0.95), (3.9, -0.95), (4.25, 0), (3.9, 0.95), (0, 0.95)], C0).escala((1, 1, 0.88), C0), OR, w=0.95, res=0.12, brill=0.4, pell=drap(OR, OR2, 5, 0.6, 0.15, 0.5))
    cc = A(0.1, 20.4, 0.6) + o * 1.15; T = tria(pose, q=rot((0, 0, 1), 9), a=rot((0, 0, 1), -10), f=rot((0, 0, 1), 16), c=rot((0, 0, 1), 3), d=rot((0, 0, 1), 7)) @ rot((0, 1, 0), -9) @ rot((1, 0, 0), tria(pose, q=5, a=9, f=-9, c=7, d=7))
    gorgera(g, 'go0', cc + A(0, -0.4, 0), T, 2.4, 8.6, 9, 0.95, 1.7); gorgera(g, 'go1', cc + T @ A(0, 0.9, 0), T, 2.2, 6.8, 8, 0.8, 0.9, 1.4, 0.9)
    cap_arlequi(g, cc + T @ A(0, 6.6, 0.9), T, pose, 1.0, tria(pose, q=0, a=3.2, f=-3.4, c=1.0, d=-0.6))
    # els dos braços, cadascun amb la seva falç
    for s, col, c2, (co, m, d, fr) in ((1, NIT, NIT2, tria(pose, q=((9.8, 13.0, 3.2), (12.2, 15.8, 8.0), (0.02, 1, -0.10), (-0.1, 0.1, 1)), a=((10.8, 17.6, 3.0), (15.6, 17.4, 7.0), (0.86, 0.62, -0.1), (0, 0.1, 1)), f=((10.4, 15.6, 2.4), (13.4, 20.4, 5.2), (0.62, 1, -0.2), (0, 0.1, 1)), c=((10.0, 13.2, 2.4), (13.0, 14.6, 7.0), (0.24, 1, -0.10), (-0.1, 0.1, 1)), d=((10.2, 13.4, 4.4), (13.0, 16.2, 9.0), (0.02, 1, -0.10), (-0.1, 0.1, 1)))),
                                     (-1, VER, VER2, tria(pose, q=((-9.8, 14.2, 0.0), (-10.8, 12.0, 5.0), (-0.42, -1, 0.10), (0, -0.1, 1)), a=((-9.6, 21.6, 0.6), (-12.0, 26.0, 4.0), (-0.75, 1, -0.15), (0, 0.1, 1)), f=((-10.6, 13.6, 2.2), (-13.8, 11.0, 5.6), (-1, -0.35, 0.0), (0, -0.1, 1)), c=((-9.6, 14.0, 1.8), (-10.6, 12.2, 6.6), (-0.48, -1, 0.06), (0, -0.1, 1)), d=((-10.2, 14.4, -1.0), (-12.0, 12.4, 3.0), (-0.6, -1, 0.06), (0, -0.1, 1))))):
        sh = A(4.9 * s, 17.8, 0.4) + o; co = A(*co) + o; m = A(*m) + o; d = A(*d) / np.linalg.norm(d); falc(g, 'fa%d' % s, m, d, fr, 0.80, s if d[1] > 0 else -s); wr = puny(g, 'm%d' % s, m, d, m - co, GUA, 0.7, 1.35, ma=-s, w=0.9); u_ = wr - co; u_ /= np.linalg.norm(u_)
        maniga(g, 'b%d' % s, sh, co, wr, col, (2.9, 2.35, 2.1, 2.0), NIT2, tela(col, c2, 11 + s)); g.posa('pu%d' % s, torn([(0, -1.0), (2.2, -1.0), (2.75, 0.5), (2.45, 1.0), (0, 0.8)], wr - u_ * 0.6, base(u_, (0, 0.2, 1)), ang=lambda a_, r, y: 1 + 0.09 * np.cos(6 * a_) * (y > 0.2)), OR, w=0.95, res=0.11, brill=0.3, pell=drap(OR, OR2, 7 + s, 0.6, 0.15, 0.5))
    return g

NOMS = {'arlequi': '', 'arlequi_a': 'a', 'arlequi_f': 'f', 'arlequi_c': 'c', 'arlequi_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
