# Les boles (4): els sis herois de la 0.071 fets un cabdell. El mateix cap i la mateixa llum que quan van drets, i tot rodó.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)
C = A(0, 9.0, 0)

def cuinera(g, T):
    """S'ha ficat a l'olla: només en surten el cap i el cullerot."""
    R = H('cuinera'); R.olla(g, C + T @ A(0, -1.4, -1.6), T, 1.12); R.cap_cuinera(g, C + T @ A(0.4, 5.6, 5.0), T, '', 0.96)

def titellaire(g, T):
    """El teatre plegat amb ell a dins: rodola i el teló no s'obre."""
    R = H('titellaire'); g.posa('bola', ovoide(C + A(0, -0.6, -1.6), (8.8, 8.4, 7.8)), R.TEL, w=1.2, res=0.13, pell=drap(R.TEL, R.TEL2, 5, 0.8)); R.cap_titellaire(g, C + T @ A(0.2, 2.4, 1.8), T, '', 0.96)

def barrinaire(g, T):
    """Un roc de granats amb casc: el que ha picat tota la vida se li ha enganxat."""
    R = H('barrinaire'); q = np.random.default_rng(5); m = cares(rugos(ovoide(C + A(0, -0.6, -1.0), (8.4, 7.8, 7.6)), 0.3, 2.4, 4), 12, 0.6, 3, bloc=True); g.posa('bola', m, '#5c4a52', w=1.2, res=0.14, pell=taques('#6e5a62', '#352a36', 2.6, 0.22, 5, 0.2))
    for i, a in enumerate((-150, -118, -84, 88, 122, 150, 178)): d = T @ A(np.sin(np.radians(a)), np.cos(np.radians(a)), 0.15); R.cristall(g, 'cr%d' % i, C + d * 6.2, d, q.uniform(5.0, 7.6), q.uniform(1.4, 2.1), i + 3, 0.95)
    R.cap_barrinaire(g, C + T @ A(0.4, 1.6, 4.0), T, '', 1.04)

def penell(g, T):
    """Un gall estarrufat: totes les plomes de ferro enfora i la cua per timó."""
    R = H('penell'); g.posa('bola', ovoide(C, (7.8, 7.6, 7.4)), R.FE, w=1.1, res=0.13, brill=0.4, pell=R.fer); R.cua(g, C + T @ A(-3.4, 0.4, -4.6), 0.0)
    for j, (e, n, L) in enumerate(((-52, 9, 4.6), (-22, 12, 4.8), (10, 12, 4.8))):
        for i in range(n): a = np.radians(-118 + 236 * (i + 0.5 * (j % 2)) / (n - 0.5)); b = np.radians(e); d = A(np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)); R.ploma(g, 'pl%d_%d' % (j, i), C + d * 7.3 + A(0, 1.4, 0), A(d[0] * 0.5, -1, d[2] * 0.5), d, L, 1.8, 10 + i + 13 * j, 0.8, R.FE3 if (i + j) % 3 == 0 else R.FE, R.FE if (i + j) % 3 == 0 else R.FE2, 0.34)
    R.cap_penell(g, C + T @ A(0.6, 3.4, 3.6), T @ rot((0, 1, 0), 24), '', 1.0)

def hivernera(g, T):
    """Una bola de neu amb corona. Baixa la muntanya sense perdre'n ni una punta."""
    R = H('hivernera'); q = np.random.default_rng(3); BO = [(C + A(0, -0.4, -1.2), np.array((8.2, 7.8, 7.4)))]
    for i in range(16): a = 2 * np.pi * i / 16; BO.append((C + A(7.0 * np.sin(a), 6.6 * np.cos(a) - 0.4, q.uniform(-2, 1.4)), np.full(3, q.uniform(1.6, 2.4))))
    R.pel(g, 'bola', BO, 6, 0.3, 1.2)
    for i, (x, y, s_) in enumerate(((-9.4, -2.6, 1), (9.2, -3.4, 1), (-6.6, -7.4, 1), (6.0, -7.8, 1))): d = T @ A(x, y, 0.3) / 9.0; R.caramell(g, 'cv%d' % i, C + T @ A(x, y, 1.0) * 0.86, d, 4.4, 1.0, i + 2, 0.9)
    R.cap_hivernera(g, C + T @ A(0.2, 1.0, 4.6), T, '', 0.98); R.floc(g, 'fl', C + T @ A(-6.4, 5.6, 7.0), 1.8, T, w=0)

def dalla(g, T):
    """La caputxa sola, amb els dos ulls verds a dins. Per un cop, té pressa."""
    R = H('dalla'); G = ovoide(C + A(0, -1.4, -1.8), (8.8, 7.6, 7.8)); g.posa('bola', G, R.CAP, w=1.2, res=0.13, pell=R.nit(5)); q = np.random.default_rng(8)
    for i, a in enumerate(np.linspace(-150, 150, 13)): t = np.radians(a); d = A(np.sin(t), -abs(np.cos(t)) * 0.6 - 0.3, 0.2); p = C + A(7.2 * np.sin(t), -2.6 - 3.6 * max(0, np.cos(t)), 4.0 * np.cos(t)); fulla(g, 'es%d' % i, corba([p, p + d * 3.4, p + d * q.uniform(6.0, 8.6) + A(0.8, 0.5, 0)], pas=6), 2.1, (R.CAP, R.FOL)[i % 3 == 1], (0.1, 0.2, 1), rev=R.FOL, plec=0.3, nervi=0.0, w=0.95)
    R.cap_dalla(g, C + T @ A(0.2, 1.6, 3.4), T, '', 1.10); R.anima(g, 'an', C + T @ A(-11.4, 6.0, 2.0), (0.3, 1, 0), 0.8)

def fes(v): alt = dict(cuinera=44, titellaire=40, barrinaire=40, penell=42, hivernera=44, dalla=42).get(v, 42); g = Figura(gir=-25, cap=0, U=62 if v == 'penell' else 54, y0=alt - 9.0, alt=alt + 1.0); globals()[v](g, rot((0, 0, 1), -6)); return g
NOMS = {'cuinera_bola': 'cuinera', 'titellaire_bola': 'titellaire', 'barrinaire_bola': 'barrinaire', 'penell_bola': 'penell', 'hivernera_bola': 'hivernera', 'dalla_bola': 'dalla'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
