# El Grilló: de tants anys lligats, el pres i la bola ja són la mateixa cosa. No vol escapar-se: vol companyia, i per això llança l'argolla.
from peces import *
from mira import Figura, hexa, st

FER, FER2, ROV, PELL, PELL2, DRAP, ULL = '#6f7680', '#4c535d', '#7f5746', '#a3b0a4', '#74857c', '#8a7a62', '#7ff0e4'

def peu(g, nom, p, ang, k=1.0):
    """Peu nu, plantat a terra. Torna el turmell."""
    Q = rot((0, 1, 0), ang); p = A(*p); q = lambda *v: p + Q @ (A(*v) * k); pe = taques(PELL, PELL2, 1.8, 0.2, 4, 0.14)
    g.posa(nom, comu(U(con(q(0, 1.0, -0.6), q(0, 0.75, 1.7), 0.95 * k, 1.05 * k), con(q(0, 1.0, -0.3), q(0, 2.7, -0.4), 0.95 * k, 0.8 * k), k=0.7 * k), pla((0, 0.05, 0), (0, -1, 0)), 0.1), PELL, w=0.85, res=0.13, pell=pe)
    [g.posa('%sd%d' % (nom, i), con(q(x, 0.55, 2.2 - 0.12 * x * x), q(x * 1.15, 0.42, 3.05 - 0.22 * abs(x - 0.4)), r * k, r * 0.86 * k), PELL, w=0.6, res=0.1) for i, (x, r) in enumerate(((-0.95, 0.52), (-0.25, 0.38), (0.35, 0.36), (0.9, 0.32)))]
    return q(0, 2.7, -0.4)

def argolla(g, nom, c, N, dalt, r=2.7, ob=38):
    """L'argolla, oberta com una boca: dues mitges llunes amb frontissa i pestell."""
    B = base(dalt, N); o = dict(w=0.85, brill=0.45, res=0.13, pell=taques('#8c94a0', ROV, 1.6, 0.26, 5, 0.12)); c = A(*c)
    for e in (-1, 1):
        T = B @ rot((0, 0, 1), -ob * e / 2); g.posa('%s%d' % (nom, e), torn([(r - 0.42, -0.85), (r + 0.42, -0.85), (r + 0.5, 0), (r + 0.42, 0.85), (r - 0.42, 0.85)], c + B @ A(0, -r, 0) + T @ A(0, r, 0), T @ rot((1, 0, 0), 90)) if False else tubm(np.array([c + B @ A(0, -r, 0) + T @ A(e * r * np.sin(t), r - r * np.cos(t), 0) for t in np.linspace(0.0, 2.75, 26)]), 0.62, 10), '#8c94a0', **{**o, 'w': 0.8}); f = c + B @ A(0, -r, 0) + T @ A(e * r * np.sin(2.78), r - r * np.cos(2.78), 0); g.posa('%sp%d' % (nom, e), rugos(caixa(f, (0.62, 0.95, 0.8), 0.15, T), 0.05, 1, 3), '#8c94a0', **o)
    g.posa(nom + 'f', con(c + B @ A(0, -r, -1.15), c + B @ A(0, -r, 1.15), 0.95, 0.95), '#5d656f', w=0.7, brill=0.4, res=0.12); return c + B @ A(0, -r - 1.0, 0)

def fes(v=0):
    g = Figura(gir=-24, cap=8, U=50, y0=45); est = v == 1; inc = rot((0, 0, 1), 9 if est else -7) @ rot((1, 0, 0), -6 if est else 4); C = A(-0.4, 12.4, 0) if not est else A(-1.6, 11.6, -0.8); q = lambda *u: C + inc @ A(*u); R0 = 8.2
    # peus plantats i cames de camal estripat
    P = ((-1, (-5.6, 0, 1.2), -34), (1, (4.8, 0, 2.6), 22)) if not est else ((-1, (-4.2, 0, 1.6), -10), (1, (6.6, 0, 3.8), 34))
    for s, p, a in P:
        t = peu(g, 'peu%d' % s, p, a, 1.18); m = q(3.4 * s, -6.2, 0.6); g.posa('cam%d' % s, tub([t, (t + m) / 2 + A(0.5 * s, 0.2, 1.0), m], [1.15, 1.5, 1.7], k=0.4), PELL, w=0.85, res=0.15, pell=taques(PELL, PELL2, 1.8, 0.2, 6, 0.14))
        cos = con(t + A(0, 0.4, 0), m, 1.7, 2.2); d = m - t; G = np.array([[t + d * (1.0 - 0.80 * b) + A(np.sin(a_) * (2.0 + 0.9 * b), 0, np.cos(a_) * (2.0 + 0.8 * b)) + A(0.5 * s, 0.2, 1.0) * np.sin(np.pi * (1 - 0.8 * b)) for b in np.linspace(0, 1, 10)] for a_ in np.linspace(0, 2 * np.pi, 40)]); g.posa('cal%d' % s, graella(esparraca(fina(G, 3, True), 0.42, 6, 5 + s, True), True), DRAP, rev='#3c3529', w=0.8, plec=0.3, pell=taques(DRAP, '#665a47', 1.8, 0.2, 4, 0.14, (0.8, 2.2, 0.8)))
    # l'argolla que encara porta al turmell
    s, p, a = P[0]; g.posa('gt', torn([(1.35, -0.6), (1.95, -0.55), (2.05, 0), (1.95, 0.55), (1.35, 0.6)], A(*p) + A(0, 2.7, -0.3), rot((0, 0, 1), 8)), FER2, w=0.7, brill=0.4, res=0.12)
    # la bola: ferro vell, bonyegut, amb una planxa que fa de cella
    pe = lambda s_=5, m=2.4, t=0.24: taques(FER, ROV, m, t, s_, 0.12); bo = esfera(C, R0); bony = [esfera(q(*(A(*n) / np.linalg.norm(n) * (R0 + r * 0.74))), r) for n, r in (((-0.9, 0.35, 0.65), 2.6), ((0.75, -0.62, 0.7), 2.2), ((0.35, 0.95, 0.3), 2.0), ((-0.4, -0.8, 0.75), 1.8))]
    # talls a la cara, com si l'haguessin obert amb una cisalla
    if not est: UE, UD, BO = [(-5.0, 1.2), (-4.1, 0.1), (-2.2, 0.0), (-0.9, 1.3), (-1.0, 2.5), (-2.6, 2.3)], [(1.2, 1.5), (2.4, 0.3), (4.4, 0.6), (5.2, 1.6), (3.0, 2.6), (1.4, 2.9)], [(-4.4, -2.0), (-3.0, -2.7), (-2.2, -2.3), (-1.2, -3.0), (0.1, -2.6), (1.2, -3.0), (2.2, -2.3), (3.2, -2.5), (4.6, -1.4), (3.7, -2.9), (2.9, -3.7), (2.0, -3.6), (1.0, -4.5), (-0.1, -4.2), (-1.2, -4.7), (-2.3, -4.0), (-3.2, -3.9), (-3.8, -3.0)][::-1]
    else: UE, UD, BO = [(-5.0, 2.0), (-4.2, 0.4), (-2.2, 0.0), (-0.9, 0.6), (-1.1, 1.4), (-2.8, 2.3)], [(1.1, 0.8), (2.2, 0.0), (4.2, 0.3), (5.2, 2.2), (3.0, 2.4), (1.4, 1.6)], [(-4.2, -2.2), (-3.0, -2.0), (-1.8, -2.4), (-0.6, -2.0), (0.6, -2.3), (1.8, -1.9), (3.0, -2.3), (4.4, -2.0), (4.2, -3.6), (3.0, -4.1), (1.9, -3.7), (0.7, -4.3), (-0.5, -3.8), (-1.7, -4.2), (-2.9, -3.7), (-4.0, -3.8)][::-1]
    TA = [placa(P - P.mean(0), 3.0, q(*P.mean(0), 7.4), inc, r=0.12) for P in (np.array(P, float) for P in (UE, UD, BO))]
    g.posa('bola', rugos(treu(bo, *bony, *TA, k=0.22), 0.10, 1.9, 3), FER, w=1.15, brill=0.35, res=0.15, rev='#0a0d11', pell=pe()); g.posa('dins', esfera(C, R0 - 1.9), '#070a0d', w=0, pla=1, res=0.3, emet=0.6, pell=lambda V, N: hexa('#070a0d') + (hexa('#1f5a58') - hexa('#070a0d')) * (0.9 * st(3.4, 0.2, np.linalg.norm((V - q(0, -3.4, 6.0)) * A(0.7, 1.4, 1), axis=1)))[:, None])
    for e, x, y in ((-1, -2.5, 1.15), (1, 3.0, 1.35)):   # només dues brases fredes al fons de les conques
        c = q(x + (0.35 if est else 0.15), y - (0.1 if est else 0), 6.55 - 0.03 * x * x); g.posa('ul%d' % e, ovoide(c, (0.74, 0.62 if not est else 0.44, 0.34), inc @ rot((0, 0, 1), (12 if not est else -14) * e)), '#d9fff9', w=0, emet=1, res=0.07, pell=lambda V, N, c=c: hexa('#4fd2c6') + (hexa('#f4fffe') - hexa('#4fd2c6')) * st(0.7, 0.15, np.linalg.norm(V - c, axis=1))[:, None]); g.glow(q(x, y, 8.0), 3.0, ULL, 0.5)
    # celles: dues planxes reblades. Aixecades pel mig fan llàstima, i ell ho sap
    for e in (-1, 1):
        T = inc @ rot((0, 1, 0), 21 * e) @ rot((1, 0, 0), -26) @ rot((0, 0, 1), (-17 if not est else 15) * e); c = q((3.0 if e > 0 else 2.7) * e, 3.35 + (0.35 if e > 0 else 0) - (0.5 if est else 0), 7.15); g.posa('ce%d' % e, cares(rugos(caixa(c, (2.75, 0.8, 0.7), 0.25, T), 0.08, 1.2, 4 + e), 1.6, 0.18, 3 + e, bloc=True), FER2, w=0.9, brill=0.35, res=0.12, pell=taques('#565e69', ROV, 1.6, 0.28, 7 + e, 0.12)); [reblo(g, 'cr%d%d' % (e, j), c + T @ A(x, 0, 0.68), T @ A(0, 0, 1), '#a8b0bb', 0.38, 0.34) for j, x in enumerate((-1.8, 1.8))]
    # la costura de la bola i una esquerda
    g.raya([toca(bo, q(R0 * np.sin(a_), -0.2, 0), inc @ A(-np.sin(a_), 0, -np.cos(a_)) * 1e-6 + A(0, 0, -1))[0] if False else q(R0 * 1.004 * np.sin(a_) * np.cos(0.72), -R0 * np.sin(0.72), R0 * 1.004 * np.cos(a_) * np.cos(0.72)) for a_ in np.linspace(-1.5, 1.5, 40)], 0.34, marge=0.6); f = lambda *n: C + inc @ (A(*n) / np.linalg.norm(n) * R0 * 1.004)
    g.raya([f(-0.55, 0.9, 0.6), f(-0.62, 0.72, 0.75), f(-0.5, 0.62, 0.85), f(-0.6, 0.45, 0.95)], 0.42, marge=0.7); g.raya([f(0.95, 0.1, 0.55), f(0.88, -0.05, 0.6), f(0.93, -0.22, 0.55)], 0.36, marge=0.7)
    # l'anella de dalt i la cadena que hi neix
    an = q(-0.6, R0 + 1.6, -1.0); g.posa('ba', torn([(0, -0.8), (2.0, -0.8), (1.7, 0.3), (0, 0.6)], q(-0.6, R0 - 0.1, -1.0), inc), FER2, w=0.75, brill=0.35, res=0.13); g.posa('an', anella(an, 1.5, 0.46, inc @ A(0.5, 0, 1)), FER2, w=0.75, brill=0.4); CAD = '#8b939e'
    coll = lambda nom, p, d, r: (g.posa(nom, torn([(r - 0.5, -0.8), (r + 0.55, -0.7), (r + 0.75, 0.1), (r + 0.3, 0.9), (r - 0.5, 0.8)], p, base(d)), FER2, w=0.8, brill=0.35, res=0.14, pell=taques('#565e69', ROV, 1.6, 0.26, 5, 0.12)), [reblo(g, '%sr%d' % (nom, k), A(*p) + base(d) @ A(np.sin(a_) * (r + 0.5), 0.45, np.cos(a_) * (r + 0.5)), base(d) @ A(np.sin(a_), 0.8, np.cos(a_)), '#a8b0bb', 0.3, 0.3) for k, a_ in enumerate(np.linspace(-1.6, 1.6, 5))])
    br = lambda nom, P, r, gu=None: g.posa(nom, tub(P, r, k=0.45), PELL, w=0.95, res=0.15, pell=taques(PELL, PELL2, 1.8, 0.2, 9, 0.14)); bena = lambda nom, a_, b, r: [g.posa('%s%d' % (nom, i), torn([(0, -0.55), (r, -0.5), (r + 0.12, 0), (r, 0.5), (0, 0.55)], A(*a_) + (A(*b) - A(*a_)) * t, base(A(*b) - A(*a_)) @ rot((0, 0, 1), (-9, 8, -5)[i])), '#b7a98c', w=0.55, res=0.12, pell=taques('#b7a98c', '#8b7d63', 1.4, 0.2, i, 0.14)) for i, t in enumerate((0.42, 0.62, 0.82))]
    if not est:   # la fa voltar per damunt del cap
        h1, d1 = A(-11.6, 24.2, 3.2), A(-0.42, 0.9, 0.05); d1 /= np.linalg.norm(d1); s1, co = q(-6.6, 3.0, 0.6), A(-13.0, 16.2, 1.2); c1 = puny(g, 'ma1', h1, d1, h1 - co, PELL, 0.62, 1.28, ma=1, w=0.8); br('br1', [s1, (s1 + co) / 2 + A(0, 0.5, 0), co, co * 0.6 + c1 * 0.4, c1], [1.85, 1.75, 1.35, 1.62, 1.12]); bena('be', co, c1, 1.62); coll('co1', q(-7.7, 2.9, 0.5), inc @ A(-1, 0.32, 0), 2.1)
        h2 = A(10.4, 8.2, 5.4); co2 = A(11.2, 13.6, 0.6); c2 = puny(g, 'ma2', h2, (0.95, 0.15, -0.2), (-0.05, -1, 0.55), PELL, 0.62, 1.28, ma=1, w=0.8); br('br2', [q(6.6, 2.6, 0.6), co2, co2 * 0.6 + c2 * 0.4, c2], [1.85, 1.4, 1.6, 1.12]); bena('bd', co2, c2, 1.62); coll('co2', q(7.7, 2.5, 0.5), inc @ A(1, 0.25, 0), 2.1)
        cadena(g, 'c1', corba([an + A(0.4, 1.0, 0), A(4.6, 22.4, -2.6), A(10.6, 18.6, -2.0), A(12.2, 12.2, 2.6), h2 + A(0.2, 0.6, 0)], pas=10), CAD, 1.62, w=0.6, gruix=0.24); cadena(g, 'c2', corba([h2 + A(-0.2, -0.6, 0.3), A(9.6, 3.0, 6.8), A(3.6, 2.2, 9.4), A(-5.4, 3.4, 9.2), A(-13.6, 8.4, 6.4), A(-14.6, 16.4, 5.0), h1 - d1 * 1.6], pas=10), CAD, 1.62, w=0.6, gruix=0.24)
        ar = A(-7.6, 37.2, 2.2); D = ar - h1; D /= np.linalg.norm(D); e = argolla(g, 'ag', ar, (0.15, 0.25, 1), D, 3.4, 40); cadena(g, 'c3', corba([h1 + d1 * 1.4, h1 + d1 * 4.6 + A(-0.5, 0, 0), (h1 + d1 * 4 + e) / 2 + A(-0.9, 0.9, 0), e], pas=9), CAD, 1.62, w=0.6, gruix=0.24)
        for r, a0, a1, w_ in ((7.4, 0.35, 1.75, 0.55), (9.0, 0.55, 1.5, 0.4)): g.raya([ar + A(-1.0, -4.6, 0) + A(r * np.sin(t), r * 0.92 * np.cos(t), 0) for t in np.linspace(a0, a1, 18)], w_, marge=60, c='#c8ccd2', a=0.7)
    else:   # t'ha enxampat: estira amb totes dues mans
        h1, h2, D = A(8.4, 11.6, 9.4), A(12.4, 11.0, 11.2), A(0.9, -0.12, 0.42); D /= np.linalg.norm(D)
        for n, h, s1, co, m_ in (('1', h1, q(-6.4, 1.0, 2.4), A(-3.4, 6.6, 10.2), 1), ('2', h2, q(7.0, 1.6, 2.0), A(13.0, 14.6, 3.6), 1)): c1 = puny(g, 'ma' + n, h, D, h - co, PELL, 0.62, 1.28, ma=m_, w=0.8); br('br' + n, [s1, co, co * 0.6 + c1 * 0.4, c1], [1.85, 1.42, 1.65, 1.15]); bena('b' + n, co, c1, 1.62); coll('co' + n, q(-6.7, 0.6, 3.9) if n == '1' else q(7.4, 1.8, 2.2), inc @ (A(-0.75, -0.1, 0.65) if n == '1' else A(1, 0.2, 0.3)), 2.1)
        cadena(g, 'c1', corba([an + A(-0.4, 1.0, 0), A(-8.6, 21.0, -1.0), A(-12.6, 12.0, 2.6), A(-8.6, 3.0, 8.0), A(1.0, 3.6, 11.4), h1 - D * 1.4], pas=10), CAD, 1.62, w=0.6, gruix=0.24); cadena(g, 'c2', np.array([h1 + D * 0.8, h2 - D * 0.8]), CAD, 1.62, w=0.6, gruix=0.24); cadena(g, 'c3', np.array([h2 + D * 1.0, h2 + D * 7.4]), CAD, 1.62, w=0.6, gruix=0.24)
    g.fanal(q(0, 0, 10.5), ULL, 0.55, 6.0); return g

NOMS = {'grillo': 0, 'grillo_pres': 1}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
