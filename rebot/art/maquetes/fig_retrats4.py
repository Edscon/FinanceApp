# Els fons dels retrats (4): el lloc de cada heroi de la 0.071. De nit, i amb la llum de qui hi viu.
from fig_retrats3 import *
from heroi import drap
import importlib
H = lambda n: importlib.import_module('fig_heroi_' + n)


FERRO_C = '#3a3640'


def ninot(g, c, k, col, s=1, viu=False):
    """Un titella penjat dels seus fils, esperant torn: cap de fusta, vestit i mans que cauen."""
    R = np.random.default_rng(s); a = R.uniform(-16, 16); T = rot((0, 0, 1), a * 0.5); h = lambda *v: c + T @ (A(*v) * k); g.posa(g.nom('nc_'), ovoide(h(0, 9.6, 0), (3.4 * k, 3.8 * k, 3.3 * k)), '#d8a878', w=0.85, res=0.42, pell=fus(s, (0.7, 1.9, 0.7))if False else drap('#e0b080', '#8a5a40', s, 0.6)); g.posa(g.nom('nn_'), con(h(0.4, 9.2, 3.0), h(1.4, 8.8, 5.2), 0.8 * k, 0.6 * k), '#c84a3a', w=0.5, res=0.3)
    for q in (-1, 1): g.posa(g.nom('nu_'), esfera(h(1.3 * q + 0.4, 10.2, 3.1), 0.6 * k), '#8dff9a' if viu else '#1a1420', w=0, emet=1.0 if viu else 0, ombra=0, res=0.2)
    g.posa(g.nom('nb_'), torn([(0, 13.6), (1.2, 13.4), (3.9, 11.4), (4.2, 10.8), (0, 10.6)], c, T).escala((k, k, k), c), col[1], w=0.8, res=0.45); g.posa(g.nom('nv_'), torn([(0, 6.8), (1.8, 6.6), (2.8, 3.0), (4.8, -4.6), (4.4, -4.8), (0, -3.6)], c, T, ang=lambda a_, r, y: 1 + 0.09 * np.cos(7 * a_)).escala((k, k, k), c), col[0], w=0.9, res=0.45, pell=drap(col[0], col[1], s, 0.8))
    for q in (-1, 1): m = h(6.0 * q, 1.6 + 2.4 * R.random(), 1.2); g.posa(g.nom('na_'), con(h(1.8 * q, 5.6, 0), m, 1.1 * k, 1.2 * k), col[0], w=0.75, res=0.4); g.posa(g.nom('nm_'), esfera(m, 1.25 * k), '#d8a878', w=0.6, res=0.35); g.posa(g.nom('np_'), con(h(1.6 * q, -4.0, 0.4), h(1.9 * q, -8.6, 0.6), 0.8 * k, 1.0 * k), '#4a3040', w=0.7, res=0.4); g.posa(g.nom('nf_'), tubm(corba([m, m + A(-0.6 * q, 30, 0), A(m[0] - q, 170, m[2])], pas=4), 0.22, 5), '#cfe8d0' if viu else '#a89a90', w=0.2, ombra=0, emet=0.5 if viu else 0.1)
    g.posa(g.nom('nf_'), tubm(np.array([h(0, 13, 0), A(c[0], 170, c[2])]), 0.22, 5), '#cfe8d0' if viu else '#a89a90', w=0.2, ombra=0, emet=0.5 if viu else 0.1)
    if viu: g.glow(h(0.4, 10, 5), 9 * k, '#8dff9a', 0.4)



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


HEROIS = dict(hivernera=hivernera, dalla=dalla)
def fes(v): return HEROIS[v]()
NOMS = {'retrat_hivernera': 'hivernera', 'retrat_dalla': 'dalla'}
