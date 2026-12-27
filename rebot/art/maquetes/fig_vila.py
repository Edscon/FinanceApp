# La Vila Buida de l'Eixam: un poble amb la festa major a punt i ningú als carrers. Les taules parades, els fanalets encesos, la roba estesa
# i la feina a mitges. Cada cosa diu qui hi havia fa un moment. Mateixa mirada i mateixa mida que les peces del camp de nit.
from fig_camp import *
from fig_panta import galleda
from fig_hort import nap, panotxa, corb, garba
from fig_trobades import tros as boci

PLA = rot((1, 0, 0), -90)   # per ajeure una placa a terra
base_ = base
def base(a, b): return base_(np.array(a, float), np.array(b, float))   # l'original normalitza els vectors que li passen
FUS, FUS2 = '#8a664a', '#573f33'                  # fusta de festa: més clara que la del camp
CAL, CAL2 = '#a89a8c', '#6d6068'                  # calç escrostonada
TEU, TEU2 = '#a85a40', '#6b3532'                  # teules
LLI, LLI2 = '#d6cab4', '#9c8f92'                  # tela blanca, de lli
VER, VER2 = '#b23a34', '#6f2229'
MOS, MOS2 = '#d19a3c', '#8a5a2a'
BLA, BLA2 = '#4f6f8c', '#2f4258'
PALL = ('#c9a457', '#a8823f', '#dcc079', '#8a6a36')
FESTA = (VER, MOS, BLA, '#d8ccb6')

def mescla(a, b, t): c = hexa(a) + (hexa(b) - hexa(a)) * t; return '#%02x%02x%02x' % tuple(int(np.clip(x, 0, 1) * 255 + 0.5) for x in c)
def ter(g, c, r, s, w=0.85): sorra(g, c, r, s, w)
def pedrab(s=3, tall=0.9, a=CAL, b=CAL2): return pedra(a, b, MOL, tall, s, m2=MOL2)

def post(g, a, b, r, s, r1=None, w=0.95): tros(g, a, b, r, s, r1, w, FUS, FUS2)

def post_(g, c, m, T=np.eye(3), s=3, col=(FUS, FUS2), w=0.8, res=0.15):
    """Una post: c, el centre; m, les mitges mides."""
    d = T[:, int(np.argmax(m))]; g.posa(g.nom('o_'), cares(rugos(caixa(c, m, 0.12, T), 0.05, 1.1, s), 1.6, 0.05, s, bloc=True), col[0], w=w, res=res, pell=fusta_(col[0], col[1], s, d))

def tela(g, f, col, col2=None, rev=None, nu=26, nv=12, s=3, w=0.8, pell=None, gira=False, **o):
    """Una tela: f(u, v) amb u i v de 0 a 1 diu on és cada punt."""
    G = np.array([[f(u, v) for v in np.linspace(0, 1, nv)] for u in np.linspace(0, 1, nu)])
    if gira: G = G[::-1]
    g.posa(g.nom('d_'), graella(G), col, w=w, res=o.pop('res', 0.16), rev=rev or col2 or col, pell=pell or taques(col, col2 or col, 2.6, 0.12, s, 0.3), **o); return G

def fanalet(g, p, k=1.0, col='#ff9a4a', viu='#ffe2a0', s=1, inc=0.0, forca=0.55):
    """Un fanalet de paper: la bola plissada, els dos cèrcols i la claror de dins."""
    p = A(*p); T = rot((0, 0, 1), inc); w_ = lambda *v: p + T @ (A(*v) * k); perf = [(0, -4.3), (1.4, -4.3), (2.9, -3.1), (3.7, -1.2), (3.8, 0.5), (3.2, 2.3), (1.5, 3.7), (0, 3.7)]
    g.posa(g.nom('n_'), torn([(r * k, y * k) for r, y in perf], p, T, ang=lambda a, r, y: 1 + 0.035 * np.cos(14 * a)), col, w=0.85, res=0.13, emet=0.8, pell=lambda V, N: (lambda t: hexa(col) + (hexa(viu) - hexa(col)) * t)(st(4.2 * k, 0.4 * k, np.linalg.norm((V - p - A(0, -0.6 * k, 2.6 * k)) * (1, 0.8, 0.7), axis=1))[:, None]))
    for y, r in ((-4.3, 1.55), (3.7, 1.65)): g.posa(g.nom('n_'), torn([(0, -0.35 * k), (r * k, -0.35 * k), (r * k, 0.35 * k), (0, 0.35 * k)], w_(0, y, 0), T), '#4a2f2a', w=0.55, res=0.1)
    g.posa(g.nom('n_'), tubm(corba([w_(-1.4, 4.0, 0), w_(0, 5.9, 0), w_(1.4, 4.0, 0)], pas=6), 0.14 * k, 5), FER, w=0.35, res=0.08)
    [g.raya([w_(r * 1.02 * np.sin(a), y, r * 1.02 * np.cos(a)) for r, y in perf[1:-1]], 0.2, marge=0.5, c='#8a3a22', a=0.7) for a in (-1.0, -0.5, 0.0, 0.5, 1.0)]
    g.fanal(w_(0, -0.4, 6.0), col, 0.9, 13 * k); g.glow(w_(0, -0.4, 2), 11 * k, col, forca); return w_(0, 5.9, 0)

def cordill(g, a, b, cau, n=26, col='#8d7a58', w=0.4):
    a, b = A(*a), A(*b); P = np.array([a + (b - a) * t + A(0, -cau * np.sin(np.pi * t), 0) for t in np.linspace(0, 1, n)]); g.posa(g.nom('c_'), tubm(P, 0.2, 5), col, w=w, res=0.09); return lambda t: a + (b - a) * t + A(0, -cau * np.sin(np.pi * t), 0)

def penons(g, f, n, k=1.0, t0=0.05, t1=0.95, s=1, falta=()):
    """Una filera de penons: triangles de tela, un de cada color, que pengen d'un cordill."""
    R = np.random.default_rng(s)
    for i in range(n):
        if i in falta: continue
        t = t0 + (t1 - t0) * (i + 0.5) / n; p = f(t); q = f(t + 0.01) - f(t - 0.01); q /= np.linalg.norm(q); c = FESTA[(i + s) % 4]; l = 4.6 * k * R.uniform(0.9, 1.12); a = 1.75 * k; v = R.uniform(-0.5, 0.5)
        g.posa(g.nom('q_'), graella(np.array([[p + q * a * (2 * u - 1) * (1 - y) + A(v * y * y, -l * y - 0.1, 0.25 + 0.7 * np.sin(u * 3.1) * (1 - y) + v * y) for y in np.linspace(0, 1, 6)] for u in np.linspace(0, 1, 6)])), c, rev=mescla(c, '#201820', 0.4), w=0.55, res=0.12, pell=taques(c, mescla(c, '#3a2a30', 0.4), 1.6, 0.14, i, 0.2))

def palla(g, L, n=9, k=1.0, s=4):
    """Manats de palla escampats: (x, z)."""
    R = np.random.default_rng(s)
    for x, z in L:
        for i in range(n): a = R.uniform(0, 6.28); l = R.uniform(1.6, 3.6) * k; p = A(x + R.normal() * 1.6, 0.25 + 0.12 * i, z + R.normal() * 1.2); d = A(np.cos(a), R.uniform(-0.02, 0.14), np.sin(a) * 0.8) * l; g.posa(g.nom('y_'), tubm(corba([p - d * 0.5, p + A(0, 0.25, 0), p + d * 0.5], pas=4), 0.17, 5), PALL[i % 4], w=0.32, res=0.1)

def gerra_(g, o, k=1.0, T=np.eye(3), s=3, col=('#a86a48', '#6b3c33'), trenc=None, nansa=True, tap=False):
    """Una gerra de terrissa, amb dues nanses i el coll esmaltat."""
    o = A(*o); w_ = lambda *v: o + T @ (A(*v) * k); ext = [(0, 0), (2.9, 0), (4.6, 3.4), (5.4, 7.6), (4.6, 11.4), (2.9, 13.4), (2.6, 15.0), (3.3, 16.2), (0, 16.2)]; f = treu(torn([(r * k, y * k) for r, y in ext], o, T), torn([(0, 1.0 * k), (2.3 * k, 1.0 * k), (4.7 * k, 7.6 * k), (2.2 * k, 13.6 * k), (2.6 * k, 17 * k), (0, 17 * k)], o, T))
    if trenc is not None: f = treu(f, cares(esfera(w_(*trenc[:3]), trenc[3] * k), 1.4 * k, 0.8, s), k=0.1)
    vid = hexa('#5f7f5a'); f0 = taques(col[0], col[1], 2.2, 0.16, s, 0.16)
    def pell(V, N): c = f0(V, N); y = ((V - o) @ T[:, 1]) / k; t = st(10.6, 11.6, y + 0.9 * soroll3(V * 0.4, s))[:, None]; return c + (vid * (0.86 + 0.24 * soroll3(V * 0.5, s + 2))[:, None] - c) * t
    g.posa(g.nom('g_'), rugos(f, 0.05, 1.2, s), col[0], w=1.0, res=0.14, brill=0.35, rev='#2a1a18', pell=pell)
    if nansa:
        for q in (-1, 1): g.posa(g.nom('g_'), tubm(corba([w_(2.7 * q, 14.4, 0), w_(5.6 * q, 14.2, 0), w_(6.0 * q, 11.6, 0), w_(4.7 * q, 10.0, 0)], pas=7), 0.62 * k, 7), col[0], w=0.75, res=0.12, pell=f0)
    for y in (5.0, 8.4): g.raya([w_(np.interp(y, [e[1] for e in ext], [e[0] for e in ext]) * 1.01 * np.sin(a), y + 0.12 * np.sin(5 * a), np.interp(y, [e[1] for e in ext], [e[0] for e in ext]) * 1.01 * np.cos(a)) for a in np.linspace(-1.3, 1.3, 14)], 0.24, marge=0.8)
    return w_

def plat(g, p, k=1.0, col='#cfc4b2', ple=None):
    p = A(*p); g.posa(g.nom('t_'), torn([(0, 0), (1.3 * k, 0), (2.5 * k, 0.55 * k), (2.35 * k, 0.75 * k), (1.2 * k, 0.3 * k), (0, 0.3 * k)], p), col, w=0.6, res=0.1, brill=0.3)
    if ple: g.posa(g.nom('t_'), boci(p + A(0, 0.75 * k, 0), 1.05 * k, 3), ple, w=0.55, res=0.1)

def cadira(g, o, T, s=3, k=1.0):
    """Una cadira de boga."""
    o = A(*o); w_ = lambda *v: o + T @ (A(*v) * k)
    for x in (-3.0, 3.0): tros(g, w_(x, 0, 2.8), w_(x * 0.94, 7.4, 2.6), 0.5 * k, s, w=0.75, c=FUS, c2=FUS2); tros(g, w_(x, 0, -2.8), w_(x * 1.02, 16.4, -3.6), 0.52 * k, s + 1, w=0.75, c=FUS, c2=FUS2)
    for y in (3.0,): tros(g, w_(-3, y, 2.7), w_(3, y, 2.7), 0.34 * k, s + 2, w=0.6, c=FUS, c2=FUS2)
    for y in (11.2, 14.4): post_(g, w_(0, y, -3.4), A(2.9, 0.85, 0.3) * k, T, s + int(y), w=0.7)
    g.posa(g.nom('b_'), rugos(caixa(w_(0, 7.4, 0), A(3.5, 0.6, 3.2) * k, 0.4 * k, T), 0.08, 0.7, s), '#b8955a', w=0.8, res=0.13, pell=taques('#c2a064', '#86683c', 0.9, 0.2, s, 0.2, (0.5, 1, 3)))
    for a, b in (((-3.3, -3.0), (3.3, 3.0)), ((3.3, -3.0), (-3.3, 3.0))): g.raya([w_(a[0] + (b[0] - a[0]) * t, 8.05, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0.05, 0.95, 8)], 0.26, marge=0.8)

# ---------- La plaça ----------

def entaulat():
    """L'entaulat dels músics. Han deixat les cadires, el tabal i una partitura a terra, a mitja peça."""
    g = cosa(108, 86, gir=-8, alt=100); R = np.random.default_rng(4); X, Z, H = 33.0, 11.0, 9.0; ter(g, (0, 0, 3), (39, 0.9, 17), 3)
    for i, x in enumerate(np.linspace(-X + 1.5, X - 1.5, 5)): tros(g, (x, 0, Z - 0.6), (x, H, Z - 0.6), 1.0, 4 + i, w=0.9, c=FUS, c2=FUS2)
    g.posa('fosc', caixa((0, H * 0.45, 0), (X - 2, H * 0.45, Z - 2.0), 0.2), '#120d12', w=0, res=0.5, ombra=0)
    for i in range(8): z = -Z + (i + 0.5) * 2 * Z / 8; post_(g, (R.uniform(-0.6, 0.6), H + 0.5, z), A(X + R.uniform(-0.4, 0.8), 0.6, Z / 8 - 0.12), np.eye(3), 5 + i, w=0.75, res=0.2)
    # el faldó vermell, recollit a ones, amb un tros despenjat
    for a, b, cau in ((-X, -11.4, 3.2), (-11.4, 10.4, 3.0), (10.4, X, 5.6)):
        tela(g, lambda u, v, a=a, b=b, cau=cau: A(a + (b - a) * u, H + 0.6 - v * (4.0 + cau * np.sin(np.pi * u) * (1 if cau < 5 else 0.6 + 0.9 * u)), Z + 0.7 + (0.5 + 0.7 * v) * abs(np.sin(u * 13))), VER, VER2, rev='#3c1419', nu=34, nv=8, s=3, pell=taques(VER, VER2, 3.0, 0.16, 4, 0.2), gira=True)
    for x in (-X, -11.4, 10.4, X): g.posa(g.nom('k_'), cares(ovoide((x, H + 0.1, Z + 1.4), (1.5, 1.2, 0.8)), 0.7, 0.3, int(x) + 40), MOS, w=0.7, res=0.1, pell=taques(MOS, MOS2, 0.8, 0.2, 3))
    # els pals de darrere, amb la garlanda i els fanalets
    a, b = A(-X + 1.4, 0, -Z + 1), A(X - 1.4, 0, -Z + 1); post(g, a, a + A(-0.6, 45, 0), 1.25, 3, 1.0); post(g, b, b + A(1.2, 41, 0), 1.25, 6, 1.0)
    f = cordill(g, a + A(-0.6, 43.4, 0.6), b + A(1.2, 39.6, 0.6), 8.0, 40); penons(g, f, 13, 1.12, 0.06, 0.95, 1, falta=(8,)); f2 = cordill(g, a + A(-0.6, 43.4, 0.6), a + A(-13.0, 26.0, 9.0), 1.6, 14)
    for t, k, s in ((0.27, 1.0, 1), (0.74, 0.92, 2)): p = f(t); fanalet(g, p + A(0, -7.4, 1.2), k, ('#ff9a4a', '#ff7a5a')[s - 1], s=s, inc=(-4, 6)[s - 1])
    # els músics ja no hi són
    cadira(g, (-19.6, H + 1.1, -1.0), rot((0, 1, 0), 18), 3, 0.92); cadira(g, (-5.4, H + 1.1, -3.0), rot((0, 1, 0), -4), 8, 0.92); T = rot((0, 1, 0), -34) @ rot((1, 0, 0), -88); cadira(g, (19.6, H + 4.3, -3.6), T, 12, 0.92)
    o = A(6.6, H + 1.1, 2.6); g.posa('ta', torn([(0, 0), (4.4, 0), (4.4, 7.0), (0, 7.0)], o), BLA, w=1.0, res=0.15, pell=taques(BLA, BLA2, 2.0, 0.18, 4, 0.16)); g.posa('tp', torn([(0, 6.8), (4.3, 6.8), (4.2, 7.3), (0, 7.3)], o), '#d8c8a8', w=0.8, res=0.12, pell=taques('#dccdae', '#a89072', 1.4, 0.16, 3, 0.2))
    for y in (0.5, 6.6): g.posa(g.nom('ta'), aro(o + A(0, y, 0), 4.2, 4.95, 0.5), FUS, w=0.7, res=0.11, pell=fusta_(FUS, FUS2, 4, (1, 0, 0)))
    P = [o + A(4.75 * np.sin(t), 1.0 + (5.2 if k % 2 else 0), 4.75 * np.cos(t)) for k, t in enumerate(np.linspace(-1.5, 1.5, 11))]; g.posa('tc', tubm(np.array(P), 0.16, 5), '#e2d6ba', w=0.35, res=0.08)
    for q in (-1, 1): c = o + A(1.4 * q, 7.8, 0.6); g.posa(g.nom('tb'), U(con(c, c + A(4.6 * q, 0.6, 3.0), 0.26, 0.2), esfera(c, 0.52), k=0.1), '#c9a87a', w=0.55, res=0.08)
    for x, z, an in ((-12.4, 5.6, 20), (-9.2, 7.6, -14)): g.posa(g.nom('pa'), placa([(-1.5, -2.0), (1.5, -2.0), (1.5, 2.0), (-1.5, 2.0)], 0.1, (x, H + 1.35, z), rot((0, 1, 0), an) @ PLA, r=0.04), '#d9cfb8', w=0.5, res=0.1); [g.raya([A(x, H + 1.5, z) + rot((0, 1, 0), an) @ A(u, 0, y) for u in (-1.0, 1.0)], 0.16, marge=0.6) for y in (-1.1, -0.3, 0.5, 1.2)]
    # l'escaleta
    for i in range(3): post_(g, (25.0, 1.5 + 2.9 * i, Z + 6.4 - 2.2 * i), A(4.4, 0.55, 1.5), rot((0, 1, 0), 0), 30 + i, w=0.75)
    herba(g, ((-37, 6.0, 4, 4.4), (38, 2.0, 4, 4.0))); palla(g, ((-26, 17), (12, 18.6)), 6); return g

def font():
    """La font de la plaça. El càntir encara és sota el broc, ple a vessar."""
    g = cosa(66, 62, gir=-12, alt=74); w8 = lambda a, r, y: 1 / np.cos(((a + np.pi / 8) % (np.pi / 4)) - np.pi / 8) * 0.95; ter(g, (0, 0, 1.4), (19, 0.8, 13), 5)
    pica = treu(torn([(0, 0), (14.6, 0), (14.4, 7.4), (15.4, 8.0), (15.2, 9.6), (0, 9.6)], ang=w8), torn([(0, 2.6), (12.6, 2.6), (12.8, 11), (0, 11)], ang=w8)); g.posa('pi', cares(rugos(pica, 0.09, 1.3, 3), 2.0, 0.08, 4, bloc=True), PED, w=1.15, res=0.18, rev='#23262e', pell=pedra(PED3, PED2, MOL, 0.92, 4, m2=MOL2))
    g.posa('ai', torn([(0, 7.0), (12.6, 7.0), (12.6, 7.5), (0, 7.5)], ang=w8), '#3d6f86', w=0, res=0.18, emet=0.3, pla=0.85, brill=0.7, ombra=0, pell=lambda V, N: hexa('#1c3a4c') + (hexa('#5f9fb2') - hexa('#1c3a4c')) * st(0.2, 0.8, np.sin(np.hypot(V[:, 0] - 2.0, V[:, 2] - 6.4) * 1.5))[:, None] * 0.8)
    q = lambda *v: A(*v); g.posa('pl', cares(rugos(torn([(0, 0), (5.6, 0), (5.6, 12.0), (4.6, 13.2), (4.3, 27.0), (5.4, 28.6), (5.4, 31.0), (0, 31.0)], q(0, 0, -2.4), ang=lambda a, r, y: 1 / np.cos(((a + np.pi / 4) % (np.pi / 2)) - np.pi / 4) * 0.84), 0.09, 1.3, 5), 1.9, 0.08, 6, bloc=True), PED, w=1.1, res=0.16, pell=pedra(PED3, PED2, MOL, 0.95, 7, m2=MOL2))
    g.posa('bo', rugos(U(ovoide((0, 34.4, -2.4), (3.5, 3.6, 3.5)), torn([(0, 0), (2.6, 0), (1.8, 1.6), (0, 1.6)], q(0, 30.8, -2.4)), con((0, 37.6, -2.4), (0.2, 40.4, -2.4), 0.9, 0.2), k=0.4), 0.06, 1.1, 3), PED3, w=1.0, res=0.14, pell=pedra(PED3, PED, MOL, 1.0, 8, m2=MOL2))
    # la cara d'on raja l'aigua
    c = q(0, 21.4, 2.0); _, qk = crani(g, 'k', c, rot((1, 0, 0), 4), 0.62, PED3, w=0.8, ull=None, barra=False); br = qk(0, -3.6, 3.2); g.posa('br', con(br, br + A(0, -0.4, 3.4), 0.62, 0.55), '#8a6a44', w=0.7, brill=0.5, res=0.09)
    P = corba([br + A(0, -0.4, 3.4), br + A(0.1, -1.4, 5.0), br + A(0.1, -5.0, 5.8), A(0.3, 11.0, 9.3)], pas=8); g.posa('rj', tubm(P, np.linspace(0.42, 0.62, len(P)), 7), '#a9dcec', w=0.4, emet=0.35, brill=0.8, res=0.09)
    gerra_(g, (0.3, 1.2, 9.6), 0.62, np.eye(3), 5, ('#b87850', '#70443a')); g.posa('ve', tubm(corba([A(2.2, 11.0, 11.0), A(3.0, 9.4, 11.8), A(3.1, 7.6, 12.0)], pas=6), 0.32, 6), '#a9dcec', w=0.3, emet=0.35, brill=0.8, res=0.08)
    g.glow(A(0, 9, 8), 13, '#7fd8ff', 0.22); f = cordill(g, (2.0, 30.0, 0.4), (25.0, 21.0, 3.0), 3.4, 20); penons(g, f, 5, 0.95, 0.06, 0.98, 2); tros(g, (25.0, 0, 3.0), (25.4, 22.6, 3.0), 0.8, 4, 0.65, w=0.8, c=FUS, c2=FUS2)
    heura(g, 'h', [(-13.6, 0.6, 6.0), (-14.6, 5.4, 5.0), (-12.4, 9.8, 4.6), (-8.2, 9.6, 8.0)], 8, 0.95, s=5); herba(g, ((-17.4, 3.0, 5, 5.0), (15.6, 8.0, 4, 3.8))); return g

def taula():
    """La taula llarga del sopar de carrer: parada, encesa i a mig menjar. Un got ha caigut i ningú no l'ha recollit."""
    g = cosa(88, 58, gir=-7, alt=68); R = np.random.default_rng(9); X, Z, H = 29.0, 6.0, 11.4; ter(g, (0, 0, 2.0), (32, 0.7, 11), 6)
    for x in (-X + 5, X - 5):
        for z in (-3.6, 3.6): tros(g, (x + z * 0.5, 0, z), (x - z * 0.4, H - 0.4, -z * 0.8), 0.85, int(x + 40 + z), w=0.85, c=FUS, c2=FUS2)
    post_(g, (0, H - 0.5, 0), A(X, 0.6, Z), np.eye(3), 4)
    # les estovalles, que pengen a plecs, i la taca de vi
    vi = hexa('#8a2433'); f0 = taques(LLI, LLI2, 3.4, 0.10, 5, 0.3)
    def pell(V, N): c = f0(V, N); d = np.hypot(V[:, 0] - 7.4, (V[:, 2] - 4.0) * 1.1 + (H - V[:, 1]) * 0.5) + 0.9 * soroll3(V * 0.5, 3); c = c + (vi - c) * (0.85 * st(3.6, 2.6, d))[:, None]; b = np.abs(((H - V[:, 1]) - 4.6)); return c + (hexa(VER) - c) * (0.8 * st(0.55, 0.3, b) * (V[:, 1] < H - 1))[:, None]
    P = lambda u: A(-X + 0.6 + 2 * (X - 0.6) * u, 0, 0); ona = lambda u: 0.5 + 0.55 * np.sin(u * 52) + 0.3 * np.sin(u * 31 + 1)
    def f(u, v):
        l = v * 19.0; p = P(u)
        if l < 2 * Z: return p + A(0, H + 0.22, -Z + l)
        d = l - 2 * Z; return p + A(0, H + 0.22 - d * (0.98 + 0.08 * np.sin(u * 9)), Z + 0.35 + (0.25 + 0.10 * d) * ona(u))
    tela(g, f, LLI, LLI2, rev='#5b5058', nu=90, nv=26, pell=pell, gira=True, w=0.95)
    # el sopar
    y = H + 0.4
    for i, (x, z) in enumerate(((-23.6, 2.6), (-14.0, 3.2), (-4.0, 2.8), (14.6, 3.2), (23.8, 2.4), (-19.0, -3.0), (3.0, -3.2), (19.0, -3.0))): plat(g, (x, y, z), 1.0, ple=('#a86a3c', None, '#7f9a56', '#b84a3a', None, '#a86a3c', None, '#7f9a56')[i])
    def got(p, T=np.eye(3), k=1.0): g.posa(g.nom('v_'), treu(torn([(0, 0), (0.8 * k, 0), (1.0 * k, 2.3 * k), (0, 2.3 * k)], p, T), torn([(0, 0.4 * k), (0.62 * k, 0.4 * k), (0.8 * k, 3 * k), (0, 3 * k)], p, T)), '#8fa8a6', w=0.55, brill=0.7, res=0.08, rev='#6a2430')
    for x, z in ((-20.4, 0.6), (-10.6, 1.0), (17.6, 0.8), (-1.0, -1.2)): got(A(x, y, z))
    got(A(6.0, y + 0.9, 3.0), rot((0, 1, 0), 24) @ rot((0, 0, 1), 90))
    g.posa('pa', cares(rugos(ovoide((-7.4, y + 1.3, -1.6), (3.4, 1.7, 2.0), rot((0, 1, 0), 16)), 0.12, 1.0, 3), 1.0, 0.12, 4), '#b9793e', w=0.9, res=0.12, pell=taques('#c98a4a', '#8a5228', 1.0, 0.2, 4, 0.2)); [g.raya([A(-9.2 + 1.6 * i, y + 2.9 - 0.2 * abs(i - 1), -2.4), A(-8.4 + 1.6 * i, y + 2.8, -0.4)], 0.3, marge=0.8) for i in range(3)]
    w_ = gerra_(g, (11.0, y, -1.4), 0.52, rot((0, 1, 0), 30), 7, ('#a86a48', '#6b3c33')); g.posa('fr', boci(A(1.4, y + 1.2, 0.6), 1.5, 5), '#c0572f', w=0.7, res=0.1); g.posa('fr2', boci(A(3.4, y + 1.0, -0.4), 1.25, 8), '#c98a34', w=0.7, res=0.1)
    for i, (x, z, h) in enumerate(((-13.0, -1.0, 4.4), (15.2, -0.8, 3.2))): espelma(g, (x, y, z), h, 0.8, ('#ff8a2a', '#ffcf6a', '#fff6d6')); g.fanal((x, y + h + 2, z + 4), '#ffb35a', 0.9, 11); g.glow(A(x, y + h + 1.4, z), 8.5, '#ffb35a', 0.5)
    herba(g, ((-33, 1.0, 4, 3.8), (32.6, 3.0, 5, 4.4))); palla(g, ((-16, 11.6),), 6); return g

def banc():
    """Un banc i una cadira tombada: algú es va aixecar de cop. El barret és on seia."""
    g = cosa(46, 38); ter(g, (0, 0, 2), (15, 0.7, 8), 4); T = rot((0, 1, 0), 9); w_ = lambda *v: A(-3.4, 0, -1.2) + T @ A(*v)
    for x in (-7.6, 7.6): post_(g, w_(x, 3.4, 0), A(0.75, 3.4, 3.0), T, int(x + 20))
    post_(g, w_(0, 7.4, -1.7), A(11.4, 0.75, 1.55), T, 4); post_(g, w_(0.5, 7.3, 1.7), A(11.0, 0.75, 1.55), T @ rot((0, 0, 1), 1.2), 6)
    c = w_(-4.6, 8.4, 0.2); B = T @ rot((0, 0, 1), 5) @ rot((1, 0, 0), 8); g.posa('ba', rugos(U(torn([(0, 0), (4.4, 0.1), (4.6, 0.5), (2.6, 0.9), (0, 0.9)], c, B), torn([(0, 0.5), (2.6, 0.5), (2.3, 3.0), (1.3, 3.6), (0, 3.3)], c, B), k=0.35), 0.05, 0.9, 3), '#7a5a3e', w=0.9, res=0.12, pell=taques('#86654a', '#503a2c', 1.2, 0.16, 4, 0.18)); g.posa('bc', torn([(0, 0.7), (2.72, 0.7), (2.6, 1.6), (0, 1.6)], c, B), VER, w=0.6, res=0.1)
    cadira(g, (13.0, 3.3, 7.0), rot((0, 1, 0), 40) @ rot((0, 0, 1), -86), 5, 0.9); herba(g, ((-16.6, 1.0, 4, 4.0),)); palla(g, ((2, 9.6),), 5); return g

def pal():
    """Un pal de festa: la cinta que s'hi enfila, el travesser i dos fanalets encesos."""
    g = cosa(56, 76, gir=-12, alt=86); h = 56.0; ter(g, (0, 0, 0.8), (7.6, 1.4, 5.6), 3); a, b = A(0, 0, 0), A(1.4, h, -0.6); post(g, a, b, 1.35, 3, 0.95); d = b - a; X = base(d, (0, 0, 1))
    g.posa('ci', tubm(np.array([a + d * (0.05 + 0.80 * t) + X @ A(1.5 * np.sin(t * 30), 0, 1.5 * np.cos(t * 30)) for t in np.linspace(0, 1, 240)]), 0.42, 5), VER, w=0.5, res=0.1); c = a + d * 0.9
    l, r = c + A(-13.4, -0.8, 0.8), c + A(13.0, 1.4, 0.8); tros(g, l, r, 0.72, 7, 0.6, w=0.8, c=FUS, c2=FUS2); g.posa('nu', torn([(0, -1.5), (2.0, -1.5), (2.0, 1.5), (0, 1.5)], c, X), '#a88f62', w=0.7, res=0.12, pell=taques('#b39a6c', '#7a6240', 0.7, 0.2, 3, 0.2, (0.4, 3, 0.4)))
    for p, k, col, s in ((l + A(1.4, 0, 0), 1.12, '#ff9a4a', 1), (r + A(-1.2, 0, 0), 0.98, '#ff6f5a', 2)): cap_ = p + A(0.2, -9.0 * k - (1.8 if s == 2 else 0), 1.0); t = fanalet(g, cap_, k, col, s=s, inc=(-5, 4)[s - 1]); g.posa(g.nom('fi'), tubm(np.array([p, t]), 0.16, 5), '#8d7a58', w=0.35, res=0.08)
    for q in (-1, 1): f = cordill(g, c + A(0, 3.0, 0.6), c + A(12.4 * q, (-0.8, 1.4)[q > 0] + 0.8, 1.0), 1.5, 12); 
    g.posa('bo', cares(ovoide(b + A(0, 1.4, 0), (1.9, 2.1, 1.9)), 0.9, 0.2, 3), MOS, w=0.8, res=0.11, brill=0.4, pell=taques(MOS, MOS2, 1.0, 0.2, 4)); fulla(g, 'v1', [c + A(0, -2.2, 1.6), c + A(2.4, -7.0, 3.0), c + A(1.6, -13.0, 2.4), c + A(4.2, -18.0, 3.2)], 1.3, VER, (1, 0.1, 0.4), rev=VER2, nervi=0, w=0.6, forma=((0, 0.6), (0.5, 1), (0.9, 1), (1, 0.5)), ona=0.2); fulla(g, 'v2', [c + A(0, -2.2, 1.6), c + A(-2.0, -6.0, 2.8), c + A(-3.4, -11.0, 2.2)], 1.2, MOS, (1, -0.1, 0.4), rev=MOS2, nervi=0, w=0.6, forma=((0, 0.6), (0.5, 1), (0.9, 1), (1, 0.5)), ona=0.2)
    pedres(g, ((-4.6, 3.4, 2.0), (4.2, 3.8, 1.8), (0.4, 5.6, 1.6), (5.4, -1.0, 1.5))); herba(g, ((-7.0, 0.6, 4, 4.0),)); return g

# ---------- El carrer ----------

def casa():
    """La façana d'una casa que ja no hi és: només queda la paret, la porta tancada i un llum a la finestra."""
    g = cosa(104, 108, gir=-9, alt=122); R = np.random.default_rng(6); T = rot((0, 0, 1), 0.6); O = A(0, 0, -2); q = lambda x, y, z=0.0: O + T @ A(x, y, z); ter(g, (0, 0, 5), (42, 1.2, 13), 4)
    P = [(-31.6, 0), (32.4, 0), (31.4, 24), (30.6, 35), (30.0, 40), (28.8, 41.6), (28.0, 52), (27.0, 60), (25.6, 74), (-1.0, 85), (-26.2, 73.6), (-27.4, 60), (-28.6, 57.6), (-29.0, 45), (-30.6, 38)]
    por = [(-6.2, -1), (6.2, -1), (6.2, 17), (4.6, 20.6), (0, 22.4), (-4.6, 20.6), (-6.2, 17)]; D = lambda x, y, F: [(a + x, b + y) for a, b in F]; fin = [(-5.2, 0), (5.2, 0), (5.2, 15.4), (-5.2, 15.4)]; fin2 = [(-3.6, 0), (3.6, 0), (3.6, 8.4), (-3.6, 8.4)]
    f = placa(P, 4.0, O, T, r=0.7); f = treu(f, placa(D(-11.0, 0, por), 6, O, T, r=0.3), placa(D(11.4, 38, fin), 6, O, T, r=0.3), placa(D(-12.4, 44, fin2), 6, O, T, r=0.3), k=0.1); f0 = pedra(PED, PED2, MOL, 0.94, 5, m2=MOL2)
    def pell(V, N):   # la calç cau a trossos i s'hi veu la pedra
        c = f0(V, N); n = 0.7 * soroll3(V * 0.075, 5) + 0.45 * soroll3(V * 0.24, 8) + 0.3 * st(16, 60, V[:, 1]) - 0.25 * st(9, 0, V[:, 1]); t = st(0.10, 0.16, n)[:, None]; k = hexa(CAL) * (0.88 + 0.22 * soroll3(V * 0.12, 9) + 0.10 * soroll3(V * 0.6, 4))[:, None]; k = k * (1 - 0.35 * st(26, 0, V[:, 1]))[:, None]; return c + (k - c) * t
    g.posa('pa', cares(rugos(f, 0.16, 2.0, 3), 2.8, 0.10, 6, bloc=True), PED, w=1.35, res=0.24, pell=pell)
    # pedres vistes, a clapes
    for x0, y0, n in ((-26, 6, 2), (8, 13, 3), (-20, 32, 3), (19, 32, 2), (2, 63, 3), (-19, 62, 2), (13, 25, 2)):
        for i in range(n): x = x0 + 6.0 * i + R.uniform(-1, 1); y = y0 + R.uniform(-1.4, 1.4); a, b = R.uniform(2.2, 3.4), R.uniform(1.3, 2.0); g.raya([q(x + a * np.cos(t) * (1 - 0.18 * np.cos(4 * t)), y + b * np.sin(t) * (1 - 0.18 * np.cos(4 * t)), 4.1) for t in np.linspace(0.3, 6.0, 18)], 0.32, marge=0.9)
    # la porta, tancada, amb el picaporta gastat i una corona de festa
    for i in range(5): x = -11.0 - 4.9 + 2.45 * i; g.posa(g.nom('w_'), cares(rugos(placa([(-1.16, 0), (1.16, 0), (1.16, 20.6 - 0.9 * abs(i - 2) ** 1.6), (-1.16, 20.6 - 0.9 * abs(i - 2) ** 1.6)], 0.7, q(x, 0, 0.6), T, r=0.1), 0.05, 1.0, i), 1.6, 0.05, i, bloc=True), '#7b4a3c', w=0.75, res=0.15, pell=fusta_('#8a5444', '#4a2b2a', i + 3))
    for y in (4.6, 14.6): g.posa(g.nom('w_'), caixa(q(-11.0, y, 1.5), (5.6, 0.62, 0.25), 0.1, T), FER, w=0.65, res=0.13, brill=0.4, pell=taques(FER, ROV, 1.4, 0.2, 4, 0.14)); [reblo(g, g.nom('w_'), q(-11.0 + x, y, 1.75), (0, 0, 1), '#8a8692', 0.4) for x in (-4.6, -1.6, 1.6, 4.6)]
    g.posa('pc', anella(q(-7.6, 9.4, 1.9), 1.15, 0.3, (0, 0.15, 1)), '#b98a44', w=0.6, res=0.09, brill=0.6)
    for k in range(18): a = k * 0.349; fulla(g, g.nom('co'), [q(-11.0 + 2.9 * np.cos(a), 16.6 + 2.9 * np.sin(a), 1.7), q(-11.0 + 3.6 * np.cos(a + 0.4), 16.6 + 3.6 * np.sin(a + 0.4), 2.6), q(-11.0 + 3.6 * np.cos(a + 0.8), 16.6 + 3.6 * np.sin(a + 0.8), 2.0)], 0.62, ('#6d8048', '#566a3a', '#84934f')[k % 3], (np.cos(a), np.sin(a), 0.4), nervi=0, w=0.45)
    g.posa('ct', cares(ovoide(q(-11.0, 13.5, 2.6), (1.2, 0.9, 0.7), T), 0.6, 0.3, 3), VER, w=0.6, res=0.09)
    mar = [(-7.6, 0), (-7.6, 17.4), (-5.6, 21.8), (0, 24.0), (5.6, 21.8), (7.6, 17.4), (7.6, 0)]   # la llinda, a dovelles
    for i in range(6):
        (x0, y0), (x1, y1) = mar[i], mar[i + 1]; n = 3 if i in (0, 5) else 1
        for j in range(n): t = (j + 0.5) / n; u, v = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t; l = np.hypot(x1 - x0, y1 - y0) / n / 2; an = np.degrees(np.arctan2(y1 - y0, x1 - x0)); g.posa(g.nom('dv'), cares(rugos(caixa(q(-11.0 + u, v, 4.0), (l - 0.12, 1.5, 0.9), 0.25, T @ rot((0, 0, 1), an)), 0.08, 1.0, i + j), 1.2, 0.1, i, bloc=True), PED3, w=0.8, res=0.14, pell=pedra(PED3, PED, s=5 + i))
    g.posa('gr', cares(rugos(caixa(q(-11.0, 0.7, 5.6), (8.4, 0.9, 2.6), 0.3, T), 0.08, 1.2, 3), 1.6, 0.1, 4, bloc=True), PED3, w=0.95, res=0.15, pell=pedra(PED3, PED, MOL, 1.0, 9, m2=MOL2))
    # la finestra encesa, amb els porticons i un test
    c = q(11.4, 45.8, -0.6); g.posa('vi', caixa(c, (5.4, 7.9, 0.4), 0.05, T), '#ffb84e', w=0, res=0.2, emet=1, ombra=0, pell=lambda V, N: hexa('#ff9a3a') + (hexa('#fff0b8') - hexa('#ff9a3a')) * st(9.5, 1.0, np.hypot(V[:, 0] - c[0] - 1.0, V[:, 1] - c[1] + 2.5))[:, None])
    for u in ((0, 7.9, 0.35, 7.7), ): g.posa(g.nom('vf'), caixa(q(11.4, 45.8, 0.4), (0.4, 7.7, 0.4), 0.1, T), '#4a2f2a', w=0.6, res=0.12); g.posa(g.nom('vf'), caixa(q(11.4, 47.4, 0.4), (5.2, 0.4, 0.4), 0.1, T), '#4a2f2a', w=0.6, res=0.12)
    for s_, an in ((-1, 22), (1, -38)):
        B = T @ rot((0, 1, 0), an); o = q(11.4 + 5.8 * s_, 38.2, 4.4)
        for i in range(3): post_(g, o + B @ A((0.95 + 1.85 * i) * s_, 7.7, 0.4), A(0.86, 7.6, 0.35), B, 20 + i + s_, ('#5b7a72', '#33504e'), w=0.65)
        for y in (3.0, 12.4): post_(g, o + B @ A(2.8 * s_, y, 0.95), A(2.7, 0.6, 0.25), B, 27 + s_, ('#5b7a72', '#33504e'), w=0.6)
    g.posa('am', cares(rugos(caixa(q(11.4, 37.2, 4.6), (7.6, 0.9, 1.7), 0.25, T), 0.07, 1.0, 4), 1.4, 0.1, 5, bloc=True), PED3, w=0.85, res=0.13, pell=pedra(PED3, PED, s=8)); te = q(8.0, 38.1, 5.0); g.posa('te', torn([(0, 0), (1.3, 0), (1.9, 2.8), (0, 2.8)], te), '#a8583c', w=0.7, res=0.1); herba_ = [g.posa(g.nom('tf'), cares(ovoide(te + A(1.2 * np.sin(i * 2.1), 3.6 + 0.7 * (i % 3), 0.8 * np.cos(i * 2.1)), (0.9, 0.8, 0.8)), 0.6, 0.4, i), ('#6d8048', VER, '#84934f')[i % 3], w=0.5, res=0.09) for i in range(7)]
    g.fanal(q(11.4, 44, 12), '#ffc96a', 1.1, 22); g.glow(q(11.4, 45, 4), 20, '#ffc96a', 0.42)
    c2 = q(-12.4, 48.2, -0.6); g.posa('v2', caixa(c2, (3.8, 4.4, 0.4), 0.05, T), '#17131c', w=0, res=0.2, ombra=0); [post_(g, q(-12.4 + 0.4 * i, 47.0 + 3.6 * i, 4.4), A(5.4, 0.9, 0.35), T @ rot((0, 0, 1), (8, -14)[i]), 40 + i, w=0.7) for i in range(2)]
    # el que queda del teulat: les bigues i unes quantes teules
    for x in (-21.0, -10.4, 0.2, 11.0, 20.0): y = 85 - abs(x + 1.0) * 0.50 - 4.4; tros(g, q(x, y, -4), q(x + 0.6, y - 1.4, 9.4), 1.05, int(x + 30), w=0.85, c=SEC, c2=SEC2)
    for s_, n0 in ((-1, 6), (1, 4)):
        d = A(23.0 * s_, -11.6, 0); d = d / np.linalg.norm(d); e = q(-1.0, 86.0, 0)
        for fi in range(3):
            for j in range(n0 + 3 - fi):
                if R.random() < 0.14 + 0.08 * fi: continue
                p = e + d * (1.6 + 3.1 * j + R.uniform(-0.3, 0.3)) + A(0, 0.6 - 0.25 * fi + 0.35 * (2 - fi), -2.4 + 3.6 * fi); Bt = base(A(R.uniform(-0.05, 0.05), -0.30, 1), d); g.posa(g.nom('tl'), treu(torn([(0, -2.4), (1.75, -2.4), (1.45, 2.2), (0, 2.2)], p, Bt), torn([(0, -3), (1.25, -3), (1.0, 3), (0, 3)], p, Bt), pla(p - A(0, 0.35, 0), (0, 1, 0)) if False else esfera(p + A(0, -30, 0), 0.1)), TEU, w=0.65, res=0.13, rev='#3a1f1f', pell=taques(('#b2644a', '#a05238', '#8a4a3c')[(fi + j) % 3], TEU2, 1.6, 0.18, j + fi, 0.2))
    f_ = cordill(g, q(-24.6, 58, 4.6), q(23.6, 60, 4.6), 9.0, 34); penons(g, f_, 10, 1.15, 0.05, 0.96, 3, falta=(4,))
    for i, (x, z, r) in enumerate(((30, 9, 3.2), (36, 5, 2.4), (25, 12, 2.0), (-33, 8, 2.8), (-38, 4, 2.0), (39, 10, 1.6))): g.posa(g.nom('ru'), roc((x, r * 0.6, z), (r * 1.2, r * 0.85, r), 9 + i, 0.4), PED, w=0.9, res=0.15, pell=pedra(s=3 + i))
    heura(g, 'h', [q(32, 1, 4.6), q(30, 9, 4.8), q(32, 17, 4.8), q(28.6, 25, 4.8), q(30, 32, 4.8), q(25, 38, 4.8)], 16, 1.3, s=5); herba(g, ((-26, 7.6, 5, 5.2), (4.6, 8.4, 5, 4.4), (20, 9.0, 5, 5.0))); return g

def porta():
    """Una porta dreta, amb el seu marc i sense casa. És entreoberta, i a l'altra banda hi ha el mateix carrer."""
    g = cosa(58, 60, gir=-14, alt=70); T = rot((0, 1, 0), 4) @ rot((0, 0, 1), -1.4); O = A(0, 0, -1); q = lambda x, y, z=0.0: O + T @ A(x, y, z); ter(g, (0, 0, 2.4), (17, 1.0, 9), 4)
    for s_ in (-1, 1):
        for j, h in enumerate((9.0, 8.0, 9.4, 7.0)): y = (0, 9.0, 17.0, 26.4)[j]; g.posa(g.nom('mu'), cares(rugos(caixa(q(8.9 * s_ + 0.3 * (-1) ** j, y + h / 2, 0), (2.7 + 0.5 * (j % 2), h / 2 - 0.12, 2.9), 0.4, T @ rot((0, 0, 1), 0.8 * (-1) ** j)), 0.10, 1.3, j), 1.7, 0.14, j + 3, bloc=True), PED, w=1.0, res=0.16, pell=pedra(PED3, PED2, MOL, 0.94, 4 + j, m2=MOL2))
    g.posa('ll', cares(rugos(caixa(q(0.4, 36.2, 0), (13.4, 2.8, 3.4), 0.4, T @ rot((0, 0, 1), 1.6)), 0.10, 1.3, 7), 1.8, 0.14, 8, bloc=True), PED3, w=1.1, res=0.16, pell=pedra(PED3, PED2, MOL, 0.9, 9, m2=MOL2)); g.raya([q(-3.0 + 3.0 * np.cos(t), 36.2 + 1.5 * np.sin(t), 3.5) for t in np.linspace(0, 6.2, 22)], 0.3, marge=1.0); g.raya([q(-1.6, 35.0, 3.5), q(-1.2, 37.4, 3.5)], 0.26, marge=1); [g.raya([q(3.0 + 2.2 * i, 35.2, 3.5), q(3.4 + 2.2 * i, 37.4, 3.5)], 0.3, marge=1) for i in range(3)]
    g.posa('gr', cares(rugos(caixa(q(0, 0.6, 2.6), (12.4, 0.8, 3.6), 0.3, T), 0.08, 1.2, 3), 1.6, 0.1, 4, bloc=True), PED, w=0.95, res=0.15, pell=pedra(s=5))
    B = T @ rot((0, 1, 0), 34); o = q(-6.0, 1.4, 0.4)   # el batent, obert cap a enfora
    for i in range(5): post_(g, o + B @ A(1.25 + 2.35 * i, 15.8, 0), A(1.12, 15.6 - 0.3 * (i % 2), 0.55), B, 6 + i, ('#6f8f86', '#3b5a58'), w=0.75)
    for y in (5.6, 25.6): post_(g, o + B @ A(5.9, y, 0.85), A(5.6, 1.1, 0.35), B, int(y), ('#6f8f86', '#3b5a58'), w=0.7); [reblo(g, g.nom('r_'), o + B @ A(x, y, 1.25), B[:, 2], '#a8a4ae', 0.42) for x in (1.4, 5.9, 10.4)]
    a, b = o + B @ A(1.0, 6.6, 0.85), o + B @ A(10.8, 24.6, 0.85); d = (b - a) / np.linalg.norm(b - a); post_(g, (a + b) / 2, A(0.95, np.linalg.norm(b - a) / 2, 0.3), base(d, B[:, 2]), 31, ('#6f8f86', '#3b5a58'), w=0.7); g.posa('pc', anella(o + B @ A(9.6, 14.6, 1.6), 1.3, 0.34, B @ A(0, 0.2, 1)), '#b98a44', w=0.6, res=0.09, brill=0.6)
    g.posa('ca', U(con(o + B @ A(10.8, 11.4, 0.9), o + B @ A(10.8, 11.4, 2.2), 0.3, 0.3), con(o + B @ A(10.8, 11.4, 2.2), o + B @ A(10.8, 9.4, 2.4), 0.3, 0.42), k=0.1), '#d2b06a', w=0.5, res=0.07, brill=0.6)   # la clau, encara al pany
    f_ = cordill(g, q(-10.6, 33.6, 3.2), q(11.0, 34.0, 3.6), 3.0, 16); penons(g, f_, 5, 0.86, 0.06, 0.95, 2); herba(g, ((-13.6, 2.2, 5, 5.0), (13.4, 1.4, 5, 5.4))); pedres(g, ((14.8, 5.4, 1.8), (-12.6, 6.0, 1.4))); return g

# ---------- L'hort ----------

def carbassota(g, o, R_, k, s, n=11):
    """Una carbassa a grills."""
    o = A(*o); g.posa(g.nom('b_'), rugos(torn([(0, 0.6 * k), (4.0 * k, 0), (9.0 * k, 1.8 * k), (11.6 * k, 6.4 * k), (11.0 * k, 11.4 * k), (7.4 * k, 15.0 * k), (3.0 * k, 15.4 * k), (0, 13.8 * k)], o, R_, ang=lambda a, r, y: 1 - 0.085 * (1 - np.abs(np.cos(a * n / 2))) ** 1.6), 0.07, 1.5, s), '#c8702c', w=1.2, res=0.18, brill=0.25, pell=lambda V, N: (lambda a, y, z: (hexa('#d9822f') * (1 - 0.42 * (1 - np.abs(np.cos(a * n / 2))) ** 2.2)[:, None]) * (1 - 0.30 * st(5 * k, 0, y))[:, None] * (0.94 + 0.12 * z)[:, None])(np.arctan2((V - o) @ R_[:, 0], (V - o) @ R_[:, 2]), (V - o) @ R_[:, 1], soroll3(V * 0.35, s)))
    return lambda *v: o + R_ @ (A(*v) * k)

def carbassa():
    """La carbassa més grossa de la vila. Algú n'estava fent la cara i s'ha deixat el ganivet a mitja boca."""
    g = cosa(60, 48, gir=-12); T = rot((0, 0, 1), -5) @ rot((1, 0, 0), 4); ter(g, (0, 0, 2.4), (17, 1.1, 11), 3); q = carbassota(g, (0, 0.2, 0), T, 1.22, 3)
    f = lambda a, y: q(11.2 * np.sin(a) * np.interp(y, [2, 6.4, 11.4], [0.86, 1.03, 0.98]), y, 11.2 * np.cos(a) * np.interp(y, [2, 6.4, 11.4], [0.86, 1.03, 0.98]))
    def forat(P, col, n): c = f(*n); N_ = c - q(0, n[1], 0); N_ /= np.linalg.norm(N_); B = base(A(0, 1, 0), N_); g.posa(g.nom('u_'), placa([(x * 1.2, y * 1.2) for x, y in P], 0.35, c - N_ * 0.25, B, r=0.08), col, w=0.75, res=0.1, emet=0.9 if col != '#4a2214' else 0, ombra=0)
    forat([(-1.9, -0.6), (0.2, -1.4), (1.9, 1.2), (-0.6, 1.4)], '#ffc24a', (0.36, 9.8)); g.glow(f(0.36, 9.8) + A(0, 0, 2), 6.5, '#ff9a3a', 0.45); g.fanal(f(0.3, 8) + A(0, 0, 5), '#ff9a3a', 0.6, 9)
    g.raya([f(-0.38 + 0.17 * np.cos(t), 9.8 + 1.3 * np.sin(t)) + A(0, 0, 0.2) for t in np.linspace(0, 6.1, 18)], 0.42, marge=1.5)   # l'altre ull, només marcat
    L = [(-0.62, 6.6), (-0.42, 5.0), (-0.26, 6.0), (-0.08, 4.6), (0.10, 5.6)]; [forat([(-1.25, -0.2), (-0.1, -0.95), (1.25, 0.1), (0.1, 0.75)], '#ffc24a', ((L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2)) for i in range(4)]; g.raya([f(a, y) + A(0, 0, 0.25) for a, y in ((0.10, 5.6), (0.3, 4.7), (0.5, 5.8), (0.68, 6.8))], 0.42, marge=1.5)
    p = f(0.12, 5.4); d = A(0.45, 0.30, 1); d /= np.linalg.norm(d); g.posa('gv', placa([(-0.7, 0), (0.55, 0), (0.6, 4.4), (-0.7, 4.4)], 0.12, p - d * 0.6, base(d, (0, 1, 0)), r=0.03), '#a9a6b0', w=0.6, res=0.08, brill=0.6); g.posa('gm', con(p + d * 3.8, p + d * 8.2, 0.75, 0.62), '#6a4630', w=0.75, res=0.1, pell=fusta_('#7a5238', '#43291f', 3, d))
    t0 = q(0, 13.8, 0); g.posa('ti', tubm(corba([t0, t0 + A(0.6, 2.6, 0.2), t0 + A(3.0, 4.4, 1.2), t0 + A(5.2, 3.6, 2.6)], pas=8), np.linspace(1.7, 0.8, 25), 7), '#7a7a44', w=0.9, res=0.13, pell=taques('#868850', '#54552f', 1.0, 0.2, 3, 0.2))
    V = corba([t0 + A(1.0, 1.4, 1.0), q(-7.0, 13.0, 4.0), q(-12.4, 6.0, 5.0), q(-14.4, 0.6, 7.0), q(-19.0, 0.4, 9.0)], pas=9); g.posa('vi', tubm(V, 0.42, 6), '#66753c', w=0.55, res=0.11)
    for i, k in enumerate((9, 18, 27, 34)): p = V[k]; a = i * 2.2; fulla(g, g.nom('f_'), [p, p + A(2.0 * np.cos(a), 1.4, 1.6), p + A(4.6 * np.cos(a), 0.6, 3.0 + np.sin(a))], 2.8, ('#7c8c46', '#64753a')[i % 2], (0.3, 0.4, 1), w=0.6, forma=((0, 0.2), (0.3, 1.0), (0.6, 0.9), (1, 0.1)))
    for i, (x, z) in enumerate(((9.0, 13.4), (12.6, 11.6), (5.0, 14.6))): g.posa(g.nom('pe'), boci(A(x, 0.6, z), 1.1, i + 3), '#e8a04a', w=0.55, res=0.09)
    herba(g, ((15.6, 1.0, 5, 4.6),)); palla(g, ((-6, 14), (17, 7)), 6); return g

def canyes():
    """Tres canyes lligades per dalt i les mongetes que s'hi van assecar."""
    g = cosa(50, 58, gir=-14, alt=66); R = np.random.default_rng(5); ter(g, (0, 0, 1.0), (11.6, 1.2, 8.4), 4); c = A(0.4, 41.0, 0); dalt = []
    for i, (x, z) in enumerate(((-9.0, 3.6), (8.8, 4.0), (0.6, -7.0))): a = A(x, 0, z); d = c - a; b = a + d * (1.13 + 0.04 * i); P = np.array([a + (b - a) * t for t in np.linspace(0, 1, 20)]); g.posa(g.nom('c_'), tubm(P, 0.72, 8), '#b09a5e', w=0.8, res=0.12, pell=taques('#b8a468', '#7e6a3e', 1.4, 0.18, i, 0.2, (0.4, 3, 0.4))); [g.posa(g.nom('c_'), torn([(0, -0.3), (0.95, -0.3), (0.95, 0.3), (0, 0.3)], a + (b - a) * t, base(d, (0, 0, 1))), '#8a7446', w=0.5, res=0.1) for t in (0.16, 0.36, 0.56, 0.76)]; dalt.append((a, b))
    g.posa('ll', torn([(0, -1.2), (2.0, -1.2), (2.0, 1.2), (0, 1.2)], c), '#a88f62', w=0.7, res=0.12, pell=taques('#b39a6c', '#7a6240', 0.7, 0.2, 3, 0.2, (0.4, 3, 0.4)))
    for y in (13.0, 25.0): P = [a + (b - a) * (y / 46.0) for a, b in dalt]; g.posa(g.nom('t_'), tubm(np.array([P[0], P[1]]), 0.36, 6), '#a08a54', w=0.6, res=0.1)
    for i, (a, b) in enumerate(dalt[:2] * 1):
        d = b - a; X = base(d, (0, 0, 1)); Q = np.array([a + d * (0.02 + 0.82 * t) + X @ A(1.1 * np.sin(t * 15 + i), 0, 1.1 * np.cos(t * 15 + i)) for t in np.linspace(0, 1, 70)]); g.posa(g.nom('h_'), tubm(Q, 0.24, 5), '#6f7a44', w=0.4, res=0.09)
        for j in range(5, 66, 6):
            p = Q[j]; q = 1 if (j // 6) % 2 else -1; fulla(g, g.nom('f_'), [p, p + A(1.8 * q, 0.6, 1.4), p + A(3.6 * q, -1.4, 2.0)], 1.7, ('#8c8a48', '#a08a44', '#6f7f44')[j % 3], (0.2, 0.7, 1), w=0.5, forma=((0, 0.2), (0.35, 1), (0.7, 0.7), (1, 0.05)))
            if j % 12 == 5: g.posa(g.nom('m_'), tubm(corba([p, p + A(0.3 * q, -2.4, 1.0), p + A(0.8 * q, -5.4, 0.9)], pas=6), np.r_[np.linspace(0.2, 0.46, 9), np.linspace(0.46, 0.1, 10)][:len(corba([p, p, p], pas=6))] if False else 0.42, 6), '#b8a060', w=0.45, res=0.09)
    herba(g, ((-11.0, 1.4, 4, 3.8), (11.4, 0.4, 4, 4.0))); palla(g, ((4, 9),), 5); return g

def ninot():
    """Un espantaocells petit que no espanta ningú: un corb li fa el niu al barret."""
    g = cosa(58, 60, gir=-12, alt=68); ter(g, (0, 0, 1.0), (7.0, 1.4, 5.4), 3); a, b = A(0, 0, 0), A(0.8, 34, 0); post(g, a, b, 0.95, 3, 0.8); l, r = A(-14.6, 25.2, 0.4), A(14.4, 27.4, 0.4); post(g, l, r, 0.72, 5, 0.6)
    # la jaqueta, penjada del travesser
    col, col2 = '#6a5468', '#3c3044'
    def f(u, v): a_ = 2 * np.pi * u; r0 = 5.4 + 1.6 * v + 0.7 * np.sin(5 * a_) * v; return A(0.6 + r0 * np.sin(a_), 28.0 - 15.6 * v - 0.9 * np.sin(4 * a_ + 1) * v * v, 0.6 + r0 * 0.55 * np.cos(a_))
    tela(g, f, col, col2, rev='#1d1722', nu=40, nv=12, w=1.0, gira=True)
    for s_, e in ((-1, l), (1, r)):
        o = A(0.6 + 3.6 * s_, 26.6 + (0.5 if s_ > 0 else -0.4), 0.6); d = e - o; X = base(d, (0, 0, 1)); G = np.array([[o + d * t * 0.84 + X @ A((2.9 + 0.7 * np.sin(3 * a_) * t) * np.sin(a_), 0, (2.7 + 0.4 * t) * np.cos(a_)) + A(0, -1.5 * t * t, 0) for t in np.linspace(0, 1, 9)] for a_ in np.linspace(0, 2 * np.pi, 18)]); g.posa(g.nom('ma'), graella(G if s_ < 0 else G), col, rev='#1d1722', w=0.95, res=0.15, pell=taques(col, col2, 2.0, 0.16, 4 + s_, 0.2))
        for i in range(7): t = (i - 3) * 0.3; p = o + d * 0.84 + A(0, -1.5, 0); g.posa(g.nom('pl'), tubm(corba([p, p + d / np.linalg.norm(d) * 2.4 + A(0, np.sin(t) * 1.2, np.cos(t) * 0.6), p + d / np.linalg.norm(d) * 4.4 + A(0, np.sin(t) * 2.8 - 0.8, np.cos(t))], pas=5), 0.24, 5), PALL[i % 4], w=0.38, res=0.09)
    for i, x in enumerate((-4.6, -2.4, 0, 2.2, 4.4)): p = A(x + 0.6, 13.6 - 0.8 * (i % 2), 2.6); g.posa(g.nom('pl'), tubm(corba([p + A(0, 2, -0.6), p, p + A(0.6 * (i - 2) * 0.5, -3.4, 0.4)], pas=5), 0.26, 5), PALL[i % 4], w=0.38, res=0.09)
    g.posa('pe', placa([(-1.9, -1.9), (1.9, -1.7), (1.7, 1.8), (-1.8, 1.7)], 0.16, (3.6, 19.4, 4.4), rot((0, 1, 0), 24) @ rot((0, 0, 1), 12), r=0.05), MOS2, w=0.6, res=0.1); [g.posa(g.nom('bt'), ovoide((0.5, y, 4.6), (0.6, 0.6, 0.3)), '#c9b28a', w=0.45, res=0.07) for y in (24.4, 21.0)]
    c = A(0.8, 34.6, 0.8); T = rot((0, 0, 1), -10) @ rot((1, 0, 0), 14); q = lambda *v: c + T @ A(*v); g.posa('ca', rugos(U(ovoide(c, (4.7, 4.9, 4.3), T), torn([(0, -6.8), (3.0, -6.8), (1.7, -4.6), (0, -4)], c, T), k=0.7), 0.12, 1.4, 3), '#c0a77e', w=1.05, res=0.14, pell=taques('#c8b088', '#8a7050', 1.8, 0.16, 4, 0.24)); corda(g, 'cc', np.array([q(2.0 * np.sin(t), -4.7, 2.0 * np.cos(t)) for t in np.linspace(0, 6.6, 26)]), 0.4, '#8a6b3e', w=0.45)
    for s_ in (-1, 1): p = toca(ovoide(c, (4.7, 4.9, 4.3), T), q(1.75 * s_, 0.5, 12), -T[:, 2])[0]; [g.raya([p + T @ A(x0, y0, 0.1), p + T @ A(-x0, -y0, 0.1)], 0.55, marge=1.0) for x0, y0 in ((0.8, 0.8), (0.8, -0.8))]
    Pb = [toca(ovoide(c, (4.7, 4.9, 4.3), T), q(x, -2.0 - 0.10 * x * x + (0.25 if i % 2 else -0.15), 12), -T[:, 2])[0] + T @ A(0, 0, 0.1) for i, x in enumerate(np.linspace(-2.4, 2.4, 9))]; g.raya(Pb, 0.5, marge=1.0); [g.raya([Pb[i] + T @ A(0, 0.6, 0.1), Pb[i] + T @ A(0, -0.6, 0.1)], 0.32, marge=1.0) for i in range(1, 8, 2)]
    h = q(0, 3.4, -0.3); B = T @ rot((0, 0, 1), 5) @ rot((1, 0, 0), -8); g.posa('ba', rugos(U(torn([(0, 0), (8.6, -0.7), (8.9, -0.2), (4.6, 1.1), (0, 1.1)], h, B, ang=lambda a, r, y: 1 + 0.05 * np.sin(5 * a)), torn([(0, 0.4), (4.4, 0.4), (3.6, 3.8), (2.4, 4.8), (0, 4.6)], h, B), k=0.5), 0.09, 0.9, 3), '#b8955a', w=1.0, res=0.14, pell=taques('#c2a064', '#86683c', 0.9, 0.2, 3, 0.2, (0.5, 3, 0.5))); g.posa('bc', torn([(0, 0.9), (4.5, 0.9), (4.2, 2.0), (0, 2.0)], h, B), VER, w=0.65, res=0.11)
    corb(g, h + B @ A(0.6, 4.2, 0.4), rot((0, 1, 0), -40)); herba(g, ((-6.6, 1.4, 4, 4.0), (7.4, 1.0, 4, 4.4))); palla(g, ((1, 6.4),), 7); return g

# ---------- El safareig ----------

def safareig():
    """El safareig. L'aigua encara fa bromera i hi ha mig llençol a dins, com si l'haguessin deixat anar de cop."""
    g = cosa(92, 58, gir=-9, alt=66); X, Z, H = 28.0, 10.6, 9.6; ter(g, (0, 0, 2), (34, 0.9, 15), 5)
    f = treu(caixa((0, H / 2, 0), (X, H / 2, Z), 0.8), caixa((0, H * 0.75, -0.6), (X - 3.0, H * 0.6, Z - 3.6), 0.5)); g.posa('pi', cares(rugos(f, 0.12, 1.6, 5), 2.4, 0.12, 6, bloc=True), PED, w=1.25, res=0.2, rev='#252a33', pell=pedra(PED3, PED2, MOL, 0.94, 5, m2=MOL2))
    for i, x in enumerate((-18.6, -6.2, 6.4, 18.8)):   # les lloses de fregar, inclinades cap endins
        B = rot((1, 0, 0), -19) @ rot((0, 0, 1), (0.6, -1.0, 0.4, 1.2)[i]); c = A(x, H + 0.5, Z - 2.6); s = cares(rugos(caixa(c, (5.9, 0.75, 3.8), 0.3, B), 0.07, 1.2, i), 1.6, 0.08, i, bloc=True); g.posa(g.nom('ll'), s, PED3, w=0.95, res=0.15, pell=pedra('#b4b0b6', PED, s=6 + i)); [g.raya([c + B @ A(-4.6 + 0.2 * np.sin(k), 0.8, -2.6 + 1.05 * k), c + B @ A(4.6, 0.8, -2.6 + 1.05 * k)], 0.26, marge=0.9) for k in range(6)]
    for x in (-X + 0.4, -9, 9.4, X - 0.4): g.raya([A(x, 0.8 + t * (H - 1.8), Z + 0.2) for t in np.linspace(0, 1, 6)], 0.4, marge=1.0)
    g.raya([A(x, H * 0.48 + 0.3 * np.sin(x * 0.3), Z + 0.2) for x in np.linspace(-X + 1, X - 1, 30)], 0.4, marge=1.0)
    a1, a2, a3 = hexa('#1f3f52'), hexa('#5b9ab0'), hexa('#cfeaf0'); g.posa('ai', caixa((0, 6.9, -0.8), (X - 3, 0.35, Z - 3.6), 0.1), '#3d6f86', w=0, res=0.22, emet=0.3, pla=0.85, brill=0.7, ombra=0, pell=lambda V, N: (lambda n: a1 + (a2 - a1) * np.clip(0.45 + 0.7 * n, 0, 1)[:, None] + (a3 - a2) * (0.5 * st(0.5, 0.7, n))[:, None])(soroll3(V * (0.12, 1, 0.34), 4)))
    # el llençol, mig dins mig fora
    def lf(u, v): x = 4.6 + 9.0 * u + 1.2 * np.sin(v * 5); l = v * 21; z0 = -4.4; return A(x, 7.6 + 0.3 * np.sin(u * 9 + v * 6), z0 + l) if l < 9.2 else A(x, 7.6 + min(4.6, (l - 9.2) * 1.5) + 0.35 * np.sin(u * 14), z0 + 9.2 + (l - 9.2) * 0.62) if l < 13.4 else A(x + 0.4 * np.sin(u * 20), 12.0 - (l - 13.4) * 1.02, Z + 1.7 + 0.7 * np.sin(u * 15) ** 2)
    tela(g, lf, LLI, LLI2, rev='#7a6f78', nu=36, nv=30, gira=True, w=0.95, pell=taques(LLI, '#a8b0b8', 2.8, 0.14, 4, 0.3))
    R = np.random.default_rng(3); [g.posa(g.nom('bm'), esfera((-12 + R.normal() * 4.4, 7.4 + R.uniform(0, 0.5), 0.6 + R.normal() * 2.0), r_), '#e6eef0', w=0.5, res=0.1, brill=0.7, emet=0.12) for r_ in R.uniform(0.6, 1.5, 15)]
    g.posa('sa', caixa((-18.4, H + 2.3, Z - 1.6), (1.7, 0.8, 1.1), 0.35, rot((0, 1, 0), 20) @ rot((1, 0, 0), -19)), '#d8c48a', w=0.7, res=0.1, brill=0.3)
    # la paret del fons amb el broc
    for i, (x, w_, h) in enumerate(((-13.0, 6.6, 8.4), (0.0, 6.4, 14.0), (12.6, 6.2, 9.4))): g.posa(g.nom('fo'), cares(rugos(caixa((x, H + h / 2 - 0.6, -Z - 0.6), (w_, h / 2, 2.6), 0.5, rot((0, 0, 1), (-0.8, 0.5, 1.2)[i])), 0.11, 1.5, 7 + i), 2.2, 0.13, 8 + i, bloc=True), PED, w=1.1, res=0.18, pell=pedra(PED3, PED2, MOL, 0.94, 9 + i, m2=MOL2))
    br = A(0, H + 7.0, -Z + 2.0); g.posa('ro', torn([(0, 0), (3.2, 0), (2.9, 0.8), (0, 0.9)], br, rot((1, 0, 0), 90)), PED3, w=0.8, res=0.12, pell=pedra(PED3, PED, s=5)); g.posa('br', con(br, br + A(0, -0.6, 3.6), 0.75, 0.65), '#8a6a44', w=0.7, res=0.1, brill=0.5); P = corba([br + A(0, -0.6, 3.6), br + A(0, -1.8, 5.0), br + A(0, -5.6, 5.8), A(0, 7.0, -2.2)], pas=8); g.posa('rj', tubm(P, np.linspace(0.45, 0.66, len(P)), 7), '#a9dcec', w=0.4, emet=0.35, brill=0.8, res=0.09); [g.raya([A(r_ * np.cos(t) * 1.3, 7.35, -2.0 + r_ * np.sin(t)) for t in np.linspace(0, 6.28, 26)], 0.3, marge=9, c='#cfeaf0', a=0.8) for r_ in (1.6, 3.0)]
    g.glow(A(0, 8, 2), 20, '#7fd8ff', 0.24); heura(g, 'h', [(-26, 1, 11.4), (-27.4, 5.4, 11.4), (-24.8, 9.6, 9.6), (-22.0, 12.6, -6.0)], 8, 1.0, s=4); herba(g, ((-32, 5.0, 5, 5.0), (31, 7.0, 5, 4.6), (16, 14.6, 4, 3.4))); return g

def roba():
    """La roba estesa de nit. Una de les camises té el braç aixecat, com si saludés algú."""
    g = cosa(88, 58, gir=-7, alt=66); a, b = A(-28.0, 0, 0), A(28.0, 0, 0); post(g, a, a + A(-1.4, 38, 0), 1.15, 3, 0.9); post(g, b, b + A(1.8, 35, 0), 1.15, 6, 0.9)
    for p, h in ((a + A(-1.4, 35.6, 0), 1), (b + A(1.8, 32.8, 0), -1)): tros(g, p + A(-3.6, 0, 0), p + A(3.6, 0.3, 0), 0.55, 8 + h, w=0.7, c=FUS, c2=FUS2)
    f = cordill(g, a + A(-1.4, 36.4, 0.4), b + A(1.8, 33.6, 0.4), 5.6, 40, w=0.45)
    def pinça(t): p = f(t); g.posa(g.nom('pi'), caixa(p + A(0, -0.3, 0.3), (0.42, 1.15, 0.5), 0.12, rot((0, 0, 1), 6)), '#c2a06a', w=0.45, res=0.07)
    # el llençol, que el vent infla
    t0, t1 = 0.09, 0.40; L0 = lambda u: f(t0 + (t1 - t0) * u)
    tela(g, lambda u, v: L0(u) + A(0.9 * np.sin(v * 4 + u * 3) * v, -20.5 * v - 0.7 * np.sin(u * 8) * v, 3.4 * np.sin(np.pi * v * 0.8) * np.sin(np.pi * u) + 0.6 * np.sin(u * 17 + v * 2) * v), LLI, LLI2, rev='#8a8088', nu=36, nv=24, gira=True, w=1.05, pell=taques(LLI, '#a89c9c', 3.4, 0.14, 6, 0.3))
    [pinça(t) for t in (0.10, 0.245, 0.39)]
    # la camisa que saluda
    c = f(0.56); col, col2 = '#7f94a4', '#4c5c70'; tela(g, lambda u, v: c + A((-6.2 + 12.4 * u) * (1 - 0.10 * np.sin(np.pi * v)) + 0.4 * np.sin(v * 5), -0.2 - 13.4 * v - 0.5 * np.sin(u * 11) * v, 1.7 * np.sin(np.pi * u) * (0.5 + 0.5 * v) + 0.5 * np.sin(u * 14) * v), col, col2, rev='#33404f', nu=26, nv=18, gira=True, w=1.0)
    g.posa('cl', tubm(corba([c + A(-2.2, -0.2, 1.6), c + A(0, -2.2, 2.5), c + A(2.2, -0.2, 1.6)], pas=7), 0.5, 6), '#a8b8c4', w=0.6, res=0.1); [g.posa(g.nom('bo'), ovoide(c + A(0.1, -4.0 - 2.9 * i, 2.3), (0.5, 0.5, 0.25)), '#d8ccb6', w=0.4, res=0.07) for i in range(3)]
    for s_, Q in ((1, [c + A(5.6, -1.2, 0.8), c + A(10.0, 1.4, 1.8), c + A(12.4, 6.0, 2.0), c + A(15.4, 9.2, 1.4)]), (-1, [c + A(-5.6, -1.2, 0.8), c + A(-8.4, -5.0, 1.8), c + A(-8.0, -9.6, 1.6), c + A(-9.0, -13.0, 1.0)])): P = corba(Q, pas=9); r_ = np.linspace(2.3, 1.7, len(P)); g.posa(g.nom('mg'), tubm(P, r_, 10), col, w=0.95, res=0.14, pell=taques(col, col2, 1.8, 0.18, 5 + s_, 0.2)); d = P[-1] - P[-3]; d /= np.linalg.norm(d); g.posa(g.nom('mg'), torn([(0, -0.7), (2.15, -0.7), (2.15, 0.9), (0, 0.9)], P[-1], base(d, (0, 0, 1))), '#a8b8c4', w=0.7, res=0.1)
    [pinça(t) for t in (0.49, 0.63)]
    # dues mitges i un mocador vermell
    for t, l, c_ in ((0.735, 8.6, '#c9b28a'), (0.785, 8.0, '#c9b28a')): p = f(t); P = corba([p + A(0, 0, 0.4), p + A(0.2, -l * 0.6, 0.8), p + A(0.4, -l, 0.9), p + A(2.6, -l - 1.5, 1.0)], pas=8); g.posa(g.nom('mj'), tubm(P, np.r_[np.linspace(1.5, 1.15, 16), np.linspace(1.15, 0.9, len(P) - 16)], 9), c_, w=0.8, res=0.12, pell=lambda V, N, p=p: np.where((np.sin((V[:, 1] - p[1]) * 2.4) > 0.3)[:, None], hexa(VER), hexa('#d2be98'))); pinça(t)
    p = f(0.875); tela(g, lambda u, v: p + A((-3.4 + 6.8 * u) * (1 - 0.75 * v) + 0.5 * v, -6.8 * v, 0.6 * np.sin(u * 6) * (1 - v) + 0.4), VER, VER2, rev='#4a161c', nu=14, nv=10, gira=True, w=0.8); pinça(0.845); pinça(0.905)
    ter(g, (-28, 0, 0.8), (5.0, 1.0, 4.0), 4); ter(g, (28, 0, 0.8), (5.0, 1.0, 4.0), 5); herba(g, ((-32.6, 0.6, 4, 4.4), (32.0, 1.0, 4, 4.0))); return g

def cubell():
    """Un cossi amb la post de rentar i el cistell de la roba."""
    g = cosa(44, 38); ter(g, (0, 0, 2), (14, 0.7, 8.4), 3); o = A(-4.6, 0.2, 0); T = np.eye(3)
    g.posa('co', treu(torn([(0, 0), (6.4, 0), (7.8, 8.4), (0, 8.4)], o), torn([(0, 1.4), (5.6, 1.4), (7.0, 9), (0, 9)], o)), FUS, w=1.05, res=0.15, rev='#2a1f1a', pell=fusta_(FUS, FUS2, 4)); [g.posa(g.nom('ce'), aro(o + A(0, y, 0), r_ - 0.2, r_ + 0.4, 0.5), FER, w=0.65, res=0.11, brill=0.4, pell=taques(FER, ROV, 1.4, 0.2, 4, 0.14)) for y, r_ in ((1.8, 6.7), (6.6, 7.5))]; [g.raya([o + A((6.45 + 1.38 * t) * np.sin(a), 0.4 + 7.8 * t, (6.45 + 1.38 * t) * np.cos(a) + 0.05) for t in np.linspace(0, 1, 5)], 0.26, marge=0.8) for a in np.linspace(-1.35, 1.35, 9)]
    g.posa('ai', torn([(0, 6.2), (6.6, 6.2), (6.6, 6.6), (0, 6.6)], o), '#5b9ab0', w=0, res=0.16, emet=0.25, pla=0.85, brill=0.6, ombra=0); R = np.random.default_rng(3); [g.posa(g.nom('bm'), esfera(o + A(R.normal() * 2.6, 6.8 + R.uniform(0, 0.8), R.normal() * 2.2 + 1.0), r_), '#e6eef0', w=0.5, res=0.09, brill=0.7, emet=0.12) for r_ in R.uniform(0.6, 1.4, 13)]
    B = rot((0, 0, 1), -13) @ rot((1, 0, 0), -10); c = o + A(-1.6, 9.6, -2.6); post_(g, c, A(3.5, 6.4, 0.45), B, 5, w=0.85); g.posa('ta', caixa(c + B @ A(0, -0.4, 0.5), (2.7, 4.6, 0.3), 0.1, B), '#a9a6b0', w=0.7, res=0.11, brill=0.5, pell=lambda V, N: hexa('#8f8c98') + (hexa('#d0ced6') - hexa('#8f8c98')) * (0.5 + 0.5 * np.sin((V @ B[:, 1]) * 5.0))[:, None]); [g.raya([c + B @ A(-2.5, -4.4 + 1.15 * k, 0.9), c + B @ A(2.5, -4.4 + 1.15 * k, 0.9)], 0.24, marge=0.8) for k in range(8)]
    # el cistell, de vímet, amb la roba que en surt
    p = A(10.6, 0.2, 3.4); g.posa('ci', rugos(treu(torn([(0, 0), (4.4, 0), (5.6, 5.6), (0, 5.6)], p, ang=lambda a, r, y: 1 + 0.02 * np.sin(18 * a)), torn([(0, 1), (3.8, 1), (5.0, 6.4), (0, 6.4)], p)), 0.12, 0.7, 4), '#a8834e', w=1.0, res=0.14, rev='#3a2a1c', pell=lambda V, N: (lambda a, y: hexa('#7a5a32') + (hexa('#c29c60') - hexa('#7a5a32')) * (0.5 + 0.5 * np.sign(np.sin(a * 11)) * np.sin(y * 4.2))[:, None])(np.arctan2(V[:, 0] - p[0], V[:, 2] - p[2]), V[:, 1]))
    tela(g, lambda u, v: p + A(-3.6 + 7.4 * u, 6.2 + 1.3 * np.sin(np.pi * u) * (1 - 0.5 * v) - max(0, v - 0.55) * 8.4, -3.0 + 9.6 * v + 0.5 * np.sin(u * 9)), LLI, LLI2, rev='#7a6f78', nu=18, nv=14, gira=True, w=0.85); g.posa('mo', cares(rugos(ovoide(p + A(-1.6, 6.8, -1.4), (3.0, 1.9, 2.4)), 0.3, 1.4, 3), 1.2, 0.3, 4), VER, w=0.8, res=0.13, pell=taques(VER, VER2, 1.4, 0.2, 3)); herba(g, ((-13.6, 1.6, 4, 3.6),)); return g

# ---------- El mercat ----------

def fulla_nap(g, p, k=1.0, s=1):
    """Un nap amb les seves fulles."""
    p = A(*p); R = np.random.default_rng(s); d = A(R.uniform(-0.5, 0.5), 1, R.uniform(-0.2, 0.5)); d /= np.linalg.norm(d); B = base(d, (0, 0, 1)); g.posa(g.nom('na'), torn([(0, -3.6 * k), (0.4 * k, -3.0 * k), (1.9 * k, -1.0 * k), (2.3 * k, 0.4 * k), (1.7 * k, 1.6 * k), (0, 1.9 * k)], p, B), '#d8c6b2', w=0.75, res=0.12, pell=lambda V, N: hexa('#ddccb6') + (hexa('#96506e') - hexa('#ddccb6')) * st(-0.2 * k, 1.1 * k, (V - p) @ d)[:, None])
    for i in range(3): a = i * 2.1 + s; q = p + d * 1.7 * k; fulla(g, g.nom('nf'), [q, q + B @ A(1.0 * np.sin(a), 1.8, 1.0 * np.cos(a)) * k, q + B @ A(2.6 * np.sin(a), 2.6, 2.6 * np.cos(a)) * k], 0.95 * k, ('#7c8c46', '#64753a', '#8f9c54')[i], B @ A(np.cos(a), 0.3, -np.sin(a)), w=0.45, nervi=0.16)

def parada():
    """Una parada del mercat, amb el tendal ratllat, els naps apilats i la balança que encara marca el pes."""
    g = cosa(86, 76, gir=-10, alt=88); X, Z, H = 21.0, 7.0, 11.6; ter(g, (0, 0, 2), (28, 0.9, 13), 5); R = np.random.default_rng(5)
    for x in (-X, X):
        for z, h in ((Z, 37.0), (-Z, 45.0)): tros(g, (x, 0, z), (x + 0.02 * x, h, z), 0.95, int(x + 40 + z), 0.8, w=0.85, c=FUS, c2=FUS2)
    for i in range(3): post_(g, (0, 3.2 + 2.9 * i, Z - 0.4), A(X - 0.2, 1.3, 0.5), rot((0, 0, 1), (0.5, -0.4, 0.3)[i]), 4 + i)
    post_(g, (0, H, 0), A(X + 1.0, 0.7, Z + 0.8), np.eye(3), 8, w=0.9)
    # el tendal: ratlles vermelles i blanques, amb la vora a ones i un estrip
    def ten(u, v): x = (-X - 2.4) + 2 * (X + 2.4) * u; sag = 1.5 * np.sin(np.pi * ((u * 2) % 1)); return A(x, 45.6 - 9.4 * v - sag * np.sin(np.pi * v), -Z - 1.0 + (2 * Z + 5.4) * v) if v <= 0.86 else A(x, 45.6 - 9.4 * 0.86 - sag * 0.4 - (v - 0.86) * 27 * (0.55 + 0.45 * abs(np.sin(u * 28.3))), -Z - 1.0 + (2 * Z + 5.4) * 0.86 + 0.5)
    fr = lambda V, N: (lambda u, n: np.where((np.floor(u * 9) % 2 == 0)[:, None], hexa(VER) * (0.86 + 0.2 * n)[:, None], hexa('#d8ccb6') * (0.84 + 0.2 * n)[:, None]))((V[:, 0] + X + 2.4) / (2 * X + 4.8), soroll3(V * 0.16, 4)); tela(g, ten, VER, VER2, rev='#4a2a2c', nu=73, nv=22, pell=fr, gira=True, w=1.05, res=0.14)
    p = A(-14.4, 35.4, 7.4); t = fanalet(g, p + A(0, -7.0, 0.8), 0.95, '#ffa24a', s=1); g.posa('fi', tubm(np.array([p, t]), 0.16, 5), '#8d7a58', w=0.35, res=0.08)
    # el gènere
    for i, (x, z) in enumerate([(x, z) for z in (-1.0, 2.6, 5.4) for x in np.linspace(-18.4, -5.4, 5)]): fulla_nap(g, (x + R.uniform(-0.5, 0.5), H + 2.8 + (2.4 if z < 0 else 1.2 if z < 4 else 0), z), 0.94, i)
    for i, (x, y, z, k) in enumerate(((2.0, 0, 2.4, 0.36), (7.0, 0, 0.6, 0.42), (5.0, 0, 5.4, 0.28))): carbassota(g, (x, H + 0.6, z), rot((0, 1, 0), i * 20), k, i + 4, 9); g.posa(g.nom('ct'), con((x, H + 0.6 + 13.6 * k, z), (x + 0.7, H + 0.6 + 18 * k, z + 0.3), 0.7 * k + 0.2, 0.3), '#7a7a44', w=0.5, res=0.08)
    # la balança
    b = A(15.4, H + 0.7, 1.6); g.posa('bs', torn([(0, 0), (2.4, 0), (2.0, 0.8), (0.5, 1.2), (0.42, 9.0), (0, 9.4)], b), '#b98a44', w=0.75, res=0.1, brill=0.6); an = 11; Bb = rot((0, 0, 1), an); m = b + A(0, 8.8, 0); g.posa('bb', con(m + Bb @ A(-4.6, 0, 0.3), m + Bb @ A(4.6, 0, 0.3), 0.32, 0.32), '#b98a44', w=0.6, res=0.09, brill=0.6)
    for s_ in (-1, 1): e = m + Bb @ A(4.5 * s_, 0, 0.3); c = e + A(0, -5.4, 0); [g.raya([e, c + A(1.7 * np.cos(q), 0.2, 1.7 * np.sin(q))], 0.2, marge=9) for q in (0.5, 2.6, 4.7)]; g.posa(g.nom('bp'), torn([(0, 0), (1.2, 0), (2.1, 0.7), (1.9, 0.8), (0, 0.4)], c), '#c99c54', w=0.6, res=0.09, brill=0.6)
    fulla_nap(g, m + Bb @ A(-4.5, 0, 0.3) + A(0, -3.6, 0), 0.62, 3); g.posa('pe', torn([(0, 0), (1.0, 0), (0.9, 1.6), (0.3, 1.8), (0.4, 2.4), (0, 2.5)], m + Bb @ A(4.5, 0, 0.3) + A(0, -5.0, 0)), '#6a6470', w=0.6, res=0.08, brill=0.5)
    T_ = rot((0, 1, 0), 0); post_(g, (10.0, 6.0, Z + 1.0), A(3.8, 2.4, 0.3), rot((0, 0, 1), -5), 33, ('#3f3a44', '#26222b'), w=0.7); [g.raya([A(7.2 + 0.9 * i, 5.4 + 0.3 * (i % 2), Z + 1.5), A(7.4 + 0.9 * i, 7.0 - 0.5 * (i % 3), Z + 1.5)], 0.3, marge=9, c='#d8d0c4') for i in range(6)]
    fulla_nap(g, (-9.6, 1.6, 13.6), 0.8, 9); herba(g, ((-26, 4.0, 5, 4.6), (26.6, 2.0, 5, 5.0))); palla(g, ((4, 13), (18, 12)), 8); return g

def caixa_(g, c, m, T, s, ple=None):
    """Una caixa de llistons."""
    c = A(*c); X, Y, Z = m; w_ = lambda *v: c + T @ A(*v); g.posa(g.nom('cx'), caixa(w_(0, 0, 0), (X - 0.5, Y - 0.4, Z - 0.5), 0.1, T), '#1d1518', w=0, res=0.3, ombra=0)
    for z in (-1, 1): [post_(g, w_(0, -Y + (j + 0.5) * 2 * Y / 3, z * Z), A(X, Y / 3 - 0.28, 0.32), T @ rot((0, 0, 1), 0.6 * (-1) ** j), s + j + z, w=0.7) for j in range(3)]
    for x in (-1, 1): [post_(g, w_(x * X, -Y + (j + 0.5) * 2 * Y / 3, 0), A(0.32, Y / 3 - 0.28, Z), T, s + 9 + j + x, w=0.7) for j in range(3)]; [post_(g, w_(x * (X - 0.7), 0, z * (Z + 0.35)), A(0.75, Y + 0.1, 0.3), T, s + 17 + x + z, w=0.65) for z in (1,)]; [reblo(g, g.nom('rb'), w_(x * (X - 0.7), y, Z + 0.7), T[:, 2], '#8a8692', 0.3) for y in (-Y * 0.6, Y * 0.6)]
    return w_

def caixes():
    """Caixes de naps que ningú no ha descarregat."""
    g = cosa(52, 46, gir=-14); ter(g, (0, 0, 2.4), (17, 0.9, 10), 4); R = np.random.default_rng(3); w1 = caixa_(g, (-5.0, 4.4, 0), (7.6, 4.2, 5.4), rot((0, 1, 0), 7), 3); w2 = caixa_(g, (-3.6, 12.6, -0.4), (6.6, 3.8, 5.0), rot((0, 1, 0), -9), 14); T3 = rot((0, 1, 0), -24) @ rot((0, 0, 1), -62); w3 = caixa_(g, (11.4, 5.4, 3.0), (6.0, 3.6, 4.8), T3, 27)
    for i in range(9): fulla_nap(g, w2(-4.4 + 2.2 * (i % 5), 4.4 + 0.5 * (i % 2), -2.0 + 3.6 * (i // 5) + R.uniform(-0.4, 0.4)), 0.86, i + 2)
    for i, (x, y, z) in enumerate(((16.8, 1.6, 9.0), (12.8, 1.7, 10.6), (19.2, 1.5, 5.8), (9.0, 1.4, 11.6))): fulla_nap(g, (x, y, z), 0.82, i + 20)
    herba(g, ((-15.6, 2.0, 4, 4.2),)); palla(g, ((2, 10.4), (13, 13)), 7); return g

def gerres():
    """Tres gerres d'oli. Una es va trencar i l'oli encara llisca entre les llambordes."""
    g = cosa(48, 44, gir=-12, alt=54); ter(g, (0, 0, 2), (14, 0.7, 8.4), 4); g.posa('ol', placa([(-3, -2), (6, -3.4), (10, 0.0), (8, 3.0), (3, 3.4), (-2, 2.0)], 0.22, (4.4, 0.75, 8.0), PLA, r=0.2, suau=True), '#b08a2c', w=0.6, res=0.15, brill=0.9, pla=0.6, pell=taques('#c8a03a', '#7a5a1c', 2.4, 0.2, 4, 0.3))
    gerra_(g, (-6.6, 0.3, -1.4), 1.12, rot((0, 1, 0), 20), 3); gerra_(g, (4.2, 0.3, -2.6), 0.92, rot((0, 1, 0), -30), 6, ('#9a6248', '#5c3632')); T = rot((0, 1, 0), 30) @ rot((0, 0, 1), -82); w_ = gerra_(g, (3.0, 4.3, 5.4), 0.86, T, 9, ('#b27550', '#6f4238'), trenc=(1.2, 12.0, 4.6, 5.2)); c = A(-6.6, 0.3 + 16.2 * 1.12, -1.4); g.posa('ta', torn([(0, 0), (3.5, 0), (3.2, 0.9), (0.9, 1.2), (0.7, 2.2), (0, 2.4)], c), FUS, w=0.8, res=0.11, pell=fusta_(FUS, FUS2, 3))
    for i, (x, z, r) in enumerate(((13.4, 8.6, 1.5), (15.4, 5.8, 1.1), (10.6, 11.0, 1.0))): g.posa(g.nom('ts'), roc((x, r * 0.5, z), (r * 1.2, r * 0.45, r), 9 + i, 0.4), '#a86a48', w=0.7, res=0.1)
    herba(g, ((-14.4, 0.6, 4, 4.2),)); return g

def carreto():
    """Un carretó de mà carregat per marxar: el farcell, una carbassa i la gàbia oberta. No va passar d'aquí."""
    g = cosa(66, 50, gir=-10); ter(g, (0, 0, 2), (22, 0.8, 10), 3); T = rot((0, 0, 1), -9); O = A(-1.0, 8.6, 0); q = lambda *v: O + T @ A(*v)
    for j in range(4): post_(g, q(0, 0, -4.8 + 3.2 * j), A(12.4, 0.6, 1.5), T, 4 + j)
    for z in (-6.6, 6.6): tros(g, q(-22.0, -0.4, z * 0.86), q(13.0, 0.2, z), 0.8, int(10 + z), w=0.85, c=FUS, c2=FUS2); [tros(g, q(x, 0, z), q(x, 5.0, z), 0.55, int(x + z + 30), w=0.7, c=FUS, c2=FUS2) for x in (-11.4, -3.6, 4.4, 12.0)]; post_(g, q(0.2, 5.0, z), A(12.8, 0.7, 0.4), T, int(z + 40)); post_(g, q(0.2, 2.6, z), A(12.6, 0.6, 0.35), T, int(z + 44))
    tros(g, q(-14.6, -0.4, 5.4), A(-15.6, 0.2, 6.6), 0.75, 50, w=0.8, c=FUS, c2=FUS2)
    for z in (8.4, -8.2):
        c = A(3.6, 8.0, z); g.posa(g.nom('ro'), aro(c, 6.6, 8.0, 0.75, rot((1, 0, 0), 90)), FUS, w=1.0, res=0.15, pell=fusta_(FUS, FUS2, 5, (1, 1, 0))); g.posa(g.nom('ro'), aro(c, 7.9, 8.4, 0.9, rot((1, 0, 0), 90)), FER, w=0.7, res=0.13, brill=0.3, pell=taques(FER, ROV, 1.6, 0.24, 4, 0.14)); g.posa(g.nom('ro'), con(c - A(0, 0, 1.3), c + A(0, 0, 1.5), 1.6, 1.3), FUS, w=0.8, res=0.12)
        for k in range(8):
            if z > 0 and k == 5: continue
            a = k * np.pi / 4 + 0.2; tros(g, c + A(np.cos(a), np.sin(a), 0) * 1.2, c + A(np.cos(a), np.sin(a), 0) * 6.8, 0.46, k + 3, w=0.65, c=FUS, c2=FUS2)
    # la càrrega
    c = q(-6.2, 5.4, -0.4); g.posa('fa', cares(rugos(ovoide(c, (5.8, 5.0, 5.0), T), 0.4, 2.2, 4), 1.8, 0.2, 5), BLA, w=1.05, res=0.15, pell=taques(BLA, BLA2, 2.4, 0.18, 4, 0.24)); k_ = c + A(0.4, 5.0, 0.4); g.posa('fn', cares(ovoide(k_, (1.5, 1.2, 1.3)), 0.8, 0.3, 3), BLA, w=0.8, res=0.11, pell=taques(BLA, BLA2, 1.2, 0.18, 4)); [fulla(g, g.nom('fo'), [k_, k_ + A(2.4 * s_, 1.8, 0.8), k_ + A(4.4 * s_, 0.6 + (s_ > 0), 1.6)], 1.5, BLA, (0, 0.6, 1), rev=BLA2, nervi=0, w=0.7, forma=((0, 0.3), (0.5, 1), (0.9, 0.8), (1, 0.2))) for s_ in (-1, 1)]
    carbassota(g, q(4.6, 0.6, 1.0), T, 0.44, 6, 9); fulla_nap(g, q(9.8, 2.8, 2.4), 1.0, 5)
    b = q(9.0, 0.8, -2.6); [g.posa(g.nom('ga'), tubm(corba([b + T @ A(2.8 * np.sin(a), 0, 2.8 * np.cos(a)), b + T @ A(2.9 * np.sin(a), 7.0, 2.9 * np.cos(a)), b + T @ A(0, 10.6, 0)], pas=6), 0.2, 5), FER, w=0.4, res=0.09, brill=0.4) for a in np.linspace(0, 6.28, 10)[:-1]]; [g.posa(g.nom('ga'), aro(b + T @ A(0, y, 0), 2.7, 3.1, 0.22, T), FER, w=0.45, res=0.09, brill=0.4) for y in (0.3, 6.2)]; g.posa('gz', anella(b + T @ A(0, 11.6, 0), 0.9, 0.2, (0, 0, 1)), FER, w=0.4, res=0.08)
    herba(g, ((-21, 3.0, 4, 4.0), (17, 6.0, 4, 3.6))); palla(g, ((6, 14),), 6); return g

FA = dict(entaulat=entaulat, font=font, taula=taula, banc=banc, pal=pal, casa=casa, porta=porta, carbassa=carbassa, canyes=canyes, ninot=ninot, safareig=safareig, roba=roba, cubell=cubell, parada=parada, caixes=caixes, gerres=gerres, carreto=carreto)
def fes(v): return FA[v]()
NOMS = {'vila_entaulat': 'entaulat', 'vila_font': 'font', 'vila_taula': 'taula', 'vila_banc': 'banc', 'vila_pal': 'pal', 'vila_casa': 'casa', 'vila_porta': 'porta', 'vila_carbassa': 'carbassa', 'vila_canyes': 'canyes', 'vila_ninot': 'ninot', 'vila_safareig': 'safareig', 'vila_roba': 'roba', 'vila_cubell': 'cubell', 'vila_parada': 'parada', 'vila_caixes': 'caixes', 'vila_gerres': 'gerres', 'vila_carreto': 'carreto'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
