# Les eines que van arribar després (0.112): la destral que torna, la ballesta plantada i el seu virot, el crani de drac que treu foc, el ninot de palla i
# el brocal del pou. El mateix taller i les mateixes mides que fig_atacs.py; tinta/anima.js en fa els fotogrames.
from fig_atacs import *
from scipy.spatial import cKDTree
PAL, PAL2 = '#d9b566', '#7f5a26'                      # palla
SAC, SAC2 = '#a98a5e', '#5b4430'                      # arpillera
PED, PED2 = '#8f8a99', '#4b4757'                      # pedra

def tallat(q, C0, C1, B=None, s=4):
    """La pell d'una fulla: el llom fosc, una banda d'acer i el tall clar. C0: el llom; C1: el tall."""
    a0, a1 = cKDTree(corba(C0, pas=12)), cKDTree(corba(C1, pas=12)); B = np.eye(3) if B is None else B
    def f(V, N):
        X = ((V - q) @ B)[:, :2]; d0, d1 = a0.query(X)[0], a1.query(X)[0]; u = d1 / np.maximum(d0 + d1, 1e-3) + 0.10 * soroll3(V * 0.22, s) + 0.05 * soroll3(V * 0.9, s + 3)
        c = hexa(ACR3) + (hexa('#9aa6b6') - hexa(ACR3)) * st(0.26, 0.34, u)[:, None]; return c + (hexa('#5f6a7c') - c) * st(0.58, 0.66, u)[:, None]
    return f

def destral():
    """La destral de llançar: mànec curt i tort, fulla prima de barba llarga i una pua al clatell. Gira pel seu pes: el (0, 0) és el mig."""
    g = full(62, 31, px=22); z = 0
    M = corba([A(-3.4, -24.5, z), A(-1.2, -17, z), A(0.6, -6, z), A(0, 6, z), A(0.4, 19.5, z)], pas=9); g.posa('ma', tubm(M, np.interp(np.linspace(0, 1, len(M)), [0, 0.12, 0.3, 1], [2.3, 1.7, 1.6, 1.8]), 12), FUS, w=1.35, pell=fusta(5, FUS, FUS2, (0.8, 3.4, 0.8)))
    embena(g, 'em', M, 1.9, 0.12, 0.34, 7, VER); q = A(0.3, 13.0, 0)
    L0 = [(1.0, 6.6), (6.0, 5.6), (11.0, 7.4), (16.2, 12.0)]; T0 = [(16.2, 12.0), (19.0, 4.0), (18.6, -5.0), (14.4, -14.6)]; B0 = [(14.4, -14.6), (11.6, -7.0), (7.0, -4.4), (1.0, -4.6)]
    T_ = corba(T0, pas=12); u = np.linspace(0, 1, len(T_)); T_ = T_ - np.c_[sum(d * np.exp(-((u - m) / 0.016) ** 2) for m, d in ((0.30, 0.9), (0.66, 1.3))), np.zeros(len(T_))]
    P = np.r_[corba(L0, pas=12)[:-1], T_[:-1], corba(B0, pas=12)]; g.posa('fu', placa(P[::-1], 1.5, q, r=0.05, bisell=0.5), ACR, w=1.55, brill=0.75, res=0.16, pell=tallat(q, L0[:2] + B0[::-1][:1] + [(0.6, 1.0)], T0))
    g.raya([q + A(4.4, 3.6, 1.6), q + A(9.4, 3.6, 1.6), q + A(13.6, 6.6, 1.5)], 0.5, marge=1.4); g.raya([q + A(4.4, -2.0, 1.6), q + A(8.6, -2.2, 1.6), q + A(12.6, -6.4, 1.5)], 0.5, marge=1.4)
    g.posa('pu', placa(np.array([(-1.0, 4.4), (-1.0, -3.2), (-5.4, -0.6), (-11.4, 2.6)])[::-1], 1.4, q, r=0.05, bisell=0.5), ACR, w=1.35, res=0.14, brill=0.6, pell=metall(ACR, ACR2, 6))
    g.posa('en', caixa(q + A(0.1, 0.6, 0), (3.0, 5.4, 2.7), 0.5), LLA, w=1.3, res=0.15, brill=0.6, pell=metall(LLA, LLA2, 4)); crani(g, 'k', q + A(0.1, 0.4, 2.4), rot((0, 0, 1), 0), 0.55, OSB, w=0.85, ull=None, dents=4)
    llac(g, 'dr', M[6] + A(0, 0, 1.2), ([(0.2, 0, 0.6), (-4.2, -2.0, 1.4), (-8.0, -0.8, 0.6), (-11.4, -3.8, 1.0)], [(0, -0.4, 0.8), (-2.6, -4.2, 1.6), (-6.2, -6.0, 1.0)]), 1.4); return g

def ballesta(v=1.0, virot_=True):
    """La ballesta que es planta, vista de dalt i mirant a la dreta. v: com de tibada és (1, a punt; 0, acabada de disparar). Gira pel (0, 0)."""
    g = full(58, 29, px=22); o = lambda x, y, z=0.0: A(x, y, z)
    # la fusta: ampla al darrere i estreta al davant, amb la canal del virot
    P = np.array([(-17.5, -2.6), (-15.0, -4.2), (-9.0, -3.4), (-5.0, -2.5), (13.5, -2.1), (15.0, 0), (13.5, 2.1), (-5.0, 2.5), (-9.0, 3.4), (-15.0, 4.2), (-17.5, 2.6)])
    g.posa('fu', placa(P, 1.9, o(0, 0), r=0.12, bisell=0.4), FUS, w=1.45, res=0.16, pell=fusta(4, FUS, FUS2, (3.4, 0.8, 0.8)))
    g.raya([o(-7.0, 0, 2.0), o(14.0, 0, 2.0)], 0.9, marge=1.2)
    for i, (x, h) in enumerate(((-11.6, 4.3), (-2.0, 3.0))): g.posa('ll%d' % i, caixa(o(x, 0, 0.1), (0.9, h, 2.2), 0.2), LLA, w=1.05, res=0.13, brill=0.6, pell=metall(LLA, LLA2, 5 + i))
    # l'arc: dues palanques d'acer que es dobleguen enrere quan és tibada
    b = 4.0 + 5.4 * v; L = 21.0 - 1.6 * v; C = corba([o(12.4 - b, -L, 1.2), o(12.2 - b * 0.36, -L * 0.62, 1.4), o(12.6, 0, 1.6), o(12.2 - b * 0.36, L * 0.62, 1.4), o(12.4 - b, L, 1.2)], pas=10)
    g.posa('ar', tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.2, 0.5, 0.8, 1], [0.7, 1.35, 2.0, 1.35, 0.7]), 11), ACR, w=1.45, brill=0.65, pell=metall(ACR, ACR2, 6))
    for s in (-1, 1): g.posa('pt%d' % s, esfera(o(12.4 - b, s * L, 1.2), 1.35), LLA, w=1.05, res=0.12, brill=0.6)
    embena(g, 'em', C[len(C) // 2 - 6: len(C) // 2 + 7], 2.2, 0.0, 1.0, 5, VER, 0.8)
    n = 12.4 - b - (9.6 if v > 0.5 else 1.0 + 4 * v); n = max(n, -8.4)          # on és la corda
    for s in (-1, 1): g.posa('co%d' % s, tubm(np.array([o(12.4 - b, s * L, 1.6), o((12.4 - b + n) / 2, s * L / 2, 2.0), o(n, 0, 2.5)]), 0.42, 7), '#e8dcc0', w=0.75, res=0.1)
    g.posa('ga', U(con(o(-8.4, 0, 2.2), o(-8.4, 0, 4.0), 1.7, 1.2), k=0), ACR2, w=1.05, res=0.12, brill=0.5)
    crani(g, 'k', o(-14.2, 0, 2.6), rot((0, 0, 1), 90) , 0.52, OSB, w=0.8, ull=None, dents=4)
    if virot_: tija(g, o(n + 0.6, 0, 3.0), 1.0)
    return g
def tija(g, p, k=1.0):
    """Un virot: tija de fusta, punta de ferro i tres plomes vermelles. Mira a la dreta."""
    q = lambda x, y, z=0.0: p + A(x, y, z) * k
    g.posa('ti', con(q(0, 0), q(19.5, 0), 0.62 * k, 0.62 * k), '#b98a54', w=1.0, res=0.11, pell=fusta(6, '#b98a54', '#6b452a', (3.0, 0.8, 0.8)))
    g.posa('pu', placa(np.array([(18.6, 0), (20.0, 1.9), (26.0, 0), (20.0, -1.9)]) * k, 0.7 * k, p, r=0.03, bisell=0.4), ACR, w=1.1, res=0.1, brill=0.7, pell=metall(ACR3, ACR2, 4))
    for s in (-1, 1): g.posa('pl%d' % s, placa(np.array([(0.2, 0.3), (-1.4, 2.6), (3.0, 2.5), (6.4, 0.4)])[:: -1 if s < 0 else 1] * A(1, s) * k, 0.25 * k, p, r=0.03), VER, w=0.95, res=0.1, pell=taques(VER, VER2, 1.2, 0.24, 4))
def virot():
    g = full(36, 18, px=30); tija(g, A(-11.5, 0, 0), 1.0); return g
def tripode():
    """El peu de la ballesta: tres pals clavats a terra i un cèrcol de ferro. Penja del terra; la ballesta s'hi posa a 15 unitats d'alçada."""
    g = full(40, 30, gir=-16, cap=16, px=24); d = A(0, 15.0, 0)
    for i, a in enumerate((25, 150, 268)):
        r = np.radians(a); e = A(11.0 * np.cos(r), 0, 11.0 * np.sin(r)); M = corba([d + A(-1.4 * np.cos(r), 2.2, -1.4 * np.sin(r)), (d + e) / 2 + A(0.5, 0.6, 0), e], pas=8); g.posa('p%d' % i, tubm(M, np.linspace(1.35, 1.75, len(M)), 10), FUS, w=1.3, pell=fusta(4 + i, FUS, FUS2, (0.8, 3.0, 0.8)))
        g.posa('t%d' % i, cares(ovoide(e + A(0, 0.3, 0), (2.9, 1.5, 2.6)), 0.9, 0.4, 4 + i), PED, w=1.05, res=0.13, pell=taques('#6d6675', '#3b3744', 1.4, 0.2, 5 + i))
    g.posa('ce', aro(d + A(0, -0.4, 0), 1.6, 3.6, 1.5), ACR, w=1.2, res=0.13, brill=0.55, pell=metall(ACR, ACR2, 5)); corda(g, 'co', [d + A(3.4 * np.cos(t), -3.4 - 0.12 * t, 3.4 * np.sin(t)) for t in np.linspace(0, 12.6, 40)], 0.62, '#c9a873', w=0.7); return g

def drac(v=1.0):
    """Un crani de drac que encara té foc a dins. Mira a la dreta. v: com d'oberta té la boca, de 0 a 1. Penja del mig del cap."""
    g = full(60, 30, gir=-14, cap=6, px=22); os_ = taques('#e6d9bd', '#8a7560', 3.0, 0.22, 4, 0.14); q = lambda x, y, z=0.0: A(x, y, z) + A(-3, 2, 0); foc = '#ff8a2a'
    B = rot((0, 0, 1), 9 * v)                                                         # el morro s'aixeca una mica
    k = lambda x, y, z=0.0: q(0, 0) + B @ A(x, y, z)
    s = U(ovoide(k(-5.0, 3.0, 0), (8.6, 7.2, 6.8), B), con(k(-1.0, 1.6, 0), k(14.5, -1.6, 0), 5.4, 3.0), ovoide(k(16.0, -1.4, 0), (4.0, 2.9, 3.2), B), k=2.0)
    for z in (-1, 1): s = U(s, tub([k(-4.0, 7.6, 4.0 * z), k(2.0, 7.2, 5.0 * z), k(7.0, 3.6, 4.0 * z)], (1.4, 1.9, 0.8), k=0.6), k=0.9)            # les celles
    s = treu(s, ovoide(k(2.2, 3.4, 5.6), (3.4, 2.6, 3.0), B @ rot((0, 0, 1), -18)), ovoide(k(16.6, 0.8, 2.6), (1.5, 0.8, 1.4), B @ rot((0, 0, 1), -30)), ovoide(k(-6.4, -1.0, 6.6), (3.2, 1.8, 1.8), B @ rot((0, 0, 1), 24)), k=0.35)
    s = treu(s, caixa(k(8.0, -7.4, 0), (14.0, 3.4, 9), 0.2, B), k=0.4); g.posa('k', rugos(s, 0.13, 2.0, 3), OSB, w=1.45, res=0.16, rev='#1a0f0c', pell=os_)
    g.posa('ul', ovoide(k(2.2, 3.2, 3.6), (3.4, 2.6, 0.9), B @ rot((0, 0, 1), -18)), '#1a0d0a', w=0, pla=1, res=0.12); e = k(2.6, 3.0, 5.0); g.posa('ub', ovoide(e, (1.7, 1.25, 0.6), B @ rot((0, 0, 1), -18)), '#ffd36a', w=0, emet=1, res=0.09, ombra=0); g.glow(e, 5.4, foc, 0.6)
    # les banyes, enrere i cap amunt
    for i, (P, r) in enumerate((([(-9.0, 7.0, 3.0), (-15.0, 11.5, 5.0), (-23.5, 12.6, 5.6), (-30.0, 18.0, 4.6)], 2.7), ([(-8.0, 7.6, -3.0), (-13.0, 13.6, -4.6), (-20.4, 17.0, -5.4), (-25.0, 23.6, -5.0)], 2.4), ([(-12.0, 1.0, 4.6), (-17.4, 0.6, 6.0), (-22.4, 3.0, 6.0)], 1.7))):
        P = corba([k(*p) for p in P], pas=10); R = np.interp(np.linspace(0, 1, len(P)), [0, 0.35, 0.8, 1], [r, r * 0.86, r * 0.42, 0.1]); g.posa('b%d' % i, tubm(P, R, 12), '#5d4a45', w=1.35, pell=taques('#7a645a', '#33262a', 2.2, 0.14, 5 + i, 0.2)); anells(g, P, R, 4, 0.42, ini=3, fi=9)
    # la barra de sota
    J = B @ rot((0, 0, 1), -6 - 40 * v); h = k(-6.6, -3.6, 0); j = lambda x, y, z=0.0: h + J @ A(x, y, z)
    m = U(tub([j(-0.6, 1.6, 3.6), j(6.0, -1.8, 3.6), j(19.0, -1.2, 1.4)], (2.4, 2.1, 1.5), k=1.0), tub([j(-0.6, 1.6, -3.6), j(6.0, -1.8, -3.6), j(19.0, -1.2, -1.4)], (2.2, 1.9, 1.4), k=1.0), ovoide(j(20.0, -0.8, 0), (2.8, 1.9, 2.7), J), k=1.0); g.posa('m', rugos(m, 0.12, 2.0, 5), OSB, w=1.4, res=0.16, rev='#1a0f0c', pell=os_)
    for i, (x, l) in enumerate(((5.0, 2.2), (8.4, 2.6), (11.8, 2.4), (15.0, 2.8), (18.2, 4.2))): c = k(x, -3.7 - 0.02 * x, 2.7 - 0.05 * x); g.posa('d%d' % i, con(c + B @ A(0, 0.7, 0), c + B @ A(-0.5, -l, 0), 0.92, 0.08), '#f6efdc', w=0.8, res=0.1)
    for i, (x, l) in enumerate(((9.0, 2.0), (12.6, 2.2), (16.2, 2.4), (20.2, 3.8))): c = j(x, 0.4, 3.0 - 0.09 * x); g.posa('e%d' % i, con(c - J @ A(0, 0.7, 0), c + J @ A(-0.4, l, 0), 0.86, 0.08), '#f6efdc', w=0.8, res=0.1)
    if v > 0.1: c = k(3.0, -5.0 - 2.4 * v, 0); g.posa('go', ovoide(c, (6.4, 1.2 + 2.6 * v, 1.6), B @ rot((0, 0, 1), -16 * v)), '#ff9a2e', w=0, emet=1, res=0.14, ombra=0); g.posa('gu', ovoide(c + A(1.0, 0, 1.0), (4.2, 0.7 + 1.5 * v, 1.0), B @ rot((0, 0, 1), -16 * v)), '#ffe9a0', w=0, emet=1, res=0.12, ombra=0); g.glow(c, 9, foc, 0.55 * v + 0.15)
    g.fanal(k(6, -8, 8), foc, 1.0 * v + 0.2, 11)
    f = lambda x, y: toca(s, k(x, y, 0), B @ A(0, 0, -1))[0]; g.raya([f(*p) for p in ((-9.4, 6.0), (-7.4, 4.4), (-8.0, 2.4), (-6.0, 1.0))], 0.6, marge=1.4); g.raya([f(*p) for p in ((7.6, 0.8), (10.4, 0.2), (13.2, 0.4))], 0.5, marge=1.4); return g

def ninot(v=0):
    """El ninot de palla: un sac cosit per cap, un barret foradat i la bufanda vermella d'algú. Els enemics hi piquen. Penja del terra.
    v: 0, sencer; 1, amb la metxa encesa i ja esbudellat."""
    g = full(56, 46, gir=-12 if not v else -4, cap=8, px=22); T = rot((0, 0, 1), -4 if not v else 9); q = lambda x, y, z=0.0: T @ A(x, y, z)
    g.posa('pa', con(q(0, -1.5, -1.0), q(0, 34, -1.0), 1.5, 1.3), FUS, w=1.25, res=0.15, pell=fusta(4, FUS, FUS2, (0.8, 3.4, 0.8))); g.posa('br', con(q(-15.5, 22.6, -0.6), q(15.5, 24.4, -0.6), 1.25, 1.15), FUS, w=1.2, res=0.15, pell=fusta(6, FUS, FUS2, (3.4, 0.8, 0.8)))
    def feix(nom, a, b, r0, r1, n, s):
        R = np.random.default_rng(s); a, b = A(*a), A(*b); d = b - a; L = np.linalg.norm(d); d /= L; x = np.cross(d, (0, 0, 1)); x /= np.linalg.norm(x); y = np.cross(x, d)
        for i in range(n):
            t = 2 * np.pi * (i + R.uniform(-0.3, 0.3)) / n; u = x * np.cos(t) + y * np.sin(t); l = L * R.uniform(0.86, 1.22); P = corba([a + u * r0 * 0.6, a + u * r0 * 0.9 + d * l * 0.5, a + u * r1 * R.uniform(0.8, 1.25) + d * l], pas=5); g.posa('%s%d' % (nom, i), tubm(P, np.linspace(0.85, 0.28, len(P)), 6), PAL if i % 3 else '#f0d690', w=0.75, pell=taques(PAL, PAL2, 2.0, 0.24, i % 7))
    feix('fa', q(0, 12, 0), q(0, 3.6, 0.6), 4.4, 8.0, 17, 3); feix('ma', q(-11.4, 22.8, 0), q(-18.8, 21.4, 0.4), 1.6, 3.4, 9, 4); feix('mb', q(11.4, 24.0, 0), q(18.8, 24.6, 0.4), 1.6, 3.4, 9, 5)
    sac = taques(SAC, SAC2, 2.4, 0.16, 4, 0.16); cos = U(ovoide(q(0, 17.6, 0.6), (6.6, 7.6, 5.0), T), con(q(-5.0, 22.4, 0.4), q(-11.8, 22.8, 0.2), 3.0, 2.1), con(q(5.0, 23.2, 0.4), q(11.8, 24.0, 0.2), 3.0, 2.1), k=2.4)
    if v: cos = treu(cos, ovoide(q(1.6, 15.6, 6.4), (2.9, 4.4, 3.2), T @ rot((0, 0, 1), 20)), k=0.3)
    g.posa('co', rugos(cos, 0.22, 1.6, 4), SAC, w=1.4, res=0.18, rev='#3a1c10', pell=sac); f = lambda x, y: toca(cos, q(x, y, 0), T @ A(0, 0, -1))[0]
    if v: feix('bu', q(1.4, 16.4, 3.0), q(5.4, 10.4, 8.0), 1.6, 3.2, 8, 9); g.posa('br2', ovoide(q(1.6, 15.6, 3.6), (2.2, 3.4, 0.8), T), '#ff8a2a', w=0, emet=1, res=0.12, ombra=0); g.glow(q(1.6, 15.6, 6), 8, '#ff8a2a', 0.6); g.fanal(q(1.6, 15, 9), '#ff8a2a', 1.0, 9)
    else: g.raya([f(0.8, 23.0), f(0.4, 18.0), f(0.9, 11.6)], 0.6, marge=1.3); [g.raya([f(-0.9, y), f(2.2, y + 0.7)], 0.55, marge=1.3) for y in (13.6, 16.2, 18.8, 21.2)]
    corda(g, 'ci', [q(6.7 * np.cos(t), 12.4 + 0.1 * np.sin(2 * t), 0.6 + 5.2 * np.sin(t)) for t in np.linspace(0, 6.6, 30)], 0.7, '#c9a873', w=0.7)
    # el cap: un sac lligat, dos botons i una boca cosida que riu
    h = q(0, 31.4, 1.2); K = T @ rot((0, 0, 1), -7 if not v else 12); c = lambda x, y, z=0.0: h + K @ A(x, y, z); cap_ = U(ovoide(c(0, 0, 0), (6.4, 6.2, 5.8), K), con(c(0, -4.0, 0), c(0, -7.4, 0), 3.0, 3.4), k=1.4)
    g.posa('ca', rugos(cap_, 0.16, 1.8, 7), '#bd9c6c', w=1.45, res=0.16, pell=taques('#c4a473', '#6d5236', 2.6, 0.16, 6, 0.16)); t = lambda x, y: toca(cap_, c(x, y, 0), K @ A(0, 0, -1))[0]
    g.posa('u1', ovoide(t(-2.5, 0.8) + A(0, 0, 0.2), (1.55, 1.6, 0.6), K), FOSC, w=0.8, res=0.09); g.posa('u2', ovoide(t(2.7, 0.7) + A(0, 0, 0.2), (1.2, 1.25, 0.6), K), FOSC, w=0.8, res=0.09); g.raya([t(1.4, 2.2), t(4.0, -0.8)], 0.5, marge=1.2); g.raya([t(4.0, 2.0), t(1.5, -0.7)], 0.5, marge=1.2)
    B_ = [(-3.9, -1.6), (-2.2, -3.0), (0, -3.4), (2.2, -3.0), (3.9, -1.5)]; g.raya([t(*p) for p in B_], 0.75, marge=1.3); [g.raya([t(x - 0.2, y + 0.9), t(x + 0.2, y - 0.9)], 0.5, marge=1.3) for x, y in ((-2.6, -2.7), (-0.9, -3.3), (0.9, -3.3), (2.6, -2.7))]
    # el barret
    b = lambda x, y, z=0.0: c(0.2, 4.2, 0) + K @ A(x, y, z); g.posa('ba', torn([(0, -0.3), (9.6, -1.4), (10.4, -0.9), (9.4, -0.2), (4.8, 0.9), (0, 1.0)], b(0, 0, 0), K @ rot((0, 0, 1), 4)), '#4a3a44', w=1.4, res=0.17, pell=taques('#5a4753', '#2a2029', 2.4, 0.2, 5)); g.posa('bc', U(con(b(0, 0.6, 0), b(-0.8, 5.0, -0.2), 5.0, 3.9), ovoide(b(-2.0, 7.0, -0.4), (3.0, 1.9, 2.8), K), k=1.2), '#4a3a44', w=1.4, res=0.16, pell=taques('#5a4753', '#2a2029', 2.4, 0.2, 7)); g.posa('bt', aro(b(0, 1.6, 0), 4.6, 5.3, 1.5, K), VER, w=1.0, res=0.13, pell=taques(VER, VER2, 1.6, 0.25, 4))
    feix('cb', c(-3.8, 3.6, 2.4), c(-6.4, -0.6, 3.4), 0.7, 1.5, 5, 6); feix('cc', c(4.0, 3.4, 2.0), c(6.6, -0.2, 2.8), 0.7, 1.4, 4, 8)
    llac(g, 'dr', c(2.4, -6.4, 3.4), ([(0, 0, 0.6), (4.8, -1.4, 1.6), (9.4, 1.2, 1.0), (14.6, -1.4, 0.8)], [(0, -0.4, 0.6), (3.6, -4.0, 1.8), (8.0, -4.6, 1.2), (11.4, -8.2, 1.2)]), 1.9); g.posa('nu', aro(c(0, -6.4, 0), 2.8, 4.4, 2.0, K), VER, w=1.2, res=0.14, pell=taques(VER, VER2, 1.8, 0.25, 6))
    return g

def brocal():
    """El brocal del pou que s'obre a terra: pedres tortes en rodona, amb un forat que no s'acaba. Penja del mig del forat."""
    g = full(66, 33, gir=0, cap=52, px=20); R = np.random.default_rng(7); n = 13
    g.posa('fo', torn([(0, -3.4), (17.6, -3.4), (18.6, 0.2), (17.2, 0.4)], (0, 0, 0)), '#0b0a14', w=0, pla=1, res=0.3, ombra=0)
    for i in range(n):
        a = 2 * np.pi * (i + 0.18 * R.uniform(-1, 1)) / n; r = 21.0 + R.uniform(-0.8, 0.8); c = A(r * np.cos(a), R.uniform(0.2, 1.4), r * np.sin(a)); B = rot((0, 1, 0), 90 - np.degrees(a)) @ rot((1, 0, 0), R.uniform(-9, 9)) @ rot((0, 0, 1), R.uniform(-8, 8))
        g.posa('p%d' % i, cares(rugos(caixa(c, (4.6 + R.uniform(-0.7, 0.5), 2.7 + R.uniform(-0.4, 0.7), 3.4 + R.uniform(-0.4, 0.5)), 0.6, B), 0.14, 2.2, i), 2.4, 0.35, i + 2, bloc=True), PED, w=1.35, res=0.2, pell=taques('#a29cac', '#565163', 2.4, 0.2, i + 3, 0.16))
    for i in range(7): a = 2 * np.pi * (i + R.uniform(-0.3, 0.3)) / 7; r = 28.0 + R.uniform(-1.5, 1.8); g.posa('s%d' % i, cares(ovoide((r * np.cos(a), 0.4, r * np.sin(a)), (R.uniform(1.0, 2.0), 0.9, R.uniform(0.9, 1.6))), 0.8, 0.6, i), PED, w=0.95, res=0.14, pell=taques(PED, PED2, 1.4, 0.2, i))
    g.fanal((0, -1, 0), '#7a5cff', 1.3, 17); return g

FA = dict(destral=destral, ballesta=lambda: ballesta(1), ballesta1=lambda: ballesta(0, False), ballesta2=lambda: ballesta(0.55, False), virot=virot, tripode=tripode, drac=lambda: drac(1.0), drac0=lambda: drac(0.0), drac1=lambda: drac(0.5), ninot=lambda: ninot(0), ninot1=lambda: ninot(1), brocal=brocal)
def fes(v): return FA[v]()
NOMS = {'at_destral': 'destral', 'at_ballesta': 'ballesta', 'at_ballesta1': 'ballesta1', 'at_ballesta2': 'ballesta2', 'at_virot': 'virot', 'at_tripode': 'tripode', 'at_drac': 'drac', 'at_drac0': 'drac0', 'at_drac1': 'drac1', 'at_ninot': 'ninot', 'at_ninot1': 'ninot1', 'at_brocal': 'brocal'}
