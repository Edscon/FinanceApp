# Les boles (6): els sis herois poc comuns refets. Rodones i gruixudes, i amb el mateix cap i la mateixa llum que quan van drets.
from fig_boles5 import *


def timbaler(g, T):
    """Un cabdell de pèl que rodola amb el timbal abraçat: a cada volta, un cop."""
    R = H('timbaler'); g.posa('bola', ovoide(C, (8.4, 7.8, 7.8)), R.PEL, w=1.1, res=0.13, pell=drap(R.PEL, R.PEL2, 5)); G = np.random.default_rng(4)
    for p, d, j, i in esfer(12, -50, 30, 4, 7.0): e = p + d * 3.0 + A(G.uniform(-0.6, 0.6), -2.8, 0); g.posa('pe%d%d' % (j, i), con(p, e, 1.9, 0.1), R.PEL, w=0.9, res=0.14, pell=drap(R.PEL3 if (i * 5 + j) % 7 == 0 else R.PEL, R.PEL2, 20 + i + 30 * j, 0.5, 0.0, 0.5))
    R.testa(g, C + T @ A(0.0, 4.2, 2.4), T @ rot((1, 0, 0), 4), '', 0.98); R.timbal(g, C + T @ A(0.4, -5.2, 5.4), T @ rot((0, 0, 1), -8) @ rot((1, 0, 0), 66), 5.8, 3.6)

def titellaire(g, T):
    """L'aranya arronsada: les vuit potes creuades al davant i el barret que no li cau."""
    R = H('titellaire'); q = lambda *v: C + T @ A(*v); g.posa('bola', ovoide(C + A(0, -0.6, -0.6), (8.8, 8.2, 8.0)), R.NEG, w=1.2, res=0.13, brill=0.3, pell=R.quit(4))
    for s in (-1, 1):
        for i, (a, y0, y1) in enumerate(((9.4, 5.0, -5.0), (10.6, 1.6, -7.4), (10.4, -2.0, -8.8))): R.pota(g, 'pt%d%d' % (s, i), [q(5.0 * s, y0 - 1.0, -2.0), q(a * s, y0 + 1.0, 0.8), q((a - 2.6) * s, (y0 + y1) / 2 - 1.0, 5.6), q(1.8 * s, y1 + 2.0, 8.4 - 0.8 * i)], 1.4 - 0.1 * i)
    R.testa(g, q(0.0, 1.6, 4.2), T @ rot((1, 0, 0), 2), '', 1.0)

def nigromant(g, T):
    """La serp cargolada damunt d'ella mateixa, amb la caputxa oberta que li fa d'escut."""
    R = H('nigromant'); D = T @ rot((1, 0, 0), 12)
    for i, (y, r, k) in enumerate(((-5.4, 5.8, 2.9), (-1.4, 6.6, 3.0), (2.4, 5.4, 2.6))):
        c = C + D @ A(0, y, -0.6); a = np.linspace(0, 2 * np.pi, 41); P = np.array([c + D @ rot((0, 0, 1), (7, -8, 6)[i]) @ A(r * np.sin(t), 0, r * np.cos(t)) for t in a]); g.posa('an%d' % i, tubm(P, np.full(41, k), 16), R.ESC, w=1.2, brill=0.3, pell=R.escat(c, D, 0.8, 0.12))
    R.testa(g, C + T @ A(0.2, 6.6, 3.6), T @ rot((1, 0, 0), 4), '', 0.94)

def botxi(g, T):
    """Una bola de presoner: cuir, cadena i el morro que en surt."""
    R = H('botxi'); q = lambda *v: C + T @ A(*v); s = rugos(ovoide(C, (8.8, 8.2, 8.2)), 0.25, 3, 4); g.posa('bola', s, R.CUI, w=1.2, res=0.13, pell=taques(R.CUI, R.CUI2, 3, 0.24, 5, 0.2))
    g.posa('fai', treu(s.infla(0.55), caixa(q(0, 11.6, 0), (20, 13, 20), 0.1, T), caixa(q(0, -15.6, 0), (20, 11, 20), 0.1, T), k=0.2), R.VER, w=1.1, res=0.14, pell=drap(R.VER, R.VER2, 6)); a = np.linspace(-2.2, 2.2, 60)
    cadena(g, 'cad', np.array([toca(s, q(9.6 * np.sin(t), -5.4 + 1.1 * np.cos(2 * t), 9.6 * np.cos(t)) + (q(9.6 * np.sin(t), -5.4 + 1.1 * np.cos(2 * t), 9.6 * np.cos(t)) - C) * 0.4, -(q(9.6 * np.sin(t), -5.4 + 1.1 * np.cos(2 * t), 9.6 * np.cos(t)) - C))[0] + T @ A(np.sin(t), 0, np.cos(t)) * 0.7 for t in a]), R.FER, 1.7, w=0.85); R.testa(g, q(0.2, 2.6, 4.2), T @ rot((1, 0, 0), 6), '', 1.08)

def bruixa(g, T):
    """El gripau i la roba, tot en una bola; el barret, aixafat però al seu lloc."""
    R = H('bruixa'); q = lambda *v: C + T @ A(*v); s = rugos(ovoide(C, (8.8, 8.0, 8.2)), 0.3, 3.0, 4); g.posa('bola', s, R.ROB, w=1.2, res=0.13, pell=drap(R.ROB3, R.ROB2, 6, 0.6))
    for i, (x, y, b) in enumerate(((-9.4, -1.0, 6.6), (-8.4, -4.8, 5.6))): cinta_vent(g, 'ca%d' % i, [C + A(x * 0.72, y, -2.6), C + A(x - 1.4, y + 1.0, -3.0), C + A(x - b * 0.55, y - 0.6, -3.3), C + A(x - b, y + 0.8, -3.6)], 2.8 - 0.4 * i, R.ROB3, R.ROB2, i + 1)
    for x in (-1, 1): g.posa('ma%d' % x, ovoide(q(5.4 * x, -3.6, 6.2), (2.3, 1.7, 1.6), T @ rot((0, 0, 1), 22 * x)), R.PELL, w=1.0, res=0.11, pell=R.gripau(4 + x)); [g.posa('di%d%d' % (x, i), con(q((4.6 - 0.1 * i) * x, -3.2 - 1.0 * i, 7.4), q((2.4 + 0.2 * i) * x, -3.0 - 1.6 * i, 8.4), 0.8, 0.55), R.PELL, w=0.9, res=0.1, pell=R.gripau(6)) for i in range(3)]
    R.testa(g, q(0.0, 1.6, 3.6), T @ rot((1, 0, 0), 2), '', 0.98, 0.0)

def metge(g, T):
    """L'abric tancat fins al coll, la cua al voltant i el bec pel davant."""
    R = H('metge'); q = lambda *v: C + T @ A(*v); s = rugos(ovoide(C, (8.8, 8.2, 8.2)), 0.25, 3.0, 4); g.posa('bola', s, R.ABR, w=1.2, res=0.13, pell=drap(R.ABR3, R.ABR2, 6, 0.6)); a = np.linspace(-2.5, 1.9, 50)
    D = [A(np.sin(t) * np.cos(b), np.sin(b), np.cos(t) * np.cos(b)) for t, b in ((t, np.radians(-34 + 16 * np.sin(0.7 * t))) for t in a)]; P = np.array([toca(s, C + T @ d * 14, -(T @ d))[0] + T @ d * 0.6 for d in D]); g.posa('cua', tubm(P, np.linspace(1.75, 0.35, 50), 11), R.ROS, w=1.05, pell=taques(R.ROS, R.ROS2, 1.6, 0.24, 5))
    for i, (y, z) in enumerate(((-1.6, 0), (-4.4, 0))): p, n = toca(s, q(3.0 + 0.3 * i, y, 14), T @ A(0, 0, -1)); reblo(g, 'bt%d' % i, p, n, R.OR, 0.8, 0.8)
    R.testa(g, q(-0.6, 3.0, 2.6), T @ rot((0, 1, 0), 12) @ rot((1, 0, 0), 2), '', 1.0, 0.0)

def fes(v): alt, U_ = dict(timbaler=(44, 54), titellaire=(48, 58), nigromant=(46, 58), botxi=(46, 54), bruixa=(50, 60), metge=(46, 58))[v]; g = Figura(gir=-25, cap=0, U=U_, y0=alt - 13.0, alt=alt + 1.0); globals()[v](g, rot((0, 0, 1), -6)); return g
NOMS = {'timbaler_bola': 'timbaler', 'titellaire_bola': 'titellaire', 'nigromant_bola': 'nigromant', 'botxi_bola': 'botxi', 'bruixa_bola': 'bruixa', 'metge_bola': 'metge'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
