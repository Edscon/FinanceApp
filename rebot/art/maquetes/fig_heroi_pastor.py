# El Pastor: fa quaranta anys que baixa el ramat de nit perquè de dia l'hi comptaven. El xai negre és l'únic que no va voler vendre mai.
import sys
from heroi import *
LLAN, LLAN2, LLAN3, BAN, BAN2, PELL, PELL2, BARB, BARB2, CAPA, CAPA2, CAM, CAM2, CUI, CUI2, FUS, FUS2, OR, OR2, LL, LLB, BOT, PANT, NEG, NEG2, GUA = '#e8dcc4', '#9c8878', '#fff6e2', '#b0906a', '#5a4236', '#cf9470', '#8d5644', '#d9d3cc', '#8f8890', '#6a4a3c', '#38262a', '#566a52', '#2c3a36', '#7a4c30', '#452a22', '#94683e', '#523622', '#e6ac48', '#8e5a28', '#ffbe4c', '#ffe2a0', '#3a2c2a', '#4a4246', '#322d3a', '#17141c', '#a87450'
llan = lambda s: (lambda V, N: (lambda C: C + (hexa(LLAN3) - C) * (st(0.2, 0.9, N[:, 1]) * 0.6)[:, None])(drap(LLAN, LLAN2, s, 0.45, 0.0, 0.5)(V, N)))

def velló(g, nom, B, s=1, k=0.22, rin=(), w=1.1, col=LLAN, pell=None):
    """Llana espessa: boles juntes, amb uns quants rínxols de tinta."""
    m = U(*[ovoide(c, r) for c, r in B], k=k); g.posa(nom, m, col, w=w, res=0.14, pell=pell or llan(s))
    for x, y, r, a0 in rin: g.raya([toca(m, (x + r * (1 - 0.45 * t) * np.cos(a0 + 4.2 * t), y + r * (1 - 0.45 * t) * np.sin(a0 + 4.2 * t), 0), (0, 0, -1), 60)[0] for t in np.linspace(0, 1, 13)], 0.42, marge=0.8)
    return m

def banya(g, nom, C, T, s, k=1.0):
    """Banya de marrà: cargol i mig, amb els anells marcats."""
    t = np.linspace(0, 1, 40); a = np.radians(118 - 470 * t); r = np.interp(t, [0, 0.35, 1], [4.6, 4.5, 1.5]) * k; P = C + np.stack([s * (np.cos(a) * r + 0.6 * t * k), np.sin(a) * r, (-1.6 + 5.2 * t) * k], 1) @ T.T; q = np.interp(t, [0, 0.2, 0.7, 1], [2.05, 2.0, 1.2, 0.18]) * k; g.posa(nom, tubm(P, q * (1 + 0.05 * np.sin(np.arange(40) * 2.1)), 12), BAN, w=1.1, brill=0.25, pell=taques(BAN, BAN2, 1.8, 0.24, 4 if s > 0 else 9, 0.2)); anells(g, P, q, 2, 0.5, 1.45, 2, 5)

def cap_pastor(g, cc, T, cara='', k=1.0):
    """La caputxa és la pell d'un marrà vell, amb les banyes i tot. A sota, un home que ha dormit poc i ha caminat molt."""
    h = lambda *v: cc + T @ (A(*v) * k); cap = U(ovoide(cc, (4.4 * k, 4.8 * k, 4.2 * k), T), ovoide(h(0, -2.6, 1.0), (3.7 * k, 2.6 * k, 3.5 * k), T), k=0.8 * k); fi = drap(PELL, PELL2, 3, 0.45, 0.0, 0.5); g.posa('cap', cap, PELL, w=1.0, res=0.13, pell=lambda V, N: (lambda C, q: C + (hexa('#4a2a2c') - C) * q[:, None])(fi(V, N), st(0.6, 3.0, ((V - cc) @ T)[:, 1] / k) * 0.8))
    ulls(g, cap, h, T, 1.95, 0.6, '#ffe6a8', LL, (1.0 * k, 0.5 * k), 10 if cara != 'f' else -14, 2.7 * k, 1.0 if cara != 'f' else 0.5, blanc='#fff2c8'); g.posa('nas', U(ovoide(h(0.1, -1.7, 5.0), (1.2 * k, 1.15 * k, 1.35 * k), T), con(h(0, 1.0, 3.9), h(0.1, -1.1, 4.9), 0.7 * k, 0.95 * k), k=0.5 * k), PELL, w=0.95, res=0.1, pell=drap('#c47a5c', PELL2, 4, 0.7))
    if cara in ('a', 'f'): g.posa('boca', ovoide(h(0.1, -4.0, 4.4), (1.4 * k, 0.9 * k, 0.7 * k), T), '#3c1a1c', w=0.8, res=0.09)
    # barba espessa i celles: el mateix pèl que el ramat
    R = np.random.default_rng(5)
    for i in range(22): a = np.radians(-82 + 164 * (i % 11) / 10); f = i // 11; p = h(4.2 * np.sin(a), -2.0 - 2.3 * np.cos(a) - 0.7 * f, 2.9 * np.cos(a) + 1.1 - 0.9 * f); g.posa('ba%d' % i, con(p, p + T @ A(1.0 * np.sin(a) + R.uniform(-0.4, 0.4), R.uniform(-3.4, -2.2), 0.7) * k, 1.05 * k, 0.08), BARB, w=0.75, res=0.11, pell=drap(BARB, BARB2, 6 + i, 0.7))
    bigoti(g, lambda *v: h(v[0] * 0.78, v[1] - 3.0, v[2] + 4.7), T, BARB, BARB2, k * 0.95, -0.2, gr=0.95)
    for s in (-1, 1): ce = corba([h(0.7 * s, 1.5 if cara != 'f' else 2.4, 4.3), h(2.3 * s, 2.1, 4.4), h(4.0 * s, 1.7 if cara != 'f' else 1.0, 3.2)], pas=6); g.posa('ce%d' % s, tubm(ce, np.interp(np.linspace(0, 1, len(ce)), [0, 0.4, 1], [0.6, 0.85, 0.15]) * k, 8), BARB, w=0.8, pell=drap(BARB, BARB2, 4))
    L = [toca(cap, h(1.0 + 0.0 * t, -3.6, 0), T @ A(0, 0, -1))[0] for t in (0,)]; g.posa('bri', tubm(corba([h(0.9, -3.5, 4.8), h(3.4, -3.9, 6.6), h(5.8, -3.2, 7.4)], pas=6), np.linspace(0.3, 0.16, 13) * k, 6), '#b7c26a', w=0.55); g.posa('br2', placa([(0, -0.35), (1.6, -0.5), (2.6, 0.1), (1.5, 0.5), (0, 0.3)], 0.12, h(5.6, -3.2, 7.4), T @ rot((0, 0, 1), 24)), '#c9d27a', w=0.5, res=0.07)
    # la caputxa de llana i les banyes
    BO = []
    for a in np.linspace(-112, 112, 11):
        t = np.radians(a); r = 5.1; BO.append((h(r * np.sin(t), 0.6 + 4.6 * np.cos(t), 1.5 + 0.7 * np.cos(t)), np.full(3, 1.75 * k)))
    for a in np.linspace(-95, 95, 8): t = np.radians(a); BO.append((h(5.4 * np.sin(t), 1.0 + 5.0 * np.cos(t), -1.6), np.full(3, 2.5 * k)))
    BO += [(h(0, 1.0, -3.2), np.array((5.2, 5.4, 3.6)) * k), (h(-1.4, 5.6, 1.2), np.full(3, 2.0 * k)), (h(1.6, 5.8, 1.0), np.full(3, 2.1 * k)), (h(0.1, 6.9, -0.6), np.full(3, 2.2 * k))]
    velló(g, 'cpt', BO, 3, 0.28 * k)
    for s in (-1, 1): banya(g, 'bn%d' % s, h(6.4 * s, 3.4, -0.2), T, s, 1.12 * k); g.posa('or%d' % s, ovoide(h(6.0 * s, -0.6, 0.4), (2.3 * k, 0.95 * k, 1.0 * k), T @ rot((0, 0, 1), -34 * s)), LLAN2, w=0.9, res=0.11, pell=llan(12 + s))
    return h

def xai(g, c, T, k=1.0, por=False):
    """El xai negre: només se n'hi veuen bé els ulls."""
    h = lambda *v: c + T @ (A(*v) * k); velló(g, 'xco', [(h(x, y, z), np.full(3, r * k)) for x, y, z, r in ((-3.4, -0.6, -0.4, 3.0), (-5.6, 0.2, -0.8, 2.4), (-2.6, 1.8, -0.8, 2.3), (-4.8, -2.4, -0.6, 2.3), (-6.6, -1.6, -1.0, 1.9), (-1.2, -2.0, -0.6, 2.2))], 6, 0.2, col=NEG, pell=drap('#443e4e', NEG2, 6, 0.5, -0.1, 0.4))
    ca = U(ovoide(h(1.6, 1.4, 1.2), (2.4 * k, 2.6 * k, 2.3 * k), T), ovoide(h(2.3, -0.1, 2.9), (1.55 * k, 1.5 * k, 1.8 * k), T), k=0.8 * k); g.posa('xca', ca, NEG, w=1.0, res=0.1, pell=drap('#3b3644', NEG2, 7, 0.6)); velló(g, 'xse', [(h(x, y, z), np.full(3, r * k)) for x, y, z, r in ((0.6, 3.9, 0.6, 1.3), (2.2, 4.1, 0.9, 1.25), (1.3, 4.8, 0.2, 1.15), (-0.4, 3.0, -0.2, 1.3))], 8, 0.15, col=NEG, w=0.85, pell=drap('#5a5366', '#26222e', 8, 0.6))
    for s in (-1, 1):
        p, n = toca(ca, h(1.9 + 1.35 * s, 1.5, 0), T @ A(0, 0, -1)); B = base(T @ A(0, 1, 0), n); g.posa('xu%d' % s, ovoide(p + n * 0.05, (0.72 * k, 0.62 * k, 0.28 * k), B), '#ffd45a', w=0.55, emet=1, ombra=0, res=0.06); g.posa('xp%d' % s, placa([(-0.42 * k, -0.13 * k), (0.42 * k, -0.13 * k), (0.42 * k, 0.13 * k), (-0.42 * k, 0.13 * k)], 0.14, p + n * 0.34 * k, B, r=0.03), '#241414', w=0, res=0.05); g.glow(p + n * 0.4, 1.9 * k, LL, 0.45); e = h(1.4 + 2.3 * s, 2.3, 0.6); g.posa('xo%d' % s, con(e, e + T @ (A(2.1 * s, -0.6 if not por else 1.0, 0.3) * k), 0.85 * k, 0.3 * k), NEG, w=0.75, res=0.09, pell=drap('#443e4e', NEG2, 9))
    p, n = toca(ca, h(2.5, -0.4, 0), T @ A(0, 0, -1)); g.posa('xn', ovoide(p, (0.55 * k, 0.4 * k, 0.3 * k), base(T @ A(0, 1, 0), n)), '#8a5a66', w=0.5, res=0.06)

def gaiato(g, m, d, L, vent=0.0):
    """El gaiato: arrel de boix cargolada i, penjada, l'esquella que el ramat segueix a les fosques."""
    d = d / np.linalg.norm(d); B = base(d, (0, 0, 1)); w_ = lambda x, y, zz=0.0: m + B @ A(x, y, zz); a = np.linspace(180, -150, 26); r = np.linspace(4.9, 2.3, 26); K = [w_(0, -12.5), w_(0.25, -5), w_(0, 0), w_(-0.2, L * 0.5), w_(0, L)]; C = np.concatenate([corba(K, pas=8), np.stack([w_(4.9 + r_ * np.cos(np.radians(t)), L + 0.8 + r_ * np.sin(np.radians(t)), 0.4 * np.sin(np.radians(t))) for t, r_ in zip(a, r)])]); g.posa('gai', tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.5, 0.8, 1], [0.75, 0.85, 0.95, 0.4]) * (1 + 0.07 * np.sin(np.arange(len(C)) * 1.9)), 10), FUS, w=1.05, pell=taques(FUS, FUS2, 1.8, 0.2, 4, 0.12, (0.6, 1.8, 0.6))); [g.posa('nus%d' % i, ovoide(w_(0.5 * s, y, 0.3), (0.75, 0.6, 0.7), B), FUS, w=0.7, res=0.09) for i, (y, s) in enumerate(((L * 0.42, 1), (L * 0.72, -1), (-6.0, 1)))]
    p = C[-4]; e = p + A(0.4 + vent, -4.2, 0.8); corda(g, 'cga', corba([p, (p + e) / 2 + A(0.2, 0, 0.3), e], pas=5), 0.3, '#c9b48a', 1.0, w=0.45); TB = rot((0, 0, 1), 6 + vent * 9); g.posa('esq', torn([(0, 0.4), (1.2, 0.3), (1.9, -0.9), (2.2, -3.0), (2.75, -4.2), (2.3, -4.3), (0, -3.4)], e, TB, ang=lambda t, r_, y: 1 + 0.06 * np.cos(2 * t)), OR, w=1.05, brill=0.55, res=0.1, emet=0.22, pell=taques(OR, OR2, 1.5, 0.2, 5)); g.posa('esa', aro(e + TB @ A(0, -2.6, 0), 2.0, 2.35, 0.55, TB, 0.1), '#ffd98a', w=0.6, brill=0.5, res=0.08); b = e + TB @ A(0.3 + vent * 0.5, -4.6, 0.3); g.posa('bat', ovoide(b, (0.75, 0.85, 0.75)), '#fff0bc', w=0.65, emet=1, ombra=0, res=0.07); g.glow(e + A(0, -3, 1), 7.5, LL, 0.5); g.fanal(e + A(0, -4, 5), LL, 0.65, 10)

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=78, y0=52, alt=59); o = cosse(pose, a=(0.9, -0.5, 0.8)); z = tria(pose, q=0, a=-2.2, f=2.4, c=-1.0, d=0.6)
    botes(g, pose, (2.5, 8.0 + o[1], 0), BOT, 1.85, 3.0, 3.6, 4.6, '#8a7a6c', r=(2.4, 2.0), doblec=LLAN2)
    tors = U(ovoide(A(0, 14.4, 0) + o, (5.6, 5.6, 4.7)), ovoide(A(0, 9.8, 0) + o * 0.6, (5.2, 3.2, 4.4)), k=1.6); g.posa('tors', tors, CAM, w=1.05, res=0.15, pell=drap(CAM, CAM2, 4)); G = vestit(tors.infla(0.2), 11.6 + o[1], 4.2, (5.4, 4.6), (7.6, 6.8), (o[0] * 0.8, o[2] * 0.8), (0, 0), 0.6, 7, nu=60, nv=18, s=5, vent=(z * 1.5, 0, 0), passos=130); g.posa('fal', graella(esparraca(fina(G, 4, True), 0.12, 12, 5, True), True), CAM, rev=CAM2, w=1.05, plec=0.36, pell=drap(CAM, CAM2, 6)); C0 = A(0, 11.8, 0) + o * 0.8; g.posa('cin', torn([(0, -1.0), (5.7, -1.0), (6.0, 0), (5.7, 1.0), (0, 1.0)], C0).escala((1, 1, 0.86), C0), CUI, w=0.95, res=0.13, pell=drap(CUI, CUI2, 3)); p, n = toca(tors.infla(0.9), C0, (0, 0, -1)); g.posa('siv', treu(caixa(p, (1.5, 1.3, 0.35), 0.2, base((0, 1, 0), n)), caixa(p, (0.8, 0.6, 1), 0.12, base((0, 1, 0), n))), OR, w=0.8, brill=0.5, res=0.08)
    # la capa de roba grossa i, a sobre, el velló
    co_ = U(tors.infla(0.6), con(A(-3, 18.4, -0.6) + o, A(-7.4, 17.0, -0.4) + o, 3.0, 3.2), con(A(3, 18.4, -0.6) + o, A(7.4, 17.0, -0.2) + o, 3.0, 3.2), k=1.2); Gc = vestit(co_, 19.6 + o[1], 2.6, (5.2, 4.6), (13.6, 10.4), (o[0], o[2] - 0.6), (o[0] + 0.4 + z * 0.8, o[2] - 2.6), 1.0, 8, nu=74, nv=30, s=9, a0=54, a1=306, vent=(z * 2.0, 1.0, -5), passos=200); g.posa('capa', graella(esparraca(fina(Gc, 4), 0.20, 13, 5)), CAPA, rev='#4a3030', w=1.2, plec=0.36, pell=drap(CAPA, CAPA2, 8))
    BO = []
    for i in range(15): a = np.radians(-158 + 316 * i / 14); BO.append((A(8.4 * np.sin(a), 17.2 - 1.2 * np.cos(a) ** 2 + 0.5 * (i % 2), 5.6 * np.cos(a) - 0.2) + o, np.full(3, 2.45 + 0.25 * (i % 2))))
    for i in range(12): a = np.radians(-150 + 300 * i / 11); BO.append((A(5.8 * np.sin(a), 19.6 - 0.6 * np.cos(a), 4.0 * np.cos(a)) + o, np.full(3, 2.3)))
    velló(g, 'man', BO, 5, 0.26, rin=[(x + o[0], y + o[1], 1.2, a) for x, y, a in ((-6.4, 17.6, 0.5), (-2.8, 16.4, 2.0), (2.6, 16.6, 0.2), (6.2, 17.6, 1.4))])
    cc = A(-0.1, 25.2, 1.4) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -10), f=rot((0, 0, 1), 12), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 6) @ rot((1, 0, 0), tria(pose, q=9, a=6, f=-7, c=9, d=9)); cap_pastor(g, cc, T, pose, 1.0)
    pm = drap(CAM, CAM2, 12); sh = A(6.0, 16.6, 1.0) + o; co, m, d = gest(pose, q=((11.6, 12.8, 3.4), (13.8, 13.8, 8.2), (0.08, 1, -0.02)), a=((12.6, 16.6, 2.6), (15.8, 17.0, 7.4), (0.62, 0.9, 0.1)), f=((11.8, 14.0, 1.8), (15.0, 14.8, 5.8), (0.45, 1, 0)), c=((11.4, 12.4, 2.8), (13.4, 13.2, 7.4), (0.14, 1, -0.02)), d=((11.8, 13.0, 4.2), (14.0, 14.2, 9.0), (0.02, 1, -0.02))); co, m = co + o, m + o; d /= np.linalg.norm(d); gaiato(g, m, d, 16.0, tria(pose, q=0.0, a=-1.2, f=1.2, c=0.3, d=-0.3)); agafa(g, '1', -1, sh, co, m, d, 0.85, GUA, CAM, 1.4, (2.7, 2.5, 2.3, 2.9), CAM2, pm)
    # el xai negre, sota l'altre braç
    sh = A(-6.0, 16.6, 1.0) + o; co, m = gest(pose, q=((-12.0, 12.8, 2.4), (-8.6, 9.8, 8.4)), a=((-12.8, 13.8, 1.2), (-10.0, 10.8, 7.0)), f=((-12.4, 13.6, 2.4), (-9.0, 11.2, 8.4)), c=((-12.0, 12.4, 3.0), (-8.4, 9.4, 9.0)), d=((-12.2, 13.0, 1.6), (-9.0, 10.2, 7.6))); co, m = co + o, m + o; xai(g, m + A(0.2, 2.6, -2.2), rot((0, 0, 1), tria(pose, q=8, a=16, f=-6, c=4, d=10)) @ rot((0, 1, 0), -8), 1.18, pose == 'f'); agafa(g, '2', 1, sh, co, m + A(-1.4, -0.4, 1.0), A(1, 0.12, 0.1), 0.6, GUA, CAM, 1.35, (2.7, 2.5, 2.3, 2.9), CAM2, drap(CAM, CAM2, 13))
    return g

NOMS = {'pastor': '', 'pastor_a': 'a', 'pastor_f': 'f', 'pastor_c': 'c', 'pastor_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
