# Objectes de les sales (2): fanal, cofres, font, altar, contrapès, paret esquerdada, foguera, punxes i roda dentada.
from peces import *
from mira import Figura, hexa, st
from fig_objectes import fig, pedra, roc, clivella, heura, TERRA, PED, PED2, PED3, MOL, MOL2, NEG, FUS, FUS2, FE, FE2, OR, OR2

FOC, CYA, SANG = ('#ff8a26', '#ffcf5e', '#fff6d2'), ('#1fb4dc', '#7fe6fa', '#f2feff'), ('#d8284a', '#ff6a7e', '#ffd6d8')
ferro = lambda s=3, m=1.7: taques(FE, '#7d4f3a', m, 0.32, s, 0.12)

def fanal(ences):
    g = fig(60, 53, gir=-18, cap=16); g.posa('b', rugos(cares(U(caixa((0, 1.2, 0), (6.2, 1.3, 6.2), 0.3), caixa((0, 3.4, 0), (4.4, 1.2, 4.4), 0.3)), 1.6, 0.16, 5, bloc=True), 0.07, 1.0, 3), PED, w=1.05, res=0.15, pell=pedra(molsa=MOL, m2=MOL2, tall=0.96))
    P = corba([(0, 4.4, 0), (0.3, 14, 0), (-0.3, 24, 0), (-0.2, 31.0, 0)], pas=10); g.posa('pal', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.12, 0.2, 1], [1.7, 1.2, 0.95, 0.85]), 10), FE2, w=1.0, brill=0.5, pell=ferro(4)); [g.posa('n%d' % i, ovoide((0, y, 0), (1.6, 0.9, 1.6)), FE2, w=0.8, brill=0.45, res=0.11) for i, y in enumerate((7.4, 18.6, 30.2))]
    for q in (-1, 1): g.posa('v%d' % q, tubm(corba([(0, 24.0, 0.2), (3.2 * q, 26.0, 0.2), (3.8 * q, 29.0, 0.2), (1.9 * q, 29.9, 0.2), (1.5 * q, 28.3, 0.2)], pas=8), 0.42, 7), FE2, w=0.7, brill=0.4)
    c = A(0, 38.0, 0); sq = np.pi / 4; tp = lambda r0, y0, r1, y1: torn([(0, y0), (r0 * 1.414, y0), (r1 * 1.414, y1), (0, y1)], c, rot((0, 1, 0), 0), ang=lambda a, r, y: 1 / (np.abs(np.sin(a)) + np.abs(np.cos(a))) * 1.0)
    quad = lambda n, h, y, r, col=FE2, **o: g.posa(n, caixa(c + A(0, y, 0), (r, h, r), 0.18), col, w=0.95, brill=0.4, res=0.13, pell=ferro(6), **o)
    quad('q0', 0.7, -6.2, 4.4); quad('q1', 0.5, 5.2, 4.8); g.posa('te', torn([(0, 5.6), (7.6, 5.4), (7.2, 6.6), (3.4, 9.6), (1.4, 11.0), (0, 11.4)], c, ang=lambda a, r, y: 1.08 / (np.abs(np.sin(a + sq)) + np.abs(np.cos(a + sq))) ** 0.9 * 1.12), FE2, w=1.05, brill=0.4, res=0.15, pell=ferro(7)); g.posa('bo', esfera(c + A(0, 12.2, 0), 1.15), FE2, w=0.85, brill=0.5, res=0.1)
    for x in (-1, 1):
        for z in (-1, 1): g.posa('p%d%d' % (x, z), con(c + A(3.7 * x, -5.6, 3.7 * z), c + A(4.0 * x, 5.0, 4.0 * z), 0.48, 0.48), FE2, w=0.75, brill=0.3, res=0.1)
    if ences: flama3(g, 'f', c + A(0, -5.0, 0.4), 9.0, FOC, k=1.05, inc=0.15); g.fanal(c + A(0, -0.4, 0), '#ff9a3a', 1.5, 13); g.glow(c + A(0, 0, 4), 15, '#ff9a3a', 0.50); g.glow(c + A(0, -1, 4), 7, '#ffd88a', 0.45); g.fanal((4, 24, 9), '#ff9a3a', 0.35, 14)
    else:
        g.posa('esp', torn([(0, -5.6), (1.5, -5.6), (1.4, -2.0), (0.9, -1.4), (0, -1.6)], c), '#cbbf9f', w=0.75, res=0.1); g.posa('ble', con(c + A(0, -1.8, 0), c + A(0.3, -0.6, 0.1), 0.2, 0.16), NEG, w=0.5, res=0.07)
        g.posa('fons', caixa(c + A(0, 0, -3.8), (3.8, 5.4, 0.15), 0.05), '#17141b', w=0.4, res=0.14); W = c + A(3.8, 5.0, 4.0)   # teranyina
        for a in np.radians((188, 208, 228, 250, 266)): g.raya([W, W + A(np.cos(a), np.sin(a), 0) * 5.4], 0.15, marge=9, c='#cfd2da')
        for r in (1.7, 3.0, 4.3): g.raya([W + A(np.cos(a), np.sin(a), 0) * r * (0.92 if i % 2 else 1.0) for i, a in enumerate(np.radians(np.linspace(188, 266, 9)))], 0.13, marge=9, c='#cfd2da')
    return g

MAT = {'fusta': ('#8a5a38', '#553522', FE, '#7d4f3a', OR, '#ffd86a'), 'ferro': ('#7f8898', '#4d5464', '#b8c0cc', '#6a7282', '#8fe6ff', '#d8f8ff'), 'or': ('#e0ab42', '#9a6a26', '#a8344a', '#6a1f34', '#ff86d8', '#ffe0f6')}
def cofre(mat, obert):
    f1, f2, b1, b2, p1, p2 = MAT[mat]; g = fig(56 if obert else 46, 44 if obert else 35, gir=-20, cap=22); L, H, W = 12.0, 9.6, 7.6; met = mat != 'fusta'; br = 0.55 if met else 0.0
    pell = (lambda s: taques(f1, f2, 1.8, 0.24, s, 0.12, (0.35, 2.4, 0.35))) if not met else (lambda s: taques(f1, f2, 2.4, 0.34, s, 0.14)); cos = treu(caixa((0, H / 2 + 0.6, 0), (L, H / 2, W), 0.5), caixa((0, H, 0), (L - 1.3, H - 1.8, W - 1.3), 0.3)); g.posa('cos', rugos(cos, 0.06, 1.0, 3), f1, w=1.15, res=0.16, brill=br, rev='#1a100c', pell=pell(3))
    if not met:
        for y in (3.8, 7.0): g.raya([A(x, y + 0.12 * np.sin(x), W + 0.02) for x in np.linspace(-L + 0.4, L - 0.4, 20)], 0.42, marge=0.6); g.raya([A(L + 0.02, y, z) for z in np.linspace(-W + 0.4, W - 0.4, 9)], 0.42, marge=0.6)
        for x, y in ((-6.4, 5.4), (4.8, 2.4), (-2.0, 2.0)): g.raya([A(x + t, y + 0.2 * np.sin(t * 2), W + 0.05) for t in np.linspace(0, 2.6, 8)], 0.2, marge=0.6)
    for i, x in enumerate((-8.2, 8.2)): g.posa('b%d' % i, U(caixa((x, H / 2 + 0.6, W + 0.12), (1.35, H / 2 + 0.25, 0.42), 0.16), caixa((x, 0.75, 0), (1.35, 0.4, W + 0.4), 0.16)), b1, w=0.85, brill=0.45, res=0.12, pell=taques(b1, b2, 1.6, 0.3, 5 + i, 0.12)); [reblo(g, 'r%d%d' % (i, j), (x, y, W + 0.6), (0, 0, 1), p1 if met else b1, 0.42) for j, y in enumerate((2.6, 7.6))]
    for i, (x, z) in enumerate(((-L, W), (L, W), (L, -W))): g.posa('k%d' % i, caixa((x * 0.985, 1.7, z * 0.985), (1.5, 1.7, 1.5), 0.3), b1, w=0.85, brill=0.4, res=0.13, pell=taques(b1, b2, 1.6, 0.3, 8 + i, 0.12))
    # tapa: mig canó
    n = 13; a = np.linspace(0, np.pi, n); sec = [(np.cos(t) * W, np.sin(t) * 5.6) for t in a]; T0 = np.stack([A(0, 0, 1), A(0, 1, 0), A(-1, 0, 0)], 1); piv = A(0, H + 1.0, -W)
    G = rot((1, 0, 0), -74) if obert else np.eye(3); tr = lambda P: piv + (np.asarray(P, float) - piv) @ G.T; o = A(0, H + 1.0, 0)
    def tapa(nom, gr, L2, col, rr, **k): g.posa(nom, U(placa([(x * rr, y * rr) for x, y in sec], L2, o, T0, r=0.3)).gira(G, piv) if not obert else treu(placa([(x * rr, y * rr) for x, y in sec], L2, o, T0, r=0.3), placa([(x * gr, y * gr - 0.6) for x, y in sec], L2 - 1.2, o, T0, r=0.2)).gira(G, piv), col, **k)
    tapa('ta', 0.86, L, f1, 1.0, w=1.15, res=0.17, brill=br, rev='#2a1810', pell=pell(6))
    for i, x in enumerate((-8.2, 8.2)): g.posa('t%d' % i, treu(placa([(u * 1.055, w_ * 1.07) for u, w_ in sec], 1.35, o + A(x, 0, 0), T0, r=0.2), placa([(u * 0.97, w_ * 0.97 - 0.5) for u, w_ in sec], 2.0, o + A(x, 0, 0), T0, r=0.1)).gira(G, piv), b1, w=0.85, brill=0.45, res=0.14, pell=taques(b1, b2, 1.6, 0.3, 12 + i, 0.12)); [reblo(g, 'q%d%d' % (i, j), tr(o + A(x, np.sin(t) * 6.15, np.cos(t) * W * 1.07)), G @ A(0, np.sin(t), np.cos(t)), p1 if met else b1, 0.42) for j, t in enumerate((0.45, 1.1))]
    if not met and not obert:
        for t in (0.35, 0.75, 1.2): g.raya([o + A(x, np.sin(t) * 5.65, np.cos(t) * W * 1.01) for x in np.linspace(-L + 0.3, L - 0.3, 14)], 0.36, marge=0.6)
    if not obert:
        c = A(0, H + 0.4, W + 0.9)   # pany: una cara de lleó amb el forat a la boca
        g.posa('pa', placa([(-2.7, 2.6), (2.7, 2.6), (3.0, 0.4), (1.8, -3.0), (0, -4.2), (-1.8, -3.0), (-3.0, 0.4)][::-1], 0.6, c, r=0.2), p1, w=1.0, brill=0.7, res=0.1, pell=taques(p1, OR2 if mat == 'fusta' else b2 if mat == 'or' else '#5fa6c8', 1.6, 0.36, 4, 0.14)); g.posa('fo', U(esfera(c + A(0, 0.2, 0.5), 0.85), placa([(-0.42, 0), (0.42, 0), (0.75, -2.0), (-0.75, -2.0)][::-1], 0.3, c + A(0, 0, 0.6), r=0.05)), NEG, w=0.6, pla=1, res=0.08); [reblo(g, 'pr%d' % i, c + A(x, y, 0.65), (0, 0, 1), p2, 0.4) for i, (x, y) in enumerate(((-1.9, 1.7), (1.9, 1.7)))]
        if mat != 'fusta': g.glow(c + A(0, 0, 1), 5.0, p1, 0.4)
    else:
        R = np.random.default_rng(4); M = U(ovoide((0, H - 1.4, 0), (L - 1.6, 3.6, W - 1.4)), ovoide((-2.4, H + 0.4, -0.6), (5.4, 3.2, 4.0)), k=1.0); g.posa('mu', rugos(M, 0.25, 0.9, 5), '#e8b440', w=0.7, brill=0.6, res=0.14, emet=0.12)
        for i in range(34):
            x, z = R.uniform(-L + 2.2, L - 2.2), R.uniform(-W + 1.8, W - 1.8); p, n_ = toca(M, (x, 0, z), (0, -1, 0)); B = rot((1, 0, 0), R.uniform(-38, 38)) @ rot((0, 0, 1), R.uniform(-38, 38)); g.posa('m%d' % i, torn([(0, -0.26), (1.35, -0.26), (1.35, 0.26), (0, 0.26)], p + A(0, 0.25, 0), B), ('#f4c44e', '#e0a636', '#ffd971')[i % 3], w=0.55, brill=0.65, res=0.09, emet=0.10)
        for i, (x, z, d, l, r_, col) in enumerate(((-5.0, 2.2, (-0.3, 1, 0.3), 5.6, 1.5, '#e2465f'), (4.6, 1.6, (0.4, 1, 0.2), 6.2, 1.6, '#5ad0f0'), (0.6, 3.4, (0.0, 0.8, 0.6), 4.0, 1.3, '#9be36a'))): p = toca(M, (x, 0, z), (0, -1, 0))[0]; g.posa('g%d' % i, gemma(p - A(0, 0.6, 0), d, l, r_, 6, i), col, w=0.8, brill=0.6, emet=0.2)
        g.posa('cal', tubm(np.array([A(7.0 + 2.0 * np.cos(t), H + 1.4 + 0.7 * np.sin(t), 4.8 + 2.0 * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 30)]), 0.36, 8), '#f4c44e', w=0.6, brill=0.6); g.fanal((0, H + 6, 2), '#ffc04a', 1.0, 12); g.glow(A(0, H + 5, 2), 16, '#ffc04a', 0.42); g.glow(A(0, H + 3, 4), 8, '#ffe9a8', 0.35)
        for i, (x, y) in enumerate(((-9, 20), (6, 25), (11, 18), (-3, 27))): p = A(x, y, 3); [g.raya([p - d, p + d], 0.34, marge=99, c='#ffe9a8') for d in (A(0, 1.2, 0), A(0.8, 0, 0))]
    for i, (x, z) in enumerate(((13.6, 7.0), (11.0, 9.6))): 
        if obert: g.posa('mt%d' % i, torn([(0, -0.26), (1.35, -0.26), (1.35, 0.26), (0, 0.26)], (x, 0.5, z), rot((0, 0, 1), 8)), '#f4c44e', w=0.55, brill=0.6, res=0.09)
    return g

def font(plena):
    g = fig(60, 50, gir=-10, cap=25); dn = lambda a, r, y: 1 + 0.035 * np.cos(8 * a); g.posa('gr', rugos(torn([(0, 0), (12.6, 0), (12.4, 1.8), (10.4, 2.1), (10.2, 3.6), (0, 3.6)], ang=lambda a, r, y: 1 / np.cos(((a + np.pi / 8) % (np.pi / 4)) - np.pi / 8) * 0.95), 0.08, 1.1, 3), PED, w=1.05, res=0.18, pell=pedra(molsa=MOL, m2=MOL2, tall=1.05)); g.posa('peu', rugos(torn([(0, 3.4), (5.0, 3.4), (4.2, 5.0), (3.2, 7.0), (4.6, 9.4), (0, 9.4)], ang=dn), 0.06, 1.0, 4), PED, w=1.0, res=0.15, pell=pedra(s=5))
    bol = treu(torn([(0, 8.8), (5.2, 9.0), (10.4, 11.2), (13.0, 14.4), (13.6, 16.8), (12.6, 17.6), (0, 17.6)], ang=dn), torn([(0, 11.6), (6.4, 12.2), (10.4, 14.6), (11.4, 19), (0, 19)])); g.posa('bol', rugos(bol if plena else treu(bol, cares(esfera((9.0, 17.6, 9.4), 4.0), 1.2, 0.7, 5)), 0.06, 1.1, 5), PED3, w=1.2, res=0.17, rev='#3c3844', pell=pedra(PED3, PED, MOL, 1.10, 6, m2=MOL2))
    if plena:
        g.posa('ai', torn([(0, 15.2), (11.9, 15.2), (11.9, 16.0), (0, 16.1)]), '#2f9fd0', w=0.8, brill=0.9, emet=0.35, res=0.15, pell=lambda V, N: hexa('#2a93c8') + (hexa('#b4f4ff') - hexa('#2a93c8')) * st(0.35, 0.6, np.sin(np.hypot(V[:, 0], V[:, 2]) * 1.7 + 0.6))[:, None]); c = A(0, 25.6, 0)
        g.posa('go', U(esfera(c, 3.5), con(c + A(0, 1.4, 0), c + A(0.4, 8.0, 0), 2.6, 0.12), k=1.2), '#4fd0f4', w=1.05, brill=0.9, emet=0.45, res=0.12, pell=lambda V, N: hexa('#2fa8dc') + (hexa('#d2faff') - hexa('#2fa8dc')) * st(27.0, 21.8, V[:, 1])[:, None]); [g.posa('d%d' % i, esfera((x, y, z), r_), '#7fe2fa', w=0.6, brill=0.8, emet=0.4, res=0.08) for i, (x, y, z, r_) in enumerate(((-5.4, 22.4, 1, 0.85), (5.0, 20.8, 2, 0.7), (4.4, 29.6, 1, 0.6), (-3.8, 30.6, 0, 0.55)))]
        g.raya([c + A(3.62 * np.cos(t), 3.62 * np.sin(t), 0.6) for t in np.linspace(2.6, 3.9, 9)], 0.5, marge=9, c='#ffffff') if False else None; g.fanal(c + A(0, -1, 5), '#3fd2f2', 1.4, 13); g.glow(c, 14, '#3fd2f2', 0.42); g.glow(A(0, 16, 3), 14, '#3fd2f2', 0.30)
        for q in (-1, 1): p = A(11.6 * q * 0.8, 17.2, 9.0 * 0.8 + 1.4); g.posa('ca%d' % q, U(con(p, p + A(0.4 * q, -5.2, 1.0), 0.75, 0.55), esfera(p + A(0.45 * q, -5.8, 1.1), 0.85), k=0.4), '#6fdcf6', w=0.7, brill=0.8, emet=0.3, res=0.1)
    else:
        clivella(g, bol, [(-3.0, 16.8), (-4.2, 14.8), (-2.6, 13.4), (-3.8, 11.4)], 0.6); clivella(g, bol, [(-2.6, 13.4), (-0.2, 12.4)], 0.42); g.posa('ful', placa([(0, 1.6), (0.9, 0.4), (0, -1.6), (-0.9, 0.4)][::-1], 0.12, (-3.6, 15.0, 3.0), rot((1, 0, 0), -70), r=0.03), '#9c6a34', w=0.6, res=0.08); [g.posa('t%d' % i, roc((x, 1.1, z), (r_, r_ * 0.8, r_), 3 + i, 0.5), PED3, w=0.85, res=0.12, pell=pedra(PED3, PED, s=3)) for i, (x, z, r_) in enumerate(((10.4, 10.4, 2.4), (13.4, 7.6, 1.6)))]
    g.posa('mon', torn([(0, -0.26), (1.2, -0.26), (1.2, 0.26), (0, 0.26)], (-10.6, 2.3, 5.4), rot((0, 0, 1), 7)), '#f4c44e', w=0.55, brill=0.6, res=0.09); heura(g, 'h', [(9.6, 2.0, 7.0), (7.0, 5.0, 6.0), (4.4, 8.0, 4.6)], 5, 0.8); return g

def altar(viu):
    g = fig(64, 55, gir=-12, cap=24); bl = lambda n, c, h, s, a=PED, b=PED2, w=1.1, mol=1.1: g.posa(n, cares(rugos(caixa(c, h, 0.4), 0.09, 1.2, s), 2.0, 0.22, s + 4, bloc=True), a, w=w, res=0.19, pell=pedra(a, b, MOL, mol, s, m2=MOL2)); bl('g1', (0, 1.6, 0), (15.0, 1.7, 9.4), 3, '#6c6876', '#474352'); bl('g2', (0, 4.8, 0), (12.4, 1.6, 7.4), 5, '#7a7685', '#524e5e')
    for q in (-1, 1):   # dos cranis de pedra aguanten la llosa
        c = A(6.9 * q, 10.6, 2.6); crani(g, 'cr%d' % q, c, rot((0, 1, 0), 10 * q), 0.92, PED3, w=1.0, ull='#ff3a55' if viu else None, pell=pedra(PED3, PED, s=5 + q)); bl('co%d' % q, (6.9 * q, 10.6, -3.0), (3.4, 4.6, 3.4), 11 + q)
    bl('ta', (0, 17.4, 0), (14.2, 1.9, 8.2), 9, '#98939d', '#6a6574', 1.2, 1.2); C = [(x, 19.45, z) for x, z in ((0, 0.6), (0, 4.0), (0.4, 7.9))]
    if viu:
        g.posa('sa', torn([(0, 19.0), (4.0, 19.0), (4.0, 19.5), (0, 19.6)], ang=lambda a, r, y: 1 + 0.10 * np.sin(3 * a + 1) + 0.06 * np.sin(5 * a)), '#a8162e', w=0.7, brill=0.9, res=0.13); [g.posa('re%d' % i, U(tub([(x, 19.3, 3.0), (x * 1.1, 19.4, 7.4), (x * 1.12, 18.6, 8.7), (x * 1.12, 18.4 - l, 8.8)], (0.6, 0.65, 0.65, 0.6), k=0.3), esfera((x * 1.12, 18.0 - l, 8.8), 0.95), k=0.4), '#a8162e', w=0.65, brill=0.8, res=0.1) for i, (x, l) in enumerate(((-1.6, 3.4), (1.4, 5.8), (4.0, 2.0)))]
        c = A(0, 29.4, 0.6); g.posa('go', U(esfera(c, 4.1), con(c + A(0, 1.6, 0), c + A(-0.4, 9.6, 0), 3.1, 0.12), k=1.4), '#e0304e', w=1.15, brill=0.9, emet=0.28, res=0.13, pell=lambda V, N: hexa('#b81836') + (hexa('#ff8a96') - hexa('#b81836')) * st(31.0, 25.0, V[:, 1])[:, None]); g.fanal(c + A(0, -2, 5), '#ff3a55', 1.5, 14); g.glow(c, 15, '#ff3a55', 0.42); g.glow(c + A(0, -1, 4), 6, '#ffb0b4', 0.35); [g.raya([c + A(np.cos(t), np.sin(t), 0) * r_ for r_ in (7.0, 9.6)], 0.42, marge=99, c='#ff8a96') for t in np.radians((20, 160, -28, 208))]
    else: g.posa('se', torn([(0, 19.0), (4.4, 19.0), (4.2, 19.4), (0, 19.45)], ang=lambda a, r, y: 1 + 0.10 * np.sin(3 * a + 1) + 0.06 * np.sin(5 * a)), '#4a1a22', w=0.6, res=0.13)
    for i, (x, z, l) in enumerate(((-11.0, 3.8, 5.4), (-8.4, 5.6, 3.4), (11.2, 3.4, 4.4), (8.8, 5.4, 6.0))):
        b = A(x, 19.2, z); g.posa('es%d' % i, U(torn([(0, 0), (1.35, 0), (1.25, l), (0.8, l + 0.3), (0, l)], b), *[con(b + A(1.15 * np.sin(a), l - 0.2, 1.15 * np.cos(a)), b + A(1.3 * np.sin(a), l - k, 1.3 * np.cos(a)), 0.35, 0.45) for a, k in ((-0.6, 1.8), (0.9, 1.3))], k=0.25), '#8f1c2c' if i % 2 else '#d8c9a8', w=0.8, res=0.1)
        if viu: flama3(g, 'fl%d' % i, b + A(0, l + 0.2, 0.2), 4.0, FOC); g.glow(b + A(0, l + 2, 1), 4.0, '#ff9a3a', 0.45)
        else: g.posa('bl%d' % i, con(b + A(0, l, 0), b + A(0.3, l + 1.0, 0), 0.2, 0.15), NEG, w=0.45, res=0.06)
    if not viu: g.posa('fu', tubm(corba([(8.8, 26.6, 5.4), (9.4, 28.6, 5.4), (8.2, 30.6, 5.4), (9.2, 33.0, 5.4)], pas=8), np.linspace(0.36, 0.05, 25), 8), '#aab0bd', w=0.4, emet=0.3, ombra=0)
    return g

def pes(avall):
    g = fig(66, 60, gir=-14, cap=10); y = 0.0 if avall else 7.0; c = A(0, y + 9.4, 0); cadena(g, 'cad', [(0, y + 22.4, 0), (0, 54.0, 0)], FE, 3.0, w=0.75, gruix=0.19); g.posa('gan', anella(c + A(0, 13.0, 0), 1.9, 0.55, (0.2, 0, 1)), FE, w=0.8, brill=0.4)
    pat = taques(OR, '#5f8a78', 2.6, 0.38, 4, 0.14); g.posa('cos', rugos(torn([(0, -9.2), (5.2, -9.2), (6.6, -7.6), (6.9, 6.4), (5.4, 8.4), (2.2, 9.8), (1.6, 11.6), (0, 11.6)], c), 0.05, 1.2, 3), OR, w=1.2, res=0.16, brill=0.7, pell=pat)
    for i, (dy, r_) in enumerate(((-6.6, 7.1), (5.6, 7.1))): g.posa('an%d' % i, torn([(0, dy - 0.75), (r_, dy - 0.75), (r_, dy + 0.75), (0, dy + 0.75)], c, r=0.15), OR2, w=0.85, brill=0.55, res=0.13)
    B = np.eye(3); f = c + A(0, -0.6, 6.6); g.posa('es', torn([(0, -0.6), (3.9, -0.6), (4.3, 0), (3.6, 0.7), (0, 0.7)], f, rot((1, 0, 0), 90)), FE2, w=0.85, brill=0.5, res=0.11)
    if avall: g.posa('vi', ovoide(f + A(0, 0, 0.6), (3.1, 3.1, 0.7)), '#241c22', w=0.7, brill=0.7, res=0.1); clivella(g, ovoide(f + A(0, 0, 0.6), (3.1, 3.1, 0.7)), [(f[0] - 1.6, f[1] + 1.6), (f[0] - 0.2, f[1] + 0.3), (f[0] + 1.4, f[1] - 0.2)], 0.3)
    else: g.posa('vi', ovoide(f + A(0, 0, 0.6), (3.1, 3.1, 0.9)), '#ffb840', w=0.7, brill=0.9, emet=0.6, res=0.1, pell=lambda V, N: hexa('#ff9a26') + (hexa('#fff0b8') - hexa('#ff9a26')) * st(3.0, 0.4, np.hypot(V[:, 0] - f[0] + 0.4, V[:, 1] - f[1] - 0.5))[:, None]); g.glow(f + A(0, 0, 2), 11, '#ffb84a', 0.5); g.fanal(f + A(0, 0, 4.5), '#ffb84a', 0.7, 8)
    for t in np.linspace(0, 2 * np.pi, 13)[:-1]: g.raya([f + A(np.sin(t), np.cos(t), 0) * 5.0 + A(0, 0, 0), f + A(np.sin(t), np.cos(t), 0) * 5.9 + A(0, 0, -0.3)], 0.42, marge=1.4)
    return g

def esquerda(oberta):
    g = fig(52, 40, gir=-10, cap=20); R = np.random.default_rng(7); files = ((0, (-10.4, -3.4, 3.8, 10.6)), (1, (-7.2, 0.2, 7.4)), (2, (-3.8, 3.6))); g.posa('fo', ovoide((0, 7.5, -0.6), (6.6, 8.2, 2.0) if oberta else (8.8, 9.4, 2.4)), '#ffc95a', w=0, emet=0.9, ombra=0, res=0.25); g.fanal((0, 8, 1.0), '#ffb84a', 1.6 if oberta else 0.8, 9); g.glow(A(0, 9, 3), 17 if oberta else 11, '#ffc04a', 0.5 if oberta else 0.34)
    for f, X in files:
        for i, x in enumerate(X):
            if oberta and (f, i) in ((1, 1), (2, 0)): continue
            j = R.uniform(-0.5, 0.5, 3); h = A(3.2, 2.9, 3.2) * (1 + R.uniform(-0.06, 0.06)); a, b = ((PED, PED2), ('#7d7a88', '#56525f'), ('#98939d', '#6a6574'))[(i + f) % 3]; g.posa('b%d%d' % (f, i), cares(rugos(caixa(A(x, 3.0 + 6.2 * f, 0.6) + j, h, 0.6, rot((0, 0, 1), R.uniform(-6, 6)) @ rot((0, 1, 0), R.uniform(-8, 8))), 0.10, 1.2, i + 5 * f), 2.0, 0.2, i + 3 * f), a, w=1.1, res=0.18, pell=pedra(a, b, MOL, 0.98, i + f + 2, m2=MOL2))
    g.posa('cim', cares(rugos(ovoide((0.4 if not oberta else 4.2, 21.0 if not oberta else 20.6, 0.4), (5.4, 3.2, 3.6)), 0.1, 1.2, 4), 2.0, 0.4, 6), PED, w=1.1, res=0.17, pell=pedra(molsa=MOL, m2=MOL2, tall=0.7))
    if oberta: [g.posa('r%d' % i, roc((x, r_ * 0.7, z), (r_, r_ * 0.85, r_ * 0.9), 3 + i, 0.5), PED, w=0.95, res=0.14, pell=pedra(s=3 + i)) for i, (x, z, r_) in enumerate(((-12.6, 7.6, 3.4), (-7.0, 9.4, 2.4), (7.6, 8.4, 2.6)))]; [g.posa('m%d' % i, torn([(0, -0.26), (1.35, -0.26), (1.35, 0.26), (0, 0.26)], (x, y, z), rot((1, 0, 0), a)), '#f4c44e', w=0.55, brill=0.6, res=0.09) for i, (x, y, z, a) in enumerate(((-3.4, 0.5, 8.4, 6), (-1.0, 0.5, 10.0, 4), (-3.0, 7.6, 3.0, 50), (-5.6, 7.2, 3.4, 30)))]
    else: [g.raya([toca(caixa((0, 9, 0.6), (13, 9.4, 3.2), 0.4), (x, y, 0), (0, 0, -1))[0] + A(0, 0, 0.4) for x, y in L], 0.6, marge=0.8, c='#ffd98a') for L in ([(-1.4, 5.4), (-0.6, 7.0), (-1.6, 8.8)],)]
    return g

def foguera(v):
    g = fig(56, 42, gir=-12, cap=26)
    for i, a in enumerate(np.linspace(0, 2 * np.pi, 12)[:-1]): r_ = 2.9 + 0.5 * np.sin(i * 2.4); x, z = 12.6 * np.sin(a + 0.2), 9.8 * np.cos(a + 0.2); g.posa('p%d' % i, roc((x, 1.5, z), (r_, r_ * 0.8, r_ * 0.9), 5 + i, 0.4), PED, w=1.0, res=0.15, pell=pedra(*((PED, PED2), ('#6c6876', '#474352'))[i % 2], s=4 + i))
    g.posa('ce', torn([(0, 0), (10.0, 0), (8.0, 0.8), (0, 1.8)]), '#2a2226', w=0.6, res=0.2, pell=taques('#2a2226', '#d85a22', 1.4, 0.35, 3, 0.1))
    for i, (a, l) in enumerate(((25, 9.4), (98, 9.0), (170, 9.6), (238, 9.0), (305, 9.2))): a = np.radians(a); e = A(np.sin(a), 0, np.cos(a) * 0.85); p, q = e * l + A(0, 1.4, 0), e * -1.6 + A(0, 7.4 + 0.5 * i, 0); d = (q - p) / np.linalg.norm(q - p); g.posa('t%d' % i, comu(rugos(con(p, q, 1.75, 1.5), 0.14, 0.9, i), pla(p, -d)), FUS, w=1.0, res=0.14, pell=lambda V, N, d=d, q=q: np.where((N @ d < -0.8)[:, None], hexa('#c9a070'), (lambda b: b + (hexa('#1e1618') - b) * st(6.0, 2.4, np.linalg.norm(V - q, axis=1))[:, None])(taques('#7d5439', FUS2, 1.4, 0.25, 4, 0.12)(V, N))))
    for i, (x, z, h, k, inc) in enumerate(((-3.4, -1.4, 12.0, 0.85, -0.25), (3.6, -1.0, 13.4, 0.85, 0.3), (0, 1.6, 20.0, 1.0, 0.1), (1.6, 4.0, 9.0, 0.9, -0.2))): flama3(g, 'f%d' % i, (x, 2.4, z), h, FOC, k=k, inc=inc)
    g.fanal((0, 8, 3), '#ff8a26', 2.0, 14); g.glow(A(0, 10, 4), 21, '#ff8a26', 0.45); g.glow(A(0, 7, 5), 10, '#ffd27a', 0.42); [g.posa('g%d' % i, gemma((x, y, 4), (0.2, 1, 0), 1.5, 0.5, 4, i, punta=0.5), '#ffcf7a', w=0.3, emet=0.9, ombra=0) for i, (x, y) in enumerate(((-6.0, 19.0), (5.4, 24.0), (8.4, 15.0), (-2.0, 26.0)))]; return g

def punxes(v):
    g = Figura(gir=0, cap=52, D=1e5, U=46, y0=27); L, W = 15.0, 14.6; X, Z = (-9.6, 0.0, 9.6), (-7.0, 7.0); F = [(x, z) for x in X for z in Z]
    pl = treu(caixa((0, 0.7, 0), (L, 0.75, W), 0.3), *[con((x, -3, z), (x, 4, z), 2.35, 2.35) for x, z in F]); g.posa('pl', rugos(pl, 0.04, 1.4, 3), FE, w=1.1, res=0.17, brill=0.4, pell=taques('#5d5f6b', '#6f4a3a', 2.6, 0.34, 4, 0.13)); g.posa('sota', caixa((0, -1.6, 0), (L - 1, 0.3, W - 1), 0.1), '#0b090d', w=0, pla=1, res=0.3); g.posa('mar', treu(caixa((0, 1.3, 0), (L, 0.5, W), 0.2), caixa((0, 1.3, 0), (L - 1.7, 2, W - 1.7), 0.2)), FE2, w=0.9, brill=0.4, res=0.15)
    [reblo(g, 'r%d%d' % (x, z), (13.9 * x, 1.9, 13.4 * z), (0, 1, 0.01), '#8a8c98', 0.75) for x in (-1, 1) for z in (-1, 1)]; [g.posa('an%d%d' % (x * 10, z), aro((x, 1.5, z), 2.3, 3.0, 0.3), FE2, w=0.6, brill=0.4, res=0.1) for x, z in F]
    if v:
        h = 4.6 if v == 1 else 15.0
        for x, z in F: g.posa('p%d%d' % (x * 10, z), torn([(0, -1), (1.95, -1), (1.75, h * 0.4), (0.12, h), (0, h)], (x, 0, z), ang=lambda a, r, y: 1 / np.cos(((a + 0.4) % (np.pi / 2)) - np.pi / 4) * 0.82), '#c4c8d2', w=0.95, brill=0.6, res=0.12, pell=lambda V, N: hexa('#8e92a0') + (hexa('#dfe2ea') - hexa('#8e92a0')) * st(1.0, h * 0.8, V[:, 1])[:, None])
        if v == 1: g.glow(A(0, 4, 4), 14, '#ff5a3a', 0.16)
    return g

def roda(v):
    g = Figura(gir=0, cap=89.9, D=1e5, U=52, y0=26); T = rot((1, 0, 0), -90); g.posa('r', treu(placa(dentat(14, 19.0, 23.4), 1.6, (0, 0, 0), T, r=0.3), *[placa([(13.4 * np.cos(a), 13.4 * np.sin(a)) for a in np.linspace(t0 + 0.17, t0 + 2 * np.pi / 5 - 0.17, 9)] + [(6.6 * np.cos(a), 6.6 * np.sin(a)) for a in np.linspace(t0 + 2 * np.pi / 5 - 0.32, t0 + 0.32, 7)], 3, (0, 0, 0), T, r=0.2) for t0 in np.arange(5) * 2 * np.pi / 5]), OR, w=1.15, res=0.18, brill=0.35, pell=taques('#b0803c', '#6e6a4c', 3.0, 0.30, 4, 0.14)); g.posa('a', aro((0, 1.4, 0), 14.6, 16.6, 0.9), OR2, w=0.75, brill=0.35, res=0.16); g.posa('b', aro((0, 1.8, 0), 2.6, 6.0, 1.3), '#c8964a', w=0.95, brill=0.45, res=0.14); g.posa('e', ovoide((0, 1.6, 0), (2.7, 1.6, 2.7)), FE2, w=0.85, brill=0.5, res=0.12)
    [reblo(g, 'q%d' % i, (17.8 * np.cos(a), 1.7, 17.8 * np.sin(a)), (0, 1, 0.01), '#e0b468', 0.62) for i, a in enumerate(np.linspace(0, 2 * np.pi, 15)[:-1])]; return g

FA = {'fanal': (fanal, 0), 'fanal_ences': (fanal, 1), 'font': (font, 1), 'font_seca': (font, 0), 'altar': (altar, 1), 'altar_usat': (altar, 0), 'pes': (pes, 0), 'pes_avall': (pes, 1), 'esquerda': (esquerda, 0), 'esquerda_tocada': (esquerda, 1), 'foguera': (foguera, 0), 'punxes': (punxes, 0), 'punxes_mig': (punxes, 1), 'punxes_fora': (punxes, 2), 'roda': (roda, 0)}
def fes(v):
    if v[:5] == 'cofre': m = v.split('_'); return cofre(m[1], len(m) > 2)
    f, a = FA[v]; return f(a)
NOMS = {'fanal': 'fanal', 'fanal_ences': 'fanal_ences', 'font': 'font', 'font_seca': 'font_seca', 'altar': 'altar', 'altar_usat': 'altar_usat', 'pes': 'pes', 'pes_avall': 'pes_avall', 'esquerda': 'esquerda', 'esquerda_tocada': 'esquerda_tocada', 'foguera': 'foguera', 'punxes': 'punxes', 'punxes_mig': 'punxes_mig', 'punxes_fora': 'punxes_fora', 'roda': 'roda', 'cofre_fusta': 'cofre_fusta', 'cofre_fusta_obert': 'cofre_fusta_obert', 'cofre_ferro': 'cofre_ferro', 'cofre_ferro_obert': 'cofre_ferro_obert', 'cofre_or': 'cofre_or', 'cofre_or_obert': 'cofre_or_obert'}
if __name__ == '__main__': [fes(k).fes(k) for k in NOMS]
