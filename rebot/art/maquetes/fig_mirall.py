# El Mirall: fa dos-cents anys que és mort i encara no s'ho creu; s'ho mira cada dues passes. Al mirall encara hi surt viu.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-28, cap=7); CAS, CAS2, FOL, OS, PERR, OR, CRI = '#5f4486', '#3f2c60', '#e2dbe0', '#ddd0b8', '#d5cfd9', '#c79d4a', '#c58aff'
    for s, a, z in ((-1, -28, 0.2), (1, 30, 1.6)): x = 2.9 * s; t = bota(g, 'sab%d' % s, (x, 0.0, z), a, '#2c2532', 1.02, 1.5, punta=1.15); g.posa('mitja%d' % s, con(t, (x * 0.95, 6.4, 0.2), 1.25, 1.7), FOL, w=0.9, res=0.13); Q = rot((0, 1, 0), a); g.posa('siv%d' % s, caixa(A(x, 1.35, z) + Q @ A(0, 0, 2.0), (0.62, 0.5, 0.25), 0.1, Q @ rot((1, 0, 0), -30)), OR, w=0.5, brill=0.5, res=0.07)
    cos = U(ovoide((0, 8.6, 0), (4.9, 4.8, 4.5)), ovoide((0, 13.4, -0.2), (5.5, 4.0, 4.5)), k=2.0); g.posa('cos', cos, CAS, w=1.05, res=0.16)
    G = vestit(cos.infla(0.1), 10.6, 3.0, (5.2, 4.8), (8.6, 7.8), (0, 0), (0, -0.8), 0.7, 7, nu=60, nv=22, a0=26, a1=334, s=4, vent=(-3, 0, -2), passos=170); g.posa('casaca', graella(fina(G, 4)), CAS, rev='#b98a46', w=1.0, plec=0.34); g.raya([G[0, j] + A(0, 0, 0.08) for j in range(G.shape[1])], 0.4, c=OR, marge=0.8)
    f = lambda x, y: toca(cos, (x, y, 0), (0, 0, -1))
    for y in (11.6, 9.6, 7.6): p, n = f(0.2, y); g.posa('bo%d' % y, ovoide(p, (0.5, 0.5, 0.3), base((0, 1, 0), n)), OR, w=0.5, brill=0.5, res=0.07)
    for i, (y, w_) in enumerate(((13.4, 2.0), (14.6, 2.3), (15.8, 2.4))): p, n = f(0.1, y); u = np.linspace(-1, 1, 25); g.posa('jab%d' % i, graella(np.array([[p + A(a * w_ * k, -1.7 * k ** 1.5, 0.5 + 0.9 * k + 0.35 * np.sin(a * 11) * k) for k in np.linspace(0.12, 1, 6)] for a in u])), '#eee8ea', rev='#a59bb0', w=0.7)
    a_ = np.linspace(0, 2 * np.pi, 109)[:-1][::-1]; G = np.array([[A(np.sin(a) * r, 17.3 + (0.85 * (r - 2.6) / 3.0) * np.sin(a * 18) - 0.06 * (r - 2.6), 0.2 + np.cos(a) * r) for r in np.linspace(2.4, 5.5, 5)] for a in a_]); g.posa('gorgera', graella(G, True), '#eee8ea', rev='#a59bb0', w=0.7)
    # cap: una calavera empolvada
    c = A(0.2, 21.8, 2.0); T = rot((0, 1, 0), 10) @ rot((0, 0, 1), -8 if v == 0 else 6) @ rot((1, 0, 0), 6 if v == 0 else -3); K = 0.92; s_, h = crani(g, 'cr', c, T, K, OS, w=1.0, barra=True, ull='#e9b8ff', ang=-8 if v == 0 else -20, mida=(1.25, 1.1) if v == 0 else (1.35, 1.45), pell=lambda V, N: hexa(OS) + (hexa('#d77d86') - hexa(OS)) * (0.8 * st(1.5, 0.6, np.linalg.norm(np.abs((V - c) @ T / K) - A(2.7, 2.1, 2.9), axis=1)))[:, None])
    for s in (-1, 1): g.glow(h(1.6 * s, -0.1, 4.2), 2.2, '#c58aff', 0.42)
    p, n = toca(s_, h(2.4, -2.6, 0), T @ A(0, 0, -1)); g.posa('piga', ovoide(p, (0.24, 0.24, 0.15)), '#1a1014', w=0, pla=1, res=0.05)
    # perruca amb rotllos
    g.posa('per', rugos(U(ovoide(h(0, 5.0, -1.0), (4.6, 3.6, 4.6), T), ovoide(h(0, 7.4, -1.4), (3.7, 2.9, 3.6), T), ovoide(h(0, 2.0, -4.0), (4.6, 4.6, 3.2), T), k=1.2), 0.14, 1.2, 4), PERR, w=1.05, res=0.15)
    for x in (-3.0, -1.6, -0.2, 1.2, 2.6): g.raya([h(x * k, y, z) for k, y, z in ((0.85, 9.9, -0.8), (1.0, 8.6, 1.2), (1.12, 6.6, 2.6), (1.15, 4.8, 3.2))], 0.26, marge=1.0)
    for s in (-1, 1):
        for i, (y, r, z) in enumerate(((3.6, 1.45, 1.6), (0.9, 1.5, 1.3), (-1.8, 1.4, 0.9))):
            o = h(4.7 * s, y, z); d = T @ A(0.15 * s, 0, 1); g.posa('rot%d%d' % (s, i), con(o - d * 1.9, o + d * 0.8, r, r), PERR, w=0.85, res=0.12); B = base(T @ A(0, 1, 0), d); g.raya([o + d * (0.8 + np.sqrt(max(0, r * r - q * q)) + 0.03) + B @ A(np.cos(t) * q, np.sin(t) * q, 0) for t, q in ((t, r * 0.86 * (1 - t / 13)) for t in np.linspace(0, 11, 40))], 0.24, marge=0.6)
    g.posa('lla', placa([(0, 0), (-2.6, 1.7), (-2.4, -1.6), (0, -0.2), (2.4, -1.6), (2.6, 1.7)], 0.4, h(-4.6, -3.0, -3.2), T @ rot((0, 1, 0), -50), r=0.12, suau=True), '#8c3a44', w=0.75, res=0.1)
    # el mirall: marc d'or i vidre; a dins, ell quan era viu
    if v == 0: o = A(8.6, 16.4, 8.6); B = base((-0.05, 1, 0.06), (0.05, 0.02, 1))
    else: o = A(10.4, 7.8, 6.4); B = base((-0.42, 0.90, 0.30), (0.42, -0.30, 0.90))
    m = lambda x, y, z=0.0: o + B @ A(x, y, z); a_ = np.linspace(0, 2 * np.pi, 49)
    g.posa('vidre', ovoide(m(0, 0, 0), (4.7, 6.5, 0.45), B), '#8f86cc', w=0, emet=0.55, res=0.13, pell=lambda V, N: (lambda q: hexa('#6d62ac') + (hexa('#d9d2ff') - hexa('#6d62ac')) * np.maximum(st(0.95, 0.80, np.abs(q @ A(0.80, 0.60, 0) - 1.2)), 0.8 * st(0.34, 0.24, np.abs(q @ A(0.80, 0.60, 0) + 0.7)))[:, None])((V - o) @ B))
    g.posa('dors', ovoide(m(0, 0, -0.45), (4.8, 6.6, 0.4), B), '#7a5530', w=0.8, res=0.15); g.posa('marc', tubm(np.array([m(4.9 * np.cos(t), 6.7 * np.sin(t)) for t in a_]), 0.78, 11), OR, w=1.0, brill=0.5)
    for i in range(16): t = i * np.pi / 8 + 0.2; g.posa('per%d' % i, ovoide(m(5.75 * np.cos(t), 7.55 * np.sin(t)), (0.72, 0.72, 0.6), B), '#dcb768' if i % 2 else OR, w=0.65, brill=0.5, res=0.1)
    for s in (-1, 1): g.posa('vol%d' % s, tubm(corba([m(0.2 * s, 8.6), m(1.6 * s, 9.6), m(2.9 * s, 9.0), m(2.7 * s, 7.9), m(1.9 * s, 8.2)], pas=7), np.linspace(0.62, 0.34, 29), 9), OR, w=0.75, brill=0.5)
    g.posa('coron', placa([(-1.2, 0), (1.2, 0), (1.5, 1.6), (0.7, 1.0), (0, 2.4), (-0.7, 1.0), (-1.5, 1.6)], 0.4, m(0, 8.6), B, r=0.08), '#dcb768', w=0.7, brill=0.5, res=0.09)
    L = 0.5
    for P, w_ in (([(-2.0, 1.0), (-1.5, 1.45), (-0.9, 1.1)], 0.34), ([(0.7, 1.1), (1.3, 1.45), (1.8, 1.0)], 0.34), ([(-2.2, 2.3), (-1.4, 2.7), (-0.7, 2.4)], 0.26), ([(0.6, 2.4), (1.3, 2.7), (2.1, 2.3)], 0.26), ([(0.1, 0.9), (0.45, -0.4), (-0.1, -0.7)], 0.26), ([(-1.0, -1.9), (0.0, -2.3), (1.2, -1.7)], 0.34), ([(-2.9, 1.8), (-2.7, -1.2), (-1.4, -3.4), (0, -3.9), (1.4, -3.4), (2.7, -1.2), (2.9, 1.8)], 0.3), ([(-2.9, 1.8), (-2.3, 4.0), (0, 4.9), (2.3, 4.0), (2.9, 1.8)], 0.3)): g.raya([m(x, y, L) for x, y in corba([(a, b, 0) for a, b in P], pas=6)[:, :2]], w_, c='#33245a', marge=0.8)
    for i, (x, y, z, l, r, d) in enumerate(((-4.4, -5.4, -0.3, 4.2, 0.95, (-0.7, -0.5, 0.3)), (-5.6, -3.0, -0.4, 2.8, 0.75, (-1, -0.05, 0.3)), (-2.6, -7.0, -0.2, 3.0, 0.8, (-0.3, -1, 0.2)))): g.posa('cv%d' % i, gemma(m(x, y, z), B @ A(*d), l, r, 6, i + 2), CRI, w=0.8, emet=0.3, brill=0.4)
    g.glow(m(0, 0, 1), 8.0, '#a884ff', 0.30); g.fanal(m(-1.0, 1.0, 5), '#b48aff', 0.45, 7)
    # mans
    if v == 0:
        k = m(0, -8.6, 0); d = B @ A(0, 1, 0); g.posa('manec', con(m(0, -7.0), m(0, -12.0), 0.62, 0.72), OR, w=0.8, brill=0.45, res=0.11); q = m(0, -9.6); sh, co = A(5.0, 13.8, 0.4), A(8.6, 8.6, 2.6); c2 = puny(g, 'ma2', q, d, q - co, OS, 0.62, 1.0, w=0.8)
        sh1, co1, q1 = A(-5.0, 13.8, 0.4), A(-10.0, 14.6, 1.6), A(-8.0, 21.2, 5.2); d1 = A(0.75, 0.62, 0.1); d1 /= np.linalg.norm(d1); Bp = base(d1, (0.2, -0.1, 1)); g.posa('pinta', placa([(-1.3, 0.2), (1.1, 0.2), (1.1, 5.2), (-1.3, 5.2)], 0.3, q1 + d1 * 0.6, Bp, r=0.1), OR, w=0.7, brill=0.5, res=0.09); [g.posa('pua%d' % i, con(q1 + d1 * (1.4 + 0.75 * i) + Bp @ A(1.0, 0, 0), q1 + d1 * (1.4 + 0.75 * i) + Bp @ A(2.9, 0, 0), 0.24, 0.12), OR, w=0.5, res=0.08) for i in range(6)]; c1 = puny(g, 'ma1', q1, d1, q1 - co1, OS, 0.45, 0.95, w=0.8, ma=-1)
    else:
        q = m(-0.4, 7.6, 0.2); sh, co = A(5.0, 13.8, 0.4), A(9.4, 13.4, 1.2); c2 = puny(g, 'ma2', q, B @ A(1, 0, 0), q - co, OS, 0.75, 1.0, w=0.8)
        sh1, co1, c1 = A(-5.0, 13.8, 0.4), A(-10.4, 11.8, 3.4), A(-6.8, 16.4, 7.0); ma(g, 'ma1', c1, (0.42, 1, -0.10), (-0.75, 0.1, 0.65), OS, 0.88, corb=0.32, sep=12, polze=1, w=0.75)
    for k_, s0, e0, w0 in ((1, sh1, co1, c1), (2, sh, co, c2)): u = w0 - e0; u /= np.linalg.norm(u); g.posa('hum%d' % k_, tub([s0, e0], [2.1, 1.9]), CAS, w=1.0, res=0.14); g.posa('av%d' % k_, con(e0, w0 - u * 0.4, 1.8, 1.5), CAS, w=1.0, res=0.13); g.posa('pun%d' % k_, torn([(0, -1.4), (1.7, -1.4), (2.3, 0.0), (2.1, 0.25), (0, 0)], w0 - u * 0.2, base(u, (0, 0.3, 1))), '#b98a46', w=0.8, res=0.12); g.posa('pun2%d' % k_, torn([(0, -0.6), (1.5, -0.5), (2.0, 0.75), (0, 0.4)], w0 + u * 0.1, base(u, (0, 0.3, 1)), ang=lambda a, r, y: 1 + 0.10 * np.sin(11 * a)), '#eee8ea', w=0.65, res=0.11)
    return g

NOMS = {'mirall': 0, 'mirall_baix': 1}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
