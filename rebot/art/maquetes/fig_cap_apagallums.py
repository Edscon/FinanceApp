# L'Apagallums: era el sereno. Cada matinada apagava els fanals del poble, fins que una nit va decidir que ja no calia que es fes de dia.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    boig, clar = v >= 2, v % 2 == 1
    g = Figura(gir=-17, cap=4, U=54, y0=49.6); CAPA, CAPA2, CAP, REV = ('#39405a', '#4b5474', '#424a68', '#14151f') if not clar else ('#6b5848', '#806a54', '#75604c', '#2a2020'); LL, LL2 = ('#8fb8ff', '#e8f4ff') if not clar else ('#ffb648', '#fff2c4'); PELL, FE, OR, NEG = '#b6b3c4' if not clar else '#c9b8a0', '#5a5862', '#a8864a', '#07060a'
    # abric llarg, arrossegant
    cos = U(con((0, 5, 0), (0, 21, 0), 6.0, 4.4), ovoide((0, 26.6, 0), (7.4, 3.6, 5.0)), k=2.0); G = vestit(cos, 27.0, 0.25, (6.6, 4.7), (11.2, 9.0), (0, 0.2), (-1.2, -0.6), 1.0, 9, nu=72, nv=34, s=6, vent=(-5, 0, -2), passos=220); vell = lambda V, N: (hexa(CAPA) * (1 - st(6.0, 0.5, V[:, 1] + soroll3(V / 1.6, 3) * 2.0)[:, None] * 0.55)); g.posa('abric', graella(esparraca(fina(G, 4, True), 0.16, 15, 6, True), True), CAPA, rev=REV, w=1.15, plec=0.36, pell=vell)
    if clar:   # a la claror es veu què és: un abric vell i apedaçat
        S_ = lambda x, y: toca(cos.infla(3.4), (x, y, 0), (0, 0, -1))
    # esclavina de sereno, dues capes
    for i, (y0, y1, r0, r1, col) in enumerate(((31.0, 18.6, (3.4, 3.0), (10.6, 7.8), CAPA2), (31.6, 23.2, (3.2, 2.9), (9.0, 6.8), CAP))): Gc = vestit(U(cos.infla(0.5 + 0.35 * i), ovoide((0, 28, 0), (6.6, 3.6, 4.8)), k=1.0), y0, y1, r0, r1, (0, 0.3), (0, 0.3), 0.7, 8, nu=64, nv=20, s=3 + i, passos=170); g.posa('escl%d' % i, graella(esparraca(fina(Gc, 4, True), 0.20, 13, 8 + i, True), True), col, rev=REV, w=1.05, plec=0.34)
    # caputxa enorme
    c = A(0.2, 35.6, 1.0); T = rot((0, 0, 1), 3) @ rot((1, 0, 0), 5); h = lambda *q: c + T @ A(*q); ob = ovoide(h(0, -0.7, 8.4), (5.9, 6.5, 6.6), T); out = U(ovoide(h(0, 0, 0), (7.9, 8.3, 7.4), T), con(h(-0.6, 5.0, -1.4), h(-4.6, 11.0, -5.0), 4.2, 0.5), con(h(-4.6, 11.0, -5.0), h(-7.6, 10.6, -6.4), 0.55, 0.2), ovoide(h(0, -6.4, 0), (6.4, 3.4, 5.8), T), k=2.4); cap = treu(rugos(out, 0.16, 2.6, 5), ob, k=0.5); g.posa('caput', cap, CAPA2, w=1.25, res=0.16, rev=NEG, pell=lambda V, N: hexa(CAPA2) + (hexa(CAPA) - hexa(CAPA2)) * st(0.05, 0.4, soroll3(V * A(0.5, 0.16, 0.5), 4))[:, None])
    for L in ([(-6.4, 3.4, 3.6), (-7.0, 0.0, 3.8), (-6.2, -4.6, 3.4)], [(-4.0, 7.2, 3.0), (-5.8, 4.6, 2.4)], [(6.6, 2.4, 3.4), (6.9, -1.4, 3.4), (6.0, -4.6, 3.6)], [(3.2, 7.4, 2.6), (5.4, 5.0, 2.6)], [(-1.6, 8.0, 1.8), (-3.6, 9.0, -1.0)]): g.raya([toca(out, h(*p) , T @ A(-p[0], -p[1], -abs(p[2]) - 2))[0] for p in L], 0.42, marge=0.8)
    a = np.linspace(0, 2 * np.pi, 73); vora = np.array([toca(cap, h(6.0 * np.sin(t), -0.7 + 6.6 * np.cos(t), 0), T @ A(0, 0, -1))[0] for t in a[:-1]]); vora = np.vstack([vora, vora[:1]]); g.posa('vora', tubm(vora, 0.62, 9), CAP, w=0.85)
    g.posa('buit', ovoide(h(0, -0.7, 1.9), (5.8, 6.4, 1.6), T), NEG, w=0, pla=1, emet=1, res=0.16)
    # l'eclipsi: un anell de llum i, al mig, res
    R = np.random.default_rng(5); z = 4.2; an = np.array([h(5.0 * np.sin(t), -0.7 + 5.5 * np.cos(t), z) for t in a]); gr = 0.42 + 0.16 * np.sin(a * 3 + 1) + 0.10 * np.sin(a * 7); g.posa('anell', tubm(an, gr + 0.30, 9), LL, w=0, emet=1, ombra=0); g.posa('anell2', tubm(an + T @ A(0, 0, 0.5), gr * 0.62, 9), LL2, w=0, emet=1, ombra=0)
    for t in np.linspace(0, 2 * np.pi, 9)[:-1]: g.glow(h(5.0 * np.sin(t), -0.7 + 5.5 * np.cos(t), z), 3.4, LL, 0.34)
    g.glow(h(0, -0.7, 4), 13.0, LL, 0.30); g.fanal(h(0, -0.7, 7.5), LL, 0.8, 8.0)
    for s in (-1, 1): p = h(1.75 * s, -0.5, 4.0); g.posa('ull%d' % s, placa([(-1.15, 0.42), (0.4, -0.28), (1.1, -0.3), (0.7, 0.18), (-0.4, 0.62)] if s < 0 else [(1.15, 0.42), (0.4, 0.62), (-0.7, 0.18), (-1.1, -0.3), (-0.4, -0.28)], 0.15, p, T, r=0.03), LL2, w=0, emet=1, res=0.06); g.glow(p, 1.8, LL, 0.4)
    if boig:   # la corona s'escapa per la caputxa
        for i in range(11):
            t = i * 2 * np.pi / 11 + R.uniform(-0.1, 0.1); L = R.uniform(4.0, 6.6) * (1.0 if np.cos(t) > -0.4 else 0.6); e = A(np.sin(t), np.cos(t), 0); f = A(np.cos(t), -np.sin(t), 0) * R.choice([-1, 1]); q = A(5.2 * np.sin(t), -0.7 + 5.7 * np.cos(t), z + 3.4); C = corba([h(*q), h(*(q + e * L * 0.45 + f * 0.7)), h(*(q + e * L * 0.8 + f * 0.2)), h(*(q + e * L + f * 1.3))], pas=8); g.posa('fla%d' % i, tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.3, 1], [0.75, 0.6, 0.05]), 8), LL, w=0.45, emet=1, ombra=0); g.glow(C[12], 2.6, LL, 0.28)
    # fanals morts a la cintura, penjats d'una cadena
    cad = corba([A(-7.4, 19.0, 4.6), A(-4.0, 16.4, 8.4), A(0.6, 15.4, 9.4), A(5.0, 16.4, 8.6), A(7.8, 19.0, 4.8)], pas=10); cadena(g, 'cad', cad, FE, 1.05, w=0.5)
    for i, (x, y, z_, k) in enumerate(((-4.6, 11.0, 9.2, 0.62), (0.7, 9.6, 10.6, 0.70), (5.6, 11.2, 9.4, 0.60))):
        o = A(x, y, z_); Tl = rot((0, 0, 1), (-7, 4, 9)[i]); q = lambda *w_: o + Tl @ (A(*w_) * k); Pk = lambda L: [(r * k, yy * k) for r, yy in L]
        if clar: llanterna(g, 'lla%d' % i, o, Tl, k, FE, ('#ffa53a', '#ffd873', '#fff8d8'), f=0.5, posts=4, w=0.8)
        else:
            g.posa('lb%d' % i, torn(Pk([(0, -3.5), (2.3, -3.5), (2.55, -3.1), (2.2, -2.5), (0, -2.4)]), o, Tl), FE, w=0.75, res=0.1, brill=0.3); g.posa('lt%d' % i, torn(Pk([(0, 2.1), (2.7, 2.1), (2.8, 2.45), (1.6, 3.5), (0.9, 4.0), (0.8, 4.7), (0, 4.8)]), o, Tl), FE, w=0.75, res=0.1, brill=0.3); g.posa('lv%d' % i, torn(Pk([(0, -2.5), (1.8, -2.5), (1.8, 2.1), (0, 2.1)]), o, Tl), '#1b1a26', w=0.6, brill=0.6, res=0.1); g.posa('la%d' % i, anella(q(0, 5.55, 0), 1.0 * k, 0.22 * k, Tl @ A(0.35, 0, 1)), FE, w=0.5)
            for j in range(4): t = 0.3 + j * np.pi / 2; g.posa('lp%d%d' % (i, j), con(q(2.05 * np.sin(t), -2.6, 2.05 * np.cos(t)), q(2.05 * np.sin(t), 2.2, 2.05 * np.cos(t)), 0.24 * k, 0.24 * k), FE, w=0.5, res=0.08)
            if boig: g.posa('lu%d' % i, ovoide(q(0, -0.6, 1.9), (0.5 * k, 1.0 * k, 0.3 * k), Tl), LL2, w=0, emet=1, res=0.05); g.glow(q(0, -0.6, 2.2), 2.6, LL, 0.4)
    # bastó amb l'apagador
    B0 = A(13.4, 0.2, 7.0); C = corba([B0, B0 + A(0.1, 18, 0), B0 + A(0.0, 35.0, 0), B0 + A(0.8, 40.6, 0), B0 + A(3.4, 42.6, 0), B0 + A(5.8, 40.6, 0), B0 + A(5.9, 37.6, 0)], pas=9); g.posa('basto', tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.5, 1], [0.66, 0.6, 0.46]), 10), '#4a3a34', w=1.0, pell=lambda V, N: hexa('#4a3a34') + (hexa('#6d5442') - hexa('#4a3a34')) * st(0, 0.4, soroll3(V * A(2, 0.25, 2), 4))[:, None])
    for y in (30.0, 33.6): g.posa('bc%d' % y, torn([(0, y - 0.5), (0.95, y - 0.5), (0.95, y + 0.5), (0, y + 0.5)], B0), OR, w=0.65, brill=0.5, res=0.1)
    q = C[-1] + A(0, -1.0, 0); g.posa('anp', anella(q + A(0, 0.3, 0), 0.75, 0.2, (0.4, 0, 1)), OR, w=0.55, brill=0.5); g.posa('apaga', treu(torn([(0, 0.0), (0.6, -0.1), (0.9, -0.9), (3.0, -6.4), (3.4, -6.6), (3.4, -7.2), (0, -7.2)], q, rot((0, 0, 1), -6)), torn([(0, -2.4), (2.5, -7.0), (2.6, -8.5), (0, -8.5)], q, rot((0, 0, 1), -6))), OR, w=1.05, brill=0.55, res=0.12, rev='#1a1210', pell=taques(OR, '#6d5638', 1.9, 0.24, 5, 0.1))
    fum = lambda n, P, r: (g.posa(n, tubm(corba(P, pas=9), np.interp(np.linspace(0, 1, 9 * (len(P) - 1) + 1), [0, 0.25, 0.7, 1], [r * 0.3, r, r * 0.8, 0.05]), 9), '#aeb6cc', w=0.5, emet=0.4, ombra=0))
    if not clar: b = q + A(0.6, -7.6, 0.4); fum('fum1', [b, b + A(1.0, -2.0, 0.2), b + A(-0.4, -4.2, 0.2), b + A(0.9, -6.6, 0.2)], 0.5)
    # mans: una al bastó, l'altra amb una espelma
    m = B0 + A(0.1, 21.6, 0); sh, co = A(6.8, 26.4, 0.8), A(11.4, 20.6, 1.4); wr = puny(g, 'ma2', m, (0, 1, 0), m - co + A(0, 0.4, 0), PELL, 0.62, 1.12, w=0.8); u = wr - co; u /= np.linalg.norm(u)
    man = lambda n, a, b, c_: (g.posa(n, treu(U(con(a, b, 2.9, 2.6), con(b, c_, 2.4, 3.3), k=1.2), con(b + (c_ - b) * 0.55, c_ + (c_ - b) * 0.9, 1.7, 3.0)), CAPA2, w=1.1, res=0.15, rev=NEG, pell=lambda V, N: hexa(CAPA2) + (hexa(CAPA) - hexa(CAPA2)) * st(0.05, 0.4, soroll3(V * 0.4, 4))[:, None]))
    man('mn2', sh, co, wr - u * 1.0); e = A(-13.2, 21.4, 8.2); sh, co = A(-6.8, 26.4, 0.8), A(-11.8, 19.8, 1.6); wr = puny(g, 'ma1', e, (0, 1, 0), e - co, PELL, 0.75, 1.1, w=0.8, ma=-1); u = wr - co; u /= np.linalg.norm(u); man('mn1', sh, co, wr - u * 1.0)
    g.posa('plat', torn([(0, 2.2), (0.75, 2.3), (0.8, 2.8), (3.0, 3.0), (3.2, 3.5), (2.7, 3.5), (0, 3.3)], e), OR, w=0.85, brill=0.5, res=0.11); g.posa('peu', torn([(0, -3.4), (1.1, -3.4), (0.9, -2.6), (0.7, 2.4), (0, 2.4)], e), OR, w=0.8, brill=0.5, res=0.11)
    g.posa('cera', U(torn([(0, 3.2), (1.55, 3.3), (1.45, 7.6), (0, 7.8)], e), *[con(e + A(1.35 * np.sin(t), 7.2, 1.35 * np.cos(t)), e + A(1.6 * np.sin(t), 7.2 - l, 1.6 * np.cos(t)), 0.45, 0.6) for t, l in ((-0.9, 2.6), (0.2, 1.8), (1.2, 3.2))], k=0.35), '#e6dcc4', w=0.85, res=0.11); g.posa('ble', con(e + A(0, 7.6, 0), e + A(0.15, 8.9, 0), 0.2, 0.16), '#1c1418', w=0.5, res=0.07)
    if clar: flama3(g, 'fla', e + A(0.1, 8.2, 0.2), 5.6); g.glow(e + A(0, 10.4, 1), 9.0, '#ffa53a', 0.5); g.fanal(e + A(0, 10.4, 3), '#ffa53a', 1.1, 9.0)
    else: b = e + A(0.15, 9.2, 0); fum('fum2', [b, b + A(-1.1, 2.6, 0.2), b + A(0.7, 5.4, 0.2), b + A(-0.8, 8.4, 0.2), b + A(0.4, 11.2, 0.2)], 0.62)
    return g

NOMS = {'apagallums': 0, 'apagallums_clar': 1, 'apagallums2': 2, 'apagallums2_clar': 3}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
