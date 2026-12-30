# Icones (31): la de la parada del Corb (0.092). El seu cap, amb el casc d'un altre.
from fig_icones28 import *
import fig_corb
from fig_corb import *
from fig_icones28 import fig

def cap_corb(g):
    """El cap i prou, amb el mocador: el bec obert ha de sortir de la icona."""
    q = lambda x, y, z=0.0: A(x, y, z); fig_corb.cap(g, q(-1.4, 1.0, 0), rot(Z_, 6) @ rot(Y_, 58) @ rot(X_, -8))
    tt = np.linspace(0, 2 * np.pi, 45); g.posa('mo', tubm(np.array([(-2.4 + 6.8 * np.sin(a), -8.6 - 1.1 * np.cos(a) + 0.4 * np.sin(2 * a), 0.0 + 6.2 * np.cos(a)) for a in tt]), 2.2 * (1 + 0.10 * np.sin(5 * tt)), 11), VER, w=1.5, pell=taques('#a63036', VER2, 2.4, 0.3, 4))

def fes(v):
    g = fig(U=36, gir=-8, cap=8); cap_corb(g); return g
NOMS = {'ic_corb': 'corb'}
