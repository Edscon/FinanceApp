# La Teixidora: teixia mortalles d'encàrrec i un dia en va fer una de la seva mida. No li va agradar com li queia, i des de llavors la desfà i la torna a començar.
import sys
from heroi import *
GRA, GRA2, GRA3, NEG, NEG2, NEG3, CAR, CAR2, FIL, FIL2, FIL3, LL, LLB, IVO, IVO2, OR, OR2, ACER, GUA = '#7a2440', '#34101f', '#a63a56', '#322a3c', '#15111c', '#544a62', '#ece2dc', '#a8939c', '#d8456a', '#7a1c3c', '#ff9ab0', '#ff6a94', '#ffd0dc', '#e8dcc8', '#9c8a80', '#d8a450', '#7c4e2c', '#c8ccd8', '#2a2230'
gra = lambda s, k=0.42: drap(GRA, GRA2, s, k, -0.05, 0.42)

def cabdell(g, nom, c, r, T, s=1, col=(FIL, FIL2)):
    """Un cabdell gros: una bola i voltes de fil que s'hi creuen en totes direccions."""
    R = np.random.default_rng(s); g.posa(nom, ovoide(c, (r, r * 0.95, r * 0.95), T), col[0], w=1.15, res=0.14, pell=lambda V, N: (lambda L: hexa(col[0]) + (hexa(col[1]) - hexa(col[0])) * np.clip(0.55 - 0.55 * N[:, 1] + 0.4 * soroll3(V * 0.4, s), 0, 1)[:, None] + (0.10 * np.sin(L[:, 0] * 5.5 + L[:, 1] * 3.0))[:, None])((V - c) @ T))
    for i in range(15):
        n = R.normal(size=3); n[2] *= 0.5; n /= np.linalg.norm(n); B = base(n, (0.3, 0.2, 1)); h = R.uniform(-0.45, 0.45) * r; q = np.sqrt(r * r - h * h) + 0.12; a0 = R.uniform(0, 6.28); t = a0 + np.linspace(0, 4.6, 34); g.posa(nom + 'v%d' % i, tubm(c + np.stack([np.cos(t) * q, np.full(34, h) + 0.3 * np.sin(t * 2), np.sin(t) * q], 1) @ B.T, 0.36, 6), (col[0], FIL3, col[0], GRA3)[i % 4], w=0.42, pell=drap((col[0], '#f07a94', col[0], '#c23c5c')[i % 4], col[1], i, 0.5))

def pota(g, nom, P, k=1.0):
    """Una pota d'aranya: tres trams de closca negra amb la punta encesa."""
    for i in range(3): a, b = P[i], P[i + 1]; r0, r1 = ((1.15, 0.8), (0.95, 0.6), (0.72, 0.1))[i]; g.posa(nom + 'p%d' % i, U(con(a, b, r0 * k, r1 * k), ovoide(a, (r0 * 1.22 * k,) * 3), k=0.4), NEG, w=1.0, brill=0.5, res=0.1, pell=taques('#4a4058', NEG2, 1.6, 0.2, 4 + i, 0.2) if i < 2 else (lambda V, N, a=a, b=b: hexa('#3a3148') + (hexa('#ff7a9a') - hexa('#3a3148')) * st(0.45, 0.95, ((V - a) @ (b - a)) / ((b - a) @ (b - a)))[:, None]))
    for i in (1, 2): a, b = P[i], P[i + 1]; d = (b - a) / np.linalg.norm(b - a); n = np.cross(d, (0, 0, 1)); [g.posa(nom + 'q%d%d%d' % (i, j, s), con(a + (b - a) * t, a + (b - a) * t + (n * s * 0.9 + d * 0.8) * k, 0.2 * k, 0.03), NEG3, w=0.35, res=0.07) for j, t in enumerate((0.25, 0.5, 0.72)) for s in (-1, 1)]
    g.glow(P[3], 2.4 * k, LL, 0.4)

def cap_teixidora(g, cc, T, cara='', k=1.0):
    """La cara, una màscara de porcellana amb vuit ulls; el monyo, el cabdell de tot el que ha desfet."""
    h = lambda *v: cc + T @ (A(*v) * k); g.posa('cla', ovoide(h(0, 0.6, -0.9), (4.9 * k, 5.0 * k, 4.3 * k), T), NEG, w=1.1, res=0.14, brill=0.35, pell=drap('#463c54', NEG2, 4, 0.5)); cap = U(ovoide(h(0, 0.4, 0.3), (4.1 * k, 4.6 * k, 4.2 * k), T), con(h(0, -2.0, 1.6), h(0, -5.0, 2.7), 2.7 * k, 0.75 * k), k=1.1 * k); g.posa('cap', cap, CAR, w=1.05, res=0.12, brill=0.35, pell=lambda V, N: (lambda C, L: C + (hexa('#c25a7c') - C) * (np.exp(-((np.abs(L[:, 0]) - 2.5) ** 2 + (L[:, 1] + 1.6) ** 2) / 1.2) * 0.55)[:, None])(drap(CAR, CAR2, 3, 0.4, 0.1, 0.8)(V, N), ((V - cc) @ T) / k))
    f = lambda x, y: toca(cap, h(x, y, 0), T @ A(0, 0, -1)); al = {'a': 0.7, 'f': 0.45}.get(cara, 1.0)
    for s in (-1, 1):
        p, n = f(1.95 * s, 0.35); B = base(T @ rot((0, 0, 1), (15 if cara != 'f' else -10) * s) @ A(0, 1, 0), n); am = lambda a, b: [(x * k, y * k) for x, y in ((-a, 0.05), (-a * 0.45, b * al), (a * 0.4, b * al), (a, 0.1), (a * 0.4, -b * 0.8), (-a * 0.45, -b * 0.8))][::-1]; g.posa('uf%d' % s, placa(am(1.5, 1.15), 0.25, p + n * 0.05, B, r=0.04, suau=True), '#1b1018', w=0.8, res=0.07); g.posa('ul%d' % s, placa(am(0.95, 0.68), 0.2, p + n * 0.25 * k, B, r=0.03, suau=True), '#ffe4ec', w=0, emet=1, ombra=0, res=0.05, pell=lambda V, N, p=p: hexa('#fff6f8') + (hexa('#ff5a86') - hexa('#fff6f8')) * st(0.3 * k, 1.0 * k, np.linalg.norm(V - p, axis=1))[:, None]); g.glow(p + n * 0.5, 2.6 * k, LL, 0.55)
        for i, (x, y, r) in enumerate(((3.1, 1.9, 0.52), (2.0, 2.55, 0.46), (0.75, 2.75, 0.42))): p, n = f(x * s, y); g.posa('up%d%d' % (s, i), ovoide(p + n * 0.05, (r * k * 1.35, r * k * (1.35 if al > 0.6 else 0.8), 0.25 * k), base(T @ A(0, 1, 0), n)), '#1b1018', w=0.55, res=0.06); g.posa('uq%d%d' % (s, i), ovoide(p + n * 0.26 * k, (r * k * 0.8, r * k * 0.8 * al, 0.14 * k), base(T @ A(0, 1, 0), n)), '#ff7a9e', w=0, emet=1, ombra=0, res=0.05); g.glow(p + n * 0.4, 1.4 * k, LL, 0.4)
    C = [f(x, -3.1 - 0.0 * x + (0.12 if cara != 'f' else -0.16) * x * x)[0] for x in np.linspace(-0.85, 0.85, 7)]; g.posa('lla', cinta(corba(C, pas=3), 0.42 * k * np.sin(np.linspace(0.25, np.pi - 0.25, 19)), np.array([f(0, -3)[1]] * 19), 0.15), '#a02040', w=0.55); g.raya([f(0.15, y)[0] for y in np.linspace(-0.6, -1.8, 5)] + [f(-0.35, -1.95)[0]], 0.5, marge=0.8)
    g.raya([f(x, y)[0] for x, y in ((-3.0, -0.9), (-2.4, -1.6), (-2.7, -2.4), (-1.9, -3.2))], 0.45, marge=0.8)   # l'esquerda de la porcellana
    # cabells negres estirats enrere, amb la clenxa, i el monyo de fil
    for s in (-1, 1): P = [h(0.2 * s, 4.9, 1.9), h(2.6 * s, 4.4, 2.6), h(4.4 * s, 2.0, 1.9), h(4.7 * s, -0.8, 0.6), h(4.0 * s, -2.4, -0.6)]; C = corba(P, pas=7); g.posa('cb%d' % s, tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.3, 0.75, 1], [0.7, 1.35, 1.25, 0.3]) * k, 10), NEG, w=1.0, brill=0.35, pell=drap('#50455f', NEG2, 7 + s, 0.5))
    mc = h(-0.7, 8.2, -2.0); cabdell(g, 'mon', mc, 5.1 * k, T, 6); g.glow(mc + A(0, 0, 4), 7 * k, LL, 0.22)
    for i, (a, L0, L1) in enumerate(((52, 7.4, 9.6), (128, 7.0, 10.2))): d = T @ A(np.cos(np.radians(a)), np.sin(np.radians(a)), 0.10); g.posa('ag%d' % i, con(mc - d * L0 * k, mc + d * L1 * k, 0.24 * k, 0.40 * k), ACER, w=0.75, brill=0.7, res=0.09); g.posa('ah%d' % i, ovoide(mc + d * L1 * k, (0.95 * k,) * 3), OR, w=0.75, brill=0.5, res=0.09)
    return h, mc

def agulla(g, nom, m, d, L, k=1.0):
    """Una agulla de fer mitja com una espasa, amb el fil encara enfilat."""
    d = d / np.linalg.norm(d); g.posa(nom, U(con(m - d * 3.6 * k, m + d * L * 0.55, 0.48 * k, 0.52 * k), con(m + d * L * 0.55, m + d * L, 0.52 * k, 0.04), k=0.2), ACER, w=0.95, brill=0.75, res=0.09, pell=taques('#e4e8f2', '#7e849c', 1.6, 0.16, 5)); g.posa(nom + 'c', ovoide(m - d * 4.2 * k, (1.15 * k,) * 3), OR, w=0.85, brill=0.5, res=0.09, pell=taques(OR, OR2, 1.2, 0.2, 4)); g.glow(m + d * L * 0.97, 2.6, LL, 0.4); return m + d * L

def fil(g, nom, P, r=0.24, w=0.42, em=0.55): C = corba(P, pas=10); g.posa(nom, tubm(C, r, 7), FIL3, w=w, emet=em, ombra=0)

def fes(pose=''):
    g = Figura(gir=-25, cap=7, U=82, y0=53, alt=60); o = cosse(pose, a=(0.9, 0.3, 0.8)); z = tria(pose, q=0, a=-2.2, f=2.4, c=-1.0, d=0.8)
    # el vestit: llarg fins a terra, amb la teranyina brodada i la vora que es desfà
    tors = U(ovoide(A(0, 17.4, 0) + o, (4.4, 4.8, 3.7)), ovoide(A(0, 12.6, 0) + o * 0.7, (3.8, 3.0, 3.4)), k=1.6); g.posa('tors', tors, GRA, w=1.05, res=0.14, pell=gra(4)); G = vestit(U(tors.infla(0.2), ovoide(A(0, 9.0, 0) + o * 0.5, (5.6, 4.2, 5.2)), k=1.5), 13.0 + o[1], 0.5, (4.0, 3.6), (11.4, 9.8), (o[0] * 0.8, o[2] * 0.8), (z * 0.6, 0.4), 0.9, 9, nu=90, nv=32, s=5, vent=(z * 1.6, 0, -1), passos=190); Gf = graella(esparraca(fina(G, 4, True), 0.10, 20, 5, True), True)
    def tela(V, N):   # la teranyina: radis i arcs que pengen, en fil clar
        C = gra(6)(V, N); a = np.arctan2(V[:, 0] - o[0] * 0.6, V[:, 2] - o[2] * 0.6); y = V[:, 1]; n = 13; q = (a / (2 * np.pi) * n) % 1; t = np.clip((13.0 - y) / 12.5, 0, 1); L = 6.0 * t ** 1.25; arc = np.abs((L + 0.55 * np.abs(q - 0.5) ** 1.6 * 2.2) % 1 - 0.5); r = np.minimum(q, 1 - q) * (4 + 7 * t); m = ((r < 0.13) | (arc < 0.055)) & (y < 11.6); return np.where(m[:, None], hexa('#f2b8c6'), C)
    g.posa('fald', Gf, GRA, rev=GRA2, w=1.2, plec=0.34, pell=tela); f = lambda x, y, e=0.0: toca(tors.infla(e), A(x, y, 0) + o, (0, 0, -1))
    R = np.random.default_rng(4)
    for i in range(9): a = np.radians(-80 + 160 * i / 8); p = A(np.sin(a) * 11.2, 1.3, np.cos(a) * 9.6) + o * A(0.3, 0, 0.3); fil(g, 'vo%d' % i, [p, p + A(R.uniform(-1, 1), -0.6, 0.6), p + A(R.uniform(-3, 3) + z * 0.4, -1.0, R.uniform(1.4, 3))], 0.17, 0.35, 0.3)
    # cotilla negra cordada amb fil, i el coll alt
    cot = comu(tors.infla(0.45), pla(A(0, 18.8, 0) + o, (0, 1, 0)), 0.3); g.posa('cot', cot, NEG, w=1.05, res=0.13, brill=0.35, pell=drap('#443a52', NEG2, 7, 0.5)); [fil(g, 'cd%d%d' % (i, s), [f(-1.3 * s, 11.4 + 1.75 * i, 0.55)[0], f(0, 12.2 + 1.75 * i, 0.75)[0], f(1.3 * s, 13.0 + 1.75 * i, 0.55)[0]], 0.2, 0.4, 0.4) for i in range(4) for s in (-1, 1)]
    for i in range(13): a = np.radians(-128 + 256 * i / 12); d = A(np.sin(a), 0, np.cos(a)); p = A(0, 20.4, -0.4) + o + d * A(2.9, 0, 2.6); g.posa('go%d' % i, placa([(-1.15, -0.4), (1.15, -0.4), (1.7, 2.6), (0, 4.0), (-1.7, 2.6)], 0.3, p, base(A(0, 1, 0) + d * 0.85, d), r=0.08, suau=True), IVO, w=0.8, res=0.1, pell=drap(IVO, IVO2, 5 + i, 0.6))
    # les quatre potes de l'esquena
    b = A(0, 17.4, -3.2) + o; up = tria(pose, q=0.0, a=3.0, f=-2.0, c=0.8, d=-0.8)
    for s in (-1, 1): pota(g, 'pa%d' % s, [b + A(1.4 * s, 1.0, 0), b + A(9.0 * s, 12.0 + up, -2.0), b + A(17.0 * s, 14.4 + up * 1.4, 0.5), b + A(20.6 * s + (z if s < 0 else 0), 3.4 + up * 1.6, 5.0)], 1.08); pota(g, 'pb%d' % s, [b + A(1.6 * s, -1.4, 0), b + A(11.4 * s, 3.0 - up * 0.4, -3.0), b + A(17.6 * s, 0.6 - up * 0.3, -0.5), b + A(18.4 * s, -13.0, 2.6)], 0.98)
    cc = A(-0.1, 26.6, 1.0) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -6), a=rot((0, 0, 1), -12), f=rot((0, 0, 1), 12), c=rot((0, 0, 1), -8), d=rot((0, 0, 1), -4)) @ rot((0, 1, 0), 6) @ rot((1, 0, 0), tria(pose, q=9, a=8, f=-7, c=9, d=9)); h, mc = cap_teixidora(g, cc, T, pose, 1.04)
    # les mans: una agulla que apunta i l'altra que estira el fil
    pm = gra(12); sh = A(4.9, 19.0, 0.4) + o; co, m, d = gest(pose, q=((10.4, 14.6, 3.2), (12.4, 16.6, 7.8), (0.34, 1, 0.06)), a=((11.8, 18.0, 3.0), (15.2, 18.4, 7.6), (1.0, 0.16, 0.22)), f=((11.0, 16.0, 1.6), (14.0, 18.0, 5.4), (0.72, 0.8, 0)), c=((10.2, 14.2, 2.6), (12.0, 16.0, 7.2), (0.40, 1, 0.06)), d=((10.6, 14.8, 4.0), (12.8, 17.0, 8.6), (0.28, 1, 0.06))); co, m = co + o, m + o; e1 = agulla(g, 'a1', m, d, tria(pose, q=15.0, a=14.0, f=13.0)); agafa(g, '1', -1, sh, co, m, d / np.linalg.norm(d), 0.5, GUA, GRA, 1.2, (2.1, 2.0, 2.0, 3.0), '#c8506e', pm)
    sh = A(-4.9, 19.0, 0.4) + o; co, m, d = gest(pose, q=((-9.8, 14.4, 3.4), (-9.0, 15.0, 8.6), (0.92, 0.42, 0.25)), a=((-11.2, 18.6, 1.4), (-13.6, 22.0, 5.0), (-0.45, 1, 0.1)), f=((-10.4, 16.0, 2.4), (-12.0, 19.0, 6.2), (-0.3, 1, 0.1)), c=((-9.8, 14.0, 4.0), (-8.8, 14.4, 9.2), (0.92, 0.48, 0.25)), d=((-10.0, 14.6, 2.6), (-9.6, 15.4, 7.8), (0.92, 0.36, 0.25))); co, m = co + o, m + o; e2 = agulla(g, 'a2', m, d, tria(pose, q=12.0, a=13.0, f=11.0)); agafa(g, '2', 1, sh, co, m, d / np.linalg.norm(d), 0.5, GUA, GRA, 1.2, (2.1, 2.0, 2.0, 3.0), '#c8506e', gra(13))
    # el fil: del cabdell a les agulles, amb la feina començada penjant
    u1, u2 = m + d / np.linalg.norm(d) * 8.0, e1 + (m * 0 + (e1 - e1)); a1 = A(*gest(pose, q=((0, 0, 0),))[0]); fil(g, 'f1', [mc + A(-3.6, -2.6, 3.0), mc + A(-8.6, -7.0 + z * 0.3, 5.0), m + A(-3.0, 3.4, 1.0), m + d * 1.6 + A(0, 0.8, 0.4)], 0.27); fil(g, 'f2', [e1 - (e1 - u1) * 0.10, (e1 + u1) / 2 + A(0, -5.4 if pose not in ('a',) else -8.0, 1.0), u1 + A(0.4, 0.3, 0.3)], 0.27)
    g.fanal(A(2, 20, 14) + o, LL, 0.30, 12)
    return g

NOMS = {'teixidora': '', 'teixidora_a': 'a', 'teixidora_f': 'f', 'teixidora_c': 'c', 'teixidora_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
