# Les eines dels atacs de L'Eixam: les que cauen, volen i giren pel camp. Surten del mateix taller que els herois, perquè semblin d'ells: acer pintat, fusta gastada,
# llautó, un drap vermell i la mateixa tinta. art/atacs.py les ajunta en una sola imatge. El (0, 0) és el punt d'on les agafa el joc.
from fig_icones2 import *
from heroi import cinta_vent, drap

ACR, ACR2, ACR3 = '#aab4c2', '#5d6675', '#dfe6ec'      # acer
FUS, FUS2 = '#7a4e30', '#472b1c'
LLA, LLA2 = '#d3993f', '#80551f'
PELL, PELL2 = '#5e3828', '#331c16'
VER, VER2 = '#b52c33', '#651826'
OSB, OSB2 = '#ece2cc', '#8c7c6c'
FOSC = '#140f14'
FRED = ('#1fb4dc', '#7fe6fa', '#f2feff')               # el foc fred dels fanals
LLF = '#3fd2f2'

def full(U, y0=None, gir=0, cap=0, px=20, **o): return Figura(gir=gir, cap=cap, U=U, y0=U / 2 if y0 is None else y0, px=px, **o)
def embena(g, nom, P, r, y0, y1, n, col=PELL, w=0.8):
    """Una tira de cuir que volta un mànec. P: la corba del mànec; y0, y1: de quin tros a quin (de 0 a 1)."""
    P = np.asarray(P, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; L /= L[-1]; t = np.linspace(0, 1, n * 14); s = y0 + (y1 - y0) * t; C = np.stack([np.interp(s, L, P[:, i]) for i in range(3)], 1); a = t * n * 2 * np.pi
    T = P[-1] - P[0]; T /= np.linalg.norm(T); X = np.cross(T, (0, 0, 1)); X /= np.linalg.norm(X); Z = np.cross(X, T); g.posa(nom, tubm(C + (X * np.cos(a)[:, None] + Z * np.sin(a)[:, None]) * r, 0.62, 7), col, w=w, res=0.12, pell=taques(col, PELL2, 1.6, 0.25, 5))
def llac(g, nom, p, L, am=2.0, s=2, col=VER, col2=VER2):
    """El drap vermell lligat al mànec: dues tires que volen."""
    for i, P in enumerate(L): cinta_vent(g, nom + str(i), [A(*p) + A(*q) for q in P], am, col, col2, s + i, 0.4)

def dalla():
    """La dalla: un mànec tort de noguera i una fulla prima que fa el doble d'un home. Penja de la mà."""
    g = full(100, 58, px=15); n = marca(g)
    M = corba([A(4.6, -13.5, 0), A(1.6, -6, 0), A(0, 0, 0), A(-1.4, 13, 0), A(0.6, 27, 0), A(5.4, 38.5, 0)], pas=9); g.posa('ma', tubm(M, np.interp(np.linspace(0, 1, len(M)), [0, 0.3, 1], [1.45, 1.75, 1.95]), 12), FUS, w=1.35, pell=fusta(4, FUS, FUS2, (0.8, 4.0, 0.8)))
    g.posa('cu', U(con(M[0] - A(1.1, -2.2, 0) * 0.6, M[0] + A(0.9, -2.0, 0), 2.0, 1.2), k=0), ACR2, w=1.2, res=0.13, brill=0.5, pell=metall(ACR2, '#3a414d')); embena(g, 'em', M, 1.9, 0.17, 0.36, 7)
    q = M[-1]; nas = placa(corba([(1, 3.4), (7.4, 5.2), (15.0, 11.2), (9.8, 2.6), (4.4, -1.6), (1, -2.6)], True, 7), 1.5, q, r=0.05, bisell=0.55); g.posa('na', nas, ACR, w=1.35, res=0.15, brill=0.6, pell=metall(ACR, ACR2, 6))
    # la fulla: el llom gruixut i fosc, i el tall clar i mossegat
    F0 = [(4.0, 4.4), (-3.0, 9.6), (-15.0, 12.6), (-29.0, 8.8), (-41.0, -2.6), (-48.5, -21.5)]; F1 = [(-48.5, -21.5), (-42.6, -8.6), (-32.6, 1.5), (-20.0, 5.6), (-8.0, 3.6), (2.6, -2.6)]
    C0, C1 = corba(F0, pas=12), corba(F1, pas=12); T = np.linspace(0, 1, len(C1)); C1 = C1 + np.c_[np.zeros(len(C1)), sum(d * np.exp(-((T - m) / 0.012) ** 2) for m, d in ((0.36, 1.1), (0.62, 1.5)))]; P = np.vstack([C0, C1[1:]]); P = P[::-1]
    from scipy.spatial import cKDTree
    a0, a1 = cKDTree(C0), cKDTree(C1)
    def pell(V, N):
        X = (V - q)[:, :2]; d0, d1 = a0.query(X)[0], a1.query(X)[0]; u = d1 / np.maximum(d0 + d1, 1e-3) + 0.10 * soroll3(V * 0.22, 4) + 0.05 * soroll3(V * 0.9, 7)
        c = hexa(ACR3) + (hexa('#9aa6b6') - hexa(ACR3)) * st(0.30, 0.38, u)[:, None]; c = c + (hexa('#667183') - c) * st(0.62, 0.70, u)[:, None]; return c + (hexa('#7d4a3c') - c) * (0.75 * st(0.50, 0.62, soroll3(V * 0.30, 11)) * st(0.55, 0.75, u))[:, None]
    g.posa('fu', placa(P, 1.5, q, r=0.05, bisell=0.42), ACR, w=1.6, brill=0.75, res=0.17, pell=pell); mig = corba([A(*x, 1.4) + q for x in ((-6, 7.4), (-16, 9.6), (-28, 6.4), (-38, -3.2), (-43.6, -11.6))], pas=9); g.raya(mig, 0.42, marge=1.6)
    for x, y, dx, dy in ((-21, 11.2, -0.8, -1.9), (-33.5, 4.8, 0.5, -2.0)): g.raya([q + A(x, y, 1.4), q + A(x + dx * 0.4 + 0.5, y + dy * 0.5, 1.5), q + A(x + dx, y + dy, 1.5)], 0.45, marge=1.4)
    # l'encaix de llautó, amb el crani d'algú que no va voler marxar
    g.posa('en', U(con(q + A(-2.6, -6.6, 0), q + A(0.7, 1.2, 0), 2.7, 3.2), con(q + A(0.6, 0.4, 0), q + A(1.2, 4.6, 0), 3.2, 2.5), k=1.0), LLA, w=1.35, res=0.15, brill=0.6, pell=metall(LLA, LLA2, 4)); g.posa('e2', aro(q + A(-2.8, -7.2, 0), 1.6, 3.1, 0.95, base((3.2, 7.8, 0))), LLA, w=1.1, res=0.12, brill=0.6, pell=metall(LLA, LLA2, 7))
    crani(g, 'k', q + A(0.4, 0.8, 3.0), rot((0, 1, 0), -16) @ rot((0, 0, 1), -6), 0.70, OSB, w=0.95, ull=None, dents=5)
    llac(g, 'dr', M[-9] + A(0, 0, 1.0), ([(0.4, 0, 0.6), (5.0, -2.6, 1.4), (9.6, -1.2, 0.6), (14.2, -5.0, 1.0)], [(0.2, -0.4, 0.8), (3.4, -5.0, 1.8), (7.4, -7.4, 1.0), (8.6, -12.6, 1.4)]), 1.7); g.posa('nu', aro(M[-9], 1.3, 2.6, 1.3, base(M[-8] - M[-10])), VER, w=1.1, res=0.13, pell=taques(VER, VER2, 1.6, 0.25, 4))
    return g

def martell():
    """Un mall de ferrer: dos cèrcols de llautó, un cantell escantonat i el mànec llarg. Penja de la mà."""
    g = full(76, 58, px=18); B = rot((0, 1, 0), 26) @ rot((1, 0, 0), 9); c = A(0, 39, 0); q = lambda *v: c + B @ A(*v)
    M = corba([A(0.9, -10.5, 0), A(0, 0, 0), A(-0.4, 16, 0), A(0, 34, 0)], pas=9); g.posa('ma', tubm(M, np.interp(np.linspace(0, 1, len(M)), [0, 0.3, 1], [1.65, 1.8, 2.1]), 12), FUS, w=1.35, pell=fusta(4, FUS, FUS2, (0.8, 4.0, 0.8))); embena(g, 'em', M, 1.95, 0.14, 0.42, 8); g.posa('cu', torn([(0, -1.4), (2.0, -1.4), (2.7, -0.4), (2.4, 1.2), (0, 1.4)], M[0] - A(0, 0.8, 0)), LLA, w=1.2, res=0.13, brill=0.6, pell=metall(LLA, LLA2))
    bl = lambda x, h, r, s: g.posa('b%d' % s, treu(cares(rugos(caixa(q(x, 0, 0), h, r, B), 0.10, 2.4, s), 2.2, 0.10, s, bloc=True), *([] if s != 5 else [cares(esfera(q(-17.4, 9.0, 7.6), 4.4), 1.6, 0.9, 3), cares(esfera(q(-18.2, -8.4, 8.0), 2.6), 1.2, 0.9, 6)]), k=0.2), ACR, w=1.6, res=0.18, brill=0.5, pell=lambda V, N: (lambda c, m: c + (hexa('#7d4a3c') - c) * m[:, None])(metall(ACR, ACR2, s)(V, N), 0.6 * st(0.48, 0.6, soroll3(V * 0.26, s + 3))))
    bl(0, (12.0, 7.4, 7.0), 0.6, 4); bl(-14.0, (3.6, 9.2, 8.8), 0.7, 5); bl(14.0, (3.6, 9.2, 8.8), 0.7, 6)
    for i, x in enumerate((-7.0, 7.0)):
        g.posa('f%d' % i, caixa(q(x, 0, 0), (1.35, 8.1, 7.7), 0.25, B), LLA, w=1.15, res=0.14, brill=0.6, pell=metall(LLA, LLA2, 4 + i)); [reblo(g, 'r%d%d' % (i, j), q(x, y, 7.8), B @ A(0, 0, 1), OR3, 0.75, 0.7) for j, y in enumerate((-5.4, 0, 5.4))]
    crani(g, 'k', q(0, 0.6, 5.6), B, 0.95, '#b9c2cf', w=0.95, ull=None, dents=4, pell=metall('#b9c2cf', '#6b7585', 4), fons=FOSC); g.raya([q(3.6, 7.3, 7.1), q(4.6, 4.2, 7.1), q(3.4, 2.6, 7.1), q(4.4, 0.2, 7.1)], 0.5, marge=1.0); g.raya([q(-3.2, -7.3, 7.1), q(-4.6, -4.6, 7.1), q(-3.8, -3.0, 7.1)], 0.5, marge=1.0)
    llac(g, 'dr', A(0, 27.4, 1.2), ([(0.6, 0, 0.6), (5.0, -2.2, 1.4), (9.2, -1.0, 0.6), (13.6, -4.4, 1.0)], [(0.2, -0.4, 0.8), (3.0, -4.8, 1.8), (6.6, -7.2, 1.0), (7.6, -12.0, 1.4)]), 1.6); g.posa('nu', aro((-0.1, 27.4, 0), 1.4, 2.8, 1.3), VER, w=1.1, res=0.13, pell=taques(VER, VER2, 1.6, 0.25, 4)); return g

def torna():
    """Tornar a la vida: el crani d'algú que ja havia caigut, i el foc fred que s'hi torna a encendre."""
    g = full(40, 26, gir=-15, cap=5, px=30); T = rot((0, 0, 1), -3); c = A(0, -1.0, 0); pf = lambda x, z, y=4.0: A(x, y, z)
    for i, (x, z, H, b) in enumerate(((0.4, -2.0, 15.5, 1.35), (-2.9, -1.8, 12.0, 1.15), (3.2, -1.6, 12.8, 1.15), (-4.9, -0.8, 8.0, 0.95), (5.1, -0.6, 8.6, 0.95), (-1.5, -0.4, 9.0, 1.0), (1.8, -0.2, 8.2, 1.0))): flama3(g, 'f%d' % i, pf(x, z, 4.6 - 0.22 * abs(x)), H, FRED, b, -0.05 + 0.05 * x)
    k = 1.62; os_ = taques(OSB, OSB2, 3.2, 0.24, 4, 0.14); s, q = crani(g, 'k', c, T, k, OSB, w=1.25, ull=None, fons='#0a1c28', dents=0, ang=24, mida=(1.50, 1.18), pell=os_)
    # les celles, serrades cap al nas: no torna content
    s = U(s, *[con(q(0.55 * v, 0.62, 4.25), q(3.3 * v, 2.05, 3.0), 0.62 * k, 0.50 * k) for v in (-1, 1)], k=0.55 * k); g.P = [p for p in g.P if p['nom'] != 'k']; g.posa('k', rugos(s, 0.07 * k, 1.4 * k, 3), OSB, w=1.25, res=0.17, pell=os_, rev='#0a1c28')
    for i in range(5): x = (i - 2) * 0.84; g.posa('ds%d' % i, caixa(q(x, -4.32 + 0.05 * x * x - (0.12 if i == 2 else 0), 3.62 - 0.15 * x * x), A(0.41, 0.66, 0.3) * k, 0.2 * k, T @ rot((0, 1, 0), 9 * x)), '#f4ecd8', w=0.8, res=0.09)
    for v in (-1, 1): e = q(1.72 * v, -0.45, 3.7); flama3(g, 'u%d' % v, e + A(0.05, -1.4, 0), 3.2, ('#27b9e0', '#a6f1ff', '#ffffff'), 0.95, 0.10 * v); g.glow(e, 5.0, LLF, 0.55)
    f = lambda x, y: toca(s, q(x, y, 0), T @ A(0, 0, -1))[0]; g.raya([f(*p) for p in ((-1.5, 5.0), (-0.9, 3.9), (-1.8, 3.1), (-1.2, 2.2))], 0.6, marge=1.2); g.raya([f(*p) for p in ((-0.9, 3.9), (0.1, 3.5), (0.5, 2.8))], 0.45, marge=1.2)
    g.fanal(q(0, 6.5, 4.5), LLF, 1.1, 11); g.fanal(q(0, -0.4, 6.4), LLF, 0.6, 6); g.glow((0, 8, 0), 15, LLF, 0.34); return g

def ganivet():
    """El ganivet de llançar: fulla de dos talls, creu de llautó i el puny lligat amb cuir vermell. Mira cap a la dreta."""
    g = full(44, 22, px=26); B = base((1, 0, 0), (0, 0.12, 1)); q = lambda x, y, z=0.0: B @ A(y, x, z)   # x: al llarg; y: d'ample
    P = [(2.7, -1.0), (3.3, 5.0), (2.7, 12.5), (0.0, 19.5), (-2.7, 12.5), (-3.3, 5.0), (-2.7, -1.0)]; g.posa('f', treu(placa(P, 1.1, (0, 0, 0), B, r=0.04, bisell=0.5), con(q(9.0, 3.9, -3), q(9.0, 3.9, 3), 0.9, 0.9), k=0.1), ACR3, w=1.4, brill=0.7, res=0.13, pell=metall('#d9e1e8', '#8d99a9', 5))
    g.raya([q(1.0, 0, 1.2), q(13.0, 0, 1.0)], 0.5, marge=1.0); g.posa('c', U(con(q(-1.0, -4.6), q(-1.0, 4.6), 1.15, 1.15), esfera(q(-1.2, -5.0), 1.6), esfera(q(-1.2, 5.0), 1.6), k=0.5), LLA, w=1.25, res=0.12, brill=0.6, pell=metall(LLA, LLA2))
    M = np.array([q(x, 0) for x in np.linspace(-2.0, -11.0, 9)]); g.posa('m', tubm(M, 1.55, 11), VER, w=1.2, pell=taques(VER, VER2, 1.6, 0.25, 4)); [g.raya([q(-3.4 - i * 1.7 + 0.5 * np.sin(a), 1.6 * np.sin(a), 1.6 * np.cos(a)) for a in np.linspace(-1.4, 1.4, 9)], 0.55, marge=0.6) for i in range(5)]
    g.posa('p', anella(q(-13.6, 0), 2.2, 0.8, (0, 0.1, 1)), LLA, w=1.15, brill=0.6); return g

def tallant():
    """El tallant del carnisser: ample, mossegat i sense netejar. Gira pel mig."""
    g = full(44, 22, px=26); B = base((1, 0, 0), (0, 0.10, 1)); q = lambda x, y, z=0.0: B @ A(y, x, z)
    P = np.array([(-4.4, -4.6), (-5.0, 13.4), (-3.4, 15.6), (4.2, 15.6), (5.4, 13.0), (5.8, 8.6), (4.7, 7.6), (5.7, 6.4), (5.6, 1.6), (4.6, 0.6), (5.4, -0.6), (5.0, -3.6), (3.2, -4.8)])   # el tall és a la y positiva
    def sang(V, N): L = V @ B; t = L[:, 0] - 0.9 * np.sin(L[:, 1] * 1.1) - 0.7 * np.sin(L[:, 1] * 2.7 + 1); c = metall('#d4dce4', '#8a95a5', 5)(V, N); return np.where((t > 1.5)[:, None], taques('#a81d2a', '#66101d', 1.8, 0.3, 4)(V, N), c)
    g.posa('f', treu(placa(P[::-1], 1.0, (0, 0, 0), B, r=0.08), con(q(12.6, -2.4, -3), q(12.6, -2.4, 3), 1.15, 1.15)), ACR3, w=1.45, res=0.13, brill=0.55, pell=sang)
    g.posa('m', con(q(-5.0, -0.8), q(-16.4, -0.2), 1.75, 2.1), FUS, w=1.3, res=0.13, pell=fusta(4, FUS, FUS2, (3.4, 0.8, 0.8))); g.posa('v', con(q(-4.4, -0.8), q(-6.4, -0.7), 2.2, 2.2), LLA, w=1.15, res=0.12, brill=0.6, pell=metall(LLA, LLA2)); [reblo(g, 'r%d' % i, q(-8.8 - 2.9 * i, -0.6, 1.85), (0, 0, 1), OR3, 0.75, 0.7) for i in range(3)]
    return g

def baldufa(v=0, n=5):
    """Una baldufa de fusta fosca, amb un cèrcol de ferro i un clau per punta: la que rasca el terra. Penja de la punta.
    v: quant ha girat (de 0 a n: d'un reblo al següent, i ja torna a ser igual), per fer-la rodar de debò."""
    g = full(40, 32, gir=-10, cap=10, px=26); T = rot((0, 0, 1), -7); p = [(0, 0.0), (0.5, 0.6), (1.2, 3.6), (2.6, 5.0), (5.4, 8.6), (9.4, 13.4), (11.0, 17.2), (10.2, 20.0), (5.0, 22.0), (2.2, 22.8), (1.9, 26.6), (2.8, 27.6), (2.3, 28.9), (0, 29.2)]; o = A(0, 0, 0); fi = v / n * 2 * np.pi / 7
    def pell(V, N):
        y = (V @ T)[:, 1]; an = np.arctan2((V @ T)[:, 0], (V @ T)[:, 2]) - fi; z = np.abs(((an * 7 / (2 * np.pi)) % 1) - 0.5) * 2; c = taques('#8e2f35', '#4e1722', 2.6, 0.26, 4)(V, N)
        for f, d in ((y < 4.4, metall(ACR, ACR2)(V, N)), ((y > 6.4) & (y < 8.6), taques('#d8c79c', '#8f7a52', 1.6, 0.26, 5)(V, N)), ((y > 11.2 + 0.9 * z) & (y < 13.4 + 1.1 * z), taques('#d8c79c', '#8f7a52', 1.6, 0.26, 6)(V, N)), (y > 20.6, fusta(5, FUS, FUS2, (0.7, 3.0, 0.7))(V, N))): c = np.where(f[:, None], d, c)
        return c
    g.posa('b', torn(p, o, T), '#8e2f35', w=1.45, res=0.15, brill=0.45, pell=pell); g.posa('a', aro(T @ A(0, 17.0, 0), 9.8, 11.7, 1.25, T), ACR, w=1.25, res=0.15, brill=0.55, pell=metall(ACR, ACR2, 6)); g.posa('c', tubm(np.array([T @ A(np.sin(t) * 2.7, 22.6 + 0.18 * t, np.cos(t) * 2.7) for t in np.linspace(0, 5 * np.pi, 80)]), 0.55, 7), '#cdb78c', w=0.8)
    for i in range(7): a = i * 2 * np.pi / 7 + 0.3 + fi; reblo(g, 'r%d' % i, T @ A(np.sin(a) * 11.7, 17.0, np.cos(a) * 11.7), T @ A(np.sin(a), 0, np.cos(a)), OR3, 0.7, 0.65)
    return g

def bota_():
    """El barril de pólvora, amb la metxa encesa. Penja del peu."""
    g = full(40, 33, gir=-18, cap=14, px=26); barril(g, 1.12, (0, 10.9, 0)); [p.update(w=p['w'] * 0.95) for p in g.P]; C = corba([(0, 20.6, 0), (0.6, 23.4, 1.0), (3.4, 24.0, 2.0), (5.6, 26.0, 2.4)], pas=8); corda(g, 'c', C, 0.85, '#d8c9a4', w=0.85)
    crani(g, 'k', (0, 11.4, 7.6), np.eye(3), 0.98, BO, w=0.95, ull=None, ang=16, dents=4, fons='#160d10'); e = C[-1]; flama3(g, 'x', e - A(0, 0.8, 0), 6.4, k=1.0, inc=0.2); g.glow(e + A(0, 1.6, 1), 7.5, '#ff8a2a', 0.6); g.fanal(e + A(0, 1, 2), '#ff9a3a', 0.9, 9); return g

def pedra_a():
    """Una pedra de riu, escairada d'un cop."""
    g = full(20, 10, px=34); s = cares(rugos(ovoide((0, 0, 0), (6.4, 5.4, 5.6), rot((0, 0, 1), 20)), 0.18, 1.4, 5), 1.6, 0.75, 9); g.posa('p', s, PE, w=1.3, res=0.11, brill=0.2, pell=taques('#a09aa6', '#5f5a69', 2.2, 0.2, 4)); g.raya([cara(s, x, y)[0] for x, y in ((-2.6, 3.0), (-1.2, 1.4), (-1.8, 0.0))], 0.45, marge=0.9); return g

def glac():
    """Un caramell que vola de punta: tres vidres soldats. Mira cap a la dreta."""
    g = full(44, 22, px=26); GEL = ('#ffffff', '#c9f1ff', '#74cdf0', '#2f86c0', '#1c4f86'); f = lambda V, N: (lambda u: hexa(GEL[1]) * (1 - st(0.2, 0.35, u))[:, None] + hexa(GEL[2]) * (st(0.2, 0.35, u) * (1 - st(0.55, 0.7, u)))[:, None] + hexa(GEL[3]) * st(0.55, 0.7, u)[:, None])(0.45 - 0.42 * N[:, 1] - 0.012 * V[:, 0] + 0.22 * soroll3(V * 0.3, 5))
    for i, (o, d, l, r, n) in enumerate((((-9.5, 0, 0), (1, 0.02, 0.05), 28.0, 4.6, 6), ((-9.0, 2.4, 1.0), (0.90, 0.40, 0.1), 13.0, 2.7, 5), ((-9.4, -2.2, 1.6), (0.93, -0.36, 0.15), 14.5, 2.9, 5), ((-8.0, 0.4, 1.4), (-0.96, 0.24, 0.1), 7.0, 2.6, 5), ((-8.4, -0.8, 1.0), (-0.86, -0.5, 0.1), 5.4, 2.2, 5))): g.posa('v%d' % i, gemma(o, d, l, r, n, 3 + i, punta=0.62), GEL[2], w=1.25, brill=0.9, emet=0.30, pell=f)
    g.glow((4, 0, 4), 12, '#7fdcff', 0.30); return g

def pedra_puny(V, N): c = taques('#8f8a99', '#5a5566', 3.0, 0.18, 5, 0.14)(V, N); m = st(0.30, 0.62, N[:, 1] + 0.55 * soroll3(V * 0.30, 8)); return c + (taques('#6f8a48', '#46602f', 1.4, 0.2, 6)(V, N) - c) * m[:, None]
def puny_():
    """El puny del gegant: pedra amb molsa, un grilló al canell i la cadena trencada. Cau de dalt: penja d'on pica."""
    g = full(66, 60, gir=-12, cap=4, px=20); bl = lambda n, c, h, s, R=None, r=0.9, w=1.35: g.posa(n, cares(rugos(caixa(c, h, r, R), 0.16, 1.8, s), 2.0, 0.16, s, bloc=True), PE, w=w, res=0.19, pell=pedra_puny)
    # la mà i el canell, d'una sola pedra: ample als artells i prim al canell, trencat de dalt
    mao = U(caixa((0.2, 13.6, -1.0), (11.8, 7.4, 6.6), 2.6), con((0.6, 18.0, -1.0), (0.6, 40.0, -1.2), 8.8, 7.4), k=5.0); g.posa('do', cares(rugos(comu(mao, S(lambda P: P[:, 1] - 38.6 - 1.4 * np.sin(P[:, 0] * 0.9) - 0.9 * np.sin(P[:, 0] * 2.3 + P[:, 2]), (-99,) * 3, (99,) * 3)), 0.2, 2.2, 3), 2.6, 0.18, 3, bloc=True), PE, w=1.4, res=0.2, pell=pedra_puny)
    # els dits, plegats: l'artell a baix i la punta que torna cap al palmell
    dd = lambda n, a, b, c_, r, s: g.posa(n, cares(rugos(U(con(a, b, r * 1.04, r * 1.12), con(b, c_, r * 1.02, r * 0.92), k=0.5), 0.14, 1.6, s), 1.8, 0.34, s), PE, w=1.35, res=0.17, pell=pedra_puny)
    for i, (x, y0, L, r) in enumerate(((-9.0, 5.2, 9.0, 2.95), (-3.2, 3.9, 10.4, 3.2), (2.9, 3.7, 10.2, 3.2), (8.7, 5.0, 8.4, 2.95))): dd('a%d' % i, A(x, y0 + 1.6, 1.0), A(x, y0, 5.2), A(x * 0.93 + 0.2, y0 + L, 7.0), r, 5 + i)
    dd('p', A(12.4, 19.0, 0.0), A(11.4, 11.4, 6.4), A(1.0, 10.6, 11.2), 3.3, 21)
    g.posa('gr', aro((0.6, 29.0, -1.2), 7.0, 11.2, 2.7, bis=0.5), ACR2, w=1.4, res=0.18, brill=0.5, pell=lambda V, N: (lambda c, m: c + (hexa('#8a4a32') - c) * m[:, None])(metall('#7b8494', '#3e4552', 4)(V, N), 0.8 * st(0.42, 0.55, soroll3(V * 0.34, 9)))); [reblo(g, 'rb%d' % i, A(0.6 + np.sin(a) * 11.2, 29.0, -1.2 + np.cos(a) * 11.2), (np.sin(a), 0, np.cos(a)), LLA, 1.15, 0.8) for i, a in enumerate((-0.9, 0.0, 0.9))]
    g.posa('an', anella((-11.4, 27.0, 5.0), 2.3, 0.8, (0.5, 0.1, 1)), ACR2, w=1.0, brill=0.5); cadena(g, 'cd', corba([(-12.4, 25.0, 5.4), (-16.4, 24.6, 5.6), (-19.4, 28.6, 5.2), (-22.0, 34.0, 4.8)], pas=10), '#7b8494', 3.0, 0.95, 0.24); bl('t1', (-3.6, 44.6, 1.0), (1.8, 1.6, 1.6), 32, rot((0, 0, 1), 30), 0.4, 1.0); bl('t2', (4.8, 46.4, 0.6), (1.3, 1.2, 1.2), 33, rot((0, 0, 1), -20), 0.3, 1.0)
    for L in ([(-9.4, 21.6), (-6.4, 18.8), (-7.6, 16.2), (-4.6, 14.4)], [(-3.4, 36.6), (-1.6, 34.4), (-2.6, 32.8)]): g.raya([(x, y, 5.7 if y < 24 else 5.0) for x, y in L], 0.6, marge=1.6)
    return g

def cometa():
    """Un tros de cel que cau: roca negra, partida, amb el foc fred a dins i la cua cap amunt. Penja del mig de la roca; la cua va amunt i a l'esquerra."""
    g = full(74, 52, gir=0, cap=0, px=18); u = A(-0.40, 0.917, 0); R = base(u, (0, 0, 1)); c = A(0, 0, 0); Q = np.random.default_rng(5)
    def cua(n, W, L, col, z, w=0, s=1):
        R_ = np.random.default_rng(s); P = [(-W * 0.72, -W * 0.5), (-W, W * 0.35)]; D = [(-0.92, 0.52), (-0.52, 0.42), (-0.44, 0.80), (-0.10, 0.60), (0.06, 1.0), (0.26, 0.56), (0.50, 0.74), (0.50, 0.38), (0.94, 0.50)]
        for x, l in D: P.append((W * x * (1.06 if l > 0.45 else 0.8) + R_.uniform(-0.04, 0.04) * W, L * l * R_.uniform(0.95, 1.05)))
        P += [(W, W * 0.35), (W * 0.72, -W * 0.5), (0, -W * 0.92)]; g.posa(n, placa(np.array(P)[::-1], 0.3, c + R @ A(0, 0, z), R, r=0.05, suau=False), col, w=w, emet=1, res=0.2, ombra=0)
    cua('q0', 12.2, 44.0, '#1b5fae', -9.0, 1.4, 1); cua('q1', 9.8, 35.0, '#25b2e4', -8.4, 0, 2); cua('q2', 7.0, 25.5, '#92ecff', -7.8, 0, 3); cua('q3', 4.2, 17.0, '#ffffff', -7.2, 0, 4)
    ro = cares(rugos(ovoide(c, (9.8, 9.2, 8.8)), 0.30, 2.4, 6), 2.4, 0.80, 8); g.posa('ro', ro, '#4c4a5c', w=1.5, res=0.17, pell=taques('#6a6880', '#37354a', 2.8, 0.2, 4)); f = lambda x, y: cara(ro, x, y)
    for i, (L, r) in enumerate((([(-7.4, 3.0), (-5.4, 1.6), (-3.0, 2.8), (-0.4, 0.8), (3.0, 2.2), (5.0, 0.6), (6.9, 1.4)], 0.85), ([(-0.4, 0.8), (-1.6, -2.4), (0.6, -4.4), (0.0, -6.4)], 0.75), ([(-3.0, 2.8), (-2.2, 4.8), (-3.0, 6.4)], 0.7), ([(3.0, 2.2), (3.8, 4.4), (3.2, 6.0)], 0.6), ([(-1.6, -2.4), (-4.4, -3.4), (-6.4, -2.8)], 0.6))):
        P = np.array([(lambda p, n: p - n * 0.15)(*f(x, y)) for a_, b_ in zip(L[:-1], L[1:]) for x, y in np.linspace(a_, b_, 5, endpoint=False)] + [f(*L[-1])[0]]); t_ = np.linspace(0, 1, len(P)); g.posa('e%d' % i, tubm(P, r * np.interp(t_, [0, 0.12, 0.85, 1], [0.35 if i == 0 else 1, 1, 0.8, 0.1]), 8), '#bff6ff', w=0.7, emet=1, ombra=0); [g.glow(P[j] + A(0, 0, 1), 3.4, LLF, 0.30) for j in range(2, len(P), 6)]
    g.fanal((-5, 12, 8), LLF, 1.3, 14); g.fanal((0, 0, 14), LLF, 0.35, 10); g.glow((-3, 6, 2), 19, LLF, 0.34)
    for i, (x, y, r) in enumerate(((11.6, 15.0, 1.5), (-17.0, 12.0, 1.2), (6.0, 26.0, 1.0))): g.posa('t%d' % i, cares(esfera((x, y, 0), r), 0.6, 0.8, 3 + i), '#4c4a5c', w=1.0, res=0.1, pell=taques('#5f5d72', '#2f2d3c', 1.2, 0.2, i))
    return g

def fantasma():
    """L'ànima en pena que t'ajuda: es llança cap a la dreta amb les urpes al davant. Penja del pit."""
    g = full(58, 27, gir=0, cap=4, px=20); TT = rot((0, 1, 0), 34); f = lambda V, N: (lambda t: hexa('#dff3f4') + (hexa('#4f86a8') - hexa('#dff3f4')) * t[:, None])(st(0.15, 0.85, 0.30 - V[:, 0] * 0.030 - V[:, 1] * 0.045 + 0.30 * soroll3(V * 0.30, 3))); h = A(6.0, 5.6, 0); q = lambda *v: h + TT @ A(*v)
    cos = U(ovoide(q(0, 0.6, -1.2), (7.2, 7.8, 7.0), TT), con(q(0, 6.4, -2.6), q(-1.0, 8.6, -9.0), 3.6, 0.5), k=2.2); cos = U(cos, tub([(3.4, -0.6, -0.6), (-2.6, -5.0, -0.4), (-10.0, -7.4, 0), (-17.0, -6.0, 0.4), (-24.0, -8.6, 0.6)], (6.8, 6.0, 4.4, 2.6, 0.2), k=2.0), k=2.0)
    cos = U(cos, tub([(-7.0, -8.0, 1.0), (-13.0, -12.4, 1.6), (-19.6, -13.4, 1.6)], (3.4, 2.0, 0.15), k=1.2), tub([(-9.0, -5.0, -1.0), (-15.0, -1.4, -1.0), (-20.4, -0.8, -1.0)], (3.0, 1.7, 0.15), k=1.2), k=1.2); cos = treu(cos, ovoide(q(0, 0.2, 5.4), (4.8, 5.9, 5.0), TT), k=0.5)
    g.posa('c', rugos(cos, 0.14, 1.8, 4), '#dff3f4', w=1.45, res=0.18, pell=f, rev='#16283a'); g.posa('n', ovoide(q(0, 0.2, 1.0), (4.7, 5.6, 2.2), TT), '#101c2a', w=0, pla=1, res=0.16); crani(g, 'k', q(0, 0.6, 2.6), TT, 0.84, '#f3fbf8', w=0.95, ull='#5fe6ff', ang=20, dents=4, pell=taques('#f3fbf8', '#9fc3d0', 1.8, 0.28, 4)); g.glow(q(0, 0.6, 7), 5, LLF, 0.4)
    for j, (a, b, c_) in enumerate((((2.0, -1.6, 5.6), (9.6, -5.4, 8.0), (16.4, -2.8, 7.0)), ((6.0, 0.0, -4.0), (14.0, -0.6, -3.0), (20.0, 3.6, -1.6)))):
        D = corba([a, b, c_], pas=8); g.posa('m%d' % j, tubm(D, np.interp(np.linspace(0, 1, len(D)), [0, 0.7, 1], [2.6, 2.2, 2.7]), 11), '#dff3f4', w=1.2, pell=f); e = D[-1] - D[-4]; e /= np.linalg.norm(e); ma(g, 'u%d' % j, D[-1] - e * 0.6, e + A(0, -0.10, 0), A(0, 0.75, 0.65), '#f3fbf8', 1.05, 0.34, 20, dits=4, urpa='#25465c', polze=1 if j else -1, w=0.9)
    g.glow((0, 0, 4), 17, '#8fdcff', 0.30); return g

def abella_(ales):
    """L'abella de l'eixam: morruda, peluda i amb el fibló llarg. Mira cap a la dreta."""
    from fig_icones9 import abella
    g = full(34, 17, px=28); B = rot((0, 0, 1), 4) @ rot((0, 1, 0), -14); abella(g, 'a', B @ A(1.2, -1.6, 0), B, 1.0, ales); g.halo.clear(); [p.update(col='#b8261c', emet=0.35, brill=0.9, w=0.9) for p in g.P if p['nom'] == 'aul']; return g

def orbe():
    """Un foc fred tancat en vidre, amb tres urpes de ferro que l'aguanten."""
    g = full(30, 15, gir=0, cap=0, px=30); c = A(0, 0, 0)
    def vidre(V, N): d = np.hypot(V[:, 0] - 0.4, V[:, 1] + 1.4); t = st(2.0, 6.0, d + 0.5 * soroll3(V * 0.4, 3))[:, None]; u = st(5.6, 8.4, d)[:, None]; return (hexa('#9df0ff') * (1 - t) + hexa('#2aa9d8') * t) * (1 - u) + hexa('#0d4a76') * u
    g.posa('v', esfera(c, 7.6), '#2aa9d8', w=1.35, emet=0.92, res=0.14, pell=vidre); [g.posa('f%d' % i, placa(np.array([(-0.5, 0.0), (-1.05, 0.55), (-0.85, 1.1), (-1.15, 1.75), (-0.4, 1.5), (-0.05, 2.5), (0.35, 1.6), (0.95, 1.95), (0.85, 1.1), (1.05, 0.55), (0.5, 0.0)]) * h_ / 2.5 * A(0.86, 1), 0.12, (0.2, -4.9 + 0.3 * i, 8.0 + 0.2 * i), r=0.03, suau=True), co, w=0, emet=1, res=0.09, ombra=0) for i, (h_, co) in enumerate(((11.4, '#a8f2ff'), (7.6, '#ffffff')))]
    for i in range(3):
        a = np.radians(90 + 120 * i + 60); d, n = A(np.cos(a), np.sin(a), 0), A(-np.sin(a), np.cos(a), 0); P = corba([d * 9.6 - n * 3.0, d * 9.4 + A(0, 0, 1.6), d * 7.0 + n * 2.4 + A(0, 0, 5.0), d * 4.2 + n * 2.6 + A(0, 0, 7.6)], pas=8); g.posa('u%d' % i, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.35, 1], [1.0, 1.5, 0.15]), 9), '#6d7686', w=1.15, brill=0.5, pell=metall('#7d8797', '#3c434f', 4 + i)); g.posa('b%d' % i, esfera(P[0], 1.45), LLA, w=1.0, res=0.11, brill=0.6, pell=metall(LLA, LLA2, i))
    g.posa('br', ovoide((-3.2, 4.4, 5.6), (1.7, 0.9, 0.6), rot((0, 0, 1), 34)), '#ffffff', w=0, emet=1, res=0.08, ombra=0); g.glow((0, 0, 4), 13, LLF, 0.42); return g

def escut():
    """L'escut: una rodella de fusta amb el crani d'una bèstia clavat al mig, amb una banya trencada."""
    g = full(56, 29, gir=-8, cap=2, px=20); o = A(0, 0, 0)
    def fustes(V, N): c = fusta(5, '#7e5434', '#4a2d1c', (0.8, 4.0, 0.8))(V, N); z = np.abs(((V[:, 0] / 5.4) % 1) - 0.5) * 2; return c * (1 - 0.72 * st(0.90, 0.96, z))[:, None]
    g.posa('t', comu(torn([(0, -1.6), (17.6, -1.6), (17.6, 1.2), (9.0, 2.6), (0, 3.2)], o, rot((1, 0, 0), 90)), pla((0, 0, -2), (0, 0, -1))), FUS, w=1.45, res=0.18, pell=fustes); g.posa('v', aro(o, 16.4, 19.6, 2.3, rot((1, 0, 0), 90), bis=0.6), ACR, w=1.4, res=0.18, brill=0.55, pell=metall(ACR, ACR2, 5)); [reblo(g, 'r%d' % i, (18.0 * np.cos(a), 18.0 * np.sin(a), 2.4), (0, 0, 1), OR3, 1.0, 0.8) for i, a in enumerate(np.linspace(0, 2 * np.pi, 11)[:-1] + 0.25)]
    # el crani: front ample, musell llarg, conques de costat
    q = lambda *v: A(0, 1.0, 5.0) + A(*v); os_ = taques(OSB, OSB2, 3.0, 0.22, 4, 0.14); s = U(ovoide(q(0, 4.4, 0), (7.0, 5.2, 4.6)), con(q(0, 1.6, 1.4), q(0, -9.6, 2.4), 5.2, 2.6), ovoide(q(0, -11.0, 2.6), (3.6, 2.4, 2.4)), *[con(q(6.2 * v, 3.0, 0.8), q(3.2 * v, -3.4, 2.6), 1.7, 0.9) for v in (-1, 1)], k=1.4)
    s = treu(s, *[ovoide(q(4.4 * v, 1.0, 4.4), (2.0, 2.3, 2.8), rot((0, 0, 1), 26 * v)) for v in (-1, 1)], *[ovoide(q(1.4 * v, -9.8, 5.0), (0.85, 1.9, 1.6), rot((0, 0, 1), 14 * v)) for v in (-1, 1)], k=0.3); g.posa('k', rugos(s, 0.12, 2.0, 3), OSB, w=1.35, res=0.15, rev='#160d10', pell=os_)
    for v in (-1, 1): g.posa('kc%d' % v, ovoide(q(4.3 * v, 1.0, 2.6), (2.2, 2.5, 0.8)), '#160d10', w=0, pla=1, res=0.12); g.posa('kn%d' % v, ovoide(q(1.4 * v, -9.8, 3.2), (0.9, 2.0, 0.6)), '#160d10', w=0, pla=1, res=0.1)
    P = corba([q(-5.6, 6.0, 0), q(-13.0, 7.4, 1.4), q(-19.0, 12.0, 2.6), q(-19.4, 21.0, 2.4)], pas=12); g.posa('b1', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.3, 0.75, 1], [2.5, 2.6, 1.5, 0.12]), 12), '#cbbb9c', w=1.3, pell=taques('#d8caac', '#6d5a48', 2.2, 0.12, 5, 0.2)); anells(g, P, np.interp(np.linspace(0, 1, len(P)), [0, 0.3, 0.75, 1], [2.5, 2.6, 1.5, 0.12]), 4, 0.42, ini=4, fi=10)
    P = corba([q(5.6, 6.0, 0), q(10.6, 7.2, 1.4), q(14.6, 9.6, 2.2)], pas=12); g.posa('b2', cares(tub(P[::6], np.linspace(2.5, 2.3, len(P[::6])), k=0.3), 0.6, 0.2, 4), '#cbbb9c', w=1.3, res=0.15, pell=taques('#d8caac', '#6d5a48', 2.2, 0.12, 5, 0.2)); g.posa('b3', gemma(P[-1] - A(1.0, 0.4, 0), (0.8, 0.5, 0.2), 3.0, 2.0, 5, 3), '#e9dcc0', w=1.0); anells(g, P, np.full(len(P), 2.45), 5, 0.42, ini=5, fi=4)
    f = lambda x, y: toca(s, q(x, y, 0), (0, 0, -1))[0]; g.raya([f(*p) for p in ((0.4, 8.6), (-0.4, 5.6), (0.6, 3.4), (0, 0.2))], 0.6, marge=1.4); g.raya([f(*p) for p in ((-0.4, 5.6), (-2.4, 4.6))], 0.5, marge=1.4); g.raya([f(*p) for p in ((0, -2.0), (0.2, -6.6))], 0.5, marge=1.4); return g

FA = dict(dalla=dalla, martell=martell, torna=torna, ganivet=ganivet, tallant=tallant, baldufa=baldufa, barril=bota_, pedra=pedra_a, glac=glac, puny=puny_, cometa=cometa, fantasma=fantasma, abella=lambda: abella_((122, 88)), abella2=lambda: abella_((176, 148)), orbe=orbe, escut=escut)
for _i in range(5): FA["baldufa%d" % _i] = lambda v=_i: baldufa(v)
def fes(v): return FA[v]()
NOMS = {'at_dalla': 'dalla', 'at_martell': 'martell', 'at_torna': 'torna', 'at_ganivet': 'ganivet', 'at_tallant': 'tallant', 'at_baldufa': 'baldufa', 'at_baldufa0': 'baldufa0', 'at_baldufa1': 'baldufa1', 'at_baldufa2': 'baldufa2', 'at_baldufa3': 'baldufa3', 'at_baldufa4': 'baldufa4', 'at_barril': 'barril', 'at_pedra': 'pedra', 'at_glac': 'glac', 'at_puny': 'puny', 'at_cometa': 'cometa', 'at_fantasma': 'fantasma', 'at_abella': 'abella', 'at_abella2': 'abella2', 'at_orbe': 'orbe', 'at_escut': 'escut'}
