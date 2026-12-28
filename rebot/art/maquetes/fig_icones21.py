# Icones (21): les quatre dificultats d'un mapa, per a la tria. Totes del mateix color de cendra, sense res més a la vora: a la mida que es veuen només compta
# la silueta. Una flama; una calavera; la calavera que crema; i la calavera que crema i té banyes.
from peces import *
from fig_icones import *
from fig_icones11 import llisa
from fig_icones17 import llengua

OS, OS2, NEGRE = '#efe9db', '#a59d95', '#121016'
CENDRA = (OS, OS2, '#ffffff', '#ffffff')
UN = [(0.2, 0), (3.4, 0.6), (4.7, 3.0), (3.9, 5.4), (2.5, 7.0), (2.1, 9.4), (0.1, 12.6), (-0.6, 9.0), (-2.6, 7.2), (-4.4, 4.6), (-4.5, 2.2), (-3.0, 0.5)]
MIG = [(-x, y) for x, y in UN][::-1]


def flama(g, T, n, P, punxes, o, k, forat=False):
    """Una llengua de cendra; amb forat, el cor és negre, com el buit d'una flama retallada."""
    P = np.array(P, float) * k; o = np.asarray(o, float)
    g.posa(n, placa(llisa([tuple(p) for p in P], punxes), 1.5, o, T, r=0.25), OS, w=1.9, res=0.13, brill=0.2, pell=taques(OS, OS2, 3.4, 0.3, 5, 0.16))
    if forat:
        Q = (P - (0, P[:, 1].min())) * (0.46, 0.5) + (0.1 * k, 1.5 * k)
        g.posa(n + 'c', placa(llisa([tuple(p) for p in Q], punxes), 0.7, o + T @ A(0, 0, 1.4), T, r=0.1), NEGRE, w=0, res=0.12, ombra=0)


def fes(v):
    g = fig(U=30, gir=-8, cap=6); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z)
    if v == 0:
        flama(g, T, 'f', UN, [0, 6], q(0, -11.6, 0), 1.86, True)
        return g
    y = {1: 0.6, 2: -3.4, 3: -3.6}[v]
    if v > 1:
        flama(g, T, 'e', UN, [0, 6], q(-6.4, -7.4, -3.4), 1.22); flama(g, T, 'd', MIG, [5, 11], q(6.6, -7.4, -3.4), 1.3); flama(g, T, 'f', UN, [0, 6], q(0.2, -5.4, -2.4), 1.55)
    s, z = crani(g, 'k', q(0, y, 3.0), T @ rot((1, 0, 0), 5), (1.72, 1.32, 1.3)[v - 1], OS, w=1.7, ull=NEGRE, fons=NEGRE, ang=10, dents=4)
    if v == 3:
        for s in (-1, 1):
            L = corba([z(3.2 * s, 3.4, 0), z(6.8 * s, 4.2, 1.0), z(9.6 * s, 7.2, 1.6), z(8.8 * s, 12.0, 1.8)], pas=9); r = np.interp(np.linspace(0, 1, len(L)), [0, 0.4, 1], [2.5, 1.9, 0.1])
            g.posa('ba%d' % s, tubm(L, r, 12), OS, w=1.8, res=0.13, brill=0.3, pell=taques(OS, OS2, 2.2, 0.3, 4)); anells(g, L, r)
    return g


NOMS = {'ic_mapa_grau0': 0, 'ic_mapa_grau1': 1, 'ic_mapa_grau2': 2, 'ic_mapa_grau3': 3}
if __name__ == '__main__': fes(0).fes('ic_mapa_grau0')
