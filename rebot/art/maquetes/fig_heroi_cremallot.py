# El Cremallot: frare d'un convent que es va quedar sense espelmes. Va prometre que no el deixaria mai a les fosques.
from peces import *
from mira import Figura, hexa, st

CERA, CERA2, CERA3, HAB, HAB2, REV, COR, NEG, OR, OR2, LL, LL2, PELL = '#eadfc4', '#bda88a', '#fff6e0', '#6d4537', '#482c26', '#22140f', '#c2a26a', '#140c0e', '#c99b45', '#8a6430', '#3fd2f2', '#e4fcff', '#d8c4a4'
CYAN = ('#1fb4dc', '#7fe6fa', '#f2feff')

def fes(v=0):
    g = Figura(gir=-24, cap=8, U=54, y0=48); drap = lambda c1, c2, s, k=0.42: lambda V, N: hexa(c1) + (hexa(c2) - hexa(c1)) * st(0.05, 0.4, soroll3(V * k, s))[:, None]; cer = lambda s: taques(CERA, CERA2, 2.2, 0.26, s, 0.12, (1, 1.8, 1))
    # sandàlies i hàbit
    for s in (-1, 1): p = A(2.5 * s, 0, 4.4 + 1.0 * s); Q = rot((0, 1, 0), 16 * s); q = lambda *k: p + Q @ A(*k); g.posa('peu%d' % s, comu(U(con(q(0, 0.9, -1), q(0, 0.75, 2.2), 1.15, 0.95), k=0.3), pla((0, 0.05, 0), (0, -1, 0))), PELL, w=0.85, res=0.11); g.raya([q(1.15 * np.sin(t), 1.0 + 0.95 * np.cos(t), 1.0) for t in np.linspace(-1.5, 1.5, 11)], 0.62, marge=0.7)
    cos = U(con((0, 3, 0), (0, 13, 0), 5.0, 4.0), ovoide((0, 16.0, 0), (4.9, 4.6, 4.0)), k=1.4); g.posa('tors', cos, HAB, w=1.0, res=0.15, pell=drap(HAB, HAB2, 5)); G = vestit(cos.infla(0.2), 13.6, 0.4, (4.6, 3.9), (8.0, 6.9), (0, 0), (-0.9, -0.5), 1.0, 8, nu=68, nv=32, s=5, vent=(-5, 0, -2), passos=220); g.posa('hab', graella(esparraca(fina(G, 4, True), 0.10, 11, 6, True), True), HAB, rev=REV, w=1.15, plec=0.36, pell=drap(HAB, HAB2, 4))
    # cordó amb tres nusos i un rosari de cera
    corda(g, 'cor', np.array([(5.0 * np.sin(t), 12.6 + 0.25 * np.sin(2 * t), 4.3 * np.cos(t)) for t in np.linspace(0, 2 * np.pi, 50)]), 0.62, COR, w=0.65); P = corba([(1.8, 12.4, 4.5), (2.5, 9.6, 5.9), (2.2, 6.6, 7.0), (2.6, 4.4, 7.7)], pas=9); corda(g, 'cap', P, 0.45, COR, w=0.6); [g.posa('nus%d' % i, ovoide(P[j], (0.85, 0.7, 0.85)), COR, w=0.65, res=0.09) for i, j in enumerate((6, 14, 22))]; [g.posa('bor%d' % i, con(P[-1], P[-1] + A(0.35 * (i - 1.5), -1.9, 0.2), 0.32, 0.18), COR, w=0.5, res=0.08) for i in range(4)]
    # caputxa caiguda a les espatlles
    Gc = vestit(cos.infla(1.0), 20.4, 14.6, (3.6, 3.2), (7.6, 6.2), (0, 0), (0, 0.3), 0.6, 7, nu=60, nv=18, s=8, passos=150); g.posa('escl', graella(esparraca(fina(Gc, 4, True), 0.12, 12, 4, True), True), HAB, rev=REV, w=1.05, plec=0.36, pell=drap(HAB, HAB2, 8)); t = np.linspace(0, 2 * np.pi, 49); g.posa('capu', tubm(np.array([(4.1 * np.sin(q), 20.2 + 0.7 * np.cos(q) * -1 + 0.2 * np.sin(3 * q), 3.6 * np.cos(q) - 0.3) for q in t]), 1.35 * (1 + 0.10 * np.sin(4 * t + 1)), 11), HAB, w=1.0, pell=drap(HAB, HAB2, 9))
    # cap d'espelma, mig fos
    c = A(0.3, 26.0, 1.2); T = rot((0, 0, 1), -4) @ rot((1, 0, 0), 5); h = lambda *q: c + T @ A(*q); R = np.random.default_rng(5); cil = torn([(0, -5.8), (4.7, -5.8), (4.9, -4.4), (4.3, -1.5), (3.9, 2.0), (4.0, 4.4), (4.55, 5.4), (4.5, 6.3), (3.5, 6.9), (2.7, 6.0), (0, 5.2)], c, T, ang=lambda a, r_, y: 1 + 0.05 * np.sin(3 * a + 0.8) + 0.03 * np.sin(7 * a)).deforma(lambda P: P + np.stack([0 * P[:, 0], -0.9 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 2 + 0.6) * np.clip((P[:, 1] - c[1] - 2.5) / 4.0, 0, 1), 0 * P[:, 0]], 1).astype(P.dtype))
    dr = []
    for i, (a, y0, l, r_) in enumerate(((-2.7, 5.6, 7.5, 0.9), (-1.85, 5.7, 12.0, 1.0), (-1.25, 5.8, 8.6, 0.85), (-0.72, 5.8, 3.2, 0.8), (-0.12, 5.8, 1.9, 0.7), (0.52, 5.8, 3.6, 0.85), (1.05, 5.8, 12.6, 0.95), (1.62, 5.7, 7.4, 1.0), (2.2, 5.6, 6.0, 0.9), (3.0, 5.6, 8.6, 0.95))): e = A(np.sin(a), 0, np.cos(a)); dr += [con(h(*(e * 4.45 + A(0, y0, 0))), h(*(e * 4.85 + A(0, y0 - l, 0))), r_ * 0.62, r_ * 0.72), esfera(h(*(e * 4.95 + A(0, y0 - l - 0.2, 0))), r_ * 1.08)]
    fr = lambda x, y, z: h(x, y, z); nas = con(fr(0.1, 1.2, 4.0), fr(0.15, -1.9, 5.1), 0.62, 0.95); cella = [con(fr(-0.6, 1.9, 4.1), fr(-3.2, 2.5, 3.0), 0.62, 0.55), con(fr(0.8, 1.7, 4.1), fr(3.3, 1.2, 2.9), 0.75, 0.7)]; galta = [ovoide(fr(2.6 * s, -1.7, 3.0), (1.5, 1.2, 1.2), T) for s in (-1, 1)]
    cap = U(U(cil, nas, *cella, *galta, k=0.8), *dr, k=0.22); u1 = ovoide(fr(-1.85, 0.55, 4.6), (1.25, 1.25, 1.6), T); boca = ovoide(fr(0.0, -3.7, 4.6), (1.55, 0.62, 1.6), T); g.posa('cap', rugos(treu(cap, u1, boca, ovoide(h(0, 6.6, 0), (2.7, 1.5, 2.7), T), k=0.22), 0.05, 1.2, 4), CERA, w=1.2, res=0.13, rev=NEG, brill=0.45, pell=lambda V, N: (lambda b, q: b + (hexa('#ffe9c0') - b) * (st(1.5, 7.0, q[:, 1]) * 0.55)[:, None])(cer(4)(V, N), (V - c) @ T))
    f = lambda x, y: toca(cap, h(x, y, 0), T @ A(0, 0, -1))[0]; g.posa('uf', ovoide(fr(-1.85, 0.55, 3.0), (1.35, 1.35, 0.5), T), NEG, w=0, pla=1, res=0.09); p = fr(-1.8, 0.5, 3.6); g.posa('ull', ovoide(p, (0.72, 0.80, 0.25), T), LL, w=0, emet=1, res=0.06); g.posa('ulm', ovoide(p + T @ A(0.08, 0.08, 0.2), (0.34, 0.40, 0.12), T), LL2, w=0, emet=1, res=0.05); g.glow(p + T @ A(0, 0, 0.8), 2.8, LL, 0.75); g.posa('bf', ovoide(fr(0, -3.7, 3.1), (1.6, 0.7, 0.5), T), NEG, w=0, pla=1, res=0.09)
    g.raya([f(x, 0.25 - 0.32 * np.cos((x - 1.95) * 1.3)) for x in np.linspace(0.95, 3.0, 12)], 0.55, marge=0.8); [g.raya([f(1.95 + x, 0.05 - 0.2 * np.cos(x)), f(1.95 + x * 1.3, -0.65)], 0.24, marge=0.7) for x in (-0.6, 0.0, 0.6)]
    for L in ([(-3.4, -0.9), (-2.6, -1.3), (-1.4, -1.0)], [(-1.9, -2.6), (-2.3, -3.6), (-2.1, -4.6)], [(1.9, -2.7), (2.3, -3.7), (2.2, -4.5)], [(-1.4, 3.4), (0.2, 3.1), (1.6, 3.5)]): g.raya([f(*q) for q in L], 0.28, marge=0.7)
    # ble i flama
    g.posa('ble', tubm(corba([h(0, 4.9, 0), h(0.1, 6.6, 0), h(0.5, 8.0, 0.1)], pas=6), 0.34, 8), NEG, w=0.6); flama3(g, 'fl', h(0.4, 7.2, 0.3), 8.4, CYAN, k=0.92, inc=0.22); g.glow(h(0.4, 10.0, 1), 11.5, LL, 0.50); g.fanal(h(0.4, 11.0, 4), LL, 1.3, 11.0)
    # canelobre de processó
    man = lambda n, a, b, c_: g.posa(n, treu(U(con(a, b, 2.3, 2.1), con(b, c_, 2.0, 2.7), k=0.9), con(b + (c_ - b) * 0.55, c_ + (c_ - b) * 0.9, 1.3, 2.6)), HAB, w=1.0, res=0.13, rev=REV, pell=drap(HAB, HAB2, 12)); d = A(0.07, 1, -0.03); d /= np.linalg.norm(d); m = A(11.8, 14.6, 7.0); q = lambda y, x=0, z=0: m + d * y + A(x, 0, z); g.posa('pal', con(q(-14.0), q(15.2), 0.5, 0.5), OR2, w=0.9, brill=0.45, res=0.1); g.posa('peuc', torn([(0, -14.4), (1.6, -14.4), (1.4, -13.6), (0.7, -12.8), (0, -12.8)], m, base(d)), OR, w=0.75, brill=0.5, res=0.1)
    for y, r_ in ((-6.2, 0.95), (5.6, 0.95), (11.2, 1.3)): g.posa('nu%d' % (y * 10), ovoide(q(y), (r_, r_ * 0.7, r_)), OR, w=0.7, brill=0.5, res=0.09)
    for i, s in enumerate((-1, 0, 1)):
        b = q(15.6 if s == 0 else 14.6, 4.3 * s, 0.5 * s)
        if s: g.posa('br%d' % s, tubm(corba([q(11.2), q(10.4, 2.2 * s), q(11.6, 4.2 * s), b], pas=8), 0.42, 9), OR, w=0.75, brill=0.5)
        g.posa('pla%d' % s, torn([(0, -0.9), (0.6, -0.9), (0.8, -0.2), (1.75, 0.2), (1.9, 0.7), (0, 0.8)], b, base(d)), OR, w=0.75, brill=0.5, res=0.09); l = (3.4, 4.4, 2.4)[i]; g.posa('esp%d' % s, U(torn([(0, 0.5), (1.15, 0.5), (1.1, l), (0.7, l + 0.25), (0, l)], b, base(d)), *[con(b + A(1.0 * np.sin(a), l - 0.2, 1.0 * np.cos(a)), b + A(1.15 * np.sin(a), l - k_, 1.15 * np.cos(a)), 0.32, 0.4) for a, k_ in ((-0.8, 1.7), (0.5, 1.2), (1.7, 1.9))], k=0.25), CERA, w=0.8, res=0.09, pell=cer(7 + i)); e = b + d * (l + 0.2)
        if s < 1: flama3(g, 'fc%d' % s, e, 3.8, CYAN); g.glow(e + A(0, 1.6, 0.6), 4.6, LL, 0.5); g.fanal(e + A(0, 1.6, 2), LL, 0.4, 5.0)
        else: g.posa('fum', tubm(corba([e, e + A(0.7, 1.8, 0), e + A(-0.5, 3.6, 0), e + A(0.6, 5.6, 0), e + A(0.0, 7.4, 0)], pas=8), np.interp(np.linspace(0, 1, 33), [0, 0.3, 0.7, 1], [0.12, 0.36, 0.3, 0.04]), 8), '#b9c2cc', w=0.5, emet=0.4, ombra=0)
    sh, co = A(5.0, 18.0, 0.8), A(9.4, 12.4, 2.8); wr = puny(g, 'm1', m, d, m - co, PELL, 0.52, 1.12, w=0.85, ma=-1); u = wr - co; u /= np.linalg.norm(u); man('b1', sh, co, wr - u * 0.2)
    # l'altra mà para el vent a un cap d'espelma
    sh, co, wr = A(-5.0, 18.0, 1.0), A(-9.4, 12.6, 3.4), A(-8.2, 14.4, 8.6); u = wr - co; u /= np.linalg.norm(u); man('b2', sh, co, wr - u * 0.2); e = wr + A(-0.2, 1.4, 3.4); ma(g, 'm2', wr + u * 0.3, u * 0.75 + A(0.1, 0.2, 0.5), (-0.1, -0.93, 0.2), PELL, 0.98, corb=0.42, sep=11, polze=1, w=0.8); g.posa('cu', U(torn([(0, -0.8), (1.9, -0.7), (1.55, 0.1), (1.3, 2.0), (0.9, 2.3), (0, 2.1)], e), k=0), CERA, w=0.85, res=0.09, pell=cer(11)); flama3(g, 'fm', e + A(0, 2.0, 0.2), 4.0, CYAN); g.glow(e + A(0, 3.6, 0.8), 5.0, LL, 0.5); g.fanal(e + A(0, 3.6, 2), LL, 0.6, 6.0)
    # degotalls sobre l'hàbit
    for i, (x, y, l) in enumerate(((-3.0, 18.6, 2.2), (2.8, 18.4, 3.2), (0.6, 18.8, 1.6))): p, n = toca(cos.infla(1.35), (x, y, 0), (0, 0, -1)); g.posa('deg%d' % i, U(ovoide(p, (0.85, 0.6, 0.45)), con(p, p + A(0.1, -l, 0.35), 0.42, 0.55), k=0.3), CERA, w=0.7, brill=0.4, res=0.09)
    return g

NOMS = {'cremallot': 0}
if __name__ == '__main__': fes().fes('cremallot')
