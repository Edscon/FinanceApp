# Les peces dels caps finals: el que els acompanya quan entren, i el que llancen a la segona meitat del combat.
import sys
from fig_camp import *

BRO, FE, OS_, FOSC, COR = '#8f7a48', '#57525a', '#ddd0b4', '#150d10', '#b39a68'
PET, PET2, PETR, LLAV = '#8a2145', '#5c1231', '#b0405f', '#d56a6c'

def batall(v=0):
    """El batall de la Campana: un crani amb un cèrcol de ferro, la boca oberta i el foc de dins que li surt pels ulls. La cadena s'hi agafa per dalt."""
    g = cosa(38, 34, gir=-10, cap=10); c = A(0, 15.0, 0); T = rot((0, 1, 0), 16) @ rot((1, 0, 0), -10) @ rot((0, 0, 1), -9); K_ = 2.1; q = lambda x, y, z=0.0: c + T @ (A(x, y, z) * K_)
    s, _ = crani(g, 'cr', c, T, K_, OS_, ull='#ff4a24', fons='#3a0c08', dents=6, w=1.2, em=0.0)
    # la barra, ben oberta
    m = U(*[con(q(3.1 * s_, -2.0, 0.2), q(2.8 * s_, -6.4, 0.6), 0.75 * K_, 0.85 * K_) for s_ in (-1, 1)], *[con(q(2.8 * s_, -6.4, 0.6), q(0.9 * s_, -7.9, 2.4), 0.85 * K_, 0.9 * K_) for s_ in (-1, 1)], con(q(-0.9, -7.9, 2.4), q(0.9, -7.9, 2.4), 0.9 * K_, 0.9 * K_), k=0.5 * K_)
    g.posa('ba', rugos(m, 0.12, 2.6, 5), OS_, w=1.1, res=0.17, pell=taques(OS_, '#a4917a', 4.0, 0.3, 4, 0.1))
    for i in range(5): x = (i - 2) * 0.68; g.posa('de%d' % i, caixa(q(x, -6.7, 2.95 - 0.16 * x * x), A(0.32, 0.6, 0.3) * K_, 0.12 * K_, T @ rot((0, 1, 0), 9 * x)), OS_, w=0.7, res=0.12)
    g.posa('go', ovoide(q(0, -4.6, 0.8), A(2.3, 2.4, 1.6) * K_, T), '#ff6a2a', w=0, emet=1, res=0.2, pell=lambda V, N: hexa('#ffd27a') + (hexa('#c9281a') - hexa('#ffd27a')) * st(0.5, 4.4, np.linalg.norm((V - q(0, -4.6, 1.6)) * A(1, 0.9, 0.4), axis=1))[:, None])
    # el cèrcol de ferro i l'anella d'on penja
    H = torn([(0, 1.1), (5.6, 1.1), (5.6, 2.3), (0, 2.3)], q(0, 1.2, -0.8), T @ np.diag([1.0, 1.0, 1.03])); g.posa('ce', treu(comu(ovoide(q(0, 1.2, -0.8), A(4.86, 4.56, 5.06) * K_, T), torn([(0, 2.2), (12, 2.2), (12, 5.0), (0, 5.0)], q(0, 1.2, -0.8), T)), ovoide(q(0, 1.2, -0.8), A(4.5, 4.2, 4.7) * K_, T)), FE, w=0.95, brill=0.4, res=0.16, pell=taques(FE, '#3d3942', 1.8, 0.14, 4, 0.14))
    for a in (-60, -25, 10, 45): a = np.radians(a); n = T @ A(np.sin(a), 0.32, np.cos(a)); n = n / np.linalg.norm(n); p = c + T @ (A(4.55 * np.sin(a), 2.98, 4.75 * np.cos(a) - 0.8) * K_); reblo(g, g.nom('re'), p, n, '#8a858c', 0.62)
    e = q(0, 5.6, -0.8); g.posa('ca', torn([(0, -1.4), (3.0, -1.4), (2.4, 0.5), (0, 1.0)], e, T), FE, w=0.9, brill=0.4, res=0.14, pell=taques(FE, '#3d3942', 1.8, 0.14, 4, 0.14))
    a = np.linspace(0, 2 * np.pi, 21); g.posa('an', tubm(np.array([e + T @ A(2.1 * np.cos(t), 2.3 + 2.3 * np.sin(t), 0) for t in a]), 0.66, 9), '#6d6870', w=0.85, brill=0.45, res=0.12)
    g.raya([davant_(s, c, T, K_, x, y) for x, y in ((2.6, 3.0), (1.7, 2.2), (2.2, 1.6), (1.4, 0.9))], 0.5, marge=1.6)
    for s_ in (-1, 1): g.glow(q(1.65 * s_, -0.1, 4.4), 6.5, '#ff4a24', 0.5)
    g.glow(q(0, -5, 4), 11, '#ff5a24', 0.42); return g
def davant_(s, c, T, k, x, y): return toca(s, c + T @ (A(x, y, 9) * k), T @ A(0, 0, -1))[0]

def baula():
    """Un tram de cadena, de dalt a baix: dues baules de cara i una de cantell. Es repeteix."""
    g = cosa(20, 16, gir=0, cap=0); a = np.linspace(0, 2 * np.pi, 25); f = lambda t, rx, ry, y, R: A(0, y, 0) + R @ A(rx * np.sign(np.cos(t)) * abs(np.cos(t)) ** 0.7, ry * np.sign(np.sin(t)) * abs(np.sin(t)) ** 0.7, 0)
    for i, (y, R) in enumerate(((3.6, rot((0, 1, 0), 8)), (8.4, rot((0, 1, 0), 80)), (13.2, rot((0, 1, 0), 8)))): g.posa('b%d' % i, tubm(np.array([f(t, 2.3, 3.5, y, R) for t in a]), 0.78, 9), '#77727b', w=0.8, brill=0.45, res=0.1, pell=taques('#77727b', '#4b4650', 1.6, 0.16, i + 3, 0.16))
    return g

def petal(v=0):
    """Un pètal de la Flor, molsut i rosegat de la vora: de cara (0) o de cantell (1)."""
    g = cosa(24, 20, gir=0, cap=0); T = rot((0, 1, 0), (18, 74)[v]) @ rot((1, 0, 0), (-12, 10)[v]) @ rot((0, 0, 1), (8, -14)[v]); amp = lambda t: np.interp(t, [0, 0.1, 0.3, 0.6, 0.82, 0.95, 1], [1.0, 1.5, 4.2, 6.6, 6.0, 3.0, 0.4]); R = np.random.default_rng(3)
    def K2(u, t): a = amp(t) * (1 + 0.07 * np.sin(17 * t + 5 * np.sign(u)) * abs(u) ** 3); return A(0, 10, 0) + T @ A(a * u, 18.0 * (t - 0.5), 3.4 * (1 - u * u) - 4.2 * (t - 0.45) ** 2 * 2.2 + 0.5 * np.sin(9 * t + 3 * u) * abs(u))
    G = np.array([[K2(u, t) for t in np.linspace(0, 1, 40)] for u in np.linspace(1, -1, 25)])
    g.posa('pe', graella(fina(G, 2)), PET, rev=PETR, w=1.1, pell=lambda V, N: (lambda y: hexa(PET) + (hexa(LLAV) - hexa(PET)) * st(0.62, 0.02, y)[:, None] * 0.9 + (hexa(PET2) - hexa(PET)) * st(0.6, 1.0, y)[:, None] * 0.7)(((V - A(0, 10, 0)) @ T)[:, 1] / 18 + 0.5 + 0.10 * soroll3(V * A(0.8, 0.3, 0.8), 5)))
    [g.raya([K2(u * (0.25 + 0.75 * t), t) + T @ A(0, 0, 0.12) for t in np.linspace(0.08, 0.9 - 0.1 * abs(u), 22)], 0.36 if u else 0.5, marge=0.9) for u in (-0.62, -0.3, 0.0, 0.34, 0.66)]; return g

def clot():
    """El forat que fa la Campana en caure: les lloses s'aixequen tot al voltant, i al mig no se'n veu el fons."""
    g = cosa(64, 34, gir=0, cap=46); R = np.random.default_rng(11)
    g.posa('fo', torn([(0, -0.6), (15.5, -0.6), (16.2, 0.12), (0, 0.12)], (0, 0, 0), ang=lambda t, r, y: 1 + 0.07 * np.sin(5 * t + 1) + 0.05 * np.sin(11 * t)), FOSC, w=0, pla=1, res=0.3)
    for ring, (r0, r1, n, h, inc) in enumerate(((13.5, 19.5, 11, 4.4, 40), (19.6, 25.0, 15, 2.4, 20))):
        for i in range(n):
            a0 = 2 * np.pi * (i + 0.5 * ring + R.uniform(-0.12, 0.12)) / n; a1 = 2 * np.pi * (i + 1 + 0.5 * ring + R.uniform(-0.12, 0.02)) / n - 0.05; k = R.uniform(0.7, 1.12); am = (a0 + a1) / 2; ex = R.uniform(-1.4, 1.8); e = A(np.cos(am), 0, np.sin(am)); B = rot((0, 1, 0), -np.degrees(am)) @ rot((0, 0, 1), inc * k)
            P = [(r0 - (r0 + r1) / 2, -r0 * np.sin((a1 - a0) / 2)), (r1 + ex - (r0 + r1) / 2, -r1 * np.sin((a1 - a0) / 2) * R.uniform(0.7, 1)), (r1 + ex * 0.3 - (r0 + r1) / 2, r1 * np.sin((a1 - a0) / 2) * R.uniform(0.7, 1)), (r0 - (r0 + r1) / 2, r0 * np.sin((a1 - a0) / 2))]
            g.posa(g.nom('ll'), rugos(placa(np.array(P), 0.85, e * (r0 + r1) / 2 + A(0, h * k * 0.34, 0), B @ A_XZ, r=0.14), 0.10, 1.2, i), PED, w=0.85, res=0.17, pell=pedra(s=3 + i + 11 * ring))
    pedres(g, [(-23, 9, 1.7), (24, 7, 1.4), (17, 15, 1.1), (-15, 14, 1.2), (27, -4, 1.0), (-27, -3, 1.3)]); return g
A_XZ = np.array([[1.0, 0, 0], [0, 0, 1.0], [0, -1.0, 0]]).T   # del pla del dibuix (x, y) al terra (x, z)

def corda_cap(v=0):
    """La corda del campanar. 0, un tram que es repeteix; 1, l'extrem, rebentat."""
    g = cosa(16, 44, gir=0, cap=0); P = corba([A(0, 0 if v == 0 else 12, 0), A(0.0, 22, 0), A(0, 40, 0)], pas=10) if v == 0 else corba([A(0.4, 9, 0), A(-0.5, 22, 0), A(0, 40, 0)], pas=10); corda(g, 'co', P, 1.7, COR, volta=3.0, w=0.95)
    if v:
        for i, (x, l) in enumerate(((-3.4, 6.5), (-1.6, 9.0), (0.2, 7.4), (1.9, 9.4), (3.8, 6.0))): dit(g, 'fi%d' % i, [A(0.35 * (i - 2), 10.5, 0.4), A(0.55 * x, 9.6 - l * 0.45, 0.8), A(x, 9.2 - l, 0.6)], 0.66, 0.22, COR, w=0.75)
    return g

NOMS = {'batall': 'batall', 'baula': 'baula', 'petal_a': 'petal_a', 'petal_b': 'petal_b', 'clot': 'clot', 'corda_cap': 'corda_cap', 'corda_cap_fi': 'corda_cap_fi'}
FA = dict(batall=batall, baula=baula, petal_a=lambda: petal(0), petal_b=lambda: petal(1), clot=clot, corda_cap=lambda: corda_cap(0), corda_cap_fi=lambda: corda_cap(1))
def fes(v): return FA[v]()
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
