# La Goja: una dona d'aigua. Viu a l'estany de sota la mina i es pentina de nit amb una pinta d'or. Qui la sent cantar hi va, i ja no en torna. No és
# dolenta: té son. Canta amb els ulls clucs i no ha vist mai a qui crida.
from peces import *
from mira import Figura, hexa, st

PELL, PELL2, CAB, CAB2, VEST, VEST2, VEST3, AIG, OR, LLUNA = '#b9d0cd', '#7fa5ab', '#17202f', '#31506a', '#2f6673', '#1d3e52', '#79c4c2', '#a8f0ea', '#d8b04f', '#e9fbff'

def fes(v=0):
    """v = 1: el cant, amb els braços oberts, la cara amunt i els cabells surant."""
    g = Figura(gir=-22, cap=7, U=58 if v else 46, alt=58 if v else 50, y0=52 if v else 44)
    # el vestit: tela molla fins al genoll i, d'allà avall, aigua
    cos = U(con((0, 6, 0), (0, 15.4, 0), 3.6, 2.5), ovoide((0, 19.0, 0.1), (3.1, 3.4, 2.4)), k=1.2)
    G = vestit(cos, 16.2, 0.3, (2.8, 2.4), (7.6, 6.4), (0, 0), (-0.6, 0.6), 0.9, 9, nu=72, nv=34, s=6, vent=(-3, 0, 0), passos=220, corba_=0.85); G = fina(G, 4, True)
    mar = lambda V, N: (lambda t, e: hexa(VEST) * (1 - t) * (1 - e) + hexa(VEST2) * t * (1 - e) + hexa(VEST3) * e)(st(0.05, 0.45, soroll3(V * 0.4, 5))[:, None], (st(5.4, 1.4, V[:, 1] + 1.0 * soroll3(V * 0.5, 8)) * 0.8)[:, None])
    g.posa('fald', graella(esparraca(G, 0.07, 13, 4, True), True), VEST, rev='#0f2230', w=1.05, plec=0.34, pell=mar, brill=0.35)
    for i, (r, a0, a1) in enumerate(((8.6, -100, 40), (9.6, 10, 150), (10.4, -70, 10))): P = np.array([A(r * np.sin(t), 0.25 + 0.25 * np.sin(t * 5), r * 0.86 * np.cos(t)) for t in np.radians(np.linspace(a0, a1, 26))]); g.posa('ona%d' % i, tubm(P, np.interp(np.linspace(0, 1, 26), [0, 0.5, 1], [0.08, 0.55 - 0.1 * i, 0.08]), 7), AIG, w=0.55, emet=0.45)
    tors = U(ovoide((0, 18.8, 0), (3.2, 3.5, 2.5)), con((0, 14.6, 0), (0, 16.4, 0), 2.45, 2.5), con((-2.7, 20.9, 0), (2.7, 20.9, 0), 1.35, 1.35), k=0.9); g.posa('tors', tors, VEST, w=0.95, res=0.12, pell=mar, brill=0.3)
    g.posa('pit', ovoide((0, 21.9, 0.5), (2.5, 1.3, 1.95)), PELL, w=0.7, res=0.11); g.posa('coll', con((0, 21.4, 0.1), (0, 24.6, 0.7), 1.15, 1.0), PELL, w=0.8, res=0.1)
    C = np.array([toca(tors.infla(0.12), (3.0 * np.sin(t), 21.0 - 1.5 * np.cos(t * 0.95), 0), (0, 0, -1))[0] for t in np.linspace(-0.85, 0.85, 17)]); g.posa('escot', tubm(C, 0.3, 7), OR, w=0.45, brill=0.6); g.posa('cinta', torn([(0, 14.9), (2.75, 14.9), (2.85, 15.3), (2.7, 15.8), (0, 15.8)]).escala((1, 1, 0.94)), OR, w=0.6, brill=0.5, res=0.1)
    # --- la cara: ulls clucs, com qui es pentina adormida
    c = A(0.4, 28.4, 1.4); T = rot((0, 0, 1), -9) @ rot((1, 0, 0), 8) if not v else rot((0, 0, 1), 5) @ rot((1, 0, 0), -14); q = lambda *w: c + T @ A(*w)
    cap = U(ovoide(q(0, 0.5, 0), (3.9, 4.3, 3.9), T), ovoide(q(0, -2.4, 1.0), (2.5, 2.3, 2.6), T), con(q(-1.9, -0.6, 2.7), q(1.9, -0.6, 2.7), 1.0, 1.0), k=1.2); f = lambda x, y, e=0.02: (lambda p, n: p + n * e)(*toca(cap, q(x, y, 0), T @ A(0, 0, -1)))
    boca = ovoide(f(0.0, -2.9), (0.46, 0.74, 1.0), T) if v else None
    g.posa('cap', treu(cap, boca) if v else cap, PELL, w=1.0, res=0.11, pell=lambda V, N: (lambda t, m: (hexa(PELL) * (1 - t) + hexa(PELL2) * t) * (1 - m) + hexa('#c98f97') * m)(st(-0.1, -0.9, N[:, 1] + 0.3 * N[:, 2])[:, None] * 0.7, (sum(st(1.5, 0.3, np.linalg.norm(V - f(2.0 * s, -1.3), axis=1)) for s in (-1, 1)) * 0.35)[:, None]))
    if v: g.posa('gola', ovoide(q(0, -2.9, 2.2), (0.8, 1.0, 1.0), T), '#27101c', w=0, pla=1, res=0.1)
    g.posa('nas', U(con(f(0, 0.3) - T @ A(0, 0, 0.25), f(0.05, -1.25) + T @ A(0, 0, 0.25), 0.28, 0.42), k=0.1), PELL, w=0.55, res=0.08)
    for s in (-1, 1):
        L = [f((0.75 + 1.75 * t) * s, 0.05 - 0.75 * np.sin(np.pi * (0.1 + 0.85 * t)) + 0.22 * t, 0.06) for t in np.linspace(0, 1, 11)]; g.raya(L, 0.62, marge=1.2); [g.raya([L[i], L[i] + T @ A(0.28 * s * (i - 3) / 4, -0.62, 0.22)], 0.32, marge=1.2) for i in (5, 7, 9)]   # la parpella caiguda i les pestanyes
        g.raya([f((0.7 + 1.9 * t) * s, 1.62 + 0.62 * np.sin(np.pi * t * 0.75) - (0.35 * (1 - t) if v else 0), 0.05) for t in np.linspace(0, 1, 9)], 0.44, marge=1.0)
        p = f((1.7 if s > 0 else 1.7) * s, 0.55); g.posa('ombra%d' % s, ovoide(p - T @ A(0, 0, 0.12), (1.0, 0.55, 0.22), T), PELL2, w=0, res=0.07)
    if not v: g.posa('llavi', tubm(corba([f(-0.85, -2.95, 0.05), f(-0.3, -2.78, 0.1), f(0.05, -2.88, 0.1), f(0.4, -2.78, 0.1), f(0.9, -2.9, 0.05)], pas=5), np.interp(np.linspace(0, 1, 21), [0, 0.5, 1], [0.08, 0.26, 0.08]), 7), '#a34d62', w=0.35); g.raya([f(-0.8, -3.02, 0.2), f(0, -3.12, 0.3), f(0.8, -2.98, 0.2)], 0.24, marge=1.0)
    else: P = np.array([f(0.0, -2.9) + T @ A(0.55 * np.sin(t), 0.84 * np.cos(t), 0.08) for t in np.linspace(-np.pi, np.pi, 21)]); g.posa('llavi', tubm(P, 0.17, 7), '#8c4a5e', w=0.3)
    # la diadema: una lluna que li cau sobre el front, i és la llum que porta
    k = f(0.0, 3.0) + T @ A(0, 0.35, 0.35); t = np.radians(np.linspace(118, 422, 22)); ext = [(1.65 * np.cos(a), 1.65 * np.sin(a)) for a in t]; inn = [(1.18 * np.cos(a) , 1.18 * np.sin(a) + 0.55) for a in t[::-1]]
    g.posa('lluna', placa(ext + inn, 0.3, k, T, r=0.05), LLUNA, w=0.55, emet=0.95, res=0.06); g.glow(k, 6.0, '#bff6ff', 0.55); g.glow(k, 2.4, '#ffffff', 0.4); g.fanal(k + T @ A(0, 0, 1.4), '#bdf3ff', 0.9, 8.0)
    # --- els cabells: una massa llarga que li cau fins a l'aigua (o que sura, quan canta)
    R = np.random.default_rng(5); hcol = lambda i: lambda V, N: (lambda t: hexa(CAB) * (1 - t) + hexa(CAB2) * t)((st(0.35, 0.8, np.sin(V[:, 0] * 2.6 + V[:, 2] * 1.7 + i) * 0.5 + 0.5) * st(-0.2, 0.7, N[:, 1] + N[:, 0] * 0.4) * 0.9)[:, None])
    g.posa('casc', treu(U(ovoide(q(0, 1.1, -0.5), (4.5, 4.7, 4.4), T), k=0), U(ovoide(q(0, -1.6, 3.4), (3.1, 3.7, 3.3), T), con(q(0, 1.2, 4), q(0, -5, 4), 2.4, 3.4), k=0.8)), CAB, w=1.0, res=0.12, brill=0.5, pell=hcol(0))
    def ble(n, P, r, k_=0): P = corba(P, pas=8); t = np.linspace(0, 1, len(P)); g.posa(n, tubm(P, np.interp(t, [0, 0.25, 0.7, 1], [r * 0.75, r, r * 0.72, 0.1]) * (1 + 0.05 * np.sin(t * 23 + k_)), 11), CAB, w=0.85, res=0.12, brill=0.5, pell=hcol(k_)); return P
    if not v:
        # tot el cabell a un costat, cap a la pinta
        for i, (x0, z0, x1, x2, x3, y3, r) in enumerate(((-2.8, 1.4, -5.4, -6.0, -7.4, 2.4, 1.55), (-3.2, -0.4, -6.6, -7.8, -9.4, 3.4, 1.6), (-2.6, -2.4, -5.4, -7.0, -8.0, 1.2, 1.6), (-3.0, 2.2, -4.2, -4.6, -5.4, 4.2, 1.15))): ble('bl%d' % i, [q(x0, 2.4, z0), q(x0 - 1.3, -1.0, z0 + 0.4), A(x1, 21.6, z0 + 1.6), A(x2, 13.0, z0 + 3.0), A(x3 + 0.6, 7.0, z0 + 2.2), A(x3, y3, z0 + 2.8)], r, i)
        for i, (x, z, y) in enumerate(((2.9, -0.6, 7.0), (1.6, -2.8, 4.0), (-0.4, -3.2, 3.0))): ble('bd%d' % i, [q(x, 2.4, z), q(x + 0.9, -2.0, z - 0.6), A(x + 1.8, 18.5, z - 2.0), A(x + 2.2, 11.0, z - 3.0), A(x + 2.8, y, z - 3.2)], 1.6, i + 4)
    else:
        # sura com dins de l'aigua: flocs prims que surten junts i es van separant, tots cap amunt i enrere
        for i in range(19):
            a = np.radians(-128 + 256 * i / 18); s, u = np.sin(a), np.cos(a); k = R.uniform(0.85, 1.15); l = (9.5 + 4.5 * abs(np.sin(a * 1.3 + 0.6))) * k; w0 = q(3.4 * s, 1.4 + 3.0 * max(u, -0.3), -1.8 + 0.6 * (i % 3)); o = 1.5 * (1 if i % 2 else -1); z = -1.2 + 1.3 * (i % 3)
            ble('bl%d' % i, [w0, w0 + A(l * 0.26 * s - o * 0.3 * u, l * 0.30 * max(u, 0.05) + 0.8, z * 0.3), w0 + A(l * 0.52 * s + o * u, l * 0.55 * u + 2.2 + 1.2 * abs(s), z * 0.7), w0 + A(l * 0.80 * s - o * 0.7 * u, l * 0.80 * u + 3.2 + 2.6 * abs(s), z), w0 + A(l * 0.98 * s + o * 0.9 * u, l * 1.02 * u + 3.6 + 4.6 * abs(s), z)], 1.02 * k, i)
    # --- braços prims, de màniga molla
    def braç(s, co, wr, d, n, corb_, nom): g.posa('mg' + nom, tub([A(2.9 * s, 20.9, 0.2), (A(2.9 * s, 20.9, 0.2) + co) / 2 + A(0.3 * s, 0.1, 0), co], [1.35, 1.45, 1.6], k=0.5), VEST, w=0.85, res=0.12, pell=mar, brill=0.3); g.posa('av' + nom, tub([co, wr], [0.95, 0.72]), PELL, w=0.8, res=0.1); ma(g, 'ma' + nom, wr, d, n, PELL, 0.80, corb=corb_, sep=12, polze=-s, w=0.65, llarg=1.12)
    def manega(s, co, nom):   # la punta de la màniga penja i degota
        P = [co + A(0.2 * s, 0.4, 0.8), co + A(0.9 * s, -2.0, 0.9), co + A(1.0 * s, -4.4, 0.7), co + A(1.7 * s, -6.6, 0.8)]; fulla(g, 'pm' + nom, P, 1.9, VEST, A(1.0 * s, 0, 0.3), rev=VEST2, plec=0.4, forma=((0, 0.5), (0.3, 0.95), (0.7, 0.7), (1, 0.05)), w=0.8, pell=mar)
    if not v:
        co = A(-7.0, 17.4, 5.0); wr = A(-9.6, 21.0, 7.6); manega(-1, co, 'e'); g.posa('mge', tub([A(-2.9, 20.9, 0.2), co], [1.35, 1.6]), VEST, w=0.85, res=0.12, pell=mar, brill=0.3); d = A(0.30, 1, -0.10); d /= np.linalg.norm(d); m = wr + A(0.9, 1.6, 0.4); c1 = puny(g, 'mae', m, A(1, -0.25, 0.1), m - co, PELL, 0.30, 0.86, ma=-1, w=0.65); g.posa('ave', tub([co, c1], [0.95, 0.72]), PELL, w=0.8, res=0.1)
        # la pinta d'or, enmig dels cabells
        Bp = base(A(0.25, 1, -0.05), A(-0.35, 0.05, 1)); o = m + A(0.2, 0.3, 0.5); w3 = lambda x, y, z=0: o + Bp @ A(x, y, z); g.posa('pinta', placa([(-2.6, 0.2), (-2.4, 1.5), (-1.2, 2.2), (0, 2.6), (1.2, 2.2), (2.4, 1.5), (2.6, 0.2)], 0.3, o, Bp, r=0.08), OR, w=0.7, brill=0.8, res=0.08); [g.posa('pu%d' % i, con(w3(-2.3 + 0.66 * i, 0.4), w3(-2.3 + 0.66 * i, -2.3), 0.2, 0.09), OR, w=0.4, res=0.06, brill=0.6) for i in range(8)]; g.glow(w3(0, 1.2, 0.5), 2.6, '#ffe6a0', 0.3)
        co = A(6.0, 16.6, 3.6); manega(1, co, 'd'); braç(1, co, A(4.2, 13.8, 8.0), (-0.75, -0.25, 0.6), (0.4, 0.75, 0.5), 0.35, 'd')
    else:
        for s, n_ in ((-1, 'e'), (1, 'd')): co = A(7.0 * s, 18.0, 3.4); manega(s, co, n_); braç(s, co, A(11.4 * s, 20.6, 7.4), (0.70 * s, 0.35, 0.62), (-0.2 * s, 0.6, -0.75), 0.08, n_)
        for i, (x, y, r) in enumerate(((-13.0, 12.5, 0.75), (13.4, 13.4, 0.6), (-11.4, 7.4, 0.5), (12.0, 8.0, 0.8), (-14.4, 26.0, 0.55), (14.8, 27.6, 0.6))): p = g.R.T @ A(x, y, 6); g.posa('gota%d' % i, ovoide(p, (r, r * 1.35, r)), AIG, w=0.55, emet=0.5, res=0.08, ombra=0); g.glow(p, r * 2.6, AIG, 0.3)
    return g

NOMS = {'goja': 0, 'goja_a': 1}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
