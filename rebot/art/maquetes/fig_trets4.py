# El que els herois de fantasia fosca treuen al camp amb el seu tret. Van al full del seu heroi.
import sys
from heroi import *

FO = ('#e8481a', '#ff9a24', '#ffd85a', '#fffbe0')

def llengues(L, w, n, s, front):
    """El perfil d'una bafarada que mira a la dreta: estret a la boca, i cada vora fa llengües que tiren enrere i s'afinen."""
    R = np.random.default_rng(s); am = lambda x: 1.6 + w * (x / L) ** 0.8; D = []
    for sg in (1, -1):
        P = [(0.0, 1.5 * sg)]; X = np.linspace(L * 0.16, L * 0.80, n) + R.uniform(-1, 1, n) * L * 0.02
        for i, x in enumerate(X): h = am(x) * R.uniform(0.86, 1.04); k = L * R.uniform(0.15, 0.22) * (0.6 + 0.6 * x / L); P += [(x, sg * h), (x + k, sg * (h + k * R.uniform(0.42, 0.7))), (x + k * 0.42, sg * h * 0.84)]
        D.append(P)
    m = 2 * front + 1; F = []
    for i in range(m): y = am(L * 0.86) * (1 - 2 * i / (m - 1)) * 0.74; F.append((L * R.uniform(0.98, 1.08) * (1 - 0.10 * (y / w) ** 2), y * 1.02) if i % 2 == 0 else (L * R.uniform(0.80, 0.86), y))
    return D[0] + F + D[1][::-1]

def raig(g, nom, o, B, k=1.0, s=1, L=62.0, w=17.0):
    """La bafarada: quatre capes, de la brasa al blanc, i la tinta només a la de fora. o: la boca; B: X cap on bufa."""
    for i, (c, e, a, n) in enumerate(zip(FO, (1.0, 0.86, 0.68, 0.44), (1.0, 0.74, 0.48, 0.24), (4, 4, 3, 2))):
        P = np.array(llengues(L * e, w * a, n, s * 10 + i, 3 if i < 2 else 2)) * k; ar = np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]); P = P if ar > 0 else P[::-1]
        g.posa('%s%d' % (nom, i), placa(P, 0.3 * k + 0.05, o + B @ A(0.6 * i * k, 0, (0.5 * i) * k + 0.1 * i), B, r=0.04, suau=True), c, w=(1.25, 0, 0, 0)[i], emet=1, ombra=0, res=max(0.09, 0.16 * k))

def alenada(s):
    g = Figura(gir=0, cap=0, U=74, y0=25, alt=50); raig(g, 'fo', A(-32, 0, 0), np.eye(3), 1.0, s); R = np.random.default_rng(s)
    for i in range(5): x, y = R.uniform(-6, 30), R.uniform(-17, 17); y = y if abs(y) > 9 else 14 * np.sign(y + 0.01); g.posa('gu%d' % i, placa(np.array([(-1.5, -0.6), (1.8, 0), (-1.2, 0.7)]) * R.uniform(0.7, 1.2), 0.3, A(x, y, 1), rot((0, 0, 1), y * 1.6), r=0.05), FO[2], w=0.7, emet=1, ombra=0, res=0.08)
    g.glow(A(6, 0, 2), 26, '#ff7a22', 0.34); return g

def fes(v): return alenada(int(v))
NOMS = {'vibria_x1': '1', 'vibria_x2': '2'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
