# El Rellotge de sorra: a dins hi ha un rei que volia una hora més. L'hi van donar tota.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-22, cap=6); FUS, FUS2, OR, SOR, SOR2, OS, VID = '#6d4636', '#4a2f27', '#cfa148', '#e3ab3f', '#b97a26', '#e0d3b6', '#cfe9ee'
    vet = lambda V, N: hexa(FUS) + (hexa(FUS2) - hexa(FUS)) * st(0.0, 0.35, soroll3(V * A(0.25, 1.4, 1.2), 4))[:, None]; T = rot((0, 0, 1), 4); o = A(0, 0, 0); h = lambda *q: T @ A(*q)
    # potes de lleó
    for i, a in enumerate((-58, 22, 100, 190)):
        a = np.radians(a); p = A(np.sin(a) * 6.2, 0, np.cos(a) * 6.2); Q = rot((0, 1, 0), np.degrees(a)); g.posa('pota%d' % i, U(con(p + A(0, 1.0, 0), p + Q @ A(0, 0.9, 1.3), 1.35, 1.1), con(p + A(0, 1.0, 0), h(p[0] * 0.86, 4.2, p[2] * 0.86), 1.2, 1.7), k=0.6), OR, w=0.95, res=0.13, brill=0.4)
        for k in (-1, 0, 1): dit(g, 'du%d%d' % (i, k), [p + Q @ A(0.7 * k, 0.9, 1.4), p + Q @ A(0.95 * k, 0.95, 2.2), p + Q @ A(1.0 * k, 0.5, 2.7)], 0.55, 0.42, OR, '#2b2226', w=0.7, ku=1.2, brill=0.4)
    dis = lambda y, r, s: torn([(0, y - 1.1), (r - 0.6, y - 1.1), (r, y - 0.6), (r - 0.1, y), (r + 0.5, y + 0.3), (r + 0.5, y + 0.9), (r - 0.3, y + 1.3), (0, y + 1.3)][::1], o, T); g.posa('b0', rugos(dis(4.6, 7.4, 1), 0.05, 1.0, 3), FUS, w=1.1, res=0.15, pell=vet); g.posa('b1', rugos(torn([(0, 28.6), (7.2, 28.6), (7.9, 29.0), (7.9, 29.7), (7.3, 30.0), (7.4, 30.8), (6.8, 31.4), (3.4, 31.9), (0, 32.0)], o, T), 0.05, 1.0, 5), FUS, w=1.1, res=0.15, pell=vet)
    for y, r in ((5.0, 7.95), (29.35, 7.95)): g.posa('ll%d' % y, torn([(0, y - 0.28), (r, y - 0.28), (r + 0.08, y), (r, y + 0.28), (0, y + 0.28)], o, T), OR, w=0.55, brill=0.5, res=0.13)
    # corona de dalt
    for i in range(7): a = i * 2 * np.pi / 7 + 0.3; p = h(4.4 * np.sin(a), 31.6, 4.4 * np.cos(a)); g.posa('pc%d' % i, con(p, p + h(0.7 * np.sin(a), 3.0, 0.7 * np.cos(a)), 1.1, 0.15), OR, w=0.8, brill=0.5, res=0.11); g.posa('pb%d' % i, esfera(p + h(0.75 * np.sin(a), 3.3, 0.75 * np.cos(a)), 0.55), '#c8483e', w=0.6, brill=0.6, res=0.09)
    # vidre: només la part de darrere; al davant, les vores i les llums
    pr = np.array([(5.9, 5.6), (6.2, 8.4), (5.6, 11.4), (3.6, 14.4), (1.35, 16.6), (1.0, 17.4), (1.35, 18.2), (3.6, 20.4), (5.6, 23.4), (6.2, 26.0), (5.9, 28.8)]); ys = np.linspace(5.6, 28.8, 60); rr = np.interp(ys, pr[:, 1], pr[:, 0]); from scipy.ndimage import gaussian_filter1d as gf; rr = gf(rr, 1.6, mode='nearest'); cz = g.R.T @ A(0, 0, 1); cx = g.R.T @ A(1, 0, 0); fr = lambda r, y, a: h(0, y, 0) + (cx * np.sin(a) + cz * np.cos(a)) * r
    G = np.array([[fr(r, y, a) for r, y in zip(rr, ys)] for a in np.linspace(np.pi * 0.5, np.pi * 1.5, 40)]); g.posa('darr', graella(G), '#3f5566', rev='#3f5566', w=0, ombra=0, emet=0.45)
    # sorra: munt de baix, embut de dalt i el fil que cau
    fb = lambda y: np.interp(y, ys, rr) - 0.25; g.posa('munt', rugos(torn([(0, 5.7), (fb(5.8), 5.7), (fb(8.0), 8.0), (4.6, 9.2), (2.2, 10.6), (0.6, 11.5), (0, 11.6)], o, T), 0.10, 1.2, 4), SOR, w=0.85, res=0.14, emet=0.12, pell=taques(SOR, SOR2, 1.4, 0.25, 4, 0.14)); L = np.linspace(17.2, 23.6, 12); g.posa('dalt', rugos(torn([(0, 17.0)] + [(max(0.55, fb(y)), y) for y in L] + [(3.6, 22.9), (1.4, 21.4), (0, 20.9)], o, T), 0.08, 1.2, 5), SOR, w=0.85, res=0.13, emet=0.12, pell=taques(SOR, SOR2, 1.4, 0.25, 6, 0.14))
    g.posa('fil', con(h(0, 17.6, 0), h(0.0, 11.2, 0.4), 0.42, 0.5), '#ffd873', w=0.5, emet=0.6, res=0.09, ombra=0)
    # el rei
    c = h(-1.5, 11.4, 2.6); Tc = T @ rot((0, 0, 1), 14) @ rot((0, 1, 0), -14) @ rot((1, 0, 0), -14); _, q = crani(g, 'rei', c, Tc, 0.52, OS, w=0.8, barra=True, ull='#ffb64a', ang=-16)
    Tk = Tc @ rot((0, 0, 1), -12); k_ = lambda *u: c + Tk @ A(*u); g.posa('cor', aro(k_(0, 2.0, -0.3), 1.85, 2.45, 0.55, Tk, 0.1), OR, w=0.75, brill=0.5, res=0.09)
    for i in range(7): a = i * 0.898; g.posa('cp%d' % i, con(k_(2.15 * np.sin(a), 2.3, -0.3 + 2.15 * np.cos(a)), k_(2.7 * np.sin(a), 4.5, -0.3 + 2.7 * np.cos(a)), 0.62, 0.12), OR, w=0.7, brill=0.5, res=0.08); g.posa('cq%d' % i, esfera(k_(2.75 * np.sin(a), 4.7, -0.3 + 2.75 * np.cos(a)), 0.3), '#c8483e', w=0.5, brill=0.6, res=0.06)
    # braç que pica el vidre, i l'altre que surt de la sorra
    w0 = fr(5.35, 12.2, -0.75); os(g, 'av', h(-3.6, 8.2, 3.4), w0 + h(0, -1.6, -0.3), 0.48, OS, w=0.65); d = h(0.05, 1, 0.05); N = -(w0 - h(0, 12.2, 0)); N /= np.linalg.norm(N); g.posa('pal', ovoide(w0 + d * 0.2, (0.9, 1.1, 0.4), base(d, -N)), OS, w=0.7, res=0.09)
    for i in range(4): a = np.radians(-30 + 19 * i); X = np.cross(d, -N); e = d * np.cos(a) + X * np.sin(a) * 1.0; dit(g, 'dr%d' % i, [w0 + d * 0.9 + X * (i - 1.5) * 0.42, w0 + d * 0.9 + X * (i - 1.5) * 0.5 + e * 1.1, w0 + d * 0.9 + X * (i - 1.5) * 0.55 + e * 2.1 + N * 0.35], 0.32, 0.24, OS, w=0.6)
    os(g, 'av2', h(3.0, 8.4, 2.4), h(4.0, 11.8, 3.2), 0.42, OS, w=0.6); [dit(g, 'ds%d' % i, [h(4.0, 12.2, 3.2), h(4.1 + 0.45 * (i - 1), 13.3, 3.2), h(4.0 + 0.7 * (i - 1), 13.9, 3.7)], 0.28, 0.22, OS, w=0.55) for i in range(3)]
    # vores del vidre i llums
    for s in (-1, 1): g.posa('vor%d' % s, tubm(np.array([fr(r, y, np.pi / 2 * s) for r, y in zip(rr, ys)]), 0.26, 8), VID, w=0.8, emet=0.5, ombra=0)
    for i, (a, y0, y1, w_) in enumerate(((-0.95, 21.6, 26.6, 0.42), (-0.62, 24.2, 26.4, 0.26), (-1.05, 7.6, 11.0, 0.34), (0.98, 23.4, 26.6, 0.24), (1.02, 7.8, 9.8, 0.24))): m = (ys > y0) & (ys < y1); C = np.array([fr(r, y, a) for r, y in zip(rr[m], ys[m])]); g.posa('llum%d' % i, tubm(C, w_ * np.sin(np.linspace(0.25, np.pi - 0.25, len(C))), 8), '#ffffff', w=0, emet=1, ombra=0)
    g.posa('coll', torn([(0, 16.7), (1.7, 16.7), (2.0, 17.4), (1.7, 18.1), (0, 18.1)], o, T), OR, w=0.75, brill=0.5, res=0.11)
    # columnes
    for i, a in enumerate((-64, 62, 152, 214)): a = np.radians(a); p = lambda y: h(6.7 * np.sin(a), y, 6.7 * np.cos(a)); g.posa('cn%d' % i, torn([(0, 5.8), (1.0, 5.8), (0.62, 7.6), (0.72, 12.0), (1.15, 14.6), (0.72, 15.8), (1.25, 17.2), (0.72, 18.6), (1.15, 19.8), (0.72, 22.4), (0.62, 26.8), (1.0, 28.6), (0, 28.6)], h(6.7 * np.sin(a), 0, 6.7 * np.cos(a)), T), FUS, w=0.95, res=0.12, brill=0.25, pell=vet)
    g.glow(h(0, 9, 3), 7.0, '#ffb63a', 0.30); g.glow(h(0, 22, 3), 5.0, '#ffb63a', 0.22); return g

NOMS = {'sorra': 0}
if __name__ == '__main__': fes().fes('sorra')
