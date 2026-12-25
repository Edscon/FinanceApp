# Icones (10): la dels modes de joc. L'Eixam, un fanal encès amb els ratpenats que el volten.
# Els rebots ja tenen la seva: l'heroi fet una bola que surt del terra (fig_icones4.py).
from peces import *
from fig_icones import *

NIT, NIT2, FE_, FE2_ = '#8d74b4', '#54406f', '#6f7787', '#3d4351'
ALA = [(0, 2.2), (1.0, 1.7), (2.0, 2.7), (3.9, 4.0), (6.6, 4.3), (9.2, 2.6), (8.0, 2.2), (7.4, 0.2), (6.0, 1.0), (4.6, -0.9), (3.3, 0.3), (1.6, -1.6), (0, -2.0)]


def ratpenat(g, n, c, gir, k, obre=0):
    """Un ratpenat a contrallum, amb les ales esteses. gir: quant s'inclina; obre: quant aixeca les ales, en graus."""
    c = np.asarray(c, float); T = g.R.T @ rot((0, 0, 1), gir); q = lambda x, y, z=0.0: c + T @ (A(x, y, z) * k)
    for s in (-1, 1):
        R = T @ rot((0, 0, 1), obre * s) @ rot((0, 1, 0), -16 * s); P = [(x * s * k, y * k) for x, y in (ALA if s > 0 else ALA[::-1])]
        g.posa(n + 'al%d' % s, placa(P[::-1], 0.34 * k, c, R, r=0.06), NIT, w=1.5, res=0.12, emet=0.12, pell=taques('#a48acb', NIT2, 2.6 * k, 0.32, 4 + s, 0.16))
        for x, y in ((6.6, 4.0), (4.6, -0.5)): g.raya([c + R @ (A(1.0 * s, 1.0, 0.42) * k), c + R @ (A(x * 0.6 * s, y * 0.7 + 0.5, 0.42) * k), c + R @ (A(x * 0.94 * s, y * 0.94, 0.42) * k)], 0.42, marge=0.9)
        g.posa(n + 'or%d' % s, con(q(0.95 * s, 2.0, 0.5), q(1.7 * s, 4.4, 0.4), 0.85 * k, 0.1), NIT2, w=1.0, res=0.1)
    g.posa(n + 'co', rugos(U(ovoide(q(0, -0.5, 0.4), A(1.7, 2.6, 1.5) * k, T), ovoide(q(0, 1.7, 0.7), A(1.75, 1.6, 1.5) * k, T), k=0.6 * k), 0.1, 0.8, 5), NIT2, w=1.3, res=0.12)
    for s in (-1, 1): e = q(0.72 * s, 1.8, 2.1); g.posa(n + 'ul%d' % s, ovoide(e, A(0.52, 0.6, 0.3) * k, T), '#ffd34a', w=0, emet=1, res=0.06); g.glow(e, 1.8 * k, '#ffb02a', 0.5)


def fes(v):
    g = fig(gir=-14, cap=8); B = g.R.T; c = A(0, -0.4, 0); sq = np.pi / 4
    quad = lambda n, h, y, r: g.posa(n, caixa(c + A(0, y, 0), (r, h, r), 0.2), FE_, w=1.4, brill=0.45, res=0.13, pell=metall(FE_, FE2_, 6))
    # el fanal: base, vidre amb la flama, teulada de quatre aigües i l'anella
    g.posa('pal', con(c + A(0, -12.4, 0), c + A(0, -7.2, 0), 1.1, 1.4), FE_, w=1.4, brill=0.4, pell=metall(FE_, FE2_, 4)); g.posa('peu', torn([(0, -8.6), (2.6, -8.4), (3.0, -7.4), (1.8, -6.6), (0, -6.6)], c), FE_, w=1.3, brill=0.4, res=0.13)
    quad('q0', 0.8, -5.7, 4.5); quad('q1', 0.6, 5.0, 4.8)
    g.posa('te', torn([(0, 5.4), (7.4, 5.2), (7.0, 6.4), (3.6, 9.4), (1.6, 10.8), (0, 11.2)], c, ang=lambda a, r, y: 1.08 / (np.abs(np.sin(a + sq)) + np.abs(np.cos(a + sq))) ** 0.9 * 1.12), FE_, w=1.5, brill=0.45, res=0.15, pell=metall(FE_, FE2_, 7)); g.posa('bo', esfera(c + A(0, 12.0, 0), 1.3), FE_, w=1.2, brill=0.5, res=0.1)
    for x in (-1, 1):
        for z in (-1, 1): g.posa('p%d%d' % (x, z), con(c + A(3.8 * x, -5.2, 3.8 * z), c + A(4.1 * x, 4.8, 4.1 * z), 0.6, 0.6), FE_, w=1.1, brill=0.3, res=0.1)
    g.posa('vi', caixa(c + A(0, -0.3, -1.2), (3.6, 4.8, 0.2), 0.05), '#ffb545', w=0, emet=0.9, res=0.14); flama3(g, 'f', c + A(0, -4.6, 0.6), 9.0, ('#ff9a2e', '#ffd86a', '#fffbe4'), k=1.15, inc=0.12)
    g.glow(c + A(0, 0, 4), 13, '#ffab3a', 0.55); g.glow(c + A(0, 0, 4), 6, '#ffe6a0', 0.5)
    # i els que el volten
    ratpenat(g, 'a', c + B @ A(-8.6, 6.6, 7.5), 16, 0.86, 8)
    ratpenat(g, 'b', c + B @ A(8.8, -0.6, 8.0), -14, 0.80, -4)
    ratpenat(g, 'c', c + B @ A(-7.6, -7.4, 8.5), -8, 0.62, 12)
    return g


NOMS = {'ic_eixam': 'eixam'}
if __name__ == '__main__': fes('eixam').fes('ic_eixam')
