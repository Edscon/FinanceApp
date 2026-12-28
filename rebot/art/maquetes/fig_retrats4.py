# Els fons dels retrats (4): el lloc de cada heroi de la 0.071. De nit, i amb la llum de qui hi viu.
from fig_retrats3 import *
from heroi import drap
import importlib
H = lambda n: importlib.import_module('fig_heroi_' + n)


def cuinera():
    """La cuina de sota terra: una llar que no s'apaga mai i tot el que té nansa, penjat."""
    g = escena('brasa', 71); R = g.rg; HC = H('cuinera'); cou = taques(HC.COU, HC.COU2, 4, 0.22, 3, 0.2)
    boca = lambda x, y, w, h: (abs(x) < 34 + w * 0.5 and y < 58) or np.hypot(x / 34, max(0, y - 58) / 20) < 1.0
    mur(g, buit=boca); treu_fons(g); lloses(g); a_, b_ = g.pal['paret1'], g.pal['paret2']
    g.posa('fo', caixa((0, 40, ZP - 30), (52, 60, 3), 0.5), '#2a1512', w=0, res=2.5, pell=lambda V, N: hexa('#ff8a30') + (hexa('#1d0e10') - hexa('#ff8a30')) * st(6, 62, V[:, 1] + 6 * soroll3(V * 0.08, 4))[:, None], emet=0.6)
    for i in range(11): t = np.radians(4 + 172 * i / 10); g.posa(g.nom('do_'), cares(rugos(caixa((37 * np.cos(t), 57 + 23 * np.sin(t), ZP + 3), (5.4, 4.8, 8), 0.8, rot((0, 0, 1), np.degrees(t))), 0.3, 4, i), 6, 0.5, i, bloc=True), a_, w=0.95, res=0.75, pell=taques(a_, b_, 7, 0.2, i, 0.18))
    for s in (-1, 1): [g.posa(g.nom('pi_'), cares(caixa((38 * s, 7 + 13 * j, ZP + 3), (6.0, 6.0, 8), 0.7), 7, 0.6, j, bloc=True), a_, w=0.95, res=0.75, pell=taques(a_, b_, 7, 0.2, 5 + j, 0.18)) for j in range(4)]
    for i, (x, h) in enumerate(((-20, 26), (-9, 36), (3, 42), (14, 32), (24, 24))): flama3(g, 'fl%d' % i, A(x, 2, ZP - 12), h, k=1.0)
    for i, (x, a) in enumerate(((-14, 12), (0, -8), (15, 6))): g.posa(g.nom('tr_'), con(A(x - 14, 2.0, ZP - 6), A(x + 14, 5.0 + 0.2 * a, ZP - 8), 3.4, 3.0), '#4a2c22', w=0.9, res=0.6, pell=taques('#5a3626', '#20100e', 5, 0.2, i, 0.2))
    g.fanal(A(0, 26, -46), '#ff9a40', 1.0, 60); g.fanal(A(0, 40, -10), '#ff9040', 0.55, 60)
    # la barra dels coures
    g.posa('ba', con((-88, 112, -48), (88, 112, -48), 1.3, 1.3), FERRO_C, **FERRO)
    def paella(x, r, s, fons): c = A(x, 92 - r, -47); g.posa(g.nom('pa_'), torn([(0, -1.6), (r * 0.86, -1.6), (r, 1.4), (r * 0.94, 1.8), (r * 0.80, -0.4), (0, -0.4)], c, rot((1, 0, 0), 78) @ rot((0, 0, 1), 6 * s)), HC.COU if fons else '#4a4650', w=0.95, brill=0.6, res=0.55, pell=cou if fons else taques('#565260', '#232028', 4, 0.2, s, 0.2)); g.posa(g.nom('pn_'), con(c + A(0, r * 0.9, 0), A(x + 0.6 * s, 110, -47), 1.1, 0.9), '#5a4038', w=0.75, res=0.45); g.posa(g.nom('ph_'), aro(A(x + 0.6 * s, 111.6, -47), 1.0, 2.0, 0.8, rot((1, 0, 0), 90)), HC.COU, w=0.6, res=0.4)
    for i, (x, r) in enumerate(((-76, 10), (-54, 12.5), (54, 11.5), (76, 9.5))): paella(x, r, (-1, 1)[i % 2], i % 2 == 0)
    for x, n in ((-34, 7), (34, 6)):   # rastelleres d'alls
        for j in range(n): q = A(x + (1.9 if j % 2 else -1.9), 104 - 4.6 * j, -45); g.posa(g.nom('al_'), U(ovoide(q, (3.2, 2.8, 3.0)), con(q, q + A(0, 3.6, 0), 1.4, 0.4), k=0.6), '#f0e6e2', w=0.7, res=0.45, pell=drap('#f4eae6', '#a890a0', j, 0.6))
    # la taula de tallar, a l'esquerra; els sacs i les carbasses, a la dreta
    fu = lambda m, s, e, c='#7a4e34': g.posa(g.nom('b_'), cares(rugos(m, 0.2, 5, s), 6, 0.4, s, bloc=True), c, w=0.95, res=0.6, pell=taques(c, '#3f261e', 6, 0.18, s, 0.15, e)); fu(caixa((-62, 30, -6), (24, 3.4, 15), 0.7), 5, (3, 1, 1)); [fu(con((-62 + 19 * q, 28, 2), (-62 + 21 * q, -3, 4), 3.4, 2.8), 6, (1, 3, 1)) for q in (-1, 1)]
    for i, (x, c, r) in enumerate(((-76, '#d8433a', 4.4), (-67, '#8fb24a', 4.0), (-49, '#e8a03a', 4.6))): p = A(x, 33 + r, -2); g.posa(g.nom('ve_'), ovoide(p, (r * 1.1, r, r)), c, w=0.85, brill=0.5, res=0.45, pell=drap(c, '#4a2030', i, 0.7)); g.posa(g.nom('vf_'), con(p + A(0, r * 0.8, 0), p + A(1.0, r * 1.5, 0), 0.7, 0.3), '#5a7a3a', w=0.5, res=0.3)
    g.posa('ped', torn([(0, 0), (4, 0), (5.6, 4), (5.0, 9.6), (3.8, 11), (4.4, 12.2), (0, 12)], (-57.5, 33, -10)), '#5a7a8a', w=0.9, brill=0.4, res=0.5, pell=taques('#668a9a', '#2c4450', 4, 0.2, 3, 0.2))
    for i, (x, z, r) in enumerate(((56, 4, 12), (76, -8, 13.5))): g.posa(g.nom('sa_'), rugos(U(ovoide((x, r * 0.86, z), (r, r * 1.0, r * 0.9)), con((x, r * 1.5, z), (x + 1, r * 2.15, z), r * 0.44, r * 0.52), k=3), 0.4, 6, i), '#b89a70', w=0.95, res=0.65, pell=drap('#c4a47a', '#66503e', i, 0.7))
    for i, (x, z, r) in enumerate(((50, 24, 7.0), (66, 26, 8.6))): [g.posa(g.nom('cb_'), ovoide(A(x + r * 0.55 * np.sin(t), r * 0.72, z + r * 0.55 * np.cos(t)), (r * 0.52, r * 0.78, r * 0.52)), '#e07a34', w=0.7, res=0.5, pell=drap('#e88a3a', '#8a3a24', 4, 0.6)) for t in np.linspace(-1.9, 1.9, 6)]; g.posa(g.nom('cc_'), con((x, r * 1.3, z), (x + 1.4, r * 1.9, z), 1.5, 0.8), '#6a7a3a', w=0.7, res=0.4)
    for i in range(18): q = A(R.uniform(-60, 60), R.uniform(20, 130), R.uniform(-60, 0)); g.posa(g.nom('gs_'), esfera(q, R.uniform(0.5, 0.9)), '#ffc070', w=0, emet=1, ombra=0, res=0.3); g.glow(q, 4, '#ff8a2a', 0.35)
    return g

FERRO_C = '#3a3640'


def ninot(g, c, k, col, s=1, viu=False):
    """Un titella penjat dels seus fils, esperant torn: cap de fusta, vestit i mans que cauen."""
    R = np.random.default_rng(s); a = R.uniform(-16, 16); T = rot((0, 0, 1), a * 0.5); h = lambda *v: c + T @ (A(*v) * k); g.posa(g.nom('nc_'), ovoide(h(0, 9.6, 0), (3.4 * k, 3.8 * k, 3.3 * k)), '#d8a878', w=0.85, res=0.42, pell=fus(s, (0.7, 1.9, 0.7))if False else drap('#e0b080', '#8a5a40', s, 0.6)); g.posa(g.nom('nn_'), con(h(0.4, 9.2, 3.0), h(1.4, 8.8, 5.2), 0.8 * k, 0.6 * k), '#c84a3a', w=0.5, res=0.3)
    for q in (-1, 1): g.posa(g.nom('nu_'), esfera(h(1.3 * q + 0.4, 10.2, 3.1), 0.6 * k), '#8dff9a' if viu else '#1a1420', w=0, emet=1.0 if viu else 0, ombra=0, res=0.2)
    g.posa(g.nom('nb_'), torn([(0, 13.6), (1.2, 13.4), (3.9, 11.4), (4.2, 10.8), (0, 10.6)], c, T).escala((k, k, k), c), col[1], w=0.8, res=0.45); g.posa(g.nom('nv_'), torn([(0, 6.8), (1.8, 6.6), (2.8, 3.0), (4.8, -4.6), (4.4, -4.8), (0, -3.6)], c, T, ang=lambda a_, r, y: 1 + 0.09 * np.cos(7 * a_)).escala((k, k, k), c), col[0], w=0.9, res=0.45, pell=drap(col[0], col[1], s, 0.8))
    for q in (-1, 1): m = h(6.0 * q, 1.6 + 2.4 * R.random(), 1.2); g.posa(g.nom('na_'), con(h(1.8 * q, 5.6, 0), m, 1.1 * k, 1.2 * k), col[0], w=0.75, res=0.4); g.posa(g.nom('nm_'), esfera(m, 1.25 * k), '#d8a878', w=0.6, res=0.35); g.posa(g.nom('np_'), con(h(1.6 * q, -4.0, 0.4), h(1.9 * q, -8.6, 0.6), 0.8 * k, 1.0 * k), '#4a3040', w=0.7, res=0.4); g.posa(g.nom('nf_'), tubm(corba([m, m + A(-0.6 * q, 30, 0), A(m[0] - q, 170, m[2])], pas=4), 0.22, 5), '#cfe8d0' if viu else '#a89a90', w=0.2, ombra=0, emet=0.5 if viu else 0.1)
    g.posa(g.nom('nf_'), tubm(np.array([h(0, 13, 0), A(c[0], 170, c[2])]), 0.22, 5), '#cfe8d0' if viu else '#a89a90', w=0.2, ombra=0, emet=0.5 if viu else 0.1)
    if viu: g.glow(h(0.4, 10, 5), 9 * k, '#8dff9a', 0.4)

def titellaire():
    """Darrere del teló: els actors pengen quiets, amb els ulls oberts, i les candilenes fan llum de baix."""
    g = escena('inici', 73); R = g.rg; cel(g, '#3a2450', '#140d22', '#5a3a70', s=61, estrelles=0, terra_=10); RT = H('titellaire')
    g.posa('fo', caixa((0, 80, -100), (130, 110, 2), 0.4), '#2a1840', w=0, res=3, pell=taques('#3a2256', '#1a0f2c', 26, 0.2, 4, 0.1, (0.6, 3, 1))); posts(g, a='#7a5038', b='#3f261f')
    # un decorat pintat: turons de cartró i una lluna penjada d'un fil
    lluna(g, (34, 104, -92), 15, '#ffe9b0', '#d8a860', '#ffd890', 0.4); g.posa('fl', tubm(np.array([A(34, 119, -92), A(34, 172, -92)]), 0.35, 5), '#cbb890', w=0.3)
    for z, col, y0, s in ((-88, '#4a3a78', 44, 2), (-80, '#37508a', 30, 5)): silueta(g, [(-110, -4), (110, -4)] + [(x, y0 + 11 * np.sin(x * 0.045 + s)) for x in np.linspace(110, -110, 27)], z, col, h=2.0)
    for i, (x, y) in enumerate(((-70, 116), (-30, 128), (4, 112), (70, 124), (-52, 96), (58, 88))): silueta(g, [(x + (3.4 if q % 2 == 0 else 1.4) * np.sin(q * np.pi / 5), y + (3.4 if q % 2 == 0 else 1.4) * np.cos(q * np.pi / 5)) for q in range(10)][::-1], -90, '#ffd98a', w=0.4, emet=0.5)
    cortina(g, -96, -40, y0=150, y1=4, z=-52, recull=0.42, costat=-1, col='#7c3f9e', c2='#371a55', s=5); cortina(g, 40, 96, y0=150, y1=4, z=-52, recull=0.42, costat=1, col='#7c3f9e', c2='#371a55', s=8)
    g.posa('bar', caixa((0, 146, -50), (110, 7, 5), 0.6), '#c8903c', w=0.9, brill=0.5, res=0.8, pell=taques('#e0a848', '#7a4a28', 6, 0.2, 4, 0.2)); [g.posa(g.nom('ser_'), torn([(0, 0), (1.6, -1), (3.2, -5), (3.6, -9), (0, -9)], (x, 140, -46)), '#e6b04a', w=0.7, brill=0.5, res=0.45) for x in np.linspace(-84, 84, 13)]
    ninot(g, A(-62, 74, -34), 1.55, ('#c23a4a', '#6a1a2c'), 3, True); ninot(g, A(-32, 104, -46), 1.15, ('#4a8a5a', '#1f4a3a'), 5); ninot(g, A(62, 80, -34), 1.55, ('#3f6ab0', '#1e2f5a'), 8, True); ninot(g, A(32, 108, -46), 1.1, ('#d8a03a', '#7a4a20'), 9)
    # candilenes: petxines amb una flama
    for i, x in enumerate((-76, -48, 48, 76)): c = A(x, 0, 38); g.posa(g.nom('ca_'), torn([(0, 0), (5, 0), (6.2, 2.4), (5.0, 3.0), (0, 2.2)], c), '#e6b04a', w=0.8, brill=0.6, res=0.45); flama3(g, 'cf%d' % i, c + A(0, 3, 0), 8.0); g.glow(c + A(0, 7, 2), 15, '#ffc060', 0.45); g.fanal(c + A(0, 12, -14), '#ffb050', 0.6, 34)
    # el bagul dels que ja no surten
    fu = lambda m, s, e: g.posa(g.nom('bg_'), cares(rugos(m, 0.2, 5, s), 6, 0.4, s, bloc=True), '#7a4a32', w=0.95, res=0.6, pell=taques('#8a5438', '#3a201c', 6, 0.18, s, 0.15, e)); fu(caixa((-62, 11, 4), (19, 11, 11), 0.8), 4, (3, 1, 1)); fu(caixa((-64, 28, -9), (19, 2.4, 12), 0.8, rot((1, 0, 0), -62)), 5, (3, 1, 1)); [g.posa(g.nom('bf_'), caixa((-62 + 13 * q, 11, 4), (1.8, 11.5, 11.6), 0.3), '#c8963c', w=0.75, brill=0.5, res=0.5) for q in (-1, 1)]
    for i, (x, y) in enumerate(((-70, 24), (-61, 26.5), (-53, 23.5))): g.posa(g.nom('bc_'), ovoide((x, y, 4), (4.2, 4.6, 4.0), rot((0, 0, 1), 20 * (i - 1))), '#d8a878', w=0.85, res=0.42, pell=drap('#e0b080', '#8a5a40', i, 0.6)); [g.posa(g.nom('bu_'), esfera((x + 1.6 * q, y + 0.8, 7.8), 0.62), '#1a1420', w=0, res=0.25) for q in (-1, 1)]
    g.fanal(A(-46, 90, 10), '#a8ffb0', 0.5, 50); g.fanal(A(40, 96, 0), '#d0a0ff', 0.6, 56); return g


def barrinaire():
    """El fons del pou: la veta encara batega, i les vies s'acaben allà on s'acaba el valor."""
    g = escena('mina', 75); R = g.rg; RB = H('barrinaire')
    def roca(x, y, z, r, s, a='#4e3f4a', b='#241c26', k=(1.2, 1, 0.8)): g.posa(g.nom('rq_'), cares(rugos(ovoide((x, y, z), A(*k) * r), min(1.6, 0.07 * r), 9, s), 0.35 * r, 0.42, s), a, w=1.0, res=max(0.5, r * 0.04), pell=taques(a, b, 7, 0.2, s, 0.18))
    g.posa('fo', caixa((0, 70, -150), (150, 120, 3), 0.5), '#1a1220', w=0, res=3, emet=0.5, pell=lambda V, N: hexa('#6a2440') + (hexa('#140d18') - hexa('#6a2440')) * st(10, 78, np.hypot(V[:, 0] * 0.8, V[:, 1] - 44))[:, None]); terra_nua(g, '#5a4a4c', '#2e2430', 6)
    for i, (x, y, z, r) in enumerate(((-88, 20, -60, 30), (-92, 66, -64, 32), (-80, 112, -70, 32), (-50, 142, -84, 30), (0, 154, -92, 32), (50, 144, -84, 30), (82, 114, -70, 32), (92, 66, -64, 32), (88, 20, -60, 30), (-66, 44, -100, 24), (66, 48, -100, 24), (-60, 90, -104, 26), (60, 92, -104, 26), (-28, 126, -112, 24), (28, 126, -112, 24))): roca(x, y, z, r, i + 2)
    # l'estintol de fusta
    fu = lambda m, s, e: g.posa(g.nom('es_'), cares(rugos(m, 0.25, 5, s), 7, 0.5, s, bloc=True), '#8a5e3c', w=1.0, res=0.7, pell=taques('#966844', '#442a20', 6, 0.18, s, 0.15, e)); [fu(con((56 * q, -4, -48), (50 * q, 112, -52), 6.0, 5.2), 4 + q, (1, 3, 1)) for q in (-1, 1)]; fu(caixa((0, 116, -50), (66, 6, 6), 0.8), 7, (3, 1, 1)); [fu(con((52 * q, 88, -48), (32 * q, 111, -48), 3.4, 3.4), 9 + q, (1, 1, 1)) for q in (-1, 1)]
    L = A(0, 92, -44); cadena(g, 'cd', [(0, 111, -44), (0, 101, -44)], '#4a4650', 1.6, w=0.5); g.posa('ll0', torn([(0, 0), (5.4, 0), (5.8, 1.4), (0, 1.6)], L - A(0, 6, 0)), '#4a4650', **FERRO); g.posa('ll1', ovoide(L, (4.4, 5.4, 4.4)), '#ffe0a0', w=0.7, emet=1, ombra=0, res=0.5); g.posa('ll2', torn([(0, 9.4), (2, 9), (6.4, 5.0), (6.0, 4.4), (0, 5.2)], L), '#4a4650', **FERRO); g.glow(L + A(0, 0, 4), 30, '#ffc860', 0.5); g.fanal(L + A(0, -4, 16), '#ffcf80', 1.0, 60)
    # les vetes de granat
    for i, (x, y, z, a, k) in enumerate(((-70, 34, -36, -34, 1.5), (-76, 78, -42, -66, 1.2), (72, 40, -36, 38, 1.55), (78, 88, -42, 70, 1.15), (-34, 118, -80, 200, 1.0), (30, 60, -92, 16, 1.0), (-36, 56, -92, -12, 1.1))):
        for j, (da, L_, r) in enumerate(((0, 17, 3.4), (26, 12.5, 2.7), (-24, 13.0, 2.7), (50, 8.0, 2.0), (-48, 8.5, 2.0))): RB.cristall(g, g.nom('cr_'), A(x, y, z), rot((0, 0, 1), -(a + da)) @ A(0, 1, 0.35), L_ * k, r * k, i + j, 0.9, 0.6)
        g.glow(A(x, y, z + 12), 24 * k, RB.GRA, 0.34); g.fanal(A(x, y, z + 22), '#ff7a90', 0.6, 34)
    # les vies i la vagoneta plena
    for q in (-1, 1): g.posa(g.nom('vi_'), con((16 * q + 4, 0.8, 64), (7 * q, 1.4, -100), 1.3, 0.9), '#8a8c9a', w=0.75, brill=0.6, res=0.5)
    for i in range(9): z = 56 - 17 * i; w_ = 22 - 0.7 * i * 1.6; g.posa(g.nom('tv_'), cares(caixa((2.0 * (1 - i / 9), -0.6, z), (w_, 1.4, 3.2), 0.4), 6, 0.4, i, bloc=True), '#6a4a34', w=0.7, res=0.55, pell=taques('#76523a', '#38241e', 5, 0.18, i, 0.16, (3, 1, 1)))
    c = A(64, 0, -8); g.posa('va', cares(treu(caixa(c + A(0, 17, 0), (19, 11, 13), 1.0), caixa(c + A(0, 22, 0), (16.6, 10, 10.6), 0.6)), 9, 0.4, 3, bloc=True), '#5a5c6a', w=1.0, brill=0.4, res=0.6, pell=taques('#666878', '#2c2c3a', 5, 0.2, 3, 0.2)); [g.posa(g.nom('ro_'), torn([(0, -1.4), (5.4, -1.4), (6.2, -0.6), (6.2, 0.6), (5.2, 1.4), (0, 1.4)], c + A(11 * q, 5, 14), rot((1, 0, 0), 90)), '#3a3a48', w=0.9, brill=0.5, res=0.45) for q in (-1, 1)]
    for i in range(12): RB.cristall(g, g.nom('cv_'), c + A(R.uniform(-13, 13), 25, R.uniform(-8, 8)), A(R.uniform(-0.6, 0.6), 1, R.uniform(-0.3, 0.6)), R.uniform(6, 11), R.uniform(1.8, 2.8), i, 0.8, 0.5)
    g.glow(c + A(0, 32, 6), 22, RB.GRA, 0.35)
    # la caixa de cartutxos i el pic de recanvi
    fu(caixa((-62, 9, 14), (15, 9, 10), 0.8), 12, (3, 1, 1)); [g.posa(g.nom('di_'), con((-73 + 5.4 * i, 14, 14 + (i % 2) * 3), (-73 + 5.4 * i, 26 + (i % 3), 14 + (i % 2) * 3), 2.4, 2.4), RB.DIN, w=0.8, res=0.45, pell=drap(RB.DIN, RB.DIN2, i, 0.6)) for i in range(5)]; [g.posa(g.nom('dm_'), tubm(corba([(-73 + 5.4 * i, 27, 14), (-72 + 5.4 * i, 31, 15), (-69 + 5.4 * i, 33, 15)], pas=5), 0.4, 6), '#d8c49a', w=0.4) for i in range(5)]
    roca(-86, 4, 30, 9, 31); roca(84, 3, 34, 8, 32); roca(-30, 2, 44, 4.5, 33); roca(36, 1.6, 46, 4.0, 34); return g


def penell():
    """La punxa del campanar: a sota dorm el poble, i el suport de ferro d'on se'n va anar és buit."""
    g = escena('campanar', 77); R = g.rg; RP = H('penell'); cel(g, '#e08a5a', '#25305c', '#f4b87a', s=67, estrelles=30, terra_=10); g.glow(A(-60, 34, -200), 74, '#ffd890', 0.42)
    for i, (y, L, x0) in enumerate(((112, 60, -50), (126, 44, 40), (90, 40, 62))): g.posa(g.nom('ve_'), tubm(corba([(x0 - L / 2, y, -150), (x0, y + 4, -150), (x0 + L / 2, y + 1, -150), (x0 + L / 2 + 8, y + 7, -150), (x0 + L / 2 + 2, y + 11, -150)], pas=9), np.concatenate([np.linspace(0.2, 1.2, 25), np.linspace(1.2, 0.2, 12)])[:37], 6) if False else con((x0 - L / 2, y, -150), (x0 + L / 2, y + 3, -150), 0.8, 0.3), '#ffe0b8', w=0, emet=0.6, ombra=0, res=0.7)
    # el poble, molt avall
    for x, w, h, z, c in ((-84, 13, 22, -170, '#5a4a70'), (-60, 11, 30, -174, '#4a3e64'), (-38, 13, 18, -168, '#5a4a70'), (-14, 10, 26, -174, '#4a3e64'), (12, 13, 20, -168, '#5a4a70'), (36, 10, 32, -174, '#4a3e64'), (60, 14, 20, -168, '#5a4a70'), (86, 12, 28, -174, '#4a3e64')): silueta(g, [(x - w, -30), (x + w, -30), (x + w, h - 10), (x, h + 2), (x - w, h - 10)], z, c); finestreta(g, x - 4, h - 17, z + 5, 1.7, 2.2, '#ffc860', 0.3)
    # la teulada, que baixa cap als costats: fileres de teula vidrada
    g.posa('t0', caixa((0, -26, -20), (150, 4, 170), 0.5), '#1c1626', w=0, res=6)
    for j in range(8):
        z = -62 + 17 * j
        for i in range(-7, 8): x = 13.6 * (i + 0.5 * (j % 2)); y = -3.0 - 0.0052 * x * x; sd = int(R.integers(999)); a, b = (('#3f7f86', '#1d3f4e') if (i + j) % 5 else ('#d8a84a', '#7a4e28')); g.posa(g.nom('ts_'), ovoide((x, y, z), (7.8, 3.2, 11), rot((0, 0, 1), -0.6 * x) @ rot((1, 0, 0), 5)), a, w=0.85, brill=0.35, res=0.75, pell=taques(a, b, 5, 0.2, sd, 0.2))
    # el suport del penell, buit, amb la rosa dels vents
    c = A(-58, -10, -30); g.posa('su0', torn([(0, 0), (11, 0), (12, 4), (7, 9), (4.6, 18), (0, 18)], c), '#77707e', w=1.0, res=0.7, pell=taques('#807988', '#3e3848', 5, 0.2, 3, 0.2)); fe = taques(RP.FE, RP.FE2, 4, 0.18, 3, 0.18); g.posa('su1', con(c + A(0, 16, 0), c + A(0, 104, 0), 1.5, 0.9), RP.FE, w=0.95, brill=0.5, res=0.5, pell=fe); g.posa('su2', esfera(c + A(0, 74, 0), 4.0), RP.OR, w=0.95, brill=0.6, res=0.5, pell=taques(RP.OR, RP.OR2, 3, 0.2, 4, 0.2))
    for q, L in ((-1, 20), (1, 20)): g.posa(g.nom('sb_'), con(c + A(0, 62, 0), c + A(L * q, 62, 4), 1.0, 0.8), RP.FE, w=0.8, brill=0.5, res=0.45, pell=fe)
    e = c + A(-20, 62, 4); g.posa('sO', aro(e - A(5, 0, 0), 2.4, 4.0, 1.4, rot((1, 0, 0), 90)), RP.OR, w=0.85, brill=0.5, res=0.42); e = c + A(20, 62, 4); [g.posa(g.nom('sE_'), con(e + A(*a), e + A(*b), 0.9, 0.9), RP.OR, w=0.8, brill=0.5, res=0.42) for a, b in (((2, -4, 0), (2, 4, 0)), ((2, 4, 0), (7, 4, 0)), ((2, 0, 0), (6, 0, 0)), ((2, -4, 0), (7, -4, 0)))]; g.posa('sx', con(c + A(0, 100, 0), c + A(1.6, 108, 1), 1.3, 0.5), '#8a5a4a', w=0.7, res=0.4)
    # la campana, a la dreta, sota el seu arc de ferro
    d = A(62, 40, -44); [g.posa(g.nom('ab_'), con((62 + 25 * q, -14, -46), (62 + 23 * q, 74, -46), 4.2, 3.6), '#6a6272', w=1.0, res=0.6, pell=taques('#76707e', '#3a3442', 5, 0.2, 4, 0.2, (1, 3, 1))) for q in (-1, 1)]; g.posa('ac', tubm(corba([(39, 72, -46), (46, 92, -46), (62, 100, -46), (78, 92, -46), (85, 72, -46)], pas=8), 4.0, 10), '#6a6272', w=1.0, pell=taques('#76707e', '#3a3442', 5, 0.2, 5, 0.2)); g.posa('cm', torn([(0, 42), (3, 42), (7, 39), (10, 32), (11.5, 18), (15, 6), (18.6, 0), (17.4, -1.4), (13, 2), (0, 2)], d), RP.OR, w=1.1, brill=0.55, res=0.6, pell=taques(RP.OR, RP.OR2, 6, 0.2, 3, 0.2)); [g.posa(g.nom('cr_'), aro(d + A(0, y, 0), r - 0.4, r + 0.7, 1.2), RP.OR, w=0.7, brill=0.6, res=0.45) for y, r in ((8, 14.6), (28, 10.6))]; g.posa('bt', U(con(d + A(0, 4, 0), d + A(2.4, -9, 2), 1.2, 1.4), esfera(d + A(2.6, -10, 2), 3.2), k=0.6), '#3a3644', w=0.9, res=0.45); g.posa('cj', con((44, 86, -45), (80, 86, -45), 2.4, 2.4), '#5a3c2c', w=0.9, res=0.5)
    for i, (x, y, z) in enumerate(((-20, 100, -120), (-6, 108, -122), (12, 102, -120), (28, 112, -124))): [g.posa(g.nom('oc_'), tubm(corba([(x, y, z), (x + 3.6 * q, y + 2.6, z), (x + 7 * q, y + 0.6, z)], pas=5), np.linspace(0.8, 0.2, 11), 5), '#2a2438', w=0.3, ombra=0) for q in (-1, 1)]
    for i in range(7): p = A(R.uniform(-76, 76), R.uniform(10, 110), R.uniform(-60, 14)); RP.ploma(g, g.nom('pm_'), p, rot((0, 0, 1), R.uniform(0, 360)) @ A(0, 1, 0), (0.2, 0.1, 1), 9.0, 2.2, i, 0.7, RP.FE3, RP.FE, 0.5)
    g.fanal(A(-40, 60, 20), '#ffc890', 0.8, 70); g.fanal(A(50, 90, 0), '#a8c0ff', 0.5, 60); return g


def hivernera():
    """La sala del tron de gel: fa anys que no hi entra ningú, i ella ho prefereix."""
    g = escena('cripta', 79); R = g.rg; RH = H('hivernera'); cel(g, '#4a86c0', '#101a3c', '#8fd8ff', s=71, estrelles=50, terra_=20)
    # l'aurora
    for i, (x0, col, y) in enumerate(((-60, '#7affd0', 118), (4, '#8fd0ff', 130), (56, '#a8a0ff', 116))): [g.glow(A(x0 + 7 * j, y + 8 * np.sin(j * 0.8 + i), -196), 17, col, 0.18) for j in range(8)]
    for z, s, a, b, y0, n in ((-180, 3, '#6a94c8', '#3a5a94', 52, 9), (-160, 8, '#4a74b0', '#2c447c', 30, 8)): silueta(g, [(-130, -20), (130, -20)] + [q for i in range(n) for x in (130 - 260 * i / (n - 1),) for q in ((x, y0 + 26 * abs(np.sin(i * 2.3 + s))), (x - 130 / (n - 1), y0 - 6 + 8 * np.sin(i * 1.7)))], z, a)
    terra_nua(g, '#dfe9fb', '#7f96c8', 6)
    # el llac glaçat, amb les esquerdes
    g.posa('ll', caixa((0, 1.0, 4), (62, 0.8, 40), 0.5), '#6ab0e0', w=0.6, brill=0.9, res=0.8, emet=0.15, pell=lambda V, N: hexa('#3f7ab8') + (hexa('#c8f0ff') - hexa('#3f7ab8')) * (st(0.05, 0.45, soroll3(V * (0.05, 0.1, 0.05), 5)))[:, None]); [g.posa(g.nom('eq_'), tubm(corba([A(*p) for p in P], pas=4), 0.4, 5), '#eafaff', w=0, emet=0.6, ombra=0) for P in (((-50, 2, 30), (-30, 2, 20), (-22, 2, 30), (-6, 2, 24)), ((52, 2, 28), (34, 2, 16), (26, 2, 24), (10, 2, 34)), ((-34, 2, 6), (-28, 2, 18)), ((38, 2, 0), (34, 2, 14)))]
    # columnes i caramells grossos, a banda i banda
    for i, (x, z, H_, r) in enumerate(((-78, -40, 150, 13), (78, -40, 150, 13), (-52, -84, 150, 10), (52, -84, 150, 10))): g.posa(g.nom('co_'), cares(rugos(tub([(x, -4, z), (x * 0.98, H_ * 0.5, z), (x, H_ + 10, z)], [r * 1.25, r * 0.80, r * 1.3], k=1.0), 0.7, 6, i), 8, 0.7, i, bloc=True), '#8fc8f0', w=1.0, brill=0.8, res=0.9, emet=0.12, pell=taques('#a8dcf8', '#3f70b0', 9, 0.2, i, 0.2, (0.7, 2.6, 0.7)))
    for i, (x, y, z, a, L, r) in enumerate(((-84, 0, 4, 12, 58, 9), (-68, 0, 14, 26, 34, 6.5), (-92, 0, 20, -4, 40, 7), (86, 0, 4, -12, 62, 9.5), (70, 0, 14, -26, 36, 6.5), (92, 0, 22, 2, 42, 7), (-40, 0, -60, 12, 40, 7), (40, 0, -60, -14, 44, 7), (-56, 0, 32, 34, 18, 4.4), (56, 0, 32, -34, 20, 4.4))): RH.caramell(g, g.nom('cr_'), A(x, y - 1, z), rot((0, 0, 1), -a) @ A(0, 1, 0.06), L, r, i, 1.0, 0.32)
    for i, x in enumerate(np.linspace(-90, 90, 15)): RH.caramell(g, g.nom('cp_'), A(x, 158, -30 - 16 * (i % 3)), A(0.03, -1, 0.0), R.uniform(16, 44), R.uniform(3.0, 5.4), i, 0.85, 0.3)
    # el respatller del tron, com un sol de gel
    for i, a in enumerate((-64, -44, -24, 0, 24, 44, 64)): RH.caramell(g, g.nom('tr_'), A(0.42 * a, 26, -62), rot((0, 0, 1), -a) @ A(0, 1, 0), (62, 74, 88, 104, 88, 74, 62)[i], (6.4, 7.0, 7.6, 8.4, 7.6, 7.0, 6.4)[i], i, 1.0, 0.28)
    RH.floc(g, 'fl', A(-44, 96, -30), 11, rot((0, 0, 1), 12), w=0.7); RH.floc(g, 'f2', A(50, 112, -34), 8, rot((0, 0, 1), 40), w=0.7)
    for i in range(34): p = A(R.uniform(-84, 84), R.uniform(8, 142), R.uniform(-80, 24)); g.posa(g.nom('n_'), esfera(p, R.uniform(0.5, 1.2)), '#ffffff', w=0, emet=0.9, ombra=0, res=0.3)
    g.fanal(A(0, 90, -20), '#a8e8ff', 0.9, 70); g.fanal(A(-60, 40, 26), '#8fd0ff', 0.6, 50); g.fanal(A(60, 40, 26), '#b8c8ff', 0.6, 50); return g


def dalla():
    """El camp a mig segar: les espigues s'inclinen quan passa, i de la terra segada en surten llums."""
    g = escena('fons', 81); R = g.rg; RD = H('dalla'); cel(g, '#3f5a7a', '#120f28', '#6a86a8', s=73, estrelles=54, terra_=36); lluna(g, (-34, 110, -200), 27, '#e8fff0', '#a8c8b8', '#8affc8', 0.5)
    for z, s, col, y0 in ((-182, 3, '#33406a', 40), (-162, 7, '#262f54', 28)): silueta(g, [(-120, -20), (120, -20)] + [(x, y0 + 7 * np.sin(x * 0.035 + s) + 3 * np.sin(x * 0.09 + s * 2)) for x in np.linspace(120, -120, 25)], z, col)
    # una ermita i un arbre sec, a contrallum
    x, y, z = 46, 36, -152; silueta(g, [(x - 13, y - 14), (x + 13, y - 14), (x + 13, y + 9), (x, y + 19), (x - 13, y + 9)], z, '#1b1a38'); silueta(g, [(x - 20, y - 14), (x - 11, y - 14), (x - 11, y + 24), (x - 15.5, y + 34), (x - 20, y + 24)], z + 2, '#1b1a38'); finestreta(g, x - 15.5, y + 18, z + 6, 1.6, 2.6, '#8affc8', 0.4)
    c = A(76, 0, -70); NE = '#2a2440'; P = lambda *Q: g.posa(g.nom('ar_'), tubm(corba([c + A(*q) for q in Q], pas=8), np.linspace(R.uniform(3, 4) if len(Q) > 3 else 2.0, 0.4, (len(Q) - 1) * 8 + 1), 8), NE, w=0.85, pell=taques('#3a3252', '#171328', 5, 0.2, 3, 0.2, (0.6, 3, 0.6))); g.posa('at', rugos(tub([c + A(0, -4, 0), c + A(-3, 34, 0), c + A(4, 70, 0), c + A(-2, 104, 0)], [9, 6.4, 5.0, 2.0], k=1.0), 0.6, 5, 4), NE, w=1.0, res=0.8, pell=taques('#3a3252', '#171328', 6, 0.2, 3, 0.2, (0.6, 3, 0.6))); P((-2, 44, 0), (-18, 58, 2), (-26, 76, 0), (-40, 84, 0)); P((3, 64, 0), (18, 78, 2), (20, 96, 0), (32, 110, 0)); P((1, 84, 0), (-12, 98, 0), (-12, 116, 0), (-22, 126, 0)); P((-20, 62, 2), (-34, 62, 2), (-44, 70, 0))
    for i, (dx, dy) in enumerate(((-36, 86), (18, 98))): p = c + A(dx, dy, 3); g.posa(g.nom('co_'), U(ovoide(p, (3.4, 5.0, 3.4)), ovoide(p + A(-0.8, 6.2, 0.8), (2.8, 2.6, 2.7)), con(p + A(1, -3, -1), p + A(3.4, -9, -1.4), 1.8, 0.7), k=1.1), '#1a1626', w=0.9, res=0.4); g.posa(g.nom('cb_'), con(p + A(-2.6, 6.0, 2.2), p + A(-5.8, 5.0, 2.8), 0.9, 0.1), '#8a7a6a', w=0.5, res=0.3); g.posa(g.nom('cu_'), esfera(p + A(-1.8, 6.8, 3.0), 0.55), '#7dffc0', w=0, emet=1, ombra=0, res=0.2)
    terra_nua(g, '#5a5a58', '#2c2c3c', 5, '#6a6a48')
    def espiga(p, h, t, s): d = A(np.sin(t), np.cos(t), 0.04); e = p + d * h; g.posa(g.nom('ti_'), con(p, e, 0.5, 0.34), '#a8a068', w=0.4, res=0.45); [g.posa(g.nom('gr_'), ovoide(e + d * (1.9 * j) + A((1.0 if j % 2 else -1.0), 0, 0.4), (1.2, 1.9, 1.0), rot((0, 0, 1), -np.degrees(t) + (18 if j % 2 else -18))), '#d8c878', w=0.45, res=0.4) for j in range(5)]
    for i in range(64):
        s = -1 if i % 2 else 1; x = s * R.uniform(34, 94); zz = R.uniform(-70, 36); espiga(A(x, -1, zz), R.uniform(30, 50) * (1 - 0.0035 * (zz + 70)), s * 0.10 + R.uniform(-0.12, 0.12) - 0.10, i)
    # el rostoll, al mig, i les ànimes que en surten
    for i in range(46): x, zz = R.uniform(-34, 34), R.uniform(-60, 48); g.posa(g.nom('ro_'), con((x, -1, zz), (x + R.uniform(-0.6, 0.6), R.uniform(3, 6), zz), 0.55, 0.45), '#a89a68', w=0.4, res=0.4)
    for i, (x, y, zz, k) in enumerate(((-52, 58, -10, 2.0), (-72, 88, -30, 1.6), (46, 70, -14, 1.8), (30, 118, -50, 1.3), (-26, 122, -56, 1.2), (66, 34, 24, 1.6))): RD.anima(g, g.nom('an_'), A(x, y, zz), (0.16 * (-1) ** i, 1, 0), k * 0.92); g.fanal(A(x, y, zz + 14), '#7dffc0', 0.5, 34)
    # la tanca del camp, trencada
    for i, (x, zz, h, a) in enumerate(((-70, 26, 24, 9), (-54, 20, 17, -14), (-40, -44, 20, -7), (52, 22, 22, -11), (68, 14, 15, 16))): T = rot((0, 0, 1), a); q = A(x, -2, zz); g.posa(g.nom('cr_'), cares(rugos(U(caixa(q + T @ A(0, h / 2, 0), (2.4, h / 2, 1.7), 0.4, T), con(q + T @ A(-0.6, h - 1, 0), q + T @ A(0.9, h + 5, 0), 2.2, 0.3), k=0.4), 0.2, 4, i), 6, 0.4, i, bloc=True), '#6a5a58', w=0.9, res=0.5, pell=taques('#766460', '#352c34', 5, 0.2, i, 0.18, (1, 3, 1)))
    for i in range(20): p = A(R.uniform(-80, 80), R.uniform(6, 100), R.uniform(-60, 30)); g.posa(g.nom('ll_'), esfera(p, R.uniform(0.4, 0.9)), '#c8ffe0', w=0, emet=1, ombra=0, res=0.3); g.glow(p, 4, '#5cffb0', 0.35)
    g.fanal(A(-34, 100, -20), '#c0ffe0', 0.8, 80); g.fanal(A(0, 20, 40), '#7dffc0', 0.4, 50); return g


HEROIS = dict(cuinera=cuinera, titellaire=titellaire, barrinaire=barrinaire, penell=penell, hivernera=hivernera, dalla=dalla)
def fes(v): return HEROIS[v]()
NOMS = {'retrat_cuinera': 'cuinera', 'retrat_titellaire': 'titellaire', 'retrat_barrinaire': 'barrinaire', 'retrat_penell': 'penell', 'retrat_hivernera': 'hivernera', 'retrat_dalla': 'dalla'}
