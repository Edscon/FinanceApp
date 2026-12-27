# El Reflex: ets tu, però amb ganes de sortir. Ha après a obrir el mirall des de dins.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-20, cap=6, U=50, y0=43.6); FOSC, FOSC2, ROSA, CLAR, OR = '#33203f', '#4b2e58', '#ff5fd0', '#ffd6f5', '#b58b48'
    # el tros de mirall
    o = A(-1.6, 0.4, -3.4); B = base((-0.03, 1, -0.10), (0.05, 0.10, 1)); q = lambda x, y, z=0.0: o + B @ A(x, y, z); P = np.array([(-8.0, 0), (8.6, 0), (9.8, 7.0), (7.6, 14.0), (9.6, 22.0), (3.6, 32.4), (-0.6, 28.0), (-5.0, 35.0), (-9.8, 24.0), (-7.8, 13.0), (-9.8, 5.6)])
    def vid(V, N):
        L = (V - o) @ B; d = np.hypot((L[:, 0] - 1.0) / 1.0, (L[:, 1] - 14.0) / 1.35); t = st(11.0, 2.5, d + 0.7 * soroll3(V / 2.0, 3))[:, None]; c = hexa('#3b2470') * (1 - t) + hexa('#e04ec0') * t; u = L[:, 0] * 0.78 + L[:, 1] * 0.62
        for k, w_ in ((20.0, 1.5), (23.4, 0.5), (7.0, 0.9)): b = 0.55 * st(w_ + 0.12, w_ - 0.12, np.abs(u - k))[:, None]; c = c * (1 - b) + hexa(CLAR) * b
        return c
    nu = v == 1   # ja és fora: del mirall només en porta els bocins que se li han quedat enganxats
    if not nu: g.posa('vidre', placa(P, 0.8, o, B, r=0.05, bisell=0.55), '#7a3aa8', w=1.15, res=0.15, emet=0.7, pell=vid, ombra=0)
    R = np.random.default_rng(5)
    for a in () if nu else (75, 112, 150, 28, 200, -20):
        a = np.radians(a); L = []; p = A(1.0 + 3.4 * np.cos(a), 14 + 4.4 * np.sin(a))
        for _ in range(9):
            if abs(p[0]) > 8.6 or not 0.8 < p[1] < 30: break
            L.append(q(p[0], p[1], 0.85)); a += R.uniform(-0.32, 0.32); p = p + A(np.cos(a), np.sin(a)) * 1.7
        if len(L) > 2: g.raya(L, 0.32, c='#ffe3f8', marge=0.8)
    # restes del marc
    for i, (x, y, w_, h_, a) in enumerate(() if nu else ((-0.2, 0.9, 10.4, 1.3, 0), (-9.9, 5.0, 1.3, 4.6, 6), (10.2, 3.6, 1.3, 3.2, -8))): g.posa('marc%d' % i, rugos(caixa(q(x, y, 0.4), (w_, h_, 1.3), 0.45, B @ rot((0, 0, 1), a)), 0.10, 1.0, i), OR, w=1.0, brill=0.4, res=0.15, pell=taques(OR, '#7a5a34', 1.6, 0.22, 4 + i, 0.1))
    for i, (x, y) in enumerate(() if nu else ((-9.4, 1.0), (9.6, 1.0), (0, 1.0))): g.posa('ros%d' % i, ovoide(q(x, y, 1.9), (1.5, 1.5, 0.8), B), '#cda356', w=0.8, brill=0.5, res=0.12); g.posa('rosc%d' % i, ovoide(q(x, y, 2.6), (0.62, 0.62, 0.5), B), ROSA, w=0.55, emet=0.8, res=0.08)
    # el que surt: tronc, caputxa i somriure
    cos = tub([(0.2, 9.4, -3.0), (0.6, 12.0, 0.6), (1.4, 15.6, 3.2)] if not nu else [(-0.6, 8.6, 0.0), (0.2, 12.0, 1.4), (1.4, 15.6, 3.2)], [4.2, 4.3, 4.4], k=1.6); g.posa('cos', rugos(cos, 0.10, 1.2, 4), FOSC, w=1.05, res=0.16, pell=taques(FOSC, FOSC2, 2.0, 0.2, 5, 0.14))
    c = A(2.2, 21.0, 6.0); T = rot((0, 1, 0), 6) @ rot((0, 0, 1), -10) @ rot((1, 0, 0), 14); h = lambda *k: c + T @ A(*k); cap = U(ovoide(h(0, 0, 0), (5.4, 5.2, 5.0), T), con(h(0, 3.0, -1.6), h(-1.2, 8.2, -5.0), 3.6, 0.9), con(h(-1.2, 8.2, -5.0), h(-3.2, 9.4, -7.4), 0.95, 0.12), k=1.4); cap = treu(cap, ovoide(h(0, -0.6, 4.4), (4.1, 4.2, 3.2), T), k=0.4); g.posa('capu', rugos(cap, 0.09, 1.2, 3), FOSC2, w=1.1, res=0.15, rev='#1a0e26'); g.posa('cara', ovoide(h(0, -0.5, 1.2), (4.2, 4.3, 2.6), T), '#170b22', w=0, pla=1, res=0.15)
    g.posa('coll', rugos(torn([(2.6, -5.6), (5.0, -5.8), (5.8, -4.4), (5.2, -3.4), (3.6, -3.6)], c, T), 0.14, 1.2, 5), '#5f3470', w=0.95, res=0.15)
    for s in (-1, 1):
        g.posa('ull%d' % s, placa([(-1.3, -0.3), (0.9, -0.75), (1.4, 0.0), (-0.9, 0.85)] if s < 0 else [(-0.9, -0.75), (1.3, -0.3), (0.9, 0.85), (-1.4, 0.0)], 0.3, h(1.75 * s, 0.9, 4.0), T, r=0.1, suau=True), '#fff0fb', w=0, emet=1, res=0.07); g.glow(h(1.75 * s, 0.9, 4.6), 3.0, ROSA, 0.5)
    b = [(-3.2, -0.4), (-1.8, -1.35), (0, -1.65), (1.8, -1.35), (3.2, -0.4), (2.5, -2.4), (1.2, -3.4), (-1.2, -3.4), (-2.5, -2.4)]; g.posa('boca', placa(b, 0.25, h(0, -0.3, 3.8), T, r=0.05), ROSA, w=0, emet=1, res=0.07)
    for i, x in enumerate(np.linspace(-2.4, 2.4, 7)): y = -0.95 - 0.7 * np.cos(x * 0.6); g.posa('dd%d' % i, placa([(-0.42, 0.05), (0.42, 0.05), (0, -0.95)], 0.12, h(x, y, 4.15), T, r=0.02), '#fff5fd', w=0, emet=1, res=0.05); i % 2 or g.posa('de%d' % i, placa([(-0.4, 0), (0.4, 0), (0, 0.8)], 0.12, h(x * 0.78, -3.55 + 0.16 * x * x, 4.15), T, r=0.02), '#fff5fd', w=0, emet=1, res=0.05)
    # una mà agafa la vora; l'altra ja et busca
    for i in range(0 if nu else 4): y = 19.6 - 1.5 * i; e = -8.9 + 0.12 * i; dit(g, 'dv%d' % i, [q(e - 0.9, y, -1.4), q(e - 1.1, y, 0.8), q(e + 0.5, y - 0.1, 1.75), q(e + 2.4, y - 0.3, 1.5)], 0.72, 0.42, FOSC2, '#ffb8ec', w=0.8, ku=1.2)
    if nu:
        g.posa('br1', tub([(-2.8, 16.2, 2.0), (-7.2, 13.6, 1.0), (-9.0, 16.4, 4.6)], [2.0, 1.7, 1.2], k=0.5), FOSC, w=1.0, res=0.14); ma(g, 'ma1', (-9.2, 16.8, 4.8), (-0.30, 0.74, 0.60), (0.2, 0.5, -0.8), FOSC2, 1.10, corb=0.34, sep=22, urpa='#ffb8ec', polze=1, w=0.85)
        # la capa, estripada, i els bocins de mirall que hi porta clavats
        for i, (a, l) in enumerate(((-78, 9.4), (-44, 11.6), (-10, 10.0), (26, 11.2), (62, 9.0))): d = A(np.sin(np.radians(a)), 0, -np.cos(np.radians(a))); f = A(0.8, 15.6, 1.0); fulla(g, 'cp%d' % i, [f + d * 3.2, f + d * 5.4 + A(0, -4.4, 0), f + d * 6.4 + A(0, -4.4 - l * 0.45, 0), f + d * 7.8 + A(0, -3.0 - l, -0.6)], 3.0, ('#5f3470', FOSC2)[i % 2], d, rev='#1f1229', nervi=0, w=0.85, forma=((0, 0.7), (0.4, 1.0), (0.75, 0.8), (1, 0.06)), ona=0.12)
        for i, (x, y, z, k, a) in enumerate(((-4.4, 18.6, 4.6, 1.5, 24), (5.6, 18.0, 5.0, 1.2, -30), (-3.4, 11.4, 5.4, 1.3, 70), (3.6, 10.0, 5.8, 1.0, 10), (-1.0, 26.6, 3.4, 1.2, -12))): g.posa('boc%d' % i, placa([(-0.8 * k, -0.9 * k), (0.9 * k, -0.5 * k), (0.2 * k, 1.9 * k)], 0.35, A(x, y, z), rot((0, 0, 1), a) @ rot((1, 0, 0), -14), r=0.03, bisell=0.2), CLAR, w=0.6, emet=0.7, brill=0.8, res=0.08)
    else: g.posa('br1', tub([(-2.8, 16.2, 2.0), (-7.0, 14.2, -0.4), (-9.4, 15.6, -3.0)], [2.0, 1.7, 1.2], k=0.5), FOSC, w=1.0, res=0.14)
    sh, co, wr = A(5.2, 16.0, 3.4), A(9.6, 12.6, 6.0), A(10.6, 14.6, 9.4); g.posa('br2', tub([sh, co, wr], [2.1, 1.8, 1.35], k=0.5), FOSC, w=1.0, res=0.14); ma(g, 'ma2', wr, (0.34, 0.62, 0.72), (-0.15, 0.62, -0.7), FOSC2, 1.15, corb=0.34, sep=22, urpa='#ffb8ec', polze=-1, w=0.85)
    # una cama ja és a fora
    if nu: g.posa('cuix2', tub([(-2.2, 8.8, -0.6), (-3.8, 5.6, -1.6), (-4.4, 2.6, -3.0)], [2.8, 2.2, 1.6], k=0.6), FOSC, w=1.0, res=0.15); bota(g, 'bot2', (-4.4, 0, -2.8), -8, FOSC2, 1.25, 2.4)
    g.posa('cuixa', tub([(1.6, 9.4, -1.6), (2.8, 8.2, 5.0), (2.9, 3.0, 5.6)], [2.9, 2.3, 1.6], k=0.6), FOSC, w=1.0, res=0.15); bota(g, 'bota', (2.9, 0, 5.8), 14, FOSC2, 1.25, 2.4)
    g.fanal((0.5, 15, -0.6), ROSA, 0.8, 8.0); g.fanal((-7, 24, 5), ROSA, 0.7, 9.0); g.glow((0, 15, -1), 15.0, ROSA, 0.24 if not nu else 0.12); return g

NOMS = {'reflex': 0, 'reflex_nu': 1}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
