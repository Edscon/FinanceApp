# L'Arna: s'ha menjat els vestits de tota una cort i ara s'hi cus els seus. Porta l'agulla més llarga que ella, i a les ales, dos ulls que no parpellegen.
import sys
from heroi import *
from maq import Malla
NEG, ALA, ALA2, ALA3, OSS, OSS2, PEL, PEL2, CAR, CAR2, CAR3, LL, LL2, ROB, ROB2, ACE, ACE2, URP = '#0e0916', '#3f2b5a', '#1a122c', '#684c88', '#e0d2bc', '#93806e', '#d8cab4', '#7d6c66', '#3a2c4e', '#17101f', '#5c4a74', '#b066ff', '#f6eaff', '#40304f', '#191222', '#a9aebd', '#4b4f60', '#8d8078'
VI = ('#6a24c8', '#b878ff', '#f8efff')
osp = taques(OSS, OSS2, 1.7, 0.18, 6); quit = lambda s=4, m=2.0: taques(CAR, CAR2, m, 0.12, s, 0.3)

def ala(g, s, S_, al, dalt=True):
    """Una ala oberta, pintada a mida: vora mossegada, venes i, a la de dalt, un ull que mira."""
    nu, nv = 120, 90; u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij')
    if dalt: f = np.radians(78 - 92 * u + al); R_ = np.interp(u, [0, 0.10, 0.24, 0.45, 0.70, 0.9, 1], [17.5, 24.0, 27.0, 23.0, 19.0, 17.0, 14.0]); den = 0.8 * np.abs(np.sin(u * np.pi * 7)) + 0.7 * np.abs(np.sin(u * np.pi * 16 + 1))
    else: f = np.radians(2 - 78 * u + al * 0.7); R_ = np.interp(u, [0, 0.2, 0.45, 0.62, 0.74, 0.86, 1], [14.0, 17.5, 17.0, 18.5, 23.5, 16.0, 11.0]); den = 0.8 * np.abs(np.sin(u * np.pi * 6)) + 0.6 * np.abs(np.sin(u * np.pi * 14 + 2))
    L = v * (R_ - den); X_, Y_ = L * np.cos(f), L * np.sin(f); Z_ = -1.4 - (3.4 if dalt else 2.4) * v + 0.9 * np.cos(u * 26) * v * 0.6 - (0 if dalt else 1.6); O = np.stack([S_[0] + s * X_, S_[1] + Y_, S_[2] + Z_], -1)
    so = soroll3(np.stack([X_ * 0.4, Y_ * 0.4, np.full_like(X_, 3.0 * s + dalt)], -1).reshape(-1, 3), 5).reshape(nu, nv); pinta = lambda q, m, c: q * (1 - m[..., None]) + hexa(c) * m[..., None]
    q = hexa(ALA) + (hexa(ALA2) - hexa(ALA)) * st(-0.1, 0.35, so + 0.7 * (0.62 - v))[..., None]; q = pinta(q, st(0.86, 0.885, v + 0.05 * so + 0.02 * np.cos(u * 70)), ALA3); q = pinta(q, st(0.935, 0.95, v + 0.02 * so), NEG)
    for i in range(1, 8): q = pinta(q, st(0.0075, 0.004, np.abs(u - i / 8 - 0.02 * np.sin(v * 5 + i))) * st(0.15, 0.3, v) * 0.85, NEG)
    if dalt:   # l'ull de l'ala: anell d'os, negre, i l'iris encès amb la nineta esquinçada
        c = np.radians(40 + al); ax, ay = 14.6 * np.cos(c), 14.6 * np.sin(c); dx, dy = X_ - ax, Y_ - ay; co, si = np.cos(-0.35), np.sin(-0.35); ex, ey = dx * co - dy * si, dx * si + dy * co; d = np.hypot(ex / 5.9, ey / 4.7) + 0.05 * so; q = pinta(q, st(1.03, 0.98, d), OSS); q = pinta(q, st(1.03, 0.98, d) * st(0.0, 0.3, so) * 0.75, OSS2); q = pinta(q, st(0.80, 0.76, d), NEG); q = pinta(q, st(0.60, 0.52, d), VI[0]); q = pinta(q, st(0.48, 0.30, d), VI[1]); q = pinta(q, st(1.0, 0.8, np.hypot(ex / 0.75, ey / 2.5)), NEG)
        e = A(S_[0] + s * ax, S_[1] + ay, S_[2] - 1.0); g.glow(e, 7.0, LL, 0.42)
    else: q = pinta(q, st(1.03, 0.95, np.hypot((X_ - 9.0) / 2.0, (Y_ + 9.5) / 2.4) + 0.05 * so), OSS2); q = pinta(q, st(0.75, 0.65, np.hypot((X_ - 9.0) / 2.0, (Y_ + 9.5) / 2.4)), NEG)
    m = graella(O[::-1] if s < 0 else O); C = np.clip((q[::-1] if s < 0 else q).reshape(-1, 3), 0, 1); g.posa('al%d%d' % (s, dalt), Malla(m.V, m.F, None, C), ALA, w=1.25, plec=0.0, rev=ALA2)
    if dalt: P = O[0, :]; g.posa('ne%d' % s, tubm(P[::6], np.linspace(1.25, 0.25, len(P[::6])), 9), CAR, w=1.0, pell=quit(7))

def arneta(g, nom, p, k, gir):
    """Una arna petita i encesa, que li volta la mà."""
    B = g.R.T @ rot((0, 0, 1), gir)
    for s in (-1, 1):
        F = [(0, -0.2), (0.7, 0.9), (2.2, 1.9), (2.6, 0.9), (1.7, -0.1), (1.9, -1.4), (1.0, -1.7), (0.15, -0.7)]; F = F if s > 0 else [(-x, y) for x, y in F][::-1]; [g.posa('%s%d%d' % (nom, s, j), placa([(x * k * e, y * k * e) for x, y in F], 0.1, p + B @ A(0.1 * s, 0, 0.1 * j), B, r=0.02), c, w=0.5 if j == 0 else 0, emet=1, ombra=0, res=0.06) for j, (c, e) in enumerate(((VI[0], 1.0), (VI[1], 0.72)))]
    g.posa(nom + 'c', con(p + B @ A(0, -1.0 * k, 0.3), p + B @ A(0, 0.8 * k, 0.3), 0.28 * k, 0.34 * k), VI[2], w=0, emet=1, ombra=0, res=0.05); g.glow(p, 3.2 * k, LL, 0.5)

def cap_arna(g, c, T, cara='', al=0.0):
    """El cap: negre, amb dos ulls d'insecte que li ocupen mitja cara i dues antenes com plomes d'os."""
    h = lambda *q: c + T @ A(*q)
    cap = U(ovoide(h(0, 0.6, -0.4), (4.9, 4.6, 4.5), T), ovoide(h(0, -2.2, 1.7), (2.7, 2.2, 2.9), T), *[con(h(0.6 * s, 2.0, 3.6), h(4.4 * s, 4.4, 0.6), 0.9, 0.6) for s in (-1, 1)], *[con(h(3.4 * s, 0.6, -0.6), h(6.6 * s, 0.0 - 1.6 * i, -2.4), 1.8, 0.12) for s in (-1, 1) for i in (0, 1.2)], k=0.7); g.posa('cap', cap, CAR, w=1.2, res=0.13, pell=quit(4, 2.2))
    al_ = 1.0 if cara != 'f' else 0.5
    for s in (-1, 1):
        p, n = toca(cap, h(2.35 * s, 0.35, 0), -T[:, 2]); B = base(T @ rot((0, 0, 1), 30 * s) @ A(0, 1, 0), n); E = [(-2.7, -0.2), (-1.2, 1.15 * al_), (1.2, 1.3 * al_), (2.9, 0.75 * al_), (2.6, -0.6 * al_), (0.6, -1.5 * al_), (-1.6, -1.1 * al_)]; E = E if s > 0 else [(-x, y) for x, y in E][::-1]
        g.posa('un%d' % s, placa([(x * 1.16, y * 1.22) for x, y in E][::-1], 0.6, p, B, r=0.05, suau=True), NEG, w=0.9, res=0.08); g.posa('ui%d' % s, placa(E[::-1], 0.7, p + n * 0.18, B, r=0.05, suau=True), VI[1], w=0, emet=1, ombra=0, res=0.07, pell=lambda V, N, p=p: hexa(VI[2]) + (hexa(VI[1]) - hexa(VI[2])) * st(0.5, 1.6, np.linalg.norm(V - p - n * 0.4, axis=1))[:, None]); g.glow(p + n * 1.2, 5.2, LL, 0.7)
        g.posa('mb%d' % s, tubm(corba([h(1.1 * s, -3.6, 3.6), h(1.7 * s, -5.2, 4.2), h(0.5 * s, -6.2, 4.6)], pas=6), np.linspace(0.62, 0.08, 13), 8), OSS, w=0.8, pell=osp)
        # l'antena: una ploma d'os que se'n va enrere
        P = corba([h(1.5 * s, 4.4, 1.0), h(3.0 * s, 8.6, 0.8), h(6.4 * s, 12.2 + 0.1 * al, -0.6), h(10.6 * s, 12.4 + 0.2 * al, -2.0), h(13.0 * s, 9.8 + 0.2 * al, -2.6)], pas=9); m_ = len(P); g.posa('an%d' % s, tubm(P, np.linspace(0.62, 0.16, m_), 8), '#a87a3e', w=0.85)
        for i in range(4, m_ - 1):
            d = P[min(i + 1, m_ - 1)] - P[i - 1]; d /= np.linalg.norm(d); lt = np.cross(d, T @ A(0, 0, 1)); L = 2.7 * np.sin(np.pi * min(1.0, (i - 3) / (m_ - 4) * 0.86 + 0.12)); [g.posa('at%d%d%d' % (s, i, j), con(P[i], P[i] + lt * j * L + d * L * 0.75, 0.42, 0.07), PEL, w=0.5, res=0.09, grup='ant%d%d' % (s, j), pell=drap(PEL, PEL2, i, 0.6)) for j in (-1, 1)]
    g.fanal(c + T @ A(0, 0, 9), LL, 0.5, 9)
    return h

def fes(pose=''):
    g = Figura(gir=-20, cap=8, U=78, y0=54, alt=62); o = cosse(pose, a=(0.9, 0.8, 1.2)) + A(0, tria(pose, q=0, c=0.6, d=-0.2, a=0.6), 0); z = tria(pose, q=0, a=-2.6, f=2.8, c=-1.4, d=0.8); al = tria(pose, q=0.0, a=9.0, f=-20.0, c=7.0, d=-6.0)
    for s in (-1, 1): ala(g, s, A(2.4 * s, 18.6, -2.4) + o, al, False); ala(g, s, A(2.2 * s, 20.4, -2.0) + o, al, True)
    # les potes: dues urpes negres que gairebé no toquen a terra
    for s, (p, a, t) in zip((-1, 1), peus(pose, 2.2, 3.4)):
        B = rot((0, 1, 0), a) @ rot((1, 0, 0), t); q = p * A(1, 0.7, 1) + A(0, 0.6, 1.4); g.posa('ca%d' % s, U(con(A(1.8 * s, 8.6, 0) + o * 0.6, q + A(0, 3.6, -1.4), 1.6, 0.95), con(q + A(0, 3.6, -1.4), q + A(0, 0.4, 0), 0.95, 0.85), k=0.4), CAR, w=1.0, res=0.12, pell=quit(5)); [dit(g, 'pe%d%d' % (s, i), [q + A(0, 0.4, 0), q + B @ A(1.1 * i, 0.7, 2.0), q + B @ A(1.6 * i, 0.0, 3.4)], 0.72, 0.5, CAR, URP, w=0.85) for i in (-1, 0, 1)]
    # cos prim, de quitina, i una faldilla feta de trossos de vestits d'altri
    tors = U(ovoide(A(0, 16.8, 0) + o, (4.6, 4.6, 3.9)), ovoide(A(0, 11.2, 0) + o * 0.8, (3.0, 3.4, 2.8)), k=1.6); g.posa('tors', tors, CAR, w=1.1, res=0.14, pell=quit(3, 2.6)); [g.raya([toca(tors, A(x, y - 0.10 * x * x, 0) + o * 0.9, (0, 0, -1), 60)[0] + A(0, 0, 0.05) for x in np.linspace(-3.2, 3.2, 9)], 0.6, marge=1.1) for y in (14.4, 13.0, 11.8)]
    ma_ = ovoide(A(0, 9.6, 0) + o * 0.7, (4.0, 3.2, 3.6)); G = vestit(ma_.infla(0.2), 11.2 + o[1] * 0.8, 1.4, (3.7, 3.4), (9.8, 8.2), (o[0] * 0.8, o[2] * 0.8), (z * 0.6, -0.6), 1.1, 8, nu=80, nv=28, s=7, vent=(z * 2.4, 0, -2), passos=180); pf = lambda V, N: (lambda C: np.where((np.abs(V[:, 1] - 5.0 - 0.3 * np.sin(V[:, 0] * 3)) < 0.36)[:, None], hexa('#a87a3e'), C))(drap(ROB, ROB2, 6, 0.5)(V, N)); g.posa('fald', graella(esparraca(fina(G, 4, True), 0.36, 11, 5, True), True), ROB, rev=ROB2, w=1.2, plec=0.36, pell=pf); g.posa('cin', torn([(2.8, -0.6), (3.9, -0.6), (4.2, 0), (3.9, 0.6), (2.8, 0.6)], A(0, 11.3, 0) + o * 0.8).escala((1, 1, 0.9), A(0, 11.3, 0) + o * 0.8), '#a87a3e', w=0.95, res=0.11, brill=0.4)
    # el coll: pèl clar i esbufegat, com una estola robada
    R = np.random.default_rng(4)
    for f_, (y, rx, rz, n_, L, r_) in enumerate(((18.8, 5.6, 4.7, 21, 3.6, 1.5), (20.6, 4.9, 4.2, 18, 3.4, 1.5), (22.2, 3.6, 3.3, 14, 2.8, 1.4))):
        for i in range(n_): a = 2 * np.pi * (i + 0.5 * (f_ % 2)) / n_; d = A(np.sin(a), 0, np.cos(a)); b = A(0, y, 0) + o + d * A(rx, 0, rz); e = b + d * R.uniform(2.6, 3.6) + A(R.uniform(-0.5, 0.5) + z * 0.1, -L * R.uniform(0.5, 1.0), 0); g.posa('pl%d%d' % (f_, i), con(b, e, r_, 0.08), PEL, w=0.85, res=0.13, grup='coll%d' % f_, pell=drap(PEL, PEL2, 20 + i + 30 * f_, 0.5, 0.0, 0.5))
    # el cap: negre, amb dos ulls d'insecte que li ocupen mitja cara
    T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -9), f=rot((0, 0, 1), 14), c=rot((0, 0, 1), -6), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 6) @ rot((1, 0, 0), tria(pose, q=8, a=4, f=-8, c=9, d=9)); c = A(0.2, 27.0, 2.0) + o * 1.2; h = lambda *q: c + T @ A(*q)
    cap_arna(g, c, T, pose, al)
    # els braços: prims, de quitina, amb espines al colze
    def brac(n, s, sh, co, wr): g.posa('br' + n, U(ovoide(sh, (2.3, 2.3, 2.2)), con(sh, co, 1.45, 1.1), con(co, wr, 1.5, 1.0), k=0.4), CAR, w=1.05, res=0.12, pell=quit(12 + s)); g.posa('ez' + n, con(co, co + (co - sh) * 0.28 + A(0.5 * s, 0.4, -1.6), 0.8, 0.06), OSS, w=0.8, res=0.09, pell=osp)
    # l'agulla: acer, l'ull a dalt i el fil encès que se'n va amb el vent
    sh = A(4.6, 19.4, 0.8) + o; co, m, d = gest(pose, q=((10.2, 14.6, 3.0), (12.4, 16.2, 8.4), (0.10, 1, -0.05)), a=((11.4, 18.8, 1.8), (15.0, 21.4, 6.4), (0.86, 0.62, 0.35)), f=((10.6, 15.6, 1.8), (13.8, 16.6, 6.0), (0.55, 1, 0)), c=((10.0, 14.4, 2.2), (12.0, 15.4, 7.6), (0.17, 1, -0.05)), d=((10.4, 14.8, 4.0), (12.6, 16.8, 9.2), (0.04, 1, -0.05))); co, m = co + o, m + o; d /= np.linalg.norm(d); B = base(d, (0.1, 0, 1)); w_ = lambda x, y, zz=0: m + B @ A(x, y, zz); sg = -1 if pose == 'a' else 1   # quan ataca, la punta va al davant
    L1, L2 = (15.6, 21.0) if pose != 'a' else (17.0, 13.0); ac = lambda V, N: (lambda C: C + (hexa('#e6eaf4') - C) * (st(0.1, 0.8, (N @ g.R.T[:, 0] * -0.5 + 0.5 * N[:, 1])) * 0.7)[:, None])(taques(ACE, ACE2, 1.8, 0.14, 5, 0.3)(V, N))
    if pose == 'a': g.posa('ag', U(con(w_(0, L1 + 7), w_(0, L1 - 4), 0.06, 0.85), con(w_(0, L1 - 4), w_(0, -L2), 0.85, 0.85)), ACE, w=1.05, brill=0.8, res=0.1, pell=ac); ue = w_(0, -L2 - 1.8)
    else: g.posa('ag', U(con(w_(0, -L1), w_(0, -L1 + 10), 0.06, 0.85), con(w_(0, -L1 + 10), w_(0, L2), 0.85, 0.85)), ACE, w=1.05, brill=0.8, res=0.1, pell=ac); ue = w_(0, L2 + 1.8)
    P = np.array([ue + B @ A(1.25 * np.sin(t), 2.7 * np.cos(t), 0) for t in np.linspace(0, 2 * np.pi, 33)]); g.posa('ull_a', tubm(P, 0.72, 9), ACE, w=1.0, brill=0.8, pell=ac)
    f1 = corba([ue + A(0, 0, 0.6), ue + A(-3.0 + z, 1.6, 1.2), ue + A(-5.6 + 2 * z, -2.0, 0.8), ue + A(-3.4 + 2 * z, -6.0, 1.6), ue + A(-6.6 + 3 * z, -9.4, 1.0)], pas=9) if pose != 'a' else corba([ue + A(0, 0, 0.6), ue + A(-3.0, -2.6, 1.2), ue + A(-7.4, -1.6, 0.8), ue + A(-10.0, -5.0, 1.2)], pas=9); g.posa('fil', tubm(f1, np.linspace(0.30, 0.10, len(f1)), 7), VI[1], w=0.45, emet=1, ombra=0); [g.glow(v, 2.6, LL, 0.3) for v in f1[4::7]]
    wr = puny(g, 'm1', m, d, m - co, CAR, 0.85, 1.22, ma=-1, w=0.95); brac('1', 1, sh, co, wr)
    # l'altra mà, oberta, i una arna encesa que s'hi atura
    sh = A(-4.6, 19.4, 0.8) + o; co, m, d, n = gest(pose, q=((-9.8, 14.8, 3.0), (-12.6, 16.6, 7.8), (-0.45, 0.62, 0.62), (0.0, -0.75, 0.65)), a=((-10.8, 17.4, 2.0), (-15.2, 19.8, 6.4), (-0.7, 0.6, 0.4), (0.2, -0.4, 1)), f=((-10.2, 16.0, 2.4), (-12.4, 20.4, 6.6), (-0.3, 0.95, 0.2), (0.2, -0.3, 1)), c=((-9.6, 14.6, 3.6), (-12.2, 15.8, 8.6), (-0.45, 0.55, 0.68), (0.0, -0.75, 0.65)), d=((-10.0, 15.0, 2.2), (-13.0, 17.0, 7.0), (-0.47, 0.66, 0.56), (0.0, -0.75, 0.65))); co, m = co + o, m + o; d /= np.linalg.norm(d); brac('2', -1, sh, co, m); ma(g, 'mo', m, d, n, CAR, 1.3, 0.44, 17, urpa=URP, polze=1, w=0.95, llarg=1.16, g=0.85, pell=quit(14, 1.6))
    if pose != 'f': q = m + d * 6.2 + A(0, 1.6, 1.2); [arneta(g, 'ar%d' % i, q + g.R.T @ A(x, y, 0.4 * i), k, a) for i, (x, y, k, a) in enumerate(((0.0, 0.0, 1.15, 14),))]; g.fanal(q + A(0, 0, 2), LL, 0.6, 9)
    return g

NOMS = {'arna': '', 'arna_a': 'a', 'arna_f': 'f', 'arna_c': 'c', 'arna_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
