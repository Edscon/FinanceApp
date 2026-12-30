# En Bacó, la guardiola (0.107), en gran, dret a la vora del seu plafó, i en petit, per a la icona.
# Era la guardiola de fang d'un castell. L'han trencat tres vegades per buidar-lo i tres vegades l'han cosit amb grapes de ferro. Quan el castell va caure es va posar
# una armadura de la sala d'armes, es va emportar la clau del tresor i va baixar a les masmorres. El que porta a dins li surt en llum per les esquerdes i pels ulls.
from fig_corb import *
from fig_icones28 import fig

FANG, FANG2, FANG3, FOSC, FOSC2 = '#a85f4a', '#5c2b28', '#d79a7c', '#7c4136', '#43201f'
FE, FE2, FE3, ROV, CUI, CUI2 = '#757b8c', '#262835', '#c0c7d6', '#7a4630', '#5f4030', '#2a1a18'
CAPA, CAPA2, CAPA3, OS, OS2, VER, VER2, LLUM = '#37304a', '#15121f', '#5a2436', '#e6dabf', '#8e7a60', '#9c2438', '#420d1e', '#4aa8ff'
def fang(s=3, clar=0.0):
    """Fang cuit de fa segles: clapes fosques, i més clar on toca la llum."""
    def f(V, N): C = taques(FANG, FANG2, 3.0, 0.26, s, 0.2)(V, N); return C + (hexa(FANG3) - C) * (st(0.25, 0.95, 0.6 * N[:, 1] + 0.3 * soroll3(V * 0.8, s + 5) + clar) * 0.55)[:, None]
    return f
def acer(s=1, rov=0.0, k=0.5):
    """Acer vell, com el dels cavallers: ombra blava, llum freda a dalt i òxid."""
    def f(V, N):
        C = hexa(FE2) + (hexa(FE) - hexa(FE2)) * st(-0.45, 0.35, soroll3(V * k, s) + 0.5 * N[:, 1] + 0.12)[:, None]; C = C + (hexa(FE3) - C) * (st(0.40, 0.85, N[:, 1] + 0.5 * soroll3(V * 0.6, s + 4)) * 0.55)[:, None]
        return C + (hexa(ROV) - C) * (st(0.24, 0.50, soroll3(V * 0.42, s + 9) + rov) * 0.7)[:, None]
    return f
dor = lambda s=6: taques('#c8963e', '#6f4a20', 1.8, 0.2, s, 0.3)

def cap_(g, c, T, k=1.0, w=1.2, mira_=0.0):
    """El cap: mira cap a +Z. És d'una guardiola: té la ranura a dalt, les esquerdes i les grapes."""
    q = lambda *v: c + T @ (A(*v) * k); r = lambda *v: tuple(x * k for x in v); d = lambda *v: T @ A(*v); enf = d(0, 0, -1)
    cr = U(ovoide(q(0, 1.8, -1.0), r(10.0, 8.8, 9.2), T), ovoide(q(-6.2, -4.0, 2.4), r(5.6, 5.0, 5.6), T), ovoide(q(6.2, -4.0, 2.4), r(5.6, 5.0, 5.6), T), ovoide(q(0, -6.6, 3.2), r(6.6, 4.6, 5.8), T), k=3.0 * k); f = lambda x, y, e=0.0: toca(cr, q(x, y, 40), enf)
    ran = caixa(q(0, 11.0, -0.6), r(4.4, 4.0, 1.1), 0.2 * k, T); g.posa('cr', rugos(treu(cr, ran, k=0.2 * k), 0.13 * k, 2.4 * k, 4), FANG, w=w, res=0.17 * k, brill=0.22, rev='#1a1016', pell=fang(5))
    # la ranura, reforçada amb una placa de ferro reblada, i la pedra que hi acaba d'entrar
    g.posa('vo', treu(caixa(q(0, 9.7, -0.6), r(6.4, 1.2, 2.9), 0.4 * k, T), ran), FE, w=w * 0.85, res=0.13 * k, brill=0.5, pell=acer(5)); g.posa('vl', caixa(q(0, 8.4, -0.6), r(4.2, 0.6, 1.0), 0.2 * k, T), '#6fb8ff', w=0, res=0.15 * k, emet=1, ombra=0)
    for s in (-1, 1): reblo(g, 'vr%d' % s, q(5.4 * s, 10.9, 0.9), d(0, 1, 0.2), '#d9a045', 0.55 * k, 0.6)
    gema(g, 'ge', q(-0.2, 13.8, -0.6), T @ rot(Z_, 8), 0.50 * k, SA, 6, 21, 1.15, 1.35); g.glow(q(0, 13, 1), 8 * k, LLUM, 0.45); g.fanal(q(0, 14, 5), '#7ab6ff', 0.45, 13 * k)
    # el morro: curt i ample, arrugat, amb una cicatriu
    m = treu(con(q(0, -0.2, 4.6), q(0, -0.6, 9.2), 5.2 * k, 4.5 * k), *[con(q(-5, y, z), q(5, y, z), 0.45 * k, 0.45 * k) for y, z in ((4.7, 7.2), (4.4, 8.8))], k=0.4 * k); g.posa('mo', rugos(m, 0.12 * k, 1.4 * k, 3), FANG, w=w * 0.95, res=0.14 * k, brill=0.25, pell=fang(8))
    g.posa('mp', rugos(ovoide(q(0, -0.6, 12.6), r(6.0, 4.5, 1.9), T), 0.10 * k, 1.8 * k, 5), '#b5705c', w=w, res=0.13 * k, brill=0.3, pell=taques('#c07c66', '#73403a', 2.2, 0.2, 9, 0.24))
    for s in (-1, 1): g.posa('na%d' % s, ovoide(q(2.3 * s, -0.5, 14.2), r(1.15, 1.75, 0.7), T @ rot(Z_, -16 * s)), '#1c0b12', w=0.7, res=0.08 * k, pla=0.9)
    # la boca: mig somriure de qui té la clau, amb les dents serrades i una d'or
    M = [(-8.6, -4.6), (-6.4, -6.6), (-3.2, -7.8), (0.4, -8.2), (4.2, -7.4), (7.4, -5.2), (9.4, -1.8)]; P = corba(np.array([f(x, y)[0] for x, y in M]), pas=8); t = np.linspace(0, 1, len(P)); R_ = np.interp(t, [0, 0.35, 0.65, 0.88, 1], [0.3, 0.75, 1.55, 1.35, 0.25]) * k; g.posa('bo', tubm(P, R_, 12), '#240b14', w=1.0, res=0.1, pla=0.8)
    for i, u in enumerate((0.42, 0.51, 0.60, 0.69, 0.78, 0.87)):
        j = int(u * (len(P) - 1)); p, tg = P[j], P[j + 1] - P[j - 1]; n = d(0, 0, 1); tg = tg / np.linalg.norm(tg); D = np.stack([tg, np.cross(n, tg), n], 1); D[:, 2] /= np.linalg.norm(D[:, 2]); g.posa('de%d' % i, caixa(p + n * R_[j] * 0.8, (0.86 * k, R_[j] * 0.74, 0.5 * k), 0.22 * k, D), '#e0ab45' if i == 3 else '#d8cba8', w=0.7, res=0.08 * k, brill=0.8 if i == 3 else 0.2)
    # els ullals: un de sencer i l'altre escapçat, amb la punta de ferro
    for s, x, y in ((-1, 6.2, -5.4), (1, 7.0, -4.6)):
        p = f(x * s, y)[0]; V = corba([p - d(0, 0.4, 0.8) * k, p + d(1.3 * s, 0.8, 2.6) * k, p + d(2.4 * s, 4.2, 3.0) * k, p + d(1.8 * s, 7.4, 2.2) * k], pas=8); t = np.linspace(0, 1, len(V)); r_ = np.interp(t, [0, 0.55, 1], [1.55, 1.2, 0.14]) * k; i = int(len(V) * 0.60)
        if s < 0: g.posa('uk', tubm(V, r_, 12), OS, w=1.0, res=0.1, brill=0.4, pell=taques(OS, OS2, 2.0, 0.22, 4)); g.posa('uan', torn([(0.95 * k, -0.6 * k), (1.75 * k, -0.5 * k), (1.75 * k, 0.5 * k), (0.95 * k, 0.6 * k)], V[12], base(V[13] - V[11])), '#d9a045', w=0.8, res=0.08, brill=0.6, pell=dor(4))
        else: g.posa('ue', tubm(V[:i + 1], r_[:i + 1], 12), OS, w=1.0, res=0.1, brill=0.4, pell=taques(OS, OS2, 2.0, 0.22, 6)); g.posa('ul', tubm(V[i - 2:], r_[i - 2:] + 0.24 * k, 12), FE, w=0.95, res=0.1, brill=0.6, pell=acer(7))
    # els ulls: dues brases blaves sota unes celles pesades; una, amunt, com qui et pren la mida
    for s in (-1, 1):
        p, n = f(4.9 * s, 4.1); B = base(d(0, 1, 0), n * 0.7 + d(0, 0, 0.5)); p = p - n * 0.3 * k; a = 20 if s < 0 else 8
        g.posa('uf%d' % s, ovoide(p, r(3.0, 2.0, 1.1), B @ rot(Z_, a * s)), '#140a14', w=1.0, res=0.09 * k, pla=0.9)
        ut = placa([(x * k, y * k) for x, y in ((-2.2, -0.2), (-0.8, -1.1), (1.0, -1.1), (2.2, 0.2), (0.9, 0.75), (-0.9, 0.55))], 0.24 * k, p + B @ A(0, -0.25, 1.05) * k, B @ rot(Z_, a * s), r=0.04, suau=True); g.posa('ui%d' % s, ut, '#bfe6ff', w=0, emet=1, ombra=0, res=0.06 * k); g.posa('un%d' % s, ovoide(p + B @ A(mira_, -0.3, 1.35) * k, r(0.42, 0.9, 0.2), B), '#0e2a66', w=0, emet=1, ombra=0, res=0.05 * k); g.glow(p + n * 1.0 * k, 5.0 * k, LLUM, 0.55)
        y = 2.15 if s < 0 else 2.9; g.posa('ce%d' % s, rugos(ovoide(p + B @ A(-0.2 * s, y, 0.7) * k, r(3.9, 1.25, 1.75), B @ rot(Z_, (24 if s < 0 else 4) * s)), 0.14 * k, 1.1 * k, 6), FOSC, w=1.05, res=0.11 * k, pell=taques(FANG, FOSC2, 1.8, 0.05, 14 + s, 0.2))
    # les orelles, esparracades: una amb una mossegada i dues anelles, l'altra amb un tros de menys i una grapa
    F0 = [(-0.4, 12.4), (1.0, 9.8), (2.6, 9.6), (4.4, 6.2), (5.0, 3.0), (4.0, -0.8), (-4.0, -0.8), (-5.0, 3.4), (-3.2, 8.4)]; F1 = [(0.6, 12.0), (2.8, 9.0), (1.9, 7.2), (4.4, 6.2), (5.0, 3.4), (4.0, -0.8), (-4.0, -0.8), (-5.0, 3.6), (-2.6, 8.4)]; esc = lambda L, u: [(x * k * u, y * k * u) for x, y in L]
    for s, F in ((-1, F0), (1, F1)):
        o = q(7.4 * s, 6.6, -1.0); D = T @ rot(Z_, -50 * s) @ rot(Y_, 24 * s) @ rot(X_, 14); g.posa('or%d' % s, placa(esc(F, 1.0), 1.0 * k, o, D, r=0.4 * k, bisell=0.45 * k), FANG, w=w * 0.95, res=0.14 * k, brill=0.2, pell=fang(20 + s)); g.posa('oi%d' % s, placa(esc(F0, 0.62), 0.5 * k, o + D @ A(0, 0.9, 1.0) * k, D, r=0.25 * k), '#4e1f28', w=0.8, res=0.12 * k, pla=0.5)
        if s > 0: [g.posa('an%d' % i, aro(o + D @ A(x + 0.6, y, 0.2) * k, 1.05 * k, 1.85 * k, 0.42 * k, D @ rot(Y_, 68)), '#d9a045', w=0.85, res=0.09 * k, brill=0.8, pell=dor(6 + i)) for i, (x, y) in enumerate(((3.9, 3.0), (3.5, 0.8)))]
    # les esquerdes, amb la llum de dins, i les grapes que les tanquen
    def esq(n_, L, G, gr=1.0):
        Q = [f(x, y) for x, y in L]; g.raya([p + n * 0.05 for p, n in Q], 1.05 * k * gr, marge=99); g.raya([p + n * 0.14 for p, n in Q], 0.55 * k * gr, marge=99, c='#a8e0ff'); g.glow(Q[len(Q) // 2][0] + Q[len(Q) // 2][1], 4.6 * k, '#3f9cff', 0.42)
        for j, i in enumerate(G):
            p, n = Q[i]; t_ = Q[i + 1][0] - Q[i - 1][0]; t_ = t_ / np.linalg.norm(t_); e = np.cross(n, t_); V = [p - e * 1.9 * k - n * 0.3 * k, p - e * 1.6 * k + n * 0.75 * k, p + e * 1.6 * k + n * 0.75 * k, p + e * 1.9 * k - n * 0.3 * k]; g.posa('gr%s%d' % (n_, j), tub(V, [0.5 * k] * 4, k=0.2), '#a7acbc', w=0.85, res=0.09, brill=0.6, pell=acer(50 + j))
    esq('a', [(-2.6, 9.6), (-1.2, 8.2), (-2.4, 6.8), (-0.6, 5.6), (-1.4, 4.4)], (1, 3)); esq('b', [(9.4, 3.0), (8.2, 1.4), (9.0, -0.2), (7.6, -1.4)], (1,), 0.85); esq('c', [(-9.4, -0.4), (-8.2, -1.6), (-9.2, -3.0), (-7.8, -4.2)], (2,), 0.85)
    return cr

def clau(g, m, d, n, baix, dalt, k=1.0):
    """La clau del tresor: més alta que ell, amb l'anella a baix, com un contrapès, i les dents a dalt, esmolades com una destral."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, z=0.0: m + B @ A(x, y, z); E = lambda L: [(x * k, dalt + y * k) for x, y in L]
    g.posa('pal', cares(rugos(con(w_(0, -baix), w_(0, dalt + 7.4 * k), 1.12, 1.25), 0.10, 1.0, 5), 1.3, 0.10, 6), FE, w=1.25, res=0.13, brill=0.5, pell=acer(3))
    [g.posa('ar%d' % i, torn([(0, -0.8), (1.9, -0.7), (2.3, 0), (1.9, 0.7), (0, 0.8)], w_(0, y), B), '#c8963e', w=1.0, res=0.12, brill=0.6, pell=dor(8 + i)) for i, y in enumerate((-baix + 0.6, dalt - 4.6 * k, dalt + 7.0 * k))]
    # les dents: una fulla de ferro gastat, amb la llum blava a les osques
    D = E([(0.6, -3.8), (4.6, -4.4), (9.6, -6.2), (11.0, -3.6), (10.4, -1.4), (7.2, -1.2), (7.2, 0.4), (10.8, 0.4), (11.2, 2.4), (7.4, 2.6), (7.4, 4.0), (10.8, 4.4), (10.4, 7.2), (9.0, 8.8), (4.6, 6.4), (0.6, 5.8)])
    g.posa('de', placa(D, 1.15, m, B, r=0.08, bisell=0.55), FE, w=1.35, res=0.14, brill=0.6, pell=lambda V, N: (lambda C, L: C + (hexa('#9fdcff') - C) * (st(8.6 * k, 11.4 * k, L[:, 0]) * 0.85)[:, None])(acer(7)(V, N), (V - m) @ B)); [g.glow(w_(9.6 * k, dalt + y * k, 0.8), 4.6 * k, LLUM, 0.45) for y in (-3.4, 1.4, 6.4)]
    [reblo(g, 'rd%d' % i, w_(2.7 * k, dalt + y * k, 1.2), B[:, 2], '#d9a045', 0.55, 0.6) for i, y in enumerate((-2.6, 1.0, 4.4))]; g.posa('pc', con(w_(-0.8 * k, dalt + 1.0 * k), w_(-5.6 * k, dalt + 1.8 * k), 1.5 * k, 0.12), FE, w=1.05, brill=0.5, res=0.12, pell=acer(9)); g.posa('pu', con(w_(0, dalt + 7.2 * k), w_(0, dalt + 12.4 * k), 1.35 * k, 0.1), FE, w=1.05, brill=0.5, res=0.12, pell=acer(8))
    # l'anella: un trèvol de ferro
    o = w_(0, -baix - 3.6 * k); g.posa('an0', U(*[anella_(o + B @ (A(x, y, 0) * k), 2.3 * k, 0.72 * k, B) for x, y in ((0, 0.4), (-2.6, -2.6), (2.6, -2.6))], k=0.4), FE, w=1.2, res=0.13, brill=0.5, pell=acer(11)); return w_
def anella_(c, r, gr, B): return treu(torn([(r - gr, -gr), (r + gr, -gr), (r + gr * 1.2, 0), (r + gr, gr), (r - gr, gr), (r - gr * 1.2, 0)], c, B @ rot(X_, 90)))

def gran():
    g = Figura(gir=-20, cap=8, U=92, y0=62, alt=70, px=12); o = A(0, 0, 0)
    # les potes, curtes i de peülla, amb els camals esparracats i les canelleres
    for s, p, a in ((-1, A(-5.0, 0, -0.6), -26), (1, A(5.2, 0, 2.4), 18)):
        B = rot((0, 1, 0), a); X = lambda *v: p + B @ A(*v); [g.posa('pu%d%d' % (s, x), U(con(X(0.98 * x, 1.0, 1.9), X(0.8 * x, 3.0, 0.4), 1.65, 1.45), con(X(0.98 * x, 0.9, 1.9), X(0.8 * x, 0.8, 4.0), 1.45, 0.7), k=0.5), '#2a2024', w=1.0, brill=0.35, res=0.11, pell=taques('#43363a', '#140e12', 1.6, 0.15, 5)) for x in (-1, 1)]
        hp = A(4.0 * s, 10.0, -0.4); g.posa('cal%d' % s, rugos(U(con(hp, X(0, 5.6, -0.2), 4.7, 3.7), k=0.5), 0.25, 1.4, 3 + s), '#3a3240', w=1.1, res=0.15, pell=drap('#3f3647', '#17131c', 5, 0.5)); g.posa('gre%d' % s, torn([(2.4, -2.4), (3.3, -2.3), (4.1, 1.4), (4.4, 2.4), (3.6, 2.6), (2.6, 1.2)], X(0, 4.4, 0.0), B @ rot(X_, 4)), FE, w=1.1, res=0.13, brill=0.5, pell=acer(15 + s)); [reblo(g, 'rg%d%d' % (s, x), X(2.3 * x, 5.6, 3.3), B @ A(0.5 * x, 0, 1), '#d9a045', 0.42, 0.5) for x in (-1, 1)]
    # el cos: una panxa de guardiola dins d'un gambesó vell
    cos_ = U(ovoide(A(0, 19.0, -0.6), (9.0, 6.8, 6.8)), ovoide(A(0, 13.0, 1.0), (10.2, 7.2, 8.8)), k=2.0); g.posa('cos', rugos(cos_, 0.14, 1.6, 2), CUI, w=1.2, res=0.17, pell=drap('#5a4a52', '#231b26', 3, 0.42)); f = lambda x, y, e=0.0: toca(cos_.infla(e), A(x, y, 0), (0, 0, -1))
    for i, x in enumerate((-7.4, 7.6)): g.raya([f(x + 0.3 * np.sin(y), y)[0] for y in np.linspace(9, 19, 9)], 0.55, marge=1.2)
    # la capa, estripada, que li penja al darrere
    esq = U(ovoide(A(0, 18.4, -1.0), (9.8, 6.8, 7.2)), con(A(-2, 22.6, -0.6), A(-9.4, 20.6, -0.4), 3.2, 4.0), con(A(2, 22.6, -0.6), A(9.4, 20.6, -0.4), 3.2, 4.0), k=1.2); Gc = fina(vestit(esq, 24.6, 2.2, (7.4, 5.4), (27.0, 13.0), (0, -0.6), (-3.0, -5.6), 1.7, 9, nu=88, nv=32, s=12, a0=66, a1=294, vent=(-7.0, 1.2, -5), passos=210), 4); g.posa('capa', graella(esparraca(Gc, 0.42, 12, 6)), CAPA, rev=CAPA3, w=1.3, plec=0.36, pell=drap(CAPA, CAPA2, 8, 0.4, -0.05, 0.45))
    # la panxa és una caixa forta: porta de ferro rodona, reblada, amb el pany que crema per dins
    p, n = f(0.2, 13.0, 0.4); D = base(n, (0, 1, 0)); g.posa('por', torn([(0, -0.8), (6.7, -0.8), (7.2, 0.0), (6.8, 1.0), (5.7, 1.35), (5.2, 0.75), (2.4, 1.3), (0, 1.4)], p, D), FE, w=1.3, res=0.14, brill=0.6, pell=acer(22, 0.05))
    for i, a in enumerate(np.radians(np.arange(0, 360, 45) + 22)): reblo(g, 'rp%d' % i, p + D @ A(6.1 * np.sin(a), 1.2, 6.1 * np.cos(a)), n, '#d9a045', 0.62, 0.65)
    h = lambda x, y, z: p + D @ A(x, 0, y) + n * z; up = D @ A(0, 0, 1); sg = 1 if up[1] > 0 else -1; h = lambda x, y, z=1.55: p + n * z + (D @ A(x, 0, y * sg)); BP = np.stack([D[:, 0], up * sg, n], 1); BP[:, 0] = np.cross(BP[:, 1], BP[:, 2])
    esc_ = placa([(-2.3, 2.6), (0, 3.4), (2.3, 2.6), (2.6, 0), (1.8, -2.6), (0, -3.6), (-1.8, -2.6), (-2.6, 0)][::-1], 0.35, h(0, 0, 1.35), BP, r=0.1, bisell=0.15); g.posa('esc', esc_, '#c8963e', w=1.0, res=0.1, brill=0.6, pell=dor(12))
    g.posa('pan', U(ovoide(h(0, 0.7, 1.75), (1.15, 1.15, 0.3), BP), con(h(0, 0.4, 1.75), h(0, -1.9, 1.75), 0.5, 0.75), k=0.15), '#c8ecff', w=0.8, res=0.07, emet=1, ombra=0); g.glow(h(0, 0, 2.4), 6.4, LLUM, 0.6); g.fanal(h(0, 0, 6), LLUM, 0.45, 9)
    g.raya([h(x, y, 1.45) for x, y in ((3.0, 2.6), (4.0, 3.4), (3.8, 4.2), (4.8, 4.6))], 0.5, marge=1.4)   # un cop de destral que no la va obrir
    # corretges i cinturó
    for s in (-1, 1): P = [f(x * s, y, 0.45) for x, y in ((4.6, 18.4), (5.6, 21.2), (5.8, 24.2))]; g.posa('cor%d' % s, cinta(corba([p_ for p_, _ in P], pas=6), 1.25, np.array([P[min(2, int(round(i / 6)))][1] for i in range(13)]), 0.5), CUI, w=1.0, pell=drap('#6a4836', CUI2, 9 + s)); q_, n_ = f(5.1 * s, 19.8, 0.8); g.posa('ane%d' % s, anella(q_ + n_ * 0.3, 1.05, 0.3, n_), '#d9a045', w=0.8, brill=0.5)
    # el mocador vermell dels aventurers i el coll de la capa
    R = np.random.default_rng(4); ce = U(cos_.infla(0.8), con(A(-3, 22.6, -0.4), A(-9.6, 20.6, 0), 3.8, 4.4), con(A(3, 22.6, -0.4), A(9.6, 20.6, 0), 3.8, 4.4), k=1.2); Ge = vestit(ce, 26.0, 18.0, (6.6, 6.0), (13.2, 10.4), (0, -0.2), (0, -0.6), 0.9, 10, nu=80, nv=20, s=6, vent=(0, 0, -2), passos=170); g.posa('esl', graella(esparraca(fina(Ge, 4, True), 0.42, 13, 6, True), True), VER, rev=VER2, w=1.2, plec=0.36, pell=drap(VER, VER2, 8, 0.42, -0.05, 0.42))
    # l'espatllera, de tres làmines, a l'espatlla de la clau
    sh = A(9.4, 20.8, 0.2); Q = rot(Z_, -34) @ rot(X_, 8)
    for i, (rr, y) in enumerate(((6.4, -2.6), (6.2, -0.8), (5.9, 1.2))): g.posa('esp%d' % i, torn([(rr * 0.98, -1.2), (rr * 1.06, -1.1), (rr * 0.98, 1.2), (rr * 0.72, 3.0), (rr * 0.35, 3.9), (0, 4.1), (0, 3.4), (rr * 0.6, 2.4)], sh + Q @ A(0, y, 0), Q), FE, w=1.2, res=0.15, brill=0.55, pell=acer(30 + i, 0.04)); 
    [reblo(g, 're%d' % i, sh + Q @ A(6.3 * np.sin(a), -2.9, 6.3 * np.cos(a)), Q @ A(np.sin(a), 0, np.cos(a)), '#d9a045', 0.5, 0.55) for i, a in enumerate(np.radians((-50, -10, 30, 70)))]; [g.posa('ep%d' % i, con(sh + Q @ A(x, 4.4, z), sh + Q @ A(x * 1.7, 8.6 - abs(x) * 0.5, z), 1.0, 0.08), FE3, w=0.95, res=0.1, brill=0.5, pell=acer(36 + i)) for i, (x, z) in enumerate(((-1.6, 1.0), (2.0, 1.6)))]
    cap_(g, A(0.2, 33.4, 3.6), rot(Z_, 4) @ rot(Y_, 6) @ rot(X_, 9), 0.86, 1.2, 0.25)
    def brac(n, s, sh, co, m, d, man=0.98):
        wr = puny(g, 'm' + n, m, d, m - co, FANG, 1.12, 2.0, ma=-s, w=1.0); u = (wr - co) / np.linalg.norm(wr - co); g.posa('br' + n, rugos(U(ovoide(sh, (4.8, 4.6, 4.6)), con(sh, co, 4.2, 3.2), con(co, wr, 3.5, 2.8), k=1.0), 0.13, 1.5, 6), FANG, w=1.15, res=0.15, pell=fang(20 + s, 0.05)); g.posa('bz' + n, torn([(2.7, -2.6), (3.5, -2.5), (4.4, 1.8), (4.0, 2.4), (3.0, 1.6)], wr - u * 2.9, base(-u)), FE, w=1.1, brill=0.5, res=0.13, pell=acer(12 + s)); g.posa('bq' + n, torn([(3.2, -0.5), (4.1, -0.4), (4.1, 0.4), (3.2, 0.5)], wr - u * 2.6, base(u)), CUI, w=0.85, res=0.11, pell=drap('#6a4836', CUI2, 7)); return wr
    # una mà aguanta la clau, plantada a terra com una alabarda
    co, m, d = A(16.0, 15.6, 2.4), A(18.4, 17.6, 8.6), A(0.05, 1, 0.02); d /= np.linalg.norm(d); clau(g, m, d, (-0.16, 0, 1), 9.6, 17.4, 0.98); brac('1', 1, A(9.4, 20.4, 0.2), co, m, d)
    # l'altra té agafat pel coll un sac que no para de rebentar
    co, m = A(-15.2, 15.6, 2.0), A(-17.2, 14.6, 8.4); d = A(0.12, 1, 0.05); d /= np.linalg.norm(d); S = m + A(-0.6, -8.4, 0.6); sc = U(ovoide(S + A(0, -0.6, 0), (6.9, 5.6, 5.8)), con(S, m + A(0, -1.2, 0), 4.6, 1.5), k=2.0); esb = ovoide(S + A(1.6, 0.4, 5.6), (2.7, 1.9, 2.4), rot(Z_, 24)); g.posa('sa', rugos(treu(sc, esb, k=0.3), 0.26, 1.8, 5), '#6e523c', w=1.3, res=0.16, rev='#1a1016', pell=taques('#775a42', '#33231a', 2.4, 0.28, 4, 0.18)); g.posa('sb', rugos(torn([(0.9, 1.4), (1.6, 1.6), (3.1, 3.4), (2.8, 4.6), (1.8, 4.2), (1.0, 2.6)], m, base(d)), 0.3, 1.0, 6), '#7f6148', w=1.1, res=0.13, pell=taques('#80624a', '#3a281d', 1.8, 0.25, 7)); corda(g, 'sl', [m + A(1.9 * np.sin(a), -2.6, 1.9 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 16)], 0.42, VER); brac('2', -1, A(-9.4, 20.4, 0.2), co, m, d)
    for i, (x, y) in enumerate(((-3.0, 2.6), (-0.6, 3.4), (3.4, 3.4))): g.raya([toca(sc, S + A(x * (1 + 0.5 * t), y - 5.2 * t, 40), (0, 0, -1))[0] for t in np.linspace(0, 1, 9)], 0.5, marge=1.2)
    [g.posa('pe%d' % i, tubm(np.array([toca(sc, S + A(x - 0.8, y - 0.2 * (-1) ** i, 40), (0, 0, -1))[0] + A(0, 0, 0.2), toca(sc, S + A(x + 0.8, y + 0.2 * (-1) ** i, 40), (0, 0, -1))[0] + A(0, 0, 0.2)]), 0.24, 6), '#b8a78e', w=0.5) for i, (x, y) in enumerate(((-4.0, -1.6), (-3.6, -2.7), (-3.2, -3.8)))]
    gm = lambda n, p, k, gz, s, ll=1.05: gema(g, n, p, g.R.T, k, SA, gz, s, ll, 1.2)
    gm('s0', S + A(1.2, 0.9, 5.0), 0.30, 16, 41); gm('s1', S + A(2.9, -0.6, 5.4), 0.24, -34, 42); g.glow(S + A(1.6, 0, 7), 6, LLUM, 0.45)
    for i, (x, z, k, gz) in enumerate(((-14.6, 14.6, 0.32, 22), (-10.6, 14.0, 0.22, -46), (-20.6, 13.0, 0.25, -14), (13.0, 12.6, 0.28, -20), (24.6, 9.4, 0.26, 40), (-7.6, 15.4, 0.17, 14))): gm('t%d' % i, A(x, 2.0 + 5 * k, z), k, gz, 50 + i)
    return g

def petit():
    g = fig(U=45, gir=0, cap=0); T = g.R.T @ rot(Z_, 4) @ rot(Y_, 15) @ rot(X_, 6); c = g.R.T @ A(-0.4, -3.4, 0)
    P = [c + T @ A(11.0 * np.sin(a), -10.6 - 1.2 * np.cos(a), 1 + 9.0 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 41)]; g.posa('mo_', rugos(tub(P, [2.7 + 0.5 * np.sin(i * 1.3) for i in range(41)], k=0.8), 0.4, 1.8, 5), VER, w=1.6, res=0.2, pell=drap(VER, VER2, 8, 0.4)); cap_(g, c, T, 1.0, 1.7, 0.3); return g

def fes(v): return gran() if v == 'gran' else petit()
NOMS = {'ret_guardiola': 'gran', 'ic_guardiola': 'petit'}
