# Icones (12): les troballes comunes de L'Eixam. Coses petites i gastades que algú havia guardat en un cofre: soles, de formes
# grosses, i amb una sola pista del que fan. Les que ja tenien icona (el calze, la ferradura, la corona…) fan servir la que hi ha.
from peces import *
from fig_icones import *
import fig_icones as I
from fig_icones2 import xispes, ona, clivellar

CUIR, CUIR2 = '#8a5434', '#4e2c1e'
BRONZE, BRONZE2 = '#c08a48', '#6c4526'


def fes(v):
    g = fig(); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z); gir = lambda a: B @ rot((0, 0, 1), a)
    if v == 'llima':          # una llima de ferrer, amb el mànec de fusta partit i les dents a la vista
        T = gir(-44); o = q(-4.6, -4.8); f = lambda x, y, z=0.0: o + T @ A(x, y, z)
        g.posa('ma', torn([(0, -9.6), (2.0, -9.6), (3.1, -8.0), (2.5, -5.2), (3.0, -2.6), (2.1, -0.9), (0, -0.9)], o, T), FU, w=1.5, res=0.13, pell=fusta(3, eix=(1.4, 1.4, 0.8)))
        g.posa('vi', con(f(0, -1.6), f(0, 0.8), 2.15, 2.0), OR, w=1.3, res=0.11, brill=0.7, pell=metall(OR, OR2))
        g.posa('fu', placa([(-2.5, 0.4), (-3.0, 3.0), (-3.0, 14.0), (-1.7, 18.4), (1.7, 18.4), (3.0, 14.0), (3.0, 3.0), (2.5, 0.4)], 1.1, o, T, r=0.12, bisell=0.9), AC3, w=1.6, res=0.12, brill=0.6, pell=metall(AC3, AC2, 5))
        for i in range(9): y = 2.4 + i * 1.6; g.raya([f(-2.2, y - 0.7, 1.15), f(2.2, y + 0.9, 1.15)], 0.42, marge=0.9)
        for i in range(8): y = 3.4 + i * 1.6; g.raya([f(2.2, y - 0.9, 1.15), f(-2.2, y + 0.7, 1.15)], 0.3, marge=0.9)
        g.raya([f(-1.4, -4.2, 2.6), f(-0.6, -6.0, 2.8), f(-1.2, -7.8, 2.7)], 0.45, marge=0.8)
    elif v == 'pendol':       # el pèndol d'un rellotge de paret, a punt de tornar: el disc de llautó i el camí que fa
        p = q(-5.0, 12.0); T = gir(24); c = p + T @ A(0, -18.2, 0); R = B @ rot((1, 0, 0), 82)
        g.posa('ba', con(p, p + T @ A(0, -12.6, 0), 0.8, 0.8), OR3, w=1.25, res=0.11, brill=0.6, pell=metall('#e8c67a', OR2)); g.posa('cl', esfera(p, 1.7), AC, w=1.3, res=0.1, brill=0.7, pell=metall())
        g.posa('co', torn([(0, -1.2), (2.4, -1.2), (2.4, 1.2), (0, 1.2)], p + T @ A(0, -10.6, 0), T), OR, w=1.2, res=0.11, brill=0.6, pell=metall(OR, OR2))
        g.posa('di', torn([(0, -1.3), (6.1, -1.3), (6.7, -0.7), (6.7, 0.5), (6.0, 1.2), (4.9, 1.2), (4.6, 0.6), (3.0, 1.0), (0, 1.6)], c, R), OR, w=1.6, res=0.13, brill=0.9, pell=metall('#e6b450', OR2, 4))
        g.posa('pu', con(c + T @ A(0, -6.2, 0), c + T @ A(0, -9.2, 0), 1.1, 0.12), OR, w=1.15, res=0.09, brill=0.6)
        for i, (r, a, b_, w) in enumerate(((13.4, 238, 266, 0.5), (17.4, 240, 268, 0.62), (21.4, 244, 268, 0.5))): ona(g, 'o%d' % i, (-5.0, 12.0, -3), r, '#ffe6b0', a, b_, w)
        g.glow(c + q(0, 0, 4), 8, '#ffcf7a', 0.25)
    elif v == 'espero':       # un esperó de genet: el ferro en forma de forca, la corretja i l'estrella que punxa
        T = gir(34); o = q(-1.6, 1.4); f = lambda x, y, z=0.0: o + T @ A(x, y, z)
        L = [f(-5.8, 8.6, 1.0), f(-6.2, 4.0, 0.6), f(-4.8, -0.6, 0), f(0, -3.0, -0.4), f(4.8, -0.6, 0), f(6.2, 4.0, 0.6), f(5.8, 8.6, 1.0)]
        g.posa('fe', tubm(corba(np.array(L), pas=9), 1.45, 11), AC, w=1.6, brill=0.8, pell=metall(AC3, AC2, 4))
        g.posa('co', placa([(-6.8, 7.0), (-6.4, 10.4), (6.4, 10.4), (6.8, 7.0)], 0.9, o + B @ A(0, 0, 1.4), T, r=0.4), CUIR, w=1.5, res=0.13, pell=taques(CUIR, CUIR2, 2.0, 0.28, 4))
        g.posa('si', treu(placa([(-2.4, -2.5), (-2.4, 2.5), (2.4, 2.5), (2.4, -2.5)], 0.6, f(0.6, 8.7, 2.6), T, r=0.5), placa([(-1.1, -1.2), (-1.1, 1.2), (1.1, 1.2), (1.1, -1.2)], 3, f(0.6, 8.7, 2.6), T, r=0.2)), OR, w=1.15, res=0.1, brill=0.7, pell=metall(OR, OR2))
        g.posa('ca', con(f(0, -3.2), f(0, -7.6), 1.6, 1.15), AC, w=1.4, res=0.11, brill=0.7, pell=metall())
        g.posa('es', treu(placa(estel(8, 5.4, 2.5, 100), 0.7, f(0, -10.2, 0.8), T, r=0.08, bisell=0.7), con(f(0, -10.2, -4), f(0, -10.2, 6), 0.8, 0.8)), OR3, w=1.45, res=0.11, brill=0.9, pell=metall('#ffd98a', OR2, 5)); g.posa('ei', esfera(f(0, -10.2, 1.0), 0.95), AC2, w=1.0, res=0.08, brill=0.6)
    elif v == 'pa':           # un crostó de pa: la crosta torrada, el tall fet amb un ganivet i la molla plena d'ulls
        g = fig(gir=-14, cap=14); B = g.R.T; n = B @ A(0.60, 0.06, 0.80); n = n / np.linalg.norm(n); p0 = B @ A(2.4, 0, 2.2); X = np.cross(A(0, 1, 0), n); X = X / np.linalg.norm(X)
        s = comu(rugos(ovoide((-1.6, -0.6, -1.0), (11.8, 7.8, 9.0)), 0.2, 1.6, 4), pla(p0, n), 0.6); s = comu(s, pla((0, -7.4, 0), (0, -1, 0)), 0.8); ce, _ = toca(s, p0 + X * 1.6 + A(0, -0.6, 0), -n)
        def pell(V, N):
            m = st(0.82, 0.94, N @ n)[:, None]; e = V - ce; u = np.hypot((e @ X) / 8.6, e[:, 1] / 6.9); crosta = taques('#cf8740', '#8a4a20', 2.6, 0.24, 4)(V, N); alt = st(0.35, 0.85, N[:, 1])[:, None]; crosta = crosta + (hexa('#e8b068') - crosta) * 0.4 * alt
            molla = taques('#f6e4bc', '#dcbc82', 1.5, 0.36, 6)(V, N); molla = molla + (hexa('#c07f3a') - molla) * st(0.80, 0.95, u)[:, None]; return crosta + (molla - crosta) * m
        g.posa('pa', s, '#c9803a', w=1.7, res=0.15, pell=pell)
        for i, (x, y, r) in enumerate(((-3.4, 2.2, 0.85), (1.4, 3.0, 0.65), (-0.8, -1.4, 0.75), (3.6, -0.6, 0.6), (-5.0, -1.6, 0.6), (1.6, -3.8, 0.55), (-2.6, -4.2, 0.5))): h, nn = toca(s, ce + X * x + A(0, y, 0), -n); g.posa('u%d' % i, ovoide(h, (r * 1.35, r, 0.3), base((0, 1, 0), n)), '#a8743c', w=0, res=0.07)
        for i, x in enumerate((-9.0, -5.6, -2.2)): h, nn = toca(s, B @ A(x, 2.6 + 0.5 * i, 0), B @ A(0.10, -0.45, -0.89)); g.posa('t%d' % i, ovoide(h, (0.85, 3.0, 0.42), base(B @ A(0.42, 0.88, 0.1), nn)), '#f6dca8', w=1.0, res=0.1)
        for i, (x, y, r) in enumerate(((8.6, -8.2, 1.05), (10.8, -6.2, 0.75))): g.posa('m%d' % i, rugos(esfera(q(x, y, 3), r), 0.15, 0.6, i), '#e8c486', w=0.9, res=0.08)
    elif v == 'didal':        # un didal de plata tot picat, i l'agulla enfilada que l'acompanya
        a, b = q(-10.6, 10.4, -3), q(9.6, -11.0, -3); d = (b - a) / np.linalg.norm(b - a); g.posa('ag', con(a, b, 0.85, 0.12), AC3, w=1.3, res=0.1, brill=0.9); g.posa('ul', ovoide(a + d * 1.8 + q(0, 0, 0.7), (0.32, 1.3, 0.4), base(d, B @ A(0, 0, 1))), '#1b1518', w=0, pla=1, res=0.06)
        g.posa('fi', tubm(corba(np.array([a + d * 1.8 + q(0, 0, 1.0), q(-12.0, 5.4, 1), q(-9.2, 1.4, 2), q(-11.2, -3.0, 3), q(-8.6, -7.6, 4), q(-11.4, -11.0, 4)]), pas=9), 0.5, 8), VE, w=0.9, pell=taques('#d8404a', VE2, 1.4, 0.3, 3))
        T = rot((0, 0, 1), -10) @ rot((1, 0, 0), 8); c = A(0.8, -0.6, 1.4); s = torn([(0, -8.6), (7.3, -8.6), (8.0, -7.9), (7.9, -6.9), (7.0, -6.2), (6.5, -5.4), (5.5, 4.4), (4.3, 7.4), (2.2, 8.8), (0, 9.2)], c, T); R = np.random.default_rng(3); F = []
        for j, y in enumerate(np.linspace(-1.8, 6.6, 6)):
            r = np.interp(y, [-5.4, 4.4, 7.4], [6.5, 5.5, 4.3])
            for k in range(-4, 5): t = (k + 0.5 * (j % 2)) * 1.62 / r; F.append(esfera(c + T @ A(np.sin(t) * (r + 0.28), y, np.cos(t) * (r + 0.28)), 0.62))
        g.posa('di', treu(s, *F, k=0.12), AC3, w=1.6, res=0.12, brill=0.9, pell=metall('#d9dfe8', AC2, 4)); g.posa('vo', anella(c + T @ A(0, -4.4, 0), 6.45, 0.42, T @ A(0, 1, 0.001)), OR, w=0.9, brill=0.7)
    elif v == 'lupa':         # una lupa amb el cèrcol de llautó: el vidre, una mica bombat, té la llum enganxada
        T = gir(-42); c = q(3.0, 3.4); f = lambda x, y, z=0.0: c + T @ A(x, y, z)
        g.posa('vi', ovoide(c, (6.9, 6.9, 1.6), B), '#a9dcea', w=0.8, res=0.14, brill=1.0, emet=0.22, pell=lambda V, N: (lambda o, y: o + (hexa('#5fa6c4') - o) * st(-1.0, 6.0, -y)[:, None] * 0.8)(taques('#c4ecf6', '#8cc8dc', 3.4, 0.3, 4)(V, N), (V - c) @ B[:, 1]))
        g.posa('ce', anella(c, 7.4, 1.35, B @ A(0, 0, 1)), OR, w=1.55, brill=0.8, pell=metall(OR, OR2))
        g.posa('lx', tubm(np.array([c + B @ A(5.1 * np.cos(t), 5.1 * np.sin(t), 1.8) for t in np.radians(np.linspace(108, 176, 12))]), 0.72 * np.sin(np.linspace(0.15, np.pi - 0.15, 12)) + 0.1, 8), '#ffffff', w=0, emet=1, ombra=0); g.posa('ly', esfera(c + B @ A(-1.9, 4.6, 1.9), 0.62), '#ffffff', w=0, emet=1, res=0.07)
        g.posa('co', con(f(0, -8.0), f(0, -10.8), 1.5, 1.7), OR, w=1.3, res=0.11, brill=0.7, pell=metall(OR, OR2)); g.posa('ma', torn([(0, -18.6), (1.6, -18.4), (2.5, -16.8), (2.1, -13.6), (1.9, -10.6), (0, -10.6)], c, T), FU, w=1.5, res=0.12, brill=0.2, pell=fusta(4, '#96603c', FU2, (1.4, 1.4, 0.8)))
    elif v == 'dau':          # un dau d'os, amb les arestes gastades: surt el sis
        g = fig(gir=0, cap=0); R = rot((1, 0, 0), 30) @ rot((0, 1, 0), 40); h = 7.3; c = A(0, 0.2, 0); s = comu(caixa(c, (h, h, h), 1.0, R), esfera(c, h * 1.52), 0.5); g.posa('d', rugos(s, 0.05, 1.0, 3), '#e9dfc8', w=1.7, res=0.15, brill=0.35, pell=taques('#efe6d0', '#b9a586', 3.2, 0.32, 4))
        def cares_(n, u, w, P, r=1.22):
            for i, (a, b) in enumerate(P): g.posa('p%s%d' % (n, i), ovoide(c + R @ (A(*n_[n]) * (h + 0.05) + A(*u) * a * 3.5 + A(*w) * b * 3.5), (r, r, 0.42), R @ base(w, n_[n])), '#2a1c20', w=0, res=0.08, brill=0.4)
        n_ = {'d': (0, 1, 0), 'f': (0, 0, 1), 'l': (-1, 0, 0)}
        cares_('d', (1, 0, 0), (0, 0, 1), [(-1, -1.15), (-1, 0), (-1, 1.15), (1, -1.15), (1, 0), (1, 1.15)]); cares_('f', (1, 0, 0), (0, 1, 0), [(-1, 1), (0, 0), (1, -1)]); cares_('l', (0, 0, 1), (0, 1, 0), [(-1, 1), (1, -1)])
        clivellar(g, s, [(-3.2, -2.2), (-2.4, -4.0), (-3.0, -5.6)], 0.4)
    elif v == 'candela':      # un cap d'espelma a la palmatòria, amb la cera que ha anat baixant
        g = fig(gir=-16, cap=16); g.posa('pl', torn([(0, -10.6), (7.6, -10.6), (9.6, -9.4), (10.2, -8.0), (9.4, -7.6), (7.6, -8.8), (0, -9.0)], (-0.8, 0, 0)), OR, w=1.55, res=0.15, brill=0.7, pell=metall(OR, OR2)); g.posa('an', anella(A(9.8, -6.8, 2.2), 2.4, 0.72, (0.3, 0.1, 1)), OR, w=1.3, brill=0.7, pell=metall(OR, OR2))
        cera = [torn([(0, -9.0), (4.9, -9.0), (4.7, 0.6), (4.2, 1.4), (2.4, 0.4), (0, 0.2)], (-0.8, 0, 0))]
        for a, y0, y1, r in ((0.2, 1.0, -5.0, 0.95), (-0.75, 0.8, -7.6, 1.15), (0.95, 0.9, -3.0, 0.9), (1.7, 0.7, -6.4, 1.0), (-1.6, 0.8, -4.0, 0.9)): e = A(np.sin(a), 0, np.cos(a)) * 4.5 + A(-0.8, 0, 0); cera += [con(e + A(0, y0, 0), e * A(1.04, 1, 1.04) + A(0, y1, 0), r * 0.75, r), esfera(e * A(1.05, 1, 1.05) + A(0, y1 - 0.2, 0), r * 1.12)]
        cera += [ovoide((-0.8 + 3.2, -8.8, 4.2), (2.6, 0.8, 1.7)), ovoide((-4.8, -8.8, 3.0), (2.2, 0.7, 1.5))]
        g.posa('ce', U(*cera, k=0.7), '#f2e4c4', w=1.55, res=0.13, brill=0.4, emet=0.1, pell=taques('#f7ecd2', '#cdb68c', 3.0, 0.3, 4)); g.posa('bl', con((-0.8, 0.2, 0), (-0.6, 2.6, 0), 0.42, 0.34), '#2c1a16', w=0.6, res=0.07)
        flama3(g, 'f', A(-0.6, 1.8, 0.4), 11.4, k=0.98, inc=0.08); g.glow(A(-0.6, 6.4, 3), 10.5, '#ffb04a', 0.5); g.fanal(A(-0.6, 5, 5), '#ffb04a', 0.8, 9)
    elif v == 'salabret':     # un salabret d'anar a caçar cuques de llum, amb la bossa plena d'una sola, que fa claror
        e1, e2 = q(-9.0, 2.4, 1.0), q(3.6, 6.4, -1.0); c = (e1 + e2) / 2; X = (e2 - e1) / 2; r = np.linalg.norm(X); X = X / r; Y = B @ A(-0.12, 0.40, 0.91); Y = Y - X * (X @ Y); Y = Y / np.linalg.norm(Y); boca = lambda t: X * r * np.cos(t) + Y * 5.6 * np.sin(t); fons = q(-3.4, -11.6, 0.6) - c
        baixa = lambda t, u: c + boca(t) * np.cos(u * np.pi / 2) ** 0.62 + fons * u
        a = e2 + X * 0.6; z = q(12.2, 12.0, -3); d = (z - a) / np.linalg.norm(z - a); g.posa('ma', con(a + d * 1.0, z, 1.35, 1.55), FU, w=1.5, res=0.12, pell=fusta(3, eix=(1.2, 1.2, 0.8))); g.posa('vi', con(a - d * 0.4, a + d * 2.4, 1.75, 1.75), OR, w=1.25, res=0.11, brill=0.7, pell=metall(OR, OR2))
        p = c + fons * 0.60 + q(0.4, 0, 1.0); g.posa('cu', ovoide(p, (2.3, 2.9, 2.0), gir(16)), '#a6ffdc', w=0, res=0.1, emet=1); g.glow(p + q(0, 0, 2), 9.5, '#6ff0c0', 0.75)
        for i, t in enumerate(np.linspace(0, 2 * np.pi, 13)[:-1]): g.posa('x%d' % i, tubm(np.array([baixa(t, u) for u in np.linspace(0, 0.98, 12)]), 0.30, 6), '#e6dabc', w=0.5, res=0.08)
        for i, u in enumerate((0.22, 0.42, 0.62, 0.80)): g.posa('y%d' % i, tubm(np.array([baixa(t, u) for t in np.linspace(0, 2 * np.pi, 33)]), 0.28, 6), '#e6dabc', w=0.5, res=0.08)
        g.posa('ce', tubm(np.array([c + boca(t) for t in np.linspace(0, 2 * np.pi, 41)]), 1.0, 9), AC, w=1.55, brill=0.7, pell=metall())
    elif v == 'foradada':     # una moneda vella amb el forat quadrat, lligada amb un fil vermell; ja té verdet
        R = rot((0, 1, 0), 18) @ rot((1, 0, 0), 82) @ rot((0, 1, 0), 10); c = A(-0.4, -1.6, 0); P = lambda x, z, y=1.6: c + R @ A(x, y, z)
        s = torn([(0, -1.6), (9.2, -1.6), (9.8, -1.0), (9.8, 1.0), (9.2, 1.6), (7.9, 1.6), (7.5, 0.9), (4.4, 0.9), (4.1, 1.5), (0, 1.5)], c, R); verd = lambda V, N: (lambda o, m: o + (hexa('#5f9a80') - o) * m)(taques(BRONZE, BRONZE2, 2.6, 0.3, 4)(V, N), 0.8 * st(0.28, 0.44, soroll3(V / 2.6, 9))[:, None])
        g.posa('mo', treu(s, caixa(c, (2.5, 5, 2.5), 0.2, R), k=0.2), BRONZE, w=1.65, res=0.13, brill=0.6, pell=verd)
        for i, a in enumerate((45, 135, 225, 315)): t = np.radians(a); u = lambda r, d: P(r * np.cos(t + d), r * np.sin(t + d), 1.0); g.raya([u(5.0, -0.12), u(6.9, -0.16)], 0.62, marge=0.9); g.raya([u(5.0, 0.12), u(6.9, 0.2)], 0.62, marge=0.9); g.raya([u(5.9, -0.22), u(5.9, 0.24)], 0.62, marge=0.9)
        fil = [P(0.4, -1.6, 0.4), P(1.6, -5.4, 2.4), P(3.0, -9.8, 2.0), q(5.2, 11.4, 2), q(8.4, 12.2, 2), q(9.6, 9.0, 2), q(6.6, 8.2, 3), q(5.0, 11.0, 3)]
        corda(g, 'fi', corba(np.array(fil), pas=9), 0.78, '#d8404a', volta=0.9, w=0.8); corda(g, 'fj', corba(np.array([q(6.2, 9.6, 3), q(9.6, 5.6, 3), q(9.0, 2.0, 3), q(11.2, -1.4, 3)]), pas=9), 0.66, '#d8404a', volta=0.9, w=0.75)
    elif v == 'ullal':        # un ullal gros penjat d'un cordó, amb la virolla de plata
        P = corba(np.array([q(1.6, 5.6, 0), q(3.4, 1.0, 1.0), q(2.4, -4.6, 1.4), q(-1.6, -9.0, 1.0), q(-6.6, -11.8, 0.2)]), pas=10); m = len(P); t = np.linspace(0, 1, m); W = 4.3 * (1 - t ** 1.7) + 0.12
        def pell(V, N): j = np.linalg.norm(V[:, None] - P[None], axis=2).argmin(1); o = taques('#f4ead0', '#cbb083', 2.6, 0.3, 4)(V, N); return o + (hexa('#a5763e') - o) * (0.8 * st(0.34, 0.0, t[j]))[:, None]
        g.posa('ul', tubm(P, W, 16), '#efe3c4', w=1.65, brill=0.8, pell=pell); g.raya([P[j] + B @ A(1.2 - 0.02 * j, 0.6, 3.9 * (1 - t[j])) for j in (6, 12, 18, 24)], 0.5, marge=0.8)
        d = P[0] - P[4]; d = d / np.linalg.norm(d); g.posa('vi', con(P[0] - d * 1.4, P[0] + d * 2.6, 4.75, 4.2), AC, w=1.5, res=0.13, brill=0.8, pell=metall(AC3, AC2, 4)); g.posa('vj', anella(P[0] - d * 0.9, 4.75, 0.6, d), OR, w=1.0, brill=0.7); g.posa('vk', anella(P[0] + d * 2.2, 4.3, 0.55, d), OR, w=1.0, brill=0.7)
        a = P[0] + d * 4.6; g.posa('an', anella(a, 1.5, 0.55, B @ A(0.5, 0, 1)), AC, w=1.1, brill=0.8); g.posa('c1', tubm(corba(np.array([a, q(-3.4, 11.4, -1), q(-8.4, 10.0, -1), q(-11.4, 5.4, -1), q(-10.4, 1.6, -1)]), pas=9), 0.72, 8), CUIR, w=1.1, pell=taques(CUIR, CUIR2, 1.6, 0.3, 3)); g.posa('c2', tubm(corba(np.array([a, q(5.4, 12.2, -1), q(9.6, 9.8, -1), q(11.4, 5.0, -1)]), pas=9), 0.72, 8), CUIR, w=1.1, pell=taques(CUIR, CUIR2, 1.6, 0.3, 5))
    elif v == 'morter':       # un morter de pedra amb la mà a dins: el que s'hi mol ja fa llum de dos colors
        g = fig(gir=-14, cap=20); c = A(-0.8, 0, 0); pel = taques('#9d99a8', PE2, 2.4, 0.26, 3)
        b = torn([(0, -11.0), (5.6, -11.0), (6.2, -10.0), (4.4, -8.6), (4.6, -7.4), (7.8, -4.6), (9.3, 0.4), (9.5, 2.6), (8.6, 3.2), (7.9, 2.6), (6.8, -1.6), (0, -4.6)], c); g.posa('mo', rugos(b, 0.12, 1.4, 4), PE, w=1.65, res=0.15, pell=pel); g.posa('an', anella(c + A(0, -1.2, 0), 9.15, 0.5, (0, 1, 0.001)), '#77727f', w=0.8)
        g.posa('po', rugos(ovoide(c + A(0, -0.2, 0), (7.4, 2.4, 7.4)), 0.2, 1.0, 6), '#ff9a3a', w=0.9, res=0.13, emet=0.75, pell=lambda V, N: (lambda t: hexa('#ff9a3a') + (hexa('#9f7bff') - hexa('#ff9a3a')) * t)(st(-1.6, 1.6, (V[:, 0] - c[0]) + 1.6 * soroll3(V * 0.5, 5))[:, None]))
        a, z = A(1.0, 0.0, 1.0), A(9.0, 11.6, -2.6); d = (z - a) / np.linalg.norm(z - a); g.posa('ma', U(con(a, z, 1.5, 1.15), ovoide(a + d * 1.4, (2.3, 2.9, 2.3), base(d)), esfera(z, 1.75), k=1.0), BO, w=1.5, res=0.13, brill=0.3, pell=taques(BO, BO2, 2.4, 0.3, 4))
        for i, (x, y, r, k) in enumerate(((-6.4, 7.4, 1.05, '#ffb04a'), (-3.4, 10.6, 0.8, '#ff8a3a'), (0.6, 7.6, 0.8, '#b89aff'), (3.0, 11.8, 0.7, '#b89aff'))): g.posa('g%d' % i, esfera(q(x, y, 3), r), k, w=0.8, emet=1, res=0.08)
        g.glow(c + A(-3, 2.4, 3), 7.5, '#ff9a3a', 0.45); g.glow(c + A(4, 2.4, 3), 7.5, '#9f7bff', 0.45); clivellar(g, b, [(-4.6, -3.2), (-3.4, -5.4), (-4.4, -7.2)], 0.5)
    return g


NOMS = {'ic_tr_' + m: m for m in ('llima', 'pendol', 'espero', 'pa', 'didal', 'lupa', 'dau', 'candela', 'salabret', 'foradada', 'ullal', 'morter')}
if __name__ == '__main__':
    import sys
    D = {m: k for k, m in NOMS.items()}
    for m in sys.argv[1:] or D: fes(m).fes(D[m])
