# El Far Apagat, l'últim mapa de l'Eixam: el capdamunt rodó d'una torre, amb una rosa dels vents a terra i quatre llocs per als fanals; el mar de sota; la
# gran lent del mig, morta i encesa; l'apagador que cau; i la mà que surt de la fosca. La plataforma i el mar es miren com els terres (45°, sense
# perspectiva); la resta, com les coses del camp.
from fig_panta import *
from fig_eixam import Camp, sp, torca, dispers
from sala import Sala, mescla, encongeix, parteix, PLA
from sala import K as KS

RF, W0, H0, Y0 = 158.0, 372.0, 452.0, 186.0   # radi del terra; amplada, alçada i lloc del centre al full
lloc = lambda x, y, h=0.0: A(x, h, y / KS + h)

class Far(Sala):
    """La plataforma: el (0, 0) és el mig, i el terra es veu tal com és al joc."""
    def __init__(s, pal, llav=1, px=6):
        Figura.__init__(s, gir=0, cap=45, D=1e7, px=px, U=W0, alt=H0, y0=Y0, llum=(0.20, 0.80, 0.66), fi=0.5); s.L = s.R @ s.L; s.pal, s.llav, s.rg, s.n, s.calma = pal, llav, np.random.default_rng(llav), 0, 0.0

    def linies(s, ib, zb, N, M):
        """Les juntes del terra es trenquen i s'afinen, més cap al mig: s'hi ha de veure bé tot el que hi passa."""
        out = []
        for q in Figura.linies(s, ib, zb, N, M):
            if 'f' not in q or not s.P[q['f'] - 1]['nom'].startswith('t_') or len(q['P']) < 4: out.append(q); continue
            P = q['P']; x, y = P[:, 0] / s.px - W0 / 2, P[:, 1] / s.px - Y0; d = RF - np.hypot(x, y); Z = 0 * x; n = 0.6 * soroll3(np.c_[x / 21, y / 21, Z], s.llav + 4) + 0.4 * soroll3(np.c_[x / 7, y / 7, Z], s.llav + 5)
            v = n + 0.62 - 0.50 * st(4, 50, d); g = q['g'] * (0.45 + 0.55 * st(0, 0.5, v)); ok = np.r_[False, v > 0, False]; i0 = np.nonzero(ok[1:] & ~ok[:-1])[0]; i1 = np.nonzero(~ok[1:] & ok[:-1])[0]
            for a, b in zip(i0, i1):
                if b - a >= 6: out.append({**q, 'P': P[a:b], 'g': g[a:b], 'v': bool(q['v']) and a == 0 and b == len(P)})
        return out

    def pellroca(s, a, b, sd, mol=0.30):
        """Dos tons a grans pinzellades, salnitre i algues seques cap a la vora."""
        p = s.pal; f0 = taques(a, b, 7.0, 0.16, sd, 0.18); mo, sal = hexa(p['molsa2']), hexa(p['sal'])
        def f(V, N):
            c = f0(V, N); x, y = V[:, 0], (V[:, 2] - V[:, 1]) * KS; d = RF - np.hypot(x, y); n = soroll3(np.c_[x / 30, y / 30, 0 * x], s.llav + 8); c = c * (1 + 0.13 * n + 0.05 * st(10, 90, d) - 0.14 * st(14, 0, d))[:, None]
            k = st(mol - 0.06, mol + 0.10, 0.55 * st(40, 0, d) + 0.55 * soroll3(V * (0.07, 0.07, 0.05), s.llav + 2) + 0.16 * soroll3(V * 0.36, s.llav + 3) - 0.16)[:, None]; c = c + (mo - c) * k * 0.62
            k = st(0.30, 0.46, soroll3(V * (0.05, 0.05, 0.036), s.llav + 12) + 0.25 * soroll3(V * 0.3, s.llav + 13))[:, None]; return c + (sal - c) * k * 0.30
        return f

    def pla(s, P, h=0.0, col=None, gr=1.5, inc=0.9, rug=0.12, mol=0.30, **o):
        """Una llosa. P: polígon convex en coordenades del joc."""
        P = np.asarray(P, float)
        if len(P) < 3: return
        c = P.mean(0); R = s.rg; T = rot((1, 0, 0), R.uniform(-inc, inc)) @ rot((0, 0, 1), R.uniform(-inc, inc)) @ PLA; V = np.c_[P[:, 0] - c[0], -(P[:, 1] - c[1]) / KS]
        if ((V[:, 0] * np.roll(V[:, 1], -1)) - (np.roll(V[:, 0], -1) * V[:, 1])).sum() < 0: V = V[::-1]
        a, b = col or s.tons(); sd = int(R.integers(1, 999)); s.terra(rugos(placa(V, gr, lloc(c[0], c[1]) + A(0, h - gr, 0), T, r=0.55), rug, 2.6, sd), a, res=0.42, pell=s.pellroca(a, b, sd, mol), **o)

PAL_FAR = dict(terra1='#63697a', terra2='#4f5566', terra3='#383d4d', junt='#0c0e16', fang='#2b2f3c', fred='#4a6a8a', molsa='#4d5f5a', molsa2='#3f5150', sal='#8f98a6', paret1='#5d6272', paret2='#474c5b', paret3='#2f3341', llauto='#a8834a', llauto2='#6a4c2c', blanc='#9a9aa2', blanc2='#7a7b86')

def sector(r0, r1, a0, a1, g=0.5):
    """Un tros d'anell com a polígon convex: el cantó de dins, recte."""
    d0, d1 = g / r0, g / r1; L = np.linspace(a0 + d1, a1 - d1, 4); return np.array([(np.cos(a0 + d0) * (r0 + g), np.sin(a0 + d0) * (r0 + g))] + [(np.cos(a) * (r1 - g), np.sin(a) * (r1 - g)) for a in L] + [(np.cos(a1 - d0) * (r0 + g), np.sin(a1 - d0) * (r0 + g))])

def terra():
    """El capdamunt de la torre. Hi havia una barana de ferro; el mar i el temps n'han deixat quatre trossos."""
    g = Far(PAL_FAR, 23); R = g.rg; p = g.pal; t = np.linspace(0, 2 * np.pi, 97)[:-1]
    g.terra(placa(np.c_[np.cos(t) * (RF + 3), np.sin(t) * (RF + 3) / KS], 2.0, (0, -4.2, 0), PLA, r=0.3), p['fang'], w=0, res=0.9)
    # Anells de lloses a trencajunt
    for i, (r0, r1, n) in enumerate(((15, 38, 9), (38, 63, 14), (63, 87, 20), (87, 112, 26), (112, 136, 32), (136, 158, 38))):
        a = np.linspace(0, 2 * np.pi, n + 1) + 0.37 * i; a[1:-1] += R.uniform(-0.18, 0.18, n - 1) * 2 * np.pi / n
        for j in range(n):
            P = sector(r0, r1, a[j], a[j + 1], 0.55); L = [P]
            if R.random() < 0.20 and i > 0: c = P.mean(0) + R.uniform(-3, 3, 2); q = R.uniform(0, np.pi); L = parteix(P, c, (np.cos(q), np.sin(q)), 0.8, R)
            if i == 5 and R.random() < 0.10: L = L[1:]
            [g.pla(q, R.uniform(-0.4, 0.3)) for q in L if len(q) > 2]
    # La rosa dels vents: cada punta té mitja cara clara i mitja de fosca
    for k in range(8):
        a = k * np.pi / 4; big = k % 2 == 0; l, w = (80.0, 15.0) if big else (54.0, 11.0); d, e = A(np.cos(a), np.sin(a)), A(-np.sin(a), np.cos(a)); base_ = 23.0 if big else 27.0
        for q, col in ((1, (p['blanc'], p['blanc2'])), (-1, (p['terra3'], '#2b2f3d'))):
            P = np.array([d * 14.0, d * base_ + e * w * q, d * l]); g.pla(encongeix(P, 0.3), 1.35 if big else 0.95, col, inc=0.15, rug=0.07, mol=0.55)
    for r_, w_ in ((88.0, 1.5), (152.5, 1.2)):   # dos cèrcols de llautó encastats
        T_ = np.linspace(0, 2 * np.pi, 241); g.terra(tubm(np.array([lloc(np.cos(a) * r_, np.sin(a) * r_, 0.25) for a in T_]), w_, 7), p['llauto'], w=0.5, res=0.34, brill=0.35, pell=taques(p['llauto'], p['llauto2'], 5.0, 0.2, 4, 0.16))
    for k in range(4):   # on van clavats els fanals: una placa rodona de llautó
        a = np.pi / 4 + k * np.pi / 2; c = A(np.cos(a), np.sin(a)) * 98; q = np.linspace(0, 2 * np.pi, 33)[:-1]; g.pla(c + np.c_[np.cos(q), np.sin(q)] * 14.5, 1.5, (p['paret1'], p['paret3']), inc=0.1, rug=0.06, mol=0.6)
        g.terra(tubm(np.array([lloc(c[0] + np.cos(b) * 12, c[1] + np.sin(b) * 12, 1.65) for b in np.linspace(0, 2 * np.pi, 41)]), 0.9, 7), p['llauto'], w=0.5, res=0.25, brill=0.35, pell=taques(p['llauto'], p['llauto2'], 3.0, 0.2, 4 + k, 0.16))
        for b in np.linspace(0, 2 * np.pi, 9)[:-1]: g.terra(ovoide(lloc(c[0] + np.cos(b) * 8.2, c[1] + np.sin(b) * 8.2, 1.7), (0.9, 0.5, 0.9)), p['llauto'], w=0.35, res=0.2, brill=0.4)
    # Esquerdes que surten de la vora
    for i in range(9):
        a = i * 0.7 + R.uniform(0, 0.5); r_ = 156.0; P = []; b = a
        for k in range(9): P.append(lloc(np.cos(b) * r_, np.sin(b) * r_, 0.45)); r_ -= R.uniform(3, 7.5); b += R.normal(0, 0.035)
        g.raya(P[:int(R.integers(5, 10))], 0.5, marge=1.4, c=p['junt'], a=0.6)
    for i in range(46): a, r_, k = R.uniform(0, 2 * np.pi), RF * np.sqrt(R.uniform(0.35, 0.98)), R.uniform(0.6, 1.8); g.terra(cares(ovoide(lloc(np.cos(a) * r_, np.sin(a) * r_, k * 0.35), (k, k * 0.7, k * R.uniform(0.8, 1.2)), rot((0, 1, 0), R.uniform(0, 180))), 1.6, 0.4, 5 + i), g.tons()[0], w=0.4, res=0.22, ta=0.85)
    # El mur de la torre, que es perd avall: filades de carreus que segueixen la corba
    mur = lambda a, r_: A(np.cos(a) * r_, 0, np.sin(a) * r_ / KS)
    def fosc(a_, b_, sd):
        f0 = taques(a_, b_, 4.0, 0.2, sd, 0.14); return lambda V, N: f0(V, N) * (1.0 - 0.80 * st(-8, -78, V[:, 1]))[:, None]
    for k in range(7):
        h = 11.0; y = -5.0 - h * (k + 0.5); n = 30; o = 0.5 * (k % 2); r_ = RF - 1.0 + 0.5 * (k % 2)
        for j in range(-1, n + 1):
            a0, a1 = np.pi * (j + o) / n - 0.0, np.pi * (j + 1 + o) / n; am = (a0 + a1) / 2
            if am < -0.12 or am > np.pi + 0.12: continue
            P0, P1, C = mur(a0, r_), mur(a1, r_), mur(am, r_); d = P1 - P0; ll = np.linalg.norm(d); T = rot((0, 1, 0), np.degrees(np.arctan2(-d[2], d[0]))); c1, c2 = g.pedra(); sd = int(R.integers(1, 999)); e = R.uniform(-0.5, 0.6)
            nrm = A(np.cos(am), 0, np.sin(am) * KS); nrm = nrm / np.linalg.norm(nrm); g.paret(cares(rugos(caixa(C + A(0, y, 0) - nrm * (4.0 - e), (ll / 2 - 0.15, h / 2 - 0.15, 4.0), 0.6, T), 0.14, 1.8, sd), 2.6, 0.3, sd, bloc=True), c1, res=0.55, w=0.6, pell=fosc(c1, c2, sd))
    # La vora: un ampit baix de pedra, amb trossos que han caigut
    n = 46; cau = {3, 4, 17, 24, 25, 26, 38, 45}
    for j in range(n):
        if j in cau: continue
        a0, a1 = 2 * np.pi * j / n, 2 * np.pi * (j + 1) / n; am = (a0 + a1) / 2; P0, P1, C = mur(a0, RF + 5.0), mur(a1, RF + 5.0), mur(am, RF + 5.0); d = P1 - P0; ll = np.linalg.norm(d); T = rot((0, 1, 0), np.degrees(np.arctan2(-d[2], d[0])) + R.uniform(-1.2, 1.2)) @ rot((0, 0, 1), R.uniform(-1.0, 1.0)); c1, c2 = g.pedra(R.uniform(0.5, 1.0)); sd = int(R.integers(1, 999)); h = 3.4 + R.uniform(-0.5, 0.5)
        g.paret(cares(rugos(caixa(C + A(0, h - 3.4, 0), (ll / 2 - 0.2, h, 5.4), 0.8, T), 0.15, 1.8, sd), 2.6, 0.32, sd, bloc=True), c1, res=0.42, w=0.8, pell=g.pellroca(c1, c2, sd, 0.42))
    # Els muntants que queden de la barana, tots a la banda de mar endins
    for j in range(n):
        if j in cau or j % 3 or (0.06 * n < j < 0.44 * n): continue
        a = 2 * np.pi * (j + 0.5) / n; C = mur(a, RF + 5.0); H = R.uniform(15, 19); v = A(R.uniform(-0.10, 0.10), 1, R.uniform(-0.06, 0.06)); g.paret(con(C + A(0, 3, 0), C + v * H, 0.95, 0.8), '#5c6070', brill=0.35, w=0.7, res=0.22, pell=taques('#5c6070', '#7d4f3a', 2.2, 0.24, j, 0.14)); g.paret(esfera(C + v * (H + 0.8), 1.7), p['llauto'], brill=0.4, w=0.7, res=0.2)
    return g

def mar():
    """El mar de nit, vist de molt amunt: onades curtes i fosques, amb escuma a les crestes i una ratlla de tinta a sota. Es repeteix sense costures."""
    from fig_eixam import L, M
    PAL = dict(terra1='#203649', terra2='#182a3a', terra3='#0f1c29', junt='#060b13', fang='#0f1c29', escuma='#6f93a6')
    g = Camp(PAL, 31, px=8); h = lambda k: hexa(PAL[k]); n = 17
    puja = lambda x, y: 2.9 * sp(x, y, 42.67, 5) + 1.5 * sp(x, y, 18.3, 6) + 0.5 * sp(x, y, 8.26, 7); env = lambda x, y: 0.5 + 0.5 * sp(x, y * 2, 16.0, 8)
    def f(V, N):
        x, y = V[:, 0] + L / 2, V[:, 2] * KS; w = lambda t: t[:, None]; n1 = 0.6 * sp(x, y, 51.2, 3) + 0.4 * sp(x, y, 25.6, 4); o = 0.5 + 0.5 * np.sin(y / L * 2 * np.pi * n + puja(x, y)); e_ = env(x, y)
        c = h('terra2') + (h('terra1') - h('terra2')) * w(st(0.60, 0.68, o + 0.30 * n1)); c = c + (h('terra3') - c) * w(st(0.26, 0.18, o + 0.24 * n1) * 0.9); return c + (h('escuma') - c) * w(0.62 * st(0.0, 0.012, o - 0.985 + 0.05 * (e_ - 0.62)) * st(0.52, 0.60, e_))
    g.terra(caixa((0, -2.6, (L / 2) / KS), (L / 2 + M + 1, 2.6, (L / 2 + M) / KS + 5), 0.2), PAL['terra2'], w=0, res=0.55, pell=f)
    X = np.arange(-M, L + M + 0.1, 1.0)
    for k in range(-2, n + 3):   # sota cada cresta amb escuma, la tinta
        Y = np.full(len(X), (0.25 + k) * L / n)
        for _ in range(30): Y = Y + 0.5 * (((0.25 + k) * 2 * np.pi - puja(X, Y)) * L / (2 * np.pi * n) - Y)
        ok = np.r_[False, (env(X, Y) > 0.56) & (Y > -M) & (Y < L + M), False]
        for a, b in zip(np.nonzero(ok[1:] & ~ok[:-1])[0], np.nonzero(~ok[1:] & ok[:-1])[0]):
            if b - a >= 6: g.raya([A(x - L / 2, 0.1, (y + 1.9) / KS + 0.1) for x, y in zip(X[a:b], Y[a:b])], 0.55, marge=2.0, c=PAL['junt'], a=0.75)
    return g

def llauto(c1, c2, c3, s_, y0=None, y1=None):
    """Llautó vell: dos tons que es fonen, una mica de verdet i, si es demana, sutge cap avall (de y1 a y0)."""
    a, b, v = hexa(c1), hexa(c2), hexa(c3)
    def f(V, N):
        n = 0.7 * soroll3(V * 0.16, s_) + 0.3 * soroll3(V * 0.5, s_ + 1); c = a + (b - a) * st(-0.25, 0.55, n)[:, None]; c = c + (v - c) * (0.45 * st(0.34, 0.50, soroll3(V * 0.22, s_ + 5)))[:, None]
        return c if y0 is None else c * (1 - 0.5 * st(y1, y0, V[:, 1] + 3.0 * n))[:, None]
    return f

def lent(viva):
    """La lent del far: un ull de vidre fet d'anells, dins d'una gàbia de llautó, damunt d'un peu de pedra. Morta, hi ha sutge i un vidre trencat."""
    g = cosa(92, 76, gir=-10, cap=22); R = np.random.default_rng(4); LL, LL2 = '#b0864a', '#6d4c2b'; ll = lambda s_=3, w=0.8, res=0.14: dict(w=w, brill=0.5, res=res, pell=llauto(LL, LL2, '#5f7f74', s_))
    V1, V2 = ('#ffd98a', '#ff9f3a') if viva else ('#5e7486', '#364655')
    for j, (r_, y, h) in enumerate(((22.5, 2.0, 2.0), (18.5, 6.2, 2.2), (14.8, 12.0, 3.6))):   # el peu, de vuit cares
        for i in range(8):
            a0, a1 = (i - 0.5) * np.pi / 4, (i + 0.5) * np.pi / 4; e = R.uniform(-0.15, 0.2); P = [(np.sin(a) * q, np.cos(a) * q) for q, L in ((r_ + e, (a0 + 0.012, a1 - 0.012)), (r_ * 0.35, (a1, a0))) for a in L]; c1, c2 = (('#7d8294', '#565b6c'), ('#6b7081', '#494e5e'))[(i + j) % 2]
            g.posa(g.nom('p_'), cares(rugos(placa([(x, -z) for x, z in P], h - 0.06, (0, y - h * 0 , 0), rot((1, 0, 0), -90), r=0.4), 0.10, 1.4, 5 + i + 9 * j), 2.0, 0.12, 7 + i + 9 * j), c1, w=1.0, res=0.2, pell=pedra(c1, c2, '#4a6460', 0.96, 3 + i + j, m2='#39504e'))
    g.posa('b0', torn([(0, 15.4), (15.6, 15.4), (16.2, 16.2), (16.2, 17.6), (15.4, 18.4), (12.4, 18.8), (0, 18.8)], (0, 0, 0)), LL, **ll(3, 0.95, 0.17))
    # els anells de vidre: més amples al mig
    n = 11; y0, y1 = 20.0, 48.0; perf = lambda u: 6.4 + 6.4 * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.72
    g.posa('nu', ovoide((0, 34, 0), (8.6, 13.2, 8.6)), '#fff3cf' if viva else '#1c2530', w=0, emet=1.0 if viva else 0.25, res=0.25)
    for i in range(n):
        u = (i + 0.5) / n; y = y0 + (y1 - y0) * u; r_ = perf(u); T_ = np.linspace(0, 2 * np.pi, 61); k = 1.34; buit = None
        if not viva and i in (6, 7): T_ = np.linspace(0.62, 2 * np.pi - 0.10, 56)   # aquí hi falta un tros
        g.posa(g.nom('v_'), tubm(np.array([(np.sin(a) * r_, y + 0.12 * np.sin(5 * a + i), np.cos(a) * r_) for a in T_]), k, 9), V1, w=0.55, brill=0.85, emet=0.85 if viva else 0.0, res=0.16, pell=taques(V1, V2, 3.0, 0.24, 5 + i, 0.2))
    # l'ull del mig, de cara
    g.posa('uv', ovoide((0, 34, 11.8), (6.4, 6.4, 2.2)), '#fff6dc' if viva else '#6f8899', w=0.8, brill=1.0, emet=1.0 if viva else 0.05, res=0.12, pell=taques('#fff6dc', '#ffe3a0', 2.4, 0.2, 5, 0.3) if viva else taques('#7b93a4', '#435565', 2.4, 0.2, 5, 0.16)); g.posa('ua', anella((0, 34, 12.4), 6.6, 0.75, (0, 0, 1)), LL, **ll(5, 0.7, 0.12))
    if not viva:   # sutge i una esquerda
        for L_ in ([(-3.6, 37.4), (-1.2, 35.2), (-1.8, 32.8), (1.6, 30.6)], [(-1.2, 35.2), (1.8, 36.6), (4.4, 36.0)]): g.raya([(x, y, 14.1 - 0.05 * (x * x + (y - 34) ** 2)) for x, y in L_], 0.34, marge=1.6)
    # la gàbia: sis barrots corbats i el barret
    for i in range(6): a = (i + 0.5) * np.pi / 3; C = np.array([(np.sin(a) * (perf(u) + 1.7), y0 - 1.2 + (y1 - y0 + 2.4) * u, np.cos(a) * (perf(u) + 1.7)) for u in np.linspace(0, 1, 15)]); g.posa(g.nom('g_'), tubm(C, 0.72, 8), LL, **ll(7 + i, 0.75, 0.13))
    g.posa('b1', torn([(0, 48.6), (9.6, 48.6), (10.4, 49.4), (10.2, 50.6), (8.6, 51.6), (6.2, 54.8), (2.6, 57.2), (1.4, 57.8), (1.3, 59.6), (0, 59.8)], (0, 0, 0)), LL, **ll(9, 0.95, 0.15)); g.posa('bo', esfera((0, 61.4, 0), 2.1), LL, **ll(4, 0.75, 0.1))
    for i in range(8): a = i * np.pi / 4 + 0.2; reblo(g, g.nom('r_'), A(np.sin(a) * 16.0, 17.0, np.cos(a) * 16.0), (np.sin(a), 0, np.cos(a)), '#d0a765', 0.62)
    if viva:
        g.glow(A(0, 34, 14), 34.0, '#ffb648', 0.55); g.glow(A(0, 34, 15), 15.0, '#fff2c4', 0.6); g.fanal(A(0, 34, 18), '#ffc05a', 1.3, 24.0)
    pedres(g, ((-24.0, 9.0, 1.8), (22.6, 12.6, 1.4), (17.0, 17.6, 1.0))); return g

def con_():
    """L'apagador: el barret de llautó amb què es mata una espelma, però fet per matar-ne una de la mida d'una persona."""
    g = cosa(96, 78, gir=-12, cap=26); LL, LL2 = '#b0854a', '#6a4828'; pl = lambda s_: llauto(LL, LL2, '#5f7f74', s_, 0, 30)
    P = [(0, 56.0), (1.8, 55.6), (3.0, 53.8), (6.6, 47.0), (12.6, 32.0), (19.6, 14.0), (24.4, 3.4), (26.6, 1.8), (27.6, 0.6), (27.4, -0.4), (25.0, -0.6), (0, -0.6)]; g.posa('c', rugos(treu(torn(P, (0, 0, 0)), torn([(0, 40.0), (8.0, 34.0), (23.6, 1.0), (24.6, -3.0), (0, -3.0)], (0, 0, 0))), 0.12, 3.0, 4), LL, w=1.25, brill=0.6, res=0.22, rev='#15121a', pell=pl(4))
    for y, r_ in ((9.4, 21.9), (28.0, 14.6), (44.6, 8.0)): g.posa(g.nom('a_'), torn([(0, y - 1.3), (r_ + 0.5, y - 1.3), (r_ + 0.9, y - 0.8), (r_ + 0.5, y + 1.3), (0, y + 1.3)], (0, 0, 0)), '#97703c', w=0.9, brill=0.55, res=0.17, pell=llauto('#97703c', '#54391f', '#55736a', int(y), 0, 26))
    for y, r_, n in ((9.4, 22.8, 16), (28.0, 15.5, 11)):
        for i in range(n): a = i * 2 * np.pi / n; reblo(g, g.nom('r_'), A(np.sin(a) * r_, y, np.cos(a) * r_), (np.sin(a), 0.3, np.cos(a)), '#e0b871', 0.7)
    # abonyecs i sutge a la vora, de tant fer-lo servir
    for a, y, l in ((-0.7, 20.0, 7.0), (0.5, 36.0, 6.0), (0.9, 16.0, 5.0), (-0.2, 40.0, 4.0)): r_ = np.interp(y, [0, 14, 32, 47], [25.6, 19.7, 12.7, 6.7]); g.raya([A(np.sin(a + t * 0.10) * (r_ - (k * l) * 0.42), y + k * l, np.cos(a + t * 0.10) * (r_ - (k * l) * 0.42)) for k, t in zip(np.linspace(0, 1, 6), (0, 1, 0.4, 1.4, 0.8, 1.6))], 0.44, marge=2.0)
    g.posa('an', anella((0, 58.6, 0), 3.6, 0.9, (0.3, 0, 1)), LL, w=0.8, brill=0.5, res=0.12, pell=pl(6)); C = corba([A(0, 61.6, 0), A(0.8, 66.0, 0.2), A(-0.4, 71.0, 0), A(0.3, 75.0, 0)], pas=6); cadena(g, 'ca', C, '#6a6d79', 1.5, 0.7, 0.35); return g

def ma_():
    """Una mà feta de fosca, que surt de terra i s'obre per agafar qui passa. Els dits acaben en urpes i s'esfilagarsa pel canell."""
    g = cosa(64, 55, gir=-8, cap=16); N1, N2, LL, URP = '#2f3350', '#131422', '#7fb0ff', '#8fa6cf'; R = np.random.default_rng(6)
    pl = lambda V, N: (hexa(N2) + (hexa(N1) - hexa(N2)) * st(2, 27, V[:, 1] + 5 * soroll3(V * 0.22, 4))[:, None])
    br = tub([(1.4, 3.6, 0), (-0.6, 6.4, 0), (0.9, 11.0, 0.3), (0.2, 16.6, 0.6)], (3.6, 2.7, 1.9, 2.3), k=1.4); palm = ovoide((0.1, 20.4, 0.6), (4.3, 5.2, 2.3), rot((0, 0, 1), -4)); D = []
    for (x, y), (d1, d2, d3), l, r_ in (((-3.3, 23.4), (-34, -44, -16), 15.0, 1.12), ((-1.2, 25.0), (-12, -20, 4), 18.0, 1.2), ((1.3, 25.0), (8, 15, 30), 18.4, 1.2), ((3.4, 23.2), (30, 42, 60), 15.6, 1.08)):   # els quatre dits, cadascun amb el seu gest
        q = A(x, y, 0.8); P = [q]
        for a, f_, z in ((d1, 0.40, 0.6), (d2, 0.34, 1.6), (d3, 0.26, 3.4)): q = q + A(np.sin(np.radians(a)) * l * f_, np.cos(np.radians(a)) * l * f_, z); P.append(q)
        D.append((P, r_))
    o = A(-3.4, 18.0, 1.2); D.append(((o, o + A(-5.0, 1.0, 1.0), o + A(-8.8, 4.6, 2.2), o + A(-9.0, 9.4, 4.8)), 1.36))
    g.posa('m', rugos(U(br, palm, *[tub(P, (r_ * 1.0, r_ * 1.02, r_ * 0.94, r_ * 0.55), k=0.35) for P, r_ in D], k=0.9), 0.14, 1.3, 3), N1, w=1.0, res=0.13, pell=pl)
    for i, (P, r_) in enumerate(D):
        d = P[-1] - P[-2]; d = d / np.linalg.norm(d); e = P[-1] - d * 0.6; g.posa('u%d' % i, tub([e, e + d * 2.6 + A(0, 0.2, 0.7), e + d * 5.2 + A(0, -0.2, 2.2)], (r_ * 0.66, r_ * 0.42, 0.10), k=0.2), URP, w=0.6, brill=0.6, res=0.08, pell=taques(URP, '#4a5880', 1.2, 0.1, i, 0.3)); g.glow(P[-1] + d * 3 + A(0, 0, 2), 3.6, LL, 0.26)
        for q in P[1:3]: g.raya([q + A(-r_ * 0.8, 0.1, r_ * 0.7), q + A(0, -0.25, r_ * 1.02), q + A(r_ * 0.8, 0.1, r_ * 0.7)], 0.3, marge=1.6)
    for x in (-1.9, 0.0, 1.8): g.raya([A(x * 0.55, 15.4, 2.6), A(x * 0.8, 18.6, 3.0), A(x, 22.4, 2.9)], 0.3, marge=1.8)   # els tendons
    # la bassa de fosca d'on surt, i fils que pugen
    g.posa('ba', cares(rugos(ovoide((0, 0.2, 0.6), (13.4, 1.7, 9.6)), 0.34, 2.0, 5), 1.8, 0.2, 5), '#151624', w=0.95, res=0.17, pell=taques('#1c1f33', '#0c0d17', 2.6, 0.2, 4, 0.2))
    for i in range(8): a = i * 0.8 + 0.4; o = A(np.sin(a) * 9.8, 0.8, 0.6 + np.cos(a) * 6.8); l = R.uniform(5, 11); g.posa(g.nom('f_'), tubm(corba([o, o + A(0.9, l * 0.4, 0), o + A(-0.7, l * 0.75, 0), o + A(0.6, l, 0)], pas=6), np.interp(np.linspace(0, 1, 19), [0, 0.3, 1], [1.2, 0.7, 0.06]), 7), '#1c1f33', w=0.55, res=0.12)
    g.fanal(A(-9, 32, 14), LL, 0.8, 14.0); return g

FA = dict(terra=terra, mar=mar, lent=lambda: lent(False), lent_viva=lambda: lent(True), con=con_, ma=ma_)
def fes(v): return FA[v]()
NOMS = {'far_terra': 'terra', 'camp_far': 'mar', 'far_lent': 'lent', 'far_lent_viva': 'lent_viva', 'far_con': 'con', 'far_ma': 'ma'}
