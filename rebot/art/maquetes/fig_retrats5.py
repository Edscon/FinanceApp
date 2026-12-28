# Els fons dels retrats (5): el lloc dels dos rars nous de la 0.080. De nit, i amb la llum de qui hi viu.
from fig_retrats3 import *


def rei():
    """La sala del tron, tres-cents anys després: ningú no ha gosat apagar els ciris ni tocar el tresor."""
    g = escena('fons', 83); R = g.rg; RR = H('rei'); a, b = '#5a5264', '#2a2432'; g.pal = {**g.pal, 'paret1': '#4d4658', 'paret2': '#3b3546', 'paret3': '#2c2736'}; mur(g); lloses(g)
    # la catifa, que ve de dalt dels graons
    ca = taques(RR.CAP, RR.CAP2, 7, 0.24, 5, 0.16, (1, 1, 0.6)); g.posa('cat', caixa((0, 0.6, 0), (19, 0.8, 70), 0.3), RR.CAP, w=0.8, res=0.7, pell=ca); [g.posa(g.nom('cv_'), caixa((17.4 * q, 1.3, 0), (0.8, 0.3, 70), 0.1), RR.OR, w=0.4, res=0.4, brill=0.4) for q in (-1, 1)]
    for i, (w, y, z) in enumerate(((54, 4, -46), (44, 11, -54), (34, 18, -62))): g.posa(g.nom('gr_'), cares(rugos(caixa((0, y - 4, z), (w, 5.5, 14), 0.9), 0.3, 5, i), 9, 0.7, i, bloc=True), a, w=1.0, res=0.9, pell=taques(a, b, 8, 0.2, i, 0.18)); g.posa(g.nom('gc_'), caixa((0, y + 1.7, z + 0.6), (18, 0.6, 14), 0.3), RR.CAP, w=0.7, res=0.6, pell=ca)
    # el tron: fet amb l'esquena d'algú molt més gros que ell
    P = corba([(0, 20, -70), (0, 60, -74), (0, 104, -72), (0, 132, -60)], pas=10); os_ = taques('#b8ab98', '#5c4f52', 4, 0.24, 6)
    for i in range(1, 26, 2): p = P[i]; k = 1.15 - 0.35 * i / 26; g.posa(g.nom('ve_'), U(ovoide(p, (6.4 * k, 4.0 * k, 6 * k)), con(p + A(0, 0, 3), p + A(0, 1.5, 11 * k), 2.6 * k, 0.5), k=1.5), '#b8ab98', w=0.9, res=0.6, pell=os_)
    for i in range(7):
        y = 44 + 12.4 * i; L = (30, 38, 43, 44, 41, 34, 24)[i]
        for q in (-1, 1): K = corba([(3 * q, y, -72), (L * 0.55 * q, y + 11, -70), (L * q, y + 5, -58), (L * 0.98 * q, y - 9, -45)], pas=9); g.posa(g.nom('co_'), tubm(K, np.linspace(3.6, 0.5, len(K)), 10), '#b8ab98', w=0.95, pell=os_)
    # estendards, esquinçats
    for q in (-1, 1):
        nu, nv = 50, 80; G = np.zeros((nu, nv, 3)); x0 = 70 * q
        for i in range(nu):
            for j in range(nv): u, v = i / (nu - 1), j / (nv - 1); G[i, j] = (x0 + (u - 0.5) * 30, 150 - 88 * v, ZP + 9 + 2.0 * np.sin(u * 10 + 3 * v + q))
        g.posa(g.nom('es_'), graella(esparraca(G, 0.40, 6, 5 + q)[::-1]), RR.CAP, w=1.05, rev=RR.CAP2, plec=0.4, pell=taques(RR.CAP, RR.CAP2, 8, 0.24, 3, 0.16, (1.4, 0.4, 1))); g.posa(g.nom('ba_'), con((x0 - 19, 151, ZP + 9), (x0 + 19, 151, ZP + 9), 1.7, 1.7), RR.OR, w=0.9, brill=0.5, res=0.5); B = np.eye(3); g.posa(g.nom('co'), placa([(-9, 0), (9, 0), (10.6, 9), (5, 4.6), (0, 13), (-5, 4.6), (-10.6, 9)], 0.8, (x0, 112, ZP + 13), B, r=0.3), RR.OR, w=0.8, brill=0.4, res=0.45, pell=taques(RR.OR, RR.OR2, 5, 0.26, 4))
    # els ciris, que cremen del seu color, i el tribut a banda i banda
    ROSA = tuple(RR.FO); ciris(g, ((-52, 9, -44, 20, 3.2), (-45, 9, -36, 13, 2.8), (52, 9, -44, 17, 3.2), (45, 9, -38, 23, 3.0), (-80, 0, 20, 16, 3.4), (-72, 0, 30, 9, 3.0), (82, 0, 16, 12, 3.4), (75, 0, 28, 19, 3.0)), ROSA, RR.LL)
    munt(g, (-66, 0, -14), (22, 17, 15), 3, 40); munt(g, (64, 0, -12), (24, 20, 16), 8, 46)
    g.fanal(A(-48, 44, -20), RR.LL, 0.8, 52); g.fanal(A(48, 44, -20), RR.LL, 0.8, 52); g.fanal(A(0, 100, -20), '#c890ff', 0.35, 70)
    for i in range(18): p = A(R.uniform(-74, 74), R.uniform(24, 140), R.uniform(-50, 10)); g.posa(g.nom('gu_'), esfera(p, R.uniform(0.4, 0.9)), RR.FO[2], w=0, emet=1, ombra=0, res=0.3); g.glow(p, 4, RR.LL, 0.4)
    return g


def gargola():
    """La cornisa de la catedral, sota la pluja: el lloc d'on va baixar encara és buit, i els altres se la miren."""
    g = escena('campanar', 89); R = g.rg; RG = H('gargola'); cel(g, '#3c5474', '#0f1324', '#6a86a4', s=47, estrelles=12, terra_=24); lluna(g, (40, 128, -200), 19, '#dcecf6', '#8aa6bc', '#9adcff', 0.5); a, b = '#5f6880', '#2c3144'; pe = lambda m, s, r=0.75: g.posa(g.nom('pc_'), cares(rugos(m, 0.3, 5, s), 7, 0.6, s, bloc=True), a, w=0.95, res=r, pell=taques(a, b, 7, 0.22, s, 0.2))
    # la ciutat, molt avall, i les agulles que surten de la boira
    for x, w, h, z, c in ((-88, 12, 30, -176, '#2a3850'), (-64, 9, 46, -180, '#24304a'), (-40, 12, 26, -174, '#2a3850'), (-14, 9, 36, -180, '#24304a'), (14, 12, 28, -174, '#2a3850'), (40, 9, 42, -180, '#24304a'), (66, 12, 30, -174, '#2a3850'), (90, 9, 38, -180, '#24304a')): silueta(g, [(x - w, -30), (x + w, -30), (x + w, h - 12), (x, h + 8), (x - w, h - 12)], z, c); finestreta(g, x - 3, h - 20, z + 5, 1.4, 2.4, '#ffc860', 0.25)
    def agulla(x, z, h, r, s):
        """Un pinacle: el fust quadrat, la punta amb fulles i la bola de dalt."""
        pe(caixa((x, h * 0.28, z), (r, h * 0.32, r), 0.8), s); pe(caixa((x, h * 0.60, z), (r * 1.25, 2.4, r * 1.25), 0.6), s + 1); m = U(*[con((x, h * 0.60 + (h * 0.40) * t, z), (x, h * 0.60 + (h * 0.40) * (t + 0.2), z), r * (1 - t) + 0.6, r * (0.8 - t) + 0.6) for t in (0, 0.2, 0.4, 0.6, 0.8)], k=0.6); pe(cares(m, 2.5, 0.2, s), s + 2, 0.6)
        for i in range(4): t = 0.12 + 0.2 * i; [g.posa(g.nom('fu_'), con((x + q * (r * (1 - t) + 0.2), h * (0.60 + 0.40 * t), z + 2), (x + q * (r * (1 - t) + 4.2), h * (0.60 + 0.40 * t) + 4.0, z + 3), 1.7, 0.7), a, w=0.75, res=0.5) for q in (-1, 1)]
        g.posa(g.nom('bo_'), ovoide((x, h + 1, z), (2.6, 3.2, 2.6)), a, w=0.8, res=0.5)
    agulla(-70, -92, 132, 9.5, 3); agulla(74, -96, 104, 9.0, 13); agulla(-34, -120, 92, 7.0, 23); agulla(36, -124, 70, 6.4, 33)
    # l'ampit de pedra, amb arquets, i el terra moll
    lloses(g, -72, 64, (22, 34), (15, 21)); pe(caixa((0, 27, -76), (98, 3.4, 8), 0.8), 41); pe(caixa((0, 1.5, -76), (98, 3.4, 8), 0.8), 42)
    for i in range(9): x = -80 + 20 * i; pe(caixa((x, 14, -76), (3.2, 11, 4.4), 0.8), 50 + i, 0.6)
    # la companya, que encara és a lloc i encara raja
    c = A(-64, 46, -58); T = rot((0, 1, 0), 38); s3 = 2.2
    def pinta(nom, *q, **o): return g.posa(nom, *q, **o)
    pe(caixa((-66, 36, -70), (13, 7, 16), 1.0), 61); co = U(ovoide(c + A(-2, 2, -8), (11, 12, 12)), con(c + A(0, 6, -4), c + T @ A(0, 6, 10), 7, 6), k=3); g.posa('gc', rugos(co, 0.6, 5, 4), a, w=1.0, res=0.8, pell=taques(a, b, 7, 0.22, 4, 0.2)); h = c + T @ A(0, 9, 14)
    g.posa('gt', rugos(U(ovoide(h, (7.6, 6.8, 7.4), T), ovoide(h + T @ A(0, -2, 6.4), (4.8, 4.0, 5.0), T), *[con(h + T @ A(4.4 * q, 4.6, -1), h + T @ A(10.6 * q, 13.0, -4), 2.6, 0.5) for q in (-1, 1)], k=1.5), 0.4, 4, 5), a, w=1.0, res=0.55, pell=taques(a, b, 6, 0.22, 5, 0.2)); [g.posa(g.nom('gu_'), ovoide(h + T @ A(2.9 * q, 1.4, 6.6), (1.3, 0.8, 0.8), T), '#141826', w=0, res=0.3) for q in (-1, 1)]
    for q in (-1, 1): K = corba([c + A(4 * q, 8, -8), c + A(13 * q, 32, -14), c + A(24 * q, 28, -16)], pas=7); g.posa(g.nom('ga_'), tubm(K, np.linspace(2.6, 0.7, len(K)), 9), a, w=0.9, pell=taques(a, b, 5, 0.2, 6)); [g.posa(g.nom('gm_'), con(K[-1 - 3 * j], c + A((12 - 3 * j) * q, 2, -13), 0.9, 0.7), a, w=0.7, res=0.5) for j in range(3)]
    m = h + T @ A(0, -3.4, 10.4); K = corba([m, m + T @ A(0, -1, 7), m + T @ A(0, -14, 14), m + T @ A(0, -44, 17)], pas=9); [g.posa(g.nom('ai_'), tubm(K, r * np.linspace(0.7, 1.25, len(K)), 9), col, w=w, emet=e, ombra=0) for r, col, w, e in ((2.5, RG.ENC[0], 0.8, 0.7), )]; g.posa('ai2', tubm(K + A(0.3, 0, 1.6), 1.1, 8), RG.ENC[1], w=0, emet=0.95, ombra=0); g.glow(m + A(4, -22, 8), 20, RG.LL, 0.35)
    # el pedestal buit, a l'altra banda: les urpes encara hi són marcades
    pe(caixa((66, 36, -68), (15, 7, 17), 1.0), 71); [g.raya([A(58 + 5 * i + 0.8 * np.sin(t), 43.2, -66 + 3.4 * t) for t in np.linspace(0, 4, 9)], 0.9, marge=2.0) for i in range(4)]
    P = [(56, 40), (60, 36), (57, 33), (62, 29)]; g.posa('esq', cinta(np.array([A(x, y, -50.4) for x, y in P]), np.array([0.3, 1.0, 0.8, 0.2]), np.array([A(0, 0, 1)] * 4), 0.3), RG.ENC[1], w=0.4, emet=1, ombra=0); g.glow(A(59, 35, -46), 12, RG.LL, 0.4)
    for i, (x, z, r) in enumerate(((-36, 26, 17), (40, 14, 19), (12, -34, 13), (76, 40, 12))): p = A(x, -0.6, z); g.posa(g.nom('to_'), torn([(0, -0.4), (r, -0.4), (r * 1.03, 0), (0, 0.3)], p, ang=lambda q_, r_, y_: 1 + 0.16 * np.sin(2 * q_ + i) + 0.09 * np.sin(5 * q_)), '#5c8cac', w=0.7, res=0.7, emet=0.3, ombra=0, pell=taques('#7cb0cc', '#2c4a68', 7, 0.28, i, 0.2, (0.6, 1, 2.2))); [g.posa(g.nom('on_'), aro(p + A(dx, 0.6, dz), q_, q_ + 0.5, 0.3), '#cfeeff', w=0, emet=0.8, ombra=0, res=0.3) for dx, dz, q_ in ((-r * 0.4, 1, 3.0), (r * 0.36, -1.5, 4.4))]
    for i in range(60): p = A(R.uniform(-92, 92), R.uniform(4, 150), R.uniform(-130, 24)); l = R.uniform(6, 13); g.posa(g.nom('pl_'), con(p, p + A(-0.20 * l, l, 0), 0.40, 0.10), '#9cc8e4', w=0.25, emet=0.6, ombra=0, res=0.4)
    g.fanal(A(-30, 70, 30), '#8cc4f0', 0.6, 70); g.fanal(A(40, 100, 0), '#c0dcf4', 0.6, 60); return g


HEROIS = dict(rei=rei, gargola=gargola)
def fes(v): return HEROIS[v]()
NOMS = {'retrat_rei': 'rei', 'retrat_gargola': 'gargola'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
