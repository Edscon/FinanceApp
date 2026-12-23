# El Diapasó: fa segles que busca la nota que obre la muntanya. Cada cop que l'erra, cau una pedra.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-26, cap=7); HAB, SOB, PELL, PELL2, FE, OR, CRI = '#5b3f78', '#e3dad6', '#bda2ae', '#987d90', '#98a2bd', '#c79d4a', '#c58aff'
    for s, a, z in ((-1, -26, 2.6), (1, 24, 3.4)): bota(g, 'sab%d' % s, (3.4 * s, 0, z), a, '#2f2736', 1.2, 1.4)
    cos = U(ovoide((0, 8.2, 0), (7.6, 7.8, 7.0)), ovoide((0, 13.6, -0.2), (6.6, 4.6, 5.6)), k=2.4); g.posa('cos', cos, HAB, w=1.0, res=0.2)
    G = vestit(cos.infla(0.08), 8.0, 0.9, (7.7, 7.1), (8.6, 8.0), (0, 0), None, 0.55, 10, nu=72, nv=18, s=6, passos=160); g.posa('sotana', graella(fina(G, 4, True), True), HAB, rev='#33234a', w=1.05, plec=0.32)
    G = vestit(cos.infla(0.35), 16.6, 5.0, (4.6, 4.2), (9.0, 8.4), (0, 0), None, 0.6, 9, nu=76, nv=26, s=9, passos=200); F = esparraca(fina(G, 4, True), 0.05, 26, 3, True); g.posa('sobrep', graella(F, True), SOB, rev='#a79cab', w=1.05, plec=0.30); g.raya([F[i, int(F.shape[1] * 0.86)] for i in range(F.shape[0])], 0.26, marge=0.6)
    # cap enrere, boca oberta
    c = A(0.1, 20.4, 1.0); T = rot((0, 0, 1), 5) @ rot((1, 0, 0), -17); h = lambda *q: c + T @ A(*q); cap = U(ovoide(h(0, 0.6, -0.4), (5.4, 5.2, 5.2), T), ovoide(h(0, -2.8, 0.8), (5.6, 3.6, 4.6), T), *[ovoide(h(3.4 * s, -1.2, 2.8), (2.2, 2.0, 1.9), T) for s in (-1, 1)], *[ovoide(h(5.3 * s, 0.0, -0.6), (0.8, 1.5, 1.1), T) for s in (-1, 1)], k=1.0); boca = ovoide(h(0, -2.9, 5.0), (2.55, 2.9, 3.0), T); cap = U(treu(cap, boca, k=0.35), *[con(h(0, 0.5, 4.8), h(0, -0.2, 5.6), 0.7, 1.05)], k=0.4)
    g.posa('cap', rugos(cap, 0.06, 1.2, 3), PELL, w=1.1, res=0.14, rev='#4a1f34', pell=lambda V, N: hexa(PELL) + (hexa('#cf8d96') - hexa(PELL)) * (0.7 * st(2.6, 1.0, np.linalg.norm(np.abs((V - c) @ T) - A(3.5, 1.4, 3.8), axis=1)))[:, None]); g.posa('gola', ovoide(h(0, -2.9, 2.7), (2.5, 2.8, 0.9), T), '#2a0f1e', w=0, pla=1, res=0.12); g.posa('lleng', ovoide(h(0, -4.5, 3.9), (1.7, 0.95, 1.5), T), '#b04a5c', w=0.7, res=0.11, brill=0.4); g.posa('camp', con(h(0, -0.6, 3.5), h(0, -1.7, 3.6), 0.28, 0.48), '#b04a5c', w=0.6, res=0.08)
    g.posa('dents', treu(placa([(-1.9, 0), (1.9, 0), (1.7, -0.95), (-1.7, -0.95)], 0.35, h(0, -0.4, 4.6), T, r=0.1), k=0), '#efe6d6', w=0.55, res=0.08)
    for s in (-1, 1):
        g.raya([toca(cap, h(x * s, 1.55 + 0.75 * np.sin((x - 1.1) / 2.5 * np.pi), 0), T @ A(0, 0, -1))[0] for x in np.linspace(1.1, 3.6, 11)], 0.62, marge=0.7); dit(g, 'cel%d' % s, [h(1.0 * s, 3.5, 4.4), h(2.4 * s, 4.2, 4.0), h(3.9 * s, 3.4, 3.2)], 0.55, 0.25, '#5e4a5c', w=0.7)
        g.raya([toca(cap, h(x * s, y, 0), T @ A(0, 0, -1))[0] for x, y in ((3.0, -4.6), (3.7, -3.6), (3.9, -2.4))], 0.3, marge=0.7)
    for i, y in enumerate((-5.6, -6.7)): g.raya([toca(cap, h(x, y + 0.05 * x * x, 0), T @ A(0, 0, -1))[0] for x in np.linspace(-2.6 + 0.5 * i, 2.6 - 0.5 * i, 11)], 0.34, marge=0.9)
    # tonsura
    for i in range(30):
        a = np.radians(-172 + 344 * i / 29); b = np.radians(24); p = h(np.sin(a) * np.cos(b) * 5.3, 0.6 + np.sin(b) * 5.0, -0.4 + np.cos(a) * np.cos(b) * 5.1); d = T @ A(np.sin(a), -1.1 if abs(a) > 0.9 else -0.35, np.cos(a)); d /= np.linalg.norm(d); g.posa('ton%d' % i, con(p - d * 0.2, p + d * (2.5 if abs(a) > 0.9 else 1.2), 0.85, 0.12), '#4f3d50', w=0.7, res=0.11)
    for i, (x, y, z, l, r, d) in enumerate(((-2.2, 5.2, 0.2, 4.6, 1.15, (-0.35, 1, 0)), (-3.6, 4.2, 0.8, 3.0, 0.9, (-0.9, 0.7, 0.2)), (-0.9, 5.6, 0.6, 2.8, 0.85, (0.15, 1, 0.3)))): g.posa('cr%d' % i, gemma(h(x, y, z), T @ A(*d), l, r, 6, i + 2), CRI, w=0.85, emet=0.35, brill=0.4)
    g.glow(h(-2.2, 8.0, 0.6), 4.0, CRI, 0.36)
    # el diapasó, tan alt com ell
    m = A(10.0, 12.0, 5.6); d = A(0.05, 1, 0.0); d /= np.linalg.norm(d); B = base(d, (-0.05, 0, 1)); q = lambda x, y, z=0.0: m + B @ A(x, y, z); g.posa('manec', con(q(0, -8.6), q(0, 5.4), 0.72, 0.62), FE, w=0.9, brill=0.55, res=0.12); g.posa('bola', esfera(q(0, -9.4), 1.15), FE, w=0.8, brill=0.6, res=0.11)
    forma = [(-3.0, 24.0), (-1.5, 24.0), (-1.5, 9.6), (-1.0, 8.2), (0, 7.6), (1.0, 8.2), (1.5, 9.6), (1.5, 24.0), (3.0, 24.0), (3.0, 9.0), (2.0, 6.3), (0, 5.2), (-2.0, 6.3), (-3.0, 9.0)]; g.posa('forca', placa(forma, 0.75, m, B, r=0.10, bisell=0.25), FE, w=1.1, brill=0.55, res=0.12, pell=taques(FE, '#727b9a', 2.4, 0.3, 4, 0.08))
    for s in (-1, 1):
        for k, (e, y0, y1) in enumerate(((4.1, 12.5, 23.0), (5.1, 15.0, 21.0))): g.raya([q(s * (e + 0.35 * np.sin(t * 9)), y0 + (y1 - y0) * t, 0) for t in np.linspace(0, 1, 26)], 0.42 - 0.1 * k, c='#e9d2ff', marge=60)
    g.glow(q(0, 17, 1), 7.5, '#c9a0ff', 0.42); g.fanal(q(-1.5, 17, 6), '#c9a0ff', 0.6, 8.0)
    sh, co = A(6.2, 13.8, 0.2), A(10.6, 9.4, 1.0); c2 = puny(g, 'ma2', q(0, 0.6), d, m - co, PELL, 0.68, 1.2, w=0.8); g.posa('br2', tub([sh, co, c2 - A(0, 0, 0.9)], [2.6, 2.7, 2.5], k=0.6), SOB, w=1.0, res=0.15)
    # el cançoner
    o = A(-9.6, 11.8, 7.0); Bl = base((-0.12, 0.92, -0.42), (-0.28, 0.42, 0.9)); b = lambda x, y, z=0.0: o + Bl @ A(x, y, z)
    for s in (-1, 1): Bs = Bl @ rot((0, 1, 0), 16 * s); g.posa('tapa%d' % s, caixa(o + Bs @ A(2.7 * s, 0, 0), (2.7, 3.7, 0.28), 0.12, Bs), '#7a3040', w=0.95, res=0.12); g.posa('full%d' % s, caixa(o + Bs @ A(2.5 * s, 0.15, -0.65), (2.4, 3.5, 0.42), 0.1, Bs), '#e9dfca', w=0.65, res=0.11)
    g.raya([b(-2.9, 1.6, 1.15), b(-2.9, -1.0, 1.15)], 0.45, c=OR, marge=1.2); g.posa('nota', ovoide(b(-3.3, -1.1, 1.05), (0.75, 0.52, 0.2), Bl @ rot((0, 0, 1), 20)), OR, w=0.45, res=0.07); g.raya([b(-2.9, 1.6, 1.15), b(-2.1, 1.0, 1.1), b(-1.9, 0.2, 1.05)], 0.45, c=OR, marge=1.2)
    sh, co, wr = A(-6.2, 13.8, 0.2), A(-11.4, 9.6, 1.0), b(-1.0, -4.9, 0.2); g.posa('br1', tub([sh, co, wr + A(-0.4, -0.6, -1.4)], [2.6, 2.7, 2.4], k=0.6), SOB, w=1.0, res=0.15); g.posa('ma1', U(con(wr + A(-0.3, -0.4, -1.0), b(-0.6, -3.9, -1.2), 1.2, 1.5), k=0), PELL, w=0.8, res=0.12); dit(g, 'pol', [b(0.6, -4.8, -0.6), b(1.1, -4.4, 0.7), b(0.9, -2.9, 1.15), b(0.4, -1.8, 1.1)], 0.85, 0.6, PELL, w=0.8); [dit(g, 'dq%d' % i, [b(-5.6, -1.6 + 1.25 * i, -1.6), b(-6.0, -1.6 + 1.25 * i, 0.2), b(-5.0, -1.7 + 1.25 * i, 1.3)], 0.6, 0.46, PELL, w=0.7) for i in range(3)]
    return g

NOMS = {'diapaso': 0}
if __name__ == '__main__': fes().fes('diapaso')
