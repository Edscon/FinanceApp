# Els tranquils: a cada mapa n'hi viu un. No fan res si no els toques; per això cada un té dues figures: la de cada dia, amb el que fa quan ningú no el
# molesta, i la d'enfadat (_a).
#   El Boc de les tombes es menja els rams que la gent hi deixa. Fa tants anys que hi pastura que li han anat encenent els ciris a les banyes.
from peces import *
from mira import Figura, hexa, st

PEL, PEL2, PEL3, PEULLA, BAN, BAN2, CERA, CERA2 = '#6a5f63', '#453c44', '#97898a', '#2b2529', '#c9b48c', '#8a7452', '#efe4c4', '#c9b58a'
BLAU, FRED = ('#2f8fe0', '#7fe0ff', '#f2ffff'), '#5ad8ff'


def pelatge(c1, c2, c3, k=1.0, s=4):
    """Pèl pintat a cops de pinzell llargs: el to, l'ombra i algun ble clar."""
    def f(V, N):
        t = st(-0.05, 0.4, soroll3(V * A(0.9, 0.32, 0.9) * k, s))[:, None]; b = (st(0.35, 0.75, soroll3(V * A(1.6, 0.4, 1.6) * k, s + 3)) * 0.65)[:, None]
        return (hexa(c1) * (1 - t) + hexa(c2) * t) * (1 - b) + hexa(c3) * b
    return f


def flocs(g, n, cos, L, col, pell, l=5.0, r=1.15, cau=(0, -1, 0), s=1, w=0.65):
    """Blens de pèl que pengen. L: (origen, direcció) des d'on es busca la pell; cada un surt d'on toca i cau."""
    R = np.random.default_rng(s); c = A(*cau)
    for i, (o, d) in enumerate(L):
        p, m = toca(cos, A(*o), A(*d))
        if p is None: continue
        q = l * R.uniform(0.75, 1.2); a = A(R.uniform(-0.5, 0.5), 0, R.uniform(-0.5, 0.5)); P = corba([p - m * 0.7, p + m * 0.75 + c * q * 0.4, p + m * 0.7 + c * q * 0.8 + a * 0.6, p + m * 0.25 + c * q * 1.15 + a * 1.2], pas=6)
        g.posa('%s%d' % (n, i), tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.35, 0.75, 1], [r * 0.8, r, r * 0.62, 0.05]), 9), col, w=w, pell=pell)


def pota(g, n, H, K, P, r, col, pell, peu=PEULLA, k=1.0, gira=0.0):
    H, K, P = A(*H), A(*K), A(*P); g.posa(n, rugos(tub([H, K, P + A(0, 1.7 * k, 0)], r, k=0.8), 0.12, 1.2, 5), col, w=1.0, res=0.17, pell=pell)
    B = rot((0, 1, 0), gira); q = lambda x, y, z: P + B @ (A(x, y, z) * k)
    for s in (-1, 1): g.posa('%sp%d' % (n, s), comu(U(ovoide(q(0.62 * s, 0.8, 0.5), (0.95 * k, 1.35 * k, 1.75 * k), B), k=0.1), pla(q(0, 0.05, 0), A(0, -1, 0)), 0.08), peu, w=0.8, res=0.12, brill=0.35)


def ciri(g, n, p, h, r, viu, s=1, blau=False):
    """Un ciri enganxat amb la seva pròpia cera, que ha regalimat."""
    R = np.random.default_rng(s); p = A(*p); q = p + A(0, h, 0)
    c = U(con(p - A(0, 0.8, 0), q, r * 1.08, r * 0.92), ovoide(p + A(0, -0.2, 0), (r * 1.7, r * 0.8, r * 1.7)), *[con(q + A(np.sin(a) * r * 0.8, -0.2, np.cos(a) * r * 0.8), q + A(np.sin(a) * r * 1.1, -h * R.uniform(0.4, 0.95), np.cos(a) * r * 1.1), r * 0.26, r * 0.4) for a in R.uniform(-1.6, 1.6, 3)], k=0.22)
    g.posa(n, c, CERA, w=0.8, res=0.1, pell=taques(CERA, CERA2, 1.2, 0.25, s), brill=0.2); g.raya([q, q + A(0.05, 0.7, 0)], 0.3)
    k = viu; flama3(g, n + 'f', q + A(0, 0.35, 0), 2.6 * k, BLAU if blau else ('#ff8a2a', '#ffcf5a', '#fff6d6'), k=0.8 * k); f = q + A(0, 1.7 * k, 0.4); g.glow(f, 4.6 * k, FRED if blau else '#ffb04a', 0.42); return f


def flor(g, n, p, d, r, col, col2, m=6):
    B = base(A(*d) / np.linalg.norm(d), (0.2, 0.1, 1)); p = A(*p)
    for i in range(m): a = 2 * np.pi * i / m; e = B @ A(np.sin(a), 0.35, np.cos(a)); g.posa('%s%d' % (n, i), ovoide(p + e * r * 0.75, (r * 0.52, r * 0.2, r * 0.8), base(np.cross(e, B @ A(np.cos(a), 0, -np.sin(a))), e)), col, w=0.55, res=0.08)
    g.posa(n + 'c', esfera(p + B @ A(0, r * 0.35, 0), r * 0.4), col2, w=0.5, res=0.08)


def boc(v=0):
    brau = v == 1; g = Figura(gir=-46, cap=9, U=54, alt=58, y0=52); F = pelatge(PEL, PEL2, PEL3); R = np.random.default_rng(4)
    # --- potes. Enfadat, una de davant grata a terra
    pota(g, 'pd1', (3.6, 12.5, -8.6), (4.2, 7.0, -10.6), (4.3, 0, -8.6), [3.3, 1.8, 1.25], PEL, F); pota(g, 'pd-1', (-3.6, 12.5, -8.6), (-4.2, 7.0, -10.0), (-4.3, 0, -7.4), [3.3, 1.8, 1.25], PEL, F)
    pota(g, 'pf-1', (-3.6, 12.6, 6.2), (-3.9, 6.8, 6.8), (-4.0, 0, 6.6), [2.9, 1.65, 1.2], PEL, F)
    if brau: pota(g, 'pf1', (3.6, 12.6, 6.2), (4.4, 9.2, 12.0), (4.4, 3.6, 10.6), [2.9, 1.7, 1.2], PEL, F)
    else: pota(g, 'pf1', (3.6, 12.6, 6.2), (3.9, 6.8, 7.0), (4.0, 0, 7.6), [2.9, 1.65, 1.2], PEL, F)
    # --- el cos i el serrell que gairebé li toca a terra
    cos = U(ovoide((0, 14.6, -7.4), (6.2, 6.4, 6.6)), ovoide((0, 14.2, 0), (6.4, 6.0, 7.6)), ovoide((0, 15.4, 5.6), (5.9, 6.5, 5.6)), k=2.6); coll = con((0, 17.4, 7.2), (0, 20.6, 11.4) if not brau else (0, 17.6, 12.6), 4.6, 3.5); tot = U(cos, coll, k=2.0)
    g.posa('cos', rugos(tot, 0.16, 1.5, 4), PEL, w=1.2, res=0.2, pell=F)
    L = []
    for s in (-1, 1):
        for y, n in ((10.4, 11), (14.2, 8)):
            for i in range(n): z = -12.0 + 19.5 * (i + R.uniform(0.2, 0.8)) / n; L.append(((s * 14, y + R.uniform(-0.7, 0.7), z), (-s, 0, 0)))
    flocs(g, 'se', tot, L, PEL, F, 6.6, 1.0, s=3, w=0.55); flocs(g, 'pit', tot, [((x, y, 26), (0, 0, -1)) for x, y in ((-2.6, 13.4), (0, 12.6), (2.6, 13.4), (-1.4, 16.0), (1.5, 16.0))], PEL, F, 6.6, 1.0, s=8, w=0.55)
    P = corba([(0, 18.4, -12.8), (0.4, 20.8, -15.0), (0.8, 21.2, -17.6)], pas=6); g.posa('cua', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.5, 1], [1.5, 1.7, 0.1]), 10), PEL2, w=0.85, pell=F)
    # molsa i fulles a l'esquena: de tant dormir entre làpides
    for i, (x, z, r) in enumerate(((-1.6, -7.0, 2.6), (1.8, -3.4, 2.2), (-0.6, 0.6, 1.8), (2.2, -9.2, 1.7))): p, n = toca(tot, (x, 40, z), (0, -1, 0)); g.posa('mo%d' % i, rugos(ovoide(p + n * 0.1, (r, 0.75, r * 0.9), base(n, (0, 0, 1))), 0.3, 0.8, 5 + i), '#5f7d3a', w=0.8, res=0.13, pell=taques('#6f8f42', '#3d5a2c', 1.2, 0.2, i))
    # --- la corona de flors d'un enterrament, de collar
    c0, d = (A(0, 18.6, 8.8), A(0, 0.62, 0.9)) if not brau else (A(0, 16.8, 9.6), A(0, 0.1, 1)); d = d / np.linalg.norm(d); B = base(d, (0, 1, -0.4)); O = lambda a, r: c0 + B @ A(np.sin(a) * r, 0, np.cos(a) * r)
    g.posa('cor', anella(c0, 5.3, 1.05, d), '#3f5a34', w=0.9, res=0.14, pell=taques('#4a6a3a', '#27391f', 1.0, 0.2, 3))
    for i in range(15):
        a = 2 * np.pi * i / 15 + 0.1; e = O(a, 1) - c0; p = O(a, 5.4); f = e * 0.75 + d * 0.75
        if i % 3 == 0: flor(g, 'fc%d' % i, p + f * 0.8, f, 1.5, ('#e6dcd2', '#b86a8c', '#d8c0dc')[i // 3 % 3], '#d8a83c')
        else: fulla(g, 'fu%d' % i, [p, p + f * 1.3 + e * 0.6, p + f * 1.6 + e * 2.2 + A(0, -0.4, 0)], 0.95, '#58803f' if i % 2 else '#486a36', np.cross(e, d), w=0.5)
    # --- el cap
    c, T = (A(0, 23.2, 14.2), rot((0, 1, 0), -8) @ rot((1, 0, 0), 30) @ rot((0, 0, 1), 4)) if not brau else (A(0.2, 17.6, 16.6), rot((0, 1, 0), -10) @ rot((1, 0, 0), 58)); q = lambda *w: c + T @ A(*w)
    cap = U(ovoide(c, (3.9, 3.8, 4.2), T), con(q(0, -0.6, 2.4), q(0, -1.5, 7.6), 2.9, 1.95), ovoide(q(0, -1.5, 8.2), (2.15, 1.8, 1.5), T), k=1.1); cap = U(cap, *[con(q(1.1 * s, 1.3, 3.0), q(3.1 * s, 1.5, 1.9), 0.95, 0.85) for s in (-1, 1)], k=0.5)
    FC = pelatge('#7a6d70', PEL2, '#b3a5a2', 1.2, 9); mus = lambda V, N: (lambda t, C: C * (1 - t) + hexa('#c9b9b0') * t)(st(6.0, 7.6, ((V - c) @ T)[:, 2] + 0.5 * soroll3(V, 3))[:, None], FC(V, N))
    g.posa('cap', rugos(cap, 0.09, 1.0, 3), PEL, w=1.1, res=0.13, pell=mus)
    for s in (-1, 1):
        g.posa('nas%d' % s, ovoide(q(0.95 * s, -1.0, 9.35), (0.55, 0.34, 0.3), T @ rot((0, 0, 1), 34 * s)), '#2c2023', w=0, res=0.08)
        e, n = toca(cap, q(2.5 * s, 0.9, 2.6), T @ A(-0.9 * s, -0.05, -0.35)); Be = base(T @ A(0, 1, 0), n + T @ A(0, 0, 0.25)); u = lambda *w: e + Be @ A(*w)
        g.posa('ull%d' % s, ovoide(u(0, 0, 0.05), (1.3, 1.02, 0.6), Be), '#e2a13c' if not brau else '#8feaff', w=0.75, res=0.08, emet=0.15 if not brau else 1, brill=0.5)
        g.posa('ni%d' % s, caixa(u(0, -0.1, 0.55), (0.72, 0.2, 0.12), 0.1, Be), '#1a1216', w=0, res=0.06)   # la nineta de boc, ajaguda
        if not brau: g.posa('par%d' % s, comu(ovoide(u(0, 0.12, 0.08), (1.42, 1.12, 0.78), Be), pla(u(0, 0.14, 0), Be @ A(0, -1, 0.0))), PEL2, w=0.75, res=0.09, pell=FC)
        else: g.glow(e + n * 0.6, 2.6, FRED, 0.55); g.posa('ce%d' % s, tubm(corba([u(-1.7, 1.2, 0.2), u(0, 0.85, 0.9), u(1.7, 0.2 if s > 0 else 1.5, 0.5)] if s > 0 else [u(1.7, 1.2, 0.2), u(0, 0.85, 0.9), u(-1.7, 0.2, 0.5)], pas=6), 0.55, 8), PEL2, w=0.75)
        # orelles, caigudes
        o = q(3.4 * s, 1.0, -0.6); P = [o, o + T @ A(2.4 * s, 0.3 - (0 if not brau else -0.8), -0.4), o + T @ A(5.0 * s, -1.6 if not brau else 0.8, -1.0)]; fulla(g, 'or%d' % s, P, 1.7, '#75686b', T @ A(0, 0.35, 1), rev='#a5807e', w=0.85)
        # banyes: dos arcs grossos cap enrere, amb anells
        H = corba([q(1.5 * s, 2.6, -0.4), q(2.3 * s, 7.2, -0.6), q(3.9 * s, 10.8, -4.2), q(6.2 * s, 10.6, -9.4), q(8.2 * s, 6.8, -12.4), q(9.2 * s, 2.8, -11.6)], pas=9); r = np.interp(np.linspace(0, 1, len(H)), [0, 0.3, 0.75, 1], [1.95, 1.75, 1.05, 0.12])
        g.posa('ba%d' % s, tubm(H, r, 14), BAN, w=1.05, brill=0.25, pell=lambda V, N, s=s: (lambda t: hexa(BAN) * (1 - t) + hexa(BAN2) * t)(st(-0.1, 0.35, soroll3(V * 0.8, 4 + s))[:, None])); anells(g, H, r, pas=3, w=0.34)
        # els ciris, drets, siguin com siguin les banyes
        for i, (k, h) in enumerate(((0.24, 2.6), (0.42, 3.6), (0.6, 2.2)) if not brau else ((0.22, 2.4), (0.4, 3.2), (0.58, 2.0))):
            j = int(k * (len(H) - 1)); f = ciri(g, 'ci%d%d' % (s, i), H[j] + A(0, r[j] * 0.82, 0), h, 0.85, 1.0 if not brau else 1.75, 5 + i + 3 * s, brau)
            if i == 1: g.fanal(f + A(0, 0.4, 0.6), FRED if brau else '#ffb04a', 0.75 if not brau else 1.0, 8.0)
    # barba
    g_ = [((x, -1.6 - 0.1 * abs(x), z), l) for x, z, l in ((-0.9, 6.0, 5.4), (0.1, 6.8, 7.0), (1.0, 6.0, 5.6), (-0.4, 5.0, 6.0), (0.7, 5.0, 6.4))]
    for i, (o, l) in enumerate(g_): p = q(o[0], o[1] - 0.9, o[2]); P = corba([p, p + A(0.2 * o[0], -l * 0.45, 0.3 if not brau else -0.6), p + A(0.5 * o[0], -l, 0.9 if not brau else -1.8)], pas=7); g.posa('barb%d' % i, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.35, 1], [0.8, 0.95, 0.05]), 9), '#b3a5a2', w=0.65, pell=pelatge('#b3a5a2', '#7d7074', '#d9cdc6', 1.3, 3 + i))
    # la boca: amb un ram a mig mastegar, o tancada i esbufegant
    g.raya([q(2.0 * s_, -2.4 + 0.25 * abs(s_), 7.4 + 1.6 * (1 - s_ * s_)) for s_ in np.linspace(-1, 1, 13)], 0.42, marge=0.9)
    if not brau:
        b = q(0.9, -2.3, 8.7); d_ = T @ A(0.75, -0.35, 0.35); d_ /= np.linalg.norm(d_)
        for i, (a, l) in enumerate(((-24, 4.4), (-4, 5.6), (14, 4.8), (32, 3.8))):
            e = rot((0, 0, 1), a) @ d_; p1 = b + e * l; g.posa('tj%d' % i, tubm(corba([b - e * 1.2, b + e * l * 0.5 + A(0, 0.3, 0), p1], pas=5), 0.24, 7), '#5d7a3c', w=0.5); flor(g, 'ram%d' % i, p1, e + A(0, 0.2, 0.6), 1.35, ('#e9dfd6', '#c05a6a', '#e9dfd6', '#a97cc8')[i], '#e0b040')
    else:
        for s in (-1, 1): g.glow(q(1.6 * s, -1.6, 10.4), 2.2, '#cfeeff', 0.35)
    return g


#   La Tortuga de molsa fa tant que no es belluga que a la closca li ha crescut un illot, amb el seu arbre i tot. Hi viu gent més petita, i hi tenen llum.
def tortuga(v=0):
    brau = v == 1; g = Figura(gir=-44, cap=13, U=58, alt=54, y0=47); R = np.random.default_rng(6); PE, PE2, PE3, CL, CL2, CL3 = '#7c8a4c', '#4b5a34', '#b3b878', '#6a5236', '#3f3123', '#a58a56'
    pe = taques(PE, PE2, 1.6, 0.16, 4, 0.2); dy = 2.4 if brau else 0.0
    # --- la closca: una volta de plaques amb la vora aixecada
    O = A(0, 7.2 + dy, -2.0); To = rot((1, 0, 0), -4 if not brau else -11); q = lambda *w: O + To @ A(*w)
    vol = comu(ovoide(q(0, 0, 0), (12.2, 11.4, 14.4), To), pla(q(0, -0.4, 0), To @ A(0, -1, 0)), 0.5); H = []
    for k, (rf, n, a0) in enumerate(((0.0, 1, 0), (0.52, 6, 0), (0.9, 12, 15))):
        for i in range(n): a = 2 * np.pi * i / n + np.radians(a0); H.append(A(np.sin(a) * 11.4 * rf, 0, np.cos(a) * 13.4 * rf))
    HA = np.array(H)
    def pcl(V, N):
        L = (V - O) @ To; d = np.sort(np.sqrt((((L[:, None, [0, 2]] / A(1.0, 1.15)) - HA[None][:, :, [0, 2]] / A(1.0, 1.15)) ** 2).sum(2)), axis=1); e = d[:, 1] - d[:, 0]; c = hexa(CL) * (0.86 + 0.3 * st(1.0, 5.0, d[:, 0] * 1.0))[:, None]; c += (hexa(CL3) - c) * (st(1.0, 1.7, e) * st(3.4, 2.2, e) * 0.75)[:, None]
        c += (hexa(CL2) - c) * (st(0.9, 0.25, e))[:, None]; m = soroll3(V * 0.3, 7) + 0.12 * L[:, 1] - 0.62; c += (hexa('#5c7a36') - c) * (st(0.0, 0.12, m) * 0.9)[:, None]; return c
    def rel(P):
        L = (P.reshape(-1, 3) - O) @ To; d = np.sort(np.sqrt((((L[:, None, [0, 2]] - HA[None][:, :, [0, 2]]) / A(1.0, 1.15)) ** 2).sum(2)), axis=1); return (0.55 * st(0.0, 1.2, d[:, 1] - d[:, 0])).reshape(P.shape[:-1])
    from maq import S, f4
    clo = S(lambda P: vol(P) - rel(P).astype(f4) + 0.3, vol.lo - 0.6, vol.hi + 0.6); g.posa('clo', clo, CL, w=1.25, res=0.2, brill=0.15, pell=pcl)
    for i in range(20):
        a = 2 * np.pi * (i + 0.5) / 20; e = To @ A(np.sin(a), 0, np.cos(a)); p = q(np.sin(a) * 12.0, -0.2, np.cos(a) * 14.2); g.posa('vo%d' % i, rugos(caixa(p, (2.15, 0.85, 1.75), 0.5, base(To @ A(0, 1, 0) + e * 0.35, e)), 0.1, 1.0, i), CL3 if i % 3 else CL, w=0.85, res=0.14, pell=taques('#8d7347', CL2, 1.6, 0.2, i))
    g.posa('pan', comu(ovoide(q(0, -0.6, 0), (10.6, 3.4, 12.6), To), pla(q(0, -0.6, 0), To @ A(0, 1, 0)), 0.3), '#c0ab72', w=0.9, res=0.2, pell=taques('#b7a26a', '#7d6b43', 2.0, 0.1, 3))
    # --- potes d'elefant, amb ungles
    for n, x, z, a, l in (('fd', 9.4, 9.6, 34, 1), ('fe', -9.4, 9.0, -34, 1), ('dd', 9.0, -11.6, 128, 0.85), ('de', -9.0, -11.6, -128, 0.85)):
        Q = rot((0, 1, 0), a); up = 2.6 if brau and n == 'fd' else 0.0; p = A(x, up, z); f = Q @ A(0, 0, 1)
        g.posa('po' + n, rugos(comu(U(con(A(x * 0.66, 6.4 + dy, z * 0.7), p + A(0, 2.4, 0) + f * 0.6, 4.0 * l, 3.0 * l), ovoide(p + A(0, 1.5, 0) + f * 1.0, (3.2 * l, 1.9, 3.4 * l), Q), k=1.2), pla(p + A(0, 0.06, 0), A(0, -1, 0)), 0.2), 0.16, 1.1, 5), PE, w=1.05, res=0.17, pell=pe)
        for i in range(4): b = Q @ rot((0, 1, 0), -36 + 24 * i) @ A(0, 0, 1); g.posa('un%s%d' % (n, i), ovoide(p + A(0, 0.75, 0) + f * 1.0 + b * 3.1 * l, (0.7, 0.75, 0.75), Q), '#d9c99a', w=0.55, res=0.09, brill=0.2)
    P = corba([q(0, -1.0, -13.4), q(0.6, -2.4, -16.6), q(1.8, -4.2 - 0.6 * brau, -18.2)], pas=6); g.posa('cua', tubm(P, np.linspace(1.5, 0.1, len(P)), 10), PE, w=0.8, pell=pe)
    # --- coll arrugat i cap de vella, amb bec
    top = A(0.4, 11.4, 21.0) if not brau else A(0.2, 16.6, 21.4); K = corba([q(0, 1.6, 10.8), q(0, 2.4 + 0.6 * brau, 14.4), top - A(0, 0.6, 2.6)], pas=9); g.posa('coll', rugos(tub([K[0], K[len(K) // 2], K[-1]], [4.0, 3.3, 3.0], k=1.2), 0.2, 0.9, 8), PE, w=1.05, res=0.16, pell=pe)
    for i in range(3, len(K) - 2, 3): d = K[i + 1] - K[i]; B = base(d / np.linalg.norm(d), (0, 1, 0.2)); g.raya([K[i] + B @ A(np.sin(a), 0.0, np.cos(a)) * np.interp(i / len(K), [0, 0.5, 1], [4.05, 3.4, 3.1]) for a in np.linspace(-2.2, 2.2, 17)], 0.3, marge=1.1)
    T = rot((0, 1, 0), -8) @ rot((1, 0, 0), 12 if not brau else -6); h = lambda *w: top + T @ A(*w); cap = U(ovoide(h(0, 0.4, 0), (3.9, 3.5, 4.3), T), con(h(0, -0.1, 2.4), h(0, -0.3, 5.0), 2.9, 1.9), k=1.2); g.posa('cap', rugos(cap, 0.12, 0.9, 6), PE, w=1.1, res=0.13, pell=taques('#8c9a58', PE2, 1.4, 0.14, 7, 0.2))
    obre = 40 if brau else 0; g.posa('bec', treu(U(con(h(0, 0.3, 4.2), h(0, 0.0, 6.6), 2.2, 1.25), con(h(0, 0.1, 6.4), h(0, -1.5, 7.3), 1.0, 0.35), k=0.6), pla(h(0, -1.0, 0), T @ A(0, 1, 0.12))), '#c8ad6c', w=0.9, res=0.11, brill=0.25, pell=taques('#c8ad6c', '#8a6f42', 1.2, 0.15, 4))
    Tm = T @ rot((1, 0, 0), obre); m0 = h(0, -1.5, 1.4); M_ = lambda *w: m0 + Tm @ A(*w); g.posa('man', U(con(M_(0, -0.3, 0.4), M_(0, -0.1, 4.8), 2.2, 1.2), k=0.3), '#a99a5c', w=0.95, res=0.12, pell=taques('#a99a5c', PE2, 1.3, 0.2, 5))
    if brau: g.posa('gol', ovoide(h(0, -1.6, 3.4), (1.9, 1.3, 2.4), T), '#4a1c22', w=0, pla=1, res=0.12); g.posa('lle', ovoide(M_(0, 0.9, 3.4), (0.95, 0.4, 1.8), Tm), '#c0666a', w=0.5, res=0.1); g.posa('gol2', ovoide(h(0, -1.9, 4.2), (1.4, 0.9, 1.6), T), '#d8ff8a', w=0, emet=1, res=0.1); g.glow(h(0, -1.8, 7.0), 6.0, '#b9ff6a', 0.5); g.fanal(h(0, -1.4, 5.8), '#b9ff6a', 1.0, 7.0)
    else: g.raya([h(2.5 * s_, -1.25 + 0.35 * abs(s_), 4.4 + 2.2 * (1 - s_ * s_) ** 0.6) for s_ in np.linspace(-1, 1, 13)], 0.4, marge=0.9)
    for s in (-1, 1):
        e, n = toca(cap, h(2.7 * s, 1.5, 2.0), T @ A(-0.9 * s, -0.2, -0.45)); Be = base(T @ A(0, 1, 0), n + T @ A(0, 0, 0.35)); u = lambda *w: e + Be @ A(*w); g.posa('ull%d' % s, ovoide(u(0, 0, 0), (1.15, 1.05, 0.6), Be), '#e8b84a' if not brau else '#d8ff7a', w=0.75, res=0.08, emet=0.15 if not brau else 1, brill=0.6); g.posa('ni%d' % s, ovoide(u(0.1 * s, -0.15, 0.55), (0.3, 0.52, 0.14), Be), '#1a1512', w=0, res=0.05)
        if not brau: g.posa('pa%d' % s, comu(ovoide(u(0, 0.1, 0.05), (1.4, 1.25, 0.8), Be), pla(u(0, 0.1, 0), Be @ A(0, -1, 0))), PE2, w=0.8, res=0.09)
        else: g.glow(e + n * 0.5, 3.2, '#c8ff6a', 0.65); g.posa('ce%d' % s, tubm(corba([u(-1.6 * s, -0.1, 0.5), u(0, 0.9, 0.85), u(1.6 * s, 1.5, 0.1)], pas=6), 0.6, 9), PE2, w=0.75)
        g.posa('na%d' % s, ovoide(h(0.55 * s, 0.55, 6.5), (0.28, 0.24, 0.24), T), '#2c2418', w=0, res=0.06)
    for i, (x, l) in enumerate(((-0.9, 4.2), (0.2, 5.4), (1.1, 3.8))): p = M_(x, -1.0, 3.6 - abs(x)); P = corba([p, p + A(0.2 * x, -l * 0.5, 0.2), p + A(0.5 * x, -l, 0.5)], pas=6); g.posa('bm%d' % i, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.4, 1], [0.62, 0.72, 0.05]), 8), '#6f8f3e', w=0.6, pell=taques('#7d9c48', '#48662e', 0.9, 0.2, i))
    # --- l'illot: molsa, un arbre tort, bolets i un fanalet
    dalt = lambda x, z: toca(vol, q(x, 40, z), To @ A(0, -1, 0))
    for i, (x, z, r) in enumerate(((0, -1.0, 6.4), (-5.6, 3.6, 3.4), (5.0, 5.0, 3.2), (3.6, -7.6, 3.8), (-5.0, -7.0, 3.6), (-0.6, 7.6, 3.0))):
        p, n = dalt(x, z); g.posa('mo%d' % i, rugos(ovoide(p - n * 0.1, (r, 1.25, r * 0.95), base(n, (0, 0, 1))), 0.5, 1.0, 11 + i), '#6b8c3c', w=0.95, res=0.17, pell=taques('#7c9d46', '#456430', 1.5, 0.12, i, 0.2))
        for j in range(5): a = R.uniform(0, 6.28); e = p + base(n, (0, 0, 1)) @ A(np.sin(a) * r * 0.7, 0.9, np.cos(a) * r * 0.7); d = n + A(np.sin(a) * 0.6, 0, np.cos(a) * 0.6); g.posa('he%d%d' % (i, j), con(e, e + d * R.uniform(1.3, 2.3), 0.26, 0.04), '#93b055', w=0.4, res=0.08)
    p, n = dalt(-1.6, -3.6); P = corba([p - n, p + A(-0.6, 4.4, 0.6), p + A(1.4, 8.4, 0.2), p + A(0.2, 12.4, -0.6), p + A(2.0, 16.0, -0.4)], pas=9); g.posa('tro', rugos(tub([P[k] for k in range(0, len(P), 4)], list(np.interp(np.linspace(0, 1, len(range(0, len(P), 4))), [0, 0.12, 0.6, 1], [2.3, 1.35, 0.95, 0.45])), k=0.5), 0.16, 0.8, 4), '#5d4a3a', w=0.95, res=0.13, pell=taques('#6b5644', '#3b2e27', 1.0, 0.1, 5))
    BR = [(0.42, (4.4, 3.4, 1.4)), (0.62, (-4.6, 3.4, 0.6)), (0.8, (4.2, 2.6, -1.0)), (1.0, (0.4, 1.6, 0.4))]
    for i, (k, d) in enumerate(BR):
        b = P[int(k * (len(P) - 1))]; e = b + A(*d); g.posa('br%d' % i, tubm(corba([b, (b + e) / 2 + A(0, -0.5, 0.3), e], pas=6), np.linspace(0.62, 0.22, 13), 8), '#5d4a3a', w=0.6)
        for j, (dx, dy_, r) in enumerate(((0, 0.5, 2.5), (1.7, -0.3, 1.8), (-1.6, 0.0, 1.9))): g.posa('fr%d%d' % (i, j), rugos(ovoide(e + A(dx, dy_, 0.6 - 0.4 * j), (r, r * 0.72, r)), 0.42, 0.75, 3 + i + j), '#7a8f35', w=0.85, res=0.14, pell=taques('#92a53e', '#4d6428', 1.2, 0.06, i + j, 0.18))
    # el fanalet penja de la branca de davant
    b = P[int(0.42 * (len(P) - 1))] + A(4.2, 2.9, 1.6); co_, em_ = ('#ffcf6a', 0.95) if not brau else ('#c8ff6a', 1); g.posa('cd', con(b, b - A(0, 2.4, 0), 0.12, 0.12), '#2c2320', w=0.4, res=0.06); l = b - A(0, 3.8, 0); g.posa('ff', torn([(0, -1.35), (1.05, -1.35), (1.15, -1.0), (0.9, 0.95), (1.2, 1.1), (0.35, 1.9), (0, 1.9)], l), '#4a4038', w=0.7, res=0.09, brill=0.3); g.posa('fl', ovoide(l + A(0, -0.05, 0.25), (0.88, 0.85, 0.9)), co_, w=0, emet=em_, res=0.08); g.glow(l + A(0, 0, 1), 4.2, co_, 0.5); g.fanal(l + A(0, 0, 1.4), co_, 0.8, 6.0)
    for i, (x, z, k) in enumerate(((5.6, 2.2, 1.0), (4.2, 6.4, 0.75), (7.4, -1.4, 0.8), (-6.6, 1.0, 0.9))):
        p, n = dalt(x, z); d = n * 0.5 + A(0, 0.8, 0); g.posa('bp%d' % i, con(p, p + d * 2.4 * k, 0.55 * k, 0.45 * k), '#e2d6b8', w=0.6, res=0.09); g.posa('bb%d' % i, torn([(0, -0.1), (1.9 * k, -0.25 * k), (1.75 * k, 0.45 * k), (0.9 * k, 1.35 * k), (0, 1.5 * k)], p + d * 2.4 * k, base(d, (0, 0, 1)), suau=True), '#b5523a', w=0.8, res=0.1, brill=0.3, pell=taques('#bd5a3e', '#7c2e2a', 0.9, 0.24, i))
    return g


#   La Salamandra vella dorm enroscada al voltant de les brases que li queden: és l'única escalfor de la Farga que no fa mal a ningú. Dorm amb un ull.
def salamandra(v=0):
    brau = v == 1; g = Figura(gir=-34 if brau else -8, cap=13 if brau else 26, U=58, alt=52 if brau else 44, y0=45 if brau else 33); R = np.random.default_rng(8); PE, PE2, TA, TA2, PA = '#2f2a33', '#1b181f', '#f29a2c', '#c9591c', '#8a5a34'
    # esquena negra amb taques de foc, i la panxa torrada
    def pel(k=1.0, s=5):
        def f(V, N):
            c = hexa(PE) * (0.9 + 0.35 * st(-0.1, 0.4, soroll3(V * 0.9, 3)))[:, None]; q = soroll3(V * A(0.23, 0.2, 0.23) * k, s) + 0.16 * soroll3(V * 0.8, s + 2); up = st(-0.35, 0.05, N[:, 1])
            c += (hexa(PA) - c) * (1 - up)[:, None] * 0.8; t = st(0.13, 0.17, q) * up; c += (hexa(TA2) - c) * t[:, None]; c += (hexa(TA if not brau else '#ffc24a') - c) * (st(0.19, 0.24, q) * up)[:, None]; return c
        return f
    P0 = pel()
    # --- l'espinada: enroscada, o alçada a punt de saltar
    if not brau: K = corba([(-14.0, 2.8, 7.0), (-15.0, 3.6, 0.0), (-10.0, 4.4, -7.4), (0.0, 4.8, -10.0), (9.6, 4.6, -7.0), (13.6, 4.4, 0.6)], pas=12); r = np.interp(np.linspace(0, 1, len(K)), [0, 0.18, 0.5, 0.8, 1], [1.9, 3.2, 4.8, 4.6, 3.5])
    else: K = corba([(-13.0, 3.4, -14.0), (-11.4, 4.6, -7.0), (-6.0, 6.0, -1.0), (0.4, 8.6, 2.0), (3.4, 14.0, 4.6), (4.4, 18.6, 9.0)], pas=12); r = np.interp(np.linspace(0, 1, len(K)), [0, 0.18, 0.5, 0.8, 1], [2.0, 3.6, 5.2, 4.7, 3.5])
    I = np.linspace(0, len(K) - 1, 11).astype(int); cos = tub([K[i] for i in I], [float(r[i]) for i in I], k=2.0); g.posa('cos', rugos(cos, 0.14, 1.2, 4), PE, w=1.2, res=0.19, brill=0.5, pell=P0)
    D = np.gradient(K, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]
    # cua
    Q = corba([K[0], (-12.4, 2.2, 13.0), (-6.6, 1.8, 16.6), (0.6, 1.4, 17.0), (5.6, 1.1, 14.0)], pas=9) if not brau else corba([K[0], (-9.0, 2.4, -19.0), (0.6, 2.4, -20.0), (7.0, 4.6, -17.4), (9.0, 9.0, -16.0)], pas=9); g.posa('cua', tubm(Q, np.interp(np.linspace(0, 1, len(Q)), [0, 0.5, 1], [r[0], r[0] * 0.8, 0.15]), 14), PE, w=1.1, brill=0.5, pell=P0)
    # cresta de costelles: es nota que és vella i prima
    for i in range(6, len(K) - 8, 5):
        e = np.cross(D[i], A(0, 1, 0)); e /= np.linalg.norm(e); u = np.cross(e, D[i]); g.raya([K[i] + (u * np.cos(a) + e * np.sin(a)) * (r[i] + 0.12) for a in np.linspace(0.35, 1.9, 12)], 0.26, marge=0.9); g.raya([K[i] + (u * np.cos(a) + e * np.sin(a)) * (r[i] + 0.12) for a in np.linspace(-0.35, -1.9, 12)], 0.26, marge=0.9)
    # --- potes amb dits rodons
    def pt(n, H, C, P, a, k=1.0):
        H, C, P = A(*H), A(*C), A(*P); g.posa(n, tub([H, C, P + A(0, 1.0, 0)], [2.5 * k, 1.75 * k, 1.35 * k], k=0.7), PE, w=1.0, res=0.15, brill=0.5, pell=pel(1.3, 9)); Z = rot((0, 1, 0), a)
        for i in range(4): d = Z @ rot((0, 1, 0), -48 + 32 * i) @ A(0, 0, 1); dit(g, '%sd%d' % (n, i), [P + A(0, 1.0, 0), P + d * 1.9 + A(0, 0.95, 0), P + d * 3.4 + A(0, 0.55, 0)], 0.85 * k, 0.72 * k, PE, w=0.65, pell=pel(1.3, 9)); g.posa('%sb%d' % (n, i), ovoide(P + d * 3.5 + A(0, 0.6, 0), (0.9 * k, 0.6 * k, 0.9 * k)), TA2, w=0.55, res=0.09)
    if not brau: pt('p1', (15.0, 4.0, -1.0), (19.6, 3.0, 2.0), (19.0, 0, 6.6), 6); pt('p2', (11.0, 4.0, 1.0), (7.0, 3.0, 4.0), (6.4, 0, 8.4), -14); pt('p3', (-17.0, 3.4, 2.0), (-21.0, 3.0, 4.6), (-20.4, 0, 8.8), -10)
    else: pt('p1', (6.0, 13.0, 5.0), (10.6, 13.4, 8.6), (12.4, 11.6, 12.4), 20); pt('p2', (-1.4, 12.0, 5.6), (-5.6, 11.6, 9.4), (-6.2, 9.8, 13.4), -16); pt('p3', (-3.4, 5.4, 2.0), (1.6, 3.6, 6.4), (2.4, 0, 9.0), 14, 1.15); pt('p4', (-10.4, 4.6, -5.0), (-15.6, 4.0, -3.0), (-16.8, 0, 0.4), -26, 1.15)
    # --- el cap pla, amb boca de cantó a cantó
    c, T = (A(13.6, 4.0, 2.4), rot((0, 1, 0), 148) @ rot((1, 0, 0), 6)) if not brau else (A(4.8, 21.4, 11.4), rot((0, 1, 0), 10) @ rot((1, 0, 0), 4))
    if not brau: c, T = A(12.8, 4.3, 7.0), rot((0, 1, 0), -16) @ rot((1, 0, 0), 5)
    h = lambda *w: c + T @ A(*w); cap = U(ovoide(h(0, 0.4, 0.4), (5.0, 3.0, 4.6), T), ovoide(h(0, 0.0, 4.6), (4.2, 2.3, 3.4), T), k=1.4); cap = U(cap, *[ovoide(h(3.0 * s, 2.0, 2.4), (1.7, 1.6, 1.7), T) for s in (-1, 1)], k=0.7); dalt = treu(cap, pla(h(0, -0.7, 0), T @ A(0, 1, 0)), k=0.3) if brau else cap
    g.posa('cap', rugos(dalt, 0.09, 1.0, 3), PE, w=1.15, res=0.13, brill=0.5, pell=pel(1.5, 12))
    if brau:
        Tm = T @ rot((1, 0, 0), 34); m0 = h(0, -0.8, -1.6); M_ = lambda *w: m0 + Tm @ A(*w); g.posa('man', comu(U(ovoide(M_(0, 0, 2.4), (4.6, 1.9, 4.4), Tm), ovoide(M_(0, 0, 6.2), (3.8, 1.5, 3.0), Tm), k=1.0), pla(M_(0, 0.3, 0), Tm @ A(0, 1, 0)), 0.2), PA, w=1.1, res=0.13, brill=0.3, pell=taques(PA, '#4b2f24', 1.6, 0.1, 3))
        g.posa('gol', ovoide(h(0, -1.2, 2.2), (3.9, 1.6, 3.4), T), '#ffb347', w=0, emet=1, res=0.12); g.posa('gol2', ovoide(h(0, -1.1, 3.8), (2.4, 1.0, 2.2), T), '#fff0b8', w=0, emet=1, res=0.12); g.fanal(h(0, -2.0, 7.4), '#ff8a2a', 1.1, 8.0); g.glow(h(0, -1.6, 6.0), 8.0, '#ff8a2a', 0.55)
        for i, (x, y, z, k) in enumerate(((-1.4, -1.6, 9.4, 1.0), (1.6, -2.4, 11.4, 0.75), (0.2, 0.0, 12.6, 0.6), (3.0, -0.6, 9.8, 0.55))): g.posa('gu%d' % i, esfera(h(x, y, z), 0.62 * k), '#ffd27a', w=0.4, emet=1, res=0.08)
    else: g.raya([h(4.35 * s_, -0.5 + 0.55 * abs(s_) ** 2, 4.7 + 3.3 * (1 - abs(s_) ** 2.2) - 1.6 * abs(s_) ** 4) for s_ in np.linspace(-1, 1, 21)], 0.46, marge=1.0)
    for s in (-1, 1):
        g.posa('na%d' % s, ovoide(h(1.0 * s, 1.15, 7.6), (0.34, 0.28, 0.3), T), '#0f0c10', w=0, res=0.06); e, n = toca(cap, h(3.0 * s, 2.6, 2.7), T @ A(-0.7 * s, -0.45, -0.6)); Be = base(T @ A(0, 1, 0), n + T @ A(0, 0, 0.4)); u = lambda *w: e + Be @ A(*w); obert_ = brau or s == -1
        g.posa('ull%d' % s, ovoide(u(0, 0, 0), (1.3, 1.15, 0.65), Be), '#ffb93c' if obert_ else PE, w=0.8, res=0.08, emet=(1 if brau else 0.35) if obert_ else 0, brill=0.6)
        if obert_: g.posa('ni%d' % s, ovoide(u(0, -0.1, 0.6), (0.24, 0.85, 0.14), Be), '#1a0d08', w=0, res=0.05)
        if not brau: g.posa('pa%d' % s, comu(ovoide(u(0, 0.12, 0.05), (1.55, 1.35, 0.82), Be), pla(u(0, 0.22 if obert_ else -0.75, 0), Be @ A(0, -1, 0))), PE2, w=0.85, res=0.09, brill=0.4)
        else: g.glow(e + n * 0.5, 3.0, '#ffb13c', 0.6); g.posa('ce%d' % s, tubm(corba([u(1.7 * s, 1.5, 0.0), u(0, 1.0, 0.9), u(-1.7 * s, 0.0, 0.6)], pas=6), 0.6, 9), PE2, w=0.8)
        for i, (y, l) in enumerate(((0.0, 6.4), (-0.6, 5.0))): p = h(3.3 * s, y, 6.2); g.posa('bi%d%d' % (s, i), tubm(corba([p, p + T @ A(0.5 * l * s, -0.6 - 0.8 * i, 1.0), p + T @ A(l * s, -2.4 - 1.0 * i if not brau else 1.6 - i, 0.4)], pas=6), np.linspace(0.3, 0.05, 13), 7), '#d8cdbf', w=0.42)
    # --- les brases que vetlla (o que ha escampat)
    B0 = A(-3.0, 0, 3.6) if not brau else A(9.0, 0, -4.0)
    for i in range(17 if not brau else 9):
        a, d = R.uniform(0, 6.28), 6.4 * R.uniform(0, 1) ** 0.6; k = R.uniform(1.1, 2.1); p = B0 + A(np.sin(a) * d, k * 0.45 + (1.6 if d < 2.6 else 0), np.cos(a) * d * 0.9); g.posa('br%d' % i, rugos(cares(ovoide(p, (k, k * 0.75, k * 0.9)), 1.2, 0.3, i), 0.1, 0.6, i), '#3a2422', w=0.7, res=0.13, emet=0.4, pell=taques('#2c1d1f', '#ff7a24', 0.9, 0.12, 20 + i, 0.14))
    if not brau: flama3(g, 'fl', B0 + A(0.4, 1.6, 0.6), 5.0, k=1.0); flama3(g, 'fl2', B0 + A(-2.4, 1.0, 1.4), 3.2, k=0.8)
    g.fanal(B0 + A(0, 4.6, 1.0), '#ff8a2a', 1.1 if not brau else 0.7, 10.0); g.glow(B0 + A(0, 3.0, 2.0), 9.0, '#ff8a2a', 0.42)
    return g


#   La Mulassa va fer totes les festes de la Vila fins que ningú no va tornar a portar-la. S'està als carrers buits, esperant que hi torni a haver música.
def mulassa(v=0):
    brau = v == 1; g = Figura(gir=-40, cap=9, U=58, alt=62, y0=56); R = np.random.default_rng(5); DR, DR2, FU, FU2, OR_, OR2_, VE, VE2 = '#2f4a55', '#1c2d36', '#8a6242', '#553a2a', '#d0a044', '#8a6428', '#9c2f33', '#5f1c24'
    foc = '#ffd27a' if not brau else '#ff7a4a'
    # --- a sota no hi ha ningú: només foscor i, si et mires bé, dues llums
    g.posa('buit', torn([(0, 0.2), (8.2, 0.2), (8.6, 7.0), (0, 8.0)], (0, 0, -3)).escala((0.95, 1, 1.35), (0, 0, -3)), '#0d0b10', w=0, pla=1, res=0.25)
    # --- la roba: una gualdrapa blau fosc, amb serrell i pedaços
    gros = U(ovoide((0, 17.0, -9.0), (7.4, 6.4, 7.6)), ovoide((0, 16.6, -1.0), (7.2, 6.0, 8.4)), ovoide((0, 17.8, 6.0), (6.6, 6.2, 5.6)), k=2.4)
    def roba_(V, N):
        c = hexa(DR) * (0.88 + 0.25 * st(-0.2, 0.4, soroll3(V * 0.5, 4)))[:, None]; c += (hexa(DR2) - c) * (st(0.1, 0.4, soroll3(V * 0.35, 9)) * 0.7)[:, None]; y = V[:, 1]; f = st(6.6, 6.7, y) * st(8.2, 8.1, y); c += (hexa(OR_) - c) * f[:, None]
        q = np.abs(((np.arctan2(V[:, 0], V[:, 2] + 1) * 5.0) % 1.0) - 0.5) * 2 + np.abs(y - 11.4) / 1.9; c += (hexa(VE) - c) * st(0.86, 0.78, q)[:, None]; c += (hexa(OR_) - c) * (st(0.36, 0.3, q))[:, None]; return c
    G = vestit(gros, 17.4, 2.2, (7.2, 13.4), (10.2, 16.4), (0, -1.6), None, 0.95, 13, nu=110, nv=24, s=4, passos=90); g.posa('gual', graella(esparraca(fina(G, 3, True), 0.24 if not brau else 0.4, 15, 4, True, 0.02), True), DR, rev='#15121a', w=1.1, pell=roba_)
    g.posa('llom', rugos(gros.infla(0.35), 0.1, 1.4, 3), DR, w=1.15, res=0.2, pell=lambda V, N: roba_(np.c_[V[:, 0], V[:, 1] + 30, V[:, 2]], N))
    # sella amb flors i cascavells
    for i, a in enumerate(np.linspace(-78, 78, 9)):
        t = np.radians(a); p, n = toca(gros, (np.sin(t) * 24, 17 + np.cos(t) * 24, -3.0), (-np.sin(t), -np.cos(t), 0)); flor(g, 'fs%d' % i, p + n * 0.8, n, 1.7 if i % 2 else 2.1, ('#e9d9c2', VE, '#d98a9a')[i % 3], OR_)
    for i, z in enumerate((-11.0, -6.6, 1.0, 5.2)):
        p, n = toca(gros, (9, 14.4, z), (-1, 0, 0)); g.posa('cas%d' % i, esfera(p + n * 1.3, 1.15), OR_, w=0.8, res=0.1, brill=0.7, pell=metall_()); g.raya([p + n * 1.3 + base(n, (0, 1, 0)) @ A(x, 1.12, -0.35 + 0.0 * x) for x in np.linspace(-0.8, 0.8, 7)], 0.3, marge=1.0)
    # --- coll de fusta, fet de dogues, i crinera de llana negra
    top = A(0.6, 37.6, 13.6) if not brau else A(0.6, 32.6, 19.0); K = corba([(0, 18.0, 5.0), (0, 25.4, 7.6), (0.2, 31.8, 8.8), tuple(top - A(0, 1.2, 2.2))] if not brau else [(0, 18.0, 5.0), (0, 24.6, 9.4), (0.2, 29.8, 12.6), tuple(top - A(0, 0.6, 3.4))], pas=9); D = np.gradient(K, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; rk = np.interp(np.linspace(0, 1, len(K)), [0, 0.5, 1], [6.0, 4.4, 3.6])
    n_ = 6
    for i in range(n_):
        a, b = int(i * (len(K) - 1) / n_), int((i + 1) * (len(K) - 1) / n_); m = (K[a] + K[b]) / 2; d = K[b] - K[a]; l = np.linalg.norm(d); B = base(d / l, (0, 0, 1)); g.posa('do%d' % i, torn([(0, -l * 0.56), (rk[a] + 0.25, -l * 0.56), (rk[a] + 0.35, -l * 0.3), (rk[b] + 0.1, l * 0.5), (0, l * 0.5)], m, B), FU, w=1.0, res=0.16, brill=0.15, pell=taques('#946a48', FU2, 1.4, 0.16, i, 0.2, (0.7, 1, 0.7)))
        for a_ in (-40, 40): r_ = np.radians(a_); e = B @ A(np.sin(r_), 0, np.cos(r_)); reblo(g, 'cl%d%d' % (i, a_), m + e * (rk[a] + 0.1), e, OR2_, 0.42, 0.45)
    for i in range(4, len(K) - 1, 2):
        e = -np.cross(D[i], A(1, 0, 0)); e /= np.linalg.norm(e); p = K[i] - (e * rk[i] if e[2] > 0 else -e * rk[i]); o = A(0, 0.2, -1)
        for s in (-1, 1): P = corba([p, p + o * 1.8 + A(0.9 * s, 0.9, 0), p + o * 3.2 + A(1.9 * s, -1.6, 0), p + o * 3.0 + A(2.3 * s, -4.8, 0.4)], pas=6); g.posa('cr%d%d' % (i, s), tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.4, 1], [1.0, 1.2, 0.06]), 9), '#2a262e', w=0.7, pell=pelatge('#332e38', '#1a171d', '#55505c', 1.2, i))
    # collar vermell amb una campana
    i = 5; g.posa('col', aro(K[i], rk[i] - 0.4, rk[i] + 0.9, 1.1, base(D[i], (0, 0, 1)), 0.3), VE, w=0.95, res=0.14, pell=taques(VE, VE2, 1.6, 0.2, 3)); cb = K[i] + A(0, -2.6, rk[i] + 1.9); g.posa('camp', torn([(0, 1.9), (0.9, 1.8), (1.35, 1.0), (1.6, -0.9), (2.3, -1.9), (1.9, -2.1), (0, -1.4)], cb), OR_, w=0.95, res=0.11, brill=0.7, pell=metall_()); g.posa('bat', esfera(cb + A(0, -2.1, 0), 0.6), '#4a3a2c', w=0.6, res=0.1)
    # --- el cap de fusta, amb la mandíbula articulada
    T = rot((0, 1, 0), -6) @ rot((1, 0, 0), 26 if not brau else -2) @ rot((0, 0, 1), 5 if not brau else -4); h = lambda *w: top + T @ A(*w); cap = U(ovoide(h(0, 0.4, 0), (4.0, 4.4, 4.6), T), con(h(0, 0.0, 2.0), h(0, -0.9, 9.4), 3.5, 2.5), ovoide(h(0, -0.9, 10.4), (2.9, 2.4, 2.2), T), k=1.0); dalt = treu(cap, pla(h(0, -2.0, 0), T @ A(0, 1, 0.02)), k=0.15)
    fus = taques('#a87850', '#74503a', 1.5, 0.2, 7, 0.16, (0.8, 0.8, 2.4)); g.posa('cap', cares(rugos(dalt, 0.06, 1.2, 4), 2.6, 0.10, 6), '#a87850', w=1.15, res=0.13, brill=0.2, pell=fus)
    Tm = T @ rot((1, 0, 0), 26 if brau else 7); m0 = h(0, -2.0, -0.4); M_ = lambda *w: m0 + Tm @ A(*w); g.posa('man', caixa(M_(0, -1.0, 5.6), (2.2, 0.95, 5.6), 0.5, Tm), '#8a6242', w=1.0, res=0.13, brill=0.2, pell=taques('#8a6242', FU2, 1.4, 0.15, 3))
    for i in range(6):
        x = -1.65 + 0.66 * i; g.posa('dt%d' % i, caixa(h(x, -2.5, 11.4 - 0.18 * x * x), (0.29, 0.75, 0.3), 0.1, T), '#efe4c8', w=0.45, res=0.07); g.posa('db%d' % i, caixa(M_(x, 0.35, 10.6 - 0.15 * x * x), (0.29, 0.65, 0.3), 0.1, Tm), '#e6d9ba', w=0.45, res=0.07)
    g.posa('gola', caixa(h(0, -2.4, 4.8), (1.9, 0.9, 4.6), 0.3, T), '#1a1014' if not brau else '#ff8a4a', w=0, pla=1, emet=0 if not brau else 0.8, res=0.14)
    for s in (-1, 1):
        reblo(g, 'fro%d' % s, h(3.6 * s, -1.6, 0.2), T @ A(s, 0, 0), OR_, 0.95, 0.6); g.posa('na%d' % s, ovoide(h(1.25 * s, -0.2, 12.1), (0.62, 0.5, 0.4), T @ rot((0, 0, 1), 28 * s)), '#2a1a16', w=0, res=0.08)
        e, n = toca(cap, h(2.8 * s, 1.5, 3.4), T @ A(-0.9 * s, -0.1, -0.3)); Be = base(T @ A(0, 1, 0), n + T @ A(0, 0, 0.3)); u = lambda *w: e + Be @ A(*w)
        g.posa('ub%d' % s, ovoide(u(0, 0, -0.05), (1.9, 1.6, 0.55), Be), '#efe6d2', w=0.85, res=0.09, brill=0.5, emet=0 if not brau else 0.3); g.posa('ui%d' % s, ovoide(u(0.1 * s, -0.25 if not brau else 0, 0.42), (0.95, 1.0, 0.24), Be), foc if brau else '#3a5a66', w=0.4, res=0.06, emet=1 if brau else 0.1); g.posa('ni%d' % s, ovoide(u(0.1 * s, -0.25 if not brau else 0, 0.6), (0.34, 0.4, 0.1), Be), '#15100f', w=0, res=0.05)
        g.posa('pp%d' % s, comu(ovoide(u(0, 0.1, 0), (2.2, 1.9, 0.82), Be), pla(u(0, 0.25 if not brau else 0.75, 0), Be @ rot((0, 0, 1), (0 if not brau else 26) * s) @ A(0, -1, 0))), '#7a5338', w=0.85, res=0.1)
        if brau: g.glow(e + n * 0.6, 3.6, foc, 0.6)
        else: g.raya([u(1.2 * np.cos(t), -1.2 + 0.0 * t - 0.5 * np.sin(t), 0.35) for t in np.linspace(0.2, 2.9, 9)], 0.28, marge=1.0)
        o = h(2.4 * s, 4.0, -1.0); a = (0.5, 1.0, -0.15) if not brau else (0.7, 0.75, -0.75); P = [o, o + T @ (A(a[0] * s, a[1], a[2]) * 4.0) + A(0.6 * s, 0, 0), o + T @ (A(a[0] * s * 1.25, a[1], a[2]) * 8.2)]; fulla(g, 'or%d' % s, P, 1.9, '#946a48', T @ A(0.15 * s, 0, 1), rev='#c98a7a', w=0.95)
        flor(g, 'fo%d' % s, h(3.4 * s, 4.3, -1.4), T @ A(0.9 * s, 0.4, 0.5), 1.9, VE if s > 0 else '#e9d9c2', OR_)
    # brides i plomall
    for z, y0 in ((4.6, 0.1), (8.4, -0.4)): g.posa('br%d' % (z * 10), aro(h(0, y0, z), np.interp(z, [2, 9.4], [3.4, 2.5]), np.interp(z, [2, 9.4], [4.0, 3.05]), 0.55, base(T @ A(0, -0.12, 1), T @ A(0, 1, 0)), 0.15), VE, w=0.75, res=0.12)
    for i in range(9): a = (i - 4) * 0.22; o = h(0, 4.4, 0.8); l = 7.6 - 0.35 * (i - 4) ** 2; P = corba([o, o + T @ A(np.sin(a) * l * 0.5, l * 0.6, -0.4), o + T @ A(np.sin(a) * l * 1.2, l, -1.6 if not brau else -3.4)], pas=6); g.posa('pl%d' % i, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.6, 1], [0.35, 0.95, 0.1]), 9), ('#c23a3c', '#e2b04a', '#2f7f86')[i % 3], w=0.65)
    # els ulls de sota la roba
    for s in (-1, 1): p = A(-4.6, 1.9, 7.6) + A(0.77, 0, 0.64) * 1.7 * s; g.posa('us%d' % s, ovoide(p, (0.85, 0.42 if not brau else 0.7, 0.85)), foc, w=0, emet=1, res=0.06); g.glow(p + A(0, 0, 0.6), 2.2, foc, 0.55)
    if brau: g.fanal(h(0, -2.6, 9.0), '#ff8a4a', 0.9, 7.0); g.glow(h(0, -2.4, 11.4), 5.0, '#ff8a4a', 0.4)
    return g


def metall_():
    a, b = hexa('#d8a84a'), hexa('#8a6428'); return lambda V, N: (lambda t: a * (1 - t) + b * t)(st(0.05, -0.35, N[:, 1])[:, None])


#   L'Escarabat de quars arrodoneix una geoda des de fa segles. Ningú no sap on la porta. El que li ha crescut a l'esquena és tot el que no ha tingut temps de treure's.
def escarabat(v=0):
    brau = v == 1; g = Figura(gir=-42, cap=14, U=62, alt=54 if not brau else 58, y0=46 if not brau else 50); R = np.random.default_rng(3); CO, CO2, CO3, VID, VID2, VID3 = '#3a4a7c', '#20284a', '#7f9ad6', '#9fd4ff', '#f2fbff', '#5a78d8'
    llu = 0.45 if not brau else 0.85; inc = 0 if not brau else -17; To = rot((1, 0, 0), inc); O = A(0, 6.6, -6.0); q = lambda *w: O + To @ A(*w)
    def lluent(V, N, s=4):   # closca de color d'oli: canvia de to segons cap on mira
        t = 0.5 + 0.5 * np.sin(N[:, 0] * 2.4 + N[:, 1] * 3.2 + 0.5 * soroll3(V * 0.3, s)); c = hexa(CO) + (hexa('#5a4a94') - hexa(CO)) * st(0.55, 0.62, t)[:, None]; c += (hexa('#2f7a8c') - c) * st(0.30, 0.22, t)[:, None]; return c * (0.9 + 0.2 * st(-0.2, 0.4, soroll3(V, 7)))[:, None]
    def cristall(n, p, d, l, k, i): D_ = A(*d) / np.linalg.norm(d); g.posa(n, gemma(p, D_, l, k, 6, i + 2), VID, w=0.9, res=0.12, emet=llu, brill=0.6, pell=(lambda p, D_, l: lambda V, N: (lambda t: hexa(VID3) * (1 - t) + hexa(VID2) * t)(st(0.05, 0.95, (V - p) @ D_ / l)[:, None]))(p, D_, l))
    # --- l'abdomen, i les ales dures: tancades, o obertes amb les de vidre a sota
    abd = ovoide(q(0, 2.4, -3.0), (9.6, 7.0, 12.0), To); g.posa('abd', comu(rugos(abd, 0.08, 1.4, 3), pla((0, 1.4, 0), (0, -1, 0)), 0.3), CO2, w=1.15, res=0.2, brill=0.4, pell=taques('#343a5c', CO2, 1.8, 0.1, 5))
    for i in range(4): t = -9 + 4.6 * i; g.raya([q(np.sin(a) * 9.5 * np.sqrt(max(0.05, 1 - ((t) / 12.2) ** 2)), 2.4 - np.cos(a) * 6.9 * np.sqrt(max(0.05, 1 - (t / 12.2) ** 2)), -3.0 + t) for a in np.linspace(-1.5, 1.5, 17)], 0.35, marge=0.9)
    F_ = q(0, 8.6, 7.4)   # la frontissa
    for s in (-1, 1):
        Q = np.eye(3) if not brau else rot((0, 1, 0), 40 * s) @ rot((0, 0, 1), -24 * s) @ rot((1, 0, 0), 26); mv = (lambda P, Q=Q: F_ + (np.asarray(P, float) - F_) @ Q.T)
        eli = treu(comu(comu(ovoide(q(0, 2.9, -3.4), (10.7, 8.6, 13.2), To), pla(q(0.14 * s, 0, 0), To @ A(-s, 0, 0)), 0.4), pla(q(0, 2.6, 0), To @ A(0.0, -1, 0.0)), 0.6), ovoide(q(0, 2.0, -3.2), (9.6, 7.5, 12.0), To)); n0 = marca(g)
        def pe(V, N):
            L = (V - O) @ To; a = np.arctan2(np.abs(L[:, 0]), L[:, 1] - 1.0); w = np.abs(((a * 4.2) % 1.0) - 0.5) * 2; c = lluent(V, N); c += (hexa(CO2) - c) * (st(0.22, 0.08, w) * 0.85)[:, None]; return c
        g.posa('el%d' % s, eli, CO, w=1.2, res=0.18, brill=0.75, pell=pe, rev='#1a1c30')
        for i, (x, z, d, l, k) in enumerate((((4.2, -1.0, (0.35, 1, 0.1), 9.4, 1.8), (6.4, -5.0, (0.75, 0.9, -0.2), 7.4, 1.5), (3.4, -7.4, (0.25, 1, -0.5), 8.6, 1.7), (7.6, 0.8, (0.95, 0.7, 0.2), 5.4, 1.2), (5.2, -10.6, (0.5, 0.8, -0.9), 5.6, 1.3)) if s < 0 else ((2.6, -3.6, (0.15, 1, -0.1), 11.4, 2.0), (5.6, -0.4, (0.6, 1, 0.2), 7.0, 1.5), (4.8, -7.6, (0.5, 1, -0.5), 7.6, 1.5), (1.8, -9.8, (0.1, 0.9, -0.8), 6.2, 1.3)))):
            p, n = toca(eli, q(x * s, 40, z), To @ A(0, -1, 0))
            if p is not None: cristall('cr%d%d' % (s, i), p - n * 0.8, To @ (A(*d) * A(s, 1, 1)), l, k, i)
        if brau: mou(g, n0, Q, F_, (1.2 * s, 0.4, 0)); Pw = [F_ + A(1.0 * s, 0.4, -0.6), F_ + A(10.5 * s, 6.6, -4.4), F_ + A(18.6 * s, 7.4, -10.0)]; fulla(g, 'alv%d' % s, Pw, 5.2, '#bfe8ff', A(0.1 * s, 0.7, 0.8), rev='#8fc6f2', w=0.75, emet=0.55)
    # --- el tòrax: un escut, amb la vora clara
    tor = comu(ovoide(q(0, 2.2, 9.4), (8.8, 7.4, 5.4), To), pla(q(0, 1.0, 0), To @ A(0, -1, 0)), 0.5); g.posa('tor', rugos(tor, 0.06, 1.4, 5), CO, w=1.2, res=0.17, brill=0.75, pell=lambda V, N: lluent(V, N, 8))
    g.raya([q(np.sin(a) * 7.0, 2.4 + np.cos(a) * 5.9, 12.6 - 0.4 * np.cos(a)) for a in np.linspace(-1.35, 1.35, 21)], 0.4, marge=1.2); cristall('ct0', toca(tor, q(-3.4, 40, 9.4), To @ A(0, -1, 0))[0], To @ A(-0.4, 1, 0.5), 5.0, 1.2, 4); cristall('ct1', toca(tor, q(2.6, 40, 8.4), To @ A(0, -1, 0))[0], To @ A(0.4, 1, 0.25), 6.2, 1.3, 6)
    # --- el cap, amb una banya de quars
    c = q(0, 1.6, 15.6); T = To @ rot((1, 0, 0), 14 if not brau else -6); h = lambda *w: c + T @ A(*w); cap = U(ovoide(h(0, 0, 0), (4.3, 3.5, 3.4), T), ovoide(h(0, -1.2, 2.6), (2.9, 1.6, 2.0), T), k=0.9); g.posa('cap', rugos(cap, 0.07, 1.0, 3), CO2, w=1.1, res=0.13, brill=0.6, pell=lambda V, N: lluent(V, N, 3) * 0.8)
    H = corba([h(0, 2.2, 1.4), h(0, 5.4, 4.0), h(0, 9.6, 5.0), h(0, 13.4, 3.6)], pas=8); rh = np.interp(np.linspace(0, 1, len(H)), [0, 0.5, 1], [1.7, 1.15, 0.1]); g.posa('ban', tubm(H, rh, 6), VID, w=1.0, emet=llu, brill=0.6, pell=lambda V, N: (lambda t: hexa(CO3) * (1 - t) + hexa(VID2) * t)(st(2.0, 12.0, ((V - c) @ T)[:, 1])[:, None])); g.glow(H[-4], 5.0 if not brau else 8.0, VID, 0.34 if not brau else 0.6)
    for s in (-1, 1):
        L = corba([h(1.5 * s, -1.2, 3.6), h(3.0 * s, -1.7, 6.0), h(1.4 * s, -2.0, 8.0)], pas=6); g.posa('mn%d' % s, tubm(L, np.linspace(0.85, 0.12, len(L)), 9), '#2a2c48', w=0.75, brill=0.5); P = corba([h(2.6 * s, 0.6, 2.6), h(5.0 * s, 2.0, 4.6), h(7.4 * s, 1.2 if not brau else 4.4, 6.4)], pas=6); g.posa('an%d' % s, tubm(P, 0.26, 7), '#2a2c48', w=0.5)
        for i in range(3): g.posa('ap%d%d' % (s, i), ovoide(P[-1] + T @ A((0.3 + 0.5 * i) * s, 0.5 * (i - 1), 0.6), (0.6, 0.28, 0.8), T), CO3, w=0.5, res=0.08)
        e, n = toca(cap, h(3.3 * s, 0.9, 1.6), T @ A(-0.9 * s, -0.1, -0.5)); Be = base(T @ A(0, 1, 0), n + T @ A(0, 0, 0.35)); g.posa('ull%d' % s, ovoide(e, (1.25, 1.15, 0.8), Be), '#15182c' if not brau else '#bfeaff', w=0.8, res=0.08, brill=1.0, emet=0 if not brau else 1)
        if brau: g.glow(e + n * 0.6, 3.4, '#a6e2ff', 0.65)
        else: g.posa('es%d' % s, ovoide(e + n * 0.72 + Be @ A(-0.25, 0.35, 0), (0.28, 0.3, 0.12), Be), '#eaf6ff', w=0, emet=0.9, res=0.05); g.posa('pp%d' % s, comu(ovoide(e, (1.45, 1.35, 0.98), Be), pla(e + Be @ A(0, 0.35, 0), Be @ A(0, -1, 0))), CO2, w=0.75, res=0.09, brill=0.4)
    # --- sis potes amb punxes. Les de davant abracen la geoda
    bola = A(0, 7.0, 21.6)
    def pp(n, L, r, k=1.0):
        P = [A(*w) for w in L]; [g.posa('%s%d' % (n, i), con(P[i], P[i + 1], r[i], r[i + 1]), CO2 if i % 2 else '#2d3558', w=0.95, res=0.13, brill=0.5, pell=taques('#39446c', CO2, 1.4, 0.15, i)) for i in range(len(P) - 1)]
        d = P[2] - P[1]; l = np.linalg.norm(d); d /= l; o = np.cross(d, A(0, 1, 0.3)); o /= np.linalg.norm(o)
        for i in range(3): b = P[1] + d * l * (0.3 + 0.25 * i); g.posa('%sx%d' % (n, i), con(b, b + (o * (1 if L[0][0] > 0 else -1) + d * 0.5) * 1.5 * k, 0.4, 0.05), '#2d3558', w=0.6, res=0.09)
        for s_ in (-1, 1): g.posa('%su%d' % (n, s_), con(P[-1], P[-1] + d * 0.9 + o * 0.7 * s_ + A(0, -0.1, 0), 0.35, 0.05), '#1a1c30', w=0.5, res=0.08)
    for s in (-1, 1):
        if not brau: pp('a%d' % s, [(6.0 * s, 6.0, 5.0), (10.4 * s, 9.6, 9.6), (9.4 * s, 9.4, 17.0), (6.4 * s, 9.6, 20.4)], [1.7, 1.25, 0.8, 0.4])
        else: pp('a%d' % s, [(6.0 * s, 9.4, 3.8), (11.6 * s, 13.4, 8.4), (13.0 * s, 9.6, 15.4), (12.4 * s, 5.6, 18.4)], [1.7, 1.25, 0.8, 0.4])
        pp('b%d' % s, [(7.6 * s, 5.4, -1.4), (14.4 * s, 8.8, 1.2), (17.4 * s, 2.8, 3.4), (18.6 * s, 0.3, 5.4)], [1.7, 1.3, 0.8, 0.35]); pp('c%d' % s, [(7.4 * s, 5.2, -8.6), (13.6 * s, 8.6, -12.0), (16.0 * s, 2.8, -15.6), (17.0 * s, 0.3, -18.0)], [1.75, 1.3, 0.8, 0.35])
    # --- la geoda, esberlada, amb la llum a dins
    if brau: bola = A(5.0, 5.4, 22.0)
    kb = 7.0 if not brau else 5.4; Tb = rot((0, 0, 1), 18) @ rot((0, 1, 0), -34); geo = treu(cares(rugos(esfera(bola, kb), 0.22, 1.5, 6), 2.6, 0.22, 9), rugos(U(ovoide(bola + Tb @ A(-kb * 0.1, kb * 0.34, kb * 0.86), (kb * 0.40, kb * 0.5, kb * 0.62), Tb @ rot((0, 0, 1), 24)), ovoide(bola + Tb @ A(kb * 0.16, -kb * 0.22, kb * 0.9), (kb * 0.3, kb * 0.52, kb * 0.55), Tb @ rot((0, 0, 1), -30)), con(bola + Tb @ A(-kb * 0.3, kb * 0.5, kb * 0.9), bola + Tb @ A(-kb * 0.62, kb * 0.95, kb * 0.5), kb * 0.2, kb * 0.05), k=0.3), 0.55, 0.9, 5), k=0.08)
    def pg(V, N): d = np.linalg.norm(V - bola, axis=1) / kb; c = taques('#8f8a96', '#5a5666', 1.7, 0.1, 4)(V, N); c += (hexa('#e8e0f0') - c) * (st(0.95, 0.90, d) * st(0.80, 0.86, d))[:, None]; c += (hexa('#6a4ec0') - c) * st(0.84, 0.78, d)[:, None]; return c
    g.posa('geo', geo, '#8f8a96', w=1.2, res=0.16, pell=pg)
    for i in range(13):
        a, rr = R.uniform(0, 6.28), kb * 0.34 * R.uniform(0.1, 1) ** 0.5; x, y = np.sin(a) * rr + kb * 0.02, np.cos(a) * rr * 1.35 + kb * 0.08; p = bola + Tb @ A(x, y, kb * 0.42); cristall('gc%d' % i, p, Tb @ A(R.uniform(-0.5, 0.5), R.uniform(-0.3, 0.7), 1), kb * R.uniform(0.3, 0.75), kb * R.uniform(0.09, 0.16), i)
    g.fanal(bola + Tb @ A(0, 0.9, kb * 0.9), VID, 0.9, 6.0); g.glow(bola + Tb @ A(0, 0.9, kb * 0.8), kb * 0.95, '#a48cff', 0.42); g.fanal(q(-4, 17, 0), VID, 0.5 if not brau else 0.9, 9.0); g.glow(q(-1, 13, -4), 13.0, VID, 0.22 if not brau else 0.42)
    return g


NOMS = {'boc': ('boc', 0), 'boc_a': ('boc', 1), 'tortuga': ('tortuga', 0), 'tortuga_a': ('tortuga', 1), 'salamandra': ('salamandra', 0), 'salamandra_a': ('salamandra', 1), 'mulassa': ('mulassa', 0), 'mulassa_a': ('mulassa', 1), 'escarabat': ('escarabat', 0), 'escarabat_a': ('escarabat', 1)}
def fes(v): return globals()[v[0]](v[1])
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
