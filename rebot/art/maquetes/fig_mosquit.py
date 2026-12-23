# El Mosquit: diu que és metge. Només cura d'una cosa: de tenir massa sang.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-30, cap=6); NEG, NEG2, CUIR, FE, SANG, ALA, LL = '#3e3a46', '#5c5562', '#6b4633', '#b6b2b0', '#c62f2a', '#a9bcc0', '#ff5a3a'
    # ales
    for s in (-1, 1):
        for k, (P, w_) in enumerate((([(1.6 * s, 18.4, -2.6), (5.8 * s, 23.6, -4.6), (11.6 * s, 28.8, -5.6), (17.0 * s, 32.0, -5.0)], 3.4), ([(1.8 * s, 17.0, -2.6), (7.0 * s, 19.4, -4.4), (12.6 * s, 21.8, -5.0), (16.4 * s, 22.6, -4.4)], 2.6))):
            C = fulla(g, 'ala%d%d' % (s, k), P, w_, ALA, A(-0.75 * s, 1, 0.2) if k == 0 else A(-0.3 * s, 1, 0.2), rev=ALA, plec=0.10, nervi=0.34, forma=((0, 0.10), (0.15, 0.3), (0.5, 0.82), (0.78, 1.0), (0.93, 0.7), (1, 0.12)), w=0.85, emet=0.12); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; S_ = np.broadcast_to(A(-0.75 * s, 1, 0.2) if k == 0 else A(-0.3 * s, 1, 0.2), C.shape); Bk = S_ - T * (S_ * T).sum(1)[:, None]; Bk /= np.linalg.norm(Bk, axis=1)[:, None]; n = len(C)
            for q in (0.42, 0.6, 0.76): i = int(q * n); [g.raya([C[i], C[min(n - 1, i + 2)] + Bk[i] * e * w_ * 0.4, C[min(n - 1, i + 5)] + Bk[i] * e * w_ * 0.72], 0.2, marge=0.8) for e in (-1, 1)]
    # pap ple de sang
    Ta = rot((1, 0, 0), 26) @ rot((0, 0, 1), 4); o = A(0, 9.6, -2.4); pap = torn([(0, 7.4), (2.4, 6.6), (4.3, 3.6), (5.0, 0.0), (4.5, -3.6), (2.6, -6.4), (0.7, -8.0), (0, -8.4)], o, Ta, suau=False, r=0.1); g.posa('pap', pap, SANG, w=1.1, res=0.16, brill=0.75, pell=lambda V, N: hexa('#8e1f22') + (hexa('#f0573a') - hexa('#8e1f22')) * st(-0.15, 0.95, N[:, 2] * 0.8 + 0.25 * soroll3(V / 2.0, 3))[:, None])
    for y, r in ((4.6, 3.75), (1.4, 4.9), (-1.8, 4.88), (-4.8, 3.86)): g.posa('ban%d' % y, torn([(r - 0.5, y - 0.6), (r + 0.18, y - 0.55), (r + 0.2, y + 0.5), (r - 0.5, y + 0.6)], o, Ta), NEG, w=0.6, res=0.13)
    g.glow(o + A(0, 0, 4), 7.5, '#ff3a2a', 0.26)
    tor = rugos(ovoide((0, 17.4, -0.4), (4.2, 3.9, 4.2)), 0.22, 0.6, 4); g.posa('tor', tor, NEG, w=1.0, res=0.14, pell=taques(NEG, NEG2, 1.2, 0.15, 6, 0.2)); R = np.random.default_rng(4)
    for i in range(18): a = R.uniform(-2.0, 2.0); p = A(np.sin(a) * 3.4, R.uniform(17.2, 20.0), -0.2 + np.cos(a) * 3.3); g.posa('pel%d' % i, con(p, p + A(np.sin(a) * 1.4, -2.0, np.cos(a) * 1.6), 1.05, 0.06), NEG2 if i % 3 else NEG, w=0.65, res=0.12)
    # cap: màscara de metge de la pesta amb agulla
    c = A(0.2, 22.6, 2.6); T = rot((0, 0, 1), -6) @ rot((1, 0, 0), 12); h = lambda *q: c + T @ A(*q); g.posa('cap', U(ovoide(c, (4.2, 3.9, 4.0), T), con(h(0, -0.8, 2.6), h(0, -1.6, 7.2), 2.3, 1.0), k=1.0), CUIR, w=1.05, res=0.13, brill=0.25, pell=taques(CUIR, '#4e3226', 1.8, 0.24, 5, 0.1))
    g.posa('viro', torn([(0, -0.5), (1.3, -0.5), (1.35, 0.5), (0, 0.5)], h(0, -1.7, 7.4), T @ rot((1, 0, 0), 100)), FE, w=0.75, brill=0.5, res=0.1); a_, b_ = h(0, -1.7, 7.6), h(0.1, -3.5, 16.6); g.posa('agulla', con(a_, b_, 0.52, 0.06), FE, w=0.75, brill=0.6, res=0.08); g.posa('gota', ovoide(b_ + A(0, -0.9, 0), (0.48, 0.75, 0.48)), SANG, w=0.6, brill=0.7, res=0.08)
    g.raya([h(0, y, z) for y, z in ((3.0, 3.2), (1.8, 3.9), (0.9, 4.6), (0.4, 6.6))], 0.34, marge=1.2)
    for s in (-1, 1):
        g.raya([h(1.35 * s, -1.0 - 0.1 * t, 3.4 + t) for t in np.linspace(0, 3.4, 8)], 0.24, marge=1.4); p, n = toca(ovoide(c, (4.2, 3.9, 4.0), T), h(2.15 * s, 0.75, 0), T @ A(0, 0, -1)); n = n + T @ A(0.35 * s, 0, 0.1); B = base(T @ A(0, 1, 0), n); g.posa('ulle%d' % s, aro(p + B @ A(0, 0, 0.25), 1.25, 1.75, 0.55, B @ rot((1, 0, 0), 90)), FE, w=0.75, brill=0.5, res=0.1); g.posa('vid%d' % s, ovoide(p + B @ A(0, 0, 0.3), (1.35, 1.35, 0.4), B), LL, w=0, emet=0.9, res=0.09); g.posa('bri%d' % s, ovoide(p + B @ A(-0.4, 0.45, 0.72), (0.42, 0.26, 0.1), B @ rot((0, 0, 1), 30)), '#fff0dc', w=0, emet=1, res=0.05); s < 0 and g.glow(p + B @ A(0, 0, 1), 3.2, '#ff4a2a', 0.45)
    g.posa('corr', treu(ovoide(c, (4.45, 4.15, 4.25), T), pla(h(0, 1.0, 0), -(T @ A(0, 1, 0))), pla(h(0, -0.1, 0), T @ A(0, 1, 0)), pla(h(0, 0, 1.8), -(T @ A(0, 0, 1)))) if False else torn([(3.6, 0.0), (4.4, 0.0), (4.35, 1.0), (3.6, 1.0)], h(0, 0.1, -0.2), T), '#3d2a22', w=0.6, res=0.12)
    # barret d'ala ampla
    Tb = T @ rot((0, 0, 1), 10) @ rot((1, 0, 0), -10); o2 = h(0, 2.9, -0.4); g.posa('ala', torn([(0, -0.3), (3.9, -0.3), (6.9, 0.3), (7.0, 0.65), (3.8, 0.4), (0, 0.4)], o2, Tb, ang=lambda a, r, y: 1 + 0.05 * np.sin(2 * a + 1)), '#2c2832', w=1.1, res=0.13); g.posa('copa', torn([(0, 0), (3.8, 0), (3.6, 2.4), (3.1, 3.3), (0, 3.5)], o2, Tb), '#2c2832', w=1.05, res=0.14); g.posa('cin', torn([(0, 0.3), (3.98, 0.3), (3.88, 1.5), (0, 1.5)], o2, Tb), '#8c3a34', w=0.6, res=0.12); g.posa('siv', caixa(o2 + Tb @ A(0, 0.9, 3.95), (0.7, 0.7, 0.25), 0.1, Tb), '#c79d4a', w=0.55, brill=0.5, res=0.08)
    # potes primes, i les de davant amb la bossa de visites
    for s in (-1, 1):
        for k, (dx, dz) in enumerate(((5.6, -1.6), (4.4, 0.8))): dit(g, 'pt%d%d' % (s, k), [(2.4 * s, 15.4, -0.4 + dz * 0.4), ((dx + 2.6) * s, 14.4 - k, dz), ((dx + 2.4) * s, 7.6 - k, dz + 0.4), ((dx + 3.6) * s, 3.4 - 0.6 * k, dz + 1.2)], 0.58, 0.24, NEG2, w=0.7)
    m = A(4.2, 10.6, 8.4); g.posa('bossa', U(caixa(m + A(0, -3.2, 0), (3.1, 1.9, 1.5), 0.5, rot((0, 1, 0), 12)), con(m + A(-2.0, -1.7, 0.4), m + A(2.0, -1.7, -0.4), 0.8, 0.8), k=0.7), '#7a4c34', w=0.95, res=0.12, brill=0.35, pell=taques('#7a4c34', '#5a3626', 1.6, 0.25, 5, 0.1)); g.posa('nansa', tubm(corba([m + A(-1.4, -1.2, 0.3), m + A(-0.9, 0.0, 0.2), m + A(0.9, 0.0, -0.2), m + A(1.4, -1.2, -0.3)], pas=7), 0.28, 8), '#3d2a22', w=0.6); Bc = rot((0, 1, 0), 12); g.posa('cru1', caixa(m + Bc @ A(0, -3.2, 1.6), (0.42, 1.05, 0.12), 0.05, Bc), '#d8cbb0', w=0.5, res=0.07); g.posa('cru2', caixa(m + Bc @ A(0, -3.2, 1.6), (1.05, 0.42, 0.12), 0.05, Bc), '#d8cbb0', w=0.5, res=0.07)
    for s in (-1, 1): dit(g, 'md%d' % s, [(2.6 * s, 16.0, 2.4), (6.4 * s if s > 0 else -4.6, 13.0, 6.0), m + A(0.55 * s, 0.5, 0.3), m + A(0.45 * s, -0.7, 0.9)], 0.62, 0.32, NEG2, w=0.75)
    return g

NOMS = {'mosquit': 0}
if __name__ == '__main__': fes().fes('mosquit')
