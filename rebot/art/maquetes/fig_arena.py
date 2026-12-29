# L'Arena: el clot on els senyors feien lluitar els presos per passar l'estona. Els senyors es van morir i encara hi són, asseguts a la grada, esperant que algú
# els entretingui. El clos és d'estaques clavades en un sòcol de pedra, amb vuit portes; a cada porta hi cremen dos braserons. Mateixa mida que les coses del camp.
from fig_eixam import *
from fig_camp import *

PE, PE2, PE3 = '#75685f', '#463c39', '#8f8173'          # pedra d'arena, torrada i bruta
SO, SO2 = '#6f5b49', '#4a3a30'                          # la sorra del peu
FU_, FU2 = '#6a4c3a', '#3a2822'
FE_, RO_ = '#5c5a60', '#7a4732'
OS_, OS2 = '#c4b596', '#85765e'
DRAP, DRAP2 = '#8a2a2c', '#47181e'
FOC_ = ('#ff7a1e', '#ffc24a', '#fff3c4')

pedf = lambda s=3, a=PE, b=PE2: taques(a, b, 2.6, 0.20, s, 0.16)
ferf = lambda s=3, t=0.3: taques(FE_, RO_, 1.8, t, s, 0.14)
FF = lambda s=3, **o: {**dict(w=0.85, brill=0.4, res=0.13, pell=ferf(s)), **o}
def pols(g, c, r, s, w=0.75): g.posa(g.nom('m_'), comu(cares(rugos(ovoide(c, r), 0.3, 2.0, s), 1.5, 0.2, s), TERRA), SO, w=w, res=0.18, pell=taques(SO, SO2, 2.0, 0.12, s, 0.2), ombra=0)
def bloc_(g, c, h, s, T=None, w=1.0, res=0.17): a, b = ((PE, PE2), ('#675b55', '#3d3433'), (PE3, '#5a4d47'))[s % 3]; g.posa(g.nom('k_'), cares(rugos(caixa(c, h, 0.45, T), 0.11, 1.3, s), 1.9, 0.16, s + 1, bloc=True), a, w=w, res=res, pell=pedf(s, a, b))
def rocs(g, L): [g.posa(g.nom('r_'), roc((x, r * 0.5, z), (r, r * 0.8, r * 0.9), 5 + i, 0.5), PE, w=0.75, res=0.12, pell=pedf(3 + i)) for i, (x, z, r) in enumerate(L)]
def fer(g, a, b, r=0.6, s=1, **o): g.posa(g.nom('i_'), con(A(*a), A(*b), r, r), FE_, **FF(s, w=0.7, **o))
def baules(g, P, m=2.0, w=0.62, s=1): cadena(g, g.nom('c_'), corba([A(*p) for p in P], pas=10), FE_, m, w=w, pell=ferf(s, 0.24))
def osset(g, a, b, r=0.62): os(g, g.nom('o_'), A(*a), A(*b), r, OS_)
def cap_(g, c, T, k=0.8, barra=False, ull=None): crani(g, g.nom('q_'), A(*c), T, k, OS_, w=0.85, ull=ull, barra=barra, pell=taques(OS_, OS2, 2.0, 0.26, 4, 0.12))

def estaca(v):
    """Un tronc esmolat a cops de destral, clavat al sòcol. N'hi ha que encara tenen companyia."""
    g = cosa(40, 36, gir=-10); s = 'abcd'.index(v); R = np.random.default_rng(20 + s)
    bloc_(g, (0, 2.5, 1.4), (7.4, 2.5, 5.0), 31 + 7 * s, rot((0, 1, 0), (-4, 3, 6, -2)[s]), 1.05)
    H = (35.0, 31.0, 24.0, 33.0)[s]; a, b = A((0.4, -0.6, 0.2, 0.0)[s], 2.0, -0.4), A((1.4, -1.8, 2.6, 0.6)[s], H, -1.4); d = (b - a) / np.linalg.norm(b - a); r0, r1 = 4.5, 3.9
    if v != 'c':
        t = b - d * 8.4; tros(g, a, t, r0, 5 + s, r1, 1.1, FU_, FU2)
        g.posa('pu', cares(rugos(con(t, b, r1 * 1.01, 0.25), 0.16, 1.4, s), 1.5, 0.5, s + 3, bloc=True), '#a07d58', w=1.0, res=0.14, pell=taques('#a88560', '#6b4d38', 1.8, 0.22, 6 + s, 0.14, (0.5, 3.0, 0.5)))
    else:   # la que algú va trencar volent-ne sortir
        t = b - d * 4.0; tros(g, a, t, r0, 9, r1, 1.1, FU_, FU2)
        for i in range(7): u = 0.9 * i; q = t + A(np.cos(u) * 2.2, 0, np.sin(u) * 2.2) - d * 1.0; g.posa(g.nom('e_'), con(q, q + d * R.uniform(2.6, 6.4) + A(np.cos(u), 0, np.sin(u)) * 0.6, 1.5, 0.12), '#a07d58', w=0.75, res=0.13)
    for y, k in ((0.24, 4.6), (0.50, 4.35)) if v != 'd' else ((0.30, 4.6),): c = a + (b - a) * y; g.posa(g.nom('an'), aro(c, k * 0.9, k + 0.75, 1.25, base(d, (0, 0.1, 1))), FE_, **FF(3 + s)); reblo(g, g.nom('rb'), c + A(0.6, 0, k + 0.8), A(0, 0, 1), '#9c968f', 0.75)
    if v == 'b': cap_(g, b - d * 6.6 + A(0.2, 0, 2.6), rot((0, 1, 0), -16) @ rot((0, 0, 1), 12) @ rot((1, 0, 0), 10), 0.94, True)
    if v == 'd': c = a + (b - a) * 0.66; corda(g, 'co', [c + A(np.sin(u) * 4.5, 0.5 * np.sin(2 * u), np.cos(u) * 4.5) for u in np.linspace(0, 2 * np.pi, 22)], 0.7, '#8d7350'); fulla(g, 'dr', [c + A(0.6, 0.4, 4.6), c + A(1.2, -4.6, 5.8), c + A(0.4, -9.4, 5.4), c + A(1.8, -14.4, 6.0)], 3.3, DRAP, (1, 0, 0.2), rev=DRAP2, plec=0.26, nervi=0, w=0.9, forma=((0, 0.6), (0.2, 0.95), (0.66, 0.9), (0.8, 1.0), (0.9, 0.5), (1, 0.8)), ona=0.16)
    if v == 'a': osset(g, (4.0, 5.8, 5.6), (7.6, 5.4, 3.0), 0.55)
    return g

def pilar():
    """El pilar d'una porta, amb el braser a dalt. El que hi van gravar ja no es llegeix; el drap, encara es veu de qui era."""
    g = cosa(70, 63, gir=-12, cap=20); pols(g, (0, -0.2, 1.0), (13.0, 1.2, 8.0), 4); y = 0.0; R = np.random.default_rng(3)
    for i, (m, h) in enumerate(((8.6, 2.6), (7.4, 1.6), (6.0, 5.4), (5.9, 5.2), (6.0, 5.4), (7.6, 1.7))): bloc_(g, (R.uniform(-0.2, 0.2), y + h, 0), (m, h - 0.05, m), 11 + i, rot((0, 1, 0), R.uniform(-3, 3)), 1.1); y += 2 * h
    c = A(0, y + 5.0, 0); g.posa('pe', torn([(0, 0), (4.4, 0), (3.0, 1.6), (2.4, 3.4), (3.4, 5.0), (0, 5.0)], (0, y - 0.2, 0)), FE_, **FF(2))
    g.posa('bo', treu(torn([(0, -1.2), (4.0, -0.9), (8.0, 1.8), (9.8, 5.6), (0, 5.6)], c), torn([(0, 0.8), (3.6, 1.0), (7.0, 3.2), (8.8, 6.6), (0, 6.6)], c)), FE_, **FF(4, w=1.05, res=0.16)); g.posa('vo', aro(c + A(0, 5.4, 0), 8.6, 10.4, 0.8), FE_, **FF(5))
    for i in range(6): a = 1.05 * i + 0.3; p = c + A(np.sin(a) * 9.8, 5.6, np.cos(a) * 9.8); punxa(g, p, A(np.sin(a) * 0.35, 1, np.cos(a) * 0.35), 0.75, i)
    for i in range(20): a = 2.4 * i; d = 7.0 * np.sqrt((i + 0.5) / 20); k = (i * 7) % 5; g.posa(g.nom('k_'), roc(c + A(np.sin(a) * d, 4.6 + 1.4 * (1 - d / 7), np.cos(a) * d), (1.6, 1.2, 1.5), i, 0.5), ('#2a2023', '#ff8a2a', '#3a2826', '#d2451c', '#241c20')[k], w=0.55, res=0.13, emet=0.9 if k in (1, 3) else 0)
    g.glow(c + A(0, 7.0, 6), 15, '#ff7a1e', 0.5); g.fanal(c + A(0, 9.0, 4), '#ff9a3c', 1.1, 26)
    fulla(g, 'dr', [A(0.2, 32.6, 6.8), A(0.0, 26.0, 7.6), A(0.6, 19.0, 7.4), A(-0.2, 11.0, 8.4)], 4.4, DRAP, (1, 0, 0), rev=DRAP2, plec=0.12, nervi=0, w=1.0, forma=((0, 0.95), (0.4, 0.92), (0.72, 1.0), (0.86, 0.94), (0.93, 0.42), (1, 0.7)), ona=0.10, pell=taques(DRAP, DRAP2, 2.4, 0.24, 5))
    cap_(g, (0.2, 32.0, 8.0), rot((1, 0, 0), 8), 0.92, False); baules(g, [(-7.6, 34.0, 5.0), (-9.4, 26.0, 7.0), (-8.6, 17.0, 7.6), (-10.6, 8.0, 9.0)], 2.0, s=4); g.posa('ma', anella((-10.8, 5.0, 9.4), 2.2, 0.6, (0.4, 0.3, 1)), FE_, **FF(8))
    rocs(g, ((12.6, 4.0, 1.7), (-14.0, 2.4, 1.4), (5.0, 11.0, 1.0))); return g

def porta():
    """La porta gran, mirant cap a dins. El rastell és a mig aire: a punt per deixar passar el que hi hagi a l'altra banda."""
    g = cosa(104, 88, gir=-6, cap=18); R = np.random.default_rng(8); pols(g, (0, -0.4, 2.0), (34.0, 1.4, 10.0), 6)
    g.posa('fo', caixa((0, 25.0, -5.0), (20.0, 26.0, 0.6), 0.1), '#0d0a0d', w=0, emet=0.9, res=0.3)
    for q in (-1, 1):
        y = 0.0
        for i, h in enumerate((3.6, 4.4, 4.2, 4.5, 4.2)): w = 7.6 + 0.8 * (i == 0) + R.uniform(-0.4, 0.4); bloc_(g, (q * (18.0 + w), y + h, R.uniform(-0.3, 0.3)), (w, h - 0.08, 6.4), 40 + i + 11 * (q > 0), rot((0, 1, 0), R.uniform(-1.5, 1.5)), 1.1, 0.19); y += 2 * h
    for i in range(9):   # l'arc, amb la dovella del mig més grossa
        a = np.pi * (i + 0.5) / 9; k = i == 4; c = A(25.4 * np.cos(a), 38.6 + 19.0 * np.sin(a), 0.2 + 1.2 * k); bloc_(g, c, (5.2 + 0.9 * k, 6.8 + 1.6 * k, 6.6 + 0.8 * k), 70 + 3 * i, rot((0, 0, 1), np.degrees(a) - 90), 1.1, 0.19)
    for q in (-1, 1): bloc_(g, (q * 30.0, 50.0, -0.6), (5.0, 7.0, 5.6), 90 + q, rot((0, 0, 1), -q * 5), 1.05, 0.19); bloc_(g, (q * 27.0, 62.4, -0.8), (6.6, 4.6, 5.4), 93 + q, rot((0, 0, 1), -q * 12), 1.05, 0.19)
    cap_(g, (0, 58.0, 9.2), rot((1, 0, 0), 10), 1.5, True, '#ff8a2a'); [g.posa(g.nom('bn'), tubm(corba([(q * 5.4, 62.6, 8.0), (q * 11.0, 64.0, 9.0), (q * 14.6, 70.0, 9.6), (q * 12.0, 76.6, 9.8)], pas=8), np.linspace(2.0, 0.15, 25), 10), OS2, w=1.0, res=0.14, pell=taques('#9b8b6e', '#5b4d3f', 1.6, 0.3, 5)) for q in (-1, 1)]
    for i in range(6): x = -15.0 + 6.0 * i; b = 25.0 + (2.0 if i == 4 else 0); g.posa(g.nom('v_'), caixa((x, (b + 60) / 2, 2.0), (0.95, (60 - b) / 2, 0.95), 0.15, rot((0, 1, 0), 45)), FE_, **FF(i)); g.posa(g.nom('u_'), con(A(x, b + 0.2, 2.0), A(x, b - 4.8, 2.0), 1.5, 0.08), '#96908e', **FF(i, pell=taques('#96908e', '#5a4c48', 1.8, 0.3, 5), brill=0.6))
    for y in (30.6, 39.6, 48.6): g.posa(g.nom('h_'), caixa((0, y, 3.2), (17.6, 1.05, 0.5), 0.2), FE_, **FF(int(y))); [reblo(g, g.nom('rb'), A(-15.0 + 6.0 * k, y, 3.8), A(0, 0, 1), '#a39c96', 0.62) for k in range(6)]
    baules(g, [(-17.4, 41.0, 7.0), (-20.4, 33.0, 8.0), (-19.4, 24.0, 8.2), (-22.4, 14.0, 9.0)], 2.2, s=2); osset(g, (6.0, 0.9, 11.0), (12.0, 0.8, 9.0)); cap_(g, (-8.6, 2.8, 9.8), rot((0, 1, 0), 30) @ rot((0, 0, 1), -20), 0.82); rocs(g, ((36.0, 7.0, 2.0), (-36.4, 6.0, 1.7), (2.0, 13.4, 1.1))); return g

# ---------- La grada ----------
def senyor(g, o, s, quin, gy=0.0, k=1.0):
    """Un dels que miren. Fa segles que no es mouen, però quan algú cau es nota que hi són."""
    T = rot((0, 1, 0), gy); q = lambda x, y, z=0.0: A(*o) + T @ (A(x, y, z) * k); c1, c2 = (('#4a2a34', '#26151d'), ('#3a3440', '#1e1a24'), ('#463829', '#261d17'), ('#2f3a3c', '#181f22'))[quin]; pl = taques(c1, c2, 2.6, 0.22, s, 0.18)
    g.posa(g.nom('co'), rugos(U(torn([(0, 0), (8.4, 0), (8.0, 3.0), (6.4, 8.0), (5.2, 13.0), (3.2, 16.6), (0, 17.0)], q(0, 0, -0.6), T, ) if k == 1 else ovoide(q(0, 8, 0), A(6.6, 9.2, 5.4) * k, T), ovoide(q(0, 3.4, 4.0), A(7.4, 3.6, 4.6) * k, T), k=1.6), 0.24, 2.2, s), c1, w=1.0, res=0.2, pell=pl)
    for j in (-1, 1): g.posa(g.nom('br'), rugos(U(con(q(5.0 * j, 13.0, 0), q(6.8 * j, 7.6, 2.4), 2.3 * k, 2.0 * k), con(q(6.8 * j, 7.6, 2.4), q(3.6 * j, 6.6, 7.4), 2.0 * k, 1.7 * k), k=0.7), 0.16, 1.8, s + j), c1, w=0.95, res=0.17, pell=pl); [g.posa(g.nom('di'), tubm(corba([q(3.2 * j + 0.8 * t, 6.4, 7.8), q(3.0 * j + 0.9 * t, 5.8, 9.4), q(2.8 * j + 0.9 * t, 4.0, 9.6)], pas=4), 0.36 * k, 6), OS_, w=0.5) for t in (-1, 0, 1)]
    h = q(0.0, 19.4, 1.8); L = T @ rot((1, 0, 0), 10) @ rot((0, 0, 1), (s % 3 - 1) * 9); cap_(g, h, L, 0.88 * k, True, '#ff9a3c')
    p = lambda x, y, z=0.0: h + L @ (A(x, y, z) * k)
    if quin == 0:   # la reina: una corona de ferro
        g.posa(g.nom('cr'), aro(p(0, 3.9, -0.4), 3.5 * k, 4.3 * k, 0.8, L), '#a07a3c', w=0.85, brill=0.5, res=0.13); [g.posa(g.nom('cp'), con(p(3.9 * np.sin(a), 4.2, 3.9 * np.cos(a) - 0.4), p(4.5 * np.sin(a), 8.0 + (a == 0) * 1.6, 4.5 * np.cos(a) - 0.4), 0.8 * k, 0.1), '#a07a3c', w=0.7, brill=0.5, res=0.12) for a in np.linspace(-1.8, 1.8, 5)]
    elif quin == 1:   # el prelat: caputxa
        nu, nv = 40, 16; V = np.zeros((nu, nv, 3))
        for i, a in enumerate(np.linspace(0, 2 * np.pi, nu)):
            for j, t in enumerate(np.linspace(0, 1, nv)): r = np.sqrt(max(0.0, 1 - t ** 2.4)); V[i, j] = p(5.9 * np.cos(a) * r, 0.2 + (6.8 if np.sin(a) > 0 else 6.6) * np.sin(a) * r + 3.4 * t ** 1.7, 3.6 - 9.0 * t)
        g.posa(g.nom('cx'), graella(V[::-1]), c1, rev='#0d090c', w=1.05, pell=pl); g.posa(g.nom('cv'), tubm(V[:, 0], 0.7 * k, 7), c2, w=0.8)
    elif quin == 2: g.posa(g.nom('ba'), torn([(0, 2.4), (7.6, 1.8), (8.0, 2.5), (4.2, 3.4), (3.8, 7.4), (3.0, 8.0), (0, 8.2)], h, L @ rot((0, 0, 1), -7)), '#2a2024', w=0.95, res=0.16); g.posa(g.nom('bc'), aro(p(-0.4, 4.2, 0), 3.9 * k, 4.3 * k, 0.55, L @ rot((0, 0, 1), -7)), DRAP, w=0.6, res=0.12)   # el que apostava
    else: [g.posa(g.nom('ca'), tubm(corba([p(j * 0.9 * i, 4.6, -0.6), p(j * (3.6 + 0.4 * i), 2.6, 0.4), p(j * (4.6 + 0.4 * i), -3.0, 1.0), p(j * (4.2 + 0.7 * i), -8.6 - i, 1.8)], pas=5), np.linspace(0.75, 0.25, 16) * k, 6), '#8a8378', w=0.55, res=0.13) for j in (-1, 1) for i in range(1, 4)]   # la vella: quatre cabells

def grada(v):
    """Un tros de grada amb els que hi seuen."""
    g = cosa(78, 44, gir=-6 if v != 'd' else 174, cap=20); bloc_(g, (-12.4, 2.8, 2.0), (12.2, 2.8, 9.4), 21, rot((0, 1, 0), 1), 1.05); bloc_(g, (12.6, 2.8, 2.0), (12.4, 2.8, 9.4), 25, rot((0, 1, 0), -1), 1.05)
    qui = {'a': ((-15, 0, 12), (0.4, 1, -4), (15.6, 2, -14)), 'b': ((-15.4, 3, 8), (15.0, 1, -10)), 'd': ((-15, 2, 6), (0, 0, 0), (15, 3, -5))}[v]
    for i, (x, q, gy) in enumerate(qui): senyor(g, (x, 5.4, 0), 4 + 3 * i + (v == 'b'), q, gy)
    if v == 'b': cap_(g, (0.6, 8.6, 3.0), rot((0, 1, 0), 34) @ rot((0, 0, 1), 26), 0.86); osset(g, (-3.4, 6.4, 6.6), (3.6, 6.4, 7.6)); g.posa('cp', treu(torn([(0, 0), (1.6, 0.1), (0.7, 0.8), (0.6, 2.2), (2.2, 3.4), (2.6, 5.6), (0, 5.6)], (-4.6, 5.6, 2.4), rot((0, 0, 1), -76)), torn([(0, 4.0), (2.0, 4.2), (2.3, 6.4), (0, 6.4)], (-4.6, 5.6, 2.4), rot((0, 0, 1), -76))), '#a07a3c', w=0.7, brill=0.5, res=0.11)
    return g

# ---------- El que queda a la sorra ----------
def armes():
    """Les armes de l'últim que va provar-ho. Ningú no les ha recollit: porten mala sort."""
    g = cosa(48, 38, gir=-14); pols(g, (0, -0.2, 1.0), (14.0, 2.0, 8.4), 5); d = A(0.20, 1, -0.10); d /= np.linalg.norm(d); p = A(-2.0, 1.2, -1.0); B = base(d, (0.2, 0.1, 1))
    g.posa('fu', placa([(-1.9, -2), (1.9, -2), (1.7, 15.6), (-1.7, 15.6)], 0.5, p, B, r=0.1, bisell=0.45), '#8f8d92', **FF(3, w=1.0, pell=taques('#96949a', RO_, 1.8, 0.24, 4, 0.12), brill=0.6)); g.posa('gu', cares(rugos(caixa(p + d * 16.4, (5.0, 0.9, 1.0), 0.3, B), 0.05, 1.2, 3), 1.4, 0.1, 3, bloc=True), '#8a6a38', w=0.95, brill=0.45, res=0.12); corda(g, 'pu', [p + d * 17.2, p + d * 19.4, p + d * 21.8], 0.95, '#5a3a30', w=0.8); g.posa('po', esfera(p + d * 23.4, 1.6), '#8a6a38', w=0.9, brill=0.5, res=0.12)
    T = rot((0, 1, 0), 18) @ rot((1, 0, 0), -38) @ rot((0, 0, 1), 10); o = A(8.6, 5.0, 4.0); g.posa('es', cares(rugos(ovoide(o, (7.6, 7.6, 1.7), T), 0.10, 1.4, 5), 1.8, 0.2, 5), '#6b3034', w=1.05, res=0.15, pell=taques('#7a3034', '#3e1a20', 2.0, 0.26, 6, 0.1)); g.posa('ev', anella(o, 7.4, 0.85, T @ A(0, 0, 1)), FE_, **FF(4)); g.posa('eb', ovoide(o + T @ A(0, 0, 1.6), (2.2, 2.2, 1.5), T), '#97928f', **FF(5)); [reblo(g, g.nom('rb'), o + T @ A(7.3 * np.sin(a), 7.3 * np.cos(a), 0.9), T[:, 2], '#a39c96', 0.6) for a in np.linspace(0, 5.5, 8)]
    [g.raya([o + T @ A(x, y, 1.95 - 0.022 * (x * x + y * y)) for x, y in L], 0.5, marge=1.2) for L in (((-5.6, 3.4), (-3.4, 2.0), (-3.8, 0.0), (-1.8, -1.6)), ((3.0, 5.0), (4.0, 3.0), (3.2, 1.8)))]
    tros(g, (-14.6, 1.0, 5.4), (-4.0, 1.9, 8.8), 0.75, 6, w=0.75, c='#8d6a4a', c2='#5a4030'); g.posa('ll', placa([(-1, 0), (1, 0), (2.4, 2.4), (0, 8.4), (-2.4, 2.4)], 0.5, A(-14.4, 1.0, 5.5), base(A(-1, -0.02, -0.32), (0, 1, 0.2)), r=0.1, bisell=0.4), '#96949a', **FF(7))
    cap_(g, (0.8, 2.6, 8.6), rot((0, 1, 0), -26) @ rot((0, 0, 1), 14), 0.78); rocs(g, ((15.6, 8.0, 1.2), (-10.0, 11.0, 1.0))); return g

def costelles():
    """El costellam d'alguna cosa molt grossa. El van fer sortir per la porta de baix i no hi va tornar."""
    g = cosa(66, 44, gir=-16); pols(g, (0, -0.4, 0.0), (21.0, 2.2, 9.4), 7); so = lambda P, r: g.posa(g.nom('n_'), tubm(corba([A(*p) for p in P], pas=8), r, 9), OS_, w=0.95, res=0.14, pell=taques(OS_, OS2, 2.2, 0.28, 5, 0.12))
    for i in range(8): x = -13.0 + 3.9 * i; g.posa(g.nom('es'), cares(rugos(U(ovoide((x, 1.8 + 1.4 * np.sin(i * 0.45), -5.0), (1.9, 1.5, 1.8)), con((x, 2.4, -5.0), (x - 0.8, 6.4 + 1.4 * np.sin(i * 0.45), -6.2), 0.8, 0.3), k=0.4), 0.1, 1.2, i), 1.4, 0.2, i), OS_, w=0.85, res=0.14, pell=taques(OS_, OS2, 2.0, 0.3, i))
    for i in range(6): x = -11.4 + 4.3 * i; h = (13.0, 17.0, 18.6, 17.6, 14.4, 7.0)[i]; so([(x, 2.6, -4.6), (x - 0.6, h * 0.7, -5.0), (x + 0.2, h, 0.6), (x + 1.2, h * 0.72, 5.8), (x + 1.8, 2.0 if i % 2 else 5.0, 8.0)] if i != 5 else [(x, 2.6, -4.6), (x + 0.8, 6.0, -4.4), (x + 2.2, 7.6, -2.0)], np.r_[np.linspace(1.35, 1.2, 17), np.linspace(1.15, 0.3, 16)] if i != 5 else np.linspace(1.3, 0.7, 17))
    T = rot((0, 1, 0), -34) @ rot((1, 0, 0), 16) @ rot((0, 0, 1), 10); cap_(g, (-20.6, 5.0, 5.6), T, 1.5, True); [g.posa(g.nom('bn'), tubm(corba([A(-20.6, 5, 5.6) + T @ A(*p) for p in ((5.0 * q, 4.6, 0), (9.6 * q, 6.4, -0.6), (12.6 * q, 11.0, 0.8))], pas=8), np.linspace(1.9, 0.12, 17), 9), '#9b8b6e', w=0.95, res=0.13, pell=taques('#9b8b6e', '#5b4d3f', 1.6, 0.3, 5)) for q in (-1, 1)]
    baules(g, [(-14.0, 3.0, 9.0), (-6.0, 0.9, 12.0), (2.0, 0.9, 11.0), (8.0, 0.9, 13.6)], 2.4, s=3); g.posa('mn', anella((10.8, 1.0, 14.0), 2.8, 0.75, (0.1, 1, 0.2)), FE_, **FF(6)); rocs(g, ((21.0, 5.0, 1.6), (17.0, 10.0, 1.1))); return g

FA = dict(pilar=pilar, porta=porta, armes=armes, costelles=costelles)
def fes(v): return FA[v]() if v in FA else estaca(v[-1]) if v[:3] == 'pal' else grada(v[-1])
NOMS = {'are_pal1': 'pala', 'are_pal2': 'palb', 'are_pal3': 'palc', 'are_pal4': 'pald', 'are_pilar': 'pilar', 'are_porta': 'porta', 'are_gent1': 'genta', 'are_gent2': 'gentb', 'are_gent3': 'gentd', 'are_armes': 'armes', 'are_costelles': 'costelles'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
