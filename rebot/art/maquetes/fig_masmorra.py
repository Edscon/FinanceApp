# La masmorra dels safirs: una presó de sota terra que algú va tapiar amb els presos a dins. Hi queda el ferro, la pedra i els ossos;
# i els fanals dels carcellers, que cremen amb els safirs que van anar a buscar. Mateixa mirada i mateixa mida que les coses del camp.
from fig_eixam import *
from fig_camp import *
from fig_icones27 import gema

PE, PE2, PE3 = '#5d626f', '#3a3e4a', '#777c8a'          # la pedra d'aquí: freda i sense molsa
PO, PO2 = '#3f424c', '#2a2d36'                          # la pols
FE_, RO_ = '#5a5f6b', '#74493a'                         # ferro i rovell
OS_, OS2 = '#b9ae96', '#7f7564'
BL, BL2, BL3 = '#2f8dff', '#7fd0ff', '#eefaff'          # el foc dels safirs
FRED_ = (BL, BL2, BL3)
DRAP, DRAP2 = '#7a2a2e', '#431a20'

pedf = lambda s=3, a=PE, b=PE2: taques(a, b, 2.6, 0.18, s, 0.16)
ferf = lambda s=3, t=0.3: taques(FE_, RO_, 1.8, t, s, 0.14)
FF = lambda s=3, **o: {**dict(w=0.85, brill=0.4, res=0.13, pell=ferf(s)), **o}

def pols(g, c, r, s, w=0.75): g.posa(g.nom('m_'), comu(cares(rugos(ovoide(c, r), 0.3, 2.0, s), 1.5, 0.2, s), TERRA), PO, w=w, res=0.18, pell=taques(PO, PO2, 2.0, 0.12, s, 0.2), ombra=0)
def bloc_(g, c, h, s, T=None, w=1.0, res=0.17): a, b = ((PE, PE2), ('#535866', '#333743'), (PE3, '#4a4f5c'))[s % 3]; g.posa(g.nom('k_'), cares(rugos(caixa(c, h, 0.45, T), 0.11, 1.3, s), 1.9, 0.16, s + 1, bloc=True), a, w=w, res=res, pell=pedf(s, a, b))
def rocs(g, L): [g.posa(g.nom('r_'), roc((x, r * 0.5, z), (r, r * 0.8, r * 0.9), 5 + i, 0.5), PE, w=0.75, res=0.12, pell=pedf(3 + i)) for i, (x, z, r) in enumerate(L)]
def fer(g, a, b, r=0.6, s=1, **o): g.posa(g.nom('i_'), con(A(*a), A(*b), r, r), FE_, **FF(s, w=0.7, **o))
def baules(g, P, m=2.0, w=0.62, s=1): cadena(g, g.nom('c_'), corba([A(*p) for p in P], pas=10), FE_, m, w=w, pell=ferf(s, 0.24))
def osset(g, a, b, r=0.62): os(g, g.nom('o_'), A(*a), A(*b), r, OS_)
def cap_(g, c, T, k=0.8, barra=False): crani(g, g.nom('q_'), A(*c), T, k, OS_, w=0.85, ull=None, barra=barra, pell=taques(OS_, OS2, 2.0, 0.26, 4, 0.12))

def pilar():
    """Un pilar que ja no aguanta res. Encara hi pengen les manilles de qui hi van lligar."""
    g = cosa(58, 50, gir=-14); pols(g, (0, 0, 1.0), (15.0, 1.4, 9.0), 4); y = 0.0; R = np.random.default_rng(6)
    for i, h in enumerate((2.1, 3.7, 3.5, 3.6, 3.3)): m = 7.4 if not i else 5.6; bloc_(g, (R.uniform(-0.25, 0.25), y + h, 0), (m + R.uniform(-0.2, 0.2), h - 0.06, m), 11 + i, rot((0, 1, 0), R.uniform(-3, 3)), 1.1); y += 2 * h
    g.posa('de', cares(rugos(placa([(-5.4, -2.6), (5.2, -2.6), (5.0, 0.6), (2.4, 2.0), (1.0, 5.2), (-1.8, 6.4), (-3.2, 3.0), (-5.3, 2.2)], 4.6, (0, y + 2.6, 0), rot((0, 1, 0), 4), r=0.4), 0.14, 1.4, 6), 1.9, 0.2, 5, bloc=True), PE, w=1.1, res=0.17, pell=pedf(8))
    g.posa('cl', aro((0, 21.6, 0), 5.7, 6.9, 0.9, rot((0, 1, 0), 3)), FE_, **FF(5)); g.posa('an', anella((3.0, 20.0, 7.4), 1.6, 0.42, (0.4, 0.1, 1)), FE_, **FF(6)); g.posa('a2', anella((-3.4, 20.2, 7.2), 1.6, 0.42, (-0.3, 0.1, 1)), FE_, **FF(7))
    baules(g, [(3.0, 18.4, 7.8), (4.0, 13.0, 8.4), (5.2, 9.0, 8.4)], 2.0); g.posa('m1', anella((5.6, 6.6, 8.6), 2.0, 0.55, (0.5, 0.35, 1)), FE_, **FF(8)); baules(g, [(-3.4, 18.6, 7.6), (-4.6, 10.0, 8.6), (-6.6, 2.0, 11.0), (-9.6, 0.7, 13.0)], 2.0, s=4); g.posa('m2', anella((-11.8, 0.7, 13.6), 2.0, 0.55, (0.1, 1, 0.15)), FE_, **FF(9))
    g.raya([(-1.4, 8.8, 5.8), (0.2, 12.4, 5.9), (-0.8, 15.4, 5.9), (1.4, 18.6, 5.9)], 0.55, marge=1.4); bloc_(g, (13.4, 2.4, 6.4), (4.0, 2.3, 3.6), 21, rot((0, 1, 0), 32) @ rot((0, 0, 1), 12)); osset(g, (3.0, 0.8, 13.6), (8.6, 0.9, 12.0)); rocs(g, ((-13.8, 3.4, 1.9), (9.4, 11.6, 1.3), (17.6, 2.4, 1.2), (-9.0, 8.4, 1.1))); return g

def mur_():
    """El tros de paret on els tenien: dues argolles, les marques dels dies i una finestra que no dona enlloc."""
    g = cosa(96, 78, gir=-10, cap=20); R = np.random.default_rng(12); pols(g, (0, -0.4, 3.0), (31.0, 1.6, 12.0), 7); y = 0.0; alts = (50, 50, 44, 40, 38, 36, 15)
    for f, tope in enumerate(alts):
        h = 3.3 + 0.35 * (f % 2); x = -26.0 + 2.2 * (f % 2)
        while x < -26 + tope * 1.04:
            w = R.uniform(4.2, 6.6); c = x + w
            if not (-9.6 < c < 5.4 and 3 <= f <= 5): bloc_(g, (c, y + h, R.uniform(-0.25, 0.35)), (w - 0.1, h - 0.08, 4.4 + 0.3 * (f == 0)), int(R.integers(90)), rot((0, 1, 0), R.uniform(-1.4, 1.4)) @ rot((0, 0, 1), R.uniform(-0.8, 0.8)), 1.05, 0.2)
            x += 2 * w
        y += 2 * h
    g.posa('fo', caixa((-2.0, 31.6, -3.2), (9.0, 11.0, 0.6), 0.1), '#0b0d13', w=0, emet=0.9, res=0.3); bloc_(g, (-2.0, 44.6, 0.2), (12.4, 2.4, 4.7), 31, rot((0, 0, 1), -2), 1.1)
    for i, x in enumerate((-8.6, -5.2, -1.8, 1.8)): fer(g, (x, 20.6, 1.0), (x + (1.6 if i == 2 else 0), 42.4, 1.0 + (2.2 if i == 2 else 0)), 0.78, i, )
    fer(g, (-11.0, 31.0, 1.6), (4.6, 31.0, 1.6), 0.62, 5)
    for j, (x, yy) in enumerate(((-17.6, 16.4), (12.8, 14.6))): g.posa(g.nom('n_'), anella((x, yy, 5.6), 1.9, 0.5, (0.3, 0.1, 1)), FE_, **FF(j)); baules(g, [(x, yy - 1.8, 5.8), (x + 1.4, yy - 7.0, 6.6), (x + 0.4, 4.2, 7.6)], 2.0, s=j); g.posa(g.nom('n_'), anella((x + 0.4, 2.6, 8.0), 2.1, 0.55, (0.2, 0.5, 1)), FE_, **FF(j + 3))
    for i in range(9): x = 17.2 + 1.15 * (i - (i // 5) * 0.4) - (i // 5) * 5.6; yy = 25.0 - (i // 5) * 5.0; g.raya([(x, yy, 4.8), (x + 0.2, yy - 3.2, 4.8)] if i % 5 < 4 else [(x - 5.2, yy - 0.6, 4.8), (x - 0.4, yy - 2.8, 4.8)], 0.42, marge=1.2)
    cap_(g, (-13.0, 3.0, 11.4), rot((0, 1, 0), 24) @ rot((1, 0, 0), 14), 0.85); osset(g, (-19.6, 0.9, 11.0), (-14.6, 0.8, 14.6)); osset(g, (-9.0, 0.9, 13.6), (-4.0, 0.9, 11.4)); bloc_(g, (24.0, 2.8, 9.0), (5.0, 2.7, 3.8), 41, rot((0, 1, 0), 24) @ rot((0, 0, 1), -9)); bloc_(g, (15.0, 1.9, 13.0), (3.4, 1.8, 2.8), 44, rot((0, 1, 0), -30)); rocs(g, ((30.6, 5.0, 1.9), (9.0, 15.0, 1.4), (-28.6, 6.6, 1.8), (20.6, 16.4, 1.1))); return g

def reixa():
    """El rastell que havia de tancar la sala. El van fer caure ells mateixos."""
    g = cosa(74, 50, gir=-12); pols(g, (0, -0.3, 4.0), (24.0, 1.4, 11.0), 5); T = rot((0, 1, 0), 9) @ rot((1, 0, 0), -52) @ rot((0, 0, 1), 5); o = A(-1.0, 1.6, 9.0); q = lambda x, y, z=0.0: o + T @ A(x, y, z)
    bloc_(g, (-13.0, 5.6, -5.4), (5.2, 5.4, 4.4), 14, rot((0, 1, 0), 14)); bloc_(g, (12.0, 6.6, -6.0), (4.8, 6.4, 4.6), 15, rot((0, 1, 0), -8)); bloc_(g, (0.4, 3.4, -7.4), (6.6, 3.3, 4.0), 18)
    for i in range(7): x = -16.2 + 5.4 * i; t = 27.0 if i != 4 else 15.5; g.posa(g.nom('v_'), caixa(q(x, t / 2, 0), (0.95, t / 2, 0.95), 0.15, T @ rot((0, 1, 0), 45)), FE_, **FF(i)); g.posa(g.nom('u_'), con(q(x, 0.3, 0), q(x, -3.8, 0), 1.35, 0.08), '#8b919f', **FF(i, w=0.7, pell=taques('#8b919f', '#4e5361', 1.8, 0.3, 5), brill=0.6))
    for i, y in enumerate((5.6, 13.6, 21.6)): g.posa(g.nom('h_'), rugos(caixa(q(0, y, 1.1), (18.4, 1.0, 0.5), 0.2, T), 0.06, 1.6, i), FE_, **FF(9 + i)); [reblo(g, g.nom('rb'), q(-16.2 + 5.4 * k, y, 1.7), T[:, 2], '#9aa0ae', 0.6) for k in range(7)]
    baules(g, [q(-14, 27.4, 0.6), q(-17, 24, 4.0), (-21.0, 4.6, 6.0), (-22.6, 0.8, 11.0), (-17.4, 0.8, 15.4)], 2.2, s=3); rocs(g, ((21.6, 5.0, 1.9), (17.0, 11.6, 1.4), (-8.0, 16.4, 1.2), (24.4, 0.6, 1.2))); osset(g, (6.0, 0.9, 17.6), (11.4, 0.8, 15.8)); return g

def gabia_presa():
    """Una gàbia que es va despenjar del sostre. El de dins no es va adonar de la caiguda."""
    from fig_preso import gabia as G_
    g = G_(); g.__class__ = Cosa; g.n = 0; T = rot((0, 1, 0), 18) @ rot((1, 0, 0), 14); cap_(g, (-1.4, 9.0, 3.0), T @ rot((0, 0, 1), 16), 0.82, True); cos_ = [(-0.6, 5.6, 0.6), (0.6, 3.6, -0.4), (0.4, 2.0, 0.4)]; g.posa('es', tubm(corba([A(*p) for p in cos_], pas=6), 0.7, 8), OS_, w=0.6)
    for k in range(3): [g.posa(g.nom('n_'), tubm(corba([A(0.4, 5.6 - 1.2 * k, 0.4), A(0.4 + 3.0 * s, 5.2 - 1.2 * k, 1.8), A(0.4 + 1.8 * s, 4.6 - 1.2 * k, 4.4)], pas=6), 0.4, 7), OS_, w=0.5) for s in (-1, 1)]
    os(g, 'c1', A(-1.0, 2.0, 2.0), A(-5.0, 5.2, 5.6), 0.62, OS_); os(g, 'c2', A(-5.0, 5.2, 5.6), A(-4.0, 1.8, 7.6), 0.52, OS_); os(g, 'c3', A(1.8, 2.0, 2.0), A(5.2, 5.6, 5.0), 0.62, OS_); os(g, 'c4', A(5.2, 5.6, 5.0), A(5.8, 1.8, 7.4), 0.52, OS_); os(g, 'c5', A(3.0, 6.0, 2.0), A(7.0, 3.0, 9.6), 0.5, OS_); os(g, 'c6', A(7.0, 3.0, 9.6), A(9.0, 0.9, 14.6), 0.44, OS_)
    return g

def ossos():
    """Els que es van quedar esperant que els obrissin, tots junts en un racó."""
    g = cosa(50, 32); pols(g, (0, -0.2, 1.0), (14.0, 1.5, 7.6), 4); R = np.random.default_rng(9)
    for i in range(15): a = 2.4 * i; d = 9.0 * np.sqrt((i + 0.5) / 15); b = R.uniform(0, 3.1); l = R.uniform(2.6, 4.0); y = 3.4 * (1 - d / 10) + 0.8; c = A(np.sin(a) * d * 1.15, y, np.cos(a) * d * 0.6 + 1); v = A(np.cos(b) * l, R.uniform(-0.6, 0.9), np.sin(b) * l * 0.7); osset(g, c - v, c + v, R.uniform(0.55, 0.72))
    for x, y, z, gx, gz, k in ((-5.2, 4.4, 4.0, 26, -14, 0.86), (3.6, 4.8, 4.6, -18, 10, 0.94), (-0.6, 8.6, 0.8, 6, -4, 0.98), (9.6, 2.6, 6.8, -40, 24, 0.78), (-11.0, 2.6, 6.4, 44, -30, 0.74)): cap_(g, (x, y, z), rot((0, 1, 0), gx) @ rot((1, 0, 0), 14) @ rot((0, 0, 1), gz), k)
    for k in range(4): g.posa(g.nom('n_'), tubm(corba([(5.0 + k * 1.5, 0.6, -1.0), (6.4 + k * 1.5, 5.2 - k * 0.5, 0.4), (4.6 + k * 1.5, 7.0 - k * 0.7, 3.4)], pas=6), 0.42, 7), OS_, w=0.55, pell=taques(OS_, OS2, 2.0, 0.24, 3))
    rocs(g, ((15.6, 3.0, 1.4), (-15.4, 1.4, 1.5), (1.0, 11.0, 1.1))); return g

def cep_():
    """El cep. A la fusta del forat del mig hi ha les dents de qui hi va estar més temps."""
    g = cosa(58, 44, gir=-12); pols(g, (0, -0.2, 2.0), (17.0, 1.3, 8.0), 6); X = rot((0, 1, 0), 6) @ rot((0, 0, 1), -3); C = A(0, 14.6, 0); q = lambda x, y, z=0.0: C + X @ A(x, y, z); fu = ('#6e5140', '#3f2e28')
    for s in (-1, 1): tros(g, q(12.8 * s, 6.6, -1.2), (12.4 * s, -0.4, -1.2), 1.9, 5 + s, 2.1, w=1.05, c=fu[0], c2=fu[1]); tros(g, q(12.8 * s, -4.0, -1.0), (15.0 * s, 0.2, 7.6), 1.1, 8 + s, w=0.85, c=fu[0], c2=fu[1])
    H = ((0, 3.0), (-7.4, 1.6), (7.4, 1.6)); f = [torn([(0, -4), (r, -4), (r, 4), (0, 4)], q(x, 0, 0), X @ rot((1, 0, 0), 90)) for x, r in H]
    for i, y in enumerate((3.4, -3.4)): Y = X @ rot((0, 0, 1), 0 if i else 2.4); g.posa(g.nom('p_'), cares(rugos(treu(caixa(q(0, y, 0.6), (14.6, 3.2, 1.5), 0.4, Y), *f, k=0.25), 0.13, 1.5, i + 2), 2.0, 0.2, i, bloc=True), fu[0], w=1.05, res=0.16, pell=taques(*fu, 1.8, 0.2, i + 5, 0.16, (0.5, 3.2, 1)))
    for x, r in H: g.posa(g.nom('f_'), torn([(0, 0), (r + 0.3, 0), (r + 0.3, 0.2), (0, 0.2)], q(x, 0, -1.0), X @ rot((1, 0, 0), 90)), '#0a0b10', w=0, emet=0.9, res=0.25)
    for s in (-1, 1): g.posa(g.nom('b_'), caixa(q(11.0 * s, 0, 2.4), (0.95, 6.9, 0.35), 0.12, X), FE_, **FF(3 + s)); [reblo(g, g.nom('rb'), q(11.0 * s, y, 2.8), X[:, 2], '#9aa0ae', 0.55) for y in (-5.2, -1.8, 1.8, 5.2)]
    c = q(11.2, -8.8, 3.4); g.posa('ar', anella(c + A(0, 2.0, 0), 1.3, 0.36, (0.2, 0, 1)), FE_, **FF(7)); g.posa('ca', rugos(caixa(c, (2.0, 1.9, 0.9), 0.4), 0.05, 1.2, 3), '#8a6a38', w=0.8, brill=0.5, res=0.13, pell=taques('#8a6a38', '#4c3720', 1.6, 0.2, 3)); g.posa('fc', U(esfera(c + A(0, 0.2, 0.9), 0.42), con(c + A(0, 0, 0.9), c + A(0, -0.9, 0.9), 0.22, 0.34), k=0.05), '#0a0b10', w=0, pla=1, res=0.08)
    fulla(g, 'dr', [q(-7.4, -0.6, 2.4), q(-7.8, -4.4, 3.6), q(-7.0, -8.6, 3.8), q(-8.6, -12.4, 4.4)], 2.1, DRAP, (1, 0, 0.2), rev=DRAP2, plec=0.3, nervi=0, w=0.8, forma=((0, 0.5), (0.3, 0.9), (0.7, 0.9), (0.86, 1.0), (0.93, 0.5), (1, 0.75)), ona=0.14)
    osset(g, (-3.6, 0.8, 10.4), (2.0, 0.9, 11.6)); rocs(g, ((18.6, 4.0, 1.6), (-19.0, 4.4, 1.4), (7.6, 11.6, 1.0))); return g

def braser():
    """Un braser mort. Els ferros de marcar hi són encara, però ja no se'n recorda ningú, de què volien dir."""
    g = cosa(44, 32, gir=-14); pols(g, (0, -0.2, 0.6), (11.0, 1.2, 6.6), 3); c = A(0, 11.0, 0)
    for i in range(3): a = 2.09 * i + 0.4; g.posa(g.nom('p_'), tubm(corba([(np.sin(a) * 7.4, 0.3, np.cos(a) * 7.4), (np.sin(a) * 5.2, 4.6, np.cos(a) * 5.2), (np.sin(a) * 6.6, 9.4, np.cos(a) * 6.6)], pas=8), 0.8, 8), FE_, **FF(i))
    g.posa('bo', treu(torn([(0, -4.0), (3.6, -3.6), (6.8, -1.0), (7.9, 2.2), (0, 2.2)], c), torn([(0, -2.4), (3.0, -2.2), (6.0, 0.0), (7.2, 3.2), (0, 3.2)], c)), FE_, **FF(4, w=1.0, res=0.16)); g.posa('vo', aro(c + A(0, 2.0, 0), 6.9, 8.4, 0.7), FE_, **FF(5)); g.posa('cs', aro(A(0, 4.6, 0), 4.6, 5.5, 0.5), FE_, **FF(6))
    R = np.random.default_rng(4)
    for i in range(18): a = 2.4 * i; d = 5.6 * np.sqrt((i + 0.5) / 18); g.posa(g.nom('k_'), roc(c + A(np.sin(a) * d, 1.3 + 1.2 * (1 - d / 6), np.cos(a) * d), (1.3, 1.0, 1.2), i, 0.5), ('#26262c', '#33333b', '#4b4a50')[i % 3], w=0.55, res=0.12)
    for i, (x, z, l) in enumerate(((-3.0, 1.0, 13.0), (2.4, -1.0, 15.0))): p0, p1 = c + A(x, 1.0, z), c + A(x * 2.6 + (i - 0.5) * 3, l, z - 2.0); fer(g, p0, p1, 0.55, 8 + i); g.posa(g.nom('w_'), con(p1 - (p1 - p0) * 0.02, p1 + (p1 - p0) * 0.3, 0.95, 0.8), '#5d4436', w=0.7, res=0.12, pell=taques('#5d4436', '#35261f', 1.6, 0.2, i))
    rocs(g, ((9.8, 5.0, 1.3), (-10.6, 3.0, 1.2), (3.0, 9.4, 0.9))); return g

def fanal(ences=False):
    """Un fanal de carceller, plantat damunt de les lloses que el van fer servir de tomba. Apagat, a dins només hi queda una brasa blava."""
    g = cosa(74, 64, gir=-16, cap=20); pols(g, (0, -0.4, 1.6), (15.5, 1.5, 9.6), 4)
    for i, (x, y, z, a, b, c, gy, gz) in enumerate(((-6.4, 1.7, 3.0, 6.6, 1.7, 5.0, 12, 2), (6.6, 1.6, 1.6, 6.4, 1.6, 5.4, -9, -3), (0.4, 1.5, 8.0, 5.4, 1.4, 3.0, 4, 1), (-0.6, 4.6, 1.0, 7.8, 1.5, 6.0, -6, -2.4), (0.8, 7.2, 0.6, 5.6, 1.3, 4.8, 13, 1.6))): bloc_(g, (x, y, z), (a, b, c), 31 + i, rot((0, 1, 0), gy) @ rot((0, 0, 1), gz), 1.0)
    T = rot((0, 0, 1), 3.4) @ rot((0, 1, 0), 24); o = A(0.6, 8.4, 0.6); q = lambda x, y, z=0.0: o + T @ A(x, y, z); H = 20.0; r0, r1 = 6.2, 8.6
    g.posa('ba', cares(rugos(U(caixa(q(0, 0.9, 0), (7.4, 0.9, 7.4), 0.3, T), caixa(q(0, 2.3, 0), (6.3, 0.8, 6.3), 0.3, T), k=0.2), 0.06, 1.4, 2), 2.2, 0.1, 3, bloc=True), FE_, **FF(2, w=1.05, res=0.16))
    # el foc, o la brasa que en queda, sobre un niu de safirs trencats
    cs = ('#5aa8e6', '#24548f', '#142a52', '#d6f2ff') if ences else ('#33546f', '#1f3348', '#121b29', '#6f8ea6')
    for i, (x, z, l, r, a, b) in enumerate(((-2.6, 1.8, 5.6, 1.7, -0.32, 0.1), (2.7, 1.6, 6.6, 1.8, 0.26, 0.1), (0.2, 3.0, 4.4, 1.6, 0.0, 0.3), (-0.6, -1.4, 7.4, 2.0, -0.08, -0.1), (3.6, -1.6, 4.6, 1.4, 0.4, 0.0), (-4.0, -0.8, 4.0, 1.3, -0.5, 0.0))): d = T @ A(a, 1, b); g.posa(g.nom('s_'), gemma(q(x, 2.8, z), d / np.linalg.norm(d), l, r, 5, 3 + i, 0.45), cs[i % 2], w=0.7, brill=0.8, emet=0.55 if ences else 0.06, res=0.12, pell=lambda V, N, y=q(0, 2.8, 0)[1], cs=cs: hexa(cs[1]) + (hexa(cs[0]) - hexa(cs[1])) * st(0, 6.0, V[:, 1] - y)[:, None])
    if ences: flama3(g, 'fl', q(0, 5.0, 0), 13.5, FRED_, 1.9); flama3(g, 'f2', q(-2.6, 4.4, 1.6), 7.6, FRED_, 1.3, -0.12); flama3(g, 'f3', q(2.8, 4.4, 1.4), 8.6, FRED_, 1.3, 0.12); g.fanal(q(0, 11.0, 0), BL2, 1.5, 24); g.glow(q(0, 11, 4), 25, BL, 0.62); g.glow(q(0, 9, 4), 12, BL2, 0.6); g.glow(A(0, 2.0, 10), 20, BL, 0.24)
    else: flama3(g, 'fl', q(0.2, 6.4, 1.6), 3.4, FRED_, 0.8); g.fanal(q(0, 8.0, 2), BL, 0.4, 9); g.glow(q(0.2, 8.0, 3), 7.5, BL, 0.42)
    # la gàbia: quatre muntants que s'obren cap amunt, dues travesses i el sostre
    V4 = [(-1, 1), (1, 1), (1, -1), (-1, -1)]
    for i, (a, b) in enumerate(V4): g.posa(g.nom('p_'), caixa(q((r0 + r1) / 2 * a, 2.6 + H / 2, (r0 + r1) / 2 * b), (0.95, H / 2 + 0.3, 0.95), 0.18, T @ rot((0, 0, 1), -6.8 * a) @ rot((1, 0, 0), 6.8 * b)), FE_, **FF(i, w=0.95))
    for j, yy in enumerate((2.6 + H,)): rr = r0 + (r1 - r0) * (yy - 2.6) / H; [g.posa(g.nom('t_'), caixa(q(rr * dx, yy, rr * dz), ((rr + 0.9) if dz else 0.8, 0.85, 0.8 if dz else (rr + 0.9)), 0.15, T), FE_, **FF(j + 9, w=0.9)) for dx, dz in ((0, 1), (1, 0), (0, -1), (-1, 0))]
    for a, dx, dz in ((0, 0, 1), (1, 1, 0)):   # una creu de ferro prima a cada cara que es veu
        u = A(1, 0, 0) if dz else A(0, 0, 1); n = A(dx, 0, dz)
        for s in (-1, 1): p0 = A(0, 3.6, 0) + n * (r0 + 0.3) + u * r0 * 0.92 * s; p1 = A(0, 2.2 + H, 0) + n * (r1 + 0.1) - u * r1 * 0.9 * s; g.posa(g.nom('x_'), con(q(*p0), q(*p1), 0.36, 0.36), FE_, **FF(3, w=0.55, res=0.11))
    yt = 3.6 + H; tp = [(9.9, 0), (9.9, 1.0), (6.6, 4.2), (3.0, 6.6), (2.6, 8.6)]; g.posa('te', cares(rugos(U(*[caixa(q(0, yt + (y0 + y1) / 2, 0), ((a0 + a1) / 2 * 0.98, (y1 - y0) / 2 + 0.12, (a0 + a1) / 2 * 0.98), 0.35, T) for (a0, y0), (a1, y1) in zip(tp[:-1], tp[1:])], k=0.7), 0.08, 1.5, 4), 2.2, 0.12, 6, bloc=True), FE_, **FF(6, w=1.1, res=0.17))
    [punxa(g, q(9.2 * a, yt + 1.0, 9.2 * b), T @ A(0.25 * a, 1, 0.25 * b), 0.72, i) for i, (a, b) in enumerate(V4)]; g.posa('bo', esfera(q(0, yt + 9.4, 0), 1.7), FE_, **FF(8)); g.posa('an', anella(q(0, yt + 13.0, 0), 2.6, 0.62, T @ A(0.5, 0, 1)), FE_, **FF(9)); baules(g, [q(1.4, yt + 14.6, 1.0), q(8.4, yt + 10.0, 5.4), q(11.4, yt + 2.0, 9.0), q(12.0, yt - 6.0, 10.0)], 2.1, s=2)
    cap_(g, (-9.8, 4.6, 8.2), rot((0, 1, 0), 24) @ rot((1, 0, 0), 12) @ rot((0, 0, 1), -8), 0.86, True); osset(g, (8.4, 3.9, 6.6), (13.2, 1.0, 10.0)); osset(g, (-2.6, 0.9, 13.4), (3.2, 0.9, 12.4)); rocs(g, ((15.4, 4.0, 1.7), (-16.2, 5.0, 1.5), (9.4, 12.0, 1.1)))
    if ences: [(g.posa(g.nom('g_'), esfera(p, 0.4), BL3, w=0, emet=1, ombra=0, res=0.12), g.glow(p, 3.2, BL2, 0.5)) for p in (A(-9, 31, 9), A(10.6, 24, 11), A(-6.6, 44, 6), A(6.0, 47, 6), A(-11.6, 20, 11))]
    return g

# ---------- El terra ----------

PAL_CAMP['masmorra'] = dict(terra1='#3f434f', terra2='#343844', terra3='#262a35', junt='#0c0e14', fang='#2b2f3a', fred='#48566e', molsa='#343946', molsa2='#2c303c', herba='#565c6b', herba2='#454a58', pedra1='#525766', pedra2='#3f434f', pedra3='#353945', os='#a89c88')
def runes():
    """El sostre, que va dir prou. A sota encara hi ha un escut, i algú que l'aguantava."""
    g = cosa(70, 44, gir=-12); pols(g, (0, -0.4, 2.0), (25.0, 1.6, 13.0), 9); Y = lambda a: rot((0, 1, 0), a); Z = lambda a: rot((0, 0, 1), a); X = lambda a: rot((1, 0, 0), a)
    for i, (c, h, T) in enumerate((((-9.6, 3.6, -3.4), (6.0, 3.7, 4.6), Y(14) @ Z(4)), ((4.4, 4.0, -4.6), (6.2, 4.0, 4.8), Y(-9) @ Z(-5)), ((16.0, 3.0, -0.6), (5.0, 3.1, 4.0), Y(28) @ Z(-8)), ((-1.6, 10.6, -4.6), (5.8, 3.5, 4.4), Y(6) @ Z(13)), ((8.4, 15.0, -5.2), (3.2, 7.6, 3.4), Y(12) @ Z(-31)), ((-18.4, 2.6, 2.6), (4.2, 2.6, 3.4), Y(-24) @ Z(9)), ((3.6, 2.4, 7.4), (4.6, 2.5, 3.2), Y(-18) @ Z(-6)), ((13.6, 1.9, 9.6), (3.2, 1.9, 2.6), Y(36)))): bloc_(g, c, h, 60 + 7 * i, T, 1.05)
    T = Y(-14) @ X(-34) @ Z(14); o = A(-8.6, 6.0, 6.4); g.posa('es', rugos(ovoide(o, (6.6, 7.8, 1.2), T), 0.10, 1.4, 5), '#7a4a48', w=0.95, res=0.13, pell=taques('#8a3a38', '#4e2226', 1.9, 0.24, 6, 0.1))
    g.posa('eb', ovoide(o + T @ A(0, 0, 1.2), (2.0, 2.0, 1.3), T), '#8b919f', **FF(4, w=0.75)); [g.posa(g.nom('i_'), caixa(o + T @ A(0, s * 4.4, 1.05), (0.75, 2.7, 0.4), 0.2, T), FE_, **FF(5 + s)) for s in (-1, 1)]; [g.posa(g.nom('i_'), caixa(o + T @ A(s * 3.8, 0, 1.05), (2.2, 0.75, 0.4), 0.2, T), FE_, **FF(8 + s)) for s in (-1, 1)]
    P = [(-2.4, 1.6, 9.6), (0.6, 1.2, 13.2), (3.8, 1.2, 15.0)]; os(g, 'b1', A(*P[0]), A(*P[1]), 0.72, OS_); os(g, 'b2', A(P[0][0] + 1.3, P[0][1], P[0][2] - 0.6), A(P[1][0] + 1.2, P[1][1], P[1][2] - 0.4), 0.6, OS_)
    for k in range(4): a = 0.25 + 0.36 * k; q = A(P[1][0] + 1.0, 1.1, P[1][2] + 0.5); d = A(np.cos(a), 0, np.sin(a)); g.posa(g.nom('d_'), tubm(corba([q, q + d * 2.2 + A(0, 0.5, 0), q + d * 4.0 + A(0, -0.3, 0)], pas=6), 0.42, 7), OS_, w=0.55)
    baules(g, [(15.4, 9.0, 2.6), (19.6, 5.0, 5.4), (20.6, 0.8, 9.6), (24.6, 0.8, 12.6)], 2.1, s=4); rocs(g, ((-24.6, 5.4, 1.8), (22.4, 2.6, 1.5), (-15.0, 11.6, 1.4), (8.6, 13.6, 1.1), (-20.0, 9.0, 1.0))); return g

def terra_sala():
    """Lloses grosses, gastades i esquerdades, amb pols als junts. Cap herba: aquí no hi ha entrat mai el sol."""
    p = {k: v for k, v in PAL_CAMP['nit'].items()}; p.update(PAL_CAMP['masmorra']); g = Camp(p, 91); R = g.rg; g.sol(); nx, ny = 9, 11
    for j in range(ny):
        for i in range(nx):
            x, y = (i + 0.5 * (j % 2) + 0.5) * L / nx + R.uniform(-1.4, 1.4), (j + 0.5) * L / ny + R.uniform(-1.2, 1.2); v = float(sp(A(x), A(y), 64, 17)[0])
            if v > -0.34: g.pedra(x, y, R.uniform(12.6, 14.6), 3000 + j * nx + i)
            elif R.random() < 0.6: g.pedra(x + R.uniform(-3, 3), y + R.uniform(-3, 3), R.uniform(6.0, 9.0), 3400 + j * nx + i)
    for i, (x, y) in enumerate(dispers(R, 52, 16)): g.pedreta(x, y, R.uniform(0.6, 1.6), 4000 + i)
    for i, (x, y) in enumerate(dispers(R, 20, 36)): g.solc(x, y, R.uniform(0, 3.14), R.uniform(10, 26), 4200 + i)
    return g

FA = dict(pilar=pilar, mur=mur_, reixa=reixa, gabia=gabia_presa, ossos=ossos, cep=cep_, braser=braser, fanal=lambda: fanal(False), fanal_ences=lambda: fanal(True), runes=runes, terra=terra_sala)
def fes(v): return FA[v]()
NOMS = {'mas_pilar': 'pilar', 'mas_mur': 'mur', 'mas_reixa': 'reixa', 'mas_gabia': 'gabia', 'mas_ossos': 'ossos', 'mas_cep': 'cep', 'mas_braser': 'braser', 'mas_fanal': 'fanal', 'mas_fanal_ences': 'fanal_ences', 'mas_runes': 'runes', 'camp_masmorra': 'terra'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
