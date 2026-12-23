# La Bomba: no havia demanat de ser una bomba. Quan veu la metxa encesa, la primera que s'espanta és ella.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-22, cap=8); FE, FE2, CORD, PELL, BLA = '#4b4852', '#34313a', '#b79a66', '#6b6470', '#efe6d2'
    c = A(0, 12.4, 0); T = rot((0, 0, 1), 7) @ rot((1, 0, 0), -4); h = lambda *q: c + T @ A(*q); R0 = 9.0; es = esfera(c, R0)
    for s, a, z, y in ((-1, -34, -0.6, 0.0), (1, 40, 2.4, 0.7)): p = A(4.6 * s, y, z); t = bota(g, 'bota%d' % s, p, a, '#5a3d2e', 1.25, 1.9, punta=1.1); g.posa('cama%d' % s, con(t, (3.6 * s, 5.4, 0.4), 1.0, 1.0), PELL, w=0.85, res=0.12)
    # cos de ferro
    bo = placa([(-3.9, -5.6), (3.9, -5.6), (4.5, -4.0), (3.4, -1.8), (-3.4, -1.8), (-4.5, -4.0)], 3, h(0, 0, 8.6), T, r=0.3, suau=True); g.posa('cos', rugos(treu(es, bo, k=0.3), 0.08, 1.8, 4), FE, w=1.2, res=0.16, brill=0.65, rev='#170d10', pell=taques(FE, '#6d4438', 2.3, 0.42, 9, 0.06)); g.posa('dins', esfera(h(0, 0, -1.2), 8.2), '#170b0e', w=0, pla=1, res=0.25)
    g.posa('cercol', torn([(R0 - 0.5, -0.75), (R0 + 0.32, -0.7), (R0 + 0.32, 0.7), (R0 - 0.5, 0.75)], c, T @ rot((0, 0, 1), 90) @ rot((1, 0, 0), 0)) if False else torn([(R0 - 0.9, 6.0), (6.95, 6.0), (6.4, 6.9), (R0 - 1.4, 6.9)][:0] or [(5.6, 5.4), (7.55, 5.4), (6.75, 6.5), (5.4, 6.5)], c, T), FE2, w=0.75, res=0.14, brill=0.4)
    for k in range(9): a = np.radians(-84 + 21 * k); reblo(g, 'rb%d' % k, h(7.2 * np.sin(a), 5.95, 7.2 * np.cos(a)), T @ A(np.sin(a), 0.7, np.cos(a)), '#7d7882', 0.4)
    g.posa('coll', torn([(0, 7.6), (3.1, 7.6), (3.3, 8.2), (3.1, 10.2), (2.5, 10.7), (0, 10.7)], c, T), FE2, w=1.0, brill=0.5, res=0.13)
    # cara de pànic
    for s in (-1, 1):
        p, n = toca(es, h(2.75 * s, 2.0, 0), T @ A(0, 0, -1)); B = base(T @ A(0, 1, 0), n + T @ A(0, 0, 0.5)); g.posa('ull%d' % s, ovoide(p - B @ A(0, 0, 0.4), (2.25, 2.75, 1.4), B @ rot((0, 0, 1), -6 * s)), BLA, w=0.9, res=0.12, brill=0.4, omb=0.5); g.posa('nin%d' % s, ovoide(p + B @ A(0.5, 1.0, 0.75), (0.5, 0.6, 0.25), B), '#1a1015', w=0, pla=1, omb=0, res=0.06)
        g.posa('cel%d' % s, con(h(1.1 * s, 6.1, 7.0) if s < 0 else h(1.2, 6.2, 6.9), h(4.9 * s, 4.4, 6.6), 0.62, 0.4), '#241f27', w=0.7, res=0.1)
    for r_, y0 in ((1, -2.5), (-1, -5.0)):
        for i in range(7): x = -3.0 + i * 1.0; z = np.sqrt(max(0, (R0 - 0.55) ** 2 - x * x - y0 * y0)); g.posa('d%d%d' % (r_, i), caixa(h(x, y0, z), (0.46, 0.85, 0.35), 0.14, T @ rot((0, 1, 0), 8 * x)), BLA, w=0.55, res=0.09)
    sp, n = toca(es, h(6.2, 4.2, 0), T @ A(0, 0, -1)); g.posa('suor', U(con(sp + A(0.2, 1.3, 0.3), sp + A(0, 0.1, 0.3), 0.1, 0.62), k=0), '#bfe4ee', w=0.55, brill=0.8, emet=0.3, res=0.08); sp, n = toca(es, h(-6.6, 3.0, 0), T @ A(0, 0, -1)); g.posa('suor2', con(sp + A(0, 1.1, 0.3), sp + A(0, 0, 0.3), 0.08, 0.5), '#bfe4ee', w=0.55, brill=0.8, emet=0.3, res=0.08)
    # la metxa
    P = corba([h(0, 10.4, 0), h(0.2, 13.0, 0.4), h(2.6, 14.8, 1.8), h(5.0, 13.8, 3.6), h(6.6, 15.4, 4.4)], pas=10); corda(g, 'metxa', P, 0.72, CORD, w=0.7); f = P[-1]; flama3(g, 'fl', f + A(0, -0.8, 0.3), 5.0, k=1.1); g.glow(f + A(0, 1.0, 0), 8.5, '#ff8a2a', 0.5); g.glow(f + A(0, 0.6, 0), 3.4, '#ffe0a0', 0.5); g.fanal(f + A(0, 0.8, 2.0), '#ffa040', 1.15, 9.0)
    for i, (x, y) in enumerate(((3.0, 3.2), (-1.2, 3.8), (3.6, 0.2), (1.4, 5.0))): q = f + g.R.T @ A(x, y, 0); g.posa('gu%d' % i, ovoide(q, (0.24, 0.24, 0.24)), '#ffd070', w=0, emet=1, res=0.07, ombra=0)
    # mans: una pessiga la metxa, l'altra no sap què fer
    m = P[24]; d = P[27] - P[21]; d /= np.linalg.norm(d); sh, co = h(8.3, 1.6, 1.4), A(14.2, 17.8, 2.6); c2 = puny(g, 'ma2', m, d, m - A(9.6, 20.0, 3.0) if False else (m - co), PELL, 0.72, 0.98, w=0.8, ma=-1); g.posa('br2', tub([sh, co, c2], [1.05, 0.95, 0.85], k=0.4), PELL, w=0.9, res=0.12); g.posa('esp2', torn([(0, -0.5), (1.8, -0.5), (1.6, 0.6), (0, 0.6)], sh, base(sh - c, (0, 0, 1))), FE2, w=0.8, res=0.12, brill=0.4)
    sh, co, wr = h(-8.3, 1.6, 1.4), A(-14.2, 15.4, 2.6), A(-13.0, 20.6, 5.0); g.posa('br1', tub([sh, co, wr], [1.05, 0.95, 0.85], k=0.4), PELL, w=0.9, res=0.12); g.posa('esp1', torn([(0, -0.5), (1.8, -0.5), (1.6, 0.6), (0, 0.6)], sh, base(sh - c, (0, 0, 1))), FE2, w=0.8, res=0.12, brill=0.4); ma(g, 'ma1', wr, (0.12, 1, 0.05), (0.2, 0.05, -1), PELL, 1.05, corb=0.12, sep=22, w=0.8, polze=1)
    return g

NOMS = {'bomba': 0}
if __name__ == '__main__': fes().fes('bomba')
