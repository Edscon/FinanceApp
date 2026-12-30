# Les dues gerres especials: les úniques d'on surten l'Ofegat i la Filadora. Totes dues els porten a tots dos: els fils de color de rosa que lliguen la tapa són
# d'ella, i el tentacle que la vol obrir, d'ell. La petita encara aguanta lligada; la gran ha pujat del fons del mar i ja no hi ha qui la tanqui.
import importlib
from fig_baguls import *
OF, FI = importlib.import_module('fig_heroi_ofegat'), importlib.import_module('fig_heroi_filadora')
ROS, ROSC, AIG, AIGC = '#ff4f9a', '#ffd9ea', '#38f0dc', '#eafffb'

def fil(g, nom, P, r=0.3, col=ROS, w=0.55): g.posa(nom, tubm(corba(P, pas=7), r, 7), col, w=w, emet=0.75, ombra=0)
def damunt(s, X, T, L, d):   # un fil que segueix la panxa: es repassa punt per punt, perquè no s'hi enfonsi
    return [toca(s, X(x, y, 30), T @ A(0, 0, -1))[0] + T @ A(0, 0, d) for x, y, _ in corba([A(x, y, 0) for x, y in L], pas=6)]
def agulla(g, nom, p, d, L, k=1.0):   # l'agulla de la Filadora, clavada
    d = A(*d) / np.linalg.norm(d); B = base(d, (0.2, 0.1, 1)); f = lambda x, y, z=0.0: p + (B @ A(x, y, z)) * k
    g.posa(nom, treu(con(f(0, -2.0), f(0, L), 0.16 * k, 0.72 * k), caixa(f(0, L - 1.5), (0.3 * k, 1.0 * k, 3), 0.12, B), k=0.08), FI.OR, w=1.05, brill=0.85, res=0.08, pell=FI.dor)

def lligada(g):     # la petita: panxuda, fosca, lligada amb els fils com un farcell
    T = tomb(g, -12, 13, -3); X = lambda x, y, z=0.0: g.R.T @ A(-0.4, -1.6, 0) + T @ A(x, y, z); q = lambda x, y, z=0.0: g.R.T @ A(x, y, z); pe = taques('#4a3566', '#1c1230', 3.0, 0.34, 4)
    s = rugos(torn([(0, -11.4), (5.6, -11.2), (9.2, -8.2), (10.9, -3.2), (10.2, 1.6), (7.4, 5.2), (5.6, 6.6), (5.7, 8.2), (0, 8.2)], X(0, 0), T, r=0.2), 0.14, 2.3, 5); g.posa('ge', s, '#4a3566', w=1.75, res=0.17, brill=0.8, pell=pe)
    T_ = lambda x, y, d=0.0: toca(s, X(x, y, 30), T @ A(0, 0, -1))[0] + T @ A(0, 0, d)
    g.posa('pe', torn([(0, -12.8), (6.6, -12.8), (6.8, -11.9), (5.6, -10.8), (0, -10.8)], X(0, 0), T, r=0.15), '#dcae62', w=1.35, res=0.14, brill=0.75, pell=FI.dor)
    # la tapa, una mica alçada d'una banda: hi treu el cap un tentacle
    Tt = T @ rot(Z_, -7); Xt = lambda x, y, z=0.0: X(0, 8.6) + Tt @ A(x, y, z); ta = torn([(0, -0.4), (6.9, -0.4), (7.2, 0.7), (5.4, 2.0), (3.2, 3.0), (0, 3.3)], Xt(0, 0), Tt, r=0.2)
    g.posa('ta', rugos(ta, 0.1, 2, 3), '#4a3566', w=1.55, res=0.15, brill=0.85, pell=taques('#573e78', '#20143a', 2.6, 0.32, 8)); g.posa('ca', aro(Xt(0, 0.2), 6.5, 7.5, 0.55, Tt), '#dcae62', w=1.2, res=0.12, brill=0.75, pell=FI.dor)
    OF.tentacle(g, 'te', [X(-3.0, 7.6, 2.0), X(-6.6, 9.4, 4.6), X(-10.4, 11.6, 5.6), X(-14.0, 14.4, 5.4), X(-15.6, 18.2, 5.2), X(-13.4, 20.8, 5.2), X(-11.0, 19.4, 5.4), X(-12.2, 17.4, 5.6)], 1.9, (0.75, 0.55, 0.35), 5, 0.24, w=1.15, n0=0.16)
    # els fils: dos que l'abracen de dalt a baix i un parell de voltes a la panxa, amb el nus al davant
    nus = T_(1.4, 2.6, 0.5)
    for i, L in enumerate(([(1.4, 2.6), (-2.6, 0.8), (-7.0, -2.8), (-9.6, -6.0)], [(1.4, 2.6), (5.2, 2.0), (8.8, 0.4)], [(1.4, 2.6), (3.8, -2.4), (4.4, -7.2), (3.2, -10.4)], [(1.4, 2.6), (-1.8, -3.2), (-3.4, -7.6), (-3.8, -10.2)], [(-7.0, -2.8), (-2.3, -4.2), (4.0, -4.6), (9.4, -2.6)], [(-6.0, -7.6), (-3.4, -7.6), (4.4, -7.6), (8.4, -6.4)], [(-2.6, 0.8), (-0.5, -0.4), (2.6, 0.2), (5.2, 2.0)])):
        fil(g, 'f%d' % i, damunt(s, X, T, L, 0.3), 0.36 if i < 4 else 0.3)
    for i, (a, z) in enumerate(((-0.75, 1), (0.35, 1), (1.05, 1))): fil(g, 't%d' % i, [nus, Xt(7.0 * np.sin(a) * 0.96, -0.6, 7.6 * np.cos(a)), Xt(6.4 * np.sin(a), 1.6, 6.2 * np.cos(a)), Xt(2.4 * np.sin(a), 3.5, 2.4 * np.cos(a)), Xt(0, 3.8, 0)], 0.36)
    g.posa('nu', U(ovoide(nus, (1.25, 1.0, 0.9), T), *[torn([(0, 0), (0.9, 0.0), (1.0, 1.1), (0.5, 2.0), (0, 2.1)], nus, base(T @ A(*d), T @ A(0, 0, 1))) for d in ((-0.9, 0.5, 0.2), (0.9, 0.5, 0.2))], k=0.3), ROS, w=1.0, emet=0.45, res=0.1); g.glow(nus + T @ A(0, 0, 1.5), 5.4, ROS, 0.6)
    fil(g, 'pj', [nus, nus + T @ A(1.2, -2.6, 0.9), nus + T @ A(0.5, -5.2, 0.8), nus + T @ A(1.7, -7.8, 0.6)], 0.3); fil(g, 'pk', [nus, nus + T @ A(-0.8, -2.0, 0.9), nus + T @ A(-0.2, -4.2, 0.9)], 0.3)
    agulla(g, 'ag', X(5.6, 6.6, 7.6), T @ A(0.62, 0.72, 0.36), 9.6, 1.15); fil(g, 'ah', [X(11.0, 13.0, 11.4), X(12.8, 9.2, 11.4), X(9.8, 4.6, 11.6), X(5.4, 2.4, 11.8), nus], 0.32)
    g.posa('po', gemma(Xt(0, 5.2, 0), Tt @ A(0, 1, 0), 3.4, 1.7, 6, 4), ROS, w=1.15, brill=1, emet=0.5, res=0.1); g.glow(Xt(0, 5.6, 2), 6, ROS, 0.5); g.fanal(X(0, 6, 12), ROS, 0.45, 14)
    vidres(g, [(9.6, -13.2, 6, 2.8, 38, 0.46), (12.4, -12.2, 4, 4.0, -8, 0.4), (-11.4, -13.0, 6, 3.0, -32, 0.44)], q, '#ffd0a0', '#ff8a2e')

def enfonsada(g):   # la gran: àmfora de llautó i vidriat, amb un ull de bou i tres tentacles que n'aixequen la tapa
    T = tomb(g, -13, 13, 2); X = lambda x, y, z=0.0: g.R.T @ A(0.4, -2.4, 0) + T @ A(x, y, z); q = lambda x, y, z=0.0: g.R.T @ A(x, y, z); G = OF.lla
    s = rugos(torn([(0, -13.4), (5.6, -13.2), (6.8, -11.6), (11.0, -6.2), (12.0, -1.6), (10.0, 3.2), (6.8, 6.6), (5.4, 8.4), (5.6, 10.4), (0, 10.4)], X(0, 0), T, r=0.2), 0.13, 2.3, 5); g.posa('ge', s, '#1f5a64', w=1.8, res=0.18, brill=0.9, pell=taques('#23656e', '#0b2029', 3.0, 0.34, 4))
    T_ = lambda x, y, d=0.0: toca(s, X(x, y, 30), T @ A(0, 0, -1))[0] + T @ A(0, 0, d)
    g.posa('pe', torn([(0, -15.4), (8.0, -15.4), (8.2, -14.3), (6.6, -13.3), (6.2, -12.2), (0, -12.2)], X(0, 0), T, r=0.15), OF.LLA, w=1.45, res=0.15, brill=0.75, pell=G)
    for i, (y, a, b, h) in enumerate(((-7.4, 9.7, 10.8, 0.85), (4.8, 7.9, 9.1, 0.8), (9.4, 5.0, 6.7, 0.85))): g.posa('an%d' % i, aro(X(0, y), a, b, h, T), OF.LLA, w=1.3, res=0.14, brill=0.75, pell=G)
    for a in range(-80, 81, 32): r = np.radians(a); reblo(g, 'rb%d' % a, X(10.8 * np.sin(r), -7.4, 10.8 * np.cos(r)), T @ A(np.sin(r), 0, np.cos(r)), OF.LLA3, 0.6, 0.8)
    # l'ull de bou: aigua a dins, i dos ulls que miren
    p, n = toca(s, X(0.4, -1.4, 30), T @ A(0, 0, -1)); n = T @ A(0, 0.02, 1); n = n / np.linalg.norm(n); B = T; w_ = lambda x, y, z=0.0: p + B @ A(x, y, z)
    g.posa('vd', ovoide(p - n * 0.2, (4.9, 4.9, 1.1), B), OF.FON, w=0, emet=0.35, ombra=0, res=0.16, pell=lambda V, N: hexa('#04232b') + (hexa('#128088') - hexa('#04232b')) * st(-3.6, 4.6, -((V - p) @ B)[:, 1] + 0.9 * soroll3(V * 0.6, 3))[:, None])
    g.posa('ob', aro(p + n * 0.5, 4.5, 6.0, 1.05, B @ rot(X_, 90), 0.25), OF.LLA, w=1.35, brill=0.75, res=0.13, pell=G)
    for i in range(8): a = 2 * np.pi * (i + 0.5) / 8; reblo(g, 'ro%d' % i, w_(5.25 * np.cos(a), 5.25 * np.sin(a), 1.5), n, OF.LLA3, 0.5, 0.65)
    for k in (-1, 1): Be = B @ rot(Z_, 24 * k); c = w_(1.75 * k, 0.5, 1.0); g.posa('ul%d' % k, placa(np.array([(-1.5, 0.1), (-0.6, 0.8), (0.8, 0.7), (1.45, 0.05), (0.5, -0.6), (-0.8, -0.5)])[::-1] * 1.05, 0.2, c, Be, r=0.04, suau=True), AIG, w=0, emet=1, ombra=0, res=0.06); g.posa('up%d' % k, ovoide(c + n * 0.3, (0.7, 0.34, 0.14), Be), AIGC, w=0, emet=1, ombra=0, res=0.05); g.glow(c + n, 2.6, AIG, 0.55)
    g.glow(p + n * 2, 8, AIG, 0.4); g.fanal(p + n * 8, AIG, 0.5, 12)
    # les nanses
    for k in (1, -1): P = corba([X(6.4 * k, 8.0, 0), X(11.6 * k, 9.6, 0), X(14.4 * k, 6.0, 0), X(12.2 * k, 1.6, 0), X(10.6 * k, 0.2, 0)], pas=7); g.posa('na%d' % k, tubm(P, 0.95, 12), OF.LLA, w=1.3, brill=0.75, pell=G)
    # la tapa, alçada, i els tres tentacles que l'aixequen
    Tt = T @ rot(Z_, 13); Xt = lambda x, y, z=0.0: X(0.8, 13.4) + Tt @ A(x, y, z); g.posa('fo', ovoide(X(0, 10.3), (5.2, 0.7, 5.2), T), OF.FON, w=0.6, emet=0.5, ombra=0, res=0.14); g.glow(X(0, 11.6, 3), 7.5, AIG, 0.7)
    ta = torn([(0, -0.6), (6.9, -0.6), (7.2, 0.6), (5.2, 2.4), (2.6, 3.8), (0, 4.2)], Xt(0, 0), Tt, r=0.2); g.posa('ta', rugos(ta, 0.1, 2, 3), '#1f5a64', w=1.6, res=0.15, brill=0.9, pell=taques('#23656e', '#0b2029', 2.6, 0.32, 8)); g.posa('ta2', aro(Xt(0, 0), 6.4, 7.7, 0.75, Tt), OF.LLA, w=1.25, res=0.13, brill=0.75, pell=G)
    g.posa('ap', con(Xt(0, 4.0), Xt(0, 5.6), 1.0, 1.0), OF.LLA, w=1.0, res=0.1, brill=0.75, pell=G); g.posa('gm', gemma(Xt(0, 7.4, 0), Tt @ A(0, 1, 0), 4.6, 2.2, 6, 4), AIG, w=1.25, brill=1, emet=0.5, res=0.1); g.glow(Xt(0, 7.8, 2), 8, AIG, 0.6)
    TE = lambda n_, P, r, v, s_, n0=0.12: OF.tentacle(g, n_, [X(*a) for a in P], r, v, s_, 0.24, w=1.15, n0=n0)
    TE('t0', [(-2.0, 9.6, 2.6), (-5.6, 12.4, 4.2), (-10.2, 13.4, 5.0), (-14.6, 11.2, 5.2), (-16.4, 6.6, 5.2), (-14.8, 2.6, 5.4), (-12.4, 3.6, 5.6), (-12.8, 6.0, 5.6)], 2.0, (0.8, -0.2, 0.3), 5); TE('t1', [(2.4, 9.6, 3.0), (5.4, 11.4, 5.2), (9.6, 10.2, 7.4), (12.6, 6.4, 8.6), (14.4, 1.6, 8.6), (17.2, 0.2, 8.2), (18.0, 2.8, 8.0), (16.2, 3.6, 8.0)], 1.9, (-0.8, -0.3, 0.2), 6); TE('t2', [(1.0, 9.8, -1.0), (4.6, 13.0, 0.6), (8.8, 16.2, 1.4), (12.6, 19.6, 1.6), (12.0, 23.4, 1.8), (8.8, 23.2, 2.0), (9.0, 20.8, 2.2)], 1.5, (-0.8, 0.5, 0.2), 7)
    # els fils de la Filadora, que la volien tenir tancada, i ja s'han trencat
    for i, L in enumerate(([(-6.6, 6.4), (-7.8, 2.0), (-8.4, -2.6), (-6.6, -9.6)], [(6.9, 6.2), (8.0, 1.8), (8.2, -3.4), (6.2, -10.0)], [(-8.6, -3.2), (-6.4, -5.4), (-3.4, -10.4)], [(8.1, -2.0), (6.0, -6.0), (2.4, -10.8)])): fil(g, 'f%d' % i, damunt(s, X, T, L, 0.3), 0.38)
    for i, L in enumerate(([(-6.6, 6.4, 0.2), (-7.4, 9.4, 1.4), (-9.6, 11.0, 2.2)], [(6.9, 6.2, 0.2), (6.8, 8.6, 2.0), (4.6, 7.4, 3.6)])): b = T_(L[0][0], L[0][1], 0.25); fil(g, 'g%d' % i, [b] + [b + T @ (A(*v) - A(*L[0])) for v in L[1:]], 0.3)
    agulla(g, 'ag', T_(-7.4, -5.0, 0.4), T @ A(-0.55, 0.62, 0.56), 9.0, 1.15); OF.closa(g, 'cl', X(7.0, -11.0, 5.0), T @ A(0.6, 0.2, 0.75), 1.1, 4); OF.closa(g, 'cm', X(-4.6, 6.8, 5.4), T @ A(-0.4, 0.5, 0.76), 0.95, 7)
    vidres(g, [(10.4, -16.2, 6, 3.2, 38, 0.44), (14.2, -14.6, 4, 5.2, -8, 0.38), (-12.0, -15.8, 6, 4.0, -30, 0.42), (-15.4, -15.4, 4, 2.6, 16, 0.46)], q, '#ffd0a0', '#ff8a2e')

FES = {'lligada': lligada, 'enfonsada': enfonsada}
def fes(v):
    g = fig(U={'lligada': 36, 'enfonsada': 46}[v]); FES[v](g)
    return g

NOMS = {'gerra_lligada': 'lligada', 'gerra_enfonsada': 'enfonsada'}
