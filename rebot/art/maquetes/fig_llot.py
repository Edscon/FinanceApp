# El Llot: el fang del fons de la cripta s'ha empassat tanta gent que ha après a caminar. Allarga la mà: encara hi cap algú més.
from peces import *
from mira import Figura, hexa, st

def fes(v=0, atac=0):
    g = Figura(gir=-28, cap=8); FANG, FANG2, LLUM, OS, FE = '#6a6340', '#4a4a30', '#d8f06a', '#cfc2a6', '#8a7f78'
    c = A(0.8, 19.4, 2.4); T = rot((0, 0, 1), -8) @ rot((1, 0, 0), 14); h = lambda *v: c + T @ A(*v)
    cos = U(ovoide((0, 0.2, 0.6), (9.8, 1.6, 8.4)), ovoide((0, 6.2, 0), (6.9, 7.2, 6.2)), ovoide((-0.2, 12.6, 0), (5.9, 4.9, 5.1)), ovoide(c, (5.4, 5.0, 5.2), T), tub([h(0, 2.4, -0.6), h(-1.8, 6.2, -2.6), h(-5.4, 6.4, -4.6), h(-7.4, 4.6, -5.6)], [3.6, 2.3, 1.2, 0.35], k=1.4), k=2.6)
    br = tub([(-4.6, 13.8, 0.2), (-10.2, 15.0, 0.2), (-12.6, 19.6, 2.0), (-12.2, 23.6, 5.0)], [2.7, 2.2, 1.9, 1.7], k=1.2) if atac else tub([(-5.0, 13.2, 0.4), (-9.4, 10.0, 1.6), (-10.6, 5.4, 3.0), (-11.4, 0.6, 3.6)], [2.5, 2.0, 1.7, 2.3], k=1.2); cos = U(cos, br, k=1.6); cos = treu(cos, pla((0, 0.05, 0), (0, 1, 0)), k=0.3)
    R = np.random.default_rng(6); gotes = []
    for i in range(16): a = np.radians(R.uniform(-80, 80)); y = R.uniform(6.5, 13.5); p, n = toca(cos, (0, y, 0), (-np.sin(a), 0, -np.cos(a))); l = R.uniform(1.5, 4.2); gotes += [con(p - n * 0.25, p - n * 0.05 + A(0, -l, 0) + n * 0.05 * l, 0.62, 0.42)]
    ulls = [ovoide(h(-2.05, 0.7, 4.4), (1.3, 1.65, 2.6), T @ rot((0, 0, 1), -16)), ovoide(h(2.0, 0.5, 4.4), (1.05, 1.3, 2.6), T @ rot((0, 0, 1), 20))]; boca = ovoide(h(0.2, -4.6 if atac else -3.6, 4.6), (3.5, 4.4, 3.8) if atac else (2.3, 2.5, 3.2), T @ rot((0, 0, 1), 8)); g.posa('cos', rugos(treu(U(cos, *gotes, k=0.7), *ulls, boca, k=0.6), 0.16, 1.7, 5), FANG, w=1.1, res=0.17, brill=0.55, rev='#15130e', pell=taques(FANG, FANG2, 3.0, 0.16, 8, 0.14, eix=(1, 1.7, 1)))
    g.posa('fosc', ovoide(h(0, -2.0 if atac else -1.0, 0.9), (3.6, 5.8 if atac else 4.6, 2.2), T), '#15130e', w=0, pla=1)
    for (x, y, r) in ((-2.0, 0.5, 0.75), (2.0, 0.35, 0.6)): g.posa('ull%d' % x, ovoide(h(x, y, 3.2), (r, r * 0.8, 0.3), T), LLUM, w=0, emet=1, res=0.07); g.glow(h(x, y, 4.0), 3.0, '#b8e04a', 0.42)
    for x, w_ in ((-0.9, 0.34), (0.5, 0.26), (1.4, 0.2)): g.posa('fil%d' % (x * 10), con(h(x * (1.7 if atac else 1), -1.0 if atac else -1.4, 4.3), h(x * (1.5 if atac else 0.9) + 0.2, -8.2 if atac else -5.8, 4.5), w_ * 1.5, w_), FANG, w=0.5, brill=0.5, res=0.1)
    # mà que demana, regalimant
    sh, co, wr = (A(4.9, 13.8, 0.6), A(10.6, 16.0, 0.6), A(12.4, 21.4, 4.2)) if atac else (A(4.9, 13.6, 1.4), A(9.4, 11.4, 3.0), A(10.0, 14.6, 6.4)); br2 = tub([sh, co, wr], [2.5, 2.0, 1.7], k=1.0); g.posa('br2', rugos(U(br2, *[con(co * (1 - t) + wr * t + A(0, -1.0, 0), co * (1 - t) + wr * t + A(0, -1.0 - l, 0), 0.75, 0.4) for t, l in ((0.05, 3.2), (0.45, 2.2), (0.8, 4.2))], k=1.0), 0.14, 1.5, 7), FANG, w=1.0, res=0.14, brill=0.55, pell=taques(FANG, FANG2, 2.4, 0.16, 9, 0.14))
    if atac: [ma(g, 'ma%d' % s, w_, (0.10 * s, 0.86, 0.5), (0.1 * s, 0.5, -0.86), FANG, 1.4, corb=0.5, sep=20, dits=4, llarg=1.15, g=1.15, w=0.9, brill=0.55, polze=-s) for s, w_ in ((1, wr), (-1, A(-12.2, 23.6, 5.0)))]
    else: ma(g, 'ma', wr, (0.24, 0.95, 0.45), (-0.3, 0.42, -0.85), FANG, 1.25, corb=0.42, sep=20, dits=3, llarg=1.1, g=1.15, w=0.9, brill=0.55)
    for i, (p, l) in enumerate(((A(10.6, 12.8, 6.8), 3.4), (A(13.4, 18.0, 7.6), 2.4))): g.posa('got%d' % i, U(con(p, p + A(0, -l, 0), 0.3, 0.16), ovoide(p + A(0, -l - 0.3, 0), (0.42, 0.6, 0.42)), k=0.3), FANG, w=0.6, brill=0.6, res=0.09)
    # els que ja s'ha empassat: un crani i una espasa clavada
    crani(g, 'cr', A(-3.0, 6.6, 6.0), rot((0, 0, 1), 26) @ rot((0, 1, 0), -14) @ rot((1, 0, 0), -10), 0.62, OS, ull=None, dents=5, w=0.8)
    espasa(g, 'esp', A(-4.4, 15.4, -3.0), (-0.62, 0.78, -0.25), (0.5, 0.2, 1), vist=5.6, amp=1.0, col=FE, guarda='#7a5a3a', puny_='#4a2f28')
    for i, (x, z, r) in enumerate(((5.6, 5.6, 0.95), (7.4, 3.6, 0.6), (-6.2, 6.6, 0.7), (2.6, 7.6, 0.55))): g.posa('bom%d' % i, comu(esfera((x, 1.0, z), r), pla((0, 0.4, 0), (0, -1, 0))), FANG, w=0.6, brill=0.8, res=0.09)
    return g

NOMS = {'llot': 0}
if __name__ == '__main__': fes().fes('llot')
