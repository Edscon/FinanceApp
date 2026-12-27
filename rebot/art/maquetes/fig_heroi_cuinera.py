# La Cuinera: feia el dinar de tot un poble. Del poble no en queda ningú, però l'olla és plena, i algú se l'ha d'acabar.
import sys
from heroi import *
PELL, PELL2, CAB, CAB2, MOC, MOC2, DAV, DAV2, FAL, FAL2, CAM, CAM2, FER, FER2, COU, COU2, LL, LLB, SOP, SOP2, FUS, FUS2, ALL, BOT, ACER, ACER2 = '#dc9a76', '#96543f', '#c9c2c4', '#7d7484', '#c23a34', '#6a1a28', '#efe2c8', '#a38a78', '#3f6a6e', '#1d3540', '#e6d6bc', '#94807a', '#565260', '#232028', '#d08048', '#74382a', '#ffb648', '#ffe6a4', '#ff9a2a', '#ffd86a', '#96683e', '#523622', '#f2e8dc', '#3a2a2a', '#c6ccd8', '#767c92'
cou = taques(COU, COU2, 1.7, 0.18, 5)

def topos(c1, c2, s, mida=2.5, r=0.62, col='#f6e6cc'):
    """Roba de mocador, amb topos."""
    b = drap(c1, c2, s, 0.45)
    def f(V, N): q = V / mida; m = q - np.round(q); u = q + 0.5; w_ = u - np.round(u); d = np.minimum(np.linalg.norm(m, axis=1), np.linalg.norm(w_, axis=1)) * mida; return np.where((d < r)[:, None], hexa(col), b(V, N))
    return f

def cap_cuinera(g, cc, T, cara='', k=1.0, z=0.0):
    """Galtes plenes, papada i una mirada que fa seure. El mocador, lligat amunt, amb les puntes tiesses."""
    h = lambda *v: cc + T @ (A(*v) * k); cap = U(ovoide(h(0, 0.4, 0), (4.5 * k, 4.5 * k, 4.2 * k), T), ovoide(h(0, -2.2, 0.8), (4.9 * k, 2.9 * k, 3.9 * k), T), ovoide(h(0, -4.2, 0.6), (3.7 * k, 1.7 * k, 3.2 * k), T), k=0.8 * k); fi = drap(PELL, PELL2, 3, 0.4, 0.05, 0.6)
    g.posa('cap', cap, PELL, w=1.05, res=0.13, pell=lambda V, N: (lambda C, L: C + (hexa('#e0604e') - C) * (np.exp(-((np.abs(L[:, 0]) - 3.0) ** 2 + (L[:, 1] + 1.6) ** 2) / 2.2) * 0.75)[:, None])(fi(V, N), ((V - cc) @ T) / k)); f = lambda x, y: toca(cap, h(x, y, 0), T @ A(0, 0, -1))
    ulls(g, cap, h, T, 1.9, 0.75, '#ffe6a8', LL, (0.98 * k, 0.55 * k), 14 if cara != 'f' else -14, 2.8 * k, {'a': 1.0, 'f': 0.45}.get(cara, 0.85), blanc='#fff2c8')
    g.posa('nas', U(ovoide(h(0.1, -1.1, 4.7), (1.35 * k, 1.15 * k, 1.3 * k), T), con(h(0, 0.9, 3.9), h(0.1, -0.7, 4.8), 0.55 * k, 0.8 * k), k=0.5 * k), PELL, w=0.95, res=0.1, pell=drap('#d87a5a', PELL2, 4, 0.6)); p, n = f(-2.7, -3.0); g.posa('piga', ovoide(p, (0.36 * k,) * 3), '#7a3a30', w=0.45, res=0.05)
    if cara in ('a', 'f'): p, n = f(0.1, -3.1); B = base(T @ A(0, 1, 0), n); g.posa('boca', ovoide(p, (1.75 * k, 1.0 * k, 0.4 * k), B), '#3a1418', w=0.85, res=0.08); g.posa('dent', caixa(p + B @ A(-0.4, 0.55, 0.35) * k, (0.55 * k, 0.35 * k, 0.18 * k), 0.08, B), '#fff2dc', w=0.45, res=0.05)
    else: g.raya([f(x, -3.0 - 0.10 * x * x + 0.16 * x)[0] + T @ A(0, 0, 0.05) for x in np.linspace(-1.9, 2.1, 9)], 0.62, marge=1.2); g.raya([f(x, -4.0 + 0.05 * x * x)[0] for x in np.linspace(-0.7, 0.9, 5)], 0.38, marge=1.2)
    for s in (-1, 1): ce = corba([h(0.55 * s, 1.35 if cara != 'f' else 2.5, 4.3), h(2.1 * s, 2.3, 4.3), h(3.9 * s, 2.0 if cara != 'f' else 1.1, 3.1)], pas=6); g.posa('ce%d' % s, tubm(ce, np.interp(np.linspace(0, 1, len(ce)), [0, 0.4, 1], [0.62, 0.78, 0.16]) * k, 8), CAB, w=0.75, pell=drap(CAB, CAB2, 4))
    # cabells grisos que s'escapen i arracades d'anella
    for i, (s, P) in enumerate(((-1, ((-3.6, 3.2, 3.0), (-5.0, 1.4, 2.6), (-5.2, -1.4, 2.0), (-6.2, -2.8, 1.8))), (1, ((3.4, 3.4, 3.0), (4.9, 1.8, 2.6), (5.1, -0.6, 2.0), (6.0, -1.6, 1.8))), (-1, ((-2.0, 4.2, 3.4), (-3.0, 3.2, 4.0), (-3.9, 2.0, 3.6), (-4.5, 0.8, 3.0))))): C = corba([h(*v) for v in P], pas=7); g.posa('ch%d' % i, tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.4, 1], [0.7, 0.95, 0.06]) * k, 9), CAB, w=0.8, pell=drap(CAB, CAB2, 8 + i))
    for s in (-1, 1): p = h(5.0 * s, -2.4, 1.6); g.posa('ar%d' % s, aro(p + A(0, -1.2, 0), 0.85 * k, 1.25 * k, 0.36 * k, T @ rot((0, 1, 0), 40 * s) @ rot((1, 0, 0), 90), 0.1), '#e6ac48', w=0.6, brill=0.6, res=0.07)
    # el mocador: casquet, vora girada i el nus al capdamunt
    pm = topos(MOC, MOC2, 6, 2.7, 0.66); g.posa('moc', treu(U(ovoide(h(0, 2.0, -0.7), (5.4 * k, 4.9 * k, 5.0 * k), T), ovoide(h(-0.6, 4.4, -2.0), (4.0 * k, 3.4 * k, 4.0 * k), T), k=1.0), ovoide(h(0, -3.0, 4.0), (6.4 * k, 6.1 * k, 7.0 * k), T)), MOC, w=1.1, res=0.14, pell=pm)
    a = np.radians(np.linspace(-84, 84, 25)); C = np.array([h(5.0 * np.sin(t), 2.5 + 1.5 * np.cos(t), 4.7 * np.cos(t) - 0.5) for t in a]); g.posa('mvo', tubm(C, (0.95 + 0.12 * np.sin(np.arange(25) * 1.4)) * k, 10), MOC, w=0.95, pell=topos(MOC, MOC2, 9, 2.7, 0.6)); q = h(1.7, 5.7, 3.2)
    for i, (dx, dy, L, w_) in enumerate(((-2.6, 3.9, 1, 1.55), (3.7, 3.2, 1, 1.65), (4.6, -0.2, 1, 1.1))): fulla(g, 'nu%d' % i, corba([q, q + T @ A(dx * 0.55 + z * 0.3, dy * 0.62, 0.6) * k, q + T @ A(dx + z * 0.7, dy, 0.1) * k], pas=6), w_ * k, MOC, T @ A(-dy, dx, 1.2), rev=MOC2, w=0.95, pell=topos(MOC, MOC2, 12 + i, 2.7, 0.6))
    g.posa('nus', ovoide(q, (1.35 * k, 1.15 * k, 1.05 * k), T @ rot((0, 0, 1), 20)), MOC, w=0.95, res=0.1, pell=drap(MOC, MOC2, 10)); return h

def olla(g, c, T, k=1.0, z=0.0):
    """L'olla a l'esquena, plena fins dalt: el que hi bull fa més llum que cap fanal."""
    h = lambda *v: c + T @ (A(*v) * k); pf = taques(FER, FER2, 2.4, 0.16, 7); g.posa('oll', torn([(0, -8.0), (4.6, -7.6), (8.4, -4.6), (9.9, 0.0), (9.2, 4.0), (8.5, 5.2), (9.9, 6.0), (10.1, 7.1), (9.0, 7.3), (8.3, 6.2), (0, 5.6)], c, T, ang=lambda a, r, y: 1 + 0.010 * np.cos(a * 5 + 1)).escala((k, k, k), c), FER, w=1.25, brill=0.35, res=0.17, pell=lambda V, N: (lambda C: C + (hexa('#c8622e') - C) * (st(-2.0, -7.5, ((V - c) @ T)[:, 1] / k) * 0.65)[:, None])(pf(V, N)))
    for s in (-1, 1): g.posa('ona%d' % s, aro(h(10.6 * s, 3.6, 0), 1.25 * k, 2.1 * k, 0.7 * k, T @ rot((0, 0, 1), 12 * s) @ rot((1, 0, 0), 90), 0.15), FER, w=0.95, brill=0.4, res=0.11, pell=pf)
    # la sopa: una cresta de bombolles roents, amb un os i una pastanaga
    R = np.random.default_rng(4); B = [esfera(h(x, 7.0 + 1.0 * np.cos(x * 0.24) + R.uniform(-0.2, 0.5), R.uniform(-1.5, 3.5)), R.uniform(1.3, 2.2) * k) for x in np.linspace(-7.6, 7.6, 11)]; g.posa('sop', U(*B, ovoide(h(0, 6.6, 0), (8.6 * k, 1.5 * k, 8.4 * k), T), k=0.5), SOP, w=0.95, emet=0.85, ombra=0, res=0.15, pell=lambda V, N: hexa(SOP) + (hexa('#fff0b0') - hexa(SOP)) * (st(0.1, 0.95, N[:, 1]) * 0.85)[:, None])
    for i, (x, y, r) in enumerate(((-8.2, 10.4, 0.8), (-5.6, 12.6, 0.55), (7.8, 10.8, 0.7), (6.2, 13.6, 0.45))): g.posa('bb%d' % i, esfera(h(x, y, 1.0), r * k), SOP2, w=0.6, emet=0.95, ombra=0, res=0.07)
    os(g, 'os0', h(-7.8, 5.8, 1.0), h(-10.4, 13.6, -0.6), 0.75 * k, '#efe2cc', w=0.9); d = h(9.6, 12.0, 0) - h(6.8, 6.0, 1); d /= np.linalg.norm(d); p = h(6.8, 5.6, 1.0); g.posa('pas', con(p, p + d * 6.2 * k, 0.7 * k, 1.5 * k), '#f08a34', w=0.9, res=0.11, pell=drap('#f08a34', '#a84a1e', 5, 0.7)); q = p + d * 7.2 * k; [g.posa('pv%d' % i, con(q, q + T @ rot((0, 0, 1), a) @ A(0, 3.0, 0) * k, 0.55 * k, 0.12), '#8fb24a', w=0.7, res=0.09, pell=drap('#a6c85a', '#4a6a34', 6 + i)) for i, a in enumerate((8, -28, -62))]
    for i, (x, y, r) in enumerate(((-2.6, 11.0, 0.9), (1.8, 12.4, 0.65), (-0.6, 14.2, 0.45))): g.posa('bc%d' % i, esfera(h(x, y, 0.4), r * k), SOP2, w=0.65, emet=0.95, ombra=0, res=0.07)
    g.glow(h(0, 8.0, 3), 13 * k, LL, 0.42); g.fanal(h(0, 11, 4), LL, 0.7, 15)

def cullerot(g, m, d, L, n):
    """El cullerot, de coure, gros com un cap. Sempre en queda una mica a dins."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, zz=0.0: m + B @ A(x, y, zz); g.posa('cum', con(w_(0, -8.0), w_(0, L), 0.72, 0.62), FUS, w=1.0, res=0.12, pell=taques(FUS, FUS2, 1.8, 0.2, 4, 0.12, (0.6, 2.0, 0.6))); g.posa('cua', aro(w_(0, -9.2, 0), 0.55, 1.15, 0.45, B @ rot((1, 0, 0), 90), 0.12), COU, w=0.75, brill=0.5, res=0.08, pell=cou); g.posa('cug', torn([(0, L - 1.4), (1.0, L - 1.3), (1.1, L), (0.9, L + 1.6), (0, L + 1.7)], m, B), COU, w=0.85, brill=0.55, res=0.09, pell=cou)
    q = w_(0, L + 4.6, 1.0); g.posa('cul', treu(ovoide(q, (4.4, 4.2, 3.6), B), ovoide(q + B @ A(0, 0, 1.6), (3.75, 3.55, 3.4), B), caixa(q + B @ A(0, 0, 4.4), (6, 6, 3.2), 0.2, B)), COU, w=1.15, brill=0.6, res=0.12, pell=cou); g.posa('cus', ovoide(q + B @ A(0, 0, 0.7), (3.7, 3.5, 0.75), B), SOP, w=0.7, emet=0.95, ombra=0, res=0.09, pell=lambda V, N: hexa('#fff0b0') + (hexa(SOP) - hexa('#fff0b0')) * st(0.8, 3.4, np.linalg.norm(V - q, axis=1))[:, None]); [g.posa('cb%d' % i, esfera(q + B @ A(x, y, 1.5), r), SOP2, w=0.55, emet=1, ombra=0, res=0.06) for i, (x, y, r) in enumerate(((-1.4, 0.8, 0.75), (0.9, -0.9, 0.95), (1.3, 1.5, 0.5)))]; g.glow(q + B @ A(0, 0, 2), 7.5, LL, 0.5); g.fanal(q + B @ A(0, 0, 5), LL, 0.55, 10); return q

def ganivet(g, m, d, n):
    """El tallant de la carn: osques de feina, i un forat per penjar-lo."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, zz=0.0: m + B @ A(x, y, zz); g.posa('gam', con(w_(0, -3.0), w_(0, 2.6), 0.85, 0.75), FUS2, w=0.95, res=0.11, pell=drap('#7a4c30', '#3a2420', 5)); [reblo(g, 'gr%d' % i, w_(0, y, 0.8), B @ A(0, 0, 1), '#d8b060', 0.28) for i, y in enumerate((-2.2, 2.0))]
    P = [(-1.0, 2.9), (0.9, 2.9), (1.2, 4.0), (1.3, 12.2), (-0.2, 12.9), (-4.6, 12.2), (-5.3, 10.2), (-4.7, 9.4), (-5.2, 8.6), (-5.1, 6.6), (-4.4, 6.0), (-4.7, 5.2), (-4.2, 3.9)]; t = placa(P[::-1], 0.7, w_(0, 0), B, r=0.08, bisell=0.25); g.posa('gaf', treu(t, con(w_(-0.1, 10.8, -2), w_(-0.1, 10.8, 2), 0.62, 0.62)), ACER, w=1.1, brill=0.7, res=0.11, pell=lambda V, N: (lambda C, x: C + (hexa('#f2f6ff') - C) * st(-3.2, -4.2, x)[:, None])(taques(ACER, ACER2, 2.0, 0.16, 8)(V, N), ((V - m) @ B)[:, 0]))

def bras_nu(g, n, s, sh, co, m, d, rb, k=1.45, pm=None):
    """Màniga arremangada fins al colze i un avantbraç de tota una vida remenant."""
    wr = puny(g, 'm' + n, m, d, m - co, PELL, rb, k, ma=s, w=0.95); u = wr - co; u /= np.linalg.norm(u); g.posa('av' + n, U(con(co, wr, 2.05, 1.45), ovoide(co + u * 2.0, (2.2, 2.2, 2.2)), k=0.8), PELL, w=1.0, res=0.12, pell=drap(PELL, PELL2, 14)); g.posa('ma' + n, con(sh, co + (sh - co) * 0.12, 3.0, 2.7), CAM, w=1.05, res=0.13, pell=pm); v = (co - sh) / np.linalg.norm(co - sh); B = base(v, (0.2, 0, 1)); g.posa('ro' + n, torn([(0, -0.9), (2.7, -0.9), (3.15, 0), (2.75, 0.95), (0, 0.95)], co - v * 0.4, B), CAM, w=0.95, res=0.12, pell=pm); return wr

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=82, y0=56, alt=63); o = cosse(pose, a=(0.9, -0.5, 0.8)); z = tria(pose, q=0, a=-2.2, f=2.4, c=-1.0, d=0.6)
    olla(g, A(-0.4, 23.4, -10.4) + o * 0.9, rot((0, 0, 1), tria(pose, q=5, a=1, f=12, c=3, d=7)) @ rot((1, 0, 0), -6), 1.04, z); botes(g, pose, (2.8, 7.4 + o[1], 0), BOT, 1.75, 2.6, 3.6, 4.4, '#d8ccc0', r=(2.2, 1.8), doblec='#6a4c40')
    tors = U(ovoide(A(0, 14.2, 0) + o, (6.5, 5.8, 5.4)), ovoide(A(0, 9.4, 0) + o * 0.6, (6.4, 3.6, 5.4)), ovoide(A(0, 16.6, 2.0) + o, (5.2, 3.0, 4.0)), k=1.6); g.posa('tors', tors, CAM, w=1.05, res=0.15, pell=drap(CAM, CAM2, 4)); f = lambda x, y, e=0.0: toca(tors.infla(e), A(x, y, 0) + o, (0, 0, -1))
    G = vestit(tors.infla(0.2), 12.4 + o[1], 2.8, (6.0, 5.2), (10.4, 9.0), (o[0] * 0.8, o[2] * 0.8), (z * 0.4, 0), 0.9, 8, nu=80, nv=26, s=5, vent=(z * 1.6, 0, 0), passos=170); g.posa('fal', graella(esparraca(fina(G, 4, True), 0.06, 14, 5, True), True), FAL, rev=FAL2, w=1.1, plec=0.36, pell=drap(FAL, FAL2, 6))
    Gd = vestit(U(tors.infla(0.9), ovoide(A(0, 7, 0) + o * 0.4, (8.4, 5, 7.4)), k=2.0), 13.2 + o[1], 3.6, (5.6, 5.3), (9.4, 9.8), (o[0] * 0.8, o[2] * 0.8), (z * 0.4, 0.5), 0.7, 6, nu=50, nv=24, s=12, a0=-64, a1=64, vent=(z * 1.8, 0, 1), passos=170); tk = taques(DAV, '#b0603c', 3.2, 0.34, 9, 0.10); g.posa('dav', graella(esparraca(fina(Gd, 4), 0.05, 12, 8)), DAV, rev=DAV2, w=1.1, plec=0.34, pell=lambda V, N: np.where((V[:, 1] < 9.4)[:, None], tk(V, N), drap(DAV, DAV2, 8)(V, N)))
    B = [f(-3.6, 19.0, 0.5)[0], f(3.6, 19.0, 0.5)[0], f(4.4, 12.6, 0.7)[0], f(-4.4, 12.6, 0.7)[0]]; L = [[(B[0] * (1 - u) + B[1] * u) * (1 - v) + (B[3] * (1 - u) + B[2] * u) * v for u in np.linspace(0, 1, 12)] for v in np.linspace(0, 1, 10)]; g.posa('pit', graella(np.array([[toca(tors.infla(0.75), A(p[0], p[1], 0), (0, 0, -1))[0] for p in r] for r in L])), DAV, w=1.0, pell=drap(DAV, DAV2, 10)); C0 = A(0, 12.4, 0) + o * 0.8; g.posa('cin', torn([(0, -0.8), (6.7, -0.8), (7.0, 0), (6.7, 0.8), (0, 0.8)], C0).escala((1, 1, 0.88), C0), FAL2, w=0.9, res=0.13, pell=drap('#2f5058', FAL2, 3))
    # les corretges de l'olla, els alls al coll i un parell de coses penjades
    for s in (-1, 1): P = corba([f(4.6 * s, 18.6, 1.0)[0], f(4.9 * s, 15.6, 1.1)[0], f(5.2 * s, 12.6, 1.1)[0]], pas=8); g.posa('cor%d' % s, cinta(P, 1.35, np.array([f(4.8 * s, 15.6)[1]] * len(P)), 0.42), '#7a4a2e', w=0.9, pell=drap('#84522f', '#42261e', 6))
    P = corba([A(-4.4, 20.4, 3.0) + o, A(-2.6, 17.6, 6.6) + o, A(0.4, 16.2, 7.4) + o, A(3.0, 17.8, 6.4) + o, A(4.4, 20.4, 3.0) + o], pas=8); corda(g, 'cll', P, 0.32, '#c8b07a', 1.2, w=0.5)
    for i, t in enumerate((0.16, 0.33, 0.5, 0.67, 0.84)): p = P[int(t * (len(P) - 1))] + A(0, -0.7, 0.5); k_ = 1.05 + 0.25 * (i == 2); g.posa('all%d' % i, U(ovoide(p, (1.25 * k_, 1.1 * k_, 1.1 * k_)), con(p, p + A(0, 1.8 * k_, 0), 0.7 * k_, 0.2), k=0.3), ALL, w=0.8, res=0.09, pell=drap(ALL, '#a88aa0', 6 + i, 0.9)); [g.raya([p + A(x * k_, 0.75 * k_, 1.0 * k_), p + A(x * 1.5 * k_, -0.1, 1.15 * k_), p + A(x * k_, -0.8 * k_, 0.95 * k_)], 0.3, marge=1.0) for x in (-0.45, 0.35)]
    p, n = f(-5.0, 11.4, 1.0); g.posa('cla', aro(p + A(-0.3, -1.2, 1.2), 0.7, 1.15, 0.4, rot((1, 0, 0), 90), 0.1), '#e6ac48', w=0.7, brill=0.55, res=0.08); [os(g, 'cv%d' % i, p + A(-0.3 + x * 0.4, -2.0, 1.5), p + A(-0.3 + x, -5.0, 1.6), 0.3, '#d8a448', w=0.6, cap=1.9, res=0.08) for i, x in enumerate((-0.8, 0.6))]
    cc = A(0.1, 24.0, 2.4) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -10), f=rot((0, 0, 1), 12), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 6) @ rot((1, 0, 0), tria(pose, q=9, a=6, f=-7, c=9, d=9)); cap_cuinera(g, cc, T, pose, 1.0, z)
    pm = drap(CAM, CAM2, 12); sh = A(6.6, 17.0, 1.0) + o; co, m, d = gest(pose, q=((12.0, 13.6, 3.2), (14.2, 16.0, 8.0), (0.22, 1, 0.02)), a=((13.0, 18.6, 1.6), (16.4, 20.6, 6.0), (0.95, 0.8, 0.25)), f=((12.4, 14.4, 1.8), (16.0, 15.6, 5.2), (0.75, 1, 0)), c=((11.8, 13.2, 2.4), (13.8, 15.2, 7.2), (0.30, 1, 0.02)), d=((12.2, 13.8, 4.0), (14.2, 16.6, 8.6), (0.14, 1, 0.02))); co, m = co + o, m + o; cullerot(g, m, d, 9.4, (-0.10, 0.12, 1)); bras_nu(g, '1', -1, sh, co, m, d / np.linalg.norm(d), 0.72, pm=pm)
    sh = A(-6.6, 17.0, 1.0) + o; co, m, d = gest(pose, q=((-12.8, 13.0, 2.0), (-14.0, 10.6, 7.0), (-0.62, -1, 0.25)), a=((-13.4, 15.6, 0.6), (-16.6, 13.8, 4.8), (-0.75, 0.75, 0.2)), f=((-12.8, 14.4, 1.2), (-15.6, 11.6, 5.0), (-0.9, -0.5, 0.1)), c=((-12.6, 12.8, 3.0), (-13.4, 10.6, 8.0), (-0.52, -1, 0.30)), d=((-13.0, 13.2, 1.2), (-14.4, 11.0, 6.0), (-0.72, -1, 0.18))); co, m = co + o, m + o; ganivet(g, m, d, (0.12, 0.1, 1)); bras_nu(g, '2', 1, sh, co, m, d / np.linalg.norm(d), 0.8, pm=drap(CAM, CAM2, 13))
    return g

NOMS = {'cuinera': '', 'cuinera_a': 'a', 'cuinera_f': 'f', 'cuinera_c': 'c', 'cuinera_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
