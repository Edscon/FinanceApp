# Forats i lava: el que s'obre a terra. Un per lloc, amb la vora feta del mateix que el terra. Mida de mostra: rx 16, ry 12 (lava: 15 i 13).
from sala import *
from fig_sales import PAL

def vora(g, rx, rz, n, fora, cols, sd, gruix=1.3, inclina=9, w=0.62, dins=0.0, alt=0.0):
    """Peces trencades al voltant, una mica vençudes cap a dins."""
    R = np.random.default_rng(sd); T0 = np.cumsum(R.uniform(0.7, 1.3, n)); T0 = T0 / T0[-1] * 2 * np.pi
    for i in range(n):
        a, b = T0[i - 1] - (2 * np.pi if i == 0 else 0) + 0.035, T0[i] - 0.035; t = np.linspace(a, b, 7); ri = R.uniform(0.86, 1.06, 7); rf = 1 + R.uniform(0.6, 1.1) * fora / rx + R.uniform(-0.05, 0.05, 7) * fora / rx * 3
        Q = np.r_[np.c_[np.sin(t) * rx * ri, np.cos(t) * rz * ri], np.c_[np.sin(t) * rx * rf, np.cos(t) * rz * rf][::-1]]; c = Q.mean(0); m = (a + b) / 2; col = cols[i % len(cols)]
        X = rot((np.cos(m), 0, -np.sin(m)), inclina * R.uniform(0.4, 1.2)) @ PLA; P = np.c_[Q[:, 0] - c[0], -(Q[:, 1] - c[1])]; P = P if area(P) > 0 else P[::-1]
        g.posa(g.nom('v_'), cares(rugos(placa(P, gruix, (c[0], alt + R.uniform(-0.2, 0.3), c[1]), X, r=0.18), 0.12, 1.6, sd + i), 2.2, 0.22, sd + i, bloc=True), col[0], w=w, res=0.24, pell=taques(col[0], col[1], 3.2, 0.2, sd + i, 0.16))

def pou_(g, rx, rz, h, c0, c1, tipus='pedra', sd=3):
    """La paret de dins, que es perd a la fosca, i el fons negre."""
    nu, nv = 150, 40; G = np.zeros((nu, nv, 3)); f = lambda t: 1.10 + 0.05 * np.sin(3 * t + sd) + 0.03 * np.sin(7 * t)
    for i, t in enumerate(np.linspace(0, 2 * np.pi, nu)):
        for j, y in enumerate(np.linspace(0.2, -h, nv)): k = f(t) - 0.012 * (-y); G[i, j] = (np.sin(t) * rx * k, y, np.cos(t) * rz * k)
    A0, A1 = hexa(c0), hexa(c1)
    def pell(V, N):
        y = -V[:, 1]; t = np.arctan2(V[:, 0], V[:, 2] * rx / rz); d = st(0.0, 0.8, y / h)[:, None]; n = soroll3(V * 0.6, sd); c = A0 + (A1 - A0) * d
        if tipus == 'pedra': fil = np.floor(y / 3.4); u = (t * 5.2 + 0.5 * (fil % 2)) % 1; j = np.maximum(st(0.10, 0.03, np.abs((y / 3.4) % 1 - 0.5) * 2 - 0.82 + 0.0) * 0, np.where(((y / 3.4) % 1 < 0.13) | (u < 0.07), 1.0, 0.0)); c = c * (1 - 0.72 * j[:, None])
        elif tipus == 'fusta': c = c * (1 - 0.7 * np.where((t * 9) % 1 < 0.08, 1.0, 0.0)[:, None])
        elif tipus == 'metall': c = c * (1 - 0.6 * np.where((y / 4.6) % 1 < 0.1, 1.0, 0.0)[:, None])
        else: c = c * (1 + 0.5 * (n[:, None] - 0.05))
        return c * (1 + 0.25 * n[:, None])
    # només el que es veu per l'obertura: la resta queda sota el terra
    t = np.linspace(0, 2 * np.pi, 73)[:-1]; D = np.array([[(np.sin(a) * rx * 1.12 * q, -h, np.cos(a) * rz * 1.12 * q) for a in t] for q in np.linspace(0.001, 1, 30)]); fons = graella(D, tancat_v=True); m = graella(G, tancat_u=True)
    for n, M_, q in (('fo', fons, dict(col=c1)), ('pa', m, dict(col=c0, pell=pell))): V = M_.V; z = V[:, 2] - V[:, 1]; dins = (V[:, 0] / rx) ** 2 + (z / rz) ** 2 < 1.13 ** 2; F = M_.F[dins[M_.F].all(1)]; col = q.pop('col'); g.posa(n, Malla(V, F, M_.N, M_.C), col, w=0, emet=1, **q)

def N_(pal, sd, U=58, alt=52, y0=26): return Peca(PAL[pal], sd, U=U, alt=alt, y0=y0)
RX, RZ = 16.0, 12.0 / K

def forat(tema):
    """Terra enfonsat."""
    sd = 80 + list(PAL).index(tema); g = N_(tema, sd); p = g.pal; R = g.rg; t1, t2, t3 = p['terra1'], p['terra2'], p['terra3']; m = lambda a, k: mescla(a, '#050407', k)
    if tema in ('cripta', 'campanar', 'fons'): pou_(g, RX, RZ, 17, m(p['paret2'], 0.25), '#050407', 'pedra', sd); vora(g, RX, RZ, 11, 5.0, [(t1, t2), (t2, t3), (mescla(t1, t2, 0.5), t3)], sd)
    elif tema in ('panta', 'vetlla', 'mina'):
        T = {'panta': ('#4a3d2c', '#352b20'), 'vetlla': ('#54412f', '#3a2c22'), 'mina': (t2, t3)}[tema]; pou_(g, RX, RZ, 17, m(T[0], 0.3), '#050407', 'terra', sd); f = lambda a, r, y: 1 + 0.05 * np.sin(3 * a + sd) + 0.03 * np.sin(7 * a + 1)
        g.posa('vo', rugos(aro((0, 0, 0), 15.6, 19.4, 1.1), 0.35, 2.2, sd).deforma(lambda P: P / np.where(np.array([1, 1, 1]) > 0, (1 + 0.05 * np.sin(3 * np.arctan2(P[:, 0], P[:, 2]) + sd))[:, None], 1) * np.array([1, 1, RX / RZ]), 3), T[0], w=0.62, res=0.28, pell=taques(T[0], T[1], 2.6, 0.24, sd, 0.18))
        [g.pedretes(1) if False else g.posa(g.nom('r_'), cares(rugos(ovoide((np.sin(a) * RX * q, 0.4, np.cos(a) * RZ * q), (r_, r_ * 0.7, r_)), 0.12, 1.4, i), 1.6, 0.4, i), t1, w=0.5, res=0.16, pell=taques(t1, t2, 1.8, 0.2, i, 0.16)) for i, (a, q, r_) in enumerate(zip(R.uniform(0, 6.28, 13), R.uniform(1.08, 1.24, 13), R.uniform(0.7, 1.7, 13)))]
        if tema != 'mina':
            H = ('#6d8a3e', '#4f6c2f') if tema == 'panta' else ('#5c7d4c', '#3f5f40')
            for i, a in enumerate(R.uniform(0, 6.28, 16)): e = A(np.sin(a) * RX * 1.2, 0.3, np.cos(a) * RZ * 1.2); [g.posa(g.nom('h_'), tubm(corba([e + A(k * 0.4, 0, 0), e + A(k * 0.7, 1.6, 0.2), e + A(k * 1.3, 2.7 - 0.3 * abs(k), 0.5)], pas=4), np.linspace(0.32, 0.05, 9), 5), H[(i + k) % 2], w=0.4) for k in (-1, 0, 1)]
    elif tema == 'brasa':
        pou_(g, RX, RZ, 17, '#4a2c28', '#090505', 'terra', sd); G = [(x * 5.0 + (y % 2) * 2.5, y * 4.3) for x in range(-6, 7) for y in range(-7, 8)]
        for i, (x, z) in enumerate(G):
            d = np.hypot(x / RX, z / RZ)
            if 0.98 < d < 1.34: h = R.uniform(-0.6, 0.9); g.posa(g.nom('c_'), cares(rugos(placa([(2.75 * np.cos(q), 2.75 * np.sin(q)) for q in np.radians(np.arange(30, 390, 60))], 2.4, (x, h - 1.6, z), rot((R.uniform(-1, 1), 0, R.uniform(-1, 1)), 6) @ PLA, r=0.2), 0.1, 1.5, i), 2, 0.2, i, bloc=True), (t1, t2)[i % 2], w=0.6, res=0.24, pell=taques((t1, t2)[i % 2], t3, 2.6, 0.2, i, 0.16))
    elif tema == 'geoda':
        pou_(g, RX, RZ, 17, '#4a3a72', '#07050c', 'terra', sd); vora(g, RX, RZ, 10, 4.6, [(t1, t2), (t2, t3)], sd); [g.posa(g.nom('g_'), gemma((np.sin(a) * RX * 0.98, -1.2 - R.uniform(0, 3), np.cos(a) * RZ * 0.98), (-np.sin(a) * 0.8, 0.9, -np.cos(a) * 0.5 + 0.3), R.uniform(3.4, 6.2), R.uniform(0.8, 1.4), 6, i), ('#9a84d8', '#7a64bc', '#b8a6ee')[i % 3], w=0.55, brill=0.5, emet=0.12) for i, a in enumerate(np.r_[np.linspace(2.0, 4.3, 9), 1.2, 5.2])]
    elif tema == 'taller':
        pou_(g, RX, RZ, 17, '#4a3626', '#060404', 'fusta', sd)
        for i, z in enumerate(np.arange(-21, 22, 6.0)):
            u = z / RZ; ob = RX * np.sqrt(max(0, 1 - u * u)) if abs(u) < 1 else 0
            for q in (-1, 1):
                x0, x1 = ob * R.uniform(0.86, 1.04), 20.5 + R.uniform(-1.6, 1.6); zz = [(x0 + R.uniform(-1.6, 1.6) * (k % 2 * 2 - 1), v) for k, v in enumerate(np.linspace(-2.7, 2.7, 6))]; P = np.array(zz + [(x1, 2.7), (x1, -2.7)]); P = np.c_[P[:, 0] * q, -P[:, 1]]; P = P if area(P) > 0 else P[::-1]
                if x1 - x0 < 2: continue
                c = P.mean(0); c1_ = (t1, t2)[(i + (q > 0)) % 2]; g.posa(g.nom('p_'), rugos(placa(P - c, 1.2, (c[0], 0.1 + R.uniform(-0.2, 0.3), z), rot((0, 0, 1), -5 * q * R.uniform(0.2, 1)) @ PLA, r=0.12), 0.08, 1.5, i), c1_, w=0.6, res=0.2, pell=taques(c1_, t3, 2.2, 0.18, i + 5, 0.14, (3.2, 0.5, 0.5)))
    elif tema == 'maquina':
        pou_(g, RX, RZ, 17, '#4b5a58', '#050606', 'metall', sd); g.posa('an', aro((0, 0.2, 0), 15.4, 19.2, 1.0).deforma(lambda P: P * np.array([1, 1, RX / RZ]), 3), t2, w=0.7, brill=0.3, res=0.26, pell=taques(t1, '#8a5a3a', 3.4, 0.26, 4, 0.14)); [reblo(g, g.nom('r_'), (np.sin(a) * 17.3, 1.3, np.cos(a) * 17.3 * RZ / RX), (0, 1, 0.01), '#8d9a98', 0.95, 0.4) for a in np.arange(12) * np.pi / 6 + 0.2]
        for a in (2.6, 3.3, 4.0): q = A(np.sin(a) * RX, 0, np.cos(a) * RZ); d = A(-np.sin(a), 0, -np.cos(a)); g.posa(g.nom('b_'), tub([q, q + d * 2.4 + A(0, -0.4, 0), q + d * 4.4 + A(0, -3.4, 0)], (0.75, 0.7, 0.6), k=0.2), '#5f6b6a', w=0.55, brill=0.3, res=0.18)
    return g

def lava():
    """Lava a flor de terra: la crosta es trenca i es torna a tancar."""
    g = N_('brasa', 95, 56, 52, 26); p = g.pal; r = 15.0; rz = 13.2 / K; n1 = lambda V: soroll3(V * (0.17, 1, 0.12), 5) + 0.5 * soroll3(V * (0.4, 1, 0.3), 8)
    g.posa('la', placa(np.c_[np.cos(np.linspace(0, 6.283, 60)[:-1]) * r * 1.05, np.sin(np.linspace(0, 6.283, 60)[:-1]) * rz * 1.05], 0.5, (0, -1.5, 0), PLA, r=0.1), '#ff7a26', w=0, emet=1, res=0.22, pell=lambda V, N: (lambda n, d: hexa('#c9371a') + (hexa('#ff9a3c') - hexa('#c9371a')) * st(-0.12, 0.36, n)[:, None] + (hexa('#ffc452') - hexa('#ff9a3c')) * st(0.20, 0.46, n)[:, None] - (hexa('#d9421a') - hexa('#7a1c10')) * st(0.72, 1.02, d)[:, None])(n1(V), np.hypot(V[:, 0] / r, V[:, 2] / rz)))
    R = g.rg
    for i, (x, z, s_) in enumerate(((-5.6, -8.0, 3.6), (4.6, -10.0, 3.0), (8.4, -1.4, 3.4), (-9.2, 2.6, 2.8), (0.4, -1.0, 4.2), (-3.2, 9.6, 3.6), (6.4, 9.0, 3.2), (-0.8, -13.4, 2.0), (10.6, 6.0, 1.8))): P = np.array([(np.cos(t) * s_ * R.uniform(0.75, 1.15), np.sin(t) * s_ * 1.1 * R.uniform(0.75, 1.15)) for t in np.linspace(0, 6.283, 8)[:-1]]); g.posa(g.nom('k_'), cares(rugos(placa(P, 0.7, (x, -0.9, z), rot((R.uniform(-1, 1), 0, R.uniform(-1, 1)), 5) @ PLA, r=0.15), 0.14, 1.3, i), 1.8, 0.24, i), '#4a2a26', w=0.5, res=0.18, pell=taques('#543230', '#331c1a', 2.0, 0.2, i, 0.14))
    vora(g, r, rz, 13, 3.8, [('#4c3a3a', '#362828'), ('#3e2e2e', '#2a1f1f')], 96, gruix=1.6, inclina=7); g.fanal(A(0, 2, 0), '#ff8a3a', 0.6, 14); g.glow(A(0, 0, 0), 21, '#ff7a2a', 0.34); return g

FA = {'lava': lava}
def fes(v): return lava() if v == 'lava' else forat(v)
NOMS = {'forat_cripta': 'cripta', 'forat_panta': 'panta', 'forat_brasa': 'brasa', 'forat_geoda': 'geoda', 'forat_taller': 'taller', 'forat_maquina': 'maquina', 'forat_campanar': 'campanar', 'forat_vetlla': 'vetlla', 'forat_mina': 'mina', 'forat_fons': 'fons', 'lava': 'lava'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
