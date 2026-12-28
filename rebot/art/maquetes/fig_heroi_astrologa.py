# L'Astròloga: va mirar un eclipsi més estona de la que calia, i l'eclipsi s'hi va quedar. Ara és ella qui diu quan es fa fosc.
import sys
from heroi import *
ROB, ROB2, ROB3, FOL, NIT, NIT2, OR, OR2, OR3, LL, LLB, MAN, MAN2, ACE, ACE2 = '#34265e', '#130c26', '#54409a', '#6a2350', '#1b1230', '#07040f', '#dca54a', '#7e4a26', '#fff0b8', '#ffb43c', '#fff8dc', '#40303a', '#1c141e', '#d9c9a0', '#6e5a4a'
SOL = ('#f07a1c', '#ffc448', '#fff6c8')
nit = lambda s: drap(ROB, ROB2, s, 0.5, -0.05, 0.4); dor = taques(OR, OR2, 1.5, 0.2, 3)

def estrella(g, nom, c, r, col=LLB, puntes=4, gir=0.0, prim=0.26, z=0.0):
    B = g.R.T @ rot((0, 0, 1), gir); g.posa(nom, placa([((r if i % 2 == 0 else r * prim) * np.sin(np.pi * i / puntes), (r if i % 2 == 0 else r * prim) * np.cos(np.pi * i / puntes)) for i in range(2 * puntes)][::-1], 0.10, np.asarray(c, float) + B @ A(0, 0, z), B, r=0.02), col, w=0, emet=1, ombra=0, res=0.05)

def planeta(g, nom, c, r, c1, c2, s=1, anell=None):
    g.posa(nom, esfera(c, r), c1, w=0.95, res=0.09, brill=0.5, pell=lambda V, N: hexa(c1) + (hexa(c2) - hexa(c1)) * st(0.0, 0.25, np.sin((V[:, 1] - c[1]) * 2.6 / r + 1.6 * soroll3(V * 0.9, s)))[:, None])
    if anell: g.posa(nom + 'a', aro(c, r * 1.45, r * 1.95, 0.16, rot((0, 0, 1), -22) @ rot((1, 0, 0), 18), 0.05), anell, w=0.7, brill=0.4, res=0.08)

# els planetes i l'estel que la volten a L'Eixam (vegeu fig_trets2.py)
def estel(g, nom, c, r, col=LL, B=None, em=1.0, w=0.7): B = B if B is not None else np.eye(3); g.posa(nom, placa([((r if i % 2 == 0 else r * 0.36) * np.cos(np.pi / 2 + np.pi * i / 4), (r if i % 2 == 0 else r * 0.36) * np.sin(np.pi / 2 + np.pi * i / 4)) for i in range(8)], r * 0.32, c, B, r=0.05, bisell=r * 0.12), col, w=w, emet=em, ombra=0, res=max(0.05, r * 0.06)); g.glow(c, r * 2.4, col, 0.45)

def astre(g, nom, c, r, cols, s=1, anell=None, T=None, w=1.0):
    """Un planeta petit, amb bandes, cràters i, si en té, anell."""
    T = T if T is not None else rot((0, 0, 1), 24); g.posa(nom, esfera(c, r), cols[0], w=w, res=0.08, emet=0.30, pell=lambda V, N: (lambda L, b: hexa(cols[0]) + (hexa(cols[1]) - hexa(cols[0])) * st(0.0, 0.35, b)[:, None] + (hexa(cols[2]) - hexa(cols[0])) * (st(0.35, 0.8, N[:, 1] - N[:, 0] * 0.5) * 0.7)[:, None])((V - c) @ T, np.sin(((V - c) @ T)[:, 1] / r * 6 + 1.2 * soroll3(V * 0.9, s))))
    if anell: g.posa(nom + 'a', aro(c, r * 1.35, r * 1.95, r * 0.14, T @ rot((1, 0, 0), 16), 0.05), anell, w=0.75, emet=0.35, res=0.08)
    g.glow(c, r * 2.0, cols[2], 0.30)

def cap_eclipsi(g, cc, T, cara='', k=1.0, fo=1.0, z=0.0):
    """La lluna negra davant del sol: un tall de llum en un costat, dos ulls i la corona que crema al darrere."""
    h = lambda *v: cc + T @ (A(*v) * k); R = 6.1 * k; B = g.R.T; R_ = np.random.default_rng(5)
    for j, (col, r0, L, n, gi) in enumerate(((SOL[0], 6.0, 9.0, 13, 0.0), (SOL[1], 5.9, 5.8, 13, 0.11), (SOL[2], 5.9, 2.6, 13, 0.0))):
        P = []
        for i in range(n):
            a = 2 * np.pi * i / n + gi; l = L * (1.0 if i % 2 == 0 else 0.55) * (1 + R_.uniform(-0.12, 0.12)) * fo; w_ = np.pi / n; P += [((r0 + 0.35) * k * np.sin(a - w_), (r0 + 0.35) * k * np.cos(a - w_)), ((r0 + l * 0.42) * k * np.sin(a - w_ * 0.42), (r0 + l * 0.42) * k * np.cos(a - w_ * 0.42)), ((r0 + l) * k * np.sin(a + w_ * 0.45), (r0 + l) * k * np.cos(a + w_ * 0.45)), ((r0 + l * 0.35) * k * np.sin(a + w_ * 0.40), (r0 + l * 0.35) * k * np.cos(a + w_ * 0.40))]
        g.posa('sol%d' % j, placa(P[::-1], 0.12, cc + B @ A(0, 0, -5.0 + 0.3 * j), B, r=0.03), col, w=0, emet=1, ombra=0, res=0.13)
    lc = B @ A(-0.90, 0.40, 0.12); lc = lc / np.linalg.norm(lc)
    def lluna(V, N):
        L = (V - cc) / R; t = L @ lc; C = hexa(NIT) + (hexa('#4a2f7a') - hexa(NIT)) * (st(-0.1, 0.35, soroll3(L * 3.0, 6)) * st(-0.3, 0.8, t) * 0.7)[:, None]; cr = st(0.66, 0.70, t + 0.02 * soroll3(L * 6, 2)); C = C + (hexa('#ffcf6a') - C) * cr[:, None]; return C + (hexa(LLB) - C) * (st(0.76, 0.86, t))[:, None]
    g.posa('llu', esfera(cc, R), NIT, w=1.15, res=0.13, emet=0.75, ombra=0, pell=lluna)
    a = {'f': 0.45, 'a': 1.2}.get(cara, 1.0)
    for s in (-1, 1):
        p = h(2.25 * s, 0.2, 5.75); Bu = base(T @ rot((0, 0, 1), 28 * s) @ A(0, 1, 0), T @ A(0.34 * s, 0.02, 1))
        for j, (e, col) in enumerate(((1.0, SOL[1]), (0.62, LLB))): g.posa('ul%d%d' % (s, j), placa([(x * e * k, y * e * k * a) for x, y in ((-2.1, 0.0), (-0.6, 0.62), (0.8, 0.62), (2.1, 0.0), (0.7, -0.9), (-0.7, -0.9))][::-1], 0.14, p + Bu @ A(0, 0, 0.12 * j), Bu, r=0.03, suau=False), col, w=0, emet=1, ombra=0, res=0.06)
        g.glow(p + T @ A(0, 0, 0.8), 3.2 * k, LL, 0.6)
    estrella(g, 'fr', h(0.1, 3.3, 5.35), 1.35 * k, LLB, 4, 0, 0.24, 0.4); [estrella(g, 'es%d' % i, h(x, y, np.sqrt(max(0.1, 36.5 - x * x - y * y))), r * k, '#c8b4ff', 4, 0, 0.3, 0.3) for i, (x, y, r) in enumerate(((3.6, 2.6, 0.5), (1.6, -2.6, 0.45), (4.0, -1.6, 0.38), (-1.0, -3.6, 0.42), (1.9, 4.6, 0.34)))]
    g.glow(cc, 15.5 * k, LL, 0.42); g.fanal(h(0, 0, 11), LL, 0.55, 14 * k); g.fanal(h(0, -7, 6), LL, 0.6, 11 * k)
    # l'esfera armil·lar: un cèrcol de llautó amb tres mons
    Ra = T @ rot((0, 0, 1), -15 + z) @ rot((1, 0, 0), 24); g.posa('arm', aro(cc + T @ A(0, -2.0, 0) * k, 11.0 * k, 12.0 * k, 0.42 * k, Ra, 0.12), OR, w=1.0, brill=0.6, res=0.13, pell=dor); q = lambda an, r=11.5: cc + T @ A(0, -2.0, 0) * k + Ra @ A(r * np.sin(an), 0, r * np.cos(an)) * k
    planeta(g, 'pa', q(np.radians(-58 + z * 3)), 2.0 * k, '#4a86d8', '#1c2f72', 3, OR); planeta(g, 'pb', q(np.radians(66 + z * 3)), 1.55 * k, '#d8573a', '#6a1c26', 5); planeta(g, 'pc', q(np.radians(152 + z * 3)), 1.5 * k, '#d8ccb8', '#7a6e84', 7); return h

def ceptre(g, m, d, L, n):
    """El ceptre: una lluna de tall amb l'última estrella que li queda penjada a dins."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, zz=0.0: m + B @ A(x, y, zz); g.posa('va', tubm(corba([w_(0, -14.5), w_(0.2, -5), w_(-0.2, 4), w_(0, L)], pas=9), 0.72, 11), MAN, w=1.0, pell=taques(MAN, MAN2, 1.8, 0.2, 4, 0.12, (0.6, 2.0, 0.6))); g.posa('vp', con(w_(0, -13.2), w_(0, -17.0), 1.0, 0.1), OR, w=0.95, brill=0.6, res=0.1, pell=dor); g.posa('vn', torn([(0, -2.0), (1.1, -2.0), (1.5, -1.2), (1.0, 0.0), (1.7, 0.9), (1.2, 2.0), (0, 2.1)], w_(0, L), B), OR, w=0.95, brill=0.6, res=0.1, pell=dor)
    c = w_(0, L + 8.4); ex = [(7.4 * np.sin(a), 7.4 * np.cos(a)) for a in np.radians(np.linspace(24, 336, 26))]; en = [(5.5 * np.sin(a), 5.5 * np.cos(a) + 1.7) for a in np.radians(np.linspace(331, 29, 24))]; g.posa('lu', placa((ex + en)[::-1], 0.65, c, B, r=0.05, bisell=0.55), OR3, w=1.15, brill=0.8, res=0.12, pell=lambda V, N: (lambda C: C + (hexa('#fff8e0') - C) * (st(0.25, 0.8, 1 - np.abs(N @ B[:, 2])) * 0.8)[:, None])(taques('#e0b45c', '#8a5226', 2.2, 0.16, 4, 0.2)(V, N)))
    e = c + B @ A(0, 2.2, 0.3); [estrella(g, 'ce%d' % j, e, r, col, 4, 0, 0.30, 0.3 * j) for j, (r, col) in enumerate(((4.6, SOL[1]), (3.0, SOL[2])))]; g.glow(e, 8.5, LL, 0.6); g.fanal(e + A(0, 0, 4), LL, 0.7, 10); return c

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=96, y0=70, alt=76); o = cosse(pose, a=(0.9, -0.3, 0.9)); z = tria(pose, q=0, a=-3.0, f=3.0, c=-1.4, d=1.0)
    tors = U(ovoide(A(0, 16.4, 0) + o, (5.0, 5.4, 4.2)), ovoide(A(0, 11.4, 0) + o * 0.7, (4.4, 3.4, 3.9)), k=1.6); est = lambda b, q=0.60: lambda V, N: (lambda C: C + (hexa('#ffdf8a') - C) * (st(q, q + 0.04, soroll3(V * A(2.6, 2.6, 2.6), 11)))[:, None])(b(V, N)); g.posa('tors', tors, NIT, w=1.05, res=0.13, pell=est(drap('#2a1c4c', NIT2, 4), 0.60))
    # la faldilla de nit, i a sobre la túnica oberta amb la vora d'or
    G = vestit(U(tors.infla(0.2), ovoide(A(0, 8.4, 0) + o * 0.5, (5.0, 4.2, 4.8)), k=1.5), 12.4 + o[1], 0.6, (4.3, 3.9), (11.0, 9.2), (o[0] * 0.8, o[2] * 0.8), (z * 0.7, 0.4), 1.0, 8, nu=90, nv=30, s=5, vent=(z * 1.8, 0, -1.2), passos=190); g.posa('fald', graella(esparraca(fina(G, 4, True), 0.10, 9, 5, True), True), NIT, rev=FOL, w=1.2, plec=0.34, pell=est(drap('#2a1c4c', NIT2, 6), 0.58))
    C0 = A(0, 12.4, 0) + o * 0.8; g.posa('cin', torn([(0, -1.0), (4.6, -1.0), (4.95, 0), (4.6, 1.0), (0, 1.0)], C0).escala((1, 1, 0.9), C0), OR, w=0.95, brill=0.55, res=0.12, pell=dor); p, n = toca(tors.infla(0.9), C0, (0, 0, -1)); Bs = base((0, 1, 0), n); g.posa('sol_', placa([((2.7 if i % 2 == 0 else 1.75) * np.sin(np.pi * i / 8), (2.7 if i % 2 == 0 else 1.75) * np.cos(np.pi * i / 8)) for i in range(16)][::-1], 0.3, p + n * 0.3, Bs, r=0.05, bisell=0.2), OR, w=0.9, brill=0.6, res=0.08, pell=dor); g.posa('solc', ovoide(p + n * 0.75, (1.1, 1.1, 0.4), Bs), NIT2, w=0.7, res=0.07, brill=0.8)
    esq = U(tors.infla(0.6), con(A(-2, 20.2, -0.3) + o, A(-7.0, 19.4, 0) + o, 2.4, 2.9), con(A(2, 20.2, -0.3) + o, A(7.0, 19.4, 0) + o, 2.4, 2.9), k=1.2); Gc = fina(vestit(esq, 21.8 + o[1], 0.8, (4.4, 4.0), (16.8, 13.0), (o[0], o[2] - 0.3), (o[0] - 0.8 + z * 0.8, o[2] - 2.0), 1.3, 7, nu=84, nv=34, s=12, a0=34, a1=326, vent=(z * 2.4 - 1.4, 0.8, -4), passos=210), 4); Gc = np.asarray(esparraca(Gc, 0.10, 11, 6)); g.posa('capa', graella(Gc), ROB, rev=FOL, w=1.25, plec=0.36, pell=nit(8))
    for i, P in enumerate((Gc[0], Gc[-1])): P = np.asarray(P); g.posa('vo%d' % i, tubm(P[2:], 0.42, 7), OR, w=0.8, brill=0.6, pell=dor)
    # el coll, alt i de dues puntes
    for s in (-1, 1):
        L = [(20.2, 5.6, 28), (21.4, 6.4, 62), (22.0, 7.4, 104), (21.6, 7.2, 150)]; R1 = np.array([A(s * r * np.sin(np.radians(a)), y, r * 0.86 * np.cos(np.radians(a)) + 0.2) + o for y, r, a in L]); up = np.array([A(1.4 * s, 1.4, 1.0), A(3.6 * s, 7.4, 1.6), A(3.6 * s, 6.4, -0.6), A(1.6 * s, 4.0, -1.8)]); a_, b_ = corba(list(R1), pas=6), corba(list(R1 + up), pas=6); G_ = np.stack([a_ + (b_ - a_) * t + A(0.5 * s, 0, 0) * np.sin(np.pi * t) for t in np.linspace(0, 1, 10)], 0); g.posa('co%d' % s, graella(G_), ROB3, rev=FOL, w=1.1, plec=0.3, pell=drap(ROB3, ROB, 9 + s, 0.6)); g.posa('cv%d' % s, tubm(b_, 0.40, 7), OR, w=0.8, brill=0.6, pell=dor)
    g.posa('cll', torn([(2.0, 19.6), (3.6, 19.8), (3.2, 21.4), (2.6, 23.6), (1.8, 23.6)], A(0.1, 0, 0.2) + o * A(1.05, 1, 1.05)), OR, w=0.95, brill=0.6, res=0.11, pell=dor)
    cc = A(0.2, 30.4, 1.2) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -5), a=rot((0, 0, 1), -10), f=rot((0, 0, 1), 14), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -3)) @ rot((0, 1, 0), 9) @ rot((1, 0, 0), tria(pose, q=7, a=4, f=-8, c=7, d=7)); cap_eclipsi(g, cc, T, pose, 1.0, tria(pose, q=1.0, a=1.3, f=0.65, c=1.05, d=0.95), z)
    sh = A(5.8, 19.2, 0.8) + o; co, m, d = gest(pose, q=((12.6, 15.0, 2.8), (15.2, 16.0, 8.0), (0.12, 1, -0.02)), a=((13.6, 18.6, 1.8), (17.6, 19.8, 6.4), (0.55, 1, 0.15)), f=((12.8, 16.2, 1.4), (16.2, 17.2, 5.0), (0.45, 1, 0)), c=((12.4, 14.6, 2.2), (14.8, 15.4, 7.2), (0.18, 1, -0.02)), d=((12.8, 15.2, 3.8), (15.4, 16.6, 8.6), (0.07, 1, -0.02))); co, m = co + o, m + o; d /= np.linalg.norm(d); ceptre(g, m, d, 9.5 if pose != 'a' else 8.5, (0.05, 0.02, 1)); agafa(g, '1', -1, sh, co, m, d, 0.74, '#2a1f44', ROB, 1.35, (2.7, 2.8, 3.0, 5.0), FOL, nit(12))
    sh = A(-5.8, 19.2, 0.8) + o; co, m, d, n = gest(pose, q=((-12.4, 14.8, 2.4), (-15.0, 15.2, 7.0), (-0.75, 0.30, 0.45), (0.0, -1, 0.15)), a=((-13.4, 17.6, 0.8), (-17.6, 19.6, 4.8), (-0.7, 0.6, 0.35), (0.2, -0.6, 0.8)), f=((-12.8, 16.2, 1.4), (-15.6, 19.2, 5.0), (-0.45, 0.85, 0.25), (0.2, -0.3, 1)), c=((-12.2, 14.4, 3.0), (-14.6, 14.6, 7.6), (-0.72, 0.28, 0.5), (0.0, -1, 0.15)), d=((-12.6, 15.0, 1.6), (-15.4, 15.8, 6.4), (-0.78, 0.33, 0.4), (0.0, -1, 0.15))); co, m = co + o, m + o; d /= np.linalg.norm(d); maniga(g, 'b2', sh, co, m - d * 0.2, ROB, (2.7, 2.8, 3.0, 4.8), FOL, nit(13)); ma(g, 'ma', m, d, n, '#2a1f44', 1.4, 0.34, 18, urpa=OR, polze=-1, w=0.95, brill=0.3)
    f0 = m + d * 3.2 + A(0, 6.4, 1.2); ke = tria(pose, q=1.0, a=1.4, f=0.7); [estrella(g, 'ma%d' % j, f0, r * ke, col, 4, 8, 0.30, 0.3 * j) for j, (r, col) in enumerate(((5.0, SOL[0]), (3.9, SOL[1]), (2.4, SOL[2])))]; g.glow(f0, 7.5 * ke, LL, 0.6); g.fanal(f0 + A(0, -1, 4), LL, 0.7, 10); return g

NOMS = {'astrologa': '', 'astrologa_a': 'a', 'astrologa_f': 'f', 'astrologa_c': 'c', 'astrologa_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
