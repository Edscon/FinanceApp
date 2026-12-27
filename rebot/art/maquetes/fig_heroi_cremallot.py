# El Cremallot: l'últim ciri d'una catedral. Tots els altres es van apagar resant; ell es va emprenyar. Es va fonent, i com més es fon, més crema.
import sys
from heroi import *
CER, CER2, CER3, LLA, LLA2, NEG, LL, VEL, VEL2 = '#f0dfb6', '#c79a63', '#fff6dc', '#cf9a45', '#7d5426', '#2a1410', '#ffb648', '#7d2f3a', '#4c1b2b'
FOC = ('#ff7a1e', '#ffc24a', '#fff6d6')
cera = lambda s, y0=0, y1=30: lambda V, N: (lambda b, k: b + (hexa('#ffd28a') - b) * k)(hexa(CER) + (hexa(CER2) - hexa(CER)) * st(0.0, 0.42, soroll3(V * A(0.6, 0.22, 0.6), s))[:, None] * 0.8, (st(y0, y1, V[:, 1]) * 0.75)[:, None])

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=64, y0=49.5, alt=56); dz = tria(pose, q=0, a=0.6, f=-1.6, c=0.5, d=0.5); dy = tria(pose, q=0, a=0.6, f=-0.6, c=-0.3, d=-0.3); dx = tria(pose, q=0, a=0.8, f=-1.8, c=0.4, d=-0.4); o = A(dx, dy, dz); inc = tria(pose, q=-3, a=-7, f=10, c=-5, d=-2); T0 = rot((0, 0, 1), inc) @ rot((1, 0, 0), tria(pose, q=3, a=6, f=-7, c=5, d=5)); w = lambda *q: A(0, 5, 0) + o * 0.3 + T0 @ (A(*q) - A(0, 5, 0)); R = np.random.default_rng(5)
    for s, (p, a, ta) in zip((-1, 1), peus(pose, 3.2, 3.6)):
        n0 = marca(g); Q = rot((0, 1, 0), a); b = A(p[0], 0, p[2]); g.posa('peu%d' % s, comu(U(con(b + A(0, 1.5, 0), b + Q @ A(0, 1.0, 3.6), 1.9, 1.5), con(b + A(0, 1.2, 0), A(2.6 * s, 6.5, 0) + o * 0.3, 1.8, 2.2), k=0.8), pla((0, 0.05, 0), (0, -1, 0))), CER, w=1.0, res=0.13, pell=cera(3 + s))
        if ta: mou(g, n0, Q @ rot((1, 0, 0), ta * 0.6) @ Q.T, b + Q @ A(0, 0, 3.4), A(0, p[1] * 0.35, 0))
    # el cos: un ciri gruixut que s'eixampla de baix, ple de regalims
    prof = [(0, 3.0), (7.4, 3.0), (8.0, 4.0), (6.9, 6.0), (6.2, 9.0), (5.9, 14.0), (5.7, 19.0), (5.9, 23.4), (6.3, 25.0), (5.6, 26.0), (0, 25.2)]; cos = torn(prof, w(0, 0, 0) - T0 @ A(0, 0, 0), T0, suau=True); regs = []
    for i in range(17):
        a = 2 * np.pi * (i + R.uniform(-0.25, 0.25)) / 17; y1 = R.uniform(5, 17) if i % 2 else R.uniform(12, 20); y0 = 25.6 if i % 3 else R.uniform(16, 22); rr = lambda y: np.interp(y, [3, 6, 9, 14, 19, 23.4, 25.6], [7.6, 6.9, 6.2, 5.9, 5.7, 5.9, 6.2]); q = lambda y, k=0.15: w(np.sin(a) * (rr(y) + k), y, np.cos(a) * (rr(y) + k)); rg = R.uniform(0.75, 1.15)
        regs += [con(q(y0), q((y0 + y1) / 2), rg * 0.9, rg * 0.8), con(q((y0 + y1) / 2), q(y1), rg * 0.8, rg), ovoide(q(y1 - 0.4, 0.3), (rg * 1.25, rg * 1.6, rg * 1.25))]
    baix = [ovoide(w(np.sin(a) * 7.6, 3.4 + R.uniform(-0.6, 0.4), np.cos(a) * 7.2), (R.uniform(1.6, 2.4), R.uniform(1.3, 2.0), R.uniform(1.6, 2.4))) for a in np.linspace(0, 2 * np.pi, 11)[:-1]]
    # la cara, buidada i encesa per dins
    tan = pose == 'f'; cara = lambda x, y, z=0: w(x, 19.6 + y, 6.2 + z); al = np.array([(-1.9, 1.6), (0.2, 0.7), (1.7, -0.5), (1.2, -1.5), (-0.6, -1.2), (-1.7, -0.1)]) * (A(1, 1) if not tan else A(1.05, 0.45)); ulls = [placa([(x * -s, y) for x, y in al][::1 if s < 0 else -1], 2.4, cara(2.35 * s, 0.6, -0.4), T0, r=0.1) for s in (-1, 1)]
    bo = [(-3.2, 0.4), (-2.0, -0.1), (-1.5, 0.5), (-0.7, -0.35), (0.1, 0.35), (0.8, -0.35), (1.5, 0.45), (2.1, -0.1), (3.2, 0.6), (2.5, -1.3), (0.9, -2.1), (-1.0, -2.1), (-2.5, -1.4)] if pose != 'f' else [(-1.7, -0.2), (-0.6, 0.6), (0.8, 0.5), (1.6, -0.4), (0.7, -1.4), (-0.8, -1.4)]; boca = placa([(x * (1.15 if pose == 'a' else 0.92), y * (1.35 if pose == 'a' else 0.85)) for x, y in bo][::-1], 2.4, cara(0, -3.3, -0.4), T0, r=0.08)
    cc = U(cos, *regs, *baix, k=0.55); g.posa('cos', treu(cc, *ulls, boca, k=0.12), CER, w=1.25, res=0.15, rev='#ffcf6a', pell=lambda V, N: (lambda C, d: C + (hexa('#ffb040') - C) * st(5.4, 2.6, d)[:, None] * 0.75)(cera(5, 16, 30)(V, N), np.linalg.norm((V - cara(0, -1, 0)) * A(0.72, 0.9, 1), axis=1)))
    g.posa('dins', ovoide(cara(0, -1.0, -3.2), (4.7, 5.4, 1.9), T0), '#ffc24a', w=0, emet=1, ombra=0, res=0.2, pell=lambda V, N: (lambda d: hexa('#fff8dc') + (hexa('#ffb53a') - hexa('#fff8dc')) * st(1.0, 3.4, d)[:, None] + (hexa('#e0641a') - hexa('#ffb53a')) * st(3.2, 5.6, d)[:, None])(np.linalg.norm((V - cara(0, -0.6, -2)), axis=1))); g.glow(cara(0, -0.8, 1.4), 7.2, LL, 0.55); g.fanal(cara(0, -1, 6.0), LL, 0.8, 9.0)
    # el plat de llautó, com una gorgera, i la nansa
    pl = w(0, 13.0, 0); g.posa('plat', aro(pl, 5.6, 9.6, 0.42, T0, 0.2), LLA, w=1.1, brill=0.5, res=0.14, pell=drap(LLA, LLA2, 4, 0.5, 0.1, 0.5)); g.posa('vora', aro(pl + T0 @ A(0, 0.5, 0), 8.9, 9.9, 0.75, T0, 0.25), LLA, w=1.0, brill=0.55, res=0.13); g.posa('coll', aro(pl - T0 @ A(0, 0.9, 0), 5.4, 6.9, 0.8, T0, 0.25), LLA2, w=0.9, brill=0.4, res=0.13)
    for i in range(7): a = 2 * np.pi * (i + 0.3) / 7; q = pl + T0 @ A(np.sin(a) * 9.4, 0.3, np.cos(a) * 9.4); L = R.uniform(1.6, 4.0); g.posa('deg%d' % i, U(con(q, q - T0 @ A(0, L, 0), 0.85, 0.55), ovoide(q - T0 @ A(0, L + 0.3, 0), (0.8, 1.1, 0.8)), k=0.4), CER, w=0.85, res=0.11, pell=cera(9 + i))
    # la cabellera de foc, i el ble
    top = w(0, 25.2, 0); g.posa('bas', torn([(0, -0.4), (4.4, -0.4), (4.4, 0.2), (0, 0.2)], top, T0), '#ffd88a', w=0, emet=0.9, res=0.2, ombra=0); g.posa('ble', tubm(corba([top, top + T0 @ A(0.2, 1.8, 0), top + T0 @ A(0.9, 3.4, 0.2)], pas=6), 0.55, 8), NEG, w=0.8); h = tria(pose, q=14.0, a=18.5, f=8.0, c=13.0, d=13.6); ic = tria(pose, q=0.10, a=-0.10, f=0.42, c=0.20, d=0.16); flama3(g, 'fl', top + T0 @ A(0, -0.4, 1.6), h, FOC, 1.15, ic); g.glow(top + A(0, h * 0.36, 1), h * 0.95, LL, 0.5); g.fanal(top + A(0, 2.5, 3), LL, 1.0, 14.0)
    # els braços de cera i el canelobre fet maça
    def brac(n, s, co, m, d=None):
        sh = w(5.6 * s, 16.6, 0.8); co = A(*co) + o; m = A(*m) + o; cb = U(con(sh, co, 2.2, 1.8), con(co, m - (m - co) / np.linalg.norm(m - co) * 1.6, 1.8, 1.5), *[ovoide(sh * (1 - k) + co * k - A(0, 1.9, 0), (0.7, 1.4, 0.7)) for k in (0.35, 0.72)], *[con(co * (1 - k) + m * k, co * (1 - k) + m * k - A(0, 2.6 + k, 0), 0.75, 0.6) for k in (0.25, 0.6)], k=0.6); g.posa(n, cb, CER, w=1.1, res=0.13, pell=cera(12 + s)); return co, m
    co, m = brac('b1', 1, *tria(pose, q=((11.4, 12.2, 3.6), (13.4, 14.2, 8.4)), a=((12.6, 17.6, 2.0), (15.0, 22.4, 6.6)), f=((12.0, 13.2, 2.0), (15.0, 11.8, 5.8)), c=((11.2, 12.0, 2.6), (13.2, 13.4, 7.2)), d=((11.4, 12.4, 4.6), (13.2, 14.6, 9.4)))); d = A(*tria(pose, q=(0.26, 1, -0.02), a=(-0.44, 1, -0.22), f=(0.95, 0.55, 0), c=(0.34, 1, -0.02), d=(0.20, 1, -0.02))); d /= np.linalg.norm(d)
    B = base(d, (0.1, 0.05, 1)); W = lambda x, y, z=0: m + B @ A(x, y, z); g.posa('pal', torn([(0, -7.0), (0.9, -7.0), (1.5, -6.2), (0.85, -5.2), (0.85, 5.0), (1.5, 5.8), (0.95, 6.8), (0.95, 10.2), (1.9, 11.0), (1.2, 12.0), (0, 12.0)], m, B), LLA, w=1.05, brill=0.55, res=0.12, pell=drap(LLA, LLA2, 6, 0.5, 0.1, 0.5))
    for i, (x, h_) in enumerate(((-4.4, 1.0), (0, 3.4), (4.4, 1.0))):
        if x: g.posa('br%d' % i, tubm(corba([W(0, 9.0), W(x * 0.55, 8.6), W(x, 9.8), W(x, 11.6 + h_ * 0.2)], pas=7), 0.72, 9), LLA, w=0.95, brill=0.5)
        b = W(x, 11.4 + h_ * 0.4); g.posa('cop%d' % i, torn([(0, 0), (0.8, 0), (1.95, 0.8), (2.05, 1.4), (0, 1.4)], b, B), LLA, w=0.95, brill=0.55, res=0.11); g.posa('ci%d' % i, U(con(b + d * 1.2, b + d * (4.0 + h_ * 0.3), 1.2, 1.1), *[ovoide(b + B @ A(1.05 * np.cos(q), 2.6 - 0.6 * k, 1.05 * np.sin(q)), (0.42, 1.0, 0.42)) for k, q in enumerate((0.4, 1.7, 2.9))], k=0.3), CER, w=0.9, res=0.1, pell=cera(20 + i)); f_ = b + d * (4.0 + h_ * 0.3); flama3(g, 'f%d' % i, f_ + A(0, 0.2, 0.4), tria(pose, q=4.4, a=6.2, f=3.0), FOC, 1.0, 0.1); g.glow(f_ + A(0, 1.6, 0.6), 4.6, LL, 0.42)
    g.fanal(W(0, 14, 3), LL, 0.6, 8.0); puny(g, 'm1', m, d, m - co, CER2, 0.85, 1.45, ma=-1, w=0.95)
    co, m = brac('b2', -1, *tria(pose, q=((-11.4, 11.4, 1.6), (-14.0, 9.4, 5.8)), a=((-12.0, 13.4, 0.6), (-15.0, 12.6, 4.6)), f=((-11.6, 15.0, 2.4), (-13.6, 19.0, 5.4)), c=((-11.0, 11.4, 3.4), (-12.8, 10.2, 8.0)), d=((-11.4, 11.6, 0.0), (-14.6, 9.0, 3.4)))); u = m - co; u /= np.linalg.norm(u); ma(g, 'm2', m, u + A(-0.25, 0.2, 0.1), A(-0.2, -0.3, -1), CER, 1.45, 0.42, 18, polze=1, w=0.95)
    return g

NOMS = {'cremallot': '', 'cremallot_a': 'a', 'cremallot_f': 'f', 'cremallot_c': 'c', 'cremallot_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
