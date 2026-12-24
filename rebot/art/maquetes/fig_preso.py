# La Presó de la Vila Buida: totes les cel·les són obertes i no hi ha ningú. El Carceller encara fa la ronda.
# La sala, les reixes que pugen i baixen, la gàbia, la porta, els ciris i el que hi van deixar.
from sala import *
from fig_sales import PAL
from fig_portes import dins, llindar, brancals, dovelles, arc, BUIT, IMP, CALID
from fig_guarnits import OR, FU, FU2, fusta, clau, P_
from fig_objectes import fig
from fig_terres import T_, q as qt

CERA, CERA2, ANI = '#dccbb0', '#b39a7c', '#58dcd0'
FER, ROV = '#626b74', '#7c5040'   # el ferro d'aquí: fred i rovellat
ferro = lambda s_=3, m=1.9, **o: {**dict(w=0.72, brill=0.32, res=0.16, pell=taques(FER, ROV, m, 0.26, s_, 0.13)), **o}
FINESTRES = ((20, 50, 44, 66, 24), (90, 174, 44, 66, 24))   # per on entra la lluna: x, y, ample, llarg i biaix

def ciri(g, p, h, r=0.9, f=3.0, s=1, cols=CALID, nom=None):
    """Un ciri gastat: la cera li ha regalimat per fora i el ble crema mig enfonsat."""
    p = A(*p); n = nom or g.nom('e_'); k = s * 1.7
    cal = lambda V, N: hexa(CERA2) + (hexa(CERA) - hexa(CERA2)) * st(-0.2, 0.35, soroll3(V * 0.9, s))[:, None] + A(0.17, 0.05, -0.08) * st(3.0, 0.2, p[1] + h - V[:, 1])[:, None]
    cos = U(torn([(0, 0), (r * 1.15, 0), (r * 1.02, h * 0.3), (r, h - 0.2), (r * 1.06, h), (r * 0.8, h + 0.1), (r * 0.5, h - 0.35), (0, h - 0.45)], p), *[con(p + A(np.sin(a + k) * r, h - 0.1, np.cos(a + k) * r), p + A(np.sin(a + k) * r * 1.06, h * (1 - l), np.cos(a + k) * r * 1.06), 0.20 * r, 0.36 * r) for a, l in ((0.2, 0.5), (1.6, 0.8), (2.9, 0.35), (4.5, 0.66))], k=0.16)
    g.posa(n, rugos(cos, 0.05, 0.7, s), CERA, w=0.55, res=0.13, pell=cal, omb=0.6); flama3(g, n + 'f', p + A(0, h - 0.3, 0), f, cols, 0.78, 0.04); return p + A(0, h + f * 0.45, 0)

def regalim(g, p, l, r=0.34, s=0):
    """Cera que penja d'una vora i acaba en gota."""
    p = A(*p); g.posa(g.nom('e_'), tubm(corba([p + A(0, 0.5, -0.35), p, p + A(0.06, -l * 0.55, 0.05), p + A(0, -l, 0)], pas=6), np.interp(np.linspace(0, 1, 19), [0, 0.3, 0.7, 0.92, 1], [r, r * 0.95, r * 0.7, r * 1.15, r * 0.35]), 9), CERA, w=0.42, pell=taques(CERA, CERA2, 1.4, 0.2, s, 0.2))

def lluna(V):
    """Clar de lluna que entra per finestres amb barrots: un tros de llum esbiaixat, amb l'ombra dels ferros."""
    x, y = V[:, 0] + RW / 2, V[:, 2] * K; m = 0 * x
    for x0, y0, w, h, s in FINESTRES:
        v = (y - y0) / h; u = (x - x0 - s * v) / w; e = 0.025 + 0.03 * np.clip(v, 0, 1); q = st(-e, e, u) * st(1 + e, 1 - e, u) * st(-e, e, v) * st(1 + e, 1 - e, v)
        for b in (0.25, 0.5, 0.75): q = q * (1 - 0.9 * st(0.045 + e * 0.6, 0.028, np.abs(u - b)))
        q = q * (1 - 0.9 * st(0.036 + e * 0.6, 0.020, np.abs(v - 0.5))); m = np.maximum(m, q * (1 - 0.35 * np.clip(v, 0, 1)))
    return m

BASSALS = ((14, 238, 13, 9, 2), (RW - 15, 106, 12, 8, 5), (RW - 30, 268, 13, 7, 8), (64, 20, 10, 5, 11))
def mullat(c, V):
    """Bassals: la pedra s'enfosqueix i hi queda una mica de cel."""
    x, y = V[:, 0] + RW / 2, V[:, 2] * K
    for x0, y0, rx, ry, sd in BASSALS:
        d = np.hypot((x - x0) / rx, (y - y0) / ry) + 0.34 * soroll3(np.c_[x / 7, y / 5, 0 * x + sd], sd); m = st(1.0, 0.90, d)[:, None]; v = st(1.10, 1.0, d)[:, None]; r_ = st(0.05, 0.75, 0.30 - 0.55 * (y - y0) / ry + 0.45 * soroll3(np.c_[x / 13, y / 9, 0 * x + sd], sd + 3))[:, None]; c = c * (1 - 0.22 * v) * (1 - 0.36 * m) + hexa('#86b4cc') * m * (0.02 + 0.17 * r_)
    return c

def pues(g):
    """Llances de ferro damunt de les parets: d'aquí no se'n va ningú."""
    R = g.rg; zf = (RH + ALT * K) / K; o = ferro(5, 2.4, w=0.55, res=0.2); o.pop('pell'); H = 7.4
    pu = malla(U(con((0, -1.5, 0), (0, H - 2.4, 0), 0.62, 0.62), torn([(0, H - 3.0), (1.15, H - 2.8), (1.15, H - 2.3), (0, H - 2.1)]), con((0, H - 2.4, 0), (0, H + 0.4, 0), 1.0, 0.05), k=0.12), 0.2); pel = taques(FER, ROV, 2.2, 0.24, 4, 0.13)
    def planta(x, z):
        if R.random() < 0.05: return
        T = rot((0, 0, 1), R.uniform(-3, 3) + (R.uniform(-22, 22) if R.random() < 0.08 else 0)) @ rot((1, 0, 0), R.uniform(-3, 3)); g.paret(Malla(pu.V @ T.T + A(x, ALT, z), pu.F, pu.N @ T.T), FER, **{**o, 'pell': pel})
    for q in (-1, 1): x = (RW / 2 + 5.0) * q; [planta(x, z) for z in np.arange(9.0, zf - 6, 13.2)]; g.paret(tubm(np.array([(x, ALT + 2.6, z) for z in np.linspace(4, zf - 2, 60)]), 0.6, 8), FER, **{**o, 'pell': pel})
    [planta(x, zf + 8.6) for x in np.arange(-RW / 2 + 9, RW / 2 - 4, 9.4)]; g.paret(tubm(np.array([(x, ALT + 2.6, zf + 8.6) for x in np.linspace(-RW / 2 + 4, RW / 2 - 4, 50)]), 0.6, 8), FER, **{**o, 'pell': pel})

def sala():
    g = Sala(PAL['preso'], 121); R = g.rg; p = g.pal
    pe = lambda a, b, sd: (lambda f0: lambda V, N: (lambda c, m: c * (1 + 0.46 * m) + hexa('#8fb8d4') * 0.085 * m)(mullat(f0(V, N), V), lluna(V)[:, None]))(g.pellterra(a, b, sd))
    g.fons(); g.lloses((25, 31), (24, 40), trenc=0.20, jit=1.0, pell=pe); g.pedretes(20, r=(0.6, 1.6))
    for i in range(64):   # brins de palla arraconats
        x, y = (R.uniform(1, 15) if R.random() < 0.5 else RW - R.uniform(1, 15), R.uniform(6, RH - 3)) if i % 3 else (R.uniform(4, RW - 4), RH - R.uniform(1, 12)); a = R.uniform(0, 3.14); l = R.uniform(1.6, 3.4); g.raya([lloc(x + np.cos(a) * l * t, y + np.sin(a) * l * t * 0.8, 0.7) for t in (-1, 0, 1)], R.uniform(0.3, 0.5), marge=1.5, c=('#b39c5e', '#94804c', '#c4b074')[i % 3], a=0.8)
    g.nucli('#0f161b'); g.dalt(files=(9.2, 8.4), w=(13, 22), cim=(22, 36), vol=1.4); [g.pilar(x) for x in (9.5, RW - 9.5)]; g.costats(l=(18, 30))
    g.paret(rugos(caixa((0, 13.4, 0.9), (RW / 2 + 10, 1.15, 0.5), 0.2), 0.05, 1.6, 3), FER, w=0.6, brill=0.3, pell=taques(FER, ROV, 2.6, 0.3, 3, 0.13)); [reblo(g, g.nom('w_r'), (x, 13.4, 1.5), (0, 0, 1), '#939ba6', 0.66, 0.36) for x in np.arange(-RW / 2 + 19, RW / 2 - 16, 9.6)]
    pues(g); return g

def forat():
    """Hi havia una reixa al terra. Algú, a sota, la va doblegar per sortir."""
    from fig_forats import pou_, vora, N_, RX, RZ
    g = N_('preso', 98); p = g.pal; R = g.rg; pou_(g, RX, RZ, 17, mescla(p['paret2'], '#050407', 0.25), '#04070a', 'pedra', 98); vora(g, RX, RZ, 10, 5.2, [(p['terra1'], p['terra2']), (p['terra2'], p['terra3']), (mescla(p['terra1'], p['terra2'], 0.5), p['terra3'])], 98)
    for x, l, u, gi in ((-9.4, 7.0, 3.0, -1.2), (-4.4, 12.5, 6.4, -0.6), (1.2, 8.4, 8.2, 0.6), (6.6, 14.5, 4.0, 1.6)):   # el que queda de la reixa, doblegat cap amunt
        z = RZ * np.sqrt(1 - (x / RX) ** 2); C = corba([(x, 1.7, -z - 4.6), (x, 1.9, -z - 0.4), (x + gi * 0.4, 1.9 + u * 0.25, -z + l * 0.55), (x + gi, 1.4 + u, -z + l)], pas=9); g.posa(g.nom('b_'), tubm(C, np.r_[np.full(len(C) - 3, 0.86), 0.8, 0.6, 0.3], 10), FER, **ferro(int(x + 20), res=0.16, w=0.7))
    for x, l in ((-6.4, 4.6), (4.0, 6.4), (9.4, 3.6)): z = RZ * np.sqrt(1 - (x / RX) ** 2); g.posa(g.nom('b_'), tubm(corba([(x, 1.6, z + 4.4), (x, 1.8, z + 0.6), (x + 0.2, 0.9, z - l)], pas=8), np.r_[np.full(14, 0.86), 0.7, 0.5, 0.25], 10), FER, **ferro(int(x + 9), w=0.7))
    return g

def porta():
    """La porta de les cel·les, oberta de bat a bat. A dalt, el pany més gros de la vila; a dins del forat de la clau hi ha claror."""
    g = Peca(PAL['preso'], 15, U=60, alt=58, y0=47); dins(g, '#2b3a41', '#05080b'); llindar(g); brancals(g); dovelles(g, clau=0.4)
    P, c, w = arc(BUIT - 0.15, BUIT + 1.1, 2.7, 3.7); g.posa('ma', placa(P[::-1], w, c, r=0.15), FER, **ferro(4)); [g.posa(g.nom('m_'), caixa((9.45 * e, 7.4, 3.2), (0.62, 7.6, 0.5), 0.15), FER, **ferro(5 + e)) for e in (-1, 1)]
    [reblo(g, g.nom('r_'), (9.55 * e, y, 3.75), (0, 0, 1), '#a2aab4', 0.42, 0.34) for e in (-1, 1) for y in (2.2, 7.2, 12.2)]; [reblo(g, g.nom('r_'), (9.5 * np.sin(a), IMP + 9.5 * np.cos(a), 3.8), (0, 0, 1), '#a2aab4', 0.42, 0.34) for a in np.radians((-66, -38, 38, 66))]
    for e in (-1, 1):   # els batents, cap endins
        d = A(-e * np.cos(np.radians(58)), 0, -np.sin(np.radians(58))); H = A(8.7 * e, 0, -0.4); Q = lambda u, y: H + d * u + A(0, y, 0); t = lambda u: IMP + np.sqrt(max(0, 8.4 ** 2 - (8.7 - u) ** 2)) - 0.4
        [g.posa(g.nom('k_'), con(Q(u, 0.7), Q(u, t(u)), 0.6, 0.6), FER, **ferro(int(u * 3) + 2)) for u in (0.3, 2.4, 4.5, 6.6, 8.5)]; [g.posa(g.nom('k_'), con(Q(0, y), Q(8.7, y), 0.55, 0.55), FER, **ferro(int(y))) for y in (3.2, 11.0)]
    # el pany
    c = A(0, 27.6, 5.0); T = rot((1, 0, 0), -30); g.posa('py', rugos(placa([(-3.9, 3.0), (-2.4, 4.3), (0, 3.8), (2.4, 4.3), (3.9, 3.0), (3.6, -1.6), (0, -5.0), (-3.6, -1.6)][::-1], 0.55, c, T, r=0.2), 0.05, 1.8, 4), OR, w=0.8, brill=0.45, res=0.14, pell=taques('#bd9142', '#7d5b2a', 1.8, 0.24, 6, 0.14)); q = lambda x, y, z=0.6: c + T @ A(x, y, z)
    g.posa('fc', U(torn([(0, 0), (1.35, 0), (1.35, 0.2), (0, 0.2)], q(0, 0.8, 0.55), T @ rot((1, 0, 0), 90)), placa([(-0.45, 0), (-0.95, -3.0), (0.95, -3.0), (0.45, 0)], 0.1, q(0, 0.6, 0.65), T, r=0.02)), '#bffaf2', w=0.55, emet=1, res=0.1); g.glow(q(0, 0, 1), 5.0, ANI, 0.42); [reblo(g, g.nom('r_'), q(x, y, 0.6), T @ A(0, 0, 1), '#e0bd74', 0.42, 0.34) for x, y in ((-2.7, 2.6), (2.7, 2.6), (-2.5, -1.6), (2.5, -1.6))]
    for i, (x, h) in enumerate(((-13.6, 3.6), (-11.9, 2.2), (13.2, 3.0))): m = ciri(g, A(x, 2.5, 3.8 + 0.4 * (i % 2)), h, 0.72, 2.9, i + 2); g.glow(m, 5.4, '#ff9a3a', 0.40)
    return g

def llum(costat=False):
    """Un plat de ferro amb quatre ciris: la cera fa anys que regalima paret avall."""
    g = Peca(PAL['preso'], 16, U=36, alt=46, y0=35); c = A(4.4, 20.4, 0) if costat else A(0, 11.0, 4.4)
    if costat: g.posa('pl', caixa((-2.0, 24.4, 0), (2.2, 0.6, 2.6), 0.2), FER, **ferro(4)); g.posa('br', tub([(-1.4, 24.9, 0), (1.6, 25.6, 0), (3.6, 23.6, 0), (4.0, 20.4, 0)], (0.75, 0.68, 0.62, 0.6), k=0.3), FER, **ferro(5)); [clau(g, (-2.6, 25.0, z), r=0.42) for z in (-1.5, 1.5)]
    else: g.posa('pl', placa([(-1.9, -3.6), (1.9, -3.6), (1.9, 2.6), (0, 4.2), (-1.9, 2.6)], 0.4, (0, 10.0, 0.7), r=0.15), FER, **ferro(4)); g.posa('br', tub([(0, 7.0, 0.9), (0, 7.2, 3.0), (0, 10.4, 4.6)], (0.75, 0.68, 0.8), k=0.3), FER, **ferro(5)); clau(g, (0, 6.8, 1.2), r=0.5)
    g.posa('pt', torn([(0, -0.9), (1.4, -0.8), (4.2, -0.1), (4.6, 0.7), (4.2, 0.8), (3.8, 0.35), (0, 0.2)], c), FER, **ferro(6)); g.posa('ce', rugos(torn([(0, 0.2), (3.9, 0.3), (4.2, 0.75), (3.4, 1.05), (0, 1.1)], c, ang=lambda a, r, y: 1 + 0.10 * np.sin(3 * a + 1)), 0.08, 1.0, 3), CERA, w=0.5, res=0.14, pell=taques(CERA, CERA2, 1.6, 0.2, 4, 0.2))
    for i, (x, z, h, r) in enumerate(((-0.4, -0.9, 6.4, 1.15), (-2.5, 0.8, 3.6, 0.95), (2.2, 0.5, 4.6, 1.0), (0.3, 2.3, 2.0, 0.9))): ciri(g, c + A(x, 0.9, z), h, r, 3.8 if i == 0 else 3.2, i + 3)
    for i, (a, l) in enumerate(((-78, 3.4), (-44, 6.2), (-14, 2.6), (12, 5.2), (40, 3.0), (72, 4.6))): r = np.radians(a); regalim(g, c + A(np.sin(r) * 4.4, 0.6, np.cos(r) * 4.4), l, 0.46, i)
    m = c + A(0, 6.0, 0.4); g.fanal(m + A(0, 0.5, 3.5), '#ff9a48', 1.0, 9); g.glow(m, 11.5, '#ff8a32', 0.42); g.glow(m + A(0, 1.0, 0), 4.8, '#ffd894', 0.40); return g

def reixeta():
    """La finestreta d'una cel·la. Algú s'hi agafa."""
    g = P_('preso', 45, 40, 42, 31); g.posa('fo', caixa((0, 11.2, -0.4), (6.6, 6.4, 0.8), 0.1), '#060b0e', w=0, emet=0.9, res=0.4, pell=lambda V, N: hexa('#05090c') + (hexa('#142a30') - hexa('#05090c')) * (st(9, 1, np.hypot(V[:, 0] - 0.4, (V[:, 1] - 12.0) * 1.1)) * 0.9)[:, None])
    [g.bloc(A(7.9 * e, 11.0, 1.3), A(1.6, 6.0, 1.7), w=0.75) for e in (-1, 1)]; g.bloc(A(-4.6, 18.6, 1.5), A(5.0, 1.8, 2.0), w=0.75); g.bloc(A(5.0, 18.7, 1.5), A(4.6, 1.8, 2.0), w=0.75); g.bloc(A(0, 3.9, 2.0), A(9.8, 1.4, 2.5), w=0.78)
    for i, x in enumerate((-4.5, -1.5, 1.5, 4.5)): g.posa(g.nom('b_'), con((x, 4.6, 2.2), (x, 17.6, 2.2), 0.62, 0.62), FER, **ferro(i + 3))
    g.posa('tr', caixa((0, 13.6, 2.2), (6.8, 0.6, 0.85), 0.15), FER, **ferro(8)); [clau(g, (x, 13.6, 3.1), r=0.42) for x in (-4.5, -1.5, 1.5, 4.5)]
    for e, x, y in ((-1, -4.5, 9.2), (1, 1.5, 8.2)): puny(g, 'm%d' % e, (x, y, 2.2), (0, 1, 0), (0.25 * e, 0.05, 1), '#93a89f', 0.62, 0.86, ma=e, w=0.7)
    for x in (-2.35, -0.55): g.posa(g.nom('u_'), ovoide((x + 0.1, 10.5, 0.9), (0.42, 0.26, 0.2), rot((0, 0, 1), -10 if x > -1 else 10)), '#c9fff6', w=0, emet=1, res=0.07); g.glow(A(x, 10.5, 1.2), 1.7, ANI, 0.42)
    return g

def clauet(g, p, l, col, inc=0.0, k=1.0):
    """Una clau penjada d'un ganxo."""
    p = A(*p); d = rot((0, 0, 1), inc) @ A(0, -1, 0); X = rot((0, 0, 1), inc); o = dict(w=0.5, brill=0.4, res=0.1)
    g.posa(g.nom('k_'), anella(p + d * 0.95 * k, 0.95 * k, 0.27 * k, (0, 0.1, 1)), col, **o); g.posa(g.nom('k_'), con(p + d * 1.9 * k, p + d * l, 0.30 * k, 0.28 * k), col, **o); g.posa(g.nom('k_'), torn([(0, -0.25), (0.55 * k, -0.2), (0.55 * k, 0.2), (0, 0.25)], p + d * 2.3 * k, X), col, **o); g.posa(g.nom('k_'), treu(caixa(p + d * (l - 0.8 * k) + X @ A(0.85 * k, 0, 0), (0.72 * k, 0.8 * k, 0.2 * k), 0.05, X), caixa(p + d * (l - 0.8 * k) + X @ A(1.25 * k, 0, 0), (0.5 * k, 0.2 * k, 0.5 * k), 0.02, X)), col, **o)

def claus():
    """El tauler de les claus. Hi són totes menys una, i se'n veu l'ombra a la fusta."""
    g = P_('preso', 46, 40, 42, 31); X = rot((0, 0, 1), -1.6); C = A(0, 11.4, 1.3)
    for i, y in enumerate((4.3, 0.0, -4.3)): c1 = ('#7a5a3e', '#846345', '#735338')[i]; g.posa(g.nom('p_'), cares(rugos(caixa(C + X @ A(0.2 * (i - 1), y, 0), (9.4, 2.08, 0.6), 0.2, X), 0.10, 1.6, i), 2.0, 0.16, i, bloc=True), c1, w=0.72, res=0.18, pell=taques(c1, FU2, 1.8, 0.18, i + 3, 0.14, (3.4, 0.5, 0.5)))
    [g.posa(g.nom('t_'), caixa(C + X @ A(x, 0, 0.75), (0.85, 6.6, 0.3), 0.12, X), FER, **ferro(int(x) + 9)) for x in (-8.0, 8.0)]; [clau(g, C + X @ A(x, y, 1.1), r=0.4) for x in (-8.0, 8.0) for y in (-4.6, 0, 4.6)]
    P_c = C + X @ A(2.5, 5.0, 0.62); [g.raya([P_c + X @ A(*v, 0.1) for v in L], 0.62, marge=1.0, c='#a98a64', a=0.95) for L in ([(0.9 * np.sin(t), -1.0 + 0.9 * np.cos(t)) for t in np.linspace(0, 6.28, 14)], [(0, -1.9), (0, -5.4)], [(0, -4.4), (1.2, -4.4)], [(0, -5.3), (1.2, -5.3)])]
    for i, (x, l, col, a) in enumerate(((-5.6, 6.0, '#9aa1ab', 3), (-2.9, 5.0, OR, -5), (-0.2, 6.8, '#7f8791', 2), (2.5, 0, 0, 0), (5.4, 5.6, '#b9914c', -3))):
        h = C + X @ A(x, 5.0, 0.6); g.posa(g.nom('g_'), tub([h, h + A(0, -0.1, 1.0), h + A(0, 0.5, 1.4)], 0.24, k=0.1), '#a2aab4', w=0.42, res=0.1)
        if l: clauet(g, h + A(0, 0.1, 1.0), l, col, a)
    for i, (x, l, col, a) in enumerate(((-4.4, 4.6, OR, 4), (-1.4, 4.0, '#9aa1ab', -4), (4.0, 4.8, '#7f8791', 5))): h = C + X @ A(x, -2.2, 0.6); g.posa(g.nom('g_'), tub([h, h + A(0, -0.1, 1.0), h + A(0, 0.5, 1.4)], 0.24, k=0.1), '#a2aab4', w=0.42, res=0.1); clauet(g, h + A(0, 0.1, 1.0), l, col, a, 0.9)
    return g

def cep():
    """Un cep: dos taulons amb tres forats. El del mig és pel coll."""
    g = P_('preso', 47, 42, 42, 31); X = rot((0, 0, 1), 2.4); C = A(0, 11.2, 1.8); H = [(0, 2.5), (-5.6, 1.35), (5.6, 1.35)]; f = [torn([(0, -3), (r, -3), (r, 3), (0, 3)], C + X @ A(x, 0, 0), X @ rot((1, 0, 0), 90)) for x, r in H]
    for i, y in enumerate((2.75, -2.75)): c1 = ('#7d5d41', '#71533a')[i]; g.posa(g.nom('p_'), cares(rugos(treu(caixa(C + X @ A(0, y, 0), (10.2, 2.62, 1.05), 0.35, X), *f, k=0.25), 0.12, 1.6, i + 2), 2.2, 0.2, i, bloc=True), c1, w=0.8, res=0.17, pell=taques(c1, FU2, 1.8, 0.18, i + 5, 0.14, (3.4, 0.5, 0.5)))
    [g.posa(g.nom('f_'), torn([(0, 0), (r + 0.2, 0), (r + 0.2, 0.2), (0, 0.2)], C + X @ A(x, 0, -1.0), X @ rot((1, 0, 0), 90)), '#070c10', w=0, emet=0.9, res=0.25) for x, r in H]; [g.posa(g.nom('b_'), caixa(C + X @ A(9.3 * e, 0, 1.1), (0.8, 5.6, 0.28), 0.1, X), FER, **ferro(6 + e)) for e in (-1, 1)]; [clau(g, C + X @ A(9.3 * e, y, 1.5), r=0.4) for e in (-1, 1) for y in (-4.4, -1.4, 1.4, 4.4)]
    [g.raya([C + X @ A(x + np.sin(t) * r * 1.18, np.cos(t) * r * 1.18, 1.2) for t in np.linspace(a, a + 1.5, 8)], 0.3, marge=0.8) for (x, r), a in zip(H, (0.6, 2.2, 3.6))]
    k = C + X @ A(9.3, -6.6, 1.9); g.posa('ar', tubm(np.array([k + A(0.95 * np.sin(t), 1.3 + 1.2 * np.cos(t), 0) for t in np.linspace(-1.75, 1.75, 18)]), 0.28, 8), '#a2aab4', w=0.45, brill=0.45); g.posa('ca', rugos(caixa(k + A(0, -0.4, 0), (1.5, 1.45, 0.7), 0.4), 0.05, 1.2, 3), OR, w=0.62, brill=0.45, res=0.13); g.posa('pa', U(esfera(k + A(0, -0.2, 0.7), 0.34), con(k + A(0, -0.3, 0.7), k + A(0, -1.1, 0.65), 0.18, 0.3), k=0.05), '#141014', w=0, pla=1, res=0.08)
    [cadena(g, g.nom('c_'), [C + X @ A(6.6 * e, 5.2, 0.4), A(4.4 * e, 20.6, 1.6)], '#8b939d', 0.8, w=0.42) for e in (-1, 1)]; [clau(g, (4.4 * e, 21.0, 1.2), r=0.6) for e in (-1, 1)]; return g

def palla():
    """El jaç d'algú: palla vella, una escudella i la cullera amb què gratava."""
    g = T_('preso', 78, 46, 40, 20); R = g.rg
    for i in range(150):
        a = R.uniform(0, 6.28); r = np.sqrt(R.random()); x, y = -2.6 + 12.5 * r * np.cos(a), 0.6 + 7.4 * r * np.sin(a); b = R.normal(0.25, 0.55); l = R.uniform(2.2, 4.6); h = 0.25 + 1.5 * (1 - r) * R.random(); d = A(np.cos(b) * l, R.uniform(-0.3, 0.5), np.sin(b) * l); p = qt(x, y, h)
        g.posa(g.nom('t_'), tubm(corba([p - d, p + A(0, 0.35, 0), p + d], pas=4), 0.30, 5), ('#9c8a56', '#7f6f45', '#ae9d68', '#6b5c39')[i % 4], w=0.34, canto=0.5)
    e = qt(11.6, 3.2, 0); g.posa('es', torn([(0, 0.2), (1.8, 0.2), (3.2, 1.3), (3.6, 2.4), (3.2, 2.5), (2.6, 1.5), (0, 1.0)], e), '#8d8f94', w=0.6, brill=0.3, res=0.15, pell=taques('#949ba2', '#5d6670', 1.6, 0.2, 5, 0.14)); g.posa('so', torn([(0, 1.0), (2.5, 1.35), (2.5, 1.5), (0, 1.5)], e), '#5a4a35', w=0.3, res=0.16)
    c = qt(6.4, 9.4, 0.4); v = A(0.9, 0, -0.3); g.posa('cu', U(con(c, c + v * 4.6, 0.36, 0.3), ovoide(c - v * 1.1, (1.45, 0.42, 0.95), rot((0, 1, 0), 18)), k=0.3), '#a2aab4', w=0.5, brill=0.4, res=0.12); return g

def comptes():
    """Dies comptats al terra, de cinc en cinc. L'última ratlla és més llarga que les altres."""
    g = T_('preso', 79, 46, 40, 20); R = g.rg; n = 0
    for fil in range(3):
        for gr in range(4):
            if fil == 2 and gr == 3: continue
            x0, y0 = -14.5 + gr * 7.6 + R.uniform(-0.4, 0.4), -7.4 + fil * 6.6 + R.uniform(-0.4, 0.4); k = 5 if not (fil == 2 and gr == 2) else 3
            ratlla = lambda a, b, w: g.raya([qt(*(np.array(a) + (np.array(b) - np.array(a)) * t + R.uniform(-0.07, 0.07, 2)), 0.1) for t in np.linspace(0, 1, 9)], w, marge=9, c='#a9bcc0', a=0.85)
            for i in range(min(4, k)): a = R.uniform(-0.3, 0.3); ratlla((x0 + i * 1.35 + a, y0 - 2.0), (x0 + i * 1.35 - a, y0 + (4.4 if k == 3 and i == 2 else 2.0) + R.uniform(-0.3, 0.3)), R.uniform(0.44, 0.62))
            if k == 5: ratlla((x0 - 1.0, y0 + 1.3), (x0 + 5.0, y0 - 1.2), 0.52)
    c = qt(9.8, 9.2, 0.5); g.posa('cl', con(c, c + A(3.4, 0.2, -1.6), 0.42, 0.08), '#a2aab4', w=0.5, brill=0.4, res=0.1); g.posa('cc', torn([(0, -0.2), (0.85, -0.2), (0.85, 0.2), (0, 0.2)], c, base(A(3.4, 0.2, -1.6))), '#a2aab4', w=0.45, res=0.1); [g.posa(g.nom('p_'), cares(ovoide(qt(x, y, 0.2), (r, r * 0.6, r)), 0.8, 0.3, i), g.pal['terra1'], w=0.4, res=0.12) for i, (x, y, r) in enumerate(((13.6, -5.4, 0.7), (-16.4, 5.0, 0.55), (6.6, 10.4, 0.45)))]; return g

def taula():
    """La taula del Carceller: una bóta amb un tauler. La partida de daus va quedar a mitges."""
    g = fig(48, 35, gir=-18, cap=27); B = 7.6; pe = taques('#7d5a3b', FU2, 1.6, 0.18, 9, 0.14, (0.5, 3.2, 0.5))
    g.posa('bo', torn([(0, 0), (B - 1.0, 0), (B, 3.0), (B + 0.35, 6.4), (B, 9.8), (B - 0.9, 12.4), (0, 12.4)], (0, 0, 0), suau=False), '#7d5a3b', w=1.05, res=0.2, pell=lambda V, N: pe(V, N) * (1 - 0.55 * ((np.arctan2(V[:, 0], V[:, 2]) * 11 / np.pi) % 1 < 0.08))[:, None])
    for i, (y, r) in enumerate(((2.2, B - 0.18), (9.9, B - 0.05))): g.posa('ce%d' % i, torn([(r - 0.15, -0.72), (r + 0.26, -0.72), (r + 0.34, 0.72), (r - 0.15, 0.72)], (0, y, 0)), FER, **ferro(i + 3, w=0.7)); [reblo(g, 'rb%d%d' % (i, j), ((r + 0.35) * np.sin(a), y, (r + 0.35) * np.cos(a)), (np.sin(a), 0, np.cos(a)), '#a2aab4', 0.36, 0.32) for j, a in enumerate((-0.5, 0.6))]
    T = rot((0, 1, 0), -14); R0 = 10.8; tau = torn([(0, 12.5), (R0, 12.5), (R0 + 0.2, 13.0), (R0, 14.0), (0, 14.0)])
    for i, (a, b) in enumerate(((-11.5, -5.6), (-5.4, 0.3), (0.5, 5.7), (5.9, 11.5))): c1 = ('#8c6a49', '#7d5c3e', '#94724f', '#81603f')[i]; g.posa('ta%d' % i, cares(rugos(comu(tau, caixa(T @ A(0, 13.2 + 0.1 * (i % 2), (a + b) / 2), (14, 1.4, (b - a) / 2), 0.15, T), 0.1), 0.08, 1.8, i), 2.2, 0.12, i, bloc=True), c1, w=0.85, res=0.19, pell=taques(c1, FU2, 1.8, 0.18, i + 4, 0.14, (3.4, 0.5, 0.6)))
    # el ciri, amb la cera escampada
    c = A(-4.6, 14.0, -2.6); g.posa('tc', rugos(torn([(0, 0), (3.1, 0), (2.9, 0.35), (1.4, 0.7), (0, 0.8)], c, ang=lambda a, r, y: 1 + 0.16 * np.sin(3 * a + 1)), 0.08, 1.0, 3), CERA, w=0.55, res=0.14, pell=taques(CERA, CERA2, 1.6, 0.2, 4, 0.2)); m = ciri(g, c + A(0, 0.4, 0), 4.6, 1.35, 4.6, 3, nom='ci'); g.fanal(m + A(0, 0, 1.0), '#ff9a48', 0.9, 7); g.glow(m, 8.0, '#ff8a32', 0.42); g.glow(m, 3.6, '#ffd894', 0.40)
    # la gerra, els daus i una clau
    j = A(4.8, 14.0, -2.2); g.posa('ge', torn([(0, 0), (2.2, 0), (2.3, 0.5), (1.9, 1.4), (2.05, 4.0), (2.3, 4.6), (1.95, 4.6), (1.7, 3.6), (0, 3.2)], j), '#8d949b', w=0.75, brill=0.4, res=0.14, pell=taques('#969da4', '#5d6670', 1.6, 0.22, 5, 0.14)); g.posa('ga', tubm(corba([j + A(1.9, 3.9, 0.6), j + A(3.7, 3.6, 1.0), j + A(3.6, 1.6, 1.0), j + A(2.0, 1.0, 0.6)], pas=7), 0.42, 8), '#8d949b', w=0.6, brill=0.4)
    for i, (x, z, a) in enumerate(((-0.6, 4.6, 24), (2.4, 5.4, -18))): X = rot((0, 1, 0), a); p = A(x, 14.95, z); g.posa('da%d' % i, caixa(p, (0.95, 0.95, 0.95), 0.22, X), '#d9cdb4', w=0.62, res=0.1); [g.posa('dp%d%d' % (i, k), esfera(p + X @ A(*v), 0.2), '#221a18', w=0, res=0.06) for k, v in enumerate(((0, 0.92, 0), (-0.45, -0.4, 0.92), (0.45, 0.4, 0.92), (0, 0, 0.92))[: 1 if i else 4] + (((-0.4, 0.4, 0.92), (0.4, -0.4, 0.92)) if i else ()))]
    k = A(-6.0, 14.3, 4.2); d = A(0.94, 0, 0.34); g.posa('ka', anella(k, 1.2, 0.32, (0.05, 1, 0.1)), OR, w=0.55, brill=0.4, res=0.1); g.posa('kb', con(k + d * 1.2, k + d * 4.6, 0.32, 0.32), OR, w=0.55, brill=0.4, res=0.1); g.posa('kc', caixa(k + d * 4.0 + A(-0.34, 0, 0.94) * 0.8, (0.7, 0.2, 0.7), 0.05, rot((0, 1, 0), -20)), OR, w=0.5, brill=0.4, res=0.1)
    # el tamboret, tombat
    s = A(12.2, 3.9, 5.4); X = rot((0, 0, 1), -74) @ rot((0, 1, 0), 30); g.posa('sa', cares(rugos(torn([(0, -0.8), (3.7, -0.8), (3.9, 0), (3.7, 0.8), (0, 0.8)], s, X), 0.08, 1.6, 4), 2.0, 0.14, 4), '#7a593c', w=0.8, res=0.16, pell=taques('#84623f', FU2, 1.6, 0.18, 3, 0.14)); [g.posa('sp%d' % i, con(s + X @ A(2.2 * np.sin(a), -0.6, 2.2 * np.cos(a)), s + X @ A(3.3 * np.sin(a), -6.0, 3.3 * np.cos(a)), 0.62, 0.52), '#6b4d33', w=0.65, res=0.13) for i, a in enumerate((0.4, 2.5, 4.6))]
    return g

def barrots(v=0):
    """Una reixa que surt de terra. 0, amunt; 1, avall: se'n veu el carril i les puntes. 2 i 3, igual però posada de dalt a baix de la sala."""
    dret, baix = v >= 2, v % 2; g = Figura(gir=0, cap=40, D=1e5, U=96 if dret else 88, y0=60 if dret else 54); L = 47.0 if dret else 30.6; n = 9 if dret else 7; H = 19.5; R = np.random.default_rng(5)
    Q = (lambda t, y, z=0.0: A(z, y, t)) if dret else (lambda t, y, z=0.0: A(t, y, z)); h = (lambda t, y, z: (z, y, t)) if dret else (lambda t, y, z: (t, y, z)); F = lambda s_, **o: ferro(s_, 2.6, **{**dict(w=0.95, res=0.2, brill=0.4), **o})
    g.posa('bu', caixa(Q(0, 0.1, 0), h(L - 1, 0.2, 2.1), 0.05), '#070b0e', w=0, emet=0.9, res=0.3); [g.posa('ll%d' % e, cares(rugos(caixa(Q(0, 0.75, 3.0 * e), h(L, 0.85, 1.05), 0.2), 0.08, 1.6, 4 + e), 2.4, 0.16, 3 + e, bloc=True), FER, **F(6 + e)) for e in (-1, 1)]
    t = -L
    while t < L - 1:   # pedres que encaixen el carril a terra
        l = R.uniform(9, 14); b = L if L - t - l < 5 else t + l; [g.posa('p%d%d' % (int(t * 10), e), cares(rugos(caixa(Q((t + b) / 2 + R.uniform(-0.4, 0.4), 0.35, 5.7 * e), h((b - t) / 2 - 0.35, 0.6, 1.5), 0.4), 0.12, 1.6, int(t) + 60 + e), 2.4, 0.3, int(t) + 50 + e, bloc=True), '#66787c', w=0.7, res=0.24, pell=taques('#6a7c80', '#46565c', 2.6, 0.2, int(t) + 50, 0.16)) for e in (-1, 1)]; t = b
    [g.posa('ca%d' % e, cares(rugos(caixa(Q((L - 0.6) * e, 1.1, 0), h(1.9, 1.35, 4.9), 0.35), 0.08, 1.6, 7 + e), 2.4, 0.16, 3 + e, bloc=True), FER, **F(9 + e)) for e in (-1, 1)]
    ts = np.linspace(-L + 6.0, L - 6.0, n)
    if baix: [g.posa('b%d' % i, con(Q(t, -0.6), Q(t, 2.6), 1.45, 0.08), '#8d96a1', w=0.7, brill=0.5, res=0.15) for i, t in enumerate(ts)]; return g
    X = rot((0, 1, 0), 45)
    for i, t in enumerate(ts): g.posa('b%d' % i, caixa(Q(t, (H - 2) / 2), (0.98, (H - 2) / 2 + 0.6, 0.98), 0.12, X), FER, **F(i + 3)); g.posa('n%d' % i, torn([(0, -0.6), (1.7, -0.5), (1.9, 0), (1.7, 0.5), (0, 0.6)], Q(t, H - 1.8)), FER, **F(i + 13, w=0.75)); g.posa('u%d' % i, comu(con(Q(t, H - 1.6), Q(t, H + 4.6), 1.75, 0.05), caixa(Q(t, H + 1), (1.25, 9, 1.25), 0.05, X)), '#9aa3ae', w=0.85, brill=0.5, res=0.16)
    for j, y in enumerate((5.4, H - 5.0)): g.posa('t%d' % j, rugos(caixa(Q(0, y, 1.05), h(L - 1.6, 1.05, 0.5), 0.2), 0.06, 1.8, j) if not dret else rugos(caixa(Q(0, y, 1.05), (0.5, 1.05, L - 1.6), 0.2), 0.06, 1.8, j), FER, **F(j + 21)); [reblo(g, 'r%d%d' % (i, j), Q(t, y, 1.6), (1, 0.2, 0) if dret else (0, 0, 1), '#aab2bd', 0.62, 0.36) for i, t in enumerate(ts)]
    [g.posa('po%d' % e, U(con(Q((L - 1.4) * e, 0), Q((L - 1.4) * e, H - 1.0), 1.55, 1.45), torn([(0, -0.6), (2.0, -0.5), (2.2, 0), (2.0, 0.5), (0, 0.6)], Q((L - 1.4) * e, H - 0.6)), esfera(Q((L - 1.4) * e, H + 1.6), 1.75), k=0.2), FER, **F(30 + e)) for e in (-1, 1)]; return g

def gabia():
    """Una gàbia caiguda del sostre, amb la cadena rebentada."""
    g = fig(46, 37, gir=-14, cap=28); X = rot((0, 0, 1), 3.5) @ rot((1, 0, 0), 2); O = A(0, 0.4, 0); P = lambda *v: O + X @ A(*v); R0, H = 10.2, 14.0; F = lambda s_, **o: ferro(s_, 2.2, **{**dict(w=0.85, res=0.18), **o})
    g.posa('ba', cares(rugos(torn([(0, 0), (R0 + 0.6, 0), (R0 + 0.9, 0.8), (R0 + 0.5, 1.7), (0, 1.5)], O, X), 0.08, 1.8, 4), 2.4, 0.14, 4), FER, **F(4))
    for i in range(12):
        a = 2 * np.pi * i / 12 + 0.13; d = A(np.sin(a), 0, np.cos(a)); C = corba([P(*(d * R0 + A(0, 0.8, 0))), P(*(d * R0 + A(0, H * 0.5, 0))), P(*(d * R0 + A(0, H, 0))), P(*(d * R0 * 0.70 + A(0, H + 4.2, 0))), P(*(d * 0.9 + A(0, H + 6.6, 0)))], pas=8); g.posa('b%d' % i, tubm(C, 0.66, 9), FER, **F(i + 5, w=0.7))
    for j, (y, r) in enumerate(((H * 0.5, 0.62), (H, 0.72))): g.posa('a%d' % j, anella(P(0, y, 0), R0, r, X @ A(0, 1, 0)), FER, **F(j + 20, w=0.75)); [reblo(g, 'r%d%d' % (i, j), P((R0 + 0.6) * np.sin(a), y, (R0 + 0.6) * np.cos(a)), X @ A(np.sin(a), 0, np.cos(a)), '#a2aab4', 0.5, 0.34) for i, a in enumerate(2 * np.pi * np.arange(12) / 12 + 0.13) if np.cos(a) > -0.2]
    g.posa('cu', torn([(0, -0.8), (1.9, -0.7), (2.1, 0), (1.7, 0.8), (0, 1.0)], P(0, H + 6.8, 0), X), FER, **F(31)); g.posa('an', anella(P(0, H + 9.4, 0), 1.75, 0.5, (0.25, 0, 1)), FER, **F(32)); cadena(g, 'c', corba([P(0.4, H + 10.9, 0.3), P(3.2, H + 9.6, 1.6), P(5.4, H + 5.4, 4.0), P(6.6, H + 1.6, 6.6)], pas=8), '#8b939d', 1.5, w=0.6)
    for i, (x, z, r) in enumerate(((-12.6, 3.4, 1.5), (-10.0, 8.6, 1.1), (11.8, 6.6, 1.7), (7.0, 11.6, 1.0), (13.6, 1.0, 0.9))): g.posa('p%d' % i, comu(cares(rugos(ovoide((x, r * 0.5, z), (r, r * 0.8, r)), 0.1, 1.2, i), 1.4, 0.4, i), pla((0, 0, 0), (0, -1, 0))), '#66787c', w=0.65, res=0.14)
    return g

FA = dict(sala=sala, forat=forat, porta=porta, llum=llum, llum_c=lambda: llum(True), reixeta=reixeta, claus=claus, cep=cep, palla=palla, comptes=comptes, taula=taula, b0=lambda: barrots(0), b1=lambda: barrots(1), b2=lambda: barrots(2), b3=lambda: barrots(3), gabia=gabia)
def fes(v): return FA[v]()
NOMS = {'sala_preso': 'sala', 'forat_preso': 'forat', 'porta_preso': 'porta', 'llum_ciris': 'llum', 'llum_ciris_c': 'llum_c', 'paret_reixeta': 'reixeta', 'paret_claus': 'claus', 'paret_cep': 'cep', 'terra_palla': 'palla', 'terra_comptes': 'comptes', 'roca_preso': 'taula', 'barrots': 'b0', 'barrots_baix': 'b1', 'barrots_dret': 'b2', 'barrots_dret_baix': 'b3', 'gabia': 'gabia'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
