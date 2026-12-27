# El Penell: tres-cents anys assenyalant el vent des de dalt del campanar. Una nit va bufar tan fort que va baixar a preguntar qui era.
import sys
from heroi import *
FE, FE2, FE3, OR, OR2, VER, VER2, CRE, CRE2, CRE3, BEC, BEC2, LL, LLB, CIN, CIN2 = '#4a5272', '#1e2236', '#8e9ac0', '#e8b04a', '#8a562a', '#5fb8a4', '#2a6a66', '#d8402c', '#7a1a20', '#ff8a4a', '#f0b84a', '#9a5e28', '#a8f0e0', '#f0fff8', '#e6eef4', '#8a9cbc'
dor = taques(OR, OR2, 1.7, 0.18, 5); fer = taques(FE, FE2, 1.9, 0.16, 7)
def verdet(p, d, L, s=1, c=FE, c2=FE2):
    """Ferro negre a l'arrel i, cap a la punta, el verdet de tres segles de pluja."""
    d = A(*d) / np.linalg.norm(d); b = taques(c, c2, 1.8, 0.18, s)
    def f(V, N): t = (V - p) @ d / L + 0.16 * soroll3(V * 0.7, s); C = b(V, N); C = C + (hexa(VER) - C) * st(0.45, 0.85, t)[:, None]; return C + (hexa('#d8fff0') - C) * (st(0.9, 1.05, t) * 0.5)[:, None]
    return f
def ploma(g, nom, p, d, n, L, a, s=1, w=0.8, c=FE, c2=FE2, gr=0.42, vora=False):
    """Una ploma forjada: planxa amb nervi i la punta tallada."""
    d = A(*d) / np.linalg.norm(d); p = A(*p); B = base(d, n); m = [(-0.42 * a, 0), (0.42 * a, 0), (0.95 * a, L * 0.38), (0.88 * a, L * 0.70), (0.0, L), (-0.88 * a, L * 0.70), (-0.95 * a, L * 0.38)]; g.posa(nom, placa(m, gr, p, B, r=0.05, bisell=0.16), c, w=w, res=0.12, brill=0.45, pell=verdet(p, d, L, s, c, c2)); g.raya([p + B @ A(0, L * t, gr * 0.5 + 0.06) for t in np.linspace(0.12, 0.80, 7)], 0.34, marge=0.9)

def cap_penell(g, cc, T, cara='', k=1.0, z=0.0):
    """Cap de gall, amb la cresta encesa de l'últim llamp que li va caure a sobre."""
    h = lambda *v: cc + T @ (A(*v) * k); cap = U(ovoide(h(0, 0.8, 0), (3.5 * k, 3.6 * k, 3.6 * k), T), ovoide(h(0, -1.4, 0.4), (3.1 * k, 2.6 * k, 3.1 * k), T), k=0.9 * k); g.posa('cap', cap, FE, w=1.05, res=0.12, brill=0.4, pell=fer)
    ob = {'a': 1.5, 'f': 1.0}.get(cara, 0.25); P = corba([h(0, 0.5, 2.6), h(0, 0.6, 4.8), h(0, -0.1, 6.6), h(0, -1.9, 7.5)], pas=7); g.posa('be0', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.35, 0.8, 1], [1.75, 1.45, 0.7, 0.05]) * k, 11), BEC, w=1.0, brill=0.5, pell=taques(BEC, BEC2, 1.6, 0.24, 4)); g.posa('be1', con(h(0, -0.9 - ob * 0.3, 2.6), h(0, -1.6 - ob, 5.6), 1.25 * k, 0.15 * k), BEC, w=0.9, brill=0.4, res=0.09, pell=taques('#d89a3a', BEC2, 1.6, 0.2, 6)); [g.posa('na%d' % s, ovoide(h(0.85 * s, 1.0, 4.7), (0.2 * k, 0.24 * k, 0.55 * k), T), '#4a2418', w=0, res=0.05) for s in (-1, 1)]
    ulls(g, cap, h, T, 2.05, 1.55, LLB, LL, (0.95 * k, 0.68 * k), 16 if cara != 'f' else -14, 3.0 * k, {'a': 1.0, 'f': 0.5}.get(cara, 0.95), blanc='#f4fffb'); [g.posa('ce%d' % s, con(h(0.9 * s, 2.0 if cara != 'f' else 2.8, 3.5), h(3.2 * s, 3.0 if cara != 'f' else 2.4, 1.9), 0.38 * k, 0.62 * k), FE3, w=0.8, res=0.08, brill=0.5, pell=taques(FE3, FE, 1.2, 0.2, 5)) for s in (-1, 1)]
    # la cresta: cinc puntes, de ferro roent; i les barballeres
    R = T @ rot((0, 1, 0), 72); pc = h(0, 3.4, 0.2); m = [(-3.2, -0.8), (-4.4, 1.0), (-5.6, 3.4), (-4.0, 2.8), (-3.6, 5.8), (-2.0, 3.8), (-0.6, 7.2), (0.6, 4.2), (2.6, 6.2), (2.6, 3.2), (4.6, 3.6), (3.6, 1.0), (3.2, -0.8)]; g.posa('cre', placa([(-x * k, y * k) for x, y in m][::-1], 1.0 * k, pc, R, r=0.10, bisell=0.32), CRE, w=1.1, emet=0.38, res=0.11, pell=lambda V, N: (lambda t: hexa(CRE2) + (hexa(CRE) - hexa(CRE2)) * st(-1.0, 1.8, t)[:, None] + (hexa(CRE3) - hexa(CRE)) * (st(2.6, 6.4, t))[:, None])(((V - pc) @ R)[:, 1] / k)); g.glow(h(0, 7.4, 0.4), 6.5 * k, '#ff7a3a', 0.42); g.fanal(h(0, 7.5, 4), '#ff8a4a', 0.4, 9 * k)
    for s in (-1, 1): p = h(0.95 * s, -2.4, 3.4); g.posa('ba%d' % s, U(ovoide(p + T @ (A(0.1 * s, -1.5, 0.2) * k), (0.95 * k, 1.75 * k, 0.75 * k), T @ rot((0, 0, 1), 8 * s + z * 3)), con(p, p + T @ (A(0, -1.2, 0) * k), 0.55 * k, 0.8 * k), k=0.3), CRE, w=0.85, emet=0.2, res=0.09, pell=drap(CRE, CRE2, 6 + s, 0.8))
    # el collar de plomes: tres fileres
    for j, (y, r, L, n) in enumerate(((-3.0, 2.9, 3.4, 11), (-4.6, 3.7, 3.9, 13), (-6.0, 4.6, 4.2, 14))):
        for i in range(n): a = np.radians(-128 + 256 * (i + 0.5 * (j % 2)) / (n - 1)); q = h(r * np.sin(a), y + 1.0, r * np.cos(a) * 0.92); u = T @ A(np.sin(a), 0.12, np.cos(a)); ploma(g, 'co%d_%d' % (j, i), q, T @ A(0.42 * np.sin(a), -1, 0.42 * np.cos(a)), u, L * k, 1.22 * k, 5 + i + 11 * j, 0.7, (FE3, FE, FE)[j], (FE, FE2, FE2)[j], 0.32)
    return h

def cua(g, p, z=0.0):
    """La cua: falçs de ferro que fan de vela. És la meitat de la seva silueta, i ho sap."""
    for i, (a, L, w_, c) in enumerate(((104, 19, 2.5, 0.2), (82, 23, 2.8, 0.0), (60, 25, 2.9, 0.0), (39, 24, 2.7, 0.1), (18, 21, 2.4, 0.3), (122, 14, 2.1, 0.4))):
        t = np.radians(a + 90 - 4 + z * 3); d = A(np.cos(t), np.sin(t), -0.18); q = p + A(-0.3 * i, 0.4 * (3 - i), -0.5 * i); P = [q, q + d * L * 0.36 + A(0, 1.6, -0.6), q + d * L * 0.72 + A(-0.6, 1.2, -1.0), q + d * L + A(-1.6, -3.2 - 1.2 * c, -1.2)]; n = np.cross(d, A(0, 0, 1)); fulla(g, 'cu%d' % i, corba(P, pas=9), w_, FE, n / np.linalg.norm(n), rev=VER2, plec=0.30, nervi=0.34, forma=((0, 0.30), (0.12, 0.42), (0.45, 0.9), (0.72, 1.0), (0.9, 0.66), (1, 0.04)), w=1.05, brill=0.5, pell=verdet(q, d, L * 1.02, 20 + i))

def llança(g, m, d, L, n):
    """La fletxa del penell, arrencada de la teulada, encara amb les lletres dels quatre vents."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, zz=0.0: m + B @ A(x, y, zz); g.posa('lla', con(w_(0, -13.0), w_(0, L + 1.0), 0.62, 0.62), FE, w=1.0, brill=0.5, res=0.11, pell=fer); g.posa('llp', placa([(-2.9, 0), (-0.7, 0.9), (0.7, 0.9), (2.9, 0), (0, 7.4)], 0.95, w_(0, L), B, r=0.08, bisell=0.36), OR, w=1.1, brill=0.6, res=0.11, pell=dor); g.glow(w_(0, L + 4, 1), 5.5, '#ffd88a', 0.32)
    for s in (-1, 1): [g.posa('lf%d%d' % (s, i), placa([(0, 0), (2.7 * s, -1.7), (2.7 * s, -4.3), (0, -2.6)][::s], 0.6, w_(0.3 * s, -7.6 - 3.0 * i), B, r=0.06, bisell=0.15), VER if i == 0 else OR, w=0.85, brill=0.45, res=0.1, pell=taques(VER, VER2, 1.5, 0.2, 5 + i) if i == 0 else dor) for i in (0, 1)]
    y = L - 5.4; g.posa('lc', con(w_(-4.6, y), w_(4.6, y), 0.42, 0.42), OR, w=0.8, brill=0.5, res=0.09, pell=dor); g.posa('lb', esfera(w_(0, y), 1.35), OR, w=0.95, brill=0.65, res=0.1, pell=dor); q = w_(-6.3, y); g.posa('lo', aro(q, 1.0, 1.75, 0.7, B @ rot((1, 0, 0), 90), 0.15), OR, w=0.9, brill=0.5, res=0.09, pell=dor); e = w_(4.9, y); [g.posa('le%d' % i, con(a, b, 0.42, 0.42), OR, w=0.8, brill=0.5, res=0.08, pell=dor) for i, (a, b) in enumerate(((e + B @ A(0, -1.6, 0), e + B @ A(0, 1.6, 0)), (e + B @ A(0, 1.6, 0), e + B @ A(2.1, 1.6, 0)), (e, e + B @ A(1.7, 0, 0)), (e + B @ A(0, -1.6, 0), e + B @ A(2.1, -1.6, 0))))]

def pota(g, n, hp, p, ang, ta, s):
    """Cuixa de plomes, canya d'or i quatre dits que ja han arrencat teules."""
    Q = rot((0, 1, 0), ang) @ rot((1, 0, 0), ta); q = lambda *v: p + Q @ A(*v); an = q(0, 3.2, -1.2); gen = hp * 0.42 + an * 0.58 + A(0.7 * s, 1.0, 1.4); g.posa('cx' + n, U(ovoide(hp + A(0.4 * s, -1.0, 0.2), (2.9, 3.0, 2.8)), con(hp + A(0.3 * s, -1.6, 0.2), gen, 2.5, 1.3), k=0.8), FE, w=1.0, res=0.13, brill=0.4, pell=fer); [ploma(g, 'px%s%d' % (n, i), hp + A(x, y, 2.5 - 0.10 * x * x), A(0.12 * x, -1, 0.25), (0.35 * x, 0.2, 1), 3.4, 1.15, 40 + i, 0.7, gr=0.3) for i, (x, y) in enumerate(((-1.6, 0.4), (0.2, 0.7), (1.9, 0.4), (-0.7, -1.2), (1.1, -1.2)))]
    g.posa('cn' + n, con(gen, an, 1.05, 0.95), BEC, w=0.95, res=0.1, brill=0.45, pell=taques(BEC, BEC2, 1.1, 0.2, 7)); [g.posa('ga%s%d' % (n, i), torn([(0, -0.35), (1.2, -0.3), (1.25, 0.2), (0, 0.35)], gen + (an - gen) * t, base((gen - an) / np.linalg.norm(gen - an), (0, 0, 1))), BEC, w=0.6, res=0.08, brill=0.4) for i, t in enumerate((0.3, 0.55, 0.8))]; g.posa('es' + n, con(an + Q @ A(0, 0.6, -0.6), an + Q @ A(0, 1.6, -3.0), 0.6, 0.05), FE3, w=0.75, brill=0.6, res=0.08)
    for i, (a, L) in enumerate(((-34, 5.0), (0, 5.8), (34, 5.0), (180, 3.0))): dd = lambda f, y: an + Q @ (rot((0, 1, 0), a) @ A(0, y, f)); C = [dd(0, -0.4), dd(L * 0.45, -1.3), dd(L * 0.8, -2.4), dd(L, -2.9)]; dit(g, 'di%s%d' % (n, i), corba(C, pas=5), 1.05, 0.7, BEC, urpa='#2e2c3c', w=0.85, brill=0.4)

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=86, y0=56, alt=63); o = cosse(pose, a=(0.9, -0.3, 0.8)); z = tria(pose, q=0, a=-2.4, f=2.6, c=-1.0, d=0.6)
    cua(g, A(-3.0, 14.4, -4.4) + o, z)
    for s, (p, a, ta) in zip((-1, 1), peus(pose, 3.2, 4.6)): pota(g, 'e' if s < 0 else 'd', A(2.6 * s, 10.4, 0) + o * 0.6, A(p[0], p[1], p[2]), a * 0.7, ta * 0.7, s)
    tors = U(ovoide(A(0, 15.4, 0.4) + o, (5.7, 5.9, 5.0)), ovoide(A(0, 12.0, 0) + o * 0.8, (5.2, 3.8, 4.8)), k=1.6); g.posa('tors', tors, FE, w=1.05, res=0.15, brill=0.4, pell=fer); f = lambda x, y, e=0.0: toca(tors.infla(e), A(x, y, 0) + o, (0, 0, -1))
    # el pit: escates de planxa, fila a fila; i al mig, el forat d'una bala de canó
    for j, (y, n, w_) in enumerate(((11.6, 5, 4.3), (13.5, 6, 4.9), (15.4, 7, 5.1), (17.2, 6, 4.6))):
        for i in range(n): x = np.linspace(-w_, w_, n)[i]; p, u = f(x, y + 1.0, 0.1); ploma(g, 'pi%d_%d' % (j, i), p, A(0.07 * x, -1, 0) - u * (u @ A(0.07 * x, -1, 0)) + u * 0.14, u, 3.5, 1.3, 60 + i + 9 * j, 0.7, FE3 if (i + j) % 3 == 0 else FE, FE if (i + j) % 3 == 0 else FE2, 0.3)
    C0 = A(0, 11.0, 0) + o * 0.8; g.posa('cin', torn([(0, -0.8), (5.5, -0.8), (5.8, 0), (5.5, 0.8), (0, 0.8)], C0).escala((1, 1, 0.92), C0), OR, w=0.95, brill=0.55, res=0.12, pell=dor); p, n = toca(tors.infla(0.6), C0, (0, 0, -1)); g.posa('ros', placa([((2.7 if i % 4 == 0 else 1.6 if i % 2 == 0 else 0.85) * np.cos(np.pi * i / 8 + np.pi / 2), (2.7 if i % 4 == 0 else 1.6 if i % 2 == 0 else 0.85) * np.sin(np.pi * i / 8 + np.pi / 2)) for i in range(16)], 0.7, p + n * 0.4, base((0, 1, 0), n), r=0.05, bisell=0.25), '#ffe0a0', w=0.85, brill=0.6, res=0.08); g.posa('roc', esfera(p + n * 0.9, 0.62), CRE, w=0.6, emet=0.5, res=0.06)
    cc = A(0.3, 26.4, 1.6) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -12), f=rot((0, 0, 1), 13), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 27) @ rot((1, 0, 0), tria(pose, q=3, a=0, f=-10, c=3, d=4)); cap_penell(g, cc, T, pose, 1.0, z)
    def ala(n, sh, co, m, s):
        """Les ales fan de mànigues: plomes llargues que pengen del braç."""
        for i, t in enumerate(np.linspace(0.05, 0.95, 6)): p = sh + (co - sh) * min(1, t * 1.5) + (m - co) * max(0, t * 1.5 - 1); ploma(g, 'al%s%d' % (n, i), p + A(0, 0.8, 0.9), A(0.30 * s * (1 - t) + 0.12 * s + z * 0.05, -1, -0.16), (0.3 * s, 0.1, 1), 8.6 - 3.2 * t, 1.65, 90 + i + (9 if s > 0 else 0), 0.85)
        for i, t in enumerate(np.linspace(0.0, 0.7, 4)): p = sh + (co - sh) * t; ploma(g, 'am%s%d' % (n, i), p + A(0.2 * s, 2.0, 1.4), A(0.5 * s, -1, 0.1), (0.35 * s, 0.35, 1), 4.6, 1.5, 120 + i, 0.8, FE3, FE)
    sh = A(6.0, 17.6, 0.8) + o; co, m, d = gest(pose, q=((11.8, 13.8, 2.8), (14.0, 14.6, 7.8), (0.08, 1, -0.04)), a=((13.0, 17.4, 1.6), (17.0, 18.2, 6.0), (1.0, 0.55, 0.3)), f=((12.2, 14.8, 1.4), (15.8, 15.6, 5.0), (0.55, 1, 0)), c=((11.6, 13.4, 2.2), (13.6, 14.0, 7.0), (0.15, 1, -0.04)), d=((12.0, 14.0, 3.8), (14.2, 15.2, 8.6), (0.02, 1, -0.04))); co, m = co + o, m + o; d /= np.linalg.norm(d); llança(g, m, d, 17.5 if pose != 'a' else 14.0, (0.12, 0.04, 1)); wr = puny(g, 'm1', m, d, m - co, BEC, 0.66, 1.35, ma=-1, w=0.95); g.posa('b1', U(con(sh, co, 2.3, 1.8), con(co, wr, 1.8, 1.4), k=0.6), FE, w=1.0, res=0.13, brill=0.4, pell=fer); ala('d', sh, co, m, 1)
    # l'altra mà: un dit enlaire, per saber d'on ve
    sh = A(-6.0, 17.6, 0.8) + o; co, m, d = gest(pose, q=((-12.0, 14.6, 1.8), (-13.0, 19.4, 5.8), (0.10, 1, 0.12)), a=((-13.0, 16.6, 0.0), (-17.4, 18.0, 3.0), (-0.75, 0.9, 0.1)), f=((-12.4, 15.4, 0.8), (-15.4, 19.6, 3.4), (-0.35, 1, 0)), c=((-11.8, 14.4, 2.6), (-12.6, 19.0, 6.6), (0.14, 1, 0.12)), d=((-12.2, 14.8, 1.0), (-13.6, 19.8, 5.0), (0.04, 1, 0.12))); co, m = co + o, m + o; d /= np.linalg.norm(d); wr = puny(g, 'm2', m, np.cross(d, A(0, 0, 1)) + A(0, 0, 0.1), d, BEC, 0.3, 1.3, ma=1, w=0.95); dit(g, 'dt', corba([m + d * 1.2 + A(1.0, 0, 0.3), m + d * 3.6 + A(1.2, 0, 0.5), m + d * 6.2 + A(1.1, 0, 0.2)], pas=5), 0.95, 0.72, BEC, urpa='#2e2c3c', w=0.85, brill=0.4); g.posa('b2', U(con(sh, co, 2.3, 1.8), con(co, wr, 1.8, 1.4), k=0.6), FE, w=1.0, res=0.13, brill=0.4, pell=fer); ala('e', sh, co, m, -1)
    e = m + d * 6.4; [g.posa('vn%d' % i, tubm(corba([e + A(x0, y0, 0.6), e + A(x0 + 2.6, y0 + 0.9, 0.6), e + A(x0 + 4.6, y0 + 0.2, 0.6), e + A(x0 + 4.4, y0 - 0.9, 0.6)], pas=6), np.concatenate([np.linspace(0.05, 0.30, 10), np.linspace(0.30, 0.10, 9)]), 6), '#dff8f4', w=0.35, emet=0.9, ombra=0) for i, (x0, y0) in enumerate(((-3.4, 1.6), (-4.6, 3.6)))]; g.fanal(cc + A(6, 0, 9), LL, 0.35, 11); return g

NOMS = {'penell': '', 'penell_a': 'a', 'penell_f': 'f', 'penell_c': 'c', 'penell_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
