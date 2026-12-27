# El Boter: feia bótes per a un celler que es va quedar sense gent. Una nit de fred es va ficar dins de la millor que havia fet, i ja no n'ha volgut sortir: el vi que hi queda crema i no s'acaba mai.
import sys
from heroi import *
FUS, FUS2, FUS3, FER, FER2, VI, VI2, LL, PELL, PELL2, BAR, BAR2, LLAU, CAM, CAM2, BOT, PANT = '#b0733c', '#6c4022', '#d59a58', '#6d7180', '#3a3c4a', '#ff4a62', '#b01e3c', '#ff5a5a', '#e2a07a', '#b06a50', '#b4562a', '#6e2c18', '#dfae50', '#d8cbb0', '#a0917c', '#4a342c', '#53465e'
fusta_ = lambda s, e=(0.9, 0.22, 0.9): taques(FUS, FUS2, 2.6, 0.24, s, 0.16, e)

def dogues(c, T, n=15, s=2):
    """Color de les dogues d'una bóta: cada una amb el seu to, la veta amunt i avall i la junta fosca."""
    to = np.random.default_rng(s).uniform(-0.28, 0.42, n); base_ = fusta_(s)
    def pell(V, N):
        L = (V - c) @ T; a = (np.arctan2(L[:, 0], L[:, 2]) / (2 * np.pi) * n) % n; i = a.astype(int) % n; f = a - np.floor(a); C = base_(V, N); t = to[i][:, None]
        C = np.where(t > 0, C + (hexa(FUS3) - C) * t, C + (hexa(FUS2) - C) * -t); return C + (hexa('#3a2014') - C) * (np.clip(1 - np.minimum(f, 1 - f) / 0.07, 0, 1) * 0.85)[:, None]
    return pell

def tapa(g, c, T, r=7.6, k=1.0):
    """La tapa d'una bóta, de barret: tres posts, un cèrcol i el tap de suro."""
    p1 = fusta_(9, (0.25, 1, 1.2))
    def pell(V, N): x = ((V - c) @ T)[:, 0]; C = p1(V, N); return C + (hexa('#3a2014') - C) * (np.clip(1 - np.abs(np.mod(x + 1.7 * k, 3.4 * k) - 1.7 * k) / (0.16 * k), 0, 1) * 0.9)[:, None]
    g.posa('tapa', torn([(0, 0), (r - 0.3, 0), (r - 0.3, 1.5 * k), (0, 1.7 * k)], c, T), FUS, w=1.15, res=0.14, pell=pell); g.posa('tcer', torn([(r - 0.7, -0.25 * k), (r + 0.25, -0.25 * k), (r + 0.25, 1.35 * k), (r - 0.7, 1.35 * k)], c, T), FER, w=1.0, brill=0.35, res=0.13, pell=taques(FER, FER2, 1.4, 0.2, 4)); g.posa('suro', torn([(0, 1.4 * k), (1.25 * k, 1.4 * k), (1.55 * k, 3.1 * k), (1.35 * k, 3.4 * k), (0, 3.4 * k)], c + T @ A(1.2 * k, 0, -0.8 * k), T), '#c99a68', w=0.85, res=0.1, pell=taques('#c99a68', '#94663c', 0.8, 0.2, 5))

def cap_boter(g, cc, T, cara='', k=1.0, dalt=4.2):
    h = lambda *v: cc + T @ (A(*v) * k); cap = U(ovoide(cc, (4.7 * k, 4.4 * k, 4.4 * k), T), ovoide(h(0, -1.6, 1.0), (4.2 * k, 3.0 * k, 3.8 * k), T), k=0.8 * k); g.posa('cap', cap, PELL, w=1.0, res=0.13, pell=drap(PELL, PELL2, 3, 0.5)); [g.posa('ore%d' % s, ovoide(h(4.8 * s, -0.2, -0.4), (0.9 * k, 1.5 * k, 1.1 * k), T), PELL, w=0.85, res=0.1) for s in (-1, 1)]
    g.posa('nas', U(ovoide(h(0.1, -0.5, 5.1), (1.75 * k, 1.5 * k, 1.6 * k), T), con(h(0, 1.4, 3.9), h(0.1, -0.2, 5.0), 0.8 * k, 1.2 * k), k=0.6 * k), '#e0705a', w=0.95, res=0.1, pell=drap('#ea8064', '#c04c48', 4, 0.6, 0.1, 0.5))
    ulls(g, cap, h, T, 2.0, 0.95, '#ffd9c0', LL, (0.95 * k, 0.62 * k), -10 if cara != 'f' else 14, 2.6 * k, 1.0 if cara != 'f' else 0.5, blanc='#fff0dc')
    for s in (-1, 1): ce = corba([h(0.6 * s, 1.5 if cara != 'f' else 2.4, 4.6), h(2.2 * s, 2.3, 4.7), h(4.3 * s, 2.5 if cara != 'f' else 1.6, 3.6)], pas=6); g.posa('ce%d' % s, tubm(ce, np.interp(np.linspace(0, 1, len(ce)), [0, 0.4, 1], [0.6, 0.85, 0.15]) * k, 8), BAR, w=0.85, pell=drap(BAR, BAR2, 4))
    ble = []   # barba curta i ampla, de flocs, que cau per damunt de la vora
    for i, (x, l, z) in enumerate(((-4.2, 3.8, 0.6), (-2.9, 5.4, 2.4), (-1.3, 6.8, 3.4), (0.4, 7.2, 3.7), (2.0, 6.4, 3.2), (3.4, 5.0, 2.0), (4.4, 3.6, 0.4))): P = [h(x * 0.9, -2.0, z), h(x * 1.12, -2.0 - l * 0.45, z + 1.3), h(x * 1.0 + 0.4 * np.sin(i * 2.2), -2.0 - l, z + 1.6)]; ble.append(tub(P, [1.9 * k, 1.5 * k, 0.15], k=0.3))
    g.posa('barba', U(*ble, k=0.35), BAR, w=1.1, res=0.14, pell=drap(BAR, BAR2, 6, 0.55, 0.0, 0.4))
    if cara in ('a', 'f'): g.posa('boca', ovoide(h(0.1, -3.5, 4.9), (1.5 * k, 1.0 * k, 0.8 * k), T), '#4a1420', w=0.7, res=0.09)
    bigoti(g, lambda *v: h(v[0], v[1] - 1.7, v[2] + 5.2), T, '#c4632e', BAR2, k, 0.9 if cara != 'f' else -0.4)
    if dalt: tapa(g, h(-0.2, dalt, 0.2), T @ rot((0, 0, 1), 9) @ rot((1, 0, 0), 9), 7.6 * k, k)
    return h

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=66, y0=49, alt=55.5); o = cosse(pose); incl = tria(pose, q=2, a=-7, f=10, c=-3, d=4)
    botes(g, pose, (2.8, 6.6 + o[1], 0), BOT, 1.85, 2.4, 3.8, 4.4, PANT, r=(2.6, 2.0), doblec='#6a5146')
    TB = rot((0, 0, 1), incl) @ rot((1, 0, 0), 3); c = A(0, 13.4, 0) + o * 0.8; q = lambda *v: c + TB @ A(*v); ro = lambda y: np.interp(y, [-8.4, -4.6, -0.4, 3.6, 8.2], [6.6, 8.0, 8.6, 8.3, 7.1])
    cos = torn([(0, -8.4)] + [(ro(y), y) for y in np.linspace(-8.4, 8.2, 12)] + [(6.1, 8.2), (5.8, 6.0), (0, 6.0)], c, TB, ang=lambda a, r, y: 1 + 0.012 * np.cos(a * 15) * (r > 5)); g.posa('bota', cos, FUS, w=1.25, res=0.15, pell=dogues(c, TB))
    for i, y in enumerate((-6.6, -3.6, 4.0, 6.9)): g.posa('cer%d' % i, torn([(ro(y - 0.75) - 0.5, y - 0.75), (ro(y - 0.75) + 0.32, y - 0.75), (ro(y + 0.75) + 0.32, y + 0.75), (ro(y + 0.75) - 0.5, y + 0.75)], c, TB), FER, w=0.95, brill=0.35, res=0.13, pell=taques(FER, FER2, 1.6, 0.2, 4 + i)); a = np.radians(24 - 12 * i); d = A(np.sin(a), 0, np.cos(a)); reblo(g, 'rb%d' % i, q(*(d * (ro(y) + 0.4) + A(0, y, 0))), TB @ d, '#a9adba', 0.42)
    # la dogua esberlada, amb el vi que crema a dins
    p, n = toca(cos, q(-2.7, 0.4, 0), TB @ A(0, 0, -1)); B = base(TB @ A(0, 1, 0), n); E_ = [(-0.6, 3.0), (0.5, 2.5), (0.15, 1.5), (1.15, 0.7), (0.6, -0.3), (1.0, -1.5), (0.1, -2.9), (-0.5, -1.7), (-0.15, -0.7), (-1.05, 0.2), (-0.45, 1.3)]; g.posa('esb', placa(E_, 0.22, p + n * 0.12, B, r=0.03), VI, w=0.95, emet=1, ombra=0, res=0.07, pell=lambda V, N: hexa('#ffb0a0') + (hexa(VI) - hexa('#ffb0a0')) * st(0.3, 1.9, np.linalg.norm(V - p, axis=1))[:, None]); g.glow(p + n, 5.4, LL, 0.55); g.fanal(p + n * 3.0, LL, 0.7, 9.0)
    # l'aixeta de llautó, que degota
    p, n = toca(cos, q(1.8, -1.4, 0), TB @ A(0, 0, -1)); d = n + A(0, -0.12, 0); d /= np.linalg.norm(d); g.posa('ax0', con(p - d, p + d * 3.2, 1.15, 0.9), LLAU, w=0.9, brill=0.55, res=0.1); e = p + d * 3.0; g.posa('ax1', con(e, e + A(0, -1.9, 0.2), 0.95, 0.7), LLAU, w=0.85, brill=0.55, res=0.09); g.posa('ax2', con(e, e + A(0, 1.7, 0), 0.42, 0.42), LLAU, w=0.75, brill=0.5, res=0.08); g.posa('ax3', con(e + A(-1.4, 1.9, 0), e + A(1.4, 1.9, 0), 0.5, 0.5), LLAU, w=0.8, brill=0.5, res=0.08); b = e + A(0, -2.2, 0.2)
    if pose == 'a': g.posa('raig', tubm(corba([b, b + A(0.3, -1.8, 0.5), b + A(0.45, -4.0, 0.9), A(b[0] + 0.5, 0.5, b[2] + 1.2)], pas=7), np.interp(np.linspace(0, 1, 22), [0, 0.4, 1], [0.55, 0.8, 0.5]), 9), VI, w=0.7, emet=0.9, ombra=0)
    for i, (y, r) in enumerate(((-1.2, 0.5), (-3.4, 0.36)) if pose != 'a' else ()): g.posa('go%d' % i, U(esfera(b + A(0, y, 0), r), con(b + A(0, y, 0), b + A(0, y + r * 2.2, 0), r * 0.8, 0.05), k=0.1), VI, w=0.6, emet=1, ombra=0, res=0.06)
    g.glow(b + A(0, -1.4, 0.5), 3.0, LL, 0.45)
    # camisa a les espatlles i els tirants de cuir que aguanten la bóta
    pit = U(ovoide(q(0, 8.0, 0), (6.2, 3.4, 5.4), TB), k=0); g.posa('pit', pit, CAM, w=1.0, res=0.15, pell=drap(CAM, CAM2, 6))
    for s in (-1, 1): P = corba([q(4.6 * s, 6.6, 5.6), q(4.6 * s, 9.6, 4.8), q(4.3 * s, 11.6, 1.4), q(4.4 * s, 10.4, -3.0)], pas=8); g.posa('tir%d' % s, cinta(P, 1.7, np.array([[0.15 * s, 0.5, 0.85]] * len(P)), 0.45), '#6e4428', w=0.95); p = q(4.6 * s, 6.4, 6.0); g.posa('bt%d' % s, ovoide(p, (0.75, 0.75, 0.4), TB), LLAU, w=0.7, brill=0.55, res=0.07)
    cc = q(0.1, 14.2, 1.4) + o * 0.3; T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -8), f=rot((0, 0, 1), 14), c=rot((0, 0, 1), -6), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 5) @ rot((1, 0, 0), tria(pose, q=6, a=3, f=-7, c=8, d=8)); cap_boter(g, cc, T, pose)
    # el mall de boter: un tros de soca amb dos cèrcols
    pm = drap(CAM, CAM2, 12); sh = q(6.2, 8.4, 0.6); co, m, d = gest(pose, q=((11.6, 15.6, 2.8), (13.6, 16.2, 8.0), (0.30, 1, -0.10)), a=((12.4, 24.4, 0.6), (12.6, 30.4, 3.6), (0.72, 1, 0.20)), f=((12.4, 16.6, 1.0), (16.0, 15.6, 5.0), (0.95, 0.35, 0.1)), c=((11.4, 15.2, 2.0), (13.2, 15.4, 7.2), (0.36, 1, -0.10)), d=((11.8, 15.8, 3.6), (13.6, 16.8, 8.6), (0.24, 1, -0.10))); co, m = co + o, m + o; d /= np.linalg.norm(d)
    g.posa('manec', con(m - d * 5.0, m + d * 9.6, 0.85, 0.75), '#8a5c34', w=1.0, res=0.13, pell=fusta_(12)); t_ = m + d * 10.2; X = np.cross(d, A(0.25, 0, 1)); X /= np.linalg.norm(X); Bm = base(X, d); g.posa('mall', torn([(0, -5.4), (3.0, -5.4), (3.5, -5.0), (3.2, -2.0), (3.15, 2.0), (3.5, 5.0), (3.0, 5.4), (0, 5.4)], t_, Bm), FUS, w=1.2, res=0.14, pell=lambda V, N: np.where((np.abs((V - t_) @ X) > 5.2)[:, None], taques('#e0b070', '#a87440', 1.3, 0.2, 5)(V, N), fusta_(14, (0.4, 0.8, 0.8))(V, N)))
    for i, y in enumerate((-3.4, 3.4)): g.posa('mc%d' % i, torn([(2.8, y - 0.65), (3.72, y - 0.65), (3.72, y + 0.65), (2.8, y + 0.65)], t_, Bm), FER, w=0.9, brill=0.35, res=0.12, pell=taques(FER, FER2, 1.3, 0.2, 8 + i))
    agafa(g, '1', -1, sh, co, m, d, 0.85, PELL2, CAM, 1.45, (2.7, 2.6, 2.4, 2.9), '#5a4c40', pm)
    # la gerra, plena
    sh = q(-6.2, 8.4, 0.6); co, m, d = gest(pose, q=((-11.8, 14.0, 2.4), (-11.4, 16.4, 7.2), (-0.12, 1, 0)), a=((-12.6, 17.0, 1.4), (-14.4, 20.4, 5.8), (-0.3, 1, 0)), f=((-12.0, 14.6, 1.4), (-14.0, 17.4, 4.8), (-0.75, 1, 0)), c=((-11.6, 13.8, 3.2), (-11.0, 15.8, 8.0), (-0.05, 1, 0)), d=((-12.0, 14.0, 1.6), (-11.8, 16.6, 6.4), (-0.18, 1, 0))); co, m = co + o, m + o; d /= np.linalg.norm(d); Bg = base(d, (0.2, 0, 1)); gc = m + Bg @ A(-3.7, 0, 0.6); v = lambda *w: gc + Bg @ A(*w)
    g.posa('ger', torn([(0, -3.0), (2.7, -3.0), (2.5, 0), (2.8, 3.0), (2.2, 3.0), (2.0, 1.6), (0, 1.6)], gc, Bg, ang=lambda a, r, y: 1 + 0.02 * np.cos(a * 11)), FUS, w=1.05, res=0.11, pell=dogues(gc, Bg, 11, 6)); [g.posa('gc%d' % i, torn([(2.2, y - 0.4), (2.92, y - 0.4), (2.92, y + 0.4), (2.2, y + 0.4)], gc, Bg), FER, w=0.8, brill=0.35, res=0.1) for i, y in enumerate((-1.9, 1.9))]
    g.posa('nansa', tubm(corba([v(2.4, 2.0, 0), v(3.7, 2.0, -0.6), v(3.7, -1.8, -0.6), v(2.4, -1.9, 0)], pas=7), 0.55, 9), FER, w=0.8, brill=0.3); g.posa('vi', ovoide(v(0, 2.7, 0), (2.2, 0.7, 2.2), Bg), VI, w=0.6, emet=0.9, ombra=0, res=0.09)
    for i, (x, y, r) in enumerate(((-1.1, 3.4, 0.9), (0.5, 3.8, 1.1), (1.6, 3.2, 0.7))): g.posa('esc%d' % i, esfera(v(x, y, 0.4), r), '#ffd0c8', w=0.7, emet=0.6, ombra=0, res=0.08)
    g.glow(v(0, 3.2, 1), 4.6, LL, 0.5); agafa(g, '2', 1, sh, co, m, d, 0.55, PELL2, CAM, 1.35, (2.7, 2.6, 2.4, 2.9), '#5a4c40', drap(CAM, CAM2, 13))
    return g

NOMS = {'boter': '', 'boter_a': 'a', 'boter_f': 'f', 'boter_c': 'c', 'boter_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
