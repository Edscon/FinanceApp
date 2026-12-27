# El que els herois de la 0.071 treuen al camp amb el seu tret: els tres plats, el titella que camina, el filó de granat, la ploma, el gel i la dalla. Van al full del seu heroi.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)

def plat(v):
    """Un bol de terrissa, ple: a 1, el picant (un pebrot que crema); a 2, el brou (un os i herbes); a 3, el dolç (un flam amb una cirera)."""
    R = H('cuinera'); g = Figura(gir=-14, cap=26, U=30, y0=21, alt=24); c = A(0, 5.0, 0); T = rot((0, 0, 1), -4); h = lambda *a: c + T @ A(*a); TE, TE2 = ('#c4603a', '#6e2a24') if v == 1 else ('#4f8f86', '#22484e') if v == 2 else ('#ead8c0', '#9a7a80')
    if v != 3:
        g.posa('bol', torn([(0, -4.6), (3.0, -4.6), (3.2, -3.8), (6.2, -1.6), (7.6, 1.8), (8.1, 2.4), (7.6, 3.0), (6.8, 2.2), (0, 1.6)], c, T), TE, w=1.15, brill=0.35, res=0.13, pell=taques(TE, TE2, 2.4, 0.2, 5)); R1 = np.random.default_rng(v); col = '#ff7a2e' if v == 1 else '#ffd25e'
        g.posa('sop', U(ovoide(h(0, 2.4, 0), (6.9, 1.0, 6.7), T), *[esfera(h(R1.uniform(-4.6, 4.6), 3.0, R1.uniform(-3.6, 4.4)), R1.uniform(0.8, 1.4)) for i in range(7)], k=0.4), col, w=0.9, emet=0.85, ombra=0, res=0.13, pell=lambda V, N: hexa(col) + (hexa('#fff0b0') - hexa(col)) * (st(0.2, 0.95, N[:, 1]) * 0.8)[:, None])
        for s in (-1, 1): g.posa('na%d' % s, aro(h(8.4 * s, 1.2, 0), 0.9, 1.6, 0.6, T @ rot((1, 0, 0), 90), 0.12), TE, w=0.85, res=0.1, pell=taques(TE, TE2, 2.4, 0.2, 6))
    if v == 1:
        for i, (x, a, L) in enumerate(((-1.6, 16, 7.6), (2.6, -24, 6.4))): d = T @ rot((0, 0, 1), a) @ A(0, 1, 0); p = h(x, 2.4, 1.6); P = corba([p, p + d * L * 0.5 + A(0.7, 0, 0.3), p + d * L + A(-0.5, 0, 0)], pas=7); g.posa('pe%d' % i, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.4, 0.9, 1], [1.5, 1.6, 0.5, 0.05]), 10), '#e2322e', w=0.95, brill=0.6, pell=drap('#ee3e34', '#8a1420', 4)); flama3(g, 'fl%d' % i, p + d * (L + 0.2), 4.2, k=0.9) if i == 0 else None
        g.glow(h(0, 5, 3), 11, '#ff7a2e', 0.5); g.fanal(h(0, 8, 5), '#ff8a3a', 0.6, 11)
    elif v == 2:
        os(g, 'os', h(-2.4, 2.4, 1.0), h(-5.4, 10.4, 0), 0.95, '#efe2cc', w=0.95)
        for i, (x, a, L) in enumerate(((1.4, -8, 7.4), (3.4, -30, 6.4), (0.0, 12, 5.8))): d = T @ rot((0, 0, 1), a) @ A(0, 1, 0); p = h(x, 2.4, 1.2); fulla(g, 'he%d' % i, corba([p, p + d * L * 0.5, p + d * L + A(0.6, -0.4, 0)], pas=7), 1.5, '#7fc05a', (0.1, 0.1, 1), rev='#4a8a48', plec=0.25, w=0.85)
        g.glow(h(0, 5, 3), 11, '#a8ff9a', 0.42); g.fanal(h(0, 8, 5), '#c8ffa0', 0.5, 11)
    else:
        g.posa('pl', torn([(0, -4.4), (5.0, -4.4), (8.6, -3.0), (9.0, -2.4), (8.4, -2.2), (5.0, -3.2), (0, -3.2)], c, T), TE, w=1.1, brill=0.4, res=0.13, pell=taques(TE, TE2, 2.6, 0.18, 5)); g.posa('fl', torn([(0, -3.2), (5.7, -3.2), (5.6, -2.2), (4.3, 3.0), (3.7, 3.9), (0, 4.0)], c, T, ang=lambda a, r, y: 1 + 0.03 * np.cos(9 * a)), '#f6c860', w=1.05, brill=0.5, emet=0.2, res=0.12, pell=drap('#ffd878', '#c8803a', 4, 0.6)); g.posa('ca', U(torn([(0, 3.4), (4.2, 3.1), (4.4, 3.8), (3.6, 4.5), (0, 4.6)], c, T), *[con(h(4.0 * np.sin(a), 3.6, 4.0 * np.cos(a)), h(4.9 * np.sin(a), 3.6 - L, 4.9 * np.cos(a)), 0.7, 0.85) for a, L in ((-1.1, 3.2), (-0.2, 4.6), (0.6, 2.6), (1.4, 4.0))], k=0.4), '#8a3a22', w=0.95, brill=0.8, res=0.11, pell=drap('#a84e2a', '#5a1e1c', 3)); g.posa('ci', esfera(h(0, 6.0, 0.4), 1.75), '#e23a50', w=0.95, brill=0.9, res=0.09); g.posa('cu', tubm(corba([h(0, 7.4, 0.4), h(0.8, 9.4, 0.3), h(2.2, 10.6, 0)], pas=5), 0.28, 6), '#5a7a3a', w=0.6); g.glow(h(0, 4, 3), 11, '#ff9ad0', 0.42); g.fanal(h(0, 8, 5), '#ffc0e0', 0.5, 11)
    return g

def putxi(f):
    """El que s'aixeca amb els fils: un titella de drap amb cara d'os, i la creu de fusta que el fa ballar, tota sola per l'aire."""
    R = H('titellaire'); g = Figura(gir=-22, cap=6, U=44, y0=45, alt=48); z = (1.6, -1.6)[f]; T = rot((0, 0, 1), (-5, 5)[f]); M = R.titella(g, A(0, 14.6 + 0.8 * f, 0), T, 1.75, z); X = rot((0, 0, 1), (9, -8)[f]) @ rot((0, 1, 0), 66); cr = R.creu(g, 'cr', A(0.4, 36.4 - 0.6 * f, 0), X, 1.35)
    for i, (a, b) in enumerate(((0, 4), (1, 0), (2, 1), (3, 2), (4, 3))): R.fil(g, 'fi%d' % i, cr[b], A(*M[a]), 0.0)
    g.glow(A(0, 16, 4), 10, R.LL, 0.25); return g

def filo(ple):
    """Un filó que ha rebentat la terra: a l'1, granats i esquerdes; al 2, amb el cartutx clavat i la metxa encesa."""
    R = H('barrinaire'); g = Figura(gir=-10, cap=20, U=46, y0=27, alt=31); q = np.random.default_rng(6)
    for i in range(11): a = 2 * np.pi * i / 11; r = q.uniform(1.8, 3.4); g.posa('ro%d' % i, cares(rugos(ovoide(A(10.4 * np.cos(a), 0.8, 5.4 * np.sin(a)), (r * 1.2, r, r), rot((0, 0, 1), q.uniform(-30, 30))), 0.2, 2, i), 7, 0.4, i, bloc=True), '#6a5a62', w=0.95, res=0.14, pell=taques('#77666e', '#3a2f3a', 2.2, 0.22, i, 0.2))
    for i, (x, z, a, L, r) in enumerate(((0, 0, 4, 17.0, 3.0), (-4.6, 0.6, 22, 12.6, 2.4), (4.8, 0.4, -24, 13.4, 2.4), (-8.0, 1.6, 44, 8.0, 1.8), (8.2, 1.4, -46, 8.6, 1.8), (2.0, 4.0, -10, 7.6, 1.8), (-2.6, 4.2, 14, 6.4, 1.6))): R.cristall(g, 'cr%d' % i, A(x, 0.4, z), rot((0, 0, 1), a) @ A(0, 1, 0.08), L, r, i + 2, 1.1, 0.5)
    g.glow(A(0, 8, 6), 15, R.GRA, 0.34); g.fanal(A(0, 7, 8), '#ff8a9a', 0.5, 12)
    if ple: R.barrina(g, A(1.2, 9.4, 7.2), A(0.34, 1, 0.2), 1.55)
    return g

def ploma_():
    R = H('penell'); g = Figura(gir=0, cap=0, U=14, y0=21, alt=23); R.ploma(g, 'pl', A(0.6, 1.2, 0), (0.05, 1, 0), (0.15, 0, 1), 17.4, 3.4, 4, 1.05, R.FE3, R.FE, 0.6); g.posa('ca', con(A(0.55, 2.4, 0), A(0.4, -0.6, 0), 0.4, 0.3), R.OR, w=0.7, brill=0.5, res=0.07); return g

def gel_(v):
    """El gel que creix al voltant d'un enemic (1) i l'esberla que en salta (2)."""
    R = H('hivernera')
    if v == 2: g = Figura(gir=0, cap=0, U=12, y0=16, alt=17); R.caramell(g, 'es', A(0.2, 0.8, 0), (0.06, 1, 0), 13.4, 2.6, 4, 1.05, 0.55); return g
    g = Figura(gir=-8, cap=16, U=40, y0=33, alt=36)
    for i, (x, z, a, L, r) in enumerate(((-9.4, -2, 20, 20.0, 3.4), (9.0, -2.4, -18, 22.0, 3.5), (-3.6, -5.4, 7, 26.0, 3.8), (4.2, -5.6, -6, 24.0, 3.6), (-12.0, 3.0, 40, 11.0, 2.6), (12.2, 2.6, -40, 12.4, 2.7), (-6.6, 5.6, 20, 8.6, 2.3), (0.2, 7.0, -2, 6.8, 2.2), (6.8, 5.8, -22, 9.4, 2.3))): R.caramell(g, 'ca%d' % i, A(x, 0.2, z), rot((0, 0, 1), a) @ A(0, 1, 0.05), L, r, i + 2, 1.1, 0.45)
    R.pel(g, 'ne', [(A(12.0 * np.cos(t), 0.6, 6.2 * np.sin(t)), np.array((2.6, 1.3, 2.0))) for t in np.linspace(0, np.pi, 9)], 5, 0.3, 0.95); g.fanal(A(0, 10, 9), R.LL, 0.5, 12); return g

def fulla_(): R = H('dalla'); g = Figura(gir=0, cap=0, U=60, y0=43, alt=47); R.dalla(g, A(8.0, 14.0, 0), A(0.05, 1, 0), 20.5, (0, 0, 1), 1.12); return g

def anima_(): R = H('dalla'); g = Figura(gir=0, cap=0, U=20, y0=22, alt=24); R.anima(g, 'an', A(0, 2.6, 0), (0.06, 1, 0), 2.0); return g

def fes(v): return {'p1': lambda: plat(1), 'p2': lambda: plat(2), 'p3': lambda: plat(3), 't1': lambda: putxi(0), 't2': lambda: putxi(1), 'f1': lambda: filo(False), 'f2': lambda: filo(True), 'pl': ploma_, 'g1': lambda: gel_(1), 'g2': lambda: gel_(2), 'd1': fulla_, 'd2': anima_}[v]()
NOMS = {'cuinera_x1': 'p1', 'cuinera_x2': 'p2', 'cuinera_x3': 'p3', 'titellaire_x1': 't1', 'titellaire_x2': 't2', 'barrinaire_x1': 'f1', 'barrinaire_x2': 'f2', 'penell_x1': 'pl', 'hivernera_x1': 'g1', 'hivernera_x2': 'g2', 'dalla_x1': 'd1', 'dalla_x2': 'd2'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
