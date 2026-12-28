# Les boles (5): els sis herois rars. Han de llegir-se rodolant: tot rodó i gruixut, i amb el mateix cap i la mateixa llum que quan van drets.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)
C = A(0, 9.0, 0)


def esfer(n, e0, e1, files, r):
    """Punts repartits en files per la meitat de davant d'una bola: (posició, cap enfora, fila, número)."""
    for j, e in enumerate(np.linspace(e0, e1, files)):
        for i in range(n): a = np.radians(-128 + 256 * (i + 0.5 * (j % 2)) / (n - 0.5)); b = np.radians(e); d = A(np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)); yield C + d * r, d, j, i

def rei(g, T):
    """Embolicat amb la capa, i la corona que no li cau ni rodolant."""
    R = H('rei'); s = rugos(ovoide(C, (8.6, 8.0, 8.2)), 0.3, 3.2, 4); g.posa('bola', s, R.CAP, w=1.2, res=0.13, pell=drap(R.CAP, R.CAP2, 8, 0.6))
    for i, (x, y, b) in enumerate(((-9.5, -0.6, 7.5), (-8.8, -4.6, 6.6), (-7.8, 3.6, 6.4))): cinta_vent(g, 'ca%d' % i, [C + A(x * 0.72, y, -2.6), C + A(x - 1.6, y + 1.2, -3.0), C + A(x - b * 0.55, y - 0.6, -3.3), C + A(x - b, y + 0.9, -3.6)], 3.2 - 0.4 * i, R.CAP3, R.CAP2, i + 1)
    for p, d, j, i in esfer(17, -30, -4, 2, 8.0):
        if abs(np.arctan2(d[0] - 0.05, d[2])) < 0.62: continue   # la cara, neta
        e = p + d * 2.6 + A(0.3 * np.sin(3 * i), -2.6, 0); fosc = (i * 5 + j * 3) % 9 == 0; g.posa('pl%d%d' % (j, i), con(p, e, 1.6, 0.1), '#3a3340' if fosc else R.PEL, w=0.85, res=0.13, pell=drap('#3a3340', '#1c1722', 4) if fosc else drap(R.PEL, R.PEL2, 20 + i + 30 * j, 0.5, 0.0, 0.5))
    cc = C + T @ A(0.3, 1.6, 4.6); h, _ = R.calavera(g, cc, T @ rot((1, 0, 0), 6), 1.08, ''); R.corona(g, h, T, 1.08); g.fanal(cc + A(0, -2, 10), R.LL, 0.5, 10)

def gargola(g, T):
    """Un roc amb banyes: les ales plegades al damunt i l'aigua que li crema per les esquerdes."""
    R = H('gargola'); q = lambda *v: C + T @ A(*v); s = cares(rugos(ovoide(C, (9.0, 8.4, 8.4)), 0.2, 1.6, 3), 3.4, 0.4, 7); g.posa('bola', s, R.PED, w=1.25, res=0.15, pell=R.pedra(3, 3.0, 0.2))
    for x in (-1, 1):
        for i, (y0, y1, l) in enumerate(((6.4, -6.2, 9.4), (4.6, -3.0, 10.8), (3.0, 0.4, 11.6))): P = corba([q(3.2 * x, y0 + 1.6, -3.0), q((l - 0.6) * x, y0, -0.8), q(l * x, (y0 + y1) / 2, 0.6), q((l - 2.4) * x, y1, 2.4)], pas=8); g.posa('co%d%d' % (x, i), tubm(P, np.linspace(1.5, 0.35, len(P)), 9), R.PED2, w=1.05, pell=R.pedra(5 + i, 2.0))
    f = lambda x, y: toca(s, q(x, y, 0), T @ A(0, 0, -1), 60)
    for i, P in enumerate((((-6.6, -1.2), (-5.0, -2.8), (-5.6, -4.4), (-3.4, -6.4)), ((6.8, -0.8), (5.4, -3.2), (5.8, -5.0)), ((-0.6, -6.4), (0.6, -7.2), (0.2, -7.9)))): K = np.array([f(P[j][0] + (P[j + 1][0] - P[j][0]) * t, P[j][1] + (P[j + 1][1] - P[j][1]) * t)[0] for j in range(len(P) - 1) for t in np.linspace(0, 1, 7)[:-1]]); g.posa('es%d' % i, cinta(K, 0.46 * np.sin(np.linspace(0.15, np.pi - 0.15, len(K))) + 0.08, np.array([toca(s, K[len(K) // 2], T @ A(0, 0, -1))[1]] * len(K)), 0.25), R.ENC[1], w=0.7, emet=1, ombra=0); g.glow(K[len(K) // 2] + A(0, 0, 1), 4.6, R.LL, 0.5)
    R.testa(g, q(0.3, 1.8, 4.4), T @ rot((1, 0, 0), 4), '', 1.12)

def arna(g, T):
    """Les ales l'emboliquen tota, i els dos ulls que hi porta pintats no parpellegen ni rodolant."""
    R = H('arna'); q = lambda *v: C + T @ A(*v)
    def pell(V, N):
        L = (V - C) @ T; so = soroll3(V * 0.4, 5); b = hexa(R.ALA) + (hexa(R.ALA2) - hexa(R.ALA)) * st(-0.1, 0.35, so + 0.35)[:, None]; an = np.arctan2(L[:, 0], L[:, 2]); vo = L[:, 1] + 5.2 + 0.6 * np.sin(an * 9); b = np.where((vo < 0.9)[:, None], hexa(R.ALA3), b); b = np.where((np.abs(vo - 0.9) < 0.22)[:, None], hexa(R.NEG), b); b = np.where((np.abs(np.mod(an + 0.03 * L[:, 1], 0.42) - 0.21) < 0.016)[:, None], hexa(R.NEG), b)
        for x in (-1, 1): d = np.hypot((L[:, 0] - 6.1 * x) / 2.5, (L[:, 1] + 2.9) / 2.2) + 0.05 * so; m = L[:, 2] > 0; b = np.where(((d < 1.0) & m)[:, None], hexa(R.OSS), b); b = np.where(((d < 0.78) & m)[:, None], hexa(R.NEG), b); b = np.where(((d < 0.52) & m)[:, None], hexa(R.VI[1]), b); b = np.where(((d < 0.52) & (np.abs(L[:, 0] - 6.1 * x) < 0.36) & m)[:, None], hexa(R.NEG), b)
        return b
    g.posa('bola', rugos(ovoide(C, (8.8, 8.0, 8.2)), 0.14, 2.2, 4), R.ALA, w=1.2, res=0.1, pell=pell); [g.glow(q(6.1 * x, -2.9, 7), 4.2, R.LL, 0.4) for x in (-1, 1)]
    for p, d, j, i in esfer(15, -20, -4, 2, 7.9): e = p + d * 3.0 + A(0.5 * np.sin(4 * i), -2.6, 0); g.posa('pe%d%d' % (j, i), con(p, e, 2.0, 0.08), R.PEL, w=0.85, res=0.13, grup='coll%d' % j, pell=drap(R.PEL, R.PEL2, 20 + i + 30 * j, 0.5, 0.0, 0.5))
    R.cap_arna(g, q(0.2, 3.8, 3.6), T, '', -4.0)

def ocellaire(g, T):
    """La gàbia sola, que rodola amb la calavera a dins i les plomes que hi pengen."""
    R = H('ocellaire')
    for i, a in enumerate((104, 126, 148, 212, 234, 256, -100, -166)): d = T @ rot((0, 0, 1), a) @ A(0, 1, 0); R.ploma(g, 'pl%d' % i, C + d * 4.4 + A(0, -1.6, -3.4 - 0.3 * i), d, T @ A(0.1, 0, 1), 9.4 - 0.5 * (i % 3), 2.2, 4 + i, 0.95, 0.25)
    R.gabia(g, C + T @ A(0, -0.6, 0), T @ rot((0, 1, 0), 40) @ rot((1, 0, 0), 6))

def cervol(g, T):
    """Un cabdell de pèl negre i molsa, amb el crani al davant i el bosc que encara hi crema."""
    R = H('cervol'); g.posa('bola', ovoide(C, (7.8, 7.4, 7.4)), R.PEL, w=1.1, res=0.13, pell=drap(R.PEL, R.PEL2, 5)); G = np.random.default_rng(3)
    for p, d, j, i in esfer(12, -52, 26, 4, 6.6): e = p + d * 3.4 + A(G.uniform(-0.6, 0.6), -3.0, 0); mo = (i * 7 + j * 5) % 9 == 0; g.posa('pe%d%d' % (j, i), con(p, e, 1.9, 0.1), R.MOL if mo else R.PEL, w=0.9, res=0.14, pell=drap(R.MOL, R.MOL2, i, 0.5) if mo else drap(R.PEL3 if j > 2 else R.PEL, R.PEL2, 20 + i + 30 * j, 0.5, 0.0, 0.5))
    R.cap_cervol(g, C + T @ A(0.2, 2.6, 3.8), T @ rot((0, 1, 0), 14) @ rot((1, 0, 0), -4), '', 1.06, 0.66, 0.0)

def homuncle(g, T):
    """La campana de vidre, que rodola sense vessar ni una gota i sense que ell pugui dir res."""
    R = H('homuncle'); R.campana(g, C + T @ A(0, 0.4, 0), T, '', 0.34)

def fes(v): alt, U_ = dict(rei=(50, 58), gargola=(42, 54), arna=(48, 58), ocellaire=(44, 58), cervol=(56, 64), homuncle=(46, 52))[v]; g = Figura(gir=-25, cap=0, U=U_, y0=alt - 13.0, alt=alt + 1.0); globals()[v](g, rot((0, 0, 1), -6)); return g
NOMS = {'rei_bola': 'rei', 'gargola_bola': 'gargola', 'arna_bola': 'arna', 'ocellaire_bola': 'ocellaire', 'cervol_bola': 'cervol', 'homuncle_bola': 'homuncle'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
