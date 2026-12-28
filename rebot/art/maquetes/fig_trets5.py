# El que els herois rars de la 0.080 treuen al camp amb el seu tret: les puntes d'os del Rei, la Gàrgola feta pedra i l'aigua que en surt, i el corb de l'Ocellaire. Van al full del seu heroi.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)

def punta(v):
    """Una punta d'os que surt de terra: corba, esberlada, i encara calenta de baix. En una altra, dues de juntes."""
    R = H('rei'); g = Figura(gir=0, cap=0, U=30, y0=30, alt=33); tors = lambda V, N: (lambda C: C + (hexa('#7c1838') - C) * (st(7.5, 0.0, V[:, 1]) * 0.85)[:, None])(R.osp(V, N))
    for i, (x, z, L, r, inc) in enumerate((((0, 0, 24.0, 3.3, 3.2),), ((-2.6, 0, 21.0, 2.9, -3.4), (3.4, 1.2, 14.0, 2.4, 3.6)))[v]):
        P = corba([A(x, -1.0, z), A(x + 0.35 * inc, L * 0.34, z), A(x + 0.45 * inc, L * 0.68, z), A(x + 1.5 * inc, L, z)], pas=9); n = len(P); r_ = r * np.interp(np.linspace(0, 1, n), [0, 0.12, 0.3, 0.7, 1], [1.05, 1.0, 0.8, 0.5, 0.03]) * (1 + 0.05 * np.sin(np.arange(n) * 1.6)); g.posa('os%d' % i, tubm(P, r_, 12), R.OS, w=1.3, brill=0.25, pell=tors)
        g.raya([P[j] + A(-0.1 * r_[j] + 0.35 * np.sin(j * 1.1), 0, r_[j] * 1.02) for j in range(3, int(n * 0.62))], 0.6, marge=0.9)
    g.posa('te', cares(rugos(U(*[ovoide(A(x, 0.3, 1.5 + 0.3 * abs(x)), (2.3, 1.9, 2.0)) for x in (-4.6, -1.6, 1.8, 4.8)], k=0.4), 0.3, 1.4, 3), 2.6, 0.4, 5), '#3a3038', w=1.15, res=0.15, pell=taques('#4a3e48', '#1c161e', 2, 0.2, 4)); g.glow(A(0, 2.4, 4), 8, R.LL, 0.5); return g

def doll():
    """Una llengua d'aigua que surt de baix i es tomba cap enfora: el joc en posa unes quantes en rodona."""
    R = H('gargola'); g = Figura(gir=0, cap=0, U=32, y0=27, alt=30); C = np.array([(-0.6, -0.4), (-3.0, 3.0), (-3.8, 8.0), (-2.6, 13.6), (0.8, 18.4), (5.4, 20.8), (9.8, 20.2), (12.4, 17.0), (12.2, 13.4), (10.6, 11.6), (10.2, 14.6), (7.8, 16.2), (4.8, 14.6), (3.0, 10.4), (3.4, 5.0), (2.4, 0.8)]); m = A(0.6, 0)
    [g.posa('ai%d' % j, placa(((C - m) * (e, 1.0 - 0.10 * j) + m + A(0.2 * j, 0))[::-1], 1.0 - 0.2 * j, A(0, 0, 0.7 * j), np.eye(3), r=0.2, suau=True), c, w=(1.3, 0.6, 0)[j], emet=(0.75, 0.95, 1)[j], ombra=0, res=0.1) for j, (c, e) in enumerate(zip(R.ENC, (1, 0.66, 0.30)))]
    for i, (x, y, r) in enumerate(((13.6, 21.6, 1.25), (9.0, 23.8, 0.95), (-6.6, 12.4, 1.0), (13.0, 8.4, 0.85))): p = A(x, y, 0.5); g.posa('go%d' % i, U(esfera(p, r), con(p, p + A(-0.9 * r, 1.7 * r, 0), r * 0.75, 0.05), k=0.2), R.ENC[1], w=0.9, emet=0.95, ombra=0, res=0.08)
    g.glow(A(2, 10, 3), 9, R.LL, 0.35); return g

def corb(al):
    """El corb de presa, amb l'ull encès: ales amunt i ales avall."""
    R = H('ocellaire'); g = Figura(gir=-26, cap=4, U=46, y0=33, alt=36); R.corb(g, 'co', A(0, 13.0, 0), rot((0, 0, 1), -5), 1.85, al); g.fanal(A(2, 20, 11), R.LL, 0.5, 9); return g

def fes(v): return dict(p1=lambda: punta(0), p2=lambda: punta(1), pe=lambda: H('gargola').fes('p'), do=doll, c1=lambda: corb(1), c2=lambda: corb(2))[v]()
NOMS = {'rei_x1': 'p1', 'rei_x2': 'p2', 'gargola_x1': 'pe', 'gargola_x2': 'do', 'ocellaire_x1': 'c1', 'ocellaire_x2': 'c2'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
