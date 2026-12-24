# El Fanaler: cada vespre encén els fanals que l'Apagallums apaga. No parla, no corre i no s'ha perdut mai cap nit.
from peces import *
from mira import Figura, hexa, st

CAPA, CAPA2, REV, ABR, ABR2, CAL, BOT, VERM, VERM2, FE, OR, CUIR, NEG, LL, LL2 = '#625c78', '#464159', '#231f30', '#7a6250', '#594638', '#3d3949', '#553a2b', '#bf3a33', '#7f2428', '#5d626f', '#c0934a', '#4b3227', '#0c0a10', '#3fd2f2', '#e4fcff'
CYAN = ('#1fb4dc', '#7fe6fa', '#f2feff')

def fes(v=0):  # v=1: de prop, per a la icona de l'aplicació (sense perxa i amb el fanal arran de cara)
    g = Figura(gir=-20, cap=5, U=44, y0=40, alt=42, px=40) if v else Figura(gir=-27, cap=8, U=52, y0=47); drap = lambda c1, c2, s, k=0.42: lambda V, N: hexa(c1) + (hexa(c2) - hexa(c1)) * st(0.05, 0.4, soroll3(V * k, s))[:, None]
    # botes i cames: un pas endavant, el pes al darrere
    for s, (p, a, hp) in ((-1, (A(-3.3, 0, -1.6), -30, A(-2.0, 9.4, -0.3))), (1, (A(3.4, 0, 2.6), 16, A(2.0, 9.4, 0.4)))):
        t = bota(g, 'bo%d' % s, p, a, BOT, 1.5, 2.6); g.posa('ca%d' % s, con(hp, t, 1.9, 1.5), CAL, w=0.9, res=0.13); u = hp - t; u /= np.linalg.norm(u); g.posa('gi%d' % s, torn([(0, -0.9), (2.0, -0.9), (2.35, 0.7), (2.1, 1.0), (0, 0.9)], t, base(u, (0, 0, 1))), '#6b4a36', w=0.85, res=0.11)
        for k in (0.32, 0.6): c = t * k + p * (1 - k) + A(0, 0.2, 0); Q = rot((0, 1, 0), a); g.raya([c + Q @ A(np.sin(q) * 1.68, 0.15 * np.cos(q), np.cos(q) * 1.68 - 0.2) for q in np.linspace(-1.2, 1.2, 11)], 0.36, marge=0.6)
    # abric curt
    tors = U(ovoide((0, 14.8, 0), (4.9, 5.2, 4.0)), ovoide((0, 10.8, 0), (4.4, 2.8, 3.8)), k=1.6); G = vestit(U(tors, *[con((2.0 * s, 9.4, 0.1 * s), (2.6 * s, 4.0, 0.9 * s), 1.9, 1.7) for s in (-1, 1)], k=0.8), 12.0, 4.6, (4.7, 4.1), (7.0, 6.1), (0, 0), (-0.2, 0.2), 0.8, 7, nu=56, nv=22, s=6, vent=(-3, 0, -1), passos=180); g.posa('fald', graella(esparraca(fina(G, 4, True), 0.12, 11, 5, True), True), ABR, rev='#2b2019', w=1.05, plec=0.36, pell=drap(ABR, ABR2, 4)); g.posa('tors', tors, ABR, w=1.0, res=0.14, pell=drap(ABR, ABR2, 5))
    s_ = lambda x, y: toca(tors, (x, y, 0), (0, 0, -1)); g.raya([s_(0.9, y)[0] for y in np.linspace(18.4, 12.2, 9)], 0.42, marge=0.7)
    for y in (17.0, 15.2, 13.4): p, n = s_(1.7, y); reblo(g, 'bt%d' % y, p, n, OR, 0.42)
    # cinturó, clauer i petaca d'oli
    g.posa('cint', torn([(0, -0.75), (4.95, -0.75), (5.1, 0), (4.95, 0.75), (0, 0.75)], (0, 11.6, 0)).escala((1, 1, 0.86), (0, 11.6, 0)), CUIR, w=0.85, res=0.12); p, n = toca(tors.infla(0.6), (0.7, 11.6, 0), (0, 0, -1)); B = base((0, 1, 0), n); g.posa('siv', treu(caixa(p + n * 0.15, (1.15, 1.05, 0.3), 0.15, B), caixa(p + n * 0.15, (0.6, 0.5, 1), 0.1, B)), OR, w=0.7, brill=0.5, res=0.08)
    p = A(-3.0, 10.2, 5.4); g.posa('ann', anella(p, 0.95, 0.2, (0.2, 0.1, 1)), FE, w=0.55, brill=0.4)
    for i, a in enumerate((-22, 2, 24)): d = rot((0, 0, 1), a) @ A(0, -1, 0); q = p + d * 0.95; Bc = base(-d, (0.1, 0, 1)); g.posa('cl%d' % i, U(con(q, q + d * 2.1, 0.2, 0.2), caixa(q + d * 1.9 + Bc @ A(0.42, 0, 0), (0.42, 0.3, 0.13), 0.05, Bc)), (OR, FE, OR)[i], w=0.5, brill=0.45, res=0.07)
    p = A(4.2, 9.4, 3.2); g.posa('pet', torn([(0, -1.7), (1.25, -1.7), (1.45, -1.2), (1.4, 0.4), (0.55, 1.2), (0.55, 1.9), (0, 1.9)], p, rot((0, 0, 1), -8)), '#3f7f86', w=0.8, brill=0.6, res=0.09); g.posa('tap', con(p + A(0.2, 1.7, 0), p + A(0.3, 2.5, 0), 0.42, 0.48), '#b08a5a', w=0.6, res=0.07)
    # bandolera
    g.posa('ban', tubm(np.array([toca(tors, (x, y, 0), (0, 0, -1))[0] + A(0, 0, 0.12) for x, y in zip(np.linspace(-3.3, 3.7, 26), np.linspace(18.0, 12.4, 26))]), 0.62, 8), CUIR, w=0.75)
    # capa: el vent la porta enrere
    cos = U(tors.infla(0.8), con((-5.4, 18.4, 0.3), (-7.6, 14.6, 1.2), 2.0, 1.8), con((5.4, 18.4, 0.3), (8.6, 16.2, 2.4), 2.0, 1.6), *[con((2.0 * s, 9.4, 0.1 * s), (2.8 * s, 2.0, 0.9 * s), 2.2, 2.2) for s in (-1, 1)], k=0.8); Gc = vestit(cos, 21.2, 1.5, (4.6, 3.6), (10.4, 8.8), (0, 0), (-3.2, -2.0), 1.15, 8, nu=70, nv=36, a0=92, a1=306, s=5, vent=(-9, 0, -5), passos=260); g.posa('capa', graella(esparraca(fina(Gc, 4), 0.16, 12, 9)), CAPA, rev=REV, w=1.2, plec=0.38, pell=drap(CAPA, CAPA2, 6))
    Ge = vestit(cos.infla(0.5), 21.6, 14.4, (4.2, 3.4), (8.6, 6.6), (0, 0), (-0.4, 0), 0.7, 7, nu=60, nv=20, a0=80, a1=316, s=9, vent=(-4, 0, -2), passos=170); g.posa('escl', graella(esparraca(fina(Ge, 4), 0.2, 11, 3)), CAPA, rev=REV, w=1.05, plec=0.36, pell=drap(CAPA, CAPA2, 8))
    # caputxa
    c = A(0.7, 26.2, 1.9); T = rot((0, 0, 1), -5) @ rot((0, 1, 0), 5) @ rot((1, 0, 0), 5); h = lambda *q: c + T @ A(*q); cav = ovoide(h(0.1, -0.6, 6.4), (4.35, 4.6, 5.2), T); out = U(ovoide(h(0, 0, 0), (6.2, 6.4, 5.9), T), con(h(-0.4, 4.0, -1.8), h(-3.8, 8.2, -4.6), 3.1, 0.7), con(h(-3.8, 8.2, -4.6), h(-7.0, 7.0, -5.2), 0.72, 0.28), ovoide(h(0, -4.8, -0.3), (5.2, 2.6, 4.7), T), k=1.9); cap = treu(rugos(out, 0.13, 2.2, 5), cav, k=0.4); g.posa('caput', cap, CAPA, w=1.2, res=0.14, rev='#141019', pell=drap(CAPA, CAPA2, 3, 0.36))
    for L in ([(-4.8, 3.2, 3.2), (-5.6, 0.2, 3.0), (-5.0, -3.2, 2.8)], [(-2.6, 5.8, 2.6), (-4.4, 3.9, 2.0)], [(5.2, 2.2, 2.8), (5.6, -1.0, 2.8)], [(2.6, 5.9, 2.2), (4.4, 3.9, 2.0)], [(-1.0, 6.4, 1.2), (-2.9, 7.4, -1.6)]): g.raya([toca(out, h(*p), T @ A(-p[0], -p[1], -abs(p[2]) - 2))[0] for p in L], 0.38, marge=0.8)
    a = np.linspace(0, 2 * np.pi, 61); vora = np.array([toca(cap, h(0.1 + 4.45 * np.sin(t), -0.6 + 4.7 * np.cos(t), 0), T @ A(0, 0, -1))[0] for t in a[:-1]]); g.posa('vora', tubm(np.vstack([vora, vora[:1]]), 0.5, 9), CAPA2, w=0.8)
    for t in np.linspace(0.35, 2 * np.pi - 0.35, 15): q = lambda r: toca(out, h(0.1 + r * np.sin(t), -0.6 + r * 1.05 * np.cos(t), 0), T @ A(0, 0, -1))[0]; abs(np.sin(t)) < 0.93 and g.raya([q(5.15), q(5.65)], 0.28, marge=0.6)
    g.posa('buit', ovoide(h(0.1, -0.6, 1.5), (4.3, 4.5, 1.2), T), NEG, w=0, pla=1, emet=1, res=0.13)
    al = [(-1.3, 0.46), (-0.3, 0.56), (0.7, 0.22), (1.25, -0.42), (0.3, -0.42), (-0.8, -0.12)]
    for s in (-1, 1): p = h(0.15 + 1.75 * s, 0.35, 3.0); g.posa('ull%d' % s, placa([(x * s * -1, y) for x, y in al][::1 if s < 0 else -1], 0.15, p, T @ rot((0, 0, 1), 2 * s), r=0.05, suau=True), '#a8f2ff', w=0, emet=1, res=0.05); g.glow(p + T @ A(0, 0, 0.5), 2.5, LL, 0.8)
    g.posa('emb', U(ovoide(h(0.1, -3.7, 2.4), (4.0, 2.5, 2.6), T), con(h(0.1, -2.5, 3.2), h(0.1, -1.6, 3.9), 1.6, 0.9), k=1.1), VERM, w=0.9, res=0.12, pell=drap(VERM, VERM2, 15, 0.7))
    # bufanda: tres voltes i una cua que vola
    for i, (y, r, g_, f) in enumerate(((20.4, 4.9, 1.35, 0.0), (21.6, 4.5, 1.25, 1.7), (22.6, 4.0, 1.0, 3.1))): t = np.linspace(0, 2 * np.pi, 49); g.posa('buf%d' % i, tubm(np.array([(0.5 + r * np.sin(q), y + 0.42 * np.sin(2 * q + f) - 0.35 * np.cos(q), 0.9 + r * 0.86 * np.cos(q)) for q in t]), g_ * (1 + 0.10 * np.sin(5 * t + f)), 11), VERM, w=0.95, pell=drap(VERM, VERM2, 5 + i, 0.6))
    for i, (P, am) in enumerate((([(-3.8, 21.4, 0.4), (-8.2, 23.2, -1.2), (-12.4, 21.4, -2.2), (-16.6, 23.8, -3.0), (-20.0, 22.4, -3.4)], 1.7), ([(-3.4, 20.6, 1.2), (-7.0, 20.2, -0.2), (-10.8, 17.8, -0.8), (-14.6, 18.4, -1.4)], 1.35))):
        C = corba(P, pas=10); n = len(C); t = np.linspace(0, 1, n); u = np.linspace(-1, 1, 13); W = am * np.interp(t, [0, 0.2, 1], [0.55, 0.95, 1.2]); G = np.stack([C + np.stack([0.25 * np.sin(t * 9 + i) * k * W, k * W, 0.55 * k * W * np.cos(t * 7 + i)], 1) for k in u], 0); g.posa('cua%d' % i, graella(esparraca(fina(G, 2), 0.22, 4, 2 + i)), VERM, rev=VERM2, w=0.95, plec=0.36, pell=drap(VERM, VERM2, 9 + i, 0.5))
    # el fanal, alçat perquè s'hi vegi
    sh, co, m = A(5.6, 18.6, 0.8), *((A(10.4, 15.6, 4.8), A(8.0, 23.4, 11.0)) if v else (A(10.2, 15.6, 4.0), A(12.8, 20.4, 8.0))); k = 1.45 if v else 1.28; o = m - A(0, 6.75 * k, 0) + A(0.1, 0, 0.1); Tl = rot((0, 1, 0), 10) @ rot((0, 0, 1), 2); q = llanterna(g, 'lla', o, Tl, k, FE, CYAN, f=1.5, posts=4, w=0.95, ansa=False); g.posa('ner', tubm(corba([q(-2.35, 2.5, 0), q(-2.55, 4.4, 0), q(-1.5, 6.2, 0), q(0, 6.75, 0), q(1.5, 6.2, 0), q(2.55, 4.4, 0), q(2.35, 2.5, 0)], pas=8), 0.3, 8), FE, w=0.7, brill=0.4); g.glow(q(0, -0.4, 0), 13.0, LL, 0.30); g.fanal(q(0, 0, 4), LL, 0.9, 15.0)
    wr = puny(g, 'm1', q(0, 6.75, 0), Tl @ A(1, 0, 0), m - co, CUIR, 0.42, 1.18, w=0.85, ma=-1); u = wr - co; u /= np.linalg.norm(u); man = lambda n, a, b, c_: g.posa(n, treu(U(con(a, b, 2.2, 1.9), con(b, c_, 1.85, 2.1), k=0.9), con(b + (c_ - b) * 0.6, c_ + (c_ - b) * 0.9, 1.2, 2.0)), ABR, w=1.0, res=0.13, rev=REV, pell=drap(ABR, ABR2, 12)); man('b1', sh, co, wr - u * 0.4)
    if v:  # vidre fosc al darrere de la flama, perquè la braça no s'hi vegi a través
        B = g.R.T; g.posa('llavid', caixa(q(0, -0.2, 0) + B @ A(0, 0, -2.6 * k), (2.0 * k, 2.5 * k, 0.1), 0.05, B), '#0d4557', w=0, emet=1, ombra=0); return g
    # la perxa d'encendre
    sh, co, m = A(-5.4, 18.4, 0.6), A(-9.8, 13.0, 2.6), A(-11.4, 14.6, 7.2); d = A(-0.09, 1, -0.04); d /= np.linalg.norm(d); b = m - d * 14.2; C = corba([b, m, m + d * 12, m + d * 19.6, m + d * 22.2 + A(-1.5, 0, 0.2), m + d * 21.6 + A(-3.3, 0, 0.3), m + d * 19.6 + A(-3.4, 0, 0.3)], pas=9); g.posa('perx', tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.6, 1], [0.58, 0.52, 0.34]), 10), '#6a4a34', w=0.95, pell=lambda V, N: hexa('#6a4a34') + (hexa('#8a6446') - hexa('#6a4a34')) * st(0, 0.4, soroll3(V * A(2, 0.25, 2), 4))[:, None])
    for y in (17.2, -13.2): g.posa('pf%d' % y, torn([(0, -0.6), (0.85, -0.6), (0.85, 0.6), (0, 0.6)], m + d * y, base(d, (0, 0, 1))), OR, w=0.6, brill=0.5, res=0.09)
    p = m + d * 20.4 + A(0.6, 0, 0); g.posa('ble', torn([(0, -0.6), (0.55, -0.6), (1.05, 0.5), (0.9, 0.9), (0, 0.8)], p, base(d, (0, 0, 1))), OR, w=0.65, brill=0.5, res=0.08); flama3(g, 'fl', p + d * 0.7 + A(0, 0, 0.4), 4.4, CYAN); g.glow(p + d * 2.4 + A(0, 0, 1), 5.4, LL, 0.55); g.fanal(p + d * 2.4 + A(0, 0, 2), LL, 0.5, 6.0)
    wr = puny(g, 'm2', m, d, m - co, CUIR, 0.56, 1.18, w=0.85); u = wr - co; u /= np.linalg.norm(u); man('b2', sh, co, wr - u * 0.4)
    return g

NOMS = {'fanaler': 0, 'icona_heroi': 1}
if __name__ == '__main__': fes().fes('fanaler')
