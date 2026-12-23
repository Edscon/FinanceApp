# La Mirallera: va fer trencar tots els miralls del regne menys un. És l'únic que li diu el que vol sentir.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    boja, baixa, esq = v >= 2, v in (1, 4), v == 3
    g = Figura(gir=-18, cap=5, U=54, y0=49.6); VIO, VIO2, NIT, NIT2, REV = '#5a4688', '#7a62b4', '#352b52', '#46396c', '#1e172e'; LL, LL2 = ('#b48cff', '#f0e6ff') if not boja else ('#ff7ad8', '#ffe4f6'); PELL, OR, ARG, NEG = '#cdc2da', '#c9a04a', '#aebbe8', '#120d1c'
    mir = lambda c, B, k=1.0, c1='#5d669f', c2='#dfe8ff': lambda V, N: (lambda q: (lambda s: hexa(c1) * (1.05 - 0.05 * np.clip(q[:, 1:2] / 4, -2, 2)) + (hexa(c2) - hexa(c1)) * np.clip(st(0.10, 0.22, s) * st(0.95, 0.85, s) + st(1.35, 1.45, s) * st(1.75, 1.66, s), 0, 1)[:, None] * 0.8)((q[:, 0] * 0.75 + q[:, 1] * 0.55) / (2.6 * k)))((V - c) @ B)
    vidre = lambda s: lambda V, N: hexa(ARG if s % 2 else VIO2) + (hexa('#eef2ff') - hexa(ARG if s % 2 else VIO2)) * (st(0.15, 0.25, np.sin(V @ A(0.9, 0.55, 0.3) * 1.5 + s)) * 0.55)[:, None]
    # faldilla de cua i sobrefaldilla oberta
    cos = U(con((0, 3, 0), (0, 16, 0), 6.0, 2.7), k=0); G = vestit(cos, 18.0, 0.25, (3.2, 2.7), (10.2, 8.6), (0, 0), (-1.0, -0.8), 1.0, 9, nu=72, nv=34, s=4, vent=(-3, 0, -2), passos=220); g.posa('fald', graella(fina(G, 4, True), True), VIO, rev=REV, w=1.1, plec=0.36, pell=lambda V, N: hexa(VIO) * (1 - 0.35 * st(7, 0.5, V[:, 1]))[:, None])
    G2 = vestit(U(cos.infla(0.9), k=0), 18.4, 3.4, (3.7, 3.1), (11.6, 9.6), (0, -0.2), (-1.6, -1.6), 1.1, 8, nu=64, nv=30, a0=36, a1=324, s=7, vent=(-4, 0, -3), passos=210); g.posa('sobre', graella(esparraca(fina(G2, 4), 0.18, 11, 5)), NIT, rev=NIT2, w=1.15, plec=0.36)
    # escarpes de mirall a la cintura
    for i, a in enumerate((-74, -50, -25, 0, 25, 50, 74)): a = np.radians(a); e = A(np.sin(a), 0, np.cos(a)); L = (8.4, 9.8, 9.0, 11.4, 9.0, 9.8, 8.4)[i]; d = e * 0.50 + A(0, -1, 0); d /= np.linalg.norm(d); p = A(0, 18.0, 0) + e * A(3.5, 0, 3.1); Bp = base(d, e); g.posa('esc%d' % i, placa([(-1.1, -0.6), (1.1, -0.6), (1.75, L * 0.45), (0.3, L), (-0.2, L * 0.98), (-1.6, L * 0.5)], 0.42, p + e * 0.35, Bp, r=0.02, bisell=0.42), ARG if i % 2 else VIO2, w=0.85, brill=0.6, res=0.1, pell=vidre(i))
    # cosset
    esca = lambda s: s.escala((1, 1, 0.82), (0, 20, 0)); tors = esca(torn([(0, 16.8), (3.5, 17.0), (2.9, 18.8), (3.4, 21.6), (4.2, 23.8), (3.8, 25.6), (2.2, 26.8), (1.25, 27.6), (1.15, 29.6), (0, 29.6)])); g.posa('tors', tors, NIT2, w=1.0, res=0.12, brill=0.25, pell=lambda V, N: np.where((V[:, 1] > 25.6 - 0.9 * (np.abs(V[:, 0]) < 9))[:, None] & (V[:, 1:2] > 25.2 + 0.35 * np.abs(V[:, 0:1])), hexa(PELL), hexa(NIT2)))
    s_ = lambda x, y: toca(tors, (x, y, 0), (0, 0, -1))[0]
    for s in (-1, 1): g.raya([s_(0.2 * s, 17.4), s_(1.3 * s, 20.0), s_(2.4 * s, 23.4), s_(2.6 * s, 25.4)], 0.42, marge=0.7)
    for y in (18.6, 20.2, 21.8, 23.4): w_ = 0.5 + (y - 18) * 0.27; g.raya([s_(-w_, y), s_(w_, y + 0.9)], 0.26, marge=0.7); g.raya([s_(w_, y), s_(-w_, y + 0.9)], 0.26, marge=0.7)
    g.posa('cint', esca(torn([(0, 17.5), (3.3, 17.5), (3.5, 18.0), (3.2, 18.6), (0, 18.6)])), OR, w=0.7, brill=0.5, res=0.1); p = s_(0, 25.0); g.posa('joia', gemma(p + A(0, -1.0, 0.2), (0, 1, 0.1), 2.0, 0.8, 6, 3, punta=0.4), LL, w=0.65, emet=0.6, ombra=0); g.glow(p + A(0, 0, 1), 2.4, LL, 0.35)
    # gorgera: ventall de talls de mirall
    for i in range(11): a = np.radians(-85 + 17 * i); L = (9.0, 11.4, 12.6, 13.6, 12.6, 11.6, 12.6, 13.6, 12.6, 11.4, 9.0)[i]; d = A(np.sin(a), np.cos(a), -0.24); d /= np.linalg.norm(d); p = A(0, 26.4, -1.5 - 0.25 * (i % 2)) + d * 1.6; g.posa('gor%d' % i, placa([(-0.8, 0), (0.8, 0), (1.75, L * 0.62), (0.15, L), (-1.75, L * 0.62)], 0.4, p, base(d, (0.0, 0.2, 1)), r=0.02, bisell=0.4), VIO2 if i % 2 else ARG, w=0.95, brill=0.6, res=0.11, pell=vidre(i + 3))
    # cap: una màscara que fa de mirall
    c = A(0.3, 33.4, 1.6); T = rot((0, 0, 1), -5) @ rot((1, 0, 0), -7) if not baixa else A(0, 0, 0) + rot((0, 0, 1), -13) @ rot((1, 0, 0), 15); h = lambda *q: c + T @ A(*q); g.posa('coll', con((0, 28.4, 0), h(0, -3.6, -0.4), 1.15, 1.25), PELL, w=0.8, res=0.11)
    mk = ovoide(h(0, -0.2, 0.7), (3.65, 4.75, 3.3), T); cab = U(ovoide(h(0, 0.7, -0.8), (4.6, 5.1, 4.2), T), con(h(-3.9, -0.6, -0.4), A(-4.9, 21.4, 1.2), 1.7, 0.8), con(h(3.9, -0.6, -0.4), A(4.7, 21.4, 1.2), 1.7, 0.8), k=1.1); g.posa('cabell', treu(cab, ovoide(h(0, -0.5, 4.8), (4.1, 5.0, 5.0), T), k=0.3), '#2c2342', w=1.1, res=0.13, brill=0.35, rev=NEG)
    for s in (-1, 1):
        for k in (0.35, 0.75): P_ = [h(s * (0.6 + 2.0 * k), 5.3 - 1.1 * k, 1.0), h(s * (4.0 + 0.4 * k), 1.5, 1.0 + k), h(s * (4.4 + 0.2 * k), -3.0, 0.8 + k), A((4.6 + 0.6 * (k - 0.5)) * s, 23.6, 2.0)]; g.raya([toca(cab, q_, -(T @ A(s * 0.4, 0.15, 1.0)))[0] for q_ in corba(P_, pas=6)], 0.28, marge=0.6)
    g.posa('masc', comu(mk, pla(h(0, 0, 1.4), T @ A(0, 0, -1))), '#5d669f', w=0.6, res=0.1, brill=0.35, pell=lambda V, N: (lambda q: hexa('#2f2c5e') + (hexa('#7480c4') - hexa('#2f2c5e')) * st(1.5, -5.0, q[:, 1])[:, None] + (hexa('#cdd8ff') - hexa('#4a4a8a')) * (st(0.98, 1.03, np.hypot((q[:, 0] + 0.75) / 3.35, (q[:, 1] - 0.55) / 4.5)) * (q[:, 0] > 0.6))[:, None])((V - c) @ T)); t = np.linspace(0, 2 * np.pi, 49); g.posa('marcm', tubm(np.array([h(3.62 * np.sin(q), -0.2 + 4.68 * np.cos(q), 1.4) for q in t]), 0.42, 9), OR, w=0.7, brill=0.5)
    sm = lambda x, y: toca(mk, h(x, y, 0), T @ A(0, 0, -1))
    for s in (-1, 1): p, n = sm(1.5 * s, 0.15); Bu = base(T @ A(0, 1, 0), n); al = [(-1.35, 0.72), (0.5, -0.36), (1.2, -0.42), (0.85, 0.22), (-0.3, 0.9)]; g.posa('ull%d' % s, placa(al if s < 0 else [(-x, y) for x, y in al][::-1], 0.12, p + n * 0.06, Bu, r=0.03), LL2, w=0, emet=1, res=0.05); g.glow(p + n, 2.6, LL, 0.7); g.fanal(p + n * 2.0, LL, 0.25, 3.0)
    if boja:
        o = (0.6, -1.4)
        for L in ([o, (-0.6, -0.4), (-0.9, 1.4), (-2.2, 2.6)], [o, (1.6, -0.2), (1.7, 1.8), (2.4, 2.8)], [o, (-0.2, -2.6), (0.2, -4.0)], [o, (2.0, -2.0), (2.9, -1.6)], [(-0.9, 1.4), (0.2, 2.6), (0.0, 3.8)]): g.raya([sm(*q)[0] for q in L], 0.42, marge=0.9, c='#fff0fb')
    # corona de cristalls
    kc = lambda a, r, y: h(np.sin(a) * r, y, np.cos(a) * r - 0.6); g.posa('cor', tubm(np.array([kc(q, 3.55, 4.0 + 0.5 * np.cos(q)) for q in t]), 0.5, 9), OR, w=0.75, brill=0.5)
    for i, (a, l, r) in enumerate(((-88, 5.0, 0.85), (-50, 6.6, 1.0), (0, 9.4, 1.35), (50, 6.8, 1.0), (88, 5.0, 0.85))): a = np.radians(a); p = kc(a, 3.4, 4.2 + 0.5 * np.cos(a)); g.posa('cri%d' % i, gemma(p, T @ A(np.sin(a) * 0.62, 1, np.cos(a) * 0.15), l, r, 6, i + 2, punta=0.42), LL if i % 2 == 0 else ARG, w=0.85, brill=0.4, emet=0.45 if i % 2 == 0 else 0.1, ombra=0)
    g.glow(h(0, 9.5, 2), 6.5, LL, 0.42)
    # espatlles amb punxes de cristall
    for s in (-1, 1):
        g.posa('esp%d' % s, ovoide((4.7 * s, 24.8, 0), (2.1, 1.9, 2.0)), NIT2, w=0.9, brill=0.3, res=0.12)
        for i, (x, y, z, l) in enumerate(((1.0, 1.0, 0.2, 4.6), (1.4, 0.45, 0.7, 3.6), (0.5, 1.1, -0.7, 3.4))): g.posa('ec%d%d' % (s, i), gemma(A(4.8 * s, 25.4, 0.2) + A(0.5 * s * i, -0.4 * i, 0.3), (x * s, y, z), l, 0.8, 5, i + 5, punta=0.5), VIO2 if i else ARG, w=0.75, brill=0.5)
    maniga = lambda n, a, b, wr: (lambda u: g.posa(n, treu(U(con(a, b, 1.6, 1.35), con(b, wr, 1.35, 2.3), con(wr - u * 0.6 + A(0, -1.4, 0), wr - u * 1.6 + A(-0.3, -8.0, 0), 1.9, 0.25), k=1.4), con(wr - u * 1.6, wr + u * 2.0, 1.2, 2.4)), VIO, w=1.0, res=0.13, rev=REV, pell=lambda V, N: hexa(VIO) + (hexa(VIO2) - hexa(VIO)) * st(0.05, 0.4, soroll3(V * 0.45, 4))[:, None]))((wr - b) / np.linalg.norm(wr - b))
    # mà alçada: el cristall flota
    sh, co, wr = A(-4.9, 24.4, 0), A(-9.6, 20.8, 1.8), (A(-12.2, 25.0, 5.4) if not baixa else A(-11.8, 21.6, 6.2)); maniga('mn1', sh, co, wr); u = wr - co; u /= np.linalg.norm(u); w2 = wr + u * 0.9; g.posa('can1', con(wr - u * 1.0, w2, 0.7, 0.62), PELL, w=0.7, res=0.09); ma(g, 'ma1', w2, (-0.12, 0.9, 0.42), (-0.35, 0.35, -0.88), PELL, 0.86, corb=0.24, sep=17, urpa=LL, polze=1, w=0.75, llarg=1.15); p = w2 + A(-0.2, 8.0, 2.2)
    g.posa('cq1', gemma(p, (0.1, 1, 0), 4.6, 1.65, 6, 3, punta=0.62), LL, w=0.8, emet=0.62, ombra=0, grup='cq'); g.posa('cq2', gemma(p, (-0.1, -1, 0), 3.0, 1.65, 6, 3, punta=0.9), LL, w=0.8, emet=0.62, ombra=0, grup='cq'); g.glow(p + A(0, 0.6, 1), 7.5, LL, 0.5); g.fanal(p + A(0.8, 0, 2), LL, 0.9, 8.0)
    # el mirall
    M = A(9.8, 16.4, 8.8) if not baixa else A(12.6, 7.9, 6.6); Bm = base((0.05, 1, 0.0), (0.40, 0.04, 0.92)); Bm = Bm if not baixa else Bm @ rot((0, 0, 1), -60); m = lambda *q: M + Bm @ A(*q); rx, ry = 5.3, 7.9; el = lambda q, k=1.0, z=0.0: m(rx * k * np.sin(q), ry * k * np.cos(q), z)
    g.posa('dors', ovoide(m(0, 0, -0.5), (rx * 1.02, ry * 1.02, 0.8), Bm), NIT, w=0.8, res=0.15); g.posa('vidre', ovoide(m(0, 0, 0.1), (rx * 0.98, ry * 0.98, 0.5), Bm), '#5d669f', w=0, res=0.13, brill=0.5, pell=mir(M, Bm, 1.7) if not boja else mir(M, Bm, 1.7, '#7a5a9c', '#ffe0f6')); g.posa('marc', tubm(np.array([el(q) for q in t]), 0.95, 11), OR, w=1.05, brill=0.55, pell=taques(OR, '#7d5a34', 1.8, 0.24, 5, 0.1))
    for i in range(16): q = i * np.pi / 8 + 0.2; g.posa('per%d' % i, esfera(el(q, 1.0, 0.75), 0.5), '#e2c070', w=0.5, brill=0.6, res=0.08)
    for i, q in enumerate((0, np.pi / 2, np.pi, -np.pi / 2)): d = Bm @ A(np.sin(q), np.cos(q), 0); g.posa('cm%d' % i, gemma(el(q, 1.0) + d * 0.5, d, (4.4, 2.6, 2.6, 2.6)[i], (1.1, 0.8, 0.8, 0.8)[i], 6, i + 4, punta=0.5), LL, w=0.75, brill=0.4, emet=0.4, ombra=0)
    for s in (-1, 1): P_ = corba([el(0.12 * s, 1.0, 0.5), el(0.32 * s, 1.16, 0.6), el(0.50 * s, 1.17, 0.6), el(0.54 * s, 1.05, 0.7), el(0.44 * s, 1.02, 0.9)], pas=7); g.posa('vol%d' % s, tubm(P_, np.interp(np.linspace(0, 1, len(P_)), [0, 0.4, 1], [0.7, 0.55, 0.22]), 9), OR, w=0.7, brill=0.55)
    if esq or v == 4:
        o = A(0.8, 0.6); R = np.random.default_rng(7)
        for i in range(8 if esq else 4):
            a = i * 2 * np.pi / (8 if esq else 4) + R.uniform(-0.2, 0.2); P_ = [o]; 
            for k in (0.32, 0.62, 0.92): a += R.uniform(-0.28, 0.28); e = o + (A(np.sin(a) * rx, np.cos(a) * ry) * k); P_.append(e / max(1.0, np.hypot(e[0] / rx, e[1] / ry) / 0.9))
            g.raya([m(x, y, 0.62) for x, y in P_], 0.62 if esq else 0.4, marge=1.2, c='#fff0fb' if esq else '#e9d2f2')
            if esq and i % 2 == 0: b = P_[2]; g.raya([m(*b, 0.62), m(b[0] + R.uniform(-1.6, 1.6), b[1] + R.uniform(-1.6, 1.6), 0.62)], 0.4, marge=1.2, c='#fff0fb')
        if esq: g.glow(m(0.8, 0.6, 1), 8.0, LL, 0.55); g.fanal(m(0.8, 0.6, 3.0), LL, 0.8, 7.0)
    q = -0.66 if not baixa else 0.12 - np.radians(-60); q = -0.66 if not baixa else -1.02; pm = el(q); tg = el(q + 0.06) - el(q - 0.06); sh, co = A(4.9, 24.4, 0), (A(8.8, 20.4, -0.6) if not baixa else A(9.0, 18.6, 1.4)); av = pm - co; w3 = puny(g, 'ma2', pm, tg, av, PELL, 0.95, 0.86, w=0.75, ma=-1 if not baixa else 1); u = w3 - co; u /= np.linalg.norm(u); maniga('mn2', sh, co, w3 - u * 0.7)
    return g

NOMS = {'mirallera': 0, 'mirallera_baixa': 1, 'mirallera2': 2, 'mirallera2_esquerdada': 3, 'mirallera2_baixa': 4}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
