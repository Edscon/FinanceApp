# Les claus dels cofres (0.095): una per a cada un. Totes tenen la mateixa mida i la mateixa inclinació, i es distingeixen pel color i pel cap, que és el
# tret del seu cofre: el dit del cofre vell, el tirador de la calaixera, la corona del rei i el caliu del ferrer.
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

FES_ = {'fusta': fusta, 'ferro': ferro, 'or': rei_, 'ferrer': ferrer_}
def fes(v): return FES_[v]()
NOMS = {'ic_clau_fusta': 'fusta', 'ic_clau_ferro': 'ferro', 'ic_clau_or': 'or', 'ic_clau_ferrer': 'ferrer'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
