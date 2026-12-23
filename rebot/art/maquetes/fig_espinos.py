# L'Espinós: dormia a la farga quan li va caure a sobre la caixa dels claus. Des d'aleshores ningú no l'abraça, i ja li va bé.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-32, cap=8); PEL, PEL2, PAN, FE, FE2, FOC = '#5d463a', '#3d2d29', '#b99a74', '#7d7882', '#524d58', '#ff8a2a'
    cos = ovoide((0, 8.8, 0.6), (6.6, 8.0, 6.2)); g.posa('cos', rugos(cos, 0.14, 0.8, 4), PAN, w=1.1, res=0.18, pell=lambda V, N: (lambda t: hexa('#8d6e50') * (1 - t) + hexa(PAN) * t)(st(0.30, 0.62, N[:, 2] + 0.14 * soroll3(V / 1.1, 5))[:, None]))
    R = np.random.default_rng(3)
    for i in range(16): x, y = R.uniform(-3.8, 3.8), R.uniform(3.4, 10.0); p, n = toca(cos, (x, y, 0), (0, 0, -1)); g.raya([p, p + A(0.12 * x, -1.0, 0.1)], 0.24, marge=0.6)
    # caputxa de punxes: el pelatge fosc d'on surten els claus
    C, E = A(0, 12.6, -1.4), A(8.0, 10.4, 7.6); man = treu(ovoide(C, E), ovoide((0, 8.6, 8.4), (5.9, 11.4, 7.4)), k=0.8); g.posa('mantell', rugos(comu(man, pla((0, 1.4, 0), (0, -1, 0)), 0.3), 0.18, 0.7, 8), PEL2, w=1.05, res=0.18)
    # cap petit, morro llarg, molt mal humor
    c = A(0.2, 14.6, 4.6); T = rot((0, 0, 1), 4) @ rot((1, 0, 0), 14 if v == 0 else -12); h = lambda *q: c + T @ A(*q)
    cap = U(ovoide(h(0, 0.4, -0.8), (4.4, 4.2, 4.2), T), con(h(0, -0.7, 2.4), h(0, -1.2, 8.0), 2.3, 0.85), k=1.5); cap = U(cap, *[con(h(0.7 * s, 0.8 if v == 0 else 0.5, 3.4), h(3.5 * s, 2.2 if v == 0 else 2.8, 1.9), 0.8, 0.55) for s in (-1, 1)], k=0.5)
    if v:
        cap = treu(U(cap, con(h(0, -3.0, 0.8), h(0, -4.4, 5.0), 1.9, 0.95), k=0.9), ovoide(h(0, -2.75, 4.9), (1.6, 1.15, 3.3), T @ rot((1, 0, 0), 14)), k=0.25); g.posa('gola', ovoide(h(0, -2.7, 3.2), (1.55, 1.1, 1.2), T), FOC, w=0, emet=1, res=0.1); g.glow(h(0, -2.7, 5.6), 3.0, FOC, 0.4)
        for s in (-1, 1): g.posa('dt%d' % s, con(h(0.75 * s, -1.75, 6.2), h(0.72 * s, -2.8, 6.3), 0.34, 0.05), '#efe3c8', w=0.5, res=0.07); g.posa('db%d' % s, con(h(0.62 * s, -4.0, 5.0), h(0.6 * s, -3.0, 5.2), 0.32, 0.05), '#efe3c8', w=0.5, res=0.07)
    else: g.raya([toca(cap, h(x, -2.0 - 0.05 * x * x, 0), T @ A(0, 0, -1))[0] for x in np.linspace(-1.5, 1.5, 12)], 0.4, marge=0.8)
    cp = lambda V, N: (lambda t, u: (hexa(PAN) * (1 - t) + hexa(PEL) * t) * (1 - u) + hexa(PEL2) * u)(st(0.4, 1.6, np.abs(((V - c) @ T)[:, 1] - 0.2 + 0.18 * np.abs(((V - c) @ T)[:, 0])) * -1 + 2.0 - 0.10 * ((V - c) @ T)[:, 2] + 0.4 * soroll3(V, 3))[:, None], st(5.2, 6.6, ((V - c) @ T)[:, 2])[:, None]); g.posa('cap', rugos(cap, 0.08, 0.8, 3), PAN, w=1.05, res=0.13, rev='#2a1512', pell=cp)
    g.posa('nas', ovoide(h(0, -0.95, 8.7), (1.15, 1.0, 1.0), T), '#211a1e', w=0.85, brill=0.7, res=0.1)
    for s in (-1, 1):
        p, n = toca(cap, h(2.0 * s, 0.25, 0), T @ A(0, 0, -1)); B = base(T @ A(0, 1, 0), n); g.posa('con%d' % s, ovoide(p - B @ A(0, 0, 0.05), (1.25, 0.9, 0.35), B @ rot((0, 0, 1), 16 * s)), '#1c1012', w=0, pla=1, res=0.08); g.posa('ull%d' % s, ovoide(p + B @ A(0, -0.05, 0.3), (0.72, 0.52, 0.2), B), '#ffb03a', w=0, emet=1, res=0.06); g.glow(p + B @ A(0, 0, 1), 2.2, '#ff7a2a', 0.4)
        g.posa('or%d' % s, treu(ovoide(h(4.0 * s, 2.6, -0.6), (1.3, 1.5, 0.9), T), ovoide(h(4.0 * s, 2.5, 0.4), (0.75, 0.9, 0.7), T), k=0.2), PEL, w=0.8, res=0.11)
    # claus: ajaguts com una capa, o tots de punta i roents
    n_ = 170 if v == 0 else 130; k = 0
    for i in range(n_):
        y = 1 - 2 * (i + 0.5) / n_; r = np.sqrt(1 - y * y); a = np.pi * (3 - 5 ** 0.5) * i; n0 = A(np.cos(a) * r, y, np.sin(a) * r); p = C + n0 * E * 0.95
        if n0[2] > (0.62 if y > 0.52 else 0.34) or p[1] < (3.4 if v == 0 else 6.4) or (p[2] > 1.0 and p[1] < 16.5 and abs(p[0]) < 6.2): continue
        n = n0 / E; n /= np.linalg.norm(n); k += 1
        if v == 0: t = A(0.25 * np.sign(p[0]), 0.35 if y > 0.55 else -0.55, -1); t = t - n * (t @ n); t /= max(np.linalg.norm(t), 1e-6); d = t + n * R.uniform(0.42, 0.64); L = R.uniform(5.0, 6.6)
        else: d = n + R.normal(size=3) * 0.10; L = R.uniform(6.4, 8.8)
        d /= np.linalg.norm(d); g.posa('clau%d' % i, con(p - d * 0.6, p + d * L, 1.05, 0.10), FE if k % 3 else FE2, w=0.85, brill=0.4, res=0.14)
        if v: q = p + d * L; g.posa('roent%d' % i, con(p + d * L * 0.48, q + d * 0.25, 0.66, 0.11), FOC, w=0.7, emet=1, res=0.11, pell=lambda V, N, q=q, L=L: hexa('#ffe9a0') + (hexa('#f0501a') - hexa('#ffe9a0')) * st(0.1, 0.46, np.linalg.norm(V - q, axis=1) / L)[:, None])
        if v and i % 7 == 0: g.glow(q, 3.2, '#ff7a2a', 0.4)
    # potes i punys
    for s in (-1, 1):
        q = A(4.0 * s, 0, 1.6 + 0.6 * s); Q = rot((0, 1, 0), 22 * s); g.posa('peu%d' % s, U(con(q + A(0, 1.0, -1.0), q + Q @ A(0, 0.75, 2.0), 1.6, 1.15), con(q + A(0, 1.2, -0.8), (3.6 * s, 4.0, 0.8), 1.4, 1.6), k=0.8), PEL2, w=0.95, res=0.14)
        for j in (-1, 0, 1): dit(g, 'dp%d%d' % (s, j), [q + Q @ A(0.75 * j, 0.7, 2.0), q + Q @ A(0.95 * j, 0.75, 3.0), q + Q @ A(1.05 * j, 0.4, 3.7)], 0.55, 0.42, PEL2, '#e6d8bb', w=0.75)
        sh, co, m = (A(5.0 * s, 10.8, 3.4), A(7.6 * s, 7.4, 4.8), A(4.6 * s, 6.4, 8.2)) if v == 0 else (A(5.2 * s, 10.8, 3.4), A(9.4 * s, 8.2, 5.4), A(9.8 * s, 12.4, 8.4)); c1 = puny(g, 'ma%d' % s, m, (1, 0.1, 0.15 * s) if v == 0 else (1, 0, 0.2 * s), m - co, PEL2, 0.3, 0.92, dits=3, w=0.8, ma=s); g.posa('br%d' % s, rugos(tub([sh, co, c1], [1.55, 1.3, 1.05], k=0.6), 0.1, 0.8, 7), '#7b5f47', w=0.95, res=0.13)
    if v: g.glow((0, 14, 2), 15.0, '#ff6a1e', 0.22); g.fanal((-6, 22, 9), '#ff8a3a', 0.5, 9)
    return g

NOMS = {'espinos': 0, 'espinos_fora': 1}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
