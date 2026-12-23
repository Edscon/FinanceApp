# L'Enterramorts: cobra per cada tomba. Quan la clientela escasseja, desenterra els d'ahir i torna a començar.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-28, cap=8); ABR, ABR2, PELL, BAR, VER, FE, MAO, LL = '#4a4a55', '#33323d', '#9aa389', '#35323b', '#8c3a34', '#8b8783', '#6d4d38', ('#4fd06a', '#a9f58a', '#f2ffd8')
    for s, a in ((-1, -26), (1, 22)): bota(g, 'bota%d' % s, (2.7 * s, 0, 0.8 + 0.8 * s), a, '#40312c', 1.35, 2.6)
    cos = U(ovoide((0, 9.0, 0), (5.2, 7.0, 4.8)), ovoide((0, 15.0, -1.6), (6.4, 4.4, 5.2)), k=2.4); g.posa('jaqueta', cos, ABR, w=1.1, res=0.18)
    G = vestit(cos.infla(0.12), 13.2, 2.0, (6.2, 5.6), (8.4, 7.4), (0, -0.4), (-0.6, -0.4), 0.6, 7, nu=60, nv=26, a0=12, a1=348, s=3, vent=(-3, 0, -1), passos=190); g.posa('abric', graella(esparraca(fina(G, 4), 0.12, 9, 8)), ABR, rev='#5e3a38', w=1.05, plec=0.34)
    f = lambda x, y: toca(cos.infla(0.05), (x, y, 0), (0, 0, -1))
    for y in (12.4, 10.0, 7.6): p, n = f(-0.5, y); g.posa('bot%d' % y, ovoide(p, (0.55, 0.55, 0.3), base((0, 1, 0), n)), '#b08a45', w=0.55, brill=0.5, res=0.08)
    # cap de necròfag: nas llarg, somriure cosit
    c = A(0.8, 20.2, 4.2); T = rot((0, 0, 1), -5) @ rot((1, 0, 0), 10); h = lambda *q: c + T @ A(*q); cap = U(ovoide(h(0, 0.4, -0.4), (4.3, 4.2, 4.2), T), ovoide(h(0, -2.6, 1.2), (3.1, 2.5, 2.8), T), *[con(h(2.6 * s, -1.0, 2.6), h(3.5 * s, -0.4, 0.6), 0.9, 0.7) for s in (-1, 1)], k=1.2); cap = U(cap, tub([h(0, 0.4, 3.4), h(0, -0.5, 5.6), h(0.1, -2.0, 6.8)], [0.9, 1.05, 0.85], k=0.4), k=0.6)
    cap = treu(cap, *[ovoide(h(1.75 * s, 0.35, 4.0), (1.25, 0.9, 1.2), T @ rot((0, 0, 1), 14 * s)) for s in (-1, 1)], k=0.25); g.posa('cap', rugos(cap, 0.09, 1.0, 3), PELL, w=1.05, res=0.13, rev='#10150f', pell=taques(PELL, '#78846c', 1.8, 0.2, 5, 0.14))
    for s in (-1, 1): g.posa('co%d' % s, ovoide(h(1.75 * s, 0.35, 3.1), (1.35, 1.0, 0.5), T @ rot((0, 0, 1), 14 * s)), '#10150f', w=0, pla=1, res=0.1); g.posa('ull%d' % s, ovoide(h(1.7 * s, 0.25, 3.7), (0.5, 0.42, 0.2), T), '#b8ff8a', w=0, emet=1, res=0.07); g.glow(h(1.7 * s, 0.3, 4.4), 2.4, '#6fe06a', 0.42)
    B = [toca(cap, h(x, -3.55 + 0.085 * x * x, 0), T @ A(0, 0, -1))[0] for x in np.linspace(-2.7, 2.7, 17)]; g.raya(B, 0.42, marge=0.6)
    for i in range(1, 16, 2): t = T @ A(0, 1, 0); g.raya([B[i] - t * 0.5, B[i] + t * 0.5], 0.26, marge=0.7)
    for s in (-1, 1): fo = np.array([(-0.8, 0), (-1.3, 1.6), (-0.6, 3.6), (1.0, 5.4), (1.3, 2.6), (0.9, 0)]) * A(s, 1); g.posa('or%d' % s, placa(fo, 0.4, h(3.7 * s, 0.0, -0.6), base(T @ A(0.95 * s, 0.4, -0.3), T @ A(0.2 * s, 0, 1)), r=0.12, suau=True), PELL, w=0.85, res=0.12)
    for i, (x, z, l) in enumerate(((-4.0, 0.6, 5.4), (-4.2, -0.8, 6.0), (3.9, 0.4, 5.0), (-3.6, 1.8, 3.6))): dit(g, 'cab%d' % i, [h(x, 1.6, z), h(x * 1.12, -0.8, z + 0.2), h(x * 1.2, -0.8 - l * 0.5, z + 0.1), h(x * 1.1, -l, z + 0.6)], 0.75, 0.25, '#c9c6b4', w=0.65)
    # barret de copa, abonyegat
    Tb = T @ rot((0, 0, 1), 9) @ rot((1, 0, 0), -8); o = h(0, 2.9, -0.5); u = lambda *q: o + Tb @ A(*q); ala = torn([(0, -0.3), (4.6, -0.35), (7.4, 0.25), (7.6, 0.6), (4.5, 0.35), (0, 0.4)], o, Tb, ang=lambda a, r, y: 1 + 0.05 * np.sin(2 * a + 1) + 0.03 * np.sin(5 * a)); g.posa('ala', ala, BAR, w=1.1, res=0.13); copa = torn([(0, 0), (4.5, 0), (4.1, 3.4), (4.4, 7.4), (4.9, 9.0), (4.6, 9.5), (0, 9.2)], o, Tb).deforma(lambda P: P - (np.array([[-0.028, 0, -0.012]]) * np.maximum((P - o) @ Tb[:, 1], 0)[:, None] ** 2).astype(np.float32)); g.posa('copa', rugos(copa, 0.16, 2.2, 6), BAR, w=1.1, res=0.16)
    g.posa('cinta', torn([(0, 0.2), (4.72, 0.2), (4.5, 2.0), (0, 2.0)], o, Tb), VER, w=0.7, res=0.13); g.posa('pega', caixa(u(-2.2, 5.6, 4.0), (1.0, 1.1, 0.35), 0.1, Tb @ rot((0, 1, 0), -28) @ rot((0, 0, 1), 10)), '#5e5a54', w=0.6, res=0.1)
    # bufanda
    g.posa('buf', rugos(torn([(3.0, 15.6), (4.8, 15.4), (5.4, 16.6), (5.2, 17.8), (4.0, 18.2), (2.8, 17.2)], (0.5, 0.2, 1.6), rot((1, 0, 0), 12)), 0.16, 1.2, 3), VER, w=0.95, res=0.14); Pb = corba([(-3.0, 18.2, 6.2), (-4.2, 14.6, 6.8), (-4.0, 11.4, 6.6), (-5.6, 8.4, 6.8)], pas=9); u_ = np.linspace(-1, 1, 7); G = np.array([[p + A(1.0 * a * (1 + 0.1 * i / 10), 0.1 * a, 0.25 * np.cos(a * 2 + i * 0.3)) for i, p in enumerate(Pb)] for a in u_]); g.posa('bufc', graella(esparraca(fina(G, 3), 0.16, 3, 5)), VER, rev='#5d2725', w=0.85, plec=0.4)
    # pala a l'espatlla
    m = A(-8.4, 10.4, 6.0); d = A(-0.10, 1, -0.24); d /= np.linalg.norm(d); Bd = base(d, (0.25, 0.2, 1)); g.posa('manec', con(m - d * 8.4, m + d * 15.0, 0.6, 0.56), MAO, w=0.85, res=0.13); fo = [(-0.8, -1.2), (0.8, -1.2), (2.9, 0.2), (3.1, 3.4), (2.2, 6.0), (0, 7.6), (-2.2, 6.0), (-3.1, 3.4), (-2.9, 0.2)]; g.posa('pala', placa(fo, 0.42, m + d * 15.4, Bd, r=0.12), FE, w=1.05, brill=0.4, res=0.12, pell=lambda V, N: hexa(FE) + (hexa('#5b4233') - hexa(FE)) * st(19.2, 21.6, ((V - m) @ Bd)[:, 1] + 1.0 * soroll3(V, 2))[:, None]); g.raya([m + d * (15.0 + t) + Bd[:, 2] * 0.5 for t in (0, 1.6, 3.2)], 0.4, marge=0.6)
    g.posa('ansa', caixa(m - d * 8.8, (1.7, 0.6, 0.6), 0.25, Bd), MAO, w=0.8, res=0.12)
    sh, co = A(-5.8, 15.4, -0.6), A(-9.4, 10.4, 0.6); g.posa('br1', tub([sh, co], [2.3, 2.1]), ABR, w=1.0); c1 = puny(g, 'ma1', m, d, m - co, PELL, 0.6, 1.15, w=0.8); g.posa('av1', con(co, c1, 2.1, 1.7), ABR, w=1.0); g.posa('pu1', torn([(0, -0.7), (2.0, -0.7), (2.2, 0.7), (0, 0.7)], c1 * 0.9 + co * 0.1, base(c1 - co, (0, 1, 0))), ABR2, w=0.75, res=0.13)
    # el fanal que els crida
    l = A(9.4, 9.6, 8.4); q = llanterna(g, 'ff', l, rot((0, 0, 1), 6), 0.92, '#4f4b50', LL, f=1.25); m2 = q(0, 6.6, 0); sh, co = A(5.8, 15.4, -0.6), A(10.0, 13.4, 1.8); g.posa('br2', tub([sh, co], [2.3, 2.1]), ABR, w=1.0); c2 = puny(g, 'ma2', m2, (1, 0.1, -0.35), (0.1, -0.55, 1), PELL, 0.3, 1.12, ma=1, w=0.8); g.posa('av2', con(co, c2, 2.1, 1.7), ABR, w=1.0); g.posa('pu2', torn([(0, -0.7), (2.0, -0.7), (2.2, 0.7), (0, 0.7)], c2 * 0.85 + co * 0.15, base(c2 - co, (0, 1, 0))), ABR2, w=0.75, res=0.13)
    return g

NOMS = {'enterramorts': 0}
if __name__ == '__main__': fes().fes('enterramorts')
