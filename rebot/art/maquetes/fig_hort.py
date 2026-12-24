# L'Hort de la Vila Buida: camps que ningú no cull. La sala, el forat, la porta, els llums i tot el que hi ha pel mig.
from sala import *
from fig_sales import PAL
from fig_portes import dins, llindar
from fig_guarnits import FE, FE2, FU, FU2, fe, fusta, clau
from fig_objectes import fig
from fig_terres import T_, q as qt

def col(g, P, k=1.0, sec=0.0, sd=0):
    """Una col pansida. P: on neix; sec: de verda (0) a seca (1)."""
    R = np.random.default_rng(sd + 7); V_ = ('#8a9a58', '#6f8344', '#a3a868'); S_ = ('#a08048', '#80623a', '#b89658'); c = [mescla(a, b, sec) for a, b in zip(V_, S_)]; F_ = ((0, 0.35), (0.25, 0.85), (0.55, 1.0), (0.8, 0.88), (0.94, 0.55), (1, 0.12))
    for i in range(10):
        a = i * 2.4 + R.uniform(-0.2, 0.2); f = i < 6; d = A(np.sin(a), 0, np.cos(a)); l = (4.6 if f else 3.0) * k * R.uniform(0.9, 1.1); h = (1.3 if f else 2.3) * k
        fulla(g, g.nom('l_'), [P + d * 0.6 * k + A(0, 0.2 * k, 0), P + d * l * 0.6 + A(0, h, 0), P + d * l + A(0, (0.5 if f else 2.1) * k * R.uniform(0.6, 1.2), 0)], (2.7 if f else 2.0) * k, c[i % 3], A(d[2], 0.0, -d[0]), nervi=0.2, w=0.46, forma=F_, ona=0.10, plec=0.25)
    g.posa(g.nom('l_'), rugos(ovoide(P + A(0, 1.9 * k, 0), (1.9 * k, 1.7 * k, 1.9 * k)), 0.14, 1.2, sd), c[2], w=0.46, res=0.17)

def garba(g, P, k=1.0, sd=1, inc=0.0):
    """Un feix de canyes de blat de moro, lligat i recolzat a la paret."""
    R = np.random.default_rng(sd); C_ = ('#b7985a', '#947541', '#cdb272', '#7f6238')
    for i in range(17):
        u = (i - 8) / 8; b = P + A(3.2 * u + R.uniform(-0.4, 0.4), 0, R.uniform(-0.8, 1.6)) * k; m = P + A(1.5 * u + inc * 4, 9.5, 0.6 + R.uniform(-0.6, 0.6)) * k; t = P + A(4.6 * u + inc * 9 + R.uniform(-0.8, 0.8), 19.5 + R.uniform(-2.6, 2.4) - 2.0 * u * u, R.uniform(-0.6, 1.2)) * k; L = corba([b, m, t], pas=7); g.posa(g.nom('w_g'), tubm(L, np.linspace(0.62, 0.36, len(L)) * k, 7), C_[i % 4], w=0.42)
        if i % 2 == 0: q = 1 if u > 0 else -1; j = int(len(L) * R.uniform(0.62, 0.9)); o = L[j]; fulla(g, g.nom('w_g'), [o, o + A(1.6 * q, 1.0, 0.8) * k, o + A(3.4 * q, -1.8, 1.4) * k], 0.62 * k, C_[(i + 1) % 4], (0, 0.5, 1), nervi=0.12, w=0.4)
    for y in (9.0, 9.9): corda(g, g.nom('w_c'), np.array([P + A(inc * 4 + 2.05 * np.sin(t), y, 0.6 + 1.9 * np.cos(t)) * k for t in np.linspace(0, 6.4, 40)]), 0.42 * k, '#8a6b3e', w=0.35)

def sala():
    g = Sala(PAL['hort'], 101); R = g.rg; F0 = np.random.default_rng(7); files, y = [], 11.0
    while y < RH + 10: files.append(y); y += F0.uniform(15.5, 18.0)
    files = np.array(files); p = g.pal; cami = lambda y: RW / 2 + 6 * np.sin(y / 46 + 0.6) + 2.5 * np.sin(y / 19); mig = lambda y: 35 + 4 * np.sin(y / 31 + 2); rod = lambda y, q: cami(y) + q * 13.5 + 1.2 * np.sin(y / 9 + q)   # roderes d'un carro que ja no passa
    def pell(V, N):
        x, y = V[:, 0] + RW / 2, V[:, 2] * K; Z = 0 * x; d = np.minimum(np.minimum(x, RW - x), np.minimum(y, RH - y)); n = 0.6 * soroll3(np.c_[x / 26, y / 26, Z], 3) + 0.4 * soroll3(np.c_[x / 8, y / 8, Z], 5); c = hexa(p['terra2']) + (hexa(p['terra1']) - hexa(p['terra2'])) * st(-0.12, 0.12, n)[:, None]
        t = st(5, -5, np.abs(x - cami(y)) - mig(y) + 9 * soroll3(np.c_[x / 11, y / 11, Z], 6)); c = c + (hexa('#957b58') * (0.94 + 0.16 * soroll3(np.c_[x / 5, y / 14, Z], 9))[:, None] - c) * (0.62 * t)[:, None]
        xu = st(0.35, 0.95, np.abs(y[:, None] - files).min(1) / 8.4)[:, None]; c = c * (1 - 0.34 * xu * (1 - t)[:, None]); c = c + (hexa(p['terra3']) - c) * (0.7 * st(0.12, 0.42, 0.6 * soroll3(np.c_[x / 17, y / 17, Z + 9], 4) + 0.4 * soroll3(np.c_[x / 5, y / 5, Z], 8)) * (1 - 0.6 * t))[:, None]; q = hexa(p['fred']); c = c + (c.mean(1)[:, None] * q / q.mean() - c) * (0.26 * st(-0.1, 0.5, soroll3(np.c_[x / 46, y / 46, Z + 3], 12)))[:, None]
        rd = np.minimum(np.abs(x - rod(y, -1)), np.abs(x - rod(y, 1))) + 0.8 * soroll3(np.c_[x / 3, y / 3, Z], 14); c = c * (1 - 0.30 * st(2.3, 1.1, rd) * st(-0.42, -0.1, soroll3(np.c_[x / 60, y / 26, Z + 5], 15)))[:, None]
        return c * (1 - 0.24 * st(20, 0, d))[:, None]
    g.terra(rugos(rugos(caixa((0, -3.0, RH / 2 / K), (RW / 2 + 1, 3.0, RH / 2 / K + 14), 0.2), 0.45, 9.0, 3), 0.16, 2.4, 5), p['terra1'], w=0, res=0.7, pell=pell)
    # solcs: cavallons de terra a banda i banda del camí, que l'ha anat menjant
    plant = []
    for y in files:
        for q in (-1, 1):
            x0 = -5 if q < 0 else RW + 5; x1 = cami(y) + q * (mig(y) + R.uniform(-4, 6)); n = 7; T = np.linspace(0, 1, n); r = R.uniform(7.4, 8.2); b = R.uniform(-1.2, 1.2); sd = int(R.integers(1, 999)); X = x0 + (x1 - x0) * T; Y = y + b * np.sin(T * 5 + y)
            P = np.array([lloc(u, w) + A(0, -r + 3.1 - 2.6 * max(0, t - 0.75) * 4, 0) for u, w, t in zip(X, Y, T)]); a_, b_ = mescla(p['terra2'], p['terra1'], R.uniform(0.35, 0.95)), p['terra3']
            g.terra(rugos(rugos(tub(list(P), r, k=2.0), 0.42, 3.4, sd), 0.18, 1.1, sd + 1), a_, w=0.46, res=0.45, pell=(lambda f0: lambda V, N: f0(V, N) * (0.80 + 0.34 * st(1.2, 3.4, V[:, 1]))[:, None])(g.pellterra(a_, b_, sd)))
            for t in np.arange(0.10, 0.9, 0.17): u = x0 + (x1 - x0) * t; plant.append((u, y + b * np.sin(t * 5 + y), min(u, RW - u)))
    for i, (x, y, d) in enumerate(plant):   # el que hi queda plantat, només a tocar de les parets
        if not (2.5 < d < 25 and 9 < y < RH - 6): continue
        u = R.random()
        if u < (0.46 if d < 14 else 0.16): col(g, lloc(x + R.uniform(-1.5, 1.5), y) + A(0, 2.4, 0), R.uniform(0.95, 1.25), R.uniform(0.0, 1.0), i)
        elif u < 0.72: P = lloc(x, y) + A(0, 2.4, 0); [g.posa(g.nom('h_'), tubm(corba([P, P + A(k * 0.6, 1.9, 0.2), P + A(k * 1.7, 3.0 - 0.4 * abs(k), 0.7)], pas=4), np.linspace(0.42, 0.06, 9), 5), ('#8a8a48', '#a3854a', '#6f7a3c')[(i + int(k * 2)) % 3], w=0.4) for k in (-1.4, -0.5, 0.5, 1.3)]
    for i in range(17):   # palla escampada, a grapats
        y0 = R.uniform(6, RH - 6); x0 = cami(y0) + R.normal() * 30; a0 = R.uniform(0, 6.28)
        for k in range(int(R.integers(3, 11))):
            x, y = x0 + R.normal() * 5.5, y0 + R.normal() * 4; a = a0 + R.normal() * 0.7; l = R.uniform(1.8, 4.2)
            if 3 < x < RW - 3 and 3 < y < RH - 2: P = lloc(x, y) + A(0, 0.35, 0); D_ = A(np.cos(a), 0, np.sin(a)) * l; g.posa(g.nom('t_'), tubm(corba([P, P + D_ * 0.5 + A(0, 0.25, 0), P + D_], pas=4), 0.15, 5), ('#b4925a', '#9c7d48', '#c4a464')[(i + k) % 3], w=0.2, ta=0.4)
    for i in range(42):   # fulles seques arraconades
        q = R.random(); x, y = (R.uniform(2, 12) if R.random() < 0.5 else RW - R.uniform(2, 12), R.uniform(6, RH - 4)) if q < 0.7 else (R.uniform(4, RW - 4), R.uniform(3, 11)); a = R.uniform(0, 6.28); d = A(np.cos(a), 0, np.sin(a)); P = lloc(x, y) + A(0, 0.6, 0); l = R.uniform(1.6, 2.6); fulla(g, g.nom('l_'), [P, P + d * l * 0.5 + A(0, 0.5, 0), P + d * l], R.uniform(0.6, 0.9), ('#a85f30', '#87502c', '#b98840', '#6f6032')[i % 4], A(-d[2], 0, d[0]), nervi=0.12, w=0.36)
    for q in (-1, 1):   # la vora de les roderes, a trossos
        y = 6.0
        while y < RH - 6:
            l = R.uniform(10, 34); T = np.linspace(y, min(RH - 3, y + l), 12); o = 1.7 * (1 if R.random() < 0.6 else -1); g.raya([lloc(rod(t, q) + o + 0.3 * np.sin(t * 1.3), t) + A(0, 0.5, 0) for t in T], 0.42, marge=2.0, c='#2b1f17'); y += l + R.uniform(3, 16)
    g.pedretes(34, cols=('#7b7066', '#574d46')); g.nucli('#15110f', baixa=2.6)
    # marge de pedra seca: lloses de través i, a dalt, el rastell de pedres dretes
    y = 0.0
    for fil, h in enumerate((4.6, 3.8, 4.4, 3.6)):
        x = -RW / 2 - 2 - R.uniform(0, 8)
        while x < RW / 2 + 2: w = R.uniform(6, 17); g.bloc(A(x + w / 2, y + h / 2 + R.uniform(-0.2, 0.2), -3.2 + R.uniform(-0.7, 0.7)), A(w / 2 - 0.16, h / 2 - 0.12, 3.4), inc=2.2, rad=1.1, tall=0.5, w=0.6); x += w
        y += h
    x = -RW / 2 - 4
    while x < RW / 2 + 4: w = R.uniform(3.2, 6.2); h = R.uniform(6.2, 8.8); g.bloc(A(x + w / 2, y + h / 2 - 0.3, -3.0 + R.uniform(-0.3, 0.3)), A(w / 2 - 0.12, h / 2, 4.6), inc=6.0, rad=1.1, tall=0.55, mol=0.92, w=0.72); x += w
    zf = (RH + ALT * K) / K
    for q in (-1, 1):
        z = -9.0
        while z < zf + 4: l = R.uniform(4.6, 9.2); g.bloc(A((RW / 2 + 5.0 + R.uniform(-0.7, 0.9)) * q, ALT - 2.6 + R.uniform(-1.0, 0.8), z + l / 2), A(5.4 + R.uniform(-0.4, 0.3), 3.2, l / 2 - 0.16), inc=4.0, rad=1.2, tall=0.6, mol=0.92, w=0.72); z += l
    x = -RW / 2 - 9
    while x < RW / 2 + 9: w = R.uniform(4.6, 9.2); g.bloc(A(x + w / 2, ALT - 2.6 + R.uniform(-1.0, 0.8), zf + 7.0 + R.uniform(-0.8, 0.8)), A(w / 2 - 0.16, 3.2, 7.4), inc=4.0, rad=1.2, tall=0.6, mol=0.92, w=0.72); x += w
    garba(g, A(11.5 - RW / 2, 0, 1.6), 1.0, 5, 0.10); garba(g, A(RW / 2 - 11.5, 0, 1.6), 1.0, 9, -0.10)
    F_ = ('#b4632f', '#8a4726', '#c98d3c', '#7c6a35')   # parra seca que baixa per la paret
    for j, x in enumerate(np.r_[24, 30, 50, 58, 79, 97, 121, 129, 148, 155] + R.uniform(-2, 2, 10)):
        o = x - RW / 2; n = int(R.integers(3, 8)); P = [A(o + 0.9 * np.sin(k * 1.1 + x), 23.6 - k * 1.8, 1.4 + 0.1 * k) for k in range(n + 1)]; g.posa(g.nom('w_t'), tubm(corba(P, pas=5), 0.26, 6), '#4d3826', w=0.38); [fulla(g, g.nom('w_f'), [P[k], P[k] + A(1.1 * q, -0.4, 0.7), P[k] + A(2.3 * q, -1.7, 0.9)], 1.05, F_[(k + j + (q > 0)) % 4], (0, 0.4, 1), nervi=0.12, w=0.42) for k in range(0, n + 1) for q in (-1, 1) if R.random() < 0.8]
    return g

def forat():
    """Un celler enfonsat: la terra ha cedit i les posts que el tapaven s'han partit."""
    from fig_forats import pou_, N_, RX, RZ
    g = N_('hort', 96); p = g.pal; R = g.rg; T = (p['terra2'], p['terra3']); pou_(g, RX, RZ, 17, mescla(T[0], '#050407', 0.3), '#050407', 'terra', 96)
    g.posa('vo', rugos(treu(aro((0, 0, 0), 15.6, 19.6, 1.2), esfera((0, 0, 0), 5)), 0.4, 2.2, 96).deforma(lambda P: P / (1 + 0.05 * np.sin(3 * np.arctan2(P[:, 0], P[:, 2]) + 5))[:, None] * np.array([1, 1, RX / RZ]), 3), T[0], w=0.62, res=0.28, pell=taques(mescla(p['terra1'], p['terra2'], 0.4), T[1], 2.6, 0.2, 96, 0.18))
    for i, (z, x0, x1, a, h) in enumerate(((-9.5, 4, 21, 7, 0.5), (-3.6, 9.5, 22, -4, 0.7), (3.4, -22, -8.2, 5, 0.6), (9.4, -21, -3.6, -6, 0.4))):   # posts partides
        n = 6; q = 1 if x1 > 12 else -1; e = [(x1, -2.3), (x1, 2.3)] if q > 0 else [(x0, 2.3), (x0, -2.3)]; t = np.linspace(-2.3, 2.3, n); z_ = R.uniform(-1.7, 1.7, n) * np.where(np.arange(n) % 2, 1, -1); P = np.array(e + ([(x0 + d, u) for d, u in zip(z_, t[::-1])] if q > 0 else [(x1 + d, u) for d, u in zip(z_, t)])); P = P if area(P) > 0 else P[::-1]; c = P.mean(0); c1 = (FU, '#6b5139')[i % 2]
        g.posa(g.nom('p_'), rugos(placa(P - c, 0.9, (c[0], 1.0 + h, z), rot((0, 1, 0), a) @ rot((0, 0, 1), -4 * q) @ PLA, r=0.14), 0.1, 1.5, i), c1, w=0.62, res=0.2, pell=taques(c1, FU2, 2.0, 0.18, i + 5, 0.14, (3.2, 0.5, 0.5))); reblo(g, g.nom('r_'), ((x1 - 1.6 if q > 0 else x0 + 1.6), 2.2 + h, z), (0, 1, 0.01), '#7c7f8a', 0.55, 0.36)
    [g.posa(g.nom('r_'), cares(rugos(ovoide((np.sin(a) * RX * k, 0.5, np.cos(a) * RZ * k), (r_, r_ * 0.7, r_)), 0.12, 1.4, i), 1.6, 0.4, i), '#7b7066', w=0.5, res=0.16, pell=taques('#857a6e', '#574d46', 1.8, 0.2, i, 0.16)) for i, (a, k, r_) in enumerate(zip(R.uniform(0, 6.28, 9), R.uniform(1.1, 1.24, 9), R.uniform(0.8, 1.8, 9)))]
    for i, a in enumerate(R.uniform(0, 6.28, 13)): e = A(np.sin(a) * RX * 1.2, 0.3, np.cos(a) * RZ * 1.2); [g.posa(g.nom('h_'), tubm(corba([e + A(k * 0.4, 0, 0), e + A(k * 0.7, 1.8, 0.2), e + A(k * 1.4, 3.0 - 0.3 * abs(k), 0.5)], pas=4), np.linspace(0.34, 0.05, 9), 5), ('#a3854a', '#7c6a3c', '#8a8a48')[(i + k) % 3], w=0.4) for k in (-1, 0, 1)]
    return g

def panotxa(g, P, d, l=4.2, col='#d99a34', sd=1):
    """Una panotxa de blat de moro amb la pellofa girada."""
    P = np.asarray(P, float); d = np.asarray(d, float); d /= np.linalg.norm(d); B = base(d, (0, 0, 1)); g.posa(g.nom('b_'), ovoide(P + d * l * 0.5, (1.15, l * 0.52, 1.15), B), col, w=0.55, res=0.12, brill=0.2, pell=lambda V, N: (lambda L: hexa(col) * (0.72 + 0.42 * np.clip(np.sin(L[:, 1] * 5.4) * 0.5 + 0.5, 0, 1) * np.clip(np.sin(np.arctan2(L[:, 0], L[:, 2]) * 9) * 0.5 + 0.8, 0, 1))[:, None])((V - P) @ B))
    for k in range(3): a = k * 2.1 + sd; o = B @ A(np.sin(a), 0, np.cos(a)); fulla(g, g.nom('f_'), [P + d * 0.2, P + o * 1.5 - d * 0.8, P + o * 2.6 - d * 2.6], 0.75, ('#c9ad72', '#a98c54')[k % 2], np.cross(d, o), nervi=0.12, w=0.42)

def corb(g, p, B, NE='#4a4658', ala='#5b566e'):
    """Un corb arraulit, que mira de reüll."""
    p = np.asarray(p, float); q_ = lambda *v: p + B @ A(*v)
    g.posa('ccos', U(ovoide(q_(0, 3.0, 0.1), (1.75, 2.3, 1.9), B @ rot((1, 0, 0), 24)), ovoide(q_(0, 5.3, 1.1), (1.4, 1.35, 1.45), B), k=1.1), NE, w=0.9, res=0.12); g.posa('cbec', U(con(q_(0, 5.35, 2.0), q_(0, 4.85, 4.7), 0.66, 0.12), k=0.1), '#4a4346', w=0.75, res=0.08, brill=0.3); g.raya([q_(0.45, 5.15, 2.4), q_(0.2, 4.95, 3.8)], 0.22, marge=0.5)
    for s in (-1, 1):
        g.posa('cala%d' % s, placa([(-0.9, 1.7), (0.5, 2.0), (1.15, 0.8), (0.9, -1.0), (0.1, -3.2), (-0.4, -1.8), (-1.0, -2.4), (-1.1, -0.6)], 0.25, q_(1.55 * s, 3.2, -0.3), B @ rot((0, 1, 0), 90) @ rot((0, 0, 1), -20), r=0.08, suau=True), ala, w=0.7, res=0.1); g.posa('cull%d' % s, esfera(q_(1.02 * s, 5.65, 1.85), 0.34), '#ffd27a', w=0.35, emet=1, res=0.05); g.posa('cnin%d' % s, esfera(q_(1.12 * s, 5.65, 2.12), 0.15), '#141016', w=0, emet=1, res=0.04); g.posa('cpot%d' % s, con(q_(0.55 * s, 1.4, 0.3), q_(0.55 * s, 0.1, 0.5), 0.2, 0.2), '#6b5a48', w=0.4, res=0.08)
    g.posa('ccua', placa([(-0.8, 0), (0.8, 0), (1.1, -3.4), (0.3, -2.9), (0, -3.8), (-0.4, -2.9), (-1.1, -3.3)], 0.2, q_(0, 2.0, -1.5), B @ rot((1, 0, 0), 28), r=0.05), NE, w=0.75, res=0.1)

def porta():
    """Dos pals, una teuladeta de palla i panotxes que ningú no ha entrat."""
    g = Peca(PAL['hort'], 12, U=56, alt=56, y0=46); R = g.rg; dins(g, '#2f251c', '#070504'); de_cara = Peca.CAP < 40
    def pal(a, b, r, sd, w=0.85):
        a, b = A(*a), A(*b); d = (b - a) / np.linalg.norm(b - a); c1, c2 = mescla('#7d5f43', '#6a4f38', R.random()), '#46331f'; g.paret(cares(rugos(con(a, b, r, r * 0.92), 0.16, 1.3, sd), 1.6, 0.12, sd, bloc=True), c1, w=w, res=0.22, pell=taques(c1, c2, 1.7, 0.16, sd, 0.14, tuple(0.5 + 3.0 * np.abs(d)))); X = base(d, (0, 0.3, 1))
        for i in range(3): u = R.uniform(-0.6, 0.6); k0 = R.uniform(0.08, 0.5); L = np.linalg.norm(b - a); g.raya([a + d * L * (k0 + t * 0.4) + X @ A(np.sin(u + 0.1 * np.sin(t * 6)), 0, np.cos(u)) * r * 0.985 for t in np.linspace(0, 1, 9)], 0.28, marge=1.0)
    for q in (-1, 1):
        pal((12.0 * q, 0, 0.6), (12.6 * q, 27, 0.2), 2.6, 5 + q); pal((17.4 * q, 0, -0.4), (16.6 * q, 24, -0.6), 1.9, 9 + q); pal((12.2 * q, 17.4, 1.6), (7.2 * q, 24.4, 1.8), 1.0, 13 + q, 0.7)
        for k, y in enumerate((3.4, 7.0, 10.6, 14.2)): g.posa(g.nom('v_'), tubm(np.array([(12.0 * q + (4.8 * t) * q, y + 0.5 * np.sin(t * 6 + k), (1.7 if (k % 2) else 0.2) + 1.2 * np.sin(t * 3.1)) for t in np.linspace(-0.05, 1.12, 14)]), 0.72, 8), ('#8a6c49', '#72573a')[k % 2], w=0.5)   # vímets
        [g.paret(cares(rugos(ovoide(((12.4 + dx) * q, 0.9, z), (r, r * 0.8, r)), 0.12, 1.4, int(9 + dx)), 1.8, 0.35, int(8 + dx)), '#7b7066', w=0.7, res=0.2) for dx, z, r in ((-0.6, 4.0, 1.8), (2.6, 4.0, 2.1), (5.2, 3.0, 1.6))]
    pal((-18.6, 25.2, 2.2), (18.4, 25.9, 2.2), 1.9, 21)
    if de_cara:   # a la pantalla d'inici: la palla més fina, un nap encès penjat i un corb al carener
        P_ = ('#a98a4a', '#8d6f35', '#bfa05e', '#735a30')
        for f, (y0, y1, z0, z1, n, w_) in enumerate(((21.4, 26.4, 7.4, 3.0, 96, 36), (24.0, 28.8, 5.4, 1.0, 88, 34), (26.4, 31.0, 3.2, -1.6, 80, 32))):
            for i in range(n):
                x = (i / (n - 1) - 0.5) * w_ + R.uniform(-0.3, 0.3); cau = 0.9 * np.sin(x * 0.21 + f) ; o = R.uniform(-1.5, 1.3) + cau; a, b = A(x + R.uniform(-0.8, 0.8), y0 + o, z0 + R.uniform(-0.6, 0.7)), A(x * 0.97, y1, z1); c = P_[int(R.integers(4))]; r_ = R.uniform(0.34, 0.52); g.posa(g.nom('t_'), tubm(corba([b, (a + b) / 2 + A(R.uniform(-0.3, 0.3), 0.4, 0.5), a], pas=5), np.interp(np.linspace(0, 1, 11), [0, 0.6, 1], [r_, r_, 0.08]), 6), c, w=0.36, pell=lambda V, N, c=c, i=i, y0=y0, y1=y1: hexa(c) * ((0.80 + 0.34 * st(-0.2, 0.3, soroll3(V * (2.2, 0.3, 1.0), i))) * (0.62 + 0.38 * st(y1, y0 + 1.5, V[:, 1])))[:, None])
        g.posa('car', rugos(tub([(-17.0, 30.9, -1.0), (-6, 31.7, -1.0), (6, 31.2, -1.0), (16.8, 31.6, -1.0)], (1.25, 1.5, 1.5, 1.25)), 0.2, 1.4, 3), '#8d6f35', w=0.8, res=0.24, pell=taques('#9c7c40', '#6b5129', 1.4, 0.16, 6, 0.14, (3, 0.5, 0.5))); [corda(g, g.nom('c_'), np.array([(x + 0.3 * np.sin(t), 31.3 + 1.75 * np.cos(t), -1.0 + 1.75 * np.sin(t)) for t in np.linspace(-1.2, 3.2, 20)]), 0.42, '#5d4629', w=0.4) for x in (-13.6, -4.6, 4.8, 13.2)]
        corb(g, A(9.0, 32.5, -0.8), rot((0, 1, 0), -38))
        c = A(-12.2, 13.4, 6.6); T0 = A(-12.2, 23.4, 5.6); nap(g, c, 0.86, fi=True); [g.posa(g.nom('c_'), tubm(corba([c + A(2.7 * e, 1.5, 0), c + A(1.9 * e, 4.0, 0), c + A(0, 5.9, -0.2)], pas=6), 0.2, 6), FE, w=0.42, brill=0.3) for e in (-1, 1)]; cadena(g, 'cad', [c + A(0, 5.9, -0.2), T0], FE, 1.5, w=0.5); g.fanal(c + A(0, 0, 6), '#ff9a3a', 0.42, 10); g.glow(c + A(0, -0.4, 2), 7, '#ff9a3a', 0.30)
        for k in range(3): panotxa(g, (13.9 + 0.8 * (k % 2 * 2 - 1) * 0.8, 21.4 - 3.0 * k, 4.6), (0.35 * (k % 2 * 2 - 1), -1, 0.1), 4.0, ('#c98d34', '#a8552c', '#c99a44')[k], k + 1)
        return g
    P_ = ('#c4a052', '#a78338', '#d9ba6e', '#8a6c34')   # teulada: manats de palla, de baix a dalt
    for f, (y0, y1, z0, z1, n) in enumerate(((22.6, 31.2, 7.6, 2.8, 58), (27.2, 35.4, 5.2, 0.4, 52), (31.6, 38.6, 2.8, -2.0, 46))):
        for i in range(n):
            x = (i / (n - 1) - 0.5) * (44 - 3.4 * f) + R.uniform(-0.4, 0.4); o = R.uniform(-1.9, 1.6); a, b = A(x + R.uniform(-1.1, 1.1), y0 + o, z0 + R.uniform(-0.5, 0.6)), A(x * 0.97, y1, z1); m_ = (a + b) / 2 + A(0, 0.5, 0.5); c = P_[int(R.integers(4))]; r = R.uniform(0.62, 0.9); g.posa(g.nom('t_'), tubm(corba([b, m_, a], pas=5), np.interp(np.linspace(0, 1, 11), [0, 0.6, 1], [r * 0.8, r, 0.12]), 7), c, w=0.42, pell=lambda V, N, c=c, i=i: hexa(c) * (0.82 + 0.34 * st(-0.2, 0.3, soroll3(V * (2.2, 0.3, 1.0), i)))[:, None])
    g.posa('car', rugos(tub([(-20.6, 38.4, -1.6), (0, 39.4, -1.6), (20.6, 38.2, -1.6)], (1.5, 1.8, 1.5)), 0.2, 1.4, 3), '#a78338', w=0.8, res=0.24, pell=taques('#b8943f', '#80622c', 1.4, 0.16, 6, 0.14, (3, 0.5, 0.5))); [corda(g, g.nom('c_'), np.array([(x + 0.3 * np.sin(t), 38.6 + 2.0 * np.cos(t), -1.6 + 2.0 * np.sin(t)) for t in np.linspace(-1.2, 3.2, 20)]), 0.42, '#6d5230', w=0.4) for x in (-15, -5, 5.4, 14.6)]
    for x, n in ((-14.6, 3), (14.4, 2)):   # forcs de panotxes
        for k in range(n): panotxa(g, (x + 0.8 * (k % 2 * 2 - 1) * 0.8, 23.0 - 3.2 * k, 4.4), (0.35 * (k % 2 * 2 - 1), -1, 0.1), 4.4, ('#d99a34', '#c4622c', '#e0b04a')[k % 3], k + 1)
    return g

def nap(g, o, k=1.0, cara=True, fi=False):
    """Un nap buidat amb una cara a cops de ganivet i un ble encès a dins."""
    o = np.asarray(o, float); q = lambda *v: o + A(*v) * k; C1, C2 = '#d8c6ae', '#8c4a68'; perf = [(0, -4.6), (0.5, -4.5), (1.3, -3.7), (3.0, -2.4), (3.9, -0.4), (3.8, 1.3), (2.9, 2.6), (1.4, 3.1), (0, 3.1)]; cos = torn([(r * k, y * k) for r, y in perf], o, suau=fi, ang=lambda a, r, y: 1 + 0.03 * np.sin(5 * a + 1))
    F = []
    if cara: F = [placa([(-0.95, -0.55), (0.95, -0.15), (0.75, 0.75), (-0.5, 0.75)][::1] if e > 0 else [(-0.95, -0.15), (0.95, -0.55), (0.5, 0.75), (-0.75, 0.75)], 3.4 * k, q(1.55 * e, 0.75, 3.0), np.eye(3) * 1.0, r=0.05) for e in (-1, 1)] + [placa([(-2.2, 0.35), (-1.5, -0.5), (-0.9, 0.0), (-0.3, -0.75), (0.35, -0.05), (0.95, -0.7), (1.5, -0.1), (2.2, 0.35), (1.3, 0.1), (0.5, 0.45), (-0.4, 0.15), (-1.2, 0.5)], 3.4 * k, q(0, -1.35, 3.0), np.eye(3), r=0.05)]
    pe = lambda V, N: hexa(C1) + (hexa(C2) - hexa(C1)) * st(0.0, 1.4, (V[:, 1] - o[1]) / k + 0.5 * soroll3(V * 0.9, 4))[:, None]
    g.posa(g.nom('n_'), rugos(treu(cos, *F), 0.05, 1.2, 3) if F else rugos(cos, 0.05, 1.2, 3), C1, w=0.72, res=0.07 if fi else 0.12, pell=pe); g.posa(g.nom('n_'), ovoide(q(0, -0.4, 1.3), (3.0 * k, 2.4 * k, 1.9 * k)), '#ffb23a', w=0, emet=1, res=0.2, pell=lambda V, N: hexa('#ff8a22') + (hexa('#ffe9a0') - hexa('#ff8a22')) * st(3.0, 0.2, np.hypot(V[:, 0] - o[0], V[:, 1] - o[1] + 0.6) / k)[:, None])
    [g.posa(g.nom('n_'), tubm(corba([q(0.3 * a, 2.9, 0), q(0.9 * a, 4.2, 0.2 * b), q(1.9 * a, 5.2 - 0.4 * abs(a), 0.5 * b)], pas=5), np.linspace(0.42, 0.16, 11) * k, 6), ('#7f8f4a', '#66753a')[i % 2], w=0.45) for i, (a, b) in enumerate(((-1, 1), (0.1, -1), (1, 1)))]; g.posa(g.nom('n_'), tubm(corba([q(0, -4.5, 0), q(0.3, -5.6, 0.2), q(-0.2, -6.5, 0.1)], pas=5), np.linspace(0.36, 0.08, 11) * k, 6), C1, w=0.45)

def llum(costat=False):
    """Un nap amb llum a dins, penjat d'un ganxo: diuen que així no s'acosta res."""
    g = Peca(PAL['cripta'], 14, U=34, alt=42, y0=32); F = '#54565f'; f_ = dict(w=0.7, brill=0.35, res=0.15, pell=taques(F, '#7d4f3a', 1.8, 0.28, 5, 0.13))
    if costat: g.posa('pl', caixa((-1.2, 23.6, 0), (1.6, 0.6, 2.2), 0.2), F, **f_); g.posa('br', tub([(-1.2, 24.2, 0), (2.0, 25.8, 0), (5.2, 25.6, 0), (6.6, 23.8, 0)], (0.7, 0.62, 0.55, 0.45), k=0.3), F, **f_); o = A(6.6, 15.4, 0); T0 = A(6.6, 23.4, 0)
    else: g.posa('pl', placa([(-1.7, -2.4), (1.7, -2.4), (1.7, 2.2), (0, 3.4), (-1.7, 2.2)], 0.4, (0, 19.0, 0.7), r=0.15), F, **f_); g.posa('br', tub([(0, 18.2, 0.8), (0, 19.8, 3.0), (0, 20.0, 5.0), (0, 18.6, 5.8)], (0.62, 0.55, 0.5, 0.4), k=0.3), F, **f_); [reblo(g, g.nom('r_'), (0, y, 1.2), (0, 0, 1), '#a4a7b2', 0.5, 0.34) for y in (20.9, 17.4)]; o = A(0, 10.4, 5.6); T0 = A(0, 18.2, 5.8)
    nap(g, o, 1.16); [g.posa(g.nom('c_'), tubm(corba([o + A(3.6 * e, 2.0, 0), o + A(2.6 * e, 5.4, 0), T0], pas=6), 0.2, 6), F, w=0.42, brill=0.3) for e in (-1, 1)]; g.fanal(o + A(0, 0, 6), '#ff9a3a', 1.0, 9); g.glow(o + A(0, -0.4, 2), 10, '#ff9a3a', 0.46); return g

def dalla():
    """La dalla i el rasclet, al seu lloc: qui els va penjar pensava tornar l'endemà."""
    g = Peca(PAL['hort'], 40, U=40, alt=42, y0=31); [clau(g, (x, 19.4, 1.0), r=0.62) for x in (-2.0,)]; clau(g, (1.6, 13.6, 1.0), r=0.62)
    a, b = A(-9.2, 3.4, 2.4), A(6.4, 21.8, 1.8); g.posa('ma', tubm(corba([a, a + (b - a) * 0.35 + A(0.6, -0.4, 0), a + (b - a) * 0.7 + A(-0.3, 0.4, 0), b], pas=8), 0.55, 9), FU, w=0.62, pell=taques('#8d6c49', FU2, 1.6, 0.16, 3, 0.14, (1.6, 1.6, 0.5))); d = (b - a) / np.linalg.norm(b - a); n = A(-d[1], d[0], 0)
    [g.posa(g.nom('p_'), tub([a + d * L * k, a + d * L * k + n * 1.9 + A(0, 0, 0.7), a + d * L * k + n * 2.9 + A(0, 0, 0.5)], 0.42, k=0.2), FU, w=0.55, res=0.13) for L, k in ((24, 0.34), (24, 0.64))]
    t = np.linspace(0, 1, 16); ex = np.c_[-13.5 * t, 1.9 * np.sin(t * 2.4) - 5.6 * t ** 2]; inn = np.c_[-13.2 * t, 1.9 * np.sin(t * 2.4) - 5.6 * t ** 2 - 1.9 * (1 - t) ** 0.7]; F_ = np.r_[ex, inn[::-1]]; F_ = F_ if area(F_) and np.sum(F_[:, 0] * np.roll(F_[:, 1], -1) - F_[:, 1] * np.roll(F_[:, 0], -1)) > 0 else F_[::-1]; g.posa('fu', placa(F_, 0.18, b + A(0.4, 0.4, 0.7), rot((0, 0, 1), -4), r=0.05, bisell=0.2), '#9aa0ab', w=0.68, brill=0.5, res=0.11, pell=taques('#a2a7b2', FE2, 2.6, 0.30, 5, 0.12)); g.posa('an', aro(b - d * 0.6, 0.5, 1.0, 0.8, base(d, (0, 0, 1))), FE, w=0.5, brill=0.4, res=0.12)
    return g

def forcs():
    """Forcs de panotxes i d'alls, posats a assecar."""
    g = Peca(PAL['hort'], 41, U=40, alt=42, y0=31); g.posa('ba', cares(rugos(con((-9.6, 20.6, 1.8), (9.6, 21.0, 1.8), 0.85, 0.8), 0.1, 1.4, 3), 1.4, 0.12, 3, bloc=True), FU, **fusta(4)); [g.posa(g.nom('s_'), tub([(8.6 * e, 18.8, 0.6), (8.6 * e, 20.8, 1.8)], 0.5, k=0.2), FE, **fe(4)) for e in (-1, 1)]; C_ = ('#d99a34', '#c4622c', '#e0b04a', '#a8452a')
    for j, (x, n) in enumerate(((-5.8, 5), (0.2, 4), (5.8, 5))):
        g.posa(g.nom('c_'), tubm(corba([(x, 20.6, 2.6), (x + 0.2, 14, 2.5), (x, 20.0 - 2.5 * n, 2.3)], pas=6), 0.42, 7), '#b39a64', w=0.42)
        if j == 1:   # alls
            for k in range(n * 2): e = k % 2 * 2 - 1; c = A(x + 1.25 * e, 18.2 - 1.35 * k, 3.0); g.posa(g.nom('a_'), torn([(0, -1.1), (0.9, -1.0), (1.35, -0.2), (1.0, 0.7), (0.3, 1.5), (0, 1.6)], c, rot((0, 0, 1), -24 * e), ang=lambda a, r, y: 1 + 0.06 * np.sin(6 * a)), '#ded3c4', w=0.5, res=0.12, pell=taques('#e4dacb', '#b99ab0', 0.9, 0.18, k, 0.14, (0.6, 2.4, 0.6)))
        else: [panotxa(g, (x + 0.5 * e, 18.8 - 2.5 * k + (0.9 if e > 0 else 0), 3.0), (0.62 * e, -1, 0.15), 3.9, C_[(k + j + (e > 0)) % 4], k + j) for k in range(n) for e in (-1, 1)]
    return g

def canyes():
    """Un tros de tanca de vímet amb la jaqueta d'algú oblidada a sobre."""
    g = Peca(PAL['hort'], 42, U=42, alt=42, y0=31); R = g.rg; X = np.linspace(-10, 10, 6)
    for i, x in enumerate(X): g.posa(g.nom('p_'), U(con((x, 0.2, 1.8), (x + R.uniform(-0.5, 0.5), 17.6 + R.uniform(-1.4, 1.2), 1.5), 0.72, 0.62)), FU, **fusta(i + 2, (0.5, 3, 0.5), '#83654a', '#553f2b'))
    for k in range(11): y = 2.0 + 1.36 * k; e = k % 2 * 2 - 1; g.posa(g.nom('v_'), tubm(np.array([(u, y + 0.22 * np.sin(u * 0.9 + k), 1.65 + 1.15 * e * np.cos((u + 10) * np.pi / 4)) for u in np.linspace(-11.6, 11.4, 70)]), 0.62, 7), ('#96774f', '#7b5e3e', '#a58a5e')[k % 3], w=0.46)
    nu, nv = 30, 26; G = np.zeros((nu, nv, 3))   # la jaqueta
    for i in range(nu):
        for j in range(nv): u, v = i / (nu - 1) - 0.5, j / (nv - 1); w_ = 7.6 * (1 - 0.10 * v); G[i, j] = (3.0 + u * w_, 18.2 - 11.2 * v + 0.8 * (1 - 4 * u * u) * (v > 0) * 0.4, 3.5 + 0.55 * np.sin(u * 14 + 1) * (0.3 + v) - 1.2 * (1 - v) ** 3)
    G = esparraca(G, 0.14, 4, 3); g.posa('ja', graella(G[::-1]), '#4f5d74', w=0.72, rev='#2f3848', plec=0.5, pell=taques('#566580', '#3b475c', 2.0, 0.18, 4, 0.14, (0.8, 2.4, 1)))
    for e in (-1, 1): L = corba([(3.0 + 3.6 * e, 17.2, 3.2), (3.0 + 5.4 * e, 12.6, 4.2), (3.0 + 4.9 * e, 8.2, 4.4)], pas=7); g.posa(g.nom('m_'), tubm(L, np.linspace(1.5, 1.15, len(L)), 12), '#4f5d74', w=0.68, pell=taques('#566580', '#3b475c', 2.0, 0.18, 5, 0.14, (0.8, 2.4, 1))); anells(g, L, np.linspace(1.5, 1.15, len(L)), 2, 0.2)
    g.raya([(3.0, 17.4 - t * 9.6, 4.6) for t in np.linspace(0, 1, 9)], 0.34, marge=1.5); [reblo(g, g.nom('r_'), (3.7, y, 4.3), (0, 0, 1), '#b08a48', 0.42, 0.34) for y in (14.6, 12.0, 9.4)]; g.posa('pe', caixa((5.0, 10.0, 4.3), (1.2, 1.3, 0.25), 0.15, rot((0, 0, 1), 8)), '#8a5a3a', w=0.45, res=0.13); return g

def rasclet():
    """Un rasclet deixat a terra amb les pues cap amunt: algú el va deixar anar de cop."""
    g = T_('hort', 76, 42, 36, 18); a, b = qt(-11.4, 6.2, 0.6), qt(5.4, -3.4, 0.9); g.posa('ma', tubm(corba([a, (a + b) / 2 + A(0, 0.2, 0.5), b], pas=8), 0.52, 8), FU, w=0.5, pell=taques('#8d6c49', FU2, 1.6, 0.16, 4, 0.14, (2, 0.6, 2))); d = (b - a) / np.linalg.norm(b - a); n = np.cross(A(0, 1, 0), d); n /= np.linalg.norm(n); h = b + d * 0.4
    g.posa('tr', cares(rugos(caixa(h, (6.4, 0.62, 0.75), 0.2, base(np.cross(n, d), d) if False else np.c_[n, np.cross(d, n), d]), 0.08, 1.2, 3), 1.2, 0.12, 3, bloc=True), '#8a6846', w=0.6, res=0.17, pell=taques('#8d6c49', FU2, 1.8, 0.16, 5, 0.14, (2, 0.6, 2)))
    [g.posa(g.nom('p_'), con(h + n * x + A(0, 0.3, 0), h + n * (x + 0.1 * np.sin(x * 3)) + A(0, 3.4 + 0.3 * np.sin(x * 5), 0) + d * 0.5, 0.42, 0.16), '#a5835a', w=0.45, res=0.12) for x in np.linspace(-5.6, 5.6, 8) if abs(x - 2.4) > 0.5]; corda(g, g.nom('c_'), np.array([h - d * 0.1 + n * (0.9 * np.sin(t)) + d * (1.1 * np.cos(t)) + A(0, 0.75, 0) for t in np.linspace(-2.6, 2.6, 24)]), 0.36, '#a08a5a', w=0.35)
    R = g.rg; [g.posa(g.nom('k_'), cares(rugos(ovoide(qt(x, y, 0.3), (r, r * 0.6, r)), 0.14, 1.0, i), 1.2, 0.3, i), ('#5b4837', '#75604a')[i % 2], w=0.42, res=0.15) for i, (x, y, r) in enumerate(((10.6, 3.0, 1.3), (9.0, 5.0, 0.8), (-5.6, -3.4, 1.0), (-8.0, -1.6, 0.7), (1.0, 6.2, 0.8)))]
    for i in range(9): x, y = R.uniform(-6, 9), R.uniform(-1, 6); p = qt(x, y, 0.25); b_ = R.uniform(0, 6.28); g.posa(g.nom('t_'), tubm(corba([p, p + A(np.cos(b_), 0.2, np.sin(b_)) * 1.4, p + A(np.cos(b_), 0, np.sin(b_)) * 2.8], pas=4), 0.16, 5), ('#c4a464', '#a3854a')[i % 2], w=0.24)
    return g

def tardor():
    """Fulles de parra i de noguera que el vent ha arraconat."""
    g = T_('hort', 77, 40, 34, 17); R = g.rg; C_ = ('#b4632f', '#c98d3c', '#8a4726', '#7c6a35', '#a03f2a')
    for i in range(19): r = R.uniform(0, 1) ** 0.6; a = R.uniform(0, 6.28); x, y = 11 * r * np.cos(a), 6.8 * r * np.sin(a); b = R.uniform(0, 6.28); l = R.uniform(2.6, 4.4); d = A(np.cos(b), 0, np.sin(b)); p = qt(x, y, 0.25 + 0.25 * (i % 3)); fulla(g, g.nom('l_'), [p, p + d * l * 0.5 + A(0, 0.6, 0), p + d * l + A(0, 0.15, 0)], R.uniform(1.0, 1.5), C_[i % 5], A(-d[2], 0.12, d[0]), nervi=0.18, w=0.42, ona=0.12)
    B = corba([qt(-10, 3.0, 0.5), qt(-4, 0.8, 0.8), qt(3.0, 2.4, 0.7), qt(10.4, -1.2, 0.5)], pas=8); g.posa('br', tubm(B, np.linspace(0.6, 0.2, len(B)), 8), '#4d3826', w=0.48); return g

PALL = ('#cda957', '#a4803a', '#e2c67e', '#8a6a30')
def bala():
    """Una bala de palla mig desfeta: el lligam de l'esquerra ja no estreny."""
    g = fig(46, 36, gir=-20, cap=26); R = np.random.default_rng(12); c, h = A(0, 7.4, 0), A(12.6, 7.4, 8.0); T = rot((0, 0, 1), 1.5)
    def pell(V, N): n1 = soroll3(V * (0.16, 1.5, 1.5), 3); n2 = soroll3(V * (0.35, 3.4, 3.4), 7); t = st(-0.25, 0.3, 0.6 * n1 + 0.4 * n2)[:, None]; k = hexa(PALL[1]) + (hexa(PALL[0]) - hexa(PALL[1])) * t; return k + (hexa(PALL[2]) - k) * (0.5 * st(0.14, 0.34, n2))[:, None]
    est = lambda V: 1 - 0.10 * np.exp(-((V[:, 0] - 4.6) / 1.5) ** 2) - 0.04 * np.exp(-((V[:, 0] + 5.4) / 1.6) ** 2)
    g.posa('ba', rugos(rugos(caixa(c, h, 2.6, T), 0.42, 2.6, 3), 0.18, 0.9, 5).deforma(lambda P: np.c_[P[:, 0], c[1] + (P[:, 1] - c[1]) / est(P), P[:, 2] / est(P)], 2), PALL[0], w=1.0, res=0.2, pell=pell)
    for x, sq in ((4.6, 0.90), (-5.4, 0.975)): corda(g, g_n(g), np.array([(x + 0.25 * np.sin(t * 3), c[1] + sq * 7.75 * np.clip(1.28 * np.cos(t), -1, 1), sq * 8.35 * np.clip(1.28 * np.sin(t), -1, 1)) for t in np.linspace(0, 6.4, 90)]), 0.42, '#7a4f33', w=0.42)
    for i in range(64):   # brins que surten
        f = i % 4; x = R.uniform(-12.2, 12.2); p, d = ((x, 14.6, R.uniform(-6, 7.6)), (R.uniform(-1, 1), 0.7, R.uniform(-0.2, 0.9))) if f == 0 else ((x, R.uniform(1, 14), 7.9), (R.uniform(-1.2, 1.2), R.uniform(-0.5, 0.7), 0.8)) if f < 3 else ((12.4 * (1 if x > 0 else -1), R.uniform(1.5, 13.5), R.uniform(-5, 7.4)), (1 if x > 0 else -1, R.uniform(-0.4, 0.8), R.uniform(-0.2, 0.6)))
        p = A(*p); d = A(*d); d /= np.linalg.norm(d); l = R.uniform(1.6, 3.8); g.posa(g_n(g), tubm(corba([p - d * 0.4, p + d * l * 0.6, p + d * l + A(0, -0.3 * l, 0)], pas=4), np.linspace(0.2, 0.07, 9), 5), PALL[i % 4], w=0.32)
    for i in range(46): x = R.uniform(-11.6, 9); f = i % 2; y, z = (R.uniform(1.2, 13.4), 8.6) if f else (15.2, R.uniform(-5.6, 7.2)); l = R.uniform(1.6, 4.6); g.raya([(x + l * t, y + 0.3 * np.sin(t * 3 + i), z) for t in np.linspace(0, 1, 5)], 0.22, marge=1.4)
    for i in range(16): a = R.uniform(-1.9, 1.9); p = A(np.sin(a) * R.uniform(11, 16), 0.2, np.cos(a) * R.uniform(8.5, 12.5)); d = A(np.cos(i), 0, np.sin(i * 1.7)); g.posa(g_n(g), tubm(corba([p, p + d * 1.4 + A(0, 0.3, 0), p + d * 2.8], pas=4), 0.17, 5), PALL[i % 3], w=0.3)
    return g

_K = [0]
def g_n(g): _K[0] += 1; return 'bri%d' % _K[0]

CARB, CARB2, CARB3 = '#dc7a2c', '#a8491d', '#efa04a'
def cos_carbassa(o, R_, k=1.0, n=9): return torn([(r * k, y * k) for r, y in ((0, -7.6), (3.4, -8.2), (7.6, -7.2), (10.4, -3.4), (10.9, 0.8), (9.2, 5.2), (5.6, 7.6), (2.6, 7.5), (0, 6.2))], o, R_, ang=lambda a, r, y: 1 - 0.13 * (1 - np.abs(np.sin(n * a / 2))) ** 2.4)
def pell_carbassa(o, R_, n=9, k=1.0):
    def f(V, N): L = (V - o) @ R_ / k; a = np.arctan2(L[:, 0], L[:, 2]); u = (1 - np.abs(np.sin(n * a / 2))) ** 2; c = hexa(CARB) + (hexa(CARB2) - hexa(CARB)) * (0.85 * u)[:, None]; c = c + (hexa(CARB3) - c) * (0.55 * st(0.55, 0.95, np.abs(np.sin(n * a / 2))) * st(-0.3, 0.3, soroll3(L * (0.5, 0.12, 0.5), 4)))[:, None]; v = st(7.4, 5.4, np.hypot(L[:, 0], L[:, 2]) + 0.8 * soroll3(L * 0.5, 6)) * (L[:, 1] > 3); c = c + (hexa('#8a8a3a') - c) * (0.55 * v)[:, None]; return c * (1 - 0.24 * st(-3, -8, L[:, 1]))[:, None]
    return f

def carbassa(rota=0):
    """Una carbassa de concurs. rota: ja li han entrat un parell de cops."""
    g = fig(38, 30, gir=-18, cap=24); o, T = A(0, 8.0, 0), rot((0, 0, 1), -5) @ rot((0, 1, 0), 12); c = cos_carbassa(o, T); f = lambda *v: o + T @ A(*v)
    pe = pell_carbassa(o, T); cos_ = rugos(c, 0.07, 1.8, 3)
    if rota:   # li ha saltat un tros: es veu la polpa
        q0, n0 = toca(c, f(-3.4, 2.4, 0), T @ A(0, 0, -1)); X0 = base((0, 1, 0), n0); H = np.array([(-3.6, 0.6), (-2.2, 1.9), (-1.5, 3.3), (0.2, 2.5), (1.9, 3.0), (2.4, 1.2), (3.7, 0.1), (2.3, -1.2), (2.0, -2.9), (0.3, -2.1), (-1.4, -3.2), (-1.9, -1.4)]); H = H if np.sum(H[:, 0] * np.roll(H[:, 1], -1) - H[:, 1] * np.roll(H[:, 0], -1)) > 0 else H[::-1]
        cos_ = treu(cos_, placa(H, 1.9, q0 + n0 * 0.3, X0, r=0.05)); p0 = pe; pe = lambda V, N: (lambda q, d: p0(V, N) + (q - p0(V, N)) * st(-0.16, -0.34, d)[:, None])(hexa('#c9742a') + (hexa('#f2bd62') - hexa('#c9742a')) * st(-0.2, 0.25, soroll3(V * 0.9, 8))[:, None] * (0.55 + 0.45 * st(-2.0, -0.6, (V - q0) @ n0))[:, None], c(V.astype(f4)))
    g.posa('ca', cos_, CARB, w=1.05, res=0.19, brill=0.22, pell=pe)
    P = corba([f(0, 6.0, 0), f(0.4, 8.6, 0.2), f(1.9, 10.8, 0.6), f(3.9, 11.4, 0.4)], pas=8); g.posa('tj', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.25, 1], [2.0, 1.15, 1.0]), 9), '#7f7c42', w=0.85, pell=taques('#8a8648', '#5c5a2e', 1.2, 0.14, 4, 0.12, (0.5, 2.6, 0.5))); g.posa('tt', ovoide(P[-1], (0.95, 0.75, 0.95), base(P[-1] - P[-3], (0, 0, 1))), '#c7b782', w=0.55, res=0.12)
    fulla(g, 'fu', [f(-0.6, 7.2, 1.2), f(-3.6, 9.0, 3.4), f(-7.6, 7.4, 6.0)], 3.4, '#7a8a42', T @ A(0.55, 0.35, -0.6), nervi=0.26, w=0.7, ona=0.14, forma=((0, 0.2), (0.15, 0.75), (0.4, 1.0), (0.6, 0.72), (0.75, 0.8), (1, 0.05)))
    t = np.linspace(0, 1, 46); g.posa('ci', tubm(np.array([f(1.0 + 7.4 * u + 0.9 * np.sin(u * 17) * u, 7.6 - 3.4 * u * u + 0.9 * np.cos(u * 17) * u, 2.6 + 6.2 * u) for u in t]), np.linspace(0.34, 0.14, 46), 6), '#6f7a3c', w=0.45)
    if rota:
        for L in ([(0.2, 2.6), (2.0, 1.6), (3.0, 2.4), (4.8, 1.2), (6.0, 1.8)], [(-1.6, -0.6), (-0.4, -2.2), (-1.0, -3.8), (0.6, -5.4)], [(-5.4, 0.8), (-6.6, -0.6), (-6.4, -2.4)], [(-3.6, 5.4), (-2.8, 6.2)]): Q = np.array([toca(c, f(x, y, 0), T @ A(0, 0, -1)) for x, y in corba(L, pas=5)]); g.raya(Q[:, 0] + Q[:, 1] * 0.05, 0.5, marge=1.2, c='#2a0f08')
        [g.posa('ll%d' % i, ovoide(q0 + X0 @ A(x, y, -1.45), (0.42, 0.72, 0.28), X0 @ rot((0, 0, 1), a)), '#f6e8c0', w=0.4, res=0.08) for i, (x, y, a) in enumerate(((-1.3, 0.6, 20), (0.7, 1.0, -35), (0.1, -0.9, 70), (1.5, -0.3, 10)))]
        for i, (x, y, r) in enumerate(((-9.8, 6.4, 1.5), (-7.4, 9.0, 0.9))): g.posa('tr%d' % i, cares(rugos(ovoide(A(x, 0.5, y), (r, 0.5, r * 0.8), rot((0, 1, 0), 30 * i)), 0.1, 1.0, i), 1.0, 0.3, i), (CARB, '#f2bd62')[i], w=0.45, res=0.12)
    return g

def carbassa_bola():
    """La carbassa rodolant, vista per la cua."""
    g = Figura(gir=0, cap=8, U=34, y0=28, alt=36); o, T = A(0, 9, 0), rot((1, 0, 0), 62) @ rot((0, 1, 0), 10); k = 0.92; c = cos_carbassa(o, T, k); f = lambda *v: o + T @ (A(*v) * k); g.posa('ca', rugos(c, 0.07, 1.8, 3), CARB, w=1.1, res=0.17, brill=0.22, pell=pell_carbassa(o, T, k=k))
    P = corba([f(0, 6.0, 0), f(0.3, 8.0, 0.3), f(1.6, 9.4, 1.4)], pas=8); g.posa('tj', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.25, 1], [2.0, 1.25, 1.1]), 9), '#7f7c42', w=0.85, pell=taques('#8a8648', '#5c5a2e', 1.2, 0.14, 4, 0.12, (0.5, 2.6, 0.5))); g.posa('tt', ovoide(P[-1], (1.0, 0.8, 1.0), base(P[-1] - P[-3], (0, 0, 1))), '#c7b782', w=0.55, res=0.12)
    for i, a in enumerate((0.6, 2.9, 4.6)): d = A(np.sin(a), 0, np.cos(a)); fulla(g, 'fu%d' % i, [f(*(d * 1.6 + A(0, 7.0, 0))), f(*(d * 4.6 + A(0, 8.6, 0))), f(*(d * 7.4 + A(0, 7.0, 0)))], 1.9, ('#7a8a42', '#66763a')[i % 2], T @ A(d[2], 0, -d[0]), nervi=0.2, w=0.55, ona=0.12)
    return g

FA = dict(sala=sala, forat=forat, porta=porta, llum=llum, llum_c=lambda: llum(True), dalla=dalla, forcs=forcs, canyes=canyes, rasclet=rasclet, tardor=tardor, bala=bala, carbassa=carbassa, carbassa_t=lambda: carbassa(1), carbassa_b=carbassa_bola)
def fes(v): return FA[v]()
NOMS = {'sala_hort': 'sala', 'forat_hort': 'forat', 'porta_hort': 'porta', 'llum_nap': 'llum', 'llum_nap_c': 'llum_c', 'paret_dalla': 'dalla', 'paret_forcs': 'forcs', 'paret_canyes': 'canyes', 'terra_rasclet': 'rasclet', 'terra_tardor': 'tardor', 'roca_hort': 'bala', 'carbassa': 'carbassa', 'carbassa_tocada': 'carbassa_t', 'carbassa_bola': 'carbassa_b'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
