# Els fons dels retrats (8): el lloc dels dos llegendaris de les gerres especials.
from fig_retrats6 import *


def ofegat():
    """El fons on es va quedar: el buc del vaixell, el cofre obert que buscava i la llum que cau de molt amunt."""
    g = escena('panta', 151); R = g.rg; RO = H('ofegat'); cel(g, '#0d3a48', '#1b6b78', '#2b8b92', s=83, estrelles=0, terra_=8)
    # la superfície, molt amunt, i els feixos que en baixen
    g.glow(A(-10, 172, -190), 66, '#a8fff0', 0.5)
    for x0, x1, w0, w1, k in ((-46, -84, 8, 24, 0.24), (-14, -20, 10, 26, 0.30), (22, 40, 7, 20, 0.22), (50, 90, 6, 20, 0.18)): silueta(g, [(x0 - w0, 178), (x0 + w0, 178), (x1 + w1, 10), (x1 - w1, 10)], -196, '#2f8f98', w=0, h=0.6, emet=0.62 + k * 0.5, pla=1, pell=lambda V, N: hexa('#0f4452') + (hexa('#3aa6ac') - hexa('#0f4452')) * st(20, 170, V[:, 1])[:, None])
    for z, s, a, y0 in ((-184, 3, '#0f4250', 34), (-150, 6, '#0a2c38', 20)): silueta(g, [(-130, -20), (130, -20)] + [(x, y0 + 13 * np.sin(x * 0.04 + s) + 6 * np.sin(x * 0.11 + s * 2)) for x in np.linspace(130, -130, 27)], z, a)
    # el vaixell enfonsat, de costat i partit: quilla, quadernes i l'arbre amb la vela feta parracs
    fu = lambda m, s, e=(3, 0.6, 1), a='#4a4a42', b='#1b2426', w=1.0: g.posa(g.nom('va_'), cares(rugos(m, 0.35, 5, s), 7, 0.6, s, bloc=True) if hasattr(m, 'lo') else m, a, w=w, res=0.7, pell=lambda V, N: (lambda C, t: C + (hexa('#3f7a5c') - C) * t[:, None] * 0.55)(taques(a, b, 6, 0.2, s, 0.18, e)(V, N), st(0.1, 0.5, soroll3(V * 0.08, s + 3))))
    for i in range(6):
        y = 6 + 9.2 * i; P = corba([(12 + 3 * i, y, -96 + 1.4 * i), (44, y - 3, -84), (78, y + 2 + 2.2 * i, -72), (112, y + 10 + 3 * i, -66)], pas=6); n = len(P); k = slice(0 if i < 3 else 4 * (i - 2), n); fu(tubm(P[k], 4.9, 8), 11 + i)
    for i, x in enumerate((30, 50, 70, 90)): fu(tubm(corba([(x, 0, -76), (x + 3, 34, -70), (x + 9, 66 + 5 * i, -64 - 4 * i)], pas=6), np.linspace(3.6, 2.2, 13), 8), 30 + i, (1, 3, 1), '#3d3c36')
    fu(tubm(np.array([(58, 40, -88), (30, 100, -98), (8, 150, -104)], float), [4.2, 3.4, 2.4], 9), 40, (1, 3, 1), '#4a4238'); fu(tubm(np.array([(-14, 104, -100), (30, 116, -97), (66, 122, -95)], float), [1.6, 2.4, 1.6], 8), 41, (3, 1, 1), '#4a4238')
    for i, (x, w, l) in enumerate(((-6, 11, 30), (14, 13, 46), (42, 11, 34))): cinta_vent(g, g.nom('ve_'), [A(x, 108 + 0.14 * x, -96), A(x + 3, 108 - l * 0.4, -92), A(x - 3, 108 - l * 0.7, -90), A(x + 4, 108 - l, -92)], w, '#7f9a94', '#2e4a50', s=i + 3, w=0.95)
    # la cadena d'un àncora molt més gran, que puja i es perd
    cadena(g, 'cg', corba([(-60, 2, -60), (-66, 40, -62), (-58, 90, -66), (-64, 172, -72)], pas=16), '#4a5560', 5.6, 0.9, 0.24, pell=taques('#56626c', '#6a3f2c', 4, 0.2, 5, 0.2))
    terra_nua(g, '#3f6a66', '#14303a', 21, '#5f8670')
    # el cofre obert, ple, i el que ha caigut pel voltant
    c = A(-62, 0, 14); TT = rot((0, 1, 0), 20) @ rot((0, 0, 1), -5); fu(caixa(c + TT @ A(0, 9, 0), (20, 10, 13), 1.0, TT), 50, a='#6a4630', b='#241a1a'); fu(U(caixa(c + TT @ A(0, 31, -15), (20, 10, 3), 1.0, TT @ rot((1, 0, 0), -20))), 51, a='#6a4630', b='#241a1a')
    for dx in (-17.4, 0, 17.4): g.posa(g.nom('fe_'), caixa(c + TT @ A(dx, 9, 0), (1.6, 10.6, 13.7), 0.3, TT), '#c98a3a', w=0.8, brill=0.5, res=0.5, pell=taques('#c98a3a', '#3c6a60', 3, 0.2, 4)); g.posa(g.nom('fe_'), caixa(c + TT @ A(dx, 31, -15), (1.6, 10.6, 3.6), 0.3, TT @ rot((1, 0, 0), -20)), '#c98a3a', w=0.8, brill=0.5, res=0.5, pell=taques('#c98a3a', '#3c6a60', 3, 0.2, 5))
    def moneda(p, T, r=3.0): g.posa(g.nom('mo_'), ovoide(p, (r, 0.42, r), T), '#f0bc48', w=0.6, brill=0.7, res=0.3, pell=taques('#ffd668', '#a8702a', 2, 0.22, int(abs(p[0] * 7)) % 90))
    for i in range(46): t, r = R.uniform(0, 2 * np.pi), R.uniform() ** 0.5; moneda(c + TT @ A(17 * r * np.cos(t), 18.5 + 7.5 * (1 - r) + R.uniform(-0.5, 0.8), 10.5 * r * np.sin(t)), rot((1, 0, 0), R.uniform(-40, 40)) @ rot((0, 0, 1), R.uniform(-40, 40)))
    for i in range(16): moneda(c + A(R.uniform(12, 46), 0.4, R.uniform(4, 30)), rot((1, 0, 0), R.uniform(-14, 14)) @ rot((0, 0, 1), R.uniform(-14, 14)))
    g.posa('ge', gemma(c + TT @ A(6, 27.5, 5), TT @ A(0.4, 1, 0.3), 8, 4.2, 6, 3, 0.5), '#e2415a', w=0.9, brill=0.9, emet=0.3, res=0.3); g.fanal(c + A(2, 34, 16), '#ffd668', 0.7, 34)
    # corall, algues i roques, a banda i banda
    for i, (x, z, h, col, b) in enumerate(((70, 10, 40, '#d8566a', '#6a2240'), (84, 24, 30, '#e8894a', '#7a3426'), (-88, -26, 48, '#b85ab0', '#4a2458'))):
        for j in range(6):
            a = np.radians(-46 + 18 * j + R.uniform(-5, 5)); l = h * R.uniform(0.7, 1.05); p = A(x + 1.6 * (j - 2.5), -1, z); d = A(np.sin(a), np.cos(a), 0.06 * (j - 2)); m = p + d * l * 0.55; g.posa(g.nom('cr_'), U(*[con(u, v, r, s_) for u, v, r, s_ in ((p, m, 3.0, 2.3), (m, p + d * l + A(2, 1, 0), 2.3, 1.5), (m, m + A(d[0] * 9 + 6 * (-1) ** j, 13, 1), 2.0, 1.3))], esfera(p + d * l + A(2, 1, 0), 1.9), k=1.2), col, w=0.9, res=0.6, pell=taques(col, b, 4, 0.2, i * 7 + j, 0.2))
    for i, (x, z, h) in enumerate(((52, -30, 60), (58, -26, 46), (-40, -44, 56), (-34, -40, 40), (90, -10, 70), (-92, 10, 66), (-86, 30, 40))): P = [A(x + 6 * np.sin(t * 5 + i), h * t, z + 2 * np.cos(t * 4)) for t in np.linspace(0, 1, 5)]; fulla(g, g.nom('al_'), corba(P, pas=6), 3.8, '#3f8a5a', (0.1, 0, 1), rev='#235a48', plec=0.25, nervi=0.2, w=0.8)
    for x, z, r, s in ((82, 34, 13, 3), (-84, 36, 10, 5), (46, 34, 6, 7), (-34, -30, 8, 8)): pedra(g, x, 2, z, r, s, '#3f5a62', '#1a2c36')
    # els que hi viuen: peixos a contrallum i meduses enceses
    for i, (x, y, z, k, s) in enumerate(((-26, 122, -150, 1.0, 1), (-38, 130, -152, 0.8, 1), (-14, 132, -156, 0.7, 1), (44, 146, -150, 0.9, -1), (56, 138, -152, 0.7, -1))): silueta(g, [(x + a * k * s, y + b * k) for a, b in ((9, 0), (5, 3.4), (-1, 3.6), (-6, 1.2), (-10, 4), (-9, 0), (-10, -4), (-6, -1.2), (-1, -3.4), (5, -3.0))], z, '#0d3c49')
    for x, y, z, k in ((-34, 96, -30, 1.1), (44, 112, -36, 0.9), (72, 78, -8, 0.8)):
        p = A(x, y, z); g.posa(g.nom('md_'), treu(ovoide(p, (9 * k, 8 * k, 9 * k)), caixa(p - A(0, 6 * k, 0), (14 * k, 6 * k, 14 * k), 0.1), k=0.6), '#8affea', w=0.8, emet=0.6, res=0.4, ombra=0, pell=lambda V, N, p=p, k=k: hexa('#2fb8b0') + (hexa('#d8fff6') - hexa('#2fb8b0')) * st(0, 8 * k, V[:, 1] - p[1])[:, None]); g.glow(p + A(0, 0, 4), 24 * k, RO.LL, 0.42)
        for j in range(5): u = p + A((j - 2) * 3.0 * k, 0, 0); g.posa(g.nom('mt_'), tubm(corba([u, u + A(2 * k, -8 * k, 0), u + A(-2 * k, -16 * k, 0), u + A(1.5 * k, -(22 + 4 * (j % 2)) * k, 0)], pas=5), np.linspace(0.7, 0.2, 16) * k, 6), '#8affea', w=0.35, emet=0.7, ombra=0)
    for i in range(34): p = A(R.uniform(-78, 78), R.uniform(10, 166), R.uniform(-70, 30)); r = R.uniform(0.5, 1.7); g.posa(g.nom('bo_'), esfera(p, r), '#bafff2', w=0.45, emet=0.6, ombra=0, res=0.25, brill=0.8)
    g.fanal(A(0, 120, -30), '#8affea', 0.7, 80); g.fanal(A(50, 40, 20), RO.LL, 0.5, 50); return g


def filadora():
    """El taller on es teixeix el que ha de passar: el teler, els fusos i els que hi van entrar a preguntar."""
    g = escena('cripta', 153); R = g.rg; RF = H('filadora'); g.pal = {**g.pal, 'paret1': '#4a3a56', 'paret2': '#372b44', 'paret3': '#281f33'}; f_ = lambda x, y, a, b: abs(x) < 30 + a * 0.4 and 44 - b < y < 150
    mur(g, buit=f_, w=(16, 27), h=(12, 16)); treu_fons(g); cel(g, '#5a2f62', '#150c22', '#8a4a7c', s=87, estrelles=40, terra_=40); lluna(g, (0, 108, -200), 26, '#ffe8f2', '#d8a0bc', '#ff8ac0', 0.5); a, b = '#4c4056', '#1c1624'; lloses(g)
    # el finestral, amb una teranyina de cantó a cantó
    P = corba([(-31, 40, ZP + 2), (-31, 104, ZP + 2), (-22, 130, ZP + 2), (0, 146, ZP + 2), (22, 130, ZP + 2), (31, 104, ZP + 2), (31, 40, ZP + 2)], pas=6); g.posa('ar', tubm(P, 4.4, 9), a, w=1.0, pell=taques('#5c4e68', b, 6, 0.22, 3, 0.2)); g.posa('am', cares(rugos(caixa((0, 39, ZP + 5), (38, 4, 9), 0.8), 0.3, 5, 4), 7, 0.6, 4, bloc=True), a, w=1.0, res=0.8, pell=taques('#5c4e68', b, 7, 0.22, 5, 0.2)); teranyina(g, (0, 98, ZP + 5), 46, 15, 7, '#ffd0e6', 5, w=0.5)
    fu = lambda m, s, e, q='#5a3c38', p='#20131a': g.posa(g.nom('fm_'), cares(rugos(m, 0.25, 5, s), 7, 0.5, s, bloc=True), q, w=1.0, res=0.6, pell=taques(q, p, 6, 0.18, s, 0.15, e))
    # el teler, amb la tela a mig fer
    x = 64; z = -26; [fu(caixa((x + d, 48, z), (3.2, 52, 3.6), 0.6), 5 + i, (1, 3, 1)) for i, d in enumerate((-26, 26))]; [fu(con((x - 32, y, z + 1), (x + 32, y, z + 1), r, r), 8 + i, (3, 1, 1)) for i, (y, r) in enumerate(((96, 3.8), (30, 4.6)))]; [fu(caixa((x + d, 2, z), (4.6, 4, 15), 0.8), 12 + i, (1, 1, 3)) for i, d in enumerate((-26, 26))]
    for i, t in enumerate(np.linspace(-22, 22, 23)): g.posa(g.nom('or_'), con((x + t, 32, z + 3.4), (x + t, 95, z + 3.4), 0.34, 0.34), '#ffd0e6', w=0.35, emet=0.35, ombra=0, res=0.3)
    DIB = lambda V: ((np.abs(V[:, 0] - x) < 2 + np.abs(V[:, 1] - 51) * 0.62) & (np.abs(V[:, 1] - 51) < 14)); g.posa('te', caixa((x, 51, z + 4.4), (23, 19, 0.7), 0.3), '#2c1632', w=0.9, res=0.5, pell=lambda V, N: np.where(DIB(V)[:, None], hexa(RF.LL), np.where((np.abs(np.abs(V[:, 0] - x) - 19.4) < 1.0)[:, None], hexa(RF.OR), taques('#3a1c42', '#1c0e24', 3, 0.2, 4, 0.2)(V, N)))); g.glow(A(x, 51, z + 9), 26, RF.LL, 0.34); g.fanal(A(x - 6, 54, z + 26), RF.LL, 0.8, 40)
    for i in range(5): q0 = A(x - 18 + 9 * i, 32, z + 4); g.posa(g.nom('pj_'), tubm(corba([q0, q0 + A(1.5, -9, 2), q0 + A(-1.5, -(15 + 3 * (i % 2)), 2)], pas=5), 0.42, 6), RF.LL, w=0.4, emet=0.9, ombra=0)
    # els capolls que pengen, i un que encara es mou
    for i, (x_, y_, z_, k, viu) in enumerate(((-66, 104, -30, 1.25, 1), (-42, 134, -56, 0.8, 0), (46, 138, -58, 0.8, 0), (-84, 76, 6, 0.95, 0), (86, 122, -6, 1.05, 0))):
        p = A(x_, y_, z_); T = rot((0, 0, 1), (-1) ** i * 5); g.posa(g.nom('fp_'), con(p + A(0, 18 * k, 0), A(x_ * 0.99, 176, z_), 0.45, 0.45), '#d8c8dc', w=0.5, ombra=0); m = rugos(U(ovoide(p, (8.6 * k, 17 * k, 8 * k), T), ovoide(p + T @ A(0, -9 * k, 0), (6.8 * k, 9 * k, 6.6 * k), T), k=3), 0.5, 4, i); g.posa(g.nom('cp_'), m, RF.SED, w=1.0, res=0.6, pell=lambda V, N, viu=viu, i=i: (lambda C: C + (hexa(RF.LL) - C) * (0.55 * viu * st(0.1, 0.5, soroll3(V * 0.12, 5)))[:, None])(taques(RF.SED, '#6c5880', 6, 0.24, i, 0.2, (3, 0.5, 1))(V, N)))
        for j in range(6): y = (-13 + 5.4 * j) * k; rr = 8.7 * k * np.sqrt(max(0.05, 1 - (y / (17.4 * k)) ** 2)); g.raya([p + T @ A(rr * np.sin(t), y + 2.2 * k * np.sin(t + j), rr * np.cos(t)) for t in np.linspace(-1.4, 1.4, 9)], 0.6, marge=1.5)
        if viu: g.glow(p + A(0, 0, 8), 24, RF.LL, 0.42)
    # la taula dels fusos i les troques, i les espelmes
    x = -64; fu(caixa((x, 25, -4), (25, 2.6, 15), 0.7), 21, (3, 1, 1)); [fu(con((x + dx, -2, dz), (x + dx * 0.94, 24, dz), 2.6, 3.2), 23 + i, (1, 3, 1)) for i, (dx, dz) in enumerate(((-20, 6), (20, 6), (-20, -14), (20, -14)))]
    for i, (dx, dz, k, col, c2) in enumerate(((-15, 2, 1.0, RF.LL, '#8a1a54'), (-2, -4, 1.25, '#f0e6f0', '#8a78a0'), (12, 3, 0.95, RF.OR, '#7a4a2a'))):
        p = A(x + dx, 28, -4 + dz); [g.posa(g.nom('bb_'), con(p + A(0, y * k, 0), p + A(0, (y + 1.6) * k, 0), 5.6 * k, 5.6 * k), '#5a3c38', w=0.8, res=0.4, pell=taques('#6a463e', '#241720', 3, 0.2, i)) for y in (0, 15)]; g.posa(g.nom('bf_'), rugos(torn([(0, 1), (4.0, 1), (5.2, 4), (5.4, 8), (5.2, 12), (4.0, 15.4), (0, 15.4)], p).escala(k, p), 0.12, 1.6, i), col, w=0.9, res=0.4, emet=0.45 if i == 0 else 0, pell=taques(col, c2, 3, 0.2, i, 0.2, (0.6, 3, 0.6))); [g.raya([p + A(5.5 * k * np.sin(t), (4 + 3 * j) * k + 0.8 * np.sin(t), 5.5 * k * np.cos(t)) for t in np.linspace(-1.4, 1.4, 9)], 0.55, marge=1.4) for j in range(4)]
    g.glow(A(x - 15, 38, 2), 18, RF.LL, 0.4); ciris(g, ((-86, 0, 26, 22, 3.0), (-78, 0, 34, 14, 3.2), (84, 0, 32, 26, 3.0), (76, 0, 38, 15, 3.2), (92, 0, 40, 10, 3.0)), CALID, '#ff9ac8')
    for cx, cy, t in ((-94, 160, (-np.pi / 2, 0)), (94, 160, (np.pi, 1.5 * np.pi))): teranyina(g, (cx, cy, -40), 52, 7, 6, '#d8b8d8', int(abs(cx) + cy), t, w=0.42)
    # fils que creuen la sala d'una banda a l'altra
    for i, (p, e) in enumerate((((-92, 128, -20), (64, 100, -24)), ((-66, 84, -28), (92, 146, -30)), ((-88, 50, 10), (-20, 172, -60)), ((92, 60, 6), (24, 172, -58)))): p, e = A(*p), A(*e); g.posa(g.nom('fx_'), tubm(corba([p, (p + e) / 2 - A(0, 7, 0), e], pas=12), 0.4, 6), RF.LL, w=0.35, emet=0.9, ombra=0); [(g.posa(g.nom('ro_'), esfera(p + (e - p) * t - A(0, 7 * 4 * t * (1 - t) + 0.8, 0), 0.9), '#ffe6f2', w=0.3, emet=1, ombra=0, res=0.25), g.glow(p + (e - p) * t - A(0, 28 * t * (1 - t), 0), 5, RF.LL, 0.4)) for t in (0.24, 0.5, 0.78)]
    g.fanal(A(0, 110, -30), '#ff9ac8', 0.8, 74); g.fanal(A(-40, 40, 30), '#ff8ac0', 0.4, 50); return g


HEROIS = dict(ofegat=ofegat, filadora=filadora)
def fes(v): return HEROIS[v]()
NOMS = {'retrat_ofegat': 'ofegat', 'retrat_filadora': 'filadora'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
