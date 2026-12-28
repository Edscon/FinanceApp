# L'Hivernera: una òliba blanca que va arribar amb la primera neu i ja no se'n va anar. No crida mai: quan la sents, ja fa estona que et mira.
import sys
from heroi import *
PLO, PLO2, PLO3, PUN, CAR, CAR2, ROB, ROB2, ROB3, FOL, GEL, GEL2, GEL3, BEC, BEC2, URP, LL, LLB, MAN, MAN2, NEU, NEU2, COR = '#e6ecf6', '#8494bc', '#ffffff', '#55628c', '#f4efe6', '#a9acc4', '#232d52', '#10142a', '#39497c', '#4f86c0', '#a8e4fa', '#3f7cc4', '#f4fdff', '#3b3a4c', '#17151f', '#cfe6f4', '#86dcff', '#eafaff', '#3a3546', '#1a1722', '#f2f6ff', '#9fb0d6', '#eafcff'
nit = lambda s: drap(ROB, ROB2, s, 0.5, -0.05, 0.4); bec = taques(BEC, BEC2, 1.4, 0.18, 7)
blanc = lambda s, k=0.5: drap(PLO, PLO2, s, k, 0.08, 0.55)
def gel(p, d, L):
    """Gel: blau fondo a l'arrel, blanc a la punta."""
    d = A(*d) / np.linalg.norm(d); return lambda V, N: (lambda t: hexa(GEL2) + (hexa(GEL) - hexa(GEL2)) * st(0.0, 0.42, t)[:, None] + (hexa(GEL3) - hexa(GEL)) * (st(0.45, 1.0, t) * 0.85 + st(0.5, 0.9, N[:, 1] - 0.4 * N[:, 0]) * 0.35).clip(0, 1)[:, None])((V - p) @ d / L)
def caramell(g, nom, p, d, L, r, s=1, w=1.0, em=0.45): p = A(*p); g.posa(nom, gemma(p, d, L, r, 6, s, 0.62), GEL, w=w, brill=0.9, emet=em, pell=gel(p, d, L), pla=0.35)

# la neu i el floc, per a les icones i el gel de L'Eixam
def pel(g, nom, B, s=1, k=0.2, w=1.05): m = U(*[ovoide(c, r) for c, r in B], k=k); g.posa(nom, m, NEU, w=w, res=0.14, pell=lambda V, N: (lambda C: C + (hexa('#ffffff') - C) * (st(0.2, 0.9, N[:, 1]) * 0.7)[:, None])(drap(NEU, NEU2, s, 0.5, 0.0, 0.5)(V, N))); return m

def floc(g, nom, c, r, B, col='#eafaff', w=0.5, q=0.10):
    """Un floc de neu de sis braços."""
    for i in range(6): a = np.pi * i / 3 + np.pi / 2; u = lambda R, t=0.0: c + B @ A(R * np.cos(a + t), R * np.sin(a + t), 0); g.posa(nom + '%d' % i, U(con(c, u(r), r * q, r * q * 0.6), con(u(r * 0.55), u(r * 0.86, 0.36), r * q * 0.8, r * q * 0.4), con(u(r * 0.55), u(r * 0.86, -0.36), r * q * 0.8, r * q * 0.4), k=0.02), col, w=w, emet=0.9, ombra=0, res=max(0.05, r * 0.045))

def ploma(g, nom, p, d, n, L, am, s=1, w=0.95, fosca=0.0, gruix=0.28):
    """Una ploma gran: de l'arrel (p) cap a d, amb la cara mirant a n. Blanca, amb la punta grisa i dues barres."""
    d = A(*d) / np.linalg.norm(d); B = base(d, n); F = [(-0.30, 0.0), (-0.82, 0.22), (-1.0, 0.55), (-0.86, 0.82), (-0.42, 0.96), (0.10, 1.0), (0.62, 0.90), (0.95, 0.66), (0.98, 0.34), (0.34, 0.0)]; p = np.asarray(p, float)
    def col(V, N): l = (V - p) @ d / L; x = (V - p) @ B[:, 0] / am; C = blanc(s, 0.4)(V, N); b = np.maximum(st(0.10, 0.02, np.abs(l - 0.62 - 0.05 * x * x)), st(0.08, 0.02, np.abs(l - 0.42 - 0.05 * x * x)) * 0.7); C = C + (hexa(PLO2) - C) * (b * 0.75)[:, None]; C = C + (hexa(PUN) - C) * (st(0.78, 1.0, l) * 0.9)[:, None]; return C * (1 - fosca) + hexa(PLO2) * fosca
    g.posa(nom, placa([(x * am, y * L) for x, y in F][::-1], gruix, p, B, r=0.05, bisell=0.12, suau=True), PLO, w=w, res=0.13, pell=col); g.raya([p + B @ A(0.05 * np.sin(t * 3) * am, t * L, gruix + 0.05) for t in np.linspace(0.12, 0.86, 7)], 0.45, marge=1.2)

def ala(g, nom, p, s, ob, z=0.0, k=1.0):
    """L'ala, que fa de capa. ob: 0 plegada, 1 estesa."""
    p = A(*p); a0, a1 = 4 + 34 * ob, 44 + 92 * ob
    for i in range(8): t = i / 7; a = np.radians(a0 + (a1 - a0) * t); L = (18.5 - 5.0 * t + 4.0 * ob * np.sin(np.pi * t)) * k; ploma(g, '%sp%d' % (nom, i), p + A(s * 1.6 * t, 0.6 * t, -1.6 - 0.40 * i), A(s * np.sin(a) + z * 0.05, -np.cos(a), -0.12), A(0.18 * s, 0.05, 1), L, 2.5 * k, 3 + i, fosca=0.10)
    for i in range(6): t = i / 5; a = np.radians(a0 + 6 + (a1 - a0) * t); L = (10.0 - 1.6 * t) * k; ploma(g, '%sq%d' % (nom, i), p + A(s * 1.4 * t, 0.8 * t + 0.4, -0.2 - 0.30 * i), A(s * np.sin(a) + z * 0.05, -np.cos(a), 0.02), A(0.18 * s, 0.1, 1), L, 2.3 * k, 20 + i, 0.9)

def cap_oliba(g, cc, T, cara='', k=1.0):
    """Disc pàl·lid en forma de cor, ulls de gebre i dues celles que acaben en banya de gel."""
    h = lambda *v: cc + T @ (A(*v) * k); cr = U(ovoide(h(0, 0.9, -0.6), (6.3 * k, 5.7 * k, 5.0 * k), T), ovoide(h(0, -2.8, 0.0), (5.4 * k, 3.9 * k, 4.5 * k), T), k=1.4 * k)
    g.posa('cr', cr, PLO, w=1.15, res=0.14, pell=lambda V, N: (lambda C, L: C + (hexa(PUN) - C) * (st(0.30, 0.42, soroll3(L * 1.15, 4)) * st(1.0, 3.4, L[:, 1]) * 0.8)[:, None])(blanc(4)(V, N), (V - cc) @ T / k))
    di = U(*[ovoide(h(2.35 * s, 0.1, 3.4), (3.3 * k, 4.3 * k, 1.75 * k), T @ rot((0, 0, 1), -20 * s) @ rot((0, 1, 0), 12 * s)) for s in (-1, 1)], con(h(0, -2.6, 3.7), h(0, -4.4, 3.4), 1.9 * k, 0.8 * k), k=0.7 * k); g.posa('disc', di, CAR, w=1.05, res=0.11, pell=lambda V, N: (lambda L: (lambda d: hexa(CAR) + (hexa(CAR2) - hexa(CAR)) * (st(0.75, 1.05, d + 0.12 * soroll3(L * 1.4, 6)) * 0.9 + st(1.5, 0.0, np.abs(L[:, 0])) * st(1.0, -2.0, L[:, 1]) * 0.35).clip(0, 1)[:, None])(np.minimum(*[np.hypot(((L[:, 0] - 2.35 * s) * np.cos(0.35) + (L[:, 1] - 0.1) * s * np.sin(0.35)) / 3.2, ((L[:, 1] - 0.1) * np.cos(0.35) - (L[:, 0] - 2.35 * s) * s * np.sin(0.35)) / 4.2) for s in (-1, 1)])))((V - cc) @ T / k)); f = lambda x, y: toca(di, h(x, y, 0), T @ A(0, 0, -1))
    a = {'f': 0.5, 'a': 1.12}.get(cara, 1.0)
    for s in (-1, 1):
        p, n = f(2.25 * s, 0.15); B = base(T @ rot((0, 0, 1), 24 * s) @ A(0, 1, 0), T @ A(0.12 * s, 0.05, 1)); g.posa('oq%d' % s, ovoide(p - n * 0.15, (2.0 * k, 1.42 * k * max(0.75, a), 0.55 * k), B), '#0c0f1e', w=0.7, res=0.08); g.posa('oi%d' % s, ovoide(p + n * 0.35 * k, (1.12 * k, 0.98 * k * a, 0.25 * k), B), '#7fdcff', w=0, emet=1, ombra=0, res=0.06); g.posa('oj%d' % s, ovoide(p + n * 0.5 * k + T @ A(-0.1 * s, -0.05, 0), (0.78 * k, 0.68 * k * a, 0.2 * k), B), '#eafcff', w=0, emet=1, ombra=0, res=0.05); g.posa('op%d' % s, ovoide(p + n * 0.66 * k, (0.24 * k, 0.60 * k * a, 0.15 * k), T), '#0a1428', w=0, emet=0, ombra=0, res=0.05); g.glow(p + n, 3.6 * k, LL, 0.55)
        # la cella: una V de plomes que surt del cap i es glaça
        y0 = {'f': 1.5, 'a': 0.55}.get(cara, 0.8); C = corba([h(0.15 * s, y0 - 0.6, 5.35), h(2.0 * s, y0 + 1.35, 5.2), h(4.6 * s, y0 + 3.0, 3.7), h(7.0 * s, y0 + 5.0, 1.4), h(8.6 * s, y0 + 7.6, -0.4)], pas=7); g.posa('ce%d' % s, tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.25, 0.7, 1], [0.55, 1.15, 1.25, 0.35]) * k, 11), PLO3, w=1.05, pell=drap('#ffffff', PLO2, 8 + s, 0.6, 0.1, 0.6)); caramell(g, 'be%d' % s, C[-6], C[-1] - C[-7] + T @ A(0.2 * s, 0.6, 0), 6.0 * k, 0.95 * k, 4 + s)
    ob = {'a': 1.0, 'f': 0.8}.get(cara, 0.0); b = U(con(h(0, 0.3, 4.9), h(0, -1.3, 6.0), 0.75 * k, 0.85 * k), con(h(0, -1.3, 6.0), h(0, -3.0, 5.7), 0.85 * k, 0.08 * k), k=0.3 * k); g.posa('bec', b, BEC, w=0.95, brill=0.6, res=0.09, pell=bec)
    if ob: g.posa('bsc', con(h(0, -1.6, 4.9), h(0, -3.0 - ob * 0.7, 5.0), 0.62 * k, 0.12 * k), '#7a2c44', w=0.8, res=0.08)
    # la corona: caramells que li van créixer al clatell
    for i, (a_, L, r) in enumerate(((0, 13.5, 1.9), (-19, 10.6, 1.6), (19, 10.6, 1.6), (-38, 11.6, 1.6), (38, 11.0, 1.6), (-58, 8.0, 1.35), (58, 7.6, 1.35))): t = np.radians(a_); caramell(g, 'co%d' % i, h(4.6 * np.sin(t), 3.0 + 2.2 * np.cos(t), -1.6 - 0.012 * abs(a_)), T @ A(np.sin(t) * 0.95, np.cos(t), -0.16), L * k, r * k, i + 3, 1.05)
    g.glow(h(0, 11, -1), 10.5 * k, LL, 0.34); g.fanal(h(0, 10, 4), LL, 0.5, 12 * k); return h

def glavia(g, m, d, L, n):
    """La vara: fusta negra i, a dalt, una falç de gel que no es fon mai."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, zz=0.0: m + B @ A(x, y, zz); g.posa('va', tubm(corba([w_(0.3, -14.5), w_(-0.3, -6), w_(0.2, 2), w_(0, L)], pas=9), 0.72, 11), MAN, w=1.0, pell=taques(MAN, MAN2, 1.8, 0.2, 4, 0.12, (0.6, 2.0, 0.6))); caramell(g, 'vp', w_(0.3, -13.6), -d, 4.6, 0.95, 3)
    q = w_(0, L); F = [(-1.2, -1.6), (-1.7, 1.6), (-4.4, 1.0), (-6.6, -4.4), (-10.0, 0.4), (-10.6, 5.2), (-8.6, 10.0), (-4.6, 13.4), (-5.2, 8.4), (-4.2, 5.4), (-1.5, 5.4), (-1.3, 10.0), (0.1, 16.0), (1.5, 10.0), (1.7, 5.4), (4.2, 6.2), (7.4, 3.0), (4.0, 1.6), (1.8, 1.4), (1.2, -1.6)]
    g.posa('fa', placa([(x, y) for x, y in F][::-1], 0.62, q, B, r=0.05, bisell=0.5), GEL, w=1.15, brill=0.9, emet=0.5, res=0.12, pell=lambda V, N: gel(q - d * 2, d, 15.0)(V, N) * (0.82 + 0.30 * st(-0.2, 0.4, soroll3(V * 0.6, 5)))[:, None]); g.posa('fl', con(w_(0, L - 3.2), w_(0, L + 0.6), 1.15, 1.35), BEC, w=0.95, brill=0.6, res=0.1, pell=bec)
    [g.raya([q + B @ A(x, y, 0.72) for x, y in P], 0.45, marge=1.2) for P in (((-9.0, 5.6), (-7.2, 4.6), (-6.8, 2.6)), ((0.2, 12.6), (-0.1, 9.6), (0.5, 7.4)))]; g.glow(q + d * 6, 10.5, LL, 0.42); g.fanal(q + d * 5 + A(0, 0, 5), LL, 0.6, 10); return q

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=92, y0=66, alt=72); o = cosse(pose, a=(0.9, -0.3, 0.9)); z = tria(pose, q=0, a=-2.6, f=2.6, c=-1.2, d=0.8); ob = tria(pose, q=0.0, a=0.72, f=0.42, c=0.06, d=0.0)
    for s in (-1, 1): ala(g, 'a%d' % s, A(5.4 * s, 20.4, -1.8) + o, s, ob * (1.0 if s < 0 else 0.85), z)
    tors = U(ovoide(A(0, 16.4, 0) + o, (5.4, 5.4, 4.4)), ovoide(A(0, 11.4, 0) + o * 0.7, (5.0, 3.4, 4.3)), k=1.6); g.posa('tors', tors, ROB, w=1.05, res=0.15, pell=nit(4))
    # les potes: plomissol i urpes negres
    for s, (p, a, ta) in zip((-1, 1), peus(pose, 3.3, 3.9)):
        Q = rot((0, 1, 0), a) @ rot((1, 0, 0), ta); p = A(p[0], p[1] + 0.5, p[2]); g.posa('cu%d' % s, U(con(A(2.4 * s, 8.6, 0) + o * 0.5, p + Q @ A(0, 2.4, -0.4), 2.6, 1.5), k=0), PLO, w=1.0, res=0.13, pell=blanc(9 + s))
        for i, x in enumerate((-1.75, 0.0, 1.75)): dit(g, 'pe%d%d' % (s, i), [p + Q @ A(x * 0.3, 1.4, -0.2), p + Q @ A(x * 0.8, 1.1, 2.0), p + Q @ A(x * 1.2, 0.2, 4.0 - 0.2 * abs(x))], 0.85, 0.55, BEC, URP, 0.9, 2.2, pell=bec)
    G = vestit(U(tors.infla(0.2), ovoide(A(0, 8.4, 0) + o * 0.5, (5.4, 4.0, 5.0)), k=1.5), 12.4 + o[1], 3.0, (4.9, 4.3), (10.8, 8.8), (o[0] * 0.8, o[2] * 0.8), (z * 0.8, 0.0), 1.0, 8, nu=90, nv=30, s=5, vent=(z * 1.8, 0, -1.2), passos=190); g.posa('fald', graella(esparraca(fina(G, 4, True), 0.34, 13, 5, True), True), ROB, rev=FOL, w=1.2, plec=0.34, pell=lambda V, N: (lambda C: C + (hexa(GEL) - C) * (st(6.0, 2.6, V[:, 1] + 1.8 * soroll3(V * 0.8, 5)) * 0.55)[:, None])(nit(6)(V, N)))
    C0 = A(0, 12.2, 0) + o * 0.8; g.posa('cin', torn([(0, -0.85), (5.1, -0.85), (5.4, 0), (5.1, 0.85), (0, 0.85)], C0).escala((1, 1, 0.88), C0), BEC, w=0.95, brill=0.5, res=0.12, pell=bec); p, n = toca(tors.infla(0.9), C0, (0, 0, -1)); g.posa('fs', gemma(p - A(0, 1.7, 0) + n * 0.3, (0, 1, 0.05), 3.4, 1.35, 6, 5, 0.4), GEL, w=0.9, brill=0.9, emet=0.7, pell=gel(p - A(0, 1.7, 0), (0, 1, 0), 3.4)); g.glow(p + n, 3.6, LL, 0.45)
    # la gorgera de plomes: dues voltes
    for j, (n_, r, y, L, am, inc) in enumerate(((13, 5.6, 20.8, 7.6, 2.0, 0.62), (11, 4.6, 22.6, 5.6, 1.9, 0.95))):
        for i in range(n_): a = 2 * np.pi * (i + 0.5 * j) / n_ + 0.12; u = A(np.sin(a), 0, np.cos(a)); q = A(r * u[0], y, r * 0.82 * u[2]) + o; ploma(g, 'go%d%d' % (j, i), q, A(0, -1, 0) + u * inc, u + A(0, inc, 0), L * (1 + 0.10 * np.sin(5 * a + j)), am, 40 + i + 20 * j, 0.95, gruix=0.32)
    cc = A(0.1, 28.6, 1.8) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -6), a=rot((0, 0, 1), -11), f=rot((0, 0, 1), 14), c=rot((0, 0, 1), -8), d=rot((0, 0, 1), -4)) @ rot((0, 1, 0), 9) @ rot((1, 0, 0), tria(pose, q=9, a=6, f=-8, c=9, d=9)); cap_oliba(g, cc, T, pose, 1.0)
    sh = A(5.4, 18.8, 1.4) + o; co, m, d = gest(pose, q=((12.4, 14.6, 3.4), (14.8, 15.6, 8.6), (0.10, 1, -0.02)), a=((13.2, 18.2, 2.4), (17.2, 19.4, 7.0), (0.60, 1, 0.15)), f=((12.6, 15.8, 2.0), (16.0, 17.0, 5.8), (0.45, 1, 0)), c=((12.2, 14.2, 2.8), (14.4, 15.0, 7.8), (0.16, 1, -0.02)), d=((12.6, 14.8, 4.4), (15.0, 16.2, 9.2), (0.05, 1, -0.02))); co, m = co + o, m + o; d /= np.linalg.norm(d); glavia(g, m, d, 15.5 if pose != 'a' else 13.5, (0.05, 0.02, 1)); agafa(g, '1', -1, sh, co, m, d, 0.74, BEC, ROB, 1.4, (2.5, 2.5, 2.6, 4.2), FOL, nit(12))
    sh = A(-5.4, 18.8, 1.4) + o; co, m, d, n = gest(pose, q=((-12.2, 14.4, 3.0), (-14.8, 15.0, 7.6), (-0.55, 0.55, 0.45), (-0.2, -0.75, 0.6)), a=((-13.0, 17.6, 1.4), (-17.0, 19.8, 5.4), (-0.6, 0.75, 0.3), (0.2, -0.2, 1)), f=((-12.6, 16.0, 1.8), (-15.4, 19.2, 5.4), (-0.4, 0.9, 0.2), (0.2, -0.3, 1)), c=((-12.0, 14.2, 3.6), (-14.4, 14.6, 8.2), (-0.52, 0.52, 0.5), (-0.2, -0.75, 0.6)), d=((-12.4, 14.6, 2.2), (-15.2, 15.6, 7.0), (-0.58, 0.58, 0.4), (-0.2, -0.75, 0.6))); co, m = co + o, m + o; d /= np.linalg.norm(d); m = m - A(0, tria(pose, q=1.2, a=0, f=0), 0); maniga(g, 'b2', sh, co, m, ROB, (2.5, 2.5, 2.6, 4.0), FOL, nit(13)); ma(g, 'ma', m + d * 0.2, d, n, BEC, 1.4, 0.40, 20, urpa=URP, polze=1, w=0.95, brill=0.4, pell=bec)
    f0 = m + d * 3.0 + A(-0.8, 7.4, 1.2); ke = tria(pose, q=1.0, a=1.35, f=0.7)
    for i, (x, y, a, L, r) in enumerate(((0, 0, 0, 8.4, 1.75), (-4.6, 2.4, 20, 4.4, 1.0), (4.0, 3.4, -18, 4.0, 0.95))): caramell(g, 'fr%d' % i, f0 + A(x, y - 1.5, 0) * ke, rot((0, 0, 1), a) @ A(0, 1, 0), L * ke, r * ke, 8 + i, 0.95, 0.6)
    g.glow(f0 + A(0, 2.5, 1), 7.5 * ke, LL, 0.5); g.fanal(f0 + A(0, 0, 4), LL, 0.6, 9); return g

NOMS = {'hivernera': '', 'hivernera_a': 'a', 'hivernera_f': 'f', 'hivernera_c': 'c', 'hivernera_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
