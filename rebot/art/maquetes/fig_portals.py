# Els portals de l'Eixam: un per mapa, i cada un fet del que hi ha en aquell lloc. S'alcen quan cau el cap final. El que hi ha a dins (la llum que
# gira) el dibuixa el joc, i per això l'obertura és buida. Mateixa mirada i mateixa mida que les peces del camp de nit.
from fig_panta import *
from fig_farga import acer, fumat, calius, cendra, martell_, roent_, MAO, MAO2, ACER, ACER2

BUIT, IMP = 15.5, 34.0   # mitja amplada de l'obertura i alçada on arrenca la volta

def mausoleu():
    """La porta d'un mausoleu que ja no hi és: només en queda l'arc. La reixa ha cedit cap enfora, i algú hi ha deixat espelmes per saber tornar."""
    g = cosa(100, 86, gir=-7, cap=20); R = np.random.default_rng(12)
    # dos graons, gastats al mig
    for j, (w_, z, d_, L) in enumerate(((27.0, 1.6, 8.6, (-26.5, -11.0, 4.6, 26.5)), (22.6, -0.6, 5.4, (-22.4, -6.0, 9.4, 22.4)))):
        for i in range(3): a, b = L[i], L[i + 1]; carreu(g, ((a + b) / 2, 1.0 + 1.9 * j + R.uniform(-0.15, 0.1), z), ((b - a) / 2 - 0.12, 0.98, d_), 61 + i + 7 * j, rot((0, 1, 0), R.uniform(-1.2, 1.2)), (i + j) % 3, 0.9 if j else 0.7, 0.19, 0.95)
    # els dos pilars, amb base i capitell
    for sx in (-1, 1):
        x = 20.0 * sx; y = 3.8; carreu(g, (x, y + 1.5, -1.0), (5.4, 1.5, 5.0), 31 + sx, k=1, w=1.05); y += 3.0
        for k in range(5): h = (3.0, 2.3)[k % 2]; carreu(g, (x + R.uniform(-0.2, 0.2), y + h, -1.0), (4.0 + 0.45 * (k % 2), h - 0.05, 3.9), 41 + k + 9 * (sx > 0), rot((0, 1, 0), R.uniform(-2.5, 2.5)), int(R.integers(3)), 1.0, 0.18, 1.0); y += 2 * h
        carreu(g, (x, y + 1.1, -1.0), (5.3, 1.15, 4.9), 51 + sx, k=2, w=1.05); alt = y + 2.3
    # la volta apuntada, sencera, i la clau
    c0 = 4.6; r0 = BUIT + c0 + 0.3; r1 = r0 + 8.0; fi = np.arccos(c0 / ((r0 + r1) / 2)); seg = lambda sx, a0, a1, e: [(sx * (r_ * np.cos(a) - c0), alt + r_ * np.sin(a)) for r_, L in ((r0 + e, np.linspace(a0, a1, 6)), (r1 + e, np.linspace(a1, a0, 6))) for a in L]
    for sx in (-1, 1):
        for k in range(5): e = R.uniform(-0.3, 0.35); g.posa(g.nom('d_'), cares(rugos(placa(seg(sx, fi * k / 5.6 + 0.012, fi * (k + 1) / 5.6 - 0.012, e), 3.6 + R.uniform(-0.2, 0.3), (0, 0, -1.0), r=0.35), 0.11, 1.3, k + 3 + 6 * (sx > 0)), 2.0, 0.10, 5 + k), (PED, '#98939d', '#7d7a88')[(k + (sx > 0)) % 3], w=1.05, res=0.19, pell=pedra(*((PED, PED2), ('#98939d', '#6a6574'), ('#7d7a88', '#514e5e'))[(k + (sx > 0)) % 3], MOL, 0.74, 4 + k, m2=MOL2))
    yt = alt + np.sqrt(r0 ** 2 - c0 ** 2); g.posa('cl', cares(rugos(placa([(-3.0, yt - 1.2), (3.0, yt - 1.2), (4.9, yt + 9.2), (0, yt + 11.4), (-4.9, yt + 9.2)], 4.3, (0, 0, -0.8), r=0.5), 0.1, 1.3, 9), 2.0, 0.1, 9), '#98939d', w=1.1, res=0.18, pell=pedra('#98939d', '#6a6574', MOL, 0.8, 7, m2=MOL2))
    crani(g, 'k', A(0, yt + 4.6, 4.2), rot((1, 0, 0), 6), 0.86, '#c6bfb4', w=0.95, ull=None, fons='#14121a', pell=pedra('#cbc4b8', '#928b92', s=5), rug=0.09)
    # la reixa: la fulla dreta penja del golfo de dalt; l'esquerra és a terra, repenjada als graons
    for sx, ob, cau in ((1, 0.42, 7), (-1, 0.36, -4)):
        o = A(15.6 * sx, 6.4, 3.4); d = A(ob * sx, 0, 0.9); d = d / np.linalg.norm(d); T = rot((0, 0, 1), -cau * sx); w = lambda s_, y: o + T @ (d * s_ + A(0, y, 0))
        for i in range(4): s_ = 0.4 + 3.2 * i; h = 24.0 + 2.6 * np.sin(np.pi * i / 3); barra(g, w(s_, 0), w(s_, h), 0.46, 3 + i, w=0.62); punxa(g, w(s_, h), (0, 1, 0), 0.72, 3)
        for y in (3.2, 19.6): barra(g, w(0, y), w(10.4, y), 0.5, 5, w=0.62)
    # espelmes als graons i heura en un pilar
    for x, z, h, r_ in ((-12.4, 8.2, 3.6, 0.95), (-9.8, 9.2, 2.2, 0.85), (12.0, 8.6, 2.8, 0.9)): espelma(g, (x, 1.9, z), h, r_, ('#ff8a2a', '#ffcf6a', '#fff6d6'))
    heura(g, 'h', [(-24.0, 3.4, 3.0), (-22.6, 10.0, 3.4), (-21.0, 17.0, 3.4), (-23.4, 24.0, 3.2), (-21.0, 31.0, 3.4), (-24.6, 38.0, 3.2), (-23.0, 45.0, 3.0), (-18.6, 52.0, 3.0)], 17, 1.2, s=4)
    pedres(g, ((28.6, 5.0, 2.1), (-29.0, 7.0, 1.7), (24.6, 11.0, 1.3))); herba(g, ((-29.6, 1.0, 6, 6.0), (29.4, -1.0, 6, 6.2), (-18.0, 10.6, 4, 3.4), (19.6, 11.0, 4, 3.6))); return g

def arrels():
    """Dues arrels que han sortit del fang buscant-se i s'han fet un nus. Els pots de cuques de llum són de qui hi ha passat abans."""
    g = cosa(108, 92, gir=-6, cap=20); R = np.random.default_rng(23); bassal(g, 0.0, 5.0, 28.0, 9.2, 17); T1, T2 = '#62564a', '#3a332c'
    vet = lambda V, N: (lambda c: c + (hexa(VERD2) - c) * (0.8 * st(0.36, 0.56, N[:, 1] * 0.7 + 0.5 * soroll3(V * 0.3, 7)))[:, None])(hexa(T1) + (hexa(T2) - hexa(T1)) * st(-0.02, 0.26, 0.7 * soroll3(V * (0.9, 0.12, 0.9), 4) + 0.3 * soroll3(V * (2.2, 0.3, 2.2), 6))[:, None])
    CS = []
    for q, (P, rr) in enumerate((
        ([(-20.6, -1.0, 0), (-21.6, 11.0, 1.2), (-19.2, 23.0, 0.2), (-22.0, 34.0, -0.8), (-17.4, 44.6, 0.4), (-8.6, 53.0, 1.6), (1.6, 57.0, 1.8), (11.0, 60.6, 0.2)], (5.2, 4.3, 4.1, 3.7, 3.4, 3.0, 2.4, 1.2)),
        ([(20.4, -1.0, 0), (22.4, 10.0, -0.6), (19.4, 21.0, 0.8), (21.4, 32.0, 0.6), (18.6, 43.0, -0.8), (10.4, 51.6, -1.8), (0.2, 56.8, -1.6), (-9.4, 62.0, -0.2)], (5.4, 4.5, 3.9, 3.8, 3.3, 3.1, 2.5, 1.3)))):
        sx = -1 if q == 0 else 1; arr = []
        for i in range(5): a = np.radians((-150, -95, -35, 30, 85)[i] * 1.0) * sx + R.uniform(-0.15, 0.15); e = A(np.sin(a), 0, np.cos(a)); l = R.uniform(8.0, 11.0) * (0.72 if e[0] * sx < -0.3 else 1.0); h0 = R.uniform(8.0, 13.0); o = A(P[0][0], 0, 0); arr.append(tub([o + A(0, h0, 0) + e * 2.4, o + A(0, h0 * 0.62, 0) + e * (l * 0.5), o + A(0, 2.6, 0) + e * (l * 0.86), o + e * l + A(0, -1.0, 0)], (2.2, 1.7, 1.3, 0.8), k=0.9))
        f = comu(U(tub(P, rr, k=1.5), *arr, k=1.5), TERRA); C = corba(P, pas=8); CS.append(C)
        g.posa('t%d' % q, S(lambda V, f=f: f(V) + (0.30 * soroll3(V * (0.8, 0.14, 0.8), 3 + q) + 0.11 * soroll3(V * 0.9, 5)).astype(f4), f.lo - 0.5, f.hi + 0.5), T1, w=1.2, res=0.22, rev='#14100f', grup='arb', pell=vet)
        # la veta, seguint la torçada
        for u0, u1, a in ((0.12, 0.36, -0.4), (0.3, 0.55, 0.5), (0.5, 0.74, -0.3), (0.2, 0.42, 0.7)):
            i0, i1 = int(u0 * (len(C) - 1)), int(u1 * (len(C) - 1)); rad = lambda i: np.interp(i / (len(C) - 1), np.linspace(0, 1, len(rr)), rr); g.raya([C[i] + A(np.sin(a + 0.03 * (i - i0)) * rad(i) * 0.98, 0, np.cos(a + 0.03 * (i - i0)) * rad(i) * 0.98) for i in range(i0, i1)], 0.34, marge=1.3)
    pt = lambda q, u: CS[q][int(u * (len(CS[q]) - 1))]
    for q, u, d, l, r_ in ((0, 0.62, (-0.8, 0.9, 0), 13, 1.4), (0, 0.98, (0.9, 0.7, 0.1), 12, 1.1), (1, 0.6, (0.9, 0.8, -0.1), 14, 1.5), (1, 0.98, (-0.7, 1.0, 0), 13, 1.2), (0, 0.4, (-1, 0.3, 0.1), 9, 1.0), (1, 0.36, (1, 0.45, 0.1), 9, 1.0)): branca(g, pt(q, u), d, l, r_, 1, R, T1, T2, puja=0.08)
    for q, u, l in ((0, 0.58, 8.0), (0, 0.72, 6.0), (1, 0.62, 7.0), (1, 0.76, 6.5), (1, 0.9, 4.5), (0, 0.88, 5.0)): molsa_p(g, pt(q, u) + A(0, -1.8, 0.8), l, R, 4)
    pot(g, pt(0, 0.68) + A(0.4, -2.2, 1.6), 5.5, 1.15); pot(g, pt(1, 0.7) + A(-0.4, -2.2, 1.6), 9.5, 1.3); pot(g, pt(1, 0.36) + A(8.4, 2.6, 1.0), 4.0, 1.0)
    # bolets de prestatge a les arrels
    for x, y, z, r_, s_ in ((-24.6, 14.0, 2.6, 2.6, -1), (-23.6, 18.4, 2.8, 1.9, -1), (25.4, 24.0, 2.0, 2.4, 1), (24.6, 20.4, 2.2, 1.7, 1)): g.posa(g.nom('bo_'), comu(ovoide((x, y, z), (r_, r_ * 0.5, r_ * 0.9)), pla((0, y - 0.1, 0), (0, -1, 0))), '#c98a52', w=0.7, res=0.11, pell=taques('#d29a60', '#96603a', 1.2, 0.2, int(y), 0.14))
    for i, (x, z, h) in enumerate(((-30.6, -1.0, 22), (-32.6, 1.0, 28), (31.4, -1.4, 26), (33.4, 0.6, 19))): canya(g, (x, 0, z), h, R, cap=i in (1, 2))
    nenufar(g, -14.6, 11.6, 2.0, 0.5); nenufar(g, 13.8, 12.2, 1.8, 2.3, flor=True); nenufar(g, -10.4, 13.0, 1.3, 1.1); return g

def boca():
    """La boca d'un forn alt, tota de ferro reblat. Els dos martells creuats són del Forjador; la vora encara és roent de l'última colada."""
    g = cosa(100, 86, gir=-6, cap=20); R = np.random.default_rng(31); cendra(g, (0, 0, 6.4), (31.0, 1.2, 14.0), 6)
    rb = 23.6; ra = BUIT + 1.2; yc = IMP + 2.0
    # dos peus de pedra de forn
    for sx in (-1, 1):
        for j, (h, w_) in enumerate(((3.2, 6.2), (2.7, 5.3))): y = 3.2 if j == 0 else 9.1; g.posa(g.nom('p_'), cares(rugos(caixa((21.6 * sx, y, -0.6), (w_, h, 5.6 - 0.5 * j), 0.5, rot((0, 1, 0), 2.0 * sx * (j - 0.5))), 0.12, 1.5, 4 + j + 3 * (sx > 0)), 2.0, 0.14, 8 + j, bloc=True), MAO, w=1.05, res=0.18, pell=fumat(MAO, MAO2, 4 + j, 6, 26, 0.6))
    # la ferradura: planxes reblades, una a una
    n = 11; tot = np.pi + 2 * 0.92; punt = lambda t, r_: (r_ * np.sin(t), yc + r_ * np.cos(t)) if abs(t) < np.pi / 2 else (np.sign(t) * r_, yc - (abs(t) - np.pi / 2) * 26.0)
    for i in range(n):
        a0, a1 = -tot / 2 + tot * i / n + 0.012, -tot / 2 + tot * (i + 1) / n - 0.012; e = R.uniform(-0.25, 0.35); L = np.linspace(a0, a1, 7); P = [punt(t, rb + e) for t in L] + [punt(t, ra) for t in L[::-1]]
        g.posa(g.nom('a_'), rugos(placa(P, 3.4 + R.uniform(-0.15, 0.35), (0, 0, 0), r=0.3), 0.06, 1.2, i), ACER, w=1.1, brill=0.42, res=0.17, pell=acer(3 + i, *(('#666a76', '#3f424d'), ('#5b5f6b', '#383b46'), ('#73707a', '#45434e'))[i % 3]))
        for t in (a0 + 0.07, a1 - 0.07):
            for r_ in (ra + 2.0, rb - 1.9): x, y = punt(t, r_); reblo(g, g.nom('a_'), A(x, y, 3.7), (0, 0, 1), '#8a8692', 0.62)
    # la vora roent, per dins
    T_ = np.linspace(-tot / 2, tot / 2, 60); g.posa('ro', tubm(np.array([(*punt(t, ra + 0.1), 1.6) for t in T_]), 0.95 + 0.12 * np.sin(np.arange(60) * 1.3), 8), '#ff8a2a', w=0.5, res=0.14, emet=1, pell=taques('#ffb84a', '#e8501c', 2.0, 0.2, 5, 0.3))
    for t in np.linspace(-1.5, 1.5, 6): x, y = punt(t, ra + 1.0); g.glow(A(x, y, 4.0), 6.5, '#ff7a2a', 0.26)
    # els martells creuats i la roda dentada
    top = yc + rb; D = dentat(12, 5.0, 6.6); g.posa('de', treu(placa(D, 1.3, (0, top + 1.0, 2.2), r=0.2), placa([(2.3 * np.cos(a), 2.3 * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 17)[:-1]], 3, (0, top + 1.0, 2.2))), '#a87a3c', w=0.9, brill=0.5, res=0.14, pell=taques('#b98a44', '#6f4c26', 1.6, 0.2, 5, 0.14))
    for sx in (-1, 1): d = A(0.86 * sx, -0.62, 0.0); martell_(g, A(-9.4 * sx, top + 8.6, 5.0 + 0.8 * sx), d, 1.36, (0, 0, 1), l=15.0)
    # cadenes a banda i banda, clavades a terra
    for sx in (-1, 1):
        a, b = A(22.4 * sx, 40.0, 3.2), A(30.6 * sx, 1.6, 7.4); C = corba([a, a * 0.62 + b * 0.38 + A(-1.6 * sx, -3.2, 0.6), a * 0.28 + b * 0.72 + A(-1.4 * sx, -3.0, 0.6), b], pas=10); cadena(g, g.nom('c_'), C, ACER, 1.25, 0.6, 0.3); g.posa(g.nom('c_'), anella(a, 1.7, 0.45, (0.2 * sx, 0.1, 1)), ACER, w=0.6, brill=0.4, res=0.1); g.posa(g.nom('c_'), roc(b + A(0.2 * sx, -0.6, 0), (2.4, 1.6, 2.2), 9 + sx, 0.5), MAO, w=0.85, res=0.14, pell=fumat(MAO, MAO2, 5, 6, 26, 0.5))
    calius(g, (-23.6, 0.6, 9.0), 5.0, 2.6, 13, 3, viu=0.45, k=1.0, llum=0.55); calius(g, (24.0, 0.6, 9.6), 4.4, 2.4, 11, 7, viu=0.45, k=1.0, llum=0.55); g.fanal((0, 6.0, 12.0), '#ff7a2a', 0.8, 18); return g

FA = dict(mausoleu=mausoleu, arrels=arrels, boca=boca)
def fes(v): return FA[v]()
NOMS = {'portal_cementiri': 'mausoleu', 'portal_panta': 'arrels', 'portal_farga': 'boca'}
