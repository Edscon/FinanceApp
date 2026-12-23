# El Prisma: li van demanar que parlés clar. Des que li va créixer el vidre, tot el que diu surt de tres colors.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-26, cap=8); HAB, HAB2, EST, OR, PELL = '#3f3a6b', '#2a2649', '#d9cfc4', '#c79d4a', '#a99bb4'
    cos = U(con((0, 5, 0), (0, 14.4, 0), 4.6, 4.0), k=0); g.posa('cos', cos, HAB2, w=1.0, res=0.2)
    G = vestit(cos.infla(0.1), 16.4, 0.4, (3.4, 3.2), (7.8, 7.2), (0, 0), (0, 0.2), 0.7, 9, nu=72, nv=34, s=5, passos=230, corba_=0.8); g.posa('habit', graella(fina(G, 4, True), True), HAB, rev=HAB2, w=1.1, plec=0.30)
    # esclavina i estola
    G = vestit(cos.infla(0.5), 17.2, 11.2, (3.0, 2.9), (7.0, 6.2), (0, 0), None, 0.35, 8, nu=60, nv=16, s=8, passos=140); g.posa('escl', graella(esparraca(fina(G, 4, True), 0.10, 14, 3, True), True), '#564e8e', rev=HAB2, w=1.0, plec=0.36)
    P = fina(G, 4, True); [g.raya([P[i, int(P.shape[1] * 0.80)] for i in range(P.shape[0])], 0.4, c=OR, marge=0.6)]
    # mans juntes al voltant d'una espelma
    m = A(0.4, 9.0, 9.2)
    for s in (-1, 1): sh, co = A(4.4 * s, 13.4, 1.4), A(7.2 * s, 8.6, 3.8); w0 = m + A(2.6 * s, -1.4, -1.6); g.posa('man%d' % s, tub([sh, co, w0 + A(0.9 * s, 0.1, -1.0)], [2.0, 2.5, 2.7], k=0.9), HAB, w=1.0, res=0.15); u = w0 - co; u /= np.linalg.norm(u); g.posa('bocam%d' % s, torn([(0, -0.6), (2.6, -0.6), (3.0, 0.5), (2.5, 0.6), (0, 0.2)], w0 + A(0.5 * s, 0.05, -0.55), base(u, (0, 1, 0.2))), OR, w=0.75, res=0.12); ma(g, 'ma%d' % s, w0, (-0.62 * s, 0.35, 0.75), (0.75 * s, -0.55, 0.3), PELL, 0.82, corb=0.42, sep=9, polze=-s * (1 if True else 0), w=0.7)
    g.posa('cera', con(m + A(0, -2.6, 0), m + A(0, 2.4, 0), 1.05, 0.95), '#efe6d8', w=0.8, res=0.11); g.posa('deg', con(m + A(-0.8, 2.0, 0.7), m + A(-0.95, 0.2, 0.8), 0.3, 0.4), '#efe6d8', w=0.55, res=0.09); flama3(g, 'fl', m + A(0, 2.8, 0), 3.8, ('#b9c4ff', '#e6e9ff', '#ffffff')); g.glow(m + A(0, 4.2, 0), 5.4, '#cfd6ff', 0.5); g.fanal(m + A(0, 4.4, 1.2), '#d6dcff', 0.8, 5.5)
    # argolla d'or que li aguanta el cap
    g.posa('arg', torn([(1.6, -1.2), (3.2, -1.4), (3.7, -0.4), (3.0, 0.3), (3.5, 1.2), (2.6, 1.5), (1.4, 0.8)], (0, 18.0, 0.3)), OR, w=0.95, brill=0.5, res=0.13)
    c = A(0.1, 26.0, 0.6); T = rot((0, 0, 1), -7) @ rot((1, 0, 0), 5); h = lambda *q: c + T @ A(*q); tri = [(8.0 * np.sin(np.radians(a)), 8.0 * np.cos(np.radians(a)) - 1.0) for a in (0, 116, 244)]
    def vidre(V, N):
        q = (V - c) @ T; n = N @ T; o = hexa('#c9d2ff') + (hexa('#8d92d8') - hexa('#c9d2ff')) * st(5.0, -5.0, q[:, 1] + 0.6 * soroll3(V / 2.0, 3))[:, None]
        d = q[:, 0] * 0.55 + q[:, 1] * 0.83
        for k, col in ((-4.1, '#ff5a78'), (-3.0, '#ffc64a'), (-1.9, '#59d8ff')): t = st(0.62, 0.44, np.abs(q[:, 1] - 0.42 * q[:, 0] - k + 0.6)) * st(1.2, 2.2, q[:, 0]); o = o * (1 - t[:, None]) + hexa(col) * t[:, None]
        t = st(0.7, 0.52, np.abs(q[:, 1] + 0.30 * q[:, 0] + 2.2)) * st(-1.4, -2.4, q[:, 0]); o = o * (1 - 0.85 * t[:, None]) + 0.85 * t[:, None]
        l = st(0.5, 0.7, np.abs(n[:, 0]))[:, None] * st(0.85, 0.6, n[:, 2])[:, None]; o = o * (1 - l) + hexa('#7466c4') * l; return o
    pr = placa(tri, 3.0, c, T, r=0.12, bisell=0.9); g.posa('prisma', pr, '#c9d2ff', w=1.15, res=0.13, brill=0.5, emet=0.42, pell=vidre)
    for a in range(3): g.posa('urpa%d' % a, tubm(corba([(3.2 * np.sin(a * 2.09 + 1.05), 18.6, 0.3 + 3.2 * np.cos(a * 2.09 + 1.05)), (4.0 * np.sin(a * 2.09 + 1.05), 20.4, 0.3 + 3.6 * np.cos(a * 2.09 + 1.05)), (3.0 * np.sin(a * 2.09 + 1.05), 22.6, 0.6 + 3.3 * np.cos(a * 2.09 + 1.05))], pas=7), np.linspace(0.62, 0.3, 15), 9), OR, w=0.75, brill=0.5)
    # l'ull de dins
    e = h(0.1, 0.1, 3.0); B = T; al = [(-3.0, 0), (-1.6, 1.35), (0.2, 1.75), (1.9, 1.2), (3.0, 0), (1.7, -1.1), (0, -1.45), (-1.7, -1.0)]; g.posa('blanc', placa(al, 0.3, e, B, r=0.08, suau=True), '#fbf7ff', w=0.75, emet=1, res=0.08); g.posa('iris', ovoide(e + B @ A(0.4, 0.1, 0.35), (1.35, 1.35, 0.2), B), '#7a3fd0', w=0.4, emet=1, res=0.06); g.posa('nin', ovoide(e + B @ A(0.4, 0.1, 0.58), (0.42, 1.0, 0.14), B), '#1c0c30', w=0, emet=1, res=0.05); g.posa('bri', ovoide(e + B @ A(-0.1, 0.75, 0.72), (0.34, 0.26, 0.1), B), '#ffffff', w=0, emet=1, res=0.05); g.glow(e + B @ A(0, 0, 1), 8.5, '#b9a6ff', 0.34)
    # tres llums que l'acompanyen
    for i, (x, y, col, l) in enumerate(((-9.6, 25.8, '#ff5a78', 3.6), (-7.0, 32.0, '#ffc64a', 3.4), (8.6, 32.2, '#59d8ff', 3.6))): p = g.R.T @ A(x, y - l / 2, 0); g.posa('gem%d' % i, gemma(p, (0.12 * (i - 1), 1, 0), l, 1.0, 5, i + 3, punta=0.62), col, w=0.75, emet=0.75, ombra=0, grup='gem%d' % i); g.posa('gemb%d' % i, gemma(p, (-0.12 * (i - 1), -1, 0), l * 0.62, 1.0, 5, i + 3, punta=0.9), col, w=0.75, emet=0.75, ombra=0, grup='gem%d' % i); g.glow(p + A(0, l * 0.4, 0), 3.4, col, 0.42)
    return g

NOMS = {'prisma': 0}
if __name__ == '__main__': fes().fes('prisma')
