# Icones (35): el tret a L'Eixam dels dos llegendaris de les gerres especials.
import importlib
from peces import *
from fig_icones import *
H = lambda n: importlib.import_module('fig_heroi_' + n)

def fes(v):
    g = fig(U=30); B = g.R.T; q = lambda *p: B @ A(*p)
    if v == 'tentacles':     # un tentacle que s'enrosca en una ungla d'àncora
        R = H('ofegat'); R.tentacle(g, 'te', [q(-5.0, -13.0, 0), q(-7.2, -7.0, 0.6), q(-7.4, 0.6, 1.0), q(-3.4, 7.8, 1.0), q(3.6, 9.8, 1.2), q(8.6, 5.0, 1.4), q(7.2, -1.0, 1.6), q(2.0, -2.0, 1.8), q(0.4, 1.8, 2.0), q(3.0, 3.0, 2.2)], 4.7, q(1, -0.1, 0.4), 4, 0.5, w=1.35, n0=0.10)
        g.posa('ll', esfera(q(3.2, 1.0, 5.0), 2.0), R.LL, w=0.9, emet=1, ombra=0, res=0.1); g.posa('l2', esfera(q(2.7, 1.6, 7.0), 0.8), R.LLB, w=0, emet=1, ombra=0, res=0.08); g.glow(q(3.2, 1.0, 6), 9, R.LL, 0.5)
        for i, (x, y, r) in enumerate(((-11.0, 9.4, 1.1), (-8.4, 12.2, 0.7), (11.6, 11.2, 0.9))): g.posa('bo%d' % i, esfera(q(x, y, 3), r), R.LL, w=0.8, emet=0.8, ombra=0, res=0.1)
    elif v == 'teranyina':      # la tela amb l'agulla clavada al mig
        R = H('filadora'); R.teranyina(g, 'tn', q(-0.6, 0.8, 0), 12.6, B @ rot((0, 0, 1), 11), 8, 4, 0.50, s=7); d = B @ rot((0, 0, 1), -38) @ A(0, 1, 0); p = q(-1.0, 0.4, 4.0)
        g.posa('ag', con(p - d * 7.4, p + d * 14.0, 0.16, 1.35), R.OR, w=1.4, brill=0.8, res=0.1, pell=R.dor); g.posa('ca', esfera(p + d * 15.0, 2.3), R.LL, w=1.2, emet=0.75, brill=0.6, ombra=0, res=0.1); g.glow(p + d * 15, 6.0, R.LL, 0.5); g.glow(q(0, 0, 2), 12, R.LL, 0.36)
    return g

NOMS = {'ic_t_tentacles': 'tentacles', 'ic_t_teranyina': 'teranyina'}
if __name__ == '__main__': fes('tentacles').fes('ic_t_tentacles')
