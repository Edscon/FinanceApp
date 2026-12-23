# El Braser: porta el foc del rei a coll. El rei fa segles que és mort, però ningú no li ha dit que ja pot parar.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-24, cap=5); PELL, PELL2, BAR, CUIR, FE, FE2, ROBA = '#a8705a', '#85523f', '#c9c2b4', '#5b3a2a', '#6c676d', '#48444c', '#7a332c'
    for s, a, z in ((-1, -30, 0.2), (1, 30, 1.8)): x = 4.4 * s; t = bota(g, 'bota%d' % s, (x, 0, z), a, '#4a332a', 1.4, 2.0); g.posa('cama%d' % s, con(t, (x * 0.8, 7.0, 0.2), 1.9, 2.4), PELL, w=0.95, res=0.15)
    tors = U(ovoide((0, 11.4, 0), (7.4, 5.8, 6.2)), ovoide((0, 15.4, -0.6), (8.6, 4.4, 6.0)), k=2.2); g.posa('tors', rugos(tors, 0.07, 1.6, 4), PELL, w=1.1, res=0.18, pell=taques(PELL, PELL2, 2.6, 0.3, 5, 0.16))
    f = lambda x, y: toca(tors, (x, y, 0), (0, 0, -1))[0]; g.raya([f(x, 13.0 - 0.035 * (abs(x) - 3.0) ** 2) for x in np.linspace(-6.0, 6.0, 20)], 0.36, marge=0.6); g.posa('mel', ovoide(f(0, 9.8), (0.35, 0.5, 0.2)), '#4a2a20', w=0, pla=1, res=0.07)
    G = vestit(U(tors, con((-3, 6, 0), (3, 6, 0), 3, 3)), 8.8, 3.2, (7.5, 6.4), (8.4, 7.2), (0, 0), None, 0.5, 7, nu=52, nv=14, s=5, passos=140); g.posa('faldo', graella(esparraca(fina(G, 4, True), 0.2, 11, 4, True), True), ROBA, rev='#43201d', w=1.0, plec=0.34); g.posa('cint', treu(tors.infla(0.5), pla((0, 7.8, 0), (0, 1, 0)), pla((0, 9.9, 0), (0, -1, 0))), CUIR, w=0.9, res=0.16); g.posa('siv', anella(toca(tors.infla(0.5), (0, 8.8, 0), (0, 0, -1))[0] + A(0, 0, 0.2), 1.25, 0.34, (0, 0, 1)), '#b58b3f', w=0.7, brill=0.5)
    # cap enfonsat entre les espatlles, dents serrades
    c = A(0.3, 19.0, 5.0); T = rot((0, 0, 1), -3) @ rot((1, 0, 0), 14); h = lambda *q: c + T @ A(*q); cap = U(ovoide(h(0, 0.4, -0.6), (4.4, 4.2, 4.2), T), con(h(0, 0.2, 3.4), h(0, -1.0, 4.6), 0.8, 1.15), *[con(h(0.8 * s, 1.0, 3.6), h(3.4 * s, 0.9, 2.4), 0.85, 0.65) for s in (-1, 1)], *[ovoide(h(4.3 * s, -0.2, -0.6), (0.8, 1.3, 1.0), T) for s in (-1, 1)], k=0.7); g.posa('cap', rugos(cap, 0.07, 1.0, 3), PELL, w=1.05, res=0.13, pell=lambda V, N: hexa(PELL) + (hexa('#c2694c') - hexa(PELL)) * st(2.6, 1.2, np.linalg.norm(V - h(0, -0.8, 4.8), axis=1))[:, None])
    for s in (-1, 1):
        g.raya([toca(cap, h(x * s, 0.05 - 0.12 * (x - 1.9) ** 2, 0), T @ A(0, 0, -1))[0] for x in np.linspace(1.0, 3.0, 9)], 0.62, marge=0.6); g.raya([toca(cap, h(3.1 * s, -0.1, 0), T @ A(0, 0, -1))[0], toca(cap, h(3.7 * s, 0.4, 0), T @ A(0, 0, -1))[0]], 0.3, marge=0.6)
        for i in range(4): dit(g, 'cel%d%d' % (s, i), [h((0.7 + 0.75 * i) * s, 1.3, 4.0 - 0.35 * i), h((1.3 + 0.85 * i) * s, 1.9, 4.5 - 0.4 * i), h((2.1 + 0.85 * i) * s, 1.5 - 0.15 * i, 4.4 - 0.5 * i)], 0.62, 0.2, BAR, w=0.6)
    # barba socarrimada
    R = np.random.default_rng(7)
    for j, (n, y0, l, r) in enumerate(((13, -1.2, 5.6, 1.05), (11, -1.5, 6.8, 1.1), (8, -1.7, 7.6, 1.1))):
        for i in range(n): a = (i / (n - 1) * 2 - 1); x = a * (4.0 - 0.8 * j); z = 2.4 + 0.8 * j - 1.5 * a * a; ll = l * (1 - 0.45 * a * a) * R.uniform(0.88, 1.1); P = [h(x, y0 + 0.4 * abs(a), z), h(x * 1.05, y0 - ll * 0.45, z + 0.9), h(x * 0.72 + R.uniform(-0.3, 0.3), y0 - ll, z + 0.6)]; e = P[-1]; dit(g, 'b%d_%d' % (j, i), P, r, 0.18, BAR, w=0.62, pell=lambda V, N, e=e: (lambda t: hexa(BAR) * (1 - t) + hexa('#6b4a3c') * t)(st(2.4, 0.4, np.linalg.norm(V - e, axis=1))[:, None]))
    for s in (-1, 1): dit(g, 'big%d' % s, [h(0.4 * s, -1.5, 4.7), h(2.2 * s, -1.8, 4.9), h(3.9 * s, -2.7, 3.6), h(4.6 * s, -2.0, 2.8)], 0.95, 0.15, '#d8d2c4', w=0.7)
    # rotllo de drap i braser de ferro
    o = A(0.2, 27.8, 1.4); To = rot((0, 0, 1), 3); u = lambda *q: o + To @ A(*q); g.posa('drap', rugos(torn([(1.4, -5.2), (3.6, -5.4), (4.6, -4.6), (4.2, -3.4), (2.6, -3.0), (1.2, -3.8)], o, To), 0.16, 1.1, 3), ROBA, w=0.95, res=0.14); bol = treu(torn([(0, -4.0), (3.2, -3.9), (6.6, -2.2), (8.8, 0.8), (9.0, 1.6), (9.9, 1.9), (9.9, 2.9), (0, 2.9)], o, To), torn([(0, -1.0), (5.4, -0.6), (7.6, 1.4), (8.0, 4.0), (0, 4.0)], o, To)); g.posa('bol', rugos(bol, 0.09, 1.6, 6), FE, w=1.2, res=0.17, brill=0.35, rev='#2a1512', pell=taques(FE, '#7a4a38', 2.4, 0.3, 5, 0.08))
    for k in range(13): a = np.radians(-96 + 16 * k); reblo(g, 'rb%d' % k, u(9.95 * np.sin(a), 2.4, 9.95 * np.cos(a)), To @ A(np.sin(a), 0, np.cos(a)), '#8d8890', 0.42)
    for k in range(7): a = np.radians(-84 + 28 * k); g.raya([u(r * np.sin(a), y, r * np.cos(a)) for r, y in ((8.95, 1.0), (7.6, -1.0), (5.2, -3.1), (3.4, -3.95))], 0.3, marge=0.6)
    for i in range(24): a = R.uniform(0, 6.28); r = 6.6 * np.sqrt(R.uniform(0, 1)); p = u(r * np.cos(a), 2.4 + 1.3 * (1 - (r / 7) ** 2), r * np.sin(a)); e = i % 3 == 0; g.posa('car%d' % i, cares(ovoide(p, (1.5, 1.2, 1.4), rot((0, 1, 0), 40 * i)), 0.8, 0.4, i), '#ff8a2a' if e else '#4a3c40', w=0.7, emet=1 if e else 0, res=0.13)
    for i, (x, z, l, k, inc) in enumerate(((-4.4, 0.6, 8.0, 1.0, -0.5), (4.6, 0.4, 7.4, 1.0, 0.5), (-1.8, -1.4, 11.6, 0.9, 0.3), (1.8, 1.6, 9.0, 0.95, -0.2))): flama3(g, 'fl%d' % i, u(x, 2.6, z), l, ('#ff5f14', '#ffb02e', '#fff0b0'), k, inc)
    g.glow(u(0, 6.0, 2), 15.0, '#ff7a1e', 0.36); g.glow(u(0, 5.0, 2), 7.0, '#ffc060', 0.36); g.fanal(u(0, 7.5, 7.5), '#ff8f3a', 1.0, 11.0)
    # els dos braços amunt, agafant les nanses
    for s in (-1, 1):
        k = u(10.9 * s, 0.6, 0.2); g.posa('nansa%d' % s, tubm(corba([u(9.0 * s, 1.0, 2.2), u(10.7 * s, 0.7, 1.9), k, u(10.7 * s, 0.7, -1.7), u(9.0 * s, 1.0, -2.0)], pas=7), 0.48, 9), FE2, w=0.8, brill=0.35)
        sh, co = A(8.0 * s, 16.4, -0.6), A(13.0 * s, 18.8, 0.0); g.posa('hum%d' % s, rugos(tub([(6.6 * s, 15.6, -0.6), sh, co], [3.4, 3.2, 2.5], k=0.8), 0.07, 1.2, 5), PELL, w=1.05, res=0.15); c1 = puny(g, 'ma%d' % s, k, (0, 0, 1), k - co, PELL, 0.48, 1.35, w=0.85, ma=s); g.posa('av%d' % s, tub([co, c1], [2.4, 1.6]), PELL, w=1.05, res=0.15); t = c1 * 0.72 + co * 0.28; g.posa('gri%d' % s, aro(t, 1.7, 2.35, 0.9, base(c1 - co, (0, 0, 1))), FE, w=0.8, brill=0.35, res=0.12)
        cadena(g, 'cad%d' % s, corba([t + A(0.4 * s, -2.0, 0.6), (13.6 * s, 14.6, 3.4), (10.6 * s, 11.0, 5.6), (7.2 * s, 9.2, 6.0)], pas=8), FE2, 1.25, w=0.55)
    return g

NOMS = {'braser': 0}
if __name__ == '__main__': fes().fes('braser')
