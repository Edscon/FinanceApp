# El Fanaler: el fanal de carrer que porta per cap es va trencar fa anys, i en comptes d'apagar-se se li va escapar la flama. Ara somriu, i encén tot el que troba.
import sys
from heroi import *
ABR, ABR2, PEL, PEL2, REV, BOT, VERM, VERM2, FE, FE2, FE3, OR, CUIR, LL = '#2c3352', '#14162a', '#33406a', '#191e38', '#4c1f2a', '#2e2733', '#c4302e', '#5e1424', '#3a3e4e', '#171923', '#737c92', '#c99a4e', '#54382e', '#2fc4f0'
CYAN = ('#1489c8', '#58dcfa', '#f2feff')
VIDRE, CARA = ('#1f9cc8', '#0f4668', '#081a30', '#14587c'), '#f4feff'  # el vidre, del mig a la vora, i el blanc dels ulls i de la rialla
fer = lambda s=5, m=2.2: taques(FE, FE2, m, 0.16, s, 0.25)

def flama(g, nom, p, h, k=1.0, gir=0.0, inc=0.0, cols=None):
    """Una llengua de foc que mira a càmera, ajaguda pel vent (gir, en graus)."""
    B = g.R.T @ rot((0, 0, 1), gir); p = np.asarray(p, float); cols = cols or CYAN; F = [(-0.45, 0.0), (-0.95, 0.5), (-0.62, 1.05), (-0.98, 1.65), (-0.3, 1.45), (0.05 + inc, 2.6), (0.28, 1.5), (0.8, 1.85), (0.68, 1.0), (0.92, 0.5), (0.45, 0.0)]
    for i, (c, s) in enumerate(zip(cols, (1, 0.68, 0.38))): g.posa(nom + str(i), placa(np.array(F) * h / 2.6 * s * np.array([k, 1]), 0.12, p + B @ A(0, 0.05 * i * h, 0.16 * i), B, r=0.03, suau=True), c, w=0, emet=1, res=0.09, ombra=0)

def cap_fanal(g, c, T, k=1.0, cara='', vent=16.0, fl=1.0):
    """El fanal que porta per cap: ferro negre, el vidre fosc, la cara encesa i el foc que surt pel sostre obert. c: on seu, damunt de les espatlles."""
    q = lambda *v: c + T @ (A(*v) * k); P = lambda L: [(r * k, y * k) for r, y in L]; sq = quad(10); B = T @ rot((1, 0, 0), 10.5); zf = lambda y: 3.2 + (y - 0.9) * 0.186
    def llum(V, N):
        L = (V - c) @ T / k; d = np.linalg.norm((L - A(0, 4.4, 3.4)) * A(0.72, 0.8, 0.5), axis=1); a, b, e = (hexa(x) for x in VIDRE[:3]); t = st(0.4, 2.9, d)[:, None]; u = st(2.4, 5.0, d)[:, None]; return (a * (1 - t) + b * t) * (1 - u) + e * u
    g.posa('vidre', torn(P([(0, 0.9), (3.2, 0.9), (4.75, 9.2), (0, 9.2)]), c, T, ang=sq), VIDRE[3], w=0.9, emet=1, res=0.14, pell=llum, ombra=1)
    for i, (sx, sz) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))):
        g.posa('post%d' % i, U(con(q(3.25 * sx, 0.4, 3.25 * sz), q(4.85 * sx, 9.6, 4.85 * sz), 0.72 * k, 0.8 * k), con(q(3.2 * sx, 0.4, 3.2 * sz), q(3.0 * sx, -1.9, 3.0 * sz), 0.75 * k, 0.12 * k)), FE, w=1.0, res=0.12, brill=0.45, pell=fer(3 + i))
        g.posa('pin%d' % i, U(ovoide(q(5.0 * sx, 10.6, 5.0 * sz), (1.05 * k, 0.9 * k, 1.05 * k), T), con(q(5.05 * sx, 10.8, 5.05 * sz), q(5.9 * sx, 15.0, 5.9 * sz), 0.85 * k, 0.06 * k), k=0.4), FE, w=0.95, res=0.12, brill=0.45, pell=fer(8 + i))
    g.posa('base', U(torn(P([(0, -0.6), (3.0, -0.6), (4.2, 0.1), (4.2, 1.05), (0, 1.05)]), c, T, ang=sq), torn(P([(0, -2.4), (2.4, -2.4), (2.7, -0.4), (0, -0.4)]), c, T)), FE, w=1.1, res=0.14, brill=0.45, pell=fer(2))
    g.posa('cercol', torn(P([(0, 8.9), (5.45, 8.9), (5.8, 9.4), (5.5, 10.3), (0, 10.3)]), c, T, ang=sq), FE, w=1.1, res=0.14, brill=0.5, pell=fer(6))
    # el sostre, de punxa gòtica i obert de dalt
    g.posa('sostre', torn(P([(0, 10.2), (5.1, 10.2), (4.0, 11.4), (3.2, 13.0), (0, 13.0)]), c, T, ang=sq), FE2, w=1.1, res=0.14, brill=0.35, pell=taques('#2b2e3b', '#12131c', 2.2, 0.16, 4, 0.25))
    g.posa('fronto', treu(placa([(x * k, y * k) for x, y in ((-3.7, -0.2), (3.7, -0.2), (2.6, 1.6), (1.1, 3.0), (0, 5.4), (-1.1, 3.0), (-2.6, 1.6))], 0.6 * k, q(0, 10.2, 5.0), T @ rot((1, 0, 0), -14), r=0.08, bisell=0.25)), FE, w=1.0, res=0.12, brill=0.5, pell=fer(7))
    p = q(0, 11.6, 5.15); g.posa('rosassa', ovoide(p, (0.8 * k, 0.8 * k, 0.3 * k), T), CYAN[1], w=0.6, emet=1, ombra=0, res=0.07)
    for i in range(8): a = 2 * np.pi * i / 8 + 0.39; d = T @ A(np.sin(a), 0, np.cos(a)); g.posa('dent%d' % i, con(q(0, 12.4, 0) + d * 2.9 * k, q(0, (15.0, 16.2)[i % 2], 0) + d * 4.0 * k, 0.75 * k, 0.08 * k), FE, w=0.85, res=0.11, brill=0.4, pell=fer(12 + i))
    # la cara: dos ulls de tall i una rialla de serra
    al = 1.0 if cara != 'f' else 0.55; sac = -3 if cara == 'f' else 0
    U_ = [(-1.75, 0.95), (-0.2, 0.55), (1.45, -0.45), (1.25, -1.25), (0.0, -1.2), (-1.2, -0.55)]
    for s in (-1, 1):
        for j, (e, col) in enumerate(((1.28, CYAN[1]), (1.0, CARA))): g.posa('ull%d%d' % (s, j), placa([(-x * s * k * e, y * k * e * al) for x, y in U_][::1 if s < 0 else -1], 0.14, q(2.0 * s, 6.5 + sac * 0.1, zf(6.5) + 0.35) + B @ A(0, 0, 0.12 * j), B, r=0.05), col, w=0, emet=1, res=0.06, ombra=0)
        g.glow(q(2.0 * s, 6.5, zf(6.5) + 1.0), 3.4 * k, LL, 0.55)
    ob = {'': 1.0, 'a': 1.75, 'f': 0.8}.get(cara, 1.0); xs = np.linspace(-3.15, 3.15, 11); cor = lambda x: 0.13 * x * x - 0.2 if cara != 'f' else 0.35 - 0.06 * x * x
    dalt = [(x, cor(x) + (0.62 if i % 2 else 0.05) * (1 - 0.09 * x * x) * (1 if 0 < i < 10 else 0)) for i, x in enumerate(xs)]; baix = [(x, cor(x) - ob * ((0.45 if i % 2 else 1.35) * (1 - 0.088 * x * x)) * (1 if 0 < i < 10 else 0) - 0.03) for i, x in enumerate(xs)]
    for j, (e, col) in enumerate(((0.32, CYAN[1]), (0.0, CARA))): g.posa('boca%d' % j, placa([(x * k, y * k) for x, y in dalt[::-1] + baix][::-1], 0.14, q(0, 3.15, zf(3.15) + 0.32) + B @ A(0, 0, 0.12 * j), B, r=0.05).infla(e * k * 0.6), col, w=0, emet=1, res=0.06, ombra=0)
    # el foc que s'escapa: una cabellera ajaguda pel vent
    for i, (x, z, H, b, gi) in enumerate(((0.2, -1.6, 13.5, 1.15, 1.0), (-1.9, -1.4, 11.5, 1.0, 1.9), (2.0, -1.2, 9.6, 1.0, 0.3), (-2.9, -0.4, 8.4, 0.85, 2.7), (0.6, 0.2, 8.2, 0.95, 0.7), (2.7, 0.2, 6.0, 0.8, -0.2))): flama(g, 'foc%d' % i, q(x, 12.6, z), H * k * fl, b, vent * gi, 0.1)
    g.glow(q(-1.5, 17, 0), 10.5 * k, LL, 0.5); g.glow(q(0, 5, 2), 8.5 * k, LL, 0.2); g.fanal(q(0, 1.0, 8.5), LL, 0.9, 13.0); g.fanal(q(0, 17.0, 6.0), LL, 0.7, 12.0); g.fanal(q(0, -3.5, 4.0), LL, 0.6, 9.0); return q

def bufanda(g, cc, r=4.7, k=1.0):
    """Tres voltes mal posades, cada una torta cap a un costat, i un cap que penja al davant."""
    for i, (y, r_, k_, ix, iz, f) in enumerate(((-1.7, r * 1.06, 1.15, 7, -13, 0.0), (0.0, r * 0.95, 1.3, 4, 9, 1.7), (1.3, r * 0.8, 0.95, 6, -6, 3.1))):
        t = np.linspace(np.pi, 3 * np.pi, 57); R = rot((0, 0, 1), iz) @ rot((1, 0, 0), ix); W = k * k_ * (1 + 0.16 * np.sin(3 * t + f) + 0.08 * np.sin(7 * t + f))
        g.posa('buf%d' % i, tubm(np.array([cc + R @ A(r_ * np.sin(a), 0.35 * np.sin(2 * a + f), r_ * 0.9 * np.cos(a)) + A(0, y, 0) for a in t]), W, 11), VERM, w=1.05, pell=drap(VERM, VERM2, 5 + i, 0.75, -0.05, 0.3))
    P = corba([cc + A(2.6, -1.4, 3.6), cc + A(3.1, -4.0, 5.2), cc + A(2.4, -7.4, 5.8), cc + A(2.9, -10.6, 5.6)], pas=10); n = len(P); t = np.linspace(0, 1, n); G = np.stack([P + np.outer(u * 1.25 * k * np.interp(t, [0, 0.3, 1], [0.7, 1.0, 1.25]), A(0.96, 0.05, -0.26)) for u in np.linspace(-1, 1, 11)], 0)
    g.posa('cap', graella(esparraca(fina(G, 2), 0.16, 4, 6)), VERM, rev=VERM2, w=0.95, plec=0.36, pell=drap(VERM, VERM2, 14, 0.6))

def icona():
    """De prop, per a la icona de l'aplicació: les espatlles, la bufanda al vent i el fanal encès."""
    g = Figura(gir=-22, cap=5, U=48, y0=41, alt=44, px=40); cosp = U(ovoide(A(0, 5, 0), (6, 6.5, 4.6)), con(A(-3, 9.6, 0), A(-8.6, 7.8, 0.8), 2.8, 3.6), con(A(3, 9.6, 0), A(8.6, 7.8, 1.0), 2.8, 3.6), k=1.4); Ge = vestit(cosp, 12.4, 0.0, (4.2, 3.6), (13.5, 9.6), (0, 0), (0, 0), 0.7, 7, nu=72, nv=26, s=9, vent=(-3, 0, -1), passos=170)
    g.posa('escl', graella(fina(Ge, 4, True), True), PEL, rev=REV, w=1.2, plec=0.36, pell=drap(PEL, PEL2, 8)); cc = A(0.2, 12.4, 1.0); T = rot((0, 0, 1), -7) @ rot((0, 1, 0), 2) @ rot((1, 0, 0), 5); bufanda(g, cc, 5.2, 1.1)
    cinta_vent(g, 'cua0', [cc + A(-4.4, 0, -0.6), cc + A(-8.4, 2.6, -1.8), cc + A(-12.4, 1.4, -2.4), cc + A(-16.4, 4.2, -2.8)], 2.4, VERM, VERM2, 1); cap_fanal(g, cc + T @ A(0, 1.6, 0), T, 1.0, "", 14.0, 0.82); return g

def fes(pose=''):
    if pose == 'icona': return icona()
    g = Figura(gir=-27, cap=8, U=74, y0=54, alt=62); o = cosse(pose, (0.8, -1.3, 0.8), (-1.8, -0.8, -1.8), (0.3, -0.5, 0.4)); dx, dy, dz = o; fo = 8 if pose == 'f' else -8
    botes(g, pose, (2.0, 8.6 + dy, 0), BOT, 1.75, 3.4, 3.5, 4.4, '#231d2c', doblec=VERM2, punta=1.15)
    # el cos prim i l'abric llarg, esquinçat, que s'obre com una campana
    tors = U(ovoide(A(0, 15.0, 0) + o, (5.0, 5.0, 4.0)), ovoide(A(0, 10.4, 0) + o * 0.6, (4.2, 3.0, 3.6)), k=1.6)
    cam_ = [con(A(2.1 * s, 9.0, 0) + o * 0.5, p * A(1.0, 0, 1) + A(0, 3.4, 0), 2.6, 3.4) for s, (p, _, _) in zip((-1, 1), peus(pose, 3.5, 4.4))]
    G = vestit(U(tors.infla(0.4), *cam_, k=0.8), 13.4 + dy, 1.6, (4.8, 4.1), (11.6, 9.8), (dx * 0.8, dz * 0.8), (-1.2, -1.4), 1.0, 6, nu=66, nv=28, s=6, a0=26, a1=334, vent=(fo, 0, -5), passos=220)
    g.posa('fald', graella(esparraca(fina(G, 4), 0.34, 7, 5)), ABR, rev=REV, w=1.15, plec=0.36, pell=drap(ABR, ABR2, 4)); g.posa('tors', tors, ABR, w=1.05, res=0.15, pell=drap(ABR, ABR2, 5))
    g.posa('culot', U(ovoide(A(0, 9.2, 0) + o * 0.5, (4.0, 2.6, 3.4)), *[con(A(2.1 * s, 8.6, 0) + o * 0.5, p * A(1, 0, 1) * 0.8 + A(0, 5.0, 0), 2.4, 2.1) for s, (p, _, _) in zip((-1, 1), peus(pose, 3.5, 4.4))], k=0.9), '#231d2c', w=1.0, res=0.14, pell=drap('#2b2433', '#17131f', 3))
    C = A(0, 12.4, 0) + o * 0.8; g.posa('cint', torn([(0, -0.95), (4.8, -0.95), (5.0, 0), (4.8, 0.95), (0, 0.95)], C).escala((1, 1, 0.86), C), CUIR, w=0.95, res=0.13); p, n = toca(tors.infla(0.8), C + A(0.4, 0, 0), (0, 0, -1)); B = base((0, 1, 0), n); g.posa('siv', treu(caixa(p + n * 0.1, (1.85, 1.6, 0.4), 0.2, B), caixa(p + n * 0.1, (1.0, 0.75, 1), 0.12, B)), FE3, w=0.85, brill=0.6, res=0.09)
    # l'esclavina, de puntes llargues
    e1, e2 = A(-7.6, 17.6, 0.8) + o, A(7.6, 17.6, 1.0) + o; cosp = U(tors.infla(0.8), con(A(-3, 19.6, 0) + o, e1, 2.6, 3.4), con(A(3, 19.6, 0) + o, e2, 2.6, 3.4), k=1.4)
    Ge = vestit(cosp, 22.2 + dy, 12.6 + dy, (3.9, 3.3), (12.6, 8.8), (dx, dz), (dx - 0.4, dz), 0.6, 7, nu=72, nv=24, s=9, vent=(fo * 0.7, 0, -1), passos=170); g.posa('escl', graella(esparraca(fina(Ge, 4, True), 0.38, 9, 3, True), True), PEL, rev=REV, w=1.15, plec=0.36, pell=drap(PEL, PEL2, 8))
    # la bufanda vermella i el fanal
    cc = A(0.3, 22.2, 0.9) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -5), a=rot((0, 0, 1), -11), f=rot((0, 0, 1), 15), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -3)) @ rot((0, 1, 0), 6) @ rot((1, 0, 0), tria(pose, q=8, a=11, f=-8, c=9, d=9)); bufanda(g, cc)
    z = tria(pose, q=0, a=1.4, f=-2.6, c=0.8, d=-0.6); cinta_vent(g, 'cua0', [cc + A(-3.8, 0, -0.6), cc + A(-8.4, 1.0 + z * 0.5, -2.2), cc + A(-13.4, -1.6 + z, -3.0), cc + A(-19.0, 0.2 + z * 1.6, -3.6)], 2.6, VERM, VERM2, 1); cinta_vent(g, 'cua1', [cc + A(-3.6, -1.2, 0), cc + A(-7.4, -2.2, -1.0), cc + A(-11.6, -5.2 + z, -1.6), cc + A(-15.8, -5.6 + z * 1.4, -2.0)], 1.9, VERM, VERM2, 2)
    cap_fanal(g, cc + T @ A(0, 1.6, 0), T, 0.96, pose if pose in 'af' else '', tria(pose, q=13, a=24, f=-18, c=17, d=15), tria(pose, q=1.0, a=1.15, f=0.8))
    # la mà que porta foc: un guantellet de ferro amb urpes
    sh, co, m = A(6.0, 17.8, 1.0) + o, *(A(*v) + o for v in tria(pose, q=((11.2, 12.8, 3.6), (14.2, 15.2, 7.4)), a=((11.6, 14.4, 4.6), (16.4, 17.4, 8.6)), f=((11.2, 15.0, 1.6), (14.8, 18.6, 3.4)), c=((11.0, 12.4, 2.4), (14.2, 14.4, 5.8)), d=((11.0, 12.8, 4.4), (13.8, 15.2, 8.4))))
    u = m - co; u /= np.linalg.norm(u); maniga(g, 'b1', sh, co, m, ABR, (2.6, 2.3, 2.2, 3.3), REV, drap(ABR, ABR2, 12)); ma(g, 'm1', m + u * 0.3, u * 0.75 + A(0.35, 0.1, 0.3), A(0.1, -1, 0.1), FE, 1.45, 0.42, 20, urpa=FE3, polze=-1, w=0.9, brill=0.4); pf = m + u * 3.6 + A(0.3, 1.3, 0.3); h = tria(pose, q=8.0, a=12.0, f=5.0); flama(g, 'fm', pf, h, 1.05, tria(pose, q=8, a=-14, f=-10)); g.glow(pf + A(0, h * 0.4, 1), h * 1.0, LL, 0.5); g.fanal(pf + A(0, 1.5, 2), LL, 0.7, 8.0)
    # la perxa: llança i ganxo, amb un fanal petit penjat
    co, m, d = gest(pose, q=((-11.2, 13.0, 2.2), (-12.2, 15.6, 7.0), (-0.07, 1, -0.05)), a=((-12.4, 16.0, -1.0), (-12.8, 20.6, 4.0), (0.42, 1, 0.10)), f=((-11.6, 12.4, 1.8), (-12.6, 12.8, 6.4), (-0.36, 1, -0.02)), c=((-11.2, 12.8, 3.6), (-11.8, 15.0, 8.2), (-0.02, 1, -0.02)), d=((-11.4, 13.2, 1.2), (-12.4, 15.4, 5.8), (-0.13, 1, -0.05))); sh = A(-6.0, 17.8, 0.8) + o; co = co + o; m = m + o; d /= np.linalg.norm(d)
    dn = tria(pose, q=15.0, a=13.0, f=12.0, c=14.0, d=14.0); up = tria(pose, q=20.0, a=17.0, f=19.0, c=20.0, d=20.0); g.posa('perx', tubm(corba([m - d * dn, m, m + d * up], pas=12), 0.78, 11), '#4a3530', w=1.0, pell=taques('#4a3530', '#2a1c20', 1.8, 0.15, 4, 0.1, (0.5, 3, 0.5)))
    B = base(d, (0.30, 0.05, 1)); t_ = m + d * up; W = lambda x, y, z=0: t_ + B @ A(x, y, z)
    g.posa('vir', torn([(0, -2.6), (1.15, -2.6), (1.35, -1.9), (1.05, 0.8), (1.5, 1.3), (1.1, 2.0), (0, 2.1)], t_, B), OR, w=0.9, brill=0.5, res=0.11); g.posa('fust', con(m - d * dn, m - d * (dn - 2.4), 0.5, 1.15), FE, w=0.9, brill=0.4, res=0.11)
    full_ = [(-0.9, 0.0), (-2.0, 3.4), (-1.2, 6.2), (0.0, 10.6), (1.2, 6.2), (2.0, 3.4), (0.9, 0.0)]; acer = lambda V, N: (lambda f: hexa('#4d5568') * (1 - f) + hexa('#c4d0e2') * f)(st(-0.1, 0.5, soroll3(V * 0.5, 5) + 0.25)[:, None])
    g.posa('punxa', placa(full_[::-1], 0.6, W(0, 1.6), B, r=0.06, bisell=0.45), '#8f98aa', w=1.05, brill=0.5, res=0.13, pell=acer)
    R = corba([W(-0.4, 0.8), W(-2.6, 3.0), W(-5.4, 4.0), W(-8.0, 2.4), W(-8.2, -0.4), W(-6.6, -0.9)], pas=7); g.posa('gan', tubm(R, np.interp(np.linspace(0, 1, len(R)), [0, 0.6, 1], [0.95, 0.75, 0.28]), 9), FE, w=1.0, brill=0.45, pell=fer(9))
    pj = W(-7.9, -0.8); ang = tria(pose, q=4, a=-26, f=24, c=9, d=-5); Tl = rot((0, 0, 1), ang); av = Tl @ A(0, -1, 0); cadena(g, 'cad', [pj, pj + av * 2.6], FE3, 0.9, 0.5); lo = pj + av * (2.6 + 5.9 * 0.86); llanterna(g, 'lan', lo, Tl, 0.92, FE, CYAN, 0.6, 4, 0.9, 0.75)
    wr = puny(g, 'm2', m, d, m - co, FE, 0.8, 1.5, w=0.9); maniga(g, 'b2', sh, co, wr, ABR, (2.6, 2.3, 2.2, 3.3), REV, drap(ABR, ABR2, 13))
    return g

NOMS = {'fanaler': '', 'fanaler_a': 'a', 'fanaler_f': 'f', 'fanaler_c': 'c', 'fanaler_d': 'd', 'icona_heroi': 'icona'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
