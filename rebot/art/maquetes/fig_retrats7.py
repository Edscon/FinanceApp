# Els fons dels retrats (7): el lloc de cada heroi comú de la 0.082. De nit, i amb la llum de qui hi viu.
from fig_retrats6 import *


def ferro_(k=1.0, s=5): return dict(w=1.0 * k, brill=0.5, res=0.5, pell=taques('#6d7282', '#262a38', 4, 0.2, s, 0.2))

def llanca_(g, x, z, h, inc=0.0, trencada=False, s=1, drap_=None):
    """Una llança clavada a terra, sencera o partida, amb un drap esquinçat si cal."""
    d = A(np.sin(np.radians(inc)), np.cos(np.radians(inc)), 0); p = A(x, -3, z); e = p + d * h; g.posa(g.nom('ll_'), rugos(con(p, e, 1.8, 1.3), 0.2, 3, s), '#5a4232', w=0.9, res=0.5, pell=taques('#664c38', '#271b18', 4, 0.2, s, 0.16, (1, 3, 1)))
    if trencada: [g.posa(g.nom('le_'), con(e - d * 1.5, e + rot((0, 0, 1), 24 * q) @ d * (6 + 2 * q), 0.9, 0.1), '#a8865c', w=0.7, res=0.35) for q in (-1, 0, 1)]
    else: g.posa(g.nom('lp_'), placa([(-1.0, 0), (1.0, 0), (3.2, 4.4), (0, 15), (-3.2, 4.4)], 0.9, e, base(d, (0, 0, 1)), r=0.05, bisell=0.5), '#8a92a4', w=1.0, brill=0.6, res=0.4, pell=taques('#a4acbe', '#4a3a3a', 3, 0.24, s))
    if drap_: c, c2, l = drap_; q0 = e - d * 4; cinta_vent(g, g.nom('ld_'), [q0, q0 + A(l * 0.33, -3, 2), q0 + A(l * 0.66, 1.5, 3), q0 + A(l, -4, 2)], 8.0, c, c2, s=s + 2, w=1.0)

def errant():
    """El camp on es va acabar la guerra de tots. Ell encara hi busca a qui saludar abans del combat."""
    g = escena('pont', 121); R = g.rg; RH = H('errant'); cel(g, '#5c7896', '#121a30', '#8fa6bc', s=71, estrelles=40, terra_=24); lluna(g, (-44, 128, -200), 15, '#f2f6ff', '#a9b8d0', '#bfe0ff', 0.5); g.glow(A(20, 34, -196), 70, '#bfe0ff', 0.26)
    for x, w, h, c in ((58, 9, 92, '#27324a'), (76, 13, 66, '#222c42'), (92, 9, 104, '#2b374f'), (42, 7, 52, '#2f3c55')): silueta(g, [(x - w, -20), (x + w, -20), (x + w, h), (x + w * 0.4, h - 7), (x + w * 0.2, h + 5), (x - w * 0.5, h - 3), (x - w, h + 2)], -186 + 0.1 * x, c)
    for i, (x, r, h) in enumerate(((-90, 44, 26), (-30, 50, 17), (40, 56, 22), (96, 40, 30))): silueta(g, [(x + r * np.cos(t), h * np.sin(t) - 6) for t in np.linspace(0, np.pi, 17)], -170 + 4 * i, ('#1f2a3c', '#253044')[i % 2])
    terra_nua(g, '#46505a', '#1c222c', 15, '#3a4438')
    for i, (x, z, h, inc, t, d) in enumerate(((-74, -60, 128, 5, False, ('#4a6a92', '#1c2a44', -26)), (-52, -96, 92, -9, True, None), (-36, -120, 104, 7, False, None), (30, -118, 82, 12, True, None), (48, -88, 118, -6, False, None), (72, -54, 132, -4, False, (RH.VER, RH.VER2, 28)), (88, -80, 96, 10, True, None), (-90, -84, 100, 12, True, None))): llanca_(g, x, z, h, inc, t, i, d)
    # escuts i elms per terra
    for i, (x, z, a, c) in enumerate(((-66, -4, 24, RH.DRA), (70, 2, -30, RH.VER), (40, -56, -16, '#5a5040'))):
        T = rot((0, 1, 0), -a) @ rot((1, 0, 0), -24) @ rot((0, 0, 1), a * 0.8); p = A(x, 13, z); P = [(-13, 13), (-6, 15), (0, 13.6), (6, 15), (13, 13), (12.4, 0), (8, -11), (0, -18), (-8, -11), (-12.4, 0)]; g.posa(g.nom('es_'), rugos(placa(P[::-1], 2.6, p, T, r=0.8, bisell=0.4), 0.2, 3, i), '#6d7282', **ferro_(1.0, i)); g.posa(g.nom('ec_'), rugos(placa([(a_ * 0.80, b_ * 0.80) for a_, b_ in P][::-1], 1.6, p + T @ A(0, 0, 2.2), T, r=0.6), 0.2, 3, i + 4), c, w=0.8, res=0.5, pell=taques(c, '#1a1c26', 5, 0.26, i, 0.2)); f = p + T @ A(3 - i, 2, 3); g.posa(g.nom('fl_'), con(f, f + A(9 - 6 * i, 14, 16), 0.7, 0.6), '#8a6a48', w=0.7, res=0.3); g.posa(g.nom('fp_'), placa([(-0.4, 0), (0.4, 0), (2.4, 5), (0, 4), (-2.4, 5)], 0.3, f + A(9 - 6 * i, 14, 16) * 0.92, base(A(9 - 6 * i, 14, 16) / np.linalg.norm(A(9 - 6 * i, 14, 16)), (1, 0, 0)), r=0.05), '#c8bda8', w=0.6, res=0.3)
    for i, (x, z, k, a) in enumerate(((-40, 26, 1.0, -24), (52, 28, 1.15, 26))): c = A(x, 7 * k, z); T = rot((0, 0, 1), a) @ rot((0, 1, 0), a); g.posa(g.nom('el_'), rugos(U(ovoide(c, A(8.4, 9.0, 8.8) * k, T), con(c, c - T @ A(0, 7 * k, 0), 8.0 * k, 7.0 * k), k=1), 0.3, 3, i), '#6d7282', **ferro_(1.0, i + 3)); g.posa(g.nom('er_'), caixa(c + T @ A(0, 1.0 * k, 7.6 * k), A(6.2, 0.9, 2.0) * k, 0.3, T), '#0c0e16', w=0.5, pla=1, res=0.3)
    for i in range(20): p = A(R.uniform(-78, 78), R.uniform(20, 140), R.uniform(-60, 14)); g.posa(g.nom('ne_'), esfera(p, R.uniform(0.35, 0.8)), '#eef6ff', w=0, emet=1, ombra=0, res=0.3); g.glow(p, 3.4, RH.LL, 0.4)
    [g.fanal(A(x, y, z), RH.LL, k, r) for x, y, z, k, r in ((-46, 70, 0, 0.6, 60), (50, 56, 4, 0.5, 54), (0, 110, -60, 0.4, 70))]; return g


def soldat():
    """El cos de guàrdia: ningú no els va dir que la guerra s'havia acabat, i encara fan el torn."""
    g = escena('preso', 123); R = g.rg; RH = H('soldat'); g.pal = {**g.pal, 'paret1': '#454a5c', 'paret2': '#343848', 'paret3': '#262a38'}; mur(g, w=(15, 26), h=(11, 15)); lloses(g); fu = lambda m, s, e, a='#5a4232', b='#261b18': g.posa(g.nom('fm_'), cares(rugos(m, 0.25, 5, s), 7, 0.5, s, bloc=True), a, w=1.0, res=0.6, pell=taques(a, b, 6, 0.18, s, 0.15, e))
    # l'armeria: dos bastidors de fusta amb alabardes i espases
    for q in (-1, 1):
        x = 58 * q; [fu(caixa((x + dx, 52, ZP + 10), (2.6, 54, 2.8), 0.6), 5 + i + q, (1, 3, 1)) for i, dx in enumerate((-22, 22))]; [fu(caixa((x, y, ZP + 13), (26, 3.0, 3.4), 0.6), 9 + i + q, (3, 1, 1)) for i, y in enumerate((24, 78))]
        for i, dx in enumerate((-13, 0, 13)):
            p = A(x + dx, 6, ZP + 18); h = (112, 122, 108)[i]; g.posa(g.nom('as_'), con(p, p + A(0, h, -3), 1.5, 1.2), '#5f4632', w=0.85, res=0.45, pell=taques('#6a4f3a', '#291c18', 4, 0.2, i, 0.16, (1, 3, 1))); e = p + A(0, h, -3)
            if (i + (q > 0)) % 2: g.posa(g.nom('ah_'), placa([(-1.2, -14), (1.2, -14), (1.4, -10), (9, -13), (12, -6), (11, 1), (1.6, -2), (1.8, 2), (0, 16), (-1.8, 2), (-1.4, -3), (-7, -4.6), (-1.4, -7)], 1.1, e, np.eye(3), r=0.1, bisell=0.4), '#7c8394', **ferro_(1.0, i + 2))
            else: g.posa(g.nom('ap_'), placa([(-1.2, -4), (1.2, -4), (3.4, 2), (0, 17), (-3.4, 2)], 1.0, e, np.eye(3), r=0.1, bisell=0.4), '#7c8394', **ferro_(1.0, i + 5))
        # l'escut de la companyia, sense cap senyal
        c = A(x, 52, ZP + 24); g.posa(g.nom('rd_'), rugos(torn([(0, -1.4), (16, -1.4), (16, 0.6), (0, 2.4)], c, rot((1, 0, 0), 82) @ rot((0, 0, 1), 5 * q)), 0.25, 4, 3), '#5a4232', w=1.0, res=0.55, pell=lambda V, N, c=c: np.where((np.abs(np.mod((V[:, 0] - c[0]) * 0.16, 1.0) - 0.5) < 0.05)[:, None], hexa('#16100f'), taques('#6a2432', '#2a1218', 5, 0.3, 4, 0.2)(V, N))); g.posa(g.nom('ra_'), aro(c + A(0, 0, 1), 14.6, 17.4, 2.4, rot((1, 0, 0), 82), 0.5), '#6d7282', **ferro_(1.0, 4)); g.posa(g.nom('ru_'), ovoide(c + A(0, 0, 3), (4.6, 4.6, 3.0)), '#6d7282', **ferro_(1.0, 7))
    # la taula amb la partida a mitges, i els companys que no han vingut
    for q, z, k in ((-1, 10, 1.0), (1, 16, 1.0)):
        c = A(66 * q, 0, z); g.posa(g.nom('bt_'), rugos(torn([(0, -2), (12, -2), (14.5, 11), (12.4, 25), (0, 25)], c), 0.3, 4, 5 + q), '#5a4232', w=1.0, res=0.6, pell=taques('#664c38', '#271b18', 5, 0.2, 5, 0.16, (1, 3, 1))); [g.posa(g.nom('bc_'), aro(c + A(0, y, 0), 12.6, r, 1.6, None, 0.3), FE, **{**FERRO, 'res': 0.5}) for y, r in ((4, 14.4), (18, 14.8))]; T = rot((0, 1, 0), -20 * q) @ rot((0, 0, 1), 8 * q); RH.testa(g, c + A(0, 34, 2), T, '', 1.25) if q < 0 else None
    c = A(66, 25, 16); g.posa('cn', torn([(0, 0), (6.4, 0), (7.4, 2.2), (6.2, 3.0), (0, 2.0)], c), '#4a4650', **FERRO); [g.posa(g.nom('ce_'), torn([(0, 0), (r, 0), (r * 0.92, h), (0, h)], c + A(dx, 2, dz)), '#d8d2c8', w=0.8, res=0.35, pell=taques('#e4e0d8', '#8a8a9a', 2, 0.24, 4)) for dx, dz, h, r in ((0, 0, 13, 2.6), (-4.4, 2.4, 8, 2.0), (4.2, 1.6, 6, 1.9))]; [flama3(g, g.nom('cf_'), c + A(dx, 2 + h, dz), 9 * k, RH.FO, 1.2, 0.05) for dx, dz, h, k in ((0, 0, 13, 1.3), (-4.4, 2.4, 8, 1.0), (4.2, 1.6, 6, 0.9))]; g.glow(c + A(0, 20, 6), 34, RH.LL, 0.5); g.fanal(c + A(-6, 22, 18), RH.LL, 1.0, 54)
    # torxes de foc fred, i ossos pels racons
    for x in (-88, 0, 88): torxa(g, (x, 84, ZP + 12), 20, RH.LL, RH.FO, 0.95)
    for i, (x, z, a, l) in enumerate(((-44, 34, 24, 9), (-30, 44, -40, 7), (42, 42, 14, 9), (32, 30, -62, 6), (-84, 40, 60, 8))): d = A(np.cos(np.radians(a)), 0, np.sin(np.radians(a))); os(g, g.nom('oo_'), A(x, 2, z) - d * l, A(x, 2, z) + d * l, 1.7, RH.OS_, w=0.85, cap=1.6, res=0.35)
    crani(g, 'crt', A(48, 6.5, 34), rot((0, 0, 1), -20) @ rot((0, 1, 0), -24), 1.25, RH.OS_, w=0.95, ull='#0e1018', fons='#0e1018', dents=4); g.fanal(A(-52, 60, -10), RH.LL, 0.6, 60); return g


def lapida(g, x, z, k, inc, s, t=0):
    """Una làpida torta, sense cap senyal: només l'esquerda i la molsa."""
    T = rot((0, 0, 1), inc) @ rot((1, 0, 0), -5); P = {0: [(-13, -6), (13, -6), (13, 22), (11, 30), (6, 35), (0, 36.6), (-6, 35), (-11, 30), (-13, 22)], 1: [(-12, -6), (12, -6), (12, 26), (0, 38), (-12, 26)], 2: [(-14, -6), (14, -6), (14, 28), (8, 30), (3, 25), (-4, 31), (-14, 24)]}[t]
    g.posa(g.nom('lp_'), cares(rugos(placa([(a * k, b * k) for a, b in P], 4.6 * k, (x, 0, z), T, r=1.0), 0.4, 4, s), 8, 0.5, s), '#5d6070', w=1.05, res=0.65, pell=lambda V, N: (lambda C, m: C + (hexa('#56683e') - C) * m[:, None] * 0.8)(taques('#6c6f80', '#2c2e3a', 6, 0.2, s, 0.2)(V, N), st(0.35, 0.6, N[:, 1] + 0.5 * soroll3(V * 0.12, s + 5))))

def lladre():
    """El cementiri vell a l'hora bona: la terra tova, la llosa apartada i ningú que faci preguntes."""
    g = escena('fons', 125); R = g.rg; RH = H('lladre'); cel(g, '#4c5a62', '#12151f', '#74808a', s=77, estrelles=22, terra_=22); lluna(g, (42, 132, -200), 13, '#f0ead0', '#b0a888', '#d8d0a8', 0.34); terra_nua(g, '#45463e', '#1d1e20', 11, '#4c5a38')
    for x, z, r, i, s in ((-82, -120, 9, 14, 3), (86, -112, 10, -12, 5)):
        tronc(g, x, z, r, 150, i, '#2e2c34', '#17161c', s); [g.posa(g.nom('bk_'), tubm(corba([(x + i * f, 150 * f, z), (x + i * f + d * 16, 150 * f + 16, z + 2), (x + i * f + d * 34, 150 * f + 12, z + 4), (x + i * f + d * 46, 150 * f + 26, z + 4)], pas=7), np.linspace(3.6, 0.5, 22), 8), '#2e2c34', w=0.8) for f, d in ((0.5, np.sign(-x)), (0.68, -np.sign(-x) * 0.8), (0.8, np.sign(-x) * 0.9))]
    for i, x in enumerate(np.linspace(-92, 92, 24)): g.posa(g.nom('re_'), con((x, -2, -104), (x, 46 + 3 * (i % 2), -104), 0.95, 0.85), '#23242e', w=0.7, res=0.5); g.posa(g.nom('rp_'), con((x, 46 + 3 * (i % 2), -104), (x, 53 + 3 * (i % 2), -104), 2.0, 0.1), '#23242e', w=0.7, res=0.4)
    [g.posa(g.nom('rt_'), con((-94, y, -104), (94, y, -104), 1.1, 1.1), '#23242e', w=0.7, res=0.6) for y in (12, 40)]
    for i, (x, z, k, inc, t) in enumerate(((-70, -58, 1.25, 7, 0), (-38, -84, 0.95, -6, 1), (30, -88, 0.9, 5, 2), (66, -64, 1.3, -8, 1), (-88, -20, 1.0, -10, 2), (90, -26, 0.95, 9, 0))): lapida(g, x, z, k, inc, i + 2, t)
    # la fossa oberta i la terra que n'ha sortit
    m = rugos(ovoide((66, 0, 4), (30, 19, 17)), 1.6, 5, 4); g.posa('mt', cares(m, 6, 0.7, 5), '#4a3d34', w=1.05, res=0.75, pell=taques('#574840', '#211a1a', 5, 0.22, 4, 0.2)); [pedra(g, 66 + 30 * np.cos(q), 2 + 3 * np.sin(q * 3), 6 + 17 * abs(np.sin(q)), 3.2 + np.sin(q * 5), int(q * 9), '#574840', '#241c1c') for q in np.linspace(0.2, 6.0, 11)]
    d = A(0.24, 0.97, -0.06); p = A(56, 12, 10); RH.pala(g, p + d * 38, -d, (0, 0, 1), 28, 30, 1.7); os(g, 'oa', A(78, 12, 16), A(90, 24, 12), 1.9, RH.OS_, w=0.95, cap=1.6, res=0.4); crani(g, 'cra', A(80, 22, 8), rot((0, 0, 1), -16) @ rot((0, 1, 0), -26), 1.35, RH.OS_, w=0.95, ull='#120e10', fons='#120e10', dents=4)
    # els fanals que ha anat deixant
    for x, z, k in ((-60, 14, 1.9), (30, 30, 1.2), (-28, -62, 1.2)): c = A(x, 13.5 * k, z); RH.fanalet(g, c, k * 1.15, 1.1); g.glow(c - A(0, 7 * k, -4), 26 * k, RH.LL, 0.42); g.fanal(c + A(0, -4 * k, 14), RH.LL, 0.9, 34 * k)
    for i in range(10): t = R.uniform(-85, 85); g.glow(A(t, R.uniform(4, 16), R.uniform(-96, -30)), R.uniform(22, 38), '#7a8a94', 0.10)
    return g


def mercenaria():
    """La taverna on es paga per avançat: la barra, les ampolles i la paret dels encàrrecs, amb un ganivet a cada un que ja està fet."""
    g = escena('inici', 127); R = g.rg; RH = H('mercenaria'); posts(g, a='#5c4032', b='#261917'); fu = lambda m, s, e, a='#5a4030', b='#241a18', r=0.65: g.posa(g.nom('fm_'), cares(rugos(m, 0.25, 5, s), 7, 0.5, s, bloc=True), a, w=1.0, res=r, pell=taques(a, b, 6, 0.18, s, 0.15, e))
    g.posa('pf', caixa((0, 80, ZP - 6), (120, 110, 3), 0.5), '#1a1214', w=0, res=4)
    for i, x in enumerate(np.linspace(-88, 88, 9)): fu(caixa((x, 80, ZP), (10.6, 90, 2.6), 0.7), 3 + i, (1, 3.4, 1), '#4c382e', '#1f1615', 0.9)
    [fu(caixa((0, y, ZP + 6), (110, 4.4, 4.4), 0.8), 21 + i, (3.4, 1, 1), '#5c4434', '#271b18', 0.9) for i, y in enumerate((40, 142))]; [fu(caixa((x, 80, ZP + 8), (4.6, 90, 5), 0.8), 25 + i, (1, 3.4, 1), '#5c4434', '#271b18', 0.9) for i, x in enumerate((-97, 97))]
    # els encàrrecs: papers clavats, amb una silueta i una xifra que ningú llegeix
    for i, (x, y, k, a) in enumerate(((-74, 118, 1.05, -5), (-46, 112, 0.95, 7), (-70, 80, 1.0, 4), (-42, 76, 0.9, -8), (-16, 122, 0.85, 3), (18, 124, 0.85, -6))):
        T = rot((0, 0, 1), a); c = A(x, y, ZP + 4.4); g.posa(g.nom('pp_'), rugos(placa([(-11 * k, -15 * k), (-3 * k, -14 * k), (1 * k, -16 * k), (11 * k, -15 * k), (10.4 * k, 15 * k), (-10.6 * k, 14.4 * k)], 0.6, c, T, r=0.1), 0.15, 3, i), '#cdb98c', w=0.9, res=0.5, pell=taques('#d8c69a', '#8a7048', 5, 0.24, i, 0.2)); u = lambda q, w_, z=1.2: c + T @ (A(q, w_, z / k) * k)
        g.posa(g.nom('ps_'), U(ovoide(u(0, 4), A(4.2, 4.8, 0.5) * k, T), con(u(-3.4, 5), u(-4.6, 11), 1.5 * k, 0.2 * k), con(u(3.4, 5), u(4.6, 11), 1.5 * k, 0.2 * k), ovoide(u(0, -3), A(6.6, 3.2, 0.5) * k, T), k=0.8), '#3a2a2a', w=0, pla=1, ombra=0, res=0.35); [g.raya([u(-7, -8.4 - 2.6 * j), u(7 - 3 * j, -8.2 - 2.6 * j)], 0.7, marge=2) for j in range(2)]
        if i % 2 == 0: h = u(1, 7.5, 2); d = A(0.3, 0.42, 0.86); g.posa(g.nom('gf_'), con(h, h + d * 5, 1.1 * k, 1.3 * k), '#9aa2b4', w=0.8, brill=0.6, res=0.3); g.posa(g.nom('gg_'), con(h + d * 5, h + d * 12, 1.4 * k, 1.6 * k), RH.VER, w=0.9, res=0.35, pell=drap(RH.VER, RH.VER2, i))
    # els prestatges d'ampolles, a la dreta
    for j, y in enumerate((74, 104)):
        fu(caixa((66, y, ZP + 12), (30, 2.0, 7), 0.5), 31 + j, (3, 1, 1), '#6a4c38', '#2b1d1a')
        for i in range(7): x = 41 + 8.4 * i; c_ = ('#3a6a3a', '#8a4a24', '#4a3a6a', '#2f5a5e', '#7a2434')[(i * 3 + j) % 5]; h = 13 + 4 * ((i * 5 + j) % 3); g.posa(g.nom('am_'), torn([(0, 0), (2.9, 0), (3.2, 1.4), (3.1, h * 0.55), (1.2, h * 0.75), (1.1, h), (1.5, h + 0.6), (0, h + 1)], (x, y + 2, ZP + 13)), c_, w=0.85, brill=0.9, emet=0.12, res=0.4, pell=taques(c_, '#14121a', 3, 0.2, i, 0.3))
    # la barra, el barril i les espelmes
    fu(caixa((-70, 38, -34), (36, 3.2, 14), 0.8), 41, (3, 1, 1), '#74533c', '#33221d'); [fu(caixa((-98 + 11 * i, 18, -24), (5.2, 19, 2.4), 0.6), 43 + i, (1, 3, 1)) for i in range(6)]; bota(g, A(68, 18, -10), 18, rot((0, 1, 0), -16), 5, 1.15, '#6a4a34', '#2f1f1b')
    for x, y, z, k in ((-86, 41, -30, 1.0), (-52, 41, -28, 0.8), (62, 38, -12, 1.0)): c = A(x, y, z); g.posa(g.nom('es_'), rugos(torn([(0, 0), (4.6 * k, 0), (3.0 * k, 2), (2.6 * k, 12 * k), (0, 12 * k)], c), 0.2, 2, 4), '#d8cba8', w=0.85, res=0.35, pell=taques('#e4d8b8', '#8f7c58', 2, 0.24, 4)); flama3(g, g.nom('ef_'), c + A(0, 12 * k, 0), 11 * k, CALID, 1.2, 0.05); g.glow(c + A(0, 17 * k, 5), 26 * k, '#ffb04a', 0.45); g.fanal(c + A(0, 20 * k, 16), '#ffa040', 0.9, 44)
    g.posa('gr', torn([(0, 0), (5.4, 0), (5.8, 1), (5.4, 11), (4.4, 11), (4.4, 3), (0, 3)], (-68, 41, -25)), '#7a5a40', w=0.95, res=0.4, pell=fus(4)); g.posa('gn', aro((-60.6, 47, -25), 2.0, 3.4, 1.3, rot((1, 0, 0), 90), 0.4), '#7a5a40', w=0.85, res=0.35)
    # el flascó del verí per als virots, que és l'única cosa que fa llum pròpia
    c = A(84, 38, -6); g.posa('ve', torn([(0, 0), (5.0, 0.4), (6.0, 4.4), (4.4, 8.4), (1.8, 10.4), (1.7, 14), (2.3, 14.8), (0, 15)], c), RH.FO[1], w=0.95, brill=0.8, emet=0.75, res=0.35, pell=taques(RH.FO[1], '#3f6a10', 2.4, 0.3, 4)); g.glow(c + A(0, 6, 6), 24, RH.LL, 0.55); g.fanal(c + A(-4, 8, 16), RH.LL, 0.8, 34)
    [g.posa(g.nom('vi_'), con(A(-34 + 6 * i, 1.4, 34 + 3 * (i % 2)), A(-14 + 6 * i, 1.6, 44 - 3 * i), 0.8, 0.7), '#a8865c', w=0.75, res=0.35) for i in range(3)]; return g


def frare():
    """La nau que ningú no recorda, plena d'espelmes negres. Cada una és una pregària que va arribar al lloc equivocat."""
    g = escena('fons', 129); R = g.rg; RH = H('frare'); g.pal = {**g.pal, 'paret1': '#37313f', 'paret2': '#28232f', 'paret3': '#1d1924'}; arc = lambda x, y, x0=0.0, w=30.0, h=86.0: (abs(x - x0) < w and y < h) or (y >= h and np.hypot(abs(x - x0) + w * 0.42, y - h) < w * 1.42)
    mur(g, buit=lambda x, y, a, b: arc(x, y) or arc(x - a * 0.8, y) or arc(x + a * 0.8, y), w=(14, 24), h=(11, 15)); treu_fons(g); lloses(g); g.posa('nit', caixa((0, 80, ZP - 60), (120, 120, 2), 0.5), '#150c22', w=0, res=4, emet=0.6, pell=lambda V, N: hexa('#4a2480') + (hexa('#0c0814') - hexa('#4a2480')) * st(4, 78, np.hypot(V[:, 0], (V[:, 1] - 70) * 0.7))[:, None]); g.glow(A(0, 74, ZP - 50), 54, RH.LL, 0.4)
    pe = lambda c, m, t, s: g.posa(g.nom('do_'), cares(rugos(caixa(c, m, 0.9, rot((0, 0, 1), t)), 0.35, 5, s), 7, 0.6, s, bloc=True), '#453d50', w=1.0, res=0.75, pell=taques('#4f465c', '#1f1a28', 8, 0.2, s, 0.16))
    for q in (-1, 1):
        [pe(A(33 * q, 6 + 13.4 * i, ZP + 4), (5.2, 6.2, 9), 0, i + 9 * q + 20) for i in range(7)]
        for i in range(5): t = np.radians(6 + 13 * i); p = A(-12.6 * q, 86) + 46 * A(np.cos(t) * q, np.sin(t)); pe(A(p[0], p[1], ZP + 4), (5.2, 6.2, 9), np.degrees(t) * q, i + 40 + 9 * q)
        # pilars a banda i banda
        x = 80 * q; [g.posa(g.nom('pl_'), rugos(torn([(0, -4), (15, -4), (15, 4), (11, 9), (9.4, 14), (9.4, 150), (0, 150)], (x, 0, -34), None, ang=lambda a, r, y: 1 + 0.07 * np.cos(8 * a) * (y > 14)), 0.4, 6, 5 + q), '#453d50', w=1.05, res=0.8, pell=taques('#4f465c', '#1f1a28', 9, 0.2, 6 + q, 0.2, (1, 0.5, 1)))]
    # la multitud d'espelmes: al fons, als peus dels pilars i en grades
    L = [(x, 0, ZP - 14, 16 + 14 * ((i * 7) % 5) / 4, 2.6) for i, x in enumerate(np.linspace(-22, 22, 7))] + [(q * (52 + 7.4 * i), 0, -52 + 5 * (i % 2), 26 - 5 * abs(i - 1.5) + 4 * (i % 2), 3.0) for q in (-1, 1) for i in range(4)] + [(q * (64 + 9 * i), 0, 6 + 6 * (i % 2), 17 + 9 * ((i * 3 + (q > 0)) % 3), 3.6) for q in (-1, 1) for i in range(4)] + [(q * (46 + 8 * i), 0, 30 + 5 * i, 8 + 4 * i, 3.0) for q in (-1, 1) for i in range(3)]
    for i, (x, y, z, h, r) in enumerate(L):
        RH.espelma(g, g.nom('ep_'), A(x, y, z), A(0.03 * (-1) ** i, 1, 0), h, r, 1.25, 0.4 * (-1) ** i, 3); g.posa(g.nom('et_'), rugos(ovoide((x, 0.4, z), (r * 2.0, 1.2, r * 1.6)), 0.3, 2, i), RH.CER, w=0.8, res=0.45, brill=0.35, pell=RH.cera(i))
    for x, y, z, k, r in ((-70, 34, 22, 1.0, 50), (70, 34, 22, 1.0, 50), (0, 40, ZP + 6, 0.9, 60), (-58, 40, -34, 0.7, 40), (58, 40, -34, 0.7, 40)): g.fanal(A(x, y, z), RH.LL, k, r); g.glow(A(x, y - 4, z), 34, RH.LL, 0.18)
    cadena(g, 'cd', np.linspace(A(0, 150, -30), A(0, 131, -30), 12), '#4a4554', 3.0, w=0.7); g.posa('ar', aro((0, 128, -30), 25, 28, 2.4, None, 0.6), '#4a4554', w=1.0, brill=0.4, res=0.55, pell=RH.fer(5))
    for i in range(8): a = 2 * np.pi * i / 8 + 0.2; RH.espelma(g, g.nom('ea_'), A(26.5 * np.cos(a), 129, -30 + 26.5 * np.sin(a)), A(0, 1, 0), 7, 2.0, 1.1, 0.0, 2)
    g.fanal(A(0, 124, -4), RH.LL, 0.7, 44); return g


def llop():
    """El clar del bosc, la nit que toca. Els arbres ja saben fins on arriba."""
    g = escena('panta', 131); R = g.rg; RH = H('llop'); cel(g, '#8a7440', '#16141e', '#b89a58', s=81, estrelles=16, terra_=14); lluna(g, (0, 104, -200), 44, '#fff0b8', '#d8a850', RH.LL, 0.55); terra_nua(g, '#403c3a', '#1b1a1e', 13, '#4a4a30')
    for i, (x, z, r, inc) in enumerate(((-34, -150, 5, 3), (34, -152, 5, -4), (-58, -138, 7, 4), (58, -136, 7, -5), (-88, -124, 9, 6), (88, -120, 9, -6))): tronc(g, x, z, r, 176, inc, '#26222a', '#141218', i + 2, False)
    for x, z, h, w in ((-46, -160, 58, 17), (48, -162, 64, 18), (-80, -156, 72, 20), (82, -158, 66, 20), (0, -170, 34, 22)): silueta(g, [(x - w, -20), (x + w, -20), (x + w * 0.62, h * 0.36), (x + w * 0.8, h * 0.34), (x + w * 0.36, h * 0.68), (x + w * 0.5, h * 0.66), (x, h), (x - w * 0.5, h * 0.66), (x - w * 0.36, h * 0.68), (x - w * 0.8, h * 0.34), (x - w * 0.62, h * 0.36)], z, '#1c1a24')
    # dos arbres grossos, amb la feina de les altres nits
    for q in (-1, 1):
        x = 66 * q; m = tronc(g, x, -44, 16, 176, -7 * q, '#4a3e3a', '#1f1a1c', 11 + q)
        for j, y in enumerate((74, 38) if q < 0 else (88,)):
            for i in range(4):
                P = [toca(m, A(x - 9 * q + (6.4 * i - 9) + 3.5 * v, y + 15 - 30 * v, 0), (0, 0, -1), 200)[0] + A(0, 0, 0.3) for v in np.linspace(0, 1, 9)]; g.posa(g.nom('ur_'), cinta(np.array(P), 1.5 * np.sin(np.pi * np.linspace(0.04, 0.96, 9)) + 0.05, np.array([A(0, 0, 1)] * 9), 0.3), '#d8b070', w=1.1, pla=0.4, ombra=0, res=0.4)
        [g.posa(g.nom('bk_'), tubm(corba([(x - 5 * q, y, -44), (x - 24 * q, y + 14, -40), (x - 40 * q, y + 9, -36), (x - 54 * q, y + 20, -34)], pas=7), np.linspace(4.6, 0.5, 22), 8), '#4a3e3a', w=0.9, pell=taques('#544742', '#1f1a1c', 5, 0.2, 4)) for y in ((118,) if q < 0 else (126,))]
    # la cadena que no va aguantar, i la soca on era lligada
    c = A(68, 0, 18); g.posa('soc', cares(rugos(torn([(0, -4), (17, -4), (14, 6), (13, 17), (0, 17)], c), 0.6, 5, 5), 6, 0.6, 4), '#4a3e3a', w=1.05, res=0.65, pell=taques('#584a42', '#231d1e', 5, 0.2, 5, 0.18, (1, 3, 1))); g.posa('sot', rugos(torn([(0, 16.6), (12.4, 16.6), (12.0, 18), (0, 18.4)], c), 0.2, 3, 4), '#a8845a', w=0.9, res=0.45, pell=lambda V, N: hexa('#b8946a') + (hexa('#6a4a34') - hexa('#b8946a')) * (np.sin(np.hypot(V[:, 0] - 68, V[:, 2] - 18) * 2.1) > 0.45)[:, None]); g.posa('sar', aro(c + A(0, 9, 0), 13.4, 16.0, 3.0, None, 0.5), '#6d7282', **ferro_(1.0, 4)); cadena(g, 'cde', corba([c + A(-13, 9, 8), c + A(-24, 1.6, 16), c + A(-38, 1.6, 24), c + A(-46, 1.8, 18)], pas=10), RH.FER3, 3.0, w=0.75)
    for i, (x, z, a, l) in enumerate(((-72, 22, 30, 10), (-56, 32, -24, 9), (-80, 38, 70, 8))): d = A(np.cos(np.radians(a)), 0, np.sin(np.radians(a))); os(g, g.nom('oo_'), A(x, 2, z) - d * l, A(x, 2, z) + d * l, 2.0, '#d8ccb0', w=0.9, cap=1.6, res=0.35)
    crani(g, 'cr', A(-64, 8, 14), rot((0, 0, 1), 14) @ rot((0, 1, 0), 22), 1.6, '#d8ccb0', w=0.95, ull='#100d10', fons='#100d10', dents=4)
    for x, y, z in ((-36, 34, -104), (30, 46, -108), (74, 28, -86), (-88, 40, -80)): [g.posa(g.nom('ul_'), ovoide((x + 2.6 * q, y, z), (1.5, 0.9, 0.6), rot((0, 0, 1), 14 * q)), RH.FO[2], w=0.5, emet=1, ombra=0, res=0.25) for q in (-1, 1)]; g.glow(A(x, y, z + 2), 8, RH.LL, 0.5)
    [g.glow(A(R.uniform(-80, 80), R.uniform(4, 18), R.uniform(-130, -50)), R.uniform(24, 40), '#b8a068', 0.12) for _ in range(9)]; [g.fanal(A(x, y, z), '#ffe08a', k, r) for x, y, z, k, r in ((0, 118, -90, 1.0, 90), (-46, 80, -10, 0.45, 54), (48, 74, -6, 0.45, 54))]; return g


HEROIS = dict(errant=errant, soldat=soldat, lladre=lladre, mercenaria=mercenaria, frare=frare, llop=llop)
def fes(v): return HEROIS[v]()
NOMS = {'retrat_errant': 'errant', 'retrat_soldat': 'soldat', 'retrat_lladre': 'lladre', 'retrat_mercenaria': 'mercenaria', 'retrat_frare': 'frare', 'retrat_llop': 'llop'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
