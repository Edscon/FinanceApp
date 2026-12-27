# El Núvol: un dia li van dir que tenia el cap als núvols, i s'ho va creure tant que es va posar a ploure. No s'enfada mai del tot: només trona.
import sys
from heroi import *
GROC, GROC2, GROC3, NUV, NUV2, NUV3, LL, LLB, BOT, BOT2, PANT, OR, OR2, NEG, NEG2, FUS, FUS2, GUA, GUA2, FER, AIG = '#e8b13a', '#94602a', '#f6d066', '#7a7496', '#3c3858', '#aba6c6', '#7fd0ff', '#d2f2ff', '#3c5a68', '#1f3340', '#3b3a4e', '#d8a24c', '#7c4f2a', '#38334a', '#1a1826', '#9a5f3c', '#54302a', '#4a5f6e', '#243440', '#8b93a6', '#a8e2ff'
groc = lambda s, k=0.4: drap(GROC, GROC2, s, k, 0.0, 0.5)

def cap_nuvol(g, cc, T, cara='', k=1.0, z=0.0, pluja=True):
    """Un núvol de tempesta on hi hauria d'haver el cap: bufades grosses, dos ulls de llampec i la pluja que li regalima per les espatlles."""
    h = lambda *v: cc + T @ (A(*v) * k); BU = [((0, 0.2, 0.4), (5.6, 4.7, 5.0)), ((-6.4, -0.9, 0.4), (3.7, 3.4, 3.6)), ((6.6, -0.6, 0.6), (3.9, 3.6, 3.7)), ((-5.0, 4.4, -0.2), (4.0, 3.9, 3.8)), ((1.6, 7.0, -0.4), (4.9, 4.7, 4.2)), ((7.4, 4.0, -0.8), (3.5, 3.4, 3.2)), ((-9.6 - z * 0.5, 2.2, -0.8), (2.6, 2.5, 2.4)), ((-3.6, 8.6, -1.4), (3.1, 3.0, 2.8)), ((10.4, 0.6, -0.6), (2.5, 2.4, 2.3)), ((-10.4 - z * 0.8, -1.8, -0.4), (2.2, 1.9, 2.0)), ((-2.7, -2.9, 1.8), (3.4, 2.5, 3.2)), ((2.9, -2.9, 1.8), (3.5, 2.5, 3.2)), ((-13.0 - z, 0.4, -1.0), (1.4, 1.25, 1.3)), ((5.6, 9.6, -1.6), (2.4, 2.3, 2.2))]
    nu = U(*[ovoide(h(*c), A(*r) * k, T) for c, r in BU], k=0.22 * k); L = lambda V: ((V - cc) @ T) / k
    pe = lambda V, N: (lambda C, l: C + (hexa(NUV3) + 0.14 - C) * (st(0.15, 0.85, N[:, 1] * 0.8 + N[:, 0] * 0.3 + 0.22 * soroll3(V * 0.35, 6)) * 0.95)[:, None] + (hexa('#26223c') - C) * (st(1.0, -3.6, l[:, 1]) * 0.65)[:, None])(drap(NUV, NUV2, 4, 0.32, -0.15, 0.4)(V, N), L(V)); g.posa('nuv', nu, NUV, w=1.25, res=0.17, pell=pe)
    # els rínxols que el pinzell hi marca
    for i, (x, y, r, a0, a1) in enumerate(((-6.6, -0.8, 2.0, 100, 290), (6.9, -0.4, 2.1, -110, 80), (-4.8, 4.6, 2.2, 30, 200), (2.2, 7.4, 2.8, 0, 170), (7.4, 4.2, 1.8, -50, 120))): g.raya([toca(nu, h(x + r * np.cos(t), y + r * np.sin(t), 0), T @ A(0, 0, -1), 60)[0] for t in np.radians(np.linspace(a0, a1, 14))], 0.7, marge=0.8)
    f = lambda x, y, e=0.0: toca(nu.infla(e), h(x, y, 0), T @ A(0, 0, -1), 60); al = {'a': 0.72, 'f': 0.45}.get(cara, 1.0)
    for s in (-1, 1):
        p, n = f(2.5 * s, 0.1); n = n * 0.3 + T @ A(0, 0, 1) * 0.7; n /= np.linalg.norm(n); B = base(T @ rot((0, 0, 1), (18 if cara != 'f' else -14) * s) @ A(0, 1, 0), n); g.posa('uf%d' % s, placa([(x * k, y * k) for x, y in ((-2.0, 0.1), (-0.9, 1.35 * al), (0.9, 1.35 * al), (2.0, 0.1), (0.9, -1.1), (-0.9, -1.1))][::-1], 0.35, p + n * 0.1, B, r=0.05, suau=True), '#1d1930', w=0.95, res=0.08)
        g.posa('ul%d' % s, placa([(x * k, y * k) for x, y in ((-1.55, 0.05), (-0.7, 1.0 * al), (0.7, 1.0 * al), (1.55, 0.05), (0.7, -0.8), (-0.7, -0.8))][::-1], 0.3, p + n * 0.42, B, r=0.04, suau=True), '#e8faff', w=0, emet=1, ombra=0, res=0.06); g.glow(p + n * 1.2, 4.0 * k, LL, 0.62)
    if cara in ('a', 'f'): p, n = f(0, -2.8); g.posa('boc', ovoide(p, (1.9 * k, (1.1 if cara == 'a' else 0.7) * k, 0.8 * k), T), '#1d1930', w=0.85, res=0.09); g.posa('bo2', ovoide(p + n * 0.5 - T @ A(0, 0.3 * k, 0), (1.0 * k, 0.5 * k, 0.4 * k), T), '#bfeaff', w=0, emet=0.9, ombra=0, res=0.07)
    # la claror del llampec, per dins de les bufades (no en surt: només es veu que hi és)
    for i, (x, y, r) in enumerate(((5.2, 4.2, 3.6), (-4.8, 2.6, 3.0), (-0.4, 7.0, 2.4))): p, n = f(x, y); g.glow(p + n * 0.6, r * k * (1.25 if cara == 'a' else 0.95), '#a8d8ff', 0.6 if cara == 'a' else 0.38)
    for i, P in enumerate((((3.4, 8.6), (4.6, 7.0), (3.4, 6.2), (4.6, 4.2)), ((-6.6, 5.6), (-5.4, 4.2), (-6.4, 3.4), (-5.2, 1.8)))): C = np.array([f(x, y, 0.05)[0] for x, y in P]); n = f(*P[1])[1]; g.posa('lla%d' % i, cinta(corba(C, pas=5) if False else np.array([C[j] + (C[j + 1] - C[j]) * t for j in range(3) for t in np.linspace(0, 1, 5)[:-1]] + [C[-1]]), 0.8 * k * np.linspace(1, 0.15, 13), np.array([n] * 13), 0.25), '#f2fdff', w=0.6, emet=1, ombra=0)
    g.fanal(h(0, -1, 9), LL, 0.55, 10)
    if pluja:
        R = np.random.default_rng(7)
        for i in range(17): a = np.pi * 2 * i / 17; x, zz = (6.4 + 2.2 * (i % 2)) * np.cos(a), 4.6 * np.sin(a) + 0.6; y = -4.2 - R.uniform(0, 5.5); p = h(x, y, zz); L_ = R.uniform(1.3, 2.3); d = A(-0.10 - 0.05 * z, -1, 0); g.posa('pl%d' % i, con(p, p - d * L_, 0.42 * k, 0.05), AIG, w=0.45, emet=0.75, ombra=0, res=0.07)
    return h

def paraigua(g, m, d, L=17.0, cop=False):
    """El paraigua tancat, que fa d'espasa: roba negra lligada, punta de ferro i mànec de gaiato."""
    d = d / np.linalg.norm(d); B = base(d, (0.15, 0.05, 1)); w_ = lambda x, y, zz=0.0: m + B @ A(x, y, zz); perf = [(0, 2.6), (1.1, 2.7), (2.5, 4.4), (2.7, 6.4), (2.1, L * 0.62), (1.25, L * 0.88), (0.55, L + 0.6), (0, L + 0.6)]
    g.posa('par', torn(perf, m, B, suau=True, ang=lambda a, r, y: 1 + 0.16 * np.cos(a * 5 + y * 0.35)), NEG, w=1.15, res=0.13, brill=0.25, pell=lambda V, N: (lambda C, a: C + (hexa('#6a6490') - C) * (np.clip(np.cos(a * 5), 0, 1) ** 4 * 0.55)[:, None])(drap('#48425f', NEG2, 5, 0.5)(V, N), (lambda Q: np.arctan2(Q[:, 0], Q[:, 2]) + Q[:, 1] * 0.07)((V - m) @ B))); g.posa('pap', con(w_(0, L), w_(0, L + 4.2), 0.55, 0.10), FER, w=0.85, brill=0.6, res=0.09)
    g.posa('pal', aro(w_(0, L * 0.52), 1.8, 2.75, 1.1, B, 0.2), OR, w=0.85, brill=0.5, res=0.1, pell=taques(OR, OR2, 1.4, 0.2, 4)); g.posa('pai', con(w_(0, -3.6), w_(0, 3.0), 0.55, 0.55), FUS, w=0.85, res=0.1); g.posa('pag', tubm(corba([w_(0, -3.0), w_(0, -4.8), w_(-0.7, -6.4), w_(-2.4, -6.9), w_(-3.7, -5.7), w_(-3.7, -4.2)], pas=6), np.interp(np.linspace(0, 1, 31), [0, 0.85, 1], [0.75, 0.85, 0.55]), 9), FUS, w=0.95, brill=0.3, pell=taques(FUS, FUS2, 1.4, 0.2, 5))
    for i, (x, y) in enumerate(((2.9, 4.6), (-2.9, 4.8), (2.3, 3.2))): p = w_(x * 0.9, y, 0.6); g.posa('var%d' % i, con(p, p + B @ A(0.35 * np.sign(x), -1.7, 0), 0.26, 0.16), FER, w=0.5, brill=0.5, res=0.07)
    p = w_(0, L + 4.0); g.glow(p, 4.4 if not cop else 7.0, LL, 0.55); [g.posa('es%d' % i, con(p, p + A(np.cos(a), np.sin(a), 0.2) * r, 0.34, 0.03), '#eafaff', w=0.35, emet=1, ombra=0, res=0.06) for i, (a, r) in enumerate(((0.4, 2.2), (1.7, 2.6), (2.9, 1.9), (4.4, 1.6)) if not cop else ((0.2, 3.6), (1.1, 4.4), (2.2, 3.4), (3.4, 2.6), (5.2, 3.0)))]; return p

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=78, y0=50, alt=57); o = cosse(pose, a=(0.9, -0.5, 0.8)); z = tria(pose, q=0, a=3.0, f=-2.4, c=1.0, d=-0.6)
    botes(g, pose, (2.6, 8.0 + o[1], 0), BOT, 1.95, 4.6, 3.7, 4.6, PANT, r=(2.4, 2.1), doblec='#5e8494')
    # el bassal que porta sempre a sota
    g.posa('bas', placa([(np.cos(a) * (9.4 + 0.9 * np.sin(3 * a + 1)), np.sin(a) * (6.2 + 0.6 * np.sin(4 * a))) for a in np.linspace(0, 2 * np.pi, 40, endpoint=False)], 0.18, A(0.6, 0.05, 1.0), rot((1, 0, 0), -90), r=0.05), '#4a6a86', w=0.7, brill=0.5, res=0.2, pell=lambda V, N: hexa('#3b5a78') + (hexa('#9ad4f2') - hexa('#3b5a78')) * (st(0.25, 0.55, soroll3(V * A(0.35, 1, 0.8), 5)) * 0.7)[:, None]) if pose in ('', 'q') else None
    # l'impermeable: gros, encerat, amb l'esclavina i els botons de fusta
    tors = U(ovoide(A(0, 14.8, 0) + o, (5.7, 5.6, 4.7)), ovoide(A(0, 10.0, 0) + o * 0.6, (5.4, 3.2, 4.5)), k=1.6); vx = tria(pose, q=-0.4, a=-1.6, f=1.6, c=-1.0, d=-0.6); cam_ = [con(A(2.5 * s, 8.0, 0) + o * 0.5, p * A(1, 0, 1) + A(0, 4.4, 0), 2.6, 2.6) for s, (p, _, _) in zip((-1, 1), peus(pose, 3.7, 4.6))]
    g.posa('tors', tors, GROC, w=1.05, res=0.15, pell=groc(4)); G = vestit(U(tors.infla(0.35), *cam_, k=0.8), 13.0 + o[1], 4.0, (5.8, 4.9), (9.4, 8.6), (o[0] * 0.8, o[2] * 0.8), (vx, 0), 0.6, 6, nu=76, nv=26, a0=3, a1=357, s=5, vent=(vx * 3, 0, 0), passos=170); g.posa('fal', graella(fina(G, 4)), GROC, rev='#7a4a24', w=1.2, plec=0.32, brill=0.35, pell=lambda V, N: (lambda C: C + (hexa('#8d5a2a') - C) * (st(6.0, 4.0, V[:, 1]) * st(-0.4, 0.4, soroll3(V * 0.45, 8)) * 0.75)[:, None])(groc(6)(V, N)))
    f = lambda x, y, e=0.6: toca(tors.infla(e), A(x, y, 0) + o, (0, 0, -1)); g.raya([f(0.7, y, 0.4)[0] for y in np.linspace(18, 11, 8)], 0.7, marge=0.9)
    for i, y in enumerate((16.4, 13.2)): p, n = f(-0.6, y); g.posa('bo%d' % i, con(p + A(-0.9, 0.05, 0), p + A(0.9, -0.05, 0), 0.5, 0.42), FUS, w=0.7, res=0.08); g.posa('bc%d' % i, tubm(corba([p + A(0.4, 0, 0.2), p + A(1.8, 0.4, 0), p + A(2.7, 0, -0.3)], pas=5), 0.22, 6), '#5a3a28', w=0.45)
    E_ = vestit(U(tors.infla(0.6), con(A(-3, 18.4, 0) + o, A(-7.6, 16.4, 0.4) + o, 3.0, 2.9), con(A(3, 18.4, 0) + o, A(7.6, 16.4, 0.8) + o, 3.0, 2.9), k=1.0), 20.2 + o[1], 13.6 + o[1], (4.6, 4.0), (11.6, 9.0), (o[0], o[2]), (o[0] + vx * 0.4, o[2]), 0.4, 6, nu=70, nv=16, a0=4, a1=356, s=8, vent=(vx * 2, 0, 0), passos=130); g.posa('esc', graella(fina(E_, 4)), GROC, rev='#7a4a24', w=1.15, plec=0.32, brill=0.35, pell=groc(9))
    g.posa('coll', torn([(3.2, 19.2), (4.9, 19.0), (5.9, 20.6), (6.0, 22.4), (4.8, 22.4), (3.8, 20.8)], A(0, 0, 0) + o, rot((1, 0, 0), 5)), GROC3, w=1.05, res=0.13, rev='#7a4a24', brill=0.3, pell=drap(GROC3, GROC, 5, 0.6))
    cc = A(-0.2, 27.2, 0.6) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -3), a=rot((0, 0, 1), -8), f=rot((0, 0, 1), 11), c=rot((0, 0, 1), -6), d=rot((0, 0, 1), -1)) @ rot((0, 1, 0), 5) @ rot((1, 0, 0), tria(pose, q=6, a=4, f=-7, c=7, d=7)); cap_nuvol(g, cc, T, pose, 1.0, z)
    pm = groc(12); sh = A(5.8, 17.2, 0.6) + o; co, m, d = gest(pose, q=((11.4, 12.8, 3.0), (13.6, 13.4, 7.8), (0.30, 1, 0.02)), a=((12.4, 16.4, 2.4), (16.0, 16.2, 6.8), (1.0, 0.30, 0.12)), f=((11.8, 14.0, 1.4), (15.0, 14.6, 5.2), (0.80, 0.70, 0)), c=((11.2, 12.4, 2.4), (13.2, 12.8, 7.0), (0.37, 1, 0.02)), d=((11.6, 13.0, 3.8), (13.8, 13.8, 8.6), (0.23, 1, 0.02))); co, m = co + o, m + o; d /= np.linalg.norm(d); paraigua(g, m, d, 16.0, pose == 'a'); agafa(g, '1', -1, sh, co, m, d, 0.6, GUA, GROC, 1.4, (2.7, 2.6, 2.6, 3.4), '#7a4a24', pm)
    # l'altra mà, oberta: comprova si plou
    sh = A(-5.8, 17.2, 0.6) + o; co, m = gest(pose, q=((-11.0, 13.4, 2.8), (-14.0, 15.6, 7.0)), a=((-12.0, 16.0, 0.6), (-15.6, 19.4, 3.0)), f=((-11.4, 15.0, 2.6), (-13.6, 19.0, 6.2)), c=((-10.8, 13.0, 3.6), (-13.6, 15.0, 8.0)), d=((-11.2, 13.6, 2.0), (-14.4, 16.0, 6.0))); co, m = co + o, m + o; u = (m - co) / np.linalg.norm(m - co); maniga(g, 'b2', sh, co, m, GROC, (2.7, 2.6, 2.6, 3.4), '#7a4a24', groc(13)); ma(g, 'm2', m, u * 0.6 + A(-0.55, 0.35, 0.15), A(0.1, -1, 0.35), GUA, 1.35, 0.45, polze=-1, w=0.85, pell=drap(GUA, GUA2, 6)); pg = m + A(-2.2, 3.6, 1.0)
    for i, (x, y, r) in enumerate(((-1.4, 1.2, 0.55), (0.6, 3.4, 0.45), (-2.6, 4.6, 0.4), (1.6, 0.4, 0.35))): p = pg + A(x, y, 0.4); g.posa('go%d' % i, U(ovoide(p, (r, r, r)), con(p, p + A(0.05, r * 2.8, 0), r * 0.75, 0.04), k=0.1), AIG, w=0.55, emet=0.8, ombra=0, res=0.06)
    g.glow(pg + A(0, 1, 1), 5, LL, 0.35)
    return g

NOMS = {'nuvol': '', 'nuvol_a': 'a', 'nuvol_f': 'f', 'nuvol_c': 'c', 'nuvol_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
