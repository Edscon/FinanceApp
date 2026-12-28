# El Soldat esquelet: li van dir que fes guàrdia fins que tornessin a buscar-lo. Encara la fa. El casc no era seu.
import sys
from heroi import *
OS_, OS2, FER, FER2, FER3, ROV, VER, VER2, CUI, CUI2, FUS, FUS2, OR, OR2, NEG, LL = '#dfd5bd', '#7f715f', '#737887', '#262833', '#b3bac8', '#84492c', '#7d2434', '#320c1a', '#5e4130', '#281a18', '#6a4c34', '#2e1f18', '#c0903e', '#66441e', '#0f0d14', '#4fa8ff'
FO = ('#1f6ae0', '#62bcff', '#e6f6ff'); osp = taques(OS_, OS2, 1.7, 0.18, 6)
def ferro(s=1, rov=0.10, k=0.5):
    def f(V, N): C = hexa(FER2) + (hexa(FER) - hexa(FER2)) * st(-0.45, 0.35, soroll3(V * k, s) + 0.5 * N[:, 1] + 0.12)[:, None]; C = C + (hexa(FER3) - C) * (st(0.40, 0.85, N[:, 1] + 0.5 * soroll3(V * 0.6, s + 4)) * 0.5)[:, None]; return C + (hexa(ROV) - C) * (st(0.25, 0.5, soroll3(V * 0.45, s + 9) + rov) * 0.75)[:, None]
    return f

def capell(g, c, T, k=1.0):
    """Un capell de ferro d'ala ampla, dues talles gros, rovellat i amb un trau d'espasa."""
    X = lambda *v: c + T @ (A(*v) * k); P = [(0, 0.2), (4.7, 0.0), (8.6, -2.0), (9.1, -1.7), (8.8, -1.0), (5.5, 1.3), (5.4, 2.4), (4.7, 5.0), (3.0, 6.9), (1.0, 7.8), (0, 8.0)]; s = torn([(r * k, y * k) for r, y in P], c, T, ang=lambda a, r, y: 1 + 0.03 * np.sin(5 * a + 1)); s = treu(s, placa([(-0.45 * k, -1.0 * k), (0.45 * k, -1.0 * k), (0.8 * k, 4.4 * k), (-0.7 * k, 4.8 * k)], 3.2 * k, X(3.4, 3.8, 4.4), T @ rot((0, 1, 0), 38) @ rot((0, 0, 1), -24), r=0.05), k=0.1); g.posa('cas', s, FER, w=1.35, brill=0.5, res=0.13, rev='#12101a', pell=ferro(3))
    g.posa('cav', torn([(5.0 * k, 1.0 * k), (5.95 * k, 1.1 * k), (5.95 * k, 1.9 * k), (5.0 * k, 2.1 * k)], c, T), ROV, w=0.9, res=0.12, brill=0.3, pell=ferro(7, 0.4)); [reblo(g, 'cr%d' % i, X(5.85 * np.sin(a), 1.5, 5.85 * np.cos(a)), T @ A(np.sin(a), 0, np.cos(a)), OR, 0.42 * k, 0.5) for i, a in enumerate(np.radians(np.arange(-100, 101, 40)))]
    g.posa('cre', tubm(corba([X(0, 5.0, 4.9), X(0, 7.4, 2.6), X(0, 8.3, 0), X(0, 7.4, -2.8)], pas=6), 0.55 * k, 8), FER, w=0.85, brill=0.5, pell=ferro(5)); return X

def testa(g, c, T, cara='', k=1.0):
    ob = {'a': 1.0, 'f': 0.0}.get(cara, 0.0); M = T; s, q = crani(g, 'cr', c, M, k * 1.18, OS_, w=1.15, barra=True, ull=None, dents=6, pell=osp, fons='#0c0a14'); K = 1.18 * k; X = lambda *v: c + T @ (A(*v) * K)
    for x in (-1, 1): r = {'f': 0.55}.get(cara, 1.0); p = X(1.66 * x, -0.15, 3.7); g.posa('ui%d' % x, ovoide(p, A(0.85, 0.72 * r, 0.3) * K, T @ rot((0, 0, 1), 16 * x)), FO[1], w=0, emet=1, ombra=0, res=0.07); g.posa('up%d' % x, ovoide(p + T @ A(0, 0, 0.25), A(0.42, 0.36 * r, 0.2) * K, T), FO[2], w=0, emet=1, ombra=0, res=0.05); g.glow(p + T @ A(0, 0, 0.8), 3.0 * K, LL, 0.6)
    g.raya([toca(s, X(x, y, 0), T @ A(0, 0, -1))[0] for x, y in ((-2.9, 2.9), (-2.3, 2.0), (-2.8, 1.4))], 0.7, marge=1.2); capell(g, X(0.3, 2.7, -0.7), T @ rot((0, 0, 1), -8) @ rot((1, 0, 0), -5), 0.98 * k); g.posa('bar', cinta(corba([X(4.3, 2.4, 0.6), X(4.1, -2.6, 0.8), X(2.4, -6.6, 1.6), X(0, -7.6, 2.2), X(-2.4, -6.6, 1.6), X(-4.1, -2.6, 0.8), X(-4.3, 2.4, 0.6)], pas=6), 0.95 * k, np.array([T @ A(np.sin(a), -0.2, 0.7) for a in np.linspace(1.4, -1.4, 37)]), 0.35), CUI, w=0.75, pell=drap(CUI, CUI2, 4)); return X

def alabarda(g, m, d, n, baix, dalt, k=1.0):
    """Alabarda de lleva: el pal, tort i embenat; la fulla, amb més osques que tall."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, z=0.0: m + B @ A(x, y, z); t = np.linspace(-baix, dalt, 28); g.posa('pal', tubm(np.array([w_(0.5 * np.sin(y * 0.16 + 1.0), y, 0.2 * np.sin(y * 0.3)) for y in t]), 0.88 * k + 0.07 * np.sin(t * 1.6), 10), FUS, w=1.1, pell=taques('#7c5b40', FUS2, 1.7, 0.2, 3, 0.12, (0.6, 2.4, 0.6))); Y = lambda x, y: (x * k + 0.3, dalt + y * k)
    F = [Y(0.6, -3.4), Y(3.0, -4.6), Y(6.8, -6.8), Y(6.2, -4.0), Y(7.4, -2.6), Y(7.0, -0.4), Y(7.9, 0.8), Y(7.3, 3.8), Y(4.0, 2.4), Y(0.6, 2.6)]; g.posa('ful', placa(F, 0.95 * k, m, B, r=0.05, bisell=0.7), FER3, w=1.25, brill=0.65, res=0.13, pell=ferro(12, -0.05)); C = [Y(-0.6, 1.4), Y(-2.6, 0.8), Y(-5.0, -1.8), Y(-6.4, -5.2), Y(-3.8, -3.2), Y(-2.2, -1.4), Y(-0.6, -1.2)]; g.posa('gan', placa(C, 0.7 * k, m, B, r=0.05, bisell=0.6), FER, w=1.1, brill=0.55, res=0.12, pell=ferro(13, 0.05))
    p = w_(*Y(0, 2.0)); g.posa('pic', placa([(x * k, y * k) for x, y in ((-0.8, 0), (-1.5, 2.4), (-0.6, 5.0), (0.2, 11.6), (0.9, 5.0), (1.5, 2.4), (0.8, 0))][::-1], 0.8 * k, p, B, r=0.05, bisell=0.6), FER3, w=1.15, brill=0.7, res=0.12, pell=ferro(14, -0.05)); g.posa('cub', torn([(0, -4.6 * k), (1.35 * k, -4.6 * k), (1.7 * k, -1.0 * k), (1.75 * k, 1.6 * k), (1.1 * k, 2.8 * k), (0, 2.8 * k)], w_(*Y(0, 0)), B), FER, w=1.05, brill=0.4, res=0.12, pell=ferro(15, 0.2))
    [g.posa('be%d' % i, torn([(0.85 * k, -0.55), (1.45 * k, -0.45), (1.45 * k, 0.45), (0.85 * k, 0.55)], w_(0.3, dalt - (7.0 + 1.05 * i) * k), B @ rot((0, 0, 1), 9 * (-1) ** i)), VER, w=0.8, res=0.1, pell=drap(VER, VER2, 4 + i)) for i in range(3)]; q = w_(-0.7, dalt - 8.6 * k, 0.6); return w_, q

def rodella(g, c, T, k=1.0):
    """Escut rodó de fustes: li'n falta un tros, i les altres aguanten perquè no han rebut l'ordre de caure."""
    X = lambda x, y, z=0.0: c + T @ (A(x, y, z) * k); R = 7.4
    for i in range(5):
        x0 = -R + 2 * R * i / 5; x1 = x0 + 2 * R / 5 - 0.12; f = lambda x: np.sqrt(max(R * R - x * x, 0.2)); xs = np.linspace(x0, x1, 5); up = [(x, f(x)) for x in xs]; dn = [(x, -f(x)) for x in xs[::-1]]
        if i == 4: up = [(x, f(x) * 0.42 - 0.9 * (j % 2)) for j, x in enumerate(xs)]
        if i == 1: dn = [(x, -f(x) * 0.80 + 0.8 * (j % 2)) for j, x in enumerate(xs[::-1])]
        g.posa('ta%d' % i, placa([(x * k, y * k) for x, y in up + dn], 0.75 * k, c + T @ A(0, 0, 0.12 * (-1) ** i), T @ rot((0, 0, 1), 0.8 * (-1) ** i), r=0.1), FUS, w=1.1, res=0.14, pell=lambda V, N, i=i: (lambda q, C: np.where((np.abs(np.hypot(q[:, 0], q[:, 1]) / k - 4.7) < 0.85)[:, None] & (soroll3(V * 0.7, 9) > -0.25)[:, None], drap(VER, VER2, 5, 0.5)(V, N), C))((V - c) @ T, taques('#7a583c', FUS2, 1.5, 0.2, 5 + i, 0.12, (0.5, 3, 0.5))(V, N)))
    a_ = np.radians(np.linspace(62, 372, 40)); g.posa('vo', tubm(np.array([X(R * np.sin(a), R * np.cos(a), 0.2) for a in a_]), 0.72 * k, 8), FER, w=1.1, brill=0.45, pell=ferro(18, 0.15)); g.posa('bo', torn([(0, 0), (3.0 * k, 0), (2.8 * k, 1.0 * k), (1.7 * k, 2.2 * k), (0, 2.6 * k)], X(0, 0, 0.6), T @ rot((1, 0, 0), 90)), FER, w=1.15, brill=0.55, res=0.12, pell=ferro(19)); [reblo(g, 'rb%d' % i, X(2.4 * np.sin(a), 2.4 * np.cos(a), 1.3), T @ A(0, 0, 1), OR, 0.38 * k, 0.5) for i, a in enumerate(np.radians(np.arange(0, 360, 60)))]
    g.posa('fl', con(X(3.4, -3.6, 0.6), X(7.4, -0.4, 7.2), 0.33 * k, 0.3 * k), '#9a7a52', w=0.8, res=0.08); return X

def fes(pose=''):
    g = Figura(gir=-24, cap=8, U=88, y0=60, alt=68); o = cosse(pose, a=(0.8, -0.4, 0.8)); z = tria(pose, q=0, a=-2.0, f=2.6, c=-1.0, d=0.8)
    pel = A(0, 12.6, 0) + o * 0.75; pit = A(0, 19.6, 0) + o
    # botes massa grosses, i a dins, només os
    for s, (p, a, t) in zip((-1, 1), peus(pose, 4.0, 4.6)):
        n0 = marca(g); t0 = bota(g, 'bo%d' % s, A(p[0], 0, p[2]), a, CUI, 1.95, 3.0, punta=1.05); Q0 = rot((0, 1, 0), a); g.posa('do%d' % s, treu(torn([(0, -1.0), (2.5, -1.0), (3.4, 1.4), (2.9, 1.8), (0, 1.8)], t0, Q0), torn([(0, 0.4), (2.4, 0.6), (2.7, 2.4), (0, 2.4)], t0, Q0)), CUI, w=1.05, res=0.13, rev='#140d10', pell=drap('#6d4c38', CUI2, 6 + s)); g.posa('he%d' % s, cinta(corba([A(p[0], 0, p[2]) + Q0 @ A(-2.0, 3.0, 1.6), A(p[0], 0, p[2]) + Q0 @ A(0, 3.2, 2.9), A(p[0], 0, p[2]) + Q0 @ A(2.0, 3.0, 1.6)], pas=5), 1.0, Q0 @ A(0, 0.3, 1), 0.4), CUI2, w=0.8)
        m = mou(g, n0, Q0 @ rot((1, 0, 0), t) @ Q0.T, A(p[0], 0, p[2]) + Q0 @ A(0, 0, 4.4), A(0, p[1] * 0.35, 0)) if t else (lambda q: q); an = m(t0); hp = pel + A(2.8 * s, -1.6, 0.2); ge = (an + hp) / 2 + A(0.9 * s, 0.6, 1.9); os(g, 'ti%d' % s, an, ge, 0.95, OS_, w=1.0, cap=1.6); os(g, 'fe%d' % s, ge + A(0, 0.4, 0), hp, 1.1, OS_, w=1.0, cap=1.6)
    g.posa('pel', treu(U(ovoide(pel, (4.4, 2.3, 2.6)), *[con(pel + A(2.4 * s, 0.6, 0), pel + A(4.4 * s, 2.0, -0.4), 1.4, 0.9) for s in (-1, 1)], k=0.8), *[ovoide(pel + A(1.7 * s, -0.4, 2.2), (0.9, 0.8, 1.4)) for s in (-1, 1)], k=0.2), OS_, w=1.1, res=0.13, pell=osp)
    E = corba([pel + A(0, 1.0, -0.6), (pel + pit) / 2 + A(0, -0.4, 0.3), pit + A(0, 0, -2.0), pit + A(0, 6.4, -0.6) + o * 0.1], pas=7); [g.posa('ve%d' % i, U(ovoide(p, (1.35, 0.78, 1.25)), con(p, p + A(0, -0.2, -2.0), 0.6, 0.25), k=0.3), OS_, w=0.85, res=0.12, pell=osp) for i, p in enumerate(E[1::2])]
    # la gàbia de costelles i, a dins, el que el fa anar
    fl = pit + A(0, -2.6, 0.2); flama3(g, 'cor', fl, 8.4 * tria(pose, q=1, a=1.25, f=0.75), FO, 1.35, -0.06 * z); g.glow(pit + A(0, 0.4, 2), 9.0, LL, 0.55); g.fanal(pit + A(0, 0.4, 0.6), LL, 0.9, 13)
    for i, (y, r, zf) in enumerate(((4.0, 3.9, 3.0), (2.0, 5.0, 3.7), (-0.2, 5.5, 4.0), (-2.4, 5.3, 3.7), (-4.4, 4.5, 2.8))):
        for s in (-1, 1):
            if i == 3 and s == 1: P = corba([pit + A(0.4 * s, y + 0.8, -2.0), pit + A(r * 0.95 * s, y + 0.5, -1.2), pit + A(r * 0.98 * s, y - 0.3, 1.4)], pas=8)
            else: P = corba([pit + A(0.4 * s, y + 0.8, -2.0), pit + A(r * 0.85 * s, y + 0.8, -2.2), pit + A(r * 1.05 * s, y, 0.6), pit + A(r * 0.62 * s, y - 0.9, zf), pit + A((0.6 + 0.35 * max(i - 2, 0)) * s, y - 0.7, zf + 0.6)], pas=7)
            g.posa('co%d%d' % (i, s), tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.5, 1], [0.62, 0.74, 0.55]), 9), OS_, w=0.95, pell=osp)
    g.posa('est', rugos(con(pit + A(0, 4.0, 3.4), pit + A(0, -2.0, 4.6), 1.05, 0.7), 0.1, 1.2, 4), OS_, w=0.95, res=0.12, pell=osp)
    for s in (-1, 1): g.posa('cla%d' % s, tubm(corba([pit + A(0.6 * s, 4.8, 3.2), pit + A(3.6 * s, 5.4, 2.4), pit + A(7.0 * s, 4.6, 0.4)], pas=6), 0.72, 9), OS_, w=0.95, pell=osp)
    # el que en queda, de l'uniforme: mig tabard, el cinturó de través i la bufanda
    G = vestit(ovoide(pel + A(0, -0.4, 0), (5.0, 3.0, 3.6)), pel[1] + 0.4, 2.6, (5.6, 4.4), (8.6, 7.0), (pel[0], pel[2]), (z * 0.4, -0.4), 1.0, 8, nu=76, nv=22, s=9, a0=14, a1=300, vent=(z * 1.4, 0, -2.5), passos=180); g.posa('tab', graella(esparraca(fina(G, 4), 0.42, 11, 7)), VER, rev=VER2, w=1.2, plec=0.36, pell=drap(VER, VER2, 5, 0.40, -0.05, 0.45)); C0 = pel + A(0, 0.5, 0); T1 = rot((0, 0, 1), 9); g.posa('cnt', torn([(4.4, -1.0), (6.1, -0.9), (6.2, 0), (6.1, 0.9), (4.4, 1.0)], C0, T1).escala((1, 1, 0.82), C0), CUI, w=1.05, res=0.13, pell=drap(CUI, CUI2, 3)); g.posa('siv', treu(caixa(C0 + T1 @ A(0.6, 0, 5.1), (1.6, 1.5, 0.4), 0.2, T1), caixa(C0 + T1 @ A(0.6, 0, 5.1), (0.8, 0.7, 2), 0.1, T1)), OR, w=0.95, brill=0.5, res=0.1, pell=taques(OR, OR2, 1.6, 0.2, 5))
    b0 = C0 + T1 @ A(4.6, -0.6, 3.0); g.posa('bos', rugos(caixa(b0 + A(0, -2.0, 0.6), (1.7, 1.9, 1.0), 0.7, T1), 0.15, 1.4, 3), CUI, w=1.0, res=0.12, pell=drap('#6d4c38', CUI2, 7)); g.posa('bot', ovoide(b0 + A(0, -2.0, 1.8), (0.45, 0.45, 0.3)), OR, w=0.7, brill=0.5, res=0.07)
    g.posa('buf', rugos(torn([(1.8, -1.2), (4.6, -1.4), (5.2, 0.0), (4.2, 1.4), (1.8, 1.4)], pit + A(0, 6.2, 0.4), rot((1, 0, 0), 8)), 0.35, 1.8, 5), VER, w=1.15, res=0.14, pell=drap(VER, VER2, 6, 0.45)); q0 = pit + A(-3.0, 6.0, -3.0); cinta_vent(g, 'bv', [q0, q0 + A(-4.0, -1.6, -2.4), q0 + A(-8.4 - z * 0.8, -4.4 + 0.4 * z, -3.2), q0 + A(-12.2 - z * 1.2, -5.0 + z, -3.8)], 2.4, VER, VER2, s=6, w=1.1)
    cc = pit + A(0, 13.2, 1.4) + o * 0.35; T = rot((0, 0, 1), tria(pose, q=-4, a=-9, f=13, c=-7, d=1)) @ rot((0, 1, 0), tria(pose, q=8, a=4, f=2, c=7, d=9)) @ rot((1, 0, 0), tria(pose, q=8, a=8, f=-8, c=10, d=8)); testa(g, cc, T, pose, 1.0)
    def brac(n, s, sh, co, m, d, rb, guant):
        wr = puny(g, 'm' + n, m, d, m - co, CUI if guant else OS_, rb, 1.62 if guant else 1.5, ma=s, w=0.95); os(g, 'hu' + n, sh, co, 1.0, OS_, w=1.0, cap=1.6); u = (wr - co) / np.linalg.norm(wr - co); e = base(u)[:, 0]; [g.posa('ra%s%d' % (n, i), con(co + e * 0.62 * i, wr + e * 0.55 * i, 0.62, 0.55), OS_, w=0.9, res=0.11, pell=osp) for i in (-1, 1)]
        if guant: g.posa('gu' + n, treu(con(wr - u * 0.4, wr - u * 3.4, 1.7, 2.7), con(wr - u * 2.6, wr - u * 4.2, 1.5, 2.6)), CUI, w=1.0, res=0.12, rev='#140d10', pell=drap('#6d4c38', CUI2, 9))
    sh = pit + A(7.0, 4.2, 0); co, m, d = gest(pose, q=((11.4, 15.6, 0.8), (14.6, 16.4, 6.6), (0.06, 1, 0.02)), a=((12.6, 20.4, -2.0), (15.2, 22.0, 3.8), (-0.50, 1, 0.30)), f=((12.0, 16.4, 0.4), (15.6, 17.8, 5.0), (0.36, 1, -0.05)), c=((11.2, 15.6, -0.2), (14.0, 16.0, 5.4), (0.13, 1, 0.05)), d=((11.6, 15.8, 1.8), (14.8, 16.6, 7.6), (0.0, 1, -0.02))); co, m = co + o, m + o; d /= np.linalg.norm(d); w_, q = alabarda(g, m, d, (-0.25, 0, 1), tria(pose, q=15.6, a=14.0, f=15), tria(pose, q=26.0, a=21.0, f=24.0), 1.0); cinta_vent(g, 'ba', [q, q + A(-2.4, -1.4, 0.4), q + A(-4.4 - z * 0.6, -4.0 + 0.4 * z, 0.2)], 1.5, VER, VER2, s=3); brac('1', 1, sh, co, m, d, 0.95, True)
    g.posa('hom', torn([(0, -1.6), (4.0, -2.0), (4.4, -1.3), (3.7, 0.9), (2.0, 2.6), (0, 3.1)], sh + A(0.9, 0.6, 0), rot((0, 0, 1), -24)), FER, w=1.2, brill=0.5, res=0.13, pell=ferro(22)); g.posa('hoc', torn([(0, -3.0), (3.5, -3.3), (3.9, -2.7), (3.2, -1.2), (0, -1.0)], sh + A(1.1, 0.2, 0), rot((0, 0, 1), -20)), FER, w=1.1, brill=0.5, res=0.13, pell=ferro(23, 0.25))
    sh = pit + A(-7.0, 4.2, 0); co, m, d = gest(pose, q=((-11.6, 14.8, 0.6), (-12.8, 11.4, 5.4), (0.1, 1, 0.1)), a=((-12.4, 16.0, -1.6), (-15.6, 13.6, 2.8), (0.2, 1, 0.1)), f=((-11.6, 16.8, 1.6), (-12.6, 18.4, 6.8), (0.1, 1, 0.0)), c=((-11.4, 14.8, 1.8), (-12.2, 11.4, 7.0), (0.1, 1, 0.1)), d=((-11.8, 15.0, -0.4), (-13.4, 11.6, 4.2), (0.1, 1, 0.1))); co, m = co + o, m + o; d /= np.linalg.norm(d); brac('2', -1, sh, co, m, d, 0.6, False); TS = rot((0, 1, 0), tria(pose, q=-26, a=-34, f=-14, c=-22, d=-28)) @ rot((0, 0, 1), tria(pose, q=-6, a=4, f=16, c=-4, d=-8)) @ rot((1, 0, 0), -6); rodella(g, m + TS @ A(-0.4, 0.2, 2.8), TS, 0.98)
    return g

NOMS = {'soldat': '', 'soldat_a': 'a', 'soldat_f': 'f', 'soldat_c': 'c', 'soldat_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
