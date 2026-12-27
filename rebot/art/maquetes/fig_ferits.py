# fig_ferits.py — els enemics forts de L'Eixam quan els queda mitja vida: el que se'ls ha trencat pel camí es veu de lluny.
# Agafa la maqueta de cadascú i hi canvia el que calgui; la postura d'atac (postures.py) val igual, perquè les ferides es diuen com el tros on són.
from peces import *
from mira import hexa, st
from postures import quines, treuN
import fig_banyut, fig_gripau, fig_espinos, fig_campana, fig_mirall

SANG, SANG2 = '#a32a35', '#4d1019'


def davant(g, nom, x, y, r=0.5):
    """El punt de la peça que es veu de cara a (x, y), i cap on mira."""
    m = g.P[quines(g, '=' + nom)[0]]['m']; d = np.hypot(m.V[:, 0] - x, m.V[:, 1] - y); q = np.nonzero(d < r)[0]; assert len(q), (nom, x, y)
    i = q[np.argmax(m.V[q, 2])]; return A(x, y, m.V[i, 2]), m.N[i]


def tall(g, nom, de, P, w=0.5, punts=0):
    """Un tall obert sobre la peça `de`: ample al mig i afilat als caps. punts: tants punts de sutura."""
    P = corba([(x, y, 0) for x, y in P], pas=6); L = [davant(g, de, x, y) for x, y, _ in P]; Q = np.array([p for p, _ in L]); Q[:, 2] = np.convolve(np.r_[[Q[0, 2]] * 2, Q[:, 2], [Q[-1, 2]] * 2], np.ones(5) / 5, 'valid')
    t = np.linspace(0, 1, len(Q)); r = w * (0.12 + 0.88 * np.sin(np.pi * t) ** 0.7); g.posa(nom, tubm(Q, r, 9), SANG2, w=0.75, omb=0.5); N = np.array([n for _, n in L]); g.posa(nom + 'i', tubm(Q + N * (r * 0.55)[:, None], r * 0.62, 8), SANG, w=0, brill=0.5, omb=0.4)
    T = np.gradient(Q, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-9)[:, None]
    for k in range(punts): i = int((k + 0.8) / (punts + 0.6) * (len(Q) - 1)); c = np.cross(N[i], T[i]); g.raya([Q[i] + N[i] * r[i] * s_ + c * u for u, s_ in ((-1.25, 0.2), (-0.5, 1.25), (0.5, 1.25), (1.25, 0.2))], 0.34, marge=1.2)


def clavat(g, nom, p, d, k=1.0, col='#a9a6b0'):
    """Un ganivet clavat fins a mitja fulla: es veu el mànec."""
    p = A(*p); d = A(*d); d /= np.linalg.norm(d); B = base(d, (0.2, 0.1, 1)); q = lambda *v: p + B @ (A(*v) * k)
    g.posa(nom + 'f', placa([(-0.85 * k, -1.5 * k), (0.85 * k, -1.5 * k), (0.85 * k, 2.6 * k), (-0.85 * k, 2.6 * k)], 0.45 * k, p, B, r=0.04, bisell=0.2), col, w=0.8, brill=0.6, res=0.1); g.posa(nom + 'g', con(q(-1.5, 2.8, 0), q(1.5, 2.8, 0), 0.42 * k, 0.42 * k), '#b08a48', w=0.75, brill=0.5, res=0.1)
    g.posa(nom + 'm', con(q(0, 3.1, 0), q(0, 6.4, 0), 0.6 * k, 0.52 * k), '#5a3a2b', w=0.8, res=0.1); g.posa(nom + 'p', esfera(q(0, 6.8, 0), 0.78 * k), '#b08a48', w=0.75, brill=0.5, res=0.1); [g.raya([q(np.sin(a) * 0.6, y + 0.2 * np.sin(a), np.cos(a) * 0.6) for a in np.linspace(-1.3, 1.3, 7)], 0.26, marge=0.6) for y in (4.0, 4.9, 5.8)]


def banyut():
    # L'altra banya també li ha saltat, la destral té una mossa i li queda un ull
    g = fig_banyut.fes(); BAN, FE, PEL = '#ddcda9', '#827c7b', '#5d4641'; c = A(0.5, 21.4, 6.8); T = rot((0, 0, 1), 5) @ rot((1, 0, 0), 20); h = lambda *q: c + T @ A(*q)
    treuN(g, '=banya-1 =fulla =fulla2 =ull1'); P = corba([h(-2.6, 3.0, 0.2), h(-5.0, 3.7, 0.6), h(-7.0, 4.9, 0.7)], pas=12); r = np.linspace(2.0, 1.5, len(P)); g.posa('banya-1', tubm(P, r, 13), BAN, w=1.05, brill=0.25); anells(g, P, r, 4, 0.24, ini=3, fi=4); e = h(-7.0, 4.9, 0.7); d = T @ A(-0.72, 0.62, 0.1); d /= np.linalg.norm(d)
    for i in range(7): a = i * 0.9; B = base((0, 0, 1), d); p = e + B @ A(np.cos(a) * 0.95, np.sin(a) * 0.95, -0.3); g.posa('esqf%d' % i, con(p, p + d * (1.0 + 0.7 * (i % 3)), 0.55, 0.06), BAN, w=0.6, res=0.09)
    m = A(-10.0, 12.6, 7.6); d = A(-0.12, 1, -0.42); d /= np.linalg.norm(d); Bd = base(d, (0.34, 0.1, 1)); o = m + d * 15.2
    fu = [(0.3, -2.0), (3.2, -2.6), (6.0, -5.4), (7.6, -2.6), (7.95, -0.9), (5.4, -0.5), (6.5, 0.7), (4.4, 1.3), (7.2, 3.0), (6.0, 5.2), (3.2, 2.4), (0.3, 2.0)]; g.posa('fulla', placa([(-x, y) for x, y in fu], 0.75, o, Bd, r=0.05, bisell=0.26), FE, w=1.1, brill=0.45, res=0.13, pell=taques(FE, '#5f5554', 2.0, 0.3, 4, 0.08))
    fv = [(0.3, -2.0), (3.2, -2.6), (4.2, -3.8), (3.9, -1.2), (4.9, 0.3), (3.4, 1.0), (3.2, 2.4), (0.3, 2.0)]; g.posa('fulla2', placa([(x * 0.62, y * 0.62) for x, y in fv], 0.75, o, Bd, r=0.05, bisell=0.2), FE, w=1.0, brill=0.45, res=0.13)
    for i, (x, y) in enumerate(((-5.4, 1.9), (-3.0, 1.0), (-0.6, 0.2))): tall(g, 'torsf%d' % i, 'tors', [(x - 0.4, 14.6 + y), (x + 1.7, 12.4 + y * 0.8), (x + 3.0, 9.9 + y * 0.6)], 0.62)
    tall(g, 'capf0', 'cap', [tuple(h(1.2, 2.4, 0)[:2]), tuple(h(2.3, 0.2, 0)[:2]), tuple(h(2.7, -1.6, 0)[:2])], 0.42); clavat(g, 'gan1', (7.6, 24.0, 0.6), (0.42, 1, 0.25), 1.12); clavat(g, 'gan2', (-7.4, 23.4, -1.4), (-0.55, 1, -0.1), 1.0)
    g.glow(h(-2.0, 0.1, 5), 4.6, '#ff3a18', 0.62)
    return g


def gripau():
    # La flor s'ha partit, té un ull clucat i la llengua a fora: canta igual
    g = fig_gripau.fes(); VERD, VERD2 = '#6f7f45', '#4c5a34'; treuN(g, 'tija pet ull1 nin1 parp1 bossa1'); m = A(8.6, 9.2, 8.0); d = A(-0.04, 1, 0.10); d /= np.linalg.norm(d)
    P = corba([m - d * 4.6, m, m + d * 3.4, m + d * 4.4 + A(1.2, -0.2, 0.3), m + d * 3.0 + A(3.0, -0.2, 0.6), m + A(3.7, -0.6, 0.8)], pas=8); g.posa('tija', tubm(P, 0.36, 9), '#5c7a3e', w=0.7); o = m + A(3.7, -0.8, 0.8); D = A(0.05, -1, 0.12); D /= np.linalg.norm(D); Bf = base(D, (0, 0, 1))
    for i, a in enumerate((0.2, 1.5, 4.4)): e = Bf @ A(np.sin(a), 0, np.cos(a)); fulla(g, 'pet%d' % i, [o, o + e * 1.2 + D * 1.0, o + e * 1.9 + D * 2.4, o + e * 1.6 + D * 3.8], 0.8, '#d9cfe4' if i % 2 else '#c3b0d6', np.cross(D, e), rev='#a893c2', plec=0.3, nervi=0.14, forma=((0, 0.35), (0.4, 1.0), (0.8, 0.7), (1, 0.05)), w=0.65)
    for i, (x, z, a) in enumerate(((11.6, 9.2, 30), (13.2, 6.8, -20), (9.2, 11.4, 70), (-10.8, 9.8, 15))): g.posa('caigut%d' % i, ovoide((x, 0.35, z), (1.15, 0.18, 0.62), rot((0, 1, 0), a)), '#c3b0d6' if i % 2 else '#d9cfe4', w=0.6, res=0.08)
    # l'ull bo, més obert; l'altre, un bony morat
    p, n = davant(g, 'cos', 4.7, 19.0, 0.8); n = n + A(0.1, 0.05, 0.6); n /= np.linalg.norm(n); B = base((0, 1, 0), n); e = p - n * 0.9; bony = ovoide(e, (2.55, 2.2, 2.2), B); g.posa('cosb', rugos(bony, 0.06, 0.8, 4), '#7d5f78', w=0.95, res=0.11, brill=0.35, pell=taques('#7c5a74', '#6c6a4a', 1.6, 0.25, 5, 0.2)); g.raya([toca(bony, e + B @ A(x, -0.35 - 0.16 * (1.6 - abs(x)), 0), -n)[0] for x in np.linspace(-1.9, 1.9, 13)], 0.62, marge=0.8)
    [g.raya([toca(bony, e + B @ A(x, -0.6, 0), -n)[0], toca(bony, e + B @ A(x * 1.25, -1.25, 0), -n)[0]], 0.34, marge=0.8) for x in (-1.3, -0.4, 0.5, 1.4)]
    tall(g, 'cosf0', 'cos', [(1.4, 18.6), (2.0, 16.9), (1.5, 15.6)], 0.36); tall(g, 'cosf1', 'cos', [(-7.2, 11.6), (-6.2, 13.4), (-4.7, 14.2)], 0.40)
    # llengua penjant per la comissura, per sobre del sac
    Q = corba([(-3.4, 14.0, 7.4), (-3.9, 13.6, 9.4), (-4.2, 11.6, 10.6), (-4.3, 9.2, 10.9), (-3.9, 7.3, 10.7)], pas=8); t = np.linspace(0, 1, len(Q)); G = np.stack([Q + A(1, 0.1, 0.25)[None] * (v * (0.85 + 0.55 * np.sin(np.pi * np.clip(t, 0, 0.92)) ** 0.8) * np.where(t > 0.86, np.sqrt(np.clip(1 - ((t - 0.86) / 0.145) ** 2, 0, 1)), 1))[:, None] + A(0, 0, -0.35)[None] * v * v for v in np.linspace(-1, 1, 9)], 1); g.posa('llengua', graella(G), '#c65a6c', rev='#8e3a4c', w=0.95, plec=0.4, brill=0.45); g.raya(Q[4:-3] + A(0, 0, 0.12), 0.3, marge=0.6)
    tall(g, 'sacf0', 'sac', [(1.6, 12.0), (2.9, 9.8), (2.6, 7.2)], 0.46, punts=3)
    # una fletxa trencada a l'esquena
    a, dd = A(-6.6, 15.6, -2.6), A(-0.75, 1, 0.12); dd /= np.linalg.norm(dd); g.posa('fle', con(a - dd, a + dd * 7.0, 0.36, 0.36), '#8a6a48', w=0.75, res=0.1); B = base(dd, (0.1, 0.1, 1))
    for i, (x, l) in enumerate(((-0.75, 2.6), (0.75, 2.6))): g.posa('flep%d' % i, placa([(0, 0), (x * 1.5, 0.7), (x * 1.5, l + 0.5), (0, l)], 0.16, a + dd * 4.4, B, r=0.03), '#b3413c' if i else '#cfc4b0', w=0.65, res=0.09)
    return g


def espinos(v=0):
    # Li falten mig llom de claus, i els que li queden cremen
    g = fig_espinos.fes(v); PEL2, FE, FOC = '#3d2d29', '#7d7882', '#ff8a2a'; C = A(0, 12.6, -1.4); R = np.random.default_rng(8); fora = []
    c = A(0.2, 14.6, 4.6); T = rot((0, 0, 1), 4) @ rot((1, 0, 0), 14 if v == 0 else -12); h = lambda *q: c + T @ A(*q)
    for i, p in enumerate(g.P):
        if not p['nom'].startswith('clau'): continue
        V = p['m'].V; o = V.mean(0); _, _, W = np.linalg.svd(V - o, full_matrices=False); s = (V - o) @ W[0]; a, b = V[s < s.min() + 0.5].mean(0), V[s > s.max() - 0.5].mean(0); a, b = (a, b) if np.linalg.norm(a - C) < np.linalg.norm(b - C) else (b, a); q = o - C
        calb = (np.hypot(q[0] - 5.4, q[1] - 6.6) < 4.6) or (np.hypot(q[0] + 8.0, q[1] - 0.6) < 3.6); fora.append((p['nom'], a, b, calb or R.uniform() < (0.16 if v == 0 else 0.22)))
    for n, a, b, f in fora:
        d = b - a; L = np.linalg.norm(d); d /= L
        if f:
            treuN(g, '=' + n); k = n[4:]
            if ('roent' + k) in [p['nom'] for p in g.P]: treuN(g, '=roent' + k)
            if R.uniform() < 0.62:  # un tros de clau, partit
                l = R.uniform(0.9, 1.9); g.posa('soca' + k, con(a - d * 0.4, a + d * l, 0.92, 0.62), FE, w=0.75, brill=0.5, res=0.12); g.posa('socat' + k, ovoide(a + d * l, (0.6, 0.22, 0.6), base(d, (0, 0, 1))), '#b9b4bd', w=0.5, res=0.09)
        elif v == 0 and R.uniform() < 0.55: g.posa('roent' + n[4:], con(a + d * L * 0.42, b + d * 0.55, 0.84, 0.18), FOC, w=0.7, emet=1, res=0.11, pell=lambda V, N, q=b, L=L: hexa('#ffe08a') + (hexa('#e0481a') - hexa('#ffe08a')) * st(0.08, 0.5, np.linalg.norm(V - q, axis=1) / L)[:, None]); (R.uniform() < 0.25 and g.glow(b, 3.0, '#ff7a2a', 0.35))
    # un ull clucat amb un tall a sobre
    treuN(g, 'con1 ull1'); tall(g, 'capf0', 'cap', [tuple(h(1.5, 2.6, 0)[:2]), tuple(h(2.2, 0.6, 0)[:2]), tuple(h(2.0, -1.2, 0)[:2])], 0.36); q = [davant(g, 'cap', *h(x, 0.15 - 0.12 * (1.1 - (x - 2.2) ** 2), 0)[:2])[0] for x in np.linspace(1.35, 3.0, 8)]; g.raya(q, 0.5, marge=0.8)
    tall(g, 'cosf0', 'cos', [(-3.2, 9.4), (-1.8, 7.4), (-1.6, 5.0)], 0.46); tall(g, 'cosf1', 'cos', [(-1.4, 9.8), (-0.2, 7.9), (0.0, 5.8)], 0.42)
    for i, (x, z, a, l) in enumerate(((-9.6, 7.4, 24, 4.6), (9.8, 6.2, -38, 4.0), (-6.4, 10.2, 74, 3.4))): e = A(np.cos(np.radians(a)), 0, np.sin(np.radians(a))); g.posa('caigut%d' % i, con((x, 0.7, z) - e * l / 2, (x, 0.3, z) + e * l / 2, 0.75, 0.08), FE, w=0.75, brill=0.4, res=0.12)
    if v == 0: g.fanal((-5, 20, 8), '#ff8a3a', 0.35, 8); g.glow((-2, 15, 0), 12.0, '#ff6a1e', 0.14)
    return g


def cavaller():
    # La campana se li ha obert de dalt a baix i a dins ja no hi ha foscor, hi ha brasa; ha perdut una espatllera i porta dues fletxes
    g = fig_campana.fes(1); FE = '#77706e'; treuN(g, '=esp10 =esp11 =esp12'); T = rot((1, 0, 0), 13) @ rot((0, 0, 1), -5); O = A(0.1, 16.2, 1.2); fr = T @ rot((0, 1, 0), -13); q = lambda *p: O + fr @ A(*p)
    g.fanal(q(0.4, 3.6, 7.4), '#ff6a1c', 1.0, 4.0); g.glow(q(0.4, 4.4, 5.0), 7.5, '#ff4a14', 0.5)
    g.posa('mus', ovoide((6.1, 14.4, 0.4), (2.3, 2.4, 2.5)), '#5a4438', w=0.85, res=0.14); g.posa('tir', tubm(corba([(4.4, 16.4, 2.0), (6.6, 15.6, 2.9), (8.0, 13.4, 2.4), (8.7, 11.6, 1.8)], pas=6), 0.5, 7), '#4a3329', w=0.6)   # la corretja que aguantava l'espatllera
    g.posa('pla', cares(closca(treu(ovoide((8.6, 1.0, 9.4), (2.9, 1.9, 2.6), rot((0, 0, 1), 12)), pla((0, 0.2, 0), (0, 1, 0))), 0.35), 1.0, 0.1), FE, w=0.85, brill=0.2, rev='#2a2830', res=0.14)
    for i, (p, d, l) in enumerate((((7.0, 14.6, 1.6), (0.55, 0.75, 0.62), 7.2), ((-4.6, 24.0, 3.4), (-0.72, 0.62, 0.35), 6.4))):
        a, d = A(*p), A(*d); d /= np.linalg.norm(d); g.posa('fle%d' % i, con(a - d, a + d * l, 0.36, 0.36), '#8a6a48', w=0.75, res=0.1); B = base(d.copy(), (0.1, 0.1, 1))
        for j, x in enumerate((-0.75, 0.75)): g.posa('flep%d%d' % (i, j), placa([(0, 0), (x * 1.5, 0.7), (x * 1.5, 3.1), (0, 2.6)], 0.16, a + d * (l - 2.8), B, r=0.03), '#b3413c' if j else '#cfc4b0', w=0.65, res=0.09)
    return g


def mirall():
    # Ha perdut la perruca: li'n queden dos rotllos i quatre cabells. El mirall s'ha petat i ja no li torna la cara de quan era viu
    g = fig_mirall.fes(0); treuN(g, '=per =rot10 =rot11 =rot12 =rot-10 =lla =vidre'); R = np.random.default_rng(3); c = A(0.2, 21.8, 2.0)
    for i, (x, z, a, l) in enumerate(((-1.6, 1.4, -0.5, 3.6), (0.2, 0.8, 0.1, 4.6), (1.8, 1.2, 0.55, 3.4), (-0.4, 2.6, -0.2, 2.6))): p = A(x, 26.2 - 0.12 * x * x, z); g.posa('pel%d' % i, tubm(corba([p, p + A(a * 0.5 * l, 0.6 * l, 0.1), p + A(a * 1.5 * l, 0.75 * l, 0.5)], pas=6), np.linspace(0.22, 0.10, 13), 6), '#d5cfd9', w=0.55, res=0.07)
    g.raya([davant(g, 'cr', x, y, 0.6)[0] + A(0, 0, 0.05) for x, y in ((2.6, 26.0), (1.7, 25.2), (2.1, 24.3), (1.1, 23.7), (1.5, 23.1))], 0.5, marge=1.4); g.raya([davant(g, 'cr', x, y, 0.6)[0] + A(0, 0, 0.05) for x, y in ((1.7, 25.2), (0.7, 24.9), (0.3, 24.2))], 0.34, marge=1.4)
    # el mirall: al fons, fosca; a la vora, els bocins que encara s'hi aguanten
    o = A(8.6, 16.4, 8.6); B = base(A(-0.05, 1, 0.06), A(0.05, 0.02, 1)); m = lambda x, y, z=0.0: o + B @ A(x, y, z); t = np.linspace(0, 2 * np.pi, 49)[:-1]
    g.posa('cvfons', placa(np.array([(4.7 * np.cos(a), 6.5 * np.sin(a)) for a in t]), 0.2, m(0, 0, 0.0), B, r=0.02), '#191223', w=0.4, res=0.12); an = np.sort(R.uniform(0, 2 * np.pi, 13))
    for i, a in enumerate(an): b = an[(i + 1) % 13] + (6.283 if i == 12 else 0); k = (a + b) / 2; e = R.uniform(0.15, 0.55); g.posa('cvb%d' % i, placa(np.array([(4.7 * np.cos(a), 6.5 * np.sin(a)), (4.7 * np.cos(b), 6.5 * np.sin(b)), (4.7 * e * np.cos(k), 6.5 * e * np.sin(k))]), 0.2, m(0, 0, 0.35), B, r=0.02), ('#8f86cc', '#b9b0f0', '#6d62ac')[i % 3], w=0.55, emet=0.35, brill=0.6, res=0.1)
    tall(g, 'esq', 'cos', [(-3.0, 14.6), (-1.9, 12.8), (-2.4, 10.8)], 0.42)
    return g


FA = {'banyut': banyut, 'gripau': gripau, 'espinos': espinos, 'espinos_fora': lambda: espinos(1), 'cavaller': cavaller, 'mirall': mirall}
def fes(v): return FA[v]()

NOMS = {'banyut_ferit': 'banyut', 'gripau_ferit': 'gripau', 'espinos_ferit': 'espinos', 'espinos_ferit_fora': 'espinos_fora', 'cavaller_ferit': 'cavaller', 'mirall_ferit': 'mirall'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
