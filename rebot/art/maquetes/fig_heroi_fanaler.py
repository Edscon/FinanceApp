# El Fanaler: es va ficar un fanal de carrer al cap perquè ningú no li pogués tornar a apagar la llum. Surt cada nit a encendre'n un altre.
import sys
from heroi import *
ABR, ABR2, PEL, PEL2, REV, BOT, VERM, VERM2, FE, FE2, OR, CUIR, LL = '#3f4966', '#272d42', '#4f6088', '#323e5e', '#5a2a2c', '#5b3f30', '#c93d34', '#84262a', '#3d4250', '#5f6676', '#c99a4e', '#6a4632', '#3fd2f2'
CYAN = ('#1fb4dc', '#7fe6fa', '#f2feff')

def cap_fanal(g, c, T, k=1.0, ull=(0, 0)):
    """El fanal que porta per cap. c: on seu, damunt de les espatlles."""
    q = lambda *v: c + T @ (A(*v) * k); P = lambda L: [(r * k, y * k) for r, y in L]; sq = quad(10)
    vid = torn(P([(0, 0.9), (3.35, 0.9), (4.75, 8.6), (0, 8.6)]), c, T, ang=sq)
    def llum(V, N):
        L = (V - c) @ T / k; d = np.linalg.norm((L - A(0, 3.4, 3.2)) * A(0.95, 0.62, 0.6), axis=1); a, b, d3 = hexa('#d9fbff'), hexa('#35bfe6'), hexa('#0c4d74'); t = st(0.6, 3.0, d)[:, None]; u = st(2.6, 6.4, d)[:, None]; return (a * (1 - t) + b * t) * (1 - u) + d3 * u
    g.posa('vidre', vid, '#35bfe6', w=0.9, emet=1, res=0.14, pell=llum, ombra=1)
    for i, (sx, sz) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))): g.posa('post%d' % i, con(q(3.45 * sx, 0.6, 3.45 * sz), q(4.85 * sx, 8.8, 4.85 * sz), 0.66 * k, 0.72 * k), FE, w=0.95, res=0.12, brill=0.35)
    g.posa('base', U(torn(P([(0, -0.6), (3.0, -0.6), (4.35, 0.2), (4.35, 1.05), (0, 1.05)]), c, T, ang=sq), torn(P([(0, -2.2), (2.3, -2.2), (2.6, -0.4), (0, -0.4)]), c, T)), FE, w=1.1, res=0.14, brill=0.35)
    g.posa('cercol', torn(P([(0, 8.3), (5.5, 8.3), (5.75, 8.75), (5.5, 9.35), (0, 9.35)]), c, T, ang=sq), FE2, w=1.05, res=0.14, brill=0.35)
    g.posa('teulat', torn(P([(0, 9.2), (5.3, 9.2), (4.3, 10.3), (2.9, 11.7), (2.1, 13.0), (0, 13.0)]), c, T, ang=sq), FE, w=1.15, res=0.14, brill=0.3)
    g.posa('coll', torn(P([(0, 12.8), (1.9, 12.8), (2.4, 13.3), (2.0, 13.9), (1.0, 14.3), (1.15, 15.1), (0.75, 15.9), (0, 16.3)]), c, T), OR, w=0.95, res=0.12, brill=0.5)
    # la flama i els ulls, a la cara de davant
    F = T; f0 = q(0.1, 1.2, 4.05); n0 = marca(g); B = T @ rot((1, 0, 0), 10)
    for i, (h, col) in enumerate(((8.4, '#8feafc'), (6.9, '#f4feff'))):
        L = np.array([(-0.5, 0.0), (-1.05, 0.55), (-0.85, 1.1), (-1.15, 1.75), (-0.4, 1.5), (-0.05, 2.5), (0.35, 1.6), (0.95, 1.95), (0.85, 1.1), (1.05, 0.55), (0.5, 0.0)]) * h / 2.5 * k * A(0.98, 0.98)
        g.posa('fl%d' % i, placa(L, 0.12, f0 + B @ A(0, 0.1 * i, 0.12 + 0.14 * i), B, r=0.03, suau=True), col, w=0, emet=1, res=0.09, ombra=0)
    al = np.array([(-1.25, 1.0), (-0.1, 0.5), (1.05, -0.25), (0.75, -0.85), (-0.35, -0.75), (-1.05, -0.2)]) * 1.3 * k
    for s in (-1, 1): g.posa('ull%d' % s, placa([(x * -s, y) for x, y in al][::1 if s < 0 else -1], 0.14, q(1.7 * s + ull[0], 4.3 + ull[1], 5.35), B, r=0.05), '#05141f', w=0, emet=1, res=0.06, ombra=0)
    g.glow(q(0, 4.6, 0), 12.5 * k, LL, 0.34); g.fanal(q(0, 1.0, 8.5), LL, 1.0, 13.0); g.fanal(q(0, -3.5, 4.0), LL, 0.7, 9.0); return q

def icona():
    """De prop, per a la icona de l'aplicació: les espatlles, la bufanda al vent i el fanal encès."""
    g = Figura(gir=-22, cap=5, U=46, y0=40, alt=42, px=40); cosp = U(ovoide(A(0, 7, 0), (6, 6.5, 4.6)), con(A(-3, 11.6, 0), A(-8.6, 9.8, 0.8), 2.8, 3.6), con(A(3, 11.6, 0), A(8.6, 9.8, 1.0), 2.8, 3.6), k=1.4); Ge = vestit(cosp, 14.4, 2.0, (4.2, 3.6), (13.5, 9.6), (0, 0), (0, 0), 0.7, 7, nu=72, nv=26, s=9, vent=(-3, 0, -1), passos=170)
    g.posa('escl', graella(fina(Ge, 4, True), True), PEL, rev=REV, w=1.2, plec=0.36, pell=drap(PEL, PEL2, 8)); cc = A(0.2, 14.6, 1.0); T = rot((0, 0, 1), -7) @ rot((0, 1, 0), 2) @ rot((1, 0, 0), 5)
    for i, (y, r, k_, f) in enumerate(((-1.4, 5.4, 1.8, 0.0), (0.6, 4.6, 1.6, 1.7))): t = np.linspace(0, 2 * np.pi, 49); g.posa('buf%d' % i, tubm(np.array([cc + A(r * np.sin(a), y + 0.45 * np.sin(2 * a + f) - 0.4 * np.cos(a), r * 0.88 * np.cos(a)) for a in t]), k_ * (1 + 0.10 * np.sin(5 * t + f)), 11), VERM, w=1.1, pell=drap(VERM, VERM2, 5 + i, 0.6))
    cinta_vent(g, 'cua0', [cc + A(-4.4, 0, -0.6), cc + A(-8.4, 2.6, -1.8), cc + A(-12.4, 1.4, -2.4), cc + A(-16.4, 4.2, -2.8)], 2.4, VERM, VERM2, 1); cap_fanal(g, cc + T @ A(0, 1.6, 0), T, 1.12); return g

def fes(pose=''):
    if pose == 'icona': return icona()
    g = Figura(gir=-27, cap=8, U=60, y0=46, alt=52); dz = tria(pose, q=0, a=0.6, f=-1.8, c=0.4, d=0.4); dy = tria(pose, q=0, a=-1.3, f=-0.8, c=-0.5, d=-0.5); dx = tria(pose, q=0, a=0.8, f=-1.8); o = A(dx, dy, dz)
    botes(g, pose, (2.3, 8.6 + dy, 0), BOT, 1.75, 3.0, 3.5, 4.4, '#5c4a44', doblec='#7a5640')
    # el cos i l'abric llarg, creuat
    tors = U(ovoide(A(0, 14.2, 0) + o, (5.3, 5.0, 4.2)), ovoide(A(0, 10.2, 0) + o * 0.6, (4.8, 3.0, 4.0)), k=1.6); fo = -7 if pose != 'f' else 7
    cam_ = [con(A(2.3 * s, 9.0, 0) + o * 0.5, p * A(1.0, 0, 1) + A(0, 3.4, 0), 2.7, 3.4) for s, (p, _, _) in zip((-1, 1), peus(pose, 3.5, 4.4))]
    G = vestit(U(tors.infla(0.4), *cam_, k=0.8), 13.4 + dy, 3.6, (5.2, 4.4), (10.6, 9.0), (dx * 0.8, dz * 0.8), (-0.8, -1.0), 0.9, 6, nu=66, nv=26, s=6, a0=24, a1=336, vent=(fo, 0, -5), passos=210)
    g.posa('fald', graella(esparraca(fina(G, 4), 0.2, 9, 5)), ABR, rev=REV, w=1.15, plec=0.36, pell=drap(ABR, ABR2, 4)); g.posa('tors', tors, ABR, w=1.05, res=0.15, pell=drap(ABR, ABR2, 5))
    g.posa('culot', U(ovoide(A(0, 9.2, 0) + o * 0.5, (4.4, 2.6, 3.6)), *[con(A(2.3 * s, 8.6, 0) + o * 0.5, p * A(1, 0, 1) * 0.8 + A(0, 5.0, 0), 2.5, 2.2) for s, (p, _, _) in zip((-1, 1), peus(pose, 3.5, 4.4))], k=0.9), '#5c4a44', w=1.0, res=0.14, pell=drap('#5c4a44', '#42343a', 3))
    s_ = lambda x, y: toca(tors, (x + dx, y + dy, 0), (0, 0, -1)); g.raya([s_(-0.4 + 0.12 * (18 - y), y)[0] for y in np.linspace(18.2, 13.6, 8)], 0.5, marge=0.7)
    C = A(0, 12.4, 0) + o * 0.8; g.posa('cint', torn([(0, -0.95), (5.3, -0.95), (5.5, 0), (5.3, 0.95), (0, 0.95)], C).escala((1, 1, 0.86), C), CUIR, w=0.95, res=0.13); p, n = toca(tors.infla(0.8), C + A(0.6, 0, 0), (0, 0, -1)); B = base((0, 1, 0), n); g.posa('siv', treu(caixa(p + n * 0.1, (1.75, 1.45, 0.35), 0.2, B), caixa(p + n * 0.1, (0.95, 0.7, 1), 0.12, B)), OR, w=0.85, brill=0.5, res=0.09)
    pt = C + A(4.2, -2.4, 3.7); g.posa('pet', torn([(0, -2.0), (1.5, -2.0), (1.85, -1.4), (1.8, 0.3), (0.75, 1.2), (0.75, 2.0), (0, 2.0)], pt, rot((0, 0, 1), -9)), '#62dcf4', w=0.9, emet=0.85, res=0.1); g.posa('tap', con(pt + A(0.3, 1.9, 0), pt + A(0.45, 2.9, 0), 0.62, 0.7), OR, w=0.75, res=0.08, brill=0.4); g.glow(pt, 3.6, LL, 0.4)
    # l'esclavina: dues ales de roba grossa a les espatlles
    e1, e2 = A(-8.0, 17.0, 0.8) + o, A(8.0, 17.0, 1.0) + o; cosp = U(tors.infla(0.8), con(A(-3, 18.8, 0) + o, e1, 2.6, 3.4), con(A(3, 18.8, 0) + o, e2, 2.6, 3.4), k=1.4)
    Ge = vestit(cosp, 21.4 + dy, 13.4 + dy, (4.0, 3.4), (12.4, 8.6), (dx, dz), (dx - 0.4, dz), 0.6, 7, nu=72, nv=24, s=9, vent=(fo * 0.7, 0, -1), passos=170); g.posa('escl', graella(esparraca(fina(Ge, 4, True), 0.2, 8, 3, True), True), PEL, rev=REV, w=1.15, plec=0.36, pell=drap(PEL, PEL2, 8))
    # la bufanda vermella i el fanal
    cc = A(0.3, 21.4, 0.9) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -9), f=rot((0, 0, 1), 13), c=rot((0, 0, 1), -6), d=rot((0, 0, 1), -3)) @ rot((0, 1, 0), 4) @ rot((1, 0, 0), tria(pose, q=5, a=9, f=-7, c=7, d=7))
    for i, (y, r, k_, f) in enumerate(((-1.2, 4.7, 1.55, 0.0), (0.5, 4.0, 1.4, 1.7))): t = np.linspace(0, 2 * np.pi, 49); g.posa('buf%d' % i, tubm(np.array([cc + A(r * np.sin(a), y + 0.45 * np.sin(2 * a + f) - 0.4 * np.cos(a), r * 0.88 * np.cos(a)) for a in t]), k_ * (1 + 0.10 * np.sin(5 * t + f)), 11), VERM, w=1.05, pell=drap(VERM, VERM2, 5 + i, 0.6))
    z = tria(pose, q=0, a=1.4, f=-2.6, c=0.8, d=-0.6); cinta_vent(g, 'cua0', [cc + A(-3.8, 0, -0.6), cc + A(-8.4, 1.6 + z * 0.5, -2.2), cc + A(-13.0, -0.4 + z, -3.0), cc + A(-17.8, 2.0 + z * 1.6, -3.6)], 2.3, VERM, VERM2, 1); cinta_vent(g, 'cua1', [cc + A(-3.6, -1.2, 0), cc + A(-7.4, -1.6, -1.0), cc + A(-11.2, -4.0 + z, -1.6), cc + A(-14.8, -3.6 + z * 1.4, -2.0)], 1.7, VERM, VERM2, 2)
    cap_fanal(g, cc + T @ A(0, 1.4, 0), T, 1.0)
    # la mà que porta foc
    sh, co, m = A(6.2, 17.2, 1.0) + o, *(A(*v) + o for v in tria(pose, q=((11.0, 12.6, 3.6), (13.8, 15.2, 7.4)), a=((11.6, 14.0, 4.6), (16.2, 17.0, 8.6)), f=((11.2, 14.6, 1.6), (14.8, 18.0, 3.4)), c=((10.8, 12.2, 2.4), (14.0, 14.4, 5.8)), d=((10.8, 12.6, 4.4), (13.6, 15.2, 8.4))))
    u = m - co; u /= np.linalg.norm(u); maniga(g, 'b1', sh, co, m, ABR, (2.7, 2.4, 2.2, 2.9), REV, drap(ABR, ABR2, 12)); ma(g, 'm1', m + u * 0.3, u * 0.75 + A(0.35, 0.1, 0.3), A(0.1, -1, 0.1), CUIR, 1.35, 0.42, 20, polze=-1, w=0.9); pf = m + u * 3.4 + A(0.3, 1.2, 0.3); h = tria(pose, q=6.6, a=9.4, f=4.4); flama3(g, 'fm', pf, h, CYAN, 1.05, -0.12); g.glow(pf + A(0, h * 0.4, 1), h * 1.05, LL, 0.5); g.fanal(pf + A(0, 1.5, 2), LL, 0.7, 8.0)
    # la perxa: un ganxo d'encendre que també fa de llança
    sh, co, m, d = A(-6.2, 17.2, 0.8) + o, *(A(*v) for v in tria(pose, q=((-11.2, 12.6, 2.2), (-11.8, 15.4, 7.2), (-0.10, 1, -0.05)), a=((-12.4, 15.6, -1.0), (-12.4, 20.6, 4.0), (0.62, 1, 0.10)), f=((-11.6, 11.8, 1.8), (-12.6, 12.4, 6.4), (-0.42, 1, -0.02)), c=((-11.2, 12.4, 3.6), (-11.4, 14.8, 8.4), (-0.03, 1, -0.02)), d=((-11.4, 12.8, 1.2), (-12.2, 15.2, 6.0), (-0.16, 1, -0.05)))); co = co + o; m = m + o; d /= np.linalg.norm(d)
    dn = tria(pose, q=15.0, a=11.0, f=12.0, c=14.0, d=14.0); up = tria(pose, q=17.0, a=17.5, f=19.0, c=17.5, d=17.5); g.posa('perx', tubm(corba([m - d * dn, m, m + d * up], pas=12), 0.78, 11), '#7a5338', w=1.0, pell=taques('#7a5338', '#5a3b28', 1.8, 0.15, 4, 0.1, (0.5, 3, 0.5)))
    B = base(d, (0.42, 0.05, 1)); t_ = m + d * up; W = lambda x, y, z=0: t_ + B @ A(x, y, z)
    g.posa('vir', torn([(0, -2.4), (1.15, -2.4), (1.3, -1.8), (1.05, 0.6), (1.35, 1.0), (1.0, 1.6), (0, 1.7)], t_, B), OR, w=0.9, brill=0.5, res=0.11)
    full_ = [(-0.7, 0.4), (-0.95, 3.4), (-0.5, 6.0), (0.2, 8.4), (0.75, 5.8), (1.15, 4.4), (2.8, 4.7), (4.6, 4.2), (6.0, 2.4), (6.2, 0.2), (5.4, -1.8), (5.0, 0.4), (4.1, 1.8), (2.7, 2.4), (1.2, 2.0), (0.8, 0.4)]
    g.posa('ganxo', placa([(-x, y) for x, y in full_][::-1], 0.5, t_ + d * 1.2, B, r=0.06, bisell=0.35), '#8f98aa', w=1.05, brill=0.45, res=0.13, pell=lambda V, N: (lambda f: hexa('#565e70') * (1 - f) + hexa('#c7d2e2') * f)(st(-0.1, 0.5, soroll3(V * 0.5, 5) + 0.25)[:, None]))
    wr = puny(g, 'm2', m, d, m - co, CUIR, 0.8, 1.45, w=0.9); maniga(g, 'b2', sh, co, wr, ABR, (2.7, 2.4, 2.2, 2.9), REV, drap(ABR, ABR2, 13))
    return g

NOMS = {'fanaler': '', 'fanaler_a': 'a', 'fanaler_f': 'f', 'fanaler_c': 'c', 'fanaler_d': 'd', 'icona_heroi': 'icona'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
