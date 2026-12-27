# La Guilla: lladre de foc follet. En va robar un i no el pot amagar: li crema a la punta de la cua. Per això ja no fuig; ara planta cara.
import sys
from heroi import *
TAR, TAR2, CREM, CREM2, NEG, CUIR, CUIR2, REV, BOT, TEAL, TEAL2, OR, ACER, LL = '#d8692a', '#a8431c', '#efe2c8', '#c9b08c', '#2a1d20', '#5a2f44', '#341c30', '#1c141a', '#4b3127', '#2f9a92', '#1a5a60', '#d6a548', '#9aa3b4', '#ffc24a'
FOC = ('#ff9a2a', '#ffd76a', '#fff6d0')
pelt = lambda V, N: hexa(TAR) + (hexa(TAR2) - hexa(TAR)) * st(0.0, 0.45, soroll3(V * A(0.5, 0.35, 0.5), 3))[:, None]

def cap_guilla(g, c, T, cara=''):
    q = lambda *v: c + T @ A(*v); cr = U(ovoide(q(0, 0.2, -0.4), (5.2, 4.4, 4.6), T), con(q(0, -1.0, 2.6), q(0, -2.0, 8.4), 2.75, 1.15), con(q(0, 1.2, 2.2), q(0, -0.6, 6.0), 1.5, 0.8), k=1.3)
    cr = U(cr, *[con(q(3.6 * s, -0.8, 0.2), q(7.8 * s, -2.6 , -1.4), 2.3, 0.25) for s in (-1, 1)], *[con(q(3.0 * s, -2.2, 0.6), q(5.9 * s, -5.4, -0.4), 2.0, 0.25) for s in (-1, 1)], *[con(q(2.6 * s, 2.0, 2.9), q(4.0 * s, 2.7, 1.0), 0.9, 0.6) for s in (-1, 1)], k=0.8)
    def pell(V, N):
        L = (V - c) @ T; x, y, z = np.abs(L[:, 0]), L[:, 1], L[:, 2]; n = soroll3(V * 0.9, 5) * 0.5
        bl = st(0.3, -0.5, y + 1.5 - 0.30 * x * (z < 3.5) + 0.12 * (z - 3) + n)[:, None]; C = pelt(V, N); C = C * (1 - bl) + hexa(CREM) * bl; m = (st(2.6, 1.3, np.hypot(x - 2.25, (y - 0.75) * 1.25)) * st(1.0, 2.4, z))[:, None]; return C * (1 - m) + hexa(NEG) * m
    g.posa('cap', cr, TAR, w=1.15, res=0.14, pell=pell); g.posa('nas', ovoide(q(0, -1.35, 9.1), (1.05, 0.85, 0.8), T), '#17101a', w=0.9, brill=0.6, res=0.08)
    # orelles enormes, amb la punta negra
    for s in (-1, 1):
        R = T @ rot((0, 0, 1), -17 * s) @ rot((0, 1, 0), 14 * s) @ rot((1, 0, 0), -6); o = q(3.1 * s, 3.0, -0.8); w = lambda x, y, z=0: o + R @ A(x, y, z)
        F = np.array([(-2.6, -0.8), (-2.9, 1.8), (-1.8, 5.4), (0.2 * s, 9.6), (1.8, 5.4), (2.9, 1.8), (2.6, -0.8)]); g.posa('or%d' % s, placa(F, 1.05, o, R, r=0.12, bisell=0.5), TAR, w=1.1, res=0.13, pell=lambda V, N, o=o, R=R: (lambda y: pelt(V, N) * (1 - y) + hexa(NEG) * y)(st(4.6, 6.0, ((V - o) @ R)[:, 1] + soroll3(V, 7))[:, None]))
        g.posa('oi%d' % s, placa(F * A(0.62, 0.7) + A(0, 0.3), 0.3, w(0, 0, 0.95), R, r=0.05), '#43222a', w=0.6, res=0.12); [fulles(g, 'pe%d%d' % (s, i), w(x, -0.4, 1.15), R @ A(x * 0.12, 1, 0), R @ A(0, 0, 1), [(-0.55, 0), (0, l), (0.55, 0)], 0.16, CREM, w=0.45, res=0.09) for i, (x, l) in enumerate(((-0.9, 3.0), (0.2, 3.8), (1.1, 2.6)))]
    # ulls d'or, molt oblics; ferida, ben tancats
    for s in (-1, 1):
        p, n = toca(cr, q((2.2 if s < 0 else 1.75) * s, 0.75, 0), T @ A(-0.18 * s, -0.12, -1)); B = base(T @ A(0, 1, 0), n)
        P = [(-1.45, 0.95), (0.35, 0.35), (1.25, -0.5), (0.3, -0.72), (-0.9, -0.2)] if cara != 'f' else [(-1.3, 0.75), (1.1, 0.12), (-1.3, -0.65), (-1.15, -0.25), (0.2, 0.08), (-1.15, 0.4)]
        g.posa('ull%d' % s, placa([(x * -s * (1.25 if s < 0 else 0.8), y * 1.25) for x, y in P][::1 if s < 0 else -1], 0.16, p + n * 0.12, B, r=0.03), '#ffd25a', w=0, emet=1, res=0.06, ombra=0); g.glow(p + n * 0.6, 2.4, LL, 0.45)
        if cara != 'f': g.posa('pup%d' % s, ovoide(p + n * 0.34 + B @ A(-0.12 * -s, 0.02, 0), (0.2, 0.62, 0.12), B), '#2a1206', w=0, emet=1, res=0.05, ombra=0)
    for s in (-1, 1): g.raya([toca(cr, q(s * x, y, z), T @ A(-0.6 * s, 0.1, -0.4))[0] for x, y, z in ((0.3, -2.9, 8.0), (1.0, -2.85, 6.4), (1.7, -2.3, 4.8), (2.4, -1.7, 3.8))], 0.4, marge=1.0)
    return q

def cua(g, P, r=4.7, flam=1.0):
    """La cua: gruixuda, a flocs, i la punta encesa."""
    C = corba(P, pas=14); n = len(C); t = np.linspace(0, 1, n); R = r * np.interp(t, [0, 0.12, 0.42, 0.62, 0.8, 0.92, 1], [0.26, 0.5, 1.02, 1.0, 0.7, 0.36, 0.1]); D = np.gradient(C, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; vis = g.R.T @ A(0, 0, 1)
    fl = []; rn = np.random.default_rng(4)
    for i in range(int(n * 0.14), n - 3, 5):
        X = np.cross(D[i], vis); X /= np.linalg.norm(X)
        for s in (-1, 1): a = C[i] + X * s * R[i] * 0.72; fl.append(con(a, a + X * s * R[i] * 0.62 + D[i] * R[i] * rn.uniform(0.75, 1.05), R[i] * 0.42, 0.12))
    cos = U(*[con(C[i], C[min(i + 2, n - 1)], R[i], R[min(i + 2, n - 1)]) for i in range(0, n - 1, 2)], *fl, k=0.7); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; L /= L[-1]
    def pell(V, N):
        d = ((V[:, None, :].astype('f4') - C[None].astype('f4')) ** 2).sum(2); w_ = np.exp(-(d - d.min(1)[:, None]) / 6.0); u = (w_ * L[None]).sum(1) / w_.sum(1) + soroll3(V * 0.7, 8) * 0.10; a = st(0.60, 0.66, u)[:, None]; b = st(0.80, 0.93, u)[:, None]; W = hexa(CREM) + (hexa(CREM2) - hexa(CREM)) * st(0.05, 0.4, soroll3(V * 0.5, 6))[:, None]; K = pelt(V, N) * (1 - a) + W * a; return K * (1 - b) + hexa('#ffdc7a') * b
    g.posa('cua', cos, TAR, w=1.2, res=0.17, pell=pell)
    for k, (i0, i1, x) in enumerate(((0.2, 0.42, 0.3), (0.34, 0.58, -0.35), (0.5, 0.74, 0.25), (0.62, 0.84, -0.2))):
        I = np.arange(int(n * i0), int(n * i1), 2); X = np.cross(D[I], vis); X /= np.linalg.norm(X, axis=1)[:, None]; g.raya([toca(cos, C[i] + X[j] * R[i] * x, -vis)[0] for j, i in enumerate(I)], 0.42, marge=0.9)
    p = C[-1]; h = 11.5 * flam; flama3(g, 'fc', C[-6] - A(0, 0.6, 0) + vis * 1.7, h, FOC, 1.0, 0.16); g.glow(p + A(0, h * 0.3, 1), h * 1.1, LL, 0.5); g.fanal(p + vis * 2 + A(0, 1, 0), '#ffb03c', 1.0, 12.0)

def fes(pose=''):
    g = Figura(gir=-27, cap=8, U=62, y0=49.5, alt=55.5); dz = tria(pose, q=0, a=0.8, f=-1.8, c=0.5, d=0.5); dy = tria(pose, q=0, a=-1.6, f=-0.8, c=-0.5, d=-0.5); dx = tria(pose, q=0, a=0.9, f=-1.9); o = A(dx, dy, dz)
    z = tria(pose, q=0, a=2.4, f=-2.6, c=0.7, d=-0.7); cua(g, [A(-1.6, 9.6, -3.0) + o, A(-7.4, 6.4, -5.4) + o * 0.6, A(-14.2, 9.6 + z * 0.3, -6.4), A(-16.4, 18.0 + z * 0.6, -6.0), A(-12.6 - z * 0.4, 25.0 + z, -5.0), A(-12.4 - z * 0.8, 31.0 + z, -4.4)], 4.6, tria(pose, q=1.0, a=1.3, f=0.65))
    botes(g, pose, (2.4, 9.4 + dy, 0), BOT, 1.7, 3.6, 3.6, 4.6, '#574a4c', r=(2.7, 2.1), doblec='#6d4a38')
    g.posa('culot', U(ovoide(A(0, 9.6, 0) + o * 0.5, (4.3, 2.6, 3.4)), *[con(A(2.3 * s, 9.0, 0) + o * 0.5, p * A(1, 0, 1) * 0.85 + A(0, 5.2, 0), 2.7, 2.4) for s, (p, _, _) in zip((-1, 1), peus(pose, 3.6, 4.6))], k=0.9), '#574a4c', w=1.0, res=0.14, pell=drap('#574a4c', '#3a3038', 3))
    # jaqueta curta de cuir, oberta, i la camisa
    tors = U(ovoide(A(0, 15.6, 0) + o, (4.7, 4.3, 3.7)), ovoide(A(0, 11.8, 0) + o * 0.7, (3.9, 2.8, 3.2)), k=1.6); g.posa('camisa', tors, '#e2d3b8', w=1.0, res=0.14, pell=drap('#e2d3b8', '#b89f82', 5))
    J = treu(U(tors.infla(0.55), con(A(-3.6, 18.0, 0) + o, A(-5.6, 17.2, 0.4) + o, 2.2, 2.4), con(A(3.6, 18.0, 0) + o, A(5.6, 17.2, 0.4) + o, 2.2, 2.4), k=0.9), caixa(A(0, 15, 5.4) + o, (2.5, 8, 4.0), 0.6)); g.posa('jaq', comu(J, pla(A(0, 11.4, 0) + o, (0, -1, 0)), 0.2), CUIR, w=1.1, res=0.14, rev=REV, pell=drap(CUIR, CUIR2, 6))
    Gf = vestit(U(tors.infla(0.5), *[con(A(2.4 * s, 9.4, 0) + o * 0.5, p * A(1, 0, 1) + A(0, 4, 0), 2.9, 3.0) for s, (p, _, _) in zip((-1, 1), peus(pose, 3.6, 4.6))], k=0.8), 12.4 + dy, 5.2, (4.6, 3.9), (8.8, 7.6), (dx * 0.7, dz * 0.7), (-0.8, -0.8), 0.8, 6, nu=62, nv=22, s=4, a0=44, a1=316, vent=(-7, 0, -4), passos=180); g.posa('fald', graella(esparraca(fina(Gf, 4), 0.26, 8, 7)), CUIR, rev='#6a2f28', w=1.1, plec=0.36, pell=drap(CUIR, CUIR2, 7))
    C = A(0, 11.8, 0) + o * 0.8; g.posa('faixa', torn([(0, -1.3), (4.5, -1.3), (4.9, 0), (4.5, 1.3), (0, 1.3)], C).escala((1, 1, 0.86), C), TEAL, w=0.95, res=0.13, pell=drap(TEAL, TEAL2, 5, 0.6)); p, n = toca(tors.infla(1.0), C + A(0.4, 0, 0), (0, 0, -1)); g.posa('siv', ovoide(p + n * 0.25, (1.5, 1.35, 0.5), base((0, 1, 0), n)), OR, w=0.9, brill=0.5, res=0.09)
    # bufanda
    cc = A(0.2, 20.2, 0.8) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), 3), a=rot((0, 0, 1), -9), f=rot((0, 0, 1), 13), c=rot((0, 0, 1), -2), d=rot((0, 0, 1), 2)) @ rot((0, 1, 0), 9) @ rot((1, 0, 0), tria(pose, q=4, a=8, f=-8))
    for i, (y, r, k_, f) in enumerate(((-0.6, 4.5, 1.5, 0.0), (1.0, 3.9, 1.35, 1.7))): t = np.linspace(0, 2 * np.pi, 49); g.posa('buf%d' % i, tubm(np.array([cc + A(r * np.sin(a), y + 0.45 * np.sin(2 * a + f) - 0.4 * np.cos(a), r * 0.88 * np.cos(a)) for a in t]), k_ * (1 + 0.10 * np.sin(5 * t + f)), 11), TEAL, w=1.05, pell=drap(TEAL, TEAL2, 5 + i, 0.6))
    cinta_vent(g, 'cu0', [cc + A(2.2, -0.8, 3.6), cc + A(2.9, -4.0, 4.6), cc + A(2.2 - z * 0.3, -7.4, 4.8), cc + A(3.2 - z * 0.5, -10.4, 5.4)], 1.5, TEAL, TEAL2, 2, 0.25)
    cap_guilla(g, cc + T @ A(0.2, 6.6, 1.0), T, pose)
    # el braç de l'espasa i un simitarra ample
    sh, co, m, d = A(5.8, 17.2, 0.8) + o, *(A(*v) for v in tria(pose, q=((10.0, 12.4, 3.6), (13.0, 13.6, 8.0), (0.36, 1, -0.06)), a=((10.6, 17.6, 1.6), (14.4, 21.0, 5.4), (-0.62, 1, -0.30)), f=((10.2, 12.6, 2.2), (13.8, 12.0, 6.2), (0.95, 0.42, 0)), c=((9.8, 12.2, 2.8), (12.8, 13.0, 7.0), (0.42, 1, -0.06)), d=((10.0, 12.6, 4.4), (12.8, 14.0, 9.0), (0.30, 1, -0.06)))); co = co + o; m = m + o; d /= np.linalg.norm(d)
    B = base(d, (-0.30, 0.05, 1)); W = lambda x, y, z=0: m + B @ A(x, y, z); fl_ = np.array([(-1.3, 2.4), (-1.8, 6.5), (-2.3, 11.0), (-2.0, 15.4), (0.4, 19.8), (4.8, 23.0), (4.3, 18.0), (3.0, 13.8), (2.1, 9.0), (1.5, 5.2), (1.3, 2.4)])
    g.posa('fulla', placa(fl_, 0.62, m, B, r=0.05, bisell=0.42), ACER, w=1.15, brill=0.55, res=0.14, pell=lambda V, N: (lambda f: hexa('#5d6578') * (1 - f) + hexa('#dbe4f0') * f)(st(-0.15, 0.45, soroll3(V * A(0.4, 0.25, 0.4), 5) + 0.22)[:, None]))
    g.posa('gua', U(con(W(-2.7, 2.2), W(2.7, 2.2), 0.72, 0.72), ovoide(W(0, 2.2), (1.3, 0.9, 1.0), B), k=0.4), OR, w=0.95, brill=0.5, res=0.1); g.posa('man', con(W(0, -2.6), W(0, 2.0), 0.72, 0.72), '#5a2f2a', w=0.8, res=0.12); g.posa('pom', esfera(W(0, -3.3), 1.05), OR, w=0.9, brill=0.5, res=0.1)
    wr = puny(g, 'm1', m, d, m - co, '#7a4a34', 0.72, 1.4, ma=-1, w=0.9); maniga(g, 'b1', sh, co, wr, CUIR, (2.5, 2.1, 1.9, 2.5), REV, drap(CUIR, CUIR2, 12))
    # l'altra mà, a la cintura; atacant, estesa enrere
    sh, co, m = A(-5.8, 17.2, 0.6) + o, *(A(*v) + o for v in tria(pose, q=((-10.2, 12.6, 1.0), (-6.0, 11.0, 4.2)), a=((-10.4, 15.0, 2.0), (-14.0, 13.6, 5.0)), f=((-10.0, 14.6, 2.6), (-11.6, 18.6, 6.4)), c=((-9.8, 12.6, 3.0), (-9.6, 11.4, 7.6)), d=((-10.2, 13.0, -0.6), (-11.0, 9.8, 2.4))))
    u = m - co; u /= np.linalg.norm(u); maniga(g, 'b2', sh, co, m, CUIR, (2.5, 2.1, 1.9, 2.4), REV, drap(CUIR, CUIR2, 13)); q_ = marca(g)
    if pose in ('', 'c', 'd'): puny(g, 'm2', m + u * 2.2, np.cross(u, A(0.2, 0.3, 1)), u, '#7a4a34', 0.35, 1.3, w=0.9)
    else: ma(g, 'm2', m + u * 0.2, u, A(-0.2, 0.5, 1), '#7a4a34', 1.3, 0.35, 18, polze=1, w=0.9)
    return g

NOMS = {'guilla': '', 'guilla_a': 'a', 'guilla_f': 'f', 'guilla_c': 'c', 'guilla_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
