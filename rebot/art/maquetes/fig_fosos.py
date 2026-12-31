# Icones (16): el que cada artefacte posa a la icona d'un altre quan es fonen. Cada motiu té dues parts: la que queda darrere de la forma (mb_)
# i la que li passa pel davant (mf_). La forma ocupa el mig (uns ±11): el motiu s'ha de llegir per les vores, i pel davant no ha de tapar gaire.
# Tots van en un quadrat de ±14 centrat a l'origen, que és el que retalla icones.py.
from peces import *
from fig_icones import *
from fig_icones2 import clivellar
from fig_icones11 import llisa
from peces import anells

POLAR = lambda r, a: (r * np.cos(np.radians(a)), r * np.sin(np.radians(a)))
def arc(r, a, b, n=14): return [POLAR(r, x) for x in np.linspace(a, b, n)]
def sector(r0, r1, a, b, n=9): return arc(r1, a, b, n) + arc(r0, b, a, n)


def raig(P, w0, w1=0.0):
    """Un llamp: la línia trencada P, ampla w0 a l'arrencada i w1 a la punta."""
    P = np.asarray(P, float); n = len(P); D = np.diff(P, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; N = np.stack([-D[:, 1], D[:, 0]], 1); M = np.vstack([N[:1], (N[:-1] + N[1:]) / np.maximum(1 + (N[:-1] * N[1:]).sum(1), 0.45)[:, None], N[-1:]])
    w = np.linspace(w0, w1, n)[:, None] / 2; return [tuple(p) for p in P + M * w] + [tuple(p) for p in (P - M * w)[::-1]]


def fes(v):
    g = fig(gir=-14, cap=8); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); gir = lambda a: T @ rot((0, 0, 1), a); cp = lambda P, z=0.0: np.array([q(p[0], p[1], (p[2] if len(p) > 2 else 0) + z) for p in P])
    def peca(n, P, gr, c, R, col, col2, bis=0.0, w=1.5, r=0.25, emet=0.0, brill=0.35, s=4, m=3.0, **o):
        g.posa(n, placa(P, gr, c, R, r=r, bisell=bis), col, w=w, res=0.14, emet=emet, brill=brill, pell=taques(col, col2, m, 0.3, s, 0.14), **o)
    def tira(n, P, r, col, col2, w=1.4, **o):   # una pinzellada en volum: s'aprima a les dues puntes si r és una llista
        C = corba(np.array([(p[0], p[1], p[2] if len(p) > 2 else 0.0) for p in P], float), pas=9); R = np.interp(np.linspace(0, 1, len(C)), np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r)); g.posa(n, tubm(cp(C), R, 10), col, w=w, pell=taques(col, col2, 2.6, 0.3, 4, 0.14), **o); return C
    def estrella(n, x, y, r, col, col2, z=1.0, k=4, d=0.3, an=0, emet=0.9): peca(n, estel(k, r, r * d, 90 + an), 0.9, q(x, y, z), T, col, col2, w=1.1, r=0.08, emet=emet)
    def pedreta(n, x, y, r, z=0.0, col=PE, col2=PE2, s=3, **o): g.posa(n, cares(esfera(q(x, y, z), r), r * 0.62, r * 0.16, s, bloc=True), col, w=1.5, res=0.13, pell=taques(col, col2, 2.0, 0.26, s), **o)
    def ala(n, x, y, m, k, cols, obre=0.0):
        """Una ala oberta: la silueta amb les puntes de les plomes grosses i, a sobre, les curtes. m: 1 cap a la dreta, -1 cap a l'esquerra."""
        F = [(0, 0), (0.8, 5.6), (3.4, 10.6), (7.2, 14.6), (11.8, 17.0), (9.9, 12.4), (14.2, 13.0), (11.2, 8.6), (14.8, 8.4), (10.9, 5.2), (13.6, 4.2), (9.2, 2.2), (11.0, 0.6), (6.4, -0.4), (7.0, -2.4), (2.0, -2.2)]
        C = [(0.5, 0.4), (1.3, 5.6), (3.9, 10.2), (7.4, 13.6), (9.4, 13.4), (7.6, 10.4), (9.2, 8.8), (6.6, 7.0), (7.8, 5.2), (4.9, 3.8), (5.4, 1.8), (2.8, 0.6)]
        G = gir(-obre * m); u = lambda P: [(a * m * k, b * k) for a, b in P][::m]
        peca(n + 'a', llisa(u(F), [i if m > 0 else 15 - i for i in (0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15)]), 0.8, q(x, y, -2.4), G, cols[0], cols[1], r=0.2, w=1.5, s=5); peca(n + 'b', llisa(u(C), [i if m > 0 else 11 - i for i in (0, 4, 5, 6, 7, 8, 9, 10, 11)]), 0.7, q(x, y, -1.2), G, cols[2], cols[3], r=0.2, w=1.3, s=7)
        for a, b in (((9.9, 12.4), (7.0, 9.4)), ((11.2, 8.6), (7.6, 7.0)), ((10.9, 5.2), (6.8, 4.2)), ((9.2, 2.2), (5.6, 1.6))): g.raya([q(x, y, -1.5) + G @ A((a[0] + (b[0] - a[0]) * t) * m * k, (a[1] + (b[1] - a[1]) * t) * k, 0) for t in np.linspace(0, 1, 5)], 0.5, marge=1.2)
    c, v = v.split('_'); DARRERE = c == 'b'

    if v == 'espurna':
        LL = [([(-2, 2), (-7.4, 3.4), (-6.2, 7.0), (-11.4, 8.0), (-13.4, 13.0)], 4.6), ([(2, 1), (6.8, 4.6), (8.6, 1.8), (13.8, 6.2)], 4.2), ([(1, 3), (0.6, 8.2), (4.6, 9.2), (5.2, 13.6)], 3.4), ([(-2, -2), (-7.6, -3.4), (-7.0, -7.4), (-13.2, -10.4)], 4.0)] if DARRERE else [([(4.4, -5.0), (8.6, -5.6), (8.0, -9.0), (13.6, -13.2)], 3.4)]
        for i, (P, w) in enumerate(LL): peca('a%d' % i, raig(P, w), 1.6, q(0, 0, 0.3 * i), T, '#9a72f2', '#6a45c8', r=0.1, emet=0.5, w=1.4); peca('b%d' % i, raig(np.array(P) * 0.985, w * 0.42), 1.0, q(0, 0, 1.5 + 0.3 * i), T, '#f1e8ff', '#cbb2ff', r=0.05, emet=1, w=0)
        for i, (x, y, r) in enumerate(((11.2, 11.0, 2.4),) if DARRERE else ((11.4, -4.6, 2.6), (3.6, -11.6, 2.2), (-11.4, -4.8, 2.1))): estrella('e%d' % i, x, y, r, '#efe4ff', '#b18cff', 2)
        g.glow(q(-6, 6, 0) if DARRERE else q(9, -9, 2), 11 if DARRERE else 7, '#a988ff', 0.4)

    elif v == 'baldufa':
        if DARRERE:
            for i, (a, r0, k) in enumerate(((20, 12.2, 1.0), (140, 12.0, 0.94), (262, 12.3, 0.88))): tira('v%d' % i, [POLAR(r0 - 2.6 * t ** 2, a + 104 * t) for t in np.linspace(0, 1, 7)], [0.1, 1.3 * k, 1.75 * k, 1.2 * k, 0.1], '#f6dca0', '#c9924a', emet=0.35)
        else:
            G = gir(-16); y = lambda V: (V - q(8.2, -7.8, 3)) @ G[:, 1]; P = [(0, -5.6), (0.5, -5.2), (1.2, -3.8), (4.4, -0.8), (5.0, 0.6), (4.6, 1.7), (2.2, 2.7), (0.8, 3.1), (0.75, 5.2), (0, 5.4)]
            def pell(V, N): h = y(V)[:, None]; return np.where(h > 1.5, hexa('#e8cf9a'), np.where(h > -0.2, hexa('#c8453c'), np.where(h > -1.5, hexa('#f0dcae'), np.where(h > -3.6, hexa('#3f7f86'), hexa('#6d6a76')))))
            g.posa('t', torn(P, q(8.2, -7.8, 3), G), '#c8453c', w=1.5, res=0.13, brill=0.6, pell=pell)
            for i, (a, r) in enumerate(((198, 6.6), (18, 6.9))): tira('r%d' % i, [tuple(np.array((8.2, -8.6)) + np.array(POLAR(r, a + t)) * (1, 0.42)) + (3.2,) for t in np.linspace(-34, 34, 6)], [0.1, 0.75, 0.1], '#f6dca0', '#d9a85a', w=1.0, emet=0.5)

    elif v == 'polvora':
        if DARRERE:
            n = 11; R0 = [13.4, 11.4, 13.0, 11.8, 13.6, 11.2, 12.8, 12.0, 13.4, 11.6, 13.0]; P = [p for i in range(n) for p in (POLAR(R0[i], 98 + i * 360 / n), POLAR(8.2, 98 + (i + 0.5) * 360 / n))]
            peca('a', P, 1.4, q(0, 0, -1), T, '#ff8a2e', '#d8481c', bis=0.5, r=0.1, emet=0.5); peca('b', [(x * 0.82, y * 0.82) for x, y in P], 1.0, q(0, 0, 0.6), T, '#ffd06a', '#ffae3c', w=0.8, r=0.1, emet=0.9)
            for i, L in enumerate((((-9.4, 9.2, 3.5), (-12.0, 6.6, 2.3), (-6.0, 11.4, 2.5)), ((10.0, 8.6, 3.3), (12.0, 5.4, 2.1), (7.0, 11.2, 2.3)), ((-10.8, -8.8, 2.9), (-8.0, -11.2, 2.3)))): g.posa('f%d' % i, U(*[esfera(q(x, y, 1.6), r) for x, y, r in L], k=0.7), '#5b545e', w=1.5, res=0.16, pell=taques('#6d6570', '#3b3640', 2.6, 0.28, 3 + i))
        else:
            C = corba(np.array([(-12.6, -9.0, 1.0), (-7.4, -12.2, 2.0), (-1.6, -11.2, 2.6), (3.0, -12.6, 2.6), (8.4, -9.8, 2.4)]), pas=9); corda(g, 'm', cp(C), 0.95, '#c9ae7e', w=1.1)
            estrella('s', 10.2, -8.4, 5.0, '#ffb03c', '#ff7a1e', 3.4, k=8, d=0.42); estrella('t', 10.2, -8.4, 2.9, '#fff6d6', '#ffe08a', 4.2, k=6, d=0.5, an=20, emet=1)
            for i, (x, y, r) in enumerate(((13.0, -2.6, 0.75), (6.6, -4.8, 0.6), (12.9, -12.9, 0.7))): g.posa('p%d' % i, esfera(q(x, y, 3), r), '#ffd98a', w=0.9, res=0.1, emet=1)
            g.glow(q(10.2, -8.4, 5), 7, '#ff9a3a', 0.6)

    elif v == 'tro':
        S_ = [(14, 62), (74, 118), (130, 170)] + [(182, 226)] if DARRERE else [(238, 288), (300, 344)]
        for i, (a, b) in enumerate(S_):
            r0 = 9.9; m = (a + b) / 2; s = rugos(placa(sector(r0, 13.6, a, b), 2.0, q(0, 0, -1 if DARRERE else 3), T, r=0.4, bisell=0.4), 0.16, 1.5, 3 + i); g.posa('s%d' % i, s, PE, w=1.6, res=0.16, pell=taques('#96919f', '#5f5b6c', 2.2, 0.24, 5 + i))
            for k in (-0.28, 0.2): x = m + (b - a) * k; g.raya([toca(s, q(*POLAR(r, x + d)), T @ A(0, 0, -1))[0] for r, d in ((13.2, 0), (12.2, 3.0), (11.4, -1.5), (10.4, 2.5))], 0.5, marge=0.7, col='#c9a8ff')
        for i, a in enumerate((8, 68, 124, 176) if DARRERE else (232, 294, 350)): peca('r%d' % i, raig([POLAR(8.6, a - 2), POLAR(10.8, a + 3), POLAR(11.6, a - 4), POLAR(14.0, a + 1)], 2.0, 0.4), 0.7, q(0, 0, -1.6 if DARRERE else 2.4), T, '#d9c2ff', '#a988ff', w=1.0, r=0.05, emet=0.95)
        g.glow(q(0, 9 if DARRERE else -10, 0), 12 if DARRERE else 9, '#a988ff', 0.34)

    elif v == 'martell':
        fe = dict(brill=0.45); pf = lambda s: ('#8d92a2', '#575b6b')
        if DARRERE:
            k = 13.4; t = 3.6; P = [(-k + t, -k), (k - t, -k), (k, -k + t), (k, k - t), (k - t, k), (-k + t, k), (-k, k - t), (-k, -k + t)]
            peca('p', P, 1.4, q(0, 0, -1.4), T, '#6b6f80', '#474a59', bis=0.6, r=0.3, m=3.6, s=7, **fe)
            for i, (x, y) in enumerate([(sx * a, sy * b) for sx in (-1, 1) for sy in (-1, 1) for a, b in ((11.0, 8.4), (8.4, 11.0))]): reblo(g, 'r%d' % i, q(x, y, 0.2), T[:, 2], '#c3c8d6', r=1.15, w=1.0)
        else:
            for i, (sx, sy, l) in enumerate(((1, -1, 11.6), (-1, 1, 8.0))):
                L = [(13.8, 13.8), (13.8 - l, 13.8), (13.8 - l + 1.2, 9.4), (9.6, 9.4), (9.4, 9.6), (9.4, 13.8 - l + 1.2), (13.8, 13.8 - l)]; P = [(sx * x, sy * y) for x, y in L]; peca('l%d' % i, P if sx * sy > 0 else P[::-1], 1.3, q(0, 0, 3), T, '#a7acbc', '#666b7c', bis=0.5, r=0.3, s=5 + i, **fe)
                for j, (x, y) in enumerate(((11.7, 11.7), (13.8 - l + 3.2, 11.6), (11.6, 13.8 - l + 3.2))): reblo(g, 'b%d%d' % (i, j), q(sx * x, sy * y, 4.4), T[:, 2], '#dfe3ec', r=1.1, w=0.95)

    elif v == 'escut':
        if DARRERE:
            for i in (-1, 1): os(g, 'o%d' % i, q(-10.8 * i, -10.6, -1.2 + 0.5 * i), q(10.8 * i, 10.6, -1.2 + 0.5 * i), 1.75, BO, w=1.5, cap=1.75)
        else: crani(g, 'c', q(8.6, -8.4, 3), gir(-10), 1.0, BO, w=1.35, ull='#ffb03a', ang=12)

    elif v == 'tall':
        def lluna(n, cx, cy, r, gr, a0, a1, z, col, col2, fil, w=1.6):
            a = np.linspace(a0, a1, 24); m = np.sin(np.linspace(0, np.pi, 24)) ** 0.8; F = [(cx + r * np.cos(np.radians(x)), cy + r * np.sin(np.radians(x))) for x in a]; D = [(cx + (r - gr * k) * np.cos(np.radians(x)), cy + (r - gr * k) * np.sin(np.radians(x))) for x, k in zip(a, m)]
            peca(n, F + D[::-1][1:-1], 1.3, q(0, 0, z), T, col, col2, bis=0.6, r=0.08, brill=0.7, w=w, **({'emet': 0.45} if fil == 1 else {}))
            H = [(cx + (r - 0.9 * k) * np.cos(np.radians(x)), cy + (r - 0.9 * k) * np.sin(np.radians(x))) for x, k in zip(a, m)]; g.posa(n + 'f', tubm(cp(H[3:-3], z + 1.4), 0.75 * np.sin(np.linspace(0.12, np.pi - 0.12, 18)), 8), '#ffe9ea' if fil == 1 else '#ff5468', w=0, emet=1)
        if DARRERE: lluna('a', -0.6, -0.6, 14.4, 6.6, -28, 118, -0.6, '#d3dae4', '#8a94a6', 0); lluna('b', 0.6, 0.6, 14.4, 6.6, 152, 298, -1.2, '#c4ccd8', '#7d8799', 0)
        else:
            lluna('c', -4.0, 5.4, 18.6, 3.6, -92, -30, 3.4, '#ff4458', '#c01f34', 1, 1.4)
            for i, (x, y, r) in enumerate(((12.6, -8.4, 1.15), (9.4, -12.4, 1.5), (-9.4, -12.4, 1.0))): g.posa('g%d' % i, U(esfera(q(x, y, 3), r), con(q(x, y, 3), q(x + r * 0.9, y + r * 2.1, 3), r * 0.8, 0.12), k=0.4), '#e0253c', w=1.0, res=0.1, brill=0.9, emet=0.25)

    elif v == 'oli':
        if DARRERE:
            P = [(0, -12.4), (7.4, -11.4), (12.0, -7.2), (12.4, -1.4), (10.6, 2.6), (13.4, 9.0), (8.8, 6.2), (7.0, 13.2), (3.4, 8.4), (0.2, 13.8), (-2.8, 9.0), (-6.4, 13.0), (-7.6, 7.0), (-13.0, 10.2), (-11.2, 3.2), (-13.0, -1.6), (-11.8, -7.4), (-7.2, -11.4)]
            peca('a', llisa(P, [5, 7, 9, 11, 13]), 1.6, q(0, 0, -1.2), T, '#ff7a26', '#d9421a', emet=0.5); peca('b', llisa([(x * 0.84, y * 0.86 - 0.7) for x, y in P], [5, 7, 9, 11, 13]), 1.0, q(0, 0, 0.6), T, '#ffc24a', '#ff9a2e', w=0.9, emet=0.85, s=6); g.glow(q(0, 6, 2), 14, '#ff8a3a', 0.4)
        else:
            for i, (x, y, k, a) in enumerate(((9.4, -13.2, 1.0, -14), (-9.8, -13.2, 0.8, 16), (3.4, -13.6, 0.6, -4), (-4.4, -13.6, 0.5, 6))):
                P = [(0, 0), (3.0, 0.6), (4.2, 3.4), (3.2, 5.6), (4.0, 8.4), (1.6, 7.0), (0.2, 11.4), (-1.6, 6.6), (-3.8, 7.6), (-3.4, 4.6), (-4.2, 2.6), (-2.8, 0.5)]
                peca('a%d' % i, llisa([(u * k, w * k) for u, w in P], [4, 6, 8]), 1.0, q(x, y, 2.4 + 0.4 * i), gir(a), '#ff7a26', '#d9421a', emet=0.5, w=1.3); peca('b%d' % i, llisa([(u * k * 0.6, w * k * 0.62 + 0.3) for u, w in P], [4, 6, 8]), 0.8, q(x, y, 3.6 + 0.4 * i), gir(a), '#ffd666', '#ffb03c', emet=0.95, w=0.6)
            g.glow(q(0, -10, 4), 11, '#ff8a3a', 0.4)

    elif v == 'fona':
        if DARRERE:
            corda(g, 'c', np.array([q(12.0 * np.cos(t), 12.0 * np.sin(t), -1.5 + 1.2 * np.sin(2 * t)) for t in np.linspace(0, 2 * np.pi, 72)]), 1.15, '#b98a55', w=1.2); pedreta('p0', -10.2, 8.0, 3.3, 1.0, s=4); pedreta('p1', 11.4, 6.0, 2.4, 1.0, s=7)
        else:
            pedreta('p', 9.0, -8.6, 4.2, 3, '#a39eae', '#67626f', 5)

    elif v == 'cometa':
        if DARRERE:
            for i, (P, r, a, b) in enumerate((([(-13.6, 13.2), (-7.6, 11.6), (0.6, 8.6), (7.4, 3.2), (12.0, -4.0)], 3.4, '#5fa8f0', '#2f6fc4'), ([(-13.4, 6.6), (-9.6, 7.0), (-5.0, 5.6), (0, 2)], 2.2, '#8fd0ff', '#4c93dc'), ([(-4.4, 13.6), (3.0, 12.0), (9.2, 7.6), (13.2, 0.8)], 2.4, '#8fd0ff', '#4c93dc'))): tira('c%d' % i, P, [0.08, r * 0.45, r * 0.85, r], a, b, emet=0.4)
            tira('n', [(-12.0, 12.8, 3), (-6.4, 11.2, 3.4), (1.2, 8.2, 3.8), (7.6, 2.8, 4)], [0.05, 0.6, 1.1], '#eaf7ff', '#c4e6ff', w=0, emet=1); g.glow(q(4, 6, 2), 12, '#7ab8ff', 0.4)
        else:
            P = np.array(estel(5, 6.0, 2.7, 82)); peca('e', P, 1.5, q(8.6, -8.2, 3), T, '#bfe6ff', '#6fb4f0', bis=0.8, r=0.1, emet=0.45, brill=0.7); peca('d', P * 0.5, 0.9, q(8.6, -8.2, 4.6), T, '#ffffff', '#dff3ff', w=0, emet=1)
            for i, (x, y, r) in enumerate(((-11.2, -10.2, 2.7), (12.0, 1.0, 2.0))): estrella('s%d' % i, x, y, r, '#eaf7ff', '#8fd0ff', 2)
            g.glow(q(8.6, -8.2, 5), 8, '#8fd0ff', 0.45)

    elif v == 'ganivet':
        def gan(n, x, y, a, k, z):
            G = gir(a - 90); u = lambda s, t, d=0: q(x, y, z) + G @ (A(s, t, d) * k); peca(n + 'f', np.array([(-1.5, 3.0), (1.5, 3.0), (1.9, 6.0), (1.5, 10.0), (0.0, 13.6), (-1.5, 10.0), (-1.9, 6.0)]) * k, 0.55 * k, q(x, y, z), G, '#dbe1ea', '#8e98aa', bis=0.5 * k, r=0.05, brill=0.7, w=1.35); g.raya([u(0, 3.6, 0.6), u(0, 11.6, 0.6)], 0.35, marge=0.8)
            g.posa(n + 'g', con(u(-2.3, 2.6), u(2.3, 2.6), 0.75 * k, 0.75 * k), '#b98a4a', w=1.1, res=0.12, brill=0.4); g.posa(n + 'm', con(u(0, 2.4), u(0, -2.6), 0.85 * k, 0.75 * k), '#6b2f35', w=1.1, res=0.12); g.posa(n + 'p', esfera(u(0, -3.0), 1.05 * k), '#b98a4a', w=1.0, res=0.12, brill=0.4)
        if DARRERE:
            for i, a in enumerate((168, 129, 90, 51, 12)): gan('k%d' % i, 0, -0.6, a, 1.05, -1.6 + 0.35 * abs(i - 2))
        else: gan('k', 5.0, -12.2, 34, 0.72, 3.4)

    elif v == 'fantasma':
        if DARRERE:
            for i, (P, r) in enumerate((([(-7.0, -3.0), (-12.0, 1.0), (-10.4, 6.0), (-12.8, 9.4), (-10.6, 13.6)], 2.6), ([(1.0, 5.0), (-2.4, 9.0), (1.6, 11.0), (0.8, 14.0)], 2.2), ([(7.0, -1.0), (12.4, 2.0), (9.8, 7.0), (12.8, 10.0), (11.2, 13.8)], 2.8))): tira('w%d' % i, P, [r * 1.2, r, r * 0.66, r * 0.36, 0.08], '#4fe0c8', '#1d8f88', emet=0.45); C = corba(np.array([(x, y, 0) for x, y in P]), pas=9); g.posa('l%d' % i, tubm(cp(C[6:-8] + A(-0.5, 0.2, r * 0.9)), np.linspace(0.7, 0.08, len(C) - 14), 8), '#e2fff8', w=0, emet=1)
            g.glow(q(0, 6, 0), 14, '#4fe6cf', 0.4)
        else:
            tira('w', [(-13.4, -3.4, 0), (-10.4, -9.0, 2.5), (-3.0, -11.8, 4), (4.6, -10.6, 4), (9.8, -7.4, 3.4), (11.6, -9.8, 3), (9.4, -12.4, 3)], [0.08, 1.2, 1.9, 2.1, 1.6, 0.9, 0.1], '#5cf0d8', '#239a92', emet=0.5)
            tira('l', [(-9.4, -9.0, 4.4), (-3.0, -11.2, 5.9), (4.0, -10.0, 6.0)], [0.05, 0.7, 0.05], '#eafffa', '#c8fff2', w=0, emet=1)
            for i, (x, y, r) in enumerate(((13.0, -3.8, 1.1), (4.8, -13.4, 0.8), (-12.6, -11.6, 1.0))): g.posa('p%d' % i, esfera(q(x, y, 3), r), '#8ffce8', w=1.0, res=0.1, emet=0.8)
            g.glow(q(0, -10, 4), 10, '#4fe6cf', 0.36)

    elif v == 'rusc':
        hexag = lambda r, a=0: [POLAR(r, a + 60 * i) for i in range(6)]
        if DARRERE:
            for i, (u, w) in enumerate([(u, w) for u in range(-3, 4) for w in range(-3, 4)]):
                x, y = 6.5 * (u + w * 0.5), 5.63 * w
                if not 9.0 < np.hypot(x, y) < 13.4 or (x > 6 and y < -4): continue
                peca('h%d' % i, hexag(3.75, 30), 1.6, q(x, y, -1.4), T, '#f0b23c', '#c67a1e', bis=0.5, r=0.2, s=i, brill=0.6); peca('f%d' % i, hexag(2.25, 30), 0.5, q(x, y, 0.4), T, '#7c4312' if (u * 2 + w) % 3 else '#ffd873', '#5a2f0e' if (u * 2 + w) % 3 else '#f0a92e', w=0.9, r=0.1, emet=0.0 if (u * 2 + w) % 3 else 0.5)
        else:
            def abella(n, x, y, k, a, m=1):
                G = gir(a); u = lambda s, t, d=0: q(x, y, 4) + G @ (A(s * m, t, d) * k); cos_ = ovoide(u(0, 0), A(3.9, 2.8, 2.6) * k, G)
                for j, (s, t, b, l) in enumerate(((-0.6, 3.6, 28, 3.6), (1.6, 3.4, -16, 3.0))): g.posa(n + 'a%d' % j, ovoide(u(s, t, 1.6), A(1.5, l, 0.35) * k, G @ rot((0, 0, 1), b * m)), '#e6f4f2', w=1.1, res=0.1, brill=0.9, emet=0.25)
                g.posa(n + 'c', cos_, '#f2b632', w=1.4, res=0.12, brill=0.5, pell=lambda V, N: np.where((np.abs((((V - u(0, 0)) @ G[:, 0]) * m / k + 5.0) % 2.7 - 1.35) < 0.66)[:, None], hexa('#2c1c1a'), hexa('#f6bd36'))); g.posa(n + 'h', esfera(u(3.7, 0.3), 1.7 * k), '#2c1c1a', w=1.2, res=0.11, brill=0.6); g.posa(n + 'f', con(u(-3.6, -0.2), u(-5.4, -0.6), 0.6 * k, 0.05), '#2c1c1a', w=0.9, res=0.09)
            abella('a', 8.4, -8.8, 1.12, 12, -1); abella('b', -10.4, -9.8, 0.72, -14, 1)
            for i, (x, l) in enumerate(((-2.2, 3.6), (1.6, 2.2))): g.posa('m%d' % i, U(con(q(x, -9.6, 3), q(x, -10.6 - l * 0.6, 3), 0.95, 0.8), esfera(q(x, -10.6 - l * 0.6, 3), 1.15), k=0.3), '#ffb52e', w=1.1, res=0.11, brill=1.0, emet=0.2)

    elif v == 'oliba':
        if DARRERE:
            for m in (-1, 1): ala('a%d' % m, 1.2 * m, -4.4, m, 0.92, ('#e2d0ae', '#a5815a', '#a87c52', '#6d4a34'))
        else:
            for m in (-1, 1):
                for i, (dx, l) in enumerate(((-2.5, 3.4), (0.0, 4.2), (2.5, 3.4))): P = [(6.4 * m + dx * 0.5, -13.0, 1.0), (6.4 * m + dx * 0.9, -10.6, 3.6), (6.4 * m + dx * 1.05, -10.4 + l * 0.55, 4.4)]; dit(g, 'd%d%d' % (m, i), cp(P), 0.95, 0.75, '#d8a04a', None, w=1.2); a, b = q(6.4 * m + dx * 1.05, -10.5 + l * 0.55, 4.4), q(6.4 * m + dx * 0.95, -8.9 + l, 3.4); g.posa('u%d%d' % (m, i), con(a, b, 0.72, 0.05), '#2a2028', w=1.0, res=0.1, brill=0.7)

    elif v == 'encenser':
        if DARRERE:
            for i, (P, r) in enumerate((([(-5.0, -4.0), (-11.0, -0.6), (-9.6, 5.0), (-13.0, 8.6), (-10.0, 12.6), (-7.4, 10.6)], 2.7), ([(1.0, 4.0), (-1.6, 8.0), (2.6, 10.6), (1.0, 13.6)], 2.3), ([(6.0, -3.0), (12.0, 0.6), (9.4, 5.6), (12.8, 9.0), (10.0, 12.8), (7.6, 11.0)], 2.8))): tira('f%d' % i, P, [r * 1.1, r, r * 0.8, r * 0.55, r * 0.3, 0.08], '#d9bfae', '#8d7468', emet=0.12)
            g.glow(q(0, -4, 0), 13, '#ff9a5a', 0.34)
        else:
            cadena(g, 'c', cp([(13.0 * np.cos(np.radians(a)), 1.0 + 12.6 * np.sin(np.radians(a)), 1.8 + 1.4 * np.sin(np.radians(180 - a))) for a in np.linspace(184, 300, 24)]), '#e0b25a', mida=1.75, w=0.95, gruix=0.24); o = q(9.0, -8.6, 3.4); G = gir(-8)
            g.posa('b', torn([(0, -4.4), (1.2, -4.3), (1.6, -3.6), (3.8, -2.0), (4.3, 0.0), (3.9, 0.9), (0, 0.9)], o, G), '#d39b3e', w=1.4, res=0.13, brill=0.6, pell=metall('#e0ae52', '#8c5f26')); g.posa('t', torn([(0, 1.1), (4.0, 1.1), (3.6, 2.6), (1.8, 4.0), (0.7, 4.6), (0.6, 5.6), (0, 5.7)], o, G), '#d39b3e', w=1.4, res=0.13, brill=0.6, pell=metall('#e0ae52', '#8c5f26'))
            for i, x in enumerate((-2.3, 0.0, 2.3)): g.posa('h%d' % i, ovoide(o + G @ A(x, -0.9, 3.75 - 0.28 * x * x), A(0.62, 0.95, 0.4), G), '#ffb24a', w=0.7, emet=1, res=0.09)
            g.fanal(o + G @ A(0, 0, 5), '#ff9a3a', 0.6, 7); g.glow(o + G @ A(0, 0, 5), 7, '#ff9a4a', 0.45)

    elif v == 'carambell':
        gl = lambda n, x, y, a, l, r, z, s: g.posa(n, gemma(q(x, y, z), T @ A(np.cos(np.radians(a)), np.sin(np.radians(a)), 0.12), l, r, 6, s, 0.42), '#9fe0ff', w=1.4, brill=0.8, emet=0.16, pell=taques('#b4ebff', '#58acdf', 2.6, 0.3, s, 0.14))
        if DARRERE:
            for i, (a, l, r) in enumerate(((92, 13.8, 3.1), (128, 14.4, 2.8), (160, 13.0, 2.6), (56, 14.4, 2.9), (24, 13.2, 2.6), (196, 13.0, 2.4), (346, 12.8, 2.3))): gl('c%d' % i, *POLAR(1.6, a), a, l - 1.2, r, -2.0 + 0.4 * (i % 3), 3 + i)
            g.glow(q(0, 6, 0), 14, '#8fdcff', 0.36)
        else:
            for i, (x, y, a, l, r) in enumerate(((8.6, -13.6, 74, 9.6, 2.2), (11.8, -12.8, 48, 6.6, 1.7), (5.2, -13.2, 108, 6.2, 1.7), (-10.4, -13.4, 104, 7.4, 1.9), (-12.4, -11.8, 142, 4.4, 1.3), (-7.4, -13.4, 66, 4.8, 1.4))): gl('c%d' % i, x, y, a, l, r, 3.0 + 0.3 * (i % 2), 5 + i)
            g.glow(q(8, -10, 4), 8, '#8fdcff', 0.4)

    elif v == 'molla':
        t = np.linspace(0, 1, 260); a = t * 2.5 * 2 * np.pi + np.pi / 2; r = 11.2 + 1.2 * np.abs(t - 0.5); P = np.stack([np.sin(a) * r, -12.6 + 11.6 * t, np.cos(a) * r], 1); m = (P[:, 2] < 0) if DARRERE else (P[:, 2] >= 0); I = np.flatnonzero(m); J = np.split(I, np.flatnonzero(np.diff(I) > 1) + 1)
        for i, L in enumerate(J):
            if len(L) > 5: g.posa('m%d' % i, tubm(P[max(0, L[0] - 2):L[-1] + 3], 1.3, 12), '#a9b9cf', w=1.35, brill=0.75, pell=taques('#b9c7da', '#6f83a2', 1.8, 0.24, 4, 0.1))

    elif v == 'guant':
        fe = lambda s: taques('#b4bac8', '#6a7081', 2.2, 0.28, s)
        if DARRERE:
            g.posa('p', rugos(caixa(q(9.4, -3.0, -2.6), (4.6, 8.8, 1.7), 1.5, T), 0.05, 1.5), '#8d93a3', w=1.5, res=0.17, brill=0.4, pell=fe(3)); peca('c', [(6.6, -14.0), (13.8, -14.0), (13.6, -8.0), (5.2, -8.0)], 2.2, q(0, 0, -1.4), gir(0), '#a1a7b6', '#5f6576', bis=0.6, brill=0.5, s=6)
            for i, x in enumerate((7.6, 10.0, 12.4)): reblo(g, 'r%d' % i, q(x, -11.0, 1.0), T[:, 2], '#e0b25a', r=0.95, w=0.9)
        else:
            for i, (y, l) in enumerate(((4.0, 0.92), (0.4, 1.0), (-3.2, 0.98), (-6.7, 0.86))):
                P = [q(12.7, y - 0.6, 0.6), q(11.9, y, 4.6), q(8.2 - 1.6 * (l - 0.9) * 10 * 0.6, y + 0.3, 6.2), q(4.8 / l, y + 0.2, 5.4)]
                for j in range(3): r0 = (1.75, 1.6, 1.4)[j]; g.posa('d%d%d' % (i, j), U(con(P[j], P[j + 1], r0, r0 * 0.86), k=0), '#aeb4c3', w=1.25, res=0.13, brill=0.55, pell=fe(3 + i + j))
                g.posa('n%d' % i, ovoide(P[1], A(1.95, 1.95, 1.6), T), '#d5dae4', w=1.1, res=0.13, brill=0.6)
            for j, (a, b, r0) in enumerate(((q(9.4, -12.0, 2.4), q(4.6, -12.6, 4.6), 1.95), (q(4.6, -12.6, 4.6), q(0.4, -10.4, 5.4), 1.65))): g.posa('t%d' % j, con(a, b, r0, r0 * 0.84), '#aeb4c3', w=1.25, res=0.13, brill=0.55, pell=fe(8 + j))
            g.posa('tn', ovoide(q(4.6, -12.6, 4.8), A(1.95, 1.95, 1.6), T), '#d5dae4', w=1.1, res=0.13, brill=0.6)

    elif v == 'espines':
        def sarment(n, P, r, k=1.0, pas=6, s=1):
            C = corba(np.array(P, float), pas=9); L = len(C); g.posa(n, rugos(tub(cp(C)[::2], r * 0.98, k=0.3), 0.07, 0.8, s) if False else tubm(cp(C), r * (0.85 + 0.25 * np.sin(np.arange(L) * 0.7 + s)), 9), '#6f7f3e', w=1.4, pell=taques('#83944a', '#4a3a2a', 1.6, 0.2, s, 0.12)); D = np.gradient(C, axis=0)
            for i in range(3, L - 3, pas): d = D[i] / np.linalg.norm(D[i]); m = 1 if (i // pas) % 2 else -1; e = A(-d[1], d[0], 0) * m; a = q(*(C[i] + e * r * 0.6)); b = q(*(C[i] + e * (r + 2.1 * k) + d * 0.8)); g.posa('%se%d' % (n, i), con(a, b, 0.66 * k, 0.05), '#d8c49a', w=0.95, res=0.09, pell=None if False else taques('#e2cfa4', '#a07a4c', 1.0, 0.3, 3))
        if DARRERE:
            sarment('a', [(12.4 * np.cos(x) * (1 + 0.05 * np.sin(3 * x)), 12.2 * np.sin(x) * (1 + 0.05 * np.cos(2 * x)), -1.4 + np.sin(2 * x)) for x in np.radians(np.linspace(-20, 250, 16))], 1.15, s=2)
            for i, (x, y, a) in enumerate(((-10.4, 9.6, 130), (11.0, 8.0, 40), (-13.0, -3.0, 190))): g.posa('f%d' % i, placa(llisa([(0, 0), (1.9, 1.7), (2.0, 3.8), (0, 6.4), (-2.0, 3.8), (-1.9, 1.7)], [0, 3]), 0.35, q(x, y, -0.4), gir(a - 90), r=0.1), '#7fa04a', w=1.2, res=0.13, pell=taques('#8fb256', '#4f6b30', 2.0, 0.3, i)); g.raya([q(x, y, 0.1) + gir(a - 90) @ A(0, t, 0) for t in (0.6, 3.0, 5.4)], 0.35)
        else:
            sarment('a', [(-13.6, -5.4, 0), (-9.0, -9.4, 3), (-2.0, -10.6, 4.2), (4.6, -10.4, 4), (8.0, -8.6, 3.6)], 1.15, pas=6, s=4); o = A(9.0, -8.4, 4.2)
            for i, (r, n_, gi, zz, co) in enumerate(((5.0, 5, 0, 0.0, '#8e1f34'), (3.7, 5, 36, 1.1, '#b22a44'), (2.3, 4, 10, 2.1, '#d24258'))):
                for j in range(n_): a = gi + j * 360 / n_; c_ = o + A(*POLAR(r * 0.5, a), zz); g.posa('r%d%d' % (i, j), ovoide(q(*c_), A(r * 0.56, r * 0.62, 0.85), gir(a - 90) @ rot((1, 0, 0), 24)), co, w=1.1, res=0.12, pell=taques(co, '#5f1226', 1.8, 0.34, i + j))
            g.posa('rc', ovoide(q(*(o + A(0, 0, 3.2))), A(1.1, 1.1, 0.7), T), '#f07a86', w=1.0, res=0.1)

    elif v == 'cor':
        if DARRERE:
            s = cor(1.46, (0, 0.2, -5.0)); g.posa('c', s, '#d2405c', w=1.7, res=0.18, brill=1.0, emet=0.14, pell=taques('#e0506a', '#93203c', 4.0, 0.3, 4)); clivellar(g, s, [(11.4, 8.8), (9.0, 5.4), (11.0, 2.6), (8.0, -1.0)], 0.6); clivellar(g, s, [(-10.6, 9.4), (-12.4, 6.0), (-10.0, 3.4)], 0.5); g.glow(q(0, 2, 0), 15, '#ff6f8a', 0.34)
        else:
            s = cor(0.54, tuple(q(8.8, -8.2, 3.6)), gir(-10)); g.posa('c', s, '#ff6f8a', w=1.5, res=0.12, brill=1.0, emet=0.25, pell=taques('#ff8aa0', '#d23a5a', 2.4, 0.3, 4))
            for i, (x, y, a, k) in enumerate(((-11.0, -10.4, 20, 1.0), (-7.4, -12.8, -40, 0.7), (11.8, -1.2, 60, 0.8))): peca('t%d' % i, np.array([(-1.6, -1.8), (1.4, -1.2), (0.4, 2.6)]) * k, 0.6, q(x, y, 3), gir(a), '#ff9ab0', '#e0506a', bis=0.3, r=0.05, emet=0.3, brill=0.9, w=1.1)
            g.glow(q(8.8, -8.2, 5), 7, '#ff6f8a', 0.4)

    elif v == 'bena':
        def vena(n, P, am, taca=None, s=1):
            C = corba(np.array(P, float), pas=10); D = np.gradient(C, axis=0); D[:, 2] = 0; D /= np.linalg.norm(D, axis=1)[:, None]; N = np.stack([-D[:, 1], D[:, 0], 0 * D[:, 0]], 1); u = np.linspace(-1, 1, 7); G = np.stack([cp(C + N * am * k + A(0, 0, 1) * (0.25 * (1 - k * k) + 0.12 * np.sin(np.arange(len(C)) * 0.9 + k * 2))[:, None]) for k in u], 1)
            def pell(V, X): b = taques('#ece0c8', '#bfae90', 1.8, 0.28, s, 0.12)(V, X); return b if taca is None else (lambda t: b * (1 - t) + hexa('#c0283a') * t)(st(taca[2], taca[2] * 0.62, np.linalg.norm(V - q(*taca[:2], 4), axis=1) + 0.7 * soroll3(V, 5))[:, None])
            g.posa(n, graella(G), '#ece0c8', w=1.35, pell=pell, rev='#a08f74'); [g.raya(cp(C[4:-4] + N[4:-4] * am * k + A(0, 0, 0.45)), 0.3, marge=0.8) for k in (-0.4, 0.35)]
        if DARRERE:
            vena('a', [(4.0, 5.0, -2), (9.0, 9.4, -1.4), (10.4, 12.0, -1), (13.8, 13.4, -1.2)], 1.8, s=3); vena('b', [(-5.0, 4.0, -2), (-10.4, 7.0, -1.2), (-13.6, 5.2, -1.6)], 1.8, s=4); vena('c', [(6, 4, -2.4), (11.4, 3.4, -1.6), (13.8, 6.4, -1.4)], 1.6, s=5); vena('d', [(-13.2, -12.6, -1.6), (-8.6, -9.2, -1.4), (0, -6, -2)], 1.7, s=6)
        else:
            vena('a', [(-12.6, -1.2, -1.0), (-9.6, -4.6, 3.0), (-1.0, -7.8, 4.8), (8.0, -9.8, 3.2), (12.4, -10.8, -0.6)], 1.75, s=1); vena('b', [(-12.0, -11.0, -0.6), (-7.0, -10.2, 3.6), (1.6, -7.8, 5.6), (9.2, -4.4, 3.6), (12.8, -2.0, -0.6)], 1.75, (4.6, -6.8, 2.7), 2)

    elif v == 'pedra':
        if DARRERE:
            peca('e', estel(4, 9.6, 1.5, 90), 0.8, q(8.0, 7.6, -1), gir(8), '#f4fbff', '#c4d8ee', w=1.2, r=0.05, emet=0.75); peca('f', estel(4, 5.0, 0.95, 90), 0.8, q(-10.4, 9.0, -1), gir(-6), '#eaf4ff', '#b4c8e2', w=1.1, r=0.05, emet=0.7); g.glow(q(8.0, 7.6, 0), 9, '#cfe4ff', 0.45)
        else:
            G = gir(20) @ rot((1, 0, 0), 26) @ rot((0, 1, 0), 14); o = q(-5.6, -9.6, 3); s = rugos(caixa(o, (7.4, 1.9, 2.8), 0.5, G), 0.09, 1.1, 3); y = lambda V: (V - o) @ G[:, 1]; a, b = taques('#93a6bf', '#647892', 2.0, 0.26, 3), taques('#c9b79a', '#94806a', 2.0, 0.26, 5)
            g.posa('p', s, '#93a6bf', w=1.5, res=0.14, pell=lambda V, N: np.where((y(V) > 0.1)[:, None], a(V, N), b(V, N)))
            for i, (x, y_, r) in enumerate(((4.4, -9.4, 3.4), (8.8, -6.0, 2.6), (9.8, -11.6, 3.0), (12.4, -2.2, 2.0))): estrella('s%d' % i, x, y_, r, '#ffc04a', '#ff7f1e', 3.4, k=4, d=0.28, an=12 * i)
            g.glow(q(8, -9.6, 5), 8, '#ff9a3a', 0.45)

    elif v == 'bossa':
        cu = lambda s: taques('#a06a44', '#633d28', 2.6, 0.28, s)
        if DARRERE:
            k = 13.0; P = llisa([(-k, -k + 1), (-k * 0.4, -k + 0.3), (k * 0.4, -k), (k - 0.6, -k + 0.8), (k, -k * 0.3), (k - 0.5, k * 0.4), (k - 0.2, k - 0.8), (k * 0.3, k - 0.2), (-k * 0.4, k), (-k + 0.6, k - 0.6), (-k + 0.2, k * 0.2), (-k + 0.4, -k * 0.4)], [0, 3, 6, 9]); s = placa(P, 1.1, q(0, 0, -1.8), T, r=0.5); g.posa('p', rugos(s, 0.08, 1.4), '#a06a44', w=1.6, res=0.17, pell=cu(4)); j = 11.3; n = 0
            for x0, y0, x1, y1 in ((-j, -j, j, -j), (j, -j, j, j), (j, j, -j, j), (-j, j, -j, -j)):
                for t in np.linspace(0.07, 0.93, 7): d = A(x1 - x0, y1 - y0, 0) / (2 * j); c_ = A(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, -0.6); g.posa('s%d' % n, con(q(*(c_ - d * 1.05)), q(*(c_ + d * 1.05)), 0.42, 0.42), '#f0dcae', w=0.8, res=0.1); n += 1
        else:
            G = gir(-24); o = q(3.4, -8.2, 4); u = lambda x, y, z=0: o + G @ A(x, y, z); C = np.array([(x, 0, 1.6 - 0.018 * x * x) for x in np.linspace(-16, 11.4, 26)]); H = np.stack([np.array([u(x, k * 2.3, z + 0.35 * (1 - k * k)) for x, _, z in C]) for k in np.linspace(-1, 1, 7)], 1); g.posa('c', graella(H), '#7a4a30', w=1.4, rev='#3a2118', pell=taques('#8a5638', '#4e2e20', 2.0, 0.28, 3)); [g.raya([u(x, k, z + 0.36) for x, _, z in C[2:-2]], 0.3, marge=0.6) for k in (-1.6, 1.6)]
            B = placa([(-3.6, -3.7), (3.6, -3.7), (3.6, 3.7), (-3.6, 3.7)], 0.75, u(5.2, 0, 2.3), G, r=0.5); g.posa('b', treu(B, placa([(-1.9, -2.2), (1.9, -2.2), (1.9, 2.2), (-1.9, 2.2)], 2.0, u(5.2, 0, 2.3), G, r=0.2)), OR, w=1.4, res=0.13, brill=0.7, pell=metall(OR, OR2)); g.posa('t', con(u(1.6, 0, 3.2), u(8.2, 0.2, 3.3), 0.62, 0.5), OR3, w=1.1, res=0.11, brill=0.7)

    elif v == 'pic':
        if DARRERE:
            G = gir(-45); u = lambda x, y, z=0: G @ A(x, y, 0) + T @ A(0, 0, z); g.posa('m', con(u(0, -17.0, -1.6), u(0, 13.0, -1.6), 1.45, 1.2), FU, w=1.5, res=0.15, pell=fusta(3, eix=(2, 2, 1))); t = np.linspace(-1, 1, 25); H = np.array([u(11.6 * x, 13.4 - 5.4 * x * x, -1.2) for x in t]); R = 2.1 * (1 - np.abs(t) ** 1.8 * 0.94)
            g.posa('c', tubm(H, R, 10), '#b9bfcd', w=1.6, brill=0.6, pell=taques('#c9cfdb', '#737a8c', 2.2, 0.28, 4)); g.posa('a', caixa(u(0, 13.0, -0.8), (2.5, 2.2, 2.4), 0.4, G), '#8d93a3', w=1.4, res=0.14, brill=0.4, pell=metall('#9aa0b0', '#5f6576'))
        else:
            for i, (x, y, r, z) in enumerate(((8.8, -9.6, 3.9, 3.0), (3.6, -11.6, 2.5, 3.4), (12.2, -5.6, 2.0, 3.0), (12.6, -12.2, 1.9, 4.2), (-0.6, -12.8, 1.4, 3.6))): g.posa('n%d' % i, cares(esfera(q(x, y, z), r), r * 0.55, r * 0.2, 4 + i, bloc=True), '#ffcf4a', w=1.45, res=0.13, brill=0.9, emet=0.12, pell=taques('#ffda62', '#c98a1e', 1.6, 0.26, 3 + i))
            estrella('b', 7.2, -7.0, 2.2, '#fffbe6', '#ffe9a0', 7.4, an=10, emet=1); g.glow(q(8.6, -9.4, 6), 7, '#ffcf4a', 0.4)

    elif v == 'esquitx':
        if DARRERE:
            n = 9; P = []
            for i in range(n): a = 90 + i * 360 / n; l = (13.9, 12.6, 13.8, 12.2, 13.6, 12.8, 13.9, 12.4, 13.4)[i]; P += [POLAR(9.2, a - 20), POLAR(l - 2.6, a - 6), POLAR(l, a), POLAR(l - 2.6, a + 6)]
            peca('a', llisa(P, [4 * i for i in range(n)]), 1.4, q(0, 0, -1), T, '#5cc4f4', '#2b86c8', bis=0.5, emet=0.25, brill=0.8)
            for i in range(n): x, y = POLAR(11.6, 90 + i * 360 / n); g.posa('b%d' % i, ovoide(q(x, y, 0.6), A(0.65, 1.35, 0.5), gir(i * 360 / n)), '#e6f8ff', w=0, emet=1, res=0.09)
        else:
            P = [(-13.8, -14.0), (13.8, -14.0), (13.8, -8.6), (11.6, -5.2), (8.8, -7.6), (6.0, -6.8), (3.4, -10.0), (-0.6, -11.6), (-4.2, -10.4), (-7.2, -11.8), (-10.6, -10.2), (-13.8, -11.6)]; peca('a', llisa(P, [0, 1, 3, 5, 8, 10]), 1.2, q(0, 0, 3), T, '#4db6ee', '#2478ba', bis=0.4, emet=0.2, brill=0.8)
            tira('e', [(3.2, -10.6, 4.6), (6.2, -8.0, 4.8), (9.0, -8.8, 4.8), (11.6, -6.6, 4.8), (13.0, -9.0, 4.6)], [0.05, 0.6, 0.6, 0.6, 0.05], '#eefaff', '#cdeeff', w=0, emet=1)
            for i, (x, y, r, a) in enumerate(((7.0, -3.2, 1.6, 16), (11.8, -0.6, 1.3, -10), (-10.8, -6.4, 1.4, 14))): G = gir(a); o = q(x, y, 3); g.posa('g%d' % i, U(esfera(o, r), con(o, o + G @ A(0, r * 2.3, 0), r * 0.8, 0.1), k=0.4), '#7fd6ff', w=1.2, res=0.1, brill=1.0, emet=0.3)

    elif v == 'ratxa':
        G = gir(38)
        if DARRERE:
            for i, (y, x0, x1, w, a, b) in enumerate(((9.4, -10.0, 9.6, 1.9, '#ff9a3a', '#e0521e'), (5.0, -15.5, 14.6, 2.7, '#ff6a2a', '#c8341a'), (0.0, -16.6, 17.4, 2.2, '#ffb84a', '#f07a24'), (-5.4, -15.4, 15.4, 2.8, '#ff6a2a', '#c8341a'), (-10.0, -9.0, 10.4, 1.9, '#ff9a3a', '#e0521e'))): peca('s%d' % i, [(x0, y), (x0 + (x1 - x0) * 0.62, y - w * 0.75), (x1 - 2.6, y - w), (x1, y), (x1 - 2.6, y + w), (x0 + (x1 - x0) * 0.62, y + w * 0.75)], 0.9, q(0, 0, -1.4 + 0.2 * (i % 2)), G, a, b, r=0.08, emet=0.5, w=1.35)
            g.glow(q(6, 6, 0), 12, '#ff8a3a', 0.36)
        else:
            for i, (k, z) in enumerate(((0.0, 3.0), (4.6, 3.6))): x, y = 6.2 + k * 0.79, -10.2 + k * 0.62; peca('c%d' % i, [(-2.2, -5.0), (0.8, -5.0), (3.8, 0), (0.8, 5.0), (-2.2, 5.0), (0.8, 0)], 1.0, q(x, y, z), G, ('#ff7a2a', '#ffc04a')[i], ('#d23c1a', '#ff8f2a')[i], bis=0.4, r=0.12, emet=0.55, w=1.4)
            g.glow(q(8.6, -8.6, 5), 7, '#ff8a3a', 0.4)

    elif v == 'emboscada':
        fe = lambda s: taques('#8f8aa0', '#514c60', 2.2, 0.26, s); s_ = 1 if DARRERE else -1; z = -1.6 if DARRERE else 3.4; A0, A1 = (16, 164) if DARRERE else (196, 344)
        g.posa('a', placa(sector(11.4, 13.8, A0, A1, 22), 1.1, q(0, 0, z), T, r=0.3, bisell=0.4), '#8f8aa0', w=1.5, res=0.15, brill=0.5, pell=fe(4))
        for i, a in enumerate(np.linspace(A0 + 12, A1 - 12, 7)): R = 7.0 if not DARRERE else 7.6; P = [POLAR(12.0, a - 7.6), POLAR(12.0, a + 7.6), POLAR(R, a)]; peca('d%d' % i, P if False else P[::-1] if s_ < 0 and False else P, 0.75, q(0, 0, z + 0.9), T, '#e2e4ee', '#9a9cb0', bis=0.35, r=0.06, brill=0.7, w=1.3, s=i)
        for i, a in enumerate((A0 + 1.5, A1 - 1.5)): g.posa('p%d' % i, ovoide(q(*POLAR(12.6, a), z + 1.0), A(1.9, 1.9, 1.3), T), '#b08cf0', w=1.3, res=0.12, brill=0.7, emet=0.12, pell=metall('#b79af0', '#6a4fae'))

    elif v == 'botes':
        if DARRERE:
            for m in (-1, 1): ala('a%d' % m, 3.2 * m, -5.2, m, 0.72, ('#f4faec', '#b7d4a4', '#a9d08e', '#6f9c5c'), 14)
        else:
            for i, (P, r) in enumerate((([(-13.6, -8.2), (-6.0, -8.8), (2.0, -9.0), (8.4, -8.0), (10.6, -5.2), (8.0, -3.8), (6.6, -5.6)], 1.25), ([(-10.4, -12.0), (-3.0, -12.4), (6.0, -12.2), (11.2, -11.4), (12.6, -9.0), (10.8, -8.0)], 1.05))): tira('v%d' % i, [p + (3.4,) for p in P], [0.08, r, r, r, r * 0.9, r * 0.6, 0.1], '#d9f0c4', '#9cc47c', w=1.2, emet=0.4)

    elif v == 'mussol':
        if DARRERE: g.posa('v', torn([(0, -0.5), (12.6, -0.5), (12.6, 0.5), (0, 0.5)], q(0, 0.6, -2.2), T @ rot((1, 0, 0), 90)), '#33405c', w=1.4, res=0.2, brill=0.5, pell=taques('#43547a', '#232c44', 5.0, 0.2, 4)); peca('l', [(-10.4, 3.0), (-3.0, 11.2), (-6.6, 10.0), (-10.0, 6.4)], 0.2, q(0, 0.6, -1.4), T, '#9fb6da', '#7f98c4', w=0, r=0.05, emet=0.5); g.posa('c', anella(q(10.4, -9.4, -1.0), 1.7, 0.6, T[:, 2]), OR, w=1.1, brill=0.6)
        else:
            g.posa('a', anella(q(0, 0.6, 2.4), 12.3, 1.15, T[:, 2]), OR, w=1.4, brill=0.7, pell=metall(OR, OR2, 5)); cadena(g, 'c', cp([(10.6, -9.8, 2.6), (12.6, -11.4, 2.8), (12.8, -13.8, 2.8)]), OR3, mida=1.7, w=0.9, gruix=0.24)
            for i, a in enumerate((58, 180, 302)): g.posa('b%d' % i, ovoide(q(12.3 * np.cos(np.radians(a)), 0.6 + 12.3 * np.sin(np.radians(a)), 3.0), A(1.7, 1.7, 1.2), T), OR3, w=1.1, res=0.12, brill=0.7)
            tira('l', [(9.0 * np.cos(np.radians(a)), 0.6 + 9.0 * np.sin(np.radians(a)), 3.0) for a in np.linspace(118, 152, 5)], [0.05, 0.55, 0.05], '#ffffff', '#e8f0ff', w=0, emet=1)

    elif v == 'trevol':
        def trevol(n, x, y, k, a, z, f=4):
            for i in range(f):
                G = gir(a + i * 360 / f); P = [(0, 0), (2.6, 2.4), (3.5, 5.0), (2.0, 6.5), (0, 5.5), (-2.0, 6.5), (-3.5, 5.0), (-2.6, 2.4)]; L = llisa([(u * k, w * k) for u, w in P], [0, 4]); peca('%sf%d' % (n, i), L, 0.6, q(x, y, z + 0.12 * i), G, '#5cc460', '#2f8a44', bis=0.3, r=0.12, w=1.25, s=3 + i); g.raya([q(x, y, z + 0.8 + 0.12 * i) + G @ A(0, t * k, 0) for t in (0.8, 3.0, 5.0)], 0.4, marge=0.7)
        if DARRERE:
            for n, x, y, k, a, f in (('a', -8.8, 8.0, 0.86, 20, 3), ('b', 9.2, 8.4, 0.80, -14, 3), ('c', -10.2, -8.6, 0.66, 60, 3), ('d', 1.0, 10.4, 0.5, 6, 3)): tira(n + 't', [(x * 0.3, y * 0.3, -2.4), (x * 0.7, y * 0.62, -2.2), (x, y, -1.8)], 0.6, '#3f8f4a', '#2a6636', w=1.0); trevol(n, x, y, k, a, -1.2, f)
        else: tira('t', [(8.6, -8.4, 2.8), (10.2, -12.0, 2.8), (12.6, -13.8, 2.6)], [0.75, 0.6, 0.5], '#4aa855', '#2f7a40', w=1.1); trevol('a', 8.4, -7.8, 0.88, 12, 3.2)

    elif v == 'rellotge':
        if DARRERE:
            Q = T @ rot((1, 0, 0), 90); g.posa('d', torn([(0, -0.8), (13.0, -0.8), (13.0, 0.4), (0, 0.4)], q(0, -0.4, -2.4), Q), '#efe2c4', w=1.0, res=0.2, pell=taques('#f2e6ca', '#cdb88e', 5.0, 0.3, 4)); g.posa('a', anella(q(0, -0.4, -1.6), 12.7, 1.05, T[:, 2]), OR, w=1.4, brill=0.7, pell=metall(OR, OR2, 5)); g.posa('c', con(q(0, 12.0, -1.6), q(0, 14.4, -1.6), 1.5, 1.7), OR, w=1.2, res=0.13, brill=0.6)
            for i in range(12): a = np.radians(90 - 30 * i); l = 2.3 if i % 3 == 0 else 1.3; e = A(np.cos(a), np.sin(a), 0); g.posa('m%d' % i, con(q(*(e * 11.0 + A(0, -0.4, -1.0))), q(*(e * (11.0 - l) + A(0, -0.4, -1.0))), 0.62 if i % 3 == 0 else 0.42, 0.5 if i % 3 == 0 else 0.36), '#2c2330', w=0, res=0.1)
        else:
            def busca(n, a, l, w): G = gir(a - 90); peca(n, [(-w * 0.55, -2.0), (w * 0.55, -2.0), (w * 0.5, l * 0.6), (w * 1.5, l * 0.74), (0, l), (-w * 1.5, l * 0.74), (-w * 0.5, l * 0.6)], 0.45, q(0, -0.4, 5.0), G, '#ffe19a', '#d39b3e', bis=0.15, r=0.06, w=1.25, brill=0.8, emet=0.15)
            busca('g', -58, 12.4, 1.25); busca('p', 206, 9.4, 1.45); g.posa('c', ovoide(q(0, -0.4, 5.8), A(1.6, 1.6, 0.9), T), OR3, w=1.1, res=0.1, brill=0.8)

    # --- Els de la 0.112 ---
    elif v == 'destral':
        if DARRERE:
            for m in (-1, 1):
                L0 = [(2.0, 5.0), (7.0, 6.0), (11.4, 13.2)]; T0 = [(11.4, 13.2), (14.0, 5.0), (14.0, -5.0), (11.4, -13.2)]; F = np.r_[corba(L0, pas=8)[:-1], corba(T0, pas=10)[:-1], corba([(a, -b) for a, b in L0[::-1]], pas=8)] * A(m, 1)
                K = np.r_[corba([(10.2, 9.6), (11.9, 4.6), (11.9, -4.6), (10.2, -9.6)], pas=10), corba(T0, pas=10)[::-1]] * A(m, 1); peca('a%d' % m, F[::-m], 1.4, q(0, 0, -1.6), T, '#8893a4', '#5a6474', bis=0.5, r=0.1, brill=0.5, m=3.2); peca('t%d' % m, K[::m], 0.5, q(0, 0, -0.2), T, '#eef2f7', '#c2cbd8', w=0, r=0.05, brill=0.6)
        else:
            G = gir(-38); g.posa('m', con(q(3.4, -13.0, 3), q(11.6, -2.6, 3), 0.95, 0.85), '#7a4e30', w=1.2, res=0.13, pell=taques('#8a5a38', '#472b1c', 1.6, 0.2, 4)); O = q(10.6, -4.0, 4.2)
            P = [(0, 2.2), (2.6, 2.4), (5.0, 4.4), (5.7, 0.4), (4.4, -4.4), (2.4, -1.8), (0, -1.8)]; g.posa('f', placa(P[::-1], 1.0, O, G, r=0.06, bisell=0.4), '#b8c2cf', w=1.3, res=0.1, brill=0.7, pell=taques('#e4eaf2', '#8d99aa', 1.8, 0.3, 4)); g.posa('l', caixa(O + G @ A(-0.4, 0.2, 0), (1.1, 2.1, 1.1), 0.25, G), OR, w=1.0, res=0.1, brill=0.6)

    elif v == 'pou':
        if DARRERE:
            for i in range(3):
                a = 40 + 120 * i; tira('v%d' % i, [POLAR(13.4 - 6.0 * t ** 1.4, a + 118 * t) for t in np.linspace(0, 1, 9)], [0.2, 1.9, 2.3, 1.6, 0.2], '#7a58ea', '#4a2fa6', w=1.4, emet=0.45); tira('w%d' % i, [POLAR(13.0 - 5.6 * t ** 1.4, a + 10 + 100 * t) + (1.8,) for t in np.linspace(0, 1, 9)], [0.05, 0.5, 0.6, 0.4, 0.05], '#efe6ff', '#cbb8ff', w=0, emet=1)
            g.glow(q(0, 0, -3), 13, '#7a5cff', 0.42)
        else:
            for i, (x, y, r) in enumerate(((-10.6, -9.6, 2.7), (-5.6, -11.9, 3.0), (0.2, -12.4, 2.8), (6.0, -11.7, 3.1), (11.0, -9.2, 2.6))): pedreta('p%d' % i, x, y, r, 2.2 + 0.3 * (i % 2), s=3 + i)

    elif v == 'gola':
        if DARRERE:
            for m in (-1, 1): C = corba([q(5.0 * m, 7.4, -1.6), q(9.4 * m, 6.4, -1.4), q(12.8 * m, 8.8, -1.0), q(13.0 * m, 13.6, -0.4)], pas=10); R = np.interp(np.linspace(0, 1, len(C)), [0, 0.4, 1], [2.7, 2.2, 0.15]); g.posa('b%d' % m, tubm(C, R, 12), '#6d5751', w=1.45, pell=taques('#83695f', '#382a2c', 2.0, 0.16, 4)); anells(g, C, R, 4, 0.45)
            for i, (x, y, l, w) in enumerate(((-11.0, -6.0, 7.0, 2.7), (11.2, -6.4, 7.4, 2.8), (-12.4, 0.4, 4.6, 1.9), (12.4, 0.0, 4.8, 2.0))): tira('f%d' % i, [(x * 0.62, y - 3.6, -2.0), (x * 0.95, y - 1.4, -2.0), (x * 1.0, y + l * 0.4, -2.0), (x * 1.08, y + l * 0.9, -2.0)], [0.5, w, w * 0.6, 0.1], '#ff9a2e', '#e0531c', w=1.35, emet=0.6)
            g.glow(q(0, -6, -3), 13, '#ff8a2a', 0.36)
        else:
            for i, (x, l) in enumerate(((-10.6, 3.6), (-7.0, 5.0), (-3.5, 3.8), (0, 4.6), (3.5, 3.8), (7.0, 5.0), (10.6, 3.6))): y = -13.2 + 0.028 * x * x; g.posa('d%d' % i, con(q(x, y, 2.6), q(x * 0.97, y + l, 3.0), 1.55, 0.1), '#f2e9d2', w=1.25, res=0.12, brill=0.3, pell=taques('#f6eeda', '#b8a888', 1.6, 0.22, 3 + i))
            g.posa('g', tubm(corba([q(-12.6, -9.6, 2.0), q(-7.0, -12.4, 2.4), q(0, -13.6, 2.6), q(7.0, -12.4, 2.4), q(12.6, -9.6, 2.0)], pas=10), 1.05, 10), '#d8cbb0', w=1.3, pell=taques('#e4d8be', '#8a7560', 2.0, 0.22, 4))

    elif v == 'ballesta':
        if DARRERE:
            C = corba([q(-13.2, -1.8, -1.6), q(-9.4, 7.0, -1.4), q(0, 11.4, -1.2), q(9.4, 7.0, -1.4), q(13.2, -1.8, -1.6)], pas=12); g.posa('a', tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.25, 0.5, 0.75, 1], [0.8, 1.6, 2.2, 1.6, 0.8]), 12), AC, w=1.5, brill=0.55, pell=metall(AC, AC2, 4))
            for m in (-1, 1): g.posa('c%d' % m, tubm(np.array([q(13.0 * m, -2.0, -1.8), q(6.4 * m, -6.4, -1.8), q(0, -11.4, -1.8)]), 0.5, 7), '#eadfc4', w=0.95, res=0.1); g.posa('p%d' % m, esfera(q(13.2 * m, -2.0, -1.4), 1.5), OR, w=1.1, res=0.11, brill=0.6)
            corda(g, 'l', [q(1.9 * np.cos(t) + 0.55 * (t - 9.4) * 0.6, 11.0 + 2.3 * np.sin(t), -1.0 + 1.6 * np.cos(t)) for t in np.linspace(0, 18.8, 46)], 0.6, '#b52c33', w=0.75)
        else:
            a, b = np.array((-2.6, -13.2)), np.array((12.6, -6.6)); d = (b - a) / np.linalg.norm(b - a); n = np.array((-d[1], d[0])); g.posa('t', con(q(*a, 3), q(*b, 3), 0.75, 0.75), '#c0915a', w=1.15, res=0.11)
            peca('u', [tuple(b + d * 1.4), tuple(b - d * 2.0 + n * 1.9), tuple(b - d * 1.0), tuple(b - d * 2.0 - n * 1.9)][::-1], 0.6, q(0, 0, 3.4), T, '#e6ecf3', '#8d99aa', w=1.15, r=0.05, brill=0.6)
            for s_ in (-1, 1): L = [a - d * 0.6, a + d * 3.6, a + d * 2.4 + n * s_ * 2.3, a - d * 1.8 + n * s_ * 2.3]; peca('v%d' % s_, [tuple(p) for p in (L[::-1] if s_ < 0 else L)], 0.4, q(0, 0, 3.2), T, '#c8343c', '#7a1f28', w=1.1, r=0.05)

    elif v == 'ninot':
        if DARRERE:
            Rn = np.random.default_rng(5); k = 0
            for a0, m in ((165, 9), (15, 9), (90, 8)):
                for i in range(m): a = a0 + (i - (m - 1) / 2) * 6.6 + Rn.uniform(-1.5, 1.5); l = Rn.uniform(12.6, 14.6); tira('p%d' % k, [POLAR(6.0, a0 + (a - a0) * 0.4) + (-2 + 0.1 * (i % 3),), POLAR(10.0, a0 + (a - a0) * 0.75) + (-2 + 0.1 * (i % 3),), POLAR(l, a) + (-2 + 0.1 * (i % 3),)], [1.15, 1.0, 0.25], '#ecd08a' if i % 3 else '#d3ab58', '#a8803c', w=1.05); k += 1
            for i, a in enumerate((165, 15, 90)): c_ = np.array(POLAR(8.6, a)); n = np.array((-np.sin(np.radians(a)), np.cos(np.radians(a)))); corda(g, 'c%d' % i, [q(*(c_ + n * 3.0 * np.cos(t)), -1.6 + 2.0 * np.sin(t)) for t in np.linspace(0, 12.6, 30)], 0.6, '#b52c33', w=0.75)
        else:
            G = gir(-16) @ rot((1, 0, 0), 16); o_ = q(8.4, -10.6, 2.6); ba = taques('#63505c', '#2e2430', 1.8, 0.2, 5)
            g.posa('a', torn([(0, -0.3), (5.6, -0.8), (6.0, -0.4), (5.4, 0.1), (2.6, 0.7), (0, 0.8)], o_, G), '#574550', w=1.35, res=0.12, pell=ba); g.posa('c', U(con(o_ + G @ A(0, 0.4, 0), o_ + G @ A(-0.4, 3.8, 0), 3.0, 2.3), ovoide(o_ + G @ A(-0.9, 5.0, 0), (1.9, 1.2, 1.7), G), k=0.8), '#574550', w=1.35, res=0.12, pell=ba); g.posa('v', aro(o_ + G @ A(0, 1.0, 0), 2.7, 3.35, 1.0, G), '#c8343c', w=1.0, res=0.1)
            for i, (x, y, a) in enumerate(((1.4, -11.8, 20), (2.4, -13.0, -8), (13.0, -13.2, -30))): d = np.array(POLAR(1.7, a)); tira('p%d' % i, [(x - d[0], y - d[1], 3), (x, y, 3.2), (x + d[0], y + d[1], 3)], [0.3, 0.6, 0.2], '#f0d690', '#b98f45', w=0.95)

    elif v == 'bessona':
        if DARRERE:
            for m in (-1, 1): crani(g, 'k%d' % m, q(8.2 * m, 6.6, -2.4), T @ rot((0, 0, 1), -16 * m), 0.98, BO if m < 0 else '#d9cbb0', w=1.3, ull='#8df0ff' if m < 0 else '#ffb03a', dents=4)
            g.glow(q(-8.2, 6.4, 1), 7, '#5fe6ff', 0.3); g.glow(q(8.2, 6.4, 1), 7, '#ffa040', 0.3)
        else:
            for i, (x, y, a) in enumerate(((6.4, -10.4, 34), (10.6, -8.4, -30))): g.posa('a%d' % i, anella(q(x, y, 2.6), 3.2, 0.78, T @ rot((0, 0, 1), a) @ rot((0, 1, 0), 34 if i else -34) @ A(0, 0, 1)), OR if i else AC, w=1.2, res=0.11, brill=0.7)

    elif v == 'malla':
        if DARRERE:
            for j in range(6):
                for i in range(6):
                    x, y = -11.0 + 4.4 * i + (1.1 if j % 2 else -1.1), 11.2 - 4.4 * j
                    if abs(x) < 13 and not (abs(x) < 5.5 and abs(y) < 5.5): g.posa('a%d%d' % (j, i), anella(q(x, y, -1.8 + 0.5 * ((i + j) % 2)), 2.35, 0.66, T @ rot((1, 0, 0), 20 if j % 2 else -20) @ A(0, 0, 1)), AC if (i + j) % 3 else '#c3ccd8', w=1.05, res=0.12, brill=0.55)
        else:
            C = corba([q(-12.6, -9.4, 2.4), q(-6.4, -11.2, 3.0), q(0, -11.8, 3.2), q(6.4, -11.2, 3.0), q(12.6, -9.4, 2.4)], pas=10); g.posa('c', tubm(C, 1.5, 11), CU, w=1.3, pell=taques('#8a5638', '#3a221a', 2.0, 0.2, 4))
            for i, x in enumerate((-9.0, -3.2, 3.2, 9.0)): g.posa('r%d' % i, esfera(q(x, -11.6 + 0.018 * x * x, 4.5), 1.15), OR3, w=0.95, res=0.1, brill=0.7)

    elif v == 'metxa':
        if DARRERE:
            corda(g, 'm', [q(*POLAR(12.6 - 0.0 * t, 70 - 57.3 * t), -1.8) for t in np.linspace(0, 5.0, 60)], 1.35, '#8f3a34', w=0.95); p = POLAR(12.6, 78)
            estrella('s', p[0], p[1], 5.2, '#ffb03c', '#ff7a1e', 0.2, k=9, d=0.45); estrella('t', p[0], p[1], 3.1, '#fff6d6', '#ffe08a', 1.2, k=7, d=0.5, an=20, emet=1); g.glow(q(p[0], p[1], 2), 9, '#ff9a3a', 0.55)
            for i, (x, y, r) in enumerate(((-4.4, 12.6, 0.8), (-6.6, 9.8, 0.6), (8.6, 13.0, 0.7), (3.4, 6.4, 0.5))): g.posa('x%d' % i, esfera(q(x, y, 1), r), '#ffd98a', w=0.9, res=0.1, emet=1)
        else:
            for i, (x, y, r) in enumerate(((-9.4, -9.4, 3.4), (-3.4, -12.2, 2.4), (9.6, -10.2, 3.0))): estrella('e%d' % i, x, y, r, '#ff9a3a', '#e8561e', 2.4, k=7, d=0.48, an=13 * i, emet=0.7); estrella('f%d' % i, x, y, r * 0.55, '#fff0b8', '#ffd98a', 3.2, k=6, d=0.5, emet=1)

    elif v == 'pota':
        if DARRERE:
            C = [(12.4 * np.cos(a), 0.6 + 12.4 * np.sin(a), -1.8) for a in np.radians(np.linspace(-20, 200, 30))]; cadena(g, 'c', cp(C), OR, mida=2.3, w=1.05, gruix=0.36); g.posa('m', ovoide(q(0, 13.0, -1.0), A(1.7, 1.7, 1.2), T), '#c8343c', w=1.1, res=0.11, brill=0.9)
        else:
            G = T @ rot((0, 0, 1), 40); o_ = A(7.4, -6.6, 0); u = lambda x, y, z=0.0: q(*o_[:2], 3.0) + G @ A(x, y, z); s_ = U(con(u(0, 2.6), u(0, -1.4), 1.9, 2.3), ovoide(u(0.2, -3.6, 0.3), (2.7, 3.2, 2.4), G), k=1.2)
            for x in (-1.6, 0.2, 2.0): s_ = U(s_, ovoide(u(x, -6.0, 1.2), (1.05, 1.6, 1.0), G), k=0.5)
            g.posa('p', rugos(s_, 0.16, 0.9, 5), '#d9cbb2', w=1.35, res=0.12, pell=taques('#e0d3bb', '#957f66', 1.3, 0.2, 6)); g.posa('o', con(u(0, 2.4), u(0, 5.0), 2.3, 1.7), OR, w=1.15, res=0.11, brill=0.7)
            for i, x in enumerate((-1.6, 0.2, 2.0)): g.posa('u%d' % i, con(u(x, -7.0, 1.6), u(x + 0.1, -8.9, 1.8), 0.5, 0.06), '#3a3036', w=0.75, res=0.08)
    return g


NOMS = {'ic_m%s_%s' % (c, k): '%s_%s' % (c, k) for c in 'bf' for k in 'espurna baldufa polvora tro martell escut tall oli fona cometa ganivet fantasma rusc oliba encenser carambell molla guant espines cor bena pedra bossa pic esquitx ratxa emboscada botes mussol trevol rellotge destral pou gola ballesta ninot bessona malla metxa pota'.split()}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
