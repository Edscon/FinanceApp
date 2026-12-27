# El Sembrador de vidre: és de l'orde del Prisma, dels que ja no parlen. Duu un sac ple de llavors de cristall i les escampa per on passa, perquè
# la cova creixi. No té cara: només el vidre, i la llum que hi entra per un costat i en surt de colors per l'altre.
from peces import *
from mira import hexa, st
from postures import treuN, mouN, full
import fig_prisma

HAB, HAB2, OR, PELL, SAC, VID, VID2 = '#3f3a6b', '#2a2649', '#c79d4a', '#a99bb4', '#86684c', '#b48cff', '#f0e4ff'
def llum_(o, D, l, c0='#7f56d8', c1=VID2): return lambda V, N: (lambda t: hexa(c0) * (1 - t) + hexa(c1) * t)((st(0.05, 0.95, (V - o) @ D / l) * 0.75 + 0.25 * st(-0.2, 0.8, N[:, 1]))[:, None])
def cristall(g, n, o, d, l, r, s=1, c0='#7f56d8', c1=VID2, em=0.62, w=0.75, **k): o, D = A(*o), A(*d); D = D / np.linalg.norm(D); g.posa(n, gemma(o, D, l, r, 6, s), VID, w=w, emet=em, brill=0.45, pell=llum_(o, D, l, c0, c1), **k)

def fes(v=0):
    """v = 1: el gest de sembrar, amb el braç obert i les llavors volant."""
    g = fig_prisma.fes(); treuN(g, 'man-1 man1 bocam ma-1 ma1 cera deg fl blanc iris nin bri gem')
    if v: full(g, U=62, alt=42, y0=36)
    # el que li creix al voltant de l'argolla
    for i, (a, l, r, b) in enumerate(((-150, 7.5, 1.2, 0.55), (165, 9.0, 1.35, 0.35), (120, 6.6, 1.1, 0.6), (-108, 5.6, 1.0, 0.8))): t = np.radians(a); e = A(np.sin(t), 0, np.cos(t)); cristall(g, 'cr%d' % i, A(0, 17.4, 0) + e * 2.4, e * b + A(0, 1, 0), l, r, i + 2)
    g.glow(A(0, 21, -4), 8.0, VID, 0.3)
    # el sac, penjat de l'espatlla i obert
    B = rot((0, 0, 1), 10) @ rot((1, 0, 0), 12); b = A(-4.6, 7.4, 6.6); q = lambda *w: b + B @ A(*w)
    g.posa('sac', cares(rugos(treu(U(ovoide(b, (3.9, 3.7, 3.1), B), con(q(0, 1.6, 0), q(0, 3.7, 0), 3.0, 3.4), k=0.9), ovoide(q(0, 4.4, 0.2), (3.0, 2.9, 2.7), B)), 0.10, 1.2, 5), 2.0, 0.10, 6), SAC, w=1.0, res=0.14, pell=taques(SAC, '#6b5140', 0.8, 0.2, 3, 0.2)); g.posa('vsac', torn([(2.5, -0.35), (3.6, -0.45), (3.85, 0.1), (3.5, 0.55), (2.6, 0.45)], q(0, 3.7, 0), B), '#a08360', w=0.8, res=0.12)
    g.raya([q(-1.7, 0.6, 3.05), q(-0.9, -1.6, 2.9)], 0.3, marge=0.8); g.raya([q(1.5, 1.2, 3.0), q(1.2, -0.8, 3.05)], 0.3, marge=0.8)
    for i, (x, z, d, l, r) in enumerate(((-1.4, 0.4, (-0.45, 1, 0.1), 5.6, 1.15), (0.4, -0.5, (0.1, 1, -0.1), 7.0, 1.3), (1.8, 0.5, (0.5, 1, 0.15), 5.0, 1.05), (0.1, 1.5, (-0.15, 1, 0.35), 4.6, 1.0))): cristall(g, 'll%d' % i, q(x, 2.4, z), B @ A(*d), l, r, i + 5, em=0.75)
    g.glow(q(0, 5.2, 1), 6.0, VID, 0.45); g.fanal(q(0.4, 6.0, 1.6), '#c9a6ff', 0.9, 6.5)
    C = corba([q(-2.6, 3.4, 0.2), A(-4.6, 13.0, 3.9), A(-2.4, 16.6, 3.6), A(1.6, 17.0, 1.6), A(3.8, 14.0, -2.4)], pas=8); g.posa('corr', tubm(C, 0.42, 7), '#5b4032', w=0.6)
    # el braç que l'aguanta
    h = A(-7.4, 9.4, 8.6); g.posa('man-1', tub([A(-4.4, 13.4, 1.4), A(-9.0, 9.6, 3.2), h - A(-0.6, 0.2, 1.4)], [2.0, 2.5, 2.7], k=0.9), HAB, w=1.0, res=0.15); u = A(0.35, 0.05, 0.93); g.posa('bocam-1', torn([(0, -0.6), (2.6, -0.6), (3.0, 0.5), (2.5, 0.6), (0, 0.2)], h - A(-0.5, 0.2, 0.9), base(u.copy(), (0, 1, 0.2))), OR, w=0.75, res=0.12); ma(g, 'ma-1', h, (0.80, -0.05, 0.60), (-0.5, 0.5, 0.7), PELL, 0.95, corb=0.55, sep=10, polze=1, w=0.7)
    # el que sembra
    if not v: co, wr, d, n = A(8.6, 9.8, 3.4), A(8.4, 11.2, 9.6), (0.05, -0.30, 0.95), (0, 0.95, 0.3)
    else: co, wr, d, n = A(9.6, 12.4, 3.0), A(14.8, 15.6, 6.6), (0.80, 0.25, 0.50), (-0.25, 0.95, -0.05)
    u = wr - co; u /= np.linalg.norm(u); g.posa('man1', tub([A(4.4, 13.4, 1.4), co, wr - u * 0.9], [2.0, 2.5, 2.7], k=0.9), HAB, w=1.0, res=0.15); g.posa('bocam1', torn([(0, -0.6), (2.6, -0.6), (3.0, 0.5), (2.5, 0.6), (0, 0.2)], wr - u * 0.4, base(u.copy(), (0, 1, 0.2))), OR, w=0.75, res=0.12); ma(g, 'ma1', wr, d, n, PELL, 1.0, corb=0.42 if not v else 0.10, sep=9 if not v else 17, polze=-1, w=0.72)
    L = ((9.4, 6.8, 12.8, 2.4, (0.2, -1, 0.1)), (7.6, 4.2, 12.6, 2.0, (-0.3, -1, 0.1)), (10.6, 2.6, 12.4, 1.8, (0.3, -1, 0))) if not v else ((20.6, 18.6, 8.6, 3.4, (1, 0.45, 0.2)), (21.4, 13.4, 10.6, 3.6, (1, -0.25, 0.3)), (17.8, 9.4, 12.6, 3.2, (0.8, -0.8, 0.3)), (17.6, 21.6, 8.0, 2.4, (0.7, 0.9, 0)))
    for i, (x, y, z, l, d) in enumerate(L): cristall(g, 'cau%d' % i, (x, y, z), d, l, 0.75 if not v else 0.95, i + 9, em=0.85, ombra=0); g.glow(A(x, y, z) + A(*d) * l * 0.4, 3.0, VID, 0.4)
    return g

NOMS = {'sembrador': 0, 'sembrador_a': 1}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
