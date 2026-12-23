# El Roc: era la clau de volta d'un pont. El pont va caure; ell, no.
from peces import *
from mira import Figura, hexa, st

PED, PED2, PED3, MOL, MOL2, FE, NEG, LL, LL2 = '#8b8794', '#5f5b6c', '#b3aeb6', '#6f8a48', '#4b6236', '#565a66', '#0e0f14', '#4df0b0', '#e0fff2'

def fes(v=0):
    g = Figura(gir=-25, cap=7, U=56, y0=48.5)
    def pell(s, mol=0.62): return lambda V, N: (lambda b, m: b + ((hexa(MOL) + (hexa(MOL2) - hexa(MOL)) * st(0.0, 0.3, soroll3(V * 0.9, s + 7))[:, None]) - b) * m[:, None])(taques(PED, PED2, 2.4, 0.22, s, 0.12)(V, N), st(mol - 0.06, mol + 0.06, N[:, 1] + 0.42 * soroll3(V * 0.55, s + 3)))
    bloc = lambda n, sdf, s, mol=0.72, w=1.1, res=0.17, am=0.42, mida=2.6: g.posa(n, cares(rugos(sdf, 0.08, 1.1, s), mida, am, s), PED, w=w, res=res, rev=NEG, pell=pell(s, mol))
    esc = lambda p, r, k=0.55: (g.posa('ll%d' % int(abs(p[0] * 100 + p[1] * 7)), esfera(p, r * 0.70), LL, w=0.0, emet=0.9, ombra=0, res=0.14, pell=lambda V, N, p=p: hexa('#1c8f78') + (hexa('#a8ffdf') - hexa('#1c8f78')) * st(0.35, 0.95, (N @ (g.R.T @ A(0, 0, 1))))[:, None]), g.glow(p, r * 1.9, LL, k * 0.8))
    # cames: dos pilons
    for s, x, z, a in ((-1, -4.2, -1.2, -12), (1, 4.4, 1.8, 14)): R = rot((0, 1, 0), a); bloc('peu%d' % s, caixa((x, 2.0, z + 0.6), (3.2, 1.95, 3.6), 0.5, R), 4 + s, 0.86); esc(A(x * 0.95, 4.6, z * 0.6), 1.7, 0.35); bloc('cam%d' % s, caixa((x * 0.95, 6.6, z * 0.7), (2.6, 1.9, 2.7), 0.6, R @ rot((0, 0, 1), 5 * s)), 9 + s, 0.9)
    # maluc, tors i clau de volta al pit
    esc(A(0, 9.4, 0), 3.0, 0.3); bloc('mal', caixa((0, 9.6, 0), (4.6, 1.9, 3.5), 0.7), 14, 0.9); esc(A(0, 12.4, 0.4), 3.6, 0.3)
    tors = U(caixa((0, 17.4, 0.2), (6.2, 4.4, 4.6), 1.2), caixa((-0.2, 20.6, -0.6), (7.6, 2.6, 4.6), 1.2, rot((0, 0, 1), 3)), k=1.0); g.posa('tors', cares(rugos(treu(tors, placa([(-2.6, 21.0), (2.6, 21.0), (1.7, 13.6), (-1.7, 13.6)], 1.4, (0, 0, 5.4))), 0.09, 1.2, 3), 3.0, 0.45, 4), PED, w=1.2, res=0.18, rev=NEG, pell=pell(4, 0.66))
    clau = placa([(-2.2, 20.6), (2.2, 20.6), (1.4, 14.0), (-1.4, 14.0)], 1.0, (0, 0, 4.7), r=0.18); g.posa('clau', rugos(clau, 0.05, 0.9, 6), PED3, w=0.95, res=0.1, pell=taques(PED3, PED, 1.6, 0.24, 3, 0.1)); t = np.linspace(0.6, 4.6 * np.pi, 80); S = np.array([(0.115 * a * np.sin(a), 17.6 + 0.115 * a * np.cos(a), 5.78) for a in t]); g.posa('esp', tubm(S, 0.22, 7), LL, w=0, emet=1, ombra=0); g.raya(list(S + A(0.06, -0.10, -0.02)), 0.5, marge=1.2) if False else None; g.glow(A(0, 17.6, 6.4), 4.2, LL, 0.40); g.fanal(A(0, 17.6, 10.0), LL, 0.22, 7.0)
    # esquerdes lligades amb grapes de ferro
    s_ = lambda x, y: toca(tors, (x, y, 0), (0, 0, -1))[0]
    for L, gr in (([(-3.4, 21.6), (-4.4, 20.0), (-3.8, 18.4), (-4.8, 16.6), (-4.2, 15.2)], ((-4.1, 19.2), (-4.3, 16.8))), ([(4.0, 20.4), (4.9, 18.8), (4.3, 17.2), (5.0, 15.6)], ((4.6, 18.0),))):
        g.raya([s_(*q) for q in L], 0.62, marge=1.0); g.raya([s_(*q) + A(0, 0, 0.05) for q in L], 0.26, marge=1.4, c=LL)
        for i, (x, y) in enumerate(gr): p = s_(x, y) + A(0, 0, 0.35); g.posa('gr%d' % int(abs(x * 10 + y)), U(con(p + A(-1.1, 0.2, 0), p + A(1.1, -0.2, 0), 0.32, 0.32), *[con(p + A(1.1 * s, -0.2 * s, 0), p + A(1.1 * s, -0.2 * s, -0.8), 0.32, 0.3) for s in (-1, 1)], k=0.15), FE, w=0.65, brill=0.4, res=0.08)
    # cap: un carreu amb una escletxa per ulls
    c = A(0.9, 26.8, 2.2); T = rot((0, 0, 1), -5) @ rot((1, 0, 0), 5); h = lambda *q: c + T @ A(*q); esc(A(0.4, 23.4, 1.0), 2.4, 0.3); cap = U(placa([(-3.9, -2.4), (-3.0, -3.6), (3.0, -3.6), (3.9, -2.4), (4.2, 2.6), (2.6, 4.2), (-2.6, 4.4), (-4.2, 2.8)][::1], 3.7, c, T, r=0.5), caixa(h(0, 1.9, 3.6), (4.0, 1.0, 1.0), 0.35, T), k=0.35); esclet = caixa(h(0, 0.15, 4.0), (3.1, 0.72, 2.2), 0.15, T); g.posa('cap', cares(rugos(treu(cap, esclet, caixa(h(0, -2.2, 4.4), (1.9, 0.22, 1.2), 0.08, T)), 0.07, 1.0, 5), 2.4, 0.32, 8), PED, w=1.2, res=0.13, rev=NEG, pell=pell(8, 0.62)); g.posa('esn', caixa(h(0, 0.1, 1.9), (3.3, 0.9, 0.4), 0.1, T), NEG, w=0, pla=1, res=0.1)
    for s in (-1, 1): p = h(1.55 * s, 0.1, 2.6); g.posa('ull%d' % s, caixa(p, (0.78, 0.40, 0.2), 0.12, T @ rot((0, 0, 1), 9 * s)), LL2, w=0, emet=1, res=0.05); g.glow(p + T @ A(0, 0, 0.8), 2.8, LL, 0.8)
    g.posa('nas', rugos(placa([(-0.6, 1.1), (0.6, 1.1), (0.95, -1.5), (-0.95, -1.5)], 0.9, h(0, 0.0, 3.8), T, r=0.15), 0.05, 0.9, 3), PED3, w=0.9, res=0.09)
    # un brot que li ha nascut al cap
    o = h(-1.6, 4.4, 0.6); C = corba([o, o + A(-0.4, 1.8, 0.2), o + A(0.3, 3.6, 0.4)], pas=8); g.posa('tij', tubm(C, 0.24, 8), '#7a8f3f', w=0.6); e = C[-1]; [fulla(g, 'br%d' % i, [e, e + A(d * 1.5, 1.0, 0.4), e + A(d * 3.2, 0.7, 0.6)], 1.25, c_, A(0.1, 0.9 * 1, 0.5), rev=MOL2, plec=0.25, nervi=0.24, w=0.75) for i, (d, c_) in enumerate(((-1, '#8fae4c'), (1, '#a4c05a')))]
    # espatlles i braços; a la mà, un tros de columna del pont
    for s, y, r_ in ((-1, 21.6, 3.9), (1, 21.0, 3.7)): esc(A(7.2 * s, y - 0.6, 0.2), 2.6, 0.3); bloc('esp%d' % s, ovoide((9.4 * s, y, 0.2), (r_, r_ * 0.95, r_)), 20 + s, 0.48, am=0.6)
    esc(A(-11.2, 17.0, 1.0), 1.9); bloc('hu1', caixa((-12.0, 14.6, 1.6), (2.4, 2.5, 2.4), 0.8, rot((0, 0, 1), -14)), 30, 0.85); esc(A(-13.0, 11.4, 2.6), 1.9); bloc('av1', caixa((-13.6, 7.8, 3.4), (3.1, 3.1, 3.1), 0.9, rot((0, 0, 1), -5) @ rot((0, 1, 0), 18)), 31, 0.80, am=0.5)
    for i in range(4): bloc('d1%d' % i, caixa((-15.8 + 1.62 * i, 2.7, 5.4 - 0.45 * abs(i - 1.4)), (0.80, 2.4, 1.6), 0.45, rot((1, 0, 0), 10) @ rot((0, 0, 1), -3)), 40 + i, 2.0, w=0.95, res=0.12, am=0.2)
    bloc('d1p', caixa((-10.0, 4.6, 6.2), (0.95, 1.9, 1.1), 0.45, rot((0, 0, 1), 16)), 46, 2.0, w=0.95, res=0.12, am=0.2)
    m = A(14.0, 14.2, 7.4); d = A(0.20, 1, -0.10); d /= np.linalg.norm(d); B = base(d, (0.2, 0, 1)); q = lambda *k: m + B @ A(*k); estr = lambda a, r, y: 1 - 0.055 * (np.cos(a * 10) > 0.25); col = torn([(0, -5.2), (1.9, -5.2), (1.9, 9.6), (0, 9.6)], m, B, ang=estr); g.posa('fust', rugos(treu(col, cares(ovoide(q(0.4, -6.4, 0), (3.4, 2.0, 3.4), B), 1.4, 0.6, 5)), 0.06, 1.0, 5), PED3, w=1.1, res=0.12, rev=NEG, pell=taques(PED3, PED, 2.0, 0.22, 6, 0.1)); g.posa('capi', cares(rugos(U(torn([(0, 9.4), (2.2, 9.4), (2.5, 10.2), (3.3, 11.6), (0, 11.8)], m, B), caixa(q(0, 12.7, 0), (3.9, 1.1, 3.9), 0.25, B), k=0.2), 0.07, 1.0, 6), 2.6, 0.35, 5), PED3, w=1.15, res=0.14, pell=pell(11, 0.6))
    for s in (-1, 1): p = q(3.2 * s, 10.9, 2.6); t = np.linspace(0, 3.4 * np.pi, 40); g.posa('vol%d' % s, tubm(np.array([p + B @ A(s * 0.115 * a * np.cos(a), 0.115 * a * np.sin(a), 0) for a in t]), 0.26, 7), PED3, w=0.55)
    co = A(12.6, 14.6, 1.2); esc(A(11.2, 17.6, 0.8), 1.9); wr = puny(g, 'm2', m, d, m - co + A(0, 0.5, 0), PED, 1.75, 1.62, w=1.0, ma=-1); bloc('av2', caixa(co + A(0.4, -0.4, 1.0), (2.7, 2.7, 2.9), 0.9, rot((0, 1, 0), 10)), 34, 0.85, am=0.5); g.fanal(co + A(0, 2, 3), LL, 0.25, 4.0)
    # heura i pedretes que suren
    for i, (p, d_) in enumerate(((A(-7.4, 24.8, 2.6), A(-0.7, -0.8, 0.6)), (A(-9.0, 23.0, 3.8), A(-0.2, -1, 0.4)), (A(-10.6, 21.0, 3.9), A(-0.6, -0.9, 0.4)))): d_ = d_ / np.linalg.norm(d_); fulla(g, 'he%d' % i, [p, p + d_ * 1.4 + A(0, 0, 0.3), p + d_ * 2.8], 1.25, (MOL, '#86a052', MOL)[i], np.cross(d_, (0, 0, 1)), rev=MOL2, plec=0.25, nervi=0.24, w=0.7)
    for i, (x, y, z, r_) in enumerate(((-9.4, 27.4, 0.6, 0.95), (-7.2, 30.0, 0.0, 0.62), (9.0, 26.6, -1.0, 0.8))): g.posa('sur%d' % i, cares(ovoide((x, y, z), (r_, r_ * 0.85, r_)), 0.9, 0.3, i), PED, w=0.8, res=0.09); g.glow(A(x, y - r_, z), 1.6, LL, 0.4)
    return g

NOMS = {'roc': 0}
if __name__ == '__main__': fes().fes('roc')
