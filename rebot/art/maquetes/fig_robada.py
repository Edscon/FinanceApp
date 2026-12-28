# Les llums que l'Apagallums ha robat i tira: un caliu negre, partit, amb la flama roja estirada cap enrere. Penja del mig del caliu, i la cua va cap amunt: el joc
# la gira perquè la cua quedi darrere. Dos dibuixos, perquè la flama es mogui. Vermella, que no es confongui amb la claror daurada dels fanals encesos.
from fig_atacs import *

ROIG = '#ff3b2a'

def robada(s=0):
    g = full(66, 48, gir=0, cap=0, px=20); R = np.eye(3); c = A(0, 0, 0)
    def cua(n, W, L, col, z, w=0, k=1):
        R_ = np.random.default_rng(k + 10 * s); P = [(-W * 0.74, -W * 0.5), (-W, W * 0.35)]; D = [(-0.96, 0.50), (-0.56, 0.40), (-0.42, 0.78), (-0.08, 0.56), (0.10, 1.0), (0.30, 0.52), (0.58, 0.68), (0.54, 0.36), (0.96, 0.46)]
        for x, l in D: P.append((W * (-x if s else x) * (1.04 if l > 0.45 else 0.8) + R_.uniform(-0.05, 0.05) * W, L * l * R_.uniform(0.92, 1.06)))
        if s: P[2:] = P[2:][::-1]
        P += [(W, W * 0.35), (W * 0.74, -W * 0.5), (0, -W * 0.94)]; g.posa(n, placa(np.array(P)[::-1], 0.3, c + A(0, 0, z), R, r=0.05, suau=False), col, w=w, emet=1, res=0.2, ombra=0)
    cua('q0', 11.4, 36.0, '#8e0f1f', -9.0, 1.9, 1); cua('q1', 9.2, 28.5, '#f0301f', -8.4, 0, 2); cua('q2', 6.8, 20.5, '#ff8a3c', -7.8, 0, 3); cua('q3', 4.4, 13.0, '#ffe9b4', -7.2, 0, 4)
    ro = cares(rugos(ovoide(c, (8.0, 7.6, 7.2)), 0.30, 2.2, 6), 2.1, 0.80, 8); g.posa('ro', ro, '#3a2630', w=1.5, res=0.16, pell=taques('#55343c', '#241620', 2.4, 0.2, 4)); f = lambda x, y: cara(ro, x, y)
    for i, (L, r) in enumerate((([(-6.2, 1.6), (-3.6, 2.6), (-1.4, 0.6), (1.6, 1.8), (3.6, 0.2), (6.0, 1.0)], 1.0), ([(-1.4, 0.6), (-2.2, -2.2), (-0.2, -3.8), (-0.8, -5.6)], 0.85), ([(-3.6, 2.6), (-3.0, 4.6), (-1.6, 5.8)], 0.75), ([(1.6, 1.8), (2.8, 4.0), (2.2, 5.6)], 0.7), ([(3.6, 0.2), (3.0, -2.6), (4.4, -4.2)], 0.7))):
        P = np.array([(lambda p, n: p - n * 0.15)(*f(x, y)) for a_, b_ in zip(L[:-1], L[1:]) for x, y in np.linspace(a_, b_, 5, endpoint=False)] + [f(*L[-1])[0]]); t_ = np.linspace(0, 1, len(P)); g.posa('e%d' % i, tubm(P, r * np.interp(t_, [0, 0.12, 0.85, 1], [0.4 if i == 0 else 1, 1, 0.8, 0.1]), 8), '#ffd27a', w=0.6, emet=1, ombra=0); [g.glow(P[j] + A(0, 0, 1), 3.2, ROIG, 0.34) for j in range(2, len(P), 6)]
    g.fanal((-4, 10, 8), ROIG, 1.3, 13); g.fanal((0, 0, 14), '#ff6a3a', 0.35, 10); g.glow((0, 5, 2), 17, ROIG, 0.36); return g

FA = dict(robada=lambda: robada(0), robada2=lambda: robada(1))
def fes(v): return FA[v]()
NOMS = {'at_robada': 'robada', 'at_robada2': 'robada2'}
