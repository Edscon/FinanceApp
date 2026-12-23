# La casera: no es refia de ningú i porta la casa posada de barret. El gat vigila des de la finestra.
from peces import *
from mira import Figura

def fes(v=0):
    g = Figura(gir=-24, cap=9); TEU, TEU2, PAR, FUS, ROBA, XAL, PELL, CAB = '#4c5560', '#3e4650', '#b5a184', '#5c4133', '#4a3c4f', '#7a3f3a', '#b58d74', '#9a958f'
    # --- roba: vella geperuda
    cos = U(ovoide((0, 6.5, 0), (4.4, 6.4, 4.0)), ovoide((0, 11.0, 0.8), (4.6, 3.8, 4.2)), k=2.0)
    G = vestit(cos, 11.4, 0.5, (4.5, 4.2), (7.6, 6.8), (0, 0.5), (-0.6, 0.0), 0.75, 9, vent=(-3, 0, 0), s=4); g.posa('roba', graella(esparraca(fina(G, 4, True), 0.12, 13, 3, True), True), ROBA, rev='#231c28', w=1.0, plec=0.4)
    G = vestit(cos.infla(0.5), 14.4, 7.2, (2.6, 2.4), (7.4, 6.6), (0, 1.0), (0, 0.6), 0.6, 8, nv=18, vent=(-3, 0, 0), s=9, passos=160); g.posa('xal', graella(esparraca(fina(G, 4, True), 0.3, 12, 7, True), True), XAL, rev='#3a1d20', w=0.95, plec=0.4)
    # cap: mig amagat sota l'ala
    c = A(0.2, 14.9, 3.2); T = rot((1, 0, 0), 8); q = lambda *v: c + T @ A(*v)
    cara = U(ovoide(c, (3.0, 3.3, 2.9)), con(q(0, -0.1, 2.2), q(0.1, -1.7, 6.4), 0.95, 0.5), ovoide(q(0, -2.8, 1.9), (1.15, 1.0, 1.15)), ovoide(q(-1.6, -0.9, 1.9), (1.1, 0.9, 0.9)), ovoide(q(1.6, -0.9, 1.9), (1.1, 0.9, 0.9)), k=0.8); g.posa('cara', cara, PELL, w=0.95, res=0.13, omb=0.45)
    g.posa('berruga', esfera(q(0.45, -0.9, 5.2), 0.3), '#8a5a4c', w=0.45, res=0.07)
    for s in (-1, 1): g.posa('ull%d' % s, ovoide(q(1.25 * s, 0.35, 2.55), (0.66, 0.36, 0.34), T @ rot((0, 0, 1), -14 * s)), '#f0c860', w=0.5, emet=1, res=0.06); g.posa('parp%d' % s, comu(ovoide(q(1.25 * s, 0.38, 2.5), (0.86, 0.62, 0.5), T @ rot((0, 0, 1), -14 * s)), pla(q(1.25 * s, 0.42, 2.5), T @ rot((0, 0, 1), -16 * s) @ A(0, -1, 0.1))), PELL, w=0.55, res=0.07, omb=0.45); g.posa('nin%d' % s, esfera(q(1.35 * s, 0.33, 2.86), 0.15), '#1a1014', w=0, emet=1, res=0.04)
    g.raya([q(-0.95, -2.0, 2.95), q(0, -1.85, 3.2), q(1.2, -2.15, 2.85)], 0.36, marge=0.7)
    # cabells en metxes gruixudes
    R = np.random.default_rng(3)
    for s in (-1, 1):
        for i in range(5):
            a = np.radians(58 + 27 * i); r = 3.0; p0 = A(np.sin(a) * r * s, 16.6, 2.6 + np.cos(a) * r); l = R.uniform(6.6, 9.6); p = [p0, p0 + A(0.9 * s, -2.4, 0.5), p0 + A((1.3 + 0.3 * i) * s, -l * 0.62, 0.7), p0 + A((0.7 + 0.25 * i) * s + R.uniform(-0.5, 0.5), -l, 1.0)]; g.posa('met%d%d' % (s, i), tubm(corba(p, pas=8), np.interp(np.linspace(0, 1, 25), [0, 0.35, 0.8, 1], [0.7, 1.05, 0.7, 0.08])), CAB, w=0.75)
    # --- la casa
    O = A(0, 17.4, 0.6); Tc = rot((0, 0, 1), 5) @ rot((1, 0, 0), -3); P = lambda *v: O + Tc @ A(*v)
    ala = [(3.6, 3.4), (5.6, 2.1), (8.2, 0.7), (11.0, -0.9), (11.3, -1.5), (10.7, -1.55), (8.0, -0.4), (5.4, 0.9), (3.2, 2.2)]
    ona = lambda a, r, y: 1 + 0.022 * np.sin(a * 5 + 0.7) + 0.02 * np.sin(a * 11)
    g.posa('ala', rugos(torn(ala, O, Tc, ang=ona), 0.16, 1.5, 3), TEU, w=1.15, rev='#1c1a22', res=0.16); teules(g, O, Tc, [(3.7, 3.55), (5.65, 2.3), (8.25, 0.9), (11.1, -0.75)], 3, 26, 0.3, 2, 0.12)
    paret = torn([(0, 1.0), (4.9, 1.0), (4.6, 3.6), (5.0, 9.2), (0, 9.2)], O, Tc); fin = [(-1.35, 0), (1.35, 0), (1.35, 2.3), (0.95, 3.2), (0, 3.65), (-0.95, 3.2), (-1.35, 2.3)]; F1 = Tc @ rot((0, 1, 0), -8); F2 = Tc @ rot((0, 1, 0), 58); w1 = O + F1 @ A(0, 4.5, 5.0); w2 = O + F2 @ A(0, 5.4, 5.0)
    fora = treu(paret, placa(fin, 1.6, w1, F1), placa(np.array(fin) * 0.62, 1.6, w2, F2)); g.posa('paret', rugos(fora, 0.12, 1.4, 6), PAR, w=0.95, res=0.14, pell=taques('#b5a184', '#8f7a63', 1.8, 0.25, 6, 0.06))
    for (w, F, k, nm) in ((w1, F1, 1.0, 'a'), (w2, F2, 0.62, 'b')):
        g.posa('vidre' + nm, placa(np.array(fin) * k, 0.2, w - F @ A(0, 0, 1.1), F), '#ffc25a', w=0, emet=1, res=0.12); m = np.array(fin) * k; mr = np.array([(x * 1.3, y * 1.12 - 0.22 * k) for x, y in m]); g.posa('marc' + nm, treu(placa(mr, 0.35, w + F @ A(0, 0, 0.05), F), placa(m, 2, w, F)), FUS, w=0.7, res=0.12)
    # el gat a la finestra
    k = w1 + F1 @ A(0.05, 0, -0.55); g.posa('gat', U(ovoide(k + F1 @ A(0, 0.6, 0), (0.95, 1.0, 0.6)), ovoide(k + F1 @ A(0, 1.75, 0.2), (0.82, 0.72, 0.6)), placa([(-0.78, 1.9), (-0.62, 3.0), (-0.12, 2.3), (0.12, 2.3), (0.62, 3.0), (0.78, 1.9)], 0.25, k + F1 @ A(0, 0, 0.2), F1), k=0.2), '#17131a', w=0.4, res=0.09, amb=0)
    for s in (-1, 1): g.posa('gu%d' % s, ovoide(k + F1 @ A(0.34 * s, 1.82, 0.82), (0.17, 0.12, 0.1), F1), '#9ff0c8', w=0, emet=1, res=0.04)
    for a in (-52, 28, 92, 150, 205): b = Tc @ rot((0, 1, 0), a); g.posa('biga%d' % a, con(O + b @ A(0, 1.6, 4.75), O + b @ A(0.2, 9.0, 4.95), 0.5, 0.45), FUS, w=0.6)
    # teulada torta que es doblega
    ang = lambda y: 0.0 if y < 0 else 0.0
    def torca(Q):
        L = (Q - O) @ Tc; t = np.clip((L[:, 1] - 8.6) / 11.0, 0, 1.3); L = L.copy(); L[:, 0] += 5.6 * t ** 2.2; L[:, 1] += 1.7 * t ** 2; L[:, 2] += 0.8 * t ** 2; return L @ Tc.T + O
    perf = [(0, 19.6), (0.35, 19.2), (1.1, 16.8), (2.6, 13.4), (4.6, 10.6), (6.7, 8.4), (6.9, 7.9), (6.3, 7.8), (3.0, 9.4), (0, 10.2)]
    g.posa('teulada', rugos(torn(perf, O, Tc, ang=ona).deforma(torca, 6.5), 0.15, 1.5, 5), TEU, w=1.15, rev='#1c1a22', res=0.16)
    def inv(p):
        L = (np.asarray(p) - O) @ Tc; t = np.clip((L[1] - 8.6) / 11.0, 0, 1.3); return O + Tc @ A(L[0] - 5.6 * t ** 2.2, L[1] - 1.7 * t ** 2, L[2] - 0.8 * t ** 2)
    n0 = len(g.T); teules(g, O, Tc, [(1.2, 16.9), (2.7, 13.5), (4.7, 10.7), (6.8, 8.5)], 5, 20, 0.3, 5, 0.1)
    for t in g.T[n0:]: t['P'] = np.array([inv(p) for p in t['P']]); t['marge'] = 0.6
    # xemeneia amb fum
    x = P(3.9, 11.0, 2.6); g.posa('xem', rugos(U(caixa(x + A(0, 1.2, 0), (1.15, 2.6, 1.15), 0.2, Tc), caixa(x + A(0, 3.7, 0), (1.5, 0.4, 1.5), 0.15, Tc)), 0.12, 1.0, 3), '#7d6a62', w=0.9, res=0.13)
    # mans: una aguanta l'ala, l'altra porta la clau de casa
    h = P(-9.6, -0.9, 4.6); g.posa('br1', tub([(-4.6, 11.6, 1.6), (-7.6, 10.6, 3.6), h + A(0.6, -2.6, -0.1)], [1.7, 1.75, 1.35], k=0.6), XAL, w=0.95); g.posa('m1', ovoide(h + A(0.2, -1.2, 0.2), (0.95, 1.15, 0.8)), PELL, w=0.75, res=0.12)
    for i in range(4): p = h + A(-0.95 + 0.62 * i, -0.75, 0.75); g.posa('m1d%d' % i, tub([p, p + A(-0.05, 0.8, 0.45), p + A(-0.02, 1.75, 0.2), p + A(0, 2.05, -0.5)], [0.36, 0.35, 0.31, 0.24], k=0.12), PELL, w=0.6, res=0.09)
    k0 = A(6.2, 9.4, 7.0); g.posa('br2', tub([(4.6, 11.8, 1.6), (6.6, 9.8, 3.4), k0 + A(-0.1, 0.3, -1.6)], [1.7, 1.75, 1.3], k=0.6), XAL, w=0.95); puny(g, 'm2', k0, (0.05, 1, 0.1), (0.05, 0, 1), PELL, 0.3, 0.78, ma=1, w=0.7)
    d = A(0.05, 1, 0.1); d /= np.linalg.norm(d); g.posa('clau', con(k0 - d * 6.2, k0 + d * 1.6, 0.36, 0.36), '#a8813f', w=0.7, brill=0.4, res=0.12); Bk = base(d, (0.3, 0, 1)); g.posa('claua', S(lambda Q: np.hypot(np.hypot(*(((Q - (k0 + d * 2.9).astype(f4)) @ Bk.astype(f4))[:, :2].T)) - 1.15, ((Q - (k0 + d * 2.9).astype(f4)) @ Bk.astype(f4))[:, 2]) - 0.36, k0 - 1.5, k0 + 5), '#a8813f', w=0.7, brill=0.4, res=0.12)
    for y, l in ((-5.8, 1.7), (-4.6, 1.2)): g.posa('dent%d' % int(-y * 10), caixa(k0 + d * y + Bk @ A(l / 2, 0, 0), (l / 2 + 0.2, 0.36, 0.26), 0.08, Bk), '#a8813f', w=0.6, res=0.1, brill=0.3)
    g.fanal(w1 + F1 @ A(0, 1.6, 1.6), '#ff9a3a', 0.9, 4.5); g.glow(w1 + F1 @ A(0, 1.8, 0), 6.5, '#ff9a3a', 0.42); g.glow(w2 + F2 @ A(0, 1.2, 0), 3.4, '#ff9a3a', 0.35)
    return g

NOMS = {'casera': 0}
if __name__ == '__main__': fes().fes('casera')
