# L'Arna: guardava l'armari d'una reina morta. Se'n va menjar tots els vestits menys un, el que porta posat.
from peces import *
from mira import Figura, hexa, st

ALA, ALA2, ALA3, REV, VEST, VEST2, OSS, OSS2, PEL, PEL2, NEG, OR, LL, LL2, BRANC = '#6f5a94', '#453761', '#a58cc4', '#2a2040', '#4c3557', '#33243f', '#efe6d2', '#b3a38e', '#dfd2b8', '#a8957c', '#100b16', '#c39a55', '#c07cff', '#f6e8ff', '#6d5340'

def fes(v=0):
    g = Figura(gir=-24, cap=8, U=56, y0=48.5); drap = lambda c1, c2, s, k=0.42: lambda V, N: hexa(c1) + (hexa(c2) - hexa(c1)) * st(0.05, 0.4, soroll3(V * k, s))[:, None]
    # el vestit de la reina, rosegat de baix
    cos = U(con((0, 3, 0), (0, 14, 0), 4.4, 2.6), ovoide((0, 17.4, 0), (3.6, 3.8, 2.9)), k=1.2); G = vestit(cos, 14.6, 0.3, (3.0, 2.6), (7.4, 6.4), (0, 0), (-0.8, -0.5), 1.0, 8, nu=64, nv=32, s=4, vent=(-4, 0, -2), passos=220); g.posa('fald', graella(esparraca(fina(G, 4, True), 0.13, 11, 8, True), True), VEST, rev=NEG, w=1.05, plec=0.36, pell=lambda V, N: np.where(((V[:, 1] > 3.0) & (V[:, 1] < 4.1))[:, None], hexa(OR), drap(VEST, VEST2, 4)(V, N)))
    for s in (-1, 1): p = A(1.8 * s, 0, 4.6 + 0.6 * s); g.posa('peu%d' % s, comu(U(con(p + A(0, 0.55, 0), p + A(0.5 * s, 0.5, 2.0), 0.85, 0.6), k=0.2), pla((0, 0.05, 0), (0, -1, 0))), NEG, w=0.8, res=0.09)
    tors = U(ovoide((0, 17.0, 0), (3.5, 3.9, 2.9)), con((0, 13.6, 0), (0, 15.4, 0), 2.7, 2.7), k=1.0); g.posa('tors', tors, VEST2, w=0.95, res=0.12, pell=drap(VEST2, VEST, 6)); s_ = lambda x, y: toca(tors, (x, y, 0), (0, 0, -1))[0]
    for y in (13.6, 14.9, 16.2, 17.5): g.raya([s_(-1.0, y), s_(1.0, y + 0.8)], 0.26, marge=0.7); g.raya([s_(1.0, y), s_(-1.0, y + 0.8)], 0.26, marge=0.7)
    g.posa('cin', torn([(0, 13.0), (3.0, 13.0), (3.15, 13.6), (2.95, 14.3), (0, 14.3)]).escala((1, 1, 0.9)), OR, w=0.7, brill=0.4, res=0.1)
    # ales plegades com una capa, amb ulls que fan por
    def ala(nom, P, ample, cost, ull, r_ull, forma, plec, w=1.15):
        C = corba(P, pas=10); n = len(C); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; B = np.asarray(cost, float) - T * (T @ np.asarray(cost, float))[:, None]; B /= np.linalg.norm(B, axis=1)[:, None]; N = np.cross(B, T); t = np.linspace(0, 1, n); a = ample * np.interp(t, *np.array(forma).T); u = np.linspace(-1, 1, 25); fest = lambda k, t: 1 + 0.045 * np.sin(t * 34) * abs(k) ** 6
        G = np.stack([C + B * (a * k * fest(k, t))[:, None] + N * ((plec * k * k - 0.05 * np.cos(k * 9)) * a)[:, None] for k in u], 1); m = graella(fina(G, 2)); e = C[int(ull * (n - 1))]
        def pell(V, N_):
            q = V - e; d = np.sqrt((q ** 2).sum(1)); d2 = np.sqrt(((V[:, None] - C[None]) ** 2).sum(2)); j = d2.argmin(1); k = d2.min(1) / np.maximum(a[j], 0.4); b = hexa(ALA) + (hexa(ALA2) - hexa(ALA)) * st(0.55, 0.95, k + 0.12 * soroll3(V * 0.8, 3))[:, None]; b = b + (hexa(ALA3) - b) * (st(0.05, 0.1, np.sin(t[j] * 24 + 1.8 * k)) * (t[j] > 0.72) * 0.6)[:, None]
            for r0, r1, c_ in ((1.0, 0.0, '#e6d6b4'), (0.80, 0.0, '#2a1836'), (0.52, 0.0, '#c06cf0'), (0.24, 0.0, '#fff0ff')): b = np.where((d < r_ull * r0)[:, None], hexa(c_), b)
            return b
        g.posa(nom, m, ALA, rev=REV, w=w, plec=0.36, pell=pell)
        for k in (-0.62, -0.3, 0.3, 0.62): g.raya([C[i] + B[i] * a[i] * k * 0.92 + N[i] * ((plec * k * k * 0.85 - 0.05 * np.cos(k * 8.3)) * a[i] + 0.04) for i in range(4, int(n * 0.86))], 0.26, marge=0.5)
        g.raya([C[i] + N[i] * (-0.05 * a[i] + 0.04) for i in range(2, int(n * 0.92))], 0.34, marge=0.5)
    fo = ((0, 0.28), (0.12, 0.55), (0.4, 0.88), (0.68, 1.0), (0.88, 0.8), (1, 0.32))
    ala('al2', [(-2.0, 21.0, -3.2), (-6.0, 15.4, -5.4), (-8.6, 8.6, -5.6), (-10.6, 2.6, -5.0)], 5.6, (0.86, 0.1, -0.4), 0.62, 1.7, fo, 0.10)
    ala('ad2', [(2.4, 21.0, -3.2), (6.4, 15.4, -5.0), (8.8, 9.0, -5.2), (9.6, 3.4, -5.0)], 5.2, (0.9, -0.1, 0.3), 0.62, 1.6, fo, 0.10)
    ala('al1', [(-3.4, 21.6, 0.0), (-7.4, 16.4, 0.4), (-9.6, 10.0, 0.0), (-11.2, 3.4, -0.6)], 4.9, (0.62, 0.10, 0.76), 0.56, 2.3, fo, -0.16)
    ala('ad1', [(3.6, 21.6, 0.0), (7.6, 16.8, -0.4), (9.4, 11.0, -1.0), (10.4, 5.6, -1.6)], 4.4, (0.80, 0.05, -0.58), 0.56, 2.1, fo, -0.14)
    # coll de pèl
    R = np.random.default_rng(3)
    for f_, (y, r_, n, l, w_) in enumerate(((20.0, 4.1, 15, 4.2, 1.25), (21.6, 3.3, 13, 3.6, 1.15), (22.8, 2.4, 10, 3.0, 1.0))):
        for i in range(n): a = 2 * np.pi * (i + 0.5 * f_) / n + R.uniform(-0.1, 0.1); e = A(np.sin(a), 0, np.cos(a)); d = e * 0.85 + A(0, -0.62 - 0.1 * f_ + R.uniform(-0.1, 0.1), 0); d /= np.linalg.norm(d); q = A(0, y, 0) + e * A(r_ * 0.75, 0, r_ * 0.66); g.posa('pel%d_%d' % (f_, i), con(q, q + d * l * R.uniform(0.85, 1.15), w_, 0.05), PEL, w=0.85, res=0.12, pell=lambda V, N, y=y: hexa(PEL) + (hexa(PEL2) - hexa(PEL)) * st(0.3, -1.6, V[:, 1] - y + 0.3)[:, None] * 0.6)
    # màscara d'os
    c = A(0.5, 27.8, 2.0); T = rot((0, 0, 1), -7) @ rot((1, 0, 0), 6); h = lambda *q: c + T @ A(*q); cap = U(ovoide(h(0, 1.2, 0), (4.6, 4.7, 4.0), T), con(h(0, -1.2, 0.9), h(0, -5.4, 2.4), 3.2, 0.75), k=1.6); ull = [ovoide(h(1.95 * s, 0.35, 3.9), (1.35, 1.95, 1.8), T @ rot((0, 0, 1), 20 * s)) for s in (-1, 1)]; g.posa('masc', treu(rugos(cap, 0.06, 1.4, 3), *ull, *[ovoide(h(0.38 * s, -2.3, 4.1), (0.2, 0.5, 0.8), T @ rot((0, 0, 1), -12 * s)) for s in (-1, 1)], k=0.18), OSS, w=1.15, res=0.12, rev=NEG, pell=taques(OSS, OSS2, 2.4, 0.30, 4, 0.1)); g.posa('nuca', ovoide(h(0, 1.0, -1.4), (4.5, 4.6, 3.9), T), PEL2, w=0.9, res=0.14)
    f = lambda x, y: toca(cap, h(x, y, 0), T @ A(0, 0, -1))[0]
    for s in (-1, 1): g.posa('uf%d' % s, ovoide(h(1.95 * s, 0.35, 2.3), (1.45, 2.05, 0.6), T @ rot((0, 0, 1), 20 * s)), NEG, w=0, pla=1, res=0.09); p = h(2.0 * s, 0.2, 3.05); g.posa('up%d' % s, ovoide(p, (0.52, 0.80, 0.2), T @ rot((0, 0, 1), 20 * s)), LL2, w=0, emet=1, res=0.05); g.glow(p + T @ A(0, 0, 0.6), 2.6, LL, 0.75)
    for L in ([(-0.9, 5.4), (-0.4, 4.0), (-1.2, 3.0), (-0.6, 2.0)], [(-0.4, 4.0), (0.6, 3.4)], [(0.9, -4.0), (0.3, -4.8), (0.7, -5.6)]): g.raya([f(*q) for q in L], 0.42, marge=0.9)
    g.raya([f(x, -3.95 - 0.10 * x * x) for x in np.linspace(-1.0, 1.0, 9)], 0.3, marge=0.8); [g.raya([f(x, -3.6), f(x, -4.3)], 0.22, marge=0.8) for x in (-0.6, 0.0, 0.6)]
    # antenes de ploma
    for s in (-1, 1):
        P = corba([h(1.3 * s, 5.0, 1.0), h(2.6 * s, 8.8, 1.4), h(5.6 * s, 11.4, 1.0), h(9.4 * s, 11.2, 0.4), h(11.8 * s, 8.6, 0.4)], pas=10); t = np.linspace(0, 1, len(P)); g.posa('an%d' % s, tubm(P, np.linspace(0.42, 0.14, len(P)), 8), BRANC, w=0.7); Tn = np.gradient(P, axis=0); Tn /= np.linalg.norm(Tn, axis=1)[:, None]
        for i in range(7, len(P) - 2, 2):
            u = np.cross(Tn[i], T @ A(0, 0, 1)); L = 2.1 * np.sin(np.pi * np.clip((t[i] - 0.1) / 0.95, 0, 1)) ** 0.7
            for m_ in (-1, 1): e = P[i] + (u * m_ + Tn[i] * 0.75) * L; g.posa('ap%d%d%d' % (s, i, m_), con(P[i], e, 0.30, 0.07), OSS if m_ * s > 0 else PEL2, w=0.45, res=0.07)
    # bastó amb una crisàlide de llum
    man = lambda n, a, b, c_: g.posa(n, U(con(a, b, 1.35, 1.05), con(b, c_, 1.05, 0.85), k=0.5), VEST, w=0.9, res=0.11, pell=drap(VEST, VEST2, 12)); d = A(0.05, 1, 0.0); d /= np.linalg.norm(d); m = A(11.6, 15.0, 7.6); C = corba([m - d * 14.6, m - d * 6 + A(0.35, 0, 0), m + A(0, 0, 0), m + d * 8 + A(-0.3, 0, 0), m + d * 13.6, m + d * 17.4 + A(1.2, 0, 0.3), m + d * 18.4 + A(3.4, 0, 0.4), m + d * 16.8 + A(5.0, 0, 0.4)], pas=8); g.posa('bas', rugos(tub(list(C[:-1:3]) + [C[-1]], list(np.interp(np.linspace(0, 1, len(C[:-1:3]) + 1), [0, 0.6, 1], [0.62, 0.56, 0.26])), k=0.3), 0.08, 0.9, 6), BRANC, w=0.95, res=0.1, pell=taques(BRANC, '#8d7258', 1.4, 0.2, 5, 0.12, (0.6, 2, 0.6)))
    b2 = C[30]; g.posa('bq', con(b2, b2 + A(-1.8, 2.6, 0.4), 0.4, 0.1), BRANC, w=0.7, res=0.08); g.posa('fil', con(C[-1], C[-1] + A(0.05, -1.5, 0), 0.14, 0.14), OSS, w=0.4, res=0.06); o = C[-1] + A(0.1, -4.6, 0.1); To = rot((0, 0, 1), 6); cr = torn([(0, -3.6), (0.7, -3.0), (1.75, -1.2), (2.05, 0.4), (1.7, 2.0), (0.9, 3.0), (0.35, 3.5), (0, 3.6)], o, To, suau=True); g.posa('cris', cr, LL, w=0.95, emet=0.72, ombra=0, res=0.1, pell=lambda V, N: hexa('#f0c8ff') + (hexa('#8a3fd0') - hexa('#f0c8ff')) * st(0.4, 2.3, np.linalg.norm((V - o - A(0, -0.3, 1.0)) * A(1.1, 0.62, 0.8), axis=1))[:, None])
    for i in range(5): y = -2.4 + 1.15 * i; g.raya([toca(cr, o + To @ A(x, y + 0.35 * x, 0), (0, 0, -1))[0] for x in np.linspace(-1.55, 1.55, 11) if abs(x) < 2.0 - 0.32 * abs(y)], 0.32, marge=0.8)
    g.glow(o, 8.5, LL, 0.55); g.glow(o, 3.6, '#ffd8ff', 0.35); g.fanal(o + A(-0.6, 0, 1.5), LL, 1.2, 11.0)
    sh, co = A(3.6, 18.8, 1.4), A(8.6, 13.6, 4.2); wr = puny(g, 'm1', m, d, m - co, OSS2, 0.6, 0.98, w=0.8, ma=-1); man('b1', sh, co, wr)
    # l'altra mà fa de perxa a una arna petita
    sh, co, wr = A(-3.4, 18.8, 1.8), A(-8.2, 13.6, 4.6), A(-11.2, 17.0, 7.6); u = wr - co; u /= np.linalg.norm(u); man('b2', sh, co, wr); ma(g, 'm2', wr + u * 0.4, u * 0.3 + A(-0.28, 0.9, 0.2), (-0.35, 0.25, -0.9), OSS2, 0.86, corb=0.30, sep=15, polze=1, w=0.8, urpa=NEG, llarg=1.1)
    def petita(n, o, k, gir_, em):
        B = rot((0, 0, 1), gir_); q = lambda *a: o + B @ (A(*a) * k); g.posa(n + 'c', U(con(q(0, 0.7, 0), q(0, -1.3, 0), 0.34 * k, 0.18 * k), k=0.1), PEL2, w=0.5, res=0.06)
        for s in (-1, 1): g.posa(n + 'a%d' % s, placa([(0, 0.6), (1.5 * s, 2.0), (2.6 * s, 1.8), (2.2 * s, 0.3), (1.3 * s, -0.3), (1.6 * s, -1.5), (0.7 * s, -1.7), (0, -0.4)][::-s], 0.12 * k, o, B * k if False else B, r=0.03).escala((k, k, k), o) if k != 1 else placa([(0, 0.6), (1.5 * s, 2.0), (2.6 * s, 1.8), (2.2 * s, 0.3), (1.3 * s, -0.3), (1.6 * s, -1.5), (0.7 * s, -1.7), (0, -0.4)][::-s], 0.12, o, B, r=0.03), '#d9b8ff', w=0.55, emet=em, ombra=0, res=0.07); g.posa(n + 't%d' % s, con(q(1.6 * s, 1.1, 0.12), q(1.65 * s, 1.1, 0.14), 0.34 * k, 0.34 * k), '#6a35a0', w=0, emet=em, res=0.05)
    petita('p1', wr + A(-1.6, 7.9, 1.6), 1.05, 24, 0.5); petita('p2', o + A(-5.6, 3.6, 1.0), 0.85, -28, 0.6); petita('p3', o + A(3.6, 5.6, 0.6), 0.75, 18, 0.6)
    for a, b in ((wr + A(-1.6, 7.9, 1.6), 2.6), (o + A(-5.6, 3.6, 1.0), 2.2), (o + A(3.6, 5.6, 0.6), 2.2)): g.glow(a, b, LL, 0.3)
    return g

NOMS = {'arna': 0}
if __name__ == '__main__': fes().fes('arna')
