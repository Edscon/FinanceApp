# La Dalla: ve quan toca i no fa soroll. No té cos: té una gàbia de costelles, i a dins hi crema tot el que ha segat.
import sys
from heroi import *
CAP, CAP2, CAP3, FOL, FOL2, OS, OS2, FUL, FUL2, FUL3, MAN, MAN2, LL, LLB, FER, FER2 = '#33294e', '#120d20', '#4a3c70', '#14403a', '#0a1c1e', '#e6dcc6', '#85766a', '#a9bcc8', '#3f5264', '#f4ffff', '#4b3632', '#241a1c', '#45f0a0', '#effff6', '#3f3c50', '#191724'
VERD = ('#12895c', '#58f7ab', '#f0fff6')
nit = lambda s: drap(CAP, CAP2, s, 0.5, -0.05, 0.4); fol = drap(FOL, FOL2, 9, 0.5); fer = taques(FER, FER2, 1.8, 0.18, 7); osp = taques(OS, OS2, 1.7, 0.18, 6); fus = taques(MAN, MAN2, 1.9, 0.2, 9, 0.12, (0.6, 2.4, 0.6))

def flama(g, nom, p, h, k=1.0, gir=0.0, inc=0.0, cols=VERD):
    B = g.R.T @ rot((0, 0, 1), gir); p = np.asarray(p, float); F = [(-0.45, 0.0), (-0.95, 0.5), (-0.62, 1.05), (-0.98, 1.65), (-0.3, 1.45), (0.05 + inc, 2.6), (0.28, 1.5), (0.8, 1.85), (0.68, 1.0), (0.92, 0.5), (0.45, 0.0)]
    for i, (c, s) in enumerate(zip(cols, (1, 0.68, 0.38))): g.posa(nom + str(i), placa(np.array(F) * h / 2.6 * s * np.array([k, 1]), 0.12, p + B @ A(0, 0.05 * i * h, 0.16 * i), B, r=0.03, suau=True), c, w=0, emet=1, res=0.09, ombra=0)

def anima(g, nom, p, d, k=1.0):
    """Una ànima: un crani petit que se'n va cremant."""
    p, d = A(*p), A(*d) / np.linalg.norm(d); c = p + d * 1.5 * k; T = base(d, (0, 0, 1)); q = lambda *v: c + T @ (A(*v) * k)
    for i, (x, h, b, a) in enumerate(((0.0, 7.6, 0.72, 0), (-1.0, 5.4, 0.62, 14), (1.05, 4.9, 0.62, -12))): B = T @ rot((0, 0, 1), a); F = [(-0.45, 0.0), (-0.95, 0.5), (-0.62, 1.05), (-0.98, 1.65), (-0.3, 1.45), (0.15, 2.6), (0.28, 1.5), (0.8, 1.85), (0.68, 1.0), (0.92, 0.5), (0.45, 0.0)]; [g.posa('%sf%d%d' % (nom, i, j), placa(np.array(F) * h * k / 2.6 * e * np.array([b, 1]), 0.12, q(x, -0.6, -1.3 + 0.2 * j + 0.1 * i), B, r=0.03, suau=True), cl, w=0, emet=1, ombra=0, res=0.08) for j, (cl, e) in enumerate(((VERD[0], 1.0), (VERD[1], 0.72)))]
    s = U(ovoide(q(0, 0.3, 0), (1.75 * k, 1.65 * k, 1.6 * k), T), caixa(q(0, -1.35, 0.35), (0.95 * k, 0.62 * k, 0.8 * k), 0.25 * k, T), k=0.5 * k); g.posa(nom, treu(s, *[ovoide(q(0.78 * x, 0.05, 1.5), (0.62 * k, 0.5 * k, 0.8 * k), T @ rot((0, 0, 1), 28 * x)) for x in (-1, 1)], k=0.1), OS, w=0.95, res=0.08, pell=osp, rev=FOL2)
    for x in (-1, 1): g.posa('%so%d' % (nom, x), ovoide(q(0.78 * x, 0.02, 1.22), (0.5 * k, 0.32 * k, 0.2 * k), T @ rot((0, 0, 1), 28 * x)), VERD[1], w=0, emet=1, ombra=0, res=0.05)
    [g.raya([q(x, -1.25, 1.18), q(x, -1.95, 1.12)], 0.42, marge=1.2) for x in (-0.42, 0, 0.42)]; g.glow(c, 4.8 * k, LL, 0.5)

def calavera(g, c, T, k=1.0, cara=''):
    """Crani llarg i esmolat: conques inclinades, pòmuls sortits i la mandíbula que penja."""
    q = lambda *v: c + T @ (A(*v) * k); ob = {'a': 1.5, 'f': 0.9}.get(cara, 0.25)
    s = U(ovoide(q(0, 1.9, -0.6), np.array((4.5, 4.6, 4.7)) * k, T), ovoide(q(0, -1.6, 1.5), np.array((3.0, 3.2, 2.7)) * k, T), k=1.3 * k); s = U(s, *[con(q(2.6 * g_, -1.5, 3.0), q(3.9 * g_, -0.3, 0.0), 0.85 * k, 0.75 * k) for g_ in (-1, 1)], *[con(q(0.35 * g_, 0.55, 4.5), q(3.6 * g_, 2.3, 2.9), 0.85 * k, 0.75 * k) for g_ in (-1, 1)], caixa(q(0, -3.9, 2.6), np.array((1.7, 1.0, 1.2)) * k, 0.5 * k, T), k=0.6 * k)
    cq = [U(con(q(0.95 * g_, -0.9, 4.4), q(2.75 * g_, 0.35, 3.7), 0.85 * k, 1.15 * k), k=0) for g_ in (-1, 1)]; nas = [con(q(0.25 * g_, -1.7, 4.3), q(0.55 * g_, -2.8, 4.3), 0.2 * k, 0.45 * k) for g_ in (-1, 1)]
    s = treu(s, *cq, *nas, k=0.2 * k); g.posa('cr', rugos(s, 0.07 * k, 1.4 * k, 3), OS, w=1.1, res=0.12, pell=osp, rev=FOL2)
    for g_ in (-1, 1):
        g.posa('cq%d' % g_, con(q(0.95 * g_, -0.9, 3.0), q(2.7 * g_, 0.35, 2.4), 1.05 * k, 1.35 * k), '#06140f', w=0, pla=1, res=0.12); p = q(1.9 * g_, -0.2, 4.0)
        B = T @ rot((0, 0, 1), 34 * g_); a = 1.0 if cara != 'f' else 0.5; g.posa('ui%d' % g_, ovoide(p, np.array((1.05, 0.62 * a, 0.35)) * k, B), VERD[1], w=0, emet=1, ombra=0, res=0.06); g.posa('up%d' % g_, ovoide(p + T @ A(0, 0, 0.3), np.array((0.62, 0.36 * a, 0.25)) * k, B), LLB, w=0, emet=1, ombra=0, res=0.05); g.glow(p + T @ A(0, 0, 1), 3.3 * k, LL, 0.65)
    g.posa('na', caixa(q(0, -2.2, 3.5), np.array((0.95, 0.95, 0.3)) * k, 0.1, T), '#06140f', w=0, pla=1, res=0.12)
    f = lambda x, y: toca(s, q(x, y, 0), T @ A(0, 0, -1))[0]; g.raya([f(*v) for v in ((-1.6, 5.6), (-1.1, 4.6), (-1.9, 3.7), (-1.3, 2.9))], 0.8, marge=1.3)
    for i in range(6): x = (i - 2.5) * 0.62; g.posa('dd%d' % i, con(q(x, -4.4, 3.65 - 0.16 * x * x), q(x * 1.02, -5.75 - 0.25 * (i % 2), 3.85 - 0.16 * x * x), 0.36 * k, 0.17 * k), OS, w=0.6, res=0.07, pell=osp)
    J = T @ rot((1, 0, 0), 9 * ob); j = lambda *v: q(0, -2.2, 0) + J @ (A(v[0], v[1] + 2.2 - ob * 0.55, v[2]) * k); m = U(*[con(j(3.0 * g_, -2.0, 0.4), j(2.5 * g_, -6.0, 1.3), 0.7 * k, 0.8 * k) for g_ in (-1, 1)], *[con(j(2.5 * g_, -6.0, 1.3), j(0.6 * g_, -7.9, 3.4), 0.85 * k, 0.85 * k) for g_ in (-1, 1)], con(j(-0.6, -7.9, 3.4), j(0.6, -7.9, 3.4), 0.85 * k, 0.85 * k), k=0.6 * k); g.posa('ba', m, OS, w=1.05, res=0.12, pell=osp)
    for i in range(5): x = (i - 2) * 0.64; g.posa('de%d' % i, con(j(x, -7.2, 3.75 - 0.18 * x * x), j(x, -5.95 + 0.2 * (i % 2), 3.85 - 0.18 * x * x), 0.34 * k, 0.16 * k), OS, w=0.55, res=0.07, pell=osp)
    g.posa('go', ovoide(q(0, -5.6 - ob * 0.4, 1.9), np.array((1.7, 0.9 + ob * 0.5, 0.7)) * k, T), VERD[0], w=0, emet=0.8, ombra=0, res=0.08); return q

def caputxa(g, h, k, z):
    """Alta i de punxa, massa gran: la vora fa de boca i la cua cau enrere."""
    nu, nv = 60, 26; V = np.zeros((nu, nv, 3))
    for i, a in enumerate(np.linspace(0, 2 * np.pi, nu, endpoint=False)):
        ca, sa = np.cos(a), np.sin(a); alt = (9.0 + 1.6 * max(0, sa) ** 6) if sa > 0 else 7.6; am = 6.3 * (1 - 0.16 * max(0, sa) ** 2)
        for j, t in enumerate(np.linspace(0, 1, nv)):
            u = t ** 0.9; r = np.sqrt(max(0.0, 1 - u ** 2.4)); V[i, j] = h(am * ca * r * (1 + 0.16 * np.sin(np.pi * u)) + (0.25 * np.sin(5 * a) if j == 0 else 0), 0.4 + alt * sa * r + (6.4 * u ** 1.8 + 0.7 * np.sin(np.pi * u)), 3.8 - 10.0 * u + 1.2 * np.sin(np.pi * u) - (1.2 * abs(ca) - 2.2 * max(0, sa) ** 2) * (1 - u))
    g.posa('cpx', graella(np.concatenate([V, V[:1]], 0)[::-1]), CAP, rev=FOL2, w=1.25, plec=0.30, pell=nit(5)); P = np.concatenate([V[:, 0], V[:1, 0]]); g.posa('cpv', tubm(P, (0.62 + 0.16 * np.sin(np.linspace(0, 40, len(P)))) * k, 8), CAP3, w=1.0, res=0.1, pell=drap(CAP3, CAP, 8, 1.0))
    g.posa('cpp', tubm(corba([h(0, 6.6, -5.6), h(-0.8 + z * 0.2, 9.6, -8.0), h(-3.0 + z * 0.4, 10.4, -10.4), h(-6.0 + z * 0.8, 7.6, -11.6), h(-7.4 + z, 4.0, -11.4)], pas=6), np.linspace(2.5, 0.12, 25) * k, 10), CAP, w=1.05, pell=nit(6))

def dalla(g, m, d, L, n, ll=1.0):
    """La dalla: mànec tort i negre, i una fulla com una lluna."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, zz=0.0: m + B @ A(x, y, zz); P = corba([w_(-0.9, -15.0), w_(0.7, -8.0), w_(0, 0), w_(-0.7, L * 0.45), w_(0.2, L * 0.8), w_(1.2, L)], pas=8); g.posa('dm', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.5, 1], [0.66, 0.78, 0.98]), 10), MAN, w=1.05, pell=fus); g.posa('dr', con(w_(-0.9, -17.4), w_(-0.7, -13.6), 0.15, 1.05), FER, w=0.95, brill=0.5, res=0.1, pell=fer)
    q = w_(1.2, L); fo = [(-21.5, -5.6), (-17.6, 0.6), (-12.4, 4.6), (-6.6, 6.3), (-1.0, 5.4), (2.2, 3.0), (5.6, 4.2), (3.6, 0.6), (2.2, -1.9), (-1.0, -1.7), (-4.6, 0.4), (-8.6, 0.9), (-13.0, -0.4), (-17.4, -3.0)]; C = corba([(x * ll, y * ll, 0) for x, y in fo] + [(fo[0][0] * ll, fo[0][1] * ll, 0)], pas=5)[:-1]; pts = [(p[0], p[1]) for p in C]
    ar = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts))); pts = pts if ar > 0 else pts[::-1]
    def full(V, N): L_ = (V - q) @ B; C = hexa(FUL2) + (hexa(FUL) - hexa(FUL2)) * st(-0.2, 0.55, soroll3(V * A(0.35, 0.35, 0.35), 5) + 0.12)[:, None]; return C + (hexa(FUL3) - C) * (st(0.25, 0.8, 1 - np.abs(N @ B[:, 2])) * 0.85)[:, None]
    g.posa('df', placa(pts, 0.7, q, B, r=0.05, bisell=0.55), FUL, w=1.2, brill=0.85, res=0.13, pell=full)
    tall = np.array([q + B @ A(x * ll, y * ll + 0.35, 0.65) for x, y in ((-21.0, -5.3), (-17.2, -2.6), (-13.0, 0.0), (-8.6, 1.3), (-4.8, 0.8), (-1.6, -1.0))]); g.posa('dv', tubm(corba(list(tall), pas=6), 0.24, 6), LL, w=0, emet=1, ombra=0); [g.glow(v, 4.2, LL, 0.26) for v in tall[:5]]; g.fanal(q + B @ A(-9 * ll, -3, 6), LL, 0.4, 11)
    g.posa('dc', con(q + B @ A(0.2, -3.0, 0), q + B @ A(0.2, 1.4, 0), 1.35, 1.7), FER, w=1.0, brill=0.5, res=0.11, pell=fer); return q, B

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=100, y0=74, alt=82); o = cosse(pose, a=(1.0, -0.6, 1.0)); z = tria(pose, q=0, a=-3.4, f=3.2, c=-1.4, d=1.0); E = A(0, 1.4, 0) + o   # sura: no toca mai a terra
    # la gàbia de costelles i el foc
    esp = [A(0.2, y, -2.6 + 0.10 * (y - 16) ** 2 * 0.3) + E for y in np.linspace(21.6, 9.4, 8)]; [g.posa('es%d' % i, ovoide(p, (1.35, 0.95, 1.3)), OS, w=0.9, res=0.11, pell=osp) for i, p in enumerate(esp)]
    for i, (y, r) in enumerate(((20.8, 4.3), (18.7, 5.1), (16.6, 5.4), (14.5, 5.1), (12.5, 4.2))):
        for s in (-1, 1):
            fi = 14 if i < 3 else 30 + 14 * (i - 2); a = np.radians(np.linspace(168, fi, 9)); P = [A(s * r * np.sin(t), y - 1.9 * (np.cos(t) * 0.5 + 0.5) ** 1.3 + 0.6 * np.sin(t), r * 0.8 * np.cos(t) + 0.3) + E for t in a]; C_ = corba(P, pas=5); g.posa('co%d%d' % (i, s), tubm(C_, np.interp(np.linspace(0, 1, len(C_)), [0, 0.5, 0.9, 1], [0.62, 0.80, 0.70, 0.45]), 9), OS, w=1.0, pell=osp)
    g.posa('ste', U(con(A(0, 19.4, 3.9) + E, A(0, 15.2, 4.7) + E, 0.95, 0.75), con(A(0, 15.2, 4.7) + E, A(0, 13.4, 4.8) + E, 0.75, 0.2), k=0.3), OS, w=0.95, res=0.1, pell=osp); [g.posa('cl%d' % s, con(A(0.6 * s, 20.6, 3.4) + E, A(6.0 * s, 21.2, 0.8) + E, 0.8, 0.95), OS, w=0.95, res=0.11, pell=osp) for s in (-1, 1)]
    fo = tria(pose, q=1.0, a=1.3, f=0.65); flama(g, 'cor', A(0.1, 11.6, -0.6) + E, 9.6 * fo, 1.12, z * 2); [g.glow(A(0, 16.0, 2.0) + E, r, LL, a) for r, a in ((9.5, 0.5), (4.5, 0.4))]; g.fanal(A(0, 16.0, 0.2) + E, LL, 1.1, 10.0); g.fanal(A(0, 14.0, 9.0) + E, LL, 0.45, 9.0)
    # la túnica: parracs que pengen de la cintura i s'esfilagarsen abans d'arribar a terra
    ma_ = ovoide(A(0, 9.6, -0.4) + E, (4.6, 2.6, 4.0)); G = vestit(ma_.infla(0.2), 11.6 + E[1], 3.2, (4.6, 4.0), (8.6, 7.4), (E[0], E[2]), (z * 0.9 - 1.0, -0.6), 1.2, 9, nu=90, nv=30, s=7, vent=(z * 2.2 - 1.6, 0, -1.6), passos=190); g.posa('fald', graella(esparraca(fina(G, 4, True), 0.62, 9, 5, True), True), CAP, rev=FOL2, w=1.2, plec=0.36, pell=nit(6)); g.posa('nus', torn([(3.4, -0.8), (4.9, -0.7), (5.2, 0.1), (4.8, 0.9), (3.4, 0.9)], A(0, 11.0, -0.2) + E, rot((0, 0, 1), -6)).escala((1, 1, 0.88), A(0, 11.0, -0.2) + E), CAP3, w=1.0, res=0.13, pell=drap(CAP3, CAP2, 3, 0.9))
    # la capa: una campana oberta, amb l'interior il·luminat pel foc
    esq = U(ovoide(A(0, 17.4, -1.0) + E, (5.8, 5.4, 4.4)), con(A(-2, 21.4, -0.4) + E, A(-7.6, 20.2, 0) + E, 2.6, 3.0), con(A(2, 21.4, -0.4) + E, A(7.6, 20.2, 0) + E, 2.6, 3.0), k=1.2); Gc = fina(vestit(esq, 23.2 + E[1], 2.4, (4.6, 4.2), (17.4, 13.0), (E[0], E[2] - 0.4), (E[0] - 2.6 + z * 1.0, E[2] - 3.8), 1.5, 8, nu=84, nv=34, s=12, a0=52, a1=308, vent=(z * 2.8 - 3.2, 1.2, -6), passos=220), 4); g.posa('capa', graella(esparraca(Gc, 0.55, 11, 6)), CAP, rev=FOL, w=1.3, plec=0.36, pell=nit(8))
    col = [A(6.6 * np.sin(a), 22.6 - 2.6 * max(0, np.cos(a)) ** 2, 5.0 * np.cos(a) + 0.2) + E for a in np.linspace(np.pi, 3 * np.pi, 26)]; C_ = corba(col, pas=3); g.posa('coll', tubm(C_, 1.7 + 0.35 * np.sin(np.linspace(0, 23, len(C_))), 10), CAP3, w=1.05, pell=drap(CAP3, CAP2, 11, 0.7))
    # el cap
    cc = A(0.2, 30.2, 1.9) + E * A(1.2, 1, 1.2); T = tria(pose, q=rot((0, 0, 1), -5), a=rot((0, 0, 1), -12), f=rot((0, 0, 1), 14), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -3)) @ rot((0, 1, 0), 8) @ rot((1, 0, 0), tria(pose, q=12, a=7, f=-8, c=12, d=12)); k = 1.0; calavera(g, cc + T @ A(0, 0.4, 0.4), T, 1.02, pose); h = lambda *v: cc + T @ (A(*v) * k); caputxa(g, h, k, z)
    # els braços
    sh = A(6.4, 20.2, 0.8) + E; co, m, d = gest(pose, q=((12.8, 15.4, 2.6), (15.4, 16.6, 7.8), (0.05, 1, -0.02)), a=((13.6, 18.4, 1.8), (17.0, 18.8, 6.8), (0.72, 0.85, 0.3)), f=((13.0, 16.4, 1.4), (16.8, 17.6, 5.0), (0.40, 1, 0)), c=((12.6, 15.0, 2.0), (15.0, 16.0, 7.0), (0.12, 1, -0.02)), d=((13.0, 15.8, 3.6), (15.6, 17.2, 8.4), (0.0, 1, -0.02))); co, m = co + E, m + E; d /= np.linalg.norm(d); dalla(g, m, d, 28.0 if pose != 'a' else 22.0, (0.05, 0.02, 1), 1.12); agafa(g, '1', -1, sh, co, m, d, 0.82, OS, CAP, 1.4, (2.7, 2.8, 3.0, 4.8), FOL, nit(12))
    sh = A(-6.4, 20.2, 0.8) + E; co, m, d, n = gest(pose, q=((-12.6, 14.8, 2.4), (-15.4, 14.0, 6.8), (-0.66, 0.10, 0.62), (0.1, 1, -0.1)), a=((-13.4, 17.2, 0.8), (-17.4, 19.4, 5.0), (-0.70, 0.60, 0.4), (0.3, 0.7, -0.6)), f=((-13.0, 16.4, 1.4), (-15.8, 19.8, 5.0), (-0.5, 0.8, 0.3), (0.2, -0.3, 1)), c=((-12.4, 14.6, 3.0), (-15.0, 13.4, 7.4), (-0.62, 0.06, 0.66), (0.1, 1, -0.1)), d=((-12.8, 15.0, 1.6), (-15.8, 14.6, 6.2), (-0.70, 0.14, 0.56), (0.1, 1, -0.1))); co, m = co + E, m + E; d /= np.linalg.norm(d); maniga(g, 'b2', sh, co, m - d * 0.2, CAP, (2.7, 2.8, 3.0, 4.6), FOL, nit(13)); ma(g, 'ma', m, d, n, OS, 1.5, 0.42, 17, urpa='#b9ab92', polze=1, w=0.95, llarg=1.12, pell=osp)
    return g

NOMS = {'dalla': '', 'dalla_a': 'a', 'dalla_f': 'f', 'dalla_c': 'c', 'dalla_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
