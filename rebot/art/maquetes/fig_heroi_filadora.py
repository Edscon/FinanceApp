# La Filadora: teixeix el que li ha de passar a cadascú, i si no li agrada com queda, talla el fil. Fa segles que no es mira al mirall; per això porta la cara de porcellana.
import sys
from heroi import *
SED, SED2, SED3, QUI, QUI2, QUI3, POR, POR2, CAB, CAB2, COT, COT2, OR, OR2, LL, LLB, FUS, FUS2, FOL = '#e8dde8', '#8f7ba4', '#ffffff', '#33243e', '#0f0916', '#6c4a80', '#f6eee8', '#b9a4b0', '#251a30', '#0b0711', '#3a1a34', '#160a18', '#dcae62', '#7c4a2c', '#ff3f8e', '#ffe6f2', '#5a3d36', '#271820', '#5a1f44'
seda = lambda s, k=0.42: drap(SED, SED2, s, k, 0.0, 0.46); qui = lambda s: (lambda V, N: (lambda C, t: C + (hexa(QUI3) - C) * t[:, None])(taques(QUI, QUI2, 1.7, 0.16, s)(V, N), st(0.35, 0.9, N[:, 1]) * 0.45)); por = drap(POR, POR2, 4, 0.36, 0.12, 0.55); cab = drap(CAB, CAB2, 6, 0.6, 0.0, 0.4); cot = drap(COT, COT2, 8, 0.6, 0.0, 0.4); dor = taques(OR, OR2, 1.5, 0.22, 3); fus = taques(FUS, FUS2, 1.8, 0.18, 7, 0.12, (0.6, 2.6, 0.6))

def pota(g, nom, P, r=1.15, s=1, w=1.05):
    """Una pota d'aranya: tres trams, amb el genoll encès i la punta com una agulla. P: arrel, genoll, turmell i punta."""
    a, b, c, d = [A(*p) for p in P]; m = (a + b) / 2 + (b - a) * 0.02; g.posa(nom + '0', U(con(a, m, r * 0.75, r * 1.15), con(m, b, r * 1.15, r * 0.72), k=0.4), QUI, w=w, brill=0.55, res=0.13, pell=qui(s))
    m = b * 0.62 + c * 0.38; g.posa(nom + '1', U(con(b, m, r * 0.72, r * 0.98), con(m, c, r * 0.98, r * 0.46), k=0.4), QUI, w=w, brill=0.55, res=0.12, pell=qui(s + 1)); g.posa(nom + '2', con(c, d, r * 0.5, 0.06), QUI, w=w * 0.95, brill=0.6, res=0.1, pell=lambda V, N: (lambda C: C + (hexa(LL) - C) * (st(0.45, 1.0, ((V - c) @ (d - c)) / ((d - c) @ (d - c))) * 0.65)[:, None])(qui(s + 2)(V, N)))
    for p, k in ((b, 0.98), (c, 0.66)): g.posa(nom + 'j%d' % (k > 0.8), esfera(p, r * k), LL, w=w * 0.85, emet=0.55, ombra=0, res=0.1, pell=taques(LL, '#8a1a54', 1.0, 0.2, s)); g.glow(p, r * 2.3 * k, LL, 0.36)
    u = (c - b) / np.linalg.norm(c - b); n = np.cross(u, (0, 0, 1)); n /= np.linalg.norm(n)
    for i in range(3): q = b + (c - b) * (0.22 + 0.2 * i); sg = 1 if n[1] > 0 else -1; g.posa(nom + 'p%d' % i, con(q, q + n * sg * r * 1.9 + u * r * 0.9, r * 0.32, 0.03), QUI2, w=w * 0.7, res=0.08)

def teranyina(g, nom, c, r, B, n=8, voltes=3, gr=0.17, em=1.0, col=None, s=1):
    """Una teranyina de llum, dibuixada al pla B."""
    R = np.random.default_rng(s); an = [2 * np.pi * (i + R.uniform(-0.12, 0.12)) / n for i in range(n)]; L = [r * R.uniform(0.86, 1.14) for _ in an]; f = lambda i, t: c + B @ A(np.cos(an[i % n]) * L[i % n] * t, np.sin(an[i % n]) * L[i % n] * t, 0)
    for i in range(n):
        g.posa('%sr%d' % (nom, i), tubm(np.array([c, f(i, 0.5), f(i, 1.0)]), gr, 6), col or LL, w=0, emet=em, ombra=0)
        for j in range(voltes): t = (j + 1) / (voltes + 0.35); a, b = f(i, t), f(i + 1, t); m = (a + b) / 2 * 0.86 + c * 0.14; g.posa('%sa%d%d' % (nom, i, j), tubm(corba([a, m, b], pas=5), gr * 0.8, 6), col or LL, w=0, emet=em, ombra=0)

def cara(g, cc, T, pose='', k=1.0):
    """La cara de porcellana: barbeta fina, esquerdada, i vuit ulls."""
    q = lambda *v: cc + T @ (A(*v) * k); a = {'a': 1.2, 'f': 0.45}.get(pose, 1.0)
    cap = U(ovoide(q(0, 0.9, 0), (5.0 * k, 5.0 * k, 4.8 * k), T), ovoide(q(0, -2.8, 0.9), (3.3 * k, 3.2 * k, 3.4 * k), T), con(q(0, -4.6, 2.4), q(0, -5.6, 2.8), 1.1 * k, 0.7 * k), k=1.8 * k); g.posa('cara', cap, POR, w=1.15, brill=0.55, res=0.13, pell=por); f = lambda x, y: toca(cap, q(x, y, 0), T @ A(0, 0, -1))
    ojo = [((-1.7, 0.0), (-0.7, 0.34), (0.5, 0.66), (1.75, 0.62), (0.9, -0.34), (-0.5, -0.46))]
    for s in (-1, 1):
        for i, (x, y, r, inc) in enumerate(((2.2, -0.4, 1.02, 14), (1.35, 1.75, 0.46, 30), (2.75, 1.55, 0.42, 38), (2.05, 3.05, 0.36, 40))):
            p, n = f(x * s, y); B = base(T @ rot((0, 0, 1), inc * s) @ A(0, 1, 0), n); P_ = np.array(ojo[0]) * r * k
            if i == 0: g.posa('cu%d' % s, placa(P_[::-1] * A(1.22, 1.5)[:2], 0.10, p + n * 0.02, B, r=0.03, suau=True), CAB2, w=0.5, ombra=0, res=0.06)
            g.posa('ull%d%d' % (s, i), placa(P_[::-1] * A(1, a if i == 0 else 1)[:2], 0.16, p + n * 0.12, B, r=0.03, suau=True), LL, w=0.4 if i else 0, emet=1, ombra=0, res=0.05)
            if i == 0: g.posa('up%d' % s, ovoide(p + n * 0.3, (0.50 * k, 0.17 * k * a, 0.08), B), LLB, w=0, emet=1, ombra=0, res=0.05)
            g.glow(p + n * 0.6, (2.9 if i == 0 else 1.0) * k, LL, 0.5)
        g.raya([f(x * s, y)[0] for x, y in ((2.1, -1.5), (2.3, -2.6), (2.0, -3.6))], 0.6, marge=1.5)   # la llàgrima de tinta
    # la boca cosida i l'esquerda
    g.raya([f(x, -4.05 + 0.10 * x * x)[0] for x in np.linspace(-1.25, 1.25, 7)], 0.85, marge=1.5); [g.raya([f(x, -3.6)[0], f(x * 1.05, -4.5)[0]], 0.5, marge=1.5) for x in (-0.8, 0, 0.8)]
    g.raya([f(x, y)[0] for x, y in ((-0.5, 4.9), (-0.1, 3.7), (-0.8, 2.6), (-0.3, 1.5), (-0.75, 0.7))], 0.8, marge=1.5); g.raya([f(x, y)[0] for x, y in ((-0.8, 2.6), (-1.5, 2.2))], 0.6, marge=1.5)
    # els cabells: clenxa al mig, dos plecs que tapen les galtes i un monyo travessat d'agulles
    cl = treu(U(ovoide(q(0, 1.5, -1.0), (5.9 * k, 5.6 * k, 5.4 * k), T), k=0), con(q(0, 1.0, 4.0), q(0, -3.6, 6.5), 3.6 * k, 4.4 * k), con(q(0, -9, 1), q(0, -3.5, 2.5), 3.4 * k, 4.0 * k), k=0.8 * k); g.posa('cab', cl, CAB, w=1.15, brill=0.5, res=0.14, pell=cab, plec=0.2)
    for s in (-1, 1): P = corba([q(0.1 * s, 6.1, 2.6), q(2.8 * s, 4.6, 4.1), q(5.0 * s, 1.2, 3.3), q(5.4 * s, -2.8, 2.4), q(4.4 * s, -6.4, 2.2)], pas=7); g.posa('ble%d' % s, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.25, 0.6, 1], [0.9, 1.45, 1.35, 0.12]) * k, 10), CAB, w=1.05, brill=0.5, pell=cab)
    mo = q(0, 8.0, -1.6); g.posa('mon', rugos(ovoide(mo, (3.9 * k, 3.4 * k, 3.6 * k), T), 0.12, 2.4, 4), CAB, w=1.15, brill=0.5, res=0.13, pell=cab)
    for j in (-1, 0, 1): g.raya([toca(ovoide(mo, (3.95 * k, 3.45 * k, 3.65 * k), T), mo + T @ A(x, 1.5 * j + 0.9 * np.sin(x * 0.7 + j), 0) * k, T @ A(0, 0, -1))[0] for x in np.linspace(-3.0, 3.0, 9)], 0.6, marge=1.2)
    g.posa('ror', aro(q(0, 5.6, -1.2), 2.5 * k, 3.4 * k, 0.6 * k, T, 0.2), OR, w=0.95, brill=0.6, res=0.1, pell=dor)
    for i, an in enumerate((-66, -36, -8, 22, 52)):
        b = np.radians(an); d = T @ A(np.sin(b), np.cos(b), 0.05); L = 6.6 + 1.3 * (i % 2 == 0); p = mo + d * L * k; g.posa('ag%d' % i, con(mo - d * 1.0 * k, p, 0.36 * k, 0.30 * k), OR, w=0.9, brill=0.6, res=0.08, pell=dor); g.posa('ab%d' % i, esfera(p, (0.95 if i % 2 else 1.15) * k), LL if i % 2 == 0 else OR, w=0.85, brill=0.5, emet=0.7 if i % 2 == 0 else 0, res=0.09, **({} if i % 2 == 0 else dict(pell=dor))); i % 2 or g.glow(p, 2.6 * k, LL, 0.42)
    return q, cap

def filosa(g, m, d, L, n, k=1.0):
    """La filosa: un pal llarg amb la troca de fil encès a dalt i una punta d'agulla."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, z=0.0: m + B @ A(x, y, z); P = corba([w_(-0.5, -15.0), w_(0.4, -7.0), w_(0, 0), w_(-0.4, L * 0.5), w_(0, L)], pas=8); g.posa('fm', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.5, 1], [0.55, 0.72, 0.85]), 10), FUS, w=1.05, pell=fus); g.posa('fb', con(w_(-0.6, -17.6), w_(-0.5, -14.2), 0.1, 0.95), OR, w=0.9, brill=0.6, res=0.1, pell=dor)
    c = w_(0, L + 2.4 * k); tr = torn([(0, -5.0), (1.0, -5.0), (2.5, -3.2), (3.25, -0.6), (2.9, 2.0), (1.5, 4.4), (0.8, 5.2), (0, 5.2)], c, B, suau=False).escala(k, c); g.posa('tro', tr, LL, w=1.15, emet=0.62, res=0.13, pell=taques('#ff5a9e', '#c01e68', 1.6, 0.16, 6))
    for j in range(6): y = -3.4 + 1.35 * j; r = np.interp(y, [-5, -3.2, -0.6, 2.0, 4.4], [1.0, 2.5, 3.25, 2.9, 1.5]) * k + 0.05; g.raya([c + B @ (A(r * np.sin(a), (y + 0.75 * np.sin(a)) * k, r * np.cos(a))) for a in np.linspace(-1.5, 1.5, 11)], 0.62, marge=1.4)
    for y, r in ((-5.2, 2.0), (5.2, 1.45)): g.posa('fr%d' % (y > 0), torn([(0, -0.55), (r, -0.55), (r + 0.35, 0), (r, 0.55), (0, 0.55)], c + B @ A(0, y * k, 0), B).escala(k, c + B @ A(0, y * k, 0)), OR, w=1.0, brill=0.6, res=0.1, pell=dor)
    g.posa('fp', con(w_(0, L + 7.6 * k), w_(0, L + 14.6 * k), 0.85 * k, 0.05), OR, w=1.0, brill=0.7, res=0.09, pell=dor); g.glow(c, 7.2 * k, LL, 0.5); g.fanal(c + A(0, 0, 4), LL, 0.8, 9); return w_, c

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=112, y0=78, alt=86); o = cosse(pose, a=(1.0, -0.4, 1.0)); z = tria(pose, q=0, a=-2.6, f=2.6, c=-1.2, d=0.9); ph = tria(pose, q=0.0, a=0.5, f=-0.8, c=1.0, d=-1.0); al = tria(pose, q=0.0, a=2.6, f=1.4, c=0.3, d=-0.3); E = A(0, 2.2, 0) + o   # penja de les potes: els peus no toquen a terra
    # sis potes que li surten de l'esquena
    for s in (-1, 1):
        for i, (kx, ky, tx, tz, r) in enumerate(((15.8, 39.0, 23.0, -5.0, 1.38), (20.2, 29.5, 26.5, 0.4, 1.45), (15.4, 19.6, 19.5, 7.4, 1.32))):
            f_ = ph * (1 if (i + (s > 0)) % 2 else -1); up = max(0.0, f_) * 2.6 + (al * 2.2 if pose == 'a' and i == 0 else 0); K = A(kx * s, ky + 0.5 * f_ + al * (1.0 if i < 2 else 0.4), -5.2 + 3.4 * i) + o; Q_ = A((tx * 0.93) * s, ky * 0.36 + up, tz * 0.8 + f_ * 1.6); D = A((tx + 0.6) * s, 0.1 + up, tz + f_ * 2.4); pota(g, 'po%d%d' % (s, i), (A(2.4 * s, 17.6 - 1.2 * i, -3.6 + 0.6 * i) + E, K, Q_, D), r, 3 * i + (s > 0) * 11)
    # el cos: cotilla i faldilla de seda
    tors = U(ovoide(A(0, 17.6, 0) + E, (4.6, 4.6, 3.8)), ovoide(A(0, 12.6, 0) + E * 0.8, (3.4, 3.2, 3.1)), con(A(0, 20.4, 0) + E, A(0, 23.6, 0.3) + E, 2.2, 1.6), k=1.6); g.posa('tors', tors, COT, w=1.1, res=0.13, pell=cot)
    B0 = A(0, 14.4, 0) + E * 0.9; p, n = toca(tors.infla(0.1), B0 + A(0, 1.6, 0), (0, 0, -1)); Br = base((0, 1, 0), n); g.posa('rel', placa([(-1.7, 2.6), (1.7, 2.6), (0.32, 0.0), (1.7, -2.6), (-1.7, -2.6), (-0.32, 0.0)][::-1], 0.35, p + n * 0.1, Br, r=0.08), LL, w=0.8, emet=0.85, ombra=0, res=0.07); g.glow(p + n, 4.2, LL, 0.5); g.fanal(p + n * 3, LL, 0.45, 6)
    for s in (-1, 1): g.raya([toca(tors, B0 + A(2.4 * s - 0.2 * s * abs(y), y, 0), (0, 0, -1))[0] for y in np.linspace(-2.4, 4.6, 8)], 0.6, marge=1.2)
    ma_ = U(ovoide(A(0, 11.4, 0) + E * 0.8, (4.4, 2.8, 3.9)), ovoide(A(0, 6.0, 0) + E * 0.5, (5.6, 3.4, 5.0)), k=1.4); G = vestit(ma_.infla(0.2), 13.0 + E[1], 2.9, (3.7, 3.3), (10.6, 8.8), (E[0], E[2]), (z * 0.9, -0.4), 1.3, 9, nu=96, nv=32, s=9, vent=(z * 2.0, 0, -1.4), passos=200); F_ = esparraca(fina(G, 4, True), 0.36, 11, 7, True)
    g.posa('fald', graella(F_, True), SED, rev=FOL, w=1.25, plec=0.36, pell=lambda V, N: (lambda C: C + (hexa(LL) - C) * (st(6.0, 1.6, V[:, 1] + 1.6 * soroll3(V * 0.7, 5)) * 0.42)[:, None])(seda(6)(V, N)))
    c0 = A(0, 13.2, 0) + E * 0.85; g.posa('cin', torn([(0, -0.7), (3.9, -0.7), (4.2, 0), (3.9, 0.7), (0, 0.7)], c0).escala((1, 1, 0.9), c0), OR, w=1.0, brill=0.6, res=0.1, pell=dor)
    # el coll: un ventall de punta de coixí, dret, darrere del cap
    b0 = A(0, 21.0, -1.6) + E
    for i in range(7): a = np.radians(-78 + 26 * i); u = A(np.sin(a), np.cos(a), -0.18); L = 7.4 + 1.4 * np.cos(a); g.posa('co%d' % i, placa([(-1.0, 0), (1.0, 0), (2.0, L * 0.7), (0.0, L), (-2.0, L * 0.7)][::-1], 0.26, b0 + A(0, 0, -0.10 * abs(i - 3)), base(u, (0, 0.1, 1)), r=0.05), SED, w=0.95, res=0.13, pell=seda(20 + i)); g.raya([b0 + u * t + A(0, 0, 0.35 - 0.10 * abs(i - 3)) for t in (1.5, L * 0.5, L * 0.86)], 0.5, marge=1.2)
    # la cara
    cc = A(0.1, 28.8, 1.8) + E * A(1.15, 1, 1.15); T = tria(pose, q=rot((0, 0, 1), -7), a=rot((0, 0, 1), -12), f=rot((0, 0, 1), 15), c=rot((0, 0, 1), -9), d=rot((0, 0, 1), -5)) @ rot((0, 1, 0), 9) @ rot((1, 0, 0), tria(pose, q=8, a=5, f=-8, c=8, d=8)); cara(g, cc, T, pose, 1.04)
    # el braç de la filosa
    sh = A(4.7, 19.4, 0.9) + E; co, m, d = gest(pose, q=((11.4, 14.8, 3.0), (14.2, 16.0, 8.0), (0.12, 1, -0.02)), a=((12.6, 18.4, 2.0), (16.8, 20.0, 6.4), (0.66, 1, 0.12)), f=((12.0, 16.0, 1.8), (15.4, 17.6, 5.2), (0.44, 1, 0)), c=((11.2, 14.4, 2.4), (13.8, 15.4, 7.2), (0.18, 1, -0.02)), d=((11.6, 15.2, 4.0), (14.4, 16.8, 8.6), (0.06, 1, -0.02))); co, m = co + E, m + E; d /= np.linalg.norm(d); w_, tc = filosa(g, m, d, 13.4 if pose != 'a' else 11.8, (0.05, 0.02, 1)); agafa(g, '1', -1, sh, co, m, d, 0.72, POR, SED, 1.2, (2.0, 2.1, 2.3, 4.3), FOL, seda(12))
    # l'altra mà, que ja té la teranyina a punt
    sh = A(-4.7, 19.4, 0.9) + E; co, m, d, n = gest(pose, q=((-11.4, 14.6, 2.8), (-14.6, 15.4, 7.0), (-0.45, 0.75, 0.35), (-0.1, -0.5, 0.8)), a=((-12.4, 17.8, 1.2), (-16.8, 20.2, 5.0), (-0.6, 0.75, 0.3), (0.2, -0.2, 1)), f=((-12.0, 16.2, 1.6), (-15.2, 19.4, 5.0), (-0.4, 0.9, 0.2), (0.2, -0.3, 1)), c=((-11.2, 14.4, 3.4), (-14.2, 15.0, 7.6), (-0.42, 0.75, 0.4), (-0.1, -0.5, 0.8)), d=((-11.6, 14.8, 2.0), (-15.0, 16.0, 6.4), (-0.48, 0.75, 0.3), (-0.1, -0.5, 0.8))); co, m = co + E, m + E; d /= np.linalg.norm(d); maniga(g, 'b2', sh, co, m, SED, (2.0, 2.1, 2.3, 4.2), FOL, seda(13)); ma(g, 'ma', m + d * 0.2, d, n, POR, 1.22, 0.30, 24, urpa=LL, polze=1, w=0.95, brill=0.4, pell=por)
    ke = tria(pose, q=1.0, a=1.35, f=0.7); f0 = m + d * 5.0 + A(-1.6, 5.2 * ke, 1.6); teranyina(g, 'tn', f0, 5.6 * ke, g.R.T @ rot((0, 0, 1), 12), 8, 3, 0.19, s=5); g.glow(f0, 7.6 * ke, LL, 0.45); g.fanal(f0 + A(0, 0, 4), LL, 0.6, 9)
    for i, x in enumerate((-0.9, 0.0, 0.9)): g.posa('fi%d' % i, tubm(corba([m + d * 3.6 + A(x, 0, 0.3), (m + d * 3.6 + f0) / 2 + A(x * 1.6, 0, 1.0), f0 + A(x * 2.2, -1.2, 0)], pas=6), 0.13, 6), LL, w=0, emet=1, ombra=0)
    P = corba([w_(0.6, 10.0, 0.9), w_(3.4, 2.0, 1.6), w_(1.6, -6.0, 1.4), w_(4.4, -11.0, 1.0)], pas=8); g.posa('pe', tubm(P, 0.17, 6), LL, w=0, emet=1, ombra=0); fu = P[-1]; g.posa('pf', torn([(0, -2.2), (0.35, -1.6), (1.15, 0), (0.45, 1.5), (0.25, 2.4), (0, 2.4)], fu), OR, w=0.95, brill=0.6, res=0.08, pell=dor); g.glow(fu, 2.0, LL, 0.3)
    return g

NOMS = {'filadora': '', 'filadora_a': 'a', 'filadora_f': 'f', 'filadora_c': 'c', 'filadora_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
