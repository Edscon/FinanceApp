# Les boles: cada heroi, fet un cabdell, quan surt disparat. Han de llegir-se rodolant: tot rodó i gruixut, i amb el mateix cap i la mateixa llum que quan va dret.
import sys, importlib
from heroi import *
H = lambda n: next(importlib.import_module(p + n) for p in ('fig_heroi_', 'fig_nou_') if importlib.util.find_spec(p + n))
C = A(0, 9.0, 0)

def bufanda(g, c, T, r, col, col2, k=1.5, cua=True):
    t = np.linspace(0, 2 * np.pi, 57); g.posa('buf', tubm(np.array([c + T @ A(r * np.sin(q), 0.4 * np.sin(2 * q), r * np.cos(q)) for q in t]), k * (1 + 0.1 * np.sin(5 * t)), 11), col, w=1.0, pell=drap(col, col2, 5, 0.6))
    if cua: cinta_vent(g, 'cua0', [c + T @ A(-r + 1, 0, 0), c + A(-r - 2.6, 1.6, -0.8), c + A(-r - 5.0, 0.0, -1.4), c + A(-r - 7.4, 1.8, -1.8)], 1.6, col, col2, 1); cinta_vent(g, 'cua1', [c + T @ A(-r + 1, -1, 0), c + A(-r - 2.0, -1.6, -0.4), c + A(-r - 4.0, -3.0, -0.8), c + A(-r - 5.6, -2.4, -1.0)], 1.25, col, col2, 2)

def fanaler(g, T):
    """El fanal, arrodonit: una gàbia de ferro amb la flama a dins."""
    F = H('fanaler'); q = lambda *v: C + T @ A(*v); r = 7.6; vid = ovoide(C, (r, r, r))
    def llum(V, N): L = (V - C) @ T; d = np.linalg.norm((L - A(0, -1.2, 6.5)) * A(0.95, 0.7, 0.7), axis=1); t = st(0.8, 4.0, d)[:, None]; u = st(3.6, 8.6, d)[:, None]; return (hexa('#d9fbff') * (1 - t) + hexa('#35bfe6') * t) * (1 - u) + hexa('#0c4d74') * u
    g.posa('vidre', vid, '#35bfe6', w=1.0, emet=1, res=0.14, pell=llum)
    for i, a in enumerate((-58, 58, 118, 180, 242)): g.posa('gab%d' % i, tubm(np.array([q(np.sin(np.radians(a)) * r * np.cos(e), r * np.sin(e), np.cos(np.radians(a)) * r * np.cos(e)) for e in np.linspace(-1.2, 1.2, 21)]), 0.72, 9), F.FE, w=0.95, brill=0.35)
    g.posa('cap', torn([(0, 5.0), (5.9, 5.0), (6.2, 5.5), (5.2, 6.6), (3.0, 8.0), (2.0, 9.0), (0, 9.0)], C, T), F.FE, w=1.15, res=0.14, brill=0.3); g.posa('coll', torn([(0, 8.8), (1.7, 8.8), (2.1, 9.3), (1.6, 10.0), (0.8, 10.6), (0, 10.8)], C, T), F.OR, w=0.95, res=0.1, brill=0.5)
    B = T @ rot((1, 0, 0), 4)
    for i, (h, col) in enumerate(((8.6, '#8feafc'), (7.0, '#f4feff'))): L = np.array([(-0.5, 0.0), (-1.05, 0.55), (-0.85, 1.1), (-1.15, 1.75), (-0.4, 1.5), (-0.05, 2.5), (0.35, 1.6), (0.95, 1.95), (0.85, 1.1), (1.05, 0.55), (0.5, 0.0)]) * h / 2.5 * A(1.1, 0.95); g.posa('fl%d' % i, placa(L, 0.12, q(0.1, -4.4, 7.7 + 0.14 * i), B, r=0.03, suau=True), col, w=0, emet=1, res=0.09, ombra=0)
    al = np.array([(-1.25, 1.0), (-0.1, 0.5), (1.05, -0.25), (0.75, -0.85), (-0.35, -0.75), (-1.05, -0.2)]) * 1.45
    for s in (-1, 1): g.posa('ull%d' % s, placa([(x * -s, y) for x, y in al][::1 if s < 0 else -1], 0.14, q(1.95 * s, -0.4, 8.1), B, r=0.05), '#05141f', w=0, emet=1, res=0.06, ombra=0)
    bufanda(g, C + A(0, -4.6, 0), T @ rot((0, 0, 1), 10) @ rot((1, 0, 0), 12), 6.9, F.VERM, F.VERM2); g.glow(q(0, 0, 4), 13.0, F.LL, 0.36); g.fanal(q(0, -2, 10.5), F.LL, 0.9, 10.0)

def guilla(g, T):
    """Enroscada, amb la cua encesa fent-li la volta."""
    G = H('guilla'); q = lambda *v: C + T @ A(*v); g.posa('cos', ovoide(C, (7.6, 7.4, 7.4)), G.TAR, w=1.15, res=0.15, pell=G.pelt); G.cap_guilla(g, q(0.2, 1.4, 3.4), T @ rot((1, 0, 0), 8) @ rot((0, 0, 1), -4))
    G.cua(g, [q(5.0, -5.6, -5.0), q(7.6, -6.4, 2.0), q(1.0, -6.6, 7.4), q(-7.2, -5.0, 5.4), q(-10.4, 0.0, 0.6), q(-10.2, 5.4, -1.4)], 3.4, 0.62)

def arna(g, T):
    """Les ales la tapen tota: rodola una calavera."""
    N_ = H('arna'); q = lambda *v: C + T @ A(*v)
    def pell(V, N):
        L = (V - C) @ T; x, y = np.abs(L[:, 0] - 0.6), L[:, 1] + 1.4; d = L[:, 2] > 0; b = drap(N_.ALA, N_.ALA2, 3)(V, N); b = np.where((np.abs(y + 5.0 - 0.5 * np.sin(np.arctan2(L[:, 0], L[:, 2]) * 9)) < 0.45)[:, None], hexa(N_.OCR), b); so = soroll3(V * 0.45, 5); m = (np.minimum(np.hypot(x / 6.0, (y - 1.4) / 5.0), np.maximum(x / 3.3, np.abs(y + 2.9) / 3.0)) + 0.03 * so < 1) & d; b = np.where(m[:, None], hexa(N_.OSS) + (hexa(N_.OSS2) - hexa(N_.OSS)) * st(0.05, 0.35, so)[:, None] * 0.7, b)
        o = np.hypot((x - 2.7) / 2.0, (y - 1.0 - 0.22 * (x - 2.7)) / 1.9); b = np.where(((o < 1) & d)[:, None], hexa(N_.NEG), b); b = b + (hexa(N_.LL) - b) * (st(0.7, 0.3, o) * d)[:, None]; b = b + (hexa(N_.LL2) - b) * (st(0.36, 0.22, o) * d)[:, None]
        return np.where((((x < 0.3 + 0.4 * (-0.4 - y)) & (y < -0.4) & (y > -2.0)) | ((np.abs(np.mod(x + 0.55, 1.1) - 0.55) < 0.13) & (y < -3.0) & (y > -5.4) & (x < 3.0)) | ((np.abs(y + 4.2) < 0.13) & (x < 3.0)))[:, None] & d[:, None], hexa(N_.NEG), b)
    s = rugos(ovoide(C, (8.2, 8.0, 8.1)), 0.10, 2.0, 4); g.posa('bola', s, N_.ALA, w=1.2, res=0.11, pell=pell); f = lambda x, y: toca(s, q(x, y, 0), T @ A(0, 0, -1))
    for x in (-1, 1): g.glow(f(0.6 + 2.7 * x, 0)[0] + T @ A(0, 0, 0.6), 3.4, N_.LL, 0.55)
    g.raya([f(0.6 - 0.4 * np.sin(y * 0.5), y)[0] for y in np.linspace(6.0, -7.6, 22)], 0.6, marge=0.9); [g.raya([f(a + (b - a) * np.sin(t * 1.5), 6.0 - 12.6 * t)[0] for t in np.linspace(0, 1, 18)], 0.3, marge=0.6) for a, b in ((-2.6, -6.9), (3.4, 7.2))]
    for i in range(15): a = 2 * np.pi * i / 15; e = A(np.sin(a), 0, np.cos(a)); d = e * 0.95 + A(0, -0.6 + 0.12 * (i % 2), 0); d /= np.linalg.norm(d); p = A(0, 7.6, 0) + e * 2.8; g.posa('pel%d' % i, con(q(*p), q(*(p + d * (4.2 + 0.6 * (i % 3)))), 1.6, 0.08), N_.PEL, w=0.85, res=0.12)
    for s_ in (-1, 1):
        P = corba([q(1.2 * s_, 7.8, 1.0), q(2.6 * s_, 10.6, 1.0), q(5.6 * s_, 12.4, 0), q(8.6 * s_, 11.0, -1.0)], pas=8); n = len(P); t = np.linspace(0, 1, n); D = np.gradient(P, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; U_ = np.cross(D, T @ A(0, 0, 1)); am = 1.9 * np.interp(t, [0, 0.12, 0.45, 0.85, 1], [0.12, 0.35, 1.0, 0.7, 0.05])
        for m in (-1, 1): I = range(2, n, 2); vo = [P[i] + U_[i] * m * am[i] * (1.0 if i % 4 < 2 else 0.62) + D[i] * am[i] * 0.6 for i in I]; Gr = np.stack([np.array([P[i] + (v - P[i]) * k for i, v in zip(I, vo)]) for k in np.linspace(0, 1, 6)], 1); g.posa('ap%d%d' % (s_, m), graella(Gr if m > 0 else Gr[::-1]), '#f3e6cc', rev='#e2cfae', w=0.8, plec=0, amb=1.25)
        g.posa('an%d' % s_, tubm(P, np.linspace(0.6, 0.22, n), 8), N_.OCR, w=0.75)

def roc(g, T):
    R = H('roc'); q = lambda *v: C + T @ A(*v); buit = caixa(q(0.6, 1.6, 7.4), (4.6, 3.0, 3.4), 1.1, T); s = cares(rugos(ovoide(C, (8.9, 8.6, 8.7)), 0.12, 1.2, 3), 3.0, 0.42, 7); g.posa('bola', treu(s, buit), R.PED, w=1.25, res=0.15, rev=R.NEG, pell=lambda V, N: (lambda b, m: b + (hexa(R.MOL) - b) * m[:, None])(taques(R.PED, R.PED2, 2.6, 0.2, 4, 0.12)(V, N), st(0.55, 0.68, N[:, 1] + 0.42 * soroll3(V * 0.55, 8))))
    g.posa('fons', caixa(q(0.6, 1.6, 3.9), (5.0, 3.4, 0.4), 0.2, T), '#0c1714', w=0, pla=1, res=0.16); al = np.array([(-2.0, 1.45), (0.2, 0.55), (1.75, -0.45), (1.3, -1.15), (-0.5, -1.0), (-1.7, -0.1)]) * 0.98
    for x in (-1, 1): p = q(0.6 + 2.1 * x, 1.8, 5.4); g.posa('ull%d' % x, placa([(a * -x, b) for a, b in al][::1 if x < 0 else -1], 0.3, p, T, r=0.06), R.LL2, w=0, emet=1, res=0.07, ombra=0); g.glow(p + T @ A(0, 0, 1.4), 4.4, R.LL, 0.75)
    g.fanal(q(0, 1, 9), R.LL, 0.9, 9.0); t = np.linspace(0.8, 3.6 * np.pi, 70); Sp = np.array([toca(s, q(0.6 + 0.15 * a * np.sin(a), -4.4 + 0.15 * a * np.cos(a), 0), T @ A(0, 0, -1))[0] for a in t]); g.posa('esp', tubm(Sp, 0.34, 7), R.LL, w=0.35, emet=1, ombra=0, res=0.1); g.glow(q(0.6, -4.4, 8), 4.4, R.LL, 0.42)
    b = q(-1.4, 7.8, 0); C2 = corba([b, b + A(-0.5, 1.6, 0), b + A(0.2, 3.4, 0)], pas=6); g.posa('tronc', tubm(C2, np.linspace(1.5, 0.8, len(C2)), 9), R.FUS, w=0.95); e = C2[-1]; copa = U(ovoide(e + A(0, 1.2, 0), (4.0, 2.9, 3.4)), ovoide(e + A(-3.0, -0.2, 0.4), (2.6, 2.1, 2.3)), ovoide(e + A(3.0, 0.2, 0.4), (2.8, 2.2, 2.4)), k=0.5)
    g.posa('copa', rugos(rugos(copa, 0.8, 1.7, 6), 0.4, 0.7, 8), R.FUL, w=1.15, res=0.15, pell=lambda V, N: (lambda f, k: (hexa(R.FUL2) + (hexa(R.FUL) - hexa(R.FUL2)) * f[:, None]) + (hexa('#a9c65a') - hexa(R.FUL)) * k[:, None] * 0.8)(st(-0.5, 0.25, N[:, 1] + 0.5 * soroll3(V * 0.8, 3)), st(0.62, 0.8, N[:, 1] + 0.6 * soroll3(V * 0.9, 8))))

def cremallot(g, T):
    K = H('cremallot'); q = lambda *v: C + T @ A(*v); R = np.random.default_rng(4); rg = []
    for i in range(11): a = 2 * np.pi * i / 11 + R.uniform(-0.15, 0.15); L = R.uniform(4, 9); P = [q(np.sin(a) * 8.0 * np.sin(np.radians(e)), 7.8 * np.cos(np.radians(e)), np.cos(a) * 8.0 * np.sin(np.radians(e))) for e in np.linspace(26, 26 + L * 8, 6)]; rg += [con(P[j], P[j + 1], 0.95, 0.95) for j in range(5)] + [esfera(P[-1], 1.25)]
    cara = lambda x, y, z=0: q(0.5 + x, -0.2 + y, 7.6 + z); al = np.array([(-1.9, 1.6), (0.2, 0.7), (1.7, -0.5), (1.2, -1.5), (-0.6, -1.2), (-1.7, -0.1)]) * 1.05; ulls = [placa([(x * -s, y) for x, y in al][::1 if s < 0 else -1], 4.0, cara(2.6 * s, 1.2, -1), T, r=0.1) for s in (-1, 1)]
    bo = [(-3.2, 0.4), (-2.0, -0.1), (-1.5, 0.5), (-0.7, -0.35), (0.1, 0.35), (0.8, -0.35), (1.5, 0.45), (2.1, -0.1), (3.2, 0.6), (2.5, -1.3), (0.9, -2.1), (-1.0, -2.1), (-2.5, -1.4)]; boca = placa([(x, y) for x, y in bo][::-1], 4.0, cara(0, -2.6, -1.4), T, r=0.08); cos = U(ovoide(C, (8.0, 7.8, 7.9)), torn([(0, 5.6), (5.4, 5.6), (5.0, 8.2), (4.2, 8.6), (0, 8.0)], C, T), *rg, k=0.5)
    g.posa('bola', treu(cos, *ulls, boca, k=0.12), K.CER, w=1.25, res=0.14, rev='#ffcf6a', pell=lambda V, N: (lambda C_, d: C_ + (hexa('#ffb040') - C_) * st(5.4, 2.6, d)[:, None] * 0.75)(K.cera(5, 8, 18)(V, N), np.linalg.norm((V - cara(0, -0.4)) * A(0.72, 0.9, 1), axis=1)))
    g.posa('dins', ovoide(q(0.5, -0.8, 1.2), (6.0, 5.4, 4.6), T), '#ffc24a', w=0, emet=1, ombra=0, res=0.2, pell=lambda V, N: (lambda d: hexa('#fff8dc') + (hexa('#ffb53a') - hexa('#fff8dc')) * st(1.0, 3.4, d)[:, None] + (hexa('#e0641a') - hexa('#ffb53a')) * st(3.2, 5.6, d)[:, None])(np.linalg.norm((V - q(0.5, -0.4, 5.4)), axis=1))); g.glow(cara(0, -0.4, 1.4), 7.0, K.LL, 0.55); g.fanal(cara(0, -1, 4.0), K.LL, 0.8, 8.0)
    top = q(0, 7.8, 0); flama3(g, 'fl', top + T @ A(0, 0, 1.4), 9.5, K.FOC, 1.15, -0.28); g.glow(top + A(0, 3.6, 1), 9.5, K.LL, 0.5); g.fanal(top + A(0, 2.5, 3), K.LL, 1.0, 11.0)

def pescallunes(g, T):
    P_ = H('pescallunes'); q = lambda *v: C + T @ A(*v); s = ovoide(C, (7.9, 7.6, 7.7)); g.posa('cos', s, P_.HAB, w=1.1, res=0.16, pell=lambda V, N: (lambda b, L: np.where(((L[:, 1] > -2.6) & (L[:, 2] > 2))[:, None], hexa(P_.PELL2), b))(drap(P_.HAB, P_.HAB2, 4)(V, N), (V - C) @ T)); corda(g, 'faixa', np.array([C + T @ A(7.7 * np.sin(a), -4.0, 7.5 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 49)]), 0.75, P_.CORD, 1.1, w=0.85)
    P_.lluna(g, q(-5.4, 3.6, -6.0), rot((0, 0, 1), -18) @ rot((0, 1, 0), 12), 9.4); TB = T @ rot((1, 0, 0), -8); bh = q(0, 2.9, 0.2); g.posa('bar', rugos(torn([(0, 0.6), (9.6, -1.2), (10.0, -0.7), (6.4, 2.6), (3.0, 6.4), (0.5, 9.4), (0, 9.6)], bh, TB, ang=lambda a, r, y: 1 + 0.02 * np.sin(a * 5 + 1) * (r > 6)), 0.07, 0.9, 5), P_.PALL, w=1.2, res=0.14, pell=lambda V, N: (lambda L: (lambda a, r: hexa(P_.PALL) + (hexa(P_.PALL2) - hexa(P_.PALL)) * np.clip(st(0.2, 0.9, np.cos(a * 26)) * 0.45 + st(0.35, 0.8, np.sin(r * 3.4)) * 0.5, 0, 1)[:, None])(np.arctan2(L[:, 0], L[:, 2]), np.hypot(L[:, 0], L[:, 2])))((V - bh) @ TB))
    g.posa('cint', torn([(0, 2.0), (7.3, 2.0), (5.9, 4.0), (0, 4.2)], bh, TB), '#a83f3c', w=0.9, res=0.13); g.posa('casc', esfera(bh + TB @ A(0, 9.9, 0), 1.1), P_.OR, w=0.85, brill=0.55, res=0.09)
    for x in (-1, 1): p, n = toca(s, q(0.6 + 2.1 * x, 0.9, 0), T @ A(0, 0, -1)); g.posa('ull%d' % x, ovoide(p + n * 0.1, (0.8, 0.85, 0.3), base(T @ A(0, 1, 0), n)), '#fff6d0', w=0.4, emet=1, res=0.06, ombra=0); g.glow(p + n * 0.7, 2.4, P_.LL, 0.45); ce = corba([q(0.6 + 0.7 * x, 1.5, 7.9), q(0.6 + 2.3 * x, 2.3, 7.7), q(0.6 + 4.6 * x, 1.2, 6.6)], pas=6); g.posa('ce%d' % x, tubm(ce, np.interp(np.linspace(0, 1, len(ce)), [0, 0.3, 1], [0.6, 0.95, 0.15]), 8), P_.BAR, w=0.85)
    ba = U(*[tub(list(corba([q(x, -2.4, z), q(x * 1.1, -2.4 - l * 0.45, z + 0.9), q(x * 0.8 + 0.5, -2.4 - l, z)], pas=5)[::2]), [1.6, 1.9, 1.6, 1.1, 0.7, 0.15], k=0.3) for x, l, z in ((-3.4, 5.0, 6.6), (-1.4, 6.6, 7.6), (0.7, 7.6, 8.0), (2.8, 6.4, 7.4), (4.6, 4.8, 6.2))], k=0.35); g.posa('barba', ba, P_.BAR, w=1.1, res=0.13, pell=drap(P_.BAR, P_.BAR2, 6)); [g.raya([toca(ba, q(x + 0.25 * np.sin(k), -4.0 - k, 0), T @ A(0, 0, -1), 60)[0] for k in np.linspace(0, 3.6, 6)], 0.4, marge=1.0) for x in (-0.6, 1.2, 2.8)]
    for x in (-1, 1): mu = corba([q(0.6 + 0.3 * x, -2.2, 9.2), q(0.6 + 2.4 * x, -2.4, 9.0), q(0.6 + 4.8 * x, -4.4, 7.4)], pas=7); g.posa('mus%d' % x, tubm(mu, np.interp(np.linspace(0, 1, len(mu)), [0, 0.4, 1], [0.8, 1.15, 0.12]), 9), P_.BAR, w=0.9)
    g.posa('nas', ovoide(q(0.6, -1.4, 8.9), (1.5, 1.2, 1.3), T), '#ee9d78', w=0.95, res=0.09)

def escuder(g, T):
    """El castell, plegat: una torre rodona amb la porta encesa i el ratolí a dalt."""
    E = H('escuder'); q = lambda *v: C + T @ A(*v); s = ovoide(C, (8.5, 8.0, 8.4)); arc = lambda r, h_: [(-r, -h_)] + [(-r * np.cos(a), h_ * 0.25 + r * np.sin(a)) for a in np.linspace(0, np.pi, 11)] + [(r, -h_)]; por = lambda x, y, z=0: q(0.6 + x, -1.0 + y, 7.6 + z)
    g.posa('bola', treu(s, placa(arc(3.0, 3.2)[::-1], 4.0, por(0, 0, 0), T, r=0.05)), E.FER, w=1.25, res=0.14, brill=0.3, pell=E.ferro(6)); g.posa('fosc', caixa(por(0, 0, -3.0), (4.0, 4.6, 0.4), 0.1, T), '#ffb648', w=0, emet=1, pla=1, ombra=0, res=0.2, pell=lambda V, N: hexa('#fff3c0') + (hexa('#f08a2a') - hexa('#fff3c0')) * st(0.5, 4.2, np.linalg.norm(V - por(0, -0.4, -3), axis=1))[:, None])
    for x in (-1.5, 0.0, 1.5): g.posa('re%d' % int(x * 10), con(por(x, -3.4, -0.4), por(x, 3.4, -0.4), 0.3, 0.3), E.NEG, w=0, res=0.08)
    for y in (-1.4, 1.0): g.posa('rh%d' % int(y * 10), con(por(-3.0, y, -0.35), por(3.0, y, -0.35), 0.3, 0.3), E.NEG, w=0, res=0.08)
    g.posa('arc', tubm(np.array([toca(s, por(x * 1.12, y * 1.08, 0), T @ A(0, 0, -1))[0] for x, y in corba(arc(3.0, 3.2), pas=3)]), 0.75, 8), E.OR, w=0.95, brill=0.4); g.glow(por(0, 0, 0.6), 6.0, E.LL, 0.5); g.fanal(por(0, -1, 4.0), E.LL, 0.5, 7.0)
    g.posa('cer', tubm(np.array([C + T @ A(7.6 * np.sin(t), 3.8, 7.5 * np.cos(t)) for t in np.linspace(0, 2 * np.pi, 57)]), 0.6, 9), E.OR, w=0.8, brill=0.5); tc = q(0, 5.6, 0); g.posa('tor', torn([(0, 0), (5.6, 0), (5.2, 1.4), (6.0, 2.6), (6.1, 3.4), (0, 3.4)], tc, T), E.FER, w=1.15, brill=0.3, res=0.14, pell=E.ferro(8)); E.merlets(g, 't', tc + T @ A(0, 3.1, 0), T, 5.4, 1.3, 8, alt=2.0)
    E.ratoli(g, tc + T @ A(0, 3.6, 0.6), T @ rot((0, 1, 0), 8), 1.05); [g.posa('rma%d' % x, ovoide(tc + T @ A(2.9 * x, 4.4, 4.9), (1.0, 0.85, 0.95)), E.PEL, w=0.85, res=0.09) for x in (-1, 1)]
    cinta_vent(g, 'cua0', [q(-6.6, 3.8, -2.0), q(-9.6, 5.4, -2.6), q(-12.0, 3.8, -3.0), q(-14.6, 5.4, -3.2)], 1.9, E.VERM, E.VERM2, 1)

def escuder_sol(g, T):
    E = H('escuder'); q = lambda *v: C + T @ A(*v); g.posa('bola', rugos(ovoide(C + A(0, -0.4, 0), (7.4, 7.0, 7.2)), 0.09, 1.1, 3), E.PEL, w=1.15, res=0.14, pell=drap(E.PEL, E.PEL2, 4)); E.ratoli(g, q(0.2, -3.2, 3.0), T @ rot((0, 1, 0), 6) @ rot((1, 0, 0), 4), 1.62)
    bufanda(g, C + A(0, -4.6, 0.8), T @ rot((0, 0, 1), 8) @ rot((1, 0, 0), 10), 6.7, E.VERM, E.VERM2, 1.45); P = corba([q(-3.6, -6.0, -2.0), q(-7.0, -7.8, -2.6), q(-10.6, -6.6, -3.0), q(-12.8, -8.0, -3.2)], pas=9); g.posa('cua', tubm(P, np.linspace(1.0, 0.3, len(P)), 10), E.ROS, w=0.9)

def carter(g, T):
    """El corb, arrufat dins les ales, amb la carta que li crema al bec."""
    K = H('carter'); q = lambda *v: C + T @ A(*v); s = ovoide(C, (8.1, 7.9, 8.0)); g.posa('bola', rugos(s, 0.10, 1.4, 3), K.PL, w=1.2, res=0.14, pell=K.plo(4)); f = lambda x, y: toca(s, q(x, y, 0), T @ A(0, 0, -1))
    for x in (-1, 1):
        for i, (y, l) in enumerate(((1.6, 7.0), (-0.4, 7.4), (-2.4, 6.6))): a = q(5.4 * x, y + 1.0, 2.4 - 0.4 * i); g.posa('pl%d%d' % (x, i), con(a, a + T @ A(2.6 * x * (1 if x > 0 else 1.5), -0.30 * l - 0.6 * i, -l * 0.7), 2.5, 0.5), K.PL, w=1.0, res=0.14, pell=K.plo(7 + i))
    pb = lambda V, N: hexa(K.BEC) + (hexa(K.BEC2) - hexa(K.BEC)) * st(0.0, 0.4, soroll3(V * 0.5, 4))[:, None] * 0.7; P = corba([q(0.6, 0.4, 5.0), q(0.7, 0.4, 9.6), q(0.8, -1.2, 12.8), q(0.8, -4.0, 14.6)], pas=5); g.posa('beci', tub(corba([q(0.6, -1.8, 5.6), q(0.7, -2.3, 8.8), q(0.8, -3.2, 11.6)], pas=4), list(np.linspace(2.0, 0.5, 9)), k=0.4), K.BEC2, w=1.0, res=0.12, pell=pb); be = tub(P, list(np.interp(np.linspace(0, 1, len(P)), [0, 0.4, 0.8, 1], [3.1, 2.5, 1.4, 0.25])), k=0.4); g.posa('becs', be, K.BEC, w=1.2, res=0.13, brill=0.3, pell=pb)
    for x in (-1, 1):
        p, n = f(0.6 + 3.3 * x, 1.7); n = n + T @ A(0.2 * x, 0, 0.1); n /= np.linalg.norm(n); B = base(T @ A(0, 1, 0), n); g.posa('orb%d' % x, ovoide(p - n * 0.2, (2.1, 1.95, 0.7), B), K.PL2, w=0.7, res=0.09); uv = treu(ovoide(p + n * 0.15, (1.55, 1.5, 0.6), B), pla(p + B @ A(0, 0.55, 0), -(B @ A(-0.45 * x, 1, 0)))); g.posa('ull%d' % x, uv, '#ff5a48', w=0.4, emet=1, res=0.06, ombra=0, pell=lambda V, N, p=p, n=n: hexa('#fff0d8') + (hexa('#ff4a3a') - hexa('#fff0d8')) * st(0.35, 1.2, np.linalg.norm(V - p - n * 0.6, axis=1))[:, None]); g.glow(p + n * 0.8, 4.0, K.LL, 0.6)
    TG = T @ rot((0, 0, 1), 7) @ rot((1, 0, 0), -7); gb = q(0.1, 4.4, 0); g.posa('gorra', torn([(0, 0.0), (6.7, 0.0), (6.9, 0.7), (6.7, 2.6), (8.0, 4.4), (7.5, 5.6), (0, 6.4)], gb, TG), K.GOR, w=1.2, res=0.14, pell=drap(K.GOR, K.GOR2, 7)); g.posa('gal', torn([(0, 0.4), (7.05, 0.4), (7.0, 2.0), (0, 2.0)], gb, TG), K.LAC, w=0.9, res=0.12); g.posa('vis', comu(torn([(0, -0.4), (6.6, 0.3), (9.8, -0.9), (9.9, -0.4), (6.6, 1.1), (0, 1.0)], gb + TG @ A(0, 0.1, 1.2), TG @ rot((1, 0, 0), 8)), pla(gb + TG @ A(0, 0, 3.4), TG @ A(0, 0, -1))), '#17151f', w=1.1, brill=0.6, res=0.13)
    k0 = gb + TG @ A(0, 2.6, 7.2); g.posa('cor', tubm(np.array([k0 + TG @ A(1.2 * np.cos(a), 0.15 + 1.05 * np.sin(a), 0.25) for a in np.linspace(0, 2 * np.pi, 25)]), 0.4, 8), K.OR, w=0.7, brill=0.6); g.posa('cor2', con(k0 + TG @ A(0.6, -0.8, 0.3), k0 + TG @ A(2.4, -1.2, 0.35), 0.38, 0.9), K.OR, w=0.7, brill=0.6, res=0.08)
    lp = q(-1.2, -4.8, 11.6); K.carta(g, 'carta', lp, g.R.T @ rot((0, 0, 1), -14) @ rot((0, 1, 0), 8), 1.7, 0.8); g.glow(lp, 7.0, K.LL, 0.4); g.fanal(lp + A(0, 0.6, 1.8), K.LL, 0.7, 6.0)

def fes(v): alt = {'escuder': 40, 'escuder_sol': 37, 'pescallunes': 36, 'cremallot': 37, 'roc': 36}.get(v, 34); g = Figura(gir=-25, cap=0, U=38, y0=alt - 9.0, alt=alt + 1.0); globals()[v](g, rot((0, 0, 1), -6)); return g
NOMS = {'fanaler_bola': 'fanaler', 'guilla_bola': 'guilla', 'arna_bola': 'arna', 'roc_bola': 'roc', 'cremallot_bola': 'cremallot', 'pescallunes_bola': 'pescallunes', 'escuder_bola': 'escuder', 'escuder_sol_bola': 'escuder_sol', 'carter_bola': 'carter'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
