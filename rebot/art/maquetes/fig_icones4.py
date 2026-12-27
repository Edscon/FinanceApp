# Icones (4): les millores permanents, el menú i els botons.
from peces import *
from fig_icones import *
import fig_icones as I
from fig_icones2 import clivellar, xispes, ona
from fig_icones3 import ala, caputxa

PEL, PEL2, PER, PER2 = '#d9a07c', '#a8684f', '#e6d6b0', '#b39a6c'

def pergami(g, c=(0, 0, 0), w=7.6, h=9.0, corba_=0.5, nom='p'):
    """Un full de pergamí que s'enrotlla de dalt i de baix. Torna la funció que hi posa punts."""
    c = A(*c); u = np.linspace(-1, 1, 15); v = np.linspace(-1, 1, 25); zf = lambda x, y: 0.5 * np.cos(x / w * 1.4) - 0.7 * (y / h) ** 2; q = lambda x, y, z=0.0: c + A(x + 0.16 * np.sin(y * 0.9), y, zf(x, y) + z); g.posa(nom, graella(np.stack([np.stack([q(a * w, b * h) for b in v]) for a in u])), PER, w=1.45, rev=PER2, pell=taques(PER, '#c4ab7c', 3.0, 0.32, 4))
    for i, y in enumerate((h, -h)): g.posa('%sr%d' % (nom, i), con(q(-w - 0.4, y, 0.6), q(w + 0.4, y, 0.6), 1.7, 1.7), PER, w=1.4, res=0.14, pell=taques(PER, '#b89e70', 2.0, 0.28, 5)); [g.posa('%se%d%d' % (nom, i, k), con(q((w + 0.2) * k, y, 0.6), q((w + 1.0) * k, y, 0.6), 0.9, 0.9), PER2, w=0.9, res=0.12) for k in (-1, 1)]
    return q
def visto(k=1.0): return np.array([(-3.4, 0.2), (-2.0, 1.4), (-0.7, -0.7), (2.6, 4.0), (4.0, 2.8), (-0.5, -3.4)]) * k

def fes(v):
    g = fig()
    if v == 'm_vida':
        g.posa('c', cor(1.02, (-1.2, 1.4, 0)), VE, w=1.6, res=0.15, brill=0.9, pell=taques(VE, '#a42b3b', 4.0, 0.30, 4, 0.3)); a, b = 1.6, 4.8; g.posa('m', placa([(-a, b), (a, b), (a, a), (b, a), (b, -a), (a, -a), (a, -b), (-a, -b), (-a, -a), (-b, -a), (-b, a), (-a, a)], 1.8, (6.4, -6.2, 6.0), r=0.12, bisell=0.8), OR3, w=1.5, res=0.12, brill=0.7, emet=0.1)
    elif v == 'm_forca':
        g = fig(gir=-10, cap=6); puny(g, 'm', (-0.6, 1.6, 0), (1, 0.06, 0), (0.05, 1, 0.1), PEL, r=0.4, k=4.0, ma=-1, w=1.4)
        for i in range(3): g.posa('b%d' % i, torn([(0, -1.5), (5.1 - 0.15 * i, -1.5), (5.3 - 0.15 * i, 0), (5.0 - 0.15 * i, 1.5), (0, 1.5)], (0.2 * (-1) ** i, -7.0 - i * 2.2, -0.4), rot((0, 0, 1), 5 * (-1) ** i)), '#e6dcc4', w=1.2, res=0.14, pell=taques('#e6dcc4', '#bfae90', 2.0, 0.3, i))
        xispes(g, [(-9.4, 8.4, -2.4, 2.0, 0.6), (-1.6, 11.0, -0.2, 2.0, 0.55), (9.6, 9.0, 2.2, 1.9, 0.6)])
    elif v == 'm_estalvis':
        g = fig(cap=20)
        for i, (x, z) in enumerate(((0, 0), (0.7, -0.4), (-0.5, 0.3), (0.5, 0.2), (-0.3, -0.3))): I.disc(g, 'd%d' % i, (x - 1.4, -9.2 + i * 3.2, z), rot((0, 1, 0), 37 * i), 7.6, 1.5)
        F = np.array([(-1.6, -5.4), (-3.6, -2.6), (-3.0, 0.6), (-1.2, 2.0), (-0.6, 5.6), (2.0, 2.6), (3.6, -0.6), (3.2, -3.6), (1.4, -5.4)]); R = rot((0, 0, 1), -16) @ rot((0, 1, 0), 14) @ rot((1, 0, 0), 78); I.disc(g, 'e', (7.0, -5.4, 7.6), R, 5.4, 1.1); g.posa('ef', placa(F * 0.5, 0.5, A(7.0, -5.4, 7.6) + R @ A(0, 0.7, 0), R @ rot((1, 0, 0), -90), r=0.2, suau=True), OR3, w=0.8, res=0.1)
        g.posa('ff', placa(F * 0.62, 0.5, A(-1.7, 4.2, -0.3) + A(0, 0.75, 0), rot((1, 0, 0), -90), r=0.2, suau=True), OR3, w=0.8, res=0.1)
    elif v == 'm_sort':
        a = np.linspace(np.radians(232), np.radians(-52), 40); rx, ry = 7.6, 8.2; C = np.array([(rx * np.cos(t), ry * np.sin(t) + 0.6, 0) for t in a]); C = np.vstack([C[0] + A(0.9, -3.6, 0), C, C[-1] + A(-0.9, -3.6, 0)]); n = np.gradient(C, axis=0); n = np.stack([-n[:, 1], n[:, 0]], 1); n /= np.linalg.norm(n, axis=1)[:, None]; w = 2.5; P = np.vstack([C[:, :2] + n * w, (C[:, :2] - n * w)[::-1]]); T = rot((0, 0, 1), -9)
        g.posa('f', placa(P, 1.6, (0, 0, 0), T, r=0.35), '#9a9fae', w=1.6, res=0.14, brill=0.6, pell=taques('#aab0be', '#7d5a48', 2.4, 0.24, 4)); g.raya([T @ A(*p, 1.62) for p in C[3:-3, :2]], 0.7, marge=0.9)
        for i, k in enumerate((5, 11, 17, 24, 30, 36)): g.posa('c%d' % i, caixa(T @ A(*C[k, :2], 1.6), (0.75, 0.75, 0.5), 0.15, T), NEG, w=0, pla=1, res=0.09)
        for i, b in enumerate((45, 135, 225, 315)): e = A(np.cos(np.radians(b)), np.sin(np.radians(b)), 0); g.posa('t%d' % i, cor(0.24, e * 2.5 + A(0.4, 0.2, 2.4), rot((0, 0, 1), b - 90)), '#6faa4c', w=1.0, res=0.08, brill=0.4)
        g.posa('ti', tubm(corba([(0.4, 0.2, 2.0), (1.0, -2.4, 2.0), (2.2, -4.4, 2.2)], pas=6), 0.45, 7), '#4c7a3a', w=0.8)
    elif v == 'm_ull':
        am = lambda k, h: corba(np.array([(-11.6 * k, 0), (-6.0 * k, h * 0.82), (0, h), (6.0 * k, h * 0.82), (11.6 * k, 0), (6.0 * k, -h * 0.72), (0, -h * 0.9), (-6.0 * k, -h * 0.72)]), True, 7); A1, A2 = am(1.0, 8.2), am(0.78, 5.6); s = treu(placa(A1, 2.6, (0, 0, 0), r=0.5), placa(A2, 9.0, (0, 0, 0), r=0.2), k=0.6); g.posa('p', s, '#8f7a94', w=1.55, res=0.14, pell=taques('#a08aa4', '#5f4c68', 2.4, 0.28, 4))
        def iris(V, N): r = np.hypot(V[:, 0], V[:, 1])[:, None]; a = np.arctan2(V[:, 0], V[:, 1])[:, None]; return np.where(r < 2.0, hexa(NEG), np.where(r < 4.5, hexa('#54d8f2') + (hexa('#2479a8') - hexa('#54d8f2')) * st(0.3, 0.9, 0.5 + 0.5 * np.sin(a * 17)) * 0.7, np.where(r < 4.95, hexa('#17303f'), taques('#f2ead8', '#c9a9a0', 2.8, 0.36, 4)(V, N))))
        g.posa('u', comu(ovoide((0, 0, -3.4), (9.6, 7.6, 6.2)), placa(am(0.84, 6.2), 9.0, (0, 0, 0), r=0.2)), '#f2ead8', w=0.9, res=0.13, brill=1.0, pell=iris); g.posa('b', ovoide((1.5, 1.9, 2.6), (0.95, 1.05, 0.4)), '#ffffff', w=0, emet=1, res=0.08); g.glow((0, 0, 4), 7, CY, 0.26)
        for i, x in enumerate((-7.0, -3.6, 0, 3.6, 7.0)): y = 8.0 - 0.055 * x * x; g.posa('c%d' % i, con((x, y, 1.0), (x * 1.32, y + 3.4 - 0.02 * x * x, 2.4), 0.75, 0.12), '#3c2c46', w=0.9, res=0.1)
    elif v == 'm_repos':
        g = fig(cap=16)
        for i, a in enumerate(np.linspace(0, 2 * np.pi, 10)[:-1]): g.posa('p%d' % i, cares(rugos(ovoide((np.sin(a) * 9.0, -9.4, np.cos(a) * 6.8), (2.4, 1.9, 2.1)), 0.1, 1.0, i), 1.4, 0.3, i + 3), PE, w=1.15, res=0.13, pell=taques(PE, PE2, 1.8, 0.26, i))
        for i, (x0, z0, x1, z1) in enumerate(((-7.0, 2.4, 6.4, -2.4), (7.0, 2.6, -6.2, -2.2), (0.6, 5.0, -0.6, -4.0))): g.posa('l%d' % i, con((x0, -8.6, z0), (x1, -5.4, z1), 1.55, 1.45), FU, w=1.2, res=0.14, pell=fusta(3 + i, eix=(3, 0.6, 1)))
        flama3(g, 'f', (0, -8.0, 1.6), 19.5, k=1.05, inc=0.1); g.glow((0, -1, 4), 12, '#ff8a2a', 0.42); g.fanal((0, -3, 5), '#ff8a2a', 1.0, 9)
    elif v == 'm_collita':
        p = [(0, -11.2), (6.4, -11.2), (7.6, -9.8), (7.8, -3.0), (7.0, 1.6), (4.6, 4.0), (4.4, 5.6), (5.2, 6.0), (5.2, 7.2), (0, 7.2)]; g.posa('v', torn(p, ), '#a9cbd6', w=1.55, res=0.14, brill=1.0, pell=lambda V, N: hexa('#9cc4d2') + (hexa('#2f5a70') - hexa('#9cc4d2')) * (st(1.0, 7.4, 7.8 - np.hypot(V[:, 0], (V[:, 1] + 3.6) * 0.86) + 0.8 * soroll3(V * 0.5, 4)) * (V[:, 1] < 4.0))[:, None]); g.posa('t', torn([(0, 6.6), (4.2, 6.6), (4.8, 10.6), (0, 11.0)]), '#a87c52', w=1.35, res=0.14, pell=fusta(3, '#b58a5c', '#7a5636', (1, 1, 1)))
        for i, (x, y, k, z) in enumerate(((-0.6, -4.2, 1.0, 8.4), (3.9, 0.4, 0.44, 7.6), (-4.4, 0.0, 0.4, 7.4))): g.posa('s%d' % i, placa(np.array(estel(4, 6.0, 1.8)) * k, 1.0, (x, y, z), g.R.T @ rot((0, 0, 1), 8 * i), r=0.05, bisell=0.8), '#c8fbff', w=0.9, res=0.09, emet=0.85); g.glow((x, y, z + 0.5), 6.4 * k + 1, CY, 0.55)
        corda(g, 'c', np.array([(4.75 * np.sin(t), 4.9, 4.75 * np.cos(t)) for t in np.linspace(0, 2 * np.pi, 40)]), 0.6, '#cdb78c', w=0.8)
    elif v == 'm_ale':
        for m in (-1, 1): ala(g, 'a%d' % m, (2.6 * m, -4.4, -2.0), 0.56, m)
        g.posa('c', cor(0.72, (0, -0.8, 3.0)), VE, w=1.5, res=0.12, brill=0.9, pell=taques(VE, '#a42b3b', 3.0, 0.30, 4, 0.3)); g.glow((0, -1, 6), 8, '#ff6a6a', 0.25)
    elif v == 'm_regateig':
        T = rot((0, 0, 1), 32); P = [(-6.4, 7.2), (-3.0, 10.8), (3.0, 10.8), (6.4, 7.2), (6.4, -11.0), (-6.4, -11.0)]; o = A(-0.6, -0.6, 0); q = lambda x, y, z=1.0: o + T @ A(x, y, z); g.posa('t', treu(rugos(placa(P, 0.95, o, T, r=0.25), 0.05, 1.2, 4), con(q(0, 7.8, -3), q(0, 7.8, 3), 1.35, 1.35)), PER, w=1.55, res=0.14, pell=taques(PER, PER2, 3.0, 0.32, 4)); g.posa('a', anella(q(0, 7.8, 0.9), 1.9, 0.5, T @ A(0, 0, 1)), OR, w=0.9, brill=0.6)
        g.posa('b', con(q(3.0, 2.4, 1.0), q(-3.0, -7.6, 1.0), 0.95, 0.95), VE, w=1.1, res=0.12); [g.posa('o%d' % i, anella(q(x, y, 1.0), 1.75, 0.72, T @ A(0, 0, 1)), VE, w=1.0) for i, (x, y) in enumerate(((-2.7, 0.8), (2.7, -6.2)))]; corda(g, 'c', corba([q(0, 7.8, 1.0), q(0.6, 10.4, 2.4), q(3.4, 11.8, 1.6), q(5.6, 10.2, 0.6)], pas=8), 0.5, '#b0905c', w=0.75)
    elif v == 'm_butxaca':
        g = fig(cap=12); s = U(caixa((0, -4.6, 0), (8.8, 5.6, 3.6), 2.4), ovoide((0, -6.4, 0), (9.6, 4.6, 4.8)), k=1.6); g.posa('b', s, CU, w=1.55, res=0.15, pell=taques('#8f5a3c', '#54301f', 2.4, 0.26, 4)); P = corba([(-9.2, 2.6), (9.2, 2.6), (9.0, -1.6), (4.6, -5.6), (0, -7.0), (-4.6, -5.6), (-9.0, -1.6)], True, 7); g.posa('t', placa(P, 1.0, (0, 0, 4.6), rot((1, 0, 0), -6), r=0.35), '#9a6343', w=1.45, res=0.14, pell=taques('#a56c48', '#6a402a', 2.4, 0.28, 5)); g.raya([A(x * 0.88, y * 0.82 - 0.4, 5.75 - 0.02 * abs(x)) for x, y in P[8:-4]], 0.5, marge=0.8)
        g.posa('h', caixa((0, -5.4, 6.0), (1.7, 1.9, 0.6), 0.4), OR3, w=1.1, res=0.11, brill=0.7); g.posa('n', tubm(corba([(-8.4, 1.6, -1.0), (-6.4, 7.4, -1.6), (0, 9.6, -2.0), (6.4, 7.4, -1.6), (8.4, 1.6, -1.0)], pas=8), 1.0, 9), CU2, w=1.2); g.posa('e', placa(estel(4, 6.8, 2.0), 1.6, (0.2, 5.6, 2.2), rot((0, 0, 1), 8), r=0.05, bisell=0.9), '#8af0ff', w=1.2, res=0.1, emet=0.6); g.glow((0.2, 5.6, 4), 8, CY, 0.5)
    elif v == 'nav_herois':   # el cap del Fanaler, amb la bufanda
        import fig_heroi_fanaler as E
        T = rot((0, 0, 1), -4) @ rot((1, 0, 0), 4); E.cap_fanal(g, A(0.3, -6.0, 0), T, 1.1); t = np.linspace(0, 2 * np.pi, 49)
        for i, (y, r, k_, f) in enumerate(((-7.8, 6.2, 1.8, 0.0), (-6.0, 5.1, 1.5, 1.7))): g.posa('buf%d' % i, tubm(np.array([A(r * np.sin(a) + 0.2, y + 0.5 * np.sin(2 * a + f), r * 0.86 * np.cos(a)) for a in t]), k_ * (1 + 0.1 * np.sin(5 * t + f)), 11), E.VERM, w=1.3, pell=taques(E.VERM, E.VERM2, 2.2, 0.28, 4 + i))
    elif v == 'nav_millores':
        g = fig(gir=-18, cap=14); s = U(caixa((0.8, 0.6, 0), (8.0, 2.6, 4.2), 0.5), con((-6.4, 1.0, 0), (-11.6, 2.4, 0), 2.9, 0.5), k=0.8); s = U(s, U(caixa((0.8, -4.6, 0), (3.0, 3.4, 2.8), 0.6), caixa((0.8, -8.6, 0), (6.6, 1.7, 4.4), 0.6), k=2.0), k=1.6); g.posa('a', s, AC2, w=1.55, res=0.15, brill=0.5, pell=metall('#7a8292', '#434956', 4)); g.posa('t', caixa((0.8, 3.0, 0), (7.6, 0.35, 3.8), 0.15), AC3, w=0.7, res=0.14, brill=0.6)
        d = A(0.86, 0.50, 0); o = A(-1.4, 6.8, 2.0); B = base(d, (0, 0.1, 1)); X = B[:, 0]; g.posa('m', con(o, o + d * 11.4, 0.95, 1.05), FU, w=1.2, res=0.13, pell=fusta(4, eix=(1.4, 1.0, 0.8))); g.posa('c', caixa(o, (3.9, 2.0, 2.0), 0.4, B), AC, w=1.35, res=0.13, brill=0.5, pell=metall(AC, AC2)); g.posa('x', placa(estel(6, 3.8, 1.4), 0.5, (-2.6, 3.8, 5.6), g.R.T, r=0.05), '#fff0b0', w=0.9, emet=1, res=0.09); g.glow((-2.6, 3.8, 6), 7, '#ffb04a', 0.6); xispes(g, [(-6.0, 6.0, -2.2, 1.8, 0.5), (1.4, 5.2, 1.8, 1.6, 0.45), (-5.6, 1.4, -2.2, -0.6, 0.45)])
    elif v == 'missions':
        q = pergami(g, (0, 0, 0), 7.2, 8.6)
        for i, y in enumerate((4.6, 0.0, -4.6)):
            if i < 2: g.posa('v%d' % i, placa(visto(0.72), 0.4, q(-3.9, y - 0.2, 0.5), r=0.1), '#c0343f', w=0.9, res=0.09)
            else: g.posa('v%d' % i, anella(q(-3.9, y, 0.4), 1.45, 0.42, (0, 0, 1)), '#4a3a30', w=0.6)
            g.raya([q(x, y + 0.12 * np.sin(x * 2.1 + i), 0.05) for x in np.linspace(-0.8, 5.0, 12)], 0.95, marge=0.9)
    elif v == 'regal':
        g = fig(gir=-24, cap=18); g.posa('b', caixa((0, -5.6, 0), (7.6, 5.0, 7.6), 0.4), '#7a2f4e', w=1.55, res=0.16, pell=taques('#8c3858', '#4f1c38', 2.6, 0.3, 4)); g.posa('t', caixa((0, 0.8, 0), (8.6, 1.9, 8.6), 0.4), '#9a3d62', w=1.5, res=0.16, pell=taques('#a8456c', '#662748', 2.6, 0.3, 5))
        for n, h in (('x', (1.5, 5.2, 7.9)), ('z', (7.9, 5.2, 1.5))): g.posa('c' + n, caixa((0, -5.4, 0), h, 0.15), OR, w=1.0, res=0.15, pell=metall('#e6b452', '#a8762c')); g.posa('d' + n, caixa((0, 0.8, 0), (h[0] + (0.95 if n == 'z' else 0), 2.1, h[2] + (0.95 if n == 'x' else 0)), 0.15), OR, w=1.0, res=0.15, pell=metall('#e6b452', '#a8762c'))
        for q in (-1, 1): a = np.linspace(0, 2 * np.pi, 33); C = np.array([(q * (3.6 - 3.6 * np.cos(t)), 3.4 + 4.6 * np.sin(t) * np.sin(t / 2) + 2.6 * (1 - np.cos(t)) * 0.5, 0.8 * np.sin(t)) for t in a]); G = np.stack([C + A(0, 0, k) for k in (-1.9, -0.9, 0.9, 1.9)], 1); g.posa('l%d' % q, graella(G), OR, w=1.3, rev='#a8762c', pell=metall('#e6b452', '#b98634'))
        g.posa('n', ovoide((0, 3.9, 0), (1.9, 1.7, 2.2)), OR3, w=1.15, res=0.12, brill=0.4)
    elif v == 'mapes':
        g = fig(gir=-10, cap=16); xs = np.linspace(-10.7, 10.7, 25); zf = lambda x: 2.0 * (np.abs(((x + 10.7) / 7.14) % 2 - 1) * 2 - 1); h = lambda x: 8.2 + 0.35 * np.sin(x * 1.7); G = np.stack([np.stack([A(x, y * h(x), zf(x)) for y in np.linspace(-1, 1, 11)]) for x in xs]); q = lambda x, y: A(x, y, zf(x) + 0.12)
        g.posa('m', graella(G), PER, w=1.55, rev=PER2, pell=lambda V, N: np.where(((np.hypot(V[:, 0] + 6.4, (V[:, 1] - 4.0) * 1.2) + 0.9 * soroll3(V * 0.7, 5)) < 3.0)[:, None], hexa('#8fae9a'), taques(PER, '#c4a878', 2.6, 0.30, 4)(V, N)))
        for x in (-3.56, 3.56): g.raya([q(x, y) for y in np.linspace(-7.8, 7.8, 14)], 0.55, marge=0.9)
        R = corba(np.array([(-8.6, -4.6), (-5.6, -2.4), (-2.4, -4.6), (0.8, -1.6), (3.4, -1.4), (5.4, 1.6)]), pas=8); [g.raya([q(*p) for p in R[i:i + 4]], 1.05, marge=0.9) for i in range(0, len(R) - 3, 6)]
        for i, s in enumerate((1, -1)): g.posa('x%d' % i, con(q(5.0, 3.6 - 2.0 * s) + A(0, 0, 0.3), q(9.2, 3.6 + 2.0 * s) + A(0, 0, 0.3), 0.85, 0.85), VE, w=1.05, res=0.11)
        for i, (x, y) in enumerate(((-7.6, 2.6), (-5.0, 3.4))): g.raya([q(x - 1.2, y), q(x, y + 2.2), q(x + 1.2, y)], 0.55, marge=0.9)
    elif v == 'modes':
        g.posa('p', con((0, -12.0, 0), (0, 10.4, 0), 1.6, 1.4), FU, w=1.4, res=0.14, pell=fusta(4, eix=(0.7, 3, 0.7))); g.posa('pu', torn([(0, 9.6), (2.0, 9.6), (0, 12.2)]), FU2, w=1.1, res=0.13)
        for i, (y, m, a, c) in enumerate(((6.4, 1, 5, '#a8714a'), (0.6, -1, -4, '#94603e'), (-5.0, 1, -6, '#a8714a'))): P = np.array([(-6.4, 2.35), (6.2, 2.35), (10.4, 0), (6.2, -2.35), (-6.4, -2.35)]) * (m, 1); T = rot((0, 0, 1), a); o = A(0.6 * m, y, 1.9 + 0.2 * i); g.posa('t%d' % i, rugos(placa(P, 0.95, o, T, r=0.2), 0.08, 1.2, i), c, w=1.45, res=0.14, pell=fusta(i + 2, c, FU2, (3, 0.5, 1))); reblo(g, 'r%d' % i, o + A(0, 0, 1.0), (0, 0, 1), AC3, r=0.65, w=0.6)
        for i, (y, m, c) in enumerate(((6.4, 1, CY), (0.6, -1, '#ffb43c'), (-5.0, 1, '#c79bff'))): g.posa('l%d' % i, placa([(-1.5, 1.2), (0.1, 1.2), (1.6, 0), (0.1, -1.2), (-1.5, -1.2), (-0.2, 0)] if m > 0 else [(1.5, 1.2), (-0.1, 1.2), (-1.6, 0), (-0.1, -1.2), (1.5, -1.2), (0.2, 0)], 0.35, (6.2 * m, y + (0.5 if i == 0 else 0.4 if i == 1 else -0.6), 3.2 + 0.2 * i), r=0.08), c, w=0.7, emet=0.8, res=0.09)
    elif v == 'records':
        p = [(0, -11.4), (6.0, -11.4), (6.0, -8.8), (4.6, -8.2), (2.0, -6.8), (1.4, -4.4), (2.4, -2.8), (5.6, -0.4), (7.2, 4.0), (7.8, 10.0), (6.8, 10.0), (6.2, 5.4), (0, 5.0)]; g = fig(cap=14); g.posa('c', torn(p), OR, w=1.55, res=0.14, brill=0.8, pell=metall('#e6b452', '#a0702a', 4), rev='#5a3a16')
        for q in (-1, 1): g.posa('n%d' % q, tubm(corba([(7.2 * q, 7.6, 0), (10.8 * q, 7.6, 0), (11.0 * q, 3.0, 0), (6.0 * q, -0.4, 0)], pas=8), 1.05, 9), OR, w=1.25, brill=0.6)
        g.posa('b', torn([(0, -11.8), (6.8, -11.8), (6.8, -9.4), (0, -9.4)]), FU2, w=1.3, res=0.14, pell=fusta(4, '#6a4632', '#3c261c', (1, 1, 1))); g.posa('e', placa(estel(5, 3.6, 1.6), 1.0, (0, 4.0, 7.1), rot((1, 0, 0), 12), r=0.05, bisell=0.7), '#fff0c0', w=1.0, res=0.1, brill=0.6)
    elif v == 'fites':
        for q in (-1, 1): g.posa('c%d' % q, placa(np.array([(0.2, 1.2), (3.0, 0.4), (7.4, 11.6), (2.4, 11.6), (-0.8, 3.6)]) * (q, 1), 0.7, (0, 0, -1.0 - 0.8 * (q > 0)), r=0.1), '#2f8fb0' if q > 0 else '#3fb0d0', w=1.4, res=0.13, pell=taques('#3fb4d4' if q < 0 else '#2f8fb0', '#1f5f7c', 2.4, 0.3, 4))
        R = rot((1, 0, 0), 84); I.disc(g, 'd', (0, -4.4, 0), R, 7.4, 1.4); g.posa('e', placa(estel(5, 4.6, 2.0), 1.4, (0, -4.4, 0.9), rot((1, 0, 0), -6), r=0.05, bisell=0.7), OR3, w=1.1, res=0.1, brill=0.7); g.posa('a', anella((0, 3.4, 0), 1.3, 0.55, (1, 0, 0.2)), OR, w=1.0)
    elif v == 'jugar':
        c = A(4.2, 3.2, 0); g.posa('b', treu(esfera(c, 6.8), ovoide(c + A(0.2, 0.2, 6.6), (4.4, 3.6, 3.4)), k=0.4), '#665b90', w=1.55, res=0.14, pell=taques('#6f649c', '#3a3358', 2.4, 0.28, 4), rev='#17131f'); g.posa('n', ovoide(c + A(0.2, 0.2, 3.2), (4.3, 3.5, 1.6)), '#0d0b12', w=0, pla=1, res=0.14)
        for q in (-1, 1): g.posa('u%d' % q, ovoide(c + A(0.2 + 1.75 * q, 0.4, 5.0), (0.95, 0.75, 0.3), rot((0, 0, 1), 14 * q)), CY, w=0, emet=1, res=0.07); g.glow(c + A(0.2 + 1.75 * q, 0.4, 5.4), 2.4, CY, 0.5)
        P = np.vstack([np.linspace((-10.4, 7.4), (-4.4, -8.0), 7), np.linspace((-4.4, -8.0), (-0.2, -2.6), 4)[1:]]); [g.posa('t%d' % i, ovoide((x, y, 1), (0.75 + 0.09 * i, 0.75 + 0.09 * i, 0.6)), CY, w=0.8, emet=0.8, res=0.09) for i, (x, y) in enumerate(P)]; g.posa('s', rugos(caixa((0, -10.8, 0), (11.0, 1.2, 3.0), 0.4), 0.1, 1.2, 4), PE, w=1.4, res=0.14, pell=taques(PE, PE2, 2.2, 0.26, 4)); g.glow((-4.4, -8.4, 3), 4, CY, 0.4)
    elif v == 'llibre':
        g = fig(cap=24); T = rot((1, 0, 0), -34)
        for m in (-1, 1):
            u = np.linspace(0, 1, 14); zc = lambda t: 2.2 * np.sin(np.pi * t ** 0.7) * (1 - 0.35 * t); q = lambda t, y, z=0, m=m: T @ A(m * (0.3 + 10.4 * t), y, zc(t) + z); g.posa('co%d' % m, caixa(T @ A(5.6 * m, 0, -1.2), (6.0, 8.8, 0.6), 0.3, T), '#6d2438', w=1.45, res=0.15); g.posa('bl%d' % m, placa([(0.2 * m, -1.0), (10.6 * m, -1.0), (10.4 * m, zc(1.0) - 0.1)] + [(m * (0.3 + 10.4 * t), zc(t) - 0.12) for t in u[::-1]], 8.0, (0, 0, 0), T @ rot((1, 0, 0), 90), r=0.05), '#d9caa4', w=1.1, res=0.14); g.posa('f%d' % m, graella(np.stack([np.stack([q(t, y) for y in np.linspace(-8, 8, 9)]) for t in (u if m > 0 else u[::-1])])), '#efe4c8', w=1.1, pell=taques('#efe4c8', '#cdb98e', 3.0, 0.32, 4), rev='#d9caa4')
            for i, y in enumerate((5.0, 2.4, -0.2, -2.8, -5.4)): g.raya([q(t, y, 0.08) for t in np.linspace(0.16, 0.86 if i % 3 else 0.66, 12)], 0.6, marge=0.8)
        P = [T @ A(1.6, 8.0 - 18.4 * t, 2.3 + 0.5 * np.sin(t * 6)) for t in np.linspace(0, 1, 16)]; g.posa('p', graella(np.stack([np.array(P) + T @ A(k, 0, 0) for k in (-0.8, 0, 0.8)])), VE, w=0.9, rev=VE2)
    elif v == 'check': g.posa('c', placa(visto(2.75) + (0, -0.8), 2.2, (0, 0, 0), r=0.12, bisell=0.7), '#6fe07a', w=1.7, res=0.13, brill=0.6, emet=0.2, pell=taques('#86ea8c', '#3fa85a', 3.0, 0.32, 4)); g.glow((0, 0, 4), 9, '#7dff9a', 0.22)
    elif v == 'lock':
        g.posa('b', rugos(caixa((0, -4.6, 0), (8.6, 6.8, 3.8), 1.0), 0.06, 1.4, 4), AC2, w=1.6, res=0.15, brill=0.5, pell=metall('#7b8393', '#454b58', 4)); g.posa('a', tubm(np.array([(-5.2, 0.6, 0), (-5.2, 4.4, 0)] + [(-5.2 * np.cos(t), 5.2 + 5.2 * np.sin(t), 0) for t in np.linspace(0, np.pi, 20)] + [(5.2, 4.4, 0), (5.2, 0.6, 0)]), 1.55, 11), AC, w=1.5, brill=0.7, pell=metall(AC, AC2)); g.posa('p', ovoide((0, -4.6, 3.6), (3.6, 4.0, 0.9)), OR, w=1.2, res=0.12, brill=0.6, pell=metall(OR, OR2)); g.posa('f', U(esfera((0, -3.6, 4.6), 1.15), con((0, -4.2, 4.5), (0, -6.4, 4.2), 0.55, 0.8)), NEG, w=0, pla=1, res=0.08)
        [reblo(g, 'r%d' % i, (x, y, 3.8), (0, 0, 1), AC3, r=0.8, w=0.7) for i, (x, y) in enumerate(((-6.6, 0.4), (6.6, 0.4), (-6.6, -9.6), (6.6, -9.6)))]
    elif v == 'gear':
        T = rot((0, 0, 1), 9); g.posa('g', treu(placa(dentat(8, 8.8, 12.2, ample=0.22), 2.4, (0, 0, 0), T, r=0.35), con((0, 0, -6), (0, 0, 6), 3.6, 3.6)), AC, w=1.6, res=0.14, brill=0.5, pell=taques('#a8afbd', '#6b5a55', 2.6, 0.26, 4)); g.posa('a', aro((0, 0, 1.2), 3.5, 5.6, 1.5, rot((1, 0, 0), 90)), '#b4bac8', w=1.2, res=0.13, brill=0.5, pell=metall('#b4bac8', AC2))
    elif v == 'fletxa_d': g.posa('f', placa([(-4.6, 9.6), (-0.4, 10.6), (7.2, 0), (-0.4, -10.6), (-4.6, -9.6), (1.4, 0)], 2.2, (0, 0, 0), r=0.12, bisell=0.8), BO, w=1.65, res=0.13, brill=0.3, pell=taques('#eadfc6', '#b09c7c', 2.8, 0.3, 4))
    elif v == 'pause':
        for q in (-1, 1): g.posa('b%d' % q, rugos(caixa((5.0 * q, 0, 0), (2.9, 10.0, 2.4), 0.7), 0.08, 1.4, 4 + q), BO, w=1.65, res=0.14, brill=0.2, pell=taques('#e2d7bf', '#a4957a', 2.8, 0.3, 4 + q))
    return g

NOMS = {'ic_m_vida': 'm_vida', 'ic_m_forca': 'm_forca', 'ic_m_estalvis': 'm_estalvis', 'ic_m_sort': 'm_sort', 'ic_m_ull': 'm_ull', 'ic_m_repos': 'm_repos', 'ic_m_collita': 'm_collita', 'ic_m_ale': 'm_ale', 'ic_m_regateig': 'm_regateig', 'ic_m_butxaca': 'm_butxaca',
        'ic_nav_herois': 'nav_herois', 'ic_nav_millores': 'nav_millores', 'ic_missions': 'missions', 'ic_regal': 'regal', 'ic_mapes': 'mapes', 'ic_modes': 'modes', 'ic_records': 'records', 'ic_fites': 'fites', 'ic_jugar': 'jugar', 'ic_llibre': 'llibre',
        'ic_check': 'check', 'ic_lock': 'lock', 'ic_gear': 'gear', 'ic_fletxa_d': 'fletxa_d', 'ic_pause': 'pause'}
