# Icones (5): les fusions. Són les relíquies més fortes: totes porten darrere el mateix cèrcol d'or.
from peces import *
from fig_icones import *
import fig_icones as I
from fig_icones2 import clivellar, xispes, ona
from fig_icones3 import cutxilla, caputxa

def cercol(g, r=11.7):
    """El cèrcol d'or que diu que això és una fusió: de cara, darrere de tot."""
    B = g.R.T; g.posa('zz', anella(B @ A(0, 0, -11.0), r, 0.85, B @ A(0, 0, 1)), OR, w=1.35, brill=0.7, pell=metall('#eab54c', '#9c6a28', 4)); [g.posa('zg%d' % i, gemma(B @ A(np.cos(a) * r, np.sin(a) * r, -10.2) - B @ A(np.cos(a), np.sin(a), 0) * 1.6, B @ A(np.cos(a), np.sin(a), 0), 3.2, 1.25, 4, i, punta=0.5), '#ffe9a8', w=0.9, brill=0.8, emet=0.15) for i, a in enumerate(np.radians((45, 135, 225, 315)))]
    g.glow(B @ A(0, 0, -10), 13, '#ffc65a', 0.10)

def fes(v):
    g = fig()
    if v == 'cercol': g = fig(cap=0)  # tot sol: art/icones.py hi posa al davant les eines dels atacs
    if v == 'constellacio':
        B = g.R.T; P = [(-7.0, 5.6), (6.4, 6.8), (7.4, -5.4), (-5.4, -7.2)]; q = lambda x, y, z=0: B @ A(x, y, z); [g.posa('l%d' % i, con(q(*P[i], 0), q(*P[(i + 1) % 4], 0), 0.42, 0.42), '#c3a8ff', w=0.8, emet=1, res=0.1) for i in range(4)]; [g.posa('k%d' % i, con(q(0, 0, 1), q(*P[i], 0), 0.34, 0.34), '#c3a8ff', w=0.7, emet=1, res=0.1) for i in range(4)]
        g.posa('s', placa(estel(4, 7.6, 2.1), 1.7, q(0, 0, 3.4), B @ rot((0, 0, 1), 8), r=0.05, bisell=0.9), '#f4fbff', w=1.4, res=0.11, brill=0.5, emet=0.3, pell=taques('#ffffff', '#a8dcee', 2.4, 0.3, 4)); g.glow(q(0, 0, 4), 9, CY, 0.5)
        for i, r_ in enumerate((3.1, 2.7, 3.2, 2.6)): g.posa('o%d' % i, esfera(q(*P[i], 1.4), r_), '#4fcfec', w=1.4, res=0.13, brill=1.0, emet=0.3, pell=taques('#7fe6f8', '#2a86b0', 2.0, 0.3, i)); g.glow(q(*P[i], 2), r_ * 1.9, CY, 0.4)
    elif v == 'perpetu':
        g = fig(cap=16); p = [(0, -8.6), (0.6, -7.8), (1.2, -6.0), (3.4, -3.8), (6.0, -0.4), (6.6, 1.2), (5.8, 2.6), (2.4, 3.6), (1.2, 4.2), (1.0, 7.6), (0, 8.4)]; T = rot((0, 0, 1), -10)
        g.posa('b', torn(p, (0, 0, 0), T), '#b03a3a', w=1.5, res=0.13, brill=0.7, pell=lambda V, N: (lambda y: np.where(((y > 0.2) & (y < 1.7))[:, None], hexa(OR), np.where((y < -5.6)[:, None], hexa(AC3), np.where((y > 3.4)[:, None], hexa(OR), taques('#c4483e', '#74262c', 2.2, 0.28, 4)(V, N)))))((V @ T)[:, 1]))
        g.posa('a1', anella((0, -0.4, 0), 9.4, 0.8, T @ A(0.10, 1, 0.22)), AC3, w=1.2, brill=0.8, pell=metall(AC3, AC2)); g.posa('a2', anella((0, -0.4, 0), 9.4, 0.8, T @ A(0.86, 0.10, -0.62)), '#f2cf8a', w=1.2, brill=0.8, pell=metall('#ffe6b0', '#c08a42'))
        for i, (a0, a1) in enumerate(((198, 236), (18, 56))): ona(g, 'o%d' % i, g.R.T @ A(0, 0, 8), 12.2, '#fff0cf', a0, a1, 0.5)
    elif v == 'volca':
        g = fig(cap=20); f = lambda a, r, y: 1 + 0.07 * np.sin(5 * a + 0.6) + 0.04 * np.sin(11 * a); s = rugos(torn([(0, -10.6), (11.0, -10.6), (9.6, -8.4), (6.0, -2.6), (4.2, 1.8), (3.6, 3.0), (2.6, 2.4), (0, 1.0)], ang=f), 0.14, 1.4, 4); g.posa('m', cares(s, 2.4, 0.4, 5), '#5a4f5c', w=1.5, res=0.17, pell=taques('#675b68', '#332b37', 2.6, 0.3, 4)); flama3(g, 'f', (0, 0.6, 0), 11.0, ('#d8321e', '#ff7a2a', '#ffd86a'), k=0.86, inc=0.08)
        for i, L in enumerate(([(0.6, 2.4), (1.6, -0.8), (0.4, -4.0), (2.4, -7.4), (2.2, -8.8)], [(-2.0, 2.2), (-3.0, -1.4), (-5.2, -4.6), (-5.0, -8.6)], [(2.4, -7.0), (4.6, -8.6)])): D = [toca(s, (x, y, 0), (0, 0, -1)) for x, y in corba(np.array(L), pas=6)]; g.posa('l%d' % i, tubm(np.array([a + n * 0.1 for a, n in D]), np.linspace(1.15, 0.75, len(D)), 8), '#ff8a2a', w=0.9, emet=0.8, ombra=0)
        for i, (x, y, r_) in enumerate(((-7.4, 7.4, 1.5), (7.2, 8.6, 1.2), (8.6, 3.0, 1.0))): g.posa('q%d' % i, cares(esfera((x, y, 2), r_), 0.9, 0.5, i), '#ff9a3a', w=1.0, emet=0.6, res=0.1)
        g.glow((0, 5, 4), 11, '#ff6a2a', 0.5); g.fanal((0, 4, 5), '#ff7a2a', 1.0, 10)
    elif v == 'puny':
        g = fig(gir=-10, cap=8); puny(g, 'm', (0.0, 3.0, 1.0), (1, 0.04, 0), (0.04, 1, 0.1), '#8d8797', r=0.4, k=4.3, ma=-1, w=1.5); g.posa('br', cares(rugos(torn([(0, -7.8), (4.6, -7.8), (4.9, -4.0), (4.6, -1.0), (0, -1.0)], (0, -1.6, 0.4)), 0.12, 1.4, 4), 2.0, 0.3, 4), '#7d7787', w=1.45, res=0.16, pell=taques(PE, PE2, 2.2, 0.26, 4))
        for i, (x, l, a) in enumerate(((-8.8, 5.4, 26), (-5.4, 3.6, 12), (5.8, 3.8, -14), (9.0, 5.6, -28), (0.4, 2.6, 0))): g.posa('e%d' % i, cares(con((x, -11.0, 2.6), A(x, -11.0, 2.6) + rot((0, 0, 1), a) @ A(0, l, 0.4), 1.9, 0.35), 1.6, 0.4, i), PE2, w=1.2, res=0.12, pell=taques('#726c7d', '#423d4b', 1.8, 0.28, i))
        g.posa('t', cares(rugos(caixa((0, -11.4, 0), (10.6, 0.9, 4.6), 0.4), 0.1, 1.2, 4), 2.2, 0.3, 5), PE2, w=1.3, res=0.16); [g.glow((x, -9.6, 6), 3.6, '#ffc65a', 0.35) for x in (-6.4, 0, 6.6)]
    elif v == 'cuirassa':
        f = lambda a, r, y: 1 + 0.03 * np.cos(2 * a); s = U(ovoide((0, 3.0, 0), (7.6, 5.6, 5.0)), ovoide((0, -3.4, 0), (5.6, 6.0, 4.2)), k=2.4); s = U(s, *[ovoide((3.0 * q, 3.0, 2.6), (3.7, 3.4, 2.9)) for q in (-1, 1)], k=0.8); s = treu(s, con((0, 5.4, 0), (0, 12, 0), 3.2, 5.0), k=0.5); s = comu(s, pla((0, -8.6, 0), (0, -1, 0)), 0.3)
        g.posa('p', s, '#8892a4', w=1.55, res=0.15, brill=0.6, pell=metall('#98a2b4', '#535a6a', 4), rev='#17131f'); g.raya([cara(s, 0.0, y)[0] for y in np.linspace(5.0, -7.6, 16)], 0.7, marge=0.9); [g.raya([cara(s, x * q, y)[0] for x, y in ((0.4, -1.4), (3.0, -1.0), (5.2, -2.2))], 0.6, marge=0.9) for q in (-1, 1)]
        g.posa('ce', aro((0, -8.6, 0), 3.6, 5.8, 1.1), OR, w=1.3, res=0.13, brill=0.5, pell=metall(OR, OR2)); g.posa('co', aro((0, 6.6, 0.2), 2.6, 4.2, 0.9, rot((1, 0, 0), 18)), OR, w=1.2, res=0.13, brill=0.5)
        for q in (-1, 1):
            g.posa('h%d' % q, comu(ovoide((8.4 * q, 4.8, 0), (4.0, 3.9, 4.2)), pla((8.4 * q, 2.6, 0), (0, -1, 0)), 0.4), '#7c8698', w=1.4, res=0.14, brill=0.6, pell=metall('#8c96a8', '#4c5362', 5)); g.posa('hv%d' % q, aro((8.4 * q, 2.7, 0), 3.2, 4.4, 0.7), OR, w=1.1, res=0.12, brill=0.5)
            for i, (d, l) in enumerate((((0.35 * q, 1, 0.2), 5.6), ((0.95 * q, 0.62, 0.3), 5.0), ((-0.25 * q, 0.8, 0.8), 4.2))): d = A(*d); d /= np.linalg.norm(d); o = A(8.4 * q, 4.8, 0) + d * 3.3; g.posa('e%d%d' % (q, i), con(o, o + d * l, 1.25, 0.06), BO, w=1.1, res=0.11, pell=taques(BO, '#a2dc4e', 1.6, 0.3, i))
        p, n = cara(s, 0, 2.8); g.posa('g', gemma(p - n * 0.4, n, 2.2, 1.9, 6, 3, punta=0.7), '#8fd03a', w=1.1, brill=1.0, emet=0.25); g.glow(p + n * 2, 4.4, '#a2dc4e', 0.6)
    elif v == 'batec':
        s = U(ovoide((-1.4, -1.6, 0), (6.6, 6.8, 5.4)), ovoide((2.6, 0.6, 0.6), (5.0, 5.4, 4.6)), con((0.4, -3.0, 0.6), (2.6, -9.2, 0.6), 4.6, 1.2), k=2.0); g.posa('c', s, '#b8323c', w=1.6, res=0.15, brill=0.9, pell=taques('#c73c45', '#7d1d2c', 2.8, 0.28, 4))
        g.posa('ao', tubm(corba([(0.4, 3.0, -0.6), (0.2, 7.0, -0.8), (2.4, 10.2, -0.8), (5.6, 9.0, -0.8), (6.2, 5.0, -1.2)], pas=8), 1.95, 12), '#c94a50', w=1.4, brill=0.7, pell=taques('#d5555a', '#8f2634', 2.0, 0.28, 5)); [g.posa('av%d' % i, tubm(np.array([(x, y, -0.8), (x + dx, y + dy, -0.8)]), 0.95, 10), '#c94a50', w=1.2, brill=0.6) for i, (x, y, dx, dy) in enumerate(((1.4, 9.0, -0.4, 2.5), (3.8, 9.6, 0.5, 2.0)))]
        g.posa('vc', tubm(corba([(-4.0, 2.4, 0.6), (-4.6, 5.6, 0.4), (-4.4, 9.4, 0)], pas=8), 1.7, 12), '#4f6fa8', w=1.35, brill=0.6, pell=taques('#5f80b8', '#33497a', 2.0, 0.28, 6)); g.posa('vp', tubm(corba([(1.4, 3.2, 3.0), (-2.2, 5.4, 3.0), (-7.6, 5.4, 1.6)], pas=8), 1.25, 10), '#4f6fa8', w=1.2, brill=0.6)
        for i, L in enumerate(([(1.6, 3.0), (0.6, 0.0), (1.4, -3.0), (2.4, -6.4)], [(0.6, 0.0), (-2.4, -1.6), (-3.8, -4.4)], [(1.4, -3.0), (4.0, -3.6)])): g.posa('v%d' % i, tubm(np.array([sum(np.array(k) * w for k, w in zip(cara(s, x, y), (1, 0.05))) for x, y in corba(np.array(L), pas=5)]), 0.42, 7), '#ff8a7a' if i else '#ffb09a', w=0.5, emet=0.25)
        for i, (r_, w) in enumerate(((10.4, 0.62), (12.9, 0.5))): [ona(g, 'o%d%d' % (i, k), g.R.T @ A(0, -2.0, 6), r_, '#ff7a72', a, a + 40, w) for k, a in enumerate((160, -20))]
        g.glow((0, -1, 6), 10, '#ff5a5a', 0.34)
    elif v == 'fil':
        q = espasa_(g, 'e', (-4.6, -5.4, 2.0), (0.62, 0.78, 0), L=19.0, amp=2.0, k=1.06, fulla='#dfe9f2', fulla2='#93a9c0', guarda=OR, puny_='#2f3e66'); g.posa('ll', con(q(1.95, 1.6, 0.4), q(1.3, 16.6, 0.4), 0.42, 0.22), '#ff5468', w=0, emet=1, res=0.08); P = q(0.6, 15.4, 1.4); g.posa('x', placa(estel(4, 5.4, 1.0), 0.35, P + A(0, 0, 2), g.R.T @ rot((0, 0, 1), 12), r=0.05), '#ffffff', w=0.8, emet=1, res=0.09); g.glow(P, 6.4, '#ff8a96', 0.5)
        g.posa('gg', gemma(q(0, -0.1, 0.4), (0, 0, 1), 1.9, 1.35, 6, 2, punta=0.6), '#ff4458', w=0.9, brill=0.9, emet=0.4); g.glow(q(0, 6, 2), 8, '#ff5468', 0.14)
    elif v == 'tresor':
        g = fig(cap=20); s = U(ovoide((0, -4.6, 0), (9.6, 6.6, 7.8)), con((0, -0.6, 0), (0, 2.4, 0), 5.8, 5.4), k=2.0); s = comu(s, comu(pla((0, -10.8, 0), (0, -1, 0)), pla((0, 2.2, 0), (0, 1, 0))), 0.4); g.posa('b', s, '#7c4a34', w=1.55, res=0.16, pell=taques('#8f5a3c', '#54301f', 2.4, 0.26, 4)); g.posa('v', torn([(4.9, 1.4), (5.8, 1.8), (6.6, 3.8), (6.1, 4.8), (5.2, 4.2), (4.9, 1.4)], ang=lambda a, r, y: 1 + 0.05 * np.cos(9 * a)), '#8f5a3c', w=1.4, res=0.15, pell=taques('#9d6644', '#5f3824', 2.0, 0.26, 5)); g.posa('n', ovoide((0, 3.0, 0), (5.3, 1.0, 5.3)), '#ffe9a0', w=0, emet=1, res=0.16)
        R = np.random.default_rng(3)
        for i, (x, y, z, a, b, r_) in enumerate(((-3.0, 4.6, 1.2, 30, 62, 2.7), (1.6, 4.4, 2.6, -24, 58, 2.7), (3.6, 5.4, -0.6, -46, 70, 2.5), (-0.6, 7.0, 0.0, 12, 80, 2.7), (-7.4, 7.6, 2, 40, 84, 2.0), (6.8, 10.0, 1, -30, 78, 2.0))): I.disc(g, 'm%d' % i, (x, y, z), rot((0, 1, 0), a) @ rot((1, 0, 0), b), r_, 0.6, dents=0)
        g.posa('g1', gemma((-3.4, 6.6, 1.0), (-0.3, 1, 0.2), 4.4, 1.9, 6, 2, punta=0.45), RO, w=1.1, brill=0.8, emet=0.2); g.posa('g2', gemma((3.0, 6.8, 1.8), (0.4, 1, 0.2), 3.8, 1.7, 6, 5, punta=0.45), CY, w=1.1, brill=0.8, emet=0.2); g.glow((0, 5, 4), 9, '#ffd86a', 0.36); g.fanal((0, 5, 3), '#ffce5a', 0.6, 7); corda(g, 'c', np.array([(5.7 * np.sin(t), 0.6, 5.7 * np.cos(t)) for t in np.linspace(0, 2 * np.pi, 44)]), 0.7, '#d8c08c', w=0.9)
    elif v == 'vendaval':
        B = g.R.T; q = lambda P, z: np.array([B @ A(x, y, z) for x, y in corba(np.array(P), pas=7)]); W = lambda n, w: w * np.sin(np.linspace(0.16, np.pi * 0.86, n)) ** 0.7
        for i, (P, w, c, c2) in enumerate((([(-11.0, 3.0), (-4.0, 4.6), (3.0, 3.4), (7.8, 5.6), (7.0, 9.4), (3.4, 9.2), (3.4, 6.6), (5.0, 6.2)], 1.75, '#ffd68e', '#f08a2e'), ([(-9.4, -1.6), (-2.0, -0.6), (5.0, -2.0), (10.2, -0.2), (10.4, 3.0), (7.8, 3.2), (7.6, 1.2)], 1.6, '#ff9a4a', '#c44a1c'), ([(-10.6, -6.4), (-4.4, -4.6), (1.4, -6.2), (5.4, -5.4), (6.4, -8.6), (3.6, -10.4), (1.4, -8.8), (2.8, -7.6)], 1.6, '#ffb866', '#dd661e'))): C = q(P, 1.4 * i); g.posa('v%d' % i, tubm(C, W(len(C), w), 11), c, w=1.45, emet=0.06, pell=taques(c, c2, 3.0, 0.4, i + 3, 0.2, (0.5, 2, 1)))
        for i, (x, y, a, c) in enumerate(((-6.4, 8.0, 30, '#ffcf5a'), (-7.0, -9.4, -20, '#ff8a3a'), (9.0, -5.6, 60, '#ffcf5a'))): o = B @ A(x, y, 5); d = B @ A(np.cos(np.radians(a)), np.sin(np.radians(a)), 0.2); fulla(g, 'f%d' % i, [o - d * 2.2, o + B @ A(0, 0.5, 0.4), o + d * 2.2], 1.35, c, B @ A(-np.sin(np.radians(a)), np.cos(np.radians(a)), 0), rev='#a3341a', w=1.0)
        g.glow((0, 0, 4), 10, '#ff8a3a', 0.35)
    elif v == 'pluja':
        B = g.R.T
        for i, (x, y, k, c, c2) in enumerate(((3.4, -4.4, 1.0, '#8fd8ff', '#3f8fd8'), (-5.2, -1.4, 0.66, '#8fd8ff', '#3f8fd8'), (6.6, 5.6, 0.56, '#8fd8ff', '#3f8fd8'))):
            o = B @ A(x, y, 2 + i); d = B @ A(-0.58, 0.81, 0); X = B @ A(0.81, 0.58, 0); L = 13.0 * k if i == 0 else 11.0 * k + 1.5; a = np.linspace(0, 1, 14)
            for j, (w, cc, ll) in enumerate(((3.9, c2, 1.0), (2.3, '#e2f7ff', 0.74))): P = [((1 - t) ** 0.8 * w * k, t * L * ll) for t in a] + [(-(1 - t) ** 0.8 * w * k, t * L * ll) for t in a[::-1][1:]]; g.posa('t%d%d' % (i, j), placa(P, 0.25, o - B @ A(0, 0, 0.9 - 0.3 * j), np.stack([X, d, B @ A(0, 0, 1)], 1), r=0.04), cc, w=1.0 if j == 0 else 0, emet=0.95, res=0.1, ombra=0)
            g.posa('s%d' % i, placa(np.array(estel(5, 5.8, 2.6)) * k, 1.5 * k, o, B @ rot((0, 0, 1), 14 + 9 * i), r=0.08, bisell=0.8), '#a9e4ff', w=1.4 if i == 0 else 1.2, res=0.11, brill=0.7, emet=0.12, pell=metall('#c9f0ff', '#4a9cdc', 4)); g.glow(o, 7.0 * k + 1, '#8fdcff', 0.5)
    elif v == 'carnisser':
        cutxilla(g, 'a', (4.0, -3.0, -1.4), (-0.64, 0.77, 0), 0.84, mir=-1); cutxilla(g, 'b', (-4.0, -3.0, 1.6), (0.64, 0.77, 0), 0.84)
        for i, (x, y, r_) in enumerate(((-0.4, -7.4, 1.25), (0.6, -10.4, 0.9), (0.2, 10.6, 0.8))): g.posa('g%d' % i, U(esfera((x, y, 3), r_), con((x, y, 3), (x + 0.2, y + r_ * 2.2, 3), r_ * 0.7, 0.1), k=0.4), '#b3202e', w=0.9, res=0.09, brill=0.9)
        g.glow((0, 3, 6), 9, '#ff3a3a', 0.12)
    elif v == 'ombra':
        B = g.R.T; a = np.linspace(np.radians(62), np.radians(298), 30); P = [(10.2 * np.cos(t), 10.2 * np.sin(t)) for t in a] + [(4.4 + 7.9 * np.cos(t), 8.9 * np.sin(t)) for t in np.linspace(np.radians(270), np.radians(90), 30)]
        g.posa('ll', placa(np.array(P), 0.8, B @ A(-0.6, 0.6, -8.4), B, r=0.1, bisell=0.4), '#b8fff0', w=1.3, res=0.13, emet=0.3, pell=taques('#d2fff4', '#54c4b2', 2.4, 0.3, 4)); caputxa(g, '#1d1a2a', ('#26223a', '#0f0d17'), '#ffffff', True, (1.2, 0.8, 0))
        for q in (-1, 1): espasa_(g, 'd%d' % q, (1.2 + 5.4 * q, -5.8, 8.0 + q), (0.52 * q, 0.85, 0.1), L=9.6, amp=1.3, k=0.86, fulla='#b8fff0', fulla2='#38a897', guarda='#5c566a', puny_='#2b2440')
        g.glow((1, 3, 5), 10, '#35d6bd', 0.3)
    cercol(g); return g

NOMS = {'ic_constellacio': 'constellacio', 'ic_perpetu': 'perpetu', 'ic_volca': 'volca', 'ic_puny': 'puny', 'ic_cuirassa': 'cuirassa', 'ic_batec': 'batec', 'ic_fil': 'fil', 'ic_tresor': 'tresor', 'ic_vendaval': 'vendaval', 'ic_pluja': 'pluja', 'ic_carnisser': 'carnisser', 'ic_ombra': 'ombra', 'ic_cercol': 'cercol'}
