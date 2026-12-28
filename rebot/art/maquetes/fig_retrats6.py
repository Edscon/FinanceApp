# Els fons dels retrats (6): el lloc de cada heroi poc comú de la 0.081. De nit, i amb la llum de qui hi viu.
from fig_retrats5 import *
from heroi import cinta_vent


def torxa(g, p, h, col='#ffa42e', cols=CALID, k=1.0):
    """Una torxa clavada a terra o a la paret: el pal, la gàbia de ferro i la flama."""
    p = A(*p); g.posa(g.nom('tx_'), con(p, p + A(0, h, 0), 1.5 * k, 1.2 * k), FU2, w=0.8, res=0.45, pell=fus(3, (1, 3, 1))); g.posa(g.nom('tg_'), torn([(0, h - 1), (2.2 * k, h - 1), (4.0 * k, h + 5), (3.4 * k, h + 5.4), (0, h + 1)], p), '#4a4650', **FERRO); flama3(g, g.nom('tf_'), p + A(0, h + 2, 1), 17 * k, cols, 1.3, 0.05); g.glow(p + A(0, h + 9, 3), 24 * k, col, 0.42); g.fanal(p + A(0, h + 10, 14), col, 0.8, 40 * k)


def timbaler():
    """El coll de les pedres dretes: els timbals dels que hi van ser abans encara hi pengen, i algú els ha de respondre."""
    g = escena('pont', 97); R = g.rg; RT = H('timbaler'); cel(g, '#7a3c34', '#151326', '#a85a40', s=21, estrelles=26, terra_=26); g.glow(A(0, 40, -196), 80, '#ff9a48', 0.34); a, b = '#4c4250', '#221d2a'
    for i, (x, w, h, z) in enumerate(((-86, 20, 84, -178), (-54, 17, 58, -184), (-26, 14, 40, -186), (24, 15, 46, -186), (56, 18, 66, -184), (90, 22, 92, -178))): silueta(g, [(x - w * 1.6, -20), (x + w * 1.6, -20), (x + w * 0.5, h * 0.72), (x + w * 0.12, h), (x - w * 0.3, h * 0.84)], z, ('#33263a', '#3d2c40')[i % 2])
    terra_nua(g, '#4c4244', '#241e28', 9, '#3a3a30')
    for i, (x, z, w, h, inc) in enumerate(((-72, -92, 13, 118, 4), (74, -96, 14, 104, -5), (-36, -120, 11, 80, -3), (38, -122, 10, 88, 4))): m = cares(rugos(U(con((x, -6, z), (x + inc, h - w * 0.7, z), w, w * 0.72), ovoide((x + inc, h - w * 0.7, z), (w * 0.72, w * 0.8, w * 0.62)), k=2), 0.9, 7, 3 + i), 7, 0.6, 5 + i); g.posa(g.nom('dr_'), m, a, w=1.0, res=1.0, pell=taques('#5c5060', b, 9, 0.22, 3 + i, 0.2)); [g.posa(g.nom('ru_'), cinta(np.array([A(x + inc * 0.6 + dx, h * 0.52 + dy, z + w * 0.86 + 0.6) for dx, dy in L]), np.array([0.3, 1.3, 1.1, 0.3]), np.array([A(0, 0, 1)] * 4), 0.3), RT.FO[0], w=0, emet=0.9, ombra=0) for L in (((-4, 12), (-3.4, 5), (-2.6, -4), (-1, -12)), ((0.6, 13), (1.0, 5), (1.6, -5), (3.0, -13)), ((4.8, 11), (5.0, 4), (5.6, -4), (7.0, -11)))]; g.glow(A(x + inc * 0.6 + 1, h * 0.52, z + w + 3), 17, RT.LL, 0.32)
    # dos bastiments d'ossos amb el seu timbal, i l'os que el fa parlar
    for s, (x, z, k) in enumerate(((-60, -40, 1.0), (62, -44, 0.92))):
        q = (-1, 1)[s]; [os(g, g.nom('bo_'), A(x + dx * k, -3, z + dz), A(x + dx * 0.55 * k, 62 * k, z), 2.5 * k, RT.OS, w=0.95, cap=1.4, res=0.45) for dx, dz in ((-19, 4), (19, 4))]; os(g, g.nom('bt_'), A(x - 15 * k, 60 * k, z + 1), A(x + 15 * k, 61 * k, z + 1), 2.3 * k, RT.OS, w=0.95, cap=1.4, res=0.45); c = A(x, 33 * k, z + 5); T = rot((0, 1, 0), -14 * q) @ rot((1, 0, 0), 78); r, l = 15.5 * k, 13 * k; h = lambda *v: c + T @ A(*v)
        g.posa(g.nom('tc_'), torn([(0, -l / 2), (r - 1, -l / 2), (r + 0.8, 0), (r, l / 2), (0, l / 2)], c, T), RT.FUS, w=1.0, res=0.6, pell=taques(RT.FUS, RT.FUS2, 6, 0.2, 4, 0.2)); g.posa(g.nom('ta_'), aro(h(0, l / 2, 0), r - 0.6, r + 1.6, 1.8, T, 0.4), RT.FER, w=0.95, res=0.5, pell=taques(RT.FER, RT.FER2, 5, 0.2, 4, 0.2)); g.posa(g.nom('tp_'), torn([(0, l / 2 + 0.8), (r - 0.8, l / 2 + 0.8), (r - 0.8, l / 2 - 0.6), (0, l / 2 - 0.6)], c, T), '#7a4028', w=0.7, res=0.55, pell=lambda V, N, c=c, r=r: hexa('#c07a38') + (hexa('#4a2020') - hexa('#c07a38')) * st(0.1, 1.0, np.linalg.norm(V - c, axis=1) / r + 0.12 * soroll3(V * 0.16, 4))[:, None])
        for i in range(10): t = 2 * np.pi * i / 10; g.posa(g.nom('tu_'), con(h(np.sin(t) * (r + 1.6), l / 2 + 1.6, np.cos(t) * (r + 1.6)), h(np.sin(t) * (r + 1.8), l / 2 - 5, np.cos(t) * (r + 1.8)), 1.1, 0.25), RT.OS, w=0.6, res=0.4)
        [g.posa(g.nom('te_'), tubm(corba([A(x + dx * k, 60 * k, z + 1), A(x + dx * 1.05 * k, 52 * k, z + 3), h(dx * 0.8 * k, 0, -r * 0.62)], pas=6), 0.55, 6), '#2a1c1c', w=0.5) for dx in (-11, 11)]; crani(g, g.nom('cr_'), A(x, 67 * k, z + 2), rot((0, 0, 1), 6 * q), 1.25 * k, RT.OS, w=0.9, ull='#1a1014', fons='#1a1014', dents=4)
    [cinta_vent(g, g.nom('ci_'), [A(x, y, -38), A(x + 6, y - 9, -36), A(x + 3, y - 18, -35), A(x + 9, y - 27, -36)], 4.4, RT.VER, RT.VER2, s=i + 2) for i, (x, y) in enumerate(((-78, 58), (44, 55), (78, 53)))]
    for f, k in ((A(-40, 0, 20), 0.8), (A(44, 0, 16), 0.9)): [g.posa(g.nom('ll_'), con(f + A(np.cos(q) * 9 * k, 0.5, np.sin(q) * 8 * k), f + A(-np.cos(q) * 3, 8 * k, -np.sin(q) * 3), 1.8 * k, 1.4 * k), FU2, w=0.8, res=0.4) for q in np.linspace(0, 5.2, 5)]; flama3(g, g.nom('fo_'), f + A(0, 3, 0), 26 * k, CALID, 1.35, 0.05); g.glow(f + A(0, 13, 4), 32 * k, RT.LL, 0.45); g.fanal(f + A(0, 13, 16), RT.LL, 0.9, 44); [pedra(g, f[0] + 13 * k * np.cos(q), 1, f[2] + 11 * k * np.sin(q), 3.8 * k, int(q * 10), '#5c5260', '#2c2632') for q in np.linspace(0, 5.6, 8)]
    for i in range(22): p = A(R.uniform(-70, 70), R.uniform(16, 130), R.uniform(-60, 20)); g.posa(g.nom('gu_'), esfera(p, R.uniform(0.35, 0.8)), RT.FO[1], w=0, emet=1, ombra=0, res=0.3); g.glow(p, 3.4, RT.LL, 0.4)
    return g


def teranyina(g, c, r, n=13, m=7, col='#b8a8c4', s=3, tall=(0, 2 * np.pi), z=0.0, w=0.34):
    """Una teranyina de cantó a cantó: radis i voltes que pengen una mica."""
    q = np.random.default_rng(s); an = np.linspace(tall[0], tall[1], n) + q.uniform(-0.07, 0.07, n); P = lambda a, t: A(*c) + A(np.cos(a) * r * t, np.sin(a) * r * t, z)
    for a in an: g.posa(g.nom('wr_'), tubm(np.array([P(a, 0.02), P(a, 1.0)]), w * 1.15, 5), col, w=0, emet=0.25, ombra=0)
    for j in range(1, m + 1):
        t = (j / m) ** 1.15
        for i in range(n - 1 if tall[1] - tall[0] < 6 else n): a, b = an[i], an[(i + 1) % n] + (2 * np.pi if i == n - 1 else 0); p, e = P(a, t * q.uniform(0.96, 1.03)), P(b, t * q.uniform(0.96, 1.03)); g.posa(g.nom('wv_'), tubm(corba([p, (p + e) / 2 * 0.90 + A(*c) * 0.10 + A(0, 0, z * 0.1), e], pas=4), w, 5), col, w=0, emet=0.2, ombra=0)


def titellaire():
    """Darrere del teló no hi ha ningú: només la tela, els actors que hi pengen i un públic que no va tornar a casa."""
    g = escena('inici', 101); RT = H('titellaire'); R = g.rg; g.posa('fo', caixa((0, 80, -110), (140, 120, 2), 0.4), '#1a1022', w=0, res=3, emet=0.4, pell=lambda V, N: hexa('#5a1c38') + (hexa('#130b1a') - hexa('#5a1c38')) * st(6, 84, np.hypot(V[:, 0] * 0.9, V[:, 1] - 84))[:, None]); posts(g, a='#5c3a30', b='#291719')
    teranyina(g, (0, 86, -96), 74, 15, 8, '#8d7a9a'); g.glow(A(0, 86, -92), 52, RT.LL, 0.28); teranyina(g, (-70, 146, -40), 46, 6, 5, '#a894b2', 5, (-1.62, 0.05)); teranyina(g, (70, 146, -40), 42, 6, 5, '#a894b2', 7, (np.pi - 0.05, np.pi * 1.5 + 0.05))
    for x0, x1, c in ((-98, -42, -1), (42, 98, 1)): cortina(g, x0, x1, y0=150, y1=3, z=-54, recull=0.40, costat=c, col='#7a1c30', c2='#2c0a18', s=5 + c)
    g.posa('bar', caixa((0, 147, -48), (110, 7, 6), 0.8), RT.OR2, w=0.95, brill=0.3, res=0.8, pell=taques('#a87a38', '#4a2a20', 7, 0.22, 4, 0.2)); nu, nv = 120, 26; G = np.zeros((nu, nv, 3))
    for i, u in enumerate(np.linspace(-1, 1, nu)):
        for j, v in enumerate(np.linspace(0, 1, nv)): G[i, j] = (u * 104, 144 - v * (13 + 9 * abs(np.sin(u * 7.4))), -40 + 2.2 * np.sin(u * 60) * (0.4 + 0.6 * v))
    g.posa('bam', graella(G), '#7a1c30', w=1.0, rev='#2c0a18', plec=0.5, pell=taques('#8c2438', '#350c1c', 8, 0.24, 3, 0.16, (1.6, 0.4, 1)))
    # els actors, penjats dels fils vermells
    for i, (x, y, z, k, a) in enumerate(((-60, 70, -34, 2.6, 7), (62, 78, -36, 2.4, -8), (-34, 104, -62, 1.6, -5), (35, 110, -64, 1.5, 9))):
        T = rot((0, 0, 1), a); M = RT.titella(g, A(x, y, z), T, k, 1.5 * (-1) ** i)
        for j, m in enumerate(M[:3]): g.posa(g.nom('fl_'), tubm(np.array([m, m + A((x * 0.02) + (j - 1) * 1.0, 150 - m[1], 0)]), 0.34, 5), RT.FO[1], w=0, emet=0.95, ombra=0)
    # el públic: butaques de cul i caps que fa temps que no aplaudeixen
    for i, (x, z) in enumerate(((-70, 26), (-44, 34), (48, 32), (74, 24))): g.posa(g.nom('bu_'), rugos(placa([(-10, -10), (10, -10), (10.6, 12), (6, 18), (0, 19.6), (-6, 18), (-10.6, 12)], 4.5, (x, 6, z), rot((0, 1, 0), -x * 0.10), r=1.6), 0.3, 5, i), '#5a1626', w=1.0, res=0.6, pell=taques('#6a1c2e', '#240a14', 6, 0.24, i, 0.2)); (crani(g, g.nom('cp_'), A(x + 1, 28, z - 3), rot((0, 1, 0), 176 - x * 0.2) @ rot((0, 0, 1), 9 * (-1) ** i), 1.5, RT.OS, w=0.9, ull='#1a0c14', fons='#1a0c14', dents=4) if i in (0, 3) else None)
    for i, x in enumerate((-82, -30, 30, 82)): c = A(x, 0, -30); g.posa(g.nom('ca_'), torn([(0, 0), (5, 0), (6.2, 2.4), (5.0, 3.0), (0, 2.2)], c), RT.OR, w=0.8, brill=0.6, res=0.45); flama3(g, g.nom('cf_'), c + A(0, 3, 0), 9.0, RT.FO); g.glow(c + A(0, 7, 2), 16, RT.LL, 0.42); g.fanal(c + A(0, 12, 12), RT.LL, 0.6, 36)
    g.fanal(A(-46, 92, 6), '#ff6a7a', 0.5, 50); g.fanal(A(46, 96, 6), '#ff6a7a', 0.5, 50); g.fanal(A(0, 120, -30), '#c08aff', 0.4, 60); return g


def nigromant():
    """La cripta dels oblidats: cada nínxol en guarda un, i tots han començat a girar el cap."""
    g = escena('fons', 103); R = g.rg; RN = H('nigromant'); g.pal = {**g.pal, 'paret1': '#3c463f', 'paret2': '#2d3631', 'paret3': '#212825'}; NX = [(x, y) for y in (46, 86, 126) for x in (-66, -24, 24, 66)]
    mur(g, buit=lambda x, y, a, b: any(abs(x - n[0]) < 13 + a * 0.35 and -13 - b * 0.4 < y - n[1] < 13 + b * 0.4 for n in NX), w=(14, 24), h=(11, 15)); treu_fons(g); g.posa('w1', caixa((0, 80, ZP - 24), (120, 110, 2), 0.5), '#0c1410', w=0, res=4); a, b = '#4b564c', '#1c2420'; lloses(g)
    pe = lambda m, s, r=0.7: g.posa(g.nom('pn_'), cares(rugos(m, 0.3, 5, s), 7, 0.6, s, bloc=True), a, w=0.95, res=r, pell=taques('#586458', b, 7, 0.22, s, 0.2))
    for i, (x, y) in enumerate(NX):
        P = corba([(x - 15, y - 13, ZP + 2), (x - 15, y + 2, ZP + 2), (x - 10, y + 12, ZP + 2), (x, y + 16.5, ZP + 2), (x + 10, y + 12, ZP + 2), (x + 15, y + 2, ZP + 2), (x + 15, y - 13, ZP + 2)], pas=5); g.posa(g.nom('ar_'), tubm(P, 2.3, 9), a, w=0.95, pell=taques('#586458', b, 6, 0.22, i, 0.2)); pe(caixa((x, y - 14.5, ZP + 3), (18, 2.4, 6), 0.7), 20 + i)
        viu = i in (1, 4, 7, 8, 10); col = RN.LL if viu else '#0e1612'; crani(g, g.nom('cn_'), A(x + R.uniform(-3, 3), y - 5.0, ZP - 5), rot((0, 1, 0), -x * 0.25) @ rot((0, 0, 1), R.uniform(-12, 12)), 1.55, RN.OS, w=0.95, barra=bool(i % 2), ull=col, fons='#0c1410', dents=5, pell=taques('#c8c0a4', '#5a5a48', 4, 0.22, i)); (g.glow(A(x, y - 3, ZP + 8), 12, RN.LL, 0.42) if viu else None)
        [os(g, g.nom('on_'), A(x + dx - 8, y - 11, ZP - 1), A(x + dx + 8, y - 11 + 2 * (i % 2), ZP + 1), 1.0, RN.OS, w=0.7, cap=1.6, res=0.4) for dx in (-3,)]
    # dues tombes de peu: la de l'esquerra, oberta
    for s, (x, z, ob) in enumerate(((-62, -14, 1), (64, -18, 0))):
        pe(caixa((x, 7, z), (21, 9, 28), 1.0), 60 + s); g.posa(g.nom('fs_'), caixa((x, 15.6, z), (15, 0.8, 22), 0.3), '#1f6a2c' if ob else '#141a16', w=0, emet=0.9 if ob else 0, res=0.6, pell=lambda V, N, x=x, z=z, ob=ob: (hexa('#8dff70') + (hexa('#123a1c') - hexa('#8dff70')) * st(0.1, 1.0, np.hypot((V[:, 0] - x) / 15, (V[:, 2] - z) / 22))[:, None]) if ob else np.tile(hexa('#141a16'), (len(V), 1))); T = rot((0, 0, 1), 34 if ob else 0) @ rot((0, 1, 0), 9 if ob else 4); g.posa(g.nom('tp_'), cares(rugos(caixa((x - 17, 18, z + 4) if ob else (x, 18.4, z), (20, 2.6, 27), 1.0, T), 0.3, 4, s), 8, 0.6, s, bloc=True), '#66735f' if ob else a, w=1.0, res=0.8, pell=taques('#6c7a68', b, 7, 0.22, s + 4, 0.2)); (g.glow(A(x, 24, z + 4), 34, RN.LL, 0.45), g.fanal(A(x, 28, z + 16), RN.LL, 1.0, 46)) if ob else ciris(g, ((x - 10, 21, z + 12, 14, 2.6), (x + 1, 21, z + 16, 8, 2.8), (x + 11, 21, z + 6, 19, 2.6)), RN.FO, RN.LL)
        if ob: [os(g, g.nom('ma_'), A(x + 4 + 3 * i, 14, z + 10), A(x + 6 + 3.4 * i, 32 - 3 * i, z + 14), 1.2, RN.OS, w=0.85, cap=1.4, res=0.4) for i in (0, 1)]; ma(g, 'mt', A(x + 7.6, 33, z + 14), A(0.25, 1, 0.1), A(0, 0, -1), RN.OS, k=1.9, corb=0.4, sep=16, urpa='#2a2e28', w=0.85, res=0.3, pell=taques(RN.OS, RN.OS2, 3, 0.2, 4))
    for i, (x, z, k) in enumerate(((-86, 30, 1.9), (-74, 36, 1.7), (-80, 26, 1.6), (84, 30, 1.8), (73, 37, 1.6))): crani(g, g.nom('cg_'), A(x, 6 + (10 if i == 2 else 0), z), rot((0, 1, 0), R.uniform(-30, 30)) @ rot((0, 0, 1), R.uniform(-22, 22)), k, RN.OS, w=0.9, ull='#0e1612', fons='#0c1410', dents=5, pell=taques('#cfc6a8', '#5e5c48', 4, 0.22, i))
    g.fanal(A(0, 110, -34), RN.LL, 0.45, 62); g.fanal(A(40, 60, -20), RN.LL, 0.5, 44); return g


def botxi():
    """La plaça, l'endemà: el tauló encara és moll, el piló l'espera i a cap finestra no hi ha ningú."""
    g = escena('inici', 107); R = g.rg; RB = H('botxi'); cel(g, '#6a2620', '#120d18', '#8c3a28', s=33, estrelles=14, terra_=30); lluna(g, (-34, 126, -200), 18, '#ffb48a', '#a8503a', '#ff7a48', 0.5)
    for x, w, h, z, c in ((-80, 24, 78, -168, '#2a1a24'), (-40, 18, 56, -178, '#331e28'), (0, 20, 48, -182, '#2a1a24'), (38, 18, 64, -178, '#331e28'), (80, 24, 84, -168, '#2a1a24')): silueta(g, [(x - w, -20), (x + w, -20), (x + w, h), (x + w * 1.12, h), (x, h + w * 1.25), (x - w * 1.12, h), (x - w, h)], z, c); finestreta(g, x + w * 0.35, h * 0.7, z + 3, 2.8, 4.4, '#1a0f16', 0.0)
    posts(g, a='#5a3c30', b='#25161a'); fu = lambda m, s, e, r=0.6: g.posa(g.nom('fu_'), cares(rugos(m, 0.25, 5, s), 7, 0.5, s, bloc=True), '#5e4032', w=1.0, res=r, pell=taques('#6c4a38', '#2a181a', 6, 0.18, s, 0.15, e))
    # la barana del cadafal, amb les cadenes
    for i, x in enumerate((-86, -48, 48, 86)): fu(caixa((x, 24, -62), (4.2, 28, 4.2), 0.8), 3 + i, (1, 3, 1)); g.posa(g.nom('cb_'), torn([(0, 52), (5.4, 52), (5.8, 54), (3, 58), (0.4, 63), (0, 63)], (x, 0, -62)), RB.FER, w=0.9, brill=0.3, res=0.5, pell=RB.fer(3, 5))
    for x0, x1 in ((-86, -48), (48, 86)): cadena(g, g.nom('cd_'), corba([(x0, 44, -57), ((x0 + x1) / 2, 32, -55), (x1, 44, -57)], pas=12), RB.FER3, 4.0, w=0.7); fu(caixa(((x0 + x1) / 2, 14, -62), (20, 3, 2.4), 0.6), 11, (3, 1, 1))
    # el piló, amb la destral de recanvi clavada i les osques de tots
    c = A(-60, 0, -8); g.posa('pil', cares(rugos(torn([(0, -2), (19, -2), (17, 6), (15.6, 16), (16.4, 27), (15.4, 29), (0, 29)], c, ang=lambda a_, r_, y_: 1 + 0.05 * np.sin(5 * a_) + 0.03 * np.sin(11 * a_)), 0.5, 5, 4), 9, 0.5, 4), '#6a4836', w=1.1, res=0.6, pell=taques('#785440', '#2c1a1c', 6, 0.2, 5, 0.18, (0.7, 2.6, 0.7))); g.posa('pil2', torn([(0, 28.4), (14.8, 28.4), (14.6, 30), (0, 30)], c, ang=lambda a_, r_, y_: 1 + 0.05 * np.sin(5 * a_)), '#9a7050', w=0.8, res=0.5, pell=lambda V, N: (lambda C, d: np.where((np.abs(((d + 0.5 * soroll3(V * 0.2, 3)) % 2.4) - 1.2) < 0.22)[:, None], hexa('#4a2c26'), C))(taques('#a87c58', '#5a3830', 5, 0.24, 6)(V, N), np.hypot(V[:, 0] - c[0], V[:, 2] - c[2])))
    RB.destral(g, c + A(18, 66, 2), rot((0, 0, 1), 146) @ A(0, 1, 0), (0.1, 0.25, 1), 15, 36, 0.9, 1.75)
    # el tronc de la dreta: armes que ja no reclama ningú
    fu(caixa((66, 12, -22), (22, 13, 15), 1.0), 21, (3, 1, 1)); fu(caixa((66, 26, -22), (23.4, 2.2, 16.4), 0.8), 22, (3, 1, 1)); [g.posa(g.nom('fb_'), caixa((66 + 13 * q, 13, -21.4), (2.2, 14, 16), 0.4), RB.FER, w=0.8, brill=0.3, res=0.5, pell=RB.fer(4, 5)) for q in (-1, 1)]; crani(g, 'cx', A(60, 35, -18), rot((0, 1, 0), -18) @ rot((0, 0, 1), 8), 1.8, RB.OS, w=0.95, ull='#1a0c10', fons='#1a0c10', dents=5); g.posa('drv', rugos(placa([(-9, -13), (-3, -10.4), (2, -14), (8, -11), (10, 2), (-10, 2)], 0.8, (74, 26, -4.6), r=0.3), 0.3, 4, 3), RB.VER, w=0.9, res=0.45, pell=drap(RB.VER, RB.VER2, 5))
    torxa(g, (-88, 0, -40), 74, RB.LL, tuple(RB.FO), 1.1); torxa(g, (88, 0, -42), 66, RB.LL, tuple(RB.FO), 1.1); torxa(g, (36, 0, -66), 44, RB.LL, tuple(RB.FO), 0.7); torxa(g, (-34, 0, -66), 50, RB.LL, tuple(RB.FO), 0.7)
    for i in range(7): x = -70 + 24 * i + R.uniform(-5, 5); y = R.uniform(104, 142); silueta(g, [(x - 6, y + 2), (x - 2.4, y + 0.6), (x, y - 0.6), (x + 2.4, y + 0.6), (x + 6, y + 2.6), (x + 2.2, y + 2.4), (x, y + 1.0), (x - 2.2, y + 2.2)][::-1], -120, '#120a10', w=0)
    for i in range(20): p = A(R.uniform(-80, 80), R.uniform(30, 130), R.uniform(-60, 10)); g.posa(g.nom('gu_'), esfera(p, R.uniform(0.35, 0.8)), RB.FO[1], w=0, emet=1, ombra=0, res=0.3); g.glow(p, 3.4, RB.LL, 0.4)
    return g


def bruixa():
    """L'aiguamoll de darrere la casa: l'olla bull tota sola i els que hi canten abans eren gent."""
    g = escena('panta' if 'panta' in PAL else 'fons', 109); R = g.rg; RB = H('bruixa'); import fig_trets6 as F; cel(g, '#4a2a5c', '#120d20', '#7a4488', s=51, estrelles=22, terra_=22); lluna(g, (36, 124, -200), 20, '#ffd2f6', '#b06aa8', '#ff8ae0', 0.5)
    for i, (x, h, z) in enumerate(((-90, 104, -170), (-70, 76, -182), (-48, 92, -176), (-22, 60, -186), (18, 58, -186), (46, 70, -178), (70, 94, -174), (92, 80, -180))): silueta(g, [(x - 3, -20), (x + 3, -20), (x + 2, h * 0.6), (x + 13, h * 0.82), (x + 1.6, h * 0.72), (x + 0.4, h), (x - 1.6, h * 0.76), (x - 11, h * 0.92), (x - 2, h * 0.62)], z, ('#241a34', '#2c2040')[i % 2])
    terra_nua(g, '#38402e', '#181c1a', 7, '#4a5a2c'); tronc(g, -84, -58, 11, 176, 16, '#3a3036', '#171218', 5); tronc(g, 88, -66, 10, 176, -14, '#3a3036', '#171218', 8)
    # la casa: torta, sobre dues potes d'arrel, amb una finestra que mira
    T = rot((0, 0, 1), -7); c = A(50, 62, -98); h = lambda *v: c + T @ A(*v); fu = lambda m, s, e: g.posa(g.nom('fc_'), cares(rugos(m, 0.3, 5, s), 7, 0.5, s, bloc=True), '#4a3634', w=0.95, res=0.7, pell=taques('#5a4238', '#201519', 6, 0.2, s, 0.16, e))
    for i, y in enumerate(np.arange(-17, 18, 6.8)): fu(caixa(h(0, y, 0), (21 + 0.6 * np.sin(i * 2), 3.2, 15), 0.6, T @ rot((0, 0, 1), (-1) ** i * 1.4)), 5 + i, (3, 1, 1))
    for s, (x0, x1, yy) in enumerate(((-27, 3, 18), (27, -3, 18))): g.posa(g.nom('ts_'), cares(rugos(caixa(h((x0 + x1) / 2, yy + 14, 2), (24, 2.6, 19), 0.8, T @ rot((0, 0, 1), 47 if s == 0 else -47)), 0.5, 5, s), 6, 0.6, s, bloc=True), '#33283e', w=1.0, res=0.8, pell=taques('#40324c', '#17111e', 6, 0.22, s, 0.2, (1, 1, 3)))
    [g.posa(g.nom('pc_'), tubm(corba([h(9 * q, -19, 0), h(17 * q, -34, 6), h(9 * q, -46, 6), h(17 * q, -63, 12)], pas=8), np.linspace(4.2, 2.4, 25), 10), '#3a3036', w=0.95, pell=taques('#443840', '#171218', 6, 0.22, 4, 0.2)) for q in (-1, 1)]; finestreta(g, *(h(-6, 1, 16.2)), 5.6, 7.0, RB.FO[1], 0.6); finestreta(g, *(h(9, 2, 16.2)), 3.6, 5.0, RB.FO[1], 0.4); g.fanal(h(-4, 0, 34), RB.LL, 0.8, 40)
    # l'olla
    o = A(-54, 0, -12); g.posa('ol', torn([(0, 4), (13, 5), (21, 12), (23, 21), (19.6, 30), (18.4, 33), (21, 35.4), (20.4, 37), (17, 36), (16.4, 33), (0, 32)], o), '#38343f', w=1.15, brill=0.3, res=0.6, pell=taques('#46414e', '#16131a', 7, 0.2, 5, 0.25)); [g.posa(g.nom('pt_'), con(o + A(np.sin(q) * 15, 8, np.cos(q) * 15), o + A(np.sin(q) * 19, -2, np.cos(q) * 19), 2.8, 2.0), '#38343f', w=0.9, res=0.5) for q in (-1.0, 0.4, 2.2)]; [g.posa(g.nom('na_'), aro(o + A(22.6 * q, 26, 2), 3.2, 5.0, 1.0, rot((1, 0, 0), 90), 0.3), '#38343f', w=0.8, res=0.45) for q in (-1, 1)]
    g.posa('br', torn([(0, 33), (17.0, 33), (17.0, 35.4), (0, 36)], o, ang=lambda a_, r_, y_: 1 + 0.02 * np.sin(6 * a_)), RB.FO[1], w=0.7, emet=0.95, ombra=0, res=0.5, pell=lambda V, N: hexa(RB.FO[2]) + (hexa(RB.FO[0]) - hexa(RB.FO[2])) * st(1, 17, np.hypot(V[:, 0] - o[0], V[:, 2] - o[2]) + 3 * soroll3(V * 0.2, 4))[:, None])
    for i, (x, y, z, r) in enumerate(((-6, 36.6, 6, 4.0), (5, 37, 9, 3.0), (10, 36.4, 3, 2.3), (-1, 42, 2, 2.2), (4, 50, 0, 1.6), (-7, 56, 0, 1.3))): g.posa(g.nom('bb_'), esfera(o + A(x, y, z), r), RB.FO[1], w=0.6, emet=0.95, ombra=0, res=0.35, pell=taques(RB.FO[1], RB.FO[2], 3, 0.4, i))
    for i in range(10): t = i / 9; g.glow(o + A(7 * np.sin(i * 1.2) * t - 6 * t, 40 + 66 * t, -2), 9 + 15 * t, ('#c060c8', '#8a4aa8')[i % 2], 0.26 * (1 - 0.6 * t))
    [flama3(g, g.nom('fo_'), o + A(x, -1, 14 - abs(x) * 0.3), hh, CALID, 1.2, 0.05) for x, hh in ((-9, 11), (0, 13), (9, 10))]; g.glow(o + A(0, 38, 8), 34, RB.LL, 0.5); g.fanal(o + A(6, 48, 18), RB.LL, 1.0, 50); g.fanal(o + A(0, 6, 24), '#ff9a40', 0.6, 30)
    # bolets, pedres i dos que esperen torn
    for i, (x, z, r, k) in enumerate(((74, 20, 8.6, 13), (62, 30, 5.6, 8), (84, 34, 4.8, 7), (-84, 28, 7.4, 11))): g.posa(g.nom('bp_'), con((x, -1, z), (x + 0.6, k, z), r * 0.34, r * 0.26), '#c8bca0', w=0.8, res=0.4, pell=taques('#d4c8ac', '#7a6a68', 3, 0.2, i)); g.posa(g.nom('bc_'), torn([(0, -1), (r, -1.4), (r * 1.08, 0), (r * 0.86, r * 0.52), (r * 0.45, r * 0.84), (0, r * 0.94)], (x + 0.6, k, z), rot((0, 0, 1), 6 * (-1) ** i), suau=True), '#7a2a78', w=0.95, res=0.4, brill=0.3, pell=taques('#8c3488', '#3a1440', 4, 0.22, i, 0.2)); [g.posa(g.nom('bt_'), ovoide((x + 0.6 + r * dx, k + r * dy, z + r * 0.72), (r * 0.17, r * 0.13, 0.7)), RB.FO[2], w=0.4, emet=0.9, ombra=0, res=0.25) for dx, dy in ((-0.45, 0.32), (0.12, 0.5), (0.5, 0.22))]
    F.gripau(g, A(46, 0, 34), rot((0, 1, 0), -26), 1.25)
    for i, (x, z, r) in enumerate(((-34, 30, 14), (34, 8, 13))): p = A(x, -0.8, z); g.posa(g.nom('to_'), torn([(0, -0.4), (r, -0.4), (r * 1.03, 0), (0, 0.3)], p, ang=lambda q_, r_, y_: 1 + 0.16 * np.sin(2 * q_ + i) + 0.09 * np.sin(5 * q_)), '#6a4a8a', w=0.7, res=0.7, emet=0.3, ombra=0, pell=taques('#8a5aa0', '#2c2040', 6, 0.28, i, 0.2, (0.6, 1, 2.2)))
    for i in range(18): p = A(R.uniform(-80, 80), R.uniform(16, 120), R.uniform(-70, 20)); g.posa(g.nom('gu_'), esfera(p, R.uniform(0.4, 0.9)), RB.FO[2], w=0, emet=1, ombra=0, res=0.3); g.glow(p, 4, RB.LL, 0.42)
    g.fanal(A(30, 100, 10), '#ff9ae8', 0.4, 60); return g


def metge():
    """El carrer tapiat: les portes, clavades per fora, i una sola persona que encara hi truca."""
    g = escena('inici', 113); R = g.rg; RM = H('metge'); g.pal = {**PAL['inici'], 'paret1': '#4a4740', 'paret2': '#38362f', 'paret3': '#2a2924'}; cel(g, '#6a5a24', '#14141c', '#8a7630', s=61, estrelles=10, terra_=24); g.glow(A(0, 34, -196), 76, RM.LL, 0.30)
    for x, w, h, t, z, c in ((-30, 15, 66, 26, -176, '#2c2a26'), (4, 15, 54, 22, -186, '#35322a'), (34, 15, 72, 28, -178, '#2c2a26')): silueta(g, [(x - w, -20), (x + w, -20), (x + w, h), (x + w * 1.15, h), (x, h + t), (x - w * 1.15, h), (x - w, h)], z, c); finestreta(g, x - 3, h * 0.7, z + 3, 2.6, 4.0, RM.LL, 0.22)
    lloses(g, -140, 64, (11, 18), (9, 13)); fu = lambda m, s, e, a='#4e3a2c', b='#241a18', r=0.6: g.posa(g.nom('fm_'), cares(rugos(m, 0.25, 5, s), 7, 0.5, s, bloc=True), a, w=1.0, res=r, pell=taques(a, b, 6, 0.18, s, 0.15, e))
    # dues cases d'entramat que es fan ombra
    for q in (-1, 1):
        x0 = 66 * q; g.posa(g.nom('pa_'), rugos(caixa((x0 + 14 * q, 74, -50), (38, 86, 6), 0.8), 0.4, 6, 3 + q), '#8a8066', w=0.8, res=1.0, pell=taques('#948a6e', '#4a4438', 9, 0.24, 4 + q, 0.2)); [fu(caixa((x0 + dx * q, 74, -43), (3.0, 86, 2.6), 0.6), 11 + i + q, (1, 3, 1)) for i, dx in enumerate((-22, 6, 28))]; [fu(caixa((x0 + 4 * q, y, -42.4), (30, 3.0, 2.8), 0.6), 17 + i + q, (3, 1, 1)) for i, y in enumerate((64, 112))]; fu(con((x0 - 20 * q, 68, -42), (x0 + 4 * q, 108, -42), 2.4, 2.4), 23 + q, (1, 1, 1)); fu(con((x0 + 8 * q, 108, -42), (x0 + 26 * q, 68, -42), 2.4, 2.4), 25 + q, (1, 1, 1))
        # la porta, amb els taulons clavats per fora
        d = A(x0 - 7 * q, 0, -41); g.posa(g.nom('pt_'), caixa(d + A(0, 27, 0), (12.6, 28, 1.6), 0.4), '#3a2a26', w=0.95, res=0.6, pell=taques('#463430', '#1c1416', 6, 0.2, 4, 0.16, (0.8, 3, 1))); [fu(caixa(d + A(0, y, 3.2), (17.5, 3.2, 1.5), 0.5, rot((0, 0, 1), a_)), 31 + i + q, (3, 1, 1), '#7a5c40', '#38261f') for i, (y, a_) in enumerate(((16, 13 * q), (30, -16 * q), (43, 8 * q)))]; [reblo(g, g.nom('cl_'), d + rot((0, 0, 1), a_) @ A(14 * e, 0, 0) + A(0, y, 4.8), (0, 0, 1), RM.FER, 1.0, 0.6) for y, a_ in ((16, 13 * q), (30, -16 * q), (43, 8 * q)) for e in (-1, 1)]
        finestreta(g, x0 + 17 * q, 88, -43.4, 7.5, 9.5, RM.LL if q < 0 else '#1a1a18', 0.45 if q < 0 else 0.0); fu(caixa((x0 + 17 * q, 77, -41), (10, 1.8, 3.6), 0.5), 41 + q, (3, 1, 1)); fu(caixa((x0 + 10 * q, 134, -34), (42, 4, 15), 0.8, rot((0, 0, 1), -6 * q)), 43 + q, (3, 1, 1), '#3e3a44', '#1c1a22', 0.8)
    # el carretó amb els sacs, el barril i els que s'ho miren des de terra
    c = A(-66, 0, 8); fu(caixa(c + A(0, 16, 0), (24, 2.2, 12), 0.6, rot((0, 0, 1), 6)), 51, (3, 1, 1)); [fu(caixa(c + A(0, 21, 12 * q), (24, 4.0, 1.4), 0.5, rot((0, 0, 1), 6)), 53 + q, (3, 1, 1)) for q in (-1, 1)]; g.posa('ro', aro(c + A(4, 11, 15), 8.6, 11.6, 1.6, rot((1, 0, 0), 90), 0.4), '#4e3a2c', w=1.0, res=0.5, pell=taques('#5a4434', '#241a18', 5, 0.2, 4)); [g.posa(g.nom('rr_'), con(c + A(4, 11, 15), c + A(4, 11, 15) + rot((0, 0, 1), 60 * i) @ A(0, 9, 0), 1.1, 0.9), '#5a4434', w=0.7, res=0.4) for i in range(6)]
    for i, (x, y, r) in enumerate(((-12, 25, 9.5), (6, 27, 10.5), (-2, 37, 8.6))): p = c + A(x, y, 0); g.posa(g.nom('sa_'), rugos(ovoide(p, (r * 1.15, r * 0.8, r * 0.9), rot((0, 0, 1), 9 * (-1) ** i)), 0.6, 4, i), '#7a6c50', w=1.0, res=0.55, pell=drap('#887a5a', '#3c342c', 3 + i, 0.6)); g.posa(g.nom('ll_'), torn([(0, 0), (1.6, 0.4), (3.4, 4.0), (2.6, 4.4), (0, 1.4)], p + A(r * 0.9, r * 0.35, 2), rot((0, 0, 1), -50)), '#7a6c50', w=0.8, res=0.4)
    bota(g, A(72, 13, 2), 13, rot((0, 1, 0), -24), 5, 1.2, '#5c4636', '#2a1e1c'); g.posa('fa0', torn([(0, 0), (5, 0), (5.4, 1.6), (0, 1.8)], (76, 26.4, 2)), '#4a4650', **FERRO); g.posa('fa1', ovoide((76, 33, 2), (4.4, 5.6, 4.4)), RM.FO[2], w=0.7, emet=1, ombra=0, res=0.45, pell=taques(RM.FO[2], RM.FO[1], 3, 0.3, 4)); g.posa('fa2', torn([(0, 11), (2, 10.4), (6.4, 6.2), (6.0, 5.4), (0, 6.4)], (76, 28.6, 2)), '#4a4650', **FERRO); g.glow(A(76, 33, 8), 32, RM.LL, 0.5); g.fanal(A(72, 36, 20), RM.LL, 1.0, 48)
    for i, (x, z, q, k) in enumerate(((-34, 34, 1, 1.0), (44, 38, -1, 1.15), (84, 32, -1, 0.9))):
        p = A(x, 0, z); m = U(ovoide(p + A(0, 4.2 * k, 0), (6.4 * k, 4.0 * k, 4.2 * k)), con(p + A(5.0 * q * k, 4.4 * k, 1), p + A(10.6 * q * k, 2.6 * k, 2), 2.6 * k, 0.7 * k), k=1.4); g.posa(g.nom('ra_'), m, '#4a4248', w=1.0, res=0.35, pell=drap('#564c52', '#1c171c', 5 + i, 0.6)); [g.posa(g.nom('ro_'), ovoide(p + A((4.4 + e) * q * k, 7.6 * k, 1 + 1.6 * e), (1.7 * k, 1.9 * k, 0.6)), RM.ROS, w=0.7, res=0.25) for e in (0, 1)]; g.posa(g.nom('ru_'), esfera(p + A(7.4 * q * k, 4.6 * k, 4.0 * k), 0.75 * k), RM.FO[1], w=0.4, emet=1, ombra=0, res=0.2); g.glow(p + A(7.4 * q * k, 4.6 * k, 5.4), 4, RM.LL, 0.6); g.posa(g.nom('rc_'), tubm(corba([p + A(-5.6 * q * k, 3 * k, 0), p + A(-11 * q * k, 1.4, 2), p + A(-15 * q * k, 2.6, 1), p + A(-19 * q * k, 1.0, 3)], pas=6), np.linspace(0.95, 0.25, 19) * k, 7), RM.ROS, w=0.7)
    # la boira groga, arran de terra
    for i in range(26): x = R.uniform(-90, 90); g.glow(A(x, R.uniform(2, 20), R.uniform(-60, 30)), R.uniform(15, 28), '#c8b040', 0.13)
    g.fanal(A(-60, 90, -14), RM.LL, 0.7, 40); g.fanal(A(0, 60, -90), RM.LL, 0.6, 60); g.fanal(A(-20, 110, 20), '#e8d880', 0.35, 70); return g


HEROIS = dict(timbaler=timbaler, titellaire=titellaire, nigromant=nigromant, botxi=botxi, bruixa=bruixa, metge=metge)
def fes(v): return HEROIS[v]()
NOMS = {'retrat_timbaler': 'timbaler', 'retrat_titellaire': 'titellaire', 'retrat_nigromant': 'nigromant', 'retrat_botxi': 'botxi', 'retrat_bruixa': 'bruixa', 'retrat_metge': 'metge'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
