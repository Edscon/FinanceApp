# Els fons dels retrats (2): el lloc de cada heroi de la 0.069. De nit, i amb la llum de qui hi viu.
from fig_retrats import *
import fig_retrats as F1
Rg = np.random.default_rng


def treu_fons(g):
    """Treu el tauler fosc que `mur` posa al darrere de tot: per una finestra s'hi ha de veure el cel."""
    g.P.pop()

def tronc(g, x, z, r=8.0, h=170, inc=0.0, a='#4a3c36', b='#2c2324', s=1, arrels=True):
    """Un arbre gruixut que surt per dalt de la vinyeta."""
    P = corba([(x, -4, z), (x + inc * 0.35, h * 0.35, z), (x + inc, h, z - 2)], pas=12); q = np.linspace(0, 1, len(P)); k = r * (1 + 0.75 * np.exp(-q * 11)) * (1 - 0.25 * q); m = rugos(tub([p for p in P], list(k), k=1.0), 0.8, 6, s); g.posa(g.nom('ar_'), m, a, w=0.95, res=1.1, pell=taques(a, b, 7, 0.2, s, 0.2, (0.6, 3.2, 0.6)))
    if arrels: [g.posa(g.nom('ra_'), tubm(corba([(x, 7, z), (x + r * 1.5 * d, 3.0, z + 6), (x + r * 2.6 * d, -3, z + 12)], pas=7), np.linspace(r * 0.45, 0.8, 15), 9), a, w=0.8, pell=taques(a, b, 5, 0.2, s + 1, 0.18)) for d in (-1, 1)]
    return m

def terra_nua(g, a, b, s=3, molsa=None, z0=-130):
    """Terra de bosc: una sola peça ondulada, amb molsa o fullaraca."""
    nx, nz = 110, 90; G = np.zeros((nx, nz, 3))
    for i, x in enumerate(np.linspace(-120, 120, nx)):
        for j, z in enumerate(np.linspace(72, z0, nz)): G[i, j] = (x, -1.2 + 2.2 * np.sin(x * 0.05 + s) * np.cos(z * 0.06) * min(1, abs(x) / 40) + max(0, abs(x) - 40) * 0.05, z)
    f = taques(a, b, 9, 0.2, s, 0.18); g.posa('ter', graella(G), a, w=0.7, rev=b, pell=(lambda V, N: (lambda c, k: c + (hexa(molsa) - c) * k)(f(V, N), st(0.05, 0.3, soroll3(V * 0.06, s + 2))[:, None])) if molsa else f)

def pedra(g, x, y, z, r, s=1, a='#6a646c', b='#45414a', k=(1.2, 0.8, 1.0)): g.posa(g.nom('pe_'), cares(rugos(ovoide((x, y, z), A(*k) * r), 0.08 * r, 0.6 * r, s), 0.8 * r, 0.12 * r, s), a, w=0.85, res=max(0.4, r * 0.08), pell=taques(a, b, 5, 0.2, s, 0.16))

def bota(g, c, r, T=None, s=1, l=1.25, a='#8f5c34', b='#553420'):
    """Una bóta ajaguda, de cara: la tapa, el broc i els cèrcols."""
    T = np.eye(3) if T is None else T; B = T @ rot((1, 0, 0), 90); f = taques(a, b, 5, 0.2, s, 0.16, (1, 1, 1)); g.posa(g.nom('bo_'), torn([(0, -r * l), (r * 0.82, -r * l), (r, 0), (r * 0.84, r * l), (r * 0.84 - 1.4, r * l), (r * 0.84 - 1.4, r * l - 2.2), (0, r * l - 2.2)], c, B, suau=False), a, w=1.0, res=0.6, pell=f)
    for y, q in ((r * l * 0.93, 0.90), (r * l * 0.62, 0.97)): g.posa(g.nom('ce_'), aro(c + B @ A(0, y, 0), r * q - 1.2, r * q + 0.7, 1.5, B, 0.3), FE, **{**FERRO, 'res': 0.55})
    for i in range(-2, 3): x = i * r * 0.3; h = np.sqrt(max(0, (r * 0.82) ** 2 - x * x)); g.raya([c + T @ A(x, -h, r * l - 2.0), c + T @ A(x, h, r * l - 2.0)], 0.5, marge=1.2)
    p = c + T @ A(0, -r * 0.38, r * l - 1.6); g.posa(g.nom('br_'), con(p, p + T @ A(0, -0.6, 6), 1.5, 1.1), OR, w=0.7, brill=0.4, res=0.35); g.posa(g.nom('bq_'), con(p + T @ A(-2.4, 2.0, 4), p + T @ A(2.4, 2.0, 4), 0.8, 0.8), OR, w=0.6, res=0.3)

def ciris(g, L, pal, col): 
    for i, (x, y, z, h, r) in enumerate(L): e = fig_preso.ciri(g, (x, y, z), h, r, 8.0, i + 3, pal); g.glow(e, 9, col, 0.34)


def boter():
    """El celler: la volta, les bótes apilades i el vi que encara hi crema."""
    g = escena('mina', 23); R = g.rg; lloses(g); a, b = g.pal['paret1'], g.pal['paret2']; g.posa('w0', caixa((0, 80, ZP - 14), (120, 110, 2), 0.5), '#140b0c', w=0, res=6)
    mur(g, buit=lambda x, y, w, h: (abs(x) < 62 and y < 60) or np.hypot(x / 62, max(0, y - 60) / 66) < 0.98)
    for i in range(15): t = np.radians(4 + 172 * i / 14); p = A(65 * np.cos(t), 60 + 69 * np.sin(t), ZP + 3); g.posa(g.nom('do_'), cares(rugos(caixa(p, (7.4, 7.2, 8), 0.9, rot((0, 0, 1), np.degrees(t))), 0.35, 5, i), 7, 0.6, i, bloc=True), a, w=1.0, res=0.8, pell=taques(a, b, 8, 0.2, i, 0.16))
    for i, (x, y, r) in enumerate(((-44, 17, 17), (-8, 17, 17), (28, 17, 17), (-26, 47, 16.5), (10, 47, 16.5), (46, 47, 15.5), (-8, 77, 16), (28, 76, 15))): bota(g, A(x, y, -88 - 3 * (i % 2)), r, rot((0, 0, 1), 5 * (i % 3 - 1)), i + 2, 0.7)
    for x, z, r, s in ((-60, -22, 17, 9), (62, -26, 18, 12)): c = A(x, r - 1, z); bota(g, c, r, rot((0, 1, 0), 24 if x < 0 else -24), s, 1.0, '#9a6438', '#5c3822'); g.posa(g.nom('fa_'), caixa((x, 1.5, z + 6), (13, 2.4, 3), 0.4), FU2, w=0.8, res=0.5)
    ciris(g, ((-62, 31, -20, 9, 2.6), (-54, 31, -16, 6, 2.2), (60, 33, -22, 10, 2.6)), CALID, '#ffb45a')
    c = A(26, 0.4, 20); g.posa('toll', torn([(0, -0.5), (20, -0.5), (21, 0), (0, 0.5)], c, ang=lambda q, r, y: 1 + 0.16 * np.sin(2 * q + 1) + 0.12 * np.sin(5 * q)), '#c0203c', w=0.8, res=0.6, emet=0.8, ombra=0, pell=taques('#e03a4e', '#7e1230', 6, 0.3, 4)); g.glow(c + A(0, 4, 0), 34, '#ff5a5a', 0.4); g.fanal(c + A(0, 16, 0), '#ff6a5a', 0.7, 36)
    for x in (-36, 40): p = A(x, 112, -52); cadena(g, g.nom('ca'), [(x, 160, -52), p + A(0, 9, 0)], FE, 1.5, w=0.5); fig_portes.llanterna(g, g.nom('ll'), p, np.eye(3), 1.6, '#4a4852', CALID, 1.0, w=0.7); g.fanal(p + A(0, 0, 16), '#ffb45a', 0.8, 40); g.glow(p, 24, '#ffb45a', 0.42)
    return g


def bolets(g, L, col='#b8ff6a', cap='#4f7a3e', cap2='#2e4a30'):
    for i, (x, z, h, r) in enumerate(L):
        c = A(x, h, z); g.posa(g.nom('pe_'), con((x, -2, z), c, r * 0.30, r * 0.22), '#d6dcb8', w=0.8, res=0.45, pell=taques('#d6dcb8', '#8b9678', 3, 0.2, i)); g.posa(g.nom('cp_'), torn([(0, -r * 0.1), (r * 0.9, -r * 0.16), (r, 0), (r * 0.86, r * 0.42), (r * 0.5, r * 0.72), (0, r * 0.8)], c, rot((0, 0, 1), 7 * np.sin(i * 2.3)), suau=True), cap, w=0.95, res=0.5, emet=0.3, pell=taques(cap, cap2, 4, 0.24, i, 0.2))
        for j in range(5): a = 2.4 * j + i; e = 0.5 + 0.25 * (j % 3); d = A(np.sin(a) * np.cos(e), np.sin(e), abs(np.cos(a)) * np.cos(e)); g.posa(g.nom('pi_'), ovoide(c + d * A(r * 0.95, r * 0.82, r * 0.95), (r * 0.15,) * 3), '#e6ffc0', w=0.5, emet=0.95, ombra=0, res=0.3)
        g.glow(c + A(0, 0, r), r * 2.3, col, 0.38)

def boletaire():
    """El bosc vell, on els bolets fan més llum que la lluna."""
    g = escena('panta', 25); R = g.rg; cel(g, '#2f5a50', '#0c1a20', '#4f8a6e', s=14, estrelles=14, terra_=10); terra_nua(g, '#3d4a34', '#26301f', 4, '#5f7d3c')
    for x, z, r, i, s in ((-30, -128, 8, 4, 3), (16, -136, 7, -6, 4), (46, -122, 10, 6, 5), (-62, -112, 9, -5, 6), (82, -118, 9, 0, 8)): tronc(g, x, z, r, 176, i, '#2c3a36', '#1a2424', s, False)
    tronc(g, -56, -50, 13, 176, -10, '#54443a', '#302624', 11); tronc(g, 60, -56, 15, 176, 9, '#54443a', '#302624', 12)
    for i, (x, y, z, r) in enumerate(((-44, 42, -40, 10), (-46, 60, -41, 8), (47, 52, -42, 11), (46, 72, -44, 8.5), (48, 30, -40, 8))): d = 1 if x < 0 else -1; g.posa(g.nom('yes_'), comu(ovoide((x, y, z), (r, r * 0.42, r)), pla((x, y - r * 0.05, z), (0, -1, 0))), '#c98a4a', w=0.9, res=0.5, pell=taques('#d79a56', '#8a5630', 3, 0.24, i)); g.glow(A(x + 3 * d, y - 2, z + 6), 11, '#ffd08a', 0.16)
    bolets(g, ((-58, -8, 22, 12), (-41, 6, 12, 8), (-68, 18, 13, 9), (56, -12, 26, 13), (39, 2, 13, 8.5), (66, 16, 15, 10), (-24, -78, 14, 7), (30, -84, 18, 8), (4, -96, 12, 6)))
    for x in (-50, 50): g.fanal(A(x, 30, 16), '#b8ff6a', 0.8, 40)
    for i in range(16): p = A(R.uniform(-76, 76), R.uniform(30, 140), R.uniform(-60, 10)); g.posa(g.nom('es_'), esfera(p, R.uniform(0.6, 1.2)), '#e6ffb0', w=0, emet=1, ombra=0, res=0.3); g.glow(p, 4.6, '#b8ff6a', 0.4)
    [fulla(g, g.nom('fa_'), corba([p, p + A(9 * d, 15, 3), p + A(20 * d, 13, 8)], pas=6), 6.0, ('#4f7a3e', '#3c6236')[i % 2], (0, 0, 1), nervi=0.2, w=0.6) for i, (p, d) in enumerate(((A(-74, 0, 20), 1), (A(-70, 0, 26), -0.5), (A(74, 0, 22), -1), (A(70, 0, 28), 0.5), (A(-34, 0, -34), -0.8), (A(32, 0, -36), 0.8)))]
    return g


def carboner():
    """La carbonera: un turó de terra i llenya que crema per dins dies i dies, i fuma pels forats."""
    g = escena('brasa', 27); R = g.rg; cel(g, '#5c3a3e', '#1a1420', '#8a5648', s=17, estrelles=20, terra_=20); terra_nua(g, '#46383a', '#2a2024', 6, '#5a4038')
    for x, z, r, i, s in ((-72, -128, 7, 4, 3), (-48, -140, 6, -3, 4), (52, -136, 7, 4, 5), (76, -124, 8, -5, 6)): tronc(g, x, z, r, 176, i, '#33262c', '#1e1720', s, False)
    m = rugos(torn([(0, -4), (56, -4), (53, 14), (44, 40), (30, 66), (15, 80), (0, 84)], (0, 0, -92), suau=True), 1.4, 7, 5); f = taques('#54444a', '#2e252c', 7, 0.2, 5, 0.2); g.posa('turo', m, '#54444a', w=1.1, res=1.5, pell=f)
    for i, (x, y) in enumerate(((-30, 18), (-12, 36), (14, 26), (33, 22), (-24, 50), (24, 52), (4, 62), (-40, 6), (44, 4))):
        p, n = toca(m, A(x, y, -92), (0, 0, -1), 300); B = base((0, 1, 0), n); g.posa(g.nom('fo_'), ovoide(p, (4.6, 3.6, 1.6), B), '#ff9a3a', w=1.0, emet=1, ombra=0, res=0.5, pell=lambda V, N, p=p: hexa('#fff0b8') + (hexa('#ff6a1e') - hexa('#fff0b8')) * st(0.8, 4.4, np.linalg.norm(V - p, axis=1))[:, None]); g.glow(p + n * 3, 16, '#ff7a2a', 0.5)
        if i % 2 == 0: g.fanal(p + n * 12, '#ff7a2a', 0.7, 22)
    for i in range(15): x = -50 + 100 * i / 14; p, n = toca(m, A(x, 1, -92), (0, 0, -1), 300); g.posa(g.nom('tr_'), con(p + A(0, 0, 1), p + A(-x * 0.10, 21 + 5 * np.sin(i * 1.9), -3), 2.4, 2.1), '#6a4a3a', w=0.85, res=0.5, pell=taques('#6a4a3a', '#3e2c28', 4, 0.2, i, 0.16, (0.8, 3, 0.8)))
    for i in range(22): t = i / 21; r_ = 5 + 17 * t; p = A(9 * np.sin(i * 1.7) * (0.4 + t) + 12 * t, 84 + 62 * t, -112); g.glow(p, r_ * 1.9, ('#b08a80', '#8a6a70')[i % 2], 0.17)
    # la llenya apilada i el destral clavat
    for q in (-1, 1):
        for j in range(3):
            for i in range(4 - j): c = A(q * (46 + 10 * i + 5 * j), 5 + 8.6 * j, -26); g.posa(g.nom('ll_'), rugos(con(c, c + A(q * 1, 0, 26), 4.9, 4.7), 0.25, 4, i + j), '#6b4c38', w=0.95, res=0.55, pell=taques('#6b4c38', '#422e26', 4, 0.2, i + 3 * j, 0.16, (1, 1, 3))); g.posa(g.nom('lc_'), torn([(0, 0), (4.0, 0), (3.6, 0.9), (0, 1.0)], c + A(q, 0, 26.4), rot((1, 0, 0), 90)), '#c99a68', w=0.7, res=0.4, pell=taques('#d0a272', '#8f6440', 2, 0.24, i))
    p = A(60, 0, 24); g.posa('soca', rugos(torn([(0, -3), (12, -3), (10.5, 10), (0, 10)], p), 0.4, 4, 3), '#6b4c38', w=0.95, res=0.6, pell=taques('#6b4c38', '#422e26', 4, 0.2, 9, 0.16, (1, 3, 1))); h = p + A(1, 10, 2); g.posa('man', con(h, h + A(16, 24, 2), 1.5, 1.3), FU, w=0.8, res=0.4); g.posa('des', placa([(-2, -3), (6, -6), (8, 0), (6, 6), (-2, 3)], 1.0, h + A(-1, 2, 0), rot((0, 0, 1), 236)), FE, w=0.85, brill=0.45, res=0.4)
    for i in range(18): p = A(R.uniform(-60, 60), R.uniform(30, 142), R.uniform(-70, -20)); g.posa(g.nom('gu_'), esfera(p, R.uniform(0.5, 1.1)), '#ffd070', w=0, emet=1, ombra=0, res=0.3); g.glow(p, 4, '#ff8a3a', 0.4)
    return g


def timbaler():
    """Les agulles de la muntanya, a trenc d'alba: aquí el ressò d'un timbal val per tot un exèrcit."""
    g = escena('pont', 29); R = g.rg; cel(g, '#c8875e', '#26335a', '#e8b07c', s=21, estrelles=16, terra_=40); g.glow(A(-20, 66, -190), 74, '#ffd890', 0.42)
    def agulles(z, L, a, b, s):
        for i, (x, w, h) in enumerate(L): g.posa(g.nom('ag_'), rugos(U(con((x, -10, z), (x, h - w * 0.8, z), w, w * 0.8), ovoide((x, h - w * 0.8, z), (w * 0.8, w * 0.95, w * 0.8)), k=2), 1.0, 9, s + i), a, w=0.7, res=1.5, pell=taques(a, b, 12, 0.22, s + i, 0.2, (0.5, 2.4, 0.5)))
    agulles(-176, ((-84, 13, 74), (-62, 11, 92), (-43, 12, 80), (-24, 10, 66), (20, 11, 70), (40, 13, 96), (62, 12, 84), (84, 14, 72)), '#7a6078', '#54466a', 3); agulles(-128, ((-78, 17, 58), (-52, 14, 78), (-30, 12, 48), (32, 13, 54), (54, 15, 84), (80, 18, 62)), '#66546a', '#40384f', 40)
    terra_nua(g, '#6a5a4c', '#463a38', 9, '#6a7440'); 
    # el campament: una pila de timbals de guerra, la tenda i la foguera
    def timbal(c, r, h, B, blau, sd):
        g.posa(g.nom('tc_'), torn([(0, -h), (r * 0.96, -h), (r, 0), (r * 0.96, h), (0, h)], c, B), blau, w=0.95, res=0.6, pell=taques(blau, '#1c2740', 7, 0.24, sd, 0.2)); g.posa(g.nom('tp_'), torn([(0, h + 0.2), (r * 0.94, h + 0.2), (r * 0.94, h + 1.4), (0, h + 1.8)], c, B), '#ecd9a8', w=0.8, res=0.5, pell=taques('#f2e2b4', '#b8986a', 6, 0.24, sd + 3, 0.2))
        for q in (-1, 1): g.posa(g.nom('ta_'), aro(c + B @ A(0, q * h * 0.94, 0), r * 0.94, r * 1.07, 1.7, B, 0.4), OR, w=0.85, brill=0.4, res=0.45)
        n = 10; Q = [c + B @ A(np.cos(k * np.pi / n) * r * 1.03, (1, -1)[k % 2] * h * 0.80, np.sin(k * np.pi / n) * r * 1.03) for k in range(-1, n + 2)]; g.posa(g.nom('tz_'), tubm(np.concatenate([np.linspace(Q[i], Q[i + 1], 8, endpoint=False) for i in range(len(Q) - 1)]), 0.62, 7), '#e8e0cc', w=0.55)
    timbal(A(-55, 15, -46), 23, 14, rot((0, 1, 0), 8), '#34507c', 3); timbal(A(-59, 41, -48), 18, 10.5, rot((0, 0, 1), -3), '#5a3a4e', 7); timbal(A(-55, 63, -46), 14, 9, rot((0, 0, 1), 5) @ rot((1, 0, 0), 6), '#34507c', 9); g.glow(A(-52, 34, -10), 30, '#ffb45a', 0.16)
    t = A(56, 0, -50); g.posa('ten', cares(placa([(-31, -2), (31, -2), (2, 50), (-2, 50)], 32, t, rot((0, 1, 0), -10), r=0.6), 20, 0.5, 4), '#cdbb98', w=1.0, res=0.9, pell=taques('#d4c3a0', '#8f7c66', 9, 0.2, 5, 0.18)); g.posa('ten2', placa([(-10, -2), (10, -2), (0.6, 38)], 1.0, t + rot((0, 1, 0), -10) @ A(0, 0, 16.6), rot((0, 1, 0), -10), r=0.3), '#ffb648', w=0.9, emet=0.85, ombra=0, res=0.6, pell=taques('#ffc862', '#c4702a', 8, 0.3, 3, 0.2)); g.glow(t + A(0, 14, 24), 28, '#ffb648', 0.4); g.fanal(t + A(-4, 14, 44), '#ffb648', 0.8, 40)
    f = A(-44, 0, 14); [g.posa(g.nom('ll_'), con(f + A(np.cos(q) * 9, 0.5, np.sin(q) * 9), f + A(-np.cos(q) * 3, 8, -np.sin(q) * 3), 1.9, 1.5), FU2, w=0.8, res=0.4) for q in np.linspace(0, 5.2, 5)]; flama3(g, 'fo', f + A(0, 3, 0), 27, CALID, 1.35, 0.05); g.glow(f + A(0, 14, 4), 34, '#ffb45a', 0.45); g.fanal(f + A(0, 14, 16), '#ffb45a', 0.9, 42); [pedra(g, f[0] + 13 * np.cos(q), 1, f[2] + 11 * np.sin(q), 4.0, int(q * 10)) for q in np.linspace(0, 5.6, 8)]
    return g


def rusc_(g, c, r, h, s=1):
    """Un rusc de palla al seu prestatge, amb la boca encesa."""
    n = 9; pr = []
    for i in range(n): y = h * i / n; q = r * np.sqrt(max(0.06, 1 - (i / n) ** 2.4)); pr += [(q, y + 0.02 * h), (q + 0.9, y + h / n / 2), (q, y + h / n - 0.02 * h)]
    g.posa(g.nom('ru_'), torn([(0, 0)] + pr + [(0, h)], c), '#c99a48', w=0.95, res=0.55, pell=taques('#d8a850', '#8a5f2a', 3, 0.24, s, 0.18, (2.4, 0.7, 2.4))); p = c + A(0, h * 0.30, r * 0.99); g.posa(g.nom('rb_'), ovoide(p, (r * 0.28, r * 0.24, 1.0)), '#fff0b0', w=0.9, emet=1, ombra=0, res=0.35); g.glow(p + A(0, 0, 3), r * 1.7, '#ffc640', 0.45)

def abellaire():
    """L'arnera: una paret de pedra seca amb nínxols, i un rusc encès a cada un."""
    g = escena('hort', 31); R = g.rg; cel(g, '#4a4f86', '#141733', '#7480b8', s=24, estrelles=50, terra_=60); lluna(g, (34, 128, -200), 11, '#fff2cc', '#d8bf8a', '#ffe9b0', 0.45); terra_nua(g, '#5a5638', '#38371f', 5, '#77803e')
    X = (-52, 0, 52); Y = (8, 47); dins = lambda x, y, w, h: any(abs(x - a) < 14 + w * 0.6 and b - 2 - h * 0.4 < y < b + 27 for a in X for b in Y); g.posa('w1', caixa((0, 42, ZP - 12), (100, 50, 2), 0.5), '#1a1216', w=0, res=5); a_, b_ = g.pal['paret1'], g.pal['paret2']
    y = -3.0
    while y < 86:
        h = R.uniform(6.5, 9.5); x = -96.0
        while x < 96:
            w = R.uniform(10, 21); cx, cy = x + w / 2, y + h / 2
            if not dins(cx, cy, w / 2, h / 2): sd = int(R.integers(999)); g.posa(g.nom('pa_'), cares(rugos(caixa((cx, cy, ZP - 3 + R.uniform(-1, 1)), (w / 2 - 0.4, h / 2 - 0.35, 8), 1.6), 0.4, 4, sd), 5, 0.7, sd, bloc=True), a_, w=0.85, res=0.8, pell=taques(a_, b_, 6, 0.2, sd, 0.18))
            x += w
        y += h
    for i, x in enumerate(X):
        for j, y in enumerate(Y): sd = 7 * i + j; g.posa(g.nom('ll_'), cares(rugos(caixa((x, y - 2.4, ZP + 2), (19, 2.2, 11), 0.5), 0.3, 4, sd), 6, 0.5, sd, bloc=True), a_, w=0.95, res=0.7, pell=taques(a_, b_, 6, 0.2, sd, 0.18)); g.posa(g.nom('li_'), cares(rugos(caixa((x, y + 28.5, ZP + 3), (20, 3.0, 11), 0.5), 0.3, 4, sd), 6, 0.5, sd + 3, bloc=True), a_, w=0.95, res=0.7, pell=taques(a_, b_, 6, 0.2, sd + 3, 0.18)); rusc_(g, A(x, y, ZP + 4), 10.5, 22, sd)
    g.fanal(A(0, 46, ZP + 34), '#ffc640', 0.9, 70)
    for i, (x, z, h) in enumerate(((-70, -10, 62), (-54, 6, 48), (-64, 22, 34), (68, -12, 70), (52, 4, 50), (66, 20, 38))):   # gira-sols
        d = 1 if x < 0 else -1; P = corba([(x, -3, z), (x + 2 * d, h * 0.6, z), (x + 7 * d, h, z + 4)], pas=8); g.posa(g.nom('ti_'), tubm(P, np.linspace(1.7, 1.1, len(P)), 8), '#5f7a38', w=0.7); B = rot((0, 1, 0), 22 * d) @ rot((1, 0, 0), 16); c = P[-1] + A(0, 1, 2)
        for q in range(13): t = 2 * np.pi * q / 13; u = B @ A(np.cos(t), np.sin(t), 0); fulla(g, g.nom('pt_'), corba([c + u * 4, c + u * 8 + B @ A(0, 0, 1.2), c + u * 12.4], pas=4), 4.2, ('#ffc83a', '#f0a42a')[q % 2], B @ A(0, 0, 1), nervi=0, w=0.6)
        g.posa(g.nom('di_'), ovoide(c + B @ A(0, 0, 0.8), (5.4, 5.4, 2.0), B), '#5a3622', w=0.8, res=0.4, pell=taques('#6b4228', '#33201a', 1.6, 0.4, i)); [fulla(g, g.nom('fu_'), corba([P[k], P[k] + A(6 * e, 4, 2), P[k] + A(12 * e, 0, 4)], pas=5), 6.0, '#6f8c40', (0, 0, 1), nervi=0.2, w=0.6) for k, e in ((5, -d), (8, d))]
    for i in range(12): p = A(R.uniform(-66, 66), R.uniform(24, 118), R.uniform(-54, 4)); g.posa(g.nom('ab_'), ovoide(p, (1.7, 1.2, 1.2)), '#ffc83a', w=0.55, emet=0.7, ombra=0, res=0.3); g.posa(g.nom('al_'), ovoide(p + A(-0.4, 1.6, 0), (1.0, 1.3, 0.3)), '#eef2ff', w=0.4, emet=0.5, ombra=0, res=0.25); g.glow(p, 4.6, '#ffc640', 0.35)
    return g


def flasco(g, c, r, col, tipus=0, s=1):
    """Un flascó de vidre amb el líquid encès: rodó, alt o de con."""
    pr = {0: [(0, 0), (r * 0.6, 0), (r, r * 0.55), (r * 0.94, r * 1.2), (r * 0.36, r * 1.75), (r * 0.32, r * 2.4), (r * 0.44, r * 2.5), (0, r * 2.5)], 1: [(0, 0), (r * 0.62, 0), (r * 0.66, r * 2.1), (r * 0.32, r * 2.4), (r * 0.32, r * 2.9), (0, r * 2.9)], 2: [(0, 0), (r, 0), (r * 1.0, r * 0.22), (r * 0.32, r * 1.7), (r * 0.32, r * 2.4), (r * 0.42, r * 2.5), (0, r * 2.5)]}[tipus]; H = pr[-1][1]
    g.posa(g.nom('fl_'), torn(pr, c, suau=tipus == 0), col, w=0.8, res=0.4, emet=0.75, ombra=0, pell=lambda V, N: (lambda y: np.where((y > 0.52)[:, None], hexa('#35505a'), np.where((np.abs(y - 0.50) < 0.03)[:, None], hexa('#ffffff'), hexa(col) * (0.62 + 0.5 * st(0.7, 0.0, y))[:, None])))((V[:, 1] - c[1]) / H + 0.02 * np.sin(V[:, 0] * 2)).clip(0, 1)); g.posa(g.nom('ta_'), con(c + A(0, H - 0.4, 0), c + A(0, H + r * 0.3, 0), r * 0.30, r * 0.34), '#b98a58', w=0.7, res=0.3); g.glow(c + A(0, r * 0.7, r), r * 2.2, col, 0.36)

def homuncle():
    """El laboratori d'on va sortir: prestatges, flascons que ningú no vigila i l'alambí que encara goteja."""
    g = escena('taller', 33); R = g.rg; mur(g); lloses(g); a, b = '#6b4a34', '#432d22'; fu = lambda m, s, e, c=a: g.posa(g.nom('b_'), cares(rugos(m, 0.2, 5, s), 6, 0.4, s, bloc=True), c, w=0.9, res=0.65, pell=taques(c, b, 6, 0.18, s, 0.15, e)); C = ('#8df03c', '#4ad0ff', '#ff8a3a', '#c07cff', '#ff5a7a', '#ffe06a')
    for q, y, n in ((-1, 58, 4), (-1, 92, 3), (1, 66, 4), (1, 100, 3)):
        fu(caixa((50 * q, y, ZP + 9), (33, 1.8, 10), 0.5), int(y), (3, 1, 1)); [fu(con((50 * q + d, y - 1, ZP + 14), (50 * q + d, y - 12, ZP + 2), 1.5, 1.5), 3, (1, 3, 1)) for d in (-26, 26)]
        for i in range(n): x = 50 * q - 24 + 48 * i / (n - 1); (flasco(g, A(x, y + 1.6, ZP + 11), 5.6 + 1.6 * ((i * 3 + int(y)) % 3), C[(i + int(y)) % 6], (i + int(y)) % 3, i) if (i + int(y)) % 5 != 4 else [g.posa(g.nom('ll_'), caixa((x - 5 + 4 * k, y + 9 + k, ZP + 11), (1.7, 7.5 + k, 6), 0.3), ('#8a3a3a', '#3f5a86', '#5a7a4a')[k], w=0.8, res=0.5) for k in range(3)])
    # la taula amb l'alambí
    fu(caixa((54, 25, -34), (30, 2.4, 16), 0.6), 7, (3, 1, 1), '#80583a'); [fu(con((54 + 24 * d, 24, -26), (54 + 26 * d, -3, -24), 2.6, 2.2), 8, (1, 3, 1), '#80583a') for d in (-1, 1)]; k = A(62, 27.4, -34); CO, CO2 = '#c26a3c', '#6e3322'; cu = lambda m: g.posa(g.nom('co_'), m, CO, w=0.95, brill=0.55, res=0.45, pell=taques(CO, CO2, 5, 0.24, 4, 0.18))
    cu(torn([(0, 4), (7, 4), (12, 9), (12, 15), (7, 21), (4, 24), (4, 28), (0, 28)], k, suau=True)); cu(ovoide(k + A(0, 31, 0), (7.4, 6.4, 7.4))); cu(tubm(corba([k + A(-3, 34, 0), k + A(-14, 40, 2), k + A(-24, 30, 4), k + A(-26, 16, 5)], pas=9), np.linspace(3.0, 1.3, 28), 10)); flasco(g, k + A(-26, 0.2, 5), 8.4, '#8df03c', 0, 5); flama3(g, 'fo', k + A(0, -0.4, 6), 8, CALID, 1.3, 0); g.glow(k + A(0, 3, 6), 14, '#ffb45a', 0.4)
    # el tub gran d'on va sortir, trencat
    c = A(-54, 0, -40); cu(torn([(0, -3), (19, -3), (20, 2), (18, 7), (15, 8), (0, 8)], c)); cu(torn([(0, 74), (15, 74), (18, 76), (19, 81), (13, 86), (4, 88), (4, 170), (0, 170)], c)); v = treu(torn([(13.6, 8), (14.6, 8), (14.6, 74), (13.6, 74)], c), cares(ovoide(c + A(5, 44, 15), (13, 22, 12)), 9, 5, 3)); g.posa('vid', v, '#7fd0a0', w=0.9, res=0.5, emet=0.35, rev='#1f4a3a', pell=taques('#6fbf90', '#2f6a56', 12, 0.24, 6, 0.2)); g.posa('liq', torn([(0, 8), (13.2, 8), (13.2, 21), (0, 21.4)], c), '#8df03c', w=0.7, emet=0.9, ombra=0, res=0.5, pell=taques('#b8ff6a', '#4aa83a', 6, 0.3, 4)); g.glow(c + A(0, 24, 14), 36, '#8df03c', 0.45); g.fanal(c + A(0, 26, 34), '#a6ff4a', 0.9, 44)
    [g.posa(g.nom('vi_'), placa([(0, 3.4), (-2.4, -2), (2.6, -1.4)], 0.5, (x, 0.6, z), rot((1, 0, 0), 84) @ rot((0, 0, 1), x * 7)), '#a8e8c0', w=0.6, emet=0.5, ombra=0, res=0.3) for x, z in ((-34, -12), (-42, 2), (-28, -20), (-50, 10))]; g.posa('bas', torn([(0, -0.5), (17, -0.5), (18, 0), (0, 0.5)], A(-42, 0.3, -6), ang=lambda q, r, y: 1 + 0.18 * np.sin(2 * q + 1) + 0.12 * np.sin(5 * q)), '#8df03c', w=0.7, emet=0.8, ombra=0, res=0.5, pell=taques('#b8ff6a', '#4aa83a', 6, 0.3, 7))
    return g


def cervol():
    """El claro de les pedres dretes: qui hi entra hi deixa una espelma, i ell les compta."""
    g = escena('pont', 35); R = g.rg; cel(g, '#2c5a66', '#0c1624', '#4f8f94', s=27, estrelles=40, terra_=24); lluna(g, (0, 122, -200), 22, '#e2fff4', '#9cc8c0', '#8df0dc', 0.5); terra_nua(g, '#3c4a40', '#242e2c', 7, '#56753f')
    for x, z, r, i, s in ((-40, -150, 6, -5, 3), (38, -152, 6, 5, 4), (-78, -130, 9, 5, 5), (76, -134, 9, -4, 6), (-58, -146, 5, 2, 7), (56, -142, 6, -2, 8)): tronc(g, x, z, r, 176, i, '#22363c', '#152228', s, False)
    M, M2 = '#77964a', '#4c6334'; f0 = lambda s: taques('#6e7274', '#444a52', 9, 0.2, s, 0.18); mo = lambda s: (lambda V, N: (lambda c, k: c + (hexa(M) + (hexa(M2) - hexa(M)) * st(-0.2, 0.3, soroll3(V * 0.2, 7))[:, None] - c) * k)(f0(s)(V, N), st(0.6, 0.8, N[:, 1] * 0.8 + 0.6 * soroll3(V * 0.07, s))[:, None])); pd = lambda m, s: g.posa(g.nom('me_'), cares(rugos(m, 0.8, 8, s), 11, 1.4, s), '#6e7274', w=1.05, res=0.95, pell=mo(s))
    for i, (x, z, w, h, t) in enumerate(((-58, -44, 13, 82, 5), (58, -48, 14, 92, -6), (-29, -106, 12, 82, -2), (31, -108, 13, 84, 2))): c = A(x, h / 2 - 11, z); T = rot((0, 0, 1), t); pd(U(caixa(c, (w, h / 2, w * 0.62), 4, T), ovoide(c + T @ A(0, h / 2, 0), (w * 0.8, 8, w * 0.55)), k=4), i + 3)
    pd(caixa((1, 75, -106), (54, 7.5, 13), 3, rot((0, 0, 1), 2)), 11)
    for q, x, z in ((-1, -57, -34.5), (1, 57, -37.5)):   # la marca de cada pedra: unes banyes
        c = A(x, 46, z); [g.posa(g.nom('ma_'), tubm(corba([c + A(*p, 0) for p in P], pas=6), 0.95, 7), '#5ff0d0', w=0, emet=1, ombra=0) for P in (((0, -12), (0, 0)), ((0, 0), (-5, 5), (-6, 13)), ((0, 0), (5, 5), (6, 13)), ((-5.4, 7), (-10, 11)), ((5.4, 7), (10, 11)))]; g.glow(c, 22, '#5ff0d0', 0.42); g.fanal(c + A(0, 0, 14), '#5ff0d0', 0.6, 28)
    ciris(g, ((-74, -1, 6, 15, 3.0), (-64, -1, 16, 10, 3.4), (-52, -1, 8, 19, 2.8), (-44, -1, 20, 8, 3.0), (72, -1, 4, 18, 3.0), (62, -1, 15, 11, 3.4), (50, -1, 6, 15, 2.8), (43, -1, 19, 7, 3.0), (-56, 80, -44, 9, 3.0), (60, 91, -48, 8, 3.0), (-22, 81, -100, 8, 2.8), (6, 82, -100, 11, 2.8), (28, 83, -100, 7, 2.8)), BLAU, '#5ff0d0')
    for x in (-58, 58): g.fanal(A(x, 24, 26), '#5ff0d0', 0.9, 36)
    for i in range(14): p = A(R.uniform(-70, 70), R.uniform(24, 130), R.uniform(-90, 0)); g.posa(g.nom('es_'), esfera(p, R.uniform(0.6, 1.2)), '#d0fff2', w=0, emet=1, ombra=0, res=0.3); g.glow(p, 5, '#5ff0d0', 0.42)
    return g


def arnau():
    """La sala del castell que va cremar amb ell a dins: el finestral, el tron i la lluna de sang."""
    g = escena('fons', 37); R = g.rg; cel(g, '#7a1e26', '#1c0a16', '#c0402c', s=30, estrelles=10, terra_=30); lluna(g, (0, 106, -200), 26, '#ff9a6a', '#a8302c', '#ff5a3a', 0.6); a, b = '#4b4654', '#2c2834'; arc = lambda x, y: (abs(x) < 34 and y < 84) or (y >= 84 and np.hypot(abs(x) + 14, y - 84) < 48)
    mur(g, buit=lambda x, y, w, h: arc(x, y) or arc(x - w * 0.8, y) or arc(x + w * 0.8, y)); treu_fons(g); lloses(g)
    pe = lambda c, m, t, s: g.posa(g.nom('do_'), cares(rugos(caixa(c, m, 0.9, rot((0, 0, 1), t)), 0.35, 5, s), 7, 0.6, s, bloc=True), a, w=1.0, res=0.75, pell=taques(a, b, 8, 0.2, s, 0.16))
    for q in (-1, 1):
        for i in range(7): pe(A(37 * q, 5 + 13.6 * i, ZP + 3), (5.4, 6.4, 8), 0, i + 9 * q + 20)
        for i in range(5): t = np.radians(7 + 13.5 * i); p = A(-14 * q, 86) + 52 * A(np.cos(t) * q, np.sin(t)); pe(A(p[0], p[1], ZP + 3), (5.4, 6.4, 8), np.degrees(t) * q, i + 40 + 9 * q)
    g.posa('mai', con((0, 0, ZP), (0, 128, ZP), 2.2, 2.0), a, w=0.8, res=0.6); [g.posa(g.nom('mb_'), tubm(corba([(0, 80, ZP), (3.5 * q, 92, ZP), (11 * q, 102, ZP), (17 * q, 106, ZP), (24 * q, 102, ZP), (30 * q, 92, ZP), (33 * q, 80, ZP)], pas=6), 1.6, 8), a, w=0.8) for q in (-1, 1)]; g.posa('mc', con((-33, 44, ZP), (33, 44, ZP), 1.9, 1.9), a, w=0.8, res=0.6)
    # cortines cremades, armadures buides i braser
    for q in (-1, 1):
        nu, nv = 60, 90; G = np.zeros((nu, nv, 3)); x0 = 62 * q
        for i in range(nu):
            for j in range(nv): u, v = i / (nu - 1), j / (nv - 1); G[i, j] = (x0 + (u - 0.5) * 30, 146 - (92 + 12 * np.sin(u * 5 + q)) * v, ZP + 9 + 2.4 * np.sin(u * 15 + q))
        yb = lambda V: V[:, 1] + 6 * soroll3(V * 0.12, 7); f = taques('#8a2430', '#4a1020', 8, 0.2, 3, 0.18, (1.6, 0.4, 1)); g.posa(g.nom('cor'), graella(esparraca(G, 0.34, 7, 5 + q)[::-1]), '#8a2430', w=1.0, rev='#4a1020', plec=0.5, pell=lambda V, N, f=f, yb=yb: (lambda t, C: np.where((t > 0.62)[:, None], hexa('#ff8a2a'), C + (hexa('#1c0a10') - C) * st(0.05, 0.55, t)[:, None]))(st(78, 50, yb(V)), f(V, N))); [flama3(g, g.nom('cf'), G[i][-1] + A(0, 3, 2), 13 + 4 * (i % 3), CALID, 1.0, 0) for i in (8, 30, 50)]; g.glow(A(x0, 60, ZP + 14), 34, '#ff6a2a', 0.4)
        c = A(58 * q, 0, -24); g.posa(g.nom('pe'), torn([(0, -3), (9, -3), (9.6, 0), (3.2, 5), (2.6, 32), (6, 36), (0, 36)], c), FE, w=0.95, brill=0.35, res=0.5); g.posa(g.nom('co'), torn([(0, 35), (8, 35), (14, 41), (15, 46), (12.6, 46), (11, 41), (0, 39)], c), FE, w=1.0, brill=0.35, res=0.5); [flama3(g, g.nom('bf'), c + A(x, 41, 0), h, CALID, w, 0.04 * x / 6) for x, h, w in ((0, 30, 1.15), (-6, 19, 1.0), (6, 21, 1.0))]; g.glow(c + A(0, 52, 6), 36, '#ff7a2a', 0.48); g.fanal(c + A(0, 52, 18), '#ff6a2a', 1.0, 50)
    for i in range(20): p = A(R.uniform(-70, 70), R.uniform(20, 140), R.uniform(-60, 10)); g.posa(g.nom('gu_'), esfera(p, R.uniform(0.5, 1.1)), '#ffd070', w=0, emet=1, ombra=0, res=0.3); g.glow(p, 4, '#ff7a3a', 0.4)
    return g


HEROIS = dict(boter=boter, boletaire=boletaire, carboner=carboner, timbaler=timbaler, abellaire=abellaire, homuncle=homuncle, cervol=cervol, arnau=arnau)
def fes(v): return HEROIS[v]()
NOMS = {'retrat_boter': 'boter', 'retrat_boletaire': 'boletaire', 'retrat_carboner': 'carboner', 'retrat_timbaler': 'timbaler', 'retrat_abellaire': 'abellaire', 'retrat_homuncle': 'homuncle', 'retrat_cervol': 'cervol', 'retrat_arnau': 'arnau'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
