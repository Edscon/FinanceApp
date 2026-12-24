# El Pantà de l'Eixam: el que hi ha entre l'aigua i el fang. Canyes, barques que no tornen, passeres trencades,
# bolets que fan llum i ídols a qui encara porten coses. Mateixa mirada i mateixa mida que les peces del camp de nit.
from fig_camp import *
from fig_portes import CALID

PLA = rot((1, 0, 0), -90)   # per ajeure una placa a terra
CAN, CAN2, CAN3 = '#8a9652', '#62743c', '#a9a868'   # canya verda, fosca i seca
BOG, BOG2 = '#62523f', '#3b332b'                    # fusta xopa
AIG = ('#36584f', '#1b2d2f', '#a9dccb')             # aigua quieta: clara, fonda i el fil de llum
FANG, FANG2 = '#4f4c39', '#37362b'
VERD, VERD2 = '#6f8a3e', '#4f6a34'
OS_ = '#cbbd9d'

def xopa(c1=BOG, c2=BOG2, s=3, d=(0, 1, 0), tall=0.5, k=0.9):
    """Fusta xopa: la veta, i molsa a les cares que miren amunt."""
    f0 = fusta_(c1, c2, s, d)
    def f(V, N): c = f0(V, N); m = st(tall - 0.08, tall + 0.08, N[:, 1] * 0.75 + 0.5 * soroll3(V * 0.35, s + 5))[:, None]; v = hexa(VERD) + (hexa(VERD2) - hexa(VERD)) * st(0, 0.3, soroll3(V * 0.9, s + 9))[:, None]; return c + (v - c) * m * k
    return f

def pilo(g, a, b, r, s, r1=None, w=0.95, c=BOG, c2=BOG2, tall=0.5):
    """Un pal clavat al fang, amb la veta i la molsa."""
    a, b = A(*a), A(*b); d = b - a; g.posa(g.nom('f_'), cares(rugos(con(a, b, r, r if r1 is None else r1), 0.10 * r, 1.0, s), 1.2, 0.12, s, bloc=True), c, w=w, res=0.13, pell=xopa(c, c2, s, d, tall)); X = base(d, (0.2, 0.1, 1)); R = np.random.default_rng(s)
    for i in range(3): u = R.uniform(-0.8, 0.8); k = R.uniform(0.06, 0.5); g.raya([a + d * (k + t * 0.38) + X @ A(np.sin(u + 0.12 * np.sin(t * 6)), 0, np.cos(u)) * r * 0.97 for t in np.linspace(0, 1, 8)], 0.26, marge=0.9)

def bassal(g, cx, cz, rx, rz, s=1, c=AIG):
    """L'aigua quieta al peu de les coses: fosca, amb una vora de fang i un fil de llum a la banda de dalt."""
    T = np.linspace(0, 2 * np.pi, 80)[:-1]; f = lambda k: 1 + 0.10 * np.sin(2 * T + 1.7 * s + k) + 0.07 * np.sin(3 * T + s) + 0.05 * np.sin(5 * T + 2 * s + k) + 0.03 * np.sin(8 * T + s); P = lambda k, e: np.c_[np.cos(T) * rx * f(k) * e, np.sin(T) * rz * f(k) * e]
    def pell(V, N): d = np.hypot((V[:, 0] - cx) / rx, (V[:, 2] - cz) / rz); n = soroll3(V * (0.2, 1, 0.5), s + 3); return hexa(c[1]) + (hexa(c[0]) - hexa(c[1])) * np.clip(st(0.35, 1.0, d) + 0.4 * n, 0, 1)[:, None]
    g.posa(g.nom('w_'), rugos(placa(P(0.6, 1.12), 0.5, (cx, -0.32, cz), PLA, r=0.2), 0.10, 1.6, s), FANG, w=0.45, res=0.2, pla=0.55, pell=taques(FANG, FANG2, 2.4, 0.12, s, 0.16), ombra=0)
    g.posa(g.nom('w_'), placa(P(0, 1.0), 0.3, (cx, -0.06, cz), PLA, r=0.12), c[0], w=0.3, res=0.22, emet=0.25, pla=0.85, pell=pell, ombra=0)
    for a0, a1, k, w in ((2.05, 2.9, 0.78, 0.42), (1.55, 1.85, 0.82, 0.3), (5.0, 5.5, 0.84, 0.26)): t = np.linspace(a0, a1, 18); g.posa(g.nom('w_'), tubm(np.array([(cx + np.cos(a) * rx * k, 0.3, cz - np.sin(a) * rz * k) for a in t]), w * np.sin(np.linspace(0.1, np.pi - 0.1, 18)) ** 0.7, 6), c[2], w=0, emet=0.8, ombra=0)

def nenufar(g, x, z, r, a=0.0, flor=False):
    """Una fulla de nenúfar, amb el tall; i de vegades, la flor."""
    t = a + np.linspace(0.3, 2 * np.pi - 0.3, 22); P = [(0, 0)] + [(np.cos(u) * r, np.sin(u) * r * 0.9) for u in t]; g.posa(g.nom('nf_'), placa(P, 0.16, (x, 0.2, z), PLA, r=0.05), '#5f8a48', w=0.5, res=0.1, pla=0.5, pell=taques('#6a964e', '#446c3c', 1.2, 0.2, int(abs(x) * 7) % 50, 0.12))
    if flor:
        o = A(x + 0.2 * r, 0.5, z)
        for i in range(6): u = i * np.pi / 3 + 0.3; g.posa(g.nom('nf_'), ovoide(o + A(np.cos(u) * 0.55 * r, 0.25, np.sin(u) * 0.5 * r), (0.34 * r, 0.16 * r, 0.2 * r), rot((0, 1, 0), -np.degrees(u)) @ rot((0, 0, 1), 28)), '#e9dccb', w=0.4, res=0.07, emet=0.2)
        g.posa(g.nom('nf_'), esfera(o + A(0, 0.4, 0), 0.24 * r), '#e2b04a', w=0.35, res=0.06, emet=0.3)

def canya(g, p, h, R, cap=True, c=None):
    """Una canya: la tija, dues fulles llargues i, si en té, la cua de gat."""
    p = A(*p); a = R.uniform(0, 6.28); d = A(np.sin(a), 0, 0.4 * np.cos(a)) * R.uniform(0.04, 0.15) * h; c = c or (CAN, CAN2, CAN3)[int(R.integers(3))]
    C = corba([p, p + A(0, h * 0.5, 0) + d * 0.3, p + A(0, h, 0) + d], pas=6); g.posa(g.nom('y_'), tubm(C, np.linspace(0.36, 0.2, len(C)), 6), c, w=0.5, res=0.12)
    for s_ in (-1, 1):
        b = C[int(R.uniform(0.15, 0.5) * (len(C) - 1))]; l = h * R.uniform(0.42, 0.66); e = A(s_ * R.uniform(0.35, 0.75), 1.0, R.uniform(-0.1, 0.3)); e /= np.linalg.norm(e)
        fulla(g, g.nom('y_'), [b, b + e * l * 0.55, b + e * l * 0.85 + A(s_ * l * 0.28, -l * 0.10, 0.3)], 0.58, c, np.cross(e, (0, 0.1, 1)), nervi=0, w=0.42, plec=0.2, forma=((0, 0.55), (0.2, 1.0), (0.7, 0.72), (1, 0.03)))
    if cap: t = C[-1] - C[-3]; t /= np.linalg.norm(t); o = C[-1]; g.posa(g.nom('y_'), ovoide(o + t * 1.5, (0.66, 1.9, 0.66), base(t, (0, 0, 1))), '#5d3f2c', w=0.6, res=0.09, pell=taques('#6a4731', '#3f2a20', 0.8, 0.2, int(R.integers(50)), 0.1)); g.posa(g.nom('y_'), con(o + t * 3.2, o + t * 4.8, 0.13, 0.04), c, w=0.3, res=0.07)
    return C

def bolet_soca(g, p, r):
    """Un bolet de soca que fa llum, enganxat a la fusta."""
    p = A(*p); g.posa(g.nom('b_'), comu(torn([(0, -0.5), (r * 0.6, -0.42), (r, 0.0), (r * 0.86, 0.6), (r * 0.4, 1.0), (0, 1.1)], p, base(A(0, 1, 0.25), (0, 0, 1))), esfera(p, r * 2)), '#c9e86a', w=0.6, emet=0.35, res=0.12, pell=lambda V, N, p=p, r=r: hexa('#8fb548') + (hexa('#dff59a') - hexa('#8fb548')) * st(0.35, 1.0, np.hypot(V[:, 0] - p[0], V[:, 2] - p[2]) / r)[:, None]); g.glow(p, r * 2.4, '#b7f26a', 0.34)

def bolet(g, p, h, k, inc=(0.1, 0.3), llum=0.35):
    """Un bolet de peu que fa llum, com els de les roques del pantà."""
    p = A(*p); d = A(inc[0], 1, inc[1]); d /= np.linalg.norm(d); B = base(d); e = p + d * h; g.posa(g.nom('t_'), con(p - d * 0.4, e, 0.55 * k, 0.42 * k), '#d8cfae', w=0.65, res=0.08); g.posa(g.nom('k_'), torn([(0, 1.5 * k), (1.3 * k, 1.1 * k), (2.3 * k, 0.1 * k), (2.2 * k, -0.35 * k), (0, 0.0)][::-1], e, B, suau=False), '#c9e07a', w=0.8, res=0.09, emet=0.25); g.glow(e, 3.6 * k, '#b7f26a', llum); return e

def niu(g, c, r=4.4):
    """Un niu de branquillons amb tres ous: un ja s'ha obert."""
    c = A(*c); R = np.random.default_rng(4)
    g.posa(g.nom('n_'), rugos(treu(torn([(0, -0.9), (r * 0.8, -0.9), (r, -0.2), (r * 0.94, 0.9), (r * 0.7, 1.2), (0, 1.2)], c), ovoide(c + A(0, 1.3, 0), (r * 0.7, 1.3, r * 0.7))), 0.16, 0.7, 3), '#7b6548', w=0.85, res=0.11, pell=taques('#86704f', '#54432f', 0.7, 0.1, 5, 0.1, (0.6, 2.5, 0.6)))
    for i in range(16): a = R.uniform(0, 6.28); y = R.uniform(-0.5, 1.0); rr = r * (0.97 + 0.02 * y); l = R.uniform(0.5, 1.0); g.raya([c + A(np.sin(a + t * l) * rr, y + 0.25 * np.sin(t * 3 + i), np.cos(a + t * l) * rr) for t in np.linspace(0, 1, 7)], 0.24, marge=0.8)
    for i, (x, z, k) in enumerate(((-1.3, 0.0, 1.0), (1.2, -0.5, 0.95))): g.posa(g.nom('n_'), ovoide(c + A(x, 1.2, z), (1.15 * k, 1.5 * k, 1.15 * k), rot((0, 0, 1), 20 - 40 * i)), '#bfd6c4', w=0.55, res=0.08, brill=0.3, pell=taques('#c6dccb', '#7f9a8c', 0.5, 0.32, i + 2, 0.08))
    o = c + A(0.1, 1.0, 1.5); g.posa(g.nom('n_'), treu(ovoide(o, (1.15, 1.45, 1.15)), ovoide(o + A(0, 0.1, 0), (0.95, 1.25, 0.95)), pla(o + A(0, 0.25, 0), (0.3, -1, 0.2))), '#c6dccb', w=0.5, res=0.07, rev='#eef2e4')

def canyes():
    """Un niu amagat entre les canyes. Tres ous; un ja s'ha obert, i no se sap de què."""
    g = cosa(50, 41); R = np.random.default_rng(11); bassal(g, 0.5, 3.6, 14.0, 5.6, 2)
    L = [(-9.0, -1.6, 21), (-6.6, 0.6, 27), (-4.4, -2.0, 24), (-2.2, 0.2, 31), (0.4, -2.4, 26), (2.6, -0.4, 32), (5.0, -2.2, 23), (7.2, 0.4, 27), (9.4, -1.4, 20), (-8.6, 2.8, 14), (9.0, 3.0, 13)]
    for i, (x, z, h) in enumerate(L): canya(g, (x, 0, z), h, R, cap=i in (1, 3, 5, 7, 8))
    # una de trencada, que penja cap endavant
    C = corba([(-3.6, 0, 1.6), (-3.9, 9.0, 1.8), (-3.4, 12.6, 2.2), (-0.6, 12.0, 3.4), (2.0, 8.6, 4.6)], pas=7); g.posa('tr', tubm(C, np.linspace(0.36, 0.22, len(C)), 6), CAN3, w=0.5, res=0.12); t = C[-1] - C[-3]; t /= np.linalg.norm(t); g.posa('tc', ovoide(C[-1] + t * 1.5, (0.66, 1.9, 0.66), base(t, (0, 0, 1))), '#5d3f2c', w=0.6, res=0.09)
    sorra(g, (1.6, 0, 5.2), (6.6, 1.5, 3.6), 4, 0.8); niu(g, (1.6, 1.8, 5.4)); nenufar(g, -9.6, 6.6, 1.7, 0.4); nenufar(g, 10.4, 5.6, 1.4, 2.6); return g

def nansa():
    """Una nansa de vímet per a les anguiles. Fa temps que ningú la buida: a dins encara hi ha el que hi va entrar."""
    g = cosa(48, 37, gir=-14); R = np.random.default_rng(5); bassal(g, 1.0, 4.0, 15.0, 5.6, 5); sorra(g, (0.0, 0, 0.8), (10.4, 1.7, 4.4), 3, 0.85)
    T = rot((0, 1, 0), 16) @ rot((0, 0, 1), -80); c = A(-7.6, 5.2, 0.8); w = lambda x, y, z=0.0: c + T @ A(x, y, z)   # l'eix és la y de la nansa: ajaguda, amb la boca a la dreta
    per = [(0.9, 0.0), (3.1, 1.6), (4.4, 5.4), (4.7, 10.4), (4.3, 15.4)]; V1, V2 = '#a88c5c', '#6f5a3c'
    # l'esquelet del peix, a dins (es dibuixa primer: els vímets hi passen pel davant)
    S_ = [w(2.9, y, 0.9 + 0.2 * np.sin(y)) for y in np.linspace(3.4, 11.4, 9)]; g.posa('es', tubm(np.array(S_), 0.42, 6), OS_, w=0.55, res=0.08)
    for i, p in enumerate(S_[1:-1]):
        for s_ in (-1, 1): g.posa(g.nom('k_'), tubm(corba([p, p + T @ A(-0.9, 0.3, 0.9 * s_), p + T @ A(-2.4, 0.6, 0.7 * s_)], pas=4), 0.2, 5), OS_, w=0.36, res=0.07)
    g.posa('kc', ovoide(w(2.6, 12.6, 1.0), (1.0, 1.5, 0.9), T), OS_, w=0.6, res=0.08); g.posa('ku', esfera(w(2.0, 12.9, 1.75), 0.34), '#17131a', w=0, pla=1, res=0.06)
    for i in range(12): a = 2 * np.pi * (i + 0.5) / 12; g.posa(g.nom('v_'), tubm(corba([w(r_ * np.sin(a), y, r_ * np.cos(a)) for r_, y in per], pas=6), 0.32, 6), V1, w=0.5, res=0.1, pell=taques(V1, V2, 0.9, 0.2, i, 0.1))
    for y, r_ in ((1.7, 3.2), (5.4, 4.5), (10.4, 4.8), (15.2, 4.4)): g.posa(g.nom('v_'), anella(w(0, y, 0), r_ + 0.1, 0.4, T[:, 1]), '#8a7048', w=0.62, res=0.1)
    g.posa('ta', anella(w(0, 0.0, 0), 1.1, 0.3, T[:, 1]), '#8a7048', w=0.5, res=0.09)
    # el pal on està lligada, amb el suro i el pes
    pilo(g, (-12.6, 0, -1.8), (-13.6, 24.0, -2.2), 1.05, 4, 0.85); corda(g, 'co', corba([(-13.2, 17.4, -1.2), (-12.6, 12.0, -0.4), (-10.6, 7.6, 0.4), (-8.4, 5.6, 0.8)], pas=10), 0.3, '#a88f62', w=0.45)
    corda(g, 'c1', np.array([(-13.3 + 1.05 * np.sin(t * 2.2), 16.4 + 0.22 * t, -2.0 + 1.05 * np.cos(t * 2.2)) for t in np.linspace(0, 8, 70)]), 0.3, '#a88f62', w=0.4)
    g.posa('su', ovoide((10.6, 0.9, 6.4), (1.5, 1.0, 1.2), rot((0, 1, 0), 30)), '#b8926a', w=0.6, res=0.09, pell=taques('#c19b72', '#8a6a4a', 0.7, 0.2, 3, 0.1)); g.posa('sf', con((10.6, 1.0, 6.4), (8.4, 3.4, 4.4), 0.1, 0.1), '#a88f62', w=0.3, res=0.07)
    for i, (x, z, h) in enumerate(((9.6, -2.2, 19), (11.8, -0.8, 24), (13.6, -2.4, 17), (12.6, 1.2, 12))): canya(g, (x, 0, z), h, R, cap=i in (1, 2))
    nenufar(g, -6.4, 7.6, 1.6, 1.0); return g

def pal():
    """El pal on es lligaven les barques. Algú hi penja un fanal cada vespre, per si en torna alguna."""
    g = cosa(46, 39); R = np.random.default_rng(8); bassal(g, 0.8, 3.6, 12.6, 5.4, 7); pilo(g, (0, 0, 0), (0.9, 24.6, -0.4), 2.4, 3, 2.0, w=1.15)
    g.posa('ca', comu(ovoide((0.9, 24.4, -0.4), (2.1, 0.9, 2.1)), pla((0.9, 24.2, -0.4), (0, -1, 0))), BOG, w=0.8, res=0.12, pell=xopa(BOG, BOG2, 7, (0, 1, 0), 0.2))
    corda(g, 'c1', np.array([(0.35 + 0.02 * t + 2.5 * np.sin(t * 1.9), 8.6 + 0.2 * t, -0.15 + 2.5 * np.cos(t * 1.9)) for t in np.linspace(0, 16, 150)]), 0.42, '#a88f62', w=0.45)
    corda(g, 'c2', corba([(2.7, 9.2, 0.9), (4.6, 5.0, 2.6), (5.6, 1.0, 4.4), (8.4, 0.35, 5.6), (11.0, 0.3, 5.0)], pas=10), 0.38, '#a88f62', w=0.45)
    # el braç i el fanal
    tros(g, (0.8, 21.4, 0), (10.2, 23.8, 0.6), 0.78, 5, 0.62, w=0.8, c=BOG, c2=BOG2); tros(g, (0.9, 15.4, 0.2), (6.6, 22.6, 0.5), 0.56, 6, w=0.7, c=BOG, c2=BOG2)
    o = A(9.6, 13.4, 0.9); g.posa('cd', con((9.6, 23.4, 0.7), (9.6, 19.4, 0.9), 0.15, 0.15), FER, w=0.4, res=0.07); llanterna(g, 'l', o, rot((0, 1, 0), 20), 0.98, FER, CALID, 0.9, w=0.8)
    # l'anella de ferro, la tassa de llauna i els bolets
    g.posa('an', anella(A(-2.3, 12.4, 1.2), 1.5, 0.3, (0.9, 0, 0.45)), FER, w=0.6, brill=0.4, res=0.1, pell=ferro_(4)); g.posa('ag', con((-1.6, 13.8, 0.8), (-2.6, 13.9, 1.4), 0.28, 0.28), FER, w=0.5, res=0.08)
    T = rot((0, 0, 1), -8); c = A(-3.4, 17.6, 0.6); g.posa('ts', treu(torn([(0, -1.5), (1.25, -1.5), (1.45, 1.5), (0, 1.5)], c, T), torn([(0, -1.1), (1.0, -1.1), (1.2, 1.9), (0, 1.9)], c, T)), '#8b8d94', w=0.7, brill=0.5, res=0.09, rev='#3a3b42', pell=ferro_(6, 0.12)); g.posa('tn', tubm(corba([c + A(-1.3, 0.9, 0), c + A(-2.4, 0.4, 0), c + A(-2.3, -0.8, 0), c + A(-1.3, -1.0, 0)], pas=5), 0.2, 6), '#8b8d94', w=0.45, brill=0.4)
    g.posa('cl', con((-2.4, 19.4, 0.4), (-3.5, 19.7, 0.9), 0.2, 0.2), FER, w=0.4, res=0.07); g.posa('cf', con((-3.4, 19.6, 0.8), (-3.4, 19.0, 0.7), 0.09, 0.09), '#a88f62', w=0.3, res=0.06)
    bolet_soca(g, (-2.2, 4.0, 1.2), 1.9); bolet_soca(g, (-1.5, 6.6, 1.8), 1.3); bolet_soca(g, (2.4, 3.0, 1.4), 1.2)
    for i, (x, z, h) in enumerate(((-8.6, -1.4, 18), (-10.6, 0.6, 23), (-7.0, 1.6, 12))): canya(g, (x, 0, z), h, R, cap=i == 1)
    nenufar(g, 5.4, 7.2, 1.7, 2.2, flor=True); nenufar(g, -5.6, 6.6, 1.3, 0.8); return g

def bota_(g, p, T, k=1.0, col='#6a4a36'):
    """Una bota de cuir, dreta."""
    p = A(*p); w = lambda *v: p + T @ (A(*v) * k); g.posa(g.nom('bt_'), U(treu(con(w(0, 1.0, 0), w(-0.15, 6.4, -0.1), 1.45 * k, 1.65 * k), con(w(-0.1, 4.6, -0.1), w(-0.15, 7.0, -0.1), 1.25 * k, 1.4 * k)), ovoide(w(0.2, 1.1, 1.5), (1.4 * k, 1.15 * k, 2.6 * k), T), k=0.5 * k), col, w=0.8, res=0.09, rev='#2c1f1a', pell=taques(col, '#3f2b21', 1.0, 0.2, 4, 0.12))
    g.posa(g.nom('bt_'), comu(ovoide(w(0.2, 0.35, 1.5), (1.55 * k, 0.5 * k, 2.8 * k), T), pla(w(0, 0.75, 0), T[:, 1])), '#2c201c', w=0.6, res=0.08)
    for y in (2.6, 3.7): g.raya([w(1.5 * np.sin(a), y + 0.2 * np.cos(a * 2), 1.5 * np.cos(a)) for a in np.linspace(-1.2, 1.2, 9)], 0.24, marge=0.8)

def passera():
    """Una passera sobre pilons. Hi falten taulons just on algú hi va posar el peu; la bota encara hi és."""
    g = cosa(70, 43, gir=-8); R = np.random.default_rng(9); bassal(g, 0, 3.8, 28.0, 6.6, 3)
    for i, x in enumerate((-20.0, -7.0, 7.0, 20.0)):
        for z in (-3.4, 3.4): h = 9.6 + R.uniform(-0.4, 0.6) + (9.0 if (i, z) in ((0, -3.4), (3, -3.4)) else 2.6 if z < 0 else 0); pilo(g, (x + R.uniform(-0.4, 0.4), 0, z), (x + R.uniform(-0.6, 0.6), h, z + R.uniform(-0.3, 0.3)), 1.3, 3 + 2 * i + int(z > 0), 1.1, w=0.95)
    for z in (-3.4, 3.4): pilo(g, (-22.8, 8.1, z), (22.8, 8.0 + 0.4 * (z > 0), z), 0.85, 12 + int(z), w=0.85, tall=0.7)   # les bigues
    n = 14
    for i in range(n):
        if i in (5, 6): continue
        x = -21.0 + 42.0 * i / (n - 1); z1 = 1.4 if i == 4 else 5.0 + R.uniform(-0.3, 0.5); taulo(g, (x, 9.0, -4.9 + R.uniform(-0.4, 0.3)), (x + R.uniform(-0.3, 0.3), 9.0 + R.uniform(-0.1, 0.15), z1), 1.42, 0.46, 20 + i, n=(0, 1, 0), c=(BOG, '#6e5b45', '#57493a')[i % 3], c2=BOG2, trenc=(0, int(i in (4, 7))), w=0.85, claus=((0.0, 1.5),) + (((0.0, 8.3),) if i != 4 else ()))
    taulo(g, (-2.6, 8.6, 3.0), (-0.8, 0.8, 6.6), 1.4, 0.46, 41, n=(0.2, 0.5, 1), c='#6e5b45', c2=BOG2, trenc=(1, 0), w=0.85)   # el que va cedir
    bota_(g, (1.2, 9.4, 0.6), rot((0, 1, 0), 68), 0.92)
    # la corda de la barana i el drap
    C = corba([(-20.2, 17.4, -3.4), (-10, 13.6, -3.2), (0, 12.4, -3.0), (10, 13.6, -3.2), (20.2, 17.4, -3.4)], pas=12); corda(g, 'co', C, 0.34, '#a88f62', w=0.45); p = C[int(len(C) * 0.68)]
    fulla(g, 'dr', [p + A(0, 0.2, 0.2), p + A(0.3, -2.6, 0.5), p + A(-0.3, -5.2, 0.6)], 1.7, '#7a4a44', (1, 0, 0.2), rev='#4f2f2f', plec=0.2, nervi=0, w=0.7, forma=((0, 0.5), (0.2, 1.0), (0.75, 0.9), (0.9, 0.5), (1, 0.75)), ona=0.12)
    for i, (x, z, h) in enumerate(((-25.6, -1.6, 19), (-27.6, 0.6, 24), (-24.4, 1.4, 13), (25.6, -1.0, 22), (27.4, 1.0, 16))): canya(g, (x, 0, z), h, R, cap=i in (1, 3))
    nenufar(g, -13.0, 7.8, 1.8, 0.5); nenufar(g, -9.6, 8.6, 1.2, 2.0); nenufar(g, 14.6, 7.6, 1.7, 1.4, flor=True); return g

def barca():
    """La barca d'algú que va sortir a pescar de nit. El fanal encara crema, i la canya també hi és."""
    g = cosa(92, 62, gir=-12); R = np.random.default_rng(6); bassal(g, 0.0, 5.6, 35.0, 9.6, 4)
    T = rot((0, 0, 1), 11) @ rot((1, 0, 0), 15); c = A(0, 4.9, 0); w = lambda x, y, z=0.0: c + T @ A(x, y, z); up = T[:, 1]; a_, b_, c_ = 21.0, 6.4, 7.6
    fora = ovoide(c, (a_, b_, c_), T); dins_ = ovoide(c + up * 0.9, (a_ - 1.3, b_ - 0.6, c_ - 1.0), T); buc = comu(comu(treu(fora, dins_), pla(c + up * 1.4, up)), TERRA)
    g.posa('bu', cares(rugos(buc, 0.12, 1.4, 4), 1.6, 0.10, 5, bloc=True), BOG, w=1.2, res=0.2, rev='#2a2420', pell=xopa(BOG, BOG2, 4, T[:, 0], 0.62))
    g.posa('ai', comu(comu(dins_, pla((0, 2.9, 0), (0, 1, 0))), TERRA), AIG[1], w=0, res=0.22, pla=0.9, emet=0.3, ombra=0)
    # la vora, les quadernes de dins i les juntes de fora
    k_ = np.sqrt(1 - (1.4 / b_) ** 2); V = [w(a_ * k_ * np.cos(t), 1.4, c_ * k_ * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 33)]; g.posa('vo', comu(tub(V, 0.55, k=0.3), TERRA), '#4d4034', w=0.85, res=0.16, pell=xopa('#54463a', BOG2, 9, T[:, 0], 0.55))
    for u in np.radians((38, 62, 88, 114, 140)):
        P = [c + up * 0.9 + T @ A((a_ - 1.3) * np.cos(u), (b_ - 0.6) * np.sin(u) * np.sin(v), (c_ - 1.0) * np.sin(u) * np.cos(v)) for v in np.radians(np.linspace(176, 250, 14))]; P = [p for p in P if p[1] > 3.1]
        if len(P) > 3: g.raya(P, 0.5, marge=1.2)
    for v in np.radians((-10, -27, -45)):
        P = [w(a_ * np.cos(u), b_ * np.sin(u) * np.sin(v), c_ * np.sin(u) * np.cos(v)) for u in np.radians(np.linspace(10, 170, 40))]; P = [p for p in P if p[1] > 0.3]
        if len(P) > 3: g.raya(P, 0.36, marge=1.2)
    # els bancs, i un rem travessat que surt cap a l'aigua
    taulo(g, w(7.0, 0.5, -6.6), w(7.0, 0.5, 6.4), 1.6, 0.5, 31, n=up, c='#6e5b45', c2=BOG2, w=0.9); taulo(g, w(-6.0, 0.4, -6.9), w(-6.0, 0.4, 6.7), 1.6, 0.5, 33, n=up, c='#5c4d3c', c2=BOG2, w=0.9)
    r0, r1 = w(-12.5, 2.4, -7.6), A(-5.0, 0.6, 14.6); tros(g, r0, r1, 0.5, 8, 0.42, w=0.7, c='#8a7458', c2='#5a4a3a'); d = r1 - r0; d /= np.linalg.norm(d); taulo(g, r1 - d * 0.5, r1 + d * 6.4, 1.35, 0.4, 35, n=(0, 1, 0.1), c='#8a7458', c2='#5a4a3a', w=0.8)
    # la roda de proa, el ganxo i el fanal
    pilo(g, w(18.4, -1.6, 0), w(22.4, 7.8, 0), 1.0, 7, 0.75, w=0.95); t = w(22.4, 7.8, 0); g.posa('gx', tub([t + A(-0.2, -0.6, 0), t + A(1.4, 0.8, 0.2), t + A(3.0, 0.2, 0.4), t + A(3.1, -1.2, 0.4)], 0.3, k=0.2), FER, w=0.6, brill=0.4, res=0.09, pell=ferro_(3))
    o = t + A(3.1, -8.6, 0.4); g.posa('cd', con(t + A(3.1, -1.0, 0.4), o + A(0, 6.0, 0), 0.14, 0.14), FER, w=0.4, res=0.07); llanterna(g, 'l', o, rot((0, 1, 0), 16), 0.95, FER, CALID, 1.0, w=0.8)
    for i, (dx, l_) in enumerate(((-1.4, 2.6), (0.6, 3.4), (2.2, 1.8))): g.posa(g.nom('rf_'), tubm(np.array([(o[0] + dx - l_ / 2, 0.24, 6.4 + i * 1.3), (o[0] + dx, 0.24, 6.4 + i * 1.3), (o[0] + dx + l_ / 2, 0.24, 6.4 + i * 1.3)]), (0.08, 0.3, 0.08), 6), '#ffc56a', w=0, emet=0.9, ombra=0)
    # la canya de pescar, repenjada a popa, amb el fil i el suro
    p0, p1 = w(-9.0, 0.8, 1.6), A(-30.0, 27.0, -3.0); g.posa('cp', con(p0, p1, 0.4, 0.13), '#a9a060', w=0.6, res=0.1, pell=taques('#b3aa68', '#7d7444', 1.2, 0.2, 3, 0.1, (2.4, 0.6, 2.4))); s0 = A(-33.4, 0.5, 7.0); g.posa('fi', tubm(corba([p1, p1 + A(-1.6, -12.0, 4.0), s0 + A(0, 1.2, 0)], pas=10), 0.09, 5), '#d9d6c6', w=0.25, res=0.06)
    g.posa('s1', esfera(s0, 0.85), '#b8473a', w=0.55, res=0.07, brill=0.4); g.posa('s2', comu(esfera(s0, 0.9), pla(s0 + A(0, 0.15, 0), (0, 1, 0))), '#e6dfcf', w=0.4, res=0.07)
    for i, (x, z, h) in enumerate(((-24.6, -2.6, 22), (-27.0, -0.8, 28), (-29.4, -2.4, 19), (-22.6, 0.2, 15), (-30.6, 1.0, 13), (28.6, -3.0, 20), (30.6, -1.4, 14))): canya(g, (x, 0, z), h, R, cap=i in (1, 2, 5))
    nenufar(g, -14.0, 11.6, 2.0, 0.4); nenufar(g, -17.6, 13.0, 1.4, 2.2); nenufar(g, 9.6, 12.6, 1.9, 1.2, flor=True); nenufar(g, 14.0, 11.4, 1.3, 3.0); return g

def cabana():
    """Una cabana sobre pilons, torta de tant aguantar. Hi ha llum a dins, i algú que mira; la porta fa anys que està clavada."""
    g = cosa(92, 80, gir=-16); R = np.random.default_rng(12); bassal(g, 0.5, 5.4, 25.0, 9.0, 6)
    for i, (x, z) in enumerate(((-10.0, -5.6), (10.4, -5.6), (-10.4, 5.8), (10.0, 5.8))): pilo(g, (x * 1.12, 0, z * 1.1), (x, 15.6, z), 1.5, 3 + i, 1.25, w=1.0)
    pilo(g, (-11.2, 2.4, 6.4), (10.2, 12.6, 6.0), 0.62, 9, w=0.7); pilo(g, (11.0, 2.6, 6.4), (-10.2, 12.4, 6.0), 0.62, 10, w=0.7); pilo(g, (-11.4, 2.6, -5.6), (-10.6, 12.6, 5.6), 0.62, 11, w=0.7)
    T = rot((0, 0, 1), -4); o = A(0, 15.6, 0); w = lambda x, y, z=0.0: o + T @ A(x, y, z); H = 15.0; cx_, cz_, ax, az = 0.6, -0.8, 9.6, 6.0; zf = cz_ + az
    g.posa('em', cares(rugos(caixa(w(0, 0.6, 0.4), (13.6, 0.62, 8.6), 0.2, T), 0.08, 1.2, 3), 1.6, 0.08, 4, bloc=True), BOG, w=1.0, res=0.16, pell=xopa('#66553f', BOG2, 5, (0, 0, 1), 0.75))
    for x in np.arange(-11.5, 12.5, 2.5): g.raya([w(x, 1.25, -5.0), w(x + 0.1, 1.25, 9.0), w(x + 0.1, 0.1, 9.03)], 0.3, marge=1.0)
    # les parets, amb la finestra
    cos_ = caixa(w(cx_, 1.2 + H / 2, cz_), (ax, H / 2, az), 0.25, T); fin = caixa(w(4.0, 9.8, zf), (2.3, 2.5, 1.4), 0.1, T)
    g.posa('pa', cares(rugos(treu(cos_, fin), 0.10, 1.3, 6), 1.8, 0.08, 7, bloc=True), '#5f4f3d', w=1.15, res=0.18, rev='#1a1512', pell=xopa('#66553f', BOG2, 8, (0, 1, 0), 0.95, 0.5))
    for x in np.arange(-8.2, 10.4, 2.3):
        for y0, y1 in (((1.4, 7.0), (12.6, H + 1.0)) if 1.4 < x < 6.6 else ((1.4, H + 1.0),)): g.raya([w(x + 0.08 * np.sin(y), y, zf + 0.04) for y in np.linspace(y0, y1, 8)], 0.34, marge=1.0)
    for z in np.arange(-5.4, 5.0, 2.3): g.raya([w(cx_ - ax - 0.04, y, z + 0.08 * np.sin(y)) for y in np.linspace(1.4, H + 1.0, 8)], 0.34, marge=1.0)
    g.posa('fl', caixa(w(4.0, 9.8, zf - 1.1), (2.2, 2.4, 0.12), 0.02, T), '#e9f7a0', w=0, emet=1, res=0.12, ombra=0); g.posa('fq', comu(ovoide(w(5.0, 8.0, zf - 0.9), (1.25, 1.5, 0.2), T), caixa(w(4.0, 9.8, zf - 0.9), (2.2, 2.4, 0.4), 0.02, T)), '#16110f', w=0, pla=1, res=0.09, ombra=0)
    for sz in ((0.22, 2.5), (2.3, 0.22)): g.posa(g.nom('fm_'), caixa(w(4.0, 9.8, zf - 0.25), (sz[0], sz[1], 0.22), 0.05, T), '#3f342a', w=0.6, res=0.09)
    g.posa('fb', caixa(w(4.0, 7.0, zf + 0.3), (2.9, 0.3, 0.6), 0.1, T), '#4d4034', w=0.7, res=0.1); g.glow(w(4.0, 9.8, zf + 0.6), 7.0, '#d8f07a', 0.42)
    # la porta, clavada amb dues fustes
    g.posa('po', caixa(w(-4.4, 6.6, zf + 0.1), (2.6, 5.3, 0.3), 0.12, T), '#4a3d30', w=0.9, res=0.12, pell=fusta_('#4f4234', '#2f2721', 9)); [g.raya([w(x, 1.5, zf + 0.44), w(x, 11.7, zf + 0.44)], 0.28, marge=0.9) for x in (-5.3, -3.5)]
    n_ = T @ A(0, 0, 1); taulo(g, w(-7.8, 3.0, zf + 0.5), w(-1.0, 10.6, zf + 0.5), 0.95, 0.42, 51, n=n_, c='#75604a', c2=BOG2, claus=((0, 1.0), (0, 9.2)), w=0.85); taulo(g, w(-0.8, 3.4, zf + 0.95), w(-8.0, 9.8, zf + 0.95), 0.95, 0.42, 52, n=n_, c='#6a5744', c2=BOG2, claus=((0, 1.0), (0, 8.6)), w=0.85)
    # la teulada de canya, amb el carener
    yr = 1.2 + H + 6.6; ye = 1.2 + H - 1.2; fi = 41.0; Tf = T @ rot((1, 0, 0), fi); Tb = T @ rot((1, 0, 0), -fi); palla = lambda s_: (lambda f0: lambda V, N: (lambda c: c + (hexa('#5f7a3c') - c) * (0.55 * st(0.32, 0.5, soroll3(V * 0.3, s_ + 2)))[:, None])(f0(V, N)))(taques('#9a9060', '#5f5938', 1.5, 0.15, s_, 0.14, (2.6, 0.4, 0.5)))
    for nom, Ts, zc, s_ in (('tb', Tb, cz_ - 4.6, 4), ('tf', Tf, cz_ + 4.6, 7)): g.posa(nom, cares(rugos(caixa(w(cx_, (yr + ye) / 2, zc), (12.8, 0.85, 6.1), 0.35, Ts), 0.16, 1.2, s_), 1.3, 0.12, s_, bloc=True), '#8c8356', w=1.15, res=0.18, pell=palla(s_))
    Sf = lambda x, y, z: w(cx_, (yr + ye) / 2, cz_ + 4.6) + Tf @ A(x, y, z)
    for i, x in enumerate(np.arange(-12.0, 12.6, 1.25)): g.raya([Sf(x + 0.15 * np.sin(z + i), 0.9, z) for z in np.linspace(-5.6 + 1.6 * R.random(), 5.9, 7)], 0.3, marge=1.1)
    for i, x in enumerate(np.arange(-12.0, 12.6, 0.9)): l = R.uniform(0.8, 2.4); p0 = Sf(x, 0.2, 5.9); g.posa(g.nom('pl_'), con(p0, p0 + Tf @ A(R.uniform(-0.3, 0.3), -0.3, l), 0.3, 0.05), ('#9a9060', '#7d7648', '#aca272')[i % 3], w=0.36, res=0.09)
    Tg = T @ np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]], float); g.posa('gl', rugos(placa([(-az - 0.2, 0), (az + 0.2, 0), (0, 6.3)], 0.5, w(cx_ - ax + 0.2, 1.2 + H - 0.2, cz_), Tg, r=0.1), 0.08, 1.2, 4), '#5f4f3d', w=0.9, res=0.14, pell=xopa('#66553f', BOG2, 12, (0, 1, 0), 0.95, 0.4))
    pilo(g, w(-13.8, yr + 0.5, cz_), w(14.2, yr + 0.3, cz_), 0.85, 21, w=0.9, tall=0.3)
    # l'escala, amb un travesser de menys, i els peixos que s'eixuguen
    e0, e1 = A(8.4, 0, 14.6), w(7.4, 1.5, 9.2)
    for dx in (-1.7, 1.7): tros(g, e0 + A(dx, 0, 0), e1 + A(dx, 0.6, 0), 0.5, 5 + int(dx), 0.44, w=0.75, c='#75604a', c2=BOG2)
    for i, t in enumerate((0.16, 0.36, 0.56, 0.9)): p = e0 + (e1 - e0) * t; tros(g, p + A(-1.9, 0.2, 0), p + A(1.9, 0.2, 0), 0.36, 9 + i, w=0.65, c='#6a5744', c2=BOG2)
    p = e0 + (e1 - e0) * 0.74; tros(g, p + A(-1.9, 0.2, 0), p + A(-0.2, -0.5, 0.3), 0.36, 14, w=0.65, c='#6a5744', c2=BOG2)
    g.posa('pf', con(w(7.0, 13.4, zf + 0.5), w(9.6, 13.2, zf + 0.5), 0.12, 0.12), '#a88f62', w=0.3, res=0.07)
    for i, x in enumerate((7.5, 8.4, 9.2)): q0 = w(x, 13.3, zf + 0.6); l = 2.6 - 0.3 * i; g.posa(g.nom('px_'), ovoide(q0 + A(0, -l * 0.62, 0), (0.62, l * 0.6, 0.3), rot((0, 0, 1), 4 - 5 * i)), '#93a09a', w=0.5, res=0.08, brill=0.4, pell=taques('#9eaaa3', '#5f6f6c', 0.6, 0.2, i, 0.1)); g.posa(g.nom('px_'), placa([(-0.7, -0.9), (0, 0), (0.7, -0.9), (0, -0.5)], 0.14, q0 + A(0, -l * 1.15, 0), r=0.04), '#7d8a86', w=0.4, res=0.07)
    for i, (x, z, h) in enumerate(((-19.6, -2.0, 24), (-21.8, 0.4, 29), (-17.6, 1.6, 15), (20.4, -2.4, 26), (22.6, -0.4, 19), (-23.4, 3.0, 12))): canya(g, (x, 0, z), h, R, cap=i in (1, 3))
    nenufar(g, -13.0, 11.6, 1.9, 0.6); nenufar(g, -9.6, 12.8, 1.3, 2.4); nenufar(g, 17.0, 10.4, 1.7, 1.3, flor=True); return g

def bolet_gros():
    """El bolet gros. La gent del pantà hi penja coses perquè no creixi més. Ell creix igualment."""
    g = cosa(86, 74, gir=-12); R = np.random.default_rng(13); bassal(g, 1.0, 4.8, 19.0, 6.6, 8)
    P = [(0, 0, 0), (-1.2, 8.0, 0.2), (0.6, 17.0, 0.4), (2.4, 26.0, 0.2), (2.0, 31.0, 0)]; peu = comu(U(tub(P, (6.4, 4.8, 4.0, 3.5, 3.9), k=1.6), ovoide((0, 1.0, 0), (7.6, 3.4, 7.0)), k=2.0), TERRA)
    pp = lambda V, N: (lambda c: c + (hexa('#8fa07a') - c) * (0.6 * st(9.0, 1.0, V[:, 1]))[:, None])(taques('#d2cdb0', '#9a987e', 1.8, 0.18, 4, 0.14, (2.2, 0.35, 2.2))(V, N))
    g.posa('pe', rugos(peu, 0.14, 1.6, 5), '#cfcaae', w=1.2, res=0.2, pell=pp)
    for x, y0, y1 in ((-2.8, 4.0, 15.0), (1.6, 6.0, 19.0), (4.0, 10.0, 18.0)): g.raya([toca(peu, (x + 0.3 * np.sin(y * 0.5), y, 0), (0, 0, -1))[0] for y in np.linspace(y0, y1, 10)], 0.34, marge=1.2)
    o = A(1.4, 22.6, 0.3); g.posa('fa', torn([(0, 0.8), (3.6, 0.6), (5.6, -1.0), (6.3, -3.0), (5.4, -2.5), (4.4, -0.8), (3.2, 0.0), (0, 0.2)], o, rot((0, 0, 1), 4), ang=lambda a, r, y: 1 + 0.10 * np.sin(5 * a + 1) + 0.05 * np.sin(11 * a)), '#bfb894', w=0.85, res=0.14, pell=taques('#c8c19c', '#8c8868', 1.2, 0.2, 6, 0.12))   # la faldilla de quan era petit
    # el barret: un embut, amb les làmines per fora, que són les que fan llum
    c = A(2.0, 30.0, 0); T = rot((0, 0, 1), -6) @ rot((1, 0, 0), 8); per = [(0, 0.0), (3.6, 0.2), (8.0, 3.4), (13.0, 8.4), (17.4, 12.6), (18.2, 13.9), (17.2, 14.6), (12.6, 12.2), (7.0, 9.6), (0, 8.6)]
    ona = lambda a, r, y: 1 + (0.05 * np.sin(3 * a + 0.6) + 0.035 * np.sin(7 * a + 2)) * st(4.0, 16.0, r)
    def pc(V, N):
        q = (V - c) @ T; r_ = np.hypot(q[:, 0], q[:, 2]); a = np.arctan2(q[:, 0], q[:, 2]); dalt = (N @ T)[:, 1] > 0.25
        lam = hexa('#9fc95a') + (hexa('#ecffae') - hexa('#9fc95a')) * ((0.5 + 0.5 * np.sin(a * 46)) ** 2 * st(2.0, 9.0, r_))[:, None]
        sup = taques('#5b4a5e', '#3a3146', 2.6, 0.2, 7, 0.14)(V, N); sup = sup + (hexa('#9a8a78') - sup) * (st(0.30, 0.40, soroll3(V * 0.42, 9)) * st(6.0, 12.0, r_))[:, None]
        return np.where(dalt[:, None], sup, lam)
    g.posa('ba', torn(per, c, T, r=0.25, ang=ona), '#9fc95a', w=1.25, res=0.2, emet=0.28, brill=0.3, pell=pc)
    g.glow(c + A(0, 6.0, 9.0), 15.0, '#b7f26a', 0.30); g.glow(c + A(0, 2.0, 5.0), 8.0, '#dfff9a', 0.25)
    # les cordes, i el que hi han penjat: un os, una campaneta, un drap i dues plomes
    cc = lambda y: A(np.interp(y, [8, 17], [-1.2, 0.6]), y, 0.3); rr = 4.75
    corda(g, 'c1', np.array([cc(y) + A(rr * np.sin(t), 0, rr * np.cos(t)) for t, y in zip(np.linspace(0, 6.28 * 2.3, 150), np.linspace(11.6, 13.4, 150))]), 0.4, '#a88f62', w=0.45)
    P_ = [cc(12.4) + A((rr + 0.5) * np.sin(a), 0, (rr + 0.5) * np.cos(a)) for a in (-0.95, -0.3, 0.35, 1.0)]
    for i, (p, l) in enumerate(zip(P_, (3.0, 2.2, 2.6, 2.0))): g.posa(g.nom('fi_'), con(p, p + A(0, -l, 0.1), 0.1, 0.1), '#a88f62', w=0.3, res=0.06)
    os(g, 'p1', P_[0] + A(0, -3.0, 0.1), P_[0] + A(0.4, -7.4, 0.3), 0.4, OS_, w=0.55)
    q0 = P_[1] + A(0, -2.2, 0.1); g.posa('p2', torn([(0, 0.2), (1.4, 0.15), (1.8, 0), (1.85, 0.3), (1.4, 0.95), (1.1, 2.0), (0.8, 2.7), (0, 2.9)], q0 + A(0, -2.9, 0), rot((0, 0, 1), 8)), '#a07c3e', w=0.7, brill=0.5, res=0.09, pell=taques('#a98444', '#5d8272', 1.0, 0.22, 6, 0.13)); g.posa('p2b', esfera(q0 + A(0.3, -3.2, 0.2), 0.5), '#6d5a3c', w=0.45, res=0.07)
    q1 = P_[2] + A(0, -2.6, 0.1); fulla(g, 'p3', [q1, q1 + A(0.3, -2.6, 0.3), q1 + A(-0.3, -5.6, 0.4)], 1.5, '#8a3f3a', (1, 0, 0.2), rev='#5a2a2c', plec=0.2, nervi=0, w=0.65, forma=((0, 0.4), (0.2, 1.0), (0.75, 0.9), (0.9, 0.5), (1, 0.75)), ona=0.12)
    q2 = P_[3] + A(0, -2.0, 0.1); [fulla(g, g.nom('p4_'), [q2, q2 + A(0.5 * s_, -2.2, 0.3), q2 + A(1.4 * s_, -4.8, 0.4)], 0.8, ('#8f97b0', '#a9a08c')[s_ > 0], (1, 0, 0.3), nervi=0.2, w=0.42, plec=0.12, forma=((0, 0.10), (0.18, 0.10), (0.24, 0.7), (0.6, 1.0), (0.85, 0.7), (1, 0.05))) for s_ in (-1, 1)]
    bolet(g, (-9.8, 0, 3.4), 5.2, 1.6); bolet(g, (-12.6, 0, 1.2), 3.2, 1.0, (-0.1, 0.3)); bolet(g, (10.4, 0, 3.6), 6.6, 1.9, (-0.15, 0.3)); bolet(g, (13.4, 0, 1.6), 3.6, 1.1)
    for i in range(8): p = A(R.uniform(-14, 17), R.uniform(15, 29), R.uniform(6, 11)); g.posa(g.nom('es_'), esfera(p, 0.3), '#f4ffd4', w=0, emet=1, res=0.09, ombra=0); g.glow(p, 1.5, '#b7f26a', 0.6)
    for i, (x, z, h) in enumerate(((-16.6, -2.0, 20), (-18.4, 0.2, 14), (17.6, -2.2, 17))): canya(g, (x, 0, z), h, R, cap=i == 0)
    return g

def bolets():
    """Tres bolets de llum, de petit a gros. El petit ha crescut a dins d'un casc rovellat."""
    g = cosa(48, 39); R = np.random.default_rng(14); sorra(g, (0.4, 0, 1.2), (11.4, 1.8, 5.6), 3, 0.85)
    bolet(g, (-4.8, 0.9, 0.0), 15.5, 3.5, (-0.12, 0.2), 0.42); bolet(g, (2.6, 0.9, -1.2), 10.0, 2.6, (0.16, 0.25))
    T = rot((0, 0, 1), 26) @ rot((0, 1, 0), -24) @ rot((1, 0, 0), -10); c = A(6.8, 3.0, 4.6); up = T[:, 1]; w = lambda *v: c + T @ A(*v)
    casc = comu(comu(treu(ovoide(c, (4.1, 4.3, 4.3), T), ovoide(w(0, -0.5, 0), (3.5, 3.8, 3.7), T), caixa(w(-1.75, 0.2, 3.6), (1.2, 0.55, 1.8), 0.1, T), caixa(w(1.75, 0.2, 3.6), (1.2, 0.55, 1.8), 0.1, T)), pla(w(0, -2.2, 0), -up)), TERRA)
    g.posa('cs', rugos(casc, 0.07, 0.9, 3), FER, w=1.0, res=0.12, brill=0.3, rev='#191418', pell=ferro_(5, 0.02)); g.posa('cr', comu(tub([w(0, 4.4, -2.6), w(0, 4.75, 0), w(0, 3.9, 2.6), w(0, 1.4, 4.2)], 0.42, k=0.3), TERRA), FER, w=0.6, res=0.1, brill=0.35, pell=ferro_(8, 0.1))
    bolet(g, w(1.7, 0.1, 3.3), 4.6, 1.3, (0.35, 0.7), 0.3); pedres(g, ((-10.6, 3.4, 1.6), (11.6, 0.4, 1.3))); herba(g, ((-11.6, 0.6, 5, 5.0), (-0.6, 5.6, 4, 3.4), (12.6, 3.0, 4, 4.0)), ('#7d8f4c', '#5c7040', '#93a05c')); return g

def motxilla(g, c, T, k=1.0):
    """Una motxilla de cuir amb la tapa cordada i la manta enrotllada a sobre."""
    c = A(*c); w = lambda *v: c + T @ (A(*v) * k); CU, CU2 = '#6f4f38', '#43302a'
    g.posa(g.nom('mx_'), rugos(caixa(w(0, 0, 0), A(3.6, 4.0, 2.2) * k, 1.1 * k, T), 0.08, 1.0, 3), CU, w=1.0, res=0.12, pell=taques(CU, CU2, 1.4, 0.2, 4, 0.13))
    g.posa(g.nom('mx_'), rugos(caixa(w(0, 1.7, 1.5), A(3.3, 2.3, 1.1) * k, 0.8 * k, T), 0.06, 1.0, 5), '#7a5940', w=0.85, res=0.11, pell=taques('#7f5d43', CU2, 1.2, 0.2, 6, 0.13))
    for x in (-1.7, 1.7): g.posa(g.nom('mx_'), caixa(w(x, 0.6, 2.55), A(0.4, 2.3, 0.14) * k, 0.06, T), '#3f2c25', w=0.55, res=0.08); g.posa(g.nom('mx_'), caixa(w(x, -0.9, 2.7), A(0.55, 0.42, 0.12) * k, 0.05, T), '#9a8a5a', w=0.45, brill=0.5, res=0.07)
    a, b = w(-4.4, 5.0, 0.2), w(4.4, 5.0, 0.2); g.posa(g.nom('mx_'), rugos(con(a, b, 1.7 * k, 1.7 * k), 0.07, 0.9, 7), '#5d6a52', w=0.9, res=0.11, pell=taques('#64725a', '#3f4a3c', 1.0, 0.2, 8, 0.12))
    for x in (-2.4, 2.4): g.posa(g.nom('mx_'), anella(w(x, 5.0, 0.2), 1.78 * k, 0.2 * k, T[:, 0]), '#3f2c25', w=0.45, res=0.08)
    for e in (a, b): g.raya([e + T @ (A(0, np.sin(t) * (1.5 - 0.09 * t), np.cos(t) * (1.5 - 0.09 * t)) * k) for t in np.linspace(0, 12, 40)], 0.22, marge=0.8)
    return w

def tronc():
    """Un tronc caigut, ple de bolets de soca. Algú hi va repenjar la motxilla per descansar una estona; els bolets ja li han trobat les costures."""
    g = cosa(78, 45, gir=-10); R = np.random.default_rng(15); bassal(g, -3.0, 5.2, 27.0, 6.0, 9)
    a, b = A(-21.0, 4.6, -1.0), A(19.0, 5.4, 1.6); d = b - a; L = np.linalg.norm(d); d /= L; B = base(d, (0, 0, 1))
    f = treu(con(a, b, 4.7, 4.1), con(a - d * 1.0, a + d * 5.0, 3.4, 2.4)); f = comu(U(f, con(a + d * 13, a + d * 13 + A(-1.5, 7.0, -2.0), 1.5, 1.0), con(a + d * 28, a + d * 28 + A(2.2, 5.2, 2.6), 1.25, 0.85), k=0.8), TERRA)
    g.posa('t', S(lambda V: f(V) + (0.26 * soroll3(V * (0.12, 0.8, 0.8), 3) + 0.10 * soroll3(V * 0.9, 5)).astype(f4), f.lo - 0.5, f.hi + 0.5), BOG, w=1.2, res=0.2, rev='#15100f', pell=xopa('#665440', BOG2, 6, d, 0.5))
    g.posa('fo', ovoide(a + d * 1.4, (3.3, 0.5, 3.3), B), '#120c10', w=0, pla=1, ombra=0)
    for t0, t1, h in ((4.0, 15.0, 1.6), (9.0, 24.0, -1.2), (20.0, 33.0, 2.0), (26.0, 37.0, -0.6), (6.0, 12.0, -2.6)): g.raya([toca(f, a + d * t + A(0, h + 0.25 * np.sin(t * 0.7), 0), (0, 0, -1))[0] for t in np.linspace(t0, t1, 12)], 0.34, marge=1.2)
    for t, h, r in ((7.0, 0.6, 2.3), (10.4, -1.6, 1.5), (16.5, 1.0, 2.7), (19.6, -1.4, 1.7), (24.5, 0.5, 2.1), (30.5, -1.0, 1.4)): p = toca(f, a + d * t + A(0, h, 0), (0, 0, -1))[0]; bolet_soca(g, p + A(0, 0, 0.3), r)
    # la motxilla, repenjada, i el bastó
    Tm = rot((0, 1, 0), -14) @ rot((1, 0, 0), -14); wm = motxilla(g, (13.6, 4.5, 7.2), Tm, 0.95)
    bolet(g, wm(-2.2, 6.4, 0.6), 3.4, 1.1, (-0.2, 0.3), 0.3); bolet(g, wm(1.4, 6.5, 0.8), 2.4, 0.85, (0.2, 0.3), 0.3); bolet(g, wm(3.4, 0.6, 1.2), 2.6, 0.9, (0.7, 0.5), 0.3)
    tros(g, (21.6, 0, 6.4), (18.4, 17.6, 2.2), 0.5, 4, 0.4, w=0.7, c='#8a7458', c2='#5a4a3a')
    for i, (x, z, h) in enumerate(((-27.0, -2.2, 19), (-29.0, -0.2, 24), (-25.4, 1.4, 12), (25.4, -2.6, 21), (27.2, -0.6, 14))): canya(g, (x, 0, z), h, R, cap=i in (1, 3))
    nenufar(g, -15.0, 9.0, 1.8, 0.7); nenufar(g, -11.0, 9.8, 1.2, 2.0); nenufar(g, 2.0, 9.6, 1.6, 1.2); return g

FA = dict(canyes=canyes, nansa=nansa, pal=pal, passera=passera, barca=barca, cabana=cabana, bolet_gros=bolet_gros, bolets=bolets, tronc=tronc)
def fes(v): return FA[v]()
NOMS = {'panta_canyes': 'canyes', 'panta_nansa': 'nansa', 'panta_pal': 'pal', 'panta_passera': 'passera', 'panta_barca': 'barca', 'panta_cabana': 'cabana', 'panta_bolet_gros': 'bolet_gros', 'panta_bolets': 'bolets', 'panta_tronc': 'tronc'}
