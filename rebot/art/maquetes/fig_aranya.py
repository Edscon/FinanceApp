# L'Aranya: fa mitja amb agulles d'os. Diu que és un jersei; qui hi entra no en surt.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-24, cap=9); NEG, NEG2, MAR, SEDA, OS, LL = '#3b3039', '#594853', '#b05a34', '#efe8da', '#dccfb4', '#ff6a2a'
    # ventre enorme amb la marca
    ab = ovoide((0, 14.4, -6.4), (8.6, 9.0, 8.4), rot((1, 0, 0), -14)); mc = np.array([(-2.6, 0.6), (-2.7, 2.2), (-1.8, 3.7), (0, 4.3), (1.8, 3.7), (2.7, 2.2), (2.6, 0.6), (1.5, -0.2), (1.4, -1.6), (0.5, -1.8), (0, -1.2), (-0.5, -1.8), (-1.4, -1.6), (-1.5, -0.2)])
    from maq import _poli
    def pa(V, N):
        x, y = V[:, 0], V[:, 1] - 17.4; f = (_poli(x.astype(f4), y.astype(f4), mc) < 0) & (V[:, 2] > -8)
        for s in (-1, 1): f &= np.hypot((x - 1.15 * s) / 0.85, (y - 1.6) / 0.95) > 1
        f &= ~((np.abs(x) < 0.32) & (np.abs(y - 0.35) < 0.45)); t = st(0.1, 0.4, soroll3(V / 1.4, 5))[:, None]; o = hexa(NEG) * (1 - t) + hexa(NEG2) * t; return np.where(f[:, None], hexa('#c4532f'), o)
    g.posa('ventre', rugos(ab, 0.18, 0.7, 4), NEG, w=1.2, res=0.17, brill=0.25, pell=pa); R = np.random.default_rng(6)
    for i in range(34):
        a, b = R.uniform(-3.1, 3.1), R.uniform(-0.2, 1.3); d = A(np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)); p, n = toca(ab, (0, 14.4, -6.4), -d)
        if abs(p[0]) < 3.4 and p[2] > -4: continue
        g.posa('pel%d' % i, con(p - n * 0.2, p + n * 1.3 + A(0, -0.7, 0), 0.42, 0.05), NEG2, w=0.55, res=0.12)
    # cos i cap
    cap = U(ovoide((0, 8.6, 2.2), (5.0, 4.2, 5.0)), ovoide((0, 9.6, 5.6), (4.3, 3.7, 3.4)), k=1.4); g.posa('cap', rugos(cap, 0.12, 0.7, 5), NEG, w=1.1, res=0.14, pell=taques(NEG, NEG2, 1.4, 0.2, 7, 0.2)); f = lambda x, y: toca(cap, (x, y, 0), (0, 0, -1))
    for s in (-1, 1):
        p, n = f(1.75 * s, 10.2); B = base((0, 1, 0), n + A(0.05 * s, 0.05, 0.5)); g.posa('ug%d' % s, ovoide(p + B @ A(0, 0, 0.1), (1.35, 1.35, 0.8), B), LL, w=0.7, emet=0.75, res=0.1); g.posa('un%d' % s, ovoide(p + B @ A(0.05, -0.35, 0.8), (0.34, 0.5, 0.2), B), '#2a0c08', w=0, emet=1, res=0.05); g.posa('ub%d' % s, ovoide(p + B @ A(-0.45, 0.5, 0.75), (0.34, 0.22, 0.15), B), '#fff0d8', w=0, emet=1, res=0.05)
        g.posa('ulle%d' % s, anella(p + B @ A(0, -0.1, 1.0), 1.85, 0.2, B[:, 2]), '#c79d4a', w=0.55, brill=0.6); s < 0 and g.glow(p + B @ A(0, 0, 1), 3.4, '#ff5a2a', 0.42)
        for k, (x, y, r) in enumerate(((3.5, 11.0, 0.62), (1.0, 12.4, 0.6), (2.6, 12.5, 0.52))): p2, n2 = f(x * s, y); g.posa('up%d%d' % (s, k), ovoide(p2, (r, r, r * 0.6), base((0, 1, 0), n2)), LL, w=0.55, emet=0.85, res=0.08)
        g.posa('que%d' % s, U(con(f(1.1 * s, 7.8)[0] + A(0, 0, -0.4), (1.25 * s, 5.6, 9.4), 1.3, 0.95), k=0), NEG2, w=0.85, res=0.12); g.posa('ull%d' % s, tubm(corba([(1.25 * s, 5.6, 9.4), (1.3 * s, 4.0, 9.8), (0.6 * s, 2.7, 9.4)], pas=7), np.linspace(0.62, 0.06, 15), 9), OS, w=0.7, brill=0.4)
    p0, _ = f(0, 10.2); g.posa('pont', con(A(-0.3, 10.3, p0[2] + 1.0), A(0.3, 10.3, p0[2] + 1.0), 0.18, 0.18), '#c79d4a', w=0.5, res=0.07)
    # sis potes a terra
    for s in (-1, 1):
        for k, (kx, ky, kz, tx, tz) in enumerate(((9.4, 17.4, -6.6, 14.6, -8.6), (11.4, 14.8, -0.6, 16.4, 1.6), (9.4, 11.8, 5.6, 13.6, 9.6))):
            P = corba([(3.0 * s, 8.4, 0.4 + 1.4 * k), ((kx * 0.62) * s, ky * 0.72 + 2.6, kz * 0.6), (kx * s, ky, kz), ((kx + tx) * 0.52 * s, ky * 0.45, (kz + tz) / 2), (tx * s, 0.25, tz)], pas=8); r = np.interp(np.linspace(0, 1, len(P)), [0, 0.4, 0.5, 0.75, 1], [1.05, 0.9, 1.05, 0.62, 0.14]); g.posa('pt%d%d' % (s, k), tubm(P, r, 10), NEG, w=0.95, pell=lambda V, N, q=P[16]: hexa(NEG) + (hexa(MAR) - hexa(NEG)) * st(1.9, 1.3, np.linalg.norm(V - q, axis=1))[:, None])
            for i in range(6, len(P) - 4, 4): t = P[i + 1] - P[i]; t /= np.linalg.norm(t); n = np.cross(t, A(0, 0, 1)); n /= np.linalg.norm(n); g.raya([P[i] + n * r[i] * 0.9 * s * -1, P[i] + n * (r[i] + 0.9) * s * -1 + t * 0.5], 0.22, marge=1.2)
    # les dues de davant fan mitja
    A1, A2 = A(-3.4, 6.2, 14.6), A(3.6, 6.4, 14.2); X = A(0.1, 7.6, 14.8)
    for s, h_, tip in ((-1, A1, A(4.4, 12.6, 14.6)), (1, A2, A(-4.2, 12.8, 14.8))):
        P = corba([(2.6 * s, 8.0, 5.4), (7.4 * s, 9.4, 9.0), (6.6 * s, 5.6, 12.8), h_], pas=8); g.posa('pm%d' % s, tubm(P, np.interp(np.linspace(0, 1, 25), [0, 0.45, 1], [1.0, 0.95, 0.5]), 10), NEG, w=0.95, pell=lambda V, N, q=P[9]: hexa(NEG) + (hexa(MAR) - hexa(NEG)) * st(1.9, 1.3, np.linalg.norm(V - q, axis=1))[:, None]); d = tip - h_; d /= np.linalg.norm(d); a = h_ - d * 1.8; g.posa('ag%d' % s, con(a, tip, 0.56, 0.16), OS, w=0.6, emet=0.25, brill=0.4, res=0.09); g.posa('bo%d' % s, esfera(a, 0.72), OS, w=0.65, brill=0.4, res=0.09)
        for k in (-1, 1): dit(g, 'ds%d%d' % (s, k), [h_ + A(-0.4 * s, 0.4 * k, -0.5), h_ + A(0.2 * s, 0.75 * k, 0.45), h_ + A(0.55 * s, 0.15 * k, 0.5)], 0.42, 0.24, NEG2, w=0.65)
    # la xarxa que va sortint
    u = np.linspace(-1, 1, 6); w_ = np.linspace(0, 1, 6); G = np.array([[A(0.1 + 3.1 * a * (1 - 0.12 * b), 7.4 - 6.0 * b + 0.4 * np.cos(a * 2), 15.0 + 0.7 * np.sin(b * 3) + 0.35 * np.sin(a * 5 + b * 3)) for b in w_] for a in u]); GG = fina(G, 3)
    for i in range(G.shape[0]): g.posa('fv%d' % i, tubm(corba(G[i], pas=4), 0.27, 6), SEDA, w=0.17, emet=0.35)
    for j in range(G.shape[1]): g.posa('fh%d' % j, tubm(corba(G[:, j] + A(0, 0, 0.1), pas=4), 0.27, 6), SEDA, w=0.17, emet=0.35)
    # capdell
    cp = A(9.6, 2.7, 13.4); bl = esfera(cp, 2.7); g.posa('cap_', bl, SEDA, w=0.95, res=0.13)
    for i in range(8): a = i * 0.7; n = A(np.sin(a), 0.6 * np.cos(a * 1.7), np.cos(a)); B = base((0, 1, 0) if abs(n[1]) < 0.8 else (1, 0, 0), n); g.raya([cp + B @ A(2.4 * np.cos(t), 2.4 * np.sin(t), 1.2) * 1.0 for t in np.linspace(0, 6.2, 30)], 0.22, marge=0.35)
    g.posa('fil', tubm(corba([cp + A(-1.6, 2.0, 0.8), (6.6, 6.6, 14.6), (4.0, 7.2, 14.8), (2.8, 7.2, 15.0)], pas=8), 0.15, 6), SEDA, w=0.4); return g

NOMS = {'aranya': 0}
if __name__ == '__main__': fes().fes('aranya')
