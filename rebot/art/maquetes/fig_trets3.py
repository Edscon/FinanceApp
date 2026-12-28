# El que els herois de la 0.071 treuen al camp amb el seu tret: el gel de la Hivernera i la dalla de la Dalla. Van al full del seu heroi.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)

def gel_(v):
    """El gel que creix al voltant d'un enemic (1) i l'esberla que en salta (2)."""
    R = H('hivernera')
    if v == 2: g = Figura(gir=0, cap=0, U=12, y0=16, alt=17); R.caramell(g, 'es', A(0.2, 0.8, 0), (0.06, 1, 0), 13.4, 2.6, 4, 1.05, 0.55); return g
    g = Figura(gir=-8, cap=16, U=40, y0=33, alt=36)
    for i, (x, z, a, L, r) in enumerate(((-9.4, -2, 20, 20.0, 3.4), (9.0, -2.4, -18, 22.0, 3.5), (-3.6, -5.4, 7, 26.0, 3.8), (4.2, -5.6, -6, 24.0, 3.6), (-12.0, 3.0, 40, 11.0, 2.6), (12.2, 2.6, -40, 12.4, 2.7), (-6.6, 5.6, 20, 8.6, 2.3), (0.2, 7.0, -2, 6.8, 2.2), (6.8, 5.8, -22, 9.4, 2.3))): R.caramell(g, 'ca%d' % i, A(x, 0.2, z), rot((0, 0, 1), a) @ A(0, 1, 0.05), L, r, i + 2, 1.1, 0.45)
    R.pel(g, 'ne', [(A(12.0 * np.cos(t), 0.6, 6.2 * np.sin(t)), np.array((2.6, 1.3, 2.0))) for t in np.linspace(0, np.pi, 9)], 5, 0.3, 0.95); g.fanal(A(0, 10, 9), R.LL, 0.5, 12); return g

def fulla_(): R = H('dalla'); g = Figura(gir=0, cap=0, U=60, y0=43, alt=47); R.dalla(g, A(8.0, 14.0, 0), A(0.05, 1, 0), 20.5, (0, 0, 1), 1.12); return g

def anima_(): R = H('dalla'); g = Figura(gir=0, cap=0, U=20, y0=22, alt=24); R.anima(g, 'an', A(0, 2.6, 0), (0.06, 1, 0), 2.0); return g

def fes(v): return {'g1': lambda: gel_(1), 'g2': lambda: gel_(2), 'd1': fulla_, 'd2': anima_}[v]()
NOMS = {'hivernera_x1': 'g1', 'hivernera_x2': 'g2', 'dalla_x1': 'd1', 'dalla_x2': 'd2'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
