# La Gàrgola: tres segles mirant la plaça des de la catedral, amb la pluja que li sortia per la boca. Una nit va decidir baixar.
import sys
from heroi import *
PED, PED2, PED3, PED4, MOL, MOL2, LL, LLB, FE, FE2 = '#7d8290', '#3c3f4d', '#a9aebb', '#24252f', '#566243', '#2f3a30', '#4fd0ff', '#e6fbff', '#4a4450', '#221d28'
ENC = ('#1c7fb4', '#58d8ff', '#effcff')
def pedra(s=4, m=2.6, molsa=0.0):
    """Pedra vella: més clara a dalt, ratllada per la pluja i, si cal, amb molsa on s'hi atura l'aigua."""
    def f(V, N):
        C = taques(PED, PED2, m, 0.14, s, 0.3)(V, N); C = C + (hexa(PED3) - C) * (st(0.35, 0.95, N[:, 1]) * 0.55)[:, None]; r = soroll3(V * A(1.5, 0.16, 1.5), s + 9); C = C + (hexa(PED4) - C) * (st(0.18, 0.5, r) * 0.45 * st(0.6, 0.0, np.abs(N[:, 1])))[:, None]
        return C + (hexa(MOL) + (hexa(MOL2) - hexa(MOL)) * st(0, 0.4, soroll3(V * 0.9, 5))[:, None] - C) * (st(0.05, 0.4, soroll3(V * 0.34, s + 3) + 0.35 * N[:, 1] - 0.56 + molsa) * (molsa > 0) * 0.85)[:, None]
    return f
def tros(s, am=0.16, m=1.5, n=1): return rugos(s, am, m, n)

def testa(g, c, T, cara='', k=1.0):
    """Cap de lleó i de dimoni: morro curt, ullals que pugen, orelles de ratpenat i dues banyes de marrà."""
    X = lambda *v: c + T @ (A(*v) * k); R_ = lambda *r: np.array(r) * k; tz = T @ A(0, 0, 1); ob = {'a': 1.7, 'f': 0.9}.get(cara, 0.22)
    s = U(ovoide(X(0, 1.6, -0.6), R_(5.2, 4.6, 4.6), T), ovoide(X(0, -1.0, 3.0), R_(3.5, 2.6, 3.0), T), *[ovoide(X(1.6 * x, -1.2, 4.9), R_(1.75, 1.45, 1.35), T) for x in (-1, 1)], ovoide(X(0, 0.35, 5.6), R_(1.35, 0.9, 1.0), T), *[con(X(0.5 * x, 1.5, 4.5), X(4.7 * x, 3.7, 2.2), 1.0 * k, 1.25 * k) for x in (-1, 1)], *[con(X(3.6 * x, -0.8, 2.6), X(4.9 * x, 0.6, 0.0), 1.1 * k, 1.0 * k) for x in (-1, 1)], k=0.8 * k)
    s = treu(s, *[con(X(1.3 * x, 0.55, 5.2), X(3.6 * x, 1.75, 4.2), 0.75 * k, 1.05 * k) for x in (-1, 1)], *[ovoide(X(0.62 * x, 0.25, 6.6), R_(0.35, 0.3, 0.6), T) for x in (-1, 1)], ovoide(X(0, -3.6 - 0.3 * ob, 4.2), R_(2.9, 1.0 + 0.5 * ob, 3.4), T), k=0.2 * k); g.posa('cap', tros(s, 0.14, 1.6, 3), PED, w=1.2, res=0.13, pell=pedra(4, 2.6, 0.12), rev='#0b1016')
    J = T @ rot((1, 0, 0), 8 * ob); Y = lambda *v: X(0, -1.8, 0) + J @ (A(v[0], v[1] + 1.8 - 0.55 * ob, v[2]) * k); m = U(con(Y(-2.9, -3.0, 1.0), Y(-1.6, -4.3, 4.6), 1.0 * k, 1.05 * k), con(Y(2.9, -3.0, 1.0), Y(1.6, -4.3, 4.6), 1.0 * k, 1.05 * k), con(Y(-1.6, -4.3, 4.6), Y(1.6, -4.3, 4.6), 1.05 * k, 1.05 * k), con(Y(0, -4.9, 4.6), Y(0, -6.6, 5.2), 1.0 * k, 0.25 * k), k=0.6 * k); g.posa('bar', tros(m, 0.12, 1.4, 4), PED, w=1.15, res=0.12, pell=pedra(8, 2.2, 0.15))
    g.posa('gol', ovoide(X(0, -3.0 - 0.4 * ob, 2.6), R_(2.6, 1.0 + 0.6 * ob, 1.2), T), '#081420', w=0, pla=1, res=0.1); cara == 'p' or g.posa('goe', ovoide(X(0, -3.1 - 0.5 * ob, 3.3), R_(1.5, 0.35 + 0.55 * ob, 0.4), T), ENC[1], w=0, emet=0.9, ombra=0, res=0.07); cara == 'p' or g.glow(X(0, -3.2, 5.5), (2.6 + 2.4 * ob) * k, LL, 0.45)
    for x in (-1, 1):   # els ullals pugen des de la barra
        p = Y(1.95 * x, -3.7, 5.2); g.posa('ua%d' % x, tubm(corba([p, p + J @ A(0.7 * x, 1.9, 0.6) * k, p + J @ A(0.5 * x, 4.1, 0.1) * k], pas=5), np.linspace(0.86, 0.08, 11) * k, 9), '#d8d4c4', w=0.85, pell=taques('#d8d4c4', '#8d887c', 1.4, 0.2, 3)); [g.posa('ud%d%d' % (x, i), con(X(xx * x, -2.2, 5.6 - 0.3 * i), X(xx * x, -3.5, 5.7 - 0.3 * i), 0.4 * k, 0.06), '#d8d4c4', w=0.6, res=0.07) for i, xx in enumerate((0.55, 1.15))]
        p = X(2.45 * x, 0.95, 4.45); B = T @ rot((0, 0, 1), 22 * x); a = 1.0 if cara != 'f' else 0.5; g.posa('uf%d' % x, con(X(1.3 * x, 0.55, 3.8), X(3.5 * x, 1.7, 2.9), 0.95 * k, 1.2 * k), '#0b1016', w=0, pla=1, res=0.1); (g.posa('ui%d' % x, ovoide(p - tz * 0.5, R_(1.5, 0.95, 0.8), B), PED2, w=0.8, res=0.1, pell=pedra(14, 2.0)), g.raya([toca(ovoide(p - tz * 0.5, R_(1.5, 0.95, 0.8), B), p + B @ A(u, -0.12 + 0.05 * u * u, 0), -tz)[0] for u in np.linspace(-1.2, 1.2, 7)], 0.8, marge=0.9)) if cara == 'p' else (g.posa('ui%d' % x, ovoide(p, R_(1.15, 0.55 * a, 0.35), B), ENC[1], w=0, emet=1, ombra=0, res=0.06), g.posa('up%d' % x, ovoide(p + T @ A(0, 0, 0.3), R_(0.65, 0.3 * a, 0.25), B), ENC[2], w=0, emet=1, ombra=0, res=0.05), g.glow(p + tz, 3.6 * k, LL, 0.7))
        # orella de ratpenat, esquinçada
        F = [(-1.7, -0.6), (1.4, -0.8), (2.0, 2.2), (0.9, 6.2), (0.3, 4.2), (-0.7, 5.0), (-1.7, 2.4)]; F = F if x > 0 else [(-u, v) for u, v in F][::-1]; g.posa('or%d' % x, placa([(u * k, v * k) for u, v in F], 0.9 * k, X(4.6 * x, 0.9, -0.6), T @ rot((0, 0, 1), -62 * x) @ rot((0, 1, 0), -16 * x), r=0.12, bisell=0.4), PED, w=1.05, res=0.12, pell=pedra(11 + x, 2.0))
        # la banya fa una volta i torna endavant
        P = corba([X(2.6 * x, 4.6, 0.0), X(4.8 * x, 7.6, -1.6), X(8.0 * x, 8.0, -2.4), X(9.6 * x, 5.0, -1.0), X(8.6 * x, 2.4, 1.6), X(6.9 * x, 2.6, 3.0)], pas=8); tr = len(P) if x < 0 else 27; P = P[:tr]; r = np.interp(np.arange(tr) / 40, [0, 0.5, 1], [1.95, 1.55, 0.3]) * k * (1 + 0.07 * np.sin(np.arange(tr) * 1.7)); g.posa('ba%d' % x, tubm(P, r, 12), PED2, w=1.15, pell=lambda V, N: taques('#5a5c6b', '#2a2a36', 2.0, 0.12, 6, 0.3)(V, N))
        for i in range(3, tr - 3, 4): d_ = P[i + 1] - P[i - 1]; Bb = base(d_, tz); g.raya([P[i] + Bb @ A(np.sin(a_), 0, np.cos(a_)) * r[i] * 1.03 for a_ in np.linspace(-1.6, 1.6, 9)], 0.45, marge=0.9)
    f = lambda x, y: toca(s, X(x, y, 0), -tz)[0]; g.raya([f(*v) for v in ((-0.4, 5.6), (0.2, 4.7), (-0.5, 3.9), (0.1, 3.2))], 0.8, marge=1.3); g.raya([f(*v) for v in ((-2.2, 3.4), (-2.9, 4.4), (-2.6, 5.0))], 0.6, marge=1.2); return X

def ala(g, s, S_, W, F):
    """Una ala de pedra: gruixuda, amb la vora mossegada i un tros que ja no hi és."""
    E = [S_] + F
    for i in range(len(E) - 1):
        a, b = E[i], E[i + 1]; G = np.zeros((21, 15, 3)); fe = 0.05 if i == 0 else 0.24
        for u in range(21):
            t = u / 20; e = a * (1 - t) + b * t; m = 1 - fe * np.sin(np.pi * t) ** 0.8
            for w in range(15): q = w / 14 * m; G[u, w] = W + (e - W) * q + A(0, 0, -1.2 * np.sin(np.pi * t) * np.sin(np.pi * min(1, q)) ** 0.7)
        so = lambda V, N, W=W: (lambda C, d: C + (hexa(PED4) - C) * (st(16, 2, d) * 0.6)[:, None])(taques('#5f6373', '#30323e', 3.0, 0.12, 6 + i, 0.3)(V, N), np.linalg.norm(V - W, axis=1)); g.posa('me%d%d' % (s, i), graella(fina(G, 2)), PED2, rev=PED4, w=1.1, grup='ala%d' % s, plec=0.0, pell=so)
    for i, f in enumerate(F): g.posa('os%d%d' % (s, i), tubm(corba([W, W * 0.5 + f * 0.5 + A(0.8 * s, 0.7, 0.5), f], pas=8), np.linspace(1.15, 0.4, 17), 8), PED, w=0.95, pell=pedra(5 + i, 2.0))
    g.posa('hu%d' % s, tubm(corba([S_, (S_ + W) / 2 + A(1.2 * s, -0.8, -0.2), W], pas=8), np.linspace(2.3, 1.6, 17), 11), PED, w=1.1, pell=pedra(12, 2.4, 0.1)); g.posa('ur%d' % s, tubm(corba([W, W + A(1.0 * s, 2.6, 0.6), W + A(-0.4 * s, 5.4, 1.4)], pas=7), np.linspace(1.4, 0.1, 15), 9), PED2, w=1.0, pell=taques('#5a5c6b', '#2a2a36', 2.0, 0.12, 6, 0.3))

def urpa(g, n, X, B, k=1.0):
    g.posa('pe' + n, tros(U(ovoide(X(0, 0.9, 0.4), (2.6 * k, 1.8, 2.7), B), *[con(X(0.6 * x * k, 0.8, 1.2), X(1.75 * x * k, 0.5, 4.2), 1.3, 1.1) for x in (-1, 0, 1)], k=0.5), 0.12, 1.4, 5), PED, w=1.1, res=0.14, pell=pedra(8, 2.0, 0.12)); [g.posa('un%s%d' % (n, x), tubm(corba([X(1.75 * x * k, 0.7, 4.5), X(1.95 * x * k, 0.8, 6.0), X(2.05 * x * k, -0.1, 7.0)], pas=5), np.linspace(0.85, 0.06, 11), 8), PED4, w=0.85) for x in (-1, 0, 1)]

def fes(pose=''):
    """pose 'p': de pedra del tot, amb les ales tancades al davant i els ulls apagats."""
    g = Figura(gir=-24, cap=8, U=88, y0=58, alt=66); o = cosse(pose, a=(0.8, 0.6, 1.6), f=(-1.6, -0.4, -1.8)); z = tria(pose, q=0, a=-1.4, f=2.4, c=-0.9, d=0.7); ob = tria(pose, q=0.0, a=1.0, f=0.45, c=0.12, d=-0.05)
    for s in (-1, 1):
        S_ = A(4.4 * s, 18.6, -3.0) + o; W, F = (A(12.4 * s, 25.4, 1.4), [A(12.8 * s, 9.0, 5.4), A(8.6 * s, 1.6, 9.0), A(3.6 * s, 0.6, 11.0 + 0.4 * s), A(0.5 * s, 7.0, 11.4 + 0.4 * s)]) if pose == 'p' else (A((13.0 + 3.6 * ob) * s, 30.0 + 2.5 * ob, -4.8) + o, [A((20.0 + 5.5 * ob) * s + z * 0.4, 15.5 + 5.0 * ob, -4.2), A((16.6 + 4.0 * ob) * s + z * 0.6, 5.6 + 4.0 * ob, -5.2), A((8.6 + 2.4 * ob) * s + z * 0.6, 2.4 + 2.4 * ob, -6.0), A(3.0 * s + z * 0.4, 5.0, -5.4)]); ala(g, s, S_, W, F)
    # cames curtes i plegades, com si encara fos dalt de la cornisa
    for s, (p, a, t) in zip((-1, 1), peus(pose, 5.6, 4.4)):
        B = rot((0, 1, 0), a + 10 * s) @ rot((1, 0, 0), t); X = lambda *v: p + B @ A(*v); hp = A(3.6 * s, 9.0, -0.6) + o * 0.6; ge = (hp + X(0, 3, 0)) / 2 + A(2.6 * s, 2.0, 3.0); g.posa('cu%d' % s, tros(U(con(hp, ge, 3.6, 3.0), con(ge, X(0, 2.2, -0.9), 2.6, 1.9), k=1.0), 0.16, 1.8, 3), PED, w=1.15, res=0.15, pell=pedra(5 + s, 2.6, 0.1)); g.posa('gn%d' % s, cares(ovoide(ge + A(0.2 * s, 0.5, 0.9), (2.0, 1.8, 1.9)), 1.6, 0.3, 4), PED3, w=1.0, res=0.13, pell=pedra(9, 2.0)); urpa(g, str(s), X, B)
    # el cos: un bloc ample, amb els pectorals tallats a cop de cisell
    tors = U(ovoide(A(0, 16.6, 0) + o, (8.0, 5.8, 5.6)), ovoide(A(0, 9.8, 0.2) + o * 0.6, (5.8, 4.0, 4.8)), *[ovoide(A(3.3 * s, 17.4, 3.4) + o, (3.6, 2.9, 2.6)) for s in (-1, 1)], con(A(0, 19, 0) + o, A(0, 23.5, 1.4) + o * 1.1, 4.2, 3.8), k=1.4); g.posa('tors', tros(tors, 0.16, 2.0, 2), PED, w=1.2, res=0.15, pell=pedra(3, 3.0, 0.2))
    f = lambda x, y: toca(tors.infla(0.18), A(x, y, 0) + o * (0.6 + 0.4 * (y - 9) / 8), (0, 0, -1), 60)
    [g.raya([f(s * x, y)[0] for x, y in ((0.3, 14.9), (2.4, 14.5), (4.6, 14.9), (6.2, 16.2))], 0.8, marge=1.2) for s in (-1, 1)]; g.raya([f(0.1 * np.sin(y), y)[0] for y in np.linspace(19.0, 7.6, 12)], 0.75, marge=1.2); [g.raya([f(s * x, y + 0.12 * x * x)[0] for x in np.linspace(0.4, 2.7, 6)], 0.6, marge=1.2) for y in (12.4, 10.2) for s in (-1, 1)]
    # l'esquerda: per on ara li passa l'aigua encesa
    K_ = [(-4.6, 19.2), (-3.3, 17.8), (-4.0, 16.8), (-2.2, 15.4), (-2.9, 14.0), (-1.4, 12.4), (-1.9, 11.0)]; C = np.array([f(K_[i][0] + (K_[i + 1][0] - K_[i][0]) * t, K_[i][1] + (K_[i + 1][1] - K_[i][1]) * t)[0] for i in range(6) for t in np.linspace(0, 1, 7)[:-1]]); n = f(-2.6, 15)[1]; br = lambda P, w: cinta(P, w * np.sin(np.linspace(0.12, np.pi - 0.12, len(P))) + 0.10, np.array([n] * len(P)), 0.25)
    g.posa('esq', br(C, 0.44), ENC[1], w=0.8, emet=1, ombra=0, pell=lambda V, N: hexa(ENC[2]) + (hexa(ENC[1]) - hexa(ENC[2])) * st(0.08, 0.5, np.min(np.linalg.norm(V[:, None] - C[None], axis=2), axis=1))[:, None]); [g.posa('eq%d' % i, br(corba([f(x, y)[0] for x, y in P], pas=5), 0.18), ENC[1], w=0.55, emet=1, ombra=0) for i, P in enumerate((((-3.3, 17.8), (-1.8, 18.2), (-0.6, 17.4)), ((-2.2, 15.4), (-0.8, 15.6), (0.4, 14.8)), ((-4.0, 16.8), (-5.4, 16.2), (-5.9, 15.0))))]; g.glow(C[18] + n, 6.0, LL, 0.5); g.fanal(C[18] + n * 3.5, LL, 0.55, 9)
    # una argolla vella al coll, amb la cadena que la lligava a la cornisa
    ca = A(0, 21.6, 0.8) + o * 1.05; Bk = rot((1, 0, 0), 14); g.posa('col', torn([(4.2, -1.1), (5.3, -1.1), (5.5, 0), (5.3, 1.1), (4.2, 1.1)], ca, Bk), FE, w=1.05, brill=0.4, res=0.13, pell=taques(FE, '#6e4434', 1.6, 0.14, 7)); q = ca + Bk @ A(2.6, -0.6, 5.0); P = corba([q, q + A(0.5 + z * 0.2, -2.6, 0.9), q + A(0.8 + z * 0.4, -5.4, 0.8), q + A(0.9 + z * 0.8, -8.0, 0.4)], pas=8); cadena(g, 'cad', P, FE, 1.15, w=0.8, gruix=0.34)
    # els braços: llargs, i les mans tan grosses que es repenja a terra
    for s in (-1, 1) if pose != 'p' else ():
        sh = A(7.6 * s, 18.4, 0.6) + o
        if s > 0: co, wr, d_, n_ = gest(pose, q=((13.2, 13.0, 0.4), (14.6, 8.6, 5.6), (0.10, -0.55, 0.85), (0.1, 0.9, 0.45)), a=((14.6, 19.4, 0.4), (18.0, 25.0, 4.0), (0.35, 1, 0.45), (0.1, 0.2, -1)), f=((13.4, 15.4, 0.8), (16.4, 17.4, 5.0), (0.6, 0.6, 0.4), (0, 0.5, -1)), c=((13.0, 12.8, -0.6), (14.2, 8.0, 4.0), (0.10, -0.6, 0.8), (0.1, 0.9, 0.5)), d=((13.4, 13.4, 1.4), (15.0, 9.6, 6.8), (0.10, -0.45, 0.9), (0.1, 0.9, 0.4)))
        else: co, wr, d_, n_ = gest(pose, q=((-13.0, 13.4, 1.2), (-14.8, 12.4, 7.2), (-0.35, 0.55, 0.8), (0.1, -0.8, 0.6)), a=((-14.2, 17.4, 1.2), (-18.0, 21.0, 6.0), (-0.5, 0.8, 0.5), (0.1, -0.2, 1)), f=((-13.2, 15.0, 2.4), (-13.8, 18.8, 7.4), (0.1, 1, 0.2), (0.1, -0.2, 1)), c=((-12.8, 13.2, 2.2), (-14.4, 11.6, 8.2), (-0.35, 0.45, 0.85), (0.1, -0.8, 0.6)), d=((-13.2, 13.6, 0.4), (-15.2, 13.0, 6.2), (-0.35, 0.6, 0.75), (0.1, -0.8, 0.6)))
        co, wr = co + o, wr + o; u = (wr - co) / np.linalg.norm(wr - co); g.posa('br%d' % s, tros(U(ovoide(sh, (3.9, 3.8, 3.8)), con(sh, co, 3.0, 2.3), con(co, wr, 2.5, 2.2), k=0.9), 0.15, 1.7, 6), PED, w=1.15, res=0.15, pell=pedra(20 + s, 2.6, 0.14)); g.posa('ce%d' % s, con(co + A(0, 0, -1.0), co + A(1.8 * s, 0.6, -4.2), 1.3, 0.08), PED2, w=0.95, res=0.12); ma(g, 'ma%d' % s, wr, A(*d_), A(*n_), PED, 1.75, corb=0.42, sep=17, dits=3, urpa=PED4, polze=-1 if s > 0 else 1, w=1.1, g=1.12, pell=pedra(24 + s, 2.0))
        if s < 0 and pose != 'f':   # l'aigua que li queda: una bola que no cau mai
            d_ /= np.linalg.norm(d_); q = wr + d_ * 5.4 + A(0, 1.2, 1.6); R = tria(pose, q=1.9, a=2.7); g.posa('ai', rugos(esfera(q, R), 0.22, 1.1, 4), ENC[0], w=0.8, emet=0.75, ombra=0, res=0.1, brill=1.0, pell=lambda V, N, q=q, R=R: hexa(ENC[0]) + (hexa(ENC[1]) - hexa(ENC[0])) * st(-0.5, 0.7, (V - q)[:, 1] / R)[:, None]); [g.posa('ag%d' % i, ovoide(q + A(*v) * R, np.array((0.26, 0.42, 0.26)) * R * e), ENC[1], w=0.6, emet=0.95, ombra=0, res=0.07) for i, (v, e) in enumerate((((1.35, 0.9, 0.2), 0.9), ((-1.3, 0.5, 0.4), 0.7), ((0.3, 1.75, 0), 1.0)))]; g.posa('ab', ovoide(q + A(-0.35, 0.45, 0.86) * R, np.array((0.32, 0.2, 0.1)) * R), ENC[2], w=0, emet=1, ombra=0, res=0.05); g.glow(q, 6.0, LL, 0.55); g.fanal(q + A(0, 0, 2.5), LL, 0.6, 9)
    # molsa que penja de les espatlles
    for i, (x, y, zz, L) in enumerate(((-8.8, 20.6, 2.4, 3.6), (-7.2, 21.4, 3.0, 2.6), (8.6, 20.6, 2.6, 3.0), (9.8, 19.6, 2.0, 4.2))): p = A(x, y, zz) + o; g.posa('mo%d' % i, tubm(corba([p, p + A(0.2, -L * 0.5, 0.9), p + A(0.1 + z * 0.3, -L, 0.6)], pas=5), np.linspace(0.85, 0.06, 11), 7), MOL, w=0.75, pell=drap('#7a9450', MOL2, 5 + i, 0.6))
    cc = A(0, 27.0, 3.6) + o * 1.3; T = rot((0, 1, 0), tria(pose, q=10, a=8, f=0, c=8, d=12)) @ rot((0, 0, 1), tria(pose, q=-4, a=-2, f=12, c=-6, d=-2)) @ rot((1, 0, 0), tria(pose, q=9, a=-8, f=-12, c=11, d=9)); X = testa(g, cc, T, pose, 1.08)
    if pose == 'a':   # escup el raig de pluja que fa segles que es guarda
        b = X(0, -3.6, 6.5); B_ = g.R.T
        for i, (dx, dy, H, a) in enumerate(((0.4, -1.4, 7.6, -112), (2.6, -2.8, 6.4, -96), (-1.4, -2.9, 6.6, -130))): Bf = B_ @ rot((0, 0, 1), a); [g.posa('fb%d%d' % (i, j), placa(np.array([(-0.35, 0.0), (-0.8, 0.8), (-0.9, 1.7), (-0.5, 2.3), (0, 2.6), (0.5, 2.3), (0.9, 1.7), (0.8, 0.8), (0.35, 0.0)]) * H / 2.6 * f_, 0.12, b + B_ @ A(dx, dy, 1.0 + 0.2 * j + 0.05 * i), Bf, r=0.03, suau=True), c_, w=0, emet=1, res=0.09, ombra=0) for j, (c_, f_) in enumerate(zip(ENC, (1, 0.7, 0.4)))]
        g.glow(b + B_ @ A(1.0, -3.0, 1), 10, LL, 0.55)
    return g

NOMS = {'gargola': '', 'gargola_a': 'a', 'gargola_f': 'f', 'gargola_c': 'c', 'gargola_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
