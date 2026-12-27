# L'Espiadimonis: una libèl·lula de vidre de color i plom, com el d'una vidriera. Tot el que veu ho porta a la Mirallera, en un bocí de mirall.
from peces import *
from mira import Figura, hexa, st

PLOM, PLOM2, OR = '#2b2438', '#4c4160', '#c99a48'
VID = ('#7a4fd6', '#5a37ac', '#a985f2')

def fes(v=0):
    """v: 0, ales amunt; 1, ales avall."""
    g = Figura(gir=-26, cap=6, U=44, alt=42, y0=38); R = np.random.default_rng(5)
    # quatre ales de vidriera: dues de grosses i dues de petites, amb els ploms
    for s in (-1, 1):
        Q = ((((1.4, 20.0, -1.6), (5.6, 25.4, -2.8), (10.8, 30.4, -3.4), (15.4, 33.6, -3.0)), 3.7, '#8fe0e4', (-0.8, 1, 0.3)), (((1.6, 18.4, -1.6), (6.4, 20.6, -2.8), (11.4, 22.4, -3.2), (15.0, 22.2, -2.6)), 3.1, '#d79bf0', (-0.2, 1, 0.3))) if v == 0 else \
            ((((1.4, 19.8, -1.6), (6.6, 20.4, -2.4), (12.4, 18.8, -2.6), (17.0, 16.0, -2.0)), 3.7, '#8fe0e4', (0.3, 1, 0.3)), (((1.6, 18.0, -1.6), (5.8, 15.4, -2.4), (10.0, 11.6, -2.6), (12.8, 7.8, -2.0)), 3.1, '#d79bf0', (0.8, 1, 0.3)))
        for k, (P, w_, col, cst) in enumerate(Q):
            cst = A(cst[0] * s, cst[1], cst[2]); P = [(x * s, y, z) for x, y, z in P]
            C = fulla(g, 'ala%d%d' % (s, k), P, w_, col, cst, rev=col, plec=0.08, nervi=0.42, forma=((0, 0.10), (0.15, 0.36), (0.5, 0.84), (0.8, 1.0), (0.94, 0.68), (1, 0.14)), w=1.0, emet=0.30, brill=0.5)
            T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; B = np.broadcast_to(cst, C.shape); B = B - T * (B * T).sum(1)[:, None]; B /= np.linalg.norm(B, axis=1)[:, None]; n = len(C)
            for q in (0.34, 0.54, 0.74): i = int(q * n); [g.raya([C[i], C[min(n - 1, i + 2)] + B[i] * e * w_ * 0.42, C[min(n - 1, i + 4)] + B[i] * e * w_ * 0.80], 0.34, marge=0.9, c=PLOM) for e in (-1, 1)]
    # la cua: grans de vidre enfilats amb anelles d'or, fins a l'agulla. Penja i es torça cap endavant
    C = corba([A(0, 15.4, -1.0), A(-0.5, 11.0, -1.8), A(0.2, 6.6, -0.8), A(2.2, 3.2, 2.2), A(4.4, 2.6, 5.2)], pas=10); m = len(C) - 1
    for i in range(6):
        u0, u1 = i / 6.0, (i + 0.86) / 6.0; a, b = C[int(u0 * m)], C[int(u1 * m)]; r = 1.75 - 0.19 * i; g.posa('gr%d' % i, cares(U(ovoide((a + b) / 2, (r, np.linalg.norm(b - a) * 0.60, r), base(np.array(b - a, float), A(0, 0.2, 1.0))), con(a, b, r * 0.72, r * 0.62), k=0.4), 1.5, 0.22, i + 2), VID[i % 3], w=0.8, brill=0.8, emet=0.22, res=0.12)
        i and g.posa('an%d' % i, esfera(a, r * 0.74), OR, w=0.5, brill=0.6, res=0.1)
    a, b = C[-1], C[-1] + (C[-1] - C[-4]) / np.linalg.norm(C[-1] - C[-4]) * 4.6; g.posa('ag', con(a, b, 0.62, 0.05), '#e9defc', w=0.6, brill=0.8, emet=0.4, res=0.08)
    # el tòrax: un cristall engastat en plom
    g.posa('to', cares(rugos(ovoide((0, 18.4, 0), (3.1, 3.9, 3.1)), 0.10, 1.2, 4), 2.2, 0.34, 5), VID[0], w=1.0, brill=0.8, emet=0.24, res=0.13); g.posa('co', torn([(1.5, 21.4), (2.6, 21.2), (2.8, 22.0), (1.6, 22.4)], (0, 0, 0)), OR, w=0.65, brill=0.6, res=0.1); g.posa('ci', torn([(1.2, 14.8), (2.0, 14.8), (2.1, 15.7), (1.2, 15.8)], (0, 0, 0)), OR, w=0.6, brill=0.6, res=0.1)
    # el cap: una gemma tallada, ampla, sense ulls; s'hi reflecteix el que té al davant
    c = A(0.2, 24.8, 1.0); T = rot((0, 0, 1), -7) @ rot((1, 0, 0), 14); g.posa('cap', cares(U(ovoide(c + T @ A(-2.2, 0.3, 0.3), (2.7, 2.5, 2.5), T), ovoide(c + T @ A(2.2, 0.3, 0.3), (2.7, 2.5, 2.5), T), k=0.7), 1.9, 0.42, 7), '#c06bf0', w=1.05, brill=1.0, emet=0.42, res=0.12)
    g.posa('tr', comu(ovoide(c + T @ A(0, 0.2, 0.6), (0.9, 3.0, 2.9), T), pla(c + T @ A(0, -2.2, 0), T @ A(0, -1, 0))), PLOM, w=0.7, brill=0.4, res=0.1)
    for s in (-1, 1): g.posa('bo%d' % s, con(c + T @ A(0.7 * s, -1.8, 2.4), c + T @ A(1.5 * s, -3.6, 3.4), 0.55, 0.08), PLOM2, w=0.55, brill=0.4, res=0.08); g.posa('at%d' % s, tubm(corba([c + T @ A(0.7 * s, 2.4, 1.2), c + T @ A(1.8 * s, 4.6, 1.6), c + T @ A(3.6 * s, 5.4, 2.2)], pas=5), np.linspace(0.34, 0.12, 11), 6), PLOM, w=0.5)
    # les potes, de plom: les de davant aguanten el bocí de mirall
    p = A(3.4, 13.0, 7.0); Tm = rot((0, 1, 0), 18) @ rot((0, 0, 1), -16); g.posa('mi', placa([(-2.0, -2.2), (1.4, -2.8), (2.6, 0.6), (0.6, 3.2), (-2.4, 1.4)], 0.4, p, Tm, r=0.04, bisell=0.3), '#dfe8ff', w=0.8, brill=1.0, emet=0.55, res=0.1); g.glow(p + A(0, 0, 1), 5.0, '#cfe0ff', 0.45)
    for s, q in ((-1, (-1.7, 0.4, 0.5)), (1, (2.0, -1.4, 0.5))): dit(g, 'pd%d' % s, [(1.8 * s, 17.8, 2.0), (4.4 * s, 16.4, 4.6), p + Tm @ A(*q)], 0.50, 0.26, PLOM2, w=0.65)
    for s in (-1, 1): dit(g, 'pe%d' % s, [(2.0 * s, 16.8, 0.6), (5.2 * s, 15.0, 1.4), (4.6 * s, 10.6, 2.4), (5.8 * s, 8.6, 3.2)], 0.48, 0.18, PLOM2, w=0.65)
    g.fanal(c + A(0, 2, 6), '#d9a8ff', 0.7, 8); g.glow(A(0, 19, 3), 8.0, '#b48cff', 0.26); return g

NOMS = {'espia': 0, 'espia_b': 1}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
