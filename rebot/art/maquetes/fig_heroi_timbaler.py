# El Timbaler: un ós que va passar tants anys tocant davant dels exèrcits que els exèrcits es van acabar. Ell no: quan pica, encara hi ha qui li contesta des de sota terra.
import sys
from heroi import *
PEL, PEL2, PEL3, MOR, MOR2, NEG, FUS, FUS2, FER, FER2, CUI, CUI2, VER, VER2, OS, OS2, LL, LLB = '#4a3734', '#1a1319', '#83634d', '#9a7857', '#55392f', '#120d12', '#5e2f2c', '#2b161b', '#6a6470', '#2a2731', '#6e4430', '#33201b', '#a8283a', '#430f20', '#e2d4b8', '#94816a', '#ffa42e', '#fff0bd'
FO = ('#e8560e', '#ffb038', '#fff4cc'); fer = lambda s=5: taques(FER, FER2, 1.8, 0.16, s, 0.3); osp = taques(OS, OS2, 1.6, 0.18, 6)

def pel(s=1, clar=0.0, eix=(0.95, 0.22, 0.95)):
    """Pelatge a pinzellades llargues: fosc a sota, més clar on toca la llum."""
    e = A(*eix)
    def f(V, N): r = soroll3(V * e, s) * 0.62 + soroll3(V * e * 2.2, s + 3) * 0.38; C = hexa(PEL) + (hexa(PEL2) - hexa(PEL)) * (st(0.20, -0.45, r) * 0.72)[:, None]; return C + (hexa(PEL3) - C) * (st(0.05, 0.75, r + 0.45 * N[:, 1] - 0.22 + clar) * 0.62)[:, None]
    return f
def flocs(g, nom, L, r=1.3, s=1, w=0.95):
    """Metxes de pèl: (arrel, cap on cau, llargada). Són el que trenca la silueta."""
    for i, (p, d, l) in enumerate(L):
        p, d = A(*p), A(*d); d /= np.linalg.norm(d); P = corba([p - d * 0.8, p + d * l * 0.5 + A(0, 0.12 * l, 0), p + d * l - A(0, 0.10 * l, 0)], pas=5); g.posa('%s%d' % (nom, i), tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.35, 1], [1.0, 0.85, 0.05]) * r, 8), PEL, w=w, pell=pel(s + i))

def testa(g, c, T, cara='', k=1.0):
    """Cap d'ós vell: front pla, galtes de pèl, el morro clar i una orella esquinçada."""
    X = lambda *v: c + T @ (A(*v) * k); R_ = lambda *r: np.array(r) * k; tz = T @ A(0, 0, 1); ob = {'a': 1.9, 'f': 1.1}.get(cara, 0.25)
    s = U(ovoide(X(0, 1.2, -0.8), R_(5.9, 4.9, 5.0), T), *[ovoide(X(3.7 * x, -1.6, 0.6), R_(2.7, 2.9, 3.0), T) for x in (-1, 1)], *[con(X(0.9 * x, 2.3, 3.9), X(4.3 * x, 3.1, 2.0), 1.05 * k, 1.2 * k) for x in (-1, 1)], k=1.0 * k); s = treu(s, *[ovoide(X(2.4 * x, 1.35, 4.9), R_(1.25, 0.85, 1.1), T @ rot((0, 0, 1), 16 * x)) for x in (-1, 1)], k=0.35 * k); g.posa('cap', rugos(s, 0.22 * k, 1.1 * k, 3), PEL, w=1.2, res=0.13, pell=pel(4, 0.02, (0.8, 0.45, 0.45)))
    m = treu(U(ovoide(X(0, -0.7, 4.3), R_(2.35, 1.75, 3.0), T), *[ovoide(X(1.2 * x, -1.8, 5.2), R_(1.6, 1.3, 1.7), T) for x in (-1, 1)], k=0.7 * k), ovoide(X(0, -3.5 - 0.3 * ob, 4.8), R_(2.4, 1.0 + 0.4 * ob, 3.4), T), k=0.2 * k); mp = lambda V, N: (lambda C: C + (hexa('#c9a57a') - C) * (st(0.2, 0.9, N @ T[:, 1]) * 0.35)[:, None])(drap(MOR, MOR2, 8, 0.6, 0.0, 0.5)(V, N)); g.posa('mor', m, MOR, w=1.1, res=0.12, pell=mp)
    g.posa('nas', U(ovoide(X(0, 0.25, 6.7), R_(1.55, 0.95, 0.95), T), ovoide(X(0, -0.55, 6.8), R_(0.7, 0.8, 0.6), T), k=0.4 * k), NEG, w=0.9, brill=0.9, res=0.1); g.raya([toca(m, X(0, y, 0), T @ A(0, 0, -1))[0] for y in np.linspace(-0.9, -2.4, 6)], 0.6, marge=1.3)
    J = T @ rot((1, 0, 0), 9 * ob); Y = lambda *v: X(0, -2.0, 0.5) + J @ (A(v[0], v[1] + 2.0 - 0.5 * ob, v[2] - 0.5) * k); g.posa('bar', U(con(Y(-2.1, -3.2, 1.4), Y(-1.0, -3.7, 6.0), 1.05 * k, 0.95 * k), con(Y(2.1, -3.2, 1.4), Y(1.0, -3.7, 6.0), 1.05 * k, 0.95 * k), con(Y(-1.0, -3.7, 6.0), Y(1.0, -3.7, 6.0), 0.95 * k, 0.95 * k), k=0.6 * k), MOR, w=1.05, res=0.12, pell=mp)
    g.posa('gol', ovoide(X(0, -2.6 - 0.45 * ob, 3.4), R_(2.0, 0.9 + 0.65 * ob, 1.6), T), '#3a0c14', w=0, pla=1, res=0.1)
    if cara: g.posa('lle', ovoide(Y(0, -2.7, 4.6), R_(1.0, 0.42, 2.0), J), '#a8404a', w=0.7, res=0.1)
    for x in (-1, 1):
        g.posa('ua%d' % x, con(X(1.45 * x, -2.2, 6.1), X(1.6 * x, -4.4, 6.2), 0.55 * k, 0.06), OS, w=0.75, res=0.08, pell=osp); g.posa('ub%d' % x, con(Y(1.15 * x, -3.1, 5.9), Y(1.35 * x, -1.1, 6.2), 0.5 * k, 0.06), OS, w=0.75, res=0.08, pell=osp); [g.posa('ud%d%d' % (x, i), con(X(xx * x, -2.3, 6.5), X(xx * x, -3.1, 6.5), 0.26 * k, 0.06), OS, w=0.5, res=0.07) for i, xx in enumerate((0.32, 0.85))]
        # orelles rodones; la dreta, amb una mossegada
        e = X(4.7 * x, 5.0, -0.8); O = ovoide(e, R_(2.1, 2.2, 1.15), T @ rot((0, 0, 1), -24 * x)); O = treu(O, esfera(X(6.5, 6.4, -0.4), 1.25 * k)) if x > 0 else O; g.posa('or%d' % x, O, PEL, w=1.1, res=0.12, pell=pel(9 + x)); g.posa('oi%d' % x, ovoide(X(4.6 * x, 4.85, 0.1), R_(1.2, 1.35, 0.55), T @ rot((0, 0, 1), -24 * x)), '#2a1a1e', w=0.6, res=0.1)
    ulls(g, s.infla(0.05), X, T, 2.35, 1.35, FO[1], LL, (1.25 * k, 0.68 * k), 18 if cara != 'f' else -12, 3.0 * k, {'f': 0.5}.get(cara, 1.0), blanc=FO[2])
    # la cicatriu, i les metxes de les galtes
    f = lambda x, y: toca(s.infla(0.2), X(x, y, 0), -tz)[0]; [g.posa('cic%d' % i, tubm(np.array([f(*v) for v in P]), np.array([0.05, 0.26, 0.24, 0.05]) * k, 6), '#c98a76', w=0.5) for i, P in enumerate((((3.9, 5.2), (3.0, 3.8), (2.5, 2.6), (2.2, 2.0)), ((3.2, -0.2), (3.5, -1.2), (3.6, -2.2), (3.4, -3.0))))]
    flocs(g, 'fg', [(X(5.4 * x, y, z), T @ A(x * a, b, 0.15), l * k) for x in (-1, 1) for y, z, a, b, l in ((1.6, -0.6, 1, -0.35, 2.6), (-0.6, 0.2, 1, -0.75, 3.2), (-2.6, 0.8, 0.8, -1, 3.4), (-4.2, 1.4, 0.45, -1, 3.2))], 1.25 * k, 40); flocs(g, 'ft', [(X(x, 5.3, 1.2 - abs(x) * 0.4), T @ A(x * 0.35, 1, 0.5), 2.0 * k) for x in (-1.6, 0.1, 1.7)], 0.95 * k, 60); return X

def timbal(g, c, T, r, l, cop=0.0, obert=1.0):
    """El tambor de guerra: fusta ennegrida, cèrcols de ferro reblats, tensors d'os i tres esgarrapades que cremen a la pell."""
    q = lambda *v: c + T @ A(*v); caix = lambda V, N: (lambda C, a: np.where((np.abs(((a * 9 / np.pi) % 1) - 0.5) > 0.455)[:, None], hexa('#120a0e'), C))(taques(FUS, FUS2, 2.0, 0.12, 4, 0.3, (0.8, 2.6, 0.8))(V, N), np.arctan2(((V - c) @ T)[:, 0], ((V - c) @ T)[:, 2])); g.posa('caixa', torn([(0, -l / 2), (r - 0.6, -l / 2), (r + 0.5, 0), (r - 0.1, l / 2), (0, l / 2)], c, T), FUS, w=1.2, res=0.15, pell=caix)
    for s, rr in ((-1, r - 0.4), (1, r + 0.1)): g.posa('cer%d' % s, treu(torn([(0, s * l / 2 - 1.0), (rr + 0.7, s * l / 2 - 1.0), (rr + 0.8, s * l / 2), (rr + 0.6, s * l / 2 + 1.0), (0, s * l / 2 + 1.0)], c, T), torn([(0, s * l / 2 - 2), (rr - 0.45, s * l / 2 - 2), (rr - 0.45, s * l / 2 + 2), (0, s * l / 2 + 2)], c, T)), FER, w=1.1, brill=0.12, res=0.13, pell=fer(5 + s))
    for i in range(12):
        a = 2 * np.pi * i / 12; d = A(np.sin(a), 0, np.cos(a)); g.posa('ten%d' % i, con(q(*(d * (r + 1.1) + A(0, l / 2 + 0.9, 0))), q(*(d * (r + 1.2) + A(0, l / 2 - 4.4, 0))), 0.62, 0.12), OS, w=0.75, res=0.1, pell=osp); reblo(g, 'reb%d' % i, q(*(A(np.sin(a + 0.26), 0, np.cos(a + 0.26)) * (r + 0.85) + A(0, l / 2 + 0.1, 0))), T @ A(np.sin(a + 0.26), 0, np.cos(a + 0.26)), FER, 0.42, 0.55)
    pc = q(0, l / 2 + 0.5, 0)
    def pp(V, N): L = (V - c) @ T; d = np.hypot(L[:, 0], L[:, 2]) / r + 0.10 * soroll3(V * 0.5, 4); C = hexa('#e0923c') + (hexa('#8f4a2a') - hexa('#e0923c')) * st(0.15, 0.7, d)[:, None]; C = C + (hexa('#4a2020') - C) * st(0.62, 1.04, d)[:, None]; return C
    g.posa('pell', torn([(0, l / 2 + 0.8 - cop), (r * 0.5, l / 2 + 0.7 - cop * 0.5), (r - 0.6, l / 2 + 0.6), (r - 0.6, l / 2 - 0.4), (0, l / 2 - 1.8)], c, T), '#7a4028', w=0.95, emet=0.0, res=0.13, pell=pp)
    for i, x in enumerate((-0.42, 0.0, 0.42)): L = (0.62, 0.80, 0.66)[i] * r; P = np.array([q(x * r + 0.10 * r * np.sin(t * 2.4) + 0.12 * t * r, l / 2 + 0.95 - cop * 0.7, -t * L) for t in np.linspace(-1, 1, 19)]); a = np.sin(np.linspace(0.10, np.pi - 0.05, 19)); g.posa('esg%d' % i, cinta(P, 1.15 * a + 0.05, np.array([T[:, 1]] * 19), 0.22), FO[2], w=0.85, emet=1, ombra=0, pell=lambda V, N, P=P: hexa(FO[2]) + (hexa(FO[0]) - hexa(FO[2])) * st(0.25, 1.05, np.min(np.linalg.norm(V[:, None] - P[None], axis=2), axis=1))[:, None])
    g.glow(pc + T @ A(0, 1.5, 0), r * 1.15, LL, 0.34); g.fanal(pc + T @ A(0, 3.5, 0), LL, 0.30, 11); return pc

def fes(pose=''):
    g = Figura(gir=-24, cap=8, U=88, y0=60, alt=68); o = cosse(pose, a=(0.6, 0.6, 0.8), f=(-1.8, -0.4, -1.8)); z = tria(pose, q=0, a=-1.6, f=2.4, c=-0.9, d=0.7)
    # potes curtes i amples
    for s, (p, a, t) in zip((-1, 1), peus(pose, 5.4, 4.4)):
        B = rot((0, 1, 0), a) @ rot((1, 0, 0), t); X = lambda *v: p + B @ A(*v); hp = A(3.8 * s, 9.4, -0.8) + o * 0.6; g.posa('cu%d' % s, rugos(U(con(hp, X(0, 2.6, -0.6), 3.9, 3.0), k=0.8), 0.2, 1.2, 3), PEL, w=1.1, res=0.15, pell=pel(5 + s)); g.posa('pe%d' % s, rugos(U(ovoide(X(0, 1.2, 0.8), (3.1, 2.0, 3.3), B), *[ovoide(X(1.35 * x, 0.9, 3.4), (1.15, 1.05, 1.3), B) for x in (-1, 0, 1)], k=0.5), 0.14, 1.2, 5), PEL, w=1.1, res=0.14, pell=pel(8)); [g.posa('un%d%d' % (s, x), con(X(1.35 * x, 0.7, 4.3), X(1.5 * x, 0.2, 6.3), 0.6, 0.06), OS2, w=0.75, res=0.09) for x in (-1, 0, 1)]
    cos_ = U(ovoide(A(0, 17.0, -1.0) + o, (8.6, 6.0, 6.2)), ovoide(A(0, 10.6, -0.8) + o * 0.6, (8.0, 5.0, 6.2)), con(A(0, 20, -0.8) + o, A(0, 24.4, 0.8) + o * 1.1, 5.4, 4.8), k=1.6); g.posa('cos', rugos(cos_, 0.24, 1.3, 2), PEL, w=1.2, res=0.16, pell=pel(3))
    # la capa vermella, feta parracs a còpia de batalles
    ct = U(cos_.infla(0.5), *[con(A(3 * x, 21.0, -1.2) + o, A(8.6 * x, 19.0, -0.8) + o, 3.6, 3.6) for x in (-1, 1)], k=1.2); vc = tria(pose, q=-1.4, a=-7.0, f=7.0, c=-3.0, d=-0.8); Gc = vestit(ct, 23.0 + o[1], 5.0, (6.6, 5.4), (17.0, 12.0), (o[0], o[2] - 0.8), (o[0] - 1.0 + vc * 0.5, o[2] - 3.4), 1.2, 9, nu=80, nv=30, s=9, a0=66, a1=294, vent=(vc, 1.0, -6), passos=210); g.posa('capa', graella(esparraca(fina(Gc, 4), 0.34, 11, 5)), VER, rev='#6a1426', w=1.25, plec=0.38, pell=drap(VER, VER2, 8, 0.42, -0.05, 0.4))
    coll = [(A(np.sin(a) * 6.9, 21.2 - 1.6 * max(0, np.cos(a)), np.cos(a) * 5.4 - 0.4) + o, A(np.sin(a), -1.0, np.cos(a)), 3.4 + 0.8 * (i % 2)) for i, a in enumerate(np.linspace(-2.6, 2.6, 15))]; flocs(g, 'fc', coll, 1.7, 70)
    n0 = A(0, 21.6, 0.2) + o; g.posa('moc', torn([(5.8, -1.5), (7.3, -1.2), (7.7, 0.2), (7.0, 1.6), (5.6, 1.4)], n0, rot((1, 0, 0), 14) @ rot((0, 0, 1), -5)), VER, w=1.1, res=0.14, pell=drap(VER, VER2, 12, 0.5, -0.05, 0.35)); [cinta_vent(g, 'mv%d' % i, [n0 + A(-6.2, -0.4, 4.0), n0 + A(-9.0 + z, -3.4 - 1.2 * i, 5.4), n0 + A(-10.4 + 2 * z, -7.6 - 2 * i, 4.6), n0 + A(-12.6 + 3 * z, -10.4 - 2.4 * i, 3.4)], 1.5, VER, '#6a1426', s=3 + i) for i in (0, 1)]
    # corretges de cuiro amb reblons: aguanten el tambor
    for s in (-1, 1):
        P = [toca(cos_.infla(0.45), A(x * s, y, 0) + o * 0.9, (0, 0, -1)) for x, y in ((6.4, 21.0), (5.6, 18.4), (4.8, 15.6), (4.0, 13.0))]; C = corba([p for p, n in P], pas=7); Nn = np.array([P[min(3, int(round(i / 7)))][1] for i in range(len(C))]); g.posa('cor%d' % s, cinta(C, 1.35, Nn, 0.5), CUI, w=1.0, pell=drap(CUI, CUI2, 5 + s)); [reblo(g, 'cr%d%d' % (s, i), C[i] + Nn[i] * 0.4, Nn[i], '#d9a045', 0.5, 0.6) for i in (2, 7, 12)]
    TT = rot((0, 0, 1), tria(pose, q=-7, a=-3, f=-15, c=-10, d=-4)) @ rot((1, 0, 0), 58); ct_ = A(0.6, 9.6, 8.4) + o * 0.7; pc = timbal(g, ct_, TT, 7.9, 7.6, 0.6 if pose == 'a' else 0.0)
    if pose == 'a':
        for i, r_ in enumerate((10.2, 12.9)):
            for a0, a1 in ((196, 250), (292, 344), (16, 62), (116, 162)): P = np.array([pc + TT @ A(np.cos(t) * r_, 1.4 + i * 1.6, -np.sin(t) * r_) for t in np.radians(np.linspace(a0 + 14 * i, a1 + 8 * i, 12))]); g.posa('ona%d%d' % (i, a0), tubm(P, (0.75 - 0.16 * i) * np.sin(np.linspace(0.15, np.pi - 0.15, 12)), 7), FO[1 + (i == 0)], w=0.75, emet=1, ombra=0)
    # els braços, i dos fèmurs de maces
    def massa(nom, m, d, L): d = d / np.linalg.norm(d); a, b = m - d * 3.4, m + d * L; X = base(d, (0.3, 0.2, 0.93))[:, 0]; g.posa(nom, U(con(a, b, 0.95, 1.05), *[esfera(b + d * 0.5 + X * 1.15 * s, 1.55) for s in (-1, 1)], *[esfera(a - d * 0.2 + X * 0.7 * s, 1.0) for s in (-1, 1)], k=0.6), OS, w=1.05, res=0.11, pell=osp); [g.posa(nom + 'v%d' % i, torn([(0.9, -0.42), (1.42, -0.38), (1.42, 0.38), (0.9, 0.42)], b - d * (2.2 + 0.85 * i), base(d + X * 0.18 * (-1) ** i)), VER, w=0.7, res=0.09, pell=drap(VER, VER2, 3 + i)) for i in range(3)]; return b + d
    def brac(n, s, sh, co, m, d):
        wr = puny(g, 'm' + n, m, d, m - co, PEL, 0.95, 1.75, dits=3, ma=-s, w=1.0); u = (wr - co) / np.linalg.norm(wr - co); g.posa('br' + n, rugos(U(ovoide(sh, (4.4, 4.2, 4.2)), con(sh, co, 3.6, 2.9), con(co, wr, 3.2, 2.5), k=1.0), 0.22, 1.2, 6), PEL, w=1.15, res=0.15, pell=pel(20 + s, 0.05)); g.posa('ca' + n, torn([(2.4, -1.7), (3.25, -1.6), (3.35, 0), (3.1, 1.6), (2.2, 1.7)], wr - u * 1.6, base(u)), CUI, w=1.0, res=0.13, pell=drap(CUI, CUI2, 7)); [reblo(g, 'cb%s%d' % (n, i), wr - u * 1.6 + base(u) @ A(np.sin(a) * 3.4, 0, np.cos(a) * 3.4), base(u) @ A(np.sin(a), 0, np.cos(a)), '#d9a045', 0.55, 0.6) for i, a in enumerate((-1.0, -0.2, 0.6, 1.4, 2.2))]
        flocs(g, 'fb' + n, [(co + A(1.6 * s, y, 0.2), A(0.8 * s, -1, -0.2), 3.0) for y in (1.8, -0.2)] + [(sh + A(2.4 * s, y, zz), A(0.75 * s, -1, 0.1), 3.0) for y, zz in ((1.6, 1.0), (-0.6, 1.4), (0.4, -1.4))], 1.35, 90 + 7 * s)
    sh = A(8.2, 19.4, -0.2) + o; co, m, d = gest(pose, q=((14.0, 15.6, 2.0), (16.4, 20.6, 7.0), (0.10, 1, 0.05)), a=((14.4, 17.0, 3.4), (13.4, 17.0, 11.4), (-0.92, -0.30, 0.30)), f=((14.0, 17.0, 0.6), (17.4, 22.6, 4.4), (0.45, 1, 0.0)), c=((13.8, 15.4, 1.2), (16.0, 20.0, 6.2), (0.16, 1, 0.05)), d=((14.2, 15.8, 2.8), (16.6, 21.2, 7.8), (0.04, 1, 0.05))); co, m = co + o, m + o; t = massa('fa', m, d, tria(pose, q=9.6, a=7.0)); brac('1', 1, sh, co, m, d); g.glow(t, 3.2, LL, 0.22)
    sh = A(-8.2, 19.4, -0.2) + o; co, m, d = gest(pose, q=((-13.8, 14.8, 1.6), (-14.0, 13.6, 9.6), (0.80, 0.10, 0.52)), a=((-14.6, 23.0, 0.0), (-16.8, 29.8, 3.4), (-0.30, 1, 0.12)), f=((-14.2, 16.6, 1.6), (-16.8, 21.6, 5.6), (-0.55, 0.95, 0)), c=((-13.6, 14.6, 2.4), (-13.6, 13.0, 10.4), (0.80, 0.16, 0.52)), d=((-14.0, 15.0, 0.8), (-14.4, 14.2, 8.8), (0.80, 0.04, 0.52))); co, m = co + o, m + o; massa('fb_', m, d, tria(pose, q=6.4, a=9.6, f=9.6)); brac('2', -1, sh, co, m, d)
    cc = A(0, 29.4, 3.2) + o * 1.25; T = rot((0, 1, 0), tria(pose, q=-6, a=-10, f=-8, c=-8, d=-4)) @ rot((0, 0, 1), tria(pose, q=-4, a=-8, f=12, c=-7, d=-1)) @ rot((1, 0, 0), tria(pose, q=9, a=-6, f=-10, c=11, d=9)); testa(g, cc, T, pose, 1.04)
    return g

NOMS = {'timbaler': '', 'timbaler_a': 'a', 'timbaler_f': 'f', 'timbaler_c': 'c', 'timbaler_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
