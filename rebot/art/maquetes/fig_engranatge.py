# L'Engranatge: va saltar de la màquina perquè no volia ser una peça més. Des de llavors gira a cops de puny.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-26, cap=7); BRO, BRO2, FE, FE2, LL, CUIR = '#b98a48', '#7d5a36', '#77747c', '#4c4952', '#ffb63a', '#5a3b2c'
    pat = lambda c, s: taques(c, '#5f8a78', 1.9, 0.34, s, 0.06); c = A(0, 16.0, 0); T = rot((0, 0, 1), 7) @ rot((1, 0, 0), -3); h = lambda *q: c + T @ A(*q); n = 11; P = []
    for i in range(n):
        a = i * 2 * np.pi / n + 0.12; w_ = 2 * np.pi / n
        for f, r in ((-0.26, 8.5), (-0.19, 10.9), (0.19, 10.9), (0.26, 8.5)): P.append((np.sin(a + f * w_) * r, np.cos(a + f * w_) * r))
    P = P[::-1]; g.posa('roda', rugos(treu(placa(P, 1.9, c, T, r=0.16), *[ovoide(h(8.0 * np.sin(a) * 0.86, 8.0 * np.cos(a) * 0.86, 0), (0.62, 0.62, 5), T) for a in np.radians((38, 100, 160, 222, 284, 345))], torn([(6.7, 1.2), (7.9, 1.2), (7.9, 3), (6.7, 3)], c, T @ rot((1, 0, 0), 90)), k=0.1), 0.07, 1.2, 4), BRO, w=1.2, res=0.15, brill=0.45, rev=BRO2, pell=pat(BRO, 5))
    # cara: una placa reblada, un monocle i una boca de dents que encaixen
    g.posa('cara', torn([(0, 0), (6.4, 0), (6.5, 1.0), (5.8, 1.9), (0, 2.6)], h(0, 0, 1.2), T @ rot((1, 0, 0), 90)), FE, w=1.05, res=0.14, brill=0.4, pell=taques(FE, '#8a5a40', 1.8, 0.34, 6, 0.06))
    for i in range(10): a = i * 2 * np.pi / 10 + 0.3; reblo(g, 'rb%d' % i, h(5.75 * np.sin(a), 5.75 * np.cos(a), 3.0), T @ A(0, 0, 1), '#a19da3', 0.42)
    e = h(-2.1, 1.3, 3.5); Be = T @ rot((0, 1, 0), -6); g.posa('mon', aro(e, 1.75, 2.45, 0.8, Be @ rot((1, 0, 0), 90)), BRO, w=0.9, brill=0.55, res=0.11); g.posa('vid', ovoide(e + Be @ A(0, 0, 0.2), (1.85, 1.85, 0.6), Be), LL, w=0, emet=0.95, res=0.1, pell=lambda V, N: hexa('#ffd873') + (hexa('#e8781e') - hexa('#ffd873')) * st(0.5, 1.8, np.linalg.norm(V - e - Be @ A(0, 0, 0.8), axis=1))[:, None]); g.posa('nin', ovoide(e + Be @ A(0.45, 0.0, 0.8), (0.6, 0.6, 0.18), Be), '#2a120a', w=0, emet=1, res=0.06); g.posa('bri', ovoide(e + Be @ A(-0.6, 0.65, 0.8), (0.42, 0.26, 0.12), Be @ rot((0, 0, 1), 35)), '#fffbe6', w=0, emet=1, res=0.05); g.glow(e + Be @ A(0, 0, 1), 4.2, '#ff9a2a', 0.45)
    e2 = h(2.6, 1.0, 3.45); g.posa('con2', caixa(e2, (1.5, 0.62, 0.6), 0.25, T @ rot((0, 0, 1), 16)), '#1c1416', w=0.6, pla=1, res=0.09); g.posa('ull2', caixa(e2 + T @ A(-0.1, -0.05, 0.35), (1.0, 0.24, 0.35), 0.12, T @ rot((0, 0, 1), 16)), LL, w=0, emet=1, res=0.06)
    g.posa('cel', placa([(-5.0, 0.9), (-0.2, -0.6), (4.8, 1.5), (4.6, 2.7), (-0.2, 1.0), (-4.8, 2.4)], 0.6, h(0, 2.7, 3.4), T, r=0.15), FE2, w=0.9, res=0.11, brill=0.4)
    b = []; 
    for i in range(6): x = -3.2 + 1.28 * i; b += [(x, 0.55), (x + 0.42, 0.55), (x + 0.64, -0.45), (x + 1.06, -0.45)]
    y = lambda x: -0.055 * x * x; up = [(x, 1.1 + y(x) * -1) for x in np.linspace(4.0, -4.0, 9)]; bo = placa([(-4.0, 1.3)] + [(-3.9, -0.2), (-2.6, -1.3), (0, -1.75), (2.6, -1.3), (3.9, -0.2)] + [(4.0, 1.3), (0, 0.6)], 0.3, h(0, -2.9, 3.35), T, r=0.1); g.posa('boca', bo, '#1c1012', w=0.85, pla=1, res=0.09)
    for i in range(6): x = -2.9 + 1.16 * i; g.posa('du%d' % i, caixa(h(x, -2.35 + 0.06 * x * x, 3.65), (0.36, 0.62, 0.3), 0.08, T), '#d9c08a', w=0.5, res=0.07, brill=0.4); i < 5 and g.posa('dd%d' % i, caixa(h(x + 0.58, -3.85 + 0.09 * x * x, 3.65), (0.36, 0.62, 0.3), 0.08, T), '#d9c08a', w=0.5, res=0.07, brill=0.4)
    # tub d'escapament
    q = h(-5.4, 9.4, -2.4); g.posa('tub', treu(U(con(h(-4.0, 6.0, -2.4), q, 1.1, 1.1), torn([(0, -0.5), (1.6, -0.5), (1.6, 0.6), (0, 0.6)], q, base(q - h(-4.0, 6.0, -2.4), (0, 0, 1))), k=0.1), con(q, q + (q - h(-4.0, 6.0, -2.4)), 0.85, 0.85)), FE2, w=0.9, brill=0.4, res=0.12, rev='#150d10')
    for i, (x, y_, z, r) in enumerate(((-0.8, 2.4, 0, 1.3), (-2.4, 4.6, 0, 1.7), (-3.2, 7.2, 0, 1.15))): p = q + A(x, y_, z); R = np.random.default_rng(i); g.posa('fum%d' % i, U(esfera(p, r), *[esfera(p + R.normal(size=3) * r * 0.6, r * 0.62) for _ in range(5)], k=0.35), '#b9b2b0', w=0.65, emet=0.3, ombra=0, res=0.13)
    # cames: pistons, un pas endavant
    for s, (hx, kn, ft, a) in ((-1, (-3.6, A(-6.0, 5.6, -1.0), A(-6.4, 0, -1.6), -20)), (1, (3.4, A(4.8, 6.4, 5.2), A(4.4, 0.5, 5.0), 14))):
        hp = A(hx, 8.8, 0); t = bota(g, 'bota%d' % s, ft, a, CUIR, 1.55, 2.0); g.posa('cu%d' % s, con(hp, kn, 1.15, 1.0), FE, w=0.9, brill=0.45, res=0.12); g.posa('cul%d' % s, con(hp, hp * 0.45 + kn * 0.55, 1.75, 1.7), FE2, w=0.9, brill=0.4, res=0.13); g.posa('tib%d' % s, con(kn, t, 0.95, 1.05), FE, w=0.9, brill=0.45, res=0.12); g.posa('gen%d' % s, torn([(0, -1.0), (1.7, -1.0), (1.7, 1.0), (0, 1.0)], kn, rot((0, 0, 1), 90), ang=lambda a, r, y: 1 + 0.13 * np.sign(np.cos(8 * a)) * (r > 1)), BRO, w=0.85, brill=0.45, res=0.11)
        g.posa('pol%d' % s, torn([(0, -0.6), (1.75, -0.6), (1.75, 0.6), (0, 0.6)], t, base(t - ft, (0, 0, 1))), BRO, w=0.7, brill=0.45, res=0.11)
    # guàrdia de boxa
    for s, sh, co, m, ax in ((-1, h(-8.4, 1.6, 0.4), A(-15.0, 11.6, 2.0), A(-10.6, 12.8, 8.6), (1, 0.15, 0.4)), (1, h(8.4, 0.4, 0.4), A(12.6, 10.4, 4.6), A(9.8, 14.4, 10.6), (1, 0.2, -0.2))):
        g.posa('esp%d' % s, torn([(0, -1.1), (2.4, -1.1), (2.4, 1.1), (0, 1.1)], sh, base(sh - c, (0, 0, 1)), ang=lambda a, r, y: 1 + 0.10 * np.sign(np.cos(9 * a)) * (r > 1.5)), BRO, w=0.9, brill=0.45, res=0.12); g.posa('hum%d' % s, con(sh, co, 1.1, 1.0), FE, w=0.9, brill=0.45, res=0.12); g.posa('col%d' % s, esfera(co, 1.55), BRO, w=0.85, brill=0.45, res=0.12); c1 = puny(g, 'ma%d' % s, m, ax, m - co, CUIR, 0.45, 1.6, ma=s, w=0.95); g.posa('av%d' % s, con(co, c1, 1.15, 1.5), FE, w=0.95, brill=0.45, res=0.13); u = c1 - co; u /= np.linalg.norm(u); g.posa('puny%d' % s, torn([(0, -1.6), (2.0, -1.6), (2.5, 0.4), (2.2, 0.8), (0, 0.6)], c1 - u * 0.4, base(u, (0, 1, 0))), BRO, w=0.85, brill=0.45, res=0.12, pell=pat(BRO, 7))
    return g

NOMS = {'engranatge': 0}
if __name__ == '__main__': fes().fes('engranatge')
