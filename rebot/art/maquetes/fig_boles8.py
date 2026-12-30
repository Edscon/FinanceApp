# Les boles (8): els dos llegendaris de les gerres especials.
from fig_boles5 import *


def ofegat(g, T):
    """L'elm ja fa la bola: només li cal arronsar els tentacles i deixar-se endur."""
    R = H('ofegat'); q = lambda *v: C + T @ A(*v); cc = C + A(0.2, 0.9, 0); R.elm(g, cc, T @ rot((1, 0, 0), 4), '', 1.28, True)
    for i, (a, b, L) in enumerate(((-78, -62, 1.0), (-38, -58, 1.05), (4, -54, 1.0), (46, -58, 1.05), (86, -62, 0.95))):
        t = np.linspace(0, 1, 7); w_ = lambda u: (lambda az, el: A(np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)))(np.radians(a + 58 * u * L), np.radians(b + 50 * u - 16 * u * u)); R.tentacle(g, 'te%d' % i, [cc + T @ w_(u) * (8.6 + 1.5 * np.sin(np.pi * min(1, u * 1.2))) for u in t] + [cc + T @ (w_(1.0) * 11.6 + A(0, 1.7, 0)), cc + T @ (w_(0.90) * 12.0 + A(0, 2.7, 0))], 2.1, -(T @ w_(0.0)), i + 3, 0.24, n0=0.3)
    for i, (x, y, r) in enumerate(((-8.8, 10.4, 0.7), (-10.8, 13.0, 0.45), (-6.6, 13.4, 0.5))): p = q(x, y, 2); g.posa('bo%d' % i, esfera(p, r), R.LL, w=0.45, emet=0.8, ombra=0, res=0.07); g.glow(p, r * 2.6, R.LL, 0.3)

def filadora(g, T):
    """Un cabdell de seda amb les potes plegades al voltant i la cara al davant, que no perd ningú de vista."""
    R = H('filadora'); q = lambda *v: C + T @ A(*v); s = rugos(ovoide(C, (8.7, 8.1, 8.1)), 0.22, 3.0, 4); g.posa('bola', s, R.SED, w=1.2, res=0.13, pell=R.seda(6))
    for i, (a, e, n_) in enumerate(((22, 8, 0), (-30, -14, 1), (64, -20, 2), (-6, -34, 3))):   # el fil que l'embolcalla
        B = T @ rot((0, 0, 1), a) @ rot((1, 0, 0), e); P = [toca(s, C + B @ A(14 * np.sin(t), 0, 14 * np.cos(t)), -(B @ A(np.sin(t), 0, np.cos(t))))[0] + B @ A(np.sin(t), 0, np.cos(t)) * 0.12 for t in np.linspace(-1.9, 1.9, 40)]; g.posa('fi%d' % i, tubm(np.array(P), 0.26, 6), R.LL, w=0.35, emet=0.9, ombra=0)
    R.cara(g, q(0.0, 0.9, 4.6), T @ rot((1, 0, 0), 4), '', 0.98)
    for x in (-1, 1):
        for i, (rx, ry, kx, ky, tx, ty, dx, dy) in enumerate(((4.4, 6.0, 12.6, 11.4, 15.0, 2.6, 9.6, -3.6), (6.6, 0.6, 14.6, 3.8, 14.6, -4.6, 7.8, -8.0), (5.6, -4.0, 11.6, -3.8, 10.6, -9.4, 3.6, -9.8))): R.pota(g, 'po%d%d' % (x, i), (q(rx * x, ry, -1.6 + i), q(kx * x, ky, -0.4 + 1.6 * i), q(tx * x, ty, 3.0 + 1.6 * i), q(dx * x, dy, 7.0 + 1.0 * i)), 1.12 - 0.05 * i, 3 * i + (x > 0) * 7, 0.95)

def fes(v): alt, U_ = dict(ofegat=(48, 60), filadora=(58, 66))[v]; g = Figura(gir=-25, cap=0, U=U_, y0=alt - 13.0, alt=alt + 1.0); globals()[v](g, rot((0, 0, 1), -6)); return g
NOMS = {'ofegat_bola': 'ofegat', 'filadora_bola': 'filadora'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
