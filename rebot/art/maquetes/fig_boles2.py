# Les boles (2): els herois de la 0.069 fets un cabdell. El mateix cap i la mateixa llum que quan van drets, i tot rodó.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)
C = A(0, 9.0, 0)

def boter(g, T):
    """La bóta, tancada: només en surten el bigoti i les celles."""
    R = H('boter'); R.cap_boter(g, C + T @ A(0, 5.4, 2.0), T @ rot((1, 0, 0), 4), '', 1.25, 0.0); s = torn([(0, -7.6), (5.4, -7.6), (7.6, -4.4), (8.5, 0), (7.6, 4.4), (5.4, 7.4), (0, 7.4)], C, T, suau=True); g.posa('bota', s, R.FUS, w=1.25, res=0.14, pell=R.dogues(C, T))
    ro = lambda y: np.interp(y, [-7.6, -4.4, 0, 4.4, 7.4], [5.4, 7.6, 8.5, 7.6, 5.4])
    for i, y in enumerate((-5.4, -2.6, 2.6, 5.4)): g.posa('cer%d' % i, torn([(ro(y - 0.7) - 0.5, y - 0.7), (ro(y - 0.7) + 0.35, y - 0.7), (ro(y + 0.7) + 0.35, y + 0.7), (ro(y + 0.7) - 0.5, y + 0.7)], C, T), R.FER, w=0.95, brill=0.35, res=0.13, pell=taques(R.FER, R.FER2, 1.6, 0.2, 4 + i))

def boletaire(g, T):
    """El capell se'l menja sencer: a sota, dos ulls."""
    R = H('boletaire'); R.cap_bolet(g, C + T @ A(0, -2.2, 0.6), T, '', 1.42, 10.0)

def carboner(g, T):
    """El sac amb ell a dins: la cara, la barba encesa i la brasa per les costures."""
    R = H('carboner'); q = lambda *v: C + T @ A(*v); s = rugos(ovoide(C, (8.3, 8.0, 7.9)), 0.25, 2.4, 5); g.posa('sac', s, R.SAC, w=1.2, res=0.13, pell=taques(R.SAC, R.SAC2, 3.0, 0.16, 6, 0.3)); R.cap_carboner(g, q(0.3, 0.6, 4.6), T, '', 1.24)
    L = [toca(s, q(x, y, 0), T @ A(0, 0, -1)) for x, y in ((-5.2, 5.4), (-6.6, 2.4), (-6.0, -0.8), (-6.4, -3.6))]; K = corba([p for p, n in L], pas=7); N_ = L[1][1]; g.posa('cost', cinta(K, 1.3 * np.sin(np.linspace(0.15, np.pi - 0.15, len(K))), np.array([N_] * len(K)), 0.3), '#ffb04a', w=0.85, emet=1, ombra=0)
    for j in range(4): m = K[int((j + 0.7) / 4.4 * (len(K) - 1))]; t = np.cross(K[-1] - K[0], N_); t /= np.linalg.norm(t); g.posa('pt%d' % j, tubm(corba([m - t * 1.3, m + N_ * 0.5, m + t * 1.3], pas=5), 0.24, 7), R.CORD, w=0.55)
    g.glow(K[len(K) // 2] + N_, 6.0, R.LL, 0.55); g.fanal(K[len(K) // 2] + N_ * 3, R.LL, 0.6, 8)

def timbaler(g, T):
    """Abraçat al timbal, amb la barretina que voleia."""
    R = H('timbaler'); q = lambda *v: C + T @ A(*v); g.posa('bola', ovoide(C, (8.1, 7.8, 7.6)), R.BLAU, w=1.2, res=0.13, pell=R.blau(4)); R.cap_timbaler(g, q(-0.4, 5.4, 2.4), T @ rot((1, 0, 0), 6), '', 1.12, 1.0); R.timbal(g, q(0.8, -3.0, 5.2), T @ rot((0, 0, 1), -10) @ rot((1, 0, 0), 62), 6.4, 6.0)
    for s in (-1, 1): p = q(0.8 + 6.4 * s, -2.8, 7.2); g.posa('ma%d' % s, U(ovoide(p, (1.7, 1.9, 1.9)), con(p + A(-0.9 * s, 0.9, 1.1), p + A(-2.4 * s, 0.7, 1.7), 0.6, 0.5), con(p + A(-0.9 * s, -0.3, 1.2), p + A(-2.4 * s, -0.5, 1.7), 0.6, 0.5), k=0.3), R.BLAN, w=0.9, res=0.11, pell=drap(R.BLAN, R.BLAN2, 5))

def abellaire(g, T):
    """El rusc sol, que ja és rodó, i les abelles que el persegueixen."""
    R = H('abellaire'); R.rusc(g, C + A(0, 0.6, 0), T, 8.5, 14.6, 1.14); [R.abella(g, 'ab%d' % i, C + A(x, y, 2), a, k, s) for i, (x, y, a, k, s) in enumerate(((-13.0, 6.4, 20, 0.95, 1), (-14.6, -1.4, -8, 0.8, 1), (11.8, 9.4, -16, 0.85, 1)))]

def homuncle(g, T):
    """El matràs, que rodola sense vessar ni una gota."""
    R = H('homuncle'); _, TE, bx = R.matras(g, C, T, 9.4, 0.98, '', 0.34); g.glow(C, 14, R.LL, 0.36); g.fanal(C + A(0, 0, 12), R.LL, 0.6, 13)

def cervol(g, T):
    """Un cabdell de pèl i fulles, amb el crani i les espelmes al davant."""
    R = H('cervol'); q = lambda *v: C + T @ A(*v); s = ovoide(C, (8.2, 7.8, 7.8)); g.posa('bola', s, R.PEL, w=1.15, res=0.13, pell=drap(R.PEL, R.PEL2, 5)); rg = np.random.default_rng(3)
    for i in range(30):
        a = 2 * np.pi * i / 15 + 0.2 * (i // 15); e = (-0.35, 0.25)[i // 15]; d = T @ A(np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)); p = C + d * 7.9; t = np.cross(d, A(0, 0, 1)) * 0; b = p + d * 1.6 + A(0, -3.0, 0); fulla(g, 'fu%d' % i, corba([p, (p + b) / 2 + d * 0.8, b], pas=5), 1.6, (R.FUL, '#a0502e', '#7a7a3a', '#b0743a')[int(rg.integers(0, 4))], np.cross(d, A(0, 1, 0)) + A(0.01, 0, 0), rev=R.FUL2, w=0.75)
    R.cap_cervol(g, q(0.2, 1.8, 3.6), T @ rot((1, 0, 0), -4), '', 1.14, 0.62, 0.25, False)

def arnau(g, T):
    """L'elm i la corona, encesos, sobre una bola de ferro que s'esquerda."""
    R = H('arnau'); q = lambda *v: C + T @ A(*v); s = ovoide(C, (8.2, 7.8, 7.8)); g.posa('bola', s, R.FER, w=1.2, res=0.13, brill=0.5, pell=R.fer(4, 3.0)); R.elm(g, q(0.2, 3.4, 2.4), T, '', 1.18, 0.05, 0.62)
    for i, P in enumerate((((-6.8, 1.0), (-5.2, -1.4), (-5.8, -3.0), (-3.6, -5.2)), ((6.6, -0.6), (5.0, -2.6), (5.4, -4.6)))): K = np.array([toca(s, q(P[j][0] + (P[j + 1][0] - P[j][0]) * t, P[j][1] + (P[j + 1][1] - P[j][1]) * t, 0), T @ A(0, 0, -1))[0] for j in range(len(P) - 1) for t in np.linspace(0, 1, 7)[:-1]]); g.posa('es%d' % i, cinta(K, 0.5 * np.sin(np.linspace(0.15, np.pi - 0.15, len(K))) + 0.08, np.array([toca(s, K[len(K) // 2], T @ A(0, 0, -1))[1]] * len(K)), 0.25), '#ffb04a', w=0.7, emet=1, ombra=0); g.glow(K[len(K) // 2] + A(0, 0, 1), 4.6, R.LL, 0.5)
    cinta_vent(g, 'ca0', [C + T @ A(-6.5, 3.0, -2), C + A(-11.0, 4.4, -2.6), C + A(-14.0, 2.4, -3.2), C + A(-17.0, 4.0, -3.6)], 3.0, R.ROIG, R.ROIG2, 1); cinta_vent(g, 'ca1', [C + T @ A(-7.0, -0.6, -2), C + A(-11.0, -0.8, -2.4), C + A(-13.6, -2.8, -2.8), C + A(-15.6, -2.0, -3.0)], 2.4, R.ROIG, R.ROIG2, 2)

def fes(v): alt = dict(boletaire=44, abellaire=36, homuncle=42, cervol=50, arnau=46, timbaler=40, carboner=36, boter=38).get(v, 38); g = Figura(gir=-25, cap=0, U=48, y0=alt - 9.0, alt=alt + 1.0); globals()[v](g, rot((0, 0, 1), -6)); return g
NOMS = {'boter_bola': 'boter', 'boletaire_bola': 'boletaire', 'carboner_bola': 'carboner', 'timbaler_bola': 'timbaler', 'abellaire_bola': 'abellaire', 'homuncle_bola': 'homuncle', 'cervol_bola': 'cervol', 'arnau_bola': 'arnau'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
