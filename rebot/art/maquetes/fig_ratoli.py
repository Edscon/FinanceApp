# El ratolí de l'armadura: el cavaller és mort; el ratolí que hi vivia continua la seva missió i la porta amb regnes, des del coll.
from peces import *
from mira import Figura

def llauna(fig, nom, perf, c, R, col, esc=(1, 1, 1), **o):
    fig.posa(nom, torn(perf, (0, 0, 0)).escala(esc).gira(R).mou(c), col, **{**dict(w=0.8, brill=0.16, res=0.16), **o})

def fes(v=0):
    g = Figura(gir=-28, cap=7); FE, FE2, OR, CUIR, PEL, ROSA, OCRE, VERM = '#857d76', '#68605e', '#a07d45', '#6d4a38', '#8b7a6e', '#c08a80', '#c29642', '#9a3631'
    rov = taques('#857d76', '#7a5f50', 2.4, 0.42, 3, 0.05)
    # cames
    for s, a, z in ((-1, -26, 0.2), (1, 22, 1.4)):
        x = 3.1 * s; t = bota(g, 'bota%d' % s, (x, 0, z), a, FE2, 1.2, 2.3, punta=1.15); g.posa('gamba%d' % s, con(t, (x, 6.0, z - 0.3), 1.5, 1.75), FE, w=0.85, brill=0.16); g.posa('genoll%d' % s, U(ovoide((x, 6.5, z + 0.3), (1.95, 1.7, 2.0)), caixa((x + 1.5 * s, 6.5, z), (0.9, 1.1, 0.3), 0.2, rot((0, 1, 0), 20 * s)), k=0.4), FE2, w=0.8, brill=0.25); g.posa('cuixa%d' % s, con((x, 7.2, z - 0.2), (2.6 * s, 10.6, 0), 1.9, 2.4), FE, w=0.85)
    # tors: una bóta de ferro buida
    pit = U(ovoide((0, 15.6, 0), (6.5, 5.7, 5.4)), ovoide((0, 16.6, 2.0), (4.8, 4.0, 4.4)), k=1.8); pit = treu(pit, pla((0, 11.2, 0), (0, 1, 0)), torn([(0, 18), (2.9, 18), (3.2, 24), (0, 24)], (0, 0, 0)))
    g.posa('pit', rugos(pit, 0.07, 2.0, 3), FE, w=1.1, brill=0.18, res=0.15, rev='#17151a', pell=rov); g.raya([(0.0, y, z) for y, z in ((20.0, 4.6), (18.4, 6.0), (16.4, 6.55), (14, 6.0), (11.6, 4.6))], 0.36, marge=0.9)
    for i, (r, y) in enumerate(((5.6, 11.6), (6.2, 10.2))): g.posa('falda%d' % i, torn([(r - 0.8, y + 0.7), (r - 0.2, y + 0.65), (r + 0.3, y - 0.9), (r + 0.1, y - 1.0), (r - 0.8, y - 0.5)], (0, 0, 0)).escala((1, 1, 0.9)), FE2 if i % 2 else FE, w=0.75, brill=0.14, res=0.16)
    g.posa('cint', torn([(4.9, 11.3), (5.95, 11.3), (5.95, 12.5), (4.9, 12.5)], (0, 0, 0)).escala((1, 1, 0.9)), CUIR, w=0.7, res=0.16); g.posa('sivella', treu(caixa((0.3, 11.9, 5.6), (1.0, 0.95, 0.3), 0.15), caixa((0.3, 11.9, 5.8), (0.5, 0.45, 0.6), 0.05)), OR, w=0.6, brill=0.4, res=0.12)
    g.posa('coll', torn([(2.7, 19.4), (3.3, 19.3), (3.55, 20.4), (4.05, 21.5), (3.75, 21.7), (3.0, 20.6)], (0, 0, 0)), FE2, w=0.9, brill=0.3, res=0.13, rev='#17151a'); g.posa('fosca', torn([(0, 19.8), (3.0, 19.8), (3.0, 20.0), (0, 20.0)], (0, 0, 0)), '#121014', w=0, pla=1)
    # llança amb gallardet
    lx, lz = -10.6, 4.4; g.posa('llanca', con((lx, 0.2, lz), (lx + 0.4, 33.5, lz - 0.5), 0.48, 0.38), '#75543c', w=0.8); g.posa('punta', placa([(-0.95, 0), (0, 4.4), (0.95, 0), (0.35, -0.6), (-0.35, -0.6)], 0.5, (lx + 0.4, 33.5, lz - 0.5), euler(0, 28, 0), bisell=0.6), FE, w=0.85, brill=0.4, res=0.12)
    u = np.linspace(0, 1, 26); v = np.linspace(-1, 1, 9); G = np.array([[(lx + 0.35 + 9.4 * a, 30.2 - 1.9 * a + 1.75 * b * (1 - 0.72 * a) + 0.5 * np.sin(a * 7) * a, lz - 0.5 + 1.0 * np.sin(a * 7.5 + 0.6) * a ** 0.6) for b in v] for a in u]); g.posa('gallardet', graella(fina(G, 3)), OCRE, rev='#8d6a2c', w=0.85, plec=0.4)
    # braços
    mL = A(lx + 0.18, 15.2, lz - 0.1); c1 = puny(g, 'ma1', mL, (0.012, 1, 0), mL - A(-8.6, 12.2, 0.6), FE2, 0.5, 1.2, guant=FE, ma=1, w=0.8)
    # l'elm buit, sota el braç esquerre
    e = A(8.2, 12.6, 5.0); Te = rot((0, 0, 1), -16) @ rot((0, 1, 0), -8) @ rot((1, 0, 0), 6)
    elm = torn([(0, 4.3), (1.6, 4.0), (2.8, 3.0), (3.35, 1.4), (3.4, -0.6), (3.1, -2.6), (3.35, -3.4), (3.0, -3.5), (2.7, -2.6), (2.9, -0.5), (2.6, 1.6), (0, 3.6)], (0, 0, 0)); elm = U(elm, con((0, -0.4, 1.6), (0, -1.0, 4.2), 2.5, 0.8), k=1.0); elm = treu(elm, caixa((0, 0.75, 3.2), (3.4, 0.22, 2.2), 0.05), esfera((0, -0.6, 0), 2.4)); g.posa('elm', elm.gira(Te).mou(e), FE, w=0.95, brill=0.25, res=0.13, rev='#121014'); P = lambda *q: e + Te @ A(*q)
    g.posa('elmf', ovoide(P(0, -0.2, 0), (2.6, 3.0, 2.6), Te), '#0f0d11', w=0, pla=1)
    for s in (-1, 1):
        for i in range(4): g.posa('forat%d%d' % (s, i), esfera(P(s * (0.75 + 0.45 * (i % 2)), -0.35 - 0.45 * i, 3.75 - 0.28 * i - 0.1 * (i % 2)), 0.17), '#0f0d11', w=0, pla=1, res=0.07)
    for i in range(5): t = i / 4; g.posa('plomall%d' % i, tubm(corba([P(0.15 * (i - 2), 4.0, -0.3), P(0.35 * (i - 2), 6.4, -0.9 - 0.2 * i), P(0.6 * (i - 2) - 0.6, 7.2 - 0.3 * i, -3.0 - 0.5 * i), P(0.7 * (i - 2) - 1.0, 5.0 - 0.8 * i, -4.6 - 0.4 * i)], pas=8), np.interp(np.linspace(0, 1, 25), [0, 0.3, 0.75, 1], [0.35, 0.8, 0.85, 0.1])), VERM, w=0.6)
    co = A(9.6, 14.6, -0.6); h = A(10.6, 10.0, 5.6)
    g.posa('brac2', tub([(6.6, 18.2, 0), co], [1.75, 1.6]), CUIR, w=0.8); g.posa('avant2', tub([co, h + A(0.2, -0.4, -2.2)], [1.65, 1.3]), FE, w=0.85, brill=0.18); g.posa('colze2', U(ovoide(co + A(0.5, 0, -0.3), (1.9, 1.9, 1.9)), caixa(co + A(1.3, 0.2, 0), (0.9, 1.3, 0.25), 0.2), k=0.4), FE2, w=0.8, brill=0.25)
    g.posa('ma2', ovoide(h + A(0.2, -0.6, -0.9), (1.35, 0.95, 1.5)), FE2, w=0.8)
    for i in range(4): q0 = h + A(0.75 - 0.75 * i, -0.9 - 0.15 * i, 0.2 + 0.2 * i); g.posa('m2d%d' % i, tub([q0, q0 + A(-0.7, -0.35, 1.0), q0 + A(-1.6, 0.2, 1.5)], [0.6, 0.56, 0.46], k=0.2), FE2, w=0.7, res=0.13)
    co1 = A(-9.0, 13.4, 0.2); g.posa('brac1', tub([(-6.6, 18.0, 0), co1], [1.75, 1.6]), CUIR, w=0.8); g.posa('avant1', tub([co1, c1], [1.65, 1.3]), FE, w=0.85, brill=0.18); g.posa('colze1', ovoide(co1 + A(-0.4, -0.2, -0.2), (1.95, 1.95, 1.95)), FE2, w=0.8, brill=0.25)
    # espatlleres de tres làmines
    for s in (-1, 1):
        for i in range(3):
            y = 19.0 - i * 1.5; g.posa('esp%d%d' % (s, i), closca(treu(ovoide((6.9 * s + 0.45 * i * s, y, 0.1), (3.6 - 0.2 * i, 2.7, 4.0 - 0.25 * i), rot((0, 0, 1), -26 * s)), pla((0, y - 1.2, 0), (0, 1, 0))), 0.4), FE if i % 2 == 0 else FE2, w=0.85, brill=0.2, rev='#2a272c', res=0.17)
        g.posa('cresta%d' % s, tubm(corba([(4.4 * s, 20.2, 3.2), (4.0 * s, 22.4, 1.4), (4.2 * s, 22.4, -1.2)], pas=8), 0.34), FE2, w=0.7)
    # --- el ratolí
    c = A(0.2, 25.0, 0.8); T = rot((0, 1, 0), 8) @ rot((1, 0, 0), -6); q = lambda *v: c + T @ A(*v)
    g.posa('rcos', ovoide((0.1, 21.4, 0.4), (2.2, 2.9, 1.9)), PEL, w=0.9, res=0.14); g.posa('rpit', ovoide((0.15, 21.4, 1.35), (1.45, 2.2, 1.2)), '#b9a48f', w=0.45, res=0.13)
    g.posa('rcap', U(ovoide(c, (2.75, 2.5, 2.6)), con(q(0, -0.5, 1.6), q(0, -0.95, 4.0), 1.5, 0.55), k=1.0), PEL, w=1.0, res=0.13); g.posa('rnas', esfera(q(0, -0.75, 4.55), 0.46), '#a8574f', w=0.6, res=0.08, brill=0.5)
    for s in (-1, 1):
        B = T @ euler(0, 24 * s, -24 * s); o = q(2.7 * s, 2.0, -0.6); g.posa('orella%d' % s, treu(ovoide(o, (2.15, 2.3, 0.62), B), ovoide(o + B @ A(0, 0, 0.75), (1.62, 1.75, 0.6), B)), PEL, w=0.95, res=0.12); g.posa('orin%d' % s, ovoide(o + B @ A(0, 0, 0.12), (1.65, 1.8, 0.3), B), ROSA, w=0, res=0.12)
        g.posa('rull%d' % s, ovoide(q(1.32 * s, 0.45, 2.15), (0.42, 0.55, 0.36), T), '#120e12', w=0, pla=1, res=0.07); g.posa('rbri%d' % s, esfera(q(1.32 * s + 0.12, 0.66, 2.5), 0.15), '#f4ece4', w=0, emet=1, res=0.05)
        g.raya([q(0.55 * s, 1.15, 2.45), q(1.1 * s, 1.35, 2.35), q(1.95 * s, 1.15, 1.85)], 0.3, marge=0.6)
        # regnes que van a les espatlleres
        m = A(2.5 * s, 21.9, 3.1); g.posa('rbrac%d' % s, tub([(1.7 * s, 22.6, 0.9), (2.7 * s, 21.8, 1.9), m], [0.72, 0.62, 0.5], k=0.3), PEL, w=0.75, res=0.12); g.posa('rma%d' % s, ovoide(m, (0.62, 0.6, 0.62)), ROSA, w=0.65, res=0.1)
        g.posa('regna%d' % s, tubm(corba([m + A(-0.1 * s, -0.5, 0.3), m + A(0.4 * s, 0.0, 0.2), A(4.2 * s, 21.1, 3.1), A(6.2 * s, 20.7, 2.9)], pas=8), 0.24), CUIR, w=0.5)
    # caputxó de gla com a casc, amb la cua
    g.posa('gla', comu(rugos(ovoide(q(0, 1.15, -0.25), (2.85, 2.5, 2.85), T), 0.1, 0.5, 4), pla(q(0, 1.25, 0), T @ A(0, -1, 0.16))), '#7d5736', w=0.95, res=0.11); g.posa('glav', torn([(2.35, -0.3), (2.95, -0.32), (3.05, 0.05), (2.85, 0.42), (2.3, 0.4)], q(0, 1.35, -0.25), T @ rot((1, 0, 0), 9)), '#6a482c', w=0.7, res=0.11)
    g.posa('cuat', tubm(corba([q(0, 3.4, -0.3), q(0.1, 4.3, -0.4), q(0.7, 5.1, -0.6)], pas=6), np.linspace(0.42, 0.3, 13)), '#5a3c26', w=0.65)
    for f, (y, rr) in enumerate(((1.95, 2.72), (2.6, 2.3), (3.15, 1.6))):
        for k in range(9): a = np.radians(-88 + 22 * k + 11 * (f % 2)); e_ = np.radians(8); f_ = lambda t, h: q(np.sin(t) * rr * 1.03, h, np.cos(t) * rr * 1.03 - 0.25); g.raya([f_(a - e_, y + 0.32), f_(a, y - 0.1), f_(a + e_, y + 0.32)], 0.2, marge=0.5)
    return g

NOMS = {'ratoli': 0}
if __name__ == '__main__': fes().fes('ratoli')
