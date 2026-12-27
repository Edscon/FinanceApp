# La Geoda de l'Eixam: una mina que va anar a parar a dins d'una geoda. Uns hi van cavar, una dona d'aigua hi té la bassa, els menairons hi treballen
# i algú s'hi va fer portar tots els miralls. Els cristalls ho van tornant a cobrir tot. Mateixa mirada i mateixa mida que les peces del camp de nit.
from fig_vila import *
from fig_farga import biga, acer, ferro_, ACER, ACER2
from fig_equip1 import st
from fig_portals import BUIT

RO1, RO2_ = '#665a84', '#3a3152'                      # la roca de la geoda
VIO = ('#7e52d8', '#9a70ec', '#6239b4', '#b18cf6')    # amatista
FUM = ('#77718f', '#968fae', '#5e5875', '#aca6c0')    # quars fumat
PAL_ = ('#b9a8ea', '#d3c8f6', '#9a86d6', '#c5b6f0')   # espat clar, gairebé blanc
AIG = ('#123c4c', '#2f8f9c', '#a6f2ea')               # l'aigua de la bassa
ORV, ORV2 = '#c99a48', '#7d5a34'                      # or vell dels marcs
AGA = [(0, '#d9c9fb'), (0.10, '#8466c8'), (0.20, '#e9e1ff'), (0.30, '#9d84dc'), (0.44, '#5e4696'), (0.54, '#cbb8f0'), (0.64, '#6a50a4'), (0.80, '#463470'), (1.0, '#5a4c78')]

def terg(g, c, r, s, w=0.85): g.posa(g.nom('m_'), comu(cares(rugos(ovoide(c, r), 0.32, 2.0, s), 1.5, 0.22, s), TERRA), '#453c5c', w=w, res=0.17, pell=taques('#4b4163', '#332b47', 2.0, 0.12, s, 0.2))
def roca_(g, c, r, s, T=None, w=1.0, a=RO1, b=RO2_, amp=0.5): g.posa(g.nom('r_'), roc(c, r, s, amp), a, w=w, res=0.15, pell=pedra(a, b, s=s))
def vid(g, p, d, l, r, s, cols=VIO, emet=0.2, n=6, w=0.9, punta=0.42, brill=0.65): g.posa(g.nom('v_'), gemma(A(*p), d, l, r, n, s, punta=punta), cols[s % len(cols)], w=w, brill=brill, emet=emet)
def pom(g, o, L, cols=VIO, emet=0.2, s0=1, **k):
    """Un pom de cristalls: (x, z, inclinació, llarg, radi)."""
    for i, (x, z, a, l, r) in enumerate(L): vid(g, A(*o) + A(x, 0, z), (a, 1, 0.10 + 0.07 * z), l, r, s0 + i, cols, emet, **k)
def bandes(d, B=AGA): X = np.array([b[0] for b in B]); C = np.array([hexa(b[1]) for b in B]); return np.stack([np.interp(d, X, C[:, i]) for i in range(3)], 1)

def gran():
    """Una geoda partida, més alta que una persona: pedra per fora, àgata al tall i, a dins, tot de cristalls que miren cap a qui s'hi acosta."""
    g = cosa(94, 80, gir=-14, cap=20); R = np.random.default_rng(4); terg(g, (0, 0, 2.0), (27, 1.6, 15), 5)
    c = A(0, 18.0, -4.0); T = rot((0, 0, 1), -8) @ rot((1, 0, 0), -10); q = lambda *v: c + T @ A(*v); ri = A(16.4, 14.4, 15.0); f = q(0, 0, 5.4)
    tall = pla(f, T @ A(0, 0, 1)); fora = comu(cares(rugos(ovoide(c, (22.4, 20.0, 17.0), T), 0.7, 5.0, 6), 3.4, 0.7, 7), tall); cor = cares(rugos(ovoide(c, tuple(ri), T), 0.3, 3.0, 8), 2.4, 0.4, 9)
    def pell(V, N):
        L = (V - c) @ T; C = pedra(RO1, RO2_, s=5)(V, N); r = np.hypot(L[:, 0] / 22.4, L[:, 1] / 20.0) + 0.02 * soroll3(V * 0.3, 5); k = np.clip((r - 0.66) / 0.30, 0, 1); t = st(4.6, 5.3, L[:, 2])[:, None]; d = st(0.78, 0.74, np.linalg.norm(L / ri, axis=1) * 0.76)[:, None]; C = C + (bandes(k) - C) * t; return C + (hexa('#2c2048') - C) * d
    g.posa('ge', comu(treu(fora, cor), pla((0, 0.0, 0), (0, -1, 0))), RO1, w=1.25, res=0.24, rev='#241a3c', pell=pell)
    n = 0
    for i in range(150):
        a = i * 2.39996; h = 1 - 2 * (i + 0.5) / 150; u = A(np.cos(a) * np.sqrt(1 - h * h), h, np.sin(a) * np.sqrt(1 - h * h))
        if u[2] > 0.26: continue
        p = u * ri * 0.97; w_ = q(*p)
        if w_[1] < 1.0: continue
        d = -u + A(R.uniform(-0.3, 0.3), R.uniform(-0.3, 0.3), 0.75); k = 0.75 + 0.6 * R.random(); lluny = -u[2]
        g.posa(g.nom('v_'), gemma(w_ - T @ u * 0.0, T @ d, (4.4 + 2.6 * lluny) * k, 1.35 * k, 5, i, punta=0.5), mescla(VIO[i % 4], '#ffd9ff', 0.12 * R.random()), w=0.6, brill=0.7, emet=0.2 + 0.18 * lluny, res=0.14); n += 1
    for x, z, r, s in ((-19, 7, 4.6, 3), (20.0, 5, 5.4, 5), (15.0, 10.5, 2.8, 7), (-13.4, 11.4, 2.4, 8)): roca_(g, (x, r * 0.5, z), (r, r * 0.8, r * 0.9), s)
    pom(g, (-20.6, 2.4, 6.4), ((0, 0, -0.5, 7.4, 1.4), (1.8, 0.6, -0.1, 6.0, 1.2))); pom(g, (19.6, 2.8, 6.0), ((0, 0, 0.1, 9.4, 1.7), (2.4, 0.4, 0.6, 7.2, 1.4), (-2.2, 1.0, -0.4, 5.2, 1.1)), s0=6)
    g.glow(q(0, -1, 3), 21, '#b48cff', 0.42); g.glow(q(0, -3, 6), 10, '#ffc4ff', 0.26); g.fanal(q(0, -2, 5), '#b48cff', 0.9, 16); return g

def fulles():
    """Bigues d'espat: cristalls clars més llargs que un arbre, creuats com si haguessin caigut del sostre."""
    g = cosa(74, 66, gir=-14); terg(g, (0, 0, 1.6), (17, 1.4, 10), 6); roca_(g, (0, 1.6, 0), (12.6, 4.4, 8.4), 9); roca_(g, (10.6, 1.4, 4.4), (4.4, 3.0, 3.6), 4)
    for i, (x, z, dx, dz, l, r) in enumerate(((-1.0, -1.0, 0.16, -0.05, 45, 2.9), (4.4, 0.4, 0.62, 0.05, 35, 2.5), (-5.4, 0.8, -0.60, 0.06, 33, 2.5), (1.8, 3.0, -0.16, 0.22, 26, 2.2), (7.8, 3.0, 1.15, 0.2, 22, 1.9), (-8.4, 3.0, -1.25, 0.2, 20, 1.8), (-2.6, 4.8, -0.42, 0.4, 15, 1.6), (5.0, 5.0, 0.40, 0.5, 13, 1.5))): vid(g, (x, 1.4, z), (dx, 1, dz), l, r, i + 3, PAL_, 0.16, n=4 if i < 5 else 5, w=1.0, punta=0.16)
    pom(g, (-7.0, 1.4, 6.4), ((0, 0, -0.6, 7.0, 1.2), (2.0, 0.6, -0.1, 5.4, 1.1), (15.4, -1.0, 0.7, 6.4, 1.2)), VIO, 0.24)
    g.glow(A(0, 14, 5), 20, '#cdbcff', 0.30); g.fanal(A(0, 5, 9), '#b79cff', 0.6, 10); return g

def ram():
    """Quars fumat entre dues pedres: apagat i gris, perquè no es confongui amb els cristalls que es poden trencar."""
    g = cosa(44, 36); terg(g, (0, 0, 1.0), (10.4, 1.1, 7), 3); roca_(g, (-3.4, 1.6, -0.6), (5.8, 3.6, 4.8), 4); roca_(g, (5.0, 1.2, 1.4), (4.4, 2.8, 3.8), 6)
    pom(g, (0.6, 1.4, 0.6), ((0, 0, 0.06, 17.0, 2.4), (-3.2, 0.6, -0.40, 13.4, 2.0), (3.6, 0.2, 0.46, 13.0, 2.0), (-1.2, 3.2, -0.14, 9.0, 1.6), (2.8, 3.4, 0.34, 7.6, 1.4), (-5.8, 2.2, -0.95, 8.0, 1.4), (6.4, 2.2, 1.05, 7.6, 1.4)), FUM, 0.03); return g

def llum_(g, p, k=0.62, s=1):
    """El fanal de mina, penjat del seu ganxo."""
    llanterna(g, 'll%d' % s, A(*p), np.eye(3), k, FER, ('#ffd27a', '#ff9a3a', '#fff2c8'), 1.0, posts=4, w=0.75)

def estintol():
    """Un estintol: dos peus drets i una biga que aguanten un tros de sostre que ja no hi és. El fanal encara crema."""
    g = cosa(72, 62, gir=-14); terg(g, (0, 0, 1.4), (20, 1.2, 8), 4); H = 30.0
    post(g, A(-13.4, 0, 0), A(-11.6, H, 0), 1.9, 5, 1.7, w=1.05); post(g, A(13.8, 0, 0.4), A(12.2, H, 0), 1.9, 8, 1.7, w=1.05); post(g, A(-18.4, H + 1.9, 0.4), A(18.0, H + 0.6, -0.2), 2.0, 11, 1.8, w=1.1)
    post(g, A(-12.0, H - 9.0, 0.6), A(-4.4, H + 0.2, 0.6), 1.0, 14, 0.9, w=0.85); post(g, A(12.6, H - 9.0, 0.6), A(5.0, H - 0.4, 0.6), 1.0, 16, 0.9, w=0.85)
    for x, s in ((-12.2, 3), (12.4, 5)): g.posa(g.nom('co'), torn([(0, -0.7), (2.3, -0.7), (2.3, 0.7), (0, 0.7)], A(x, H - 3.0, 0)), FER, w=0.6, res=0.1, brill=0.35, pell=ferro_(s, 0.3))
    # les pedres que aguanta, i els cristalls que li han crescut a sobre
    for i, (x, y, r) in enumerate(((-9.0, H + 5.4, 4.8), (-1.0, H + 5.6, 5.4), (7.4, H + 4.6, 4.4), (13.4, H + 3.6, 2.8), (-14.6, H + 4.4, 2.8), (3.2, H + 9.4, 3.4), (-5.4, H + 9.4, 3.0))): roca_(g, (x, y, -0.6 + (i % 2) * 0.8), (r, r * 0.78, r * 0.86), 5 + i)
    pom(g, (-2.6, H + 9.0, 1.4), ((0, 0, -0.1, 10.0, 1.6), (2.8, 0, 0.35, 7.8, 1.4), (-2.6, 0.2, -0.6, 7.0, 1.3)), VIO, 0.24); pom(g, (13.0, 0.6, 3.4), ((0, 0, 0.2, 9.0, 1.5), (2.2, 0.4, 0.7, 6.6, 1.2), (-2.0, 0.6, -0.4, 5.4, 1.1)), VIO, 0.24, s0=5)
    P = A(1.4, H - 1.4, 1.6); g.posa('gx', tubm(corba([P + A(0, 1.0, 0), P + A(0, -1.6, 0.3), P + A(0.2, -3.0, 0.3)], pas=5), 0.24, 6), FER, w=0.45, res=0.08); llum_(g, P + A(0.2, -9.0, 0.3), 0.80); g.glow(P + A(0, -7, 3), 13, '#ffb35a', 0.4); g.fanal(P + A(0, -7, 4), '#ffb35a', 0.7, 12); return g

def cabria():
    """El torn del pou: la corda encara és enrotllada i la galleda va pujar plena. Ningú no la va buidar."""
    g = cosa(66, 54, gir=-14); terg(g, (0, 0, 1.6), (18, 1.2, 11), 6); H = 21.0
    for z in (-7.4, 7.4): biga(g, A(-12.6, 1.4, z), A(12.6, 1.4, z), 1.5, 1.2, int(z) + 9, n=(0, 1, 0), c=FUS, c2=FUS2)
    for x in (-10.4, 10.4): biga(g, A(x, 1.8, -8.4), A(x, 1.8, 8.4), 1.5, 1.2, int(x) + 13, n=(0, 1, 0), c=FUS, c2=FUS2)
    g.posa('ne', torn([(0, 0.5), (8.4, 0.5), (8.4, 0.9), (0, 0.9)], ang=lambda a, r, y: 1 / np.maximum(np.abs(np.cos(a)), np.abs(np.sin(a))) * 0.9), '#0d0a14', w=0, res=0.2, ombra=0)
    for x in (-12.0, 12.0): post(g, A(x, 1, -6.4), A(x * 0.98, H + 2.4, -0.4), 1.15, int(x) + 20, 1.0); post(g, A(x, 1, 6.4), A(x * 0.98, H + 2.4, 0.4), 1.15, int(x) + 23, 1.0)
    g.posa('tm', cares(rugos(con((-10.6, H, 0), (10.6, H, 0), 2.6, 2.6), 0.08, 1.2, 4), 1.4, 0.06, 5, bloc=True), FUS, w=0.95, res=0.14, pell=fusta_(FUS, FUS2, 5, (1, 0, 0))); g.posa('ex', con((-15.4, H, 0), (15.6, H, 0), 0.7, 0.7), FER, w=0.6, brill=0.35, res=0.1)
    t = np.linspace(0, 1, 260); g.posa('cr', tubm(np.stack([-5.4 + 9.0 * t, H + 3.0 * np.cos(t * 6.283 * 9), 3.0 * np.sin(t * 6.283 * 9)], 1), 0.52, 6), '#c2a777', w=0.5, res=0.1, pell=taques('#c2a777', '#8d7a58', 0.8, 0.2, 4, 0.2)); g.posa('cb', tubm(np.array([A(3.6, H - 0.4, 3.0), A(3.4, 14.4, 3.2)]), 0.48, 6), '#c2a777', w=0.5, res=0.1)
    tros(g, (15.4, H, 0), (15.8, H - 6.6, 1.6), 0.7, 31, w=0.7, c=FUS, c2=FUS2); tros(g, (15.6, H - 6.4, 1.6), (20.2, H - 6.2, 1.8), 0.75, 33, w=0.7, c=FUS, c2=FUS2)
    b = A(3.4, 5.0, 3.2); T = rot((0, 0, 1), 6); g.posa('ga', treu(torn([(0, 0), (3.7, 0), (4.6, 6.4), (0, 6.4)], b, T), torn([(0, 0.8), (3.1, 0.8), (4.1, 7.4), (0, 7.4)], b, T)), FUS, w=0.95, res=0.13, rev='#2a201e', pell=fusta_(FUS, FUS2, 6, (0, 1, 0))); [g.posa(g.nom('gc'), aro(b + T @ A(0, y, 0), r, r + 0.35, 0.45, T), FER, w=0.55, res=0.1, brill=0.35, pell=ferro_(int(y * 3), 0.3)) for y, r in ((1.2, 3.85), (5.2, 4.4))]
    g.posa('gn', tubm(corba([b + T @ A(-4.5, 6.0, 0), b + T @ A(-3.0, 9.0, 0), b + T @ A(0, 10.2, 0), b + T @ A(3.0, 9.0, 0), b + T @ A(4.5, 6.0, 0)], pas=6), 0.3, 6), FER, w=0.5, res=0.09, brill=0.3); pom(g, b + T @ A(0, 4.4, 0), ((-1.6, 0.4, -0.4, 5.6, 1.3), (1.4, 0.2, 0.3, 6.4, 1.4), (0, 1.8, 0.0, 4.4, 1.1), (2.8, 1.2, 0.8, 4.0, 1.0)), VIO, 0.3); g.glow(b + A(0, 7, 3), 8, '#b48cff', 0.36)
    pom(g, (-15.6, 0.6, 4.0), ((0, 0, -0.3, 8.4, 1.5), (2.0, 0.6, 0.1, 6.2, 1.2), (-2.0, 0.8, -0.9, 5.6, 1.1)), VIO, 0.24, s0=4); pedres(g, ((15.0, 7.6, 2.0), (12.2, 9.4, 1.4))); return g

def pic_(g, a, b, k=1.0, s=1):
    """Un pic de miner: a, la punta del mànec; b, on hi ha el ferro."""
    a, b = A(*a), A(*b); d = (b - a) / np.linalg.norm(b - a); X = base(d, (0, 0, 1)); tros(g, a, b + d * 1.0 * k, 0.55 * k, 40 + s, w=0.7, c=FUS, c2=FUS2)
    for s_ in (-1, 1): g.posa(g.nom('pc'), tubm(corba([b, b + X @ A(3.4 * s_, 0.3, 0) * k, b + X @ A(7.0 * s_, -1.6, 0) * k], pas=6), np.linspace(1.0, 0.14, 13) * k, 7), ACER, w=0.75, brill=0.5, res=0.1, pell=acer(s + 3))
    g.posa(g.nom('pc'), cares(caixa(b, A(1.2, 1.1, 1.05) * k, 0.2, X), 1.0, 0.08, s), ACER2, w=0.65, brill=0.35, res=0.1)

def caixes():
    """Les caixes de la mena, claveteades per no tornar-les a obrir. Una ha petat: els cristalls de dins han continuat creixent."""
    g = cosa(46, 38); terg(g, (0, 0, 1.0), (12.4, 1.0, 8), 5); T = rot((0, 1, 0), 14); c = A(-3.4, 5.6, -0.6); q = lambda *v: c + T @ A(*v)
    g.posa('in', caixa(c, (6.4, 4.6, 4.8), 0.1, T), '#241c22', w=0.4, res=0.18, ombra=0)
    for y in (-3.6, 0.0, 3.6): post_(g, q(0, y, 5.0), A(6.8, 1.55, 0.4), T, int(y) + 8); post_(g, q(6.6, y, 0), A(0.4, 1.55, 5.0), T, int(y) + 18)
    for x in (-6.2, 6.2): post_(g, q(x, 0, 5.6), A(0.95, 5.2, 0.4), T, int(x) + 28); [reblo(g, g.nom('b_'), q(x, y, 6.1), T @ A(0, 0, 1), '#8a8692', 0.3) for y in (-3.6, 0, 3.6)]
    post_(g, q(-3.6, 6.6, -1.2), A(6.0, 0.4, 3.8), T @ rot((0, 0, 1), 24), 50); pom(g, q(1.4, 3.6, 0.8), ((0, 0, 0.15, 10.0, 1.8), (-3.0, 0.4, -0.3, 7.4, 1.5), (3.0, 0.2, 0.55, 8.0, 1.6), (0.6, 2.4, 0.1, 5.4, 1.2), (-1.8, 2.4, -0.4, 4.6, 1.1)), VIO, 0.26)
    c2 = A(8.6, 3.4, 3.0); T2 = rot((0, 1, 0), -18); g.posa('i2', caixa(c2, (3.7, 3.0, 3.4), 0.1, T2), '#241c22', w=0.4, res=0.16, ombra=0); [post_(g, c2 + T2 @ A(0, y, 3.6), A(4.0, 0.95, 0.3), T2, int(y * 3) + 60) for y in (-2.1, 0, 2.1)]; [post_(g, c2 + T2 @ A(-3.9, y, 0), A(0.3, 0.95, 3.6), T2, int(y * 3) + 70) for y in (-2.1, 0, 2.1)]; post_(g, c2 + A(0, 3.4, 0), A(4.2, 0.35, 3.8), T2, 77); post_(g, c2 + T2 @ A(0, 0, 4.1), A(0.7, 3.0, 0.25), T2 @ rot((0, 0, 1), 34), 78)
    pic_(g, (12.8, 0.4, 7.4), (8.8, 11.4, 6.0), 0.78, 3); g.glow(q(1, 8, 4), 9, '#b48cff', 0.34); return g

def aigua_(V, c=(0, 0), s=1.0): r = np.hypot(V[:, 0] - c[0], (V[:, 2] - c[1]) * 1.2); t = 0.5 + 0.5 * np.sin(r * 1.5 / s + 0.8 * soroll3(V * 0.2, 4)); k = st(13 * s, 2 * s, r); return hexa(AIG[0]) + (hexa(AIG[1]) - hexa(AIG[0])) * (0.35 + 0.65 * k)[:, None] + (hexa(AIG[2]) - hexa(AIG[1])) * (0.45 * k * t ** 4)[:, None]

def bassa():
    """La bassa de la goja. L'aigua fa claror tota sola; la pinta d'or és a la pedra on s'asseu."""
    g = cosa(76, 56, gir=-8, cap=30); f = lambda a, r, y: 1 + 0.08 * np.sin(2 * a + 1) + 0.05 * np.sin(3 * a + 2.4); R = np.random.default_rng(6); terg(g, (0, -0.4, 0.6), (26, 1.4, 16.4), 7)
    V_ = lambda sdf: sdf; T = np.diag(A(1.0, 1.0, 0.62)); g.posa('ai', torn([(0, 0.7), (21.0, 0.7), (21.0, 1.25), (0, 1.25)], (0, 0, 0), None, ang=lambda a, r, y: f(a, r, y) * 1 / np.sqrt(np.sin(a) ** 2 + (np.cos(a) / 0.64) ** 2)), AIG[1], w=0, res=0.22, emet=0.55, brill=0.8, ombra=0, pell=lambda V, N: aigua_(V, (1, 1), 1.35))
    for i in range(21):
        a = 2 * np.pi * i / 21 + R.uniform(-0.08, 0.08); k = f(a, 0, 0); r = R.uniform(2.5, 4.0); x, z = np.sin(a) * 22.4 * k, np.cos(a) * 14.2 * k; roca_(g, (x, r * 0.32, z), (r, r * 0.66, r * 0.8), 20 + i, w=0.85)
    for x, y in ((-17.4, -10.0), (18.6, -8.6), (21.6, 6.4), (-22.0, 4.6)): pom(g, (x, 1.4, y), ((0, 0, 0.2 * np.sign(x), 8.6, 1.5), (-2.0, 0.4, -0.35, 6.4, 1.2), (2.0, 0.6, 0.5, 6.0, 1.2)), PAL_ if x < 0 else VIO, 0.26, s0=int(abs(x)))
    # la pedra plana, la pinta i el mirallet
    roca_(g, (-7.4, 1.4, 10.8), (7.4, 2.6, 4.2), 51, w=1.0, a='#7d7198', b='#4a4066'); p = A(-8.0, 4.3, 11.4); Tp = rot((0, 1, 0), 24) @ rot((1, 0, 0), -78); g.posa('pi', caixa(p, (2.5, 0.65, 0.22), 0.2, Tp), ORV, w=0.55, brill=0.7, res=0.08); [g.posa(g.nom('pt'), con(p + Tp @ A(-2.1 + 0.6 * i, -0.5, 0), p + Tp @ A(-2.1 + 0.6 * i, -2.0, 0), 0.17, 0.10), ORV, w=0.35, brill=0.6, res=0.07) for i in range(8)]
    # dues estalagmites petites dins l'aigua i els cercles
    for x, z, h, r, s in ((11.0, -4.4, 12.0, 2.6, 3), (14.4, -1.8, 7.0, 1.9, 5), (7.8, -7.0, 6.0, 1.6, 6)): estala(g, (x, 0.8, z), h, r, s)
    for c, r in (((-3, 2), 4.0), ((-3, 2), 6.6), ((4.6, 5.0), 2.6)): g.raya([A(c[0] + np.cos(t) * r, 1.4, c[1] + np.sin(t) * r * 0.72) for t in np.linspace(0.3, 5.4, 34)], 0.34, c='#bff6ee', marge=0.8)
    g.glow(A(0, 3, 4), 22, '#5fe6e0', 0.36); g.fanal(A(0, 2, 3), '#5fe6e0', 0.9, 16); return g

def estala(g, p, h, r, s, a='#8a7da8', b='#4d4268'):
    """Una estalagmita: gota sobre gota, amb els plecs que fa la calç."""
    p = A(*p); R = np.random.default_rng(s); y = np.linspace(0, 1, 15); perf = [(0, 0)] + [(r * (1.25 * (1 - t) ** 0.8 + 0.20) * (1 + 0.12 * np.sin(t * 24 + s) * (1 - 0.5 * t)), h * t) for t in y] + [(0, h * 1.02)]
    g.posa(g.nom('e_'), cares(rugos(torn(perf, p, suau=False, ang=lambda q, rr, yy: 1 + 0.07 * np.cos(5 * q + s) + 0.04 * np.cos(9 * q + yy * 0.6)), 0.14, 1.6, s), 1.6, 0.10, s, bloc=True), a, w=1.0, res=0.16, pell=lambda V, N: (lambda t: hexa(b) + (hexa(a) - hexa(b)) * t + (hexa('#cfc4ec') - hexa(a)) * st(0.80, 1.0, t))(np.clip((V[:, 1] - p[1]) / h + 0.12 * soroll3(V * 0.6, s), 0, 1)[:, None])); return p + A(0, h, 0)

def estalagmites():
    """Tres estalagmites de la mateixa gotera. La gran encara és mullada."""
    g = cosa(58, 50); terg(g, (0, 0, 1.4), (14, 1.3, 9), 4); estala(g, (-1.0, 0, -1.6), 33.0, 5.0, 3); estala(g, (7.4, 0, 2.0), 20.0, 3.8, 5); estala(g, (-8.6, 0, 2.6), 14.0, 3.4, 8); estala(g, (2.4, 0, 6.0), 7.0, 2.2, 9)
    pom(g, (-4.6, 0.6, 6.0), ((0, 0, -0.3, 6.6, 1.2), (1.8, 0.6, 0.2, 5.0, 1.0)), VIO, 0.26); [g.posa(g.nom('go'), ovoide(A(x, y, z), (0.34, 0.6, 0.34)), AIG[2], w=0.3, emet=0.6, brill=0.9, res=0.07) for x, y, z in ((-1.0, 36.4, -1.2), (0.4, 24.0, 2.0), (8.0, 14.0, 5.0))]; g.glow(A(-3, 5, 7), 8, '#b48cff', 0.26); return g

def columna():
    """Una columna: el sostre i el terra es van trobar fa mil anys. Al mig s'ha partit, i del tall en surten cristalls."""
    g = cosa(92, 84, gir=-14, cap=18); terg(g, (0, 0, 1.6), (17, 1.6, 11), 6); H = 62.0; r = lambda y: 8.0 + 4.2 * np.exp(-y / 9) - 2.4 * np.exp(-((y - 33) / 15) ** 2) + 2.8 * np.exp(-(H - y) / 11) + 0.50 * np.sin(y * 0.42 + 0.8 * np.sin(y * 0.17)) + 0.16 * np.sin(y * 1.3)
    ang = lambda a, rr, yy: 1 + 0.075 * np.cos(7 * a + 0.05 * yy) + 0.04 * np.cos(12 * a + 1 + 0.08 * yy); per = [(0, 0)] + [(float(r(y)), float(y)) for y in np.linspace(0, H, 60)] + [(0, H)]; s = torn(per, ang=ang)
    n = A(0.34, 1, 0.10); n = n / np.linalg.norm(n); m0, m1 = A(0, 31.0, 0), A(0, 37.0, 0); pel = lambda V, N: (lambda t: hexa(RO2_) + (hexa('#8a7da8') - hexa(RO2_)) * t + 0.45 * (hexa('#c9bdea') - hexa('#8a7da8')) * st(0.80, 1.0, t))(np.clip(0.44 + 0.22 * np.cos(7 * np.arctan2(V[:, 0], V[:, 2]) + 0.05 * V[:, 1]) + 0.42 * soroll3(V * A(0.42, 0.16, 0.42), 5), 0, 1)[:, None])
    baix = comu(s, pla(m0, n)); dalt = comu(s, pla(m1, -n)); dalt = comu(dalt, cares(rugos(ovoide((0, 48, 0), (17, 13.6, 17)), 1.0, 3.4, 7), 3.6, 1.0, 5)); cor = cares(rugos(con((0, 26, 0), (0, 42, 0), 4.2, 4.0), 0.5, 2.0, 3), 2.0, 0.3, 4)
    g.posa('b', cares(rugos(baix, 0.16, 2.0, 5), 2.4, 0.12, 6, bloc=True), '#8a7da8', w=1.2, res=0.22, pell=pel); g.posa('d', cares(rugos(dalt, 0.16, 2.0, 8), 2.4, 0.12, 9, bloc=True), '#8a7da8', w=1.2, res=0.22, pell=pel); g.posa('c', cor, '#3a2c5c', w=0.8, res=0.18, emet=0.12)
    R = np.random.default_rng(8)
    for i in range(22): a = i * 2.39996; y = 29.4 + 9.4 * R.random(); d = A(np.sin(a), R.uniform(-0.3, 0.7), np.cos(a)); vid(g, A(np.sin(a) * 3.4, y - 0.34 * np.sin(a) * 3.4, np.cos(a) * 3.4), d, R.uniform(4.6, 9.0), R.uniform(0.9, 1.5), i, VIO, 0.3, n=5, w=0.7)
    pom(g, (-9.6, 0.8, 7.0), ((0, 0, -0.4, 10.0, 1.7), (2.6, 0.4, 0.1, 7.4, 1.4), (-2.4, 0.8, -1.0, 6.6, 1.3)), VIO, 0.24, s0=2); estala(g, (10.8, 0, 6.4), 9.6, 2.6, 4); g.glow(A(0, 34, 6), 14, '#c49cff', 0.42); g.fanal(A(0, 33, 9), '#b48cff', 0.8, 13); return g

# --- Els miralls de la Mirallera ---
def lluna(c, T, k, clar='#8fa0e0', fosc='#2f2c5e'):
    """El que es veu en un mirall: gris blau, amb la llum de través."""
    def f(V, N): L = (V - c) @ T / k; t = st(-13, 13, L[:, 1] + 0.7 * L[:, 0] + 1.2 * soroll3(V * 0.10, 4)); b = np.maximum(np.exp(-((L[:, 0] - L[:, 1] * 0.55 + 1.0) / 1.5) ** 2), 0.7 * np.exp(-((L[:, 0] - L[:, 1] * 0.55 - 3.4) / 0.7) ** 2)); return hexa(fosc) + (hexa(clar) - hexa(fosc)) * t[:, None] + (hexa('#eef0ff') - hexa(clar)) * (0.55 * b)[:, None]
    return f
def ov(rx, ry, n=48, m=1.0): t = np.linspace(0, 2 * np.pi, n, False); return np.c_[np.cos(t) * rx * m, np.sin(t) * ry * m]
def marc_(g, c, T, rx, ry, k=1.0, z=0.0, corona=True):
    """El marc daurat: un cordó ovalat amb fulles i, a dalt, una closca."""
    w = lambda x, y, d=0.0: c + T @ A(x, y, d + z); P = np.array([w(x, y) for x, y in np.r_[ov(rx, ry, 64), ov(rx, ry, 64)[:1]]]); g.posa(g.nom('mc'), tubm(P, 1.12 * k, 9), ORV, w=0.95, brill=0.55, res=0.12, pell=taques(ORV, ORV2, 1.8, 0.2, 5, 0.12)); g.posa(g.nom('mc'), tubm(np.array([w(x, y, 0.7 * k) for x, y in np.r_[ov(rx, ry, 64, 0.90), ov(rx, ry, 64, 0.90)[:1]]]), 0.42 * k, 7), '#e8c878', w=0.5, brill=0.7, res=0.09)
    for a in np.radians((25, 62, 118, 155, 205, 242, 298, 335)):
        p = A(np.cos(a) * rx, np.sin(a) * ry); d = A(np.cos(a), np.sin(a)); t = A(-d[1], d[0]) * np.sign(np.cos(a)); fulla(g, g.nom('mf'), [w(*(p - t * 1.4 * k), 0.8 * k), w(*(p + d * 1.4 * k + t * 0.6 * k), 1.6 * k), w(*(p + d * 2.7 * k + t * 3.0 * k), 0.6 * k)], 1.25 * k, ORV, T @ A(d[0], d[1], 0.6), rev=ORV2, w=0.6, brill=0.4)
    if corona:
        for i, a in enumerate(np.radians((-58, -30, 0, 30, 58))): d = A(np.sin(a), np.cos(a)); p0 = A(0, ry + 0.4 * k); g.posa(g.nom('mk'), con(w(*(p0 + d * 0.6 * k), 0.6 * k), w(*(p0 + d * (4.6 - 0.8 * abs(i - 2)) * k), 0.9 * k), 0.55 * k, 1.05 * k), ORV, w=0.65, brill=0.55, res=0.1, pell=taques(ORV, ORV2, 1.4, 0.2, i, 0.12))
        g.posa(g.nom('mk'), esfera(w(0, ry + 0.8 * k, 1.4 * k), 1.35 * k), '#8a5ae0', w=0.6, brill=0.8, emet=0.25, res=0.1)
def estel_(g, w, o, L, c='#e9e6ff', gr=0.5):
    """Una esquerda en estrella: des del punt o, fins als punts L."""
    R = np.random.default_rng(3)
    for i, (x, y) in enumerate(L): m = (A(*o) + A(x, y)) / 2 + R.uniform(-0.9, 0.9, 2); g.raya([w(*o), w(*m), w(x, y)], gr if i % 2 == 0 else gr * 0.7, c=c, marge=1.4)
def mirall_dret(v=0):
    """Un mirall de peu. v: 0, quiet; 1, encès (és a punt de sortir-ne algú); 2, trencat; 3, esquerdat i amb un drap a mig caure, dels que hi ha pel camp."""
    g = cosa(60, 52, gir=-6 if v < 3 else -14, cap=16); T = rot((1, 0, 0), -5) @ rot((0, 0, 1), 0 if v < 3 else 5); c = A(0, 23.6, 0); w = lambda x, y, d=0.0: c + T @ A(x, y, d); rx, ry = 10.4, 17.0
    if v == 3: terg(g, (0, 0, 1.2), (13, 1.0, 7), 4)
    # el peu: dues urpes i el travesser
    for s_ in (-1, 1):
        g.posa(g.nom('pe'), tubm(corba([A(12.6 * s_, 25.0, -0.4), A(13.0 * s_, 14.0, -0.6), A(11.8 * s_, 5.6, 0), A(13.4 * s_, 1.6, 2.4), A(16.0 * s_, 1.0, 4.6)], pas=8), np.r_[np.linspace(0.9, 1.15, 20), np.linspace(1.15, 0.9, 13)], 8), ORV, w=0.85, brill=0.45, res=0.12, pell=taques(ORV, ORV2, 1.8, 0.2, 6, 0.12)); g.posa(g.nom('pe'), tubm(corba([A(12.0 * s_, 6.0, -0.6), A(12.4 * s_, 2.6, -2.6), A(14.0 * s_, 0.9, -4.8)], pas=7), 0.85, 7), ORV2, w=0.7, brill=0.3, res=0.12); g.posa(g.nom('pe'), esfera(A(12.6 * s_, 25.6, 0), 1.5), ORV, w=0.7, brill=0.6, res=0.11)
    g.posa('tr', tubm(corba([A(-12.0, 5.6, -0.4), A(-5, 7.4, -0.2), A(0, 5.4, 0.2), A(5, 7.4, -0.2), A(12.0, 5.6, -0.4)], pas=8), 0.75, 7), ORV, w=0.7, brill=0.45, res=0.11); marc_(g, c, T, rx + 0.6, ry + 0.6, 1.0)
    if v == 2:
        # només queden bocins a la vora
        g.posa('fo', placa(ov(rx, ry), 0.3, w(0, 0, -0.9), T), '#17121f', w=0.4, res=0.18, pell=taques('#1d1628', '#120d18', 2.0, 0.2, 3, 0.2)); R = np.random.default_rng(6); an = np.sort(R.uniform(0, 2 * np.pi, 17))
        for i, a in enumerate(an): b = an[(i + 1) % 17] + (6.283 if i == 16 else 0); m = (a + b) / 2; e = R.uniform(0.18, 0.62); P = np.array([(np.cos(a) * rx * 0.97, np.sin(a) * ry * 0.97), (np.cos(b) * rx * 0.97, np.sin(b) * ry * 0.97), (np.cos(m) * rx * e, np.sin(m) * ry * e)]); g.posa(g.nom('bo'), placa(P, 0.22, w(0, 0, -0.1), T, r=0.02), '#7f8fd0', w=0.5, brill=0.7, res=0.13, pell=lluna(c, T, 1.0))
        for i, (x, z, a) in enumerate(((-6, 6, 20), (3, 7.4, 70), (8, 5, 140), (-1.4, 9, 200), (-10, 4, 300))): g.posa(g.nom('bt'), placa([(-1.7, -1.0), (1.9, -0.6), (0.3, 2.1)], 0.2, A(x, 0.5, z), rot((0, 1, 0), a) @ rot((1, 0, 0), -80), r=0.02), '#aab6ec', w=0.45, brill=0.8, res=0.09)
        return g
    viu = v == 1; g.posa('ll', placa(ov(rx, ry), 0.35, w(0, 0, -0.5), T), '#8fa0e0', w=0.5, brill=0.6, res=0.15, emet=0.85 if viu else 0.12, pell=(lambda V, N: (lambda t: np.array([1.0, 0.98, 1.0]) * (1 - t) + hexa('#c07aff') * t)(st(0.15, 1.0, np.hypot(((V - c) @ T)[:, 0] / rx, ((V - c) @ T)[:, 1] / ry))[:, None])) if viu else lluna(c, T, 1.0))
    if viu: g.glow(w(0, 0, 3), 22, '#c98cff', 0.6); g.glow(w(0, 0, 3), 11, '#fff0ff', 0.4); g.fanal(w(0, -4, 6), '#c98cff', 1.2, 16); return g
    if v == 0: g.glow(w(0, 0, 3), 14, '#a9b4ff', 0.24); return g
    estel_(g, lambda x, y: w(x, y, 0.1), (2.6, 3.6), ((9.0, 8.6), (3.6, 14.8), (-6.0, 11.6), (-9.6, 2.0), (-5.0, -9.6), (3.2, -14.8), (9.4, -4.0)))
    drap = lambda u, t: w(-13.4 + 20.0 * u + 1.2 * np.sin(t * 5), 19.4 - 5.0 * u ** 2 * 1.6 - t * (25.0 - 14.0 * u) + 0.8 * np.sin(u * 11), 1.9 + 1.1 * np.sin(u * 15 + t * 2) * (0.35 + t)); tela(g, drap, '#6a3346', '#3f1f30', rev='#2a141f', s=5, nu=40, nv=18)
    pom(g, (12.6, 0.6, 5.6), ((0, 0, 0.3, 8.4, 1.5), (-2.4, 0.6, -0.2, 6.2, 1.2), (2.0, 0.6, 0.9, 5.4, 1.1)), VIO, 0.24, s0=3); g.glow(w(0, 0, 3), 10, '#a9b4ff', 0.18); return g

def tocador():
    """El tocador de la Mirallera: tres miralls perquè es vegi sempre, les pólvores, una perruca de recanvi i les espelmes enceses."""
    g = cosa(78, 66, gir=-12); terg(g, (0, 0, 2.0), (20, 1.0, 11), 5); H = 14.0; NO, NO2 = '#5a3440', '#33202c'
    for x in (-13.4, 13.4):
        for z in (-3.8, 4.6): g.posa(g.nom('pt'), tubm(corba([A(x, H - 3, z), A(x * 1.08, H - 7, z * 1.15), A(x * 0.98, 4.0, z * 1.0), A(x * 1.1, 0.4, z * 1.25)], pas=7), np.linspace(1.25, 0.65, 22), 8), NO, w=0.8, res=0.12, pell=taques(NO, NO2, 1.6, 0.16, 4, 0.14))
    g.posa('ca', cares(rugos(caixa((0, H - 2.0, 0.4), (14.6, 2.9, 5.2), 0.5), 0.05, 1.2, 4), 1.8, 0.05, 5, bloc=True), NO, w=1.05, res=0.16, pell=taques(NO, NO2, 2.0, 0.16, 5, 0.14, (0.4, 2.4, 0.4))); g.posa('ta', caixa((0, H + 1.2, 0.6), (16.4, 0.65, 6.4), 0.4), '#8a7da8', w=0.85, res=0.16, brill=0.4, pell=taques('#a99cc8', '#6d608e', 2.4, 0.06, 6, 0.2))
    for x in (-7.4, 7.4): g.posa(g.nom('ca'), caixa((x, H - 2.0, 5.7), (6.0, 2.0, 0.35), 0.2), '#6b4150', w=0.7, res=0.13); g.posa(g.nom('ca'), esfera((x, H - 2.0, 6.5), 0.75), ORV, w=0.5, brill=0.6, res=0.09)
    y0 = H + 1.8
    for i, (x, a, rx, ry, z) in enumerate(((-11.6, 30, 4.8, 8.4, -1.6), (11.6, -30, 4.8, 8.4, -1.6), (0, 0, 7.2, 12.4, -3.4))):
        T = rot((0, 1, 0), a) @ rot((1, 0, 0), -5); c = A(x, y0 + ry + 1.4, z); g.posa(g.nom('ml'), placa(ov(rx, ry), 0.3, c + T @ A(0, 0, -0.3), T), '#8fa0e0', w=0.5, brill=0.6, res=0.13, emet=0.14, pell=lluna(c, T, ry / 17)); marc_(g, c, T, rx + 0.3, ry + 0.3, 0.68 if i < 2 else 0.85, corona=i == 2); estel_(g, lambda px, py, c=c, T=T: c + T @ A(px, py, 0.1), (1.2, -2.2), ((-3.8, -6.6), (4.6, -5.6), (3.0, 6.4), (-5.0, 3.0)) if i == 2 else ((-3, 3), (2.6, 4.4), (0.8, -7.0)), gr=0.4)
    # la perruca, al seu peu; el pot de pólvores amb la borla; dues espelmes
    p = A(-9.6, y0, 3.0); g.posa('pp', torn([(0, 0), (1.9, 0), (0.6, 0.8), (0.6, 3.2), (0, 3.2)], p), ORV, w=0.55, brill=0.4, res=0.1); g.posa('pc', ovoide(p + A(0, 5.4, 0), (2.0, 2.6, 2.0)), '#3a2c3c', w=0.6, res=0.12)
    for i in range(26): a = i * 2.39996; h = 1 - 1.25 * i / 26; k = np.sqrt(max(0, 1 - h * h)); g.posa(g.nom('pq'), cares(ovoide(p + A(np.sin(a) * k * 2.7, 6.2 + h * 3.6, np.cos(a) * k * 2.5 - 0.3), (1.25, 1.1, 1.2)), 0.8, 0.10, i), '#e4dcee', w=0.55, res=0.1, pell=taques('#ece6f4', '#a99cc0', 0.9, 0.2, i, 0.2))
    g.posa('po', torn([(0, 0), (2.0, 0), (2.4, 1.0), (2.2, 2.0), (0, 2.0)], A(4.6, y0, 4.0)), '#b9647c', w=0.6, brill=0.5, res=0.1); g.posa('pb', cares(esfera(A(4.8, y0 + 2.6, 4.0), 1.5), 0.7, 0.2, 4), '#f0e4ee', w=0.55, res=0.1)
    for x, z, h in ((11.4, 3.8, 4.4), (-14.0, 4.2, 3.2)): espelma(g, A(x, y0, z), h, 0.95); g.glow(A(x, y0 + h + 2.0, z + 1.5), 7.5, '#ffb35a', 0.42)
    pom(g, (16.4, 0.6, 5.0), ((0, 0, 0.4, 9.0, 1.6), (-2.4, 0.8, 0, 6.8, 1.3), (2.0, 0.6, 1.0, 5.6, 1.1)), VIO, 0.24, s0=2); g.fanal(A(9, y0 + 7, 8), '#ffb35a', 0.6, 11); return g

def canelobre():
    """Un canelobre de peu amb set espelmes. Algú les encén cada nit, i la cera ja arriba a terra."""
    g = cosa(66, 58, gir=-10); terg(g, (0, 0, 1.0), (9.6, 0.9, 6.6), 4); H = 26.0
    for a in (90, 215, 325): d = A(np.cos(np.radians(a)), 0, np.sin(np.radians(a))); g.posa(g.nom('pu'), tubm(corba([A(0, 6.6, 0), d * 3.0 + A(0, 4.6, 0), d * 5.6 + A(0, 1.0, 0), d * 7.8 + A(0, 1.4, 0)], pas=7), np.linspace(1.1, 0.7, 22), 8), ORV, w=0.7, brill=0.5, res=0.11, pell=taques(ORV, ORV2, 1.6, 0.2, a, 0.12))
    g.posa('fu', torn([(0, 5.0), (1.6, 5.0), (2.2, 6.6), (1.0, 8.4), (0.95, 13.4), (2.0, 14.8), (2.0, 16.0), (0.95, 17.4), (0.9, 23.4), (2.2, 25.0), (1.7, 26.8), (0, 26.8)]), ORV, w=0.85, brill=0.55, res=0.12, pell=taques(ORV, ORV2, 1.8, 0.2, 5, 0.12))
    L = [(0, 0, 8.4)] + [(np.sin(np.radians(a)) * r, np.cos(np.radians(a)) * r * 0.8, h) for a, r, h in ((62, 7.4, 4.2), (-62, 7.4, 4.2), (90, 13.0, 3.0), (-90, 13.0, 3.0), (18, 7.8, 1.2), (-18, 7.8, 1.2))]
    for i, (x, z, h) in enumerate(L):
        p = A(x, H + h, z)
        if i: g.posa(g.nom('br'), tubm(corba([A(0, H - 2.0, 0), A(x * 0.45, H - 5.0, z * 0.45), A(x * 0.95, H - 2.0, z * 0.95), p], pas=8), 0.62, 7), ORV, w=0.6, brill=0.5, res=0.1, pell=taques(ORV, ORV2, 1.4, 0.2, i, 0.12))
        else: g.posa('br0', con((0, H, 0), p, 0.8, 0.6), ORV, w=0.6, brill=0.5, res=0.1)
        g.posa(g.nom('pl'), torn([(0, 0), (0.8, 0), (2.1, 0.8), (2.0, 1.3), (0, 1.0)], p), ORV, w=0.6, brill=0.55, res=0.1); hh = (5.4, 4.0, 3.0, 4.6, 2.4, 3.4, 4.4)[i]; espelma(g, p + A(0, 1.0, 0), hh, 0.85); g.glow(p + A(0, hh + 2.6, 1.0), 5.4, '#ffb35a', 0.34)
        if i in (1, 3, 5): g.posa(g.nom('ce'), tubm(corba([p + A(1.3, 0.9, 1.0), p + A(1.5, -1.2, 1.1), p + A(1.45, -3.4 - i * 0.5, 1.0)], pas=5), np.linspace(0.42, 0.24, 11), 6), '#e8ddc4', w=0.4, res=0.08)
    g.posa('cb', cares(rugos(ovoide(A(0.6, 1.0, 5.6), (4.0, 1.2, 2.6)), 0.2, 1.0, 3), 0.9, 0.12, 4), '#e0d4ba', w=0.7, res=0.11); g.glow(A(0, H + 9, 3), 16, '#ffb35a', 0.30); g.fanal(A(0, H + 6, 8), '#ffb35a', 1.0, 18); return g

def canut():
    """El canut dels menairons: un agullier tan gros com un tonell. S'hi estan tots a dins, i n'han sortit de pressa: la tapa és a terra."""
    g = cosa(58, 44, gir=-14); terg(g, (0, 0, 2.0), (17, 1.1, 10), 6); a, b = A(-12.6, 6.0, -1.6), A(8.6, 13.0, 1.6); d = b - a; d = d / np.linalg.norm(d); T = base(d, (0, 0, 1)); q = lambda *v: a + T @ A(*v); L = float(np.linalg.norm(b - a)); BX, BX2 = '#a8743c', '#6a4526'
    ext = [(0, -1.4), (3.4, -1.4), (5.0, 0), (6.4, 0.8), (6.4, 2.6), (5.6, 3.4), (5.6, 8.8), (6.2, 9.6), (6.2, 11.4), (5.6, 12.2), (5.6, L - 2.4), (6.3, L - 1.6), (6.3, L), (0, L)]; g.posa('cu', treu(torn(ext, a, T), torn([(0, 2.4), (4.7, 2.4), (4.7, L + 2), (0, L + 2)], a, T)), BX, w=1.1, res=0.15, brill=0.35, rev='#1c1210', pell=lambda V, N: (lambda y, c: np.where(((np.abs(y - 6.1) < 0.35) | (np.abs(y - 15.0) < 0.35) | (np.abs(y - 18.4) < 0.35))[:, None], hexa('#3f2718'), np.where(((y > 15.4) & (y < 18.0) & (np.abs(((np.arctan2(((V - a) @ T)[:, 0], ((V - a) @ T)[:, 2]) * 8 / np.pi) % 1) - 0.5) * 2 < (y - 15.4) / 2.6))[:, None], hexa(VER), c)))(((V - a) @ T)[:, 1], taques(BX, BX2, 2.2, 0.16, 5, 0.14, (0.3, 2.4, 0.3))(V, N)))
    # agulles que en surten, enfilades
    R = np.random.default_rng(5)
    for i, (x, z, l, k) in enumerate(((-2.4, 1.2, 9.4, -0.16), (0.8, 2.0, 12.0, 0.06), (2.6, -0.6, 8.0, 0.2), (-0.8, -2.2, 10.4, -0.05))): p = q(x, L - 5, z); e = q(x + k * l, L - 1 + l, z); g.posa(g.nom('ag'), con(p, e, 0.38, 0.05), '#d8dbe8', w=0.55, brill=0.8, res=0.09, emet=0.05)
    pt = q(0.8, L + 1.5, 2.0); g.posa('fi', tubm(corba([pt, pt + A(1.6, -3.0, 2.4), pt + A(3.0, -8.0, 3.0), A(17.0, 1.2, 8.0), A(10.0, 0.9, 10.4), A(4.0, 0.9, 8.4)], pas=9), 0.3, 6), VER, w=0.45, res=0.09)
    # la tapa i les pedres que el falquen
    ct = A(17.6, 2.9, -1.0); Tt = rot((0, 0, 1), -74) @ rot((1, 0, 0), 14); g.posa('tp', treu(torn([(0, 0), (6.2, 0), (6.2, 2.0), (5.4, 2.8), (5.2, 5.4), (3.4, 7.0), (1.2, 7.6), (1.5, 9.0), (0, 9.8)], ct, Tt), torn([(0, -1), (4.8, -1), (4.6, 4.6), (0, 5.0)], ct, Tt)), BX, w=1.0, res=0.14, brill=0.35, rev='#1c1210', pell=taques(BX, BX2, 2.2, 0.16, 7, 0.14))
    for x, y, z, r, s in ((-4.0, 1.4, 5.6, 3.6, 4), (2.6, 2.4, 3.6, 4.4, 6), (-13.0, 1.6, 4.0, 3.4, 8), (7.4, 1.6, -2.0, 4.4, 9)): roca_(g, (x, y, z), (r, r * 0.8, r * 0.9), s, w=0.9)
    pom(g, (-7.6, 1.0, 7.4), ((0, 0, -0.3, 6.8, 1.2), (1.8, 0.4, 0.3, 5.2, 1.0)), VIO, 0.26); return g

def bastida():
    """La bastida dels menairons, a la seva mida: tallen un cristall com qui talla una catedral. La politja encara es gronxa."""
    g = cosa(76, 66, gir=-14, cap=18); terg(g, (0, 0, 1.4), (17, 1.2, 11), 5); roca_(g, (0, 1.4, -1.0), (8.0, 3.6, 6.4), 7); vid(g, (0, 1.6, -1.4), (0.04, 1, 0), 41, 6.0, 3, VIO, 0.26, n=6, w=1.15, punta=0.34); vid(g, (-4.0, 1.6, 1.0), (-0.36, 1, 0.1), 19, 2.8, 5, VIO, 0.24)
    X, Z = 11.4, 6.6
    for x in (-X, X):
        for z in (-Z, Z): post(g, A(x, 0, z), A(x * 0.94, 37.0 + (x > 0) * 6, z * 0.94), 0.95, int(x + z) + 30, 0.8, w=0.85)
    for y in (13.4, 27.0):
        for z in (-Z, Z): post(g, A(-X - 2.6, y, z + 0.8), A(X + 2.6, y + 0.5, z + 0.8), 0.72, int(y + z) + 3, w=0.75)
        for j in range(3): post_(g, A(0, y + 1.3, Z - 1.2 - 0 * j) + A((j - 1) * 0.4, 0, -1.9 * j + 1.2), A(X + 1.6, 0.42, 0.95), np.eye(3), int(y) + j)
    post(g, A(-X, 1.0, Z + 1.0), A(X * 0.9, 13.0, Z + 1.0), 0.6, 61, w=0.65); post(g, A(X * 0.94, 14.6, Z + 1.0), A(-X * 0.9, 26.6, Z + 1.0), 0.6, 63, w=0.65)
    # l'escala, la politja i el cistell
    for x in (-15.6, -12.2): post(g, A(x, 0, 9.6), A(x + 2.6, 17.4, 7.4), 0.5, int(x) + 40, w=0.6)
    for i in range(7): t = (i + 0.7) / 7.6; tros(g, A(-15.8 + 2.6 * t, 17.4 * t, 9.8 - 2.2 * t), A(-11.8 + 2.6 * t, 17.4 * t, 9.8 - 2.2 * t), 0.4, i + 70, w=0.5, c=FUS, c2=FUS2)
    post(g, A(X * 0.94 - 8, 42.6, 0), A(X * 0.94 + 9.4, 43.0, 0), 0.85, 81, w=0.8); post(g, A(X * 0.94, 36.0, 0), A(X * 0.94 + 6.6, 42.6, 0), 0.6, 83, w=0.65); c = A(X * 0.94 + 8.0, 40.4, 0); g.posa('po', aro(c, 0.6, 1.9, 0.6, rot((1, 0, 0), 90)), FER, w=0.6, brill=0.4, res=0.09, pell=ferro_(4, 0.3)); pb = A(c[0] + 1.8, 17.0, 0.4); g.posa('cd', tubm(np.array([c + A(1.8, 0, 0), pb + A(0, 6.6, 0)]), 0.3, 6), '#c2a777', w=0.45, res=0.08); g.posa('c2', tubm(np.array([c + A(-1.8, 0, 0), A(c[0] - 2.6, 15.0, 5.0)]), 0.3, 6), '#c2a777', w=0.45, res=0.08)
    g.posa('ci', treu(torn([(0, 0), (2.7, 0), (3.6, 4.2), (0, 4.2)], pb), torn([(0, 0.6), (2.3, 0.6), (3.2, 5), (0, 5)], pb)), '#a8824a', w=0.8, res=0.11, rev='#3a2a1c', pell=taques('#b8904f', '#7a5a34', 0.8, 0.2, 5, 0.24)); g.posa('cn', tubm(corba([pb + A(-3.4, 4.0, 0), pb + A(-1.4, 6.0, 0), pb + A(0, 6.6, 0), pb + A(1.4, 6.0, 0), pb + A(3.4, 4.0, 0)], pas=5), 0.26, 6), '#7a5a34', w=0.45, res=0.08); pom(g, pb + A(0, 2.6, 0), ((-1.0, 0.3, -0.3, 4.4, 1.0), (1.0, 0.3, 0.35, 4.8, 1.1), (0, 1.4, 0, 3.2, 0.9)), VIO, 0.32)
    pt = A(-3.0, 14.9, 6.0); g.posa('mz', con(pt + A(0, 0.6, 0), pt + A(4.2, 0.9, 0.4), 0.3, 0.3), FUS, w=0.45, res=0.08); g.posa('mc', caixa(pt + A(4.4, 0.9, 0.4), (0.8, 0.8, 1.3), 0.1), ACER2, w=0.5, brill=0.4, res=0.08); fanalp = A(-X * 0.94, 33.0, Z * 0.95 + 1.6); llum_(g, fanalp + A(0, -3.4, 0.6), 0.5, 2); g.glow(fanalp + A(0, -2, 3), 8, '#ffb35a', 0.4); g.glow(A(0, 22, 6), 17, '#b48cff', 0.34); g.fanal(A(0, 16, 9), '#b48cff', 0.6, 12); return g

def munt():
    """La tartera: les pedres que els menairons apilen quan no se'ls dona cap més feina. Una barretina, un magall i un fanalet petit petit."""
    g = cosa(50, 42); terg(g, (0, 0, 1.4), (14, 1.1, 9), 7); R = np.random.default_rng(12)
    for i in range(38):
        t = i / 38; y = 13.0 * t ** 0.9; r = 11.4 * (1 - t) + 0.6; a = i * 2.39996; k = R.uniform(1.9, 3.3) * (1 - 0.35 * t); roca_(g, (np.sin(a) * r * R.uniform(0.6, 1.0), y + k * 0.35, np.cos(a) * r * 0.66), (k * 1.15, k * 0.8, k), 30 + i, w=0.75, a=('#7a6e96', RO1, '#8a7da8')[i % 3])
    pom(g, (-8.6, 3.0, 5.4), ((0, 0, -0.5, 6.6, 1.2), (1.6, 0.4, 0.0, 5.0, 1.0)), VIO, 0.26); pom(g, (6.4, 7.0, 2.0), ((0, 0, 0.4, 6.0, 1.1), (1.4, 0.4, 0.8, 4.2, 0.9)), VIO, 0.26, s0=4)
    pic_(g, (6.4, 1.6, 8.8), (1.6, 11.8, 5.6), 0.72, 5); b = A(0.8, 15.0, 0); T = rot((0, 0, 1), -16); BA, BA2 = '#9c2f34', '#5a1c26'; g.posa('ba', cares(rugos(torn([(0, 0), (2.9, 0), (3.0, 1.0), (2.6, 2.8), (1.9, 4.6), (0, 5.8)], b, T), 0.08, 1.0, 4), 0.9, 0.06, 5), BA, w=0.8, res=0.11, pell=taques(BA, BA2, 1.4, 0.16, 5, 0.24)); g.posa('bc', tubm(corba([b + T @ A(0, 4.8, 0), b + T @ A(1.8, 6.0, 0.6), b + T @ A(3.8, 4.4, 1.2), b + T @ A(4.4, 2.0, 1.4)], pas=6), np.linspace(1.9, 0.7, 19), 9), BA, w=0.75, res=0.1, pell=taques(BA, BA2, 1.2, 0.16, 6, 0.24)); g.posa('bv', aro(b, 2.5, 3.3, 0.8, T), '#4a1820', w=0.6, res=0.1)
    llum_(g, A(-5.8, 9.4, 4.6), 0.42, 3); g.glow(A(-5.8, 11.2, 7), 7, '#ffb35a', 0.42); g.fanal(A(-5.8, 10.6, 8), '#ffb35a', 0.5, 7); return g

# --- Els cristalls que broten ---
ROS, ORC = ('#ff4f9a', '#ff86c0', '#e02a74', '#ffb4d8'), ('#f0a838', '#ffd070', '#c8801c', '#ffe6a0')
POMS = (((0, 0, 0.05, 14.4, 2.5), (-3.4, 0.4, -0.45, 10.6, 2.0), (3.4, 0.2, 0.5, 10.0, 2.0), (0.4, 2.8, 0.12, 6.4, 1.6)),
        ((-1.6, 0, -0.16, 13.2, 2.5), (2.6, 0.4, 0.34, 11.0, 2.2), (-4.8, 1.0, -0.8, 7.6, 1.7), (1.2, 3.0, 0.2, 5.6, 1.5), (5.4, 1.2, 1.0, 6.2, 1.5)),
        ((1.2, 0, 0.2, 13.8, 2.6), (-2.6, 0.2, -0.3, 12.0, 2.2), (4.8, 1.0, 0.8, 7.8, 1.7), (-0.6, 3.0, -0.2, 6.2, 1.6)))
def vidre(v, cols=VIO, emet=0.34, llum='#b48cff', k=1.0):
    g = cosa(34, 27, gir=-12); [roca_(g, (x, 0.7, z), (r, r * 0.6, r * 0.8), 3 + i + v, w=0.75) for i, (x, z, r) in enumerate(((-4.2, 1.4, 2.4), (4.0, 1.8, 2.2), (0, 3.6, 2.4)))]; pom(g, (0, 0.6, 0), [(x * k, z * k, a, l * k, r * k) for x, z, a, l, r in POMS[v]], cols, emet, s0=v * 3 + 1, w=1.0); g.glow(A(0, 6 * k, 4), 11 * k, llum, 0.42); return g
def vidre_gran(obert):
    """La geoda de la veta. Tancada és un ou de pedra amb una clivella d'or; oberta, una copa plena de llum."""
    g = cosa(54, 45, gir=-10); terg(g, (0, 0, 1.0), (12.4, 1.0, 8), 3); c = A(0, 11.0, 0); R = np.random.default_rng(3); q = lambda *v: c + A(*v)
    if not obert:
        g.posa('ou', cares(rugos(ovoide(c, (11.0, 11.6, 9.8)), 0.6, 3.4, 5), 3.0, 0.6, 6), RO1, w=1.25, res=0.19, pell=pedra(RO1, RO2_, s=5)); P = [(-5.6, 6.8), (-2.6, 4.2), (-3.4, 1.2), (0.6, -0.4), (-0.6, -3.6), (3.0, -5.6), (2.2, -8.2)]
        for L, w in ((P, 1.25), ([(0.6, -0.4), (4.4, 1.6), (7.2, 0.6)], 0.9), ([(-3.4, 1.2), (-7.0, -0.8)], 0.7)): g.raya([toca(ovoide(c, (11.4, 12.0, 10.2)), q(x, y, 0), (0, 0, -1))[0] for x, y in np.array([(A(*L[i]) * (1 - t) + A(*L[i + 1]) * t) for i in range(len(L) - 1) for t in np.linspace(0, 1, 6)])], w, c='#ffd98a', marge=1.6)
        pom(g, (-9.4, 1.0, 5.0), ((0, 0, -0.5, 7.0, 1.4), (2.2, 0.4, 0, 5.2, 1.2)), ORC, 0.4); pom(g, (9.0, 1.0, 4.6), ((0, 0, 0.5, 8.0, 1.6), (-2.2, 0.6, 0.1, 5.4, 1.2)), ORC, 0.4, s0=4); g.glow(q(0, 0, 9), 15, '#ffc25a', 0.42); g.fanal(q(0, -4, 12), '#ffc25a', 0.6, 9); return g
    m = pla(q(0, 1.0, 0), (0.05, 1, 0.42)); g.posa('ou', treu(comu(cares(rugos(ovoide(c, (11.0, 11.6, 9.8)), 0.6, 3.4, 5), 3.0, 0.6, 6), m), ovoide(q(0, 1, 0), (8.2, 8.8, 7.2))), RO1, w=1.2, res=0.18, rev='#6a4a1c', pell=lambda V, N: (lambda C, t: C + (bandes(np.clip((np.linalg.norm((V - c) / A(11.0, 11.6, 9.8), axis=1) - 0.72) / 0.28, 0, 1), [(0, '#fff0c0'), (0.2, '#e0a23c'), (0.35, '#fff0c0'), (0.6, '#a8702a'), (0.75, '#f0d08a'), (1, '#6a4a2c')]) - C) * t)(pedra(RO1, RO2_, s=5)(V, N), st(0.80, 0.92, N @ (A(0.05, 1, 0.42) / np.linalg.norm(A(0.05, 1, 0.42))))[:, None]))
    for i in range(20): a = i * 2.39996; r = 7.0 * np.sqrt((i + 0.5) / 20); vid(g, q(np.cos(a) * r, -4.4 + 0.10 * r * r, np.sin(a) * r * 0.85), (np.cos(a) * 0.35, 1, np.sin(a) * 0.35 + 0.12), R.uniform(5.0, 8.4), R.uniform(0.9, 1.5), i, ORC, 0.5, n=5, w=0.65)
    g.glow(q(0, 5, 5), 17, '#ffc25a', 0.5); g.glow(q(0, 4, 6), 8, '#fff2c8', 0.4); roca_(g, (-12.0, 1.2, 4.0), (3.4, 2.6, 3.0), 4, w=0.8); roca_(g, (11.6, 1.0, 5.0), (2.8, 2.0, 2.4), 7, w=0.8); return g
def solc():
    """El que es veu del Talp quan ve per sota: la terra que s'aixeca i els cristalls de l'esquena, que la tallen com una aleta."""
    g = cosa(46, 36, gir=-12); g.posa('m', comu(cares(rugos(ovoide((0, 0, 0), (13.0, 5.8, 9.0)), 0.8, 2.4, 5), 2.2, 0.7, 6), TERRA), '#4b4163', w=1.1, res=0.17, pell=taques('#5a4e74', '#332b47', 2.0, 0.12, 4, 0.24)); R = np.random.default_rng(9)
    for i in range(17): a = i * 0.37 * np.pi; r = R.uniform(1.6, 3.4); roca_(g, (np.sin(a) * 12.4, r * 0.5, np.cos(a) * 8.6), (r, r * 0.8, r * 0.9), 11 + i, w=0.75, a=('#7a6e96', RO1)[i % 2])
    for i, (x, z, a, l, r) in enumerate(((0.6, 0, 0.25, 15.0, 2.7), (-4.6, 0.2, 0.05, 11.0, 2.2), (5.2, 0.6, 0.5, 9.6, 2.0))): vid(g, (x, 3.4, z), (a, 1, 0.05), l, r, i + 2, VIO, 0.3, w=1.0)
    g.glow(A(0, 10, 4), 11, '#b48cff', 0.34); return g

def portal():
    """El portal: el marc del mirall més gran de la Mirallera. El vidre ja no hi és, només en queden bocins a la vora; s'hi passa."""
    g = cosa(100, 86, gir=-6, cap=20); R = np.random.default_rng(41); terg(g, (0, 0, 2.0), (30.0, 1.8, 14.0), 7); RX, Y0, Y1 = BUIT + 3.0, 5.6, 36.0
    def cami(m, n=70):   # el contorn de l'arc, a m unitats de la línia del marc
        t = np.linspace(0, np.pi, n); r_ = RX + m; return np.r_[[(r_, Y0 - m * 0.4), (r_, 14.0), (r_, 25.0)], np.c_[np.cos(t) * r_, Y1 + np.sin(t) * (RX * 1.12 + m)], [(-r_, 25.0), (-r_, 14.0), (-r_, Y0 - m * 0.4)]]
    tr = lambda m, z: np.array([(x, y, z) for x, y in cami(m)]); orp = lambda s_: taques(ORV, ORV2, 2.2, 0.2, s_, 0.13)
    g.posa(g.nom('ma'), tubm(tr(0, 0.0), 2.7, 11), ORV, w=1.15, brill=0.5, res=0.17, pell=orp(5)); g.posa(g.nom('ma'), tubm(tr(-2.5, 1.0), 0.85, 8), '#e8c878', w=0.6, brill=0.7, res=0.13); g.posa(g.nom('ma'), tubm(tr(2.7, 0.8), 1.0, 8), ORV2, w=0.65, brill=0.45, res=0.13, pell=orp(8))
    # perles al cordó de dins i fulles per fora
    C = cami(0.1); D = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; pt = lambda u, m=0.0: A(np.interp(u * D[-1], D, cami(m)[:, 0]), np.interp(u * D[-1], D, cami(m)[:, 1]))
    for i in range(27): x, y = pt((i + 0.5) / 27, 0.2); g.posa(g.nom('pe'), esfera((x, y, 2.6), 0.82), '#f0d490', w=0.45, brill=0.8, res=0.11)
    for u in (0.10, 0.19, 0.28, 0.36, 0.43, 0.57, 0.64, 0.72, 0.81, 0.90):
        s_ = 1 if u < 0.5 else -1; a, b, c_ = pt(u, 1.6), pt(u + 0.012 * s_, 5.0), pt(u + 0.050 * s_, 7.8); d = b - a; d = d / np.linalg.norm(d); fulla(g, g.nom('fu'), [A(*a, 2.2), A(*b, 3.6), A(*c_, 1.8)], 2.9, ORV, A(-d[1] * s_, d[0] * s_, 0.25), rev=ORV2, w=0.8, brill=0.4, pell=orp(3))
    # la corona: una closca, una gemma i dues volutes
    top = Y1 + RX * 1.12
    for i, a in enumerate(np.radians((-66, -44, -22, 0, 22, 44, 66))): d = A(np.sin(a), np.cos(a)); L_ = 12.6 - 1.2 * abs(i - 3); p0 = A(0, top + 1.0); g.posa(g.nom('cl'), con(A(*(p0 + d * 2.0), 1.8), A(*(p0 + d * L_), 3.0), 1.1, 2.3), ORV, w=0.95, brill=0.55, res=0.15, pell=orp(i))
    g.posa('gm', cares(ovoide((0, top + 2.0, 4.4), (3.7, 3.9, 2.6)), 1.8, 0.4, 4), '#8a5ae0', w=0.95, brill=0.95, emet=0.36, res=0.13); g.posa('ga', aro(A(0, top + 2.0, 2.8), 3.5, 4.7, 1.0, rot((1, 0, 0), 90)), '#e8c878', w=0.7, brill=0.6, res=0.13); g.glow(A(0, top + 2, 7), 9, '#c49cff', 0.5)
    for s_ in (-1, 1): t = np.linspace(0, 2.6 * np.pi, 34); r_ = np.linspace(4.4, 0.9, 34); P = np.array([(s_ * (10.4 - r_[i] * np.cos(t[i])), top - 1.2 + r_[i] * np.sin(t[i]), 2.4) for i in range(34)]); g.posa(g.nom('vo'), tubm(P, np.linspace(1.5, 0.9, 34), 8), ORV, w=0.8, brill=0.5, res=0.13, pell=orp(6))
    # els peus: dues urpes que s'agafen a la pedra
    for s_ in (-1, 1):
        g.posa(g.nom('pd'), caixa((RX * s_, Y0 - 1.4, 0.4), (4.6, 1.7, 4.2), 0.6), ORV2, w=1.0, brill=0.4, res=0.17, pell=orp(4))
        for k in (-1, 0, 1): x = RX * s_ + 2.9 * k; g.posa(g.nom('ur'), tub([(x, 4.0, 2.6), (x + 0.3 * k, 3.2, 6.0), (x + 0.5 * k, 0.4, 7.4)], (1.6, 1.4, 0.4), k=0.5), ORV, w=0.8, brill=0.5, res=0.14, pell=orp(k + 3))
    # bocins de mirall que encara s'aguanten a la vora
    for i, (u, w_, l) in enumerate(((0.045, 0.030, 7.0), (0.115, 0.022, 4.4), (0.30, 0.026, 5.0), (0.41, 0.022, 4.0), (0.60, 0.026, 4.6), (0.71, 0.020, 3.6), (0.90, 0.028, 5.6), (0.965, 0.024, 7.4))): a, b, m = pt(u - w_, -2.2), pt(u + w_, -2.2), pt(u + 0.010, -2.2 - l * 0.62); g.posa(g.nom('bo'), placa(np.array([a, b, m]), 0.3, (0, 0, 0.2), r=0.03), '#aab6ec', w=0.6, brill=0.9, emet=0.15, res=0.14, pell=lluna(A(0, 34, 0), np.eye(3), 1.6))
    for x, z, a, k in ((-9.0, 10.0, 20, 1.5), (4.4, 11.4, 80, 1.2), (10.8, 9.0, 150, 1.6), (-3.0, 13.0, 230, 1.0)): g.posa(g.nom('bt'), placa([(-1.7 * k, -1.0 * k), (1.9 * k, -0.6 * k), (0.3 * k, 2.1 * k)], 0.25, A(x, 1.9, z), rot((0, 1, 0), a) @ rot((1, 0, 0), -80), r=0.02), '#aab6ec', w=0.55, brill=0.9, res=0.1)
    # el drap que el tapava, a mig caure
    drap = lambda u, t: A(9.0 + 12.0 * t ** 0.8 + u * (3.4 + 9.6 * t) + 0.8 * np.sin(t * 7 + u * 2), top + 3.4 - 2.6 * u - 47.0 * t ** 1.25 + 1.8 * np.sin(u * 9.0) * t, 5.8 + (0.5 + 1.7 * t) * np.sin(u * 17.0 + t * 1.6)); tela(g, drap, '#9c4a62', '#5c2a3e', rev='#381825', s=5, nu=56, nv=34)
    for i in range(12): u = (i + 0.5) / 12; b = drap(u, 1.0); g.posa(g.nom('sr'), con(b + A(0, 0.4, 0.2), b + A(0, -2.4, 0.3), 0.55, 0.75), '#e8c878', w=0.5, brill=0.5, res=0.12)
    # i els cristalls, que se'l van fent seu
    pom(g, (-24.0, 1.0, 5.0), ((0, 0, -0.18, 25.0, 3.9), (4.8, 1.0, 0.10, 16.0, 3.0), (-5.0, 0.8, -0.55, 17.0, 3.1), (1.4, 4.6, 0.02, 9.6, 2.3), (-3.6, 4.4, -0.40, 8.4, 2.0), (6.4, 4.4, 0.40, 7.4, 1.8)), VIO, 0.26, s0=1, w=1.0)
    pom(g, (25.4, 1.0, 5.6), ((0, 0, 0.30, 15.0, 2.9), (-3.8, 0.6, -0.05, 10.4, 2.3), (3.8, 1.0, 0.70, 11.0, 2.2), (0.6, 4.2, 0.20, 6.6, 1.7)), VIO, 0.26, s0=6, w=1.0)
    pom(g, (-16.8, Y1 + 14.4, 2.0), ((0, 0, -0.9, 9.4, 1.9), (2.6, 0.4, -0.35, 7.2, 1.6), (-1.6, 1.0, -1.7, 6.4, 1.4)), VIO, 0.30, s0=3, w=0.9)
    for x, z, r_, i in ((-30.0, 8.4, 3.0, 5), (31.0, 9.4, 2.6, 6), (-15.4, 11.6, 2.4, 9), (17.6, 12.2, 2.0, 12)): roca_(g, (x, r_ * 0.5, z), (r_, r_ * 0.75, r_ * 0.9), i, w=0.85)
    g.fanal(A(-22, 10, 14), '#b48cff', 0.9, 16); return g

# --- Per terra ---
from fig_terres import K, T_, q as t_
def via():
    """Un tros de via de la mina: dues travesses, els carrils i, al mig, un cristall que ja la talla."""
    g = T_('mina', 73); R = np.random.default_rng(8)
    for i, x in enumerate((-9.6, -5.2, -0.6, 4.2, 8.8)): biga(g, t_(x + R.uniform(-0.3, 0.3), -5.0, 0.5), t_(x + R.uniform(-0.4, 0.4), 5.0, 0.5), 0.95, 0.5, i + 3, w=0.5) if False else g.posa(g.nom('t_'), rugos(caixa(t_(x + R.uniform(-0.3, 0.3), R.uniform(-0.3, 0.3), 0.4), (0.95, 0.45, 4.6 / K), 0.2, rot((0, 1, 0), R.uniform(-5, 5))), 0.10, 1.2, i), '#6b4a34', w=0.5, res=0.16, pell=taques('#6b4a34', '#48301f', 1.8, 0.2, i, 0.14, (2, 1, 0.5)))
    for s_, x1 in ((-1, 11.6), (1, 6.8)): a, b = t_(-12.0, 2.7 * s_, 1.15), t_(x1, 2.7 * s_, 1.15); g.posa(g.nom('c_'), caixa((a + b) / 2, ((x1 + 12.0) / 2, 0.42, 0.42), 0.12), '#8b8f9a', w=0.5, brill=0.5, res=0.13, pell=taques('#8b8f9a', '#7a4a34', 1.8, 0.22, 4 + s_, 0.12))
    g.posa('ct', caixa(t_(9.4, 3.6, 1.0), (2.6, 0.42, 0.42), 0.12, rot((0, 1, 0), 34)), '#7a5a4a', w=0.5, brill=0.35, res=0.13)
    for i, (x, y, a, l, r_) in enumerate(((7.6, 1.2, 0.3, 5.4, 1.1), (9.4, 0.4, 0.7, 4.2, 0.9), (6.2, 0.2, -0.2, 3.6, 0.8), (8.4, -1.6, 0.4, 3.0, 0.7))): g.posa(g.nom('v_'), gemma(t_(x, y, 0.0), (a, 1, 0.2), l, r_, 6, i), VIO[i % 4], w=0.45, brill=0.6, emet=0.2)
    return g

FA = dict(portal=portal, via=via, gran=gran, fulles=fulles, ram=ram, estintol=estintol, cabria=cabria, caixes=caixes, bassa=bassa, estalagmites=estalagmites, columna=columna, mirall=lambda: mirall_dret(3), tocador=tocador, canelobre=canelobre, canut=canut, bastida=bastida, munt=munt,
          m0=lambda: mirall_dret(0), m1=lambda: mirall_dret(1), m2=lambda: mirall_dret(2), solc=solc, v0=lambda: vidre(0), v1=lambda: vidre(1), v2=lambda: vidre(2), r0=lambda: vidre(0, ROS, 0.6, '#ff5aa8'), r1=lambda: vidre(1, ROS, 0.6, '#ff5aa8'), r2=lambda: vidre(2, ROS, 0.6, '#ff5aa8'),
          o0=lambda: vidre(0, ORC, 0.5, '#ffc25a'), o1=lambda: vidre(1, ORC, 0.5, '#ffc25a'), g0=lambda: vidre_gran(False), g1=lambda: vidre_gran(True))
def fes(v): return FA[v]()
NOMS = {'portal_geoda': 'portal', 'terra_via': 'via', 'geoda_gran': 'gran', 'geoda_fulles': 'fulles', 'geoda_ram': 'ram', 'geoda_estintol': 'estintol', 'geoda_cabria': 'cabria', 'geoda_caixes': 'caixes', 'geoda_bassa': 'bassa', 'geoda_estalagmites': 'estalagmites', 'geoda_columna': 'columna', 'geoda_mirall': 'mirall', 'geoda_tocador': 'tocador', 'geoda_canelobre': 'canelobre', 'geoda_canut': 'canut', 'geoda_bastida': 'bastida', 'geoda_munt': 'munt', 'mirall_dret': 'm0', 'mirall_dret_ences': 'm1', 'mirall_dret_trencat': 'm2', 'talp_solc': 'solc', 'vidre_a': 'v0', 'vidre_b': 'v1', 'vidre_c': 'v2', 'vidre_rosa_a': 'r0', 'vidre_rosa_b': 'r1', 'vidre_rosa_c': 'r2', 'vidre_or_a': 'o0', 'vidre_or_b': 'o1', 'vidre_gran': 'g0', 'vidre_gran_obert': 'g1'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
