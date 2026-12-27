# El Napet: un nap que algú va buidar per posar-lo a la finestra. Se'n van anar abans d'encendre'l, i ell s'ha encès sol. Camina amb l'arrel partida en
# dues i porta el ganivet amb què li van fer la cara: busca qui la hi va deixar a mitges.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    """v = 1: el salt, amb el ganivet enlaire i la boca oberta de bat a bat."""
    g = Figura(gir=-20, cap=8, **(dict(U=44, alt=46, y0=39) if v else {})); NAP, NAP2, FUL, FUL2, FE_, FU_ = '#d8c6ae', '#8a4668', '#6f8542', '#51652f', '#a9a7b0', '#6b4630'; R = np.random.default_rng(4)
    c = A(0, 15.2 + 1.2 * v, 0); T = rot((0, 0, 1), 6 - 15 * v) @ rot((1, 0, 0), 5 - 9 * v); q = lambda *p: c + T @ A(*p)
    # el cos és el cap: un nap ample, amb solcs que li fan de galtes
    perf = corba([(0.5, -7.2), (2.2, -6.6), (5.0, -5.0), (7.0, -2.2), (7.5, 0.8), (6.6, 3.8), (4.5, 5.7), (2.2, 6.3)], pas=6); perf = np.vstack([[0, -7.3], perf, [0, 6.2]]); ple = torn(perf, c, T, ang=lambda a, r, y: 1 + 0.026 * np.sin(3 * a + 1) + 0.014 * np.sin(8 * a))
    F = lambda a: T @ rot((0, 1, 0), a)
    ull = np.array([(-1.5, -0.9), (0.2, -1.2), (1.6, -0.2), (1.9, 1.5), (0.3, 0.8), (-1.3, 0.5)]) * (1.0 + 0.10 * v)   # inclinats cap al mig: està cansat i enfadat
    boca = np.array([(-3.4, 0.9), (-2.6, -0.1), (-2.1, 0.5), (-1.4, -0.9), (-0.7, -0.1), (0.0, -1.1), (0.8, -0.2), (1.5, -0.8), (2.2, 0.3), (3.4, 1.0), (2.0, 1.0), (1.2, 0.5), (0.4, 1.0), (-0.5, 0.5), (-1.4, 1.0), (-2.4, 0.9)]) if not v else np.array([(-3.0, 1.5), (-3.1, -0.4), (-2.2, 0.2), (-1.7, -1.9), (-0.8, -1.0), (0.1, -2.3), (1.0, -1.1), (1.9, -1.8), (2.4, 0.1), (3.2, -0.2), (2.9, 1.6), (1.8, 1.1), (1.0, 1.9), (0.1, 1.2), (-0.9, 1.9), (-1.9, 1.2)])
    forats = [placa(ull * 1.1, 6, c + F(20) @ A(0.2, 0.9, 6), F(20), r=0.03), placa(ull * A(-1.1, 1.1), 6, c + F(-22) @ A(-0.2, 1.1, 6), F(-22), r=0.03), placa(boca * A(0.98, 1.1), 6, q(0.1, -2.9 - 0.5 * v, 6), T, r=0.03)]; fora = treu(ple, ple.infla(-1.05), *forats)
    def pell(V, N):
        L = (V - c) @ T; d = ple(V.astype(f4)); n = 0.55 * soroll3(V * 0.7, 3) + 0.4 * soroll3(V * A(1.9, 0.5, 1.9), 5); t = st(-0.25, 0.25, (L[:, 1] - 1.7) * 0.4 + n * 0.8)[:, None]; C = hexa(NAP) * (1 - t) + hexa(NAP2) * t; b = (st(0.3, 0.6, soroll3(V * 0.42, 9)) * 0.35)[:, None]; C = C * (1 - b) + hexa('#9a8a76') * b * (1 - t) + hexa('#5f3049') * b * t; k = st(-0.12, -0.24, d)[:, None]; return C * (1 - k) + np.array([1.0, 0.70, 0.30]) * k
    g.posa('nap', fora, NAP, w=1.2, res=0.12, rev='#d96a1c', pell=pell, brill=0.14); g.posa('foc', ple.infla(-1.1), '#ffb03c', w=0, emet=1, res=0.22, pell=lambda V, N: (lambda t: np.array([1.0, 0.86, 0.46]) * (1 - t) + np.array([0.94, 0.40, 0.10]) * t)(st(0.8, 5.6, np.linalg.norm((V - q(0, -1.2, 4.8)) * A(0.9, 1.2, 1), axis=1))[:, None]))
    for y, a0, a1 in ((4.3, 34, 72), (3.4, -78, -46), (-4.1, 40, 66), (-4.6, -58, -30), (0.4, 62, 84)): r_ = float(np.interp(y, perf[:, 1], perf[:, 0])) * 1.03; g.raya([q(r_ * np.sin(np.radians(a)), y + 0.2 * np.sin(a * 0.1), r_ * np.cos(np.radians(a))) for a in np.linspace(a0, a1, 8)], 0.28, marge=0.6)
    # la cama és l'arrel, partida en dues d'una ganivetada
    def cama(n, P, r0): P = corba(P, pas=8); t = np.linspace(0, 1, len(P)); g.posa(n, tubm(P, (r0 * (1 - 0.62 * t ** 0.9) + 0.1) * (1 + 0.07 * np.sin(t * 21 + r0 * 7)), 11), NAP, w=0.95, pell=taques(NAP, '#a48f78', 1.0, 0.2, 5, 0.2)); return P
    if not v: L = ([q(-2.0, -5.6, 0.4), A(-3.6, 5.4, 1.0), A(-3.2, 2.0, 1.4), A(-4.4, 0.4, 3.6), A(-6.0, 0.3, 5.2)], [q(2.2, -5.6, 0.4), A(4.0, 6.0, -0.2), A(5.4, 2.6, -1.0), A(5.4, 0.6, 0.6), A(6.6, 0.4, 2.6)])
    else: L = ([q(-2.2, -5.6, 0.4), A(-5.4, 6.0, 1.4), A(-7.6, 3.6, 0.0), A(-9.2, 3.4, 1.8), A(-10.8, 3.8, 3.0)], [q(2.2, -5.6, 0.4), A(3.4, 6.4, 2.0), A(3.0, 2.6, 2.8), A(3.8, 0.4, 4.8), A(5.2, 0.3, 6.6)])
    for i, P in enumerate(L): P = cama('ca%d' % i, P, 2.3); [g.posa('ar%d%d' % (i, j), tubm(corba([P[k], P[k] + A(dx, -0.7, 0.9), P[k] + A(dx * 2.0, -1.0 if P[k][1] > 1.4 else -0.2, 1.5)], pas=5), np.linspace(0.4, 0.08, 11), 6), NAP, w=0.5) for j, (k, dx) in enumerate(((len(P) - 5, 1.1), (len(P) - 7, -0.9)))]
    # els braços: dues arrels primes que li surten de les galtes
    def br(n, P, r0=1.05): P = corba(P, pas=8); g.posa(n, tubm(P, np.linspace(r0, 0.72, len(P)) * (1 + 0.06 * np.sin(np.linspace(0, 17, len(P)))), 10), NAP, w=0.85, pell=taques(NAP, '#a48f78', 1.0, 0.2, 7, 0.2)); return P[-1]
    sh = q(6.4, -1.8, 1.2); m = A(11.8, 11.2, 6.0) if not v else A(11.0, 27.0, 5.4); d = A(0.30, 1, 0.22) if not v else A(-0.55, 1, 0.50); d /= np.linalg.norm(d)
    c1 = puny(g, 'ma1', m, d, m - (sh + A(3.4, -2.4 + 3 * v, 1)), NAP, 0.34, 0.92, ma=1, w=0.75); br('br1', [sh, sh + (A(2.8, -2.4, 0.8) if not v else A(3.6, 1.6, 0.8)), c1])
    B = base(d.copy(), (-0.45, 0.1, 1)); w3 = lambda x, y, z=0: m + B @ A(x, y, z)   # el ganivet: mànec de fusta, dos reblons i la fulla gastada d'esmolar
    g.posa('manec', cares(con(w3(0, -2.6), w3(0, 1.9), 0.62, 0.52), 0.6, 0.1, 3), FU_, w=0.75, res=0.1); g.posa('fulla', placa([(-0.75, 1.8), (0.7, 1.8), (0.85, 4.0), (0.62, 7.2), (-0.3, 9.6), (-0.75, 9.0)], 0.16, m, B, r=0.03, bisell=0.1), FE_, w=0.8, res=0.09, brill=0.7, pell=taques('#bab8c0', '#7c7a86', 1.6, 0.2, 3, 0.14)); g.raya([w3(-0.45, 2.2, 0.2), w3(-0.45, 8.2, 0.2)], 0.24, marge=0.5); [reblo(g, 'rb%d' % i, w3(0, y, 0.6), B[:, 2], '#c9a35a', 0.2, 0.3) for i, y in enumerate((-0.6, 0.9))]
    s2 = q(-6.4, -1.6, 1.4)
    if not v: h = A(-9.0, 8.0, 6.0); br('br2', [s2, s2 + A(-3.0, -2.6, 0.6), h]); ma(g, 'mà2', h, A(-0.1, -1, 0.5), A(-0.7, 0.1, 0.7), NAP, k=0.8, corb=0.5, sep=12, polze=1, w=0.65)
    else: h = A(-12.6, 18.6, 5.6); br('br2', [s2, s2 + A(-3.4, 0.4, 1.0), h]); ma(g, 'mà2', h, A(-0.7, 0.7, 0.4), A(-0.2, 0.0, 1), NAP, k=0.9, corb=0.1, sep=20, polze=1, w=0.65)
    # la tapa: el tall de dalt li fa de barret, amb les fulles encara verdes
    O = q(0.5, 6.0 + 1.2 * v, -0.2); Tt = T @ rot((0, 0, 1), -9 - 8 * v) @ rot((1, 0, 0), -4); tq = lambda *p: O + Tt @ A(*p); g.posa('tapa', cares(rugos(torn([(0, -0.6), (4.7, -0.6), (4.9, 0.1), (3.5, 1.7), (1.4, 2.5), (0, 2.6)], O, Tt, ang=lambda a, r, y: 1 + 0.05 * np.sin(5 * a)), 0.07, 1.0, 4), 1.4, 0.08, 5), NAP2, w=1.0, res=0.12, pell=lambda V, N: (lambda y: hexa('#d9c8b4') + (hexa('#96506e') - hexa('#d9c8b4')) * st(-0.35, 0.05, y)[:, None])((V - O) @ Tt[:, 1]))
    if v: g.glow(q(0, 6.6, 1.5), 5.0, '#ffb45a', 0.6)
    for i, (a, l, h_, w_, col) in enumerate(((-150, 2.6, 5.6, 1.5, FUL2), (140, 3.2, 5.0, 1.5, FUL2), (-82, 5.0, 4.4, 1.6, FUL), (74, 5.2, 4.0, 1.6, '#83964a'), (-20, 2.6, 6.0, 1.5, '#83964a'), (32, 3.4, 4.6, 1.3, FUL))):
        r = np.radians(a); D = A(np.sin(r), 0, np.cos(r)); sd = A(np.cos(r), 0, -np.sin(r)); k = 1 + 0.18 * v; fulla(g, 'fu%d' % i, [tq(*(D * 0.4 + A(0, 2.0, 0))), tq(*(D * l * 0.3 + A(0, 2.2 + h_ * 0.62 * k, 0))), tq(*(D * l * 0.7 + A(0, 2.2 + h_ * 0.9 * k, 0))), tq(*(D * l + A(0, 2.2 + h_ * 0.55 * k, 0)))], w_, col, Tt @ sd, rev='#465428', plec=0.3, w=0.7)
    g.fanal(q(0, -1.0, 9.0), '#ff9a3a', 0.7, 6.5); g.glow(q(0, -0.6, 7), 9.0, '#ff8a2c', 0.42 + 0.12 * v); g.glow(q(0, -1.4, 7), 4.4, '#ffc46a', 0.3); return g

NOMS = {'napet': 0, 'napet_a': 1}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
