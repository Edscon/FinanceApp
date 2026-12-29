# Els fons dels lots del Corb (0.092): un lloc per a cada lot, amb algú que hi té una cosa a fer. Són apaïsats: el personatge va a l'esquerra, i cap a la dreta
# el lloc s'apaga, que és on hi va el que porta el lot.
import importlib
from fig_retrats7 import *
from fig_retrats6 import torxa, teranyina
from fig_retrats4 import ninot
import fig_baguls, fig_piles
from fig_monedes import GR, SA
from fig_botiga import cosa, fusta_, penja, prestatge
M = importlib.import_module
VERD = ['#3fae4a', '#9cf27a', '#f2ffd8']

def ample(pal, llav, y0=52, cap=9): g = Escena(U=150, alt=58, y0=y0, px=9); g.pal, g.llav, g.rg = PAL[pal], llav, np.random.default_rng(llav); return g
def algu(g, mod, v, k, o, gy=20):
    """Hi posa un personatge del joc, engrandit k vegades, girat gy graus i amb els peus a o."""
    f = M(mod).fes(v); T, o = rot((0, 1, 0), gy), A(*o); m = lambda P: np.asarray(P, float) @ T.T * k + o
    for p in f.P: g.P.append({**p, 'm': Malla(m(p['m'].V), p['m'].F, None if p['m'].N is None else p['m'].N @ T.T, p['m'].C), 'w': p['w'] * min(k, 1.9), 'nom': 'x_' + p['nom']})
    for t in f.T: g.T.append({**t, 'P': m(t['P']), 'w': t['w'] * k * 0.8, 'marge': t.get('marge', 0.5) * k})
    for a in f.fan: g.fan.append({**a, 'p': m(a['p']), 'r': a['r'] * k})
    for h in f.halo: g.halo.append({**h, 'p': m(h['p']), 'r': h['r'] * k * 0.78})
def foguera_(g, x, y, z, k=1.0, cols=CALID, col='#ff9a34'):
    for i, a in enumerate((-62, -20, 24, 66, 100)): d = A(np.cos(np.radians(a)), 0.16, np.sin(np.radians(a)) * 0.7) * 8 * k; fusta_(g, con(A(x, y, z) - d, A(x, y, z) + d, 1.7 * k, 1.4 * k), 20 + i, (1, 1, 1), '#5a4030', '#1d1314')
    for i, (dx, h) in enumerate(((-3.2, 9), (0.4, 15), (3.6, 10))): flama3(g, g.nom('ff_'), A(x + dx * k, y + 0.5, z + 2 - i), h * k, cols, 1.5 * k, 0.06 * (i - 1))
    g.glow(A(x, y + 6 * k, z + 6), 27 * k, col, 0.55); g.fanal(A(x, y + 9 * k, z + 13 * k), col, 1.25, 52 * k)
def munts(g, z, col, L, s=1):
    """Muntanyes lluny: una carena trencada, amb un vessant més clar que l'altre."""
    R = np.random.default_rng(int(abs(z)) + s)
    for i, (x, w, h) in enumerate(L):
        u = np.linspace(-1, 1, 13); y = h * (1 - np.abs(u - 0.08) ** 0.85) + R.uniform(-0.07, 0.07, 13) * h; y[0] = y[-1] = 0; D = [(x + w * a, b) for a, b in zip(u + R.uniform(-0.04, 0.04, 13), y)]; k = int(np.argmax(y)); c = D[k]
        silueta(g, [(x - w * 1.05, -20), (x + w * 1.05, -20)] + D[::-1], z - 2 * i, col); clar = '#%02x%02x%02x' % tuple(int(255 * min(1, v * 1.28)) for v in hexa(col)) if max(hexa(col)) <= 1 else col
        silueta(g, [c, (c[0] - w * 0.16, c[1] - h * 0.34), (c[0] - w * 0.10, c[1] - h * 0.62), (c[0] - w * 0.36, 0), (x - w, 0)] + D[1:k], z - 2 * i + 4.6, clar, w=0)
def moneda(g, x, y, z, a=0, b=0, r=1.9): g.posa(g.nom('mo_'), torn([(0, -0.3), (r, -0.3), (r, 0.3), (0, 0.3)], (x, y, z), rot((0, 0, 1), a) @ rot((1, 0, 0), b)), '#e0aa48', w=0.6, brill=0.7, res=0.3)

def franc():
    """La tenda del Corb: vermella, amb calaveres que fan llum i una caixa que mira."""
    g = ample('hort', 301); R = g.rg; g.posa('w1', caixa((0, 30, -90), (120, 60, 2), 0.5), '#2a0a10', w=0, res=4, pell=taques('#3a0e16', '#1a060b', 14, 0.2, 3)); terra_nua(g, '#4a1a20', '#210a0f', 9)
    for i in range(13):   # el drap de la tenda, que cau a plecs
        x = -78 + 13 * i; L = [corba([(x + 13 * u + (x + 13 * u) * -0.16 * (1 - 0), 62, -60), (x + 13 * u, 30, -52 + 3 * np.sin(np.pi * u)), (x + 13 * u + 1.5 * np.sin(i), -4, -46 + 5 * np.sin(np.pi * u))], pas=8) for u in np.linspace(0, 1, 7)]
        g.posa(g.nom('te_'), graella(np.stack(L, 1)), '#5c1620', w=1.1, rev='#1e070c', res=0.6, pell=taques('#641a24', '#2e0a12', 9, 0.12, 3 + i, 0.2, (1.6, 0.4, 1)))
    cr = lambda x, y, z, k, a, em=False: crani(g, g.nom('cr_'), A(x, y, z), rot((0, 1, 0), a), k, '#c9bda2', w=1.0, ull='#ff9a34' if em else '#170a0c', fons='#170a0c', dents=4, barra=False)
    cosa(g, 'vell', 1.35, (-44, 13, -6)); cr(-20, 1.5, 6, 1.35, 18, True); cr(-9, -0.5, 14, 1.0, -20); cr(-66, 0, 12, 1.2, 24, True); cr(26, -0.5, -4, 1.1, -14); cr(46, 0, 6, 1.3, 12); cr(38, -1, 14, 0.85, -30)
    for x, y, z in ((-20, 3, 14), (-66, 3, 20)): g.fanal(A(x, y + 4, z), '#ff8a34', 0.8, 34); g.glow(A(x, y, z), 9, '#ff9a34', 0.5)
    g.fanal(A(-34, 40, 34), '#ffb070', 0.9, 70); return g

def neu():
    """Nit al ras: el cavaller errant fa guàrdia al foc, i la neu ja li ha tapat les petjades."""
    g = ample('fons', 303); cel(g, '#3f4f74', '#141c34', '#66779c', s=83, estrelles=26, terra_=0); munts(g, -150, '#33405e', [(-60, 40, 44), (-8, 46, 36), (58, 44, 50)]); munts(g, -120, '#232c46', [(-84, 30, 30), (24, 40, 22), (84, 30, 30)]); terra_nua(g, '#7486a8', '#3f4d6e', 5)
    for i, (x, z, r) in enumerate(((-66, -30, 12), (52, -34, 14), (30, -10, 8), (70, 4, 9), (-12, -40, 9))): g.posa(g.nom('ne_'), rugos(ovoide((x, -4, z), (r * 1.5, r * 0.62, r)), 0.4, 5, i), '#8a9cbc', w=0.9, res=0.5, pell=taques('#92a4c4', '#566686', 8, 0.16, i))
    algu(g, 'fig_heroi_errant', '', 1.12, (-46, -4, 4), 26); foguera_(g, -8, -1, 16, 1.0)
    for x, z, h, i in ((24, -20, 34, -12), (33, -26, 26, 10)): llanca_(g, x, z, h, i, i > 0, 3 + i)
    R = g.rg
    for i in range(46): x, y, z = R.uniform(-74, 74), R.uniform(2, 54), R.uniform(10, 60); g.posa(g.nom('fl_'), esfera((x, y, z), R.choice((0.35, 0.55, 0.8))), '#eef4ff', w=0, emet=0.8, ombra=0, res=0.25)
    return g

def garsa():
    """El niu de la garsa: tot el que brilla li ha caigut del cel, i en té les claus."""
    g = ample('hort', 305); cel(g, '#7a4a3a', '#20162c', '#a86a48', s=85, estrelles=10, terra_=0); lluna(g, (34, 34, -200), 10, '#ffe0b0', '#d89a68', '#ffb070', 0.4); munts(g, -150, '#2c1c28', [(-70, 40, 30), (0, 50, 20), (66, 40, 34)]); terra_nua(g, '#4a3830', '#241a1c', 5)
    g.posa('br', tubm(corba([(-86, -8, -8), (-60, 1, -4), (-26, 0, 0), (10, 5, -4), (46, 17, -10)], pas=12), np.linspace(7.5, 1.8, 49), 14), '#54423a', w=0.95, res=0.5, pell=taques('#54423a', '#2a1f20', 5, 0.2, 31, 0.15, (3, 1, 1))); g.posa('br2', tubm(corba([(-4, 3, -2), (10, 14, -4), (18, 30, -8)], pas=10), np.linspace(2.8, 0.7, 21), 10), '#54423a', w=0.95, res=0.4, pell=taques('#54423a', '#2a1f20', 5, 0.2, 33, 0.15, (1, 3, 1)))
    R = g.rg
    for i in range(44): a = R.uniform(0, 6.28); c = A(-42, 6, 2); g.posa(g.nom('ni_'), con(c + A(19 * np.cos(a), R.uniform(-4, 4), 11 * np.sin(a)), c + A(19 * np.cos(a + 0.75), R.uniform(-3, 5), 11 * np.sin(a + 0.75)), 0.75, 0.5), ('#6a5040', '#4e3a30', '#7c604a')[i % 3], w=0.7, res=0.35)
    for i in range(22): moneda(g, -42 + R.uniform(-15, 15), 6.5 + R.uniform(0, 1.5), 4 + R.uniform(-4, 9), R.uniform(-30, 30), R.uniform(-40, 60))
    algu(g, 'fig_garsa', 0, 1.42, (-47, 6, -1), 24)
    for i, (x, y, l) in enumerate(((16, 27, 4), (34, 13, 1.5), (45, 16.5, 2.5))): g.posa(g.nom('co_'), con((x, y, 4), (x, y - l, 4), 0.25, 0.25), '#2a1f1c', w=0.5, res=0.25); q = A(x, y - l - 2.4, 4); g.posa(g.nom('cl_'), aro(q, 1.5, 2.5, 0.5, rot((1, 0, 0), 90)), '#dca84a', w=0.85, res=0.2, brill=0.7); g.posa(g.nom('cl_'), con(q + A(0, -2.2, 0), q + A(0, -9.6, 0), 0.65, 0.65), '#dca84a', w=0.85, res=0.2, brill=0.7); [g.posa(g.nom('cl_'), caixa(q + A(1.5, -7.2 - 1.9 * j, 0), (1.3, 0.55, 0.5), 0.1), '#dca84a', w=0.7, res=0.2, brill=0.6) for j in (0, 1)]
    g.glow(A(-42, 12, 14), 20, '#ffc04a', 0.35); g.fanal(A(-30, 20, 34), '#ffc27a', 1.0, 60); return g

def farga():
    """El caliu: el braser gros no deixa que s'apagui la fornal, encara que ja no hi hagi ferrer."""
    g = ample('taller', 307) if 'taller' in PAL else ample('fons', 307); g.pal = {**g.pal, 'paret1': '#4c3a3c', 'paret2': '#38292e', 'paret3': '#261c22'}; ar = lambda x, y, a, b: abs(x + 6) < 17 + a * 0.4 and y < 34 + b * 0.4; mur(g, w=(16, 26), h=(11, 15), buit=ar); treu_fons(g); lloses(g)
    g.posa('w1', caixa((0, 30, ZP - 30), (120, 60, 2), 0.5), '#2a0c08', w=0, res=4)
    for i in range(9): a = np.pi * (i + 0.5) / 9; bloc(g, A(-6 + 22 * np.cos(a), 24 + 14 * np.sin(a), ZP + 1), A(4.6, 4.0, 6.0), 500 + i, w=0.95)
    for q in (-1, 1): [bloc(g, A(-6 + 22 * q, 3 + 9 * i, ZP + 1), A(5.0, 4.4, 6.0), 520 + i + 9 * q, w=0.95) for i in range(3)]
    for i, (x, h) in enumerate(((-16, 15), (-9, 22), (-2, 25), (5, 17))): flama3(g, g.nom('fo_'), A(x, -3, ZP + 4), h, CALID, 2.4, 0.05 * (i - 1.5))
    g.glow(A(-6, 12, ZP + 12), 40, '#ff7a24', 0.5); g.fanal(A(-6, 14, ZP + 30), '#ff8a34', 1.4, 90)
    algu(g, 'fig_braser', 0, 1.35, (-48, -4, 2), 24); g.encasta(M('fig_farga').fes('enclusa'), 1.0, A(-14, -3, 8)); g.encasta(M('fig_farga').fes('lingots'), 0.85, A(20, -3, -22)); g.fanal(A(-50, 34, 30), '#ff9a44', 0.8, 50); return g

def caldera():
    """L'olla que no para: el gripau n'ha perdut el compte dels ingredients, i ell no hi era."""
    g = ample('panta', 309); cel(g, '#23443a', '#0c1a1e', '#3a6a52', s=87, estrelles=8, terra_=0); terra_nua(g, '#33402e', '#161d18', 5, molsa=None)
    for i, (x, z, r, inc) in enumerate(((-72, -60, 9, 4), (-20, -78, 7, -5), (30, -60, 9, 3), (64, -74, 11, -4))): tronc(g, x, z, r, 120, inc, '#2c3430', '#151b1c', i)
    c = A(-16, 8, 8); g.posa('ol', rugos(treu(torn([(0, -11), (8, -10), (14, -5), (15.6, 2), (13.4, 8.6), (14.6, 10.6), (0, 10.6)], c), torn([(0, 5), (12.2, 8), (12.8, 14), (0, 14)], c)), 0.18, 3, 4), '#3a3c48', w=1.35, res=0.4, brill=0.5, pell=taques('#434654', '#1c1c26', 5, 0.25, 4)); g.posa('br', torn([(0, 7.4), (12.6, 7.4), (12.6, 8.4), (0, 8.8)], c), '#6fd658', w=0.7, emet=0.85, ombra=0, res=0.4)
    for i, (x, y, z, r) in enumerate(((-6, 9, 3, 2.6), (3, 9.6, 5, 3.4), (7, 8.6, 1, 1.9), (-1, 10, -3, 2.2), (-9, 13.6, 4, 1.3), (4, 16, 3, 1.5), (0, 20, 2, 0.9))): g.posa(g.nom('bo_'), esfera(c + A(x, y, z), r), '#a6f08a', w=0.75, emet=0.7, ombra=0, brill=0.9, res=0.2)
    for s in (-1, 1): g.posa(g.nom('na_'), aro(c + A(15.6 * s, 3, 0), 1.9, 3.2, 0.8, rot((1, 0, 0), 90)), '#5c6070', w=0.9, res=0.25, brill=0.5)
    foguera_(g, -16, -6, 8, 0.62, VERD, '#6fd658'); g.glow(c + A(0, 13, 4), 26, '#7fe06a', 0.5); g.fanal(c + A(0, 16, 16), '#8ff07a', 1.3, 62)
    algu(g, 'fig_gripau', 0, 1.22, (-53, -4, 0), 30); M('fig_retrats2').bolets(g, [(16, 12, 5, 4.0), (23, 4, 9, 5.2), (31, 15, 4, 3.2), (44, -6, 7, 4.6)]); return g

def preso():
    """El carceller fa la ronda: porta totes les claus, i no obre mai."""
    g = ample('preso', 311); mur(g, w=(16, 26), h=(11, 15)); lloses(g)
    for x0 in (2, 40):
        g.posa(g.nom('bu_'), caixa((x0, 16, ZP + 2), (13, 22, 1.0), 0.3), '#0a0c16', w=0.8, res=0.6, pla=1); [g.posa(g.nom('ba_'), con((x0 - 10 + 5 * i, -5, ZP + 4), (x0 - 10 + 5 * i, 38, ZP + 4), 0.95, 0.95), '#565c6e', **ferro_(1.0, i)) for i in range(5)]
        for y in (8, 28): g.posa(g.nom('bh_'), caixa((x0, y, ZP + 5), (13, 1.1, 0.9), 0.3), '#4c5264', **ferro_(0.9, y))
        for s in (-1, 1): p = A(x0 + 2 + 2.8 * s, 21, ZP + 3); g.posa(g.nom('ul_'), ovoide(p, (1.3, 0.8, 0.4)), '#8fdcff', w=0, emet=1, ombra=0, res=0.15)
        g.glow(A(x0 + 2, 21, ZP + 6), 8, '#4fb2ff', 0.4)
    algu(g, 'fig_carceller', 0, 1.02, (-46, -4, 6), 22); torxa(g, (-20, 15, ZP + 10), 14, '#6aa8ff', BLAU if isinstance(BLAU, (list, tuple)) else ['#2f6cff', '#8fc6ff', '#f0f8ff'], 0.95); g.fanal(A(-22, 34, 6), '#8ab8ff', 1.0, 62); g.fanal(A(-46, 30, 40), '#c8d4ff', 0.6, 44); return g

def celler():
    """El celler de les gerres: el lladre ha entrat a robar-ne una, i n'hi ha una que l'ha saludat."""
    g = ample('fons', 313); g.pal = {**g.pal, 'paret1': '#4a3a4c', 'paret2': '#382c3c', 'paret3': '#281f2e'}; mur(g, w=(16, 26), h=(11, 15)); lloses(g); prestatge(g, -14, 62, 24, ZP + 24, 10, 3)
    for v, k, x in (('fang', 0.66, -2), ('negra', 0.62, 14), ('fang', 0.60, 29), ('reial', 0.62, 45)): cosa(g, v, k, (x, 34.4, ZP + 24))
    cosa(g, 'reial', 1.0, (-10, 9, 14)); cosa(g, 'negra', 0.92, (12, 8, 0)); cosa(g, 'fang', 0.8, (34, 7, -6))
    algu(g, 'fig_heroi_lladre', '', 1.10, (-48, -4, 6), 28); teranyina(g, (-70, 52, ZP + 8), 18, s=5)
    g.glow(A(-10, 14, 24), 14, '#8fd0ff', 0.35); g.fanal(A(-22, 26, 30), '#a8c8ff', 0.9, 50); g.fanal(A(-56, 34, 34), '#c08aff', 0.7, 46); return g

def veta():
    """La veta blava: el menairó pica de nit perquè ningú no li digui que n'hi ha prou."""
    g = ample('mina', 315) if 'mina' in PAL else ample('fons', 315); R = g.rg; g.posa('w1', caixa((0, 30, ZP - 40), (120, 60, 2), 0.5), '#0b1022', w=0, res=4, ombra=0, pla=1, emet=0.5); terra_nua(g, '#2c3044', '#12141f', 5)
    for i in range(40): x = R.uniform(-90, 90); y = R.uniform(20, 66); z = R.uniform(ZP - 26, ZP + 10); pedra(g, x, y + abs(x) * -0.2, z, R.uniform(9, 15), int(R.integers(999)), '#3e4460', '#1a1c2c')
    for i, (x, y, z, a, l, r) in enumerate(((-18, -4, -6, 12, 30, 5.2), (-8, -4, 2, -8, 42, 6.6), (3, -4, -4, -24, 32, 5.6), (-26, -4, 6, 34, 18, 3.8), (10, -4, 10, -40, 20, 4.0), (-14, -4, 14, 20, 14, 3.2), (30, -4, -22, 10, 26, 4.6), (40, -4, -26, -14, 34, 5.4), (56, -4, -20, -30, 22, 4.4))): d = rot((0, 0, 1), a) @ A(0, 1, 0.16); fig_piles.punxa(g, g.nom('px_'), A(x, y, z), d / np.linalg.norm(d), l, r, SA, 40 + i, 1.1)
    g.glow(A(-8, 18, 14), 36, '#2f8cff', 0.45); g.fanal(A(-10, 22, 30), '#4fa4ff', 1.2, 64); g.glow(A(42, 14, -10), 24, '#2f8cff', 0.35)
    algu(g, 'fig_menairo', 0, 1.35, (-50, -4, 8), 30); g.fanal(A(-52, 34, 34), '#ffc48a', 0.6, 40); return g

def niu():
    """El niu de la Víbria: ha deixat de volar tan bon punt ha sentit que un dels ous feia «toc»."""
    g = ample('fons', 317); cel(g, '#5a1c20', '#16080e', '#8c3428', s=89, estrelles=0, terra_=0); munts(g, -150, '#1f0d14', [(-74, 36, 46), (-6, 40, 26), (60, 46, 52)]); terra_nua(g, '#42282a', '#1c1014', 5); R = g.rg
    for i, (x, z, r) in enumerate(((-76, -20, 15), (-20, -44, 12), (34, -30, 14), (62, -6, 12))): pedra(g, x, -2, z, r, 80 + i, '#54383a', '#28181c')
    algu(g, 'fig_heroi_vibria', '', 1.12, (-46, -4, 0), 22)
    for i in range(40): a = R.uniform(0, 6.28); c = A(-6, -1, 12); g.posa(g.nom('ni_'), con(c + A(15 * np.cos(a), R.uniform(-2, 3), 9 * np.sin(a)), c + A(15 * np.cos(a + 0.8), R.uniform(-2, 4), 9 * np.sin(a + 0.8)), 0.9, 0.55), ('#5a4038', '#3e2a28', '#c9bda2')[i % 3], w=0.75, res=0.35)
    for i, (x, y, z, k, a) in enumerate(((-12, 6, 10, 1.0, 10), (0, 7, 8, 1.15, -8), (-4, 5, 17, 0.9, 24))): c = A(x, y, z); g.posa(g.nom('ou_'), torn([(0, -6 * k), (3.6 * k, -5 * k), (5 * k, -1.6 * k), (4.4 * k, 2.6 * k), (2.2 * k, 6 * k), (0, 7 * k)], c, rot((0, 0, 1), a), suau=True), '#a83a34', w=1.1, res=0.3, brill=0.6, pell=taques('#b8443a', '#5a161c', 2.6, 0.25, 3 + i))
    g.raya([A(-1.5, 11, 14), A(0.5, 9, 14.6), A(-0.8, 7, 15), A(1.4, 5, 15)], 0.9, marge=3, c='#ffd27a'); g.glow(A(0, 9, 16), 13, '#ffb04a', 0.55); g.fanal(A(-4, 14, 26), '#ff9a4a', 1.2, 52); g.fanal(A(-50, 40, 34), '#ff7a5a', 0.7, 50)
    for x, z in ((22, -8), (46, 8)): crani(g, g.nom('cr_'), A(x, 0, z), rot((0, 1, 0), -x), 1.15, '#a89a86', w=0.9, ull=None, fons='#170a0c', dents=4, barra=False)
    return g

def tresor():
    """La cambra del rei: ningú no l'ha avisat que ja no mana."""
    g = ample('torre', 319) if 'torre' in PAL else ample('fons', 319); g.pal = {**g.pal, 'paret1': '#3a3550', 'paret2': '#2b273e', 'paret3': '#1e1b2c'}; mur(g, w=(16, 26), h=(11, 15)); lloses(g); R = g.rg
    for x in (-74, 14, 52): cortina(g, x - 8, x + 8, 66, -2, ZP + 8, 0.2, 1, '#5a2238', '#2a0e1a', 5, 14)
    for c, r, s in (((-22, -4, -8), (22, 15, 16), 3), ((12, -4, 2), (16, 9, 13), 5), ((40, -4, -16), (16, 9, 12), 7)): g.posa(g.nom('mu_'), rugos(ovoide(c, r), 0.9, 2.6, s), '#c48c3a', w=1.0, res=0.45, brill=0.6, pell=taques('#d8a048', '#7a4e22', 3.0, 0.22, s))
    for i in range(70): j = i % 3; c, r = (((-22, -4, -8), (22, 15, 16)), ((12, -4, 2), (16, 9, 13)), ((40, -4, -16), (16, 9, 12)))[j]; a, b = R.uniform(0, np.pi), R.uniform(0.15, 1.3); moneda(g, c[0] + r[0] * np.cos(a) * np.cos(b), c[1] + r[1] * np.sin(b) + 0.4, c[2] + r[2] * np.sin(a) * np.cos(b), R.uniform(-40, 40), R.uniform(-20, 60), 2.0)
    cosa(g, 'rei', 1.05, (4, 12, -2)); algu(g, 'fig_heroi_rei', '', 1.08, (-48, -4, 6), 24)
    for x in (-24, 34): torxa(g, (x, 26, ZP + 10), 12, '#ffa42e', CALID, 0.9)
    g.glow(A(-10, 14, 14), 26, '#ffc04a', 0.3); g.fanal(A(-14, 26, 34), '#ffc070', 1.1, 62); return g

FA = dict(franc=franc, neu=neu, garsa=garsa, farga=farga, caldera=caldera, preso=preso, celler=celler, veta=veta, niu=niu, tresor=tresor)
def fes(v): return FA[v]()
NOMS = {'lot_franc': 'franc', 'lot_neu': 'neu', 'lot_garsa': 'garsa', 'lot_farga': 'farga', 'lot_caldera': 'caldera', 'lot_preso': 'preso', 'lot_celler': 'celler', 'lot_veta': 'veta', 'lot_niu': 'niu', 'lot_tresor': 'tresor'}
