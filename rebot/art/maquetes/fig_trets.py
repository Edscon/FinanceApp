# El que els herois treuen al camp amb el seu tret: la bóta del Boter, el bolet del Boletaire i el cavall del Comte Arnau. Van al full del seu heroi.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)
FO = ('#e02a1c', '#ff8a2a', '#fff0b8')

def bota():
    """Una bóta que roda, vista pel cul: gira sobre el seu mig, i les posts i el vi que en surt fan que es vegi rodar."""
    R = H('boter'); g = Figura(gir=0, cap=0, U=30, y0=22, alt=26); c = A(0, 9, 0); T = rot((1, 0, 0), 90); f = R.fusta_(4, (1, 1, 1)); n = 16
    def dog(V, N): a = np.arctan2(V[:, 1] - c[1], V[:, 0]) / (2 * np.pi) * n % n; i = a.astype(int) % n; q = a - np.floor(a); C = f(V, N); t = np.random.default_rng(3).uniform(-0.25, 0.4, n)[i][:, None]; C = np.where(t > 0, C + (hexa(R.FUS3) - C) * t, C + (hexa(R.FUS2) - C) * -t); return C + (hexa('#3a2014') - C) * (np.clip(1 - np.minimum(q, 1 - q) / 0.09, 0, 1) * 0.9)[:, None]
    g.posa('cos', torn([(0, -7), (6.6, -7), (8.4, 0), (6.9, 6.6), (5.9, 6.6), (5.9, 5.0), (0, 5.0)], c, T, suau=False), R.FUS, w=1.3, res=0.13, pell=dog); g.posa('cer', aro(c + A(0, 0, 5.6), 6.0, 7.6, 1.0, T, 0.25), R.FER, w=1.05, brill=0.4, res=0.12, pell=taques(R.FER, R.FER2, 1.6, 0.2, 4)); g.posa('cer2', aro(c + A(0, 0, 0.6), 7.8, 8.8, 1.0, T, 0.25), R.FER, w=0.95, brill=0.4, res=0.13, pell=taques(R.FER, R.FER2, 1.6, 0.2, 5))
    for i in range(-1, 2): x = 2.7 * i; h = np.sqrt(5.8 ** 2 - x * x); g.raya([c + A(x + 1.35 * (i == 9), -h, 5.1), c + A(x, h, 5.1)], 0.55, marge=0.8)
    P = corba([c + A(-3.0, 3.6, 5.2), c + A(-1.0, 1.6, 5.2), c + A(-2.0, -0.6, 5.2), c + A(0.6, -3.4, 5.2)], pas=7); g.posa('vi', cinta(P, 1.0 * np.sin(np.linspace(0.15, np.pi - 0.15, len(P))) + 0.12, np.array([A(0, 0, 1)] * len(P)), 0.3), '#ff5a6a', w=0.75, emet=1, ombra=0); g.glow(c + A(-1, 0, 7), 7.5, R.LL, 0.5); g.posa('tap', con(c + A(2.9, 1.8, 4.9), c + A(2.9, 1.8, 6.6), 1.3, 1.15), '#c99a68', w=0.85, res=0.09, pell=taques('#c99a68', '#94663c', 0.8, 0.2, 5))
    for i, (a, d, r) in enumerate(((200, 10.8, 0.75), (222, 11.6, 0.5), (24, 11.0, 0.6), (48, 11.8, 0.45))): p = c + A(np.cos(np.radians(a)), np.sin(np.radians(a)), 0) * d; g.posa('go%d' % i, esfera(p, r), '#ff5a6a', w=0.6, emet=1, ombra=0, res=0.07); g.glow(p, 2.2, R.LL, 0.4)
    return g

def bolet():
    """El bolet que brota on n'han caigut uns quants: gros, inflat i a punt de rebentar."""
    R = H('boletaire'); g = Figura(gir=-14, cap=12, U=34, y0=28, alt=33); T = rot((0, 0, 1), 5); c = A(0, 9.4, 0); g.posa('peu', U(con((0, -0.6, 0), c, 3.4, 2.5), ovoide((0, 0.8, 0), (4.0, 2.4, 3.8)), k=1.2), R.CARN, w=1.05, res=0.13, pell=drap('#d8d0b0', '#8d8a66', 3)); g.posa('fal', torn([(2.4, 6.4), (4.5, 5.0), (4.8, 5.4), (2.8, 7.2)], (0, 0, 0), T, ang=lambda a, r, y: 1 + 0.07 * np.sin(a * 9)), '#efe8c8', w=0.8, res=0.1)
    g.posa('lam', torn([(0, 0.4), (8.0, -0.7), (8.4, 0.1), (0, 1.4)], c, T), R.LAM, w=0.8, emet=0.35, res=0.13, pell=lambda V, N: hexa('#e8ffb0') + (hexa('#7a9a4a') - hexa('#e8ffb0')) * (0.5 + 0.5 * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 34))[:, None]); g.posa('cap', torn([(0, 0.6), (8.7, -0.9), (9.4, 0.2), (8.8, 3.0), (6.8, 6.0), (3.6, 8.0), (0, 8.6)], c, T, suau=True), R.VERM, w=1.25, brill=0.4, res=0.14, pell=taques(R.VERM, R.VERM2, 3.4, 0.22, 4, 0.2)); K = torn([(0, 0.6), (8.7, -0.9), (9.4, 0.2), (8.8, 3.0), (6.8, 6.0), (3.6, 8.0), (0, 8.6)], c, T, suau=True)
    for i, (x, y, r) in enumerate(((-4.6, 3.6, 1.7), (0.4, 5.2, 2.1), (4.6, 2.8, 1.6), (-1.4, 1.9, 1.2), (7.2, 0.9, 1.0), (-7.4, 1.0, 1.1), (3.4, 7.0, 1.0), (-3.2, 7.0, 1.2))): p, n = toca(K, c + T @ A(x, y, 0), T @ A(0, 0, -1), 60); g.posa('pic%d' % i, ovoide(p, (r, r * 0.86, 0.5), base((0, 1, 0), n)), R.PIC, w=0.7, emet=0.95, ombra=0, res=0.08); g.glow(p + n, r * 3.0, R.LL, 0.5)
    g.fanal(c + A(0, -3, 6), R.LL, 0.7, 9); g.glow(c + A(0, 2, 6), 14, R.LL, 0.28)
    for i, (x, y, r) in enumerate(((-10.4, 15.0, 0.5), (-7.0, 20.2, 0.4), (8.6, 19.0, 0.5), (11.0, 13.6, 0.38), (1.4, 21.6, 0.45))): g.posa('es%d' % i, esfera((x, y, 2), r), '#e6ffb0', w=0.45, emet=1, ombra=0, res=0.07); g.glow(A(x, y, 2), 2.4, R.LL, 0.45)
    return g

def cavall(f):
    """El cavall del Comte, que corre sol: ferro negre, brasa per dins i foc on hi hauria d'haver crin."""
    R = H('arnau'); g = Figura(gir=-24, cap=6, U=68, y0=46, alt=51); y = (0.0, 1.8)[f]; M = rot((0, 0, 1), (4, -5)[f]); q = lambda x, h, z=0.0: A(0, y, 0) + M @ (A(x, h, z) - A(0, 17, 0)) + A(0, 17, 0)
    cos = U(ovoide(q(-7.4, 17.6), (6.2, 5.6, 4.6), M), ovoide(q(5.6, 17.4), (5.8, 6.2, 4.9), M), ovoide(q(-1, 17.0), (7, 4.6, 4.2), M), k=3.0); cost = lambda V: (lambda L: st(0.55, 0.9, np.cos(L[:, 0] * 2.05 + 0.5 * np.sin(L[:, 1] * 0.5))) * st(-5.6, -4.4, L[:, 0]) * st(8.2, 6.6, L[:, 0]) * st(-3.6, -2.4, L[:, 1]) * st(4.2, 2.8, L[:, 1]))((V - A(0, 17 + y, 0)) @ M)
    b0 = taques('#3b3542', '#17131c', 3.0, 0.22, 4, 0.25); g.posa('cos', cos, R.FER, w=1.2, brill=0.35, res=0.16, emet=0.10, pell=lambda V, N: (lambda C, k: C + (hexa('#ff9a3a') * 1.25 - C) * k[:, None])(b0(V, N), cost(V))); g.glow(q(1.5, 16.6, 5), 8, R.LL, 0.55); g.fanal(q(1.5, 15, 9), R.LLB, 0.6, 10)
    co = tub([q(8.6, 20.0, 0.4), q(13.0, 25.0, 0.8), q(16.2, 29.6, 1.0)], [4.7, 3.7, 3.0], k=1.4); g.posa('coll', co, R.FER, w=1.1, brill=0.35, res=0.14, pell=taques('#3b3542', '#17131c', 2.6, 0.22, 7, 0.25))
    for i, t in enumerate((0.25, 0.55, 0.85)): p = q(8.6 + 7.6 * t, 20.0 + 9.6 * t, 0.7); a = M @ A(0.62, 0.78, 0); r = 4.75 - 1.6 * t; g.posa('ar%d' % i, torn([(r - 0.6, -0.8), (r + 0.35, -0.8), (r + 0.35, 0.8), (r - 0.6, 0.8)], p, base(a, (0, 0, 1))), R.OR if i == 1 else R.FER3, w=0.85, brill=0.5, res=0.12, pell=R.dor if i == 1 else taques(R.FER3, R.FER, 1.8, 0.2, 9))
    TT = M @ rot((0, 1, 0), 52) @ rot((1, 0, 0), -34); R.cavall(g, 'cv', q(20.0, 31.2, 2.4), TT, 0.98, False)
    # potes: [maluc, genoll, peülla], les de l'altra banda al darrere i més fosques
    pot = (((7.4, 14.2, 3.0), (14.6, 12.6, 3.6), (20.6, 7.4, 3.6)), ((8.4, 14.4, -3.0), (16.6, 14.6, -3.4), (23.4, 11.4, -3.4)), ((-8.6, 14.6, 3.0), (-14.0, 9.6, 3.6), (-21.0, 5.8, 3.6)), ((-7.4, 14.8, -3.0), (-14.6, 12.0, -3.4), (-22.6, 9.6, -3.4))) if f == 0 else (((7.4, 14.2, 3.0), (11.6, 8.6, 3.6), (6.0, 4.4, 3.6)), ((8.4, 14.4, -3.0), (15.0, 10.2, -3.4), (10.6, 5.4, -3.4)), ((-8.6, 14.6, 3.0), (-6.0, 7.6, 3.6), (-0.6, 2.6, 3.6)), ((-7.4, 14.8, -3.0), (-3.4, 8.8, -3.4), (2.6, 4.6, -3.4)))
    for i, (a, b, c) in enumerate(pot):
        a, b, c = (q(*v) for v in (a, b, c)); fosc = i % 2; col = ('#d9cbb4', '#a8967e')[fosc]; g.posa('cu%d' % i, con(a, b, 3.0, 1.7), R.FER, w=1.0, brill=0.3, res=0.13, pell=taques('#3b3542', '#17131c', 2.4, 0.22, 12 + i, 0.25)); g.posa('ge%d' % i, ovoide(b, (1.75,) * 3), R.FER3, w=0.85, brill=0.4, res=0.11); g.posa('ca%d' % i, tub([b, b + (c - b) * 0.55, c], [1.25, 0.95, 1.35], k=0.5), col, w=0.95, res=0.11, pell=taques(col, R.OS2, 1.6, 0.26, 3 + i)); d = (c - b) / np.linalg.norm(c - b); g.posa('pe%d' % i, con(c, c + d * 2.3, 1.45, 2.0), '#1c1820', w=0.95, brill=0.4, res=0.11); g.glow(c, 5, R.LL, 0.5); s_ = -1 if f == 0 else 1
        for j in range(2): e = c + d * 0.6 + A(-0.8 - 1.4 * j, 0.6 + 0.7 * j, 0.5); K = corba([e, e + A(-3.0, 1.2, 0), e + A(-6.0 - j, 0.6 + 1.6 * j, 0)], pas=6); g.posa('fp%d%d' % (i, j), tubm(K, np.linspace(1.25 - 0.3 * j, 0.1, len(K)), 8), ('#ff8a2a', '#ffd070')[j], w=0.75 - 0.75 * j, emet=1, ombra=0)
    # la crin i la cua: foc que el vent s'endú enrere
    def llengua(nom, P, r, w=0.85): K = corba(P, pas=7); [g.posa(nom + str(j), tubm(K[:int(len(K) * (1, 0.8, 0.55)[j])] + A(0, 0, r * (0, 0.55, 0.85)[j]), r * (1, 0.62, 0.32)[j] * np.sin(np.linspace(0.75, np.pi, int(len(K) * (1, 0.8, 0.55)[j]))) + 0.06, 9), FO[j], w=w if j == 0 else 0, emet=1, ombra=0) for j in range(3)]
    for i, (x, h, l, r) in enumerate(((18.0, 36.0, 9.0, 2.0), (14.6, 32.6, 10.5, 2.3), (11.8, 28.8, 10.5, 2.3), (9.0, 25.0, 9.5, 2.1))): o = 1.2 * (1 if (i + f) % 2 else -1); llengua('cr%d' % i, [q(x, h, -0.4), q(x - l * 0.45, h + 2.6 + o, -0.8), q(x - l, h + 1.0 + o, -1.2)], r)
    for i, (dy, l, r) in enumerate(((0.0, 15.0, 2.7), (3.0, 12.0, 2.1), (-3.0, 11.0, 2.0))): o = (1.6, -1.6)[f]; llengua('cu_%d' % i, [q(-12.2, 19.6, -0.4 - 0.3 * i), q(-12.2 - l * 0.45, 22.6 + dy * 0.6 + o, -0.8), q(-12.2 - l, 19.8 + dy * 1.5 - o, -1.2)], r)
    g.glow(q(12, 32, 2), 13, R.LL, 0.42); g.glow(q(-18, 20, 2), 9, R.LL, 0.4); [g.posa('gu%d' % i, esfera(q(x, h, 2), r), '#ffd070', w=0.3, emet=1, ombra=0, res=0.06) for i, (x, h, r) in enumerate(((-26, 27, 0.4), (-29, 14, 0.35), (2, 34, 0.35), (-12, 30, 0.4), (-25, 4, 0.35)))]
    return g

def fes(v): return dict(bota=bota, bolet=bolet)[v]() if v in ('bota', 'bolet') else cavall(int(v))
NOMS = {'boter_x1': 'bota', 'boletaire_x1': 'bolet', 'arnau_x1': '0', 'arnau_x2': '1'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
