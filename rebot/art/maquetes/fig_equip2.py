# Equipament (2): les mans i els peus. Guants: el guantellet obert, les benes d'un lladre, les urpes d'os i la manyopla d'un carboner.
# Botes: unes espardenyes de vetes, les botes d'un follet, uns esclops ferrats i les de set llegües.
from peces import *
from fig_icones import *
from fig_icones11 import llisa

FE1, FE2, FE3 = '#7d7f8e', '#454653', '#b9bccb'


def ma_oberta(sep=(24, 8, -7, -22), llarg=(6.0, 7.2, 6.8, 5.4), ample=1.35):
    """Els ossos d'una mà oberta que es veu pel dors, els dits amunt: per a cada dit, la base i la direcció (en el pla del dibuix)."""
    b = [(-3.6, 1.6), (-1.3, 2.7), (1.2, 2.6), (3.6, 1.4)]
    return [(np.array(p), np.array([-np.sin(np.radians(a)), np.cos(np.radians(a))]), l) for p, a, l in zip(b, sep, llarg)]


def ferro():
    g = fig(U=33, gir=-14, cap=6); T = g.R.T; B = T @ rot((0, 0, 1), -8) @ rot((0, 1, 0), 14); h = lambda x, y, z=0.0: T @ A(0.2, 0, 0) + B @ A(x, y, z)
    p1 = lambda s: taques(FE1, FE2, 2.4, 0.32, s, 0.14)
    # el punyal: una campana que s'obre, amb tres làmines
    g.posa('pu', torn([(0, -14.2), (7.0, -14.2), (6.6, -11.0), (4.9, -7.6), (4.2, -5.2), (0, -5.2)], h(0, 0.6, 0), B), FE1, w=1.7, res=0.15, brill=0.6, pell=p1(3)); g.posa('pv', aro(h(0, -13.2, 0), 6.6, 7.5, 0.7, B, 0.25), OR2, w=1.1, res=0.12, brill=0.7, pell=metall('#d9a648', '#7a521e', 4))
    for i, (y, r) in enumerate(((-4.9, 4.7), (-3.2, 4.9))): g.posa('la%d' % i, torn([(0, -1.0), (r, -1.0), (r + 0.3, 0.2), (r - 0.2, 1.1), (0, 1.1)], h(0, y, 0), B @ rot((1, 0, 0), 5)), FE3 if i else FE1, w=1.2, res=0.13, brill=0.6, pell=p1(5 + i))
    # el dors: una placa amb una cresta i, a sota, el cuir
    g.posa('cu', U(ovoide(h(0, 0.2, -1.0), (5.2, 4.6, 2.2), B), k=0.5), '#5a3520', w=1.2, res=0.14)
    P = llisa([(-5.0, 2.6), (-2.2, 4.4), (1.4, 4.4), (5.0, 2.4), (4.6, -1.8), (2.6, -3.4), (-2.6, -3.4), (-4.6, -1.8)], [0, 3, 5, 6]); g.posa('do', placa(P, 1.5, h(0, -0.2, 1.2), B, r=0.7, bisell=0.9), FE1, w=1.6, res=0.14, brill=0.65, pell=p1(8)); g.raya([h(0, 3.6, 2.9), h(0, -3.0, 2.9)], 0.55, marge=0.9)
    for i, (x, y) in enumerate(((-3.6, 1.8), (3.6, 1.6), (-2.6, -2.2), (2.6, -2.2))): reblo(g, 'rd%d' % i, h(x, y, 2.75), B @ A(0, 0, 1), OR, 0.6, 0.5)
    # els dits, cada un amb tres plaques que es trepitgen
    for i, (b, d, l) in enumerate(ma_oberta()):
        n = np.array([d[1], -d[0]]); R = np.stack([B @ A(n[0], n[1], 0), B @ A(d[0], d[1], 0), B @ A(0, 0, 1)], 1); rr = 1.45 if i in (1, 2) else 1.32
        g.posa('di%d' % i, con(h(*(b + d * 0.4), 0.0), h(*(b + d * l * 0.8), 0.2), rr * 0.8, rr * 0.62), '#5a3520', w=0.9, res=0.12)
        for j, (t, e) in enumerate(((0.16, 1.1), (0.46, 1.0), (0.78, 0.9))):
            c = h(*(b + d * l * t), 1.0 + 0.12 * j); g.posa('pl%d%d' % (i, j), ovoide(c, (rr * e, l * 0.21, rr * e * 0.95), R) if j < 2 else U(ovoide(c, (rr * e, l * 0.19, rr * e * 0.95), R), con(c, h(*(b + d * (l + 1.5)), 0.9), rr * 0.8, 0.3), k=0.6), FE3 if j == 0 else FE1, w=1.1, res=0.12, brill=0.7, pell=taques(FE3, FE1, 1.8, 0.3, i + j) if j == 0 else p1(i * 3 + j))
    # el polze
    for j, (a, b, r0, r1) in enumerate(((( -4.2, -1.6), (-6.6, 0.4), 1.7, 1.55), ((-6.8, 0.6), (-8.0, 3.0), 1.5, 1.3), ((-8.1, 3.2), (-8.7, 5.9), 1.35, 0.25))): g.posa('po%d' % j, con(h(*a, 0.9), h(*b, 1.1), r0, r1), FE3 if j == 1 else FE1, w=1.1, res=0.12, brill=0.7, pell=p1(12 + j))
    return g


def lladre():
    g = fig(U=33, gir=-14, cap=6); T = g.R.T; B = T @ rot((0, 0, 1), 10) @ rot((0, 1, 0), -10); h = lambda x, y, z=0.0: T @ A(0.8, 0, 0) + B @ A(x, y, z); N1, N2, PE_, PE2_ = '#3f3a52', '#1d1a29', '#d49a74', '#8e5a44'
    pt = taques(N1, N2, 1.8, 0.32, 4, 0.16)
    # el canell, embenat
    can = U(con(h(0.2, -13.0, 0), h(0, -3.0, 0), 4.3, 3.7), k=0.5); g.posa('ca', rugos(can, 0.12, 1.4, 4), N1, w=1.6, res=0.15, pell=pt)
    for i in range(6): y = -12.4 + i * 1.75; P = [h(4.35 * np.sin(t), y + 0.75 * np.sin(t * 1.0 + 0.4 * i), 4.35 * np.cos(t)) for t in np.radians(np.linspace(-88, 88, 13))]; g.posa('be%d' % i, graella(np.stack([np.array(P) + B @ A(0, k, 0.3 * np.cos(k)) for k in np.linspace(0.95, -0.95, 5)], 1)), ('#565070', '#494362')[i % 2], w=1.0, pell=taques(('#5e5878', '#4c4664')[i % 2], N2, 1.6, 0.3, 6 + i))
    # la cua de la bena, que se'n va amb el vent
    X = corba([h(3.4, -10.6, 2.4), h(6.6, -10.0, 2.0), h(8.6, -12.2, 1.6), h(11.8, -11.0, 1.0)], pas=8); g.posa('cb', graella(np.stack([X + B @ A(0.2 * k, k, 0) for k in np.linspace(0.95, -0.95, 5)], 1)), '#565070', w=1.1, rev='#565070', pell=taques('#5e5878', N2, 1.6, 0.3, 3))
    # el palmell i els dits: la roba els tapa fins a mig dit
    g.posa('pa', U(ovoide(h(0, -0.2, 0), (4.9, 4.6, 2.6), B), ovoide(h(-3.0, -1.4, 0.4), (2.6, 2.8, 2.2), B), k=1.0), N1, w=1.6, res=0.14, pell=pt)
    for i, (b, d, l) in enumerate(ma_oberta(sep=(20, 7, -6, -30), llarg=(6.2, 7.2, 6.6, 5.2))):
        corbat = 0.0 if i in (1, 2) else 1.2; a, m, z = h(*(b + d * 0.2), 0.6), h(*(b + d * l * 0.52), 0.9), h(*(b + d * l * 0.98), 0.9 + corbat); g.posa('di%d' % i, tub([m - (m - a) * 0.2, (m + z) / 2 + B @ A(0, 0, 0.15), z], [1.2, 1.15, 1.0], 0.2), PE_, w=1.1, res=0.12, pell=taques(PE_, PE2_, 1.8, 0.3, i)); g.posa('dt%d' % i, con(a, m, 1.55, 1.42), N1, w=1.15, res=0.12, pell=pt); g.posa('dv%d' % i, anella(m, 1.4, 0.34, m - a), '#6a6386', w=0.6)
        e = z + (z - m) / np.linalg.norm(z - m) * 0.55; g.posa('un%d' % i, ovoide(e + B @ A(0, -0.1, 0.65), (0.62, 0.72, 0.35), B), '#f0cdb0', w=0.4, res=0.08)
    g.posa('pz', tub([h(-4.4, -1.6, 0.8), h(-6.8, 0.6, 1.2), h(-7.4, 3.4, 1.8)], [1.75, 1.4, 1.1], 0.4), PE_, w=1.2, res=0.12, pell=taques(PE_, PE2_, 1.8, 0.3, 9)); g.posa('pq', con(h(-3.8, -2.2, 0.8), h(-6.3, 0.1, 1.2), 2.0, 1.75), N1, w=1.2, res=0.12, pell=pt)
    # la moneda, entre dos dits, i una altra que volta
    c = h(-0.4, 12.0, 1.4); R = B @ rot((0, 0, 1), 10) @ rot((1, 0, 0), 76); g.posa('mo', torn([(0, -0.55), (3.2, -0.55), (3.5, 0), (3.2, 0.55), (0, 0.55)], c, R), OR, w=1.2, res=0.11, brill=1.0, pell=metall('#ffdc80', OR2, 4)); g.posa('mi', anella(c + R @ A(0, 0.6, 0), 2.3, 0.22, R @ A(0, 1, 0)), OR2, w=0.5)
    g.glow(c, 5.0, '#ffd25a', 0.35)
    for i, (x, y, k) in enumerate(((5.8, 12.6, 0.6), (-6.4, 13.0, 0.45), (7.6, 9.2, 0.4))): g.posa('xs%d' % i, placa(estel(4, 1.7 * k, 0.45 * k), 0.15, h(x, y, 1.5), B, r=0.05), '#fff3c4', w=0.4, emet=1, res=0.07)
    return g


def os_():
    g = fig(U=33, gir=-14, cap=6); T = g.R.T; B = T @ rot((0, 0, 1), -14) @ rot((0, 1, 0), 12); h = lambda x, y, z=0.0: T @ A(-0.8, -0.6, 0) + B @ A(x, y, z); C1, C2, O1, O2 = '#7a4a2c', '#3a2012', '#efe2c4', '#b3986a'
    pc = taques(C1, C2, 2.2, 0.32, 4, 0.16); po = lambda s: taques(O1, O2, 2.0, 0.3, s, 0.14)
    # el puny de pell, lligat amb una corda
    g.posa('pu', rugos(torn([(0, -13.6), (6.2, -13.6), (6.0, -11.6), (4.4, -7.4), (4.2, -4.0), (0, -4.0)], h(0, 0, 0), B), 0.14, 1.6, 4), C1, w=1.6, res=0.15, pell=pc)
    for i in range(16): t = np.radians(-100 + 200 * i / 15); d = B @ A(np.sin(t), 0, np.cos(t)); c = h(0, -12.6, 0) + d * 5.9; fulla(g, 'pl%d' % i, [c, c + d * 1.3 + B @ A(0, 0.9, 0), c + d * 2.4 + B @ A(0, -1.2 - 0.5 * (i % 2), 0)], 1.35, '#a89a8c', np.cross(d, B @ A(0, 1, 0)), w=0.8, pell=taques('#b8aa9a', '#6a5c50', 1.4, 0.3, i))
    for i, y in enumerate((-6.8, -5.4)): L = np.array([h(4.55 * np.sin(t), y + 0.3 * np.cos(2 * t), 4.55 * np.cos(t)) for t in np.linspace(-1.6, 1.6, 26)]); corda(g, 'cd%d' % i, L, 0.62, '#d3bd8c', w=0.7)
    g.posa('dr', rugos(U(ovoide(h(0, -0.4, 0), (5.2, 4.9, 2.9), B), ovoide(h(-3.2, -1.8, 0.4), (2.7, 2.8, 2.3), B), k=1.0), 0.10, 1.6, 6), C1, w=1.6, res=0.14, pell=pc)
    # els ossos lligats al dors de la mà i les urpes, llargues i corbades
    for i, (b, d, l) in enumerate(ma_oberta(sep=(17, 6, -6, -19), llarg=(5.4, 6.4, 6.0, 4.8))):
        g.posa('dt%d' % i, tub([h(*(b + d * 0.1), 0.2), h(*(b + d * l * 0.5), 0.5), h(*(b + d * l * 0.86), 1.2)], [1.6, 1.5, 1.35], 0.2), C1, w=1.2, res=0.12, pell=pc)
        os(g, 'os%d' % i, h(*(b * 0.62 + np.array([0, -2.8])), 2.7), h(*(b + d * 0.4), 2.3), 0.62, O1, w=0.9, cap=1.7, res=0.1)
        n = np.array([d[1], -d[0]]); L = corba([h(*(b + d * l * 0.62), 1.9), h(*(b + d * (l * 0.9 + 1.6)), 3.6), h(*(b + d * (l * 0.9 + 5.2) + n * 0.9), 3.4), h(*(b + d * (l * 0.9 + 7.6) + n * 2.6), 1.6)], pas=9); W = np.interp(np.linspace(0, 1, len(L)), [0, 0.25, 0.7, 1], [1.25, 1.5, 0.85, 0.06]); g.posa('ur%d' % i, tubm(L, W, 12), O1, w=1.25, res=0.12, brill=0.7, pell=po(i + 3)); g.raya([L[k] + B @ A(-0.35 * W[k], 0, W[k]) for k in range(6, len(L) - 7, 4)], 0.45, marge=1.2)
        C = h(*(b + d * l * 0.72), 1.4); corda(g, 'cl%d' % i, np.array([C + (B @ A(n[0], n[1], 0) * np.cos(t) + B @ A(0, 0, 1) * np.sin(t)) * 1.75 + B @ A(d[0], d[1], 0) * 0.12 * t for t in np.linspace(-0.4, 3.5, 18)]), 0.45, '#d3bd8c', w=0.55)
    L = corba([h(-4.6, -1.6, 1.6), h(-7.6, 0.6, 2.4), h(-9.0, 3.8, 2.4), h(-8.4, 6.8, 1.4)], pas=9); g.posa('pz', con(h(-3.8, -2.2, 0.8), h(-6.0, -0.2, 1.6), 2.0, 1.8), C1, w=1.2, res=0.12, pell=pc); g.posa('pt', tubm(L, np.interp(np.linspace(0, 1, len(L)), [0, 0.25, 0.7, 1], [1.2, 1.4, 0.85, 0.06]), 12), O1, w=1.2, res=0.12, brill=0.7, pell=po(9))
    return g


def brasa():
    g = fig(U=33, gir=-14, cap=6); T = g.R.T; B = T @ rot((0, 0, 1), 8) @ rot((0, 1, 0), -8); h = lambda x, y, z=0.0: T @ A(0.6, -0.4, 0) + B @ A(x, y, z); C1, C2 = '#4a3a38', '#1e1617'
    r = np.random.default_rng(4)
    # la manyopla: un sol dit gros i el polze, de cuir recremat
    cos = U(ovoide(h(0.4, 4.0, 0), (5.7, 7.2, 3.6), B), ovoide(h(0, -2.0, 0), (5.2, 5.0, 3.5), B), con(h(-3.4, -2.6, 0.6), h(-7.4, 2.4, 1.0), 2.5, 2.1), k=1.6)
    # les esquerdes enceses, que surten d'un mateix lloc
    F = []
    for i, a in enumerate((78, 118, 40, 160, 12, 230, 300)):
        t = np.radians(a); p = np.array([0.6, 1.4]); L = [p]
        for j in range(4): t += r.uniform(-0.5, 0.5); p = p + np.array([np.cos(t), np.sin(t)]) * r.uniform(1.6, 2.5); L.append(p)
        F.append(np.array(L))
    seg = np.array([(a, b) for L in F for a, b in zip(L, L[1:])])
    def dist(V):
        x = (V - h(0, 0, 0)) @ B; p = x[:, None, :2]; a, b = seg[None, :, 0], seg[None, :, 1]; u = np.clip(((p - a) * (b - a)).sum(2) / ((b - a) ** 2).sum(2), 0, 1); return np.linalg.norm(p - a - (b - a) * u[..., None], axis=2).min(1) + 0.25 * np.abs(soroll3(V * 0.9, 3)) + 9 * (x[:, 2] < 0)
    base_ = taques(C1, C2, 2.2, 0.34, 4, 0.16)
    def pell(V, N): d = dist(V); o = base_(V, N); o = o + (hexa('#c2371a') - o) * st(1.15, 0.5, d)[:, None]; o = o + (hexa('#ff8a2a') - o) * st(0.62, 0.3, d)[:, None]; return o + (hexa('#fff0b4') - o) * st(0.3, 0.1, d)[:, None]
    g.posa('ma', rugos(cos, 0.10, 1.4, 5), C1, w=1.8, res=0.14, brill=0.15, pell=pell, emet=0.42)
    # el puny, girat, amb el pespunt i un anell de ferro per penjar-la
    g.posa('pu', torn([(0, -13.4), (6.6, -13.4), (7.0, -12.2), (6.4, -8.6), (6.0, -6.4), (5.4, -5.8), (0, -5.8)], h(0, 0, 0), B), '#7c4a2e', w=1.7, res=0.15, pell=taques('#8a5434', '#40220f', 2.4, 0.32, 6, 0.15))
    for i in range(11): t = np.radians(-80 + 16 * i); d = A(np.sin(t), 0, np.cos(t)); g.raya([h(0, -11.7, 0) + B @ d * 7.0, h(0, -10.5, 0) + B @ d * 6.9], 0.55, marge=0.9); g.raya([h(0, -7.6, 0) + B @ d * 6.35, h(0, -6.6, 0) + B @ d * 6.2], 0.5, marge=0.9)
    g.posa('an', anella(h(6.6, -14.0, 2.4), 1.5, 0.45, B @ A(0.6, 0, 1)), FE1, w=0.9, brill=0.8)
    # guspires i un fil de fum
    for i, (x, y, k) in enumerate(((-3.6, 12.6, 0.62), (3.4, 13.4, 0.8), (7.6, 9.6, 0.5), (-8.8, 8.4, 0.5), (8.6, 3.8, 0.42))): g.posa('gu%d' % i, ovoide(h(x, y, 1), (0.8 * k, 1.35 * k, 0.8 * k), B @ rot((0, 0, 1), -18 + 14 * i)), '#ffb347', w=0.6, emet=1, res=0.07); g.glow(h(x, y, 1), 2.0 * k, '#ff8a2a', 0.5)
    g.glow(h(0.6, 2.2, 4), 9.5, '#ff6a20', 0.36)
    return g


def peu(k, L=6.4, a=2.7):
    """La planta d'una sabata en el pla XZ de B: talo a l'esquerra i punta a la dreta."""
    t = np.linspace(0, 2 * np.pi, 41)[:-1]; x = L * np.cos(t); z = (a + 0.55 * np.cos(t) - 0.45 * np.cos(2 * t)) * np.sin(t) * 0.92; return [(u * k, v * k) for u, v in zip(x, z)]


def espardenyes():
    g = fig(U=33, gir=-14, cap=14); T = g.R.T; L1, L2, CO, CO2 = '#e9e0cc', '#a99a82', '#c9a465', '#7d5c2e'
    for i, (o, an, k) in enumerate(((A(-3.6, 0.4, -6.0), 12, 1.0), (A(1.2, -7.6, 5.0), 18, 1.08))):
        B = rot((1, 0, 0), 26) @ rot((0, 1, 0), an); c = T @ o; h = lambda x, y, z=0.0: c + T @ (B @ A(x, y, z) * k); R = T @ B; X = R @ rot((1, 0, 0), 90)
        # la sola d'espart: tres voltes de corda
        for j in range(3): P = np.array([h(x * (1.10 - 0.02 * j), -1.9 + 0.95 * j, z * 1.12) for x, z in peu(1.0, 7.2, 3.0)]); P = np.vstack([P, P[:2]]); corda(g, 'so%d%d' % (i, j), P, 0.66 * k, CO, w=0.8, pell=taques(CO, CO2, 1.4, 0.3, 3 + j))
        # la lona: la puntera i el taló, amb la boca oberta
        up = treu(U(ovoide(h(3.0, 0.8, 0), (4.6 * k, 3.0 * k, 3.3 * k), R), ovoide(h(-5.0, 1.4, 0), (2.8 * k, 3.6 * k, 3.1 * k), R), ovoide(h(-1.6, 0.4, 0), (5.6 * k, 2.7 * k, 3.4 * k), R), k=0.8), ovoide(h(-2.2, 5.2, 0), (4.4 * k, 5.4 * k, 2.15 * k), R), k=0.25); up = comu(up, pla(h(0, -1.0, 0), R @ A(0, -1, 0)), 0.1)
        g.posa('lo%d' % i, up, L1, w=1.6, res=0.14, pell=taques(L1, L2, 2.6, 0.32, 4 + i, 0.14), rev='#5a4c3c'); g.posa('in%d' % i, ovoide(h(-2.0, 0.6, 0), (4.4 * k, 0.8 * k, 2.2 * k), R), '#4a3a2c', w=0.4, res=0.13, pla=1)
        # les vetes negres, que s'enlairen i es creuen com si encara hi hagués la cama
        for j, s in enumerate((0.9, -0.9)): P = np.array([h(-3.2 + 2.7 * np.cos(q_ * 6.0 * (1 if j == 0 else -1) + s), 2.6 + (9.8 if i == 0 else 10.4) * q_, 2.9 * np.sin(q_ * 6.0 * (1 if j == 0 else -1) + s)) for q_ in np.linspace(0, 1, 34)]); g.posa('ve%d%d' % (i, j), graella(np.stack([P + R @ A(0, v, 0) for v in np.linspace(0.62, -0.62, 4)], 1)), '#2e2a38', w=0.95, rev='#2e2a38', pell=taques('#3c374a', '#1a1722', 1.6, 0.3, j))
        # el llaç de dalt
        n = h(-1.0, 12.4 if i == 0 else 13.0, 2.4)
        for s in (-1, 1): Q = corba([n, n + R @ A(2.4 * s, 1.5, 0.4), n + R @ A(3.4 * s, -0.2, 0.6), n + R @ A(0.4 * s, -0.2, 0.3)], pas=7); g.posa('ll%d%d' % (i, s), tubm(Q, 0.5, 8), '#2e2a38', w=0.9); Q = corba([n, n + R @ A(1.0 * s, -1.8, 0.8), n + R @ A(1.8 * s, -4.0, 0.8)], pas=6); g.posa('lc%d%d' % (i, s), tubm(Q, 0.45, 8), '#2e2a38', w=0.8)
        g.posa('ln%d' % i, esfera(n, 0.85), '#3c374a', w=0.8, res=0.1)
    return g


def follet():
    g = fig(U=33, gir=-14, cap=14); T = g.R.T; V1, V2, OR_ = '#4f8a4a', '#224626', '#e8b850'
    for i, (o, an, k) in enumerate(((A(-3.2, 1.0, -5.6), -6, 0.98), (A(0.6, -2.0, 4.0), 4, 1.06))):
        R = T @ rot((0, 1, 0), an); c = T @ o; h = lambda x, y, z=0.0: c + R @ (A(x, y, z) * k); pl = taques(('#4a8246', '#579650')[i], V2, 2.2, 0.32, 4 + i, 0.16)
        cos = U(con(h(-3.4, 5.6, 0), h(-3.4, -3.4, 0), 3.5 * k, 3.1 * k), con(h(-3.4, -5.4, 0), h(3.0, -6.2, 0), 3.2 * k, 2.7 * k), tub([h(3.0, -6.2, 0), h(7.4, -6.4, 0), h(10.6, -4.2, 0), h(11.4, -0.8, 0), h(9.6, 1.0, 0)], [2.6 * k, 1.9 * k, 1.25 * k, 0.85 * k, 0.45 * k], 0.8), k=1.4); cos = comu(cos, pla(h(0, -8.4, 0), R @ A(0, -1, 0)), 0.2)
        g.posa('bo%d' % i, rugos(cos, 0.10, 2.0, 4), V1, w=1.7, res=0.15, pell=pl); g.posa('so%d' % i, placa([(x, z) for x, z in peu(k, 6.4, 2.9)], 0.75 * k, h(0.6, -8.5, 0), R @ rot((1, 0, 0), 90), r=0.2), '#4a2e1c', w=1.2, res=0.13)
        # la vora, en puntes, girada enfora
        n = 10
        G = np.array([[h(-3.4 + r_ * np.sin(t), y_, r_ * np.cos(t)) for r_, y_ in ((3.3, 6.6), (3.9, 7.0), (4.5, 6.2), (4.7 + 0.35 * abs(np.cos(n / 2 * t)), 5.0 - 2.6 * abs(np.cos(n / 2 * t)) ** 1.5))] for t in np.linspace(0, 2 * np.pi, 81)]); g.posa('vo%d' % i, graella(G), '#a33a34', w=1.3, rev='#6a1f20', pell=taques('#b5443a', '#6a1f20', 1.8, 0.3, 5)); g.posa('fo%d' % i, ovoide(h(-3.4, 6.6, 0), (3.2 * k, 0.5, 3.2 * k), R), '#120d0c', w=0.4, res=0.12, pla=1)
        # el cascavell de la punta i els ribets
        b = h(9.0, 2.2, 0); g.posa('ca%d' % i, esfera(b, 1.55 * k), OR_, w=1.2, res=0.1, brill=1.0, pell=metall('#ffd97a', '#95601c', 4)); g.raya([b + T @ A(1.0 * np.cos(t) * k, -0.55 + 0.35 * np.sin(t), 1.5 * k) for t in np.linspace(np.pi, 2 * np.pi, 7)], 0.6, marge=1.0); g.glow(b, 3.0, '#ffd25a', 0.22)
        for j, y in enumerate((-1.2, 1.4)): g.raya([h(-3.4 + 3.35 * np.sin(t), y, 3.35 * np.cos(t)) for t in np.linspace(-0.7, 1.5, 8)], 0.5, marge=1.0)
        L = corba([h(-0.6, -3.2, 2.0), h(1.8, -3.9, 1.9), h(3.6, -4.8, 1.4)], pas=6); g.raya(L, 0.55, marge=1.4); g.raya([toca(cos, h(x, y, 30), R @ A(0, 0, -1))[0] for x, y in ((-5.6, -2.2), (-4.0, -3.0), (-2.4, -2.6))], 0.55, marge=1.0)
        g.posa('pe%d' % i, placa([(-1.4, -1.2), (1.3, -1.4), (1.5, 1.1), (-1.2, 1.3)], 0.35, h(4.4, -5.9, 2.35), R @ rot((0, 1, 0), 14) @ rot((1, 0, 0), -16), r=0.2), '#c98a3e', w=0.9, res=0.1, pell=taques('#d79a4a', '#8a5a22', 1.2, 0.3, 3))
    return g


def esclops():
    g = fig(U=33, gir=-14, cap=14); T = g.R.T; F1, F2 = '#b97f45', '#6a3f1c'; veta = taques('#c78c50', F2, 1.7, 0.24, 5, 0.12, (0.5, 3.0, 1.6))
    for i, (o, an, k) in enumerate(((A(-2.6, 3.0, -6.4), 10, 1.12), (A(1.0, -5.0, 5.0), 17, 1.2))):
        R = T @ rot((1, 0, 0), 28) @ rot((0, 1, 0), an); c = T @ o; h = lambda x, y, z=0.0: c + R @ (A(x, y, z) * k)
        cos = U(ovoide(h(3.6, 0.0, 0), (5.2 * k, 3.5 * k, 3.9 * k), R), ovoide(h(-4.4, 0.9, 0), (4.9 * k, 4.3 * k, 4.1 * k), R), con(h(6.0, 0.6, 0), h(10.2, 3.6, 0), 2.6 * k, 0.55 * k), k=2.2); cos = treu(cos, ovoide(h(-4.0, 6.4, 0), (3.9 * k, 6.6 * k, 2.75 * k), R), k=0.3); cos = comu(cos, pla(h(-4.0, 3.9, 0), R @ A(-0.12, 1, 0)), 0.3)
        cos = comu(cos, pla(h(0, -2.6, 0), R @ A(0, -1, 0)), 0.3); g.posa('es%d' % i, rugos(cos, 0.10, 2.2, 4 + i), F1, w=1.8, res=0.15, brill=0.35, pell=veta); g.posa('in%d' % i, ovoide(h(-4.0, 1.0, 0), (3.6 * k, 0.8, 2.6 * k), R), '#2a160c', w=0.4, res=0.13, pla=1)
        # dos talons ferrats, amb claus
        for j, x in enumerate((-6.0, 3.4)): g.posa('ta%d%d' % (i, j), caixa(h(x, -3.9, 0), (1.9 * k, 1.5 * k, 3.0 * k), 0.3, R), F2, w=1.3, res=0.13, pell=fusta(6 + j)); g.posa('fe%d%d' % (i, j), caixa(h(x, -5.3, 0), (2.1 * k, 0.5 * k, 3.2 * k), 0.2, R), FE1, w=1.0, res=0.12, brill=0.7)
        # el cèrcol de ferro de la punta i la palla que surt de dins
        P = np.array([toca(cos, h(4.6, 0.4, 0) + R @ A(0, 20 * np.cos(t), 20 * np.sin(t)), R @ A(0, -np.cos(t), -np.sin(t)))[0] for t in np.linspace(-1.75, 1.75, 23)]); g.posa('ce%d' % i, graella(np.stack([P + R @ A(v, 0, 0) + (P - h(4.6, 0.4, 0)) * 0.05 for v in np.linspace(1.05, -1.05, 4)], 1)), FE1, w=1.2, rev=FE1, brill=0.7, pell=taques(FE3, FE2, 1.8, 0.3, 4))
        for j, t in enumerate((-0.9, 0.0, 0.9, 1.5)): p = P[int((t + 1.75) / 3.5 * 22)]; d = p - h(4.6, 0.4, 0); reblo(g, 'rb%d%d' % (i, j), p + d * 0.06, d, OR, 0.6 * k, 0.5)
        for j in range(9): a = -6.8 + j * 0.72; g.posa('pa%d%d' % (i, j), con(h(a, 1.4, 1.2 * (-1) ** j), h(a + 1.6 * np.sin(j * 1.7) - 0.6, 5.0 + 0.9 * np.sin(j * 2.1), 2.4 * (-1) ** j), 0.4, 0.26), '#ecca72', w=0.6, res=0.09, pell=taques('#ecca72', '#b08a3a', 1.0, 0.3, j))
        for L in ([(-7.6, 0.6), (-6.0, 0.0), (-3.6, 0.2)], [(-0.6, -0.8), (1.0, -1.2), (2.2, -0.8)], [(6.4, 1.6), (7.6, 2.0), (8.8, 2.9)]): g.raya([toca(cos, h(x, y, 30), R @ A(0, 0, -1))[0] for x, y in L], 0.5, marge=1.0)
    return g


def llegues():
    g = fig(U=33, gir=-14, cap=8); T = g.R.T; C1, C2 = '#5c3a5e', '#2b1830'
    for i, (o, an, k) in enumerate(((A(-4.2, 1.2, -5.4), -4, 0.98), (A(-0.4, -1.4, 3.6), 6, 1.06))):
        R = T @ rot((0, 1, 0), an); c = T @ o; h = lambda x, y, z=0.0: c + R @ (A(x, y, z) * k); pl = taques(('#5a385c', '#6a456c')[i], C2, 2.6, 0.32, 4 + i, 0.16)
        cos = U(con(h(-1.8, 8.0, 0), h(-2.2, -4.0, 0), 4.3 * k, 3.2 * k), con(h(-2.0, -7.4, 0), h(5.0, -8.2, 0), 3.2 * k, 2.6 * k), ovoide(h(6.0, -8.2, 0), (3.2 * k, 2.4 * k, 2.7 * k), R), k=1.8); cos = comu(cos, pla(h(0, -10.2, 0), R @ A(0, -1, 0)), 0.2)
        g.posa('bo%d' % i, cos, C1, w=1.8, res=0.15, brill=0.4, pell=pl); g.posa('so%d' % i, placa([(x + 1.6 * k, z) for x, z in peu(k, 7.4, 3.0)], 0.7 * k, h(0, -10.6, 0), R @ rot((1, 0, 0), 90), r=0.2), '#2c1a14', w=1.2, res=0.13); g.posa('tl%d' % i, caixa(h(-3.0, -12.0, 0), (2.2 * k, 1.0 * k, 2.5 * k), 0.25, R), '#2c1a14', w=1.2, res=0.13)
        # el gir de dalt, ample, i les corretges amb sivella
        G = np.array([[h(-1.8 + r_ * np.sin(t), y_ + 0.5 * np.sin(2 * t + 1), r_ * np.cos(t)) for r_, y_ in ((4.1, 9.0), (5.0, 9.8), (5.9, 8.8), (6.3, 6.2), (6.5, 3.6))] for t in np.linspace(0, 2 * np.pi, 61)]); g.posa('gi%d' % i, graella(G), '#c9a26a', w=1.5, rev='#7a5530', pell=taques('#d4ae76', '#8a6236', 2.4, 0.32, 6, 0.14)); g.posa('fo%d' % i, ovoide(h(-1.8, 9.0, 0), (4.0 * k, 0.5, 4.0 * k), R), '#140d12', w=0.4, res=0.12, pla=1)
        for j, y in enumerate((-1.0, -5.4)):
            rr = (3.75, 3.6)[j]; P = np.array([h(-2.0 + (0 if j == 0 else 0.4) + rr * np.sin(t), y - 0.5 * np.sin(t), rr * np.cos(t)) for t in np.linspace(-1.7, 1.7, 19)]); g.posa('ct%d%d' % (i, j), graella(np.stack([P + R @ A(0, v, 0) for v in np.linspace(0.85, -0.85, 4)], 1)), '#8a5a30', w=1.0, rev='#8a5a30', pell=taques('#9a673a', '#4a2c14', 1.8, 0.3, 3)); q_ = h(-1.4, y - 0.1, rr + 0.5); g.posa('sv%d%d' % (i, j), caixa(q_, (1.25, 1.25, 0.35), 0.2, R), OR, w=0.9, res=0.1, brill=0.6, pell=metall('#ffd97a', OR2, 4)); g.posa('sw%d%d' % (i, j), caixa(q_ + R @ A(0, 0, 0.3), (0.6, 0.6, 0.2), 0.1, R), '#3a2110', w=0.3, res=0.08)
        g.raya([toca(cos, h(x, y, 30), R @ A(0, 0, -1))[0] for x, y in ((3.4, -7.0), (4.4, -8.4), (4.4, -9.6))], 0.6, marge=1.0); g.raya([toca(cos, h(x, y, 30), R @ A(0, 0, -1))[0] for x, y in ((0.0, -6.8), (1.4, -6.4), (2.4, -5.8))], 0.6, marge=1.0)
        # l'ala del taló, blanca
        if i:
            for j, (a, l) in enumerate(((158, 9.6), (174, 8.4), (190, 6.8), (206, 5.2))):
                t = np.radians(a); p = h(-4.4, -5.2 + 0.6 * j - 1.2, 2.6 - 0.1 * j); d = R @ A(np.cos(t), np.sin(t) + 0.35, 0); d = d / np.linalg.norm(d); fulla(g, 'al%d' % j, [p, p + d * l * 0.5 + R @ A(0, 0.7, 0.3), p + d * l + R @ A(0, 1.4, 0)], 1.75, '#f1ead8', np.cross(d, R @ A(0, 0, 1)), w=1.05, pell=taques('#f6f0e0', '#b8ab94', 1.8, 0.3, j), forma=((0, 0.35), (0.15, 0.7), (0.5, 1.0), (0.8, 0.8), (1, 0.12)))
            g.posa('ab', ovoide(h(-4.2, -6.2, 3.0), (1.5, 1.5, 0.8), R), OR, w=0.9, res=0.1, brill=0.8, pell=metall('#ffd97a', OR2, 4))
    # les ratlles del vent
    for L in ([(-13.6, -9.4), (-11.0, -9.0), (-8.6, -9.4)], [(-14.4, -12.0), (-11.8, -11.8), (-9.6, -12.2)]): g.posa('ve%d' % int(-L[0][1]), tubm(corba([T @ A(x, y, 2) for x, y in L], pas=7), np.interp(np.linspace(0, 1, 15), [0, 0.6, 1], [0.05, 0.42, 0.05]), 8), '#f1ead8', w=0.7, emet=0.6)
    return g


NOMS = {'ic_eq_ferro': 'ferro', 'ic_eq_lladre': 'lladre', 'ic_eq_os': 'os_', 'ic_eq_brasa': 'brasa', 'ic_eq_espardenyes': 'espardenyes', 'ic_eq_follet': 'follet', 'ic_eq_esclops': 'esclops', 'ic_eq_llegues': 'llegues'}
def fes(v): return globals()[v]()
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
