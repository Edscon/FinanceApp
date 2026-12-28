# Icones (22): el tret a L'Eixam dels rars de la 0.080. De cada un, la cosa amb què el fa, i prou.
import importlib
from heroi import *
from fig_icones import *
from fig_icones2 import xispes
H = lambda n: importlib.import_module('fig_heroi_' + n)

def fes(v):
    g = fig(U={'pedra': 32, 'llumetes': 30, 'aleteig': 58, 'ocell': 41}.get(v, 28)); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z)
    if v == 'tribut':      # tres puntes d'os que surten de terra, i la moneda que hi han deixat
        R = H('rei'); os_ = lambda V, N: (lambda C: C + (hexa('#8c1c40') - C) * (st(-3.0, -10.0, (V @ B)[:, 1]) * 0.85)[:, None])(taques(R.OS, R.OS2, 2.4, 0.24, 6)(V, N))
        for i, (x, z, L, r, inc) in enumerate(((-6.6, -1, 15.0, 2.9, -3.6), (6.8, -1, 13.4, 2.7, 3.6), (0.0, 0, 22.6, 3.9, 1.4))): P = corba([q(x, -10.6, z), q(x + 0.35 * inc, -10.6 + L * 0.36, z), q(x + 0.5 * inc, -10.6 + L * 0.7, z), q(x + 1.6 * inc, -10.6 + L, z)], pas=9); n = len(P); g.posa('os%d' % i, tubm(P, r * np.interp(np.linspace(0, 1, n), [0, 0.3, 0.7, 1], [1.0, 0.82, 0.5, 0.03]), 14), R.OS, w=1.6, brill=0.25, pell=os_)
        g.posa('te', cares(rugos(U(*[ovoide(q(x, -11.0 - 0.05 * x * x / 4, 2.6), (3.4, 2.2, 2.4), B) for x in (-8.4, -4.4, 0, 4.4, 8.4)], k=0.5), 0.3, 1.8, 3), 3.6, 0.4, 5), '#4a3e48', w=1.5, res=0.16, pell=taques('#5a4c58', '#241c26', 2.4, 0.2, 4)); g.glow(q(0, -6, 5), 13, R.LL, 0.5)
        disc(g, 'mo', q(5.4, -5.4, 6.4), B @ rot((0, 0, 1), -14) @ rot((1, 0, 0), 74), r=4.6, h=0.9, dents=0); xispes(g, [(-10.8, 5.4, -1, 0.6, 0.6), (9.8, 7.4, 1, 0.7, 0.6)], R.FO[1])
    elif v == 'pedra':     # la cara de la Gàrgola, i l'aigua que li surt per la boca
        R = H('gargola'); T = B @ rot((1, 0, 0), 4); R.testa(g, q(0, 3.4, 0), T, 'a', 1.24)
        for i, (x, y, h, a) in enumerate(((0.0, -4.4, 10.4, 180), (-2.6, -4.2, 7.4, 158), (2.6, -4.2, 7.4, 202))): Bf = B @ rot((0, 0, 1), a); [g.posa('ai%d%d' % (i, j), placa(np.array([(-0.45, 0.0), (-0.9, 0.9), (-0.85, 1.8), (-0.4, 2.4), (0, 2.6), (0.4, 2.4), (0.85, 1.8), (0.9, 0.9), (0.45, 0.0)]) * h / 2.6 * e, 0.4, q(x, y, 7.4 + 0.5 * j + 0.2 * (i == 0)), Bf, r=0.05, suau=True), c_, w=1.3 if j == 0 else 0, emet=1, res=0.1, ombra=0) for j, (c_, e) in enumerate(zip(R.ENC, (1, 0.7, 0.4)))]
        g.glow(q(0, -8, 9), 11, R.LL, 0.5)
        for i, (x, y, r) in enumerate(((-9.2, -9.6, 1.3), (9.4, -8.6, 1.4), (-6.8, -13.0, 1.0), (7.2, -13.2, 1.0))): p = q(x, y, 4); g.posa('go%d' % i, U(esfera(p, r), con(p, p + q(-0.12 * x, 2.1 * r), r * 0.75, 0.05), k=0.2), R.ENC[1], w=1.15, emet=0.95, ombra=0, res=0.09)
    elif v == 'ocell':     # el corb, amb les ales obertes i l'ull encès
        R = H('ocellaire'); R.PLO, R.PLO2, R.PLO3 = '#46517a', '#1d2238', '#8a9ccf'   # més clar que al camp: a la mida d'una icona, el negre no es llegeix
        R.corb(g, 'co', q(0.6, -5.0, 0), B @ rot((0, 1, 0), 30) @ rot((0, 0, 1), -4), 2.15, 1); g.fanal(q(-8, 12, 14), '#c4d4ff', 0.45, 18)
    elif v == 'aleteig':   # les ales de l'Arna, obertes de cop: a cada una, l'ull que mira
        R = H('arna'); [R.ala(g, s, q(1.5 * s, y), 0.55, dt) for dt, y in ((False, -1.4), (True, 0.0)) for s in (-1, 1)]
        g.posa('cos', U(ovoide(q(0, -2.4, 1.4), (1.7, 6.2, 1.8), B), ovoide(q(0, 4.0, 1.8), (2.1, 2.6, 2.0), B), k=0.7), R.CAR, w=1.6, res=0.14, brill=0.3, pell=drap(R.CAR3, R.CAR2, 4)); [g.posa('se%d' % i, tubm(np.array([q(x, -3.0 - 2.0 * i - 0.5 * (1 - x * x), 3.2 - 0.18 * i) for x in np.linspace(-1.3, 1.3, 7)]), 0.42, 7), R.PEL2, w=0.7, res=0.06) for i in range(3)]; g.glow(q(0, 2, 4), 10, R.LL, 0.3)
    elif v == 'llumetes':  # una banya del Cérvol, amb una llumeta encesa a cada punxa
        R = H('cervol'); M = corba([q(-3.4, -12.6), q(-4.6, -6.0), q(-1.0, 0.0), q(4.4, 4.0), q(6.2, 8.4)], pas=10); n = len(M); g.posa('ba', tubm(M, np.linspace(2.5, 1.0, n), 13), R.BAN, w=1.6, pell=R.ban)
        for i, (t, x, y, r) in enumerate(((0.22, -10.4, -1.6, 1.6), (0.50, -4.6, 6.6, 1.6), (0.72, 10.6, 1.4, 1.35))): a = M[int(t * (n - 1))]; b = q(x, y, 1); g.posa('pu%d' % i, tubm(corba([a, (a + b) / 2 + q(0.8 if x > 0 else -0.8, -1.4), b], pas=7), np.linspace(r, 0.75, 15), 11), R.BAN, w=1.45, pell=R.ban)
        for i, (x, y, h) in enumerate(((-10.4, -2.0, 7.0), (-4.6, 6.2, 7.4), (10.6, 1.0, 6.4), (6.2, 7.8, 6.6))): flama3(g, 'fl%d' % i, q(x, y, 1.4), h, R.FL, 1.45, 0.04); g.glow(q(x, y + 2.6, 3), 6.0, R.LL, 0.55)
    return g

NOMS = {'ic_t_aleteig': 'aleteig', 'ic_t_tribut': 'tribut', 'ic_t_pedra': 'pedra', 'ic_t_ocell': 'ocell', 'ic_t_llumetes': 'llumetes'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
