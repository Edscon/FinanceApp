# El Cargol: li van dir que es busqués una casa. Va trobar un castell i encara no se l'ha acabat de pujar a sobre.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    nu = v == 1   # sense closca: li han trencat el castell i ara no sap on posar-se
    g = Figura(gir=-38, cap=9); COS, COS2, PED, PED2, LL, VER = '#a88f74', '#7d6655', '#8a8177', '#64665a', '#ffc25a', '#8c3a34'
    # peu i coll
    peu = U(ovoide((0, 1.3, 1.5), (4.9, 1.7, 10.6)), ovoide((0, 0.8, -8.5), (2.6, 0.9, 4.6)), k=1.6); coll = tub([(0, 2.0, 7.0), (0, 6.0, 10.4), (0.2, 11.2, 10.4), (0.3, 14.0, 10.8)], [3.6, 3.0, 2.7, 3.1], k=1.4); cos = treu(U(peu, coll, ovoide((0.3, 14.0, 11.6), (3.5, 3.0, 3.4)), *([ovoide((0.2, 4.4, -2.4), (3.8, 3.7, 5.8))] if nu else []), k=2.0), pla((0, 0.08, 0), (0, 1, 0)), k=0.2)
    def pc(V, N): c = hexa(COS) + (hexa(COS2) - hexa(COS)) * st(0.0, 0.35, soroll3(V / 1.3, 6) * 0.7 - N[:, 2] * 0.35)[:, None]; return c + (hexa('#d3bda4') - c) * (0.8 * nu * st(5.6, 3.6, np.linalg.norm((V - A(0.2, 5.6, -2.6)) / A(1, 1, 1.4), axis=1)))[:, None]   # on duia la closca, la pell no ha vist mai el sol
    g.posa('cos', rugos(cos, 0.12, 0.9, 4), COS, w=1.1, res=0.17, brill=0.45, pell=pc)
    for i, y in enumerate((4.6, 6.0, 7.4, 8.8, 10.0)): g.raya([toca(cos, (x, y - 0.06 * x * x, 0), (0, 0, -1))[0] for x in np.linspace(-1.9, 1.9, 9)], 0.24, marge=0.6)
    for i in range(16): z = -9 + 1.25 * i; g.raya([toca(cos, (0, y, z), (1, 0, 0))[0] for y in np.linspace(0.3, 1.5, 5)], 0.22, marge=0.6)
    if not nu:
        # closca: un mur que s'enrosca
        c = A(0.4, 12.4, -3.2); ts = np.linspace(-0.4, 2.62 * 2 * np.pi, 150); b = np.log(2.15) / (2 * np.pi); rm = 6.9; r = rm * np.exp(b * (ts - ts[-1])); a = ts - ts[-1] + np.radians(152); P = np.stack([0.4 - 4.6 * (1 - r / rm), np.cos(a) * r, np.sin(a) * r], 1) + c; tu = r * 0.56
        pd = taques(PED, PED2, 2.4, 0.18, 6, 0.12); g.posa('closca', tubm(P, tu, 20), PED, w=1.15, pell=pd); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; C = c + A(-4.0, 0, 0)
        R = np.random.default_rng(4)
        for i in range(28, len(P) - 2, 4):
            O = P[i] - c; O[0] = 0; O /= np.linalg.norm(O); X = A(-1, 0, 0); f = lambda th, k=0: P[i + k] + (O * np.cos(th) + X * np.sin(th)) * tu[i + k] * 1.012
            for k, (t0, t1) in enumerate(((-0.35, 0.42), (0.42, 1.18), (1.18, 2.0))): j = 2 if k % 2 else 0; i2 = min(len(P) - 1, i + j); g.raya([P[i2] + (O * np.cos(th) + X * np.sin(th)) * tu[i2] * 1.012 for th in np.linspace(t0, t1, 6)], 0.3, marge=0.7)
        for th in (0.42, 1.18):
            L = []
            for i in range(24, len(P)): O = P[i] - c; O[0] = 0; O /= np.linalg.norm(O); L.append(P[i] + (O * np.cos(th) + A(-1, 0, 0) * np.sin(th)) * tu[i] * 1.012)
            g.raya(L, 0.32, marge=0.7)
        # merlets i finestres enceses
        for k, i in enumerate(range(106, 146, 5)):
            O = P[i] - c; O[0] = 0; O /= np.linalg.norm(O); B = np.stack([A(1, 0, 0), O, np.cross(A(1, 0, 0), O)], 1); g.posa('mer%d' % k, rugos(caixa(P[i] + O * (tu[i] + 0.75), (1.9 * tu[i] / 3.8, 1.35, 0.95), 0.18, B), 0.1, 1.0, k), PED if k % 2 else '#978d81', w=0.95, res=0.13, pell=pd)
        for k, (i, th) in enumerate(((117, 0.92), (131, 0.78), (142, 0.95))): O = P[i] - c; O[0] = 0; O /= np.linalg.norm(O); N = O * np.cos(th) + A(-1, 0, 0) * np.sin(th); p = P[i] + N * tu[i]; B = base(np.cross(N, T[i]), N) if False else base(O - N * (O @ N), N); g.posa('fin%d' % k, caixa(p, (0.42, 0.8, 0.3), 0.18, B), LL, w=0.6, emet=1, res=0.09); g.glow(p + N, 2.4, '#ffb04a', 0.42)
        # torreta amb bandera
        i = 124; O = P[i] - c; O[0] = 0; O /= np.linalg.norm(O); o = P[i] + O * (tu[i] - 0.8) + A(0.6, 0, -0.6); Bt = base(O * 0.35 + A(0.06, 1, -0.05), (0, 0, 1)); g.posa('torre', rugos(torn([(0, 0), (2.0, 0), (1.9, 4.8), (2.5, 5.5), (2.5, 7.0), (0, 7.0)], o, Bt), 0.08, 1.2, 4), PED, w=1.0, res=0.13, pell=pd); w = lambda *q: o + Bt @ A(*q)
        for k in range(6): t = k * np.pi / 3 + 0.3; g.posa('mt%d' % k, caixa(w(2.05 * np.sin(t), 7.5, 2.05 * np.cos(t)), (0.55, 0.75, 0.45), 0.1, Bt @ rot((0, 1, 0), np.degrees(t))), PED, w=0.7, res=0.1)
        for y in (1.9, 3.5): g.raya([w(2.02 * np.sin(t), y, 2.02 * np.cos(t)) for t in np.linspace(-1.9, 1.5, 14)], 0.24, marge=0.6)
        g.posa('pal', con(w(0, 6.5, 0), w(0, 13.4, 0), 0.26, 0.2), '#5e4332', w=0.65, res=0.09); u = np.linspace(0, 1, 13); G = np.array([[w(-5.4 * a, 13.1 - 3.6 * q * (1 - 0.72 * a) - 0.5 * a + 0.35 * np.sin(a * 6), 0.7 * np.sin(a * 7)) for q in np.linspace(0, 1, 7)] for a in u]); g.posa('band', graella(fina(G, 3)), VER, rev='#5d2725', w=0.8, plec=0.35)
    else:
        for z0, r_ in ((-2.4, 3.3), (-2.4, 2.0)): g.raya([toca(cos, (0.2 + 6, 4.6 + r_ * np.sin(t), z0 + r_ * 1.4 * np.cos(t)), (-1, 0, 0))[0] for t in np.linspace(0.2, 2.9, 12)], 0.3, marge=0.8, c='#8d745f', a=0.8)   # el senyal de la closca
        for i, (x, y, z) in enumerate(((3.6, 19.4, 13.4), (-3.4, 17.6, 13.0), (4.6, 15.4, 12.0))): g.posa('got%d' % i, torn([(0, -0.6), (0.42, -0.3), (0.3, 0.3), (0, 0.9)], (x, y, z)), '#bfe6f0', w=0.4, res=0.06, brill=0.6)   # suor freda
    # cara de no tenir pressa
    f = lambda x, y: toca(cos, (x, y, 0), (0, 0, -1))
    if nu: g.posa('boca', ovoide(f(0.3, 12.5)[0], (1.0, 1.25, 0.4)), '#2a1512', w=0.5, pla=1, res=0.07, ombra=0)
    else: g.raya([f(0.3 + x, 12.9 - 0.16 * x * x)[0] for x in np.linspace(-2.2, 2.2, 13)], 0.55, marge=0.6)
    for s in (-1, 1): g.raya([f(0.3 + 2.3 * s, 12.1)[0], f(0.3 + 2.7 * s, 12.7)[0], f(0.3 + 2.6 * s, 13.4)[0]], 0.28, marge=0.6); dit(g, 'ant%d' % s, [(0.3 + 1.6 * s, 13.0, 13.8), (0.3 + 2.5 * s, 12.8, 15.4), (0.3 + 3.2 * s, 11.8, 16.2)], 0.55, 0.4, COS, w=0.7)
    for s in (-1, 1):
        p = A(0.3 + 3.4 * s, 22.4 + 0.8 * s, 12.8); g.posa('ban%d' % s, tubm(corba([(0.3 + 1.4 * s, 15.6, 11.8), (0.3 + 2.9 * s, 18.8, 12.6), p], pas=8), np.linspace(1.05, 0.75, 17), 11), COS, w=0.9, brill=0.35); B = base((0, 1, 0), (0.15, -0.05, 1)); g.posa('ull%d' % s, esfera(p + A(0, 0.6, 0), 1.75), '#eee0c4', w=0.85, res=0.11, brill=0.4, omb=0.6); g.posa('iri%d' % s, ovoide(p + A(0, 0.6, 0) + B @ A(0.1, -0.25, 1.45), (0.95, 0.95, 0.42), B), '#c8662a', w=0, res=0.08, omb=0.4); g.posa('nin%d' % s, ovoide(p + A(0, 0.6, 0) + B @ A(0.1, -0.25, 1.75), ((0.26, 0.4, 0.25) if nu else (0.36, 0.62, 0.25)), B), '#160d0b', w=0, pla=1, omb=0, res=0.06)
        g.posa('par%d' % s, comu(esfera(p + A(0, 0.6, 0), 2.08), pla(p + A(0, 1.6 if nu else 0.75, 0), B @ rot((0, 0, 1), (-18 if nu else 14) * s) @ A(0, -1, 0))), COS, w=0.9, res=0.1, brill=0.3)
    return g

NOMS = {'cargol': 0, 'cargol_nu': 1}
if __name__ == '__main__': fes().fes('cargol')
