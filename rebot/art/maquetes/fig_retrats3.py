# Els fons dels retrats (3): el lloc de cada heroi de la 0.070. De nit, i amb la llum de qui hi viu.
from fig_retrats2 import *
from heroi import drap
import importlib
H = lambda n: importlib.import_module('fig_heroi_' + n)
fus = lambda s=1, eix=(3.0, 0.5, 1): taques(FU, FU2, 3.0, 0.2, s, 0.14, eix)


def teulada(g, x, y, z, w, h, a, b, s=1, filades=7):
    """Un vessant de teula vist de cara: filades de peces que munten l'una damunt de l'altra."""
    R = np.random.default_rng(s)
    for j in range(filades):
        t = j / filades; yy = y + h * t; zz = z - 14 * t; hw = w * (1 - 0.62 * t); n = max(3, int(hw * 2 / 8.4))
        for i in range(n + 1): xx = x - hw + 2 * hw * (i + 0.5 * (j % 2)) / n; sd = int(R.integers(999)); g.posa(g.nom('te_'), ovoide((xx, yy + R.uniform(-0.5, 0.5), zz), (4.9, h / filades * 0.92, 2.6), rot((1, 0, 0), -34) @ rot((0, 0, 1), R.uniform(-4, 4))), a, w=0.65, res=0.75, pell=taques(a, b, 4, 0.2, sd, 0.2))

def xemeneia(g, c, r, h, s=1, viu=True):
    """Un canó de maó amb la corona i el fum que en surt."""
    R = np.random.default_rng(s); y = 0
    while y < h:
        for q in range(3): sd = int(R.integers(999)); g.posa(g.nom('ma_'), cares(rugos(caixa(c + A((q - 1) * r * 0.68 + (0.2 if int(y / 5) % 2 else -0.2) * r, y + 2.4, 0), (r * 0.33, 2.3, r * 0.8), 0.5), 0.2, 3, sd), 5, 0.4, sd, bloc=True), '#8a5444', w=0.6, res=0.6, pell=taques('#9a5e4a', '#54302e', 4, 0.2, sd, 0.2))
        y += 5
    g.posa(g.nom('co_'), cares(caixa(c + A(0, y + 1.6, 0), (r * 1.2, 2.0, r), 0.5), 6, 0.5, s, bloc=True), '#6e6a74', w=0.8, res=0.7, pell=taques('#77727e', '#45414e', 5, 0.2, s, 0.2))
    for q in (-1, 1): g.posa(g.nom('ca_'), torn([(0, 0), (r * 0.42, 0), (r * 0.34, 9), (r * 0.42, 9.6), (r * 0.42, 11.4), (0, 11.4)], c + A(q * r * 0.52, y + 3.4, 0)), '#b85c3c', w=0.8, res=0.55, pell=taques('#c46a44', '#6a2c26', 4, 0.22, s + q, 0.2)); (g.glow(c + A(q * r * 0.52, y + 16, 2), 10, '#ff9a2e', 0.45) if viu else None)
    if viu:
        for i in range(9): t = i / 8; g.glow(c + A(6 * np.sin(i * 1.3) * t + 16 * t * t, y + 20 + 44 * t, -4), 7 + 15 * t, ('#9088a8', '#6e6684')[i % 2], 0.20 * (1 - 0.5 * t))

def escura():
    """Els terrats: un mar de teules, i de cada canó en surt fum menys d'un, que li toca a ell."""
    g = escena('inici', 41); R = g.rg; cel(g, '#5a4668', '#1a1730', '#86688a', s=31, estrelles=36, terra_=30); lluna(g, (22, 124, -200), 17, '#ffe6c0', '#d0a27a', '#ffc890', 0.45)
    for x, w, h, z, c in ((-72, 22, 66, -168, '#322c46'), (-34, 18, 82, -176, '#2c2740'), (8, 22, 60, -170, '#352e4a'), (44, 17, 78, -176, '#2c2740'), (78, 22, 64, -166, '#322c46')): silueta(g, [(x - w, -10), (x + w, -10), (x + w, h), (x + w * 1.1, h), (x, h + w), (x - w * 1.1, h), (x - w, h)], z, c); silueta(g, [(x + w * 0.3, h), (x + w * 0.6, h), (x + w * 0.6, h + w * 1.15), (x + w * 0.3, h + w * 1.15)], z - 3, c); finestreta(g, x - w * 0.3, h * 0.72, z + 3, 2.8, 4.2, '#ffb04a', 0.26)
    teulada(g, -58, 6, -70, 50, 52, '#6a4a5e', '#33263c', 3); teulada(g, 58, 0, -78, 52, 58, '#5e4a66', '#2e2640', 9)
    xemeneia(g, A(-64, 40, -84), 12, 46, 3); xemeneia(g, A(62, 44, -92), 13, 54, 5); xemeneia(g, A(-30, 30, -112), 8, 34, 7); xemeneia(g, A(30, 26, -116), 8, 44, 8, False)
    # el carener on s'està, de teules grosses
    g.posa('t0', caixa((0, -9, -10), (150, 4, 170), 0.5), '#1c1626', w=0, res=6)
    for j in range(6):
        z = -52 + 22 * j
        for i in range(12): x = -94 + 17 * i + 8.5 * (j % 2); sd = int(R.integers(999)); g.posa(g.nom('ts_'), ovoide((x, -3.4, z), (9.6, 3.6, 14), rot((0, 1, 0), R.uniform(-4, 4))), '#6a4a5e', w=0.8, res=0.9, pell=taques('#745068', '#382a42', 6, 0.2, sd, 0.2))
    # l'escala, el cabàs de sutge i un gat que s'ho mira
    a, b = A(-40, -2, 20), A(-58, 74, -30); X = A(6.0, 0, 0)
    for q in (-1, 1): g.posa(g.nom('es_'), con(a + X * q, b + X * q, 1.5, 1.4), '#8a6040', w=0.85, res=0.5, pell=fus(3, eix=(1, 1, 1)))
    for i in range(9): p = a + (b - a) * (i + 0.7) / 9.4; g.posa(g.nom('es_'), con(p - X, p + X, 1.1, 1.1), '#a87850', w=0.7, res=0.45)
    c = A(50, 0, 18); g.posa('gal', torn([(0, 0), (8.0, 0), (10.4, 15), (9.4, 15), (0, 13.4)], c), '#6a6c7a', w=0.95, brill=0.4, res=0.55, pell=taques('#70727f', '#343644', 5, 0.22, 4, 0.2)); g.posa('gas', rugos(ovoide(c + A(0, 14.4, 0), (8.8, 4.4, 8.8)), 0.5, 3, 5), '#2c2736', w=0.9, res=0.5, pell=lambda V, N: hexa('#2c2736') + (hexa('#ff8a3a') - hexa('#2c2736')) * st(0.12, 0.4, soroll3(V * 0.5, 4))[:, None]); g.glow(c + A(0, 18, 4), 18, '#ff9a2e', 0.45); g.fanal(c + A(0, 24, 10), '#ff9a2e', 0.8, 34)
    p = A(70, 40.0, -58); NE = '#1b1824'; g.posa('gt', U(ovoide(p + A(0, 5, 0), (4.6, 6.4, 5)), ovoide(p + A(-1.4, 13, 2), (4.0, 3.5, 3.6)), con(p + A(-3.6, 15, 2), p + A(-4.6, 19, 2), 1.6, 0.2), con(p + A(0.6, 15, 2), p + A(1.4, 19, 2), 1.6, 0.2), k=1.0), NE, w=0.9, res=0.45); g.posa('gc', tubm(corba([p + A(4, 1, 0), p + A(11, 0, 0), p + A(14, 7, 0), p + A(11, 12, 0)], pas=6), 1.3, 8), NE, w=0.8); [g.posa(g.nom('gu_'), ovoide(p + A(x, 13.2, 5.4), (0.9, 0.7, 0.3)), '#ffe070', w=0, emet=1, ombra=0, res=0.25) for x in (-2.9, 0.1)]; g.glow(p + A(-1.4, 13, 6), 6, '#ffe070', 0.4)
    for i in range(16): q = A(R.uniform(-70, 70), R.uniform(30, 140), R.uniform(-90, 0)); g.posa(g.nom('gs_'), esfera(q, R.uniform(0.5, 1.0)), '#ffc070', w=0, emet=1, ombra=0, res=0.3); g.glow(q, 4, '#ff8a2a', 0.4)
    return g


def moli_lluny(g, x, y, z, k, gira, col, col2):
    """Un molí a contrallum, amb les quatre aspes."""
    silueta(g, [(x - 7 * k, y - 4), (x + 7 * k, y - 4), (x + 5 * k, y + 26 * k), (x - 5 * k, y + 26 * k)], z, col); silueta(g, [(x - 6.4 * k, y + 26 * k), (x + 6.4 * k, y + 26 * k), (x, y + 38 * k)], z + 1, col2); finestreta(g, x + 0.6 * k, y + 15 * k, z + 5, 1.5 * k, 2.4 * k, '#ffc860', 0.3); e = A(x, y + 26 * k, z + 5)
    for i in range(4): t = np.radians(gira + 90 * i); d = A(np.cos(t), np.sin(t), 0); n = A(-d[1], d[0], 0); g.posa(g.nom('ap_'), con(e, e + d * 26 * k, 0.7 * k, 0.5 * k), col2, w=0.45, res=0.5, ombra=0); P = [e + d * 7 * k, e + d * 25 * k, e + d * 25 * k + n * 6.4 * k, e + d * 7 * k + n * 6.4 * k]; c = np.mean(P, 0); g.posa(g.nom('al_'), placa([(p - c)[:2] for p in P], 0.7, c), '#e8d2a8', w=0.5, res=0.6, emet=0.25, ombra=0, pell=taques('#f0dcb0', '#a8805c', 6, 0.2, i))

def moliner():
    """El turó dels molins a cap al tard: el blat, els sacs plens i els germans que encara giren."""
    g = escena('hort', 43); R = g.rg; cel(g, '#e0965a', '#34406e', '#f2c084', s=37, estrelles=12, terra_=36); g.glow(A(30, 58, -190), 80, '#ffe0a0', 0.42)
    for z, s, col, y0 in ((-180, 3, '#7a6078', 34), (-158, 5, '#66526a', 26)): silueta(g, [(-120, -20)] + [(120, -20)] + [(x, y0 + 7 * np.sin(x * 0.03 + s) + 4 * np.sin(x * 0.07 + s * 2)) for x in np.linspace(120, -120, 25)], z, col)
    moli_lluny(g, -62, 32, -150, 1.35, 28, '#6a5468', '#3c3048'); moli_lluny(g, 60, 34, -146, 1.55, 52, '#6a5468', '#3c3048'); moli_lluny(g, 16, 36, -168, 0.8, 12, '#74607a', '#4a3c54')
    terra_nua(g, '#a8823c', '#6e5228', 5, '#8a7a34')
    def espiga(p, h, t, s): d = A(np.sin(t), np.cos(t), 0.04); e = p + d * h; g.posa(g.nom('ti_'), con(p, e, 0.45, 0.32), '#c99a48', w=0.4, res=0.45); [g.posa(g.nom('gr_'), ovoide(e + d * (1.9 * j) + A((1.0 if j % 2 else -1.0), 0, 0.4), (1.15, 1.9, 1.0), rot((0, 0, 1), -np.degrees(t) + (18 if j % 2 else -18) * -1)), '#f0c25a', w=0.45, res=0.4, pell=taques('#f6d070', '#b47a30', 1.6, 0.3, s + j)) for j in range(5)]
    for i in range(46):
        q = -1 if i % 2 else 1; x = q * R.uniform(34, 92); z = R.uniform(-96, 14); espiga(A(x, -2, z), R.uniform(22, 36), R.uniform(0.02, 0.26), i)
    # els sacs, la mola recolzada i la pala
    def sac(c, r, h, T, s): m = U(ovoide(c + T @ A(0, h * 0.42, 0), (r, h * 0.46, r * 0.86), T), ovoide(c + T @ A(0, h * 0.16, 0), (r * 1.06, h * 0.24, r * 0.92), T), con(c + T @ A(0, h * 0.7, 0), c + T @ A(0, h * 0.94, 0), r * 0.42, r * 0.34), k=2); g.posa(g.nom('sa_'), rugos(m, 0.35, 5, s), '#d2b88c', w=1.0, res=0.7, pell=taques('#dcc49a', '#927248', 7, 0.2, s, 0.18)); g.posa(g.nom('sl_'), aro(c + T @ A(0, h * 0.80, 0), r * 0.32, r * 0.48, 1.6, T, 0.4), '#8a5a38', w=0.7, res=0.5); p = c + T @ A(0, h * 0.42, r * 0.86); g.posa(g.nom('sm_'), aro(p, r * 0.26, r * 0.36, 0.8, T @ rot((1, 0, 0), 90), 0.2), '#b04a3c', w=0.3, res=0.4)
    sac(A(-60, -1, -14), 15, 40, rot((0, 0, 1), 7), 3); sac(A(-38, -1, -28), 12, 32, rot((0, 0, 1), -8), 5); sac(A(-70, -1, 12), 12, 27, rot((0, 0, 1), 14), 7)
    Rm = H('moliner'); Rm.mola(g, A(56, 21, -20), rot((0, 1, 0), -16) @ rot((1, 0, 0), -9), 22.0, 12.0, 2.0)
    for i in range(15): p = A(R.uniform(-74, 74), R.uniform(18, 128), R.uniform(-70, 6)); g.posa(g.nom('fa_'), esfera(p, R.uniform(0.5, 1.1)), '#fff2cc', w=0, emet=0.9, ombra=0, res=0.3); g.glow(p, 4, '#ffe0a0', 0.32)
    g.fanal(A(40, 60, 30), '#ffb868', 0.6, 60); return g


def pastor():
    """La jaça de dalt la muntanya: el ramat adormit, menys els que fan guàrdia."""
    g = escena('pont', 47); R = g.rg; cel(g, '#3f5a86', '#10162e', '#6a86ac', s=41, estrelles=64, terra_=36); lluna(g, (-38, 124, -200), 11, '#fff4d8', '#cdbf9a', '#cfe0ff', 0.42)
    def serra(z, P, a, b, s, neu):
        Q = [(-130, -20), (130, -20)] + [(x, y) for x, y in P[::-1]]; c = np.mean(np.array(Q, float), 0); pic = lambda V: np.interp(V[:, 0], [p[0] for p in P], [p[1] for p in P]); g.posa(g.nom('se_'), placa(np.array(Q, float) - c, 6, (c[0], c[1], z), r=0.5), a, w=0.7, res=1.8, pla=0.3, ombra=0, pell=lambda V, N: (lambda C, d: C + (hexa('#dfe8f8') - C) * (st(neu, neu * 0.45, d + 7 * soroll3(V * 0.12, s)))[:, None])(taques(a, b, 13, 0.22, s, 0.2, (0.8, 1.8, 0.8))(V, N), pic(V) - V[:, 1]))
    serra(-186, [(-130, 60), (-96, 84), (-74, 66), (-50, 104), (-24, 72), (0, 88), (26, 70), (54, 118), (84, 80), (130, 92)], '#5a6888', '#3a4668', 3, 26); serra(-150, [(-130, 58), (-84, 64), (-60, 44), (-30, 52), (0, 34), (34, 46), (62, 66), (92, 50), (130, 62)], '#4a5470', '#2e3650', 5, 9)
    terra_nua(g, '#48603e', '#2c3c30', 9, '#6f8f48'); Rp = H('pastor')
    # el ramat: blanc, i algun de negre
    def ovella(c, k, s, d, negre=False, viu=False):
        T = rot((0, 1, 0), 26 * d); h = lambda x, y, z=0.0: c + T @ (A(x * d, y, z) * k); L = [(h(0, 7), np.array((8.4, 6.2, 6.4)) * k)] + [(h(7.0 * np.cos(a), 7.4 + 4.6 * np.sin(a), 1.6 + 1.6 * np.sin(3 * a)), np.full(3, 3.1 * k)) for a in np.linspace(0, 2 * np.pi, 9, endpoint=False)]; col = ('#d9cfbe', '#8a7c78') if not negre else ('#443e50', '#1d1926'); g.posa(g.nom('ov_'), U(*[ovoide(p, r) for p, r in L], k=0.3 * k), col[0], w=1.0, res=0.62, pell=drap(col[0], col[1], s, 0.42, 0.0, 0.5))
        ca = h(9.6, 9.4, 3.0); g.posa(g.nom('oc_'), U(ovoide(ca, np.array((3.2, 3.6, 3.0)) * k, T), ovoide(ca + T @ (A(1.6 * d, -1.6, 2.0) * k), np.array((2.0, 2.0, 2.0)) * k, T), k=0.8), '#2c2632', w=0.85, res=0.5); [g.posa(g.nom('oo_'), ovoide(ca + T @ (A(3.0 * e - 0.4 * d, 0.6, -0.6) * k), np.array((2.2, 0.9, 0.8)) * k, rot((0, 0, 1), -20 * e)), '#3a3240', w=0.6, res=0.4) for e in (-1, 1)]
        for e in (-1, 1): q = ca + T @ (A(1.3 * e + 0.8 * d, 0.7, 3.0) * k); (g.posa(g.nom('ou_'), ovoide(q, np.array((0.62, 0.55, 0.3)) * k), '#ffd45a', w=0, emet=1, ombra=0, res=0.25), g.glow(q, 3.6 * k, '#ffbe4c', 0.45)) if viu else g.posa(g.nom('ou_'), ovoide(q, np.array((0.8, 0.2, 0.3)) * k), '#c9b8a8', w=0, res=0.25)
        for x in (-4.4, 3.8): g.posa(g.nom('op_'), con(h(x, 3.4, 2.6), h(x, -1.0, 3.0), 1.3 * k, 1.0 * k), '#2c2632', w=0.7, res=0.45)
    for c, k, s, d, n, v in ((A(-60, 0, -78), 1.05, 3, 1, False, False), (A(-34, 0, -100), 0.9, 4, -1, False, True), (A(36, 0, -98), 0.95, 5, 1, True, True), (A(66, 0, -76), 1.1, 6, -1, False, False), (A(-68, -1, -30), 1.45, 7, 1, False, True), (A(66, -1, -26), 1.5, 8, -1, False, False), (A(52, -1, 14), 1.2, 9, -1, True, True)): ovella(c, k, s, d, n, v)
    # el foc
    f = A(-42, 0, 18); [g.posa(g.nom('ll_'), con(f + A(np.cos(q) * 9, 0.5, np.sin(q) * 9), f + A(-np.cos(q) * 3, 8, -np.sin(q) * 3), 1.9, 1.5), FU2, w=0.8, res=0.4) for q in np.linspace(0, 5.2, 5)]; flama3(g, 'fo', f + A(0, 3, 0), 25, CALID, 1.35, 0.05); g.glow(f + A(0, 13, 4), 32, '#ffb45a', 0.45); g.fanal(f + A(0, 14, 16), '#ffb45a', 0.9, 44); [pedra(g, f[0] + 13 * np.cos(q), 1, f[2] + 11 * np.sin(q), 4.0, int(q * 10)) for q in np.linspace(0, 5.6, 8)]
    return g


def teixidora():
    """El teler: tot el que passa per aquella porta acaba penjat d'un fil."""
    g = escena('vetlla' if 'vetlla' in PAL else 'inici', 51); R = g.rg; mur(g, buit=lambda x, y, w, h: np.hypot(x, y - 84) < 46 + w * 0.2); posts(g, a='#5a3f3e', b='#33222a'); Rt = H('teixidora'); FI, FI2, FI3 = Rt.FIL, Rt.FIL2, Rt.FIL3; g.posa('w2', caixa((0, 84, ZP - 8.5), (46, 46, 1), 0.5), '#3a1c38', w=0, emet=0.5, ombra=0, res=1.6, pell=lambda V, N: hexa('#7a3a58') + (hexa('#24122c') - hexa('#7a3a58')) * st(6, 52, np.hypot(V[:, 0], V[:, 1] - 84))[:, None])
    for i in range(16): t = np.radians(360 * i / 16); p = A(48 * np.cos(t), 84 + 48 * np.sin(t), ZP + 2); g.posa(g.nom('do_'), cares(rugos(caixa(p, (6.4, 9.0, 7), 0.9, rot((0, 0, 1), np.degrees(t))), 0.35, 5, i), 7, 0.6, i, bloc=True), g.pal['paret1'], w=0.95, res=0.8, pell=taques(g.pal['paret1'], g.pal['paret2'], 8, 0.2, i, 0.16))
    # la teranyina de la finestra
    c = A(6, 88, ZP - 4); n = 13; an = [2 * np.pi * i / n + 0.1 for i in range(n)]; rad = [c + A(np.cos(a), np.sin(a), 0) * 52 for a in an]; [g.posa(g.nom('ra_'), con(c, p, 0.42, 0.42), '#ffc4d0', w=0.3, emet=0.75, ombra=0, res=0.5) for p in rad]
    for r in (7, 14, 22, 31, 41): K = []; [K.extend([c + A(np.cos(an[i % n]) * r, np.sin(an[i % n]) * r, 0), c + (A(np.cos(an[i % n]) + np.cos(an[(i + 1) % n]), np.sin(an[i % n]) + np.sin(an[(i + 1) % n]), 0) / 2) * r * 0.90]) for i in range(n + 1)]; g.posa(g.nom('ce_'), tubm(corba(K, pas=4), 0.4, 6), '#ffc4d0', w=0.3, emet=0.75, ombra=0)
    g.glow(c + A(0, 0, 6), 46, FI3, 0.28)
    # prestatges amb cabdells
    def cab(p, r, col, s): Rt.cabdell(g, g.nom('cb_'), p, r, np.eye(3), s, col)
    COL = ((FI, FI2), ('#5a78b8', '#2c3c70'), ('#d8a84a', '#8a5a28'), ('#7a5ab0', '#3e2a66'), ('#5a9a8a', '#2a5450')); fu = lambda m, s, e: g.posa(g.nom('b_'), cares(rugos(m, 0.2, 5, s), 6, 0.4, s, bloc=True), '#6b4638', w=0.9, res=0.65, pell=taques('#75503f', '#3e2723', 6, 0.18, s, 0.15, e))
    for q in (-1, 1):
        for y in (30, 62): fu(caixa((70 * q, y, ZP + 12), (20, 1.7, 11), 0.5), y, (3, 1, 1)); [cab(A(70 * q - 11 + 11.5 * i, y + 7.6, ZP + 14), 6.6 - 0.5 * (i % 2), COL[(i + y + q) % 5], i + y) for i in range(3)]
    # els que pengen del sostre, embolicats
    for x, y, h, r, s in ((-52, 104, 15, 7.4, 3), (50, 98, 18, 8.4, 4), (66, 118, 10, 5.4, 5), (-70, 122, 9, 5.0, 6)): p = A(x, y, -44); g.posa(g.nom('fi_'), con(p + A(0, h, 0), A(x, 180, -46), 0.5, 0.5), FI3, w=0.4, emet=0.4, res=0.5); g.posa(g.nom('ca_'), rugos(ovoide(p, (r, h, r)), 0.4, 4, s), '#d8c4cc', w=1.0, res=0.6, pell=lambda V, N, p=p, s=s: hexa('#e8d6dc') + (hexa('#7e5a70') - hexa('#e8d6dc')) * (0.55 + 0.45 * np.sin((V[:, 1] - p[1]) * 1.5 + 1.4 * np.sin((V[:, 0] - p[0]) * 0.45 + s)))[:, None] * 0.75); g.glow(p + A(0, 0, r), r * 2.4, FI3, 0.16)
    # el teler, amb la peça a mig fer
    for x in (34, 84): fu(caixa((x, 26, -30), (2.4, 30, 3.0), 0.5), int(x), (1, 3, 1))
    for y in (6, 54): fu(con((31, y, -30), (87, y, -30), 2.4, 2.4), y, (3, 1, 1))
    for i in range(17): x = 38 + 42 * i / 16; g.posa(g.nom('or_'), con((x, 7, -28), (x, 53, -28), 0.4, 0.4), '#f0dcd8', w=0.35, res=0.5, emet=0.2)
    g.posa('pec', placa([(-21.6, -10), (21.6, -10), (21.6, 9.4), (4, 11.6), (-8, 9.0), (-21.6, 12)], 0.8, (59, 18, -26.6), r=0.2), FI, w=0.8, res=0.6, emet=0.2, pell=lambda V, N: hexa(FI) + (hexa(FI2) - hexa(FI)) * (0.5 + 0.5 * np.sign(np.sin(V[:, 0] * 0.9) * np.sin(V[:, 1] * 0.9)))[:, None] * 0.8)
    for x, z, r, k in ((-46, 14, 10, 0), (-64, -8, 12, 2), (-34, 24, 6.4, 3), (46, 24, 8, 1)): cab(A(x, r - 1, z), r, COL[k], int(r * 7))
    P = corba([(-40, 1, 24), (-22, 0.6, 32), (0, 0.6, 26), (24, 0.6, 34), (40, 2, 26)], pas=9); g.posa('filt', tubm(P, 0.8, 7), FI3, w=0.5, emet=0.4)
    ciris(g, ((-82, -1, 12, 14, 3.0), (-74, -1, 20, 9, 3.2), (80, -1, 16, 12, 3.0)), CALID, '#ffb45a'); g.fanal(A(-60, 20, 26), '#ffb06a', 0.8, 40); g.fanal(A(56, 40, 6), '#ff9ab0', 0.6, 44)
    return g


def bus():
    """El fons: un vaixell que ja no va enlloc, i tot el que hi ha anat a viure."""
    g = escena('panta', 53); R = g.rg; g.posa('cel', caixa((0, 90, -210), (170, 150, 2), 0.5), '#1d5a68', w=0, pla=1, emet=0.6, ombra=0, res=3.2, pell=lambda V, N: (lambda t, n: hexa('#0f3448') + (hexa('#4fb0b0') - hexa('#0f3448')) * t[:, None] ** 1.4 * 0.9 + 0.05 * n[:, None])(st(20, 170, V[:, 1] + 0.12 * V[:, 0]), soroll3(V * (0.02, 0.05, 0.01), 5)))
    g.glow(A(10, 168, -200), 90, '#a8fff0', 0.36)
    # el vaixell, clavat de proa
    T = rot((0, 0, 1), 15) @ rot((0, 1, 0), -8); o = A(40, 26, -118); h = lambda x, y, z=0.0: o + T @ A(x, y, z); a, b = '#5c5248', '#2c2a30'; mo = lambda s: (lambda V, N: (lambda C: C + (hexa('#4f7a56') - C) * (st(0.1, 0.4, soroll3(V * 0.09, s)) * 0.7)[:, None])(taques(a, b, 8, 0.2, s, 0.18, (2.4, 0.8, 1))(V, N)))
    for j in range(8): y = -24 + 8.0 * j; w = 40 + 3.0 * j; z = -4 + 1.0 * j; [g.posa(g.nom('ta_'), cares(rugos(caixa(h(-w + (2 * w / 3) * (i + 0.5) + 3 * (j % 2), y, z), (w / 3 - 0.8, 3.7, 4), 0.6, T), 0.4, 5, i + 3 * j), 8, 0.7, i + 3 * j, bloc=True), a, w=0.85, res=0.95, pell=mo(i + 3 * j)) for i in range(3) if (i, j) not in ((1, 3), (1, 4), (0, 6))]
    g.posa('for', caixa(h(0, 8, -10), (26, 22, 3), 0.5, T), '#0b1620', w=0, res=3)
    for x, L in ((-12, 78), (26, 60)): g.posa(g.nom('pa_'), con(h(x, 36, -8), h(x - 2, 36 + L, -10), 3.0, 1.8), a, w=0.95, res=0.8, pell=mo(int(L))); g.posa(g.nom('ve_'), con(h(x - 22, 36 + L * 0.66, -7), h(x + 20, 36 + L * 0.70, -7), 1.6, 1.4), a, w=0.8, res=0.7, pell=mo(3))
    for x0, x1, y1 in ((-46, -14, 100), (4, -14, 104)): g.posa(g.nom('ob_'), con(h(x0, 36, -4), h(x1, y1, -8), 0.5, 0.5), '#3f3a40', w=0.4, res=0.5)
    # la vela esparracada
    P = [(-20, 0), (18, 0), (15, -14), (18, -26), (8, -22), (2, -34), (-6, -24), (-13, -30), (-17, -14)]; g.posa('vel', placa([(x, y) for x, y in P][::-1], 0.7, h(-13, 86, -4), T, r=0.2), '#7a8a84', w=0.85, res=0.9, pell=taques('#8a9a92', '#46585a', 9, 0.24, 4, 0.2))
    terra_nua(g, '#7a7a64', '#46504e', 11, '#5f7a6a')
    # coralls, algues i roques
    def corall(p, k, col, s):
        Rg_ = np.random.default_rng(s)
        def br(q, d, L, r, n): e = q + d * L; g.posa(g.nom('co_'), con(q, e, r, r * 0.8), col[0], w=0.7, res=0.45, pell=taques(col[0], col[1], 3, 0.24, s + n)); (g.posa(g.nom('cp_'), esfera(e, r * 1.0), col[2], w=0.6, res=0.4, emet=0.35) if n == 0 else [br(e, (lambda v: v / np.linalg.norm(v))(d + A(m * 0.62 + Rg_.uniform(-0.15, 0.15), 0.18, Rg_.uniform(-0.2, 0.3))), L * 0.78, r * 0.74, n - 1) for m in (-1, 1)])
        br(p, A(0, 1, 0), 12 * k, 2.6 * k, 3)
    corall(A(-56, -2, -18), 1.25, ('#f0705a', '#8a2c3a', '#ffc4a8'), 3); corall(A(66, -2, 4), 1.05, ('#e8a04a', '#8a4c2c', '#ffe6b0'), 5); corall(A(-78, -2, 10), 0.8, ('#b06ad0', '#5a2f7a', '#f0ccff'), 7); corall(A(-22, -2, -72), 0.7, ('#5fc0a8', '#2a6a64', '#d0fff0'), 9)
    for i in range(12): q = -1 if i % 2 else 1; x = q * R.uniform(40, 88); z = R.uniform(-90, 0); L = R.uniform(44, 92); P = corba([(x + 6 * np.sin(j * 1.3 + i), -3 + L * j / 5, z) for j in range(6)], pas=5); g.posa(g.nom('al_'), cinta(P, 2.7 * np.sin(np.linspace(0.5, np.pi - 0.06, len(P))) + 0.1, np.array([A(0.3 * np.sin(j * 0.4), 0, 1) for j in range(len(P))]), 0.3), ('#4f8a4e', '#3a6e56')[i % 2], w=0.7, res=0.5, rev='#2a4c3c', pell=taques(('#5f9a54', '#3f7a5e')[i % 2], '#234a3e', 6, 0.2, i))
    for x, z, r, s in ((-44, 12, 8, 1), (-66, 22, 10, 2), (48, 20, 9, 3), (78, -14, 12, 4), (-86, -30, 14, 5)): pedra(g, x, 1, z, r, s, '#5a6a72', '#33424c')
    # els peixos i les bombolles
    for i, (x, y, z, k, d) in enumerate(((-50, 78, -70, 1.3, 1), (-64, 92, -80, 1.0, 1), (-36, 98, -90, 0.9, 1), (62, 118, -70, 1.1, -1))): p = A(x, y, z); c_ = ('#ffb84a', '#c0602c'); g.posa(g.nom('px_'), U(ovoide(p, (6.4 * k, 3.6 * k, 2 * k)), con(p - A(5 * k * d, 0, 0), p - A(9.6 * k * d, 0, 0), 0.8 * k, 3.2 * k), k=0.8), c_[0], w=0.8, res=0.5, emet=0.3, pell=taques(c_[0], c_[1], 2.6, 0.3, i, 0.2, (2.2, 0.5, 1))); g.posa(g.nom('pu_'), esfera(p + A(3.4 * k * d, 0.8 * k, 1.8 * k), 0.8 * k), '#1a1420', w=0, res=0.25)
    for i in range(22): p = A(R.choice((-1, 1)) * R.uniform(26, 80), R.uniform(16, 140), R.uniform(-60, 10)); r = R.uniform(0.9, 2.8); g.posa(g.nom('bo_'), esfera(p, r), '#7fdcd8', w=0.6, emet=0.55, ombra=0, res=0.35, pell=lambda V, N: hexa('#3f9aa4') + (hexa('#d8fff8') - hexa('#3f9aa4')) * st(0.55, 0.05, np.abs(N[:, 2]))[:, None]); g.glow(p, r * 2.2, '#8ff0e4', 0.24)
    g.fanal(A(-30, 70, 40), '#8ff0e4', 0.7, 70); g.fanal(A(50, 26, 30), '#6ff0e0', 0.5, 40); return g


def nuvol():
    """La plana, un quart abans que comenci a ploure de debò. Bé: ja plou."""
    g = escena('pont', 57); R = g.rg; cel(g, '#6a84a0', '#1d2236', '#8ea6bc', s=47, estrelles=0, terra_=28); g.glow(A(-50, 62, -196), 60, '#d8ecff', 0.34)
    RN = H('nuvol')
    for k, (x, y, z, s, a, b) in enumerate(((-70, 138, -150, 1.5, '#5c5a78', '#2c2a42'), (-24, 150, -156, 1.7, '#524f6c', '#28263c'), (34, 140, -148, 1.6, '#5c5a78', '#2c2a42'), (80, 128, -140, 1.4, '#524f6c', '#28263c'), (-90, 112, -132, 1.0, '#6a6886', '#34324c'), (66, 108, -156, 0.9, '#6a6886', '#34324c'))): q = np.random.default_rng(k); L = [ovoide(A(x, y, z) + A(q.uniform(-22, 22), q.uniform(-7, 8), q.uniform(-4, 6)) * s, np.array((q.uniform(9, 14), q.uniform(8, 11), 9)) * s) for _ in range(9)]; g.posa(g.nom('nu_'), U(*L, k=2.4), a, w=0.95, res=1.5, ombra=0, pell=drap(a, b, k + 3, 0.12, -0.2, 0.45))
    # el llamp de lluny, quiet, que només fa de rerefons
    P = [(58, 112), (50, 92), (57, 90), (46, 68), (52, 67), (43, 46)]; K = np.array([A(*P[j], -164) + (A(*P[j + 1], -164) - A(*P[j], -164)) * t for j in range(5) for t in np.linspace(0, 1, 6)[:-1]] + [A(*P[-1], -164)]); g.posa('lla', cinta(K, np.linspace(1.9, 0.3, len(K)), np.array([A(0, 0, 1)] * len(K)), 0.3), '#e8f6ff', w=0.4, emet=1, ombra=0); g.glow(A(50, 80, -158), 44, '#a8d8ff', 0.36)
    for z, s, col, y0 in ((-184, 3, '#4c6478', 30), (-160, 6, '#3c5264', 20)): silueta(g, [(-120, -20), (120, -20)] + [(x, y0 + 9 * np.sin(x * 0.028 + s) + 3 * np.sin(x * 0.08 + s)) for x in np.linspace(120, -120, 25)], z, col)
    terra_nua(g, '#4a6450', '#2c4040', 13, '#6a8a4c')
    # l'arbre que el vent ja ha doblegat, i la tanca
    tronc(g, -66, -46, 9, 82, 20, '#4a4048', '#28222e', 5); B0 = A(-48, 74, -48); q = np.random.default_rng(7)
    for i in range(9): a = np.radians(-6 + 17 * i); d = A(np.cos(a) * 1.0 + 0.5, np.sin(a) * 0.62, 0.1 * np.sin(i)); d /= np.linalg.norm(d); K = corba([B0 + A(-4 + i, -4 + i, 0), B0 + d * 16, B0 + d * 30 + A(9, -3, 2), B0 + d * 38 + A(20, -7, 3)], pas=6); g.posa(g.nom('br_'), tubm(K, np.linspace(2.8, 0.4, len(K)), 8), '#4a4048', w=0.85, pell=taques('#544a52', '#28222e', 4, 0.2, i)); [fulla(g, g.nom('fu_'), corba([K[j], K[j] + A(7, 2, 2), K[j] + A(13, -1, 2)], pas=4), 4.6, ('#5f8a4a', '#4a7050', '#86944a')[int(q.integers(3))], (0, 0, 1), nervi=0.2, w=0.6) for j in range(6, len(K), 3)]
    for i, x in enumerate((36, 52, 68, 84)): t = (4, -7, 3, 9)[i]; g.posa(g.nom('ta_'), cares(rugos(caixa((x, 13, -34 + 2 * i), (3.2, 17, 2.4), 0.6, rot((0, 0, 1), t)), 0.3, 4, i), 6, 0.6, i, bloc=True), '#6a5a50', w=0.95, res=0.65, pell=taques('#75645a', '#3c3236', 5, 0.2, i, 0.18, (0.6, 2.4, 0.6)))
    for y, t in ((9, 2), (21, -3)): g.posa(g.nom('ta_'), cares(rugos(caixa((61, y, -29), (32, 2.2, 1.6), 0.5, rot((0, 0, 1), t)), 0.3, 4, y), 7, 0.5, y, bloc=True), '#75645a', w=0.9, res=0.65, pell=taques('#75645a', '#3c3236', 5, 0.2, y, 0.18, (2.4, 0.6, 0.6)))
    # bassals que miren el cel i la pluja que hi pica
    for i, (x, z, r) in enumerate(((-34, 18, 19), (42, 22, 17), (-70, 6, 14), (18, -44, 15), (-14, -60, 12))): c = A(x, 0.5, z); g.posa(g.nom('ba_'), torn([(0, -0.4), (r, -0.4), (r * 1.03, 0), (0, 0.3)], c, ang=lambda q_, r_, y_: 1 + 0.16 * np.sin(2 * q_ + i) + 0.09 * np.sin(5 * q_)), '#86b0c8', w=0.7, res=0.7, emet=0.35, ombra=0, pell=taques('#a4cce0', '#4a708c', 7, 0.28, i, 0.2, (0.6, 1, 2.2))); [g.posa(g.nom('on_'), aro(c + A(dx, 0.6, dz), q_, q_ + 0.5, 0.3), '#e8f8ff', w=0, emet=0.9, ombra=0, res=0.3) for dx, dz, q_ in ((-r * 0.4, 1, 3.0), (r * 0.36, -1.5, 4.4))]
    for i in range(64): p = A(R.uniform(-92, 92), R.uniform(4, 150), R.uniform(-130, 24)); l = R.uniform(6, 13); g.posa(g.nom('pl_'), con(p, p + A(-0.20 * l, l, 0), 0.42, 0.10), '#b8dcf0', w=0.25, emet=0.7, ombra=0, res=0.4)
    g.fanal(A(-40, 60, 40), '#a8d0f0', 0.7, 70); return g


def ocellaire():
    """L'ocelleria: totes les portes obertes, i tothom s'hi ha quedat."""
    g = escena('hort', 61); R = g.rg; cel(g, '#7a4a5e', '#221a38', '#b06a68', s=53, estrelles=24, terra_=50); RO = H('ocellaire')
    dins = lambda x, y, w, h: any((abs(x - a) < 19 + w * 0.5 and 26 < y < 92) or np.hypot((x - a) / 19, max(0, y - 92) / 24) < 1.0 for a in (-46, 0, 46)); mur(g, buit=dins); treu_fons(g); lloses(g); a_, b_ = g.pal['paret1'], g.pal['paret2']
    for a in (-46, 0, 46):
        for i in range(9): t = np.radians(10 + 160 * i / 8); g.posa(g.nom('do_'), cares(rugos(caixa((a + 21 * np.cos(t), 92 + 25 * np.sin(t), ZP + 2), (4.8, 4.2, 6), 0.8, rot((0, 0, 1), np.degrees(t))), 0.3, 4, i), 6, 0.5, i, bloc=True), a_, w=0.9, res=0.75, pell=taques(a_, b_, 7, 0.2, i, 0.18))
        g.posa(g.nom('am_'), cares(caixa((a, 24, ZP + 4), (22, 2.4, 9), 0.6), 7, 0.6, 3, bloc=True), a_, w=0.9, res=0.75, pell=taques(a_, b_, 7, 0.2, 5, 0.18))
    for z, s, col, y0 in ((-184, 3, '#6a4a66', 56), (-164, 6, '#54395a', 40)): silueta(g, [(-120, -20), (120, -20)] + [(x, y0 + 8 * np.sin(x * 0.04 + s) + 4 * np.sin(x * 0.11 + s)) for x in np.linspace(120, -120, 25)], z, col)
    # gàbies penjades i de peu, i cadascuna amb el seu foc
    def gab(c, k, s, col, cad=True):
        dor = taques('#e0b04c', '#7c4e28', 3, 0.24, s, 0.2); pr = [(9, 0), (9.4, 6), (8.8, 12), (6.4, 17), (2.6, 20), (0.6, 21)]; q = lambda x, y, z=0.0: c + A(x, y, z) * k
        for i in range(12): t = 2 * np.pi * i / 12 + 0.2; g.posa(g.nom('gb_'), tubm(corba([q(r * np.sin(t), y, r * np.cos(t)) for r, y in pr], pas=5), 0.55 * k, 6), OR, w=0.5, brill=0.5, pell=dor)
        for y, r in ((0, 9.2), (12, 8.9)): g.posa(g.nom('ga_'), aro(q(0, y), (r - 0.5) * k, (r + 0.6) * k, 0.8 * k), OR, w=0.6, brill=0.5, res=0.45, pell=dor)
        g.posa(g.nom('gf_'), torn([(0, -2.4), (6, -2.4), (9.6, -0.6), (9.6, 0.3), (0, 0.3)], c).escala((k, k, k), c), OR, w=0.85, brill=0.5, res=0.55, pell=dor); g.posa(g.nom('gn_'), aro(q(0, 23), 1.2 * k, 2.2 * k, 0.8 * k, rot((1, 0, 0), 90)), OR, w=0.7, res=0.4); g.posa(g.nom('oc_'), U(ovoide(q(0, 5.6), np.array((3.4, 3.8, 3.2)) * k), ovoide(q(0.8, 9.6, 0.8), np.array((2.6, 2.5, 2.4)) * k), con(q(-2, 4), q(-6.6, 1.0), 1.8 * k, 0.5 * k), k=1.0 * k), col[0], w=0.85, res=0.45, emet=0.55, pell=taques(col[0], col[1], 3, 0.26, s, 0.2)); g.posa(g.nom('ob_'), con(q(2.6, 9.4, 2.0), q(5.0, 8.8, 2.6), 0.8 * k, 0.1), '#ffe08a', w=0.5, res=0.3); g.posa(g.nom('ou_'), esfera(q(1.6, 10.2, 3.0), 0.5 * k), '#1a1018', w=0, res=0.2); g.glow(q(0, 8, 4), 18 * k, col[2], 0.42); g.fanal(q(0, 8, 14), col[2], 0.6, 24 * k)
        if cad: cadena(g, g.nom('cd'), [(c[0], 172, c[2]), q(0, 24.5)], '#6a5038', 1.5 * k, w=0.45)
    F = ('#ff8a34', '#b02c2a', '#ff9a38'); V = ('#6ad08a', '#2a6a5a', '#8affb0'); L = ('#c07cf0', '#5a2f8a', '#d8a8ff'); BL = ('#6ab8f0', '#2a508a', '#a8e0ff')
    gab(A(-60, 76, -40), 1.15, 3, F); gab(A(58, 86, -44), 1.05, 4, V); gab(A(-28, 112, -58), 0.8, 5, BL); gab(A(30, 118, -56), 0.72, 6, L); gab(A(74, 48, -52), 0.8, 7, F); gab(A(62, 2.6, 4), 1.25, 8, BL, False); gab(A(-66, 2.6, -4), 1.1, 9, L, False)
    # la perxa dels que no en volen cap, de gàbia
    g.posa('pe', con((-46, -1, 16), (-46, 40, 16), 1.6, 1.4), FU2, w=0.85, res=0.5); g.posa('pf', con((-60, 40, 16), (-34, 41, 16), 1.5, 1.4), FU2, w=0.85, res=0.5)
    for x, s in ((-54, 1), (-41, 2)): p = A(x, 47, 17); g.posa(g.nom('co_'), U(ovoide(p, (3.6, 5.0, 3.6)), ovoide(p + A(0.6, 6.4, 0.6), (2.9, 2.7, 2.7)), con(p + A(-1, -3, -1), p + A(-3.6, -10, -1.6), 2.0, 0.8), k=1.2), '#2f2a38', w=0.95, res=0.4, pell=drap('#3e3850', '#17131e', 5, 0.5)); g.posa(g.nom('cb_'), con(p + A(2.6, 6.2, 2.2), p + A(6.0, 5.0, 2.8), 0.9, 0.1), '#c98a3a', w=0.6, res=0.3); g.posa(g.nom('cu_'), esfera(p + A(1.8, 7.2, 3.0), 0.62), '#ffd070', w=0, emet=1, ombra=0, res=0.2)
    for i in range(13): p = A(R.uniform(-72, 72), R.uniform(2, 120), R.uniform(-60, 20)); t = R.uniform(0, 360); d = rot((0, 0, 1), t) @ A(0, 1, 0); RO.ploma(g, g.nom('pm_'), p, d, (0.2, 0.1, 1), 10.0, 2.4, (RO.PLO3, RO.ROIG, '#d8a04a')[i % 3], RO.PLO2, (RO.PLO4, '#ff9a5a', '#fff0c0')[i % 3], 0.6, i)
    return g


def astrologa():
    """L'observatori: la cúpula oberta i tot el cel a dins."""
    g = escena('torre' if 'torre' in PAL else 'inici', 67); R = g.rg; RA = H('astrologa')
    def pell(V, N):
        t = st(30, 160, V[:, 1])[:, None]; c = hexa('#3a3f86') + (hexa('#10122e') - hexa('#3a3f86')) * t; e = (V[:, 1] - 96) - 0.62 * V[:, 0]; n = soroll3(V * (0.03, 0.03, 0.01), 5) + 0.5 * soroll3(V * (0.08, 0.08, 0.01), 7); k = np.exp(-(e / 21) ** 2) * (0.62 + 0.6 * n); c = c + (hexa('#b79cf0') - c) * (k.clip(0, 1) * 0.8)[:, None]; return c + (hexa('#ffe9ff') - c) * (np.exp(-(e / 8) ** 2) * (0.35 + 0.7 * n)).clip(0, 0.8)[:, None]
    g.posa('cel', caixa((0, 90, -210), (170, 150, 2), 0.5), '#3a3f86', w=0, pla=1, emet=0.7, ombra=0, res=2.6, pell=pell)
    for i in range(120): x, y = R.uniform(-90, 90), R.uniform(40, 176); r = R.choice((0.35, 0.55, 0.9), p=(0.5, 0.35, 0.15)); g.posa(g.nom('s_'), esfera((x, y, -204), r), ('#fff4d0', '#dfe6ff', '#ffd8f0')[i % 3], w=0, emet=1, ombra=0, res=0.3); (g.glow(A(x, y, -202), 6, '#fff0c8', 0.4) if r > 0.8 else None)
    RA.astre(g, 'pg', A(-40, 116, -170), 13, ('#e88a4a', '#a8442e', '#ffd08a'), 3, '#f0d6a0', rot((0, 0, 1), 24), 0.9); RA.astre(g, 'pp', A(50, 134, -176), 6.4, ('#58a8d8', '#2c5a9c', '#c8f0ff'), 5, None, None, 0.8)
    # la cúpula: dues costelles de bronze i l'escletxa oberta
    lloses(g, col=None); mur(g, y1=44, z=ZP); treu_fons(g); g.posa('w0', caixa((0, 14, ZP - 11), (106, 30, 2), 0.5), '#0a080c', w=0, res=6); OB, OB2 = '#a87c44', '#4c3428'; du = lambda s: taques(OB, OB2, 6, 0.22, s, 0.2)
    for q in (-1, 1):
        for i, (x0, w) in enumerate(((84, 10), (62, 8))): P = corba([A(x0 * q, 44, ZP + 6 + 6 * i), A((x0 + 2) * q, 84, ZP + 8 + 6 * i), A((x0 - 10) * q, 126, ZP + 10 + 6 * i), A((x0 - 38) * q, 168, ZP + 12 + 6 * i)], pas=9); g.posa(g.nom('cu_'), tubm(P, w * 0.5, 10), OB, w=1.0, brill=0.4, res=0.9, pell=du(i + 3)); [reblo(g, P[j] + A(0, 0, w * 0.5), 1.5, OR) for j in range(2, len(P), 4)] if False else None
        g.posa(g.nom('cv_'), caixa((92 * q, 104, ZP - 2), (22, 62, 3), 1), '#2f2a4a', w=0.8, res=2, pell=taques('#3a3560', '#1c1934', 12, 0.2, 5, 0.2))
    g.posa('cor', cares(caixa((0, 46, ZP + 4), (98, 3.0, 9), 0.6), 8, 0.6, 4, bloc=True), OB, w=1.0, brill=0.35, res=0.9, pell=du(9))
    # el telescopi, que apunta on ella ja sap
    b0, b1 = A(42, 52, -40), A(80, 104, -62); d = (b1 - b0) / np.linalg.norm(b1 - b0); X = lambda t: b0 + (b1 - b0) * t; or_ = taques('#e0b050', '#80522c', 5, 0.24, 6, 0.2)
    for i, (t0, t1, r) in enumerate(((-0.18, 0.12, 4.0), (0.10, 0.52, 6.2), (0.50, 1.06, 8.6))): B = base(d, (0, 0, 1)); g.posa(g.nom('tl_'), con(X(t0), X(t1), r, r), '#e0b050', w=1.05, brill=0.6, res=0.6, pell=or_); g.posa(g.nom('ta_'), aro(X(t1), r * 0.7, r * 1.22, 1.8, B, 0.4), '#8a5c34', w=0.85, brill=0.4, res=0.5)
    g.posa('ln', ovoide(X(1.08), (7.0, 1.4, 7.0), base(d, (0, 0, 1))), '#a8d8ff', w=0.6, emet=0.7, ombra=0, res=0.5); g.glow(X(1.1), 16, '#bfe4ff', 0.4); p = X(0.36); [g.posa(g.nom('tp_'), con(p + A(0, -5, 0), A(p[0] + x, -2, p[2] + z), 2.2, 1.8), '#6b4636', w=0.95, res=0.6, pell=fus(4, eix=(0.8, 2.4, 0.8))) for x, z in ((-15, 12), (16, 12), (2, -16))]; g.posa('tn', esfera(p + A(0, -5, 0), 5.0), '#8a5c34', w=0.9, brill=0.5, res=0.55)
    # la taula amb els mapes, els llibres i el globus
    fu = lambda m, s, e, c='#6b4636': g.posa(g.nom('b_'), cares(rugos(m, 0.2, 5, s), 6, 0.4, s, bloc=True), c, w=0.9, res=0.65, pell=taques(c, '#3a241f', 6, 0.18, s, 0.15, e)); fu(caixa((-60, 27, -34), (26, 2.2, 15), 0.6), 7, (3, 1, 1)); [fu(con((-60 + 21 * q, 26, -24), (-60 + 23 * q, -3, -22), 2.6, 2.0), 8, (1, 3, 1)) for q in (-1, 1)]
    g.posa('map', placa([(-17, -9), (16, -10), (17, 8), (-15, 9)], 0.5, (-60, 29.8, -30), rot((1, 0, 0), -80) @ rot((0, 0, 1), 6), r=0.2), '#e8dcc0', w=0.7, res=0.5, pell=taques('#efe4c8', '#a8947a', 6, 0.2, 4)); [g.posa(g.nom('ll_'), caixa((-76 + dx, 31.6 + 3.8 * i, -38), (8.4 - i, 1.7, 6.4), 0.3, rot((0, 1, 0), 12 * i - 10)), ('#8a3a4a', '#3f5a86', '#5a7a4a')[i], w=0.8, res=0.5) for i, dx in enumerate((0, 1.4, -0.8))]
    c = A(-46, 41, -38); g.posa('gl', esfera(c, 9), '#3f5aa8', w=0.95, res=0.5, emet=0.25, pell=taques('#4a68b8', '#d8b878', 7, 0.12, 5, 0.2)); g.posa('gm', aro(c, 10.0, 11.2, 1.4, rot((0, 0, 1), 24) @ rot((1, 0, 0), 90), 0.3), OR, w=0.8, brill=0.6, res=0.45); g.posa('gp', torn([(0, -12), (6, -12), (5, -10.6), (1.4, -9.4), (1.2, -8), (0, -8)], c), OR, w=0.8, brill=0.6, res=0.45)
    # el cercle dels signes, a terra
    for r in (32, 42): g.posa(g.nom('ce_'), aro((0, 0.5, 6), r, r + 1.1, 0.5), '#ffd66a', w=0.3, emet=0.8, ombra=0, res=0.5)
    [RA.estel(g, g.nom('es_'), A(37 * np.sin(t), 1.0, 6 + 37 * np.cos(t)), 2.8, '#ffd66a', rot((1, 0, 0), -90), 1.0, 0.4) for t in np.linspace(0, 2 * np.pi, 13)[:-1]]
    ciris(g, ((-84, -1, 14, 13, 3.0), (-74, -1, 22, 8, 3.2), (80, -1, 18, 15, 3.0), (72, -1, 26, 9, 3.2), (-38, 29.4, -28, 7, 2.4)), CALID, '#ffd66a'); g.fanal(A(-60, 50, 10), '#ffd08a', 0.9, 46); g.fanal(A(54, 60, -4), '#c8b8ff', 0.6, 50)
    return g


HEROIS = dict(escura=escura, moliner=moliner, pastor=pastor, teixidora=teixidora, bus=bus, nuvol=nuvol, ocellaire=ocellaire, astrologa=astrologa)
def fes(v): return HEROIS[v]()
NOMS = {'retrat_escura': 'escura', 'retrat_moliner': 'moliner', 'retrat_pastor': 'pastor', 'retrat_teixidora': 'teixidora', 'retrat_bus': 'bus', 'retrat_nuvol': 'nuvol', 'retrat_ocellaire': 'ocellaire', 'retrat_astrologa': 'astrologa'}
