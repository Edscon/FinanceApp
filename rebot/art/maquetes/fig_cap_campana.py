# La Campana Vella: va caure del campanar amb el campaner a dins. Ell encara la fa sonar; ella ha après a mossegar.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    buida, v = v == 2, min(v, 1)  # buida: esquerdada i sense el batall, que l'està fent rodar
    g = Figura(gir=-22, cap=6, U=50, y0=45.6); BRO, PAT, FUS, FE, OS, NEG = '#8f7a48', '#5d8672', '#6b4a38', '#57525a', '#ddd0b4', '#150d10'
    O = A(0, 11.0, 0); T = rot((0, 0, 1), -5) @ rot((1, 0, 0), -23); h = lambda *q: O + T @ A(*q)
    ext = [(0, 0.2), (13.6, 0.0), (13.8, 0.9), (13.0, 1.7), (11.9, 3.0), (10.4, 6.0), (9.4, 10.0), (8.8, 15.0), (8.3, 18.6), (7.0, 21.2), (4.4, 22.6), (0, 23.0)]; dins = [(0, -2), (12.7, -2), (12.5, 0.2), (10.8, 3.0), (9.2, 6.4), (8.3, 10.0), (7.7, 15.0), (7.0, 18.4), (4.0, 21.0), (0, 21.2)]
    bell0 = torn(ext, O, T); bell = treu(bell0, torn(dins, O, T))
    if v: esq = [(-1.6, 24.5), (0.6, 24.0), (-0.4, 20.6), (1.5, 18.2), (0.2, 15.4), (2.6, 12.6), (1.2, 9.6), (3.4, 6.6), (2.4, 3.6), (5.6, -1.0), (-0.4, -1.0), (0.4, 3.0), (-1.3, 6.2), (0.2, 9.2), (-1.4, 12.4), (-0.4, 15.6), (-2.0, 18.4)][::-1]; bell = treu(bell, placa(esq, 9, h(0, 0, 9.5), T, r=0.02))
    # ulls: dos talls al bronze
    ull = lambda s: [(s * x, y) for x, y in ((1.5, 9.3), (3.1, 8.5), (5.4, 9.5), (6.3, 11.6), (4.0, 10.9))][::s]; bell = treu(bell, *[placa(ull(s), 5, h(0, 0, 9), T, r=0.05) for s in (-1, 1)])
    ratlla = lambda V: (V - O) @ T; pat = lambda V, N: (lambda q: hexa(BRO) + (hexa(PAT) - hexa(BRO)) * st(-0.10, 0.16, soroll3(q * A(0.36, 0.09, 0.36), 5) * 0.7 + soroll3(q / 1.3, 8) * 0.3 + 0.012 * (q[:, 1] - 12))[:, None])(ratlla(V))
    pat2 = lambda V, N: pat(V, N) * (1 - 0.0) + (hexa('#ff5a22') - pat(V, N)) * (np.clip(1.0 - np.abs(ratlla(V)[:, 0] - 0.8 + 0.5 * np.sin(ratlla(V)[:, 1])) / 3.4 + 0.2 * soroll3(V / 1.2, 3), 0, 0.72) * (ratlla(V)[:, 2] > 2))[:, None]
    g.posa('campana', rugos(bell, 0.09, 2.0, 4), BRO, w=1.25, brill=0.28, res=0.16, rev='#3a2c26', pell=pat2 if v else pat)
    g.posa('fosc', torn([(0, 1.6), (11.2, 1.6), (9.2, 6.4), (7.6, 10.0), (6.4, 14), (0, 16)], O, T), NEG, w=0, pla=1, res=0.24)
    LL, LL2 = ('#ffb03a', '#fff0b0') if v == 0 else ('#ff4a24', '#ffd08a')
    for s in (-1, 1): p = h(3.9 * s, 10.1, 7.75); g.posa('llu%d' % s, comu(torn([(0, 5.5), (8.95, 6.0), (8.05, 10.0), (7.6, 14.0), (0, 14.0)], O, T), caixa(h(4.0 * s, 10.0, 8), (3.3, 2.1, 7), 0.1, T)), LL, w=0, emet=1, res=0.12, pell=lambda V, N, p=p: hexa(LL2) + (hexa(LL) - hexa(LL2)) * st(0.3, 1.6, np.linalg.norm(V - p, axis=1))[:, None]); g.glow(p + T @ A(0, 0, 1.5), 5.0, LL, 0.5)
    sup = lambda x, y: toca(bell0, h(x, y, 0), T @ A(0, 0, -1))
    for s in (-1, 1):   # celles de bronze
        a, b, c = sup(1.0 * s, 10.4)[0], sup(4.0 * s, 12.2)[0], sup(7.0 * s, 13.6)[0]; g.posa('cel%d' % s, tub(corba([a, b, c], pas=5), np.interp(np.linspace(0, 1, 11), [0, 0.4, 1], [1.05, 0.95, 0.4]), k=0.3), BRO, w=1.0, brill=0.45, res=0.12, pell=pat)
    if v == 0: g.raya([sup(x, y)[0] for x, y in ((3.0, 21.4), (3.7, 19.4), (2.9, 17.8), (4.0, 15.6), (3.3, 14.2))], 0.42, marge=0.7); g.raya([sup(x, y)[0] for x, y in ((3.7, 19.4), (5.0, 18.6))], 0.3, marge=0.7)
    else:
        g.posa('foc', comu(torn([(0, 0.6), (12.0, 0.6), (10.0, 3.6), (8.7, 7.0), (7.9, 12.0), (7.2, 18.0), (0, 21.0)], O, T), caixa(h(1.0, 14.0, 8.0), (3.2, 9.6, 6.0), 0.2, T)), '#ff4a1c', w=0, emet=1, res=0.2, pell=lambda V, N: hexa('#ffd27a') + (hexa('#e0381a') - hexa('#ffd27a')) * st(0.4, 2.2, np.abs(ratlla(V)[:, 0] - 0.7 - 0.9 * np.sin(ratlla(V)[:, 1] * 0.9)))[:, None])
        g.glow(h(0.8, 12, 9), 9.0, '#ff3a1a', 0.42); g.glow(h(1.6, 5, 11), 6.0, '#ff5a24', 0.4); g.fanal(h(0.8, 12, 12), '#ff4a24', 0.9, 6.0)
        for i, (x, y, z, r) in enumerate(((5.4, 24.5, 9, 0.9), (8.6, 21.5, 9.5, 0.62), (-5.0, 25.2, 8.5, 0.7), (7.4, 27.4, 7, 0.5))): R = np.random.default_rng(i); g.posa('tros%d' % i, cares(ovoide(h(x, y, z), (r * 1.3, r, r * 0.8), euler(*R.uniform(-60, 60, 3))), 0.3, 0.3, i + 2), BRO, w=0.8, brill=0.4, res=0.08)
    for y, r in ((3.0, 12.25), (16.6, 8.85), (19.3, 8.45)): g.posa('cer%d' % (y * 10), treu(torn([(0, y - 0.34), (r, y - 0.34), (r + 0.32, y), (r, y + 0.34), (0, y + 0.34)], O, T), torn(dins, O, T), *([placa(esq, 9, h(0, 0, 9.5), T, r=0.02)] if v else [])), BRO, w=0.6, brill=0.5, res=0.13, pell=pat)
    for i in range(9):   # inscripció
        x = -6.6 + 1.65 * i
        if v and abs(x + 0.4) < 1.6: continue
        for L in (([(0, 0.8), (0, -0.8)], [(0, 0.7), (0.55, 0.1), (0, -0.2)]), ([(-0.4, -0.8), (0, 0.8), (0.45, -0.8)], [(-0.25, -0.1), (0.3, -0.1)]), ([(-0.35, 0.8), (-0.35, -0.8), (0.4, -0.8)],), ([(-0.45, 0.8), (0.45, 0.8)], [(0, 0.8), (0, -0.8)]))[i % 4]: g.raya([sup(x + a, 18.0 + b * 0.85)[0] for a, b in L], 0.3, marge=0.7)
    # corona, jou de fusta trencat i corda
    for s in (-1, 1): g.posa('ansa%d' % s, tubm(corba([h(1.2 * s, 22.4, 0.6), h(3.2 * s, 24.6, 0.6), h(2.2 * s, 26.6, 0.6), h(0.3 * s, 26.8, 0.6)], pas=8), 0.85, 10), BRO, w=0.85, brill=0.45, pell=pat)
    Tj = T @ rot((0, 0, 1), 11); j = h(0.4, 27.2, 0.4); R = np.random.default_rng(5); bi = [(-9.4, -1.5), (6.4, -1.6), (8.2, -0.9), (6.9, -0.3), (9.6, 0.3), (7.2, 0.7), (8.3, 1.5), (-9.2, 1.6)]; g.posa('jou', rugos(placa(bi, 1.7, j, Tj, r=0.1), 0.07, 1.2, 6), FUS, w=1.1, res=0.14, pell=lambda V, N: hexa(FUS) + (hexa('#4b3329') - hexa(FUS)) * st(0, 0.35, soroll3(((V - j) @ Tj) * A(0.2, 1.5, 1.2), 4))[:, None]); [g.raya([j + Tj @ A(x, y + 0.1 * np.sin(x * 2), 1.75) for x in np.linspace(a, b, 14)], 0.26, marge=0.5) for y, a, b in ((0.6, -8.6, -3.6), (-0.4, -6.0, -2.6), (0.3, 2.8, 6.4), (-0.7, 3.4, 5.8))]
    for x in (-2.3, 2.1): g.posa('ferro%d' % (x * 10), caixa(j + Tj @ A(x, 0, 0), (0.62, 1.85, 2.0), 0.12, Tj), FE, w=0.8, brill=0.35, res=0.12); reblo(g, 'rf%d' % (x * 10), j + Tj @ A(x, 0.0, 2.05), Tj @ A(0, 0, 1), '#8a858c', 0.36)
    e = j + Tj @ A(-8.0, 0, 0); corda(g, 'cor', corba([e + A(0.2, 1.7, 0.4), e + A(-1.5, 0.6, 1.4), e + A(-1.9, -4.0, 1.8), e + A(-3.0, -9.0, 2.2), e + A(-2.4, -13.4, 2.6)], pas=8), 0.62, '#b39a68', w=0.65); [dit(g, 'fil%d' % i, [e + A(-2.4, -13.2, 2.6), e + A(-2.6 + 0.7 * (i - 1.5), -14.8, 2.7), e + A(-2.4 + 1.1 * (i - 1.5), -16.2 - 0.4 * (i % 2), 2.8)], 0.26, 0.12, '#b39a68', w=0.5) for i in range(4)]
    # el campaner: dits d'os que aguanten la vora, avantbraços a la fosca, i les cames
    er = lambda a: A(np.sin(a), 0, np.cos(a))
    for s in (-1, 1):
        a0 = np.radians(46 * s)
        for i in range(4):
            a = a0 + np.radians(7.9) * (i - 1.5); f = lambda r, y: O + T @ (er(a) * r + A(0, y, 0)); dit(g, 'd%d%d' % (s, i), [f(11.2, -1.5), f(13.6, -1.4), f(14.75, 0.3), f(13.9, 2.4), f(12.7, 4.2 - 0.35 * abs(i - 1.5))], 0.82, 0.6, OS, w=0.8)
        m = O + T @ (er(a0) * 10.8 + A(0, -1.0, 0)); g.posa('pal%d' % s, ovoide(m, (2.7, 1.5, 1.2), T @ rot((0, 1, 0), 46 * s)), OS, w=0.8, res=0.13); os(g, 'av%d' % s, m + T @ A(0, 0.4, -0.6), A(4.2 * s, 8.4, -1.6), 0.8, OS)
        p = A(4.6 * s, 0, 4.6 + 0.8 * s); Q = rot((0, 1, 0), 20 * s); os(g, 'tib%d' % s, (3.4 * s, 10.8, -1.0), p + A(0, 1.7, -0.4), 0.85, OS); g.posa('tal%d' % s, U(ovoide(p + Q @ A(0, 1.0, -0.4), (1.25, 1.0, 1.5), Q), ovoide(p + Q @ A(0, 0.85, 1.4), (1.5, 0.75, 1.5), Q), k=0.6), OS, w=0.85, res=0.12)
        for k in (-1, 0, 1): dit(g, 'dp%d%d' % (s, k), [p + Q @ A(0.85 * k, 0.8, 2.2), p + Q @ A(1.15 * k, 0.9, 3.6), p + Q @ A(1.35 * k, 0.4, 4.8)], 0.55, 0.42, OS, w=0.7)
    # el batall: un crani penjat, que és la llengua
    if buida: return g
    c = A(0.8, 9.2, 5.6); cadena(g, 'cad', np.array([h(0.4, 9.0, 0.5), c + A(0, 3.6, -0.6)]), FE, 1.15, w=0.5); crani(g, 'bat', c, rot((0, 0, 1), 9) @ rot((0, 1, 0), -4) @ rot((1, 0, 0), -4), 0.70, OS, ull=LL, dents=5, barra=True, w=0.85); g.glow(c + A(0, 0, 3), 4.4, LL, 0.30)
    return g

NOMS = {'campana': 0, 'campana2': 1, 'campana2_buida': 2}
if __name__ == '__main__': [fes(NOMS[n]).fes(n) for n in sys.argv[1:] or NOMS]
