# El que passa per terra mentre es juga: tolls, teranyines, focs i els orbes que giren al voltant de l'heroi.
from sala import *
from fig_sales import PAL
from fig_terres import T_, q

def toll(aigua):
    """Un bassal: una làmina prima, amb la vora irregular i el cel (el que n'hi ha) reflectit a dalt."""
    g = T_('panta', 71 if aigua else 72, 44, 38, 19); rx, rz = 15.0, 12.4 / K; f = lambda t: 1 + 0.06 * np.sin(3 * t + 0.7) + 0.045 * np.sin(5 * t + 2) + 0.02 * np.sin(9 * t); T = np.linspace(0, 2 * np.pi, 90)[:-1]; P = lambda k: np.c_[np.cos(T) * rx * f(T) * k, np.sin(T) * rz * f(T) * k]
    c = ('#3f8fae', '#1f4f70', '#8fd8e6') if aigua else ('#5c7034', '#2f3e24', '#a3b85c'); vora_ = lambda V: np.hypot(V[:, 0] / rx, V[:, 2] / rz) / f(np.arctan2(-V[:, 2] / rz, V[:, 0] / rx))
    def pell(V, N):
        d = vora_(V); n = soroll3(V * (0.16, 1, 0.12), 4) + 0.5 * soroll3(V * (0.4, 1, 0.3), 9); o = hexa(c[1]) + (hexa(c[0]) - hexa(c[1])) * np.clip(st(0.15, 0.95, d) + 0.5 * n, 0, 1)[:, None]
        ona = st(0.05, 0.02, np.abs(np.hypot((V[:, 0] - 3.4) / 1.0, (V[:, 2] - 3.0) * K) - 4.4 - 0.4 * n) / 6); return o + (hexa(c[2]) - o) * (0.55 * ona)[:, None]
    g.posa('v', placa(P(1.07), 0.35, (0, -0.35, 0), PLA, r=0.2), c[1], w=0.85, res=0.24, emet=0.25); g.posa('a', placa(P(1.0), 0.35, (0, 0.05, 0), PLA, r=0.2), c[0], w=0, res=0.2, emet=0.35, pell=pell)
    # la llum que hi rellisca: dues pinzellades clares a dalt a l'esquerra
    for i, (a0, a1, k, w) in enumerate(((2.0, 3.0, 0.78, 1.15), (1.62, 1.86, 0.80, 0.8), (5.2, 5.8, 0.84, 0.6))): t = np.linspace(a0, a1, 22); g.posa('l%d' % i, tubm(np.array([(np.cos(a) * rx * k, 0.45, -np.sin(a) * rz * k) for a in t]), w * np.sin(np.linspace(0.1, np.pi - 0.1, 22)) ** 0.7, 8), '#e6f8fb' if aigua else '#d3dc9a', w=0, emet=0.9 if i < 2 else 0.6, ombra=0)
    R = np.random.default_rng(6)
    if aigua:
        for i, (x, y, r_) in enumerate(((-3.6, 5.0, 2.2), (6.4, -5.2, 1.7))): g.posa('o%d' % i, anella(q(x, y, 0.4), r_, 0.16, (0, 1, 0)), '#bdeef6', w=0, emet=0.8, ombra=0)
        for i, (x, y, r_) in enumerate(((17.6, 5.2, 1.0), (-16.6, -7.2, 1.2), (13.4, 11.6, 0.8))): g.posa('g%d' % i, ovoide(q(x, y, 0.1), (r_, 0.4, r_ * 1.1)), c[0], w=0.7, res=0.12, brill=0.9)
    else:
        for i, (x, y, r_) in enumerate(((-4.0, 4.0, 1.5), (-1.2, 6.2, 0.9), (6.6, -3.6, 1.8), (9.0, -1.0, 0.9), (3.4, -6.8, 1.1))): g.posa('b%d' % i, comu(esfera(q(x, y, -0.2), r_), pla(q(0, 0, 0.1), (0, -1, 0))), '#8a9e4c', w=0.7, res=0.12, brill=1.0, pell=taques('#96ab56', '#5c7034', 1.4, 0.3, i))
        [fulla(g, 'f%d' % i, [q(x, y, 0.5), q(x + 1.9 * np.cos(a), y + 1.5 * np.sin(a), 0.9), q(x + 3.8 * np.cos(a), y + 3.0 * np.sin(a), 0.5)], 1.25, col, (-np.sin(a), 0, -np.cos(a)), rev='#4a5a2a', w=0.7) for i, (x, y, a, col) in enumerate(((-10.0, 1.0, 0.6, '#8f8a3a'), (5.0, 6.8, 2.6, '#7a5f2c')))]
    return g

def cera():
    """La cera que deixa la Vetlladora: gruixuda, amb la vora arrodonida en llengües i un tros de ble que encara crema."""
    g = T_('preso', 74, 44, 38, 19); rx, rz = 15.0, 12.4 / K; T = np.linspace(0, 2 * np.pi, 110)[:-1]; f = lambda t: 1 + 0.05 * np.sin(2 * t + 0.4) + 0.075 * np.sin(6 * t + 1.1) + 0.04 * np.sin(9 * t + 2); P = lambda k: np.c_[np.cos(T) * rx * f(T) * k, np.sin(T) * rz * f(T) * k]
    vora_ = lambda V: np.hypot(V[:, 0] / rx, V[:, 2] / rz) / f(np.arctan2(-V[:, 2] / rz, V[:, 0] / rx)); c = ('#d3c4a2', '#9c8460', '#f3ead2')
    def pell(V, N):
        d = vora_(V); n = soroll3(V * (0.13, 1, 0.10), 5); o = hexa(c[1]) + (hexa(c[0]) - hexa(c[1])) * np.clip(st(1.08, 0.72, d) + 0.35 * n, 0, 1)[:, None]
        cl = st(0.10, 0.0, np.abs(d - 0.52 - 0.12 * n)) * 0.7 + st(0.06, 0.0, np.abs(d - 0.30 + 0.10 * n)) * 0.6; return o + (hexa(c[2]) - o) * np.clip(cl, 0, 1)[:, None]
    g.posa('b', placa(P(1.05), 0.5, (0, -0.3, 0), PLA, r=0.3), '#7d6238', w=0.9, res=0.24, emet=0.12); g.posa('a', placa(P(1.0), 0.9, (0, 0.15, 0), PLA, r=0.5), c[0], w=0, res=0.2, brill=0.5, emet=0.2, pell=pell)
    # una segona capa, més petita, de quan se'n va tornar a vessar a sobre
    f2 = lambda t: 1 + 0.10 * np.sin(5 * t + 0.6) + 0.06 * np.sin(3 * t + 2.2) + 0.04 * np.sin(8 * t); Q = np.c_[np.cos(T) * 8.6 * f2(T), np.sin(T) * 7.0 / K * f2(T)]
    def pell2(V, N):
        d = np.hypot((V[:, 0] + 3.4) / 8.6, (V[:, 2] + 2.0) / (7.0 / K)); return hexa('#c2a676') + (hexa('#f1e6c9') - hexa('#c2a676')) * np.clip(st(1.12, 0.55, d) + 0.3 * soroll3(V * (0.2, 1, 0.15), 8), 0, 1)[:, None]
    g.posa('a2', placa(Q, 0.9, (-3.4, 0.95, -2.0), PLA, r=0.45), '#ece0c0', w=0.65, res=0.18, brill=0.7, emet=0.2, pell=pell2)
    g.posa('g1', comu(ovoide(q(7.4, 4.6, 0.6), (2.5, 0.8, 2.6)), pla(q(0, 0, 0.5), (0, -1, 0))), c[2], w=0.55, res=0.14, brill=0.8, emet=0.15)
    for i, (x, y, r_) in enumerate(((17.4, 3.0, 1.0), (-17.0, 5.4, 0.8), (-13.6, -10.0, 1.1))): g.posa('d%d' % i, ovoide(q(x, y, 0.15), (r_, 0.5, r_ * 1.15)), c[0], w=0.7, res=0.12, brill=0.8)
    t = q(-4.4, -0.6, 1.8); g.posa('ble', tubm(corba([t, t + A(0.2, 0.9, 0), t + A(0.75, 1.7, 0.1)], pas=6), 0.30, 7), '#2a201c', w=0.6, res=0.09)
    u = t + A(0.8, 1.7, 0.2); g.posa('fl', placa([(-0.75, 0.2), (-0.9, 1.0), (-0.35, 2.0), (0.15, 3.5), (0.45, 2.1), (0.95, 1.2), (0.7, 0.2), (0, -0.2)], 0.12, u, r=0.03, suau=True), '#ff9a34', w=0.7, emet=1, res=0.08, ombra=0); g.posa('fi', placa([(-0.35, 0.3), (-0.3, 1.1), (0.08, 2.0), (0.4, 1.1), (0.3, 0.3)], 0.12, u + A(0, 0.05, 0.2), r=0.03, suau=True), '#ffe7a6', w=0, emet=1, res=0.08, ombra=0); g.glow(u + A(0, 1.2, 0), 5.2, '#ffb052', 0.42)
    return g

def teranyina():
    """Fils que surten del mig i voltes que hi pengen."""
    g = T_('cripta', 73, 46, 42, 21); R = g.rg; n = 10; A_ = np.linspace(0, 2 * np.pi, n + 1)[:-1] + R.uniform(-0.13, 0.13, n); L = R.uniform(14.4, 17.6, n); p = lambda i, r: q(np.cos(A_[i % n]) * r * L[i % n] / 15, np.sin(A_[i % n]) * r * 0.88 * L[i % n] / 15, 0.5 + 1.1 * np.sin(np.pi * min(r / 15, 1)))
    for i in range(n): g.posa('r%d' % i, tubm(np.array([p(i, r) for r in np.linspace(0.2, 15, 12)]), np.linspace(0.44, 0.30, 12), 7), '#e8edf6', w=0.75, emet=0.5)
    for j, r in enumerate((2.6, 5.0, 7.6, 10.4, 13.2)):
        for i in range(n):
            if j == 4 and i in (2, 7): continue
            a, b = p(i, r), p(i + 1, r); m = (a + b) / 2 * (0.86, 1, 0.86); g.posa('v%d_%d' % (j, i), tubm(corba([a, m - A(0, 0.35, 0), b], pas=5), 0.27, 6), '#dbe3f0', w=0.6, emet=0.5)
    for i, (k, r) in enumerate(((1, 7.6), (4, 10.4), (6, 5.0), (8, 13.2))): g.posa('g%d' % i, esfera(p(k, r) + A(0, 0.3, 0), 0.62), '#bfeaf6', w=0.5, res=0.1, brill=1.0, emet=0.3)
    return g

# Llengües de foc, dibuixades de cara: contorn en unitats de l'alçada
FOCS = {1: [(-0.20, 0.0), (-0.40, 0.16), (-0.40, 0.38), (-0.22, 0.56), (-0.20, 0.72), (0.06, 1.0), (0.05, 0.74), (0.22, 0.56), (0.40, 0.36), (0.36, 0.12), (0.18, 0.0)],
        2: [(-0.20, 0.0), (-0.42, 0.18), (-0.36, 0.40), (-0.42, 0.66), (-0.20, 0.52), (-0.08, 0.72), (0.14, 1.0), (0.12, 0.70), (0.30, 0.50), (0.42, 0.62), (0.40, 0.26), (0.20, 0.0)],
        3: [(-0.18, 0.0), (-0.38, 0.18), (-0.34, 0.42), (-0.12, 0.62), (-0.18, 0.80), (-0.10, 1.0), (0.14, 0.76), (0.20, 0.54), (0.40, 0.64), (0.38, 0.30), (0.20, 0.0)]}

def foc(i, cols, vora_):
    """Una llengua de foc de tres colors, amb la vora fosca."""
    g = Figura(gir=0, cap=0, U=22, y0=23, px=30, alt=26); h = 20.0; F = np.array(FOCS[i])
    for j, (c, k, y) in enumerate(((cols[0], 1.0, 0.0), (cols[1], 0.70, 0.35), (cols[2], 0.40, 0.7))): g.posa('f%d' % j, placa(F * h * (k, k), 0.12, (0.06 * j, y, 0.3 * j), r=0.03, suau=True), c, w=1.5 if j == 0 else 0, emet=1, res=0.09, ombra=0)
    g.posa('s', ovoide((h * (0.30 if i != 2 else -0.28), h * 0.86, 0), (0.75, 1.0, 0.3), rot((0, 0, 1), -20)), cols[1], w=0.9, emet=1, res=0.09, ombra=0); return g

def orbe():
    g = Figura(gir=0, cap=0, U=14, y0=7, px=40, alt=14); g.posa('o', esfera((0, 0, 0), 4.6), '#5fe0f6', w=1.5, res=0.12, brill=1.0, emet=0.35, pell=taques('#9df1ff', '#2a8fbc', 3.0, 0.34, 4)); g.glow((0, 0, 3), 6.6, '#8af0ff', 0.55); return g

ROIG, BLAU_ = ('#e23a1c', '#ff8a2a', '#ffe08a'), ('#1f78d6', '#45d6f6', '#ecffff')
def fes(v):
    if v[:3] == 'foc': return foc(int(v[-1]), BLAU_ if 'blau' in v else ROIG, None)
    return {'llot': lambda: toll(False), 'aigua': lambda: toll(True), 'cera': cera, 'teranyina': teranyina, 'orbe': orbe}[v]()

NOMS = {'toll_llot': 'llot', 'toll_aigua': 'aigua', 'toll_cera': 'cera', 'teranyina': 'teranyina', 'foc1': 'foc1', 'foc2': 'foc2', 'foc3': 'foc3', 'focblau1': 'focblau1', 'focblau2': 'focblau2', 'focblau3': 'focblau3', 'orbe': 'orbe'}
