# Les boles (7): els vuit herois comuns de la 0.082. Rodones i gruixudes, i amb el mateix cap i la mateixa llum que quan van drets.
from fig_boles5 import *


def errant(g, T):
    """Una bola de ferro abonyegat: l'elm al davant, la capa que voleia i el plomall que no es rendeix."""
    R = H('errant'); q = lambda *v: C + T @ A(*v); s = rugos(ovoide(C, (8.6, 8.2, 8.2)), 0.25, 3.0, 4); g.posa('bola', s, R.FER, w=1.25, res=0.13, brill=0.5, pell=R.ferro(6, 0.05)); g.posa('dra', treu(s.infla(0.5), caixa(q(0, 9.6, 0), (20, 12, 20), 0.1, T), k=0.2), R.DRA, w=1.1, res=0.14, pell=drap(R.DRA, R.DRA2, 6))
    q0 = q(-6.6, 3.0, -2.6); [cinta_vent(g, 'ca%d' % i, [q0 + A(0, -2.6 * i, 0), q0 + A(-3.0, 1.0 - 3.0 * i, -0.8), q0 + A(-6.0, -0.8 - 3.2 * i, -1.2), q0 + A(-9.0 + 1.6 * i, 1.0 - 3.4 * i, -1.4)], 2.6 - 0.5 * i, R.VER, R.VER2, s=i + 2, w=1.05) for i in range(2)]; R.elm(g, q(0.2, 2.2, 3.4), T @ rot((1, 0, 0), 4), '', 0.98, 0.6)

def soldat(g, T):
    """El casc, el crani i una bola d'ossos que ningú sap com s'aguanta."""
    R = H('soldat'); q = lambda *v: C + T @ A(*v); g.posa('nuc', ovoide(C, (6.6, 6.2, 6.4)), '#12284a', w=0.9, res=0.16, emet=0.35, pell=lambda V, N: hexa('#1c4a8a') + (hexa('#0b0f1e') - hexa('#1c4a8a')) * st(0.9, 0.2, N[:, 2])[:, None]); g.glow(q(0, -2, 6), 8, R.LL, 0.5)
    for i, (y, r) in enumerate(((3.0, 8.0), (-0.4, 8.7), (-3.8, 8.0), (-6.8, 5.8))): t = np.linspace(0, 2 * np.pi, 41); g.posa('co%d' % i, tubm(np.array([q(r * np.sin(a), y + 0.7 * np.cos(2 * a + i), r * np.cos(a)) for a in t]), 1.15, 10), R.OS_, w=1.05, pell=R.osp)
    [os(g, 'os%d' % s, q(8.0 * s, -5.6, 3.0), q(6.0 * s, 4.6, 6.0), 1.25, R.OS_, w=1.05, cap=1.6) for s in (-1, 1)]; g.posa('rag', treu(ovoide(C, (9.2, 8.8, 8.9), T), caixa(q(0, 6.8, 0), (20, 11.4, 20), 0.1, T), k=0.2), R.VER, w=1.05, res=0.15, pell=drap(R.VER, R.VER2, 5)); R.testa(g, q(0.2, 2.4, 4.6), T @ rot((1, 0, 0), 3), '', 1.0)

def lladre(g, T):
    """El teixó arraulit dins de l'abric, amb la caputxa posada i la corda del sac al voltant."""
    R = H('lladre'); q = lambda *v: C + T @ A(*v); s = rugos(ovoide(C, (8.8, 8.2, 8.2)), 0.28, 3.0, 4); g.posa('bola', s, R.ABR, w=1.2, res=0.13, pell=R.abric(6)); a = np.linspace(-2.4, 2.4, 60); w_ = lambda t: A(np.sin(t), -0.42 + 0.10 * np.cos(2 * t), np.cos(t))
    P = np.array([toca(s, C + T @ (w_(t) * 14), -(T @ w_(t)))[0] + T @ w_(t) * 0.4 for t in a]); corda(g, 'cor', P, 0.85, '#a8875a'); g.posa('buf', tubm(np.array([q(6.6 * np.sin(t), -1.8 + 0.4 * np.sin(2 * t), 1.6 + 6.4 * np.cos(t)) for t in np.linspace(0, 2 * np.pi, 49)]), 1.6, 11), '#a8293c', w=1.05, pell=drap('#a8293c', '#4a0f20', 5)); R.testa(g, q(0.0, 3.0, 3.8), T @ rot((1, 0, 0), 4), '', 1.0)

def mercenaria(g, T):
    """Una gata rodona i amb mal geni: cuir, una espatllera i la cua que li fa la volta."""
    R = H('mercenaria'); q = lambda *v: C + T @ A(*v); s = rugos(ovoide(C, (8.8, 8.2, 8.2)), 0.25, 3.0, 4); g.posa('bola', s, R.CUI, w=1.2, res=0.13, pell=R.cuir(6)); g.posa('esp', treu(ovoide(q(-5.6, 0.6, 2.2), (5.0, 4.8, 5.6), T @ rot((0, 0, 1), 22)), s.infla(0.2), k=0.1), R.FER, w=1.15, brill=0.6, res=0.12, pell=R.ferro(5))
    a = np.linspace(-1.9, 2.4, 50); D = [A(np.sin(t) * np.cos(-0.62), np.sin(-0.62), np.cos(t) * np.cos(-0.62)) for t in a]; P = np.array([toca(s, C + T @ d * 14, -(T @ d))[0] + T @ d * 1.0 for d in D]); g.posa('cua', tubm(P, np.linspace(2.3, 1.5, 50), 12), R.PEL, w=1.1, pell=R.pelatge(5)); R.testa(g, q(0.0, 2.2, 4.0), T @ rot((1, 0, 0), 4), '', 1.0)

def frare(g, T):
    """L'hàbit plegat sobre res, amb les espelmes que no s'apaguen ni rodolant."""
    R = H('frare'); q = lambda *v: C + T @ A(*v); s = rugos(ovoide(C, (8.8, 8.2, 8.2)), 0.30, 3.0, 4); g.posa('bola', s, R.HAB, w=1.2, res=0.13, pell=R.habit(6)); a = np.linspace(-2.3, 2.3, 50); D = [A(np.sin(t) * np.cos(-0.55), np.sin(-0.55), np.cos(t) * np.cos(-0.55)) for t in a]; corda(g, 'cor', np.array([toca(s, C + T @ d * 14, -(T @ d))[0] + T @ d * 0.4 for d in D]), 0.8, R.COR)
    [cinta_vent(g, 'ca%d' % i, [q(-6.4, 1.0 - 3 * i, -2.6), C + A(-9.6, 2.0 - 3.4 * i, -3.0), C + A(-12.4, 0.2 - 3.4 * i, -3.2), C + A(-15.2 + i, 1.6 - 3.6 * i, -3.4)], 2.6 - 0.4 * i, R.HAB3, R.HAB2, i + 1) for i in range(2)]; R.testa(g, q(0.0, 1.4, 3.0), T @ rot((1, 0, 0), 3), '', 0.98, 1.0)

def llop(g, T):
    """Un cabdell de pèl, urpes i cadena que rodola tot sol cap on hi ha soroll."""
    R = H('llop'); g.posa('bola', ovoide(C, (8.4, 7.8, 7.8)), R.PEL, w=1.1, res=0.13, pell=R.pel(5)); G = np.random.default_rng(7); L = []
    for p, d, j, i in esfer(12, -50, 30, 4, 7.0): L.append((p, p + d * 3.0 + A(G.uniform(-0.6, 0.6), -2.6, 0), 1.9))
    R.flocs(g, 'pe', L); q = lambda *v: C + T @ A(*v); a = np.linspace(-1.3, 1.3, 40); cadena(g, 'cad', np.array([q(9.4 * np.sin(t), -5.6 + 0.8 * np.cos(3 * t), 8.6 * np.cos(t)) for t in a]), R.FER3, 1.6, w=0.8); R.testa(g, q(0.0, 2.4, 3.4), T @ rot((1, 0, 0), 4), '', 0.98)
    for s in (-1, 1): ma(g, 'ma%d' % s, q(6.2 * s, -3.0, 6.4), T @ A(-0.75 * s, 0.12, 0.65), T @ A(0.2 * s, 0.3, 1), R.PEL, 1.35, corb=0.5, sep=18, urpa=R.URP, w=0.95, pell=R.pel(9 + s))

def roc(g, T):
    """La pedra tornada a la seva mida, amb l'espasa que ningú va poder treure."""
    R = H('roc'); q = lambda *v: C + T @ A(*v); ce = placa([(-7.6, 1.9), (-7.0, 3.8), (-1.4, 3.0), (0, 2.3), (1.4, 3.0), (7.0, 4.0), (7.6, 2.0), (3.6, 0.7), (0, -0.7), (-3.6, 0.5)], 2.0, q(0, 1.6, 7.0), T, r=0.5)
    s = treu(U(rugos(ovoide(C, (9.0, 8.6, 8.7)), 0.12, 1.2, 3), ce, k=0.5), *[ovoide(q(3.0 * x, 0.1, 9.0), (2.5, 1.55, 2.8), T) for x in (-1, 1)], k=0.25); g.posa('bola', cares(s, 3.0, 0.42, 7), R.PED, w=1.25, res=0.15, rev=R.NEG, pell=R.roca(4, 0.62)); g.posa('fon', caixa(q(0, 0.0, 5.9), (5.4, 1.5, 0.3), 0.1, T), R.NEG, w=0, pla=1, res=0.2); al = np.array([(-1.9, 1.05), (0.0, 0.45), (1.6, -0.35), (1.1, -0.95), (-0.5, -0.9), (-1.6, -0.2)])
    for x in (-1, 1): g.posa('ull%d' % x, placa([(a * -x, b) for a, b in al][::1 if x < 0 else -1], 0.3, q(2.95 * x, 0.05, 7.0), T, r=0.06), R.LL2, w=0, emet=1, res=0.07, ombra=0); g.glow(q(2.95 * x, 0.05, 9), 4.4, R.LL, 0.75)
    Te = T @ rot((0, 0, 1), -17) @ rot((1, 0, 0), -6); R.espasa(g, q(2.6, 7.4, 1.0), Te, 0.86, 0.6, 4.6); P = np.array([toca(s, q(x, y, 0), T @ A(0, 0, -1))[0] for x, y in ((0.6, -2.0), (-0.4, -3.4), (0.9, -4.6), (0.0, -6.2))]); g.posa('es', tubm(P, [0.55, 0.5, 0.4, 0.12], 6), R.LL, w=0.45, emet=1, ombra=0, res=0.1); g.glow(q(0.4, -4, 8), 4.4, R.LL, 0.42); g.fanal(q(0, 1, 11), R.LL, 0.8, 9)

def fes(v): alt, U_ = dict(errant=(50, 56), soldat=(42, 52), lladre=(44, 52), mercenaria=(46, 52), frare=(50, 58), llop=(46, 52), roc=(48, 52))[v]; g = Figura(gir=-25, cap=0, U=U_, y0=alt - 13.0, alt=alt + 1.0); globals()[v](g, rot((0, 0, 1), -6)); return g
NOMS = {'errant_bola': 'errant', 'soldat_bola': 'soldat', 'lladre_bola': 'lladre', 'mercenaria_bola': 'mercenaria', 'frare_bola': 'frare', 'llop_bola': 'llop', 'roc_bola': 'roc'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
