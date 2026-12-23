# L'Ull: algú li va posar un ferro perquè no pogués parpellejar mai més. Des de llavors ho mira tot, i no perdona ningú.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-24, cap=7); CARN, CARN2, NERV, FE, OR = '#8d5650', '#6d3f40', '#95403c', '#6f6867', '#ffb23e'
    c = A(0, 18.6, 0); T = rot((0, 0, 1), -5) @ rot((1, 0, 0), 3); h = lambda *v: c + T @ A(*v); R0 = 7.9
    def pell(V, N):
        L = (V - c) @ T; th = np.degrees(np.arctan2(np.hypot(L[:, 0], L[:, 1]), L[:, 2])); n1 = soroll3(V / 0.7, 3); ang = np.arctan2(L[:, 1], L[:, 0]); o = np.outer(np.ones(len(V)), hexa('#eadcc6')); b = st(36, 66, th + 6 * n1)[:, None]; o = o * (1 - b) + hexa('#c98a76') * b
        ir = th < 29.5; t = np.clip((th - 7) / 22, 0, 1); f = 0.5 + 0.5 * np.sin(ang * 17 + 2 * n1); q = hexa('#ffd569') * (1 - t[:, None]) + hexa('#d8481f') * t[:, None]; q = q * (0.84 + 0.2 * f[:, None]); o[ir] = q[ir]; o[(th > 26.6) & (th < 31)] = hexa('#4a1713'); o[(np.abs(L[:, 0]) / 1.05) ** 1.5 + (np.abs(L[:, 1]) / 3.3) ** 1.5 < 1] = hexa('#12070a'); return o
    g.posa('ull', esfera(c, R0), '#eadcc6', w=0.75, res=0.12, brill=0.0, pell=pell, omb=0.75)
    for x, y, a, b in ((-2.6, 3.0, 1.5, 0.75), (2.4, -2.5, 0.55, 0.4)): p, n = toca(esfera(c, R0), h(x, y, 0), T @ A(0, 0, -1)); g.posa('llu%d' % (x * 10), ovoide(p, (a, b, 0.16), base(T @ A(0.7, 1, 0), n)), '#fffaf0', w=0, emet=1, res=0.07)
    R = np.random.default_rng(5)
    for i in range(15):
        a = R.uniform(0, 6.28); L = []; ph = R.uniform(0, 6)
        for t in np.linspace(0, 1, 12): th = np.radians(74 - (36 + 6 * (i % 3)) * t); b = a + 0.13 * np.sin(t * 9 + ph) + 0.1 * t; L.append(h(np.sin(th) * np.cos(b) * R0 * 1.004, np.sin(th) * np.sin(b) * R0 * 1.004, np.cos(th) * R0 * 1.004))
        g.raya(L, 0.24 if i % 3 else 0.34, c='#a5322b', marge=0.5)
    # parpelles obertes a la força
    par = treu(U(esfera(c, 9.1), ovoide(h(0, 0, -2.5), (8.8, 8.6, 8.6), T), k=1.0), esfera(c, 8.0), ovoide(h(0, 0.1, 9.5), (7.6, 6.0, 9.6), T), k=0.5); g.posa('parp', rugos(par, 0.16, 1.5, 6), CARN, w=1.05, res=0.16, rev=CARN2, pell=taques(CARN, CARN2, 2.2, 0.22, 4, 0.16))
    for i, (y, a0, a1) in enumerate(((7.4, -50, 46), (8.3, -36, 30), (-7.2, -44, 48))):
        g.raya([toca(par, h(np.sin(np.radians(a)) * 8.6, y - (1 - np.cos(np.radians(a))) * y * 0.8, 0), T @ A(0, 0, -1))[0] for a in np.linspace(a0, a1, 14)], 0.3, marge=0.7)
    # el ferro: cèrcol, ganxos i cargols
    o = h(0, 0, 4.2); g.posa('cercol', anella(o, 9.5, 0.62, T @ A(0, 0, 1)), FE, w=0.95, brill=0.4)
    for i, a in enumerate((62, 118, 180, 242, 298, 0)):
        r = np.radians(a); u = lambda k, z: h(np.cos(r) * k, np.sin(r) * k, z); k1 = 7.4 if a in (0, 180) else 5.9
        g.posa('gan%d' % i, tubm(corba([u(9.5, 4.3), u(8.8, 6.4), u(k1 + 0.8, 7.4), u(k1 - 0.2, 6.9), u(k1 - 0.4, 5.6)], pas=7), np.linspace(0.52, 0.3, 29), 9), FE, w=0.7, brill=0.4); g.posa('car%d' % i, ovoide(u(9.7, 4.9), (0.95, 0.95, 0.7), T), '#8c8481', w=0.65, brill=0.4, res=0.1); g.raya([u(9.7, 5.65) + T @ A(-0.5, -0.3, 0), u(9.7, 5.65) + T @ A(0.5, 0.3, 0)], 0.26, marge=0.4)
    # nervis que fan de potes
    g.posa('tronc', rugos(tub([(0, 11.4, -1.2), (0, 7.6, -0.8), (0, 4.6, -0.4)], [3.6, 2.4, 2.1], k=1.0), 0.18, 1.0, 5), NERV, w=1.0, res=0.15, pell=taques(NERV, '#742f33', 1.4, 0.15, 7, 0.15))
    for i, (a, r, l) in enumerate(((-88, 8.4, 1.0), (-38, 7.6, 1.6), (22, 7.8, 1.4), (74, 8.8, 0.6), (150, 6.6, 0.4), (-150, 6.4, 0.4))):
        s = np.radians(a); u = lambda k, y, e=0.0: A(np.sin(s + e) * k, y, np.cos(s + e) * k); P = corba([A(0, 6.6, -0.6), u(2.8, 5.4), u(5.0, 2.6), u(r, 0.8, 0.1), u(r + 2.2, 0.55, 0.34), u(r + 2.6, 1.5 + l, 0.62)], pas=8); r_ = np.interp(np.linspace(0, 1, len(P)), [0, 0.4, 1], [1.5, 1.15, 0.12]); g.posa('nerv%d' % i, tubm(P, r_, 11), NERV if i % 2 else '#84393a', w=0.9); anells(g, P, r_, 6, 0.2, ini=10)
    cadena(g, 'cad', corba([h(-9.6, -2.0, 4.0), (-11.4, 11.0, 4.6), (-11.8, 6.6, 5.2), (-11.0, 2.6, 5.8)], pas=8), FE, 1.35, w=0.6)
    g.glow(h(0, 0, 8.2), 7.5, '#ff7a24', 0.34); return g

NOMS = {'ull': 0}
if __name__ == '__main__': fes().fes('ull')
