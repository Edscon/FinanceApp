# Les sales de cada zona, buides: terra i parets. Els detalls que canvien a cada sala són a fig_detalls.py.
from sala import *

PAL = {
    'cripta': dict(terra1='#5d5c69', terra2='#4a4954', terra3='#393843', junt='#17151c', fang='#2b2a31', fred='#6c7690', paret1='#77737f', paret2='#5d5966', paret3='#423f4b', molsa='#66794a', molsa2='#475a3a', mol=0.78, molp=1.12, molc=1.04),
    'panta': dict(terra1='#5e6751', terra2='#4a533f', terra3='#384030', junt='#12170f', fang='#3d3b2a', fred='#55776a', paret1='#6c7562', paret2='#545c4b', paret3='#3c4336', molsa='#5f7538', molsa2='#435a30', mol=0.46, molp=0.98, molc=0.80),
    'brasa': dict(terra1='#5c4b4a', terra2='#473a3b', terra3='#352a2c', junt='#130b0a', fang='#241715', fred='#7a5a50', paret1='#695654', paret2='#4f4141', paret3='#382c2e'),
    'geoda': dict(terra1='#544a6c', terra2='#433a58', terra3='#332c45', junt='#150f20', fang='#241d33', fred='#5a5f8c', paret1='#665a84', paret2='#4f4568', paret3='#38304d'),
    'taller': dict(terra1='#705742', terra2='#594432', terra3='#433225', junt='#1a110a', fang='#1d140d', fred='#7a6650', paret1='#80613f', paret2='#64492f', paret3='#4b3522', mao=('#7d5a4a', '#66473b', '#48322b'), biga=('#5d422c', '#412d1e')),
    'maquina': dict(terra1='#586568', terra2='#465255', terra3='#363f42', junt='#0e1314', fang='#101516', fred='#5c7a74', rovell='#624a3e', paret1='#64716f', paret2='#4e5a59', paret3='#394342', llauto=('#a87f42', '#8a5a3a'), ferro='#4a4f57'),
    'campanar': dict(terra1='#565f7c', terra2='#454d66', terra3='#353b50', junt='#10131f', fang='#232839', fred='#62739f', paret1='#666e8c', paret2='#4f566f', paret3='#393f52'),
    'vetlla': dict(terra1='#3c5447', terra2='#33493f', terra3='#293c36', junt='#0d1613', fang='#2f3f36', fred='#4f7478', paret1='#6b5038', paret2='#523c2a', paret3='#3b2b20', corda='#a08a5a'),
    'mina': dict(terra1='#665748', terra2='#514437', terra3='#3d3229', junt='#15100c', fang='#2b231d', fred='#7c6a58', paret1='#725e4c', paret2='#594a3b', paret3='#40342a'),
    'pou': dict(terra1='#544c68', terra2='#433c54', terra3='#322c40', junt='#0f0c16', fang='#1c1826', fred='#5f5a94', paret1='#6a6280', paret2='#524a66', paret3='#3a344a'),
    'inici': dict(terra1='#565058', terra2='#454048', terra3='#343038', junt='#100d12', fang='#1c191e', fred='#565c78', paret1='#625c68', paret2='#4d4853', paret3='#37333c'),
    'fons': dict(terra1='#3b3e50', terra2='#2f3242', terra3='#232532', junt='#06070c', fang='#10121b', fred='#46558c', paret1='#474b60', paret2='#363a4c', paret3='#262938'),
    'hort': dict(terra1='#75604a', terra2='#5b4837', terra3='#40322a', junt='#17100c', fang='#2c2119', fred='#6d6488', paret1='#857a6e', paret2='#685e55', paret3='#48403c', molsa='#7c7a3c', molsa2='#59602e', mol=0.70, molp=1.10, molc=0.92),
    'pont': dict(terra1='#756d66', terra2='#5d5654', terra3='#454043', junt='#13131a', fang='#393430', fred='#62707f', paret1='#8a817a', paret2='#6c6462', paret3='#4a464c', molsa='#6a7440', molsa2='#475330', mol=0.84, molp=1.08, molc=0.98),
    'preso': dict(terra1='#5a6c70', terra2='#47575d', terra3='#334047', junt='#0c1317', fang='#222d31', fred='#5b86a0', paret1='#728384', paret2='#57676b', paret3='#3b4a50', molsa='#5a7a58', molsa2='#3d5a46', mol=0.72, molp=1.08, molc=0.95),
}

def cripta():
    g = Sala(PAL['cripta'], 3); g.fons(); g.lloses(); g.pedretes(30); g.nucli(); g.dalt(); g.costats(); [g.pilar(x) for x in (13.5, RW - 13.5)]
    return g

def arrel(g, P, r0=1.8, r1=0.4, col='#54432f', w=0.6):
    """Una arrel que repta: P en punts de la maqueta."""
    C = corba(P, pas=8); g.posa(g.nom('w_a'), tubm(C, np.linspace(r0, r1, len(C)) * (1 + 0.10 * np.sin(np.arange(len(C)) * 1.1)), 9), col, w=w, pell=taques(col, mescla(col, '#1a140e', 0.4), 1.6, 0.18, 4, 0.14))

def panta():
    g = Sala(PAL['panta'], 11); R = g.rg; g.fons(); g.roques(31, buit=2.6, falta=0.16, h=(-1.3, 0.1), trenc=0.10); g.pedretes(26)
    aigua = lambda x, y, rx, ry, sd: (g.terra(torn([(0, -1), (rx, -1), (rx * 0.985, 0.35), (0, 0.42)], lloc(x, y), ang=lambda a, r, yy: (1 + 0.10 * np.sin(2 * a + sd) + 0.07 * np.sin(3 * a + 2 * sd)) * np.sqrt(1 / (np.sin(a) ** 2 + (np.cos(a) * rx / ry * K) ** 2))), '#2a3b35', w=0.5, res=0.5, brill=0.12, pell=lambda V, N: hexa('#27372f') + (hexa('#3f584a') - hexa('#27372f')) * st(0.12, 0.5, soroll3(V * (0.05, 1, 0.22), int(sd * 3)))[:, None]), [g.anellterra(x + rx * u, y + ry * w, r, '#7f9c86', 0.30, 20, 330, 0.32, 24) for u, w, r in ((-0.25, -0.2, 2.2), (-0.25, -0.2, 3.9), (0.35, 0.3, 1.8))])
    for x, y, rx, ry, sd in ((31, 58, 17, 10, 1.0), (150, 146, 15, 11, 2.3), (44, 238, 19, 10, 4.1)):
        aigua(x, y, rx, ry, sd)
        for k in range(3): a = R.uniform(0, 6.28); u = R.uniform(0.35, 0.75); P = lloc(x + rx * u * np.sin(a), y + ry * u * np.cos(a)) + A(0, 0.5, 0); r = R.uniform(1.8, 2.9); w0 = R.uniform(0, 360); g.terra(treu(torn([(0, -0.18), (r, -0.18), (r, 0.12), (0, 0.18)], P), caixa(P + rot((0, 1, 0), w0) @ A(0, 0, r), (0.5, 1, r), 0.1, rot((0, 1, 0), w0))), ('#6f9a48', '#5c8440')[k % 2], w=0.45, res=0.18, ta=0.9)
    g.mates(46, lambda R: ((R.uniform(1, 11) if R.random() < 0.5 else RW - R.uniform(1, 11)), R.uniform(8, RH - 4)) if R.random() < 0.7 else (R.uniform(4, RW - 4), R.uniform(2, 8) if R.random() < 0.5 else RH - R.uniform(1, 7)), ('#6d8a3e', '#55732f', '#83a04a'), (3.4, 6.4))
    g.nucli(); g.dalt(); g.costats(); [g.pilar(x) for x in (12.5, RW - 12.5)]
    for x, d, k in ((21, 1, 1.0), (72, -1, 0.62), (106, 1, 0.55), (156, -1, 1.0)):   # arrels que baixen de dalt i s'escampen
        o = x - RW / 2; J = lambda *q: [A(o + (a + R.uniform(-1.2, 1.2)) * d, max(0.35, b + R.uniform(-0.8, 0.8)) if b > 1 else b, c) for a, b, c in q]; arrel(g, J((-13, 25.6, -6), (-6, 25.4, -2), (-2.5, 22.5, 1.5), (-1.0, 16, 1.5), (-2.2, 9, 1.7), (1.5, 2.6, 2.4), (7, 0.6, 7), (15, 0.35, 13)), 2.3 * k, 0.4); arrel(g, J((-1.6, 13, 1.6), (-5, 6, 1.9), (-6, 2.4, 2.6), (-12, 0.6, 5), (-17, 0.35, 12)), 1.3 * k, 0.3)
        if k > 0.8: arrel(g, J((-1.8, 18, 1.5), (2.8, 13, 1.7), (3.4, 6, 1.6), (7.5, 1.6, 2.6), (13, 0.4, 3.2)), 1.0, 0.25); arrel(g, J((-0.6, 5, 2.0), (1.0, 0.6, 7), (-1.0, 0.4, 15), (2, 0.3, 21)), 1.1, 0.25)
    for x in np.r_[R.uniform(4, RW - 4, 13)]:   # penjolls de fulles
        o = x - RW / 2; n = int(R.integers(3, 7)); P = [A(o + 0.7 * np.sin(k * 1.3 + x), 23.0 - k * 1.9, 1.7 + 0.1 * k) for k in range(n + 1)]; g.posa(g.nom('w_t'), tubm(corba(P, pas=5), 0.22, 5), '#40552c', w=0.35); [fulla(g, g.nom('w_f'), [P[k], P[k] + A(1.0 * q, -0.5, 0.6), P[k] + A(2.0 * q, -1.9, 0.8)], 0.85, ('#7f9c48', '#5f7d38')[k % 2], (0, 0.4, 1), nervi=0, w=0.42) for k in range(1, n + 1) for q in (-1, 1)]
    return g

def brasa():
    g = Sala(PAL['brasa'], 21); R = g.rg; p = g.pal; r = 13.4; g.terra(rugos(caixa((0, -3.4, RH / 2 / K), (RW / 2 + 1, 2.0, RH / 2 / K + 14), 0.2), 0.2, 4.0, 3), '#c8481c', w=0, res=1.2, emet=0.0, pell=lambda V, N: (lambda t: hexa('#3a1712') + (hexa('#ff7a2a') - hexa('#3a1712')) * t[:, None])(st(0.02, 0.42, soroll3(np.c_[V[:, 0] / 30, V[:, 2] / 42, 0 * V[:, 0]], 7) + 0.45 * st(46, 6, np.minimum(np.minimum(V[:, 0] + RW / 2, RW / 2 - V[:, 0]), np.minimum(V[:, 2] * K, RH - V[:, 2] * K))))))
    hx = [(r * np.cos(a), r * np.sin(a)) for a in np.radians(np.arange(0, 360, 60))]; dx, dz = r * 1.5, r * 3 ** 0.5
    for i in range(-5, 6):
        for j in range(-1, int((RH + 18) / K / dz) + 2):
            x, z = i * dx, j * dz + (dz / 2 if i % 2 else 0); P = A(*[(x + u * 0.955 + RW / 2 + R.uniform(-0.3, 0.3), (z + w * 0.955) * K) for u, w in hx])
            for q, n in (((-3, 0), (-1, 0)), ((RW + 3, 0), (1, 0)), ((0, -3), (0, -1)), ((0, RH + 16), (0, 1))):
                if len(P) > 2: P = retalla(P, q, n)
            [g.llosa(q, R.uniform(-0.6, 0.5), inc=1.6, gr=2.0) for q in (parteix(P, P.mean(0), (np.cos(j + i), np.sin(j + i * 2)), 1.0, R, 1.6) if len(P) > 4 and R.random() < 0.22 else [P])]
    for i, P in enumerate((((16, 40), (24, 52), (20, 66), (30, 80)), ((160, 96), (150, 110), (156, 128), (146, 140)), ((12, 208), (26, 216), (30, 232)), ((166, 236), (152, 246), (148, 262)))): g.glow(lloc(*np.mean(P, 0)) + A(0, 2, 0), 26, '#ff6a1e', 0.20)
    g.pedretes(34, cols=('#3c3032', '#2a2022')); g.nucli('#160e0e', enrere=9, baixa=3.0); g.dalt_columnes(); g.costats_columnes()
    for x in (15, 163):   # degoteig de lava per la paret
        o = x - RW / 2; g.posa(g.nom('w_l'), U(tub([(o, 25, -1.0), (o + 0.4, 18, 1.2), (o - 0.4, 10, 1.3), (o + 0.3, 2.0, 1.8)], (1.7, 1.3, 1.1, 1.5), k=0.6), ovoide((o + 0.4, 0.4, 3.6), (4.4, 0.8, 3.6)), tub([(o + 2.4, 21, 0.6), (o + 2.2, 14, 1.2), (o + 2.4, 11, 1.4)], (0.7, 0.6, 0.8), k=0.4), k=1.0), '#ff8a2e', w=0.5, emet=0.75, res=0.3, pell=lambda V, N: hexa('#f0641e') + (hexa('#ffd070') - hexa('#f0641e')) * st(0.0, 0.4, soroll3(V * (0.9, 0.35, 0.9), 5))[:, None]); g.fanal(A(o, 8, 7), '#ff6a1e', 1.0, 14); g.glow(A(o, 9, 3), 17, '#ff7a2a', 0.38)
    return g

def geoda():
    g = Sala(PAL['geoda'], 31); R = g.rg; p = g.pal; cx, cy = 74, 128; B = [(0.0, '#8f80b4'), (9, '#544768'), (13, '#74659a'), (24, '#453b5c'), (29, '#5f5380'), (45, '#4a4062'), (49, '#6a5d8c'), (66, '#443b5a'), (71, '#584d76'), (92, '#413856'), (97, '#5f5380'), (124, '#403754'), (130, '#544970'), (168, '#3b334e')]
    def agata(a, b, sd):
        f0 = g.pellterra(a, b, sd)
        def f(V, N):
            c = f0(V, N); x, y = V[:, 0] + RW / 2 - cx, V[:, 2] * K - cy; t = np.arctan2(y, x); d = np.hypot(x / 0.86, y / 1.12) / (1 + 0.13 * np.sin(t * 2 + 1.1) + 0.08 * np.sin(t * 3 + 4) + 0.045 * np.sin(t * 5 + 2)) + 2.2 * soroll3(np.c_[x / 13, y / 13, 0 * x], 5); q = np.zeros((len(V), 3))
            for r, k in B: q = q + (hexa(k) - q) * st(r - 0.7, r + 0.7, d)[:, None]
            return c * 0.46 + q * 0.54
        return f
    g.fons(); g.roques(40, buit=1.0, falta=0.0, h=(-0.4, 0.3), trenc=0.12, pell=agata); g.pedretes(24); g.nucli('#120d1c', baixa=2.4); g.dalt_roca(); g.costats_roca()
    cr = lambda P, d, l, r, i: g.posa(g.nom('w_g'), gemma(P, d, l, r, 6, i), ('#9a82dc', '#7f66c4', '#b9a0f2')[i % 3], w=0.55, brill=0.5, emet=0.12)
    for i in range(58):   # dents de cristall al peu de les parets
        u = R.random(); s_ = 1 if R.random() < 0.5 else -1
        if u < 0.62: y = R.uniform(4, RH - 2); cr(A((RW / 2 + 1.5) * s_, R.uniform(8, 21), (y + 10) / K), (-s_ * R.uniform(0.7, 1.4), R.uniform(0.3, 1.0), R.uniform(-0.5, 0.5)), R.uniform(5, 10.5), R.uniform(1.1, 2.0), i)
        else: x = R.uniform(3, RW - 3); cr(A(x - RW / 2, R.uniform(-1, 1), R.uniform(0, 1.5)), (R.uniform(-0.6, 0.6), 1.0, R.uniform(0.3, 1.0)), R.uniform(4.5, 9.0), R.uniform(1.0, 1.8), i)
    for x, k in ((20, 1.0), (62, 0.8), (116, 0.9), (158, 1.05)): [cr(A(x - RW / 2 + dx * k, 12 + dy * k, 0.6), (dx * 0.16, 0.9 + 0.1 * dy, 0.8), l * k, r * k, j) for j, (dx, dy, l, r) in enumerate(((0, 0, 11, 2.3), (-3.6, -2, 8.0, 1.8), (3.6, -1.6, 8.6, 1.8), (-1.6, -4.4, 6.0, 1.5), (2.0, -4.6, 5.6, 1.4)))]; g.glow(A(x - RW / 2, 14, 6), 17 * k, '#b48cf5', 0.24)
    for x, y in ((9, 90), (RW - 9, 178), (10, 236), (RW - 10, 52)): g.glow(lloc(x, y) + A(0, 6, 0), 20, '#b48cf5', 0.18)
    return g

def taller():
    g = Sala(PAL['taller'], 41); R = g.rg; g.terra(caixa((0, -4.0, RH / 2 / K), (RW / 2 + 1, 1.0, RH / 2 / K + 14), 0.2), g.pal['fang'], w=0, res=1.4); g.posts(); g.nucli('#140d08', enrere=3); g.dalt_fusta(); g.costats_fusta()
    for x, r, n, y in ((24, 6.6, 12, 15.6), (33.5, 3.9, 9, 12.0), (152, 7.0, 13, 14.8), (141.5, 4.0, 9, 17.6)):   # rodes penjades a la paret
        G = rot((0, 0, 1), x); c = A(x - RW / 2, y, 0.6); m = ('#a87f42', '#7d8088')[n % 2]; g.paret(treu(placa(dentat(n, r * 0.80, r), 0.8, c, G, r=0.15), con(c - A(0, 0, 3), c + A(0, 0, 3), r * 0.30, r * 0.30), *[con(c + G @ A(np.sin(a), np.cos(a), -2 / r) * r * 0.56, c + G @ A(np.sin(a), np.cos(a), 2 / r) * r * 0.56, r * 0.15, r * 0.15) for a in np.arange(5) * 2 * np.pi / 5]), m, w=0.62, brill=0.35, res=0.24, pell=taques(m, '#7d4f3a', 2.4, 0.30, n, 0.13)); g.paret(aro(c, r * 0.28, r * 0.42, 1.1, G @ rot((1, 0, 0), 90)), m, w=0.5, brill=0.35, res=0.2)
    return g

def maquina():
    g = Sala(PAL['maquina'], 51); g.terra(caixa((0, -4.6, RH / 2 / K), (RW / 2 + 1, 1.0, RH / 2 / K + 14), 0.2), g.pal['fang'], w=0, res=1.4); g.planxes(); g.nucli('#0b0f10'); g.dalt_metall(); g.costats_metall()
    for x, r, n, y in ((20, 7.6, 14, 11.0), (160, 6.4, 12, 12.5)): G = rot((0, 0, 1), x); c = A(x - RW / 2, y, 3.6); g.paret(treu(placa(dentat(n, r * 0.80, r), 1.0, c, G, r=0.15), con(c - A(0, 0, 3), c + A(0, 0, 3), r * 0.26, r * 0.26)), '#a87f42', w=0.66, brill=0.45, res=0.24, pell=taques('#a87f42', '#5f8a78', 2.6, 0.30, n, 0.13)); g.paret(aro(c, r * 0.24, r * 0.46, 1.5, G @ rot((1, 0, 0), 90)), '#8d8f9a', w=0.5, brill=0.4, res=0.2)
    return g

def campanar():
    g = Sala(PAL['campanar'], 61); g.fons(); g.lloses((26, 30), (26, 34), trenc=0.16, jit=0.9); c = '#c9a45c'; cx, cy = RW / 2, 146
    for r, w in ((62, 0.9), (57.5, 0.45), (20, 0.7)): g.anellterra(cx, cy, r, c, w, a=0.42, n=120)   # l'esfera d'un rellotge, incrustada
    for i in range(60): a = np.radians(i * 6); r0 = 50.5 if i % 5 == 0 else 55; g.raya([lloc(cx + r * np.sin(a), cy - r * np.cos(a)) + A(0, 0.4, 0) for r in np.linspace(r0, 57.2, 5)], 1.5 if i % 5 == 0 else 0.45, marge=2.0, c=c, a=0.42)
    for a, l, w in ((-58, 30, 1.5), (62, 43, 1.1)): t = np.radians(a); g.raya([lloc(cx + r * np.sin(t), cy - r * np.cos(t)) + A(0, 0.4, 0) for r in np.linspace(3, l, 12)], w, marge=2.0, c=c, a=0.40)
    g.pedretes(22); g.nucli('#0a0d16'); g.dalt(); g.costats(); [g.pilar(x) for x in (13.5, RW - 13.5)]
    return g

def vetlla():
    g = Sala(PAL['vetlla'], 71); R = g.rg; p = g.pal; cx, cy = RW / 2, RH / 2
    def pell(V, N):
        x, y = V[:, 0] + RW / 2, V[:, 2] * K; Z = 0 * x; d = np.minimum(np.minimum(x, RW - x), np.minimum(y, RH - y)); n = 0.6 * soroll3(np.c_[x / 26, y / 26, Z], 3) + 0.4 * soroll3(np.c_[x / 9, y / 9, Z], 5); c = hexa(p['terra2']) + (hexa(p['terra1']) - hexa(p['terra2'])) * st(-0.10, 0.10, n)[:, None]; c = c + (hexa(p['terra3']) - c) * (0.8 * st(0.10, 0.40, 0.6 * soroll3(np.c_[x / 17, y / 17, Z + 9], 4) + 0.4 * soroll3(np.c_[x / 5, y / 5, Z], 8)))[:, None]; c = c * (1 - 0.26 * st(20, 0, d))[:, None]; f = np.hypot(x - cx, (y - cy) * 1.15) + 7 * soroll3(np.c_[x / 11, y / 11, Z], 6)
        for r, k, o in ((46, '#5b5138', 0.55), (36, '#54432f', 0.85), (24, '#3d3026', 0.9), (15, '#231b18', 0.9)): c = c + (hexa(k) - c) * (st(r + 1.5, r - 1.5, f) * o)[:, None]
        return c
    g.terra(rugos(rugos(caixa((0, -3.0, RH / 2 / K), (RW / 2 + 1, 3.0, RH / 2 / K + 14), 0.2), 0.5, 9.0, 3), 0.16, 2.6, 5), p['terra1'], w=0, res=0.7, pell=pell)
    def on(R):
        while True:
            x, y = R.uniform(2, RW - 2), R.uniform(4, RH - 3); d = min(x, RW - x, y, RH - y)
            if np.hypot(x - cx, y - cy) > 48 and R.random() < (0.95 if d < 14 else 0.30): return x, y
    g.mates(250, on, ('#557549', '#446342', '#354f3b', '#6a8752'), (3.2, 6.6))
    for i in range(26):   # flors i bolets de nit
        x, y = on(R); P = lloc(x, y); h = R.uniform(2.0, 3.6); g.posa(g.nom('h_'), tubm(corba([P, P + A(0.2, h * 0.6, 0), P + A(0.5, h, 0.2)], pas=4), 0.22, 5), '#4a6d48', w=0.3); [g.posa(g.nom('h_'), ovoide(P + A(0.5 + 0.75 * np.cos(a), h + 0.75 * np.sin(a) * 0.7, 0.2 + 0.4 * np.sin(a)), (0.62, 0.50, 0.42)), ('#c9d8f2', '#e8cf7a', '#c58ad0')[i % 3], w=0.32, res=0.16) for a in np.arange(5) * 2 * np.pi / 5]
    g.pedretes(26, cols=('#6a7378', '#4a5358')); g.nucli('#0c100f'); g.dalt_troncs(); g.costats_troncs(); return g

def mina():
    g = Sala(PAL['mina'], 81); R = g.rg; p = g.pal; g.fons(); g.roques(36, buit=1.5, falta=0.0, h=(-0.9, 0.3), trenc=0.16); g.pedretes(40); via = lambda k: A(118 - 44 * k + 24 * np.sin(k * np.pi * 1.25), -6 + k * (RH + 26)); T = np.linspace(0, 1, 60); C = np.array([via(k) for k in T]); D = np.gradient(C, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; N_ = np.c_[-D[:, 1], D[:, 0]]
    for i, k in enumerate(np.linspace(0.01, 0.99, 25)):
        if i in (6, 15, 16): continue
        j = int(k * 59); a = np.degrees(np.arctan2(D[j, 0], D[j, 1] / K)); q = C[j]; c1 = mescla('#6d5138', '#533c29', R.random()); g.terra(cares(rugos(caixa(lloc(*q) + A(0, 0.4, 0), (R.uniform(10.5, 12), 0.75, 2.1), 0.3, rot((0, 1, 0), a + R.uniform(-4, 4))), 0.10, 1.4, i), 1.6, 0.25, i, bloc=True), c1, w=0.5, ta=0.85, res=0.3, pell=taques(c1, '#3b2a1e', 1.6, 0.2, i, 0.14, (3.0, 0.5, 0.5)))
    for s_ in (-1, 1): P = C + N_ * 7.2 * s_; g.terra(tubm(np.array([lloc(*u) + A(0, 1.7, 0) for u in P]), 0.95, 8), '#7c7f8a', w=0.5, ta=0.95, brill=0.4, pell=taques('#80838e', '#7a5040', 4.0, 0.24, 5, 0.13))
    g.nucli('#120d0a'); g.dalt_roca(); g.costats_roca(); B = ('#6d5138', '#4b3625'); big = lambda c, h, eix, a=0: g.paret(cares(rugos(caixa(c, h, 0.5, rot((0, 0, 1), a)), 0.12, 1.6, int(R.integers(99))), 2.4, 0.2, int(R.integers(99)), bloc=True), B[0], w=0.78, pell=taques(B[0], B[1], 1.8, 0.18, int(R.integers(99)), 0.14, eix))
    for x in (14, RW - 14): o = x - RW / 2; big((o - 8, 11, 2.0), (1.9, 11.4, 1.9), (0.5, 3.2, 0.5), 1.5); big((o + 8, 11, 2.0), (1.9, 11.4, 1.9), (0.5, 3.2, 0.5), -1.5); big((o, 23.4, 2.0), (12.5, 1.9, 2.4), (3.2, 0.5, 0.5)); g.paret(caixa((o, 11, -0.6), (7.4, 11, 0.8), 0.2), '#0d0908', w=0.4, res=0.5)
    for x, y, k in ((48, 14, 1.0), (72, 7, 0.8), (108, 15, 0.9), (130, 8, 1.0)): [g.posa(g.nom('w_g'), gemma(A(x - RW / 2 + dx * k, y + dy * k, 0.4), (dx * 0.25, 0.7 + dy * 0.1, 1.0), l * k, 1.15 * k, 6, j), ('#d678c0', '#b8579f')[j % 2], w=0.5, brill=0.5, emet=0.15) for j, (dx, dy, l) in enumerate(((0, 0, 4.6), (-2.2, -0.8, 3.6), (2.0, -1.2, 3.8), (0.6, -2.6, 3.0)))]; g.glow(A(x - RW / 2, y, 4), 10 * k, '#ff8fe0', 0.26)
    return g

def fons():
    g = Sala(PAL['fons'], 91); R = g.rg; g.fons(); g.lloses((40, 48), (40, 60), trenc=0.34, jit=1.2); c = '#7fa6ff'; L = [(38, 118), (RW - 38, 118), (RW / 2, 196)]
    for x, y in L: g.anellterra(x, y, 15, c, 0.7, a=0.38, n=50); g.anellterra(x, y, 12.6, c, 0.35, a=0.32, n=44)   # els tres llocs dels fanals, units
    for i in range(3): a, b = np.array(L[i], float), np.array(L[(i + 1) % 3], float); d = (b - a) / np.linalg.norm(b - a); [g.raya([lloc(*(a + d * 15.2 + (b - a - d * 30.4) * t + A(-d[1], d[0]) * o)) + A(0, 0.4, 0) for t in np.linspace(0, 1, 24)], 0.55, marge=2.0, c=c, a=0.32) for o in (-1.3, 1.3)]
    g.pedretes(26); g.nucli('#06070d'); g.dalt((20.0,), (24, 40)); g.costats((34, 60))
    for x in (13.5, RW - 13.5): g.pilar(x, 5.6, 2.8)
    for x in (31, 60, 89, 118, 147):   # signes gravats que fan llum
        o = x - RW / 2; q = lambda u, w: A(o + u, 11 + w, 0.75); f = int(x) % 3; [g.raya([q(*t) for t in S_], 0.75, marge=2.5, c='#8fb4ff', a=0.9) for S_ in (([(0, 4.2), (2.8, 0), (0, -4.2), (-2.8, 0), (0, 4.2)], [(-0.2, 0), (0.2, 0)]), ([(2.6 * np.cos(a), 2.6 * np.sin(a) + 0.8) for a in np.linspace(0, 6.2, 16)], [(0, -1.8), (0, -4.6)]), ([(-2.4, 4.2), (2.4, 1.6), (-2.4, -1.0), (2.4, -3.8)],))[f]]; g.glow(A(o, 11, 3), 9, '#8fb4ff', 0.26)
    return g

FA = dict(cripta=cripta, panta=panta, brasa=brasa, geoda=geoda, taller=taller, maquina=maquina, campanar=campanar, vetlla=vetlla, mina=mina, fons=fons)
def fes(v): return FA[v]()
NOMS = {'sala_cripta': 'cripta', 'sala_panta': 'panta', 'sala_brasa': 'brasa', 'sala_geoda': 'geoda', 'sala_taller': 'taller', 'sala_maquina': 'maquina', 'sala_campanar': 'campanar', 'sala_vetlla': 'vetlla', 'sala_mina': 'mina', 'sala_fons': 'fons'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
