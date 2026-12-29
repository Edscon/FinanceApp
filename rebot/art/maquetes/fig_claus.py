# Les claus dels cofres i de les gerres (0.095): una per a cada un. Totes tenen la mateixa mida i la mateixa inclinació, i es distingeixen pel color i pel
# cap, que és el tret del seu cofre: el dit del cofre vell, el tirador de la calaixera, la corona del rei, el caliu del ferrer, el fang amb el cordill, la
# cara de la gerra negra i l'esmalt de la reial.
from fig_baguls import *
FUSTA_, VERD, VERD2, OR_, OR2 = '#6a4a34', '#5f9a86', '#234a44', '#d8ad58', '#74502a'

def taller(gz=38, U=31):   # el llenç, i com s'hi col·loca tot: la y puja cap al cap de la clau
    g = fig(U=U, gir=-14, cap=8); T = g.R.T; R = T @ rot(Z_, gz); c = T @ A(0.4, -0.6, 0)
    return g, T, R, (lambda x, y, z=0.0: c + R @ A(x, y, z))
def canya(g, h, R, col, m, a=4.6, b=-12.8, r=(1.55, 1.35), anells=(1.4, -1.0), w=1.4):   # la canya, amb els seus anells
    g.posa('ca', cares(rugos(con(h(0, a), h(0, b), *r), 0.08, 1.0, 5), 1.2, 0.10, 6), col, w=w, res=0.12, **m(4))
    for i, y in enumerate(anells): g.posa('ar%d' % i, torn([(0, -0.7), (2.0, -0.6), (2.3, 0), (2.0, 0.6), (0, 0.7)], h(0, y), R), col, w=1.05, res=0.11, **m(8 + i))
def dents(g, h, R, col, m, P, z=1.05): g.posa('de', placa(P, z, h(0, -12.8), R, r=0.14, bisell=0.2), col, w=1.4, res=0.12, **m(6))

def fusta():      # la del cofre vell: ferro rovellat i tort, un os lligat i un tros de fusta de tapa
    g, T, R, h = taller(); m = lambda s: dict(brill=0.3, pell=taques('#a0644a', '#3e2822', 1.9, 0.34, s, 0.14)); k = '#8d5842'
    g.posa('an', anella(h(0, 9.2), 4.7, 1.2, R[:, 2]), k, w=1.5, res=0.13, **m(3)); canya(g, h, R, k, m, 4.9)
    dents(g, h, R, k, m, [(0.4, 0), (6.6, 0.4), (6.2, 2.6), (4.2, 2.4), (4.4, 3.6), (5.4, 3.8), (5.2, 5.6), (0.4, 5.4)])
    # la fusta, travessada a l'ull, amb la corda
    g.posa('fu', cares(rugos(caixa(h(-0.2, 9.2, 0.2), (6.6, 1.55, 0.95), 0.25, R @ rot(Z_, -14)), 0.16, 1.6, 4), 1.4, 0.2, 5, bloc=True), FUS, w=1.35, res=0.13, pell=llenya(3, '#8a6244', '#432c20'))
    for i, x in enumerate((-1.5, 1.7)): corda(g, 'co%d' % i, [h(x + 0.3, 9.2 + 2.1 * np.cos(a) - 0.2 * x, 0.2 + 1.5 * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 16)], 0.46, '#cbb287')
    # el dit, que encara l'agafa
    P = [h(-5.6, 2.6, 2.0), h(-3.6, 3.4, 3.0), h(-1.0, 3.6, 3.2), h(1.7, 2.6, 2.6)]
    for i in range(3): os(g, 'd%d' % i, P[i], P[i + 1], 0.62, OS_, w=1.05, cap=1.5, res=0.09)
    return g

def ferro():      # la de la calaixera: llautó verd de vell, amb el tirador d'escut i la llum freda
    g, T, R, h = taller(); m = lambda s: dict(brill=0.45, pell=taques('#79b39c', VERD2, 1.8, 0.32, s, 0.12)); k = VERD
    E_ = [(-4.7, 3.6), (-2.6, 5.4), (0, 4.4), (2.6, 5.4), (4.7, 3.6), (4.2, 0.2), (2.2, -2.8), (0, -4.6), (-2.2, -2.8), (-4.2, 0.2)]
    g.posa('es', treu(placa(E_, 1.15, h(0, 9.0), R, r=0.2, bisell=0.35), ovoide(h(0, 9.6, 1.4), (1.9, 2.3, 1.6), R)), k, w=1.5, res=0.13, **m(3)); g.posa('vo', aro(h(0, 9.6, 1.0), 1.75, 2.5, 0.5, R @ rot(X_, 90)), OR_, w=1.05, res=0.1, brill=0.7, pell=metall(OR_, OR2))
    g.posa('gm', gemma(h(0, 9.6, 1.1), R @ A(0, 1, 0), 4.0, 1.5, 6, 4), FO[1], w=1.0, brill=1, emet=0.5, res=0.09); g.glow(h(0, 9.6, 3), 5.0, LL, 0.55)
    canya(g, h, R, k, m, 5.0); dents(g, h, R, k, m, [(0.4, 0), (6.4, 0), (6.4, 1.6), (3.0, 1.6), (3.0, 2.6), (6.4, 2.6), (6.4, 4.2), (3.0, 4.2), (3.0, 5.2), (5.2, 5.2), (5.2, 6.6), (0.4, 6.6)])
    # el drap vermell
    g.posa('nu', torn([(1.2, -0.9), (2.2, -0.7), (2.5, 0), (2.2, 0.7), (1.2, 0.9)], h(0, 3.2), R), VE, w=1.0, res=0.1, pell=taques(VE, VE2, 1.4, 0.3, 4))
    cinta_vent(g, 'd1', [h(-1.2, 3.2, 1.8), h(-3.8, 1.2, 2.4), h(-4.2, -2.6, 2.0), h(-6.6, -5.4, 1.4)], 2.1, VE, VE2, s=3, ona=0.5, w=1.15); cinta_vent(g, 'd2', [h(-0.8, 2.8, 2.0), h(-2.2, 0.0, 2.8), h(-2.0, -4.0, 2.6)], 1.5, VE, VE2, s=5, ona=0.4, w=1.0)
    return g

def rei_():       # la del cofre reial: or, amb la calavera coronada i el foc fred als ulls
    g, T, R, h = taller(U=33); m = lambda s: dict(brill=0.65, pell=metall('#e0b45c', '#6d4522', s)); k = OR_
    Q = T @ rot(Z_, 24); o = h(0, 8.0, 1.0)
    crani(g, 'cr', o, Q, 1.22, '#e2d6ba', w=1.35, barra=False, dents=4, ull=FO[1], fons='#0a1430', pell=taques('#eadfc6', '#99876a', 1.8, 0.26, 4)); g.glow(o + Q @ A(0, 0, 4), 7, LL, 0.45)
    corona_(g, o + Q @ A(0, 4.6, -0.4), 0.62, col='#e0b45c', col2='#74502a')
    for s in (-1, 1): g.posa('vl%d' % s, tubm(corba([h(1.2 * s, 2.0), h(4.6 * s, 2.0, 0.4), h(6.4 * s, 4.6, 0.2), h(4.6 * s, 6.0, 0)], pas=6), np.linspace(1.0, 0.45, 19), 8), k, w=1.15, res=0.11, **m(5 + s))
    canya(g, h, R, k, m, 3.6, anells=(2.2, 0.2, -1.6)); P = [(0.4, 0), (6.8, 0), (6.8, 6.4), (0.4, 6.4)]
    g.posa('de', treu(placa(P, 1.05, h(0, -12.8), R, r=0.14, bisell=0.2), caixa(h(4.0, -9.6), (0.75, 1.9, 3.0), 0.1, R), caixa(h(4.0, -9.6), (1.9, 0.75, 3.0), 0.1, R), caixa(h(7.0, -9.6), (1.0, 0.8, 3.0), 0.1, R)), k, w=1.4, res=0.12, **m(6))
    return g

def ferrer_():    # la de l'arca del ferrer: ferro fosc acabat de forjar, roent pel cap i per les dents
    g, T, R, h = taller(); fe = lambda s: taques('#7a8092', '#24262f', 2.0, 0.32, s, 0.12); m = lambda s: dict(brill=0.5, pell=fe(s)); k = '#5d6272'
    # el cap és una ferradura, i a dins hi crema el caliu
    C = [h(4.6 * np.sin(a), 9.2 - 5.0 * np.cos(a), 0) for a in np.linspace(0.55, 2 * np.pi - 0.55, 30)]
    g.posa('fe', cares(rugos(U(*[con(p, q_, 1.5, 1.5) for p, q_ in zip(C[:-1], C[1:])], k=0.3), 0.1, 1.2, 4), 1.3, 0.16, 5), k, w=1.55, res=0.13, **m(3))
    for i, j in enumerate((3, 9, 20, 26)): g.posa('cl%d' % i, esfera(C[j] + R @ A(0, 0, 1.45), 0.55), CA[1], w=0.7, res=0.08, emet=0.9)
    flama3(g, 'fl', h(0, 4.6, 0.4), 10.4, CA, 1.0); g.glow(h(0, 9, 3), 8, CL, 0.42); g.fanal(h(0, 9, 7), CL, 0.22, 10)
    g.posa('co', cares(caixa(h(0, 4.2), (2.9, 1.0, 1.7), 0.25, R), 1.1, 0.12, 4), k, w=1.3, res=0.12, **m(7)); canya(g, h, R, k, m, 3.6, anells=(0.4,))
    ro = lambda V, N: (lambda y: (lambda a, b: a + (b - a) * st(-0.8, 1.6, y)[:, None])(fe(9)(V, N), taques(CA[1], CA[0], 1.4, 0.3, 5)(V, N)))((V - h(2.8, -9.6)) @ R[:, 0])
    g.posa('de', placa([(0.4, 0), (6.8, 0), (6.8, 2.4), (4.6, 2.4), (4.6, 3.6), (6.8, 3.6), (6.8, 6.4), (0.4, 6.4)], 1.15, h(0, -12.8), R, r=0.14, bisell=0.2), k, w=1.45, res=0.11, pell=ro, emet=0.25); g.glow(h(6.4, -9.6, 2), 5.5, CL, 0.5); xispes(g, [(9.4, -9.0, 1.0, 1.8, 0.5), (10.4, -5.4, 0.4, 1.5, 0.45)], CA[2], 5)
    return g

def fang_():      # la de la gerra de fang: el cap és de terra cuita, esquerdat i lligat amb cordill
    g, T, R, h = taller(); m = lambda s: dict(brill=0.35, pell=rovell(s)); k = '#6d7180'; pe = taques('#c07a52', '#5c3323', 2.2, 0.34, 4)
    s = rugos(treu(torn([(0, -4.6), (1.9, -4.5), (4.6, -2.0), (5.2, 0.8), (3.6, 3.4), (2.5, 4.2), (3.2, 5.6), (0, 5.8)], h(0, 9.0), R, r=0.2), ovoide(h(0, 9.4, 4.8), (1.9, 1.9, 3.0), R)), 0.2, 1.6, 5); g.posa('ge', s, '#a8674a', w=1.55, res=0.13, brill=0.3, pell=pe)
    g.posa('gl', gemma(h(0, 9.4, 3.0), R @ rot(Z_, 12) @ A(0, 1, 0), 3.4, 1.15, 5, 3), '#e8f0fa', w=0.95, brill=0.9, emet=0.5, res=0.08); g.glow(h(0, 9.4, 5), 4.2, '#cfe2ff', 0.55)
    esquerda(g, s, h, R, [(-2.6, 11.4), (-3.4, 9.8), (-2.7, 8.4), (-3.4, 7.0)], 0.5); esquerda(g, s, h, R, [(2.6, 7.6), (3.3, 6.6), (2.2, 5.8)], 0.45)
    corda(g, 'co', [h(2.75 * np.cos(a), 13.2, 2.75 * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 20)], 0.55, '#dcc497')
    for i, L in enumerate(([h(-1.6, 13.0, 2.6), h(-4.4, 12.4, 3.2), h(-6.6, 9.6, 2.6), h(-6.0, 6.6, 2.2)], [h(-1.2, 12.8, 2.8), h(-3.6, 10.8, 4.4), h(-4.8, 7.4, 4.6)])): corda(g, 'cu%d' % i, corba(L, pas=6), 0.48, '#dcc497')
    canya(g, h, R, k, m, 4.9, anells=(3.2, 1.0)); dents(g, h, R, k, m, [(0.4, 0), (6.4, 0), (6.4, 2.0), (4.4, 2.0), (4.4, 4.0), (6.4, 4.0), (6.4, 6.0), (0.4, 6.0)])
    return g

def negra_():     # la de la gerra negra: la mateixa cara, amb les banyes i el foc a dins
    g, T, R, h = taller(U=33); pe = lambda s: taques('#5c5a6c', '#1d1a26', 2.2, 0.3, s); m = lambda s: dict(brill=0.75, pell=pe(s)); k = '#4a4854'; Q = T @ rot(Z_, 24); o = h(0, 8.6, 0)
    q = lambda x, y, z=0.0: o + Q @ A(x, y, z)
    s = rugos(torn([(0, -5.4), (2.0, -5.2), (4.8, -2.2), (5.2, 0.8), (3.8, 3.8), (1.6, 5.2), (0, 5.4)], o, Q, r=0.2), 0.1, 1.8, 5)
    ull = [placa([(-1.9 * d, 1.1), (0.5 * d, 0.2), (1.5 * d, -0.9), (0, -1.3), (-1.5 * d, -0.5)][::d], 1.8, q(-2.3 * d, 0.9, 4.6), Q @ rot(Y_, -20 * d), r=0.1) for d in (1, -1)]
    bo = placa([(-3.3, 0.9), (-1.6, 0.2), (0, 0.5), (1.6, 0.2), (3.3, 0.9), (2.2, -1.2), (0, -1.9), (-2.2, -1.2)], 2.2, q(0, -2.3, 4.6), Q, r=0.1)
    g.posa('ge', treu(s, *ull, bo, k=0.1), k, w=1.6, res=0.13, brill=0.75, pell=pe(4)); g.posa('in', torn([(0, -4.4), (1.6, -4.2), (4.0, -1.8), (4.3, 0.8), (3.0, 3.0), (0, 4.0)], o, Q), '#ff3a2a', w=0.4, emet=0.95, ombra=0, res=0.16, pell=taques('#ff7a3a', '#a01420', 1.6, 0.4, 3)); g.glow(q(0, -0.4, 7), 7, '#ff3a2a', 0.5)
    for i, x in enumerate((-1.7, -0.55, 0.55, 1.7)): g.posa('de%d' % i, con(q(x, -1.5, 4.5 - 0.2 * x * x), q(x, -2.8, 4.6 - 0.2 * x * x), 0.5, 0.1), '#e6dabc', w=0.8, res=0.08)
    for d in (1, -1):
        P = [q(3.4 * d, 3.2, 0), q(6.2 * d, 4.2, 0.2), q(7.4 * d, 6.8, 0.2), q(6.6 * d, 9.6, 0.4)]
        for i, (a, b, ra, rb) in enumerate(zip(P[:-1], P[1:], (1.35, 1.1, 0.8), (1.1, 0.8, 0.14))): g.posa('ba%d%d' % (d, i), con(a, b, ra, rb), '#d3c6a8', w=1.2, res=0.11, pell=taques('#dccfb0', '#7f6f54', 1.4, 0.3, 4 + i))
    canya(g, h, R, k, m, 3.4, anells=(1.6, -0.6)); dents(g, h, R, k, m, [(0.4, 0), (7.0, -0.8), (5.0, 1.4), (7.0, 2.8), (4.8, 4.0), (6.4, 6.6), (0.4, 6.0)])
    return g

def reial_():     # la de la gerra reial: esmalt blau vorejat d'or, amb la gemma encesa
    g, T, R, h = taller(U=32); G = lambda s: metall('#e6bb62', '#74502a', s); m = lambda s: dict(brill=0.75, pell=G(s)); BL = taques('#3a68c4', '#142a5c', 2.4, 0.34, 4)
    F_ = lambda e: [(-(5.0 + e) , 2.6), (-(3.2 + e * 0.7), 5.4 + e * 0.6), (0, 6.6 + e), (3.2 + e * 0.7, 5.4 + e * 0.6), (5.0 + e, 2.6), (4.2 + e, -1.6 - e * 0.3), (0, -5.0 - e), (-(4.2 + e), -1.6 - e * 0.3)]
    g.posa('or', placa(F_(1.0), 1.0, h(0, 8.6), R, r=0.2, bisell=0.2), OR_, w=1.55, res=0.13, brill=0.75, pell=G(3)); g.posa('es', placa(F_(0.0), 1.1, h(0, 8.6, 1.0), R, r=0.15, bisell=0.1), '#2f58aa', w=1.1, res=0.12, brill=0.95, pell=BL)
    g.posa('vo', aro(h(0, 9.0, 2.3), 1.9, 2.6, 0.5, R @ rot(X_, 90)), OR_, w=1.0, res=0.1, brill=0.75, pell=G(4)); g.posa('gm', gemma(h(0, 9.0, 2.4), R @ A(0, 1, 0), 4.4, 1.6, 6, 4), FO[1], w=1.05, brill=1, emet=0.5, res=0.09); g.glow(h(0, 9, 5), 6, LL, 0.4)
    for i, (x, y, a, l) in enumerate(((-4.2, 14.2, 24, 3.0), (0, 15.6, 0, 4.0), (4.2, 14.2, -24, 3.0))): g.posa('pu%d' % i, con(h(x, y), h(x, y) + R @ rot(Z_, a) @ A(0, l, 0), 1.15, 0.16), '#eec56c', w=1.1, res=0.1, brill=0.75, pell=G(5 + i)); g.posa('bo%d' % i, esfera(h(x, y) + R @ rot(Z_, a) @ A(0, l, 0), 0.7), FO[2], w=0.8, res=0.08, brill=1, emet=0.4)
    canya(g, h, R, OR_, m, 3.2, anells=(1.8, -5.0)); g.posa('an', torn([(1.2, -2.6), (2.0, -2.4), (2.2, 0), (2.0, 2.4), (1.2, 2.6)], h(0, -1.6), R), '#2f58aa', w=1.0, res=0.1, brill=0.95, pell=BL)
    dents(g, h, R, OR_, m, [(0.4, 0), (6.6, 0), (7.4, 1.6), (6.0, 2.0), (6.0, 3.0), (7.4, 3.4), (7.4, 4.6), (6.0, 5.0), (6.0, 6.4), (0.4, 6.4)]); g.posa('dg', gemma(h(3.2, -9.6, 1.1), R @ A(0, 1, 0), 2.6, 0.9, 6, 5), FO[1], w=0.8, brill=1, emet=0.4, res=0.08)
    return g

FES_ = {'fusta': fusta, 'ferro': ferro, 'or': rei_, 'ferrer': ferrer_, 'fang': fang_, 'negra': negra_, 'reial': reial_}
def fes(v): return FES_[v]()
NOMS = {'ic_clau_fusta': 'fusta', 'ic_clau_ferro': 'ferro', 'ic_clau_or': 'or', 'ic_clau_ferrer': 'ferrer', 'ic_clau_fang': 'fang', 'ic_clau_negra': 'negra', 'ic_clau_reial': 'reial'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
