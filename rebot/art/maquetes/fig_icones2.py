# Icones (2): les relíquies. Cada una és un objecte que algú ha fet servir: tacat, gastat i amb una sola cosa que mana.
from peces import *
from fig_icones import *
import fig_icones as I

def barril(g, k=1.0, c=(0, 0, 0)):
    p = [(0, -9.6), (6.4, -9.6), (7.9, -4.6), (8.3, 0), (7.9, 4.6), (6.4, 9.6), (5.7, 9.6), (5.7, 8.7), (0, 8.7)]; c = A(*c)
    g.posa('b', torn([(r * k, y * k) for r, y in p], c, ang=lambda a, r, y: 1 - 0.022 * (np.abs(np.sin(6 * a)) < 0.16)), FU, w=1.5, res=0.15, pell=fusta(4, eix=(0.7, 3.4, 0.7)))
    for i, (y, r) in enumerate(((-6.4, 7.6), (6.4, 7.6), (0.0, 8.5))[:2]): g.posa('h%d' % i, aro(c + A(0, y * k, 0), (r - 0.8) * k, (r + 0.35) * k, 1.0 * k), AC2, w=1.2, res=0.14, brill=0.4, pell=metall(AC2, '#3f444f'))
def xispes(g, L, col='#ffcf6a', z=6):
    for i, (x, y, dx, dy, r) in enumerate(L): g.posa('xi%d' % i, con((x, y, z), (x + dx, y + dy, z), r, 0.08), col, w=0.8, emet=1, res=0.08)
def ona(g, nom, c, r, col, a0, a1, gr=0.6, esc=1.0):
    """Arc que diu soroll o cop, de cara."""
    B = g.R.T; g.posa(nom, tubm(np.array([A(*c) + B @ A(np.cos(t) * r, np.sin(t) * r * esc, 0) for t in np.linspace(np.radians(a0), np.radians(a1), 24)]), gr * np.sin(np.linspace(0.25, np.pi - 0.25, 24)) ** 0.6, 8), col, w=1.0, emet=0.7)

def fes(v):
    g = fig()
    if v == 'pedra':
        T = rot((0, 0, 1), -14) @ rot((1, 0, 0), 22); g.posa('p', cares(rugos(caixa((-0.6, -5.4, 0), (10.4, 3.6, 4.8), 0.6, T), 0.12, 1.2, 4), 2.6, 0.22, 5, bloc=True), PE, w=1.5, res=0.16, pell=taques(PE, PE2, 2.4, 0.3, 4)); q = espasa_(g, 'd', (-6.4, -1.4, 6.4), (0.80, 0.60, 0.05), (0.1, 0.1, 1), L=15.5, amp=2.0, k=1.0)
        xispes(g, [(8.0, 1.0, 3.6, 2.0, 0.55), (8.6, -1.6, 3.4, -0.4, 0.5), (6.4, 3.6, 1.2, 3.8, 0.5)], z=7)
    elif v == 'oli':
        p = [(0, -10.6), (4.4, -10.4), (7.4, -8.0), (8.4, -4.4), (7.2, -0.8), (3.8, 1.8), (2.7, 3.4), (2.6, 6.4), (3.5, 7.0), (3.4, 8.0), (0, 8.0)]
        g.posa('v', torn(p), '#d9912e', w=1.5, res=0.14, brill=1.0, emet=0.08, pell=lambda V, N: np.where((V[:, 1:2] < -1.6 + 0.10 * V[:, :1]), taques('#e39a34', '#a8621c', 3.0, 0.3, 4)(V, N), taques('#c9d6cf', '#8fa39d', 2.0, 0.3, 5)(V, N))); g.posa('t', torn([(0, 7.0), (2.3, 7.0), (2.7, 10.8), (0, 11.2)]), '#a87c52', w=1.2, res=0.13, pell=fusta(3, '#b58a5c', '#7a5636', (1, 1, 1)))
        corda(g, 'c', np.array([(3.0 * np.sin(t), 4.4 + 0.10 * t, 3.0 * np.cos(t)) for t in np.linspace(0, 4 * np.pi, 60)]), 0.55, '#cdb78c', w=0.8); g.glow((0, -5, 6), 9, '#ffb04a', 0.34)
    elif v == 'molla':
        g = fig(cap=16); t = np.linspace(0, 1, 170); a = t * 4.6 * 2 * np.pi; r = 7.6 - 1.4 * np.abs(t - 0.5); P = np.stack([np.sin(a) * r, -9.6 + 19.2 * t, np.cos(a) * r], 1); g.posa('m', tubm(P, 1.45, 11), AC, w=1.3, brill=0.7, pell=taques('#a9b1bf', '#9a5b3c', 1.7, 0.18, 4, 0.1))
    elif v == 'cor':
        s = cor(); s = treu(s, cares(esfera((8.8, 6.6, 4.6), 3.4), 1.4, 1.0, 3)); g.posa('c', s, '#a5dbe8', w=1.6, res=0.14, brill=1.0, emet=0.10, pell=taques('#b4e4ee', '#7cb6cc', 3.0, 0.3, 4)); clivellar(g, s, [(5.6, 5.4), (3.2, 3.4), (4.0, 0.8), (1.0, -1.6), (1.4, -5.0)], 0.7); clivellar(g, s, [(3.2, 3.4), (-0.6, 3.6), (-2.4, 2.0)], 0.5); clivellar(g, s, [(1.0, -1.6), (-2.4, -2.6)], 0.5); g.glow((0, 0, 6), 9, '#bdf2ff', 0.25)
    elif v == 'bossa':
        s = U(ovoide((0, -3.6, 0), (9.6, 7.6, 7.8)), con((0, 1.0, 0), (0, 5.0, 0), 5.0, 2.7), k=2.6); g.posa('b', comu(s, pla((0, -10.6, 0), (0, -1, 0)), 0.4), CU, w=1.5, res=0.16, pell=taques('#8f5a3c', '#54301f', 2.4, 0.26, 4)); n = 60; a = np.linspace(0, 2 * np.pi, n + 1)
        G = np.stack([np.stack([A(np.sin(t) * R, y, np.cos(t) * R) for y, R in ((4.6, 2.8), (6.2, 3.4 + 0.5 * np.cos(7 * t)), (8.2, 4.8 + 1.0 * np.cos(7 * t)), (9.8 + 0.7 * np.cos(7 * t), 5.8 + 1.3 * np.cos(7 * t)))]) for t in a[::-1]]); g.posa('v', graella(G), CU, w=1.4, rev='#2c1710'); corda(g, 'c', np.array([(3.6 * np.sin(t), 4.8, 3.6 * np.cos(t)) for t in np.linspace(0, 2 * np.pi, 40)]), 0.75, '#d8c08c', w=0.9)
        for i, (x, z, R) in enumerate(((7.6, 7.0, rot((0, 1, 0), 20) @ rot((1, 0, 0), 62)), (2.8, 9.2, rot((0, 0, 1), 8)), (10.0, 4.4, rot((0, 0, 1), -10)))): I.disc(g, 'm%d' % i, (x, -9.0 + (2.0 if i == 0 else 0), z), R, 3.4, 0.7, dents=0)
        for L in ([(-5.6, 1.0), (-7.0, -2.6), (-6.8, -6.0)], [(3.0, 1.4), (5.0, -1.2)], [(-1.6, 1.8), (-2.4, -1.0)]): clivellar(g, s, L, 0.5)
    elif v == 'mussol':
        g.posa('a', aro((0, 1.6, 0), 7.0, 9.4, 1.5, rot((1, 0, 0), 90)), OR, w=1.5, res=0.15, brill=0.6, pell=metall(OR, OR2)); c = A(0, 1.6, -1.2)
        def iris(V, N): r = np.hypot(V[:, 0] - 0.3, V[:, 1] - 1.6)[:, None]; a = np.arctan2(V[:, 0], V[:, 1] - 1.6)[:, None]; return np.where(r < 3.0, hexa(NEG), np.where(r < 5.9, hexa('#ffb02e') + (hexa('#c8641c') - hexa('#ffb02e')) * st(0.2, 0.9, 0.5 + 0.5 * np.sin(a * 22)) * 0.6, hexa('#efe3c6')))
        g.posa('u', ovoide(c, (7.3, 7.3, 5.6)), '#ffb02e', w=1.2, res=0.13, brill=1.0, pell=iris, emet=0.12); g.posa('br', ovoide((2.0, 4.0, 4.3), (1.1, 1.3, 0.4), rot((0, 0, 1), 30)), '#ffffff', w=0, emet=1, res=0.08)
        for i, (x, l, d) in enumerate(((-3.6, 9.0, -0.24), (0.2, 10.6, 0.02), (3.8, 8.6, 0.26))): fulla(g, 'p%d' % i, [(x, -6.6, 1.4), (x + d * l * 0.5, -6.6 - l * 0.5, 2.4), (x + d * l, -6.6 - l * 0.62, 2.0)], 2.1, '#8d6a4c', (1, 0.1, 0.1), rev='#5b4130', w=1.1); g.posa('pb%d' % i, esfera((x, -7.0, 1.6), 0.95), CY if i == 1 else VE, w=0.9, res=0.1, brill=0.7)
        g.posa('n', anella((0, 11.6, 0), 1.5, 0.5, (1, 0, 0.2)), OR, w=0.9, brill=0.5)
    elif v == 'guant':
        g = fig(gir=-10, cap=6); puny(g, 'm', (-0.4, 3.0, 0), (1, 0.06, 0), (0.05, 1, 0.1), AC, r=0.4, k=3.7, ma=-1, w=1.4); [p.update(brill=0.55) for p in g.P]
        g.posa('pu', torn([(0, -11.4), (7.2, -11.4), (7.6, -10.6), (5.9, -7.0), (5.2, -4.6), (0, -4.6)], (0, 0, -0.4)), AC, w=1.5, res=0.15, brill=0.5, pell=metall(AC, AC2)); g.posa('pv', aro((0, -10.8, -0.4), 6.2, 8.0, 0.9), OR, w=1.2, res=0.14, brill=0.5); [reblo(g, 'r%d' % i, A(np.sin(a) * 6.2, -8.0, np.cos(a) * 6.2 - 0.4), A(np.sin(a), 0.4, np.cos(a)), OR3, r=0.8, w=0.7) for i, a in enumerate((-0.9, -0.1, 0.7))]
    elif v == 'botes':
        g = fig(gir=-6, cap=12); fang = lambda s: (lambda V, N: np.where((V[:, 1:2] + 1.2 * soroll3(V * 0.6, s)[:, None]) < -6.4, hexa('#66703e'), taques('#7d5638', '#4c3222', 2.4, 0.26, s)(V, N)))
        for i, (x, y, z, k) in enumerate(((-4.2, 1.6, -5.0, 0.96), (1.4, 0, 2.6, 1.04))):   # de costat, la punta a la dreta
            q = lambda *u: A(x, y, z) + A(*u) * k; s = U(con(q(-2.6, -5.0, 0), q(-3.0, 6.6, 0), 3.5 * k, 4.1 * k), U(con(q(-2.6, -7.0, 0), q(3.6, -7.6, 0.4), 3.4 * k, 2.9 * k), con(q(3.6, -7.6, 0.4), q(6.4, -7.9, 0.5), 2.9 * k, 2.6 * k), k=0.6), k=2.2)
            g.posa('b%d' % i, comu(s, pla(q(0, -10.0, 0), (0, -1, 0)), 0.2), '#7d5638', w=1.5, res=0.16, pell=fang(3 + i)); g.posa('v%d' % i, aro(q(-3.0, 7.8, 0), 3.0 * k, 4.9 * k, 1.9 * k), '#9a6d48', w=1.4, res=0.15, pell=taques('#a5774f', '#6b452c', 2.0, 0.26, 4)); g.posa('d%d' % i, ovoide(q(-3.0, 8.6, 0), (3.2 * k, 0.6, 3.2 * k)), NEG, w=0.5, pla=1, res=0.13)
            g.posa('so%d' % i, comu(U(con(q(-3.4, -10.2, 0), q(6.6, -10.2, 0.4), 3.5 * k, 2.9 * k)), comu(pla(q(0, -9.5, 0), (0, 1, 0)), pla(q(0, -11.2, 0), (0, -1, 0)))), '#3c2a22', w=1.2, res=0.14); g.posa('ta%d' % i, con(q(0.6, -4.2, 3.4), q(3.0, -5.8, 2.8), 0.85 * k, 0.8 * k), CU2, w=0.9, res=0.12); g.posa('h%d' % i, caixa(q(0.4, -4.0, 4.1), (1.3 * k, 1.3 * k, 0.4), 0.25, rot((0, 0, 1), -30)), OR3, w=0.9, brill=0.6, res=0.1)
            for w_ in ([(2.2, -4.9), (3.4, -6.0)], [(-5.6, -1.0), (-3.6, -2.0), (-1.4, -1.6)], [(-5.4, 1.4), (-3.0, 0.4)]): g.raya([toca(s, q(a, b, 0), (0, 0, -1))[0] for a, b in w_], 0.45, marge=0.9)
    elif v == 'fona':
        for q in (-1, 1): C = corba([(0, -2.4, 0), (3.6 * q, 0.8, 0), (6.6 * q, 5.0, 0), (7.4 * q, 10.4, 0)], pas=9); g.posa('b%d' % q, tubm(C, np.linspace(2.0, 1.45, len(C)), 12), FU, w=1.4, pell=fusta(4, eix=(0.8, 2.4, 0.8))); corda(g, 'l%d' % q, np.array([(7.2 * q + 1.7 * np.sin(t), 7.6 + 0.09 * t, 1.7 * np.cos(t)) for t in np.linspace(0, 5 * np.pi, 60)]), 0.45, '#cdb78c', w=0.7); g.posa('g%d' % q, tubm(corba([(7.3 * q, 8.4, 1.4), (5.0 * q, 5.6, 5.0), (2.0 * q, 3.4, 7.6)], pas=8), 0.7, 8), '#c9604c', w=1.0)
        g.posa('m', con((0, -11.4, 0), (0, -2.0, 0), 1.9, 2.15), FU, w=1.45, res=0.14, pell=fusta(6, eix=(0.7, 3, 0.7))); g.posa('c', ovoide((0, 3.0, 7.8), (3.2, 2.0, 1.2)), CU, w=1.1, res=0.13); g.posa('p', cares(esfera((0, 3.6, 8.6), 2.1), 1.2, 0.3, 4), PE, w=1.1, res=0.13); [g.raya([(1.95 * np.sin(a), -9.6 + i * 1.6, 1.95 * np.cos(a)) for a in np.linspace(-1.4, 1.4, 9)], 0.5, marge=0.8) for i in range(4)]
    elif v == 'bena':
        R = rot((0, 1, 0), -34) @ rot((0, 0, 1), 6) @ rot((1, 0, 0), 90); c = A(-2.4, 0.6, 0); cr = taques('#e9dfc8', '#c4b190', 2.4, 0.34, 4); g.posa('r', torn([(1.9, -4.6), (8.0, -4.6), (8.2, -4.2), (8.2, 4.2), (8.0, 4.6), (1.9, 4.6), (1.9, -4.6)], c, R), '#e9dfc8', w=1.5, res=0.15, pell=cr, rev='#8b7a60'); g.posa('f', torn([(0, -4.4), (2.0, -4.4), (2.0, 4.2), (0, 4.2)], c, R), '#3a2d28', w=0.8, res=0.14)
        t = np.linspace(0, 5.6 * np.pi, 150); r = np.linspace(2.6, 7.6, 150); g.raya([c + R @ A(np.sin(a) * q, 4.65, np.cos(a) * q) for a, q in zip(t, r)], 0.45, marge=0.7); X = R @ A(0, 1, 0); P = corba([(-0.4, -7.6, 0), (3.4, -8.6, 1.0), (7.4, -7.4, 2.0), (11.6, -9.6, 3.0)], pas=8); G = np.stack([P + X * k for k in np.linspace(-4.3, 4.3, 9)], 1); g.posa('t', graella(G), '#e9dfc8', w=1.4, rev='#cdbd9e', pell=lambda V, N: np.where((np.hypot(V[:, 0] - 6.6, (V[:, 2] - 1.4) * 0.8)[:, None] + 0.8 * soroll3(V, 5)[:, None]) < 2.9, hexa('#a82a35'), cr(V, N)))
    elif v == 'orbes':
        g = fig(cap=20); g.posa('an', anella((0, -1.4, 0), 9.4, 0.45, (0.12, 1, 0.1)), '#3fa9c4', w=0.9, emet=0.5); g.posa('h', torn([(0, -9.6), (4.9, -9.6), (4.6, -5.0), (3.7, -0.4), (4.2, 2.6), (3.4, 5.6), (1.4, 8.4), (0, 10.4)], suau=False), '#6a6472', w=1.4, res=0.15, pell=taques('#726c7c', '#454050', 2.4, 0.3, 4)); g.posa('n', ovoide((0, 2.8, 2.6), (2.5, 2.7, 1.8)), NEG, w=0.8, res=0.12, pla=1)
        for q in (-1, 1): g.posa('u%d' % q, ovoide((1.0 * q, 3.0, 4.3), (0.62, 0.42, 0.2), rot((0, 0, 1), -14 * q)), CY, w=0, emet=1, res=0.07)
        for i, (a, r_) in enumerate(((0.16, 3.1), (1.42, 3.2), (4.86, 3.4))): p = A(np.sin(a) * 9.4, -1.2, np.cos(a) * 9.4); g.posa('o%d' % i, esfera(p, r_), '#5fe0f6', w=1.4, res=0.13, brill=1.0, emet=0.35); g.glow(p, r_ * 2.0, CY, 0.5)
    elif v == 'espurna':
        P = [(2.6, 12.4), (-6.4, -0.6), (-1.0, -0.6), (-4.2, -12.4), (6.8, 2.4), (1.2, 2.4), (6.6, 12.4)]; g.posa('b', placa(np.array(P) * 0.96, 2.0, (0, 0, 0), rot((0, 0, 1), -4), r=0.1, bisell=0.85), '#a67cff', w=1.6, res=0.12, brill=0.5, emet=0.28); g.glow((0, 0, 4), 12, '#9a72f2', 0.45); xispes(g, [(-8.4, 4.6, -2.8, 1.8, 0.6), (8.6, -4.0, 2.8, -1.8, 0.6), (-8.0, -5.4, -2.2, -1.6, 0.5)], '#ece2ff')
    elif v == 'martell':
        d = A(-0.56, 0.83, 0); d /= np.linalg.norm(d); B = base(d, (0, 0.1, 1)); o = A(-3.6, 5.2, 0); q = lambda *k: o + B @ A(*k); g.posa('m', con(q(0, 2.0, 0), q(0, -18.4, 0), 1.25, 1.35), FU, w=1.4, res=0.14, pell=fusta(4, eix=(0.8, 2.6, 0.8))); g.posa('c', cares(U(caixa(q(0, 0, 0), (6.4, 3.4, 3.4), 0.5, B), caixa(q(-6.6, 0, 0), (1.6, 4.1, 4.1), 0.5, B), caixa(q(6.6, 0, 0), (1.6, 4.1, 4.1), 0.5, B)), 2.0, 0.10, 4, bloc=True), AC, w=1.55, res=0.15, brill=0.45, pell=metall(AC, AC2))
        for i, x in enumerate((-2.6, 2.6)): g.posa('f%d' % i, caixa(q(x, 0, 0), (0.7, 3.75, 3.75), 0.2, B), OR, w=1.0, res=0.12, brill=0.5)
        for i in range(3): g.posa('e%d' % i, caixa(q(0, -15.4 + i * 1.5, 0), (1.6, 0.55, 1.6), 0.3, B), CU2, w=0.8, res=0.12)
        for i, r in enumerate((4.4, 6.8)): ona(g, 'o%d' % i, g.R.T @ A(5.0, 3.6, 5), r, '#fff0cf', -10, 74, 0.62)
    elif v == 'tall':
        espasa_(g, 'e', (-4.8, -4.6, 2), (0.66, 0.75, 0), L=16.0, amp=2.3, k=1.08, guarda=OR, puny_='#5b2f3a'); B = g.R.T; a = np.linspace(np.radians(172), np.radians(48), 30); w = 3.0 * np.sin(np.linspace(0.05, np.pi - 0.05, 30)) ** 0.8; P = [(11.4 * np.cos(t), 11.4 * np.sin(t)) for t in a] + [((11.4 - u) * np.cos(t), (11.4 - u) * np.sin(t)) for t, u in zip(a[::-1], w[::-1])]
        g.posa('t', placa(np.array(P), 0.4, B @ A(-0.4, -1.0, 9), B, r=0.05), '#ff5468', w=1.0, emet=0.9, res=0.1); g.glow(B @ A(-4, 6.4, 9), 7, '#ff5468', 0.35)
    elif v == 'tro':
        g = fig(cap=22); g.posa('t', cares(rugos(ovoide((0, -8.4, 0), (10.2, 3.0, 8.4)), 0.12, 1.4, 4), 2.4, 0.4, 5), PE2, w=1.4, res=0.17, pell=taques('#6c6675', '#46424f', 2.2, 0.3, 4)); s = placa([(-3.4, 9.6), (3.4, 9.6), (3.0, 6.4), (1.9, 5.4), (1.3, -3.6), (0, -8.0), (-1.3, -3.6), (-1.9, 5.4), (-3.0, 6.4)], 2.0, (0, 0, 2.0), r=0.15, bisell=1.1); g.posa('s', s, AC, w=1.5, res=0.13, brill=0.6, pell=metall(AC, AC2))
        g.posa('cap', caixa((0, 9.8, 2.0), (4.4, 1.5, 3.0), 0.4), AC, w=1.4, res=0.14, brill=0.5); g.posa('a1', anella((0, -6.6, 1), 7.4, 0.62, (0, 1, 0)), '#a67cff', w=0.9, emet=0.8); g.posa('a2', anella((0, -7.8, 1), 11.0, 0.5, (0, 1, 0)), '#c3a8ff', w=0.8, emet=0.8); g.glow((0, -6, 4), 11, '#9a72f2', 0.4)
        for i, (x, y, q) in enumerate(((-7.6, 1.4, 1), (7.6, 2.6, -1))): g.posa('l%d' % i, placa(np.array([(0.6, 4.6), (-2.2, 0), (0, 0), (-1.0, -4.6), (2.6, 1.0), (0.4, 1.0), (2.2, 4.6)]) * (q, 1), 0.7, (x, y, 5), rot((0, 0, 1), 14 * q), r=0.05), '#d2bcff', w=1.0, emet=0.8, res=0.1)
    elif v == 'polvora':
        g = fig(gir=-20, cap=16); barril(g, 0.98, (0, -1.6, 0)); C = corba([(0, 6.8, 0), (0.6, 9.4, 1.0), (3.4, 9.8, 2.0), (5.8, 11.4, 2.4)], pas=8); corda(g, 'c', C, 0.75, '#d8c9a4', w=0.8); g.posa('x', placa(estel(6, 3.2, 1.3), 0.4, C[-1] + A(0.3, 0.3, 1), g.R.T, r=0.05), '#ffe7a0', w=0.8, emet=1, res=0.09); g.glow(C[-1], 6.5, '#ff8a2a', 0.6); g.fanal(C[-1] + A(0, 0, 2), '#ff9a3a', 0.8, 7)
        crani(g, 'k', (0, -0.6, 6.0), np.eye(3), 0.66, BO, w=0.7, ull=None, ang=12, dents=4)
    elif v == 'espines':
        f = lambda a, r, y: 1 + 0.10 * np.cos(6 * a) * np.clip((4 - y) / 12, 0, 1); s = torn([(0, -11.0), (8.6, -11.0), (7.6, -4.0), (6.6, 1.6), (4.2, 5.4), (2.6, 6.4), (0, 6.6)], ang=f); g.posa('c', s, '#4a6b34', w=1.5, res=0.16, pell=taques('#557a3a', '#28421f', 2.6, 0.28, 4)); g.posa('k', aro((0, 7.0, 0), 2.6, 4.0, 1.4, rot((1, 0, 0), 12)), '#6f9a4a', w=1.3, res=0.14)
        for i, (x, y, r_) in enumerate(((-3.4, 3.2, 5.2), (3.6, 3.2, 5.2), (-5.2, -1.2, 4.6), (5.4, -1.0, 4.8), (0.2, -0.6, 3.8), (-3.0, -5.6, 4.0), (3.4, -5.4, 4.0), (-6.8, -6.6, 4.4), (7.0, -6.4, 4.4))): p, n = toca(s, (x, y, 0), (0, 0, -1)); n = n + A(0.12 * x, 0.35, 0); n /= np.linalg.norm(n); g.posa('e%d' % i, con(p - n * 0.6, p + n * r_, 1.25, 0.06), BO, w=1.05, res=0.11, pell=taques(BO, '#a2dc4e', 1.6, 0.3, i))
        g.posa('f', ovoide((0, 5.0, 4.4), (1.5, 1.5, 0.8)), OR3, w=1.0, res=0.1, brill=0.8)
    elif v == 'arrencada':
        for i, (x, c, e) in enumerate(((-4.2, AC, 0.0), (4.4, CY, 0.4))): P = np.array([(-4.6, 9.6), (-0.4, 9.6), (5.6, 0), (-0.4, -9.6), (-4.6, -9.6), (1.2, 0)]); g.posa('f%d' % i, placa(P, 2.0, (x, 0, 0.6 * i), r=0.12, bisell=0.8), c, w=1.6, res=0.13, brill=0.6, emet=e, **({'pell': metall(AC, AC2)} if not i else {}))
        g.glow((5.6, 0, 4), 9, CY, 0.36)
    elif v == 'set':
        p = [(0, -10.8), (5.2, -10.8), (5.4, -10.0), (2.0, -8.4), (1.2, -6.6), (1.9, -4.8), (1.2, -3.2), (2.4, -1.8), (6.4, 0.6), (7.6, 4.4), (7.8, 8.6), (6.9, 8.6), (6.6, 5.0), (0, 4.6)]; g = fig(cap=20); s = torn(p); g.posa('c', s, OR, w=1.5, res=0.14, brill=0.7, pell=metall(OR, OR2)); g.posa('l', torn([(0, 6.4), (6.7, 6.4), (6.7, 7.4), (0, 7.4)]), '#b0202e', w=0.9, res=0.13, brill=0.8)
        for i, (a, l) in enumerate(((-0.5, 5.6), (0.35, 8.6), (0.85, 4.2))): e = A(np.sin(a), 0, np.cos(a)); g.posa('d%d' % i, U(tubm if False else con(e * 7.9 + A(0, 8.6, 0), e * 7.6 + A(0, 8.6 - l, 0), 0.75, 0.9), esfera(e * 7.7 + A(0, 8.4 - l, 0), 1.15), k=0.4), '#b0202e', w=0.95, res=0.11, brill=0.8)
        for i, a in enumerate((-1.1, -0.1, 0.62)): e = A(np.sin(a), 0, np.cos(a)); g.posa('g%d' % i, ovoide(e * 6.5 + A(0, 1.4, 0), (1.0, 1.0, 0.6), base((0, 1, 0), e)), '#7a1e34', w=0.8, res=0.09, brill=0.9)
    elif v == 'escut':
        P = corba([(0, 10.6), (5.0, 9.4), (9.6, 9.8), (9.6, 2.0), (6.6, -5.4), (0, -11.4), (-6.6, -5.4), (-9.6, 2.0), (-9.6, 9.8), (-5.0, 9.4)], True, 8); e = esfera((0, 0, -24), 27.5); s = comu(placa(P, 6.0, (0, 0, 1), r=0.2), comu(e, pla((0, 0, 0.2), (0, 0, -1)))); k = lambda V, N: np.where(((V[:, 0] > 0) ^ (V[:, 1] > 0.6))[:, None], taques('#8c3440', '#5a1f2c', 2.4, 0.3, 3)(V, N), taques('#d8cdb4', '#a4957c', 2.4, 0.3, 5)(V, N)); g.posa('s', s, '#8c3440', w=1.5, res=0.15, pell=k)
        zf = lambda x, y: -24 + np.sqrt(max(27.5 ** 2 - x * x - y * y, 0)); Q = np.array([(x * 0.985, y * 0.985, zf(x, y)) for x, y in np.vstack([P, P[:1]])]); g.posa('v', tubm(Q, 1.15, 10), AC, w=1.3, brill=0.6, pell=metall(AC, AC2)); g.posa('u', ovoide((0, 0.6, 3.6), (2.9, 2.9, 1.8)), AC, w=1.3, res=0.13, brill=0.7, pell=metall(AC, AC2))
        for i, (x, y) in enumerate(((-7.4, 7.4), (7.4, 7.4), (0, -8.4), (-7.0, -1.6), (7.0, -1.6))): reblo(g, 'r%d' % i, A(x, y, zf(x, y) + 0.5), (0.02 * x, 0.02 * y, 1), OR3, r=0.8, w=0.7)
    elif v == 'esquitx':
        R = np.random.default_rng(5); C = [ovoide((0, 0, 0), (5.2, 5.0, 3.0))]
        for i in range(9): a = i * 2 * np.pi / 9 + R.uniform(-0.12, 0.12); l = R.uniform(7.4, 11.0); e = A(np.cos(a), np.sin(a), 0); C += [con(e * 3.0, e * l, 1.9, 0.75), esfera(e * l, R.uniform(1.0, 1.7))]
        g.posa('s', U(*C, k=0.9), '#c22c3a', w=1.6, res=0.14, brill=1.0, pell=taques('#d13643', '#8a1c2f', 3.0, 0.3, 4))
        for i, (x, y, r_) in enumerate(((10.4, 8.6, 1.4), (-10.6, 6.6, 1.2), (9.6, -9.4, 1.2), (-8.6, -10.2, 1.5))): g.posa('g%d' % i, esfera((x, y, 1), r_), '#c22c3a', w=1.1, res=0.1, brill=1.0)
    elif v == 'fantasma':   # un espectre: la caputxa, un crani a dins i la roba que es desfà en fum
        f = lambda V, N: hexa('#d9f0f4') + (hexa('#5f8fb0') - hexa('#d9f0f4')) * st(4.0, -10.0, V[:, 1] + 1.8 * soroll3(V * 0.45, 3))[:, None]
        cos = U(ovoide((0.6, 4.0, -0.6), (7.6, 7.6, 6.6)), con((0.6, 9.0, -1.4), (-2.6, 12.2, -3.0), 3.0, 0.4), k=2.0); cos = U(cos, tub([(0.6, 0.0, -0.4), (0.8, -4.4, 0), (-1.6, -8.0, 0.6), (-5.6, -10.4, 1.0), (-10.4, -10.6, 1.0)], (6.6, 5.4, 3.6, 1.9, 0.2), k=1.6), k=1.6); cos = treu(cos, ovoide((0.9, 3.4, 6.6), (4.9, 5.9, 5.0)), k=0.5)
        g.posa('c', rugos(cos, 0.10, 1.6, 4), '#d9f0f4', w=1.55, res=0.16, pell=f, rev='#1d2c3c'); g.posa('n', ovoide((0.9, 3.4, 1.6), (4.7, 5.6, 2.2)), '#16202c', w=0, pla=1, res=0.16); crani(g, 'k', (0.9, 4.0, 3.2), np.eye(3), 0.78, '#eefafa', w=0.9, ull=CY, ang=16, dents=4, pell=taques('#eefafa', '#a9cbd8', 1.6, 0.3, 4))
        for q in (-1, 1): D = corba([(5.4 * q + 0.8, -0.6, 2.6), (8.8 * q + 0.6, -1.2, 5.0), (8.6 * q + 0.6, -4.2, 6.6)], pas=8); g.posa('m%d' % q, tubm(D, np.linspace(2.3, 1.2, len(D)), 10), '#cfe8ee', w=1.2, pell=f); [dit(g, 'd%d%d' % (q, i), [D[-1], D[-1] + A(0.9 * i * q, -1.6, 0.6), D[-1] + A(1.3 * i * q, -3.2, 0.2)], 0.55, 0.2, '#eefafa', w=0.8) for i in (-1, 0, 1)]
        g.glow((0, 1, 4), 11, '#8fdcff', 0.34)
    return g

def clivellar(g, s, L, w=0.5): g.raya([cara(s, x, y)[0] for x, y in L], w, marge=0.9)

NOMS = {'ic_pedra': 'pedra', 'ic_oli': 'oli', 'ic_molla': 'molla', 'ic_cor': 'cor', 'ic_bossa': 'bossa', 'ic_mussol': 'mussol', 'ic_guant': 'guant', 'ic_botes': 'botes', 'ic_fona': 'fona', 'ic_bena': 'bena', 'ic_orbes': 'orbes', 'ic_espurna': 'espurna',
        'ic_martell': 'martell', 'ic_tall': 'tall', 'ic_tro': 'tro', 'ic_polvora': 'polvora', 'ic_espines': 'espines', 'ic_arrencada': 'arrencada', 'ic_set': 'set', 'ic_escut': 'escut', 'ic_esquitx': 'esquitx', 'ic_fantasma': 'fantasma'}
