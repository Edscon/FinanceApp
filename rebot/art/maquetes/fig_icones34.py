# Icones (34): les de l'assistència (0.103). El full on es marca cada dia, amb el tampó que el segella, i la marca vermella que queda als dies ja recollits;
# i el segell blau de la Benedicció (0.104), el de la gerra reial.
from fig_icones28 import *
from fig_icones4 import pergami, visto
from fig_icones import OR, OR2, estel

VM, VM2 = '#c4262e', '#6a0f1a'

def tampo(g, o, T, k=1.0):
    """El tampó: el mànec de fusta tornejada, gastat de tantes mans, amb la virolla de llautó i la base amb la goma tacada de vermell."""
    q = lambda x, y, z=0.0: o + T @ A(x, y, z) * k; r = lambda L: [(a * k, b * k) for a, b in L]; fu = lambda s: dict(brill=0.45, pell=taques('#8a5a38', '#43281b', 2.0, 0.28, s, 0.14, (1, 0.5, 1)))
    g.posa('tg', torn(r([(0, 0), (4.7, 0), (4.9, 0.5), (4.7, 1.2), (0, 1.2)]), q(0, 0), T), VM, w=1.35, res=0.13, brill=0.5, pell=taques('#cf3038', VM2, 2.0, 0.26, 3, 0.1))
    g.posa('tb', torn(r([(0, 1.1), (5.2, 1.1), (5.5, 1.7), (5.4, 3.0), (4.6, 3.7), (0, 3.7)]), q(0, 0), T), '#7d5033', w=1.6, res=0.14, **fu(4))
    g.posa('tv', torn(r([(0, 3.5), (2.7, 3.5), (2.9, 4.1), (2.6, 5.0), (0, 5.0)]), q(0, 0), T), OR, w=1.3, res=0.12, brill=0.7, pell=taques(OR, OR2, 1.6, 0.28, 5, 0.1))
    g.posa('tm', torn(r([(0, 4.8), (1.9, 4.8), (1.6, 6.6), (2.0, 8.4), (3.4, 10.4), (3.6, 12.4), (2.6, 14.2), (0, 15.0)]), q(0, 0), T), '#7d5033', w=1.6, res=0.14, **fu(7))

def assistencia(g):
    """El full penjat, amb dues ratlles ja escrites, la marca vermella, ben grossa, i el tampó que l'acaba de fer."""
    q = pergami(g, (-2.6, 1.8, 0), 8.2, 10.4)
    for i, y in enumerate((6.6, 4.4)): g.raya([q(x, y + 0.12 * np.sin(x * 2.1 + i), 0.05) for x in np.linspace(-5.4, 5.4 - 3.0 * i, 12)], 0.95, marge=0.9)
    g.posa('v', placa(visto(1.62), 0.55, q(-1.0, -2.0, 0.7), g.R.T @ rot(Z_, 3), r=0.12), VM, w=1.3, res=0.1, brill=0.35, pell=taques('#cf2f37', '#8a141e', 2.2, 0.3, 4, 0.12))
    tampo(g, g.R.T @ A(6.4, -10.6, 7.0), g.R.T @ rot(Z_, -24) @ rot(X_, 16), 0.86)

def segellat(g):
    """La marca del tampó: una rodona gruixuda, mal tintada, amb la marca a dins i esquitxos al voltant."""
    T = g.R.T @ rot(Z_, -11); q = lambda x, y, z=0.0: T @ A(x, y, z); pe = lambda s: dict(brill=0.15, pell=taques('#d5333b', '#8c1420', 2.4, 0.30, s, 0.16))
    def vora(r, a0, b): return [((r + b * (0.32 * np.sin(5 * a + a0) + 0.22 * np.sin(9 * a + 2 * a0))) * np.cos(a), (r + b * (0.32 * np.sin(5 * a + a0) + 0.22 * np.sin(9 * a + 2 * a0))) * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 72, endpoint=False)]
    g.posa('an', treu(placa(vora(13.4, 0.4, 1.0), 0.55, q(0, 0), T, r=0.1), placa(vora(10.6, 1.7, 0.8), 3.0, q(0, 0), T, r=0.05)), VM, w=1.35, res=0.15, **pe(3))
    g.posa('v', placa(visto(2.35) + np.array([-0.4, -0.6]), 0.75, q(0, 0, 0.4), T, r=0.15), VM, w=1.5, res=0.13, **pe(5))
    for i, (a, d, r) in enumerate(((24, 15.6, 0.62), (37, 16.4, 0.38), (201, 15.8, 0.55), (215, 15.4, 0.34), (292, 15.8, 0.42))): g.posa('e%d' % i, ovoide(q(d * np.cos(np.radians(a)), d * np.sin(np.radians(a))), (r, r, 0.4), T), VM, w=0.9, res=0.08)

def benediccio(g):
    """Un segell d'orfebre: la vora de petxines, d'esmalt blau com la cúpula del mig, l'aro d'or i l'estel de quatre puntes que hi crema a dins."""
    T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); od = lambda s: dict(brill=0.7, pell=taques(OR, OR2, 1.8, 0.28, s, 0.12)); R = lambda r, b, n: [((r + b * abs(np.cos(n * a / 2))) * np.cos(a), (r + b * abs(np.cos(n * a / 2))) * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 168, endpoint=False)]
    g.posa('ar', placa(R(13.6, 2.3, 12), 2.6, q(0, 0, -1.2), T, r=0.3, bisell=0.8), '#2463c4', w=1.6, res=0.15, brill=0.6, pell=taques('#3b82e2', '#143c86', 2.0, 0.28, 3, 0.12))
    g.posa('fi', treu(placa(R(12.7, 0, 1), 1.5, q(0, 0, 0.7), T, r=0.3, bisell=0.5), placa(R(11.0, 0, 1), 6, q(0, 0, 0.7), T, r=0.05)), OR, w=1.3, res=0.14, **od(5))
    g.posa('es', ovoide(q(0, 0, -0.4), (11.1, 11.1, 3.6), T), '#2f7fe4', w=1.2, res=0.17, brill=0.85, pell=taques('#4b9ff6', '#123a82', 5.0, 0.3, 4, 0.1))
    g.posa('s2', placa(estel(4, 5.6, 1.9, 45), 1.2, q(0, 0, 3.0), T, r=0.1, bisell=0.4), '#bfe0ff', w=0.95, res=0.1, brill=0.4)
    g.posa('s1', placa(estel(4, 9.4, 2.3), 1.8, q(0, 0, 3.7), T, r=0.1, bisell=0.7), '#fff3cc', w=1.35, res=0.11, brill=0.5, emet=0.35)
    g.glow(q(0, 0, 6), 13, '#7cc0ff', 0.5)

def fes(v):
    g = fig(U=36, gir=-8 if v == 'assistencia' else 0, cap=8 if v == 'assistencia' else 0); {'assistencia': assistencia, 'segellat': segellat, 'benediccio': benediccio}[v](g); return g
NOMS = {'ic_assistencia': 'assistencia', 'ic_segellat': 'segellat', 'ic_benediccio': 'benediccio'}
