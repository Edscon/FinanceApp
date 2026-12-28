# Icones (20): el tret a L'Eixam dels herois de la 0.071. De cada un, la cosa amb què el fa, i prou.
import importlib
from peces import *
from fig_icones import *
from fig_icones2 import xispes, ona, clivellar
H = lambda n: importlib.import_module('fig_heroi_' + n)
def drap_(a, b, s=3): return taques(a, b, 2.4, 0.26, s, 0.22)

def fes(v):
    g = fig(U={'sega': 40}.get(v, 28)); B = g.R.T
    if v == 'gebre':     # un floc que es trenca en caramells
        R = H('hivernera'); c = B @ A(0, 0, 0); R.floc(g, 'fl', c + B @ A(0, 0, 2.0), 12.6, B @ rot((0, 0, 1), 10), '#dff6ff', w=1.45, q=0.115)
        for i in range(6): a = 40 + 60 * i; d = B @ rot((0, 0, 1), a) @ A(0, 1, 0); R.caramell(g, 'ca%d' % i, c + d * 1.4, d, 9.4, 2.4, i + 2, 1.35, 0.5)
        g.posa('nu', gemma(c + B @ A(0, 0, 3.4) - B @ A(0, 2.6, 0), B @ A(0, 1, 0), 5.2, 2.5, 6, 3, 0.5), R.COR, w=1.25, brill=0.9, emet=0.55, res=0.1); g.glow(c + B @ A(0, 0, 5), 12, R.LL, 0.36); g.glow(c + B @ A(0, 0, 6), 5, R.COR, 0.4)
    elif v == 'sega':      # la dalla i l'ànima que se'n va
        R = H('dalla'); d = B @ rot((0, 0, 1), -20) @ A(0, 1, 0); R.dalla(g, B @ A(3.4, -3.6, 0), d, 13.0, B @ A(0, 0, 1), 1.0); R.anima(g, 'an', B @ A(-7.0, -13.6, 4), B @ A(0.12, 1, 0), 2.3)
    return g

NOMS = {'ic_t_gebre': 'gebre', 'ic_t_sega': 'sega'}
if __name__ == '__main__': fes('gebre').fes('ic_t_gebre')
