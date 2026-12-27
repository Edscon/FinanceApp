# Equipament (3): el que va al dit i al coll, i el granat. Anells: una serp que es mossega la cua, un d'aigua glaçada, un de trèvol i un de
# calavera. Amulets: una dent de drac, una mitja lluna, una campaneta de plata i una branca de corall. El granat és la moneda rara: un tros
# de pedra vermella en forma d'urpa, amb una brasa a dins.
from peces import *
from fig_icones import *
from fig_icones11 import llisa

AR1, AR2 = '#c3c8d6', '#5d6275'


def banda(g, nom, c, R, r, w, pell, col, gruix=1.15):
    """L'anell: un cercle que es veu de tres quarts, més ample a la part de la pedra."""
    t = np.linspace(0, 2 * np.pi, 73); G = []
    for a in t:
        e = 0.62 + 0.38 * st(-1.0, 1.0, np.array(np.sin(a))); d = np.array([np.cos(a), np.sin(a), 0]); G.append([c + R @ (d * (r + gruix * np.cos(b)) + np.array([0, 0, w * e * np.sin(b)])) for b in np.linspace(0, 2 * np.pi, 17)])
    g.posa(nom, graella(np.array(G)), col, w=1.6, brill=0.8, pell=pell)


def serp():
    g = fig(U=30, gir=-14, cap=14); T = g.R.T; R = T @ rot((0, 1, 0), 36); c = T @ A(-0.4, -3.0, 0); V1, V2 = '#5f9a4c', '#234a28'
    # el cos: dues voltes d'una serp prima que s'agafa la cua
    n = 170; t = np.linspace(0.95 * np.pi, 4.40 * np.pi, n); C = np.array([c + R @ A(8.6 * np.cos(a), 8.6 * np.sin(a), -4.4 + 8.4 * (a - t[0]) / (t[-1] - t[0])) for a in t]); W = np.interp(np.linspace(0, 1, n), [0, 0.12, 0.45, 0.86, 1], [0.25, 1.0, 1.75, 1.9, 1.5])
    def pell(V, N):
        j = np.linalg.norm(V[:, None, :] - C[None, ::2, :], axis=2).argmin(1) * 2; o = taques(V1, V2, 1.6, 0.3, 4)(V, N); q = (V - C[j]); ra = np.abs((q @ (R @ A(0, 0, 1)))) / W[j]; ou = np.sum(q * (C[j] - c), axis=1) < 0; f = (np.sin(j * 0.62) > 0.35) & (ra < 0.62); o = np.where(f[:, None], hexa('#1d3320'), o); return np.where(ou[:, None], hexa('#cfd08a'), o)
    g.posa('co', tubm(C, W, 14), V1, w=1.5, brill=0.55, pell=pell)
    # el cap, alçat, amb els ulls de granat i la llengua
    p = C[-1]; d = C[-1] - C[-5]; d = d / np.linalg.norm(d); D = d * 0.35 + T @ A(-0.75, 0.42, 0.5); D = D / np.linalg.norm(D)
    e = p + D * 2.6; up = T @ A(0, 0.5, 0.86); X = np.cross(D, up); X = X / np.linalg.norm(X); Y = np.cross(X, D); M = np.stack([X, Y, D], 1)
    cap = U(ovoide(e, (3.1, 2.0, 2.9), M), ovoide(e + D * 2.6, (2.0, 1.4, 2.4), M), con(p - D * 0.6, e, 1.5, 1.7), k=1.0); g.posa('ca', cap, V1, w=1.5, res=0.12, brill=0.6, pell=taques('#6ba955', V2, 1.8, 0.3, 6)); g.raya([e + M @ A(-2.4, -0.45, 1.4), e + M @ A(-1.5, -0.5, 3.6), e + M @ A(0, -0.55, 4.6), e + M @ A(1.5, -0.5, 3.6), e + M @ A(2.4, -0.45, 1.4)], 0.5, marge=1.4)
    for s in (-1, 1): g.posa('ul%d' % s, ovoide(e + M @ A(1.7 * s, 0.95, 1.6), (0.75, 0.62, 0.95), M), '#ff3a4a', w=0.8, res=0.08, brill=1.0, emet=0.7)
    L = corba([e + M @ A(0, -0.6, 4.4), e + M @ A(0, -0.8, 6.2), e + M @ A(0.7, -0.2, 7.6)], pas=6); g.posa('ll', tubm(L, np.linspace(0.35, 0.12, len(L)), 7), '#e0384a', w=0.6); L = corba([e + M @ A(0, -0.8, 6.0), e + M @ A(-0.7, -0.6, 7.4)], pas=6); g.posa('l2', tubm(L, np.linspace(0.3, 0.12, len(L)), 7), '#e0384a', w=0.6)
    for i, (x, y, k) in enumerate(((-9.6, 8.2, 0.9), (-11.0, 4.8, 0.55), (10.8, -8.8, 0.7))): g.posa('ve%d' % i, esfera(T @ A(x, y, 3), k), '#a7ea5a', w=0.7, emet=0.6, brill=1.0, res=0.08)
    return g


def neu():
    g = fig(U=30, gir=-14, cap=10); T = g.R.T; R = T @ rot((0, 1, 0), 34); c = T @ A(0.4, -3.6, 0); h = lambda x, y, z=0.0: c + R @ A(x, y, z)
    banda(g, 'an', c, R, 7.6, 2.3, taques(AR1, AR2, 1.8, 0.3, 4, 0.12), AR1)
    # el gebre que puja per la banda
    r = np.random.default_rng(3)
    for i in range(13): a = np.radians(24 + 132 * i / 12); d = R @ A(np.cos(a), np.sin(a), 0); l = 1.6 + 1.6 * np.sin(np.pi * i / 12) * r.uniform(0.7, 1.2); p = c + d * 8.2 + R @ A(0, 0, r.uniform(-1.4, 1.6)); g.posa('ge%d' % i, cares(con(p, p + d * l + R @ A(0, 0, r.uniform(-0.6, 0.9)), 0.85, 0.08), 0.8, 0.12, i), '#d8f4ff', w=0.8, res=0.09, brill=0.9, emet=0.25)
    # la pedra: un cristall de glaç de sis cares amb un floc a dins
    o = h(0, 8.6, 0)
    for s in (-1, 0, 1): g.posa('ur%d' % s, con(h(3.0 * s, 7.6, 1.8), h(3.2 * s, 10.8, 3.4), 0.7, 0.4), AR1, w=0.9, res=0.1, brill=0.8)
    D = R @ rot((1, 0, 0), 16); pts = [(5.0 * np.cos(a), 5.4 * np.sin(a)) for a in np.radians([90, 150, 210, 270, 330, 390])]; g.posa('pe', placa(pts, 3.4, o + D @ A(0, 4.4, 1.0), D, r=0.1, bisell=1.7), '#7fd2f2', w=1.6, res=0.11, brill=1.0, emet=0.35, pell=lambda V, N: hexa('#4aa9da') + (hexa('#c6f0ff') - hexa('#4aa9da')) * st(-4.5, 5.5, (V - o - D @ A(0, 4.4, 1.0)) @ (T @ A(-0.5, 0.86, 0)) + 1.3 * soroll3(V * 0.7, 3))[:, None])
    q = o + D @ A(0, 4.4, 3.0)
    for i in range(3): a = np.radians(30 + 60 * i); v = D @ A(np.cos(a), np.sin(a), 0); g.raya([q - v * 2.7, q + v * 2.7], 0.6, marge=2.0)
    for i, (x, y, k) in enumerate(((-9.6, 10.6, 0.8), (10.4, 11.4, 0.6), (11.0, 2.6, 0.5), (-10.6, 1.4, 0.45))): g.posa('es%d' % i, placa(estel(4, 1.9 * k, 0.5 * k), 0.15, T @ A(x, y, 2), T, r=0.05), '#e8fbff', w=0.4, emet=1, res=0.07)
    g.glow(q, 8.0, '#7fdcff', 0.38)
    return g


def trevol():
    g = fig(U=30, gir=-14, cap=10); T = g.R.T; R = T @ rot((0, 1, 0), 34); c = T @ A(0.4, -4.0, 0); h = lambda x, y, z=0.0: c + R @ A(x, y, z)
    banda(g, 'an', c, R, 7.4, 2.5, metall('#e2ae4c', OR2, 5), OR)
    for i in range(7): a = np.radians(205 + 22 * i); g.raya([h((8.6) * np.cos(a), 8.6 * np.sin(a), z) for z in (-1.0, 0, 1.0)], 0.5, marge=1.2)
    D = R @ rot((1, 0, 0), 18); o = h(0, 11.6, 1.2); g.posa('ba', torn([(0, -1.6), (2.4, -1.6), (3.6, 0.2), (3.0, 0.9), (0, 0.9)], h(0, 7.8, 0), R), OR2, w=1.2, res=0.11, brill=0.7, pell=metall('#d9a648', '#7a521e', 4))
    # el trèvol de quatre fulles, d'esmalt, amb la vora d'or
    for i in range(4):
        E = D @ rot((0, 0, 1), 45 + 90 * i); cor = llisa([(0, 0), (-2.2, 1.6), (-3.0, 3.8), (-1.7, 5.2), (0, 4.4), (1.7, 5.2), (3.0, 3.8), (2.2, 1.6)], [0, 4]); g.posa('vo%d' % i, placa([(x * 1.16, y * 1.08) for x, y in cor], 1.0, o + E @ A(0, 0.0, 0), E, r=0.3), OR, w=1.3, res=0.11, brill=0.8, pell=metall('#ffd97a', OR2, i)); g.posa('fu%d' % i, placa([(x * 0.9, y * 0.9 + 0.35) for x, y in cor], 0.8, o + E @ A(0, 0, 0.85), E, r=0.4, bisell=0.5), '#4fae52', w=0.8, res=0.1, brill=0.8, pell=taques('#5cc05c', '#2b7136', 1.6, 0.3, 4 + i)); g.raya([o + E @ A(0, 0.9, 1.75), o + E @ A(0, 3.7, 1.75)], 0.5, marge=1.0)
    g.posa('ce', esfera(o + D @ A(0, 0, 1.4), 1.15), OR, w=0.9, res=0.09, brill=1.0)
    for i, (x, y, k) in enumerate(((-9.8, 12.0, 0.8), (10.4, 12.4, 0.6), (11.2, 1.0, 0.5))): g.posa('es%d' % i, placa(estel(4, 1.9 * k, 0.5 * k), 0.15, T @ A(x, y, 2), T, r=0.05), '#fff3c4', w=0.4, emet=1, res=0.07)
    return g


def calavera():
    g = fig(U=30, gir=-14, cap=10); T = g.R.T; R = T @ rot((0, 1, 0), 34); c = T @ A(0.4, -4.4, 0); h = lambda x, y, z=0.0: c + R @ A(x, y, z)
    banda(g, 'an', c, R, 7.4, 2.6, taques('#8c8ea0', '#3e3f4d', 1.8, 0.32, 4, 0.12), '#8c8ea0')
    # dos ossos fan de base i la calavera hi seu a sobre, amb els ulls encesos
    for s in (-1, 1): os(g, 'os%d' % s, h(-4.8 * s, 6.4, 1.0), h(4.8 * s, 9.6, 1.4), 0.9, BO, w=1.0, cap=1.7, res=0.1)
    crani(g, 'k', h(0, 11.2, 2.2), T @ rot((0, 1, 0), 24), 1.16, BO, w=1.5, ull='#ff4a3a', fons='#1c0f12', ang=6, dents=6, pell=taques(BO, BO2, 2.0, 0.3, 5))
    g.glow(h(0, 11.6, 6.0), 5.5, '#ff4a3a', 0.35)
    return g


def penjoll(g, q, a, w=0.62, col='#6d4a30', col2='#33200f', ample=9.4, dalt=13.0):
    """El cordó: dues tires que pugen de l'anella i es perden per dalt."""
    for s in (-1, 1): L = corba([a, q(3.0 * s, 8.4, -1), q(ample * 0.82 * s, dalt - 1.0, -2), q(ample * 0.55 * s, dalt + 1.2, -3), q(0, dalt + 1.4, -3.4)], pas=9); corda(g, 'co%d' % s, L, w, col, w=0.8, pell=taques(col, col2, 1.4, 0.3, 3))


def dent():
    g = fig(U=33, gir=-14, cap=6); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); penjoll(g, q, q(0, 6.4, 0))
    # la dent: gruixuda, corbada, amb una esquerda per on surt el foc que encara hi queda
    P = corba([q(0.2, 4.0, 0), q(1.9, -1.0, 0.8), q(1.4, -6.6, 1.0), q(-2.0, -12.0, 0.6), q(-4.8, -14.2, 0.2)], pas=11); m = len(P); t = np.linspace(0, 1, m); W = 4.6 * (1 - t ** 1.9) + 0.14
    F = np.array([q(x, y, 6) for x, y in ((0.6, 1.4), (2.4, -1.0), (1.0, -3.0), (2.6, -5.0), (0.8, -7.4), (0.6, -9.6))]); S0 = np.array([(a, b) for a, b in zip(F, F[1:])]); S0 = np.concatenate([S0, [(q(1.0, -3.0, 6), q(-1.6, -4.4, 6)), (q(2.4, -1.0, 6), q(4.4, -0.2, 6))]])
    def pell(V, N):
        j = np.linalg.norm(V[:, None] - P[None], axis=2).argmin(1); o = taques('#f3e7cb', '#c3a271', 2.4, 0.3, 4)(V, N); o = o + (hexa('#8a5a34') - o) * (0.75 * st(0.36, 0.0, t[j]))[:, None]
        x = (V @ T)[:, :2]; a, b = (S0[:, 0] @ T)[:, :2], (S0[:, 1] @ T)[:, :2]; u = np.clip(((x[:, None] - a) * (b - a)).sum(2) / ((b - a) ** 2).sum(1), 0, 1); d = np.linalg.norm(x[:, None] - a - (b - a) * u[..., None], axis=2).min(1) + 9 * (((V - P[j]) @ T)[:, 2] < 0)
        o = o + (hexa('#a5381a') - o) * st(1.05, 0.55, d)[:, None]; o = o + (hexa('#ff7a26') - o) * st(0.62, 0.34, d)[:, None]; return o + (hexa('#ffe9a0') - o) * st(0.34, 0.12, d)[:, None]
    g.posa('de', tub(list(P[::3]), list(W[::3]), 0.2), '#efe3c4', w=1.7, res=0.12, brill=0.6, pell=pell, emet=0.18)
    d = P[0] - P[4]; d = d / np.linalg.norm(d); g.posa('vi', con(P[0] - d * 1.2, P[0] + d * 2.2, 5.05, 3.6), OR2, w=1.5, res=0.13, brill=0.7, pell=metall('#d9a648', '#7a521e', 4)); g.posa('vj', anella(P[0] - d * 0.9, 5.1, 0.65, d), OR, w=1.0, brill=0.8); g.posa('an', anella(q(0, 7.2, 0), 1.7, 0.6, T @ A(0.4, 0, 1)), OR, w=1.0, brill=0.8)
    for i in range(5): a = np.radians(-64 + 32 * i); v = T @ A(np.sin(a), 0, np.cos(a)); reblo(g, 'rb%d' % i, P[0] + d * 0.4 + v * 4.5, v, OR, 0.6, 0.5)
    g.glow(q(1.4, -4.0, 5), 8.0, '#ff7a26', 0.4)
    for i, (x, y, k) in enumerate(((7.6, -2.0, 0.7), (6.4, -9.0, 0.5), (-5.8, -5.4, 0.55))): g.posa('gu%d' % i, ovoide(q(x, y, 2), (0.7 * k, 1.3 * k, 0.7 * k), T @ rot((0, 0, 1), -20)), '#ffb347', w=0.6, emet=1, res=0.07); g.glow(q(x, y, 2), 1.8 * k, '#ff8a2a', 0.5)
    return g


def lluna_():
    g = fig(U=33, gir=-14, cap=6); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); penjoll(g, q, q(0, 6.8, 0), col='#5a5a78', col2='#2a2a3c'); R = T @ rot((0, 0, 1), 0); o = q(-0.6, -4.2, 0)
    # la mitja lluna de plata, gravada, amb una gota de llum penjada a dins
    N_ = 26; a = np.radians(np.linspace(52, 308, N_)); ext = [(9.2 * np.cos(t), 9.2 * np.sin(t)) for t in a]; cx, rr = 3.7, 7.35; b0 = np.arctan2(ext[-1][1], ext[-1][0] - cx); b1 = np.arctan2(ext[0][1], ext[0][0] - cx); b0 = b0 % (2 * np.pi); inn = [(cx + rr * np.cos(t), rr * np.sin(t)) for t in np.linspace(b0, b1, N_)][1:-1]
    g.posa('ll', placa(ext + inn, 1.7, o, R, r=0.5, bisell=1.1), AR1, w=1.7, res=0.13, brill=1.0, pell=taques('#d3dcec', '#76809c', 2.6, 0.32, 5, 0.14))
    for i, (x, y, k) in enumerate(((-6.6, 2.6, 1.0), (-7.0, -2.4, 0.75), (-4.6, -6.4, 0.9), (-4.4, 6.0, 0.6))): g.raya([o + R @ A(x + k * np.cos(t), y + k * np.sin(t), 2.2) for t in np.linspace(0, 5.4, 12)], 0.45, marge=1.0)
    g.posa('an', anella(q(0, 7.0, 0), 1.6, 0.55, T @ A(0.4, 0, 1)), AR1, w=1.0, brill=0.8); p, z = q(0.0, 5.6, 0), q(-0.4, 4.4, 0.6); g.posa('ba', con(p, z, 1.0, 1.3), AR1, w=0.9, res=0.1, brill=0.8)
    g.raya([o + R @ A(3.6, 7.6, 0.6), o + R @ A(3.6, 3.4, 0.8)], 0.5, marge=1.0); g.posa('fi', con(o + R @ A(3.4, 8.4, 0.4), o + R @ A(3.4, 2.4, 0.8), 0.28, 0.28), AR1, w=0.5, res=0.08); c = o + R @ A(3.4, -1.0, 0.8); g.posa('go', U(esfera(c, 2.2), con(c + T @ A(0, 0.8, 0), c + T @ A(0, 3.8, 0), 1.6, 0.12), k=0.6), '#bfe6ff', w=1.2, res=0.11, brill=1.0, emet=0.75, pell=lambda V, N: hexa('#6fb6ea') + (hexa('#f4fdff') - hexa('#6fb6ea')) * st(-2.0, 2.4, (V - c) @ (T @ A(-0.6, 0.6, 0.5)))[:, None])
    g.glow(c, 6.5, '#9adcff', 0.5)
    for i, (x, y, k) in enumerate(((9.8, 1.6, 0.8), (8.6, -9.6, 0.6), (-10.6, 6.6, 0.55))): g.posa('es%d' % i, placa(estel(4, 1.9 * k, 0.5 * k), 0.15, q(x, y, 2), T, r=0.05), '#eefaff', w=0.4, emet=1, res=0.07)
    return g


def campaneta():
    g = fig(U=33, gir=-14, cap=8); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); B = T @ rot((0, 0, 1), -12); o = q(0.4, -3.6, 0); h = lambda x, y, z=0.0: o + B @ A(x, y, z); penjoll(g, q, q(0, 7.4, 0), col='#8e3a4c', col2='#4a1822')
    P = [(0, -8.6), (7.4, -8.6), (8.2, -8.0), (7.6, -6.6), (6.0, -3.6), (5.4, 0.4), (4.9, 3.6), (3.4, 6.2), (1.4, 7.4), (0, 7.6)]; cos = torn(P, o, B)
    g.posa('ca', treu(cos, ovoide(h(0, -9.6, 0), (6.4, 3.0, 6.4), B), k=0.2), AR1, w=1.7, res=0.14, brill=1.0, rev='#33364a', pell=taques('#cfd6e6', '#6a7088', 2.4, 0.32, 5, 0.14)); g.posa('vo', aro(h(0, -8.0, 0), 7.2, 8.4, 0.7, B, 0.3), AR1, w=1.1, res=0.12, brill=0.8)
    for i, y in enumerate((-4.4, 2.2)): r_ = (6.5, 5.3)[i]; g.posa('ri%d' % i, anella(h(0, y, 0), r_, 0.42, B @ A(0, 1, 0)), OR, w=0.8, brill=0.8)
    # un cor gravat i el batall
    k = 0.92; cor = [(1.6 * k * np.sin(t) ** 3 * 1.25, k * (1.3 * np.cos(t) - 0.5 * np.cos(2 * t) - 0.2 * np.cos(3 * t)) * 1.25) for t in np.linspace(0, 2 * np.pi, 33)[:-1]]; p, n = toca(cos, h(0.3, -1.0, 30), B @ A(0, 0, -1)); g.posa('cr', placa(cor[::-1], 0.45, p - n * 0.05, B @ rot((1, 0, 0), -8), r=0.25, bisell=0.3), '#d2344a', w=0.9, res=0.09, brill=0.9, emet=0.25)
    g.posa('ba', U(esfera(h(1.2, -10.6, 1.0), 1.9), con(h(0.2, -5.0, 0), h(1.2, -10.4, 1.0), 0.5, 0.6), k=0.3), OR, w=1.2, res=0.1, brill=0.9, pell=metall('#ffd97a', OR2, 4)); g.posa('an', anella(h(0, 8.8, 0), 1.7, 0.6, T @ A(0.4, 0, 1)), AR1, w=1.0, brill=0.8)
    for s in (-1, 1):
        for i, r_ in enumerate((10.4, 12.6)): L = [h(0, -4.0, 0) + B @ A(r_ * np.cos(a) * s, r_ * np.sin(a) * 0.9, 1) for a in np.radians(np.linspace(-30, 12, 9))]; g.posa('on%d%d' % (s, i), tubm(np.array(L), np.interp(np.linspace(0, 1, 9), [0, 0.5, 1], [0.06, 0.42, 0.06]), 8), '#f6e9c0', w=0.6, emet=0.7)
    return g


def corall():
    g = fig(U=33, gir=-14, cap=6); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); penjoll(g, q, q(0, 6.6, 0)); C1, C2 = '#d63a42', '#7a1426'; pl = taques('#e04a4e', C2, 1.6, 0.32, 4, 0.16)
    br = [([(0, 4.6, 0), (0.4, 0.4, 0), (-0.6, -4.2, 0.4), (0.6, -9.0, 0.6), (-0.4, -13.8, 0.4)], 2.3, 0.7), ([(0.3, 0.8, 0), (3.6, -1.4, 1), (6.4, -1.0, 1.4), (9.2, 1.6, 1.2)], 1.7, 0.6), ([(5.6, -1.2, 1.2), (7.8, -3.6, 1.6), (8.6, -6.6, 1.4)], 1.25, 0.5), ([(-0.5, -3.6, 0.4), (-3.8, -4.8, 1), (-6.6, -3.2, 1.2), (-8.2, 0.2, 0.8)], 1.7, 0.6), ([(-5.2, -4.2, 1.2), (-7.4, -6.6, 1.4), (-7.6, -9.6, 1.2)], 1.25, 0.5), ([(0.5, -8.4, 0.6), (3.4, -10.2, 1.2), (5.0, -13.2, 1.0)], 1.35, 0.5), ([(-0.2, -10.6, 0.4), (-2.6, -11.8, 1.0), (-3.6, -14.0, 1.0)], 1.0, 0.45)]
    s = None
    for P, a, b in br: L = corba([q(*p) for p in P], pas=5); t = tub(list(L), list(np.linspace(a, b, len(L))), 0.3); s = t if s is None else U(s, t, k=0.8); s = U(s, esfera(L[-1], b * 1.5), k=0.4)
    g.posa('co', rugos(s, 0.14, 0.9, 5), C1, w=1.6, res=0.13, brill=0.7, pell=pl)
    g.posa('vi', con(q(0, 3.6, 0), q(0, 6.2, 0), 2.9, 2.0), AR1, w=1.4, res=0.12, brill=0.8, pell=taques(AR1, AR2, 1.6, 0.3, 4)); g.posa('vj', anella(q(0, 3.8, 0), 2.95, 0.5, T @ A(0, 1, 0)), OR, w=0.9, brill=0.8); g.posa('an', anella(q(0, 7.4, 0), 1.6, 0.55, T @ A(0.4, 0, 1)), AR1, w=1.0, brill=0.8)
    g.glow(q(0, -5, 4), 10, '#ff5a5a', 0.2)
    for i, (x, y, k) in enumerate(((10.6, -9.4, 0.7), (-10.8, -5.6, 0.55), (-3.4, 1.4, 0.45))): g.posa('es%d' % i, placa(estel(4, 1.9 * k, 0.5 * k), 0.15, q(x, y, 4), T, r=0.05), '#ffe6d8', w=0.4, emet=1, res=0.07)
    return g


def granat():
    g = fig(U=30, gir=-14, cap=8); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); G1, G2, G3 = '#a3122e', '#3a0412', '#f0455a'
    def tros(n, P, W, f, s):
        P = corba([q(*p) for p in P], pas=8); m = len(P); t = np.linspace(0, 1, m); w = np.interp(t, *zip(*W)); k = 6; C = []
        TT = np.gradient(P, axis=0); TT /= np.linalg.norm(TT, axis=1)[:, None]; u = T @ A(0, 0.2, 1.0)
        J = np.linspace(0, m - 1, f).astype(int); r = np.random.default_rng(s); V, F, K = [], [], []
        for a, j in enumerate(J):
            x = np.cross(u, TT[j]); x /= np.linalg.norm(x); y = np.cross(TT[j], x); C.append([P[j] + (x * np.cos(b) + y * np.sin(b) * 0.82) * w[j] * r.uniform(0.86, 1.12) for b in np.linspace(0, 2 * np.pi, k + 1)[:-1] + 0.35 * (a % 2) + 0.3])
        for a in range(len(J) - 1):
            for b in range(k):
                p00, p01, p10, p11 = C[a][b], C[a][(b + 1) % k], C[a + 1][b], C[a + 1][(b + 1) % k]
                for tri in ((p00, p11, p01), (p00, p10, p11)): V += list(tri); F.append([len(V) - 3, len(V) - 2, len(V) - 1])
        V = np.array(V); F = np.array(F); N = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]; cen = V[F].mean(1); near = np.linalg.norm(cen[:, None] - P[None], axis=2).argmin(1); fl = np.sum(N * (cen - P[near]), axis=1) < 0; F[fl] = F[fl][:, ::-1]; N[fl] *= -1; NN = np.zeros_like(V); NN[F.ravel()] = np.repeat(N, 3, 0)
        L = T @ A(-0.55, 0.62, 0.56)
        def pell(V_, N_): l = np.clip(N_ @ L, -1, 1); o = hexa(G2) + (hexa(G1) - hexa(G2)) * st(-0.7, 0.35, l)[:, None]; o = o + (hexa(G3) - o) * (0.85 * st(0.45, 0.95, l))[:, None]; e = np.linalg.norm(V_[:, None] - P[None], axis=2); j = e.argmin(1); return o + (hexa('#ff5a4a') - o) * (0.55 * st(0.55, 0.05, np.abs(t[j] - 0.26)) * st(0.2, 0.9, l + 0.5))[:, None]
        g.posa(n, Malla(V, F, NN), G1, w=1.6, brill=0.9, emet=0.10, pell=pell)
    # l'urpa grossa i dos trossos petits que hi creixen
    tros('a', [(-5.4, -8.6, 0), (-6.4, -1.6, 0.6), (-2.6, 5.6, 0.8), (4.2, 9.6, 0.4), (10.8, 9.2, 0)], [(0, 3.4), (0.16, 5.0), (0.42, 4.5), (0.74, 2.5), (1, 0.12)], 6, 3)
    tros('b', [(-1.6, -9.0, 3.0), (1.6, -5.4, 4.2), (6.0, -3.4, 4.4), (10.4, -4.0, 3.6)], [(0, 2.4), (0.25, 3.3), (0.65, 2.1), (1, 0.1)], 5, 5)
    tros('c', [(-7.0, -8.6, 2.0), (-10.0, -6.4, 2.6), (-11.6, -2.4, 2.4)], [(0, 2.2), (0.35, 2.2), (1, 0.1)], 4, 7)
    g.glow(q(-4.6, -2.6, 6), 7.5, '#ff2a4a', 0.30)
    for i, (x, y, k) in enumerate(((-10.4, 7.0, 0.9), (9.6, 2.8, 0.7), (5.6, -10.6, 0.5))): g.posa('es%d' % i, placa(estel(4, 2.0 * k, 0.5 * k), 0.15, q(x, y, 5), T, r=0.05), '#ffe0d4', w=0.4, emet=1, res=0.07)
    return g


NOMS = {'ic_eq_serp': 'serp', 'ic_eq_neu': 'neu', 'ic_eq_trevol': 'trevol', 'ic_eq_calavera': 'calavera', 'ic_eq_dent': 'dent', 'ic_eq_lluna': 'lluna_', 'ic_eq_campaneta': 'campaneta', 'ic_eq_corall': 'corall', 'ic_granat': 'granat'}
def fes(v): return globals()[v]()
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
