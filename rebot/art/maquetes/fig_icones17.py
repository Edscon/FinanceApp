# Icones (17): els quatre graus del viatge, els anells dels medallons del rànquing i el còdex.
# Els graus són el mateix peveter de ferro, cada cop amb més foc i de més mala jeia: una flama, una foguera, el foc vermell d'una calavera i,
# al fons de tot, el foc porpra d'una de banyuda. Així de seguida es veu que l'un ve darrere de l'altre.
from peces import *
from fig_icones import *
from fig_icones11 import llisa

FE1, FE2, FE3 = '#6f6d7a', '#3c3a46', '#a5a2b2'
# color de fora, el de l'ombra, el del mig, el del cor i el de la resplendor
FOC = [('#f39a2c', '#c9641a', '#ffce58', '#fff6d6', '#ffb347'), ('#ff6d20', '#cf3b14', '#ffb03c', '#fff0ba', '#ff8a3a'),
       ('#e6301f', '#8f1515', '#ff7a2c', '#ffd878', '#ff4a26'), ('#8440e6', '#43209a', '#c07cff', '#f8eaff', '#a35cff')]


def llengua(g, T, n, P, punxes, o, c, z, k=1.0, gruix=1.6):
    """Una llengua de foc pintada: el contorn de fora, el del mig i el cor, cada un més endins i més a prop."""
    P = np.array(P, float) * k; o = np.asarray(o, float); base_ = np.array([0.0, P[:, 1].min()])
    for i, (s, col, col2, em) in enumerate(((1.0, c[0], c[1], 0.45), (0.62, c[2], c[0], 0.85), (0.3, c[3], c[3], 1.0))):
        Q = (P - base_) * (s, s * (1.0 if i else 1.0)) + base_ + (0, 0.35 * i * k)
        g.posa('%s%d' % (n, i), placa(llisa([tuple(p) for p in Q], punxes), gruix * (1 - 0.22 * i), o + T @ A(0, 0, z + 1.3 * i), T, r=0.2), col, w=(1.6, 0.8, 0)[i], res=0.13, emet=em, brill=0.2, ombra=0 if i else 1, **(dict(pell=taques(col, col2, 3.0, 0.32, 3 + i, 0.16)) if i < 2 else {}))


def peveter(v):
    g = fig(U=33, gir=-12, cap=10); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); c = FOC[v]
    B = T @ rot((1, 0, 0), 14); o = q(0, -7.0, 0); h = lambda x, y, z=0.0: o + B @ A(x, y, z)
    # el peveter: el bol, la vora amb reblons i tres potes d'urpa
    bol = torn([(0, -4.6), (3.4, -4.3), (6.4, -2.8), (8.2, -0.4), (8.8, 1.7), (9.7, 1.9), (9.7, 3.2), (8.3, 3.2), (7.5, 1.0), (5.4, -1.4), (0, -2.4)], o, B)
    g.posa('bol', rugos(bol, 0.06, 1.5, 4), FE1, w=1.7, res=0.15, brill=0.4, rev='#1b1418', pell=taques(FE1, FE2, 2.8, 0.32, 5, 0.14))
    g.posa('vo', aro(h(0, 2.5, 0), 8.6, 9.9, 0.8, B, 0.25), FE3, w=1.1, res=0.13, brill=0.6, pell=taques(FE3, FE1, 2.2, 0.3, 7, 0.12))
    g.posa('ci', aro(h(0, -1.4, 0), 7.2, 8.15, 0.55, B, 0.2), '#a9762f', w=0.9, res=0.12, brill=0.6, pell=metall('#c08c3c', '#6e4a1c', 4))
    for i, a in enumerate((-128, -52, 90)):
        t = np.radians(a); d = A(np.cos(t), 0, -np.sin(t)); L = corba([h(0, -2.4, 0) + B @ d * 5.0, h(0, -3.4, 0) + B @ d * 8.2, h(0, -5.0, 0) + B @ d * 7.6, h(0, -6.1, 0) + B @ d * 9.4], pas=8)
        g.posa('po%d' % i, tubm(L, np.interp(np.linspace(0, 1, len(L)), [0, 0.4, 0.8, 1], [1.7, 1.4, 1.05, 0.3]), 12), FE2, w=1.4, res=0.14, brill=0.5, pell=taques('#5a5866', '#2c2a34', 2.2, 0.3, 3 + i))
    # les brases
    for i, (x, z, r) in enumerate(((-5.0, 1.4, 2.0), (-2.2, 3.4, 2.2), (1.6, 3.6, 2.1), (4.8, 1.8, 2.1), (0.2, 0.4, 2.4))):
        g.posa('br%d' % i, rugos(ovoide(h(x, 2.7, z), (r, r * 0.72, r * 0.8), B), 0.16, 1.1, 5 + i), '#2a1a1c', w=0.9, res=0.12, pell=taques('#3a2020', c[0], 1.0, 0.26, 8 + i, 0.12), emet=0.25)

    # el foc, cada cop més gros
    y0 = -4.4
    un = [(0.2, 0), (3.4, 0.6), (4.7, 3.0), (3.9, 5.4), (2.5, 7.0), (2.1, 9.4), (0.1, 12.6), (-0.6, 9.0), (-2.6, 7.2), (-4.4, 4.6), (-4.5, 2.2), (-3.0, 0.5)]
    if v == 0: llengua(g, T, 'f', un, [0, 6], q(0, y0, 1.0), c, 0, k=0.86)
    elif v == 1:
        llengua(g, T, 'e', un, [0, 6], q(-4.7, y0, -1.4) , c, 0, k=0.72); llengua(g, T, 'd', [(-x, y) for x, y in un][::-1], [5, 11], q(4.9, y0, -1.4), c, 0, k=0.8)
        llengua(g, T, 'f', un, [0, 6], q(0, y0, 1.6), c, 0, k=1.16)
        for i, (x, y, r) in enumerate(((-6.0, 6.4, 0.55), (6.2, 8.4, 0.6), (3.4, 11.4, 0.42), (-3.4, 10.0, 0.42))): g.posa('es%d' % i, esfera(q(x, y, 1), r), c[2], w=0.7, emet=1, res=0.08)
    else:
        # els punxons de la vora; al fons de tot, banyes
        for i, a in enumerate((172, 142, 38, 8)):
            t = np.radians(a); d = A(np.cos(t), 0, np.sin(t)); s = 1 if d[0] > 0 else -1; k = (1.0, 0.82, 0.82, 1.0)[i] * (1.0 if v == 2 else 1.25)
            L = corba([h(0, 2.4, 0) + B @ d * 9.2, h(0, 4.2, 0) + B @ d * 10.6 + T @ A(0.2 * s, 0, 0), h(0, 2.6 + 4.6 * k, 0) + B @ d * (10.2 if v == 2 else 11.0)], pas=8)
            g.posa('pu%d' % i, tubm(L, np.interp(np.linspace(0, 1, len(L)), [0, 0.5, 1], [1.05, 0.72, 0.08]), 10), FE3 if v == 2 else '#e3d6bd', w=1.2, res=0.11, brill=0.6, pell=taques(FE3, FE2, 1.8, 0.3, i) if v == 2 else taques('#e8dcc4', '#9b8468', 1.6, 0.3, i))
        k = 1.0 if v == 2 else 1.08
        llengua(g, T, 'e', un, [0, 6], q(-5.4, y0, -2.4), c, 0, k=1.0 * k); llengua(g, T, 'd', [(-x, y) for x, y in un][::-1], [5, 11], q(5.6, y0, -2.4), c, 0, k=1.08 * k)
        llengua(g, T, 'f', un, [0, 6], q(0, y0, -0.8), c, 0, k=1.42 * k)
        # la calavera, a dins del foc
        s, z = crani(g, 'k', q(0, -0.2 if v == 2 else -0.6, 5.2), T @ rot((1, 0, 0), 6), 0.92 if v == 2 else 0.98, '#e9dfc8' if v == 2 else '#d9cde6', w=1.2, ull=c[3], fons='#1a0a0c' if v == 2 else '#120a1e', ang=16, dents=5)
        if v == 3:
            for s in (-1, 1):
                L = corba([z(3.4 * s, 3.2, 0), z(6.4 * s, 4.6, 0.6), z(8.4 * s, 7.6, 1.0), z(7.2 * s, 11.2, 1.2)], pas=9)
                g.posa('ba%d' % s, tubm(L, np.interp(np.linspace(0, 1, len(L)), [0, 0.4, 1], [1.75, 1.3, 0.1]), 12), '#3b2f4c', w=1.4, res=0.12, brill=0.5, pell=taques('#4e4064', '#231a30', 1.8, 0.3, 4)); anells(g, L, np.interp(np.linspace(0, 1, len(L)), [0, 0.4, 1], [1.75, 1.3, 0.1]))
        for i, (x, y, r) in enumerate(((-9.2, 7.6, 0.6), (9.4, 9.6, 0.66), (6.4, 12.4, 0.44), (-6.2, 11.6, 0.5))): g.posa('es%d' % i, esfera(q(x, y, 1), r), c[2], w=0.7, emet=1, res=0.08)
    g.glow(q(0, 0 + v, 5), 9 + 1.6 * v, c[4], 0.34 + 0.05 * v)
    return g


def anell(v):
    """L'anell d'un medalló del rànquing: el forat fa 12 unitats de radi, i per dins hi va la cara."""
    g = Figura(gir=0, cap=0, D=4000, U=32, y0=16, px=40); Q = rot((1, 0, 0), 90); r0, r1 = 11.6, 14.4
    a, b, l = {'ferro': (FE1, FE2, '#8f8c9c'), 'esmalt': ('#2f8fa0', '#14505e', '#e8b850'), 'or': ('#eab74e', '#94601c', '#fff0b0')}[v]
    g.posa('co', aro((0, 0, 0), r0, r1, 1.5, Q, 0.7), a, w=1.5, res=0.14, brill=0.55, pell=metall(a, b, 4) if v == 'or' else taques(a, b, 2.2, 0.3, 5, 0.12))
    g.posa('fi', aro((0, 0, 1.3), 12.7, 13.3, 0.5, Q, 0.2), l, w=0.6, res=0.1, brill=0.8)
    for i in range(8):
        t = np.radians(22.5 + 45 * i); p = A(np.cos(t) * 13.0, np.sin(t) * 13.0, 1.7); reblo(g, 'rb%d' % i, p, A(0, 0, 1), l, 0.85 if v != 'or' else 0.95, 0.6)
    return g


def codex():
    """El còdex: un llibrot tancat, amb cantoneres de ferro i la petja d'una bèstia repussada a la tapa."""
    g = fig(U=33, gir=-30, cap=14); T = np.eye(3) @ rot((0, 0, 1), -5); h = lambda x, y, z=0.0: T @ A(x, y, z); PE, PE2, PA, PA2 = '#2f6b62', '#173a36', '#efe2c2', '#b79c6e'
    g.posa('pa', rugos(caixa(h(0.5, 0, 0), (8.0, 10.6, 2.5), 0.25, T), 0.05, 1.0, 3), PA, w=1.2, res=0.15, pell=lambda V, N: hexa(PA) + (hexa(PA2) - hexa(PA)) * (0.5 + 0.5 * np.sin(((V @ T)[:, 2]) * 7.5))[:, None] ** 3 * 0.8)
    for s in (-1, 1): g.posa('ta%d' % s, rugos(caixa(h(0, 0, 3.0 * s), (9.2, 11.8, 0.62), 0.5, T), 0.07, 1.6, 5 + s), PE, w=1.7, res=0.15, brill=0.35, pell=taques(PE, PE2, 3.0, 0.3, 6 + s, 0.16))
    g.posa('ll', comu(con(h(-9.0, -11.8, 0), h(-9.0, 11.8, 0), 3.6, 3.6), pla(h(-8.4, 0, 0), T @ A(1, 0, 0)), 0.1), PE2, w=1.6, res=0.15, brill=0.35, pell=taques('#27574f', PE2, 2.6, 0.3, 9, 0.14))
    for i, y in enumerate((-8.0, -2.7, 2.7, 8.0)): g.posa('ne%d' % i, comu(aro(h(-9.0, y, 0), 3.0, 4.15, 0.75, T, 0.3), pla(h(-8.2, 0, 0), T @ A(1, 0, 0)), 0.1), OR2, w=0.9, res=0.12, brill=0.6, pell=metall('#c08c3c', '#6e4a1c', 4 + i))
    for sx in (-1, 1):
        for sy in (-1, 1):
            P = np.array([(0, 0), (5.0, 0), (3.4, 1.7), (1.7, 3.4), (0, 5.0)]) * (-sx, -sy); c = h(9.5 * sx, 12.1 * sy, 3.75); g.posa('ca%d%d' % (sx, sy), placa([tuple(p) for p in P][::1 if sx * sy > 0 else -1], 0.45, c, T, r=0.25, bisell=0.2), OR, w=1.1, res=0.12, brill=0.8, pell=metall(OR, OR2, 5)); reblo(g, 'rc%d%d' % (sx, sy), c + T @ A(-1.5 * sx, -1.5 * sy, 0.5), T @ A(0, 0, 1), '#fff0b0', 0.62, 0.6)
    # la petja: el palmell, quatre dits i les urpes
    z = 3.7; g.posa('pl', U(ovoide(h(0.2, -3.2, z), (3.5, 2.5, 0.7), T), ovoide(h(-1.5, -4.6, z), (1.9, 1.7, 0.65), T), ovoide(h(1.9, -4.6, z), (1.9, 1.7, 0.65), T), k=0.7), OR3, w=1.2, res=0.11, brill=0.8, pell=metall('#ffdf86', OR2, 6))
    for i, (x, y, a, r) in enumerate(((-4.2, 0.6, 28, 1.35), (-1.5, 2.6, 9, 1.55), (1.9, 2.6, -9, 1.55), (4.6, 0.6, -28, 1.35))):
        B = T @ rot((0, 0, 1), a); g.posa('di%d' % i, ovoide(h(x, y, z), (r, r * 1.4, 0.65), B), OR3, w=1.1, res=0.1, brill=0.8, pell=metall('#ffdf86', OR2, 7 + i)); p = h(x, y, z) + B @ A(0, r * 1.4 + 0.5, 0.1); g.posa('ur%d' % i, placa([(-0.62, 0), (0.62, 0), (0.1, 2.5)], 0.35, p, B, r=0.05, bisell=0.15), '#fff3cf', w=0.9, res=0.08, brill=0.6)
    # la tanca
    g.posa('co', caixa(h(9.4, -0.4, 0.2), (0.7, 1.9, 3.9), 0.3, T), '#6b3a22', w=1.2, res=0.13, pell=taques('#7a4528', '#40200f', 2.0, 0.3, 4)); g.posa('si', caixa(h(8.2, -0.4, 3.95), (2.0, 2.2, 0.5), 0.3, T), OR, w=1.1, res=0.11, brill=0.8, pell=metall(OR, OR2, 8)); g.posa('fo', caixa(h(8.1, -0.4, 4.4), (0.5, 0.95, 0.2), 0.1, T), '#2a160c', w=0, res=0.09)
    return g


def fes(v): return codex() if v == 'codex' else peveter(v) if isinstance(v, int) else anell(v)
NOMS = {'ic_codex': 'codex', 'ic_grau0': 0, 'ic_grau1': 1, 'ic_grau2': 2, 'ic_grau3': 3, 'anell_ferro': 'ferro', 'anell_esmalt': 'esmalt', 'anell_or': 'or'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
