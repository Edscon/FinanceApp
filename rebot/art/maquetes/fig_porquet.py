# El Porquet: es va escapar de la rostidora. S'ha quedat l'ast per llança, l'olla per casc, i encara porta el cordill del rostit. No perdona.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    """v = 1: ha topat amb la paret i l'olla li ha tapat els ulls."""
    g = Figura(gir=-26, cap=8); PELL, PELL2, PEU, FE, FE2, CORD = '#ad7a69', '#c79c84', '#4b3b3a', '#58545a', '#6f6a6b', '#b79a6c'
    # --- cos lligat com un rostit: tres botifarres i el cordill als plecs
    cos = U(ovoide((0, 5.6, 0), (7.3, 3.9, 6.8)), ovoide((0, 9.9, 0.1), (8.3, 4.0, 7.6)), ovoide((0, 14.4, 0.2), (7.4, 4.6, 6.8)), k=1.0); mor = con((0, 13.0, 6.0), (0, 12.7, 8.8), 2.5, 2.2)
    def pell(V, N):
        n = soroll3(V * 0.7, 3) * 0.8; t = st(6.2, 4.8, np.hypot(V[:, 0] * 0.95, (V[:, 1] - 7.2) * 0.9) + n)[:, None] * (V[:, 2:] > 2); C = hexa(PELL) * (1 - t) + hexa(PELL2) * t
        L = V @ rot((0, 0, 1), 32).T; k = (st(0.24, 0.12, np.abs(((L[:, 1] - 0.4) / 2.0) % 1 - 0.5) * 2) * (V[:, 0] < -2.2) * st(0.1, 0.35, soroll3(V * 0.45, 9) + 0.42) * (V[:, 1] < 13.2))[:, None]; return C * (1 - 0.72 * k) + hexa('#4a2a26') * 0.72 * k
    g.posa('cos', rugos(cos, 0.06, 1.8, 2), PELL, w=1.15, res=0.17, pell=pell)
    for y, r, rz in ((7.75, 7.75, 7.1), (12.05, 7.75, 7.1)): corda(g, 'cord%d' % y, np.array([A((r + 0.05) * np.sin(t), y + 0.2 * np.sin(t * 2 + y), (rz + 0.05) * np.cos(t)) for t in np.linspace(-np.pi, np.pi, 90)]), 0.42, CORD, w=0.45)
    p = A(-3.0, 7.7, 6.7); corda(g, 'tall', corba([p, p + A(-0.5, -1.4, 0.9), p + A(0.1, -3.0, 0.9), p + A(-0.4, -4.2, 1.1)], pas=8), 0.38, CORD, w=0.45)
    for i in range(3): g.posa('fl%d' % i, tub([p + A(-0.4, -4.1, 1.1), p + A(-0.9 + 0.5 * i, -5.0, 1.2)], [0.2, 0.07]), CORD, w=0.35, res=0.07)
    g.posa('cua', tubm(np.array([A(-6.6 - 0.32 * t, 7.4 + 0.12 * t + 0.95 * np.sin(t * 1.5), -4.4 + 0.95 * np.cos(t * 1.5)) for t in np.linspace(0, 8.5, 50)]), np.linspace(0.55, 0.22, 50), 9), PELL, w=0.7)
    # --- potes
    for s, a, z in ((-1, -22, 0.4), (1, 24, 2.2)):
        x = 3.7 * s; Q = rot((0, 1, 0), a); g.posa('cama%d' % s, con((x, 1.8, z), (3.4 * s, 4.4, 0.4), 1.75, 2.4), PELL, w=0.95); 
        for k in (-1, 1): g.posa('peu%d%d' % (s, k), comu(ovoide(A(x, 0.9, z + 0.6) + Q @ A(0.72 * k, 0, 0.4), (0.95, 1.35, 1.75), Q @ rot((0, 1, 0), 8 * k)), pla((0, 0.06, 0), (0, -1, 0)), 0.12), PEU, w=0.8, res=0.12)
    # --- cara enfadada
    c = A(0.1, 14.2, 0.2); g.posa('morro', comu(mor, pla((0, 0, 9.4), (0, 0.06, 1)), 0.5), '#bd8571', w=1.0, res=0.12)
    for s in (-1, 1): g.posa('nar%d' % s, ovoide((0.85 * s, 12.8, 9.35), (0.42, 0.72, 0.35), rot((0, 0, 1), -10 * s)), '#3a1f20', w=0, pla=1, res=0.07)
    cap = U(cos, mor, k=0.6)
    for s in (-1, 1):
        if v: g.posa('ullal%d' % s, tubm(corba([A(1.9 * s, 10.75, 7.4), A(2.5 * s, 11.1, 8.0), A(2.65 * s, 12.2, 8.2)], pas=7), np.interp(np.linspace(0, 1, 15), [0, 0.5, 1], [0.6, 0.48, 0.07]), 9), '#e3d5b8', w=0.65); continue
        u, n = toca(cap, (2.75 * s, 14.75, 0), (0, 0, -1)); B = base((0, 1, 0), n + A(0, 0, 0.6)); g.posa('ull%d' % s, ovoide(u - n * 0.1, (0.92, 0.8, 0.42), B), '#efe6d8', w=0.55, res=0.07, omb=0.3); g.posa('nin%d' % s, ovoide(u + B @ A(-0.22 * s + 0.12, -0.08, 0.3), (0.3, 0.42, 0.14), B), '#17100f', w=0, res=0.05, pla=1, omb=0)
        g.posa('cella%d' % s, comu(ovoide(u - n * 0.1, (1.25, 1.12, 0.78), B), pla(u + B @ A(0, 0.12, 0), B @ rot((0, 0, 1), 27 * s) @ A(0, -1, 0))), '#8d5c4d', w=1.1, res=0.09)
        g.posa('ullal%d' % s, tubm(corba([A(1.9 * s, 10.75, 7.4), A(2.5 * s, 11.1, 8.0), A(2.65 * s, 12.2, 8.2)], pas=7), np.interp(np.linspace(0, 1, 15), [0, 0.5, 1], [0.6, 0.48, 0.07]), 9), '#e3d5b8', w=0.65)
    if v:   # la boca oberta i la llengua fora
        bq, bn = toca(cap, (0.1, 10.2, 0), (0, 0, -1)); Bb = base((0, 1, 0), bn); g.posa('boca', ovoide(bq - bn * 0.25, (2.3, 1.25, 0.55), Bb), '#2c1214', w=0.6, pla=1, res=0.09); L = corba([bq + Bb @ A(0.5, -0.1, 0.2), bq + Bb @ A(0.9, -1.2, 1.0), bq + Bb @ A(1.2, -2.8, 0.7), bq + Bb @ A(1.1, -3.8, 0.3)], pas=7); g.posa('llen', cinta(L, 1.5, A(1, 0.1, 0.1), 0.5), '#c4575c', w=0.6)
    else:
        for s in (-1, 1): g.raya([toca(cap, (x * s, y, 0), (0, 0, -1))[0] + A(0, 0, 0.15) for x, y in ((1.35, 15.15), (2.4, 15.75), (3.7, 16.5))], 0.75, marge=1.6)
        g.raya([(-2.7, 11.0, 7.0), (-1.5, 10.55, 8.0), (0, 10.75, 8.6), (1.5, 10.55, 8.0), (2.7, 11.0, 7.0)], 0.5, marge=1.0); g.raya([(-0.9, 9.95, 7.8), (0, 9.8, 7.9), (0.9, 9.95, 7.8)], 0.26, marge=0.8)
    for y in () if v else (0.15, 0.7): g.raya([(-0.9, 15.0 + y * 0.8, 6.95), (0, 14.7 + y * 0.8, 7.3), (0.9, 15.0 + y * 0.8, 6.95)], 0.24, marge=0.9)
    # --- l'olla de tres peus, del revés
    O = A(0.0, 15.9, -0.1) if not v else A(0.5, 13.7, 0.9); T = rot((1, 0, 0), -6) @ rot((0, 0, 1), 7) if not v else rot((1, 0, 0), 9) @ rot((0, 0, 1), -13); q = lambda *v: O + T @ A(*v); olla = torn([(7.0, 0.0), (7.9, -0.15), (8.15, 0.35), (7.9, 0.85), (7.35, 0.95), (7.5, 2.4), (7.0, 4.4), (5.6, 6.2), (3.2, 7.3), (0, 7.7), (0, 7.1), (3.0, 6.6), (5.0, 5.6), (6.4, 4.0), (6.9, 2.0)], O, T)
    g.posa('olla', rugos(olla, 0.09, 1.7, 5), FE, w=1.2, brill=0.28, res=0.15, rev='#1a171c', pell=taques('#58545a', '#6e4c40', 2.0, 0.34, 7, 0.06)); g.posa('fil', torn([(7.0, 2.6), (7.75, 2.65), (7.75, 3.15), (6.9, 3.2)], O, T), FE2, w=0.5, brill=0.3, res=0.14)
    for i, a in enumerate((20, 140, 262)): r = np.radians(a); d = A(np.sin(r), 0, np.cos(r)); g.posa('potao%d' % i, tubm(corba([q(*(d * 3.9 + A(0, 6.4, 0))), q(*(d * 4.7 + A(0, 8.0, 0))), q(*(d * 5.0 + A(0, 9.8, 0)))], pas=7), np.interp(np.linspace(0, 1, 15), [0, 0.6, 1], [1.05, 0.7, 0.75]), 10), FE, w=0.9, brill=0.25)
    for s in (-1, 1): g.posa('nansa%d' % s, tubm(corba([q(7.3 * s, 2.2, -1.5), q(9.3 * s, 2.6, -1.5), q(9.5 * s, 2.6, 1.2), q(7.3 * s, 2.2, 1.4)], pas=8), 0.42, 10), FE2, w=0.8, brill=0.3)
    for s in (-1, 1):
        B = T @ euler(18, 0, -(58 if s > 0 else 66) * s) if not v else rot((0, 0, 1), -13) @ euler(18, 0, -(98 if s > 0 else 104) * s); o = A(6.7 * s, 15.6, 2.2) if not v else A(7.6 * s, 13.2 - 1.7 * s, 2.4); fo = np.array([(-1.6, 0), (1.6, 0), (2.0, 2.2), (1.1, 4.0), (0.2, 5.6), (-1.2, 3.8), (-2.0, 1.9)]); g.posa('ore%d' % s, treu(placa(fo, 0.5, o, B, r=0.2, suau=True), placa(fo * 0.62 + A(0, 0.7), 0.5, o + B @ A(0, 0, 0.62), B, r=0.1, suau=True)), PELL, w=0.95, res=0.12)
    # --- l'ast: llança amb la maneta de fer-lo girar i la guarnició encara clavada
    d = A(0.33, 0.94, -0.04); d /= np.linalg.norm(d); m = A(8.6, 10.4, 7.8); g.posa('ast', con(m - d * 9.8, m + d * 19.0, 0.42, 0.40), FE2, w=0.8, brill=0.35, res=0.11); tp = m + d * 19.0; g.posa('ptast', con(tp - d * 0.2, tp + d * 3.0, 0.42, 0.04), '#ff9a3e', w=0.6, res=0.08, pell=lambda V, N: (lambda t: hexa('#6f6a6b') * (1 - t) + np.array([1.0, 0.50, 0.16]) * t)(st(-0.2, 1.6, (V - tp) @ d)[:, None]), emet=0.75)
    e = m - d * 9.8; n = A(0.94, -0.33, 0.12); n /= np.linalg.norm(n); g.posa('man_', tub([e, e - n * 2.4, e - n * 2.4 + d * 2.6], [0.42, 0.42, 0.42], k=0.2), FE2, w=0.75, brill=0.35, res=0.11); g.posa('agafa', con(e - n * 2.4 + d * 0.9, e - n * 2.4 + d * 3.0, 0.72, 0.66), '#7a5238', w=0.7, res=0.12)
    a = m + d * 14.2; B = base(d, (0, 0, 1)); g.posa('poma', torn([(0, -1.7), (0.9, -2.0), (2.0, -1.4), (2.45, 0.1), (2.1, 1.5), (1.1, 2.0), (0.35, 1.5), (0, 1.3)], a, B, suau=False), '#a63a32', w=0.95, brill=0.4, res=0.12, pell=lambda V, N: (lambda t: hexa('#a63a32') * (1 - t) + hexa('#c08a3c') * t)(st(0.1, 0.5, soroll3(V * 0.6, 4) + ((V - a) @ B[:, 0]) * 0.18)[:, None])); fulla(g, 'fpoma', [a + d * 1.4 + A(0.1, 0, 0.3), a + d * 2.4 + A(-0.9, 0.4, 0.8), a + d * 2.4 + A(-2.3, 0.1, 1.0)], 0.75, '#66733a', A(0.2, 0.9, 0.3), w=0.6)
    a = m + d * 9.8; g.posa('ceba', torn([(0, -1.5), (0.5, -1.6), (1.5, -1.0), (1.85, 0.1), (1.3, 1.1), (0.5, 1.8), (0.3, 2.3), (0, 2.3)], a, B), '#cbb391', w=0.85, brill=0.3, res=0.11)
    for x in (-0.9, -0.2, 0.6): g.raya([a + B @ A(x * k_, y, 1.75 * k_ if abs(x) < 0.5 else 1.5 * k_) for y, k_ in ((-1.3, 0.6), (-0.5, 0.98), (0.3, 1.0), (1.0, 0.78), (1.7, 0.35))], 0.22, marge=0.9)
    # potes de davant: dues peülles que s'enganxen de debò a l'ast
    m2 = m - d * 5.4; sh, co = A(6.8, 12.0, 2.4), A(9.2, 8.6, 3.2); c1 = puny(g, 'ma1', m, d, m - A(9.0, 9.6, 3.2), PEU, 0.42, 1.25, dits=2, ma=-1, w=0.85); g.posa('br1', tub([sh, co, c1], [2.3, 2.1, 1.5], k=0.7), PELL, w=1.0)
    sh, co = A(-6.8, 11.4, 2.8), A(-5.8, 6.7, 6.4); c2 = puny(g, 'ma2', m2, d, m2 - A(-2.6, 5.4, 6.8), PEU, 0.42, 1.25, dits=2, ma=1, w=0.85); g.posa('br2', tub([sh, co, c2], [2.3, 2.1, 1.5], k=0.7), PELL, w=1.0)
    g.fanal(tp + d * 1.8 + A(0, -0.4, 1.4), '#ff7a24', 0.8, 4.2); g.glow(tp + d * 1.8, 5.0, '#ff6a1c', 0.45); g.glow(tp + d * 1.9, 2.2, '#ffc070', 0.45)
    return g

NOMS = {'porquet': 0, 'porquet_cec': 1}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
