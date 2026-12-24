# El Carceller: el seu cap és una cel·la. Ningú sap si guarda els altres o si el pres és ell.
# Quatre estats: fent la ronda; enxampat, quan els presos treuen els braços de la gàbia i l'agafen; i els mateixos dos quan ja se li han
# escapat: la gàbia és rebentada i buida, ha deixat el manat de claus i arrossega una cadena.
from peces import *
from mira import Figura, hexa, st

def clau_gran(g, k0, d, front=(0.35, 0.2, 1), LLAU='#b08a45'):
    """La clau de totes les cel·les, grossa com un garrot. k0: on l'agafa la mà; d: cap a les dents."""
    Bk = base(d, front); g.posa('canya', con(k0 - d * 5.2, k0 + d * 14.2, 0.75, 0.75), LLAU, w=0.95, brill=0.35, res=0.15); a0 = k0 - d * 7.4
    for i, (x, y) in enumerate(((0, 1.35), (-1.35, -0.25), (1.35, -0.25))): g.posa('trevol%d' % i, anella(a0 + Bk @ A(x, y - 0.6, 0), 1.25, 0.46, Bk[:, 2]), LLAU, w=0.85, brill=0.4)
    pal = [(0.2, 0), (4.6, 0), (4.6, 1.5), (3.2, 1.5), (3.2, 2.6), (4.9, 2.6), (4.9, 5.0), (3.4, 5.0), (3.4, 3.9), (1.9, 3.9), (1.9, 5.0), (0.2, 5.0)]; g.posa('dents', placa(pal, 0.5, k0 + d * 8.6, Bk, r=0.08), LLAU, w=1.0, brill=0.35, res=0.14, pell=taques('#b08a45', '#7d6238', 1.6, 0.3, 3, 0.06))
    for y in (-3.4, 7.6): g.posa('vir%d' % y, torn([(0, -0.4), (1.1, -0.35), (1.2, 0), (1.1, 0.35), (0, 0.4)], k0 + d * y, Bk), LLAU, w=0.7, brill=0.4, res=0.12)

def manat(g, r0, FE, FE2, LLAU):
    """L'aro amb les claus petites."""
    g.posa('aroc', anella(r0, 2.3, 0.26, (0.35, 0.1, 1)), FE2, w=0.65, brill=0.3)
    for i, (a, l) in enumerate(((-150, 3.3), (-112, 3.9), (-78, 3.0), (-42, 3.5))):
        r = np.radians(a); p = r0 + base((0, 1, 0), (0.35, 0.1, 1)) @ A(np.cos(r) * 2.3, np.sin(r) * 2.3, 0); dd = A(0.16 * (i - 1.5), -1, 0.1 * (i % 2)); dd /= np.linalg.norm(dd); Bq = base(dd, (0.35 + 0.3 * (i - 1.5), 0, 1)); cq = LLAU if i % 2 else FE
        g.posa('kq%d' % i, anella(p + dd * 0.75, 0.62, 0.2, Bq[:, 2]), cq, w=0.55, brill=0.35); g.posa('kt%d' % i, con(p + dd * 1.4, p + dd * l, 0.2, 0.2), cq, w=0.55, res=0.09, brill=0.35); g.posa('kd%d' % i, caixa(p + dd * (l - 0.45) + Bq @ A(0.42, 0, 0), (0.45, 0.42, 0.14), 0.04, Bq), cq, w=0.55, res=0.08, brill=0.35)

def bras_anima(g, nom, P, d, n, k=1.3, corb=0.55, polze=1, r=(0.85, 1.0, 0.8), terra=False):
    """Braç d'un pres: llum que agafa. P: per on passa fins al canell; d: cap on van els dits; n: cap on mira el dors."""
    o = dict(tinta='#17595c', emet=0.8, ombra=0); b = tub(list(corba(P, pas=5)), np.interp(np.linspace(0, 1, 5 * (len(P) - 1) + 1), [0, 0.5, 1], r) * k, k=0.6)
    if terra: b = comu(b, pla((0, 0.25, 0), (0, -1, 0))); c = A(P[0][0], 0.12, P[0][2]); g.posa(nom + 't', torn([(0, -0.1), (3.0 * k, -0.1), (2.8 * k, 0.12), (0, 0.16)], c, ang=lambda a, r_, y: 1 + 0.12 * np.sin(3 * a + P[0][0])), '#1f6f70', w=0.45, res=0.16, **o); g.glow(c, 5.4, '#58dcd0', 0.40)
    g.posa(nom, b, '#8ff2e6', w=0.6, res=0.14, pell=(lambda V, N: hexa('#4fc9bf') + (hexa('#9ff7ec') - hexa('#4fc9bf')) * st(0.0, 6.0, V[:, 1])[:, None]) if terra else (lambda V, N: hexa('#8ff2e6') + 0 * V), **o); ma(g, nom + 'm', P[-1], d, n, '#a8f7ee', k, corb, 15, polze=polze, w=0.6, res=0.11, **o); g.glow(A(*P[-1]), 4.6, '#58dcd0', 0.32)

def fes(v=0):
    est, pres, f2 = v, v % 2 == 1, v >= 2
    g = Figura(gir=-27, cap=9) if est == 0 else Figura(gir=-27, cap=9, U=60, y0=48); FE, FE2, CUIR, CUIR2, LLAU, PELL, ANI = '#77706c', '#575257', '#6b4a37', '#4a3732', '#b08a45', '#a58c79', '#58dcd0'
    # cames curtes
    for s, a, z in ((-1, -30, 0.0), (1, 26, 1.8)): x = 4.2 * s; t = bota(g, 'bota%d' % s, (x, 0, z), a, CUIR2, 1.45, 2.2); g.posa('cama%d' % s, con(t, (3.6 * s, 6.6, 0.3), 2.2, 3.0), '#4c4650', w=0.95)
    n0 = marca(g)
    # tors encorbat
    tors = U(ovoide((0, 11.8, 0.4), (8.4, 7.0, 7.0)), ovoide((0, 16.4, -0.8), (7.8, 5.4, 6.4)), k=3.0); tors = treu(tors, pla((0, 4.9, 0), (0, 1, 0)), k=0.4); g.posa('tors', rugos(tors, 0.12, 2.6, 4), '#5d4f58', w=1.1, res=0.2)
    # davantal de cuir amb reblons
    dav = comu(tors.infla(0.45), U(caixa((0, 9.0, 7), (4.6, 6.6, 6), 0.8), con((0, 15, 7), (0, 17, 7), 3.0, 2.2), k=1.0)); G_ = rugos(dav, 0.1, 1.8, 9); g.posa('davantal', G_, CUIR, w=0.95, res=0.17, pell=taques('#6b4a37', '#54372c', 2.4, 0.3, 11, 0.07))
    u = np.linspace(-1, 1, 13); v = np.linspace(0, 1, 14); G = np.array([[(4.4 * a * (1 - 0.08 * b), 5.4 - 4.0 * b, 6.0 + 1.5 * np.sqrt(max(0, 1 - a * a * 0.8)) + 0.7 * b + 0.3 * np.sin(a * 7) * b) for b in v] for a in u]); g.posa('dav2', graella(esparraca(fina(G, 4), 0.22, 5, 9)), CUIR, rev='#38261f', w=0.9, plec=0.4)
    g.posa('cint', treu(tors.infla(0.95), pla((0, 7.6, 0), (0, 1, 0)), pla((0, 9.3, 0), (0, -1, 0))), CUIR2, w=0.8, res=0.17); p, n = toca(tors.infla(0.95), (0.4, 8.45, 0), (0, 0, -1)); Bs = base((0, 1, 0), n); g.posa('siv', treu(caixa(p, (1.35, 1.25, 0.35), 0.15, Bs), caixa(p, (0.75, 0.65, 1), 0.05, Bs)), LLAU, w=0.75, res=0.12, brill=0.4)
    # cap: una cel·la de ferro
    nh = marca(g)
    c = A(0.4, 20.2, 5.2); T = rot((1, 0, 0), 12) @ rot((0, 0, 1), -5); q = lambda *v: c + T @ A(*v)
    fin = caixa(q(0, 0.7, 4), (2.3, 1.45, 3), 0.12, T); buit = torn([(0, -3.2), (3.6, -3.2), (3.5, 3.2), (0, 3.6)], c, T); cap = torn([(0, -4.0), (4.5, -4.0), (4.3, -3.2), (4.25, 3.0), (3.9, 4.1), (2.3, 5.0), (0, 5.3)], c, T); g.posa('cap', rugos(treu(cap, buit, fin), 0.08, 1.8, 2), FE, w=1.15, brill=0.2, res=0.14, rev='#0e0c10', pell=taques('#77706c', '#7a5544', 1.9, 0.38, 5, 0.05))
    g.posa('capf', torn([(0, -3.1), (3.45, -3.1), (3.4, 3.1), (0, 3.4)], c - T @ A(0, 0, 0.5), T).escala((1, 1, 0.8), c), '#0d0b10', w=0, pla=1)
    for i, x in enumerate((-1.65, -0.55, 0.55, 1.65)):
        if f2 and i in (1, 2): e = 1 if i == 2 else -1; g.posa('barrot%d' % i, tubm(corba([q(x, -0.95, 4.0), q(x + 0.5 * e, 0.2, 4.7), q(x + 0.95 * e, 1.1, 5.5)], pas=6), np.linspace(0.29, 0.2, 13), 8), FE2, w=0.6, brill=0.3); continue   # doblegats des de dins
        g.posa('barrot%d' % i, con(q(x, -0.95, 4.0 - 0.1 * x * x), q(x + (0.18 if i == 2 else 0), 2.35, 4.0 - 0.1 * x * x), 0.27, 0.27), FE2, w=0.6, res=0.1, brill=0.3)
    mr = treu(caixa(q(0, 0.7, 3.85), (2.85, 2.0, 0.55), 0.15, T), caixa(q(0, 0.7, 3.8), (2.25, 1.4, 2), 0.1, T)); g.posa('marc', comu(mr, torn([(0, -4), (4.75, -4), (4.7, 5), (0, 5)], c, T)), FE2, w=0.75, res=0.12, brill=0.25)
    for s in (-1, 1): g.posa('ull%d' % s, ovoide(q(0.98 * s, 0.75, 2.75), (0.46, 0.24, 0.2) if est == 0 else (0.56, 0.44, 0.2) if pres else (0.72, 0.34, 0.2), T @ rot((0, 0, 1), (12 if est == 0 else -16 if pres else 22) * s)), '#ffe9b0' if not f2 else '#ffd27a', w=0, emet=1, res=0.06); f2 and g.glow(q(0.98 * s, 0.75, 3.6), 2.6, '#ff9a3a', 0.5)
    for s in (-1, 1):
        for y in (-0.9, 0.7, 2.3): reblo(g, 'r%d%d' % (s, y * 10), q(2.52 * s, y, 3.62), T @ A(0.5 * s, 0, 1), FE, 0.28)
    for k, a in enumerate(np.linspace(-70, 70, 8)): r = np.radians(a); reblo(g, 'rb%d' % k, q(4.42 * np.sin(r), -3.2, 4.42 * np.cos(r)), T @ A(np.sin(r), 0, np.cos(r)), FE2, 0.3)
    g.posa('panny', caixa(q(3.95, -0.3, 1.5), (0.7, 0.95, 0.75), 0.15, T @ rot((0, 1, 0), 68)), LLAU, w=0.75, res=0.12, brill=0.35)
    if est: mou(g, nh, rot((0, 0, 1), 13) @ rot((1, 0, 0), -15) if pres else rot((0, 0, 1), -5) @ rot((1, 0, 0), 7), c=(0.4, 16.6, 4.0))
    # gàbia a l'esquena, amb ànimes
    o = A(-1.6, 25.6, -6.6); Tg = rot((0, 0, 1), 9) @ rot((1, 0, 0), -10); P = lambda *v: o + Tg @ A(*v); R0, H = 5.6, 6.2
    for y, gr in ((-H, 0.55), (0.6, 0.36), (H - 1.2, 0.5)): g.posa('aro%d' % int(y * 10), anella(P(0, y, 0), R0, gr, Tg @ A(0, 1, 0)), FE2, w=0.85, brill=0.2)
    g.posa('fons', torn([(0, -H - 0.3), (R0, -H - 0.3), (R0, -H + 0.2), (0, -H + 0.2)], o, Tg), FE2, w=0.7, res=0.18)
    for i in range(13):
        a = 2 * np.pi * i / 13; d = A(np.sin(a), 0, np.cos(a))
        if f2 and i in (11, 12, 0, 1, 2): u = (-0.75, -0.45, 0.5, 0.75, 0.55)[(11, 12, 0, 1, 2).index(i)]; l = (3.6, 7.4, 8.2, 5.2, 9.0)[(11, 12, 0, 1, 2).index(i)]; X_ = A(np.cos(a), 0, -np.sin(a)); g.posa('bar%d' % i, tubm(corba([P(*(d * R0 + A(0, -H, 0))), P(*(d * R0 * 1.03 + A(0, -H + l * 0.45, 0) + X_ * u * 0.5)), P(*(d * R0 * 1.34 + A(0, -H + l, 0) + X_ * u * 3.0))], pas=8), np.linspace(0.36, 0.24, 17), 8), FE2, w=0.65, brill=0.2); continue   # rebentats de dins cap enfora
        g.posa('bar%d' % i, tubm(corba([P(*(d * R0 + A(0, -H, 0))), P(*(d * R0 + A(0, 0, 0))), P(*(d * R0 + A(0, H - 1.4, 0))), P(*(d * R0 * 0.62 + A(0, H + 1.5, 0))), P(*(d * 0.7 + A(0, H + 2.7, 0)))], pas=7), 0.33, 8), FE2, w=0.62, brill=0.2)
    g.posa('ansa', anella(P(0, H + 4.0, 0), 1.25, 0.34, (0.3, 0, 1)), FE2, w=0.8, brill=0.3)
    for k, (x, y, z, m, i_) in enumerate(((-1.7, -2.6, 2.4, 2.5, 8), (2.2, -3.4, 2.4, 1.8, -10), (0.9, 1.6, 2.6, 1.6, 4))[:0 if f2 else 3]):
        B = g.R.T @ rot((0, 0, 1), i_); p = P(x, y, z); fo = np.array([(-1, -0.6), (-0.95, 0.35), (-0.5, 0.95), (0.05, 1.12), (0.6, 0.85), (0.95, 0.25), (0.95, -0.7), (0.62, -1.15), (0.36, -0.75), (0.05, -1.35), (-0.28, -0.8), (-0.62, -1.2)]) * m
        g.posa('anim%d' % k, placa(fo, 0.5, p, B, r=0.2, suau=True), '#8ff2e6', w=0.0, emet=1, res=0.12, ombra=0)
        for s in (-1, 1): g.posa('au%d%d' % (k, s), ovoide(p + B @ A(0.38 * s * m + 0.12 * m, 0.22 * m, 0.55), (0.17 * m, 0.24 * m, 0.1), B), '#123c44', w=0, emet=1, res=0.07, ombra=0)
        g.posa('ab%d' % k, ovoide(p + B @ A(0.12 * m, -0.22 * m, 0.55), (0.14 * m, 0.2 * m if k == 0 else 0.08 * m, 0.1), B), '#123c44', w=0, emet=1, res=0.07, ombra=0); g.glow(p, m * 2.5, ANI, 0.34)
    if not f2: g.fanal(P(0, -1.0, 1.0), ANI, 0.95, 7.5)
    # corretges de la gàbia
    for s in (-1, 1): g.posa('cor%d' % s, cinta(corba([(4.9 * s, 21.6, -4.2), (5.4 * s, 21.8, 0.2), (5.0 * s, 18.6, 5.2), (4.2 * s, 13.0, 7.6)], pas=8), 1.5, np.array([(0, 0.5, -1), (0, 1, 0.2)] + [(0.2 * s, 0.4, 1)] * 23), 0.4), CUIR2, w=0.75)
    # el cos es tira enrere quan l'agafen i es tira endavant quan ja no té res a guardar
    F = mou(g, n0, rot((0, 0, 1), 9) @ rot((1, 0, 0), -11) if pres else rot((0, 0, 1), -4) @ rot((1, 0, 0), 7), c=(0, 7.4, 0)) if est else (lambda p: A(*p))
    bras = lambda k, a, co, c, n_='': (g.posa('br' + k, tub([F(a), co], [3.1, 2.6], k=0.4), PELL, w=1.0), g.posa('av' + k, tub([co, c], [2.55, 1.75]), PELL, w=1.0), g.posa('mun' + k, torn([(0, -1.3), (2.15, -1.3), (2.35, 1.3), (0, 1.3)], (co + c * 1.6) / 2.6, base(c - co, (0, 1, 0.1))), CUIR2, w=0.85, res=0.16))
    if est == 0:
        # la clau: el garrot, repenjat a l'espatlla
        k0 = A(-10.2, 13.6, 6.6); d = A(0.02, 1, -0.30); d /= np.linalg.norm(d); clau_gran(g, k0, d); co = A(-10.6, 11.6, 0.0); c1 = puny(g, 'ma1', k0, d, k0 - (co + A(0.4, -0.2, 0.4)), PELL, 0.75, 1.5, ma=1, w=0.85); bras('1', (-7.2, 17.6, -0.4), co, c1)
        # l'altra mà: el manat de claus
        h = A(9.6, 8.2, 5.6); co = A(10.2, 13.0, 0.6); c2 = puny(g, 'ma2', h, (0.9, 0.1, -0.25), (0.05, -1, 0.75), PELL, 0.36, 1.45, ma=1, w=0.85); bras('2', (7.2, 17.6, -0.4), co, c2); manat(g, h + A(0.2, -2.3, 0.5), FE, FE2, LLAU)
    elif est == 2:
        # la clau, a dalt: ja no obre res, només pica
        k0 = A(-15.0, 23.0, 4.0); d = A(-0.34, 0.92, 0.10); d /= np.linalg.norm(d); clau_gran(g, k0, d, (0.5, 0.15, 1)); co = A(-15.2, 15.4, -1.2); c1 = puny(g, 'ma1', k0, d, k0 - co + A(0.6, 0, 1.4), PELL, 0.75, 1.5, ma=1, w=0.85); bras('1', (-7.2, 17.6, -0.4), co, c1)
        # i una cadena amb dues argolles, per a qui passi
        h = A(12.6, 9.6, 6.6); co = A(12.4, 14.6, 0.8); c2 = puny(g, 'ma2', h, (0.95, 0.05, -0.2), (0.05, -1, 0.7), PELL, 0.6, 1.45, ma=1, w=0.85); bras('2', (7.2, 17.6, -0.4), co, c2); CA = '#8b929c'
        cadena(g, 'cd', corba([h + A(-0.4, -0.6, 0.6), h + A(-1.0, -4.6, 1.6), A(10.0, 1.2, 10.2), A(5.0, 0.6, 12.6), A(-0.6, 0.6, 12.0)], pas=10), CA, 1.75, w=0.6, gruix=0.24); cadena(g, 'ce', corba([h + A(0.6, -0.5, 0.4), h + A(1.6, -4.4, 0.8), A(16.2, 1.0, 8.6), A(18.6, 0.6, 7.0)], pas=10), CA, 1.75, w=0.6, gruix=0.24)
        for n_, p_, a_ in (('x', A(-3.4, 0.9, 11.4), 200), ('y', A(21.0, 0.9, 5.4), 40)): Q = rot((0, 1, 0), a_); [g.posa('ag%s%d' % (n_, e), tubm(np.array([p_ + Q @ A(e * 2.7 * np.sin(t) + e * 0.5 * (1 - np.cos(t)), 0.3 * np.sin(t), 2.7 * np.cos(t)) for t in np.linspace(0.0, 2.6, 22)]), 0.58, 9), CA, w=0.75, brill=0.4) for e in (-1, 1)]
    else:
        # se li ha escapat la clau i no sap on posar les mans
        k0 = A(-10.4, 1.2, 9.4); d = A(-0.93, 0.02, -0.36); d /= np.linalg.norm(d); clau_gran(g, k0, d, (0, 1, 0.1))
        co = F((-13.4, 14.6, 1.4)); w1 = A(-17.4, 21.6, 5.0); ma(g, 'ma1', w1, (-0.35, 0.9, 0.2), (-0.3, -0.1, -1), PELL, 1.5, 0.24, 20, polze=1, w=0.85); bras('1', (-7.2, 17.6, -0.4), co, w1 + (co - w1) * 0.06)
        w2 = A(17.6, 19.4, 6.4) if est == 1 else F((6.4, 17.4, 11.0)); co = A(15.6, 12.4, 2.2) if est == 1 else F((12.6, 11.8, 5.8)); ma(g, 'ma2', w2, (0.42, 0.88, 0.2) if est == 1 else (-0.55, 0.8, 0.12), (0.2, -0.1, -1) if est == 1 else (0.4, -0.1, 1), PELL, 1.45, 0.22 if est == 1 else 0.5, 19 if est == 1 else 13, polze=-1, w=0.85); bras('2', (7.2, 17.6, -0.4), co, w2 + (co - w2) * 0.06)
        if est == 1:   # surten de la gàbia, per entre els barrots: un li tapa els ulls i els altres se li abracen
            o_ = lambda *w_: F(A(-1.6, 25.6, -6.6) + rot((0, 0, 1), 9) @ rot((1, 0, 0), -10) @ A(*w_)); C_ = F(A(0.4, 20.2, 5.2) + A(-1.4, 1.0, -1.2))
            bras_anima(g, 'an1', [o_(1.6, 1.2, 5.0), o_(3.2, 2.6, 8.8), C_ + A(1.9, 6.2, 3.6)], (-0.10, -0.95, 0.30), (0.1, 0.40, 1), 1.75, 0.40, -1)
            bras_anima(g, 'an2', [o_(5.0, -4.4, 2.4), F((8.2, 20.6, 0.6)), F((8.4, 16.6, 6.0)), F((5.6, 14.0, 8.2))], (-0.80, -0.58, 0.15), (0.2, 0.25, 1), 1.45, 0.36, -1)
            bras_anima(g, 'an3', [F((-11.0, 12.8, -1.0)), F((-9.6, 10.6, 4.6)), F((-6.0, 10.6, 8.0))], (0.95, 0.10, 0.10), (-0.2, 0.15, 1), 1.45, 0.36, 1)
        else:   # han tornat: surten de terra
            bras_anima(g, 'an1', [A(-7.6, -1.6, 8.6), A(-9.4, 4.6, 9.0), F((-5.6, 8.0, 8.6))], (0.72, 0.62, 0.1), (-0.3, 0.3, 1), 1.5, 0.5, -1, terra=True); bras_anima(g, 'an2', [A(7.2, -1.6, 10.4), A(10.0, 5.0, 10.4), F((6.2, 9.6, 9.0))], (-0.78, 0.55, 0.0), (0.3, 0.3, 1), 1.5, 0.5, 1, terra=True); bras_anima(g, 'an3', [A(15.6, -1.6, 5.0), A(18.4, 7.0, 5.6), F((14.4, 12.8, 6.8))], (-0.8, 0.45, 0.35), (0.5, 0.4, 0.9), 1.3, 0.55, 1, terra=True)
    return g

NOMS = {'carceller': 0, 'carceller_pres': 1, 'carceller2': 2, 'carceller2_pres': 3}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
