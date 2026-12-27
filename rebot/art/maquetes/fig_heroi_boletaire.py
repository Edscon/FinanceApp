# El Boletaire: coneixia tots els bolets del bosc menys un, i aquell se'l va menjar. Ara el porta posat. No parla; ensuma, tria i talla.
import sys
from heroi import *
VERM, VERM2, PIC, LAM, LAM2, CARN, CARN2, MOL, MOL2, VERD, VERD2, VIM, VIM2, LL, BOT, FUS, LLAU, PANT = '#c43a34', '#6e1a26', '#f4ffd8', '#d8c39a', '#8c6e52', '#cdbda0', '#8d765f', '#5f7d3c', '#33491f', '#4d6a4a', '#263a2c', '#b98a4c', '#6e4a26', '#b8ff6a', '#4b3a30', '#7a5636', '#cfa24e', '#4a4552'
def barret(g, c, T, r=11.6, k=1.0, s=3):
    """Un reig enorme: el capell, els tocs que fan llum, les làmines de sota i la vora estripada."""
    pr = [(0, 8.6), (3.4, 8.2), (7.0, 6.3), (9.8, 3.2), (11.4, -0.6), (11.5, -2.0), (10.8, -2.5)]; e = r / 11.5
    cap = torn([(0, -0.6)] + [(6.0 * e, -1.0), (10.2 * e, -2.3)] + [(x * e, y * e) for x, y in pr[::-1]], c, T, suau=True, ang=lambda a, q, y: 1 + 0.030 * np.sin(a * 3 + 1.2) + 0.014 * np.sin(a * 7)); cap = rugos(cap, 0.12, 2.2, s)
    def pell(V, N):
        L = (V - c) @ T; C = hexa(VERM) + (hexa(VERM2) - hexa(VERM)) * np.clip(st(0.05, 0.5, soroll3(V * 0.32, s)) * 0.55 + st(2.5, -2.5, L[:, 1]) * 0.55, 0, 1)[:, None]; C = C + (hexa('#f0744e') - C) * (st(0.55, 0.95, N @ T[:, 1]) * 0.35)[:, None]
        so = (N @ T[:, 1]) < -0.15; an = np.arctan2(L[:, 0], L[:, 2]); return np.where(so[:, None], hexa(LAM) + (hexa(LAM2) - hexa(LAM)) * st(-0.2, 0.7, np.cos(an * 34))[:, None], C)
    g.posa('capell', cap, VERM, w=1.25, res=0.16, pell=pell, brill=0.22)
    R = np.random.default_rng(11)
    for i, (a, b, q) in enumerate(((0, 40, 1.75), (52, 58, 1.35), (-48, 50, 1.3), (24, 18, 1.45), (-22, 14, 1.2), (74, 22, 1.25), (-78, 24, 1.5), (100, 52, 1.2), (-110, 55, 1.2), (4, 78, 1.2), (48, 0, 0.8), (-52, 4, 0.95), (0, -4, 0.75))):
        d = T @ A(np.sin(np.radians(a)) * np.cos(np.radians(b)), np.sin(np.radians(b)), np.cos(np.radians(a)) * np.cos(np.radians(b))); o_ = c + T @ A(0, -1.0 * e, 0); p, n = toca(cap, o_ + d * 22, -d, 40); B = base(T @ rot((0, 0, 1), R.uniform(0, 90)) @ A(0.3, 1, 0), n); m = [(np.cos(t) * q * k * w, np.sin(t) * q * k * 0.86 * w) for t, w in zip(np.linspace(0, 2 * np.pi, 10)[:-1], R.uniform(0.84, 1.14, 9))]
        g.posa('toc%d' % i, placa(m, 0.7 * k, p, B, r=0.12, bisell=0.4, suau=True), PIC, w=0.8, emet=0.8, ombra=0, res=0.09, pell=lambda V, N, p=p, q=q: hexa('#fdffe8') + (hexa('#c4ec84') - hexa('#fdffe8')) * st(0.4 * q, 1.2 * q, np.linalg.norm(V - p, axis=1))[:, None]); g.glow(p + n, 2.6 * q, LL, 0.33)
    return cap
def cap_bolet(g, cc, T, cara='', k=1.0, r=10.8):
    """El peu del bolet fa de cap: la cara hi és a l'ombra del capell, amb la faldilleta de coll."""
    h = lambda *v: cc + T @ (A(*v) * k); cap = rugos(U(ovoide(cc, (4.7 * k, 5.0 * k, 4.4 * k), T), con(h(0, -2, 0), h(0, 5.4, -0.2), 4.5 * k, 3.8 * k), k=0.8 * k), 0.10, 1.3, 4); fi = drap(CARN, CARN2, 3, 0.45, 0.0, 0.5); g.posa('cap', cap, CARN, w=1.05, res=0.13, pell=lambda V, N: (lambda C, q: C + (hexa('#3a2f34') - C) * q[:, None])(fi(V, N), st(-2.6, 1.2, ((V - cc) @ T)[:, 1] / k) * 0.86))
    ulls(g, cap, h, T, 2.05, 0.9, '#eaffc0', LL, (1.4 * k, 0.85 * k), 15 if cara != 'f' else -16, 3.0 * k, 1.0 if cara != 'f' else 0.5, blanc='#f4ffd6'); g.raya([toca(cap, h(x, -1.9 - 0.35 * np.cos(x * 1.1) * (1 if cara != 'f' else -1), 0), T @ A(0, 0, -1))[0] for x in np.linspace(-1.5, 1.7, 9)], 0.45, marge=0.8)
    for s in (-1, 1): g.raya([toca(cap, h(x * s, 1.7 - 0.25 * abs(x), 0), T @ A(0, 0, -1))[0] for x in np.linspace(0.6, 3.2, 6)], 0.5, marge=0.8)
    n = 72; t = np.linspace(0, 2 * np.pi, n + 1)[:-1]; G = np.array([[h(np.sin(a) * (3.9 + 3.5 * v), -2.8 - 1.5 * v ** 1.5 - 0.45 * v * np.sin(a * 9), np.cos(a) * (3.7 + 3.2 * v)) for v in np.linspace(0, 1, 9)] for a in t]); g.posa('fald_', graella(esparraca(G, 0.25, 11, 4, True)[::-1], True), '#e6dcc2', rev='#a8967a', w=0.95, pell=drap('#efe6cc', '#b3a082', 5, 0.6))
    return barret(g, h(-0.2, 5.9, -0.6), T @ rot((0, 0, 1), 7) @ rot((1, 0, 0), -6), r * k, k)

def fes(pose=''):
    g = Figura(gir=-25, cap=7, U=66, y0=50.5, alt=57); o = cosse(pose); z = tria(pose, q=0, a=-2.0, f=2.6, c=-1.0, d=0.6)
    botes(g, pose, (2.3, 7.4 + o[1], 0), BOT, 1.75, 2.6, 3.4, 4.4, PANT, doblec=MOL)
    tors = U(ovoide(A(0, 12.6, 0) + o, (5.2, 5.2, 4.4)), ovoide(A(0, 9.0, 0) + o * 0.6, (5.0, 3.0, 4.2)), k=1.6); cam_ = [con(A(2.3 * s, 8.0, 0) + o * 0.5, p * A(1, 0, 1) + A(0, 3.2, 0), 2.6, 3.2) for s, (p, _, _) in zip((-1, 1), peus(pose, 3.4, 4.4))]
    G = vestit(U(tors.infla(0.3), *cam_, k=0.8), 12.6 + o[1], 3.0, (5.3, 4.5), (9.2, 8.0), (o[0] * 0.8, o[2] * 0.8), (0, 0), 0.8, 7, nu=66, nv=24, s=8, vent=(z * 2, 0, -2), passos=180); g.posa('fald', graella(esparraca(fina(G, 4, True), 0.24, 12, 4, True), True), VERD, rev=VERD2, w=1.15, plec=0.36, pell=drap(VERD, VERD2, 4)); g.posa('tors', tors, VERD, w=1.05, res=0.15, pell=drap(VERD, VERD2, 5))
    # la capa de molsa, feta de tires
    R = np.random.default_rng(6); cosp = U(tors.infla(0.6), con(A(-3, 16.4, 0) + o, A(-6.8, 14.6, 0.6) + o, 2.6, 3.0), con(A(3, 16.4, 0) + o, A(6.8, 14.6, 0.8) + o, 2.6, 3.0), k=1.2)
    for f in range(2):
        Ge = vestit(cosp.infla(0.3 * (1 - f)), 18.6 + o[1] - f * 0.1, (10.0, 13.2)[f] + o[1], (3.8, 3.4), ((10.2, 7.8), (8.8, 6.9))[f], (o[0], o[2]), (o[0] - 0.2, o[2]), 0.7, 8, nu=72, nv=22, s=9 + f, vent=(z * 2.2, 0, -1), passos=160); g.posa('mol%d' % f, graella(esparraca(fina(Ge, 4, True), 0.42, 15 + 3 * f, 3 + f, True), True), MOL, rev=MOL2, w=1.1, plec=0.34, pell=drap(('#5f7d3c', '#769a48')[f], ('#33491f', '#4a6a2c')[f], 8 + f, 0.6))
    C = A(0, 10.6, 0) + o * 0.8; corda(g, 'cint', np.array([C + A(5.6 * np.sin(a), 0.2 * np.sin(2 * a), 4.7 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 41)]), 0.6, '#a88a58', 1.1, w=0.8)
    cc = A(0.1, 19.6, 1.2) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -10), f=rot((0, 0, 1), 14), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 4) @ rot((1, 0, 0), tria(pose, q=6, a=5, f=-7, c=8, d=8)); cap_bolet(g, cc, T, pose)
    # el gaiato amb la fulla corba lligada a la punta: falçó i bastó alhora
    pm = drap(VERD, VERD2, 12); sh = A(5.4, 15.4, 0.8) + o; co, m, d = gest(pose, q=((10.6, 11.8, 3.4), (12.6, 14.4, 8.0), (0.12, 1, -0.05)), a=((11.4, 15.6, 2.0), (14.0, 20.0, 6.2), (0.62, 1, 0.15)), f=((11.0, 12.6, 1.8), (14.0, 13.2, 5.6), (0.55, 0.9, 0)), c=((10.4, 11.6, 2.6), (12.2, 13.8, 7.2), (0.19, 1, -0.05)), d=((10.6, 12.0, 4.4), (12.6, 14.8, 8.8), (0.06, 1, -0.05))); co, m = co + o, m + o; d /= np.linalg.norm(d); dn, up = tria(pose, q=13.6, a=9.0, f=10.0), 15.0
    P = corba([m - d * dn, m - d * 4 + A(0.2, 0, 0), m + d * 5 - A(0.25, 0, 0), m + d * up], pas=10); g.posa('basto', tubm(P, np.linspace(0.75, 0.95, len(P)) + 0.10 * np.sin(np.arange(len(P)) * 0.9), 10), FUS, w=1.0, pell=taques(FUS, '#4e3420', 1.4, 0.2, 4, 0.1, (0.7, 2.4, 0.7))); B = base(d, (0.15, 0, 1)); t_ = m + d * (up - 0.5); fu = [(0.7, -1.4), (0.8, 1.4), (2.4, 4.0), (5.2, 5.0), (8.0, 3.6), (9.2, 0.6), (7.4, 2.0), (5.2, 2.3), (3.2, 1.2), (2.2, -1.0)]
    g.posa('fulla', placa(fu[::-1], 0.45, t_, B, r=0.05, bisell=0.35, suau=True), '#9aa6b2', w=1.05, brill=0.5, res=0.11, pell=taques('#a9b4c0', '#66707e', 1.8, 0.2, 7)); corda(g, 'lli', np.array([t_ - d * 1.6 + d * i * 0.09 + B @ A(np.cos(i * 0.62) * 1.15, 0, np.sin(i * 0.62) * 1.15) for i in range(36)]), 0.32, '#c9b078', 1.0, w=0.6)
    for i, (y, x, q_) in enumerate(((7.6, -0.9, 0.95), (9.6, 0.9, 0.75), (3.6, 0.8, 0.7))): p = m + d * y + B @ A(x, 0, 0.5); g.posa('bp%d' % i, torn([(0, 0), (1.5 * q_, -0.1), (1.6 * q_, 0.4), (0.8 * q_, 1.2), (0, 1.35 * q_)], p, base(A(x * 0.8, 1, 0.3), (0, 0, 1))), '#e8f7a8', w=0.75, emet=0.75, ombra=0, res=0.07); g.glow(p, 2.6 * q_, LL, 0.4)
    agafa(g, '1', -1, sh, co, m, d, 0.85, CARN2, VERD, 1.35, (2.6, 2.4, 2.3, 3.0), VERD2, pm)
    # el cistell, ple de bolets que fan llum
    sh = A(-5.4, 15.4, 0.8) + o; co, m = gest(pose, q=((-10.6, 12.0, 2.4), (-11.4, 13.2, 7.0)), a=((-11.6, 14.0, 1.4), (-13.8, 16.6, 5.4)), f=((-11.0, 13.0, 1.6), (-13.4, 15.6, 5.0)), c=((-10.4, 11.8, 3.2), (-10.8, 12.8, 7.8)), d=((-10.8, 12.2, 1.4), (-11.8, 13.4, 6.0))); co, m = co + o, m + o; TC = rot((0, 0, 1), tria(pose, q=0, a=-16, f=20, c=-5, d=5)); ci = m + TC @ A(0, -7.6, 0); v = lambda *w: ci + TC @ A(*w)
    def vim(V, N): L = (V - ci) @ TC; a = np.arctan2(L[:, 0], L[:, 2]); y = L[:, 1] * 2.3; k_ = np.sin(a * 13 + np.pi * np.floor(y)) * np.sin(np.pi * (y - np.floor(y))); return hexa(VIM2) + (hexa('#d8ab68') - hexa(VIM2)) * st(-0.5, 0.75, k_)[:, None]
    g.posa('cis', torn([(0, -3.0), (3.4, -3.0), (4.4, -1.4), (4.9, 1.6), (4.2, 1.6), (3.9, 0.2), (0, 0.2)], ci, TC), VIM, w=1.1, res=0.12, pell=vim); corda(g, 'vora', np.array([v(4.75 * np.sin(a), 1.7, 4.75 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 41)]), 0.55, VIM, 1.2, w=0.8); g.posa('ansa', tubm(corba([v(-4.6, 1.6, 0), v(-4.0, 5.6, 0), v(0, 7.7, 0), v(4.0, 5.6, 0), v(4.6, 1.6, 0)], pas=8), 0.55, 9), VIM, w=0.9, pell=taques(VIM, VIM2, 0.8, 0.2, 5))
    for i, (x, zz, h_, q_, co_) in enumerate(((-2.4, 0.6, 2.0, 1.25, '#ffd98a'), (0.4, 1.8, 2.4, 1.5, '#e8f7a8'), (2.8, 0.2, 1.8, 1.1, '#ffb07a'), (0.8, -1.8, 3.2, 1.2, '#e8f7a8'))): p = v(x, 1.0, zz); q = p + TC @ A(x * 0.18, h_, 0); g.posa('pe%d' % i, con(p, q, 0.6 * q_, 0.5 * q_), '#efe4c4', w=0.7, emet=0.4, ombra=0, res=0.08); g.posa('ba%d' % i, torn([(0, -0.3), (1.5 * q_, -0.5), (1.65 * q_, 0.1), (0.9 * q_, 1.2 * q_), (0, 1.45 * q_)], q, TC @ rot((0, 0, 1), -10 * x)), co_, w=0.8, emet=0.75, ombra=0, res=0.08)
    g.glow(v(0, 3.0, 2), 7.0, LL, 0.5); g.fanal(v(0, 4.4, 3.6), LL, 0.6, 8.5); agafa(g, '2', 1, sh, co, m, A(1, 0, 0.15), 0.55, CARN2, VERD, 1.3, (2.6, 2.4, 2.3, 3.0), VERD2, drap(VERD, VERD2, 13))
    # espores al vent
    R = np.random.default_rng(4)
    for i in range(tria(pose, q=6, a=16, f=8)): a = R.uniform(-0.4, np.pi + 0.4); q_ = R.uniform(14, 19); p = A(np.cos(a) * q_, 22 + np.sin(a) * q_ * 0.55, 3) + o; r_ = R.uniform(0.22, 0.5); g.posa('esp%d' % i, esfera(p, r_), '#f2ffd0', w=0.35, emet=1, ombra=0, res=0.06); g.glow(p, r_ * 4, LL, 0.4)
    return g

NOMS = {'boletaire': '', 'boletaire_a': 'a', 'boletaire_f': 'f', 'boletaire_c': 'c', 'boletaire_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
