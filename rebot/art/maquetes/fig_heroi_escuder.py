# L'Escuder: el cavaller es va morir i el ratolí que li vivia a l'elm continua la missió. Porta l'armadura amb regnes, des del coll,
# i hi té un llum encès a dins. Quan en salta, el deixa encès: per això tothom es pensa que encara hi ha algú.
from peces import *
from mira import Figura, hexa, st

FE, FE2, OR, CUIR, PEL, PEL2, PIT, ROSA, OCRE, OCRE2, VERM, NEG = '#857d76', '#68605e', '#a9803f', '#6d4a38', '#8f7a6b', '#6f5c52', '#bfa992', '#c4877c', '#cf9a3c', '#8d6a2c', '#a63a33', '#120e12'
LL, LL2 = '#ffa63c', '#ffe7a4'

def cap_r(g, c, k, T, mira_=0.0, mocador=True):
    """Cap del ratolí: casc de gla, orelles, celles de qui no fa broma i un mocador al coll. c: centre del cap; k: mida."""
    c = np.asarray(c, float); q = lambda *v: c + T @ (A(*v) * k); r3 = lambda *v: tuple(x * k for x in v); fi = max(0.08, 0.075 * k)
    cr = U(ovoide(c, r3(2.75, 2.5, 2.6), T), ovoide(q(1.25, -0.95, 1.0), r3(1.35, 1.15, 1.3), T), ovoide(q(-1.25, -0.95, 1.0), r3(1.35, 1.15, 1.3), T), con(q(0, -0.55, 1.6), q(0, -0.9, 3.9), 1.45 * k, 0.6 * k), k=0.9 * k)
    g.posa('rcap', rugos(cr, 0.05 * k, 0.9 * k, 3), PEL, w=1.0, res=fi, pell=lambda V, N: (lambda q_, b: b + (hexa(PIT) - b) * st(0.1, -0.5, (q_[:, 1] / k + 0.95) - 0.25 * np.abs(q_[:, 0] / k))[:, None])((V - c) @ T, taques(PEL, PEL2, 1.2 * k, 0.28, 4, 0.1)(V, N)))
    g.posa('rnas', ovoide(q(0, -0.72, 4.5), r3(0.56, 0.46, 0.42), T), '#7c3b38', w=0.6, res=0.07, brill=0.6)
    for s in (-1, 1):
        # orelles grosses; a l'esquerra li'n falta un tros
        B = T @ euler(4, 26 * s, -26 * s); o = q(2.95 * s, 2.0, -0.7); e = treu(ovoide(o, r3(2.35, 2.55, 0.6), B), ovoide(o + B @ (A(0, 0, 0.72) * k), r3(1.8, 1.95, 0.6), B)); ei = ovoide(o + B @ (A(0, 0, 0.1) * k), r3(1.85, 2.0, 0.3), B)
        if s < 0: osc = con(o + B @ (A(-2.2, 1.5, -2) * k), o + B @ (A(-2.2, 1.5, 2) * k), 0.8 * k, 0.8 * k); e = treu(e, osc); ei = treu(ei, osc)
        g.posa('orella%d' % s, e, PEL, w=0.95, res=fi); g.posa('orin%d' % s, ei, ROSA, w=0, res=fi)
        # ulls: negres, amb la llum de l'armadura a dins; la cella baixa cap al nas
        u, n = toca(cr, q(1.42 * s + mira_, 0.42, 0), T @ A(0, 0, -1)); B = base(T @ A(0, 1, 0), n + T @ A(0.25 * s, 0, 0)); g.posa('rull%d' % s, ovoide(u, r3(0.56, 0.62, 0.32), B), NEG, w=0.35, pla=1, res=0.06); g.posa('rbri%d' % s, ovoide(u + B @ (A(0.16, 0.2, 0.3) * k), r3(0.17, 0.2, 0.08), B), '#fff4dc', w=0, emet=1, res=0.04)
        g.posa('rcel%d' % s, con(u + B @ (A(-0.85 * s, 0.42, 0.18) * k), u + B @ (A(0.95 * s, 0.98, 0.0) * k), 0.3 * k, 0.22 * k), PEL2, w=0.55, res=0.07)
        for i in range(3): g.raya(corba([q(0.55 * s, -0.9 - 0.12 * i, 3.6), q(1.7 * s, -0.75 - 0.35 * i, 3.6), q(3.1 * s, -0.6 - 0.62 * i, 3.0)], pas=6), 0.15, marge=40)
    g.raya([q(-0.42, -1.45, 3.75), q(0, -1.28, 4.15), q(0.42, -1.45, 3.75)], 0.2, marge=1.0)
    # mitja gla per casc
    cl = ovoide(q(0, 1.15, -0.25), r3(2.9, 2.6, 2.9), T); g.posa('gla', comu(rugos(cl, 0.1 * k, 0.5 * k, 4), pla(q(0, 0.95, 0), T @ A(0, -1, 0.16))), '#7d5736', w=0.95, res=fi); g.posa('glav', torn([(r * k, y * k) for r, y in ((2.35, -0.3), (2.98, -0.32), (3.1, 0.05), (2.9, 0.42), (2.3, 0.4))], q(0, 1.35, -0.25), T @ rot((1, 0, 0), 9)), '#5f4028', w=0.75, res=fi)
    g.posa('cuag', tubm(corba([q(0, 3.4, -0.3), q(0.1, 4.4, -0.4), q(0.75, 5.2, -0.6)], pas=6), np.linspace(0.44, 0.3, 13) * k), '#5a3c26', w=0.65)
    escates(g, q, 1.15, (2.95, 2.68, 2.95), -0.25, (1.95, 2.6, 3.12), 0.42, 0.2)
    if mocador:
        t = np.linspace(0, 2 * np.pi, 41); g.posa('moc', tubm(np.array([q(2.15 * np.sin(a), -2.75 - 0.35 * np.cos(a) + 0.12 * np.sin(3 * a), 0.1 + 2.0 * np.cos(a)) for a in t]), 0.72 * k * (1 + 0.12 * np.sin(5 * t)), 10), OCRE, w=0.85)
    return q

def escates(g, q, y0, r3, z0, files, h, w, n=9):
    """Escates de la gla: cada punta es dibuixa a sobre mateix de la closca. q: del cap a la maqueta."""
    k_ = lambda t, y: (lambda m: q(np.sin(t) * r3[0] * m, y, np.cos(t) * r3[2] * m + z0))(np.sqrt(max(0.02, 1 - ((y - y0) / r3[1]) ** 2)) * 1.015)
    for f, y in enumerate(files):
        for i in range(n): a = np.radians(-72 + 144 / (n - 1) * i + 9 * (f % 2)); e = np.radians(8); g.raya([k_(a - e, y + h), k_((a), y - h * 0.3), k_(a + e, y + h)], w, marge=0.35)

def elm(g, e, Te, ences=False):
    """L'elm: visera d'una ranxa, forats per respirar i plomall. ences: posat al coll, amb el llum a dins."""
    P = lambda *q: e + Te @ A(*q)
    s = torn([(0, 4.3), (1.6, 4.0), (2.8, 3.0), (3.35, 1.4), (3.4, -0.6), (3.1, -2.6), (3.35, -3.4), (3.0, -3.5), (2.7, -2.6), (2.9, -0.5), (2.6, 1.6), (0, 3.6)], (0, 0, 0)); s = U(s, con((0, -0.4, 1.6), (0, -1.0, 4.2), 2.5, 0.8), k=1.0); s = treu(s, caixa((0, 0.75, 3.2), (3.4, 0.42 if ences else 0.22, 2.2), 0.05), esfera((0, -0.6, 0), 2.4)); g.posa('elm', s.gira(Te).mou(e), FE, w=0.95, brill=0.25, res=0.13, rev=NEG)
    g.posa('elmf', ovoide(P(0, -0.2, 0), (2.6, 3.0, 2.6), Te), LL if ences else '#0f0d11', w=0, pla=1, emet=1 if ences else 0)
    g.raya([P(0, y, z) for y, z in ((0.1, 4.0), (-0.9, 4.95), (-1.8, 4.3), (-2.9, 3.3))], 0.28, marge=0.9)
    for sg in (-1, 1):
        for i in range(4): g.posa('forat%d%d' % (sg, i), esfera(P(sg * (0.75 + 0.45 * (i % 2)), -0.35 - 0.45 * i, 3.75 - 0.28 * i - 0.1 * (i % 2)), 0.19), LL2 if ences else '#0f0d11', w=0, pla=1, emet=1 if ences else 0, res=0.07)
        if ences: p = P(1.15 * sg, 0.74, 2.72); g.posa('elu%d' % sg, ovoide(p, (0.72, 0.36, 0.16), Te), LL2, w=0, emet=1, res=0.05); g.glow(p + Te @ A(0, 0, 0.9), 2.7, LL, 0.75)
    for i in range(5): g.posa('plomall%d' % i, tubm(corba([P(0.15 * (i - 2), 4.0, -0.3), P(0.35 * (i - 2), 6.4, -0.9 - 0.2 * i), P(0.6 * (i - 2) - 0.6, 7.2 - 0.3 * i, -3.0 - 0.5 * i), P(0.7 * (i - 2) - 1.0, 5.0 - 0.8 * i, -4.6 - 0.4 * i)], pas=8), np.interp(np.linspace(0, 1, 25), [0, 0.3, 0.75, 1], [0.35, 0.8, 0.85, 0.1])), VERM, w=0.6)
    if ences: g.fanal(P(0, 0.4, 4.6), LL, 0.8, 5.0)

def arnes(g, buida):
    """L'armadura. buida: amb l'elm posat i una mà a la cintura, com si a dins hi hagués algú que se'n fot."""
    rov = taques('#857d76', '#7a5f50', 2.4, 0.42, 3, 0.05)
    for s, a, z in ((-1, -26, 0.2), (1, 22, 1.4)):
        x = 3.1 * s; t = bota(g, 'bota%d' % s, (x, 0, z), a, FE2, 1.2, 2.3, punta=1.15); g.posa('gamba%d' % s, con(t, (x, 6.0, z - 0.3), 1.5, 1.75), FE, w=0.85, brill=0.16); g.posa('genoll%d' % s, U(ovoide((x, 6.5, z + 0.3), (1.95, 1.7, 2.0)), caixa((x + 1.5 * s, 6.5, z), (0.9, 1.1, 0.3), 0.2, rot((0, 1, 0), 20 * s)), k=0.4), FE2, w=0.8, brill=0.25); g.posa('cuixa%d' % s, con((x, 7.2, z - 0.2), (2.6 * s, 10.6, 0), 1.9, 2.4), FE, w=0.85)
    # tors: una bóta de ferro amb un portal de ratolí, i la llum que en surt
    ple = U(ovoide((0, 15.6, 0), (6.5, 5.7, 5.4)), ovoide((0, 16.6, 2.0), (4.8, 4.0, 4.4)), k=1.8); pit = treu(ple, pla((0, 11.2, 0), (0, 1, 0)), torn([(0, 18), (2.9, 18), (3.2, 24), (0, 24)], (0, 0, 0)))
    p, n = toca(ple, (-2.3, 15.0, 0), (0, 0, -1)); B = base((0, 1, 0), n); f = lambda x, y, z=0.0: p + B @ A(x, y, z); pit = treu(pit, U(caixa(f(0, -0.75), (1.3, 1.05, 1.5), 0.1, B), con(f(0, 0.3, -1.5), f(0, 0.3, 1.5), 1.3, 1.3)))
    g.posa('pit', rugos(pit, 0.07, 2.0, 3), FE, w=1.1, brill=0.18, res=0.15, rev='#17151a', pell=rov); g.raya([(0.0, y, z) for y, z in ((20.0, 4.6), (18.4, 6.0), (16.4, 6.55), (14, 6.0), (11.6, 4.6))], 0.36, marge=0.9)
    g.posa('llum', caixa(f(0, -0.1, -1.0), (1.7, 2.2, 0.12), 0.05, B), LL, w=0, emet=1, res=0.12); g.posa('llum2', ovoide(f(0, -0.6, -0.8), (0.85, 1.2, 0.12), B), LL2, w=0, emet=1, res=0.08)
    a = np.linspace(-0.5 * np.pi, 0.5 * np.pi, 13); L = [f(-1.55, -1.75, 0.0), f(-1.55, -0.6, 0.1)] + [f(1.55 * np.sin(t), 0.3 + 1.55 * np.cos(t), 0.12 - 0.05 * abs(t)) for t in a] + [f(1.55, -0.6, 0.1), f(1.55, -1.75, 0.0)]; g.posa('marc', tubm(np.array(L), 0.34, 9), OR, w=0.7, brill=0.4); g.posa('llindar', caixa(f(0, -1.85, 0.25), (1.95, 0.3, 0.5), 0.1, B), OR, w=0.7, brill=0.3, res=0.1)
    g.fanal(f(0, -0.3, 1.8), LL, 0.75, 4.0); g.glow(f(0, -0.2, 0.6), 4.4, LL, 0.6)
    for i, (r, y) in enumerate(((5.6, 11.6), (6.2, 10.2))): g.posa('falda%d' % i, torn([(r - 0.8, y + 0.7), (r - 0.2, y + 0.65), (r + 0.3, y - 0.9), (r + 0.1, y - 1.0), (r - 0.8, y - 0.5)], (0, 0, 0)).escala((1, 1, 0.9)), FE2 if i % 2 else FE, w=0.75, brill=0.14, res=0.16)
    g.posa('cint', torn([(4.9, 11.3), (5.95, 11.3), (5.95, 12.5), (4.9, 12.5)], (0, 0, 0)).escala((1, 1, 0.9)), CUIR, w=0.7, res=0.16); g.posa('sivella', treu(caixa((0.3, 11.9, 5.6), (1.0, 0.95, 0.3), 0.15), caixa((0.3, 11.9, 5.8), (0.5, 0.45, 0.6), 0.05)), OR, w=0.6, brill=0.4, res=0.12)
    g.posa('coll', torn([(2.9, 19.4), (3.5, 19.3), (3.8, 20.4), (4.35, 21.5), (4.05, 21.7), (3.25, 20.6)], (0, 0, 0)), FE2, w=0.9, brill=0.3, res=0.13, rev='#17151a'); g.posa('fosca', torn([(0, 19.8), (3.2, 19.8), (3.2, 20.0), (0, 20.0)], (0, 0, 0)), LL, w=0, emet=1)
    # llança amb gallardet
    lx, lz = -10.6, 4.4; g.posa('llanca', con((lx, 0.2, lz), (lx + 0.4, 33.5, lz - 0.5), 0.52, 0.42), '#75543c', w=0.85); g.posa('punta', placa([(-1.05, 0), (0, 4.6), (1.05, 0), (0.4, -0.7), (-0.4, -0.7)], 0.5, (lx + 0.4, 33.5, lz - 0.5), euler(0, 28, 0), bisell=0.6), FE, w=0.85, brill=0.4, res=0.12)
    u = np.linspace(0, 1, 26); v = np.linspace(-1, 1, 9); dx = -1; G = np.array([[(lx + 0.35 * dx + dx * 6.6 * a_, 31.0 - 1.2 * a_ + 1.9 * b * (1 - 0.7 * a_) + 0.5 * np.sin(a_ * 7) * a_, lz - 0.5 + 1.0 * np.sin(a_ * 7.5 + 0.6) * a_ ** 0.6) for b in v] for a_ in u]); g.posa('gallardet', graella(fina(G[::dx], 3)), OCRE, rev=OCRE2 if dx > 0 else OCRE, w=0.9, plec=0.4)
    # braç de la llança
    mL = A(lx + 0.18, 15.2, lz - 0.1); c1 = puny(g, 'ma1', mL, (0.012, 1, 0), mL - A(-8.6, 12.2, 0.6), FE2, 0.52, 1.25, guant=FE, ma=1, w=0.8); co1 = A(-9.0, 13.4, 0.2); g.posa('brac1', tub([(-6.6, 18.0, 0), co1], [1.75, 1.6]), CUIR, w=0.8); g.posa('avant1', tub([co1, c1], [1.65, 1.3]), FE, w=0.85, brill=0.18); g.posa('colze1', ovoide(co1 + A(-0.4, -0.2, -0.2), (1.95, 1.95, 1.95)), FE2, w=0.8, brill=0.25)
    if buida:
        # el puny a la cintura
        co, h = A(12.2, 13.2, -0.8), A(7.6, 12.0, 3.0); g.posa('brac2', tub([(6.6, 18.2, 0), co], [1.75, 1.6]), CUIR, w=0.8); g.posa('avant2', tub([co, h + A(1.2, 0.3, -1.0)], [1.65, 1.35]), FE, w=0.85, brill=0.18); g.posa('colze2', U(ovoide(co, (1.95, 1.95, 1.95)), caixa(co + A(1.0, 0.2, -0.2), (0.9, 1.3, 0.25), 0.2), k=0.4), FE2, w=0.8, brill=0.25)
        g.posa('ma2', ovoide(h, (1.35, 1.45, 1.4)), FE2, w=0.85)
        for i in range(4): q0 = h + A(0.1 - 0.12 * i, 0.95 - 0.66 * i, 1.0 - 0.05 * i); g.posa('m2d%d' % i, tub([q0, q0 + A(-0.75, -0.05, 0.55), q0 + A(-1.5, -0.05, 0.0)], [0.56, 0.54, 0.46], k=0.2), FE2, w=0.7, res=0.13)
    else:
        # l'elm, sota l'altre braç
        elm(g, A(8.2, 12.6, 5.0), rot((0, 0, 1), -16) @ rot((0, 1, 0), -8) @ rot((1, 0, 0), 6)); co = A(9.6, 14.6, -0.6); h = A(10.6, 10.0, 5.6)
        g.posa('brac2', tub([(6.6, 18.2, 0), co], [1.75, 1.6]), CUIR, w=0.8); g.posa('avant2', tub([co, h + A(0.2, -0.4, -2.2)], [1.65, 1.3]), FE, w=0.85, brill=0.18); g.posa('colze2', U(ovoide(co + A(0.5, 0, -0.3), (1.9, 1.9, 1.9)), caixa(co + A(1.3, 0.2, 0), (0.9, 1.3, 0.25), 0.2), k=0.4), FE2, w=0.8, brill=0.25); g.posa('ma2', ovoide(h + A(0.2, -0.6, -0.9), (1.35, 0.95, 1.5)), FE2, w=0.8)
        for i in range(4): q0 = h + A(0.75 - 0.75 * i, -0.9 - 0.15 * i, 0.2 + 0.2 * i); g.posa('m2d%d' % i, tub([q0, q0 + A(-0.7, -0.35, 1.0), q0 + A(-1.6, 0.2, 1.5)], [0.6, 0.56, 0.46], k=0.2), FE2, w=0.7, res=0.13)
    # espatlleres de tres làmines
    for s in (-1, 1):
        for i in range(3):
            y = 19.0 - i * 1.5; g.posa('esp%d%d' % (s, i), closca(treu(ovoide((6.9 * s + 0.45 * i * s, y, 0.1), (3.6 - 0.2 * i, 2.7, 4.0 - 0.25 * i), rot((0, 0, 1), -26 * s)), pla((0, y - 1.2, 0), (0, 1, 0))), 0.4), FE if i % 2 == 0 else FE2, w=0.85, brill=0.2, rev='#2a272c', res=0.17)
        g.posa('cresta%d' % s, tubm(corba([(4.5 * s, 20.2, 3.2), (4.1 * s, 22.4, 1.4), (4.3 * s, 22.4, -1.2)], pas=8), 0.34), FE2, w=0.7)

def sol(g):
    """El ratolí tot sol, plantat igual que la seva armadura: un clau per llança i l'altra mà a la cintura."""
    k = 2.0; c = A(0.2, 18.4, 0.8); T = rot((0, 1, 0), -8) @ rot((1, 0, 0), 2); pell = taques(PEL, PEL2, 2.4, 0.28, 4, 0.1)
    # cua: surt del darrere i es corba amunt
    C = corba([(-0.6, 4.4, -2.4), (-3.6, 2.2, -4.0), (-8.6, 1.4, -3.4), (-11.4, 4.6, -2.6), (-10.6, 8.4, -2.4), (-12.4, 11.6, -2.6)], pas=9); R = np.linspace(1.05, 0.5, len(C)); g.posa('cua', tubm(C, R, 10), ROSA, w=0.85); anells(g, C, R, 3, 0.2)
    # potes i cuixes
    for s, z in ((-1, 0.2), (1, 1.4)):
        x = 2.7 * s; a = 20 * s; Q = rot((0, 1, 0), a); p = A(x, 0, z); g.posa('peu%d' % s, U(ovoide(p + Q @ A(0, 0.75, 1.1), (1.15, 0.8, 2.3), Q), *[ovoide(p + Q @ A(0.68 * i, 0.55, 3.1 - 0.2 * abs(i)), (0.48, 0.46, 0.95), Q) for i in (-1, 0, 1)], k=0.35), ROSA, w=0.85, res=0.11); g.posa('cuix%d' % s, ovoide((x * 0.86, 3.5, z - 0.3), (1.9, 2.7, 2.2), Q), PEL, w=0.9, res=0.13, pell=pell)
    # cos, amb una armilla de cuir feta d'un guant
    cos = U(ovoide((0, 6.2, 0), (3.6, 3.7, 3.2)), ovoide((0.05, 10.2, 0.2), (3.0, 3.6, 2.7)), k=1.6); g.posa('cos', rugos(cos, 0.07, 1.2, 3), PEL, w=1.0, res=0.13, pell=pell)
    arm = treu(U(cos.infla(0.42), con((0, 6.4, 0), (0, 3.6, 0.1), 3.7, 4.5), k=0.6), pla((0, 4.1, 0), (0, 1, 0)), con((0, 13.8, 4.4), (0.1, 7.6, 4.8), 1.3, 0.4)); g.posa('armilla', arm, CUIR, w=0.95, res=0.13, rev='#3a241b', pell=taques(CUIR, '#543628', 2.0, 0.25, 6, 0.1)); g.posa('ventre', comu(comu(cos.infla(0.12), pla((0, 0, 2.0), (0, 0, -1))), pla((0, 7.0, 0), (0, -1, 0))), PIT, w=0.4, res=0.13)
    g.posa('cint', torn([(0, -0.55), (4.2, -0.55), (4.35, 0), (4.2, 0.55), (0, 0.55)], (0, 6.4, 0)).escala((1, 1, 0.95), (0, 6.4, 0)), '#3f2a20', w=0.75, res=0.12); p, n = toca(torn([(0, -0.55), (4.3, -0.55), (4.3, 0.55), (0, 0.55)], (0, 6.4, 0)), (0.3, 6.4, 0), (0, 0, -1)); g.posa('sivella', anella(p + n * 0.1, 0.72, 0.24, n), OR, w=0.55, brill=0.5)
    # clau de ferradura com a llança
    lx, lz = -7.2, 3.4; g.posa('clau', torn([(0, -0.1), (0.12, 0.0), (0.62, 2.6), (0.72, 15.4), (0, 15.4)], (lx, 0.0, lz), ang=lambda a, r, y: 1 + 0.10 * np.cos(4 * a)), FE, w=0.85, brill=0.45, res=0.1, pell=taques(FE, '#7a5f50', 1.6, 0.3, 4, 0.1)); g.posa('clauc', caixa((lx, 15.9, lz), (1.5, 0.55, 1.5), 0.2, rot((0, 1, 0), 24)), FE2, w=0.85, brill=0.4, res=0.1)
    m = A(lx, 9.4, lz); c1 = puny(g, 'ma1', m, (0, 1, 0), m - A(-4.6, 9.0, 0.8), ROSA, 0.66, 0.82, w=0.75); g.posa('br1', tub([(-2.6, 11.6, 0.3), (-5.6, 8.9, -0.2), c1], [1.35, 1.1, 0.8], k=0.5), PEL, w=0.9, res=0.12, pell=pell)
    # l'altra mà a la cintura
    h = A(3.7, 7.1, 1.9); g.posa('br2', tub([(2.6, 11.6, 0.4), (6.8, 9.2, -0.6), h + A(0.5, 0.25, -0.5)], [1.35, 1.15, 0.8], k=0.5), PEL, w=0.9, res=0.12, pell=pell); g.posa('ma2', ovoide(h, (0.9, 0.95, 0.9)), ROSA, w=0.75, res=0.1)
    for i in range(4): q0 = h + A(0.05, 0.62 - 0.42 * i, 0.6); g.posa('md%d' % i, tub([q0, q0 + A(-0.55, -0.05, 0.42), q0 + A(-1.05, -0.05, 0.12)], [0.36, 0.34, 0.28], k=0.15), ROSA, w=0.6, res=0.08)
    q = cap_r(g, c, k, T); P = corba([q(-1.2, -2.9, 1.9), q(-1.75, -4.0, 2.0), q(-1.35, -5.1, 1.9)], pas=9); W = np.linspace(0.75, 1.75, len(P)); a = T @ A(1, -0.12, 0); n = T @ A(0, 0, 1)
    g.posa('punta', graella(esparraca(fina(np.stack([P + a * (W * v)[:, None] + n * (0.3 * np.cos(v * 5) * W)[:, None] for v in np.linspace(1, -1, 11)], 0), 2), 0.12, 3, 4)), OCRE, rev=OCRE2, w=0.85, plec=0.4)

def fes(v=0):  # 0: a dins de l'armadura; 1: l'armadura buida; 2: el ratolí tot sol
    if v == 2: g = Figura(gir=-28, cap=7, U=38, y0=35, alt=38); sol(g); return g
    g = Figura(gir=-28, cap=7, U=48, y0=43.5, alt=46); arnes(g, v == 1)
    if v == 1: elm(g, A(0.1, 23.6, 0.7), rot((0, 0, 1), 5) @ rot((0, 1, 0), 4) @ rot((1, 0, 0), 5), True); return g
    # el ratolí, abocat al coll i amb les regnes a les mans
    k = 1.42; c = A(0.2, 27.2, 1.4); T = rot((0, 1, 0), -9) @ rot((1, 0, 0), 5)
    g.posa('rcos', ovoide((0.1, 21.9, 0.4), (3.0, 3.4, 2.5)), PEL, w=0.9, res=0.14); g.posa('rarm', treu(ovoide((0.1, 21.9, 0.4), (3.3, 3.5, 2.8)), con((0, 25, 3.4), (0, 19, 3.6), 1.0, 0.7)), CUIR, w=0.85, res=0.13); g.posa('rpit', ovoide((0.1, 21.9, 1.0), (1.6, 2.8, 2.05)), PIT, w=0.4, res=0.13)
    for s in (-1, 1):
        m = A(3.5 * s, 22.7, 4.0); g.posa('rbrac%d' % s, tub([(2.4 * s, 23.6, 0.9), (4.2 * s, 22.4, 2.0), m], [1.05, 0.92, 0.72], k=0.4), PEL, w=0.85, res=0.12); g.posa('rma%d' % s, U(ovoide(m, (0.85, 0.8, 0.85)), *[ovoide(m + A(-0.3 * s, 0.42 - 0.42 * i, 0.55), (0.5, 0.24, 0.4)) for i in range(3)], k=0.12), ROSA, w=0.7, res=0.09)
        g.posa('regna%d' % s, tubm(corba([m + A(-0.1 * s, -0.8, 0.4), m + A(0.6 * s, 0.05, 0.3), A(5.2 * s, 21.3, 3.7), A(6.9 * s, 20.9, 3.2)], pas=8), 0.32), CUIR, w=0.6)
    cap_r(g, c, k, T); g.fanal(A(0.2, 20.6, 4.2), LL, 0.7, 5.0); g.glow(A(0.2, 20.8, 3.6), 5.0, LL, 0.35)
    return g

NOMS = {'escuder': 0, 'armadura': 1, 'escuder_sol': 2}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
