# El Tritó: aguanta tres glops d'aigua a la boca i no pensa empassar-se'ls. Li diuen maleducat; ell en diu punteria.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-26, cap=8); BLAU, BLAU2, PAN, GAN, FE, AIG = '#4f8487', '#2f5560', '#d98f4e', '#c2505c', '#8b8a88', '#8fe6e0'
    pell = lambda V, N, y0=0.40: (lambda t, u: (hexa(BLAU) * (1 - u) + hexa(BLAU2) * u) * (1 - t) + (hexa(PAN) * (1 - 0.62 * st(0.50, 0.58, soroll3(V / 0.85, 12))[:, None]) ) * t)(st(y0, y0 + 0.12, N[:, 2] - np.abs(V[:, 0]) * 0.055 + 0.08 * soroll3(V / 1.5, 5))[:, None], st(0.2, 0.36, soroll3(V / 1.7, 8))[:, None])
    # cua amb aleta
    P = corba([(0, 5.0, -3.6), (-4.8, 2.4, -6.4), (-10.6, 2.4, -5.0), (-14.4, 6.2, -3.0), (-14.0, 11.6, -3.2)], pas=10); r = np.interp(np.linspace(0, 1, len(P)), [0, 0.5, 1], [3.2, 1.9, 0.25]); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; U_ = np.cross(np.cross(T, A(0.25, 1, 0.1)), T) if False else np.stack([-T[:, 1], T[:, 0], 0 * T[:, 0]], 1); U_ /= np.maximum(np.linalg.norm(U_, axis=1), 1e-6)[:, None]
    for e in (-1, 1): G = np.stack([P + U_ * e * (r * 0.7)[:, None], P + U_ * e * (r * 0.8 + 1.0 + 1.2 * np.sin(np.linspace(0, np.pi, len(P))) + 0.35 * np.abs(np.sin(np.arange(len(P)) * 0.62)))[:, None]], 1); G = np.stack([G[:, 0] * (1 - k) + G[:, 1] * k for k in np.linspace(0, 1, 6)], 1); g.posa('ale%d' % e, graella(G[2:]), GAN, rev=GAN, w=0.8); [g.raya([G[i, 0], G[min(i + 2, len(P) - 1), 4]], 0.2, marge=0.6) for i in range(6, len(P) - 3, 3)]
    g.posa('cua', tubm(P, r, 14), BLAU, w=1.0, pell=taques(BLAU, BLAU2, 1.7, 0.2, 8, 0.1), brill=0.35)
    for s in (-1, 1):
        g.posa('cuixa%d' % s, ovoide((4.2 * s, 4.0, 0.2), (2.7, 3.6, 3.3)), BLAU, w=0.95, res=0.16, brill=0.3, pell=taques(BLAU, BLAU2, 1.7, 0.2, 8, 0.1)); q = A(4.4 * s, 0, 1.4 + 0.5 * s); Q = rot((0, 1, 0), 24 * s); g.posa('peu%d' % s, con(q + A(0, 0.8, -0.8), q + Q @ A(0, 0.6, 1.8), 1.15, 0.95), BLAU, w=0.85, res=0.13, brill=0.3)
        for k in (-1, 0, 1): dit(g, 'dp%d%d' % (s, k), [q + Q @ A(0.6 * k, 0.6, 1.6), q + Q @ A(1.25 * k, 0.6, 3.2), q + Q @ A(1.75 * k, 0.35, 4.4)], 0.5, 0.52, BLAU, w=0.75)
    cos = U(ovoide((0, 7.4, 0.2), (6.2, 6.4, 5.8)), ovoide((0, 13.0, 0.2), (5.2, 4.6, 4.8)), k=2.2); g.posa('cos', cos, BLAU, w=1.1, res=0.17, brill=0.35, pell=pell)
    # cap ample, galtes inflades
    c = A(0.3, 20.0, 1.8); T = rot((0, 0, 1), 5) @ rot((1, 0, 0), 5); h = lambda *q: c + T @ A(*q); cap = U(ovoide(c, (6.8, 4.9, 5.8), T), *[ovoide(h(4.0 * s, -1.6, 2.6), (3.5, 3.2, 3.4), T) for s in (-1, 1)], k=1.0); lla = [h(np.cos(a) * 1.25, -1.9 + np.sin(a) * 0.95, 0) for a in np.linspace(0, 2 * np.pi, 14, endpoint=False)]
    g.posa('cap', cap, BLAU, w=1.15, res=0.16, brill=0.45, pell=lambda V, N: (lambda t, u: (hexa(BLAU) * (1 - u) + hexa(BLAU2) * u) * (1 - t) + hexa('#e0a063') * t)(st(-0.15, 0.10, -(N @ (T @ A(0, 1, 0))) - 0.25 - 0.04 * np.abs(((V - c) @ T)[:, 0]) + 0.08 * soroll3(V / 1.2, 5))[:, None], st(0.2, 0.36, soroll3(V / 1.7, 8))[:, None]))
    p, n = toca(cap, h(0, -1.7, 0), T @ A(0, 0, -1)); B = base(T @ A(0, 1, 0), n); g.posa('llavis', anella(p + B @ A(0, 0, 0.25), 1.15, 0.62, B[:, 2], (1.15, 0.9)), '#c98a55', w=0.85, brill=0.4); g.posa('forat', ovoide(p + B @ A(0, 0, 0.15), (1.1, 0.85, 0.2), B), '#1d2a30', w=0, pla=1, res=0.08)
    ag = corba([p + B @ A(0, 0, 0.4), p + B @ A(0.3, -0.2, 2.2), p + B @ A(0.5, -1.8, 3.8), p + B @ A(0.5, -3.8, 4.4)], pas=8); g.posa('raig', tubm(ag, np.linspace(0.72, 0.42, 25), 10), AIG, w=0.6, emet=0.55, brill=0.6, ombra=0); [g.posa('go%d' % i, ovoide(p + B @ A(*q), (r_, r_ * 1.35, r_), B), AIG, w=0.55, emet=0.55, brill=0.6, res=0.08, ombra=0) for i, (q, r_) in enumerate((((0.6, -5.6, 4.4), 0.6), ((1.7, -2.6, 5.0), 0.38), ((-0.6, -4.6, 5.0), 0.34)))]; g.glow(p + B @ A(0.4, -2.0, 4), 5.0, '#7fe0d8', 0.36); g.fanal(p + B @ A(0.4, -2.0, 6), '#7fe0d8', 0.55, 4.5)
    for s in (-1, 1):
        u, n = toca(cap, h(4.3 * s, 2.1, 0), T @ A(0, 0, -1)); n = n + T @ A(0.2 * s, 0.1, 0.3); Be = base(T @ A(0, 1, 0), n); e = u - Be @ A(0, 0, 0.7); g.posa('ull%d' % s, esfera(e, 1.65), '#f0e2c2', w=0.85, res=0.1, brill=0.4, omb=0.5); g.posa('nin%d' % s, ovoide(e + Be @ A(-0.15 * s, -0.25, 1.5), (0.55, 0.72, 0.25), Be), '#12161a', w=0, pla=1, omb=0, res=0.06); g.posa('par%d' % s, comu(esfera(e, 2.0), pla(e + Be @ A(0, 0.12, 0), Be @ rot((0, 0, 1), 20 * s) @ A(0, -1, 0))), BLAU2, w=0.9, res=0.1)
        for j in (0.75, -0.75): pass
        # ganyes de ploma
        for k, (dy, dz, a, l) in enumerate(((1.8, -1.0, 38, 7.0), (0.0, -1.6, 12, 7.4), (-1.8, -1.6, -14, 6.2))):
            r_ = np.radians(a); d = T @ A(np.cos(r_) * s, np.sin(r_) + 0.12, -0.25); o = h(5.6 * s, dy, dz); C = corba([o, o + d * l * 0.5 + A(0, 0.7, 0), o + d * l + A(0.2 * s, 1.8, 0)], pas=9); g.posa('gan%d%d' % (s, k), tubm(C, np.linspace(0.85, 0.2, len(C)), 10), GAN, w=0.8, brill=0.3)
            for i in range(4, len(C) - 1, 2):
                for e in (-1, 1): t = C[i + 1] - C[i]; t /= np.linalg.norm(t); w_ = np.cross(t, A(0, 0, 1)); w_ /= np.linalg.norm(w_); q = C[i]; g.posa('plo%d%d%d%d' % (s, k, i, e), con(q, q + w_ * e * 1.35 + t * 1.0, 0.34, 0.14), '#d9707a', w=0.5, res=0.1)
    for i in range(6): y = 4.5 - 0.0 * i; a = -0.6 + 0.42 * i; p_ = h(0.0, 4.5 * np.cos(a * 0.9), -5.2 * np.sin(a) - 0.2); d = T @ A(0, np.cos(a), -np.sin(a)); g.posa('cre%d' % i, con(p_ - d * 0.3, p_ + d * (2.6 - 0.25 * i) + T @ A(0, 0, -1.0), 0.95, 0.1), GAN, w=0.75, res=0.12)
    # trident i mà a la panxa
    m = A(-8.6, 11.6, 5.6); d = A(-0.10, 1, -0.06); d /= np.linalg.norm(d); Bt = base(d, (0.4, 0, 1)); g.posa('pal', con(m - d * 11.0, m + d * 12.0, 0.5, 0.46), '#6d5038', w=0.8, res=0.12); o = m + d * 12.0; g.posa('creu', tubm(corba([o + Bt @ A(-3.0, 2.0, 0), o + Bt @ A(-2.4, 0.4, 0), o, o + Bt @ A(2.4, 0.4, 0), o + Bt @ A(3.0, 2.0, 0)], pas=7), 0.5, 9), FE, w=0.8, brill=0.4)
    for x, l in ((-3.0, 5.2), (0, 7.4), (3.0, 5.2)): g.posa('pu%d' % x, placa([(-0.42, 0), (0.42, 0), (0.42, l - 2.6), (1.15, l - 2.3), (0, l), (-1.15, l - 2.3), (-0.42, l - 2.6)], 0.36, o + Bt @ A(x, 1.6 if x else 0, 0), Bt, r=0.08), FE, w=0.8, brill=0.4, res=0.1)
    sh, co = A(-4.6, 14.6, 1.0), A(-8.6, 11.2, 0.6); c1 = puny(g, 'ma1', m, d, m - co, BLAU, 0.5, 1.02, dits=3, w=0.8, ma=1); g.posa('br1', tub([sh, co, c1], [1.7, 1.45, 1.05], k=0.5), BLAU, w=0.95, res=0.13, brill=0.35)
    sh, co, wr = A(4.8, 14.4, 1.0), A(8.4, 10.2, 1.6), A(5.8, 7.8, 5.0); g.posa('br2', tub([sh, co, wr], [1.7, 1.45, 1.05], k=0.5), BLAU, w=0.95, res=0.13, brill=0.35); ma(g, 'ma2', wr, (-0.82, 0.12, 0.45), (0.25, 0.1, 1), BLAU, 0.95, corb=0.25, sep=18, dits=3, polze=1, w=0.8, brill=0.3)
    return g

NOMS = {'trito': 0}
if __name__ == '__main__': fes().fes('trito')
