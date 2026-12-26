# Els llocs del camp de l'Eixam: l'altar, l'altar gran, la pedra que crida i l'ídol. Cada un amb els seus dos estats, abans i després de fer-lo servir.
# Han de dir de lluny què donen: unes mans que ofereixen llum, una boca encadenada i un ídol ple de monedes que es tapa els ulls.
# Mateixa mirada i mateixa mida que les peces del camp de nit.
from fig_panta import *

NIT, VIO = ('#4aa8f0', '#a6dcff', '#f4fbff'), ('#9a5cf0', '#d0a6ff', '#fbf2ff')   # la llum de l'altar i la de l'altar gran
ROIG = ('#ff3a2a', '#ff8a5a', '#ffe2c8')
CIRI = ('#ff8a2a', '#ffcf6a', '#fff6d6')
DAUR, DAUR2, PATI = '#d3a24a', '#8f6626', '#4f7f74'   # bronze gastat i la pàtina verda


def ma_pedra(g, sx, o, k, corb, s, pell, col=PED, ang=(0.30, 0.95, 0.10), dors=(0.42, -0.30, -0.86), sep=12):
    """Una mà de pedra oberta: el palmell mira endavant i endins. sx: a quina banda."""
    d = A(ang[0] * sx, ang[1], ang[2]); n = A(dors[0] * sx, dors[1], dors[2])
    ma(g, g.nom('ma_'), o, d, n, col, k=k, corb=corb, sep=sep, polze=sx, w=0.95, g=1.06, res=0.13, pell=pell)

def llum_mans(g, c, r, cols, puja=9.0):
    """La llum que hi ha entre les mans: una gota encesa que s'estira cap amunt, i dues espurnes."""
    c = A(*c); f = U(esfera(c, r), con(c + A(0, r * 0.3, 0), c + A(-r * 0.10, r * 0.3 + puja * 0.62, 0), r * 0.78, r * 0.26), con(c + A(-r * 0.1, puja * 0.55, 0), c + A(r * 0.22, r * 0.3 + puja, 0), r * 0.30, 0.10), k=r * 0.3)
    g.posa(g.nom('ll_'), f, cols[1], w=0.9, res=0.12, emet=1, ombra=0, pell=lambda V, N: (lambda u: hexa(cols[2]) + (hexa(cols[0]) - hexa(cols[2])) * st(0.30, 1.08, u)[:, None])(np.hypot(V[:, 0] - c[0], (V[:, 1] - c[1]) * 0.8) / r))
    for x, y, q in ((-r * 1.05, puja * 0.80, 0.15), (r * 0.95, puja * 1.12, 0.12), (r * 0.30, puja * 1.45, 0.09)): p = c + A(x, y, 0.4); g.posa(g.nom('ll_'), U(esfera(p, r * q), con(p, p + A(0, r * q * 3.0, 0), r * q * 0.7, 0.03), k=r * q * 0.4), cols[1], w=0, emet=1, res=0.07, ombra=0)
    g.fanal(c + A(0, 0, r), cols[1], 1.5, 15); g.glow(c + A(0, 1, r + 1), r * 4.6, cols[0], 0.50); g.glow(c + A(0, 0, r + 2), r * 2.2, cols[1], 0.45)

def ofrena(viva):
    """Unes mans de pedra que surten de terra i ofereixen la llum que hi ha caigut. Quan algú se l'emporta, es tanquen."""
    g = cosa(62, 53, gir=-8, cap=21); P = pedra(PED, PED2, MOL, 0.86, 6, m2=MOL2)
    # el sòcol: dues lloses partides, la terra que han aixecat en sortir i les ofrenes
    carreu(g, (0.2, 1.3, -0.4), (12.4, 1.5, 8.2), 5, rot((0, 1, 0), 2.5), w=1.1); carreu(g, (-0.3, 3.9, -1.2), (8.9, 1.35, 5.9), 8, rot((0, 1, 0), -2.0), k=1, w=1.05)
    # els avantbraços, amb una anella tallada, i les mans
    for sx in (-1, 1):
        a, b = A(4.6 * sx, 4.0, -0.8), A(3.5 * sx, 15.8, -0.2)
        g.posa(g.nom('br_'), cares(rugos(U(con(a, b, 3.0, 2.15), ovoide((4.7 * sx, 7.4, -0.7), (3.25, 3.6, 3.1)), k=1.2), 0.09, 1.3, 4 + sx), 1.9, 0.12, 5 + sx), PED, w=1.05, res=0.14, pell=P)
        t = 0.80; c = a + (b - a) * t; g.posa(g.nom('an_'), aro(c, 1.7, 2.95, 0.85, base(b - a), 0.2), PED3, w=0.85, res=0.1, pell=pedra(PED3, PED, s=7))
        ma_pedra(g, sx, b + A(0, 0.4, 0), 2.35, 0.20 if viva else 0.62, 4 + sx, P, ang=(0.36, 0.93, 0.12) if viva else (0.02, 0.99, 0.16), dors=(0.42, -0.30, -0.86) if viva else (0.80, -0.10, -0.50))
    # la cinta que algú hi va lligar, i l'heura que ja s'enfila pel braç
    c = A(4.1, 10.6, -0.5); g.posa('ci', aro(c, 2.0, 3.0, 0.6, base(A(-1.1, 11.8, 0.6)), 0.15), RO, w=0.65, res=0.09)
    for dx, l in ((0.4, 6.4), (1.7, 4.6)): fulla(g, g.nom('ci_'), [c + A(dx, 0, 2.5), c + A(dx + 1.2, -l * 0.5, 3.6), c + A(dx + 0.9, -l, 3.9)], 0.85, RO, (1, 0.1, 0.1), nervi=0, w=0.6, forma=((0, 0.6), (0.4, 1.0), (1, 0.75)))
    heura(g, 'h', [(-9.2, 3.0, 4.2), (-7.9, 7.0, 2.4), (-6.8, 11.0, 1.8), (-6.0, 14.6, 1.9)], 7, 0.95, s=3)
    if viva: llum_mans(g, (0, 25.4, 2.6), 3.7, NIT)
    else:
        g.posa('fu', tubm(corba([(0.2, 31.5, 2), (1.2, 34.5, 2), (-0.6, 37.5, 2), (0.8, 41.0, 2), (0.1, 44.0, 2)], pas=8), np.linspace(0.62, 0.06, 33), 8), '#8f98ad', w=0.4, emet=0.35, ombra=0)
    for x, z, h, r_ in ((-9.6, 6.0, 4.6, 1.05), (-7.2, 7.4, 2.6, 0.95), (9.4, 6.4, 3.2, 1.0)):
        (espelma(g, (x, 2.6, z), h, r_, CIRI) if viva else candela(g, (x, 2.6, z), h, r_))
    for i, (x, z, a) in enumerate(((3.0, 7.2, 8), (4.9, 6.4, -10), (1.0, 8.0, 4))): g.posa(g.nom('mo_'), torn([(0, -0.24), (1.15, -0.24), (1.15, 0.24), (0, 0.24)], (x, 3.05, z), rot((0, 0, 1), a)), DAUR, w=0.55, brill=0.6, res=0.08)
    pedres(g, ((-14.0, 3.6, 1.9), (14.2, 2.6, 2.1), (12.0, 8.4, 1.2))); herba(g, ((-14.2, -1.0, 5, 5.2), (14.4, -1.6, 5, 5.6), (-4.2, 9.8, 3, 2.8))); return g

def gran(viva):
    """L'altar gran: les mateixes mans, davant d'una lluna de pedra que algú va sargir amb or."""
    g = cosa(88, 77, gir=-8, cap=21); P = pedra(PED, PED2, MOL, 0.88, 6, m2=MOL2)
    for j, (w_, z, d_, L) in enumerate(((20.4, 1.2, 10.8, (-20.0, -6.2, 7.4, 20.0)), (15.6, -0.6, 8.0, (-15.4, 3.4, 15.4)))):
        for i in range(len(L) - 1): a, b = L[i], L[i + 1]; carreu(g, ((a + b) / 2, 1.2 + 2.3 * j, z), ((b - a) / 2 - 0.12, 1.2, d_), 61 + i + 7 * j, rot((0, 1, 0), (-1) ** i * 0.9), k=1 if j else 0, w=1.05)
    # la lluna de darrere: una anella gruixuda, oberta per dalt, amb les esquerdes plenes d'or
    c0 = A(0, 30.0, -5.6); t0, t1 = np.radians(112), np.radians(428); T = np.linspace(t0, t1, 64); f = lambda t: 1.0 - 0.45 * abs((t - t0) / (t1 - t0) * 2 - 1) ** 2.2
    poli = [(17.2 * np.cos(t), 17.2 * np.sin(t)) for t in T] + [((17.2 - 6.0 * f(t)) * np.cos(t), (17.2 - 6.0 * f(t)) * np.sin(t)) for t in T[::-1]]
    llu = cares(rugos(placa(poli, 1.9, c0, r=0.5), 0.12, 1.6, 9), 2.4, 0.14, 10); g.posa('lu', llu, PED3, w=1.15, res=0.17, pell=pedra(PED3, PED, s=9))
    for an, dr in ((140, 0.5), (196, -0.4), (246, 0.35), (318, -0.5), (384, 0.4)):
        t = np.radians(an); r0, r1 = 17.0, 17.2 - 6.0 * f(t) + 0.2; L = [c0 + A(np.cos(t + 0.05 * dr * np.sin(k * 5)) * (r0 + (r1 - r0) * k), np.sin(t + 0.05 * dr * np.sin(k * 5)) * (r0 + (r1 - r0) * k), 2.15) for k in np.linspace(0, 1, 9)]
        g.posa(g.nom('or_'), tubm(np.array(L), 0.42, 7), '#ffcf62', w=0.4, res=0.08, brill=0.8, emet=0.7 if viva else 0.15, ombra=0)
    for an in (118, 152, 28, 62) if False else (150, 30): t = np.radians(an); b = c0 + A(np.cos(t) * 15.4, np.sin(t) * 15.4 + 1.0, 1.4); (espelma if viva else candela)(g, b, 3.0, 0.95, *((CIRI,) if viva else ()))
    # els braços i les mans
    for sx in (-1, 1):
        a, b = A(6.2 * sx, 5.6, 0.2), A(4.7 * sx, 21.0, 1.0)
        g.posa(g.nom('br_'), cares(rugos(U(con(a, b, 4.0, 2.75), ovoide((6.3 * sx, 10.0, 0.3), (4.25, 4.8, 4.0)), k=1.5), 0.10, 1.5, 4 + sx), 2.2, 0.14, 5 + sx), PED, w=1.15, res=0.17, pell=P)
        for t, r_ in ((0.62, 3.95), (0.82, 3.65)): c = a + (b - a) * t; g.posa(g.nom('an_'), aro(c, 2.0, r_, 0.75, base(b - a), 0.2), DAUR, w=0.85, res=0.11, brill=0.6, pell=taques(DAUR, DAUR2, 1.8, 0.3, 7, 0.14))
        ma_pedra(g, sx, b + A(0, 0.5, 0), 3.0, 0.20 if viva else 0.62, 4 + sx, P, ang=(0.36, 0.93, 0.12) if viva else (0.02, 0.99, 0.16), dors=(0.42, -0.30, -0.86) if viva else (0.80, -0.10, -0.50))
        g.raya([toca(con(a, b, 4.1, 2.85), (6.0 * sx + x, y, 0), (0, 0, -1))[0] + A(0, 0, 0.1) for x, y in ((0.2, 6.6), (-0.9, 8.6), (0.5, 10.4), (-0.5, 12.6))], 0.5, marge=1.2, c='#ffcf62')
    if viva: llum_mans(g, (0, 33.4, 4.4), 4.7, VIO, 11.0)
    else: g.posa('fu', tubm(corba([(0.2, 40.5, 4), (1.6, 44.5, 4), (-0.8, 48.5, 4), (1.0, 53.0, 4), (0.1, 57.0, 4)], pas=8), np.linspace(0.8, 0.06, 33), 8), '#8f98ad', w=0.4, emet=0.35, ombra=0)
    for x, y, z, h, r_ in ((-16.6, 2.4, 8.8, 6.0, 1.25), (-13.4, 2.4, 10.4, 3.4, 1.1), (16.4, 2.4, 9.0, 4.4, 1.2), (13.2, 2.4, 10.6, 2.4, 1.05), (-11.6, 4.7, 5.6, 4.4, 1.1), (11.8, 4.7, 5.6, 5.6, 1.15)): (espelma if viva else candela)(g, (x, y, z), h, r_, *((CIRI,) if viva else ()))
    for i, (x, z, a) in enumerate(((3.0, 9.6, 8), (5.6, 9.0, -10), (0.4, 10.2, 4), (-3.4, 9.6, -6))): g.posa(g.nom('mo_'), torn([(0, -0.26), (1.3, -0.26), (1.3, 0.26), (0, 0.26)], (x, 2.75, z), rot((0, 0, 1), a)), DAUR, w=0.55, brill=0.6, res=0.08)
    heura(g, 'h', [(-15.4, 14.6, -3.4), (-17.0, 20.0, -3.2), (-16.6, 26.0, -3.0), (-17.4, 32.0, -3.0), (-15.8, 38.0, -3.2)], 9, 1.15, s=5)
    pedres(g, ((-22.6, 5.0, 2.2), (22.8, 3.6, 2.5), (19.4, 12.4, 1.4))); herba(g, ((-22.4, -1.0, 5, 6.2), (22.8, -1.6, 5, 6.4), (-7.2, 13.0, 4, 3.2))); return g

def crida(muda):
    """Una pedra dreta amb una boca tallada. Qui la va encadenar volia que callés; qui s'hi acosta sent que l'aguanten les cadenes."""
    g = cosa(76, 66, gir=-10, cap=20); P = pedra('#7d7885', '#4d495a', MOL, 0.90, 5, m2=MOL2); T = rot((0, 0, 1), -5) @ rot((1, 0, 0), -3); w = lambda x, y, z=0.0: T @ A(x, y, z)
    s = U(con(w(0, -2, 0), w(0.4, 22, 0), 10.2, 8.4), ovoide(w(1.2, 33.0, -0.4), (7.6, 11.4, 6.2), T), ovoide(w(-3.4, 10.0, 1.4), (8.0, 9.0, 7.0), T), k=4.0)
    s = comu(s, pla(w(0, 0, 8.6), T @ A(0, 0.05, 1)), 0.5); s = cares(rugos(s, 0.16, 1.8, 11), 3.0, 0.42, 12); fora = s
    # la cara, en relleu: les celles juntes, el nas partit i dues conques amb les parpelles caigudes
    z0 = lambda x, y: toca(fora, w(x, y, 0), (0, 0, -1))[0][2]
    con_ = [ovoide(A(*w(0.6 + 3.6 * q, 29.4)[:2], z0(0.6 + 3.6 * q, 29.4) + 0.5), (2.9, 2.0, 1.7), T @ rot((0, 0, 1), 12 * q)) for q in (-1, 1)]
    cella = [con(A(*w(0.6 + 1.0 * q, 30.6)[:2], z0(0.6 + 1.0 * q, 30.6) - 0.1), A(*w(0.6 + 6.0 * q, 33.0)[:2], z0(0.6 + 6.0 * q, 33.0) - 0.4), 1.25, 0.95) for q in (-1, 1)]
    nas = U(con(A(*w(0.6, 31.4)[:2], z0(0.6, 31.4) - 0.3), A(*w(0.4, 27.4)[:2], z0(0.4, 27.4) + 0.5), 1.0, 1.5), k=0.5); parp = [ovoide(A(*w(0.6 + 3.6 * q, 28.9)[:2], z0(0.6 + 3.6 * q, 28.9) - 0.9), (2.3, 1.45, 1.2), T @ rot((0, 0, 1), 10 * q)) for q in (-1, 1)]
    llavi = U(*[con(A(*w(0.2 + 5.3 * np.cos(a), 20.4 + 7.0 * np.sin(a))[:2], z0(0.2 + 5.3 * np.cos(a), 20.4 + 7.0 * np.sin(a)) - 0.5), A(*w(0.2 + 5.3 * np.cos(a + 0.42), 20.4 + 7.0 * np.sin(a + 0.42))[:2], z0(0.2 + 5.3 * np.cos(a + 0.42), 20.4 + 7.0 * np.sin(a + 0.42)) - 0.5), 1.15, 1.15) for a in np.linspace(0, 2 * np.pi, 16)[:-1]], k=0.4)
    s = U(treu(s, *con_, k=0.8), *cella, nas, *parp, llavi, k=0.7); s = treu(s, ovoide(w(0.2, 20.4, 9.2), (4.5, 6.2, 5.6), T), k=0.4); s = comu(s, TERRA); g.posa('pe', s, '#7d7885', w=1.3, res=0.19, rev='#1a1218', pell=P)
    F = lambda x, y, d=0.12: (lambda pn: pn[0] + pn[1] * d)(toca(s, w(x, y, 0), (0, 0, -1)))
    # la gola: brasa si encara té veu, i negra si ja ha cridat
    g.posa('go', ovoide(w(0.2, 20.4, 5.2), (3.9, 5.6, 1.0), T), '#200c10', w=0, pla=1, res=0.12, ombra=0, **({} if muda else dict(emet=1, pell=lambda V, N, c=w(0.2, 19.0, 5.2): hexa('#ff7a3a') + (hexa('#5a0e14') - hexa('#ff7a3a')) * st(0.4, 5.6, np.hypot((V[:, 0] - c[0]) * 1.3, V[:, 1] - c[1]))[:, None])))
    for i, x in enumerate((-2.6, -0.9, 0.9, 2.6)): g.posa(g.nom('de_'), cares(caixa(w(0.2 + x, 25.2 - 0.18 * x * x, 6.4), (0.72, 1.35, 0.7), 0.25, T), 1.0, 0.12, i), PED3, w=0.65, res=0.09, pell=pedra(PED3, PED, s=i))
    for i, x in enumerate((-1.9, 0.1, 2.0)): g.posa(g.nom('de_'), cares(caixa(w(0.2 + x, 15.4 + 0.2 * x * x, 6.6), (0.74, 1.15, 0.7), 0.25, T), 1.0, 0.12, 5 + i), PED3, w=0.65, res=0.09, pell=pedra(PED3, PED, s=5 + i))
    if not muda: g.fanal(w(0.2, 19.4, 9.4), ROIG[1], 1.5, 11); g.glow(w(0.2, 20, 10), 13, ROIG[0], 0.42); g.glow(w(0.2, 19.6, 11), 6.5, ROIG[1], 0.42)
    for q in (-1, 1): g.raya([F(0.6 + q * x, y, 0.08) for x, y in ((1.6, 28.4), (2.8, 27.9), (4.2, 28.0), (5.4, 28.8))], 0.6, marge=1.0)   # els ulls, tancats
    clivella(g, s, [w(*q)[:2] for q in ((-6.4, 31.0), (-5.2, 27.0), (-6.6, 23.6), (-5.4, 19.6), (-7.0, 15.4), (-6.0, 11.6))], 0.55); clivella(g, s, [w(*q)[:2] for q in ((6.4, 24.4), (7.4, 20.6), (6.2, 16.6), (7.6, 12.4))], 0.5)
    # les cadenes
    embolcall = U(fora, llavi, k=0.5)
    vol = lambda y0, y1, a0, a1, n=26: np.array([(lambda u: (lambda pn: pn[0] + pn[1] * 0.75)(toca(embolcall, w(0.4, y0 + (y1 - y0) * k, 0), T @ A(-np.sin(u), 0, -np.cos(u)))))(np.radians(a0 + (a1 - a0) * k)) for k in np.linspace(0, 1, n)])
    CAD = '#9094a2'
    if not muda:
        cadena(g, 'c1', vol(12.0, 8.6, -96, 96), CAD, 2.1, w=0.7, gruix=0.21); cadena(g, 'c2', vol(24.6, 17.0, -96, 94), CAD, 2.1, w=0.7, gruix=0.21)
        for sx, z in ((-1, 9.4), (1, 8.4)): a, b = w(8.8 * sx, 10.0, 3.0), A(18.4 * sx, 1.6, z); cadena(g, g.nom('c_'), corba([a, a * 0.55 + b * 0.45 + A(0, -2.6, 0.8), b], pas=10), CAD, 2.1, w=0.7, gruix=0.21)
    else:
        cadena(g, 'c1', corba([(-13.6, 0.8, 9.6), (-9.0, 0.8, 12.4), (-4.0, 0.8, 11.0), (0.6, 0.8, 13.0), (4.6, 0.8, 11.6)], pas=8), CAD, 2.1, w=0.7, gruix=0.21); cadena(g, 'c2', corba([(9.6, 0.8, 11.8), (13.0, 0.8, 9.2), (17.6, 1.0, 8.6)], pas=8), CAD, 2.1, w=0.7, gruix=0.21)
        cadena(g, 'c3', np.array([(lambda pn: pn[0] + pn[1] * 0.75)(toca(s, w(x, y, 0), (0, 0, -1))) for x, y in zip(np.linspace(7.6, 6.4, 9), np.linspace(18.0, 6.0, 9))]), CAD, 2.1, w=0.7, gruix=0.21)
    for sx, z in ((-1, 9.4), (1, 8.4)): p = A(18.6 * sx, 0, z); tros_ferro = con(p + A(0.6 * sx, -0.5, 0), p + A(-0.4 * sx, 3.6, 0), 0.85, 0.75); g.posa(g.nom('cl_'), cares(rugos(tros_ferro, 0.05, 0.8, 3), 1.0, 0.12, 4), FER, w=0.8, brill=0.3, res=0.1, pell=taques(FER, ROV, 1.2, 0.3, 5)); g.posa(g.nom('cl_'), anella(p + A(-0.4 * sx, 3.0, 0.6), 1.15, 0.34, (0.3 * sx, 0, 1)), CAD, w=0.65, brill=0.3, res=0.09)
    # una espasa clavada i un casc: els d'algú que la va sentir
    e = A(-15.0, 0.0, 3.4); d = A(-0.26, 1, 0.05); d = d / np.linalg.norm(d); B = base(d, (0.35, 0, 1))
    g.posa('es', placa([(-0.95, -0.6), (0.95, -0.6), (1.05, 14.0), (-1.05, 14.0)], 0.30, e, B, r=0.08, bisell=0.2), '#a7adbb', w=0.8, brill=0.7, res=0.1, pell=taques('#aab0be', ROV, 2.0, 0.44, 6)); g.posa('eg', con(e + d * 14.4 - B[:, 0] * 3.0, e + d * 14.4 + B[:, 0] * 3.0, 0.62, 0.62), DAUR2, w=0.8, brill=0.5, res=0.09)
    g.posa('em', con(e + d * 14.6, e + d * 18.6, 0.58, 0.52), '#4a2f26', w=0.7, res=0.09); g.posa('ep', esfera(e + d * 19.4, 0.95), DAUR2, w=0.7, brill=0.5, res=0.09)
    pedres(g, ((12.8, 6.6, 2.6), (-11.0, 5.4, 2.0), (15.6, 1.8, 1.7), (7.6, 9.0, 1.3))); herba(g, ((-19.6, 2.0, 5, 5.6), (18.8, -0.6, 5, 6.2), (3.2, 10.6, 3, 3.0))); return g

def idol(ple):
    """Un ídol de bronze assegut. S'ha tapat els ulls per no veure què li fan, i somriu amb la boca plena de monedes. Quan accepta el tracte, la llum li surt de dins."""
    g = cosa(72, 63, gir=-9, cap=20); BR = 0.6
    def PB(s=4, m=2.6, t=0.22):
        """Bronze: daurat on l'han tocat, i pàtina a sota i als racons."""
        f0 = taques(DAUR, DAUR2, m, 0.34, s, 0.14)
        def f(V, N): c = f0(V, N); q = st(t - 0.05, t + 0.05, 0.55 * soroll3(V * 0.34, s + 3) + 0.22 * soroll3(V * 0.9, s + 5) - 0.42 * N[:, 1] - 0.10 * N[:, 2])[:, None]; v = hexa(PATI) + (hexa('#3a6058') - hexa(PATI)) * st(0.0, 0.3, soroll3(V * 0.8, s + 9))[:, None]; return c + (v - c) * q
        return f
    carreu(g, (0, 1.5, 0.6), (15.4, 1.6, 11.2), 5, rot((0, 1, 0), 1.5), w=1.1); carreu(g, (0.2, 4.2, 0.0), (12.6, 1.25, 9.2), 9, rot((0, 1, 0), -1.0), k=1, w=1.05); y0 = 5.3
    # el cos: la panxa rodona al davant i les cames plegades
    cos_ = U(ovoide((0, y0 + 9.0, -1.4), (10.4, 9.6, 8.2)), ovoide((0, y0 + 6.8, 2.6), (8.9, 6.9, 7.0)), k=2.4)
    cama = lambda sx: U(con((9.6 * sx, y0 + 2.6, 1.0), (1.4 * sx, y0 + 2.0, 8.6), 3.1, 2.4), ovoide((-1.4 * sx, y0 + 1.7, 9.4), (3.0, 1.6, 2.0)), k=1.0)
    g.posa('co', rugos(cos_, 0.07, 1.4, 3), DAUR, w=1.2, res=0.18, brill=BR, pell=PB(4)); [g.posa('ca%d' % sx, rugos(cama(sx), 0.06, 1.2, 5 + sx), DAUR, w=1.05, res=0.15, brill=BR, pell=PB(6 + sx)) for sx in (-1, 1)]
    q0 = A(0, y0 + 8.2, 9.2); g.posa('rm', treu(placa([(-3.6, -1.25), (3.6, -1.25), (3.6, 1.25), (-3.6, 1.25)], 0.55, q0, rot((1, 0, 0), -8), r=0.35), placa([(-2.6, -0.5), (2.6, -0.5), (2.6, 0.5), (-2.6, 0.5)], 2.0, q0, rot((1, 0, 0), -8), r=0.1)), '#ffd362', w=0.8, res=0.1, brill=0.8)
    g.posa('rn', placa([(-2.7, -0.55), (2.7, -0.55), (2.7, 0.55), (-2.7, 0.55)], 0.2, q0 + A(0, 0, -0.1), rot((1, 0, 0), -8), r=0.05), '#ffb23a' if ple else '#1c0d06', w=0, res=0.09, pla=1, emet=1 if ple else 0, ombra=0)
    g.posa('ce', aro((0, y0 + 14.6, -0.6), 7.6, 9.0, 0.7, rot((1, 0, 0), 10), 0.25), DAUR2, w=0.85, res=0.12, brill=0.5)
    for i, a in enumerate(np.radians((-52, -26, 0, 26, 52))): q = A(8.9 * np.sin(a), y0 + 13.2, 8.5 * np.cos(a) - 0.8); g.posa(g.nom('pj_'), ovoide(q, (1.0, 1.35, 0.6), rot((0, 1, 0), np.degrees(a))), ('#b8322f', DAUR)[i % 2], w=0.65, res=0.09, brill=0.8)
    # el cap, ample, amb les orelles llargues, i el somriure
    c = A(0, y0 + 25.2, 1.4); cap_ = U(ovoide(c + A(0, 0.4, 0), (9.6, 7.8, 7.6)), ovoide(c + A(0, -4.2, 1.8), (9.4, 5.4, 7.2)), ovoide(c + A(0, -0.6, 8.4), (1.9, 1.5, 1.6)), k=1.4); boca = comu(ovoide(c + A(0, -3.0, 8.4), (7.6, 4.9, 4.4)), pla(c + A(0, -2.9, 0), (0, 1, -0.05)))
    g.posa('cp', rugos(treu(cap_, boca, k=0.25), 0.07, 1.3, 7), DAUR, w=1.2, res=0.16, brill=BR, rev='#2a1408', pell=PB(8, 2.4))
    for sx in (-1, 1): g.posa('or%d' % sx, treu(U(ovoide(c + A(9.7 * sx, 0.6, -0.8), (1.7, 3.6, 2.4)), ovoide(c + A(10.0 * sx, -4.4, -0.2), (1.25, 2.9, 1.5)), k=0.8), ovoide(c + A(10.6 * sx, 0.8, 0.9), (0.9, 2.0, 1.3))), DAUR, w=0.95, res=0.12, brill=BR, pell=PB(11 + sx)); g.posa('ar%d' % sx, anella(c + A(10.1 * sx, -7.8, 0.4), 1.3, 0.36, (0.4, 0, 1)), '#ffd87a', w=0.65, res=0.08, brill=0.8)
    # la boca plena: les monedes de canto i les dents
    g.posa('bo', ovoide(c + A(0, -4.9, 5.6), (7.0, 3.2, 1.8)), '#3a1a0a', w=0, pla=1, res=0.12, ombra=0, **(dict(emet=1, pell=lambda V, N: hexa('#ffb23a') + (hexa('#7a2a08') - hexa('#ffb23a')) * st(1.0, 6.0, np.abs(V[:, 0] - c[0]))[:, None]) if ple else {}))
    for i, (x, y, a, r_) in enumerate(((-5.2, -4.0, 58, 1.6), (-3.4, -5.4, 74, 1.9), (-1.5, -6.2, 92, 2.0), (0.6, -6.3, 80, 2.0), (2.6, -5.7, 100, 1.9), (4.5, -4.6, 66, 1.7), (-3.0, -3.7, 30, 1.8), (-0.6, -4.3, 8, 2.0), (1.9, -3.9, -22, 1.9), (5.6, -3.7, 118, 1.3))): g.posa(g.nom('mo_'), torn([(0, -0.3), (r_, -0.3), (r_, 0.3), (0, 0.3)], c + A(x, y, 8.4 - 0.085 * x * x), rot((0, 1, 0), 8 * x) @ rot((0, 0, 1), a * 0.35) @ rot((1, 0, 0), 62)), ('#ffd766', '#f0b23a')[i % 2], w=0.65, brill=0.8, res=0.08, emet=0.4 if ple else 0.05)
    for i, x in enumerate((-5.4, -3.6, -1.8, 0.0, 1.8, 3.6, 5.4)): g.posa(g.nom('dt_'), caixa(c + A(x, -3.2 - 0.0 * x, 8.5 - 0.075 * x * x), (0.78, 0.85, 0.45), 0.2, rot((0, 1, 0), 8 * x)), '#ffe9a6' if i != 4 else '#c9d0dc', w=0.6, brill=0.8, res=0.08)
    # els braços amunt i les mans sobre els ulls
    for sx in (-1, 1):
        col_, can = A(13.2 * sx, y0 + 16.2, 5.0), A(8.0 * sx, y0 + 23.8, 9.4)
        g.posa('ba%d' % sx, rugos(con((9.2 * sx, y0 + 15.0, -0.4), col_, 2.7, 2.35), 0.05, 1.1, 3), DAUR, w=1.05, res=0.13, brill=BR, pell=PB(14 + sx)); g.posa('bv%d' % sx, rugos(con(col_, can, 2.3, 1.75), 0.05, 1.1, 5), DAUR, w=1.05, res=0.13, brill=BR, pell=PB(17 + sx, 2.2, 0.3))
        u = can - col_; g.posa('bz%d' % sx, aro(col_ + u * 0.70, 1.6, 2.45, 0.7, base(u), 0.2), '#b8322f', w=0.75, res=0.1, brill=0.7)
        ma(g, 'ma%d' % sx, can + A(-0.4 * sx, 0.5, 0.4), (-0.60 * sx, 0.80, 0.0), (0.20 * sx, 0.10, 1), '#e2b45c', k=1.36, corb=0.12, sep=8, polze=0, w=0.8, g=1.05, res=0.09, brill=BR, pell=taques('#e6ba62', '#c8963e', 1.6, 0.3, 5 + sx, 0.12))
    # la corona, posada per algú altre: li va petita
    o = c + A(0.8, 7.0, -0.6); R0 = rot((0, 0, 1), -9); g.posa('kr', aro(o, 4.0, 4.7, 1.0, R0, 0.2), '#ffd362', w=0.85, res=0.1, brill=0.85)
    for i in range(7): a = 2 * np.pi * i / 7 + 0.2; p = o + R0 @ A(4.35 * np.sin(a), 0.9, 4.35 * np.cos(a)); g.posa(g.nom('kr_'), con(p, p + R0 @ A(0.5 * np.sin(a), 3.0, 0.5 * np.cos(a)), 0.75, 0.18), '#ffd362', w=0.7, res=0.09, brill=0.85); g.posa(g.nom('kr_'), esfera(p + R0 @ A(0.5 * np.sin(a), 3.3, 0.5 * np.cos(a)), 0.5), '#b8322f' if i % 2 else '#ffe9a6', w=0.5, res=0.07, brill=0.8)
    # monedes a la falda i pel sòcol
    R = np.random.default_rng(6)
    for i in range(15): x = R.uniform(-9.6, 9.6); z = 10.6 + R.uniform(-0.8, 1.2) if i < 9 else 8.8; y = 3.4 if i < 9 else 5.7; x = x if i < 9 else R.uniform(-11.5, 11.5); g.posa(g.nom('mt_'), torn([(0, -0.25), (1.2, -0.25), (1.2, 0.25), (0, 0.25)], (x, y + R.uniform(0, 0.4), z), rot((0, 0, 1), R.uniform(-14, 14)) @ rot((1, 0, 0), R.uniform(-12, 20))), '#f2b740', w=0.5, brill=0.7, res=0.07)
    if ple: g.glow(q0 + A(0, 0, 2), 6.0, '#ffb23a', 0.45); g.fanal(c + A(0, -3.4, 10.5), '#ffb23a', 1.4, 11); g.glow(c + A(0, -3.0, 10), 12, '#ffa02a', 0.45); g.glow(c + A(0, -3.4, 11), 6.0, '#ffe08a', 0.45)
    for x, z, h, r_ in ((-13.2, 9.6, 3.2, 1.0), (13.4, 9.4, 4.4, 1.05)): espelma(g, (x, 3.0, z), h, r_, CIRI)
    pedres(g, ((-18.0, 3.6, 2.0), (18.2, 3.0, 2.2))); herba(g, ((-18.2, -1.0, 5, 5.4), (18.6, -1.4, 5, 5.6))); return g

FA = dict(ofrena=lambda: ofrena(1), ofrena_buida=lambda: ofrena(0), gran=lambda: gran(1), gran_buida=lambda: gran(0), crida=lambda: crida(0), crida_muda=lambda: crida(1), idol=lambda: idol(0), idol_ple=lambda: idol(1))
def fes(v): return FA[v]()
NOMS = {'lloc_altar': 'ofrena', 'lloc_altar_buit': 'ofrena_buida', 'lloc_gran': 'gran', 'lloc_gran_buit': 'gran_buida', 'lloc_pedra': 'crida', 'lloc_pedra_muda': 'crida_muda', 'lloc_idol': 'idol', 'lloc_idol_ple': 'idol_ple'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
