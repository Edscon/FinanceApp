# El Soldat de corda: li van donar corda un cop i li van dir «vigila». D'això fa noranta anys, i ningú l'ha rellevat.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-27, cap=6, U=50, y0=46.6); VER, VER2, FUS, BLA, NEG, OR, PELL, FE = '#a5382f', '#7c2824', '#b58d5c', '#e8dfd0', '#2b2730', '#cfa148', '#d6a27c', '#8d8b92'
    esc = lambda c, s=3, t=0.36: taques(c, FUS, 1.7, t, s, 0.05)
    for s, z in ((-1, 0.4), (1, 2.0)): x = 2.7 * s; bota(g, 'bota%d' % s, (x, 0, z), 14 * s, NEG, 1.28, 3.0); g.posa('cama%d' % s, con((x, 3.4, z - 0.4), (x * 0.95, 8.8, 0.2), 1.75, 2.1), BLA, w=0.95, res=0.13, pell=esc(BLA, 6)); g.posa('volta%d' % s, torn([(0, 3.5), (1.95, 3.5), (2.0, 4.3), (0, 4.3)], (x, 0, z - 0.42)), OR, w=0.6, brill=0.4, res=0.11)
    cos = torn([(0, 7.0), (6.3, 7.0), (6.0, 8.6), (5.0, 10.4), (5.5, 14.6), (5.3, 17.0), (3.6, 18.2), (0, 18.3)], suau=False); g.posa('cos', cos, VER, w=1.1, res=0.15, brill=0.2, pell=esc(VER, 5))
    for i, a in enumerate((38, -38)): R_ = rot((0, 0, 1), a); n = R_ @ A(1, 0, 0); g.posa('band%d' % i, treu(cos.infla(0.22 + 0.1 * i), pla(A(0, 13.2, 0) - n * 0.75, n), pla(A(0, 13.2, 0) + n * 0.75, -n), pla((0, 9.6, 0), (0, 1, 0)), pla((0, 0, 0.5), (0, 0, 1))), BLA, w=0.75, res=0.12)
    g.posa('placa', ovoide(toca(cos.infla(0.4), (0, 13.2, 0), (0, 0, -1))[0], (1.15, 1.15, 0.4)), OR, w=0.7, brill=0.55, res=0.1); g.posa('cint', treu(cos.infla(0.28), pla((0, 8.9, 0), (0, 1, 0)), pla((0, 10.3, 0), (0, -1, 0))), NEG, w=0.75, res=0.12); g.posa('siv', caixa(toca(cos.infla(0.3), (0, 9.6, 0), (0, 0, -1))[0], (1.0, 0.85, 0.3), 0.12), OR, w=0.65, brill=0.5, res=0.09)
    # clau a l'esquena
    d = A(-0.66, 0.10, -0.74); d /= np.linalg.norm(d); p = A(-3.0, 13.8, -3.6); g.posa('eixc', con(p, p + d * 6.0, 0.62, 0.62), OR, w=0.75, brill=0.5, res=0.11); g.posa('eixr', torn([(0, 0), (1.35, 0), (1.35, 0.8), (0, 0.8)], p + d * 1.9, base(d, (0, 1, 0))), OR, w=0.7, brill=0.5, res=0.11); q = p + d * 6.6; Bk = base((0.05, 1, 0.05), (0.42, 0, 1)); a_ = np.linspace(0, 2 * np.pi, 21)[:-1]
    ala = lambda s: placa([(s * (2.5 + 2.3 * np.cos(t)), 2.4 * np.sin(t)) for t in a_], 0.55, q, Bk, r=0.14); ull = lambda s: placa([(s * (2.7 + 1.05 * np.cos(t)), 1.15 * np.sin(t)) for t in a_], 2.0, q, Bk, r=0.1); g.posa('clau', treu(U(ala(-1), ala(1), caixa(q, (1.0, 1.0, 0.6), 0.2, Bk), k=0.2), ull(-1), ull(1)), OR, w=1.0, brill=0.55, res=0.11, pell=taques(OR, '#8f6a34', 1.8, 0.24, 5, 0.1))
    # cap de fusta pintada, mandíbula que fa clac
    c = A(0.2, 22.6, 0.6); T = rot((0, 0, 1), 3); h = lambda *k: c + T @ A(*k); cap = torn([(0, -4.6), (3.9, -4.5), (4.5, -3.6), (4.7, 1.0), (4.5, 3.4), (0, 3.6)], c, T); bo = caixa(h(0, -2.9, 4.4), (2.35, 1.75, 2.2), 0.15, T)
    gal = lambda V, N: (lambda q_: esc(PELL, 9, 0.42)(V, N) + (hexa('#cf5f55') - hexa(PELL)) * (0.85 * st(1.55, 1.25, np.linalg.norm(np.abs(q_) - A(3.35, 0.9, 3.0), axis=1)))[:, None])((V - c) @ T - A(0, -1.8, 0) * 0 if False else ((V - c) @ T) * A(1, -1, 1)); g.posa('cap', treu(cap, bo), PELL, w=1.1, res=0.13, rev='#1d1014', pell=gal)
    g.posa('dins', caixa(h(0, -2.9, 2.6), (2.3, 1.7, 0.3), 0.1, T), '#1a0d10', w=0, pla=1, res=0.12); g.posa('mand', U(caixa(h(0, -5.0, 3.0), (2.25, 1.35, 2.3), 0.4, T), k=0), PELL, w=1.0, res=0.12, pell=esc(PELL, 4, 0.36))
    for i in range(5): x = -1.72 + 0.86 * i; g.posa('d1%d' % i, caixa(h(x, -1.75, 4.55 - 0.05 * x * x), (0.38, 0.62, 0.35), 0.08, T), '#f3ead6', w=0.55, res=0.08); g.posa('d2%d' % i, caixa(h(x, -3.45, 5.0 - 0.05 * x * x), (0.38, 0.6, 0.35), 0.08, T), '#f3ead6', w=0.55, res=0.08)
    g.posa('nas', con(h(0, 1.1, 4.6), h(0, -0.35, 6.0), 0.55, 0.85), '#c98a68', w=0.85, res=0.1); [dit(g, 'big%d' % s, [h(0.3 * s, -0.75, 5.5), h(2.0 * s, -1.1, 5.4), h(3.8 * s, -0.5, 4.2), h(4.6 * s, 0.7, 3.4)], 0.85, 0.2, NEG, w=0.75) for s in (-1, 1)]
    for s in (-1, 1):
        u, n = toca(cap, h(1.9 * s, 1.35, 0), T @ A(0, 0, -1)); B = base(T @ A(0, 1, 0), n); g.posa('ull%d' % s, ovoide(u, (1.15, 1.2, 0.35), B), '#f3ead6', w=0.75, res=0.09, omb=0.5); g.posa('nin%d' % s, ovoide(u + B @ A(0.2, 0.0, 0.3), (0.52, 0.56, 0.2), B), '#1c1418', w=0, pla=1, res=0.06); g.posa('cel%d' % s, con(u + B @ A(-1.3 * s, 1.35, 0.3), u + B @ A(1.4 * s, 2.0, 0.0), 0.5, 0.36), NEG, w=0.65, res=0.09)
        for i in range(3): dit(g, 'pat%d%d' % (s, i), [h(4.4 * s, 1.6, 0.6 - 1.2 * i), h(5.0 * s, -0.8, 0.8 - 1.2 * i), h(4.6 * s, -3.0, 1.0 - 1.2 * i)], 0.8, 0.3, BLA, w=0.65)
    for i in range(6): x = -2.0 + 0.8 * i; dit(g, 'bar%d' % i, [h(x, -5.8, 4.6 - 0.08 * x * x), h(x * 0.95, -7.2, 5.0), h(x * 0.6, -8.8 + 0.12 * x * x, 4.6)], 0.72, 0.2, BLA, w=0.65)
    f = lambda x, y: toca(cap, h(x, y, 0), T @ A(0, 0, -1))[0]; g.raya([f(-3.9, 2.8), f(-3.2, 1.6), f(-3.7, 0.6), f(-3.0, -0.6), f(-3.4, -1.6)], 0.42, marge=0.7); g.raya([f(-3.2, 1.6), f(-2.9, 1.0)], 0.3, marge=0.7)
    # morrió
    o = h(0, 3.4, 0); Tb = T @ rot((0, 0, 1), -4) @ rot((1, 0, 0), -3); m = lambda *k: o + Tb @ A(*k); g.posa('morrio', torn([(0, 0), (4.9, 0), (5.0, 0.8), (4.6, 1.2), (5.6, 9.2), (6.0, 9.4), (6.0, 10.4), (0, 10.6)], o, Tb), NEG, w=1.15, res=0.15, brill=0.35); g.posa('ribet', torn([(0, 9.3), (6.12, 9.3), (6.12, 10.3), (0, 10.3)], o, Tb), OR, w=0.7, brill=0.45, res=0.13); g.posa('visera', comu(torn([(0, 0), (5.0, 0.1), (6.6, -0.7), (6.5, -1.1), (4.9, -0.4), (0, -0.4)], o, Tb), pla(m(0, 0, 0.4), Tb @ A(0, 0, -1))), NEG, w=0.85, brill=0.6, res=0.12)
    crani(g, 'esc', m(0, 5.0, 5.2), Tb @ rot((1, 0, 0), -5), 0.40, OR, ull=None, dents=4, w=0.65, fons='#3a2410'); g.posa('escd', torn([(0, -0.3), (2.6, -0.3), (2.6, 0.3), (0, 0.3)], m(0, 5.0, 4.75), Tb @ rot((1, 0, 0), 85), ang=lambda a, r, y: 1 + 0.12 * np.cos(8 * a)), '#a87f36', w=0.75, brill=0.4, res=0.1); cadena(g, 'cor', corba([m(-5.2, 7.4, 2.6), m(-2.8, 1.6, 5.6), m(2.8, 1.6, 5.6), m(5.2, 7.4, 2.6)], pas=8), OR, 0.72, w=0.4)
    R = np.random.default_rng(3); g.posa('pom', con(m(0, 10.2, 1.6), m(0, 12.0, 1.4), 0.75, 1.0), OR, w=0.7, brill=0.4, res=0.1)
    for i in range(9): a = i * 0.7; x, z = 0.8 * np.sin(a), 0.8 * np.cos(a); dit(g, 'plo%d' % i, [m(x * 0.6, 11.8, 1.4 + z * 0.6), m(x * 2.0, 14.4 + 0.3 * (i % 3), 1.2 + z * 1.8), m(x * 2.6 - 1.2, 17.0 + 0.5 * (i % 2), 0.8 + z * 2.0)], 1.05, 0.25, VER if i % 3 else '#c9544a', w=0.7)
    # xarreteres
    for s in (-1, 1):
        g.posa('xar%d' % s, comu(ovoide((5.9 * s, 16.7, 0.2), (2.4, 1.3, 2.5)), pla((0, 16.3, 0), (0, -1, 0))), OR, w=0.85, brill=0.45, res=0.12)
        for i in range(9): a = np.radians(-100 + 25 * i); p = A(5.9 * s + 2.2 * np.sin(a) * 1.0, 16.4, 0.2 + 2.3 * np.cos(a)); g.posa('ser%d%d' % (s, i), con(p, p + A(0.15 * s, -1.3, 0.1), 0.32, 0.36), OR, w=0.5, brill=0.4, res=0.09)
    # mosquet al costat i salutació
    m1 = A(8.8, 10.8, 5.6); d = A(0.02, 1, -0.05); d /= np.linalg.norm(d); B = base(d, (0.5, 0, 1)); q = lambda x, y, z=0.0: m1 + B @ A(x, y, z); g.posa('culata', placa([(-1.6, -10.4), (1.2, -10.4), (0.9, -5.0), (0.62, -2.0), (0.62, 14.0), (-0.62, 14.0), (-0.62, -2.0), (-1.1, -5.0)], 0.62, m1, B, r=0.2), '#6f4a32', w=0.95, res=0.12); g.posa('cano', con(q(0, -2, 0.75), q(0, 19.0, 0.55), 0.46, 0.42), FE, w=0.75, brill=0.5, res=0.09)
    for y in (6.0, 12.0): g.posa('anl%d' % y, torn([(0, -0.35), (1.0, -0.35), (1.0, 0.35), (0, 0.35)], q(0, y, 0.25), B), OR, w=0.55, brill=0.5, res=0.09)
    g.posa('baion', placa([(-0.5, 0), (0.5, 0), (0.42, 5.0), (0, 7.6), (-0.42, 5.0)], 0.26, q(0.5, 17.6, 0.55), B, r=0.03, bisell=0.4), '#b9b7bd', w=0.75, brill=0.6, res=0.08); g.posa('gall', U(caixa(q(0.9, -1.6, 0.4), (0.45, 0.9, 0.4), 0.15, B), con(q(0.9, -1.0, 0.4), q(1.5, 0.3, 0.4), 0.3, 0.25), k=0.2), FE, w=0.6, brill=0.5, res=0.09)
    sh, co = A(6.0, 15.6, 0.2), A(9.4, 11.0, 0.6); c2 = puny(g, 'ma2', q(0, 1.0, 0.2), d, m1 - co, BLA, 0.85, 1.08, w=0.8); g.posa('br2', con(sh, co, 1.75, 1.6), VER, w=1.0, res=0.13, pell=esc(VER, 7)); u = c2 - co; u /= np.linalg.norm(u); g.posa('av2', con(co, c2 - u * 0.3, 1.65, 1.5), VER, w=1.0, res=0.13, pell=esc(VER, 8)); g.posa('pu2', torn([(0, -1.0), (1.9, -1.0), (2.0, 0.3), (0, 0.3)], c2 - u * 0.2, base(u, (0, 1, 0))), OR, w=0.7, brill=0.4, res=0.11)
    sh, co, wr = A(-6.2, 15.6, 0.2), A(-12.0, 17.4, 2.2), A(-7.8, 23.2, 5.0); g.posa('br1', con(sh, co, 1.75, 1.6), VER, w=1.0, res=0.13, pell=esc(VER, 7)); u = wr - co; u /= np.linalg.norm(u); g.posa('av1', con(co, wr - u * 0.6, 1.65, 1.4), VER, w=1.0, res=0.13, pell=esc(VER, 8)); g.posa('col1', esfera(co, 1.75), VER2, w=0.8, res=0.13); g.posa('pu1', torn([(0, -1.0), (1.8, -1.0), (1.9, 0.3), (0, 0.3)], wr - u * 0.4, base(u, (0, 1, 0))), OR, w=0.7, brill=0.4, res=0.11); ma(g, 'ma1', wr, (0.66, 0.72, 0.12), (-0.3, 0.45, 0.85), BLA, 0.88, corb=0.06, sep=4, polze=1, w=0.75)
    return g

NOMS = {'corda': 0}
if __name__ == '__main__': fes().fes('corda')
