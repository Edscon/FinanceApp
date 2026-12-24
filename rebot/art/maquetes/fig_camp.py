# El que hi ha al camp de nit de l'Eixam: tombes, arbres morts, tanques i runes. Cada cosa diu que hi va passar algú.
# Mateixa mirada i mateixa mida que els objectes de les sales: 1,4 unitats de maqueta per cada unitat del joc.
from fig_objectes import *
from fig_hort import corb
from fig_portes import espelma

TER, TER2, SEC, SEC2, RO, RO2 = '#5b4a3e', '#3b322d', '#7c6552', '#4a3b33', '#a8382f', '#6f2226'
FER, ROV = '#666a76', '#7d4f3a'
MOL, MOL2 = '#64784a', '#465a34'   # la molsa del camp, més apagada que la de les sales

class Cosa(Figura):
    n = 0
    def nom(s, p='p'): s.n += 1; return p + str(s.n)

def cosa(U=40, y0=None, gir=-16, cap=24, **o): return Cosa(gir=gir, cap=cap, U=U, y0=y0 or U - 8, **o)
def sorra(g, c, r, s, w=0.9): g.posa(g.nom('m_'), comu(cares(rugos(ovoide(c, r), 0.32, 2.0, s), 1.5, 0.22, s), TERRA), TER, w=w, res=0.17, pell=taques(TER, TER2, 2.0, 0.12, s, 0.2))
def terros(g, L, col=TER): [g.posa(g.nom('t_'), roc((x, r * 0.5, z), (r, r * 0.8, r * 0.9), 3 + i, 0.4), col, w=0.7, res=0.1, pell=taques(col, TER2, 1.2, 0.2, i, 0.16)) for i, (x, z, r) in enumerate(L)]
def pedres(g, L): [g.posa(g.nom('r_'), roc((x, r * 0.55, z), (r, r * 0.8, r * 0.9), 5 + i, 0.5), PED, w=0.8, res=0.12, pell=pedra(s=3 + i)) for i, (x, z, r) in enumerate(L)]
def herba(g, L, cols=('#6b7d4a', '#54673d', '#7d8a55')):
    """Mates d'herba alta al peu de les coses: (x, z, fulles, alçada)."""
    R = np.random.default_rng(7)
    for x, z, n, H in L:
        for j in range(n): t = (j - (n - 1) / 2) * 0.34 + R.uniform(-0.12, 0.12); e = A(x + (j - (n - 1) / 2) * 0.8, 0, z + R.uniform(-0.5, 0.5)); l = H * R.uniform(0.65, 1.1); g.posa(g.nom('h_'), tubm(corba([e, e + A(np.sin(t) * l * 0.3, l * 0.6, 0.3), e + A(np.sin(t) * l, l * 0.95, 0.9)], pas=4), np.r_[np.linspace(0.6, 0.45, 4), np.linspace(0.38, 0.04, 5)], 5), cols[j % 3], w=0.42, res=0.14)
def fusta_(c1=SEC, c2=SEC2, s=3, d=(0, 1, 0)): return taques(c1, c2, 1.6, 0.16, s, 0.14, tuple(0.45 + 3.0 * np.abs(A(*d) / np.linalg.norm(d))))
def tros(g, a, b, r, s, r1=None, w=0.95, c=SEC, c2=SEC2):
    """Un pal o una branca gruixuda, amb la veta."""
    a, b = A(*a), A(*b); d = b - a; g.posa(g.nom('f_'), cares(rugos(con(a, b, r, r if r1 is None else r1), 0.10 * r, 1.0, s), 1.2, 0.12, s, bloc=True), c, w=w, res=0.13, pell=fusta_(c, c2, s, d)); L = np.linalg.norm(d); X = base(d, (0.2, 0.1, 1)); R = np.random.default_rng(s)
    for i in range(3): u = R.uniform(-0.8, 0.8); k = R.uniform(0.06, 0.5); g.raya([a + d * (k + t * 0.38) + X @ A(np.sin(u + 0.12 * np.sin(t * 6)), 0, np.cos(u)) * r * 0.97 for t in np.linspace(0, 1, 8)], 0.26, marge=0.9)
def lapida(g, P, O, T, z=2.5, s=3, col=PED, col2=PED2, tall=0.80, extra=None, marc=None, w=1.15):
    """Una llosa dreta: polígon P, gruix z, amb un requadre enfonsat si es demana."""
    f = placa(P, z, O, T, r=0.45)
    if marc is not None: f = treu(f, placa(marc, 0.55, O + T @ A(0, 0, z), T, r=0.15), k=0.12)
    if extra is not None: f = treu(f, *extra)
    f = cares(rugos(f, 0.10, 1.4, s), 2.0, 0.10, s + 1, bloc=True); g.posa(g.nom('l_'), f, col, w=w, res=0.15, pell=pedra(col, col2, MOL, tall, s, m2=MOL2)); return f, (lambda x, y, d=0.06: O + T @ A(x, y, z + d))
def esquerda(g, q, L, w=0.5): g.raya([q(x, y, 0.1) for x, y in L], w, marge=1.2)

def candela(g, p, h, r=1.0):
    """Una espelma apagada i mig fosa."""
    p = A(*p); g.posa(g.nom('e_'), rugos(U(torn([(0, 0), (r * 1.9, 0), (r * 1.5, 0.5), (r * 1.02, 0.9), (r * 0.98, h), (r * 0.55, h - 0.3), (0, h - 0.35)], p), con(p + A(r * 0.9, h * 0.35, r * 0.4), p + A(r * 0.85, h - 0.1, r * 0.35), r * 0.3, r * 0.16), k=0.15), 0.06, 0.6, int(h * 10)), '#cfc6b2', w=0.65, res=0.1); g.posa(g.nom('e_'), con(p + A(0, h - 0.4, 0), p + A(0.25, h + 0.8, 0.1), 0.17, 0.13), NEG, w=0.4, res=0.07)

def tomba1():
    """La d'algú que encara té qui el ve a veure: flors seques lligades amb una cinta i una espelma gastada."""
    g = cosa(44, 36); T = rot((0, 0, 1), 4) @ rot((1, 0, 0), -6); O = A(-0.6, 1.0, -0.6); R = np.random.default_rng(2)
    arc = lambda r, y, n=13: [(r * np.cos(a), y + r * np.sin(a)) for a in np.radians(np.linspace(0, 180, n))]
    g.posa('b', cares(rugos(caixa((-0.4, 1.0, 0.2), (10.6, 1.7, 4.6), 0.4, rot((0, 0, 1), 2)), 0.1, 1.3, 5), 1.8, 0.14, 6, bloc=True), PED2, w=1.05, res=0.15, pell=pedra('#7d7a88', '#514e5e', MOL, 0.9, 8, m2=MOL2))
    f, q = lapida(g, [(8.0, 0)] + arc(8.0, 15.0) + [(-8.0, 0)], O, T, 2.4, 3, marc=[(5.9, 4.2)] + arc(5.9, 15.0) + [(-5.9, 4.2)], extra=[cares(esfera(O + T @ A(8.4, 19.6, 1.0), 2.2), 1.0, 0.7, 4)]); z = -0.5
    a = np.radians(np.linspace(62, 298, 22)); m = [(0.2 + 2.9 * np.cos(t), 15.6 + 2.9 * np.sin(t)) for t in a] + [(1.35 + 2.35 * np.cos(t), 15.6 + 2.35 * np.sin(t)) for t in a[::-1] if abs(np.cos(t)) < 2]
    g.posa('ll', placa(m, 0.34, O + T @ A(0, 0, 1.95), T, r=0.08), PED3, w=0.55, res=0.09, pell=pedra(PED3, PED, s=4))
    for i, (y, l) in enumerate(((10.2, 4.2), (8.2, 3.2), (6.4, 3.8))): g.raya([q(-l + 2 * l * t, y + 0.22 * np.sin(t * 22 + i), z) for t in np.linspace(0, 1, 26)], 0.34, marge=1.0)
    esquerda(g, q, [(7.4, 13.0), (5.2, 11.8), (5.6, 9.6), (3.6, 8.0), (4.0, 5.6)], 0.5); esquerda(g, q, [(5.6, 9.6), (7.6, 8.4)], 0.36)
    # el ram: tiges, flors seques i la cinta
    c = A(3.4, 1.4, 6.4); d = A(0.80, 0.16, 0.24); d /= np.linalg.norm(d); X = base(d, (0, 1, 0.2))
    for i in range(7): u = (i - 3) / 3; e = c + d * R.uniform(4.6, 6.6) + X @ A(u * 2.7, 0, R.uniform(0.0, 1.3)); g.posa(g.nom('j_'), tubm(corba([c - d * 3.4 + X @ A(-u * 0.9, 0, 0), c, e], pas=5), 0.22, 6), '#66713f', w=0.42, res=0.1); g.posa(g.nom('o_'), cares(ovoide(e, (1.15, 1.0, 1.15)), 0.7, 0.6, i), ('#c9b28a', '#a8584a', '#d8c9a4', '#8f6a86')[i % 4], w=0.6, res=0.09)
    g.posa('ci', torn([(0, -0.65), (1.05, -0.65), (1.05, 0.65), (0, 0.65)], c - d * 0.3, X), RO, w=0.6, res=0.09)
    for s_ in (-1, 1): fulla(g, g.nom('v_'), [c - d * 0.3 + A(0, 0.7, 0.8), c + A(-1.4 * s_, 0.2, 2.3), c + A(-2.6 * s_, -0.9, 3.1)], 0.7, RO, (0, 0.2, 1), nervi=0, w=0.5, forma=((0, 0.4), (0.4, 1.0), (1, 0.7)))
    candela(g, (-6.8, 0, 6.8), 3.4, 1.15); candela(g, (-4.2, 0, 7.6), 1.6, 0.95)
    herba(g, ((-10.4, 2.0, 5, 5.0), (9.8, 1.4, 5, 5.6), (-2.6, 5.6, 3, 2.6))); return g

def tomba2():
    """La que algú ha obert: la llosa partida, la terra regirada i la pala encara clavada."""
    g = cosa(52, 41); T = rot((0, 0, 1), -4) @ rot((1, 0, 0), -4); O = A(-6.4, 0, -2.0)
    f, q = lapida(g, [(7.4, -1), (7.4, 9.4), (4.4, 8.0), (2.4, 11.6), (-1.2, 9.6), (-3.6, 13.6), (-7.4, 12.0), (-7.4, -1)], O, T, 2.4, 6, tall=0.84)
    for y, l in ((5.6, 4.4), (3.6, 3.4)): g.raya([q(-l + 2 * l * t, y + 0.2 * np.sin(t * 21), 0.05) for t in np.linspace(0, 1, 24)], 0.32, marge=1.0)
    esquerda(g, q, [(-5.6, 11.6), (-4.8, 9.0), (-6.0, 6.6), (-4.8, 4.2)], 0.45)
    # el tros de dalt, caigut
    T2 = rot((0, 1, 0), 24) @ rot((1, 0, 0), -66) @ rot((0, 0, 1), 28); O2 = A(-10.2, 1.9, 9.0); arc = [(7.4 * np.cos(a), 1.4 + 7.4 * np.sin(a)) for a in np.radians(np.linspace(0, 180, 13))]; f2, q2 = lapida(g, arc + [(-6.6, -0.4), (-3.4, 1.6), (-1.0, -1.8), (2.4, 0.4), (4.6, -2.0), (7.2, -0.6)], O2, T2, 2.2, 9, tall=0.9, col='#98939d', col2='#6a6574')
    a = np.radians(np.linspace(0, 360, 30)); g.raya([q2(2.5 * np.cos(t), 4.6 + 2.5 * np.sin(t), 0.05) for t in a], 0.4, marge=1.0); [g.raya([q2(2.5 * np.cos(t), 4.6 + 2.5 * np.sin(t), 0.05), q2(0.6 * np.cos(t), 4.6 + 0.6 * np.sin(t), 0.05)], 0.34, marge=1.0) for t in np.radians((20, 110, 200, 290))]
    # la terra i la pala
    sorra(g, (9.4, 0.2, 3.4), (8.6, 5.4, 6.4), 5); sorra(g, (3.6, 0, 9.4), (4.4, 2.4, 3.2), 8, 0.8); terros(g, ((-1.4, 11.2, 1.1), (15.4, 9.8, 1.4), (0.6, 7.2, 0.9), (17.6, 5.4, 1.0)))
    d = A(0.26, 1, -0.16); d /= np.linalg.norm(d); p = A(9.0, 4.2, 5.4); B = base(d, (0.25, 0.1, 1)); tros(g, p + d * 1.4, p + d * 20.4, 0.62, 4, 0.55, w=0.85, c='#9a7450', c2='#6a4c35'); g.posa('pu', U(con(p + d * 20.4 - B @ A(2.0, 0, 0), p + d * 20.4 + B @ A(2.0, 0, 0), 0.62, 0.62), con(p + d * 18.4, p + d * 20.4, 0.62, 0.8), k=0.4), '#8a6646', w=0.85, res=0.1); g.posa('pa', placa([(-2.5, 1.8), (-0.7, 2.6), (0.7, 2.6), (2.5, 1.8), (2.6, -2.6), (1.4, -4.6), (0, -5.4), (-1.4, -4.6), (-2.6, -2.6)], 0.36, p, B, r=0.12), FER, w=0.95, brill=0.45, res=0.11, pell=taques(FER, ROV, 1.5, 0.2, 3, 0.12))
    herba(g, ((-15.6, 0.6, 5, 5.4), (1.6, -2.6, 4, 4.4), (17.4, -1.4, 4, 4.6))); return g

def creu1():
    """Una creu vella de pedra, vençuda pel pes. D'un braç en penja el fanal d'algú que no el va tornar a buscar."""
    g = cosa(56, 48); T = rot((0, 0, 1), -8) @ rot((1, 0, 0), -4); O = A(1.6, 1.6, -0.4); q = lambda x, y, z=0.0: O + T @ A(x, y, z); c = q(0, 24.0)
    g.posa('b', cares(rugos(U(caixa((0.8, 1.0, 0), (7.8, 1.6, 5.8), 0.4, rot((0, 0, 1), -3)), caixa((0.9, 3.0, 0), (5.4, 1.2, 4.2), 0.4, rot((0, 0, 1), -4))), 0.1, 1.3, 5), 1.8, 0.14, 6, bloc=True), PED2, w=1.05, res=0.16, pell=pedra('#7d7a88', '#514e5e', MOL, 0.86, 8, m2=MOL2))
    P = [(-3.0, 0), (3.0, 0), (2.3, 18.6), (3.2, 21.4), (7.8, 21.0), (7.8, 27.0), (3.2, 26.6), (2.7, 32.4), (-2.7, 32.4), (-3.2, 26.6), (-7.8, 27.0), (-7.8, 21.0), (-3.2, 21.4), (-2.3, 18.6)]; s = U(placa(P, 2.0, O, T, r=0.35), aro(c, 4.7, 6.5, 1.35, T @ rot((1, 0, 0), 90)), k=0.15); s = treu(s, cares(esfera(q(-8.2, 27.4, 1.2), 1.8), 1.0, 0.7, 4)); g.posa('s', cares(rugos(s, 0.10, 1.3, 3), 1.8, 0.08, 5, bloc=True), PED, w=1.1, res=0.14, pell=pedra(PED, PED2, MOL, 0.80, 4, m2=MOL2))
    g.posa('bo', cares(ovoide(q(0, 24.0, 2.1), (1.7, 1.7, 0.9), T), 1.0, 0.3, 3), PED3, w=0.7, res=0.1, pell=pedra(PED3, PED, s=5)); f = lambda x, y: q(x, y, 2.12)
    g.raya([f(-1.5 + 0.0 * t, 1.6 + 16.4 * t) for t in np.linspace(0, 1, 12)], 0.3, marge=1.0); g.raya([f(1.5, 1.6 + 16.4 * t) for t in np.linspace(0, 1, 12)], 0.3, marge=1.0)
    for k in (0, np.pi): g.raya([f(1.15 * np.sin(t * 9.4 + k), 2.2 + 15.0 * t) for t in np.linspace(0, 1, 40)], 0.3, marge=1.0)
    esquerda(g, lambda x, y, d=0: q(x, y, 2.05 + d), [(2.4, 12.6), (0.8, 11.4), (1.2, 9.6), (-0.6, 8.2), (-2.4, 8.8)], 0.55)
    h = q(-6.8, 21.0, 0.4); o = A(h[0] - 0.2, h[1] - 9.4, h[2] + 0.8); [corda(g, 'co%d' % i, np.array([(h[0] + 0.2, h[1] + 6.2, h[2] + z) , (h[0] + 0.1, h[1] + 2.0, h[2] + z * 1.25), (h[0], h[1] - 1.6, h[2] + z * 0.5 + 0.4), (o[0], o[1] + 5.2, o[2])]), 0.34, '#9a7f58', w=0.5) for i, z in enumerate((2.3, -2.0))]; llanterna(g, 'l', o, rot((0, 0, 1), 5) @ rot((0, 1, 0), 18), 1.0, FER, ('#3a2f2a', '#241d1c', '#17131a'), 0.01, w=0.8)
    heura(g, 'h', [q(x, y, 2.25) for x, y in ((2.2, 0.6), (0.4, 4.4), (1.8, 8.6), (0.2, 12.8), (1.6, 17.0))], 8, 0.85, s=5)
    herba(g, ((-7.6, 4.6, 5, 5.0), (9.0, 2.0, 5, 5.6), (3.4, 6.0, 3, 3.0))); pedres(g, ((10.6, 6.0, 1.7), (-10.4, 2.0, 1.3))); return g

def creu2():
    """La tomba d'un soldat, feta de pressa: dues branques lligades, el casc abonyegat i el que queda de la bufanda."""
    g = cosa(50, 42); a, b = A(-0.6, 0.6, 0), A(0.8, 27.0, -0.6); sorra(g, (0, 0, 2.6), (9.4, 3.2, 6.0), 4); tros(g, a, b, 1.15, 3, 0.95); l0, l1 = A(-8.8, 17.6, 1.0), A(9.0, 20.6, 0.6); tros(g, l0, l1, 0.95, 5, 0.8); c = A(0.42, 19.1, 0.5)
    for i, (dx, dy) in enumerate(((1, 1), (-1, 1))): corda(g, 'll%d' % i, np.array([c + A(np.sin(t) * 1.65 * dx, np.sin(t) * 1.65 * dy + 0.22 * (t / 6.28 - 1), np.cos(t) * 1.85) for t in np.linspace(0, 6.28 * 2.4, 60)]), 0.34, '#b0925c', w=0.5)
    # el casc, una mica gran per al pal, ple de cops
    o = b + A(0.4, -1.4, 0.4); T = rot((0, 0, 1), -13) @ rot((1, 0, 0), 12) @ rot((0, 1, 0), 14); q = lambda *v: o + T @ A(*v); f = treu(torn([(0, 5.6), (1.6, 5.5), (3.4, 4.5), (4.5, 2.4), (4.7, 0.0), (4.7, -1.4), (0, -1.4)][::-1], o, T, suau=False, r=0.1), ovoide(q(0, -1.2, 0), (4.1, 4.6, 4.1), T), ovoide(q(3.7, 3.7, 2.8), (1.5, 1.4, 1.5), T), k=0.25); g.posa('ca', rugos(f, 0.05, 1.0, 3), FER, w=1.05, res=0.12, rev='#15121a', brill=0.6, pell=taques('#747986', ROV, 2.2, 0.26, 5, 0.13)); g.posa('cb', aro(q(0, -0.6, 0), 4.45, 5.05, 0.7, T), '#8d7a55', w=0.8, brill=0.4, res=0.12); g.posa('cn', placa([(-0.7, 0.4), (0.7, 0.4), (0.95, -3.4), (0, -4.2), (-0.95, -3.4)], 0.4, q(0, -0.4, 4.9), T, r=0.1), '#8d7a55', w=0.75, brill=0.4, res=0.1); g.posa('cr', placa([(-4.4, 1.8), (-2.6, 5.0), (0, 6.6), (2.6, 5.4), (3.6, 3.6), (2.8, 3.9), (0, 5.2), (-2.4, 4.0), (-3.8, 1.6)], 0.42, o, T @ rot((0, 1, 0), 90), r=0.1), '#8d7a55', w=0.7, brill=0.4, res=0.1); [reblo(g, 'cx%d' % i, q(4.9 * np.sin(t), -0.6, 4.9 * np.cos(t)), T @ A(np.sin(t), 0, np.cos(t)), '#c0a66a', 0.42) for i, t in enumerate((-1.1, -0.5, 0.5, 1.1))]; g.posa('cd', ovoide(q(0, -1.2, 0), (4.0, 1.2, 4.0), T), '#120e14', w=0, pla=1)
    # la bufanda, esparracada, que el vent s'enduu
    for i, (P, k) in enumerate(((((-1.4, 17.4, 1.6), (-4.6, 16.2, 2.8), (-8.6, 13.4, 2.4), (-11.4, 9.4, 3.4)), 3.0), (((1.2, 17.2, 1.8), (3.4, 14.4, 3.0), (4.0, 11.0, 2.8), (5.8, 8.8, 3.6)), 2.3))): fulla(g, 'bu%d' % i, P, k, RO if i == 0 else '#8f2d2b', (0.25, 0.1, 1) if i else (0.4, 0.5, 1), rev=RO2, plec=0.25, nervi=0, w=0.85, forma=((0, 0.45), (0.2, 0.75), (0.6, 0.95), (0.86, 1.0), (0.93, 0.55), (1, 0.8)), ona=0.12)
    g.posa('bv', torn([(0, -0.9), (1.75, -0.9), (2.0, 0.0), (1.75, 0.9), (0, 0.9)], c + A(-0.2, -2.4, 0.1), rot((0, 0, 1), 8)), RO, w=0.8, res=0.11)
    pedres(g, ((-5.6, 6.4, 2.2), (-1.8, 7.6, 1.9), (2.4, 7.4, 2.3), (6.2, 5.6, 1.9), (8.6, 2.6, 1.7), (-8.6, 3.4, 1.8))); herba(g, ((-11.0, 0.0, 4, 4.6), (10.8, -0.6, 5, 5.0))); return g

def angel():
    """Una figura de pedra que es tapa la cara. Li falta mitja ala: és a terra, i ningú no l'ha tocada."""
    g = cosa(76, 66, gir=-14); st1 = lambda s_=3, t=0.86: pedra('#98959f', '#63606f', MOL, t, s_, m2=MOL2); C = '#98959f'
    for i, (h, w_, d_, y) in enumerate(((2.0, 9.4, 7.4, 1.9), (3.0, 7.4, 5.8, 6.6), (0.9, 8.4, 6.6, 10.3))): g.posa('p%d' % i, cares(rugos(caixa((0, y, 0), (w_, h, d_), 0.4, rot((0, 1, 0), (2, -2, 1)[i])), 0.1, 1.3, 5 + i), 1.8, 0.12, 6 + i, bloc=True), PED, w=1.05, res=0.18, pell=pedra(PED, PED2, MOL, 0.9, 7 + i, m2=MOL2))
    q = lambda x, y, z=0.0: A(x, 11.0 + y, z)
    # la roba cau a plecs fins a terra
    ple = lambda a, r_, y: 1 + (0.105 * np.sin(8 * a + 0.9 * np.sin(y * 0.16)) + 0.045 * np.sin(13 * a + 2)) * np.clip((22 - (y - 11)) / 16, 0.12, 1)
    g.posa('ro', rugos(torn([(0, 11.0), (6.6, 11.0), (6.3, 13.0), (5.2, 19.0), (4.5, 26.0), (4.3, 30.0), (4.9, 34.0), (3.9, 37.0), (0, 38.0)], ang=ple), 0.07, 1.2, 3), C, w=1.15, res=0.17, pell=st1(3)); g.posa('ci', aro(q(0, 17.4, 0), 4.1, 4.75, 0.55, rot((1, 0, 0), 4)), C, w=0.7, res=0.12, pell=st1(9)); corda(g, 'co', np.array([(1.6, 28.2, 4.4), (2.0, 24.6, 5.2), (1.7, 21.0, 5.6)]), 0.36, '#8d8a95', w=0.5)
    # el cap ajupit, amb la caputxa, i les mans a la cara
    c = q(0.2, 29.4, 2.0); T = rot((1, 0, 0), 24) @ rot((0, 1, 0), -8); w = lambda *v: c + T @ A(*v); g.posa('cap', ovoide(w(0, 0, 0.4), (2.9, 3.5, 3.0), T), C, w=0.9, res=0.12, pell=st1(4, 2)); g.posa('cpx', treu(U(ovoide(w(0, 0.8, -0.7), (4.2, 4.6, 4.3), T), con(w(0, -2.6, -1.2), q(0, 23.4, -0.6), 3.8, 4.6), k=1.6), ovoide(w(0, -0.4, 3.0), (3.0, 4.0, 3.6), T), k=0.3), C, w=1.1, res=0.14, pell=st1(5), rev='#3d3a48')
    for s_ in (-1, 1):
        e, k, m = q(4.5 * s_, 22.2, 0.6), q(5.9 * s_, 17.6, 4.6), w(1.75 * s_, -2.6, 4.0); g.posa('ba%d' % s_, U(con(e, k, 1.95, 1.75), con(k, m, 1.75, 1.2), k=0.7), C, w=1.0, res=0.13, pell=st1(6 + s_)); g.posa('mg%d' % s_, torn([(0, 0), (1.6, 0), (2.5, 3.6), (2.2, 3.8), (0, 3.2)], k + (m - k) * 0.72, base(k - m, (0, 0, 1))), C, w=0.8, res=0.12, pell=st1(8)); g.posa('ma%d' % s_, ovoide(w(1.5 * s_, -1.1, 4.0), (1.25, 1.75, 0.75), T @ rot((0, 0, 1), 10 * s_)), C, w=0.8, res=0.1, pell=st1(4, 2))
        for i in range(4): x = (0.35 + 0.62 * i) * s_; dit(g, 'd%d%d' % (s_, i), [w(x * 1.05, -0.2, 4.1), w(x * 0.98, 1.2, 4.0), w(x * 0.86, 2.5 - 0.22 * abs(i - 1.4), 3.4)], 0.44, 0.32, C, w=0.6)
    # les ales: plomes una sobre l'altra; la dreta, trencada
    TALL = rugos(pla(q(8.4, 21.0, -3), (0.80, -0.75, 0)), 1.5, 2.2, 4)
    def ala(s_, n0, n1, tall):
        for fila, (nf, l0, l1, z0, am) in enumerate(((7, 24.0, 13.0, -3.6, 1.75), (6, 14.0, 8.0, -3.0, 1.6), (5, 7.4, 5.0, -2.4, 1.5))):
            for i in range(nf):
                t = i / (nf - 1); an = np.radians(-8 + 52 * t); o = q((3.6 + 7.2 * t ** 0.8) * s_, 24.6 + 8.4 * np.sin(t * 2.2) - 1.4 * fila * 0.8, z0 - 0.5 * t); l = l0 + (l1 - l0) * (1 - t) ** 1.3 * 0.9; l = l * 0.94
                a = 180 - 6 * s_ + (14 - 30 * t) * s_ * -1; B = rot((0, 0, 1), a) @ rot((1, 0, 0), 6); f = rugos(placa([(-am * 0.8, 0), (am * 0.8, 0), (am, l * 0.45), (am * 0.72, l * 0.86), (0, l), (-am * 0.82, l * 0.84), (-am, l * 0.45)], 0.42, o, B, r=0.12, suau=True), 0.05, 0.9, i); f = comu(f, TALL) if tall else f
                if tall and min(float(f(np.asarray(o + B @ A(0, l * u, 0), f4)[None])[0]) for u in (0.12, 0.25, 0.4)) > -0.1: continue
                g.posa(g.nom('w_'), f, C, w=0.72, res=0.13, pell=st1(3 + i, 0.94)); g.raya([o + B @ A(0, l * u, 0.46) for u in np.linspace(0.1, 0.32 if tall else 0.9, 8)], 0.2, marge=0.6)
        g.posa(g.nom('w_'), tubm(corba([q(2.6 * s_, 20.4, -2.6), q(4.2 * s_, 27.4, -2.6), q(7.6 * s_, 32.4 if not tall else 30.4, -2.8), q((11.2 if not tall else 8.6) * s_, 33.0 if not tall else 30.6, -3.4)], pas=8), np.linspace(1.5, 1.05, 25), 9), C, w=0.95, res=0.14, pell=st1(4))
    ala(-1, 0, 1, False); ala(1, 0, 1, True)
    for i, (x, z, a, l) in enumerate(((12.4, 6.4, 62, 8.4), (13.6, 4.6, 78, 9.6), (11.6, 8.6, 48, 6.4))): B = rot((0, 1, 0), -20) @ rot((1, 0, 0), -80) @ rot((0, 0, 1), -a); g.posa(g.nom('w_'), rugos(placa([(-1.3, 0), (1.3, 0), (1.6, l * 0.45), (1.1, l * 0.86), (0, l), (-1.2, l * 0.84), (-1.6, l * 0.45)], 0.5, A(x - 5, 0.9 + 0.5 * i, z), B, r=0.12, suau=True), 0.05, 0.9, i), C, w=0.8, res=0.13, pell=st1(3 + i, 0.94)); g.raya([A(x - 5, 0.9 + 0.5 * i, z) + B @ A(0, l * u, 0.55) for u in np.linspace(0.1, 0.9, 8)], 0.22, marge=0.8)
    clivella(g, caixa((0, 6.6, 0), (7.4, 3.0, 5.8), 0.4), [(-4.6, 9.4), (-3.4, 7.8), (-4.4, 6.2), (-3.2, 4.0)], 0.45)
    for s_, L in ((1, ((0.9, 27.2), (1.2, 24.4), (0.8, 21.0))), (-1, ((-1.5, 27.0), (-1.8, 23.2)))): g.raya([A(x, 11 + y, 6.6) for x, y in L], 0.42, marge=9, c='#4b4858', a=0.7)   # la pluja li ha deixat el rastre a la roba
    heura(g, 'h', [A(-6.6, 0.4, 7.6), A(-7.9, 4.0, 6.0), A(-5.8, 8.0, 6.2), A(-6.4, 11.8, 6.0), A(-4.2, 15.6, 5.0)], 9, 1.0, s=4); herba(g, ((-11.0, 2.0, 5, 5.4), (10.6, -2.0, 5, 5.6), (1.0, 8.0, 4, 3.0))); return g

def branca(g, p, d, l, r_, n, R, c1=SEC, c2=SEC2, puja=0.12):
    """Una branca seca que es torça i, si n > 0, es parteix en dues o tres."""
    p, d = A(*p), A(*d); d /= np.linalg.norm(d); P = [p]
    for k in range(4): d = d + A(R.normal(0, 0.24), puja + R.normal(0, 0.10), R.normal(0, 0.16)); d /= np.linalg.norm(d); P.append(P[-1] + d * l / 4)
    C = corba(P, pas=6); g.posa(g.nom('b_'), tubm(C, r_ * (1 - 0.90 * np.linspace(0, 1, len(C)) ** (1.25 if n else 1.0)) + 0.05, 8), c1, w=0.62 + 0.10 * min(3, r_), res=0.14, grup='arb', pell=fusta_(c1, c2, int(R.integers(90)), d))
    if n:
        for s_ in ((1, -1) if n == 1 else (1, -1, 1)): u = R.uniform(0.38, 0.92); j = int(u * (len(C) - 2)); t = C[j + 1] - C[j]; t /= np.linalg.norm(t); e = np.cross(t, A(0, 0.1, 1)); e /= np.linalg.norm(e); branca(g, C[j], t * 0.62 + e * s_ * R.uniform(0.5, 0.9) + A(0, 0.15, R.normal(0, 0.2)), l * R.uniform(0.46, 0.66), max(0.26, r_ * (1 - 0.6 * u) * 0.66), n - 1, R, c1, c2, puja)
    return C

def arrels(g, r0, n, R, c1=SEC, c2=SEC2, k=1.0, a0=0.0):
    """Arrels que surten del peu del tronc i s'enfonsen a terra. r0: radi del tronc."""
    for i in range(n): a = a0 + 2 * np.pi * i / n + R.uniform(-0.22, 0.22); e = A(np.sin(a), 0, np.cos(a)); l = r0 * R.uniform(1.75, 2.25) * k; t = A(e[2], 0, -e[0]) * R.uniform(-1.6, 1.6); C = corba([e * r0 * 0.45 + A(0, r0 * 1.05, 0), e * r0 * 0.96 + A(0, r0 * 0.42, 0), e * l * 0.78 + t * 0.5 + A(0, 0.55, 0), e * l + t + A(0, -0.5, 0)], pas=6); g.posa(g.nom('a_'), tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.4, 1], [r0 * 0.42, r0 * 0.30, 0.3]), 9), c1, w=0.85, res=0.16, grup='arb', pell=fusta_(c1, c2, i, e))

def arbre1():
    """Un arbre mort amb un forat al tronc. Des de dins, algú mira; i al capdamunt, un corb que no té pressa."""
    g = cosa(92, 82, gir=-10); R = np.random.default_rng(23); P = [(0, 0, 0), (-1.8, 9.0, 0.4), (1.2, 19.0, 0.2), (-0.6, 29.0, -0.4), (-3.4, 37.0, -0.6)]
    f = U(tub(P, (6.0, 4.6, 4.1, 3.4, 2.6), k=1.4), tub([(0.4, 24.0, 0), (4.6, 31.0, 0.4), (10.4, 36.0, 0.2)], (3.0, 2.3, 1.7), k=0.8), k=1.6); f = comu(f, TERRA); c = A(0.4, 17.6, 3.6); f = treu(f, ovoide(c + A(0, 0, 1.0), (2.0, 3.4, 3.4), rot((0, 0, 1), 10)), k=0.5)
    vet = lambda V, N: hexa(SEC) + (hexa(SEC2) - hexa(SEC)) * st(-0.02, 0.26, 0.7 * soroll3(V * (0.9, 0.12, 0.9), 4) + 0.3 * soroll3(V * (2.2, 0.3, 2.2), 6))[:, None]
    g.posa('t', S(lambda V: f(V) + (0.30 * soroll3(V * (0.8, 0.10, 0.8), 3) + 0.12 * soroll3(V * 0.9, 5)).astype(f4), f.lo - 0.5, f.hi + 0.5), SEC, w=1.2, res=0.2, rev='#160f10', grup='arb', pell=vet); arrels(g, 5.6, 7, R, a0=0.3)
    g.posa('fo', ovoide(c + A(0, 0, 0.2), (1.9, 3.2, 1.1), rot((0, 0, 1), 10)), '#120c10', w=0, pla=1)
    for x, y in ((-0.75, 0.7), (0.85, 0.95)): g.posa(g.nom('u_'), ovoide(c + A(x, y, 1.5), (0.46, 0.34, 0.2), rot((0, 0, 1), -12 * np.sign(x))), '#ffc25a', w=0, emet=1, res=0.06)
    g.glow(c + A(0, 0.8, 2), 3.4, '#ff9a3a', 0.35); g.raya([c + A(2.35 * np.cos(t), 3.9 * np.sin(t), 0.9) for t in np.linspace(0.6, 5.2, 22)], 0.4, marge=2.0)
    branca(g, (-3.4, 36.4, -0.6), (-0.75, 0.8, 0.1), 22, 2.4, 2, R); branca(g, (-2.6, 35.0, -0.5), (0.18, 1, -0.1), 20, 2.2, 2, R); branca(g, (10.2, 35.8, 0.2), (0.9, 0.55, 0.1), 20, 1.7, 2, R, puja=0.05); branca(g, (9.0, 35.0, 0.2), (0.15, 1, 0.1), 18, 1.5, 1, R)
    C = branca(g, (-3.4, 14.0, 0.8), (-1, 0.45, 0.3), 13, 1.5, 1, R, puja=0.02)
    corb(g, A(15.0, 41.4, 0.6), rot((0, 1, 0), 40)); [g.raya([toca(f, (x + 0.3 * np.sin(y * 0.4), y, 0), (0, 0, -1))[0] for y in np.linspace(y0, y1, 12)], 0.34, marge=1.2) for x, y0, y1 in ((-2.6, 3.0, 12.0), (2.0, 2.0, 11.0), (-1.4, 23.0, 32.0), (1.9, 22.6, 28.0), (-3.0, 15.0, 21.0))]
    herba(g, ((-9.6, 3.0, 5, 5.0), (9.0, 3.4, 5, 5.4), (2.4, 7.6, 4, 3.4))); return g

def arbre2():
    """El que en queda d'un arbre que va petar un llamp: el tronc obert, encara socarrimat, i bolets que ja hi viuen."""
    g = cosa(58, 49); R = np.random.default_rng(5); f = tub([(0, 0, 0), (0.8, 10.0, 0.2), (-0.4, 20.0, 0), (0.4, 27.0, 0)], (5.8, 4.7, 4.5, 4.1), k=1.2)
    dents = placa([(-9, 40), (-9, 22), (-4.6, 26.5), (-3.2, 20.0), (-1.2, 24.4), (0.6, 14.6), (2.4, 21.0), (3.6, 33.0), (4.9, 26.0), (9, 24), (9, 40)], 12, (0, 0, 0), r=0.1); f = treu(f, dents, ovoide((0.4, 21.0, 1.2), (2.4, 9.0, 3.4)), k=0.3); f = comu(f, TERRA)
    vet = lambda V, N: (lambda c: c + (hexa('#211a1c') - c) * (0.85 * st(13.0, 25.0, V[:, 1] + 5 * soroll3(V * 0.3, 8)))[:, None])(hexa(SEC) + (hexa(SEC2) - hexa(SEC)) * st(-0.02, 0.26, 0.7 * soroll3(V * (0.9, 0.12, 0.9), 4) + 0.3 * soroll3(V * (2.2, 0.3, 2.2), 6))[:, None])
    g.posa('t', S(lambda V: f(V) + (0.30 * soroll3(V * (0.8, 0.10, 0.8), 3) + 0.12 * soroll3(V * 0.9, 5)).astype(f4), f.lo - 0.5, f.hi + 0.5), SEC, w=1.2, res=0.18, rev='#2a1d1b', grup='arb', pell=vet); arrels(g, 5.4, 6, R, a0=0.5)
    branca(g, (3.6, 13.6, 0.8), (0.9, 0.7, 0.2), 14, 1.7, 1, R)
    for i, (y, a, k) in enumerate(((8.0, -0.75, 1.5), (11.0, -0.35, 1.15), (5.6, -0.15, 1.0), (13.8, -0.9, 0.9))): e = A(np.sin(a), 0, np.cos(a)); p = toca(f, A(0.4, y, 0), -e)[0]; g.posa(g.nom('k_'), comu(ovoide(p + e * 0.5, (2.5 * k, 0.95 * k, 2.2 * k)), pla(p, (0, -1, 0))), ('#c98a4e', '#b8743f')[i % 2], w=0.8, res=0.1, pell=lambda V, N, p=p, k=k: hexa('#c98a4e') + (hexa('#e6c391') - hexa('#c98a4e')) * st(1.5 * k, 2.2 * k, np.hypot(V[:, 0] - p[0], V[:, 2] - p[2]))[:, None])
    for i, (x, y, z) in enumerate(((0.5, 13.6, 4.4), (0.9, 17.0, 3.6), (-0.4, 15.4, 3.9))): g.posa(g.nom('x_'), ovoide((x, y, z), (0.3, 0.42, 0.2)), '#ff7a2e', w=0, emet=1, res=0.06, ombra=0)
    g.glow(A(0.4, 15.4, 4.6), 4.6, '#ff6a1e', 0.34); [g.raya([toca(f, (x + 0.3 * np.sin(y * 0.4), y, 0), (0, 0, -1))[0] for y in np.linspace(y0, y1, 12)], 0.34, marge=1.2) for x, y0, y1 in ((-2.6, 3.0, 9.0), (2.2, 2.0, 11.0), (-2.4, 14.0, 21.0), (3.0, 15.0, 24.0))]
    terros(g, ((9.6, 5.0, 1.0), (-8.6, 5.6, 0.9)), '#5f4a3d'); g.posa('as', gemma((9.4, 0.5, 8.0), (0.9, 0.12, 0.2), 6.4, 0.7, 4, 3), '#4a3a34', w=0.6); herba(g, ((-9.8, 0.0, 5, 5.2), (8.6, 0.6, 5, 5.4), (0.8, 7.4, 4, 3.0))); return g

def ferro_(s=3, t=0.22): return taques(FER, ROV, 1.8, t, s, 0.14)
def barra(g, a, b, r_=0.52, s=1, w=0.72): g.posa(g.nom('i_'), con(A(*a), A(*b), r_, r_), FER, w=w, brill=0.35, res=0.12, pell=ferro_(s))
def punxa(g, p, d=(0, 1, 0), k=1.0, s=2): g.posa(g.nom('i_'), placa([(-0.5, -0.3), (0.5, -0.3), (1.35, 1.5), (0, 4.6), (-1.35, 1.5)], 0.75, A(*p), base(A(*d), (0, 0.1, 1)), r=0.08, bisell=0.55).escala(k, A(*p)), FER, w=0.75, brill=0.45, res=0.11, pell=ferro_(s)); g.posa(g.nom('i_'), ovoide(A(*p), (0.95 * k, 0.55 * k, 0.95 * k), base(A(*d), (0, 0.1, 1))), FER, w=0.6, brill=0.4, res=0.1)
def carreu(g, c, h, s, T=None, k=0, molsa=0.86, res=0.16, w=1.0): a, b = ((PED, PED2), ('#7d7a88', '#514e5e'), ('#98939d', '#6a6574'))[k]; g.posa(g.nom('k_'), cares(rugos(caixa(c, h, 0.4, T), 0.09, 1.3, s), 1.8, 0.13, s + 1, bloc=True), a, w=w, res=res, pell=pedra(a, b, MOL, molsa, s + 2, m2=MOL2))

def tanca1():
    """La reixa del cementiri. Un barrot torçat: algú hi va passar de costat, i de dins cap enfora."""
    g = cosa(62, 47, gir=-10); x = -20.5; carreu(g, (x, 1.5, 0), (4.8, 1.6, 4.8), 3, k=1); [carreu(g, (x + d, y, 0), (3.5, 2.75, 3.5), 5 + i, rot((0, 1, 0), r_), i % 3, 1.3) for i, (y, d, r_) in enumerate(((5.8, 0, 2), (11.3, 0.25, -3), (16.8, -0.1, 2)))]; carreu(g, (x, 20.7, 0), (4.5, 1.1, 4.5), 9, k=2); g.posa('bo', rugos(U(torn([(0, 21.6), (2.0, 21.6), (1.4, 23.2), (0, 23.2)], (x, 0, 0)), esfera((x, 25.6, 0), 2.7), k=0.4), 0.08, 1.2, 4), PED, w=0.95, res=0.13, pell=pedra(PED, PED2, MOL, 0.72, 5, m2=MOL2))
    for y in (4.6, 16.2): barra(g, (x + 3, y, 0), (24.6, y - 0.4, 0), 0.62, int(y))
    for i in range(7):
        X = -13.6 + 5.6 * i
        if i == 3: C = corba([(X, 0.4, 0.2), (X + 0.4, 5.0, 0.4), (X + 3.0, 10.4, 1.7), (X + 0.8, 16.0, 0.5), (X + 0.2, 20.6, 0.2)], pas=8); g.posa(g.nom('i_'), tubm(C, 0.52, 9), FER, w=0.72, brill=0.35, pell=ferro_(4)); punxa(g, C[-1]); continue
        if i == 4: C = corba([(X, 0.4, 0.2), (X - 0.2, 5.0, 0.3), (X - 1.9, 10.0, 1.2), (X - 3.4, 12.4, 2.6)], pas=8); g.posa(g.nom('i_'), tubm(C, np.linspace(0.52, 0.3, len(C)), 9), FER, w=0.72, brill=0.35, pell=ferro_(5)); barra(g, (X, 16.0, 0.1), (X, 21.2, 0.1), 0.52, 3); punxa(g, (X, 21.2, 0.1)); continue
        barra(g, (X, 0.2, 0), (X, 21.4 + 0.3 * np.sin(i * 2), 0), 0.52, i); punxa(g, (X, 21.4 + 0.3 * np.sin(i * 2), 0), s=i)
    # un tros de roba enganxat al ferro
    fulla(g, 'dr', [(8.0, 11.4, 2.0), (9.6, 10.6, 3.2), (10.6, 8.2, 3.0), (12.6, 5.2, 3.8)], 2.3, '#7a4a48', (1, 0.5, 0.25), rev='#4c2c30', plec=0.3, nervi=0, w=0.8, forma=((0, 0.35), (0.25, 0.9), (0.6, 0.8), (0.85, 1.0), (0.93, 0.5), (1, 0.75)), ona=0.14)
    heura(g, 'h', [(x + 2.2, 0.4, 4.0), (x + 1.2, 5.6, 3.8), (x + 2.4, 11.0, 3.8), (x + 0.6, 15.6, 3.8)], 7, 0.9, s=6); herba(g, ((-26.8, 1.0, 4, 4.8), (-9.0, 1.2, 4, 3.8), (6.6, 1.0, 5, 4.6), (22.0, 0.8, 5, 5.2))); return g

def tanca2():
    """El mateix ferro, un tros més enllà, a terra: el que va passar per aquí no es va molestar a obrir."""
    g = cosa(62, 40, gir=-10); C = corba([(-24.4, 15.8, 0), (-14.0, 16.0, 0.2), (-3.0, 13.6, 1.2), (6.4, 6.6, 3.4), (13.6, 1.4, 5.6), (22.6, 0.6, 6.4)], pas=9); g.posa('d', tubm(C, 0.62, 9), FER, w=0.75, brill=0.35, pell=ferro_(3)); D = corba([(-24.4, 4.4, 0), (-14.6, 4.2, 0.2), (-7.4, 2.8, 1.0), (-1.4, 0.5, 2.4)], pas=8); g.posa('e', tubm(D, 0.62, 9), FER, w=0.75, brill=0.35, pell=ferro_(5))
    for i, (b, t) in enumerate((((-22.4, 0, 0), (-22.6, 21.4, 0)), ((-16.8, 0, 0), (-16.0, 21.4, 0.4)), ((-11.4, 0, 0.2), (-8.4, 20.4, 1.6)), ((-6.0, 0, 0.6), (0.8, 17.8, 3.6)), ((0.0, 0.6, 2.4), (11.4, 12.4, 8.0)))): b, t = A(*b), A(*t); barra(g, b, t, 0.52, i); punxa(g, t, t - b, s=i)
    for i, (b, t) in enumerate((((8.6, 0.9, 11.0), (24.8, 0.9, 8.0)), ((13.0, 0.6, 1.0), (27.0, 0.7, 3.2)))): b, t = A(*b), A(*t); barra(g, b, t, 0.52, 7 + i); punxa(g, t, t - b, s=i)
    terros(g, ((2.4, 8.4, 1.1), (-3.6, 6.0, 0.9), (17.0, 11.4, 0.9))); herba(g, ((-26.4, 1.0, 5, 5.2), (-13.6, 1.6, 4, 3.6), (4.0, -0.6, 4, 4.0), (27.4, 6.4, 4, 4.0))); return g

def taulo(g, a, b, amp, gruix, s, n=(0, 0, 1), c=SEC, c2=SEC2, trenc=(0, 1), claus=(), w=0.95):
    """Un tauló amb la veta, els caps estellats i els claus rovellats."""
    a, b = A(*a), A(*b); L = np.linalg.norm(b - a); B = base(b - a, n); R = np.random.default_rng(s); cap = lambda y, sg, t: [(x, y + (sg * (-R.uniform(0.2, 3.0) if k % 2 else R.uniform(-0.2, 0.4)) if t else sg * R.uniform(-0.15, 0.15))) for k, x in enumerate(np.linspace(-amp, amp, 7))]
    P = cap(0, -1, trenc[0]) + cap(L, 1, trenc[1])[::-1]; f = rugos(placa(P, gruix, a, B, r=0.12), 0.09, 1.1, s); g.posa(g.nom('p_'), f, c, w=w, res=0.13, pell=fusta_(c, c2, s, b - a))
    for i in range(5): x = R.uniform(-0.75, 0.75) * amp; y0 = R.uniform(0.04, 0.5) * L; l = R.uniform(0.18, 0.42) * L; g.raya([a + B @ A(x + 0.16 * np.sin(t * 5 + i), y0 + l * t, gruix + 0.05) for t in np.linspace(0, 1, 9)], 0.24, marge=0.9)
    for x, y in claus: reblo(g, g.nom('c_'), a + B @ A(x, y, gruix + 0.05), B[:, 2], '#8f6a55', 0.42)
    return lambda x, y, z=0.0: a + B @ A(x, y, gruix + z)

def tanca3():
    """Una tanca de fusta amb llaunes i cascavells lligats: qui hi dormia volia sentir què venia."""
    g = cosa(60, 38, gir=-8); tros(g, (-19.6, 0, 0), (-20.6, 19.4, -0.4), 1.75, 3, 1.55, w=1.05); tros(g, (1.0, 0, 0), (0.4, 17.6, 0.2), 1.7, 6, 1.5, w=1.05); tros(g, (20.6, 0, 0), (22.8, 15.6, 0.8), 1.7, 9, 1.4, w=1.05)
    taulo(g, (-24.0, 13.4, 1.9), (4.6, 12.4, 2.0), 1.55, 0.5, 4, claus=((0.5, 4.2), (-0.5, 4.8), (0.4, 24.2), (-0.6, 25.0)), trenc=(0, 1)); taulo(g, (-23.6, 6.4, 1.9), (24.8, 7.6, 2.0), 1.6, 0.5, 7, claus=((0.5, 3.8), (-0.5, 4.6), (0.3, 24.4), (-0.5, 45.2)), trenc=(1, 0), c='#84694f'); taulo(g, (2.0, 12.6, 1.4), (17.6, 1.2, 5.6), 1.5, 0.5, 11, claus=((0.2, 1.4),), trenc=(0, 1), c='#6f5a49')
    C = corba([(-20.0, 17.0, 2.0), (-14.6, 11.4, 4.2), (-8.4, 9.6, 4.6), (-2.6, 11.6, 4.0), (0.6, 15.8, 2.0)], pas=10); corda(g, 'co', C, 0.30, '#b39a6a', w=0.45)
    for i, (t, k) in enumerate(((0.24, 1.0), (0.44, 0.85), (0.62, 1.05), (0.80, 0.8))):
        p = C[int(t * (len(C) - 1))]; g.posa(g.nom('l_'), con(p, p + A(0.1, -1.7, 0.1), 0.12, 0.12), '#b39a6a', w=0.4, res=0.08); o = p + A(0.1, -1.7, 0.1)
        if i % 2: g.posa(g.nom('l_'), rugos(torn([(0, -4.4), (1.5, -4.4), (1.6, -4.0), (1.45, -0.6), (0, -0.5)], o, rot((0, 0, 1), 7 - 9 * i)).escala(k, o), 0.05, 0.8, i), FER, w=0.75, brill=0.5, res=0.1, pell=ferro_(i, 0.1))
        else: g.posa(g.nom('l_'), treu(esfera(o + A(0, -1.6 * k, 0), 1.65 * k), caixa(o + A(0, -2.6 * k, 1.0), (1.2 * k, 0.22, 1.4), 0.05), esfera(o + A(0, -2.0 * k, 1.4 * k), 0.42 * k)), OR, w=0.7, brill=0.55, res=0.09, rev=NEG)
    herba(g, ((-24.8, 1.0, 5, 5.4), (-15.4, 1.6, 4, 3.8), (4.6, 1.2, 4, 4.2), (25.6, 0.6, 5, 5.0))); pedres(g, ((-6.0, 3.4, 1.5), (-3.4, 4.2, 1.0))); return g

def sarcofag():
    """Un sarcòfag amb ploraners a la paret i la tapa correguda. Qui hi dormia ja ha tret una mà."""
    g = cosa(66, 50, gir=-18); carreu(g, (0, 1.3, 0), (19.0, 1.5, 9.2), 5, k=1); niu = lambda x: [(x - 2.9, 3.6), (x + 2.9, 3.6)] + [(x + 2.9 * np.cos(a), 8.6 + 2.6 * np.sin(a)) for a in np.linspace(0, np.pi, 11)]
    s = treu(caixa((0, 7.8, 0), (17.0, 5.4, 7.4), 0.4), caixa((0, 10.4, 0), (14.8, 6.2, 5.3), 0.3), *[placa(niu(x), 1.5, (0, 0, 7.6), r=0.1) for x in (-12.2, -4.1, 4.1, 12.2)], cares(esfera((17.0, 13.0, 7.0), 2.4), 1.0, 0.7, 4), k=0.1); g.posa('c', cares(rugos(s, 0.08, 1.2, 4), 1.8, 0.06, 7, bloc=True), PED, w=1.15, res=0.16, rev='#171a20', pell=pedra(PED, PED2, MOL, 0.9, 6, m2=MOL2)); g.posa('fo', caixa((0, 5.2, 0), (14.7, 0.4, 5.2), 0.1), '#0c0f12', w=0, pla=1)
    for i, x in enumerate((-12.2, -4.1, 4.1, 12.2)):   # quatre figures encaputxades, cadascuna amb el seu dol
        k = (1, 0.94, 1.03, 0.97)[i]; b = A(x, 3.6, 6.9); T = rot((0, 0, 1), (-6, 5, -4, 7)[i]) @ rot((1, 0, 0), 10); w = lambda *v: b + T @ (A(*v) * k); g.posa('pc%d' % i, U(con(w(0, 0.6, 0), w(0, 4.4, 0), 1.95 * k, 1.25 * k), ovoide(w(0.1, 5.9, 0.4), A(1.35, 1.55, 1.4) * k, T), k=0.7), PED3, w=0.72, res=0.11, pell=pedra(PED3, PED, s=4 + i)); g.posa('pf%d' % i, ovoide(w(0.1, 5.5, 1.35), A(0.72, 0.95, 0.5) * k, T), '#2a2733', w=0, pla=1, res=0.09); [g.raya([w(u * (1.0 + 0.5 * t), 4.0 - 3.6 * t, 1.55 + 0.55 * t) for t in np.linspace(0, 1, 6)], 0.26, marge=1.2) for u in (-0.7, 0.1, 0.8)]
    # la tapa, girada, amb una espasa gravada
    T = rot((0, 1, 0), 15) @ rot((1, 0, 0), -5); c = A(4.6, 15.0, -5.2); w = lambda x, y, z=0.0: c + T @ A(x, z, -y); g.posa('t', cares(rugos(U(caixa(c, (18.4, 1.0, 8.0), 0.35, T), caixa(c + T @ A(0, 1.2, 0), (17.0, 0.7, 6.6), 0.35, T), k=0.1), 0.08, 1.2, 9), 1.8, 0.07, 11, bloc=True), PED3, w=1.1, res=0.17, pell=pedra('#a5a0a9', '#726d7c', MOL, 1.24, 12, m2=MOL2)); BT = np.stack([T[:, 0], -T[:, 2], T[:, 1]], 1)
    g.posa('te', placa([(-13.6, 0), (-11.0, 1.05), (6.0, 1.15), (6.0, 3.6), (7.4, 3.6), (7.4, 0.8), (11.6, 0.75), (12.4, 1.4), (13.6, 0.9), (13.6, -0.9), (12.4, -1.4), (11.6, -0.75), (7.4, -0.8), (7.4, -3.6), (6.0, -3.6), (6.0, -1.15), (-11.0, -1.05)][::-1], 0.6, w(0, 0, 2.0), BT, r=0.1), PED3, w=0.7, res=0.11, pell=pedra('#b9b4ba', PED, s=3)); esquerda(g, lambda x, y, d=0: w(x, y, 2.0), [(-9.0, 6.4), (-7.4, 3.6), (-8.4, 1.4), (-6.6, -2.2), (-7.4, -6.4)], 0.5)
    # la mà
    O_ = '#d5c8aa'; h = A(-9.6, 12.2, 3.2); os(g, 'br', h + A(1.8, -4.6, -1.4), h + A(0.2, 0.2, 0.0), 0.85, O_)
    for i, (x, l, y) in enumerate(((-2.3, 0.90, 0.3), (-0.7, 1.05, 0.0), (0.9, 1.0, 0.0), (2.4, 0.82, 0.35))):   # quatre dits d'os, amb els artells marcats
        a, b, c_, d = h + A(0.45 * x, 0.9, 1.0), h + A(0.9 * x, 1.9 - y * 0.4, 3.4), h + A(1.2 * x, 1.2 - y, 4.2 + 0.6 * l), h + A(1.32 * x, -1.7 * l, 4.7 + 0.2 * l); [os(g, 'd%d%d' % (i, k), u, v, r_, O_, w=0.62, cap=1.45, res=0.08) for k, (u, v, r_) in enumerate(((a, b, 0.42), (b, c_, 0.38), (c_, d, 0.33)))]
    os(g, 'po1', h + A(-0.9, 0.5, 0.7), h + A(-3.6, 1.5, 2.6), 0.42, O_, w=0.62, res=0.08); os(g, 'po2', h + A(-3.6, 1.5, 2.6), h + A(-4.4, 0.4, 4.4), 0.36, O_, w=0.62, res=0.08); g.posa('pa', U(ovoide(h + A(0, 0.8, 0.8), (1.7, 0.7, 1.5)), k=0.1), O_, w=0.7, res=0.09)
    g.fanal((-8.0, 8.0, 0), '#6fd6d0', 0.8, 8); g.glow(A(-8.6, 11.6, 1.0), 7.0, '#6fd6d0', 0.30); herba(g, ((-21.6, 2.0, 5, 5.0), (20.6, 5.0, 5, 5.0), (3.4, 10.4, 3, 2.8))); pedres(g, ((19.0, 9.6, 1.6), (-16.2, 11.2, 1.1))); return g

def espelmes():
    """Un cercle d'espelmes gastades, amb monedes: algú va demanar alguna cosa, i no va tornar a dir si li van donar."""
    g = cosa(38, 27); R = np.random.default_rng(6); crani(g, 'k', A(0.2, 3.7, -0.8), rot((1, 0, 0), -8) @ rot((0, 1, 0), 9), 0.82, '#cbbd9d', w=0.9, ull=None)
    g.posa('cc', comu(rugos(U(torn([(0, 7.4), (3.0, 7.4), (3.2, 7.9), (2.0, 8.8), (0, 8.9)], (0.2, 0, -1.2)), con((2.4, 7.8, 0.6), (2.9, 4.8, 1.8), 0.6, 0.36), con((-1.0, 7.8, 1.4), (-1.4, 5.8, 2.9), 0.5, 0.3), k=0.4), 0.06, 0.7, 3), pla((0, 5.0, 0), (0, -1, 0))), '#cfc6b2', w=0.7, res=0.1); candela(g, (0.2, 8.4, -1.2), 3.0, 1.0)
    for i, (a, h) in enumerate(((0.35, 2.6), (1.15, 4.6), (2.0, 3.0), (2.9, 5.4), (3.8, 2.2), (4.6, 4.0), (5.5, 1.4))): candela(g, (11.0 * np.sin(a), 0, 0.6 + 8.2 * np.cos(a)), h, (1.05, 1.2, 0.95)[i % 3])
    for i, (x, z) in enumerate(((-4.6, 5.4), (-2.6, 6.8), (4.8, 5.4), (6.2, 4.0), (1.4, 7.4))): g.posa(g.nom('m_'), torn([(0, -0.26), (1.2, -0.26), (1.2, 0.26), (0, 0.26)], (x, 0.45 + 0.06 * i, z), rot((0, 0, 1), 7 * (-1) ** i)), '#caa04a', w=0.6, brill=0.6, res=0.08)
    herba(g, ((-13.6, -1.0, 4, 3.8), (13.4, 1.0, 4, 4.0))); return g

def senyal():
    """Un pal amb quatre fustes. Els noms estan ratllats, menys un, que algú ha tornat a escriure."""
    g = cosa(56, 46); tros(g, (0, 0, 0), (1.4, 32.4, -0.6), 1.6, 4, 1.35, w=1.05); sorra(g, (0, 0, 0.6), (6.0, 2.2, 4.4), 3, 0.85); pedres(g, ((-4.6, 3.6, 1.7), (0.4, 5.4, 1.9), (4.8, 3.4, 1.6)))
    def cartell(o, ang, inc, L, amp, s, c, sg):
        T = rot((0, 1, 0), ang) @ rot((0, 0, 1), inc); o = A(*o); R = np.random.default_rng(s); P = [(-4.0, -amp), (L - 3.4, -amp * 1.02), (L, 0.1), (L - 3.4, amp), (-4.0, amp * 0.96), (-3.4, 0.3)] if sg > 0 else [(4.0, amp), (-L + 3.4, amp * 1.02), (-L, 0.1), (-L + 3.4, -amp), (4.0, -amp * 0.96), (3.4, 0.3)]; g.posa(g.nom('q_'), rugos(placa(P, 0.55, o, T, r=0.14), 0.09, 1.1, s), c, w=1.0, res=0.13, pell=fusta_(c, SEC2, s, T[:, 0])); q = lambda x, y: o + T @ A(x, y, 0.62)
        for i in range(3): x0 = (-2.6 if sg > 0 else -L + 4.0) + R.uniform(0, 2); y = R.uniform(-0.8, 0.8) * amp; g.raya([q(x0 + t * (L - 2.6), y + 0.14 * np.sin(t * 6 + i)) for t in np.linspace(0, 1, 10)], 0.22, marge=0.9)
        reblo(g, g.nom('c_'), q(0.9, 0.9), T[:, 2], '#8f6a55', 0.42); reblo(g, g.nom('c_'), q(-0.9, -0.9), T[:, 2], '#8f6a55', 0.42); return q
    lletres = lambda q, x0, n, amp, w=0.42, sd=1, c=None: [(lambda R: [g.raya([q(x0 + i * 1.75 + dx * 0.9, dy * amp) for dx, dy in P], w, marge=1.0, **(dict(c=c) if c else {})) for i in range(n) for P in (((( 0, -0.5), (0.1, 0.55)), ((0, 0.5), (0.9, 0.45), (0.1, 0.0))), (((0, 0.5), (0.45, -0.5), (0.9, 0.5)),), (((0.1, -0.5), (0.0, 0.5), (0.9, -0.5), (0.85, 0.55)),), (((0.8, 0.5), (0.1, 0.45), (0.1, -0.5), (0.9, -0.45)), ((0.1, 0.0), (0.7, 0.05))))[int(R.integers(4))]])(np.random.default_rng(sd))]
    q1 = cartell((1.2, 29.0, 1.5), -14, 5, 15.0, 2.1, 3, '#8a6c50', 1); [g.raya([q1(5.2 + 1.05 * x, 0.1 + 1.05 * y) for x, y in L], 0.5, marge=1.0, c='#e2d6b8') for L in (((-1.3, -0.9), (-0.8, -0.3), (-0.62, 0.55), (-0.3, 1.0), (0.3, 1.0), (0.62, 0.55), (0.8, -0.3), (1.3, -0.9), (-1.3, -0.9)), ((-0.2, 1.05), (0.0, 1.4), (0.2, 1.05)), ((-0.28, -1.05), (0.0, -1.35), (0.28, -1.05)))]; [g.raya([q1(5.2 + s_ * (2.0 + 0.8 * k + 0.24 * np.cos(t)), 0.0 + (0.7 + 0.25 * k) * np.sin(t)) for t in np.linspace(-1.2, 1.2, 9)], 0.42, marge=1.0, c='#e2d6b8') for s_ in (1, -1) for k in (0, 1)]
    q2 = cartell((0.8, 23.6, 1.5), 16, -7, 14.0, 1.9, 5, '#75604c', -1); lletres(q2, -10.4, 5, 1.2, sd=4); [g.raya([q2(-11.0 + 9.6 * t, 0.5 * np.sin(t * 40 + k) + (k - 0.5) * 0.5) for t in np.linspace(0, 1, 40)], 0.5, marge=1.0) for k in (0, 1)]
    q3 = cartell((0.8, 18.0, 1.6), -22, -24, 13.0, 1.8, 8, '#7e6650', 1); lletres(q3, 1.2, 4, 1.1, sd=6); [g.raya([q3(0.8 + 7.4 * t, 0.5 * np.sin(t * 34 + k) + (k - 0.5) * 0.5) for t in np.linspace(0, 1, 40)], 0.5, marge=1.0) for k in (0, 1)]
    taulo(g, (-9.6, 0.9, 6.6), (-1.6, 0.8, 9.2), 1.7, 0.5, 6, n=(0, 1, 0.25), trenc=(1, 0)); herba(g, ((-7.6, 0.6, 5, 5.0), (7.4, 0.8, 5, 5.4))); return g

def llances():
    """Aquí algú es va plantar. L'escut va aguantar tres fletxes; la quarta, no."""
    g = cosa(52, 42); sorra(g, (0, 0, 0), (10.4, 2.6, 6.4), 3, 0.85); T = rot((0, 1, 0), -14) @ rot((1, 0, 0), -24) @ rot((0, 0, 1), 12); o = A(-2.0, 7.4, 2.4); q = lambda x, y, z=0.0: o + T @ A(x, y, z); disc_ = lambda r_, z0, z1: torn([(0, z0), (r_, z0), (r_, z1), (0, z1)], o, T @ rot((1, 0, 0), 90)); brec = placa([(3.2, 4.0), (9.8, 1.6), (12.0, 8.0), (7.0, 12.0), (3.4, 8.6), (4.6, 6.6)], 4, o, T, r=0.1)
    g.posa('es', comu(treu(disc_(8.8, -0.7, 0.55), brec), TERRA), '#7a3430', w=1.1, res=0.15, rev=SEC2, pell=lambda V, N: (lambda L: np.where(((L[:, 0] * L[:, 1] > 0) & (np.hypot(L[:, 0], L[:, 1]) < 7.9))[:, None], taques('#c2b38e', '#94836a', 1.6, 0.2, 4, 0.14)(V, N), taques('#7a3430', '#52232a', 1.8, 0.2, 5, 0.14)(V, N)))((V - o) @ T))
    g.posa('ev', comu(treu(aro(o, 7.8, 9.2, 0.95, T @ rot((1, 0, 0), 90)), brec), TERRA), FER, w=0.95, brill=0.45, res=0.13, pell=ferro_(5)); g.posa('eb', ovoide(q(0, 0, 0.6), (2.4, 2.4, 1.7), T), FER, w=0.95, brill=0.55, res=0.12, pell=ferro_(7, 0.3)); [reblo(g, g.nom('c_'), q(8.5 * np.cos(a), 8.5 * np.sin(a), 0.95), T[:, 2], '#b3a47c', 0.42) for a in np.radians((100, 140, 180, 220, 320, 350))]
    for i in (-4.4, 3.6): g.raya([q(i + 0.1 * np.sin(t * 9), -7.4 + 13.6 * t, 0.62) for t in np.linspace(0, 1, 12)], 0.3, marge=0.9)
    for i, (x, y, d) in enumerate(((-4.2, 3.0, (0.12, 0.42, 1)), (1.6, -4.6, (0.42, 0.34, 1)), (-3.0, -3.4, (-0.2, 0.5, 1)))):   # les fletxes
        d = A(*d); d /= np.linalg.norm(d); p = q(x, y, 0.5); l = 8.4; g.posa(g.nom('x_'), con(p, p + d * l, 0.26, 0.24), '#a88a62', w=0.55, res=0.09); X = base(d, (0, 1, 0)); [g.posa(g.nom('x_'), placa([(0, -0.4), (1.3, 0.6), (1.3, 2.6), (0, 2.2)], 0.12, p + d * (l - 2.4), base(d, X @ A(np.sin(a), 0, np.cos(a))), r=0.04), '#d8cfb8', w=0.5, res=0.08) for a in (0.4, 2.5, 4.6)]
    d = A(0.26, 1, -0.10); d /= np.linalg.norm(d); a = A(6.4, 0, -1.6); tros(g, a, a + d * 31.0, 0.66, 5, 0.6, w=0.85, c='#8d6d4c', c2='#5f4633'); punxa(g, a + d * 31.0, d, 1.35, 4)   # la llança, amb el que queda del gallardet
    p = a + d * 27.4; fulla(g, 'ga', [p, p + A(3.4, 0.4, 0.9), p + A(6.6, -1.6, 0.2), p + A(10.6, -1.8, 1.2)], 2.9, RO, (0, 1, 0.1), rev=RO2, plec=0.12, nervi=0, w=0.85, forma=((0, 0.9), (0.35, 1.0), (0.62, 0.8), (0.72, 0.95), (0.84, 0.35), (0.92, 0.5), (1, 0.08)), ona=0.10); [g.posa(g.nom('n_'), torn([(0, -0.35), (1.0, -0.35), (1.0, 0.35), (0, 0.35)], a + d * t, base(d)), '#b0925c', w=0.55, res=0.09) for t in (25.2, 26.2, 29.4)]
    d = A(-0.55, 1, 0.05); d /= np.linalg.norm(d); a = A(-6.4, 0, -3.0); tros(g, a, a + d * 14.6, 0.62, 8, 0.6, w=0.85, c='#8d6d4c', c2='#5f4633'); e = a + d * 14.6; [g.posa(g.nom('n_'), con(e - d * 0.6, e + d * R_ + base(d) @ A(x, 0, 0), 0.3, 0.04), '#a88560', w=0.5, res=0.08) for x, R_ in ((-0.35, 1.7), (0.1, 2.5), (0.4, 1.3))]
    herba(g, ((-12.4, 1.6, 5, 5.0), (11.6, 0.6, 5, 5.2), (4.4, 6.6, 3, 2.8))); terros(g, ((8.8, 5.4, 1.0), (-9.6, 5.4, 0.9))); return g

def pante():
    """El panteó d'una família que ja no té ningú. La porta és forçada, i de dins cap enfora."""
    g = cosa(104, 88, gir=-20, cap=22); [carreu(g, (0, y, z), (w_, 1.25, d), 3 + i, k=i % 2, res=0.22, w=1.05) for i, (y, z, w_, d) in enumerate(((1.2, 6.0, 25.0, 22.0), (3.6, 4.0, 22.6, 19.0), (6.0, 2.0, 20.6, 16.4)))]
    porta = [(-5.4, 6), (5.4, 6), (5.4, 21.0)] + [(5.4 * np.cos(a), 21.0 + 5.4 * np.sin(a)) for a in np.linspace(0, np.pi, 13)] + [(-5.4, 21.0)]; pell = pedra(PED, PED2, MOL, 1.2, 5, m2=MOL2); bl = lambda V, N: pell(V, N)
    cos = treu(caixa((0, 21.4, -1.0), (17.4, 14.4, 12.0), 0.3), placa(porta, 7, (0, 0, 12), r=0.1)); g.posa('c', cares(rugos(cos, 0.10, 1.4, 3), 2.0, 0.03, 4, bloc=True), PED, w=1.15, res=0.24, rev='#0e0c12', pell=bl); g.posa('fo', placa(porta, 0.4, (0, 0, 7.4), r=0.1), '#0b0a0f', w=0, pla=1)
    for y in (11.6, 16.8, 22.0, 27.2, 32.4): [g.raya([A(x, y + 0.12 * np.sin(x * 2), 11.06) for x in np.linspace(a, b, 12)], 0.34, marge=0.9) for a, b in ((-17.2, -6.2), (6.2, 17.2))]; g.raya([A(17.46, y + 0.12 * np.sin(z * 2), z) for z in np.linspace(-12, 11, 12)], 0.34, marge=0.9)
    for i, (x, y) in enumerate(((-9.6, 6.4), (-9.0, 11.8), (-8.2, 17.0), (-9.4, 22.2), (-10.0, 27.4), (9.4, 6.4), (8.4, 11.8), (9.6, 17.0), (8.6, 22.2), (9.8, 27.4))): g.raya([A(x, y + 0.2 + 4.8 * t, 11.06) for t in np.linspace(0, 1, 6)], 0.32, marge=0.9)
    dov = lambda a0, a1, r0, r1: [(r_ * np.cos(a), 21.0 + r_ * np.sin(a)) for r_, L in ((r0, np.linspace(a0, a1, 6)), (r1, np.linspace(a1, a0, 6))) for a in L]
    for i in range(7): a = np.pi * i / 7; g.posa(g.nom('v_'), cares(rugos(placa(dov(a + 0.02, a + np.pi / 7 - 0.02, 5.5, 8.4 + (0.9 if i == 3 else 0)), 1.0 + (0.4 if i == 3 else 0), (0, 0, 11.6), r=0.2), 0.08, 1.2, i), 1.8, 0.06, 5 + i), PED3, w=0.8, res=0.15, pell=pedra('#a5a0a9', '#726d7c', s=3 + i))
    for sx in (-1, 1): [carreu(g, (6.9 * sx, 9.0 + 4.0 * k, 11.6), (1.5, 1.9, 1.0), 20 + k + sx, k=2, w=0.8, res=0.14) for k in range(3)]
    acan = lambda a, r_, y: 1 - 0.07 * (0.5 + 0.5 * np.cos(10 * a)) ** 0.7
    for sx, y1 in ((-1, 33.6), (1, 33.6)): X = 14.4 * sx; carreu(g, (X, 8.0, 17.0), (3.5, 0.9, 3.5), 31 + sx, k=2, w=0.9); g.posa(g.nom('u_'), rugos(torn([(0, 8.8), (3.0, 8.8), (3.1, 9.7), (2.4, 10.6), (2.3, 11.0), (2.0, y1 - 3.0), (2.4, y1 - 2.6), (3.2, y1 - 0.8), (0, y1 - 0.8)], (X, 0, 17.0), ang=acan), 0.06, 1.2, 5 + sx), PED3, w=1.0, res=0.17, pell=pedra('#a5a0a9', '#6f6a79', s=6 + sx)); carreu(g, (X, y1, 17.0), (3.6, 0.9, 3.6), 35 + sx, k=2, w=0.9)
    clivella(g, torn([(0, 9), (2.2, 9), (2.1, 32), (0, 32)], (14.4, 0, 17.0)), [(13.0, 29.0), (14.6, 27.0), (13.6, 24.6), (15.0, 22.0), (14.0, 19.6)], 0.5)
    g.posa('ar', cares(rugos(caixa((0, 36.8, 4.4), (20.4, 2.2, 17.0), 0.35), 0.1, 1.4, 7), 2.0, 0.05, 8, bloc=True), PED, w=1.1, res=0.22, pell=pedra(PED, PED2, MOL, 0.9, 9, m2=MOL2)); g.raya([A(x, 36.0 + 0.1 * np.sin(x * 2), 21.5) for x in np.linspace(-20.2, 20.2, 30)], 0.32, marge=0.9)
    fr = placa([(-22.0, 39.0), (22.0, 39.0), (0.0, 52.4)], 17.6, (0, 0, 4.4), r=0.3); g.posa('fr', cares(rugos(treu(fr, placa([(-15.6, 40.8), (15.6, 40.8), (0.0, 50.0)], 2.0, (0, 0, 22.6), r=0.1), cares(esfera((22.0, 40.0, 21.0), 4.4), 1.4, 0.7, 5)), 0.1, 1.4, 9), 2.0, 0.03, 10, bloc=True), PED, w=1.15, res=0.24, pell=pedra(PED, PED2, MOL, 0.93, 10, m2=MOL2)); [g.raya([A(s_ * (22.0 - 22 * t), 39.4 + 13.4 * t, z) for t in np.linspace(0.02, 0.98, 14)], 0.3, marge=0.8) for z in (14.0, 5.6, -3.0) for s_ in (1,)]
    crani(g, 'k', A(0, 44.2, 21.4), rot((1, 0, 0), 4), 0.62, '#b9b3b6', w=0.85, ull=None, fons='#1c1a24', pell=pedra('#bdb7ba', '#847f8c', s=5), rug=0.1); [g.posa('al%d%d' % (s_, i), placa([(0, 0), (5.6 - 1.2 * i, 1.0), (7.8 - 1.5 * i, -0.4), (5.0 - 1.0 * i, -1.4), (0, -1.4)] if s_ > 0 else [(0, 0), (0, -1.4), (-5.0 + 1.0 * i, -1.4), (-7.8 + 1.5 * i, -0.4), (-5.6 + 1.2 * i, 1.0)], 0.5, (2.6 * s_, 44.4 - 1.5 * i, 21.0 + 0.2 * i), rot((0, 0, 1), 10 * s_), r=0.1), '#a5a0a9', w=0.65, res=0.11, pell=pedra('#a5a0a9', '#726d7c', s=3)) for s_ in (-1, 1) for i in range(3)]
    b = A(0, 52.0, 18.0); g.posa('cr', cares(rugos(U(caixa(b + A(0, 4.4, 0), (0.95, 5.0, 0.95), 0.2, rot((0, 0, 1), 7)), caixa(b + A(-0.2, 6.0, 0), (3.2, 0.95, 0.9), 0.2, rot((0, 0, 1), 7))), 0.07, 1.0, 3), 1.2, 0.08, 4, bloc=True), PED3, w=0.95, res=0.13, pell=pedra('#a5a0a9', '#726d7c', s=3))
    # la porta de ferro: una fulla tancada, l'altra esbotzada cap enfora
    def fulla_p(o, T, sg):
        w = lambda x, y, z=0.0: o + T @ A(x, y, z); [g.posa(g.nom('i_'), con(w(sg * x, 0.3), w(sg * x, y1), 0.36, 0.36), FER, w=0.62, brill=0.35, res=0.11, pell=ferro_(3)) for x, y1 in ((0.4, 15.0), (1.7, 17.4), (3.0, 19.0), (4.4, 19.9))]; [g.posa(g.nom('i_'), con(w(sg * 0.2, y), w(sg * 5.0, y), 0.46, 0.46), FER, w=0.62, brill=0.35, res=0.11, pell=ferro_(4)) for y in (1.4, 8.6, 14.8)]; g.posa(g.nom('i_'), treu(torn([(0, -0.4), (1.7, -0.4), (1.7, 0.4), (0, 0.4)], w(sg * 2.6, 11.6, 0.1), T @ rot((1, 0, 0), 90)), torn([(0, -1), (0.95, -1), (0.95, 1), (0, 1)], w(sg * 2.6, 11.6, 0.1), T @ rot((1, 0, 0), 90))), FER, w=0.6, brill=0.4, res=0.1, pell=ferro_(5))
    fulla_p(A(-5.2, 7.2, 10.2), rot((0, 1, 0), 0), 1); fulla_p(A(5.4, 7.0, 12.6), rot((0, 1, 0), -68) @ rot((0, 0, 1), 7), -1)
    heura(g, 'h', [(-18.0, 7.4, 12.4), (-18.4, 14.0, 11.6), (-16.4, 21.0, 11.6), (-17.8, 28.0, 11.8), (-15.8, 33.6, 13.0), (-17.6, 38.6, 21.6), (-14.6, 40.6, 22.4)], 13, 1.05, s=7); heura(g, 'j', [(17.8, 7.4, 9.0), (18.0, 13.0, 6.0), (17.9, 18.0, 8.4), (18.0, 22.0, 5.0)], 7, 1.15, s=8)
    pedres(g, ((23.0, 24.0, 2.2), (18.4, 26.8, 1.5), (-24.0, 20.0, 1.6))); herba(g, ((-27.6, 12.0, 6, 6.0), (27.0, 6.0, 6, 6.4), (-14.0, 28.4, 5, 4.0), (10.6, 28.8, 4, 3.4))); return g

def arc_():
    """El finestral que queda d'una capella. El vidre que no va caure encara agafa la mica de llum que hi ha."""
    g = cosa(92, 79, gir=-14, cap=20); R = np.random.default_rng(8); zc = 0.0
    # pilars de carreus; el dret s'ha quedat a mig fer caure
    for sx, n in ((-1, 7), (1, 5)):
        y = 0.0
        for k in range(n): h = (3.2, 2.5)[k % 2]; w_ = 5.2 if k < 1 else 3.9 + 0.5 * (k % 2); carreu(g, (15.6 * sx + R.uniform(-0.25, 0.25), y + h, zc), (w_, h - 0.05, 4.6 if k < 1 else 3.7), 11 + k + 9 * (sx > 0), rot((0, 1, 0), R.uniform(-3, 3)), int(R.integers(3)), 1.0 if k else 0.8, 0.18, 1.0); y += 2 * h
    # volta apuntada: dos arcs de cercle que es troben a dalt
    y0, c0 = 40.4, 4.0; seg = lambda sx, a0, a1, r0, r1: [(sx * (r_ * np.cos(a) - c0), y0 + r_ * np.sin(a)) for r_, L in ((r0, np.linspace(a0, a1, 6)), (r1, np.linspace(a1, a0, 6))) for a in L]; fi = np.arccos(c0 / 19.6)
    for k in range(5): e = R.uniform(-0.3, 0.3); g.posa(g.nom('d_'), cares(rugos(placa(seg(-1, fi * k / 6 + 0.012, fi * (k + 1) / 6 - 0.012, 15.4 + e, 23.2 + e), 3.4 + R.uniform(-0.2, 0.3), (0, 0, zc), r=0.35), 0.11, 1.3, k + 3), 2.0, 0.10, 5 + k), (PED, '#98939d', '#7d7a88')[k % 3], w=1.05, res=0.19, pell=pedra(*((PED, PED2), ('#98939d', '#6a6574'), ('#7d7a88', '#514e5e'))[k % 3], MOL, 0.72, 4 + k, m2=MOL2))
    # ampit i traceria
    carreu(g, (0, 8.6, zc), (12.4, 1.4, 4.4), 41, k=2, w=1.0, res=0.18); [carreu(g, (x, 3.6, zc), (5.9, 3.5, 3.5), 43 + i, k=i, molsa=1.2, res=0.18) for i, x in enumerate((-6.1, 6.0))]
    tr = lambda P, r_=0.95, w=0.85: g.posa(g.nom('t_'), rugos(tub(P, r_, k=0.2), 0.07, 1.0, len(g.P)), PED3, w=w, res=0.13, pell=pedra('#a5a0a9', '#726d7c', s=5)); tr([(-3.9, 9.6, 0), (-3.9, 37.0, 0)]); tr([(4.2, 9.6, 0), (4.4, 24.0, 0.2)]); tr([(-11.6, 35.0, 0), (-10.4, 39.6, 0), (-7.7, 43.6, 0), (-5.0, 39.6, 0), (-3.9, 35.0, 0)]); tr([(-3.9, 35.0, 0), (-2.7, 39.6, 0), (-0.6, 43.4, 0)]); g.posa('ro', aro((-2.0, 48.4, 0), 3.3, 4.7, 0.8, rot((1, 0, 0), 90)), PED3, w=0.85, res=0.14, pell=pedra('#a5a0a9', '#726d7c', s=6))
    # els vidres que queden
    col_ = ('#3f7f8c', '#8c3a44', '#b98a3c', '#46618f', '#5a7a4c'); V_ = [[(-11.6, 10), (-8.0, 10), (-7.0, 14.4), (-11.6, 16.0)], [(-8.0, 10), (-4.6, 10), (-4.6, 13.0), (-7.0, 14.4)], [(-11.6, 16.0), (-7.0, 14.4), (-6.4, 20.0), (-11.6, 21.6)], [(-7.0, 14.4), (-4.6, 13.0), (-4.6, 18.6), (-6.4, 20.0)], [(-11.6, 21.6), (-6.4, 20.0), (-8.4, 25.4), (-11.6, 24.4)], [(-11.4, 31.8), (-8.8, 34.0), (-10.6, 39.2), (-11.4, 35.8)], [(-8.8, 34.0), (-4.7, 31.8), (-5.2, 37.6), (-7.7, 42.2), (-10.6, 39.2)], [(-3.0, 10), (0.6, 10), (-0.6, 14.0), (-3.0, 15.6)], [(0.6, 10), (3.4, 10), (3.4, 12.6)], [(5.2, 10), (9.8, 10), (8.0, 12.4), (5.2, 16.0)], [(-4.4, 46.4), (-2.0, 45.2), (-0.2, 47.0), (-1.8, 48.8)], [(-4.4, 46.4), (-1.8, 48.8), (-3.4, 51.4), (-5.2, 49.0)]]
    for i, P in enumerate(V_): c = np.mean(P, 0); q = np.array(P); q = c + (q - c) * 0.95; c_ = col_[(i * 2 + i // 3) % 5]; g.posa(g.nom('v_'), placa(q, 0.16, (0, 0, -0.2), r=0.05), c_, w=0.5, brill=0.6, emet=0.22, res=0.12, ombra=0)
    g.glow(A(-8.0, 17.0, 1), 9, '#7fc6d6', 0.16); g.glow(A(-7.6, 38.0, 1), 7, '#d6b27f', 0.14)
    # el que va caure
    for i, (x, z, a, b) in enumerate(((21.0, 9.0, 24, 70), (10.4, 13.6, -14, 52))): T = rot((0, 1, 0), a) @ rot((1, 0, 0), -78 + 20 * i) @ rot((0, 0, 1), b); P = [(r_ * np.cos(t), r_ * np.sin(t) - 23) for r_, L in ((20.0, np.linspace(1.42, 1.72, 6)), (27.0, np.linspace(1.72, 1.42, 6))) for t in L]; g.posa(g.nom('d_'), comu(cares(rugos(placa(P, 3.3, (x, 2.6, z), T, r=0.35), 0.11, 1.3, 30 + i), 2.0, 0.12, 31 + i), TERRA), PED, w=1.0, res=0.18, pell=pedra(PED, PED2, MOL, 0.8, 32 + i, m2=MOL2))
    for i, (x, z) in enumerate(((-6.0, 7.4), (-2.0, 9.6), (3.6, 8.0))): g.posa(g.nom('v_'), placa([(-1.2, -0.8), (1.3, -0.5), (0.4, 1.2)], 0.14, (x, 0.3, z), rot((0, 1, 0), 40 * i) @ rot((1, 0, 0), -80), r=0.04), col_[i], w=0.5, brill=0.6, emet=0.2, res=0.08)
    heura(g, 'h', [(-19.4, 0.4, 4.6), (-18.6, 8.0, 4.2), (-17.0, 16.0, 4.2), (-18.8, 24.0, 4.2), (-17.0, 32.0, 4.0), (-18.4, 40.0, 3.8), (-15.6, 47.0, 3.8)], 15, 1.2, s=4); pedres(g, ((25.4, 3.0, 2.2), (-22.6, 6.0, 1.8), (14.4, 19.6, 1.4))); herba(g, ((-24.0, 1.0, 6, 6.0), (23.0, -2.0, 6, 6.0), (-10.6, 6.8, 4, 3.6), (4.6, 5.8, 4, 3.4))); return g

def pou():
    """El pou del cementiri. La galleda és a dalt, seca; i la corda, tibant: a baix n'hi ha una altra que estira."""
    g = cosa(70, 56, gir=-14); R = np.random.default_rng(3); tau = 2 * np.pi
    for f, n in enumerate((11, 11, 11)):
        for i in range(n): a = tau * (i + 0.5 * (f % 2)) / n; c = A(11.0 * np.sin(a), 2.1 + 4.0 * f, 11.0 * np.cos(a)); T = rot((0, 1, 0), np.degrees(a) + R.uniform(-3, 3)); (f == 2 and i == 1) or carreu(g, c + A(*R.uniform(-0.2, 0.2, 3)), (3.0, 1.95, 2.1), 5 + i + 11 * f, T, int(R.integers(3)), 0.98 if f < 2 else 0.8, 0.17, 0.92)
    g.posa('ne', torn([(0, 8.4), (9.4, 8.4), (9.4, 9.8), (0, 9.8)]), '#07080b', w=0, pla=1); g.posa('ai', torn([(0, 8.8), (5.4, 8.8), (5.4, 10.2), (0, 10.2)]), '#13202a', w=0, pla=1); g.glow(A(0, 10.4, 0), 6, '#5fb0c4', 0.20)
    for sx in (-1, 1): tros(g, (12.2 * sx, 0, 0), (12.0 * sx, 33.0, 0), 1.5, 4 + sx, 1.35, w=1.0); tros(g, (12.0 * sx, 25.0, 0), (7.4 * sx, 31.2, 0), 0.8, 7 + sx, w=0.75)
    e = 24.6; tros(g, (-15.0, e, 0), (15.4, e, 0), 1.25, 9, w=0.95); X = 16.0; g.posa('ma', tub([(15.4, e, 0), (17.2, e, 0), (17.2, e - 4.4, 1.6), (20.6, e - 4.4, 1.6)], 0.6, k=0.2), FER, w=0.75, brill=0.4, res=0.12, pell=ferro_(4)); corda(g, 'c1', np.array([(-3.4 + 0.22 * t, e + 1.7 * np.cos(t * 1.9), 1.7 * np.sin(t * 1.9)) for t in np.linspace(0, 22, 200)]), 0.42, '#a88f62', w=0.45); corda(g, 'c2', np.array([(0.8, e, 1.6), (0.9, 17.0, 1.2), (0.8, 10.0, 0.9)]), 0.42, '#a88f62', w=0.5)
    # la teuladeta: taulons, i dos que falten
    for sx in (-1, 1):
        for i in range(7):
            z = -9.0 + 3.0 * i
            if (sx, i) in ((-1, 4), (1, 1)): continue
            a, b = A(0.4 * sx, 39.6 + R.uniform(-0.2, 0.2), z), A((16.0 + R.uniform(-1.0, 0.8)) * sx, 30.0, z); taulo(g, b, a, 1.42, 0.38, 20 + i + 9 * sx, n=(0.62 * sx, 1, 0), trenc=(1, 0), c=('#75604c', '#6b5644', '#80684f')[i % 3], w=0.8, claus=((0.0, 1.6),))
    tros(g, (0, 40.4, -11.0), (0, 40.4, 11.6), 1.1, 15, w=0.9)
    # la galleda, a la vora
    T = rot((0, 0, 1), -5) @ rot((1, 0, 0), 4); o = A(-7.6, 14.2, 8.4); w = lambda *v: o + T @ A(*v); g.posa('ga', treu(torn([(0, 0), (2.5, 0), (3.4, 6.0), (0, 6.0)], o, T), torn([(0, 0.7), (2.1, 0.7), (3.0, 6.4), (0, 6.4)], o, T)), '#7d6148', w=0.95, res=0.13, rev='#2a1f1a', pell=fusta_('#80644a', SEC2, 4)); [g.posa(g.nom('i_'), aro(w(0, y, 0), r_ - 0.2, r_ + 0.28, 0.42, T), FER, w=0.6, brill=0.4, res=0.1, pell=ferro_(3)) for y, r_ in ((1.2, 2.7), (4.7, 3.2))]; g.posa('gn', tubm(corba([w(-3.4, 5.6, 0), w(-3.0, 8.6, 1.6), w(0, 10.0, 2.4), w(3.0, 8.6, 1.6), w(3.4, 5.6, 0)], pas=7), 0.28, 7), FER, w=0.55, brill=0.4)
    for i in range(7): a = tau * i / 7; g.raya([w(2.75 * np.sin(a) * (1 + 0.05 * t), 0.2 + 5.6 * t, 2.75 * np.cos(a) * (1 + 0.05 * t) + 0.35 * t) for t in np.linspace(0, 1, 5)], 0.22, marge=0.7)
    heura(g, 'h', [(-12.6, 0.4, 6.4), (-12.0, 4.6, 7.0), (-9.6, 8.6, 9.6), (-11.8, 12.4, 6.8)], 7, 1.1, s=5); pedres(g, ((6.8, 14.6, 2.0), (10.8, 13.0, 1.3), (-15.6, 8.6, 1.5))); herba(g, ((-17.8, 2.0, 6, 5.6), (17.6, 1.0, 6, 5.8), (0.6, 14.8, 4, 3.2))); return g

def roda_(g, o, T, r_=9.0, n=8, falten=()):
    """Una roda de carro. o: eix; T: el seu pla (la z és l'eix)."""
    w = lambda x, y, z=0.0: o + T @ A(x, y, z); tall = [placa([(0, 0), (r_ * 1.5 * np.cos(a0), r_ * 1.5 * np.sin(a0)), (r_ * 1.5 * np.cos(a1), r_ * 1.5 * np.sin(a1))], 3, o, T, r=0.1) for a0, a1 in falten]; f = aro(o, r_ - 1.5, r_, 0.95, T @ rot((1, 0, 0), 90)); f = treu(f, *tall) if tall else f; g.posa(g.nom('o_'), rugos(comu(f, TERRA), 0.07, 1.0, 3), '#6f5846', w=1.0, res=0.14, pell=fusta_('#6f5846', SEC2, 5, T[:, 0])); fe_ = aro(o, r_ - 0.1, r_ + 0.42, 1.05, T @ rot((1, 0, 0), 90)); g.posa(g.nom('o_'), comu(treu(fe_, *tall) if tall else fe_, TERRA), FER, w=0.75, brill=0.35, res=0.13, pell=ferro_(6))
    for i in range(n):
        a = 2 * np.pi * (i + 0.3) / n; tr = any(a0 < a < a1 for a0, a1 in falten); g.posa(g.nom('o_'), comu(con(w(1.2 * np.cos(a), 1.2 * np.sin(a)), w((r_ - 1.0) * np.cos(a) * (0.55 if tr else 1), (r_ - 1.0) * np.sin(a) * (0.55 if tr else 1)), 0.68, 0.52), TERRA), '#7d6450', w=0.72, res=0.12, pell=fusta_('#7d6450', SEC2, i, T @ A(np.cos(a), np.sin(a), 0)))
    g.posa(g.nom('o_'), torn([(0, -1.6), (1.9, -1.6), (2.0, 0.8), (1.3, 1.9), (0, 2.0)], o, T @ rot((1, 0, 0), 90)), '#6f5846', w=0.85, res=0.12, pell=fusta_('#6f5846', SEC2, 9)); g.posa(g.nom('o_'), aro(o + T @ A(0, 0, 0.6), 1.7, 2.25, 0.45, T @ rot((1, 0, 0), 90)), FER, w=0.6, brill=0.4, res=0.1, pell=ferro_(3))

def carro():
    """El carro que portava els morts. Se li va trencar una roda, i el cavall no es va esperar."""
    g = cosa(92, 62, gir=-16); T = rot((0, 0, 1), -11) @ rot((1, 0, 0), 2); o = A(0, 11.6, 0); w = lambda x, y, z=0.0: o + T @ A(x, y, z)
    for i, z in enumerate((-7.6, 7.6)): taulo(g, w(-22.0, 0, z), w(20.0, 0, z), 1.3, 0.9, 3 + i, n=T[:, 2], trenc=(0, 1), c='#6a5443')   # llargueres
    [taulo(g, w(-19.0 + 5.4 * i, 1.5, -9.0), w(-19.0 + 5.4 * i, 1.5, 9.0), 2.55, 0.4, 7 + i, n=T[:, 1], trenc=(0, 0), c=('#78614d', '#6d5745')[i % 2], w=0.8) for i in range(8)]
    for i, x in enumerate((-18.6, -6.0, 6.6, 18.2)): tros(g, w(x, 0.6, 9.2), w(x, 8.4 + (i == 2) * -3.0, 9.8), 0.75, 20 + i, w=0.8)
    taulo(g, w(-21.0, 4.2, 10.6), w(20.0, 4.2, 10.6), 1.25, 0.4, 25, n=T[:, 2], trenc=(1, 1), claus=((0, 2.4), (0, 15.0), (0, 27.6), (0, 39.2)), c='#7f6751'); taulo(g, w(-20.6, 7.4, 10.6), w(3.0, 7.4, 10.6), 1.15, 0.4, 27, n=T[:, 2], trenc=(1, 1), claus=((0, 2.0), (0, 14.6)), c='#75604c')
    # els taüts: un de bo i un de pobre
    def taut_(c, Q, k, c1, creu):
        P = np.array([(-3.6, 11.6), (3.6, 11.6), (6.0, 5.6), (4.0, -12.0), (-4.0, -12.0), (-6.0, 5.6)]) * k; q = lambda x, y, z=0.0: c + Q @ (A(x, y, z) * k); g.posa(g.nom('t_'), rugos(placa(P, 2.6 * k, c, Q, r=0.15), 0.07, 1.2, 4), c1, w=1.0, res=0.16, pell=fusta_(c1, '#33241e', 5, Q[:, 1])); g.posa(g.nom('t_'), rugos(placa(P * 1.06, 0.55 * k, c + Q @ A(0, 0, 3.0 * k), Q, r=0.12), 0.06, 1.1, 6), c1, w=0.95, res=0.15, pell=fusta_(c1, '#33241e', 7, Q[:, 1]))
        if creu: [g.posa(g.nom('t_'), caixa(q(0, y, 3.75), A(a, b, 0.25) * k, 0.1, Q), '#a98a4e', w=0.65, brill=0.4, res=0.11) for y, a, b in ((1.6, 0.6, 5.2), (3.4, 2.6, 0.6))]
        else: [g.posa(g.nom('t_'), caixa(q(0, y, 3.7), A(a, 0.6, 0.2) * k, 0.1, Q), FER, w=0.6, brill=0.3, res=0.11, pell=ferro_(4)) for y, a in ((6.4, 5.6), (-7.6, 4.4))]
        [reblo(g, g.nom('c_'), q(x, y, 3.6), Q[:, 2], '#8f8a86', 0.36) for x, y in ((-4.6, 5.4), (4.6, 5.4), (-3.2, -10.6), (3.2, -10.6), (0, 10.4))]
    Q0 = T @ np.stack([A(0, 0, 1), A(1, 0, 0), A(0, 1, 0)], 1); taut_(w(-4.4, 4.7, -1.6), Q0 @ rot((0, 0, 1), 3), 1.24, '#5e4336', True); taut_(w(1.4, 11.6, -0.4), Q0 @ rot((0, 0, 1), -11) @ rot((1, 0, 0), 2), 1.02, '#7d634c', False)
    corda(g, 'c1', np.array([w(-7.8, 3.4, 10.9), w(-7.4, 10.0, 7.4), w(-7.2, 15.4, 3.4), w(-7.2, 16.0, -3.6), w(-7.6, 9.0, -8.4)]), 0.42, '#a88f62', w=0.5)
    # rodes: la de davant sencera; l'altra, partida i a terra
    roda_(g, A(-12.4, 9.6, 12.8), rot((0, 1, 0), 3), 9.2); roda_(g, A(16.6, 1.6, 17.0), rot((0, 1, 0), 20) @ rot((1, 0, 0), -74), 8.6, falten=((0.5, 1.7),)); tros(g, (-12.4, 9.6, -10), (-12.4, 9.6, 12.4), 0.9, 33, w=0.75); tros(g, w(11.0, -1.0, 7.0), w(11.4, -1.4, 12.6), 0.95, 34, 0.7, w=0.8)
    taulo(g, w(-21.0, -0.4, 5.6), A(-42.0, 1.4, 9.0), 0.95, 0.75, 36, n=(0.2, 1, 0.3), trenc=(0, 0), c='#6a5443'); taulo(g, w(-21.0, -0.4, -5.6), A(-41.0, 5.6, -4.6), 0.95, 0.75, 37, n=(0.2, 1, 0.3), trenc=(0, 1), c='#6a5443'); cadena(g, 'cd', corba([A(-40.0, 2.2, 9.0), A(-41.6, 0.6, 12.0), A(-37.0, 0.5, 14.0), A(-32.6, 0.5, 12.6)], pas=8), FER, 1.3, w=0.45)
    # el fanal del darrere, apagat
    llanterna(g, 'l', w(20.4, 3.0, 11.4) + A(0, -4.4, 0.4), rot((0, 0, 1), -4) @ rot((0, 1, 0), 20), 0.82, FER, ('#3a2f2a', '#241d1c', '#17131a'), 0.01, w=0.75)
    herba(g, ((-24.6, 12.0, 5, 4.8), (4.0, 14.6, 4, 3.6), (27.0, 6.0, 5, 5.0))); pedres(g, ((4.6, 18.0, 1.6), (27.4, 12.4, 1.4))); return g

def gabia_():
    """La gàbia dels lladres de tombes. L'últim hi és encara; el corb ja no hi té feina."""
    g = cosa(88, 80, gir=-12, cap=18); sorra(g, (-8.0, 0, 0), (9.0, 2.6, 6.4), 4, 0.9); tros(g, (-8.0, 0, 0), (-7.2, 53.0, -0.6), 2.1, 3, 1.7, w=1.1); tros(g, (-11.6, 47.2, -0.4), (13.4, 48.6, 0.2), 1.6, 5, 1.3, w=1.05); tros(g, (-7.4, 34.0, 0.4), (3.6, 47.2, 0.4), 1.15, 7, w=0.9); [corda(g, 'l%d' % i, np.array([(-7.4 + 2.5 * np.sin(t), 47.4 + d * np.sin(t) * 2.0 + 0.2 * t - 0.8, -0.2 + 2.6 * np.cos(t)) for t in np.linspace(0, 6.28 * 2.6, 80)]), 0.42, '#a88f62', w=0.45) for i, d in enumerate((1, -1))]
    o = A(9.6, 0, 0.6); cadena(g, 'cd', np.array([(9.4, 47.6, 0.6), (9.6, 41.0, 0.6)]), FER, 1.9, w=0.6); T = rot((0, 0, 1), -5) @ rot((0, 1, 0), 12); c = A(9.8, 40.6, 0.6); w = lambda x, y, z=0.0: c + T @ A(x, y, z); per = [(0.9, -0.6), (4.6, -3.0), (6.2, -8.0), (6.2, -20.6), (5.2, -24.0)]; g.posa('an', aro(w(0, 0.9, 0), 0.8, 1.5, 0.4, T @ rot((1, 0, 0), 90)), FER, w=0.7, brill=0.4, res=0.1)
    for i in range(10): a = 2 * np.pi * (i + 0.5) / 10; g.posa(g.nom('i_'), tubm(corba([w(r_ * np.sin(a), y, r_ * np.cos(a)) for r_, y in per], pas=6), 0.44, 8), FER, w=0.66, brill=0.35, pell=ferro_(i))
    [g.posa(g.nom('i_'), aro(w(0, y, 0), r_ - 0.35, r_ + 0.5, 0.55, T), FER, w=0.75, brill=0.4, res=0.12, pell=ferro_(int(-y))) for y, r_ in ((-8.0, 6.1), (-15.6, 6.2), (-23.4, 5.4))]; g.posa('te', torn([(0, 0.6), (1.6, 0.4), (3.0, -1.4), (0, -1.0)], c, T), FER, w=0.8, brill=0.4, res=0.12, pell=ferro_(3)); g.posa('ba', torn([(0, -24.4), (5.6, -24.4), (5.6, -23.6), (0, -23.6)], c, T), FER, w=0.8, brill=0.3, res=0.14, pell=ferro_(5))
    # el que en queda: assegut, amb el cap caigut i un braç fora
    O_ = '#cbbd9d'; crani(g, 'k', w(-0.8, -9.8, 1.6), T @ rot((0, 0, 1), 20) @ rot((1, 0, 0), 24), 0.72, O_, w=0.8, ull=None, barra=True); g.posa('es', tubm(corba([w(-0.6, -12.6, -0.4), w(0.4, -16.4, -1.4), w(0.2, -21.0, -0.8)], pas=7), 0.7, 8), O_, w=0.7); [g.posa(g.nom('n_'), tubm(corba([w(0.2, -14.0 - 1.35 * k, -1.2), w(2.7 * s_, -14.2 - 1.35 * k, 0.4), w(2.1 * s_, -15.0 - 1.35 * k, 2.6), w(0.5 * s_, -14.9 - 1.35 * k, 3.0)], pas=6), 0.34, 7), O_, w=0.5) for k in range(4) for s_ in (-1, 1)]
    g.posa('pe', ovoide(w(0.1, -21.6, -0.2), (2.9, 1.4, 2.0), T), O_, w=0.75, res=0.12, pell=taques(O_, '#a4917a', 2.0, 0.2, 3, 0.1)); os(g, 'c1', w(-1.6, -21.6, 0.8), w(-4.4, -17.6, 3.6), 0.62, O_); os(g, 'c2', w(-4.4, -17.6, 3.6), w(-3.2, -23.0, 4.0), 0.52, O_); os(g, 'c3', w(1.6, -21.6, 0.8), w(3.6, -18.6, 4.0), 0.62, O_); os(g, 'c4', w(3.6, -18.6, 4.0), w(4.4, -23.0, 3.4), 0.52, O_); os(g, 'b1', w(2.6, -13.4, 0.2), w(5.2, -17.0, 3.8), 0.52, O_); os(g, 'b2', w(5.2, -17.0, 3.8), w(7.6, -22.6, 6.0), 0.44, O_); ma(g, 'mh', w(7.6, -22.8, 6.0), (0.25, -1, 0.15), (0.4, 0.2, 1), O_, 0.62, corb=0.25, sep=11, w=0.55)
    fulla(g, 'dr', [w(-2.0, -13.0, 2.6), w(-3.4, -17.0, 4.4), w(-3.8, -21.6, 5.8), w(-5.0, -26.6, 6.0)], 2.2, '#5d4a52', (1, 0, 0.3), rev='#3b2e36', plec=0.25, nervi=0, w=0.75, forma=((0, 0.5), (0.3, 0.9), (0.7, 0.9), (0.86, 1.0), (0.93, 0.5), (1, 0.8)), ona=0.12); corb(g, A(-9.2, 49.2, 0.2), rot((0, 1, 0), 60))
    pedres(g, ((-13.6, 5.0, 2.0), (-8.6, 6.6, 2.3), (-3.2, 5.2, 1.9), (0.4, 2.6, 1.4))); herba(g, ((-18.0, 1.0, 5, 5.4), (2.6, 0.6, 5, 5.4))); return g

def runes_():
    """El que queda d'una pedra quan hi passa la Campana: mitja creu gravada, i ningú que sàpiga de qui era."""
    g = cosa(44, 24); sorra(g, (0.4, -0.9, 1.0), (12.6, 1.7, 6.6), 4, 0.7)
    T = rot((0, 1, 0), 18) @ rot((1, 0, 0), -70) @ rot((0, 0, 1), 12); f, q = lapida(g, [(-5.4, -3.2), (-1.4, -4.4), (3.6, -3.4), (5.6, 0.6), (2.6, 4.4), (-1.0, 3.2), (-4.6, 4.0), (-6.2, 0.4)], A(-5.4, 1.5, 2.6), T, 1.9, 6, tall=0.88)
    g.raya([q(-0.8, -3.4), q(-0.9, 2.6)], 0.42, marge=1.2); g.raya([q(-3.6, 0.7), q(2.6, 0.9)], 0.42, marge=1.2)
    T = rot((0, 1, 0), -30) @ rot((1, 0, 0), -52) @ rot((0, 0, 1), -20); lapida(g, [(-4.2, -2.6), (0.6, -3.8), (4.0, -1.6), (3.0, 2.8), (-1.6, 3.6), (-4.6, 1.2)], A(6.2, 1.9, -0.6), T, 2.0, 9, tall=0.9, col='#98939d', col2='#6a6574')
    for i, (x, z, r) in enumerate(((1.6, 5.4, 2.1), (11.4, 4.2, 1.7), (-12.0, -1.6, 1.8), (-1.0, -3.4, 2.4), (5.4, 6.8, 1.2), (-9.6, 7.2, 1.3), (13.4, 0.4, 1.1), (-3.2, 8.0, 0.9))): g.posa(g.nom('r_'), roc((x, r * 0.5, z), (r, r * 0.75, r * 0.9), 21 + i, 0.55), PED, w=0.8, res=0.11, pell=pedra(s=5 + i))
    return g

def estelles():
    """El que queda d'una tanca o d'un rètol: taulons esberlats, claus i estelles."""
    g = cosa(44, 24); sorra(g, (0, -1.0, 1.0), (11.0, 1.4, 5.4), 6, 0.6)
    taulo(g, (-12.4, 0.7, -0.6), (1.6, 1.5, 3.4), 1.5, 0.45, 5, n=(0.1, 1, 0.25), trenc=(0, 1), claus=((0, 2.2),), c='#78614d'); taulo(g, (2.2, 0.8, 5.6), (12.6, 0.9, 1.2), 1.4, 0.45, 9, n=(-0.1, 1, 0.3), trenc=(1, 0), claus=((0, 7.6),), c='#6d5745'); taulo(g, (-4.4, 0.6, 7.6), (4.6, 2.4, -2.6), 1.2, 0.4, 13, n=(0.2, 1, 0.2), trenc=(1, 1), c='#7f6751')
    for i, (x, z, a, l) in enumerate(((-9.4, 6.2, 0.6, 3.2), (8.6, 7.4, -0.5, 2.8), (10.6, -2.6, 0.2, 3.0), (-6.0, -3.2, -0.3, 2.6), (-13.0, 3.4, 1.0, 2.0), (0.4, 9.4, 0.1, 2.2))): g.posa(g.nom('e_'), con((x - np.cos(a) * l / 2, 0.35, z - np.sin(a) * l / 2), (x + np.cos(a) * l / 2, 0.4, z + np.sin(a) * l / 2), 0.42, 0.1), ('#8a6f57', '#6d5745')[i % 2], w=0.6, res=0.09)
    pedres(g, ((6.6, -3.6, 0.9), (-11.4, 7.8, 0.8))); return g

FA = dict(runes=runes_, estelles=estelles, tomba1=tomba1, tomba2=tomba2, creu1=creu1, creu2=creu2, angel=angel, arbre1=arbre1, arbre2=arbre2, tanca1=tanca1, tanca2=tanca2, tanca3=tanca3, sarcofag=sarcofag, espelmes=espelmes, senyal=senyal, llances=llances, pante=pante, arc=arc_, pou=pou, carro=carro, gabia=gabia_)
def fes(v): return FA[v]()
NOMS = {'nit_runes': 'runes', 'nit_estelles': 'estelles', 'nit_tomba1': 'tomba1', 'nit_tomba2': 'tomba2', 'nit_creu1': 'creu1', 'nit_creu2': 'creu2', 'nit_angel': 'angel', 'nit_arbre1': 'arbre1', 'nit_arbre2': 'arbre2', 'nit_tanca1': 'tanca1', 'nit_tanca2': 'tanca2', 'nit_tanca3': 'tanca3', 'nit_sarcofag': 'sarcofag', 'nit_espelmes': 'espelmes', 'nit_senyal': 'senyal', 'nit_llances': 'llances', 'nit_pante': 'pante', 'nit_arc': 'arc', 'nit_pou': 'pou', 'nit_carro': 'carro', 'nit_gabia': 'gabia'}
