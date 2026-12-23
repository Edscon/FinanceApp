# Els Bessons de l'Hora: dos autòmats que toquen la campana, un de dia i l'altre de nit. Fa segles que no es veuen desperts l'un a l'altre.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    lluna, boig, despert = v >= 4, v % 4 >= 2, v % 2 == 1
    g = Figura(gir=-20, cap=4, U=64 if despert else 54, y0=57 if despert else 49.6); PED, PED2, NEG = '#77717c', '#565160', '#120d14'
    if not lluna: MET, MET2, MET3, ROBA, ROBA2, VORA, REV, LL, LL2 = '#d9a03a', '#9c6428', '#f0c863', '#93342e', '#6a2329', '#d9a03a', '#3a1218', '#ffb03a', '#fff2c0'
    else: MET, MET2, MET3, ROBA, ROBA2, VORA, REV, LL, LL2 = '#b9c2d8', '#7c86a6', '#e4e9f6', '#34508a', '#253866', '#b9c2d8', '#131b36', '#8fc4ff', '#f0f8ff'
    if boig: LL, LL2 = ('#ff4a22', '#ffd9a0') if not lluna else ('#ff4a6a', '#ffd9e0')
    pat = lambda s, a=0.24: taques(MET, MET2, 1.9, a, s, 0.10)
    # pedestal de pedra, vuit cares, amb l'astre gravat
    oct = lambda a, r, y: 0.94 / np.cos((a + np.pi / 8) % (np.pi / 4) - np.pi / 8); ped = torn([(0, 0.05), (11.4, 0.05), (11.6, 0.6), (10.9, 1.5), (9.9, 2.0), (9.6, 4.2), (10.3, 4.8), (10.5, 5.6), (10.0, 6.0), (0, 6.0)], ang=oct); g.posa('ped', cares(rugos(ped.escala((1, 1, 0.82)), 0.10, 1.6, 3), 2.2, 0.16, 5), PED, w=1.15, res=0.18, pell=taques(PED, '#62705a', 2.2, 0.26, 7, 0.10))
    s_ = lambda x, y: toca(ped.escala((1, 1, 0.82)), (x, y, 0), (0, 0, -1))[0]
    for i in range(5): x = -5.4 + 2.7 * i; g.raya([s_(x - 0.7, 3.1), s_(x, 3.9), s_(x + 0.7, 3.1), s_(x, 2.4), s_(x - 0.7, 3.1)], 0.3, marge=0.6)
    # túnica
    cos = U(con((0, 7, 0), (0, 18, 0), 5.6, 3.9), ovoide((0, 23.4, 0), (5.4, 4.4, 4.0)), k=1.4); G = vestit(cos, 20.0, 6.2, (4.6, 3.8), (8.4, 6.6), (0, 0), (-0.4, -0.3), 0.95, 8, nu=68, nv=28, s=4 + lluna, vent=(-3, 0, -2), passos=210, terra=6.15); trim = lambda V, N: np.where(((V[:, 1] > 7.5) & (V[:, 1] < 8.8))[:, None], hexa(VORA), hexa(ROBA) * (1 - 0.3 * st(12, 6, V[:, 1]))[:, None]); g.posa('tun', graella(fina(G, 4, True), True), ROBA, rev=REV, w=1.1, plec=0.36, pell=trim)
    # davantal de cuir fins als genolls
    Gd = vestit(U(cos.infla(0.8), k=0), 19.6, 9.6, (4.7, 4.1), (5.8, 6.4), (0, 0.4), (0, 0.8), 0.35, 5, nu=30, nv=22, a0=-36, a1=36, s=8, passos=170, terra=6.3); g.posa('dav', graella(fina(Gd, 4)), ROBA2, rev=REV, w=0.95, plec=0.36, pell=lambda V, N: np.where((V[:, 1] < 11.2)[:, None], hexa(VORA), hexa(ROBA2)))
    # cuirassa amb una finestra on es veu la maquinària
    pit = torn([(0, 17.6), (4.5, 17.8), (4.3, 19.2), (5.3, 22.0), (5.7, 24.6), (4.9, 27.0), (2.9, 28.2), (0, 28.6)], ang=lambda a, r, y: 1 + 0.03 * np.cos(2 * a)).escala((1, 1, 0.84)); g.posa('pit', pit, MET, w=1.1, res=0.14, brill=0.45, pell=pat(5)); p, n = toca(pit, (0, 23.4, 0), (0, 0, -1)); Bf = base((0, 1, 0), n); g.posa('fin', aro(p, 1.9, 2.6, 0.7, Bf @ rot((1, 0, 0), 90)), MET2, w=0.8, brill=0.5, res=0.1); g.posa('fif', ovoide(p + n * 0.12, (2.0, 2.0, 0.2), Bf), NEG if not despert else LL, w=0, pla=1, emet=0.9 if despert else 0, res=0.1); g.posa('fir', treu(placa(dentat(9, 1.0, 1.5), 0.18, p + n * 0.35, Bf, r=0.04), esfera(p + n * 0.35, 0.45)), MET3 if not despert else NEG, w=0.45, res=0.07, brill=0.4)
    if despert: g.glow(p + n, 4.0, LL, 0.45); g.fanal(p + n * 2, LL, 0.4, 5.0)
    g.posa('cin', torn([(0, 17.4), (4.9, 17.4), (5.1, 18.1), (4.9, 18.9), (0, 18.9)]).escala((1, 1, 0.84)), MET2, w=0.8, brill=0.4, res=0.11)
    for a in np.radians((-62, -38, 38, 62)): q, nn = toca(pit, (0, 25.6, 0), (-np.sin(a), 0, -np.cos(a))); reblo(g, 'rp%d' % (a * 100), q, nn, MET3, 0.36)
    # clau de corda a l'esquena
    k0 = A(-5.0, 22.4, -2.6); d = A(-0.92, 0.10, -0.38); d /= np.linalg.norm(d); g.posa('clt', con(k0, k0 + d * 4.4, 0.62, 0.62), MET2, w=0.8, brill=0.45, res=0.11); Bk = base(d, (0.25, 0.1, 0.96)); kk = k0 + d * 5.4
    for s in (-1, 1): e = kk + Bk @ A(1.65 * s, 0.7, 0); g.posa('cl%d' % s, aro(e, 0.8, 1.85, 0.42, Bk @ rot((1, 0, 0), 90)), MET, w=0.85, brill=0.45, res=0.1)
    # espatlles
    for s in (-1, 1):
        e = A(6.4 * s, 25.4, 0.2); g.posa('es%d' % s, ovoide(e, (3.1, 2.7, 3.1)), MET, w=1.05, brill=0.45, res=0.13, pell=pat(7 + s))
        g.posa('eb%d' % s, torn([(0, -1.7), (3.2, -1.7), (3.45, -1.2), (3.2, -0.7), (0, -0.7)], e, rot((0, 0, 1), -14 * s)), MET2, w=0.8, brill=0.45, res=0.11)
        if not lluna: [g.posa('ep%d%d' % (s, i), con(e + dd * 2.2, e + dd * 5.0, 0.85, 0.08), MET3, w=0.75, brill=0.45, res=0.1) for i, dd in enumerate((A(0.86 * s, 0.50, 0.1), A(0.45 * s, 0.86, 0.22), A(0.96 * s, -0.05, 0.28)))]
        else: q, nn = toca(ovoide(e, (3.1, 2.7, 3.1)), e, A(-0.30 * s, -0.25, -0.92)); g.posa('ee%d' % s, placa([(np.sin(i * np.pi / 5) * (1.7 if i % 2 == 0 else 0.7), np.cos(i * np.pi / 5) * (1.7 if i % 2 == 0 else 0.7)) for i in range(10)][::-1], 0.22, q + nn * 0.1, base((0, 1, 0), nn), r=0.04), MET3, w=0.55, brill=0.45, res=0.07)
    # cap
    c = A(0.2, 34.0, 2.0) if despert else A(0.3, 33.2, 2.6); T = rot((0, 0, 1), 5) @ rot((1, 0, 0), -4) if despert else rot((0, 0, 1), -7) @ rot((1, 0, 0), 13); h = lambda *q: c + T @ A(*q); R = np.random.default_rng(6); Td = T @ rot((1, 0, 0), 90); g.posa('coll', con((0, 27.6, 0), h(0, -3.0, -1.2), 2.2, 2.0), MET2, w=0.85, brill=0.4, res=0.12)
    parts = [ovoide(h(0, 0, 0), (6.5, 6.5, 2.9), T), ovoide(h(0, -4.7, 1.7), (1.8, 1.3, 1.3), T), con(h(0, 1.9, 2.7), h(0, -0.8, 3.9), 0.62, 0.98), *[ovoide(h(0.75 * s, -0.95, 3.2), (0.62, 0.5, 0.6), T) for s in (-1, 1)], *[ovoide(h(3.1 * s, -1.3, 1.7), (1.8, 1.5, 1.4), T) for s in (-1, 1)], *[con(h(0.55 * s, 1.95 if despert else 2.5, 2.9), h(3.7 * s, 3.4 if despert else 2.9, 1.7), 0.78, 0.62) for s in (-1, 1)]]
    cara = U(*parts, k=0.55)
    if not despert:
        cara = U(cara, *[ovoide(h(2.15 * s, 0.95, 2.45), (1.45, 0.95, 0.85), T) for s in (-1, 1)], ovoide(h(0, -2.75, 2.75), (1.55, 0.42, 0.6), T), ovoide(h(0, -3.4, 2.6), (1.25, 0.45, 0.6), T), k=0.22)
    else:
        cara = treu(cara, *[ovoide(h(2.2 * s, 0.8, 3.2), (1.45, 0.85, 1.6), T @ rot((0, 0, 1), 14 * s)) for s in (-1, 1)], caixa(h(0, -3.1, 3.2), (1.95, 0.85, 1.5), 0.5, T), k=0.12)
    f = lambda x, y: toca(cara, h(x, y, 0), T @ A(0, 0, -1))[0]
    if not lluna: CARA = pat(4, 0.30)
    else:   # mitja cara il·luminada i l'altra a les fosques
        CARA = lambda V, N: (lambda q: (lambda t: hexa(MET) * (1 - t) + hexa('#232d52') * t)(st(-0.35, 0.35, q[:, 0] - 0.9 + 0.055 * q[:, 1] ** 2 * 0.6 + 0.3 * soroll3(V * 0.8, 3))[:, None]))((V - c) @ T)
    g.posa('cara', cara, MET, w=1.15, res=0.11, brill=0.4 if not lluna else 0.28, rev=NEG, pell=CARA)
    if despert:
        g.posa('dins', ovoide(h(0, -0.6, 1.0), (4.6, 4.4, 1.1), T), NEG, w=0, pla=1, res=0.12)
        for s in (-1, 1):
            u = h(2.15 * s, 0.75, 2.15); g.posa('ull%d' % s, ovoide(u, (1.15, 0.62, 0.3), T @ rot((0, 0, 1), 14 * s)), LL, w=0, emet=1, res=0.07); g.posa('ulm%d' % s, ovoide(u + T @ A(0.15, 0, 0.25), (0.5, 0.4, 0.15), T), LL2, w=0, emet=1, res=0.05); g.glow(u + T @ A(0, 0, 1), 3.4, LL, 0.6)
        g.posa('bfoc', ovoide(h(0, -3.1, 1.75), (1.8, 0.75, 0.3), T), LL, w=0, emet=0.9, res=0.08); g.fanal(h(0, -1, 6), LL, 0.55, 6.0)
        for i in range(5): g.posa('de%d' % i, caixa(h(-1.36 + 0.68 * i, -2.65, 2.7), (0.29, 0.42, 0.3), 0.08, T), MET3, w=0.45, res=0.07); i < 4 and g.posa('dd%d' % i, caixa(h(-1.02 + 0.68 * i, -3.6, 2.6), (0.29, 0.36, 0.3), 0.08, T), MET3, w=0.45, res=0.07)
    else:
        for s in (-1, 1): g.raya([f(2.15 * s + x, 0.45 - 0.42 * np.cos(x * 1.1) + 0.12) for x in np.linspace(-1.3, 1.3, 13)], 0.5, marge=0.7); [g.raya([f(2.15 * s + x, 0.28 - 0.36 * np.cos(x)), f(2.15 * s + x * 1.35, -0.45 - 0.2 * np.cos(x))], 0.24, marge=0.6) for x in (-0.95, -0.3, 0.35, 1.0)]
        g.raya([f(x, -3.08 + 0.05 * x * x) for x in np.linspace(-1.5, 1.5, 11)], 0.42, marge=0.7)
    for s in (-1, 1): g.raya([f(1.5 * s, -1.5), f(2.1 * s, -2.4), f(2.2 * s, -3.4)], 0.28, marge=0.6)
    if boig:
        ck = [[(-4.9, 4.0), (-3.6, 2.9), (-4.1, 1.2), (-2.9, -0.4), (-3.7, -2.0), (-3.0, -3.6)], [(-2.9, -0.4), (-1.6, -1.2)], [(1.2, 5.8), (1.6, 4.4), (0.8, 3.4)], [(3.2, -1.8), (4.4, -2.6), (4.2, -4.0)]]
        for L in ck: g.raya([f(*q) for q in L], 0.62, marge=1.0); g.raya([f(*q) + T @ A(0, 0, 0.08) for q in L], 0.26, marge=1.4, c=LL if despert else '#5a1a14')
    if not lluna:
        g.posa('vora', tubm(np.array([h(6.5 * np.sin(q), 6.5 * np.cos(q), 0.2) for q in np.linspace(0, 2 * np.pi, 65)]), 0.72, 9), MET2, w=0.9, brill=0.45)
        for i in range(16):
            a = i * np.pi / 8; B = T @ rot((0, 0, 1), -np.degrees(a)); L = (5.8 if i % 2 == 0 else 4.9) * R.uniform(0.95, 1.05); trenc = boig and i in (3, 10, 13); L = L * 0.42 if trenc else L; o = c + B @ A(0, 6.7, -0.4 - 0.4 * (i % 2))
            if i % 2 == 0: g.posa('raig%d' % i, placa([(-1.25, -0.6), (1.25, -0.6), (0.75 if trenc else 0.1, L), (-0.2 if trenc else -0.1, L * (0.8 if trenc else 1))], 0.45, o, B, r=0.03, bisell=0.45), MET3, w=0.9, brill=0.5, res=0.1, pell=taques(MET3, MET, 1.6, 0.2, i, 0.1))
            else: y = np.linspace(-0.6, L, 15); w_ = np.interp(y, [-0.6, L * 0.4, L], [1.0, 0.82, 0.05]); m = 0.55 * np.sin(y * 1.55) * (y > 0); g.posa('raig%d' % i, placa([(a_ + b_, y_) for a_, b_, y_ in zip(m, w_, y)] + [(a_ - b_, y_) for a_, b_, y_ in list(zip(m, w_, y))[::-1]], 0.4, o, B, r=0.03, bisell=0.42), MET, w=0.85, brill=0.45, res=0.1, pell=pat(i))
    else:
        cr = treu(placa([(8.7 * np.sin(q), 8.7 * np.cos(q)) for q in np.linspace(0, -2 * np.pi, 49)[:-1]], 1.5, h(0, 0, -0.6), T, r=0.5), placa([(3.5 + 7.6 * np.sin(q), 0.5 + 7.6 * np.cos(q)) for q in np.linspace(0, -2 * np.pi, 49)[:-1]], 6, h(0, 0, -0.6), T), k=0.3)
        g.posa('cre', cr, MET, w=1.15, res=0.13, brill=0.5, pell=taques(MET, MET2, 1.7, 0.22, 3, 0.1))
        for r_, a0, a1 in ((6.9, -118, -28), (7.7, -108, -40)): g.raya([h(r_ * np.sin(q), r_ * np.cos(q), 0.95) for q in np.radians(np.linspace(a0, a1, 24))], 0.24, marge=0.6)
        for x, y, r_ in ((-6.4, -1.8, 0.62), (-6.0, 2.6, 0.45), (-4.7, -5.2, 0.5)): g.raya([h(x + r_ * np.sin(q), y + r_ * np.cos(q), 0.95) for q in np.linspace(0.4, 5.4, 12)], 0.24, marge=0.6)
        e = h(4.7, 10.6, 0.2); g.posa('est', placa([(np.sin(i * np.pi / 5) * (2.0 if i % 2 == 0 else 0.85), np.cos(i * np.pi / 5) * (2.0 if i % 2 == 0 else 0.85)) for i in range(10)][::-1], 0.42, e, T @ rot((0, 0, 1), -10), r=0.05, bisell=0.4), '#ffe08a' if not boig else LL, w=0.8, emet=0.5, ombra=0, res=0.08); g.glow(e + A(0, 0, 0.6), 3.4, '#ffe08a' if not boig else LL, 0.4)
    # maça de tocar hores
    def maca(o, d, L):
        B = base(d, (0.25, 0, 1)); q = lambda *k: o + B @ A(*k); g.posa('man', con(q(0, 0, 0), q(0, L, 0), 0.62, 0.58), '#5a3b2c', w=0.95, res=0.11, pell=taques('#5a3b2c', '#75523a', 1.6, 0.2, 4, 0.1, (0.5, 2.5, 0.5))); g.posa('pom', ovoide(q(0, L + 0.3, 0), (0.95, 0.8, 0.95), B), MET2, w=0.7, brill=0.45, res=0.1)
        Bm = B @ rot((0, 0, 1), 90); g.posa('cap', torn([(0, -5.0), (2.5, -5.0), (3.1, -4.5), (3.1, -3.3), (2.5, -2.9), (2.4, 0), (2.5, 2.9), (3.1, 3.3), (3.1, 4.5), (2.5, 5.0), (0, 5.0)], o, Bm), MET, w=1.1, brill=0.5, res=0.13, pell=pat(9))
        for y in (-1.3, 1.3): g.posa('cb%d' % (y * 10), torn([(0, -0.42), (2.75, -0.42), (2.75, 0.42), (0, 0.42)], o + Bm @ A(0, y, 0), Bm), MET2, w=0.7, brill=0.45, res=0.1)
        if lluna: [g.posa('cm%d' % s, treu(placa([(2.6 * np.sin(t), 2.6 * np.cos(t)) for t in np.linspace(0, -2 * np.pi, 33)[:-1]], 0.5, o + Bm @ A(0, 6.2 * s, 0), Bm, r=0.05, bisell=0.4), ovoide(o + Bm @ A(0, 7.9 * s, 0), (2.5, 2.5, 4), Bm)), MET3, w=0.85, brill=0.5, res=0.1) for s in (-1, 1)]
        else: [g.posa('cs%d%d' % (s, i), con(o + Bm @ A(1.7 * np.sin(t), 4.8 * s, 1.7 * np.cos(t)), o + Bm @ A(2.3 * np.sin(t), 6.8 * s, 2.3 * np.cos(t)), 0.72, 0.08), MET3, w=0.65, brill=0.45, res=0.09) for s in (-1, 1) for i, t in enumerate(np.linspace(0, 2 * np.pi, 7)[:-1])]
        return q
    def brac(n, sh, co, wr):
        g.posa('bs%d' % n, con(sh, co, 2.0, 1.75), ROBA, w=1.0, res=0.13); g.posa('bc%d' % n, esfera(co, 2.1), MET2, w=0.85, brill=0.45, res=0.12); u = wr - co; u /= np.linalg.norm(u); l = np.linalg.norm(wr - co); g.posa('ba%d' % n, torn([(0, 0.6), (1.35, 0.7), (1.5, l * 0.45), (2.05, l * 0.86), (2.25, l * 0.98), (2.0, l), (0, l - 0.3)], co, base(u, (0.2, 0.3, 1))), MET, w=0.95, brill=0.45, res=0.12, pell=pat(11 + n))
    if despert:
        m = A(-14.6, 36.4, 4.0); dd = A(0.10, 1, 0.08); dd /= np.linalg.norm(dd); maca(m + dd * 11.6, -dd, 15.6); co = A(-12.6, 28.6, -0.4); w1 = puny(g, 'm1', m, dd, m - co, MET2, 0.6, 1.25, w=0.85, ma=-1); brac(1, A(-6.8, 25.4, 0.2), co, w1)
        co = A(12.2, 21.6, 1.8); wr = A(15.6, 24.6, 6.6); u = wr - co; u /= np.linalg.norm(u); brac(2, A(6.8, 25.0, 0.2), co, wr); ma(g, 'm2', wr + u * 0.5, u * 0.55 + A(0.35, 0.55, 0.3), (-0.45, 0.45, -0.76), MET2, 1.15, corb=0.42, sep=20, polze=-1, w=0.85, brill=0.4, urpa=MET3)
    else:
        o = A(0.8, 9.1, 9.0); maca(o, A(0, 1, -0.05), 15.4); g.R
        for n, y, sx, mm in ((1, 19.0, -1, -1), (2, 22.0, 1, 1)): p_ = o + A(0, y - 9.1, -0.05 * (y - 9.1)); co = A(9.2 * sx, 19.2, 4.2); w_ = puny(g, 'm%d' % n, p_, (0, 1, -0.05), p_ - co, MET2, 0.6, 1.2, w=0.85, ma=mm); brac(n, A(6.8 * sx, 25.0, 0.4), co, w_)
    return g

NOMS = {'sol': 0, 'sol_despert': 1, 'sol2': 2, 'sol2_despert': 3, 'lluna': 4, 'lluna_desperta': 5, 'lluna2': 6, 'lluna2_desperta': 7}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
