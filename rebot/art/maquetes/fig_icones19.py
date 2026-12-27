# Icones (19): el tret a L'Eixam dels herois de la 0.070. De cada un, la cosa amb què el fa, i prou.
import importlib
from peces import *
from fig_icones import *
from fig_icones2 import xispes, ona, clivellar
H = lambda n: importlib.import_module('fig_heroi_' + n)

def fes(v):
    g = fig(); B = g.R.T
    if v == 'sutge':       # el raspall de pues, i el núvol negre que n'espolsa
        R = H('escura'); c = B @ A(-2.4, 2.2, 0); a = B @ A(9.8, -12.4, -1); g.posa('ca', con(a, c, 1.35, 1.2), FU, w=1.5, res=0.13, pell=fusta(3, eix=(1.2, 1.2, 0.8))); R.pues(g, 'p0', c + B @ A(0, 0, -0.8), B @ rot((0, 0, 1), 8), 11.4, 20, 5, '#3a3546', 0.7, 1.4); R.pues(g, 'p1', c + B @ A(0, 0, 0.9), B, 9.0, 17, 8, '#5f5870', 0.7, 1.1); g.posa('nu', ovoide(c + B @ A(0, 0, 2.0), (2.9, 2.9, 1.5), B), R.OR, w=1.3, brill=0.6, res=0.11, pell=metall(OR, OR2)); g.glow(c + B @ A(0, 0, 3), 8, '#ff9a2e', 0.6)
        L = [ovoide(B @ A(x, y, 3), (r, r * 0.92, r)) for x, y, r in ((-7.6, -8.6, 3.4), (-3.4, -9.8, 3.6), (-10.6, -6.2, 2.6), (-0.4, -8.4, 2.6), (-6.0, -6.4, 2.8))]; g.posa('su', U(*L, k=0.3), '#4a4358', w=1.45, res=0.14, pell=drap_('#6a6280', '#241f30')); xispes(g, [(-11.6, -1.0, -1.0, 0.6, 0.55), (4.6, -10.6, 0.8, -0.2, 0.6), (9.8, 9.6, 1.0, 1.0, 0.6)], '#ffc070')
    elif v == 'aspes':     # les aspes del molí, girant
        R = H('moliner'); c = B @ A(0, 0, 0); [R.aspa(g, 'as%d' % i, c, B, 13.6, a + 24, 0) for i, a in enumerate((0, 90, 180, 270))]; g.posa('eix', con(c + B @ A(0, 0, -1), c + B @ A(0, 0, 2.6), 2.9, 2.4), OR, w=1.4, brill=0.55, res=0.12, pell=metall(OR, OR2)); g.glow(c + B @ A(0, 0, 3), 6, '#ffb648', 0.45)
        [ona(g, 'o%d' % i, c, 12.6, '#ffe6b0', a - 13, a + 13, 0.8) for i, a in enumerate((70, 160, 250, 340))]
    elif v == 'gos':       # el gos d'atura, de cara: serrell, llengua i picarol
        P1, P2, P3 = '#c09c70', '#6a4a38', '#f0dcb0'; c = B @ A(0, 0.4, 0); T = B @ rot((0, 0, 1), 5); h = lambda x, y, z=0.0: c + T @ A(x, y, z); pe = lambda s, a=P1, b=P2: drap_(a, b, s)
        for s in (-1, 1): C = corba([h(5.4 * s, 5.2, -1), h(10.0 * s, 4.4, -1), h(11.4 * s, -2.6, 0)], pas=7); g.posa('or%d' % s, tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.5, 1], [2.6, 3.4, 1.0]), 11), P2, w=1.4, pell=pe(4, '#8a6448', '#3f2b24'))
        g.posa('cap', U(ovoide(h(0, 1, 0), (8.0, 7.6, 7.0), T), ovoide(h(0, -3.6, 4.6), (5.0, 3.9, 4.4), T), k=1.6), P1, w=1.55, res=0.14, pell=pe(3)); R = np.random.default_rng(4)
        for i, x in enumerate((-6.4, -3.6, -0.8, 2.2, 5.2)): C = corba([h(x * 0.6, 8.0, 2.4), h(x * 0.95, 5.2, 7.2), h(x * 1.12, 1.4 + 0.5 * (i % 2), 7.4)], pas=7); g.posa('se%d' % i, tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.45, 1], [1.8, 2.1, 0.12]), 10), P3 if i % 2 else P1, w=1.15, pell=pe(5 + i, P3 if i % 2 else P1, P2 if i % 2 == 0 else P1))
        for s in (-1, 1): p = h(3.3 * s, 0.7, 8.6); g.posa('ul%d' % s, ovoide(p, (1.15, 1.0, 0.4), T), '#ffd878', w=0.9, emet=1, ombra=0, res=0.07); g.glow(p + B @ A(0, 0, 1), 3.4, '#ffb648', 0.6)
        g.posa('nas', ovoide(h(0, -1.6, 9.0), (2.0, 1.5, 1.0), T), '#1c1620', w=1.1, brill=0.8, res=0.09); g.posa('lle', placa([(-1.6, 0), (1.6, 0), (1.5, -3.6), (0, -4.6), (-1.5, -3.6)], 0.5, h(0.3, -5.6, 8.0), T, r=0.2), '#e86a7a', w=1.1, res=0.09)
        for i, x in enumerate((-4.6, -2.6, 2.8, 4.8)): C = corba([h(x, -4.4, 6.2), h(x * 1.1, -6.6, 6.6), h(x * 1.2, -8.8, 5.8)], pas=6); g.posa('ba%d' % i, tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.5, 1], [1.3, 1.4, 0.1]), 9), P3, w=1.0, pell=pe(11 + i, P3, P1))
        p = h(0.2, -11.2, 5.0); g.posa('col', aro(h(0, -7.4, 0), 6.0, 7.6, 1.2, T @ rot((1, 0, 0), 10), 0.3), '#a83a34', w=1.2, res=0.12); g.posa('pic', esfera(p, 2.2), OR, w=1.35, brill=0.6, res=0.1, pell=metall(OR, OR2)); g.glow(p + B @ A(0, 0, 2), 6, '#ffbe4c', 0.6)
    elif v == 'fil':       # el cabdell, amb les dues agulles i el fil que se'n va
        R = H('teixidora'); c = B @ A(0, -0.8, 0); [g.posa('ag%d' % i, con(c + B @ (A(np.cos(np.radians(a)), np.sin(np.radians(a)), -0.1) * -13.0), c + B @ (A(np.cos(np.radians(a)), np.sin(np.radians(a)), 0.1) * 12.6), 0.5, 1.0), AC, w=1.35, brill=0.7, res=0.11, pell=metall(AC, AC2, 4)) for i, a in enumerate((48, 132))]; [g.posa('bo%d' % i, esfera(c + B @ (A(np.cos(np.radians(a)), np.sin(np.radians(a)), 0.1) * 13.4), 1.7), OR, w=1.25, brill=0.6, res=0.1, pell=metall(OR, OR2)) for i, a in enumerate((48, 132))]
        R.cabdell(g, 'cab', c, 8.6, B, 6); g.glow(c + B @ A(0, 0, 8), 11, R.LL, 0.3); P = corba([c + B @ A(5.6, -6.0, 4), c + B @ A(9.6, -9.6, 3), c + B @ A(12.8, -6.4, 3), c + B @ A(11.0, -2.6, 3)], pas=8); g.posa('fi', tubm(P, 0.62, 8), R.FIL3, w=1.0, emet=0.5, ombra=0)
    elif v == 'bombolles': # una bombolla amb algú a dins, i dues que pugen
        R = H('bus')
        def bomb(n, x, y, r, dins=False):
            p = B @ A(x, y, 0); g.posa(n + 'v', ovoide(p, (r, r, r * 0.35), B), '#2f8f98', w=1.5, emet=0.45, ombra=0, res=0.13, pell=lambda V, N, p=p, r=r: (lambda d: hexa('#1d5f74') + (hexa('#c8fff4') - hexa('#1d5f74')) * st(0.62, 0.98, d)[:, None])(np.linalg.norm(((V - p) @ B)[:, :2], axis=1) / r)); C = corba([p + B @ (A(np.cos(t), np.sin(t), 0.6) * r * 0.72) for t in np.radians((108, 135, 164))], pas=6); g.posa(n + 'b', tubm(C, r * 0.09 * np.sin(np.linspace(0.3, np.pi - 0.3, len(C))) + 0.05, 7), '#ffffff', w=0, emet=1, ombra=0); g.posa(n + 'c', ovoide(p + B @ A(r * 0.5, -r * 0.52, r * 0.6), (r * 0.10, r * 0.08, 0.1), B), '#ffffff', w=0, emet=1, ombra=0, res=0.07); g.glow(p, r * 1.7, R.LL, 0.32)
        bomb('a', -1.6, -2.4, 9.4); bomb('b', 8.8, 8.4, 3.7); bomb('c', 2.4, 11.4, 2.3); R.rap(g, B @ A(-1.6, -3.0, 5.0), B, 1.62, 'a')
    elif v == 'ocell':     # l'ocell de foc, amb les ales obertes
        R = H('ocellaire'); c = B @ A(0, -0.6, 0); k = 2.25; T = B; h = lambda x, y, z=0.0: c + T @ (A(x, y, z) * k)
        for s in (-1, 1):
            for i in range(4): d = T @ rot((0, 0, 1), -(26 + 25 * i) * s) @ A(0, 1, 0); R.ploma(g, 'al%d%d' % (s, i), h(1.2 * s, 0.2 - 0.3 * i, -0.8 - 0.1 * i), d, T @ A(0.1 * s, 0, 1), (12.0, 12.4, 11.2, 9.0)[i], 2.6, ('#ff9a3a', '#ff7a2a', '#e8542a', '#c23a2a')[i], '#8a1e24', '#fff0a8', 1.15, 3 + i)
        for i, a in enumerate((162, 180, 198)): R.ploma(g, 'cu%d' % i, h(0, -1.6, -0.8), T @ rot((0, 0, 1), a) @ A(0, 1, 0), T @ A(0, 0, 1), (7.6, 9.4, 7.6)[i], 2.2, '#e8542a', '#8a1e24', '#ffe08a', 1.1, 11 + i)
        R.ocell(g, c, T, k, '', 'oc', False); g.glow(c + B @ A(0, 0, 5), 12, R.LL, 0.3)
    elif v == 'ruixat':    # el núvol enfadat, la pluja i el llamp
        R = H('nuvol'); R.cap_nuvol(g, B @ A(0.6, 2.2, 0), B, '', 0.92, 0.0, False)
        for i, (x, y) in enumerate(((-9.4, -7.2), (-5.6, -9.6), (-1.6, -6.8), (7.6, -8.8), (10.8, -5.8))): p = B @ A(x, y, 2); g.posa('go%d' % i, U(esfera(p, 1.05), con(p, p + B @ A(0.5, 3.4, 0), 0.9, 0.08), k=0.2), R.AIG, w=1.1, emet=0.75, ombra=0, res=0.08)
        P = [(2.6, -4.0), (5.6, -4.0), (4.0, -8.0), (6.0, -8.0), (1.2, -14.4), (2.4, -9.6), (0.6, -9.6)]; m = np.mean(P, 0); g.posa('ll', placa([(x - m[0], y - m[1]) for x, y in P][::-1], 0.9, B @ A(m[0], m[1], 4), B, r=0.1, bisell=0.25), '#ffe98a', w=1.25, emet=0.95, ombra=0, res=0.09); g.glow(B @ A(3, -8.6, 5), 7, '#ffe98a', 0.5)
    elif v == 'planetes':  # un planeta amb anell, dos de petits i un estel, tots en fila
        R = H('astrologa'); R.astre(g, 'p1', B @ A(-1.0, -1.0, 0), 6.4, ('#e88a4a', '#a8442e', '#ffd08a'), 3, '#f0d6a0', B @ rot((0, 0, 1), 24), 1.5); R.astre(g, 'p2', B @ A(-9.0, -10.0, 1), 3.1, ('#58a8d8', '#2c5a9c', '#c8f0ff'), 4, None, B, 1.4); R.astre(g, 'p3', B @ A(8.4, 6.0, 1), 2.7, ('#a87ae0', '#5a3a9c', '#e6ccff'), 5, None, B, 1.35); R.estel(g, 'es', B @ A(10.6, 12.2, 2), 3.6, R.LL, B, 1.0, 1.2); R.estel(g, 'e2', B @ A(-9.8, 9.0, 0), 2.0, R.LL, B, 1.0, 0.95); R.estel(g, 'e3', B @ A(9.4, -8.6, 0), 1.6, R.LL, B, 1.0, 0.9)
    return g

def drap_(a, b, s=3): return taques(a, b, 2.4, 0.26, s, 0.22)

NOMS = {'ic_t_sutge': 'sutge', 'ic_t_aspes': 'aspes', 'ic_t_gos': 'gos', 'ic_t_fil': 'fil', 'ic_t_bombolles': 'bombolles', 'ic_t_ocell': 'ocell', 'ic_t_ruixat': 'ruixat', 'ic_t_planetes': 'planetes'}
if __name__ == '__main__': fes('sutge').fes('ic_t_sutge')
