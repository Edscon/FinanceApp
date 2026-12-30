# El que els dos llegendaris de les gerres especials treuen al camp amb el seu tret. Van al full del seu heroi.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)

def tentacle_():
    """El tentacle que surt de terra, dret i amb la punta cargolada, a punt de caure a sobre."""
    R = H('ofegat'); g = Figura(gir=0, cap=0, U=44, y0=50, alt=52)
    R.tentacle(g, 'te', [A(0, -2, 0), A(-1.6, 6, 0.4), A(-3.4, 15, 0), A(-1.6, 25, 0), A(3.4, 34, 0.6), A(10.0, 40.0, 1.0), A(16.2, 38.6, 1.2), A(17.0, 32.4, 1.4), A(12.6, 30.6, 1.6), A(11.2, 33.8, 1.8)], 5.0, (0.86, -0.1, 0.55), 4, 0.42, w=1.15, n0=0.08); return g

def forat_():
    """El forat d'aigua per on surt, amb l'escuma al voltant."""
    R = H('ofegat'); g = Figura(gir=0, cap=0, U=44, y0=13, alt=26); G = np.random.default_rng(4); K = 0.36
    g.posa('fo', ovoide(A(0, 0, -2), (15.0, 15.0 * K, 1.4)), R.FON, w=0.9, emet=0.35, ombra=0, res=0.2, pell=lambda V, N: hexa('#06222b') + (hexa('#1f8f98') - hexa('#06222b')) * st(0.45, 1.0, np.hypot(V[:, 0] / 15, V[:, 1] / (15 * K)))[:, None])
    for i in range(19): a = 2 * np.pi * i / 19 + G.uniform(-0.08, 0.08); r = G.uniform(1.3, 2.3) * (1.25 if np.sin(a) < 0 else 0.9); g.posa('es%d' % i, ovoide(A(15.4 * np.cos(a), 15.4 * K * np.sin(a), 1 - 1.6 * np.sin(a)), (r * 1.25, r * 0.86, r)), '#c8fff4', w=0.8, emet=0.3, res=0.12, pell=taques('#dcfff8', '#48b4b8', 1.6, 0.2, i))
    for i in range(7): a = np.pi * (1.0 + (i + 0.5) / 7) + G.uniform(-0.1, 0.1); p = A(17.6 * np.cos(a), 17.6 * K * np.sin(a) + G.uniform(2.5, 6.5), 4); g.posa('go%d' % i, esfera(p, G.uniform(0.5, 1.0)), R.LL, w=0.6, emet=0.8, ombra=0, res=0.08)
    g.glow(A(0, 0, 3), 15, R.LL, 0.3); return g

def tela_():
    """La teranyina que lliga la colla, vista de cara: el joc l'ajaça a terra."""
    R = H('filadora'); g = Figura(gir=0, cap=0, U=52, y0=26, alt=52); R.teranyina(g, 'tn', A(0, 0, 0), 23.0, np.eye(3), 12, 6, 0.46, s=9); g.glow(A(0, 0, 2), 22, R.LL, 0.28); return g

def agulla_():
    """L'agulla que clava el nus."""
    R = H('filadora'); g = Figura(gir=0, cap=0, U=16, y0=33, alt=34); g.posa('ag', treu(con(A(0, 0, 0), A(0, 28, 0), 0.12, 1.35), caixa(A(0, 25.4, 0), (0.55, 2.0, 4), 0.3), k=0.1), R.OR, w=1.15, brill=0.8, res=0.09, pell=R.dor); g.posa('ca', esfera(A(0, 28.6, 0), 1.35), R.OR, w=1.0, brill=0.8, res=0.09, pell=R.dor)
    g.posa('fi', tubm(corba([A(0, 25.4, 0.6), A(2.8, 23.0, 1), A(3.6, 17.6, 1), A(1.2, 14.0, 1.6), A(-2.6, 11.0, 1), A(-3.2, 6.0, 1)], pas=8), 0.42, 6), R.LL, w=0.5, emet=1, ombra=0); g.glow(A(0, 18, 2), 9, R.LL, 0.3); return g

def fes(v): return {'o1': tentacle_, 'o2': forat_, 'f1': tela_, 'f2': agulla_}[v]()
NOMS = {'ofegat_x1': 'o1', 'ofegat_x2': 'o2', 'filadora_x1': 'f1', 'filadora_x2': 'f2'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
