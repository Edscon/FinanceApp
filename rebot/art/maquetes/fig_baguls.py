# Baguls i gerres de la 0.086: els quatre cofres del campament i les tres gerres d'herois. Cada un s'ha de reconèixer per la silueta, i a cada un hi ha
# una sola cosa que crema o que mira: els dits del cofre vell, els calaixos del drapaire, la corona del rei, el caliu del ferrer.
from heroi import *
from fig_icones import *
from fig_icones2 import xispes
from fig_icones25 import FO, LL, ferro, FE, FE2
CA, CL = ['#c23a12', '#ff9a2e', '#ffe6a8'], '#ff8a2e'  # el caliu
FUS, FUS2, ROV, ROV2, OS_, NE, NE2 = '#6a4a34', '#35231b', '#7d5a48', '#46312b', '#ddd2ba', '#3a3e4b', '#1b1d26'
llenya = lambda s=1, a=FUS, b=FUS2: taques(a, b, 1.7, 0.26, s, 0.12, (4.0, 0.6, 1))
rovell = lambda s=1: taques('#6d7180', ROV2, 1.9, 0.3, s, 0.12)
X_, Y_, Z_ = (1, 0, 0), (0, 1, 0), (0, 0, 1)
tomb = lambda g, gy=-27, gx=17, gz=0: g.R.T @ rot(Z_, gz) @ rot(X_, gx) @ rot(Y_, gy)

def posts(g, nom, X, T, n, w, h, d, y0, pell, col, gr=0.0):   # n posts, una damunt de l'altra
    k = h / n
    for i in range(n):
        dx = gr * (-1) ** i; s = rugos(caixa(X(dx, y0 + k * (i + 0.5), 0), (w, k / 2 - 0.03, d), 0.35, T), 0.14, 2.4, 3 + i)
        g.posa('%s%d' % (nom, i), s, col, w=1.35, res=0.16, pell=pell(4 + i))
def tapa(X, T, w, r, y, k=1.0, z=0):   # mitja bóta, ajaguda de costat a costat
    return comu(con(X(-w, y - r * (1 - k), z), X(w, y - r * (1 - k), z), r, r), pla(X(0, y, 0), -(T @ A(*Y_))), 0.1)
def cercol(X, T, x, r, y, a=0.9, gr=0.55, k=1.0, z=0):
    s = treu(con(X(x - a, y - r * (1 - k), z), X(x + a, y - r * (1 - k), z), r + gr, r + gr), con(X(x - a - 1, y - r * (1 - k), z), X(x + a + 1, y - r * (1 - k), z), r - 0.3, r - 0.3))
    return comu(s, pla(X(0, y + 0.05, 0), -(T @ A(*Y_))), 0.1)
def vidres(g, L, q, col='#dfeaf6', glow=None):   # trossos de vidre a terra, com els fragments
    for i, (x, y, z, l, a, t) in enumerate(L):
        d = rot(Z_, a) @ A(0, 1, 0); g.posa('vi%d' % i, gemma(q(x, y, z), g.R.T @ A(*d), l, l * t, 5, 3 + i, 0.4, 0.3), col, w=1.2, brill=0.9, res=0.1, emet=0.15)
        if glow: g.glow(q(x, y + 0.6, z + 1), l * 1.3, glow, 0.3)

def vell(g):        # el cofre vell: la tapa no tanca i algú, de dins estant, hi treu els dits
    T = tomb(g, -27, 15, 2); X = lambda x, y, z=0.0: g.R.T @ A(0, -3.0, 0) + T @ A(x, y, z); D = T @ rot(Z_, -3.5) @ rot(X_, -8); Y = lambda x, y, z=0.0: X(0, 1.9, -6.4) + D @ A(x, y, z + 6.4)
    g.posa('di', caixa(X(0, 0.6, 0), (9.4, 1.6, 5.7), 0.2, T), '#0b0a10', w=0.6, pla=1, res=0.2)
    posts(g, 'po', X, T, 3, 10.0, 9.6, 6.4, -9.0, lambda s: llenya(s), FUS, 0.18)
    ta = rugos(tapa(Y, D, 10.4, 6.8, 0.7, 0.78), 0.16, 2.4, 5); g.posa('ta', ta, FUS, w=1.6, res=0.17, pell=llenya(8, '#735139', '#3a271d'))
    for y, z in ((2.0, 6.4), (3.9, 4.9), (5.1, 2.6)): g.raya([toca(ta, Y(x, y, z + 6), D @ A(0, 0, -1))[0] for x in np.linspace(-10.0, 10.0, 26)], 0.5, marge=1.0)
    for i, x in enumerate((-6.3, 6.5)):
        g.posa('ca%d' % i, cercol(Y, D, x, 6.8, 0.7, 1.15, 0.5, 0.78), '#6d7180', w=1.35, res=0.16, brill=0.4, pell=rovell(3 + i))
        g.posa('cb%d' % i, caixa(X(x, -4.2, 6.5), (1.15, 4.9, 0.42), 0.16, T), '#6d7180', w=1.35, res=0.15, brill=0.4, pell=rovell(6 + i))
        for j, y in enumerate((-7.6, -1.0)): g.posa('rc%d%d' % (i, j), esfera(X(x, y, 7.05), 0.55), '#a9adb8', w=0.8, res=0.08, brill=0.5)
        for j, a in enumerate((0.5, 1.1)): g.posa('rt%d%d' % (i, j), esfera(Y(x, 0.7 - 6.8 * 0.22 + 7.35 * np.sin(a), 7.35 * np.cos(a)), 0.55), '#a9adb8', w=0.8, res=0.08, brill=0.5)
    for i, x in enumerate((-9.6, 9.6)): g.posa('pe%d' % i, caixa(X(x, -9.4, 5.9), (1.5, 1.3, 1.5), 0.25, T), '#6d7180', w=1.3, res=0.14, pell=rovell(9 + i))
    # els dits, i dos ulls al fons
    for i, (x, l) in enumerate(((-3.0, 2.3), (-1.5, 2.9), (0.1, 2.8), (1.6, 2.1))):
        P = [X(x, 1.3, 5.0), X(x + 0.1, 2.0, 7.2), X(x + 0.15, 1.9 - l * 0.55, 8.1), X(x + 0.1, 1.7 - l, 7.7)]
        for j in range(3): os(g, 'd%d%d' % (i, j), P[j], P[j + 1], 0.42, OS_, w=0.9, cap=1.5, res=0.09)
    for i, x in enumerate((3.9, 6.0)): g.posa('ul%d' % i, ovoide(X(x - 0.5, 1.9, 6.0), (0.75, 0.5, 0.3), T), '#ffd27a', w=0.5, emet=1, ombra=0, res=0.07); g.glow(X(x - 0.5, 1.9, 6.6), 2.6, '#ffb03a', 0.6)
    # el cadenat, que ja no lliga res
    c = X(-0.6, -5.2, 7.4); g.posa('cg', aro(c + T @ A(0.9, 2.2, 0), 1.35, 2.05, 0.35, T @ rot(Z_, -24) @ rot(X_, 90)), '#8b8f9b', w=1.0, res=0.1, brill=0.5)
    g.posa('cd', placa([(-2.4, 1.6), (2.4, 1.6), (2.4, -0.8), (0, -2.8), (-2.4, -0.8)], 0.8, c, T @ rot(Z_, 9), r=0.12), '#a8824a', w=1.3, brill=0.5, res=0.13, pell=taques('#b08a4c', '#644524', 1.6, 0.3, 4))
    g.posa('cf', ovoide(c + T @ rot(Z_, 9) @ A(0, -0.1, 0.85), (0.5, 0.85, 0.2), T), '#17100c', w=0.4, pla=1, res=0.07)
    g.raya([X(9.98, y, z) for y, z in ((-1.0, 4.2), (-3.2, 3.0), (-4.4, 3.4), (-6.6, 1.8))], 0.5, marge=1.2)

def triar(g):       # el moble del drapaire: cinc calaixos i un que ja s'obre tot sol
    T = tomb(g, -25, 14); X = lambda x, y, z=0.0: g.R.T @ A(-0.4, -1.6, 0) + T @ A(x, y, z); pe = lambda s: llenya(s, '#5c3a30', '#2b1a19')
    g.posa('co', rugos(caixa(X(0, 0, 0), (9.0, 8.6, 5.6), 0.35, T), 0.12, 2.6, 4), '#5c3a30', w=1.6, res=0.18, pell=pe(4))
    g.posa('da', caixa(X(0, 9.2, 0.2), (9.9, 0.9, 6.5), 0.3, T), '#6d4638', w=1.5, res=0.16, pell=pe(6)); g.posa('ba', caixa(X(0, -9.2, 0.2), (9.9, 1.1, 6.5), 0.3, T), '#6d4638', w=1.5, res=0.16, pell=pe(8))
    L = ((-4.4, 5.6, 4.0, 2.5, 0), (4.4, 5.6, 4.0, 2.5, 0), (-4.4, 0.1, 4.0, 2.5, 0), (4.4, 0.1, 4.0, 2.5, 4.4), (0, -5.4, 8.4, 2.5, 0))
    for i, (x, y, w, h, z) in enumerate(L):
        if z:   # el que s'obre, amb la llum freda a dins
            g.posa('cs%d' % i, treu(caixa(X(x, y, 3.8 + z / 2), (w - 0.3, h - 0.35, z / 2 + 1.8), 0.15, T), caixa(X(x, y + 0.9, 3.8 + z / 2), (w - 0.85, h - 0.35, z / 2 + 1.2), 0.1, T)), '#47302a', w=1.1, res=0.14, pell=pe(12))
            g.posa('ll%d' % i, caixa(X(x, y + 1.15, 3.8 + z / 2), (w - 0.95, 0.3, z / 2 + 1.1), 0.1, T), FO[1], w=0.6, emet=0.95, ombra=0, res=0.12); g.posa('fo%d' % i, caixa(X(x, y, 5.5), (w, h, 0.2), 0.05, T), '#0c0b12', w=0.7, pla=1, res=0.14)
            g.glow(X(x, y + 3.0, 6.2 + z / 2), 8.5, LL, 0.55); g.fanal(X(x, y + 5, 9), LL, 0.55, 12)
            for j, (a, b, l, gz) in enumerate(((-1.9, 2.0, 2.9, 16), (0.3, 2.4, 3.8, -4), (2.1, 1.8, 2.6, -22))): g.posa('gm%d' % j, gemma(X(x + a, y + b, 6.3), T @ rot(Z_, gz) @ A(0, 1, 0), l, 1.0, 5, 2 + j), (FO[2], '#8fd0ff', FO[2])[j], w=1.0, brill=0.9, emet=0.45, res=0.09)
        g.posa('cx%d' % i, caixa(X(x, y, 5.7 + z), (w, h, 0.55), 0.22, T), '#7d5442', w=1.4, res=0.15, pell=llenya(15 + i, '#7d5442', '#422a24')); g.posa('cy%d' % i, caixa(X(x, y, 6.15 + z), (w - 0.9, h - 0.8, 0.3), 0.15, T), '#6b4538', w=0.8, res=0.14, pell=llenya(21 + i, '#6b4538', '#38231f'))
        g.posa('pl%d' % i, placa([(-1.5, 0.9), (1.5, 0.9), (1.1, -0.5), (0, -1.1), (-1.1, -0.5)], 0.3, X(x, y + 0.6, 6.7 + z), T, r=0.08), '#c39a4e', w=0.95, brill=0.6, res=0.1, pell=metall('#c79d50', '#74502a')); g.posa('an%d' % i, aro(X(x, y - 0.6, 7.2 + z), 0.8, 1.4, 0.26, T @ rot(X_, 70)), '#d8ad58', w=0.85, brill=0.7, res=0.09)
    for i, (x, y) in enumerate(((-9.2, 8.2), (9.2, 8.2), (-9.2, -8.2), (9.2, -8.2))): g.posa('fe%d' % i, caixa(X(x, y, 5.6), (1.0, 2.0, 1.4), 0.2, T), '#6d7180', w=1.2, res=0.13, brill=0.4, pell=rovell(3 + i))
    for i, x in enumerate((-8.4, 8.4)): g.posa('pe%d' % i, con(X(x, -10.0, 4.6), X(x * 1.05, -13.0, 5.2), 1.5, 0.95), '#4a2f28', w=1.3, res=0.14, pell=pe(30 + i))
    # el drap vermell que penja del de baix, i a sobre una espelma i un casc vell
    cinta_vent(g, 'dr', [X(-5.6, -3.4, 6.8), X(-6.0, -5.6, 8.0), X(-5.4, -8.6, 8.0), X(-6.4, -11.4, 8.4)], 3.4, VE, VE2, 5, 0.6, 1.2)
    e = X(-6.4, 10.0, 1.2); g.posa('es', rugos(con(e, e + T @ A(0, 3.4, 0), 1.35, 1.15), 0.15, 1.2, 4), '#e3d8c0', w=1.1, res=0.12, pell=taques('#e8dec8', '#a08c70', 1.6, 0.25, 5)); flama3(g, 'fl', e + T @ A(0, 3.9, 0), 3.4, FO, 0.75); g.glow(e + T @ A(0, 5.4, 1), 5, LL, 0.5)
    s, C = crani(g, 'cr', X(3.6, 12.4, 0.6), T @ rot(Y_, 12), 0.92, OS_, w=1.2, barra=False, dents=5, ull=None, fons='#120c0e', pell=taques('#e2d8c0', '#9f8d70', 2.0, 0.26, 4))

def rei(g):         # el cofre reial: ferro negre, cuir blau i una corona que ningú no ha tornat a buscar
    T = tomb(g, -26, 15); X = lambda x, y, z=0.0: g.R.T @ A(-0.6, -3.6, 0) + T @ A(x, y, z); BL, BL2 = '#2f4f86', '#16233f'; cu = lambda s: taques(BL, BL2, 2.6, 0.3, s, 0.12)
    # l'espasa, clavada al darrere
    H = importlib.import_module('fig_heroi_rei'); H.FO, H.LL, H.FULL, H.FULL2 = FO, LL, '#b4bccb', '#5c6478'
    d = g.R.T @ rot(Z_, -15) @ A(0, -1, 0); H.mandoble(g, X(9.6, 13.4, -7.0), d, g.R.T @ A(0, 0, 1), 17.0, 0.78)
    g.posa('co', rugos(caixa(X(0, -4.2, 0), (10.6, 5.2, 6.8), 0.4, T), 0.12, 2.6, 4), BL, w=1.65, res=0.18, pell=cu(4))
    ta = rugos(tapa(X, T, 10.9, 7.4, 1.4, 0.82), 0.12, 2.6, 6); g.posa('ta', ta, BL, w=1.7, res=0.18, pell=cu(7))
    g.posa('ve', caixa(X(0, 1.2, 0.1), (11.2, 0.75, 7.3), 0.25, T), '#c39a4e', w=1.3, res=0.15, brill=0.6, pell=metall('#c79d50', '#6d4a28'))
    g.posa('so', caixa(X(0, -9.4, 0.1), (11.3, 0.95, 7.4), 0.25, T), NE, w=1.4, res=0.16, brill=0.5, pell=taques('#5a6072', NE2, 2.2, 0.3, 5))
    for i, x in enumerate((-7.4, 0, 7.4)):
        a = 1.45 if i == 1 else 1.25; g.posa('ca%d' % i, cercol(X, T, x, 7.4, 1.6, a, 0.6, 0.82), '#5a6072', w=1.35, res=0.16, brill=0.55, pell=taques('#6a7186', NE2, 2.2, 0.32, 3 + i))
        if i != 1: g.posa('cb%d' % i, caixa(X(x, -4.2, 6.9), (a, 5.2, 0.5), 0.16, T), '#5a6072', w=1.3, res=0.15, brill=0.55, pell=taques('#6a7186', NE2, 2.2, 0.32, 6 + i))
        for j, a_ in enumerate((0.45, 1.0)): g.posa('rt%d%d' % (i, j), esfera(X(x, 1.6 - 7.4 * 0.18 + 8.1 * np.sin(a_), 8.1 * np.cos(a_)), 0.62), '#d8ad58', w=0.85, res=0.09, brill=0.7)
    for i, x in enumerate((-10.7, 10.7)): g.posa('pe%d' % i, caixa(X(x, -8.2, 6.8), (1.6, 2.6, 1.6), 0.3, T), '#c39a4e', w=1.35, res=0.14, brill=0.6, pell=metall('#c79d50', '#6d4a28', 5 + i))
    # el pany és una calavera i a dins hi crema el foc fred
    g.posa('pa', placa([(-3.6, 3.0), (3.6, 3.0), (3.4, -2.6), (0, -5.6), (-3.4, -2.6)], 0.6, X(0, -1.4, 7.6), T, r=0.15), '#5a6072', w=1.4, res=0.15, brill=0.55, pell=taques('#747b90', '#262a36', 2.0, 0.3, 9))
    crani(g, 'cr', X(0, -1.7, 8.4), T, 0.86, '#d3c7ac', w=1.2, barra=True, dents=4, ull=FO[1], fons='#0a1430', pell=taques('#d9cdb2', '#8f7f64', 1.8, 0.26, 4)); g.glow(X(0, -1.4, 10), 8, LL, 0.5); g.fanal(X(0, -1, 13), LL, 0.35, 12)
    # la corona, de gairell
    corona_(g, X(-3.2, 8.6, 1.0) + g.R.T @ A(0, 1.0, 0), 0.68, col='#c39a4e', col2='#6d4a28')

def ferrer(g):      # l'arca del ferrer: una fornal amb tapa d'enclusa
    T = tomb(g, -25, 14); X = lambda x, y, z=0.0: g.R.T @ A(-0.4, -3.4, 0) + T @ A(x, y, z); fe = lambda s, a='#5d6272', b='#24262f': taques(a, b, 2.4, 0.32, s, 0.12)
    g.posa('ca', caixa(X(0, -4.0, 0), (8.6, 4.4, 5.6), 0.3, T), CA[1], w=0.8, emet=0.95, ombra=0, res=0.2, pell=taques(CA[2], CA[0], 1.8, 0.36, 5))
    g.posa('so', rugos(caixa(X(0, -9.2, 0), (10.6, 1.3, 7.2), 0.35, T), 0.1, 2.2, 3), '#5d6272', w=1.5, res=0.17, brill=0.4, pell=fe(3)); g.posa('da', rugos(caixa(X(0, 1.5, 0), (10.6, 1.5, 7.2), 0.35, T), 0.1, 2.2, 5), '#5d6272', w=1.55, res=0.17, brill=0.45, pell=fe(5))
    for i, x in enumerate((-9.2, 9.2)): g.posa('mu%d' % i, caixa(X(x, -3.8, 5.9), (1.4, 4.4, 1.3), 0.3, T), '#4e5362', w=1.4, res=0.15, brill=0.45, pell=fe(7 + i))
    g.posa('pl', caixa(X(9.7, -3.8, -0.6), (0.7, 4.4, 5.4), 0.2, T), '#4e5362', w=1.3, res=0.16, brill=0.4, pell=fe(9)); g.posa('dr', caixa(X(0, -3.8, -5.6), (9.6, 4.4, 0.8), 0.2, T), '#24262f', w=1.0, res=0.18)
    for i, x in enumerate((-6.2, -3.1, 0, 3.1, 6.2)): g.posa('ba%d' % i, con(X(x, -8.2, 6.6), X(x, 0.4, 6.6), 0.72, 0.72), '#4e5362', w=1.2, res=0.12, brill=0.5, pell=fe(12 + i))
    g.posa('tr', caixa(X(0, -3.8, 7.1), (8.2, 0.65, 0.4), 0.15, T), '#5d6272', w=1.15, res=0.13, brill=0.5, pell=fe(20))
    g.glow(X(0, -4, 8), 13, CL, 0.55); g.fanal(X(0, -5, 14), CL, 0.55, 15)
    # l'enclusa que fa de tapa
    F = [(-5.6, 0), (5.6, 0), (4.4, 1.5), (2.7, 2.6), (2.9, 3.9), (6.8, 4.3), (6.8, 7.3), (-6.0, 7.3), (-12.0, 6.6), (-9.0, 4.8), (-3.4, 3.9), (-2.9, 2.6), (-4.4, 1.5)]
    g.posa('en', rugos(placa(F, 3.0, X(0.6, 2.9, 0), T, r=0.25, bisell=0.4), 0.08, 2.0, 4), '#7a8092', w=1.65, res=0.17, brill=0.7, pell=fe(6, '#8b92a6', '#343844'))
    g.raya([X(x, 10.2, 3.05) for x in np.linspace(-6.0, 6.6, 14)], 0.45, marge=1.0)
    # el martell a sobre i una fulla a mig fer, encara vermella
    m0, m1 = X(-3.4, 10.9, 1.4), X(8.8, 13.4, 3.4); g.posa('ma', con(m0, m1, 0.72, 0.85), '#7a5238', w=1.15, res=0.12, pell=llenya(3, '#7f573b', '#44291c')); R = T @ rot(Z_, 12) @ rot(Y_, -8)
    g.posa('mc', caixa(X(-3.4, 11.6, 1.4), (1.7, 2.9, 1.7), 0.35, R), '#8b92a6', w=1.45, res=0.14, brill=0.65, pell=fe(8, '#979eb2', '#3c404d'))
    # la cadena, amb el cadenat
    for i, x in enumerate((-7.4, 7.4)): cadena(g, 'ce%d' % i, corba([X(x * 0.75, 3.0, 7.0), X(x * 1.0, 0.6, 8.2), X(x * 0.72, -2.4, 8.5), X(x * 0.2, -3.6, 8.7)], pas=6), '#8b8f9b', 1.0)
    c = X(0, -4.4, 8.8); g.posa('cg', aro(c + T @ A(0, 1.9, 0), 1.1, 1.8, 0.4, T @ rot(X_, 90)), '#a9adb8', w=1.0, res=0.1, brill=0.6); g.posa('cd', placa([(-2.3, 1.5), (2.3, 1.5), (2.3, -1.6), (1.2, -2.6), (-1.2, -2.6), (-2.3, -1.6)], 0.85, c, T, r=0.15), '#c39a4e', w=1.3, brill=0.6, res=0.12, pell=metall('#c79d50', '#6d4a28')); g.posa('cf', ovoide(c + T @ A(0, -0.4, 0.95), (0.5, 0.95, 0.2), T), CA[1], w=0.5, emet=1, ombra=0, res=0.07)
    for i, (x, z) in enumerate(((-10.0, 6.0), (10.0, 6.0))): g.posa('pe%d' % i, caixa(X(x, -10.8, z), (1.4, 1.2, 1.4), 0.3, T), '#4e5362', w=1.25, res=0.13, pell=fe(22 + i))
    xispes(g, [(-11.2, 9.0, -2.2, 2.6, 0.6), (-8.6, 12.4, -0.8, 2.4, 0.55), (11.6, 7.4, 2.2, 2.0, 0.6)], CA[2], 5)

def esquerda(g, s, X, T, L, w=0.55): g.raya([toca(s, X(x, y, 30), T @ A(0, 0, -1))[0] for x, y in L], w, marge=1.2)

def fang(g):        # la gerra de fang: un drap lligat, dues grapes i un tros que ja ha saltat
    T = tomb(g, -14, 13, -3); X = lambda x, y, z=0.0: g.R.T @ A(-0.6, -1.0, 0) + T @ A(x, y, z); q = lambda x, y, z=0.0: g.R.T @ A(x, y, z); pe = taques('#83573f', '#3f271f', 3.0, 0.34, 4)
    s = rugos(torn([(0, -11.6), (5.4, -11.4), (8.4, -8.4), (9.8, -3.6), (9.2, 1.4), (6.6, 5.0), (5.0, 6.4), (5.0, 8.4), (0, 8.4)], X(0, 0), T, r=0.2, suau=False), 0.22, 2.2, 5); fo = ovoide(X(4.6, -5.4, 9.0), (2.3, 1.9, 3.2), T)
    g.posa('ge', treu(s, fo), '#94664a', w=1.7, res=0.18, brill=0.35, pell=pe); g.posa('in', comu(torn([(0, -10.6), (4.6, -10.4), (7.6, -8.0), (9.0, -3.6), (8.4, 1.2), (0, 4.0)], X(0, 0), T), ovoide(X(4.6, -5.4, 9.0), (2.7, 2.3, 4.0), T)), '#120c10', w=0.5, pla=1, res=0.16)
    g.posa('gl', gemma(X(4.6, -5.8, 7.0), T @ rot(Z_, 14) @ A(0, 1, 0), 2.6, 1.0, 5, 3), '#e8f0fa', w=0.9, brill=0.9, emet=0.55, res=0.09); g.glow(X(4.6, -5.4, 9), 4.5, '#cfe2ff', 0.6)
    for i, y in enumerate((2.6, -8.6)): g.posa('an%d' % i, aro(X(0, y), (8.4, 8.0)[i], (8.75, 8.55)[i], 0.7, T), '#6f4835', w=1.1, res=0.15, pell=taques('#7a503b', '#3c251d', 2.0, 0.3, 7 + i))
    # el drap i el cordill
    dr = rugos(U(torn([(0, 7.8), (5.7, 7.6), (6.3, 8.8), (5.4, 10.6), (2.6, 11.7), (0, 11.9)], X(0, 0), T, suau=False), k=0.3), 0.35, 1.5, 6); g.posa('dr', dr, '#7c2a2c', w=1.5, res=0.16, pell=taques('#84302f', '#3d1319', 2.0, 0.34, 5))
    n = 17
    for i in range(n): a = 2 * np.pi * i / n; b = A(np.cos(a), 0, np.sin(a)); g.posa('fr%d' % i, con(X(*(b * 5.2 + A(0, 7.4, 0))), X(*(b * 6.9 + A(0, 5.7 + 0.5 * (i % 3), 0))), 0.95, 0.85), '#74282a', w=1.0, res=0.12, pell=taques('#7c2a2c', '#3a1218', 1.6, 0.34, 8 + i))
    corda(g, 'co', [X(5.75 * np.cos(a), 7.3, 5.75 * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 26)], 0.55, '#cbb287'); [corda(g, 'cu%d' % i, [X(1.0, 7.2, 6.0), X(1.6 + 1.2 * i, 5.2, 7.2), X(1.2 + 2.0 * i, 2.8 - i, 8.6 + 0.2 * i)], 0.42, '#cbb287') for i in range(2)]; g.posa('nu', esfera(X(1.0, 7.3, 6.3), 1.0), '#cbb287', w=0.9, res=0.1)
    esquerda(g, s, X, T, [(-1.0, 1.6), (-2.6, -0.4), (-1.8, -2.4), (-3.6, -4.4), (-2.8, -6.6)]); esquerda(g, s, X, T, [(-2.6, -0.4), (-4.6, -1.0), (-5.6, -2.6)])
    for i, (x, y, a) in enumerate(((-1.9, -1.3, 18), (-3.1, -4.6, -24))): p = toca(s, X(x, y, 30), T @ A(0, 0, -1))[0]; g.posa('gr%d' % i, caixa(p + T @ A(0, 0, 0.1), (1.7, 0.36, 0.36), 0.1, T @ rot(Z_, a) @ rot(Y_, x * 5)), '#a9adb8', w=0.85, res=0.08, brill=0.6)
    vidres(g, [(9.4, -12.6, 5, 3.0, 34, 0.42), (12.4, -11.4, 3, 4.4, -12, 0.36), (6.6, -13.4, 8, 2.2, 62, 0.5)], q)

def negra(g):       # la gerra negra: una cara tallada que no vol que l'obrin
    T = tomb(g, -12, 12, 2); X = lambda x, y, z=0.0: g.R.T @ A(-0.4, -0.8, 0) + T @ A(x, y, z); q = lambda x, y, z=0.0: g.R.T @ A(x, y, z); pe = taques('#4a4854', '#201d28', 3.0, 0.3, 4)
    s = rugos(torn([(0, -12.0), (5.2, -11.8), (7.0, -9.8), (10.2, -4.4), (10.4, 0.2), (8.0, 4.4), (5.6, 5.8), (5.4, 7.6), (6.6, 8.6), (0, 8.8)], X(0, 0), T, r=0.2), 0.16, 2.4, 5)
    T_ = lambda x, y, d=0.0: toca(s, X(x, y, 30), T @ A(0, 0, -1))[0] + T @ A(0, 0, d)
    ull = [placa([(-2.6 * k, 1.5), (0.6 * k, 0.5), (2.1 * k, -0.9), (0.2 * k, -1.7), (-2.0 * k, -0.7)][::k], 2.2, X(-4.3 * k, 0.6, 9.4), T @ rot(Y_, -24 * k), r=0.15) for k in (1, -1)]
    bo = placa([(-6.2, 1.5), (-3.4, 0.5), (0, 0.9), (3.4, 0.5), (6.2, 1.5), (4.6, -1.8), (0, -3.0), (-4.6, -1.8)], 2.6, X(0, -5.4, 9.2), T, r=0.15)
    g.posa('ge', treu(s, *ull, bo, k=0.15), '#4a4854', w=1.75, res=0.17, brill=0.75, pell=pe)
    g.posa('in', torn([(0, -11.0), (4.4, -10.8), (6.4, -9.2), (9.4, -4.4), (9.5, 0.2), (7.2, 3.8), (0, 5.0)], X(0, 0), T), '#e0342e', w=0.4, emet=0.9, ombra=0, res=0.2, pell=lambda V, N: taques('#ff6a3a', '#7a0f1a', 2.0, 0.4, 3)(V, N))
    g.glow(X(0, -2.0, 12), 11, '#ff3a2a', 0.4)
    for i, x in enumerate((-4.4, -2.7, -0.9, 0.9, 2.7, 4.4)): u = i % 2; g.posa('de%d' % i, con(X(x, -4.7 if u else -7.6 + 0.12 * abs(x), 9.6 - 0.13 * x * x), X(x * 0.98, -6.7 if u else -5.8, 9.9 - 0.13 * x * x), 0.75, 0.14), '#d9ccae', w=0.9, res=0.09, pell=taques('#e0d4b8', '#8d7c5e', 1.2, 0.3, 3 + i))
    for k in (1, -1): g.posa('ce%d' % k, placa([(-3.4 * k, 1.0), (0.4 * k, 0.0), (2.6 * k, -1.7), (2.0 * k, -0.2), (-0.2 * k, 1.5), (-3.2 * k, 2.4)][::k], 0.7, X(-4.4 * k, 1.9, 9.5), T @ rot(Y_, -24 * k), r=0.2), '#565464', w=1.25, res=0.13, brill=0.7, pell=taques('#5e5b6c', '#25222d', 2.0, 0.3, 6 + k))
    g.posa('na', placa([(-0.9, 1.6), (0.9, 1.6), (1.7, -1.4), (0, -2.0), (-1.7, -1.4)], 0.8, X(0, -1.4, 10.4), T, r=0.25), '#565464', w=1.2, res=0.12, brill=0.7, pell=pe)
    # pintura vermella, tapa amb lacre i les nanses en forma de banya
    for i, L in enumerate(([(-7.0, -3.2), (-5.4, -4.4), (-5.8, -6.4)], [(7.0, -3.2), (5.4, -4.4), (5.8, -6.4)], [(0, 4.6), (-0.8, 3.4), (0.1, 2.0)])): g.posa('ri%d' % i, tub([T_(x, y, 0.05) for x, y in corba(L, pas=5)], 0.42), '#b3262b', w=0.7, res=0.1)
    ta = torn([(0, 8.2), (6.9, 8.2), (7.2, 9.4), (5.6, 10.6), (2.2, 11.6), (1.5, 12.6), (2.0, 13.8), (0, 14.4)], X(0, 0), T, r=0.2); g.posa('ta', rugos(ta, 0.12, 2, 3), '#4a4854', w=1.5, res=0.15, brill=0.75, pell=pe)
    la = [con(X(6.3 * np.cos(a), 8.7, 6.3 * np.sin(a)), X(6.7 * np.cos(a), 8.7 - l, 6.7 * np.sin(a)), 1.0, 0.75) for a, l in ((0.5, 2.0), (1.1, 4.2), (1.65, 1.6), (2.2, 3.4), (2.8, 1.8), (0.0, 2.6), (3.3, 2.4))]; g.posa('la', U(aro(X(0, 8.5), 6.0, 7.4, 0.8, T), *la, k=0.5), '#b3262b', w=1.25, res=0.14, brill=0.8, pell=taques('#c22c30', '#6a1220', 1.8, 0.3, 5))
    for k in (1, -1): P = [X(9.0 * k, 3.0, 0), X(12.6 * k, 4.2, 0), X(13.6 * k, 7.8, 0), X(11.8 * k, 11.0, 0.4)]; [g.posa('ba%d%d' % (k, i), con(a, b, ra, rb), '#cfc2a4', w=1.2, res=0.13, pell=taques('#d6caac', '#7f6f54', 1.4, 0.3, 4 + i)) for i, (a, b, ra, rb) in enumerate(zip(P[:-1], P[1:], (2.0, 1.6, 1.05), (1.6, 1.05, 0.2)))]
    vidres(g, [(9.4, -12.8, 6, 2.4, 40, 0.5), (12.0, -11.8, 4, 3.4, -10, 0.42), (-10.2, -12.6, 6, 2.6, -34, 0.45)], q, '#e6d2f0', '#b06aff')

def reial(g):       # la gerra reial: esmalt blau i or, a punt d'esclatar de llum
    T = tomb(g, -13, 13); X = lambda x, y, z=0.0: g.R.T @ A(-0.2, -1.2, 0) + T @ A(x, y, z); q = lambda x, y, z=0.0: g.R.T @ A(x, y, z); BL = taques('#2a4b8c', '#101f42', 3.0, 0.34, 4); G = metall('#d0a552', '#74502a')
    s = rugos(torn([(0, -11.6), (6.2, -11.4), (7.0, -10.2), (10.6, -6.0), (10.8, -2.6), (7.6, 2.6), (5.0, 5.4), (4.6, 7.2), (0, 7.2)], X(0, 0), T, r=0.2), 0.1, 2.4, 5); g.posa('ge', s, '#2a4b8c', w=1.75, res=0.17, brill=0.9, pell=BL)
    T_ = lambda x, y, d=0.0: toca(s, X(x, y, 30), T @ A(0, 0, -1))[0] + T @ A(0, 0, d)
    g.posa('pe', torn([(0, -13.2), (7.8, -13.2), (8.0, -12.2), (6.6, -11.4), (6.2, -10.4), (0, -10.4)], X(0, 0), T, r=0.15), '#d0a552', w=1.4, res=0.15, brill=0.75, pell=G)
    for i, (y, a, b, h) in enumerate(((-4.4, 10.5, 11.45, 1.0), (3.4, 6.5, 7.6, 0.7), (6.2, 4.4, 5.6, 0.7))): g.posa('an%d' % i, aro(X(0, y), a, b, h, T), '#d0a552', w=1.3, res=0.14, brill=0.75, pell=metall('#d0a552', '#74502a', 4 + i))
    for i, a in enumerate((-58, -20, 20, 58)): r = np.radians(a); d = T @ A(np.sin(r), 0, np.cos(r)); g.posa('en%d' % i, ovoide(X(np.sin(r) * 11.5, -4.4, np.cos(r) * 11.5), (1.75, 1.75, 0.7), T @ rot(Y_, a)), '#e2b862', w=1.0, res=0.1, brill=0.7); g.posa('gm%d' % i, ovoide(X(np.sin(r) * 12.1, -4.4, np.cos(r) * 12.1), (1.1, 1.1, 0.6), T @ rot(Y_, a)), FO[1], w=0.8, res=0.08, brill=1, emet=0.55)
    # la clivella per on surt la llum
    for i, L in enumerate(([(4.6, 2.4), (3.4, 1.2), (3.9, 0.1), (1.9, -0.6), (2.3, -1.9), (0.6, -3.0)], [(1.9, -0.6), (0.2, 0.4), (-0.6, 0.0)], [(-4.6, -6.0), (-3.6, -7.0), (-4.2, -7.9), (-2.9, -9.6)], [(5.6, -6.0), (4.9, -7.2), (5.4, -8.0)])): g.posa('cl%d' % i, tub([T_(x, y, 0.02) for x, y in L], 0.24), FO[2], w=0.7, emet=1, ombra=0, res=0.08); g.glow(T_(*L[1], 1.5), 4.4, LL, 0.55)
    # la tapa, amb corona de punxes
    ta = torn([(0, 6.8), (5.8, 6.8), (6.0, 7.8), (4.2, 9.4), (2.0, 10.6), (0, 11.0)], X(0, 0), T, r=0.2); g.posa('ta', ta, '#2a4b8c', w=1.5, res=0.14, brill=0.9, pell=BL)
    for i in range(8): a = 2 * np.pi * i / 8 + 0.3; b = A(np.cos(a), 0, np.sin(a)); g.posa('pu%d' % i, con(X(*(b * 5.6 + A(0, 7.4, 0))), X(*(b * 7.0 + A(0, 11.0, 0))), 0.95, 0.15), '#e2b862', w=1.0, res=0.1, brill=0.75, pell=metall('#e2b862', '#83592c', 3 + i))
    g.posa('bo', aro(X(0, 10.8), 0.4, 2.2, 0.5, T), '#d0a552', w=1.0, res=0.1, brill=0.7); g.posa('gr', gemma(X(0, 13.0, 0), T @ A(0, 1, 0), 4.4, 2.1, 6, 4), FO[1], w=1.2, brill=1, emet=0.5, res=0.1); g.glow(X(0, 13.4, 2), 7, LL, 0.6); g.fanal(X(0, 12, 8), LL, 0.4, 12)
    for k in (1, -1): g.posa('na%d' % k, U(*[con(a, b, 0.85, 0.85) for a, b in zip((lambda P: P[:-1])(corba([X(6.6 * k, 4.0, 0), X(11.0 * k, 5.2, 0), X(12.6 * k, 1.4, 0), X(9.8 * k, -1.6, 0)], pas=5)), corba([X(6.6 * k, 4.0, 0), X(11.0 * k, 5.2, 0), X(12.6 * k, 1.4, 0), X(9.8 * k, -1.6, 0)], pas=5)[1:])], k=0.2), '#d0a552', w=1.25, res=0.13, brill=0.75, pell=G)
    vidres(g, [(9.4, -13.4, 6, 3.0, 38, 0.42), (12.8, -11.8, 4, 5.0, -8, 0.36), (-10.4, -13.0, 6, 3.8, -30, 0.4), (-13.4, -12.8, 4, 2.4, 16, 0.45)], q, '#bfe0ff', LL)

import importlib
FES = {'vell': vell, 'triar': triar, 'rei': rei, 'ferrer': ferrer, 'fang': fang, 'negra': negra, 'reial': reial}
def fes(v):
    g = fig(U={'vell': 36, 'triar': 37, 'rei': 40, 'ferrer': 37, 'fang': 33, 'negra': 37, 'reial': 38}[v]); FES[v](g)
    return g

NOMS = {'bagul_vell': 'vell', 'bagul_triar': 'triar', 'bagul_rei': 'rei', 'bagul_ferrer': 'ferrer', 'gerra_fang': 'fang', 'gerra_negra': 'negra', 'gerra_reial': 'reial'}
