# La Flor del Fang: el jardiner del monestir la regava cada dia. Un dia va tenir més set. Ara es rega sola.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-20, cap=6, U=52, y0=46); VER, VER2, VER3 = '#66803c', '#43592f', '#8a9c48'; PET, PET2, PETR, LLAV = (('#8e3148', '#6b2440', '#4e1a30', '#a5405a') if v == 0 else ('#d63c40', '#a82a3c', '#6a1a2a', '#dc5a4e')); OS, FE, NEG = '#e4d8bb', '#7d7f86', '#1c0a12'
    c = A(0.2, 25.0, 2.6); T = rot((0, 0, 1), 4) @ rot((1, 0, 0), -13); h = lambda *q: c + T @ A(*q); R_ = lambda a: A(np.sin(a), np.cos(a), 0); R = np.random.default_rng(4)
    # tija gruixuda i torçada, amb punxes
    P = corba([(-0.2, 2.2, 0), (1.6, 6.5, 0.2), (-1.2, 11.5, -0.8), (0.4, 17.5, -1.6), (0.2, 23.5, -0.6)], pas=10); rr = np.interp(np.linspace(0, 1, len(P)), [0, 0.12, 0.45, 0.8, 1], [4.6, 3.7, 2.6, 2.7, 3.4]); g.posa('tija', tubm(P, rr, 18), VER, w=1.15, pell=taques(VER, VER2, 2.0, 0.12, 5, 0.12, (0.6, 2.4, 0.6)))
    for k in range(3): g.raya([P[i] + (A(np.sin(a), 0, np.cos(a))) * rr[i] * 1.01 for i in range(4, 34) for a in [-0.9 + 0.85 * k + 0.05 * i]], 0.34, marge=0.5)
    for i, (j, a) in enumerate(((8, -1.45), (13, 1.5), (18, -1.2), (22, 1.35), (26, -1.6), (11, 0.35), (20, 0.5))): e = A(np.sin(a), 0.35, np.cos(a)); q = P[j] + e * rr[j] * 0.85; g.posa('pun%d' % i, con(q, q + e * 2.7, 0.85, 0.06), VER3, w=0.75, res=0.1)
    # arrels com dits
    for i, a in enumerate(np.radians((-100, -62, -24, 16, 52, 92, 140, -145))): e = A(np.sin(a), 0, np.cos(a)); f = A(np.cos(a), 0, -np.sin(a)) * (1.6 if i % 2 else -1.6); L = (12.5, 10.5, 8.6, 9.0, 11.0, 13.0, 9, 9)[i]; dit(g, 'arr%d' % i, [e * 1.8 + A(0, 4.4, 0), e * 5.2 + A(0, 2.0, 0) + f * 0.4, e * L * 0.75 + A(0, 0.75, 0) + f, e * L + A(0, 0.42, 0) + f * 0.2], 1.75, 0.32, VER2, w=0.9)
    if v < 2:
        obre = 0.0 if v == 0 else 1.0
        forma = ((0, 0.42), (0.16, 0.66), (0.45, 1.0), (0.72, 0.86), (0.9, 0.42), (1, 0.03))
        for fila, (n, r1, col, off, z0) in enumerate(((8, 15.0, PET2, 0.5, -2.2), (8, 13.6, PET, 0.0, -0.8))):
            for i in range(n):
                a = (i + off) * 2 * np.pi / n + R.uniform(-0.05, 0.05); e = R_(a); L = r1 * R.uniform(0.95, 1.06); fw = (4.6 - 1.6 * fila) * (1 - obre) + (0.2 + 1.2 * fila) * obre; P_ = [h(*(e * 6.2 + A(0, 0, z0))), h(*(e * (L * 0.72) + A(0, 0, z0 + 0.4 * fw))), h(*(e * L * (0.95 if obre else 0.9) + A(0, 0, z0 + fw + 0.8)))]; tg = T @ A(np.cos(a), -np.sin(a), 0); fulla(g, 'pet%d%d' % (fila, i), P_, 5.0 if fila == 0 else 4.7, col, tg, rev=PETR, plec=-0.22, nervi=0.34, forma=forma, ona=0.05, w=1.0, pell=(lambda V, N, col=col: (lambda q: hexa(col) + (hexa(LLAV) - hexa(col)) * st(0.05, 0.4, soroll3(q * 0.9, 6) + 0.10 * (np.linalg.norm(q[:, :2], axis=1) - 10.5))[:, None])((V - c) @ T)))
                C = corba(P_, pas=10)
                for s in (-1, 1): g.raya([C[7] + tg * 0.5 * s, C[11] + tg * 1.7 * s, C[14] + tg * 2.0 * s], 0.24, marge=0.6)
        # llavi carnós i gola
        t = np.linspace(0, 2 * np.pi, 25)[:-1]; Tz = T @ rot((1, 0, 0), 90); lip = torn([(6.0 + 2.1 * np.cos(q), 1.9 * np.sin(q)) for q in t][::-1], c + T @ A(0, 0, 0.6), Tz, ang=lambda a, r, y: 1 + 0.035 * np.sin(9 * a + 1)); g.posa('llavi', rugos(lip, 0.16, 1.4, 7), LLAV, w=1.1, res=0.15, brill=0.35, pell=taques(LLAV, PET2, 1.5, 0.22, 8, 0.1))
        G0, G1 = ('#1c0a12', '#3a0f1c') if v == 0 else ('#ffcf5a', '#c42a1e'); g.posa('gola', ovoide(h(0, 0, -0.9), (5.4, 5.4, 0.9), T), G0, w=0, pla=1, emet=0 if v == 0 else 0.95, res=0.14, pell=lambda V, N: hexa(G0) + (hexa(G1) - hexa(G0)) * st(0.6, 4.6, np.linalg.norm((V - c) @ T * A(1, 1, 0), axis=1))[:, None])
        for fila, (n, r0, r1, z0, z1, w0) in enumerate(((10, 4.9, 2.2 - 0.2 * obre, -0.4, 0.7, 0.62), (15, 5.4, 2.0 + 0.5 * obre, 1.3, 2.5, 0.78))):
            for i in range(n): a = (i + 0.5 * fila) * 2 * np.pi / n; e = R_(a); k = R.uniform(0.0, 0.7); g.posa('den%d%d' % (fila, i), con(h(*(e * r0 + A(0, 0, z0))), h(*(e * (r1 + k) + A(0, 0, z1))), w0, 0.07), OS if fila else '#b9ab90', w=0.7, res=0.09)
        if v == 1: g.glow(h(0, 0, 1), 9.0, '#ff5a24', 0.45); g.fanal(h(0, 0, 4.0), '#ff6a2a', 1.0, 7.0); dit(g, 'llengua', [h(0.2, -1.6, 0.6), h(0.8, -4.2, 4.4), h(1.8, -8.0, 5.8), h(1.2, -11.6, 5.4), h(2.6, -13.8, 6.8)], 1.35, 0.4, '#d8485a', w=0.95, brill=0.5); g.raya([h(0.5, -3.4, 5.4), h(1.6, -7.6, 7.0), h(1.4, -10.4, 6.4)], 0.32, marge=0.8)
        # ulls encastats al llavi, cada un amb la seva parpella
        for i, (a, r) in enumerate(((-74, 1.25), (-40, 1.75), (-8, 1.25), (26, 1.9), (62, 1.35))):
            a = np.radians(a); p = h(*(R_(a) * 6.7 + A(0, 0, 2.0))); n = T @ (R_(a) * 0.35 + A(0, 0, 1)); n /= np.linalg.norm(n); B = base(T @ R_(a), n); g.posa('ull%d' % i, ovoide(p, (r, r, r * 0.8), B), '#f0e2c0', w=0.8, res=0.09, omb=0.5); g.posa('iris%d' % i, ovoide(p + B @ A(0.22 * r, -0.05 * r, 0.42 * r), (0.62 * r, 0.62 * r, 0.42 * r), B), '#ff9a2a' if v == 0 else '#ffd23a', w=0, emet=0.8, res=0.07); g.posa('nin%d' % i, ovoide(p + B @ A(0.27 * r, -0.05 * r, 0.72 * r), (0.16 * r, 0.46 * r, 0.2 * r), B), '#1c0a12', w=0, emet=1, res=0.05); g.posa('par%d' % i, comu(ovoide(p, (r * 1.22, r * 1.22, r * 1.02), B), pla(p + B @ A(0, r * (0.28 if v == 0 else 0.62), 0), B @ A(0, -1, 0.12))), PET2, w=0.75, res=0.09)
    else:
        # tancada: cinc pètals que s'estrenyen, un ull que espia i tot de pues
        pr = np.array([(0.0, 2.2), (0.08, 4.6), (0.25, 7.6), (0.42, 8.5), (0.6, 7.7), (0.78, 4.9), (0.9, 1.9), (1, 0.12)]); y = lambda t: 13.4 + 26.5 * t; Q = rot((0, 0, 1), 3); rad = lambda t: np.interp(t, pr[:, 0], pr[:, 1]); K = lambda a, t, r=0.0: Q @ A(np.sin(a) * (rad(t) + r), y(t), np.cos(a) * (rad(t) + r)) + A(0, 0, 0.8); g.posa('dins', torn([(rad(t) * 0.86, y(t)) for t in np.linspace(0, 0.97, 20)], (0, 0, 0.8), Q), NEG, w=0, pla=1, res=0.2)
        amp = lambda t: np.interp(t, [0, 0.2, 0.5, 0.78, 0.93, 1], [0.75, 0.95, 1.0, 0.86, 0.6, 0.05])
        for i, (a, l, col) in enumerate(((180, 0, PET2), (108, 1, PET2), (-112, 1, PET2), (46, 2, PET), (-52, 2, PET))):
            a = np.radians(a); G = np.array([[K(a + u * amp(t) * 0.66, t, 0.15 + 0.28 * l + 0.5 * abs(u) ** 4 * (t > 0.2) + 0.5 * max(0, t - 0.92) * 10 * (0.3 if l < 2 else 0.6)) for t in np.linspace(0, 1, 40)] for u in np.linspace(1, -1, 25)]); g.posa('pet%d' % i, graella(fina(G, 2)), col, rev=PETR, w=1.1, pell=lambda V, N, col=col, a=a: hexa(col) + (hexa(LLAV) - hexa(col)) * st(0.05, 0.4, soroll3(V * A(0.9, 0.35, 0.9), 6) + 0.03 * (V[:, 1] - 27))[:, None])
            if l == 2: [g.raya([K(a + u * amp(t) * 0.5, t, 0.72) for t in np.linspace(0.1, 0.86, 26)], 0.3, marge=0.6) for u in (-0.55, 0.0, 0.55)]
        p = K(np.radians(-3), 0.47, -1.0); B = Q @ rot((0, 1, 0), -3); g.posa('ull', ovoide(p, (2.1, 2.8, 1.2), B), '#f0e2c0', w=0.7, res=0.1); g.posa('iris', ovoide(p + B @ A(0.1, 0, 0.7), (1.25, 1.35, 0.7), B), '#ffb02a', w=0, emet=0.9, res=0.08); g.posa('nin', ovoide(p + B @ A(0.15, 0, 1.15), (0.3, 1.05, 0.35), B), '#1c0a12', w=0, emet=1, res=0.06); g.glow(p + A(0, 0, 2), 5.0, '#ff8a2a', 0.42)
        for i, (a, t, L) in enumerate(((-96, 0.26, 4.6), (-84, 0.46, 5.2), (-92, 0.66, 4.2), (92, 0.24, 4.6), (84, 0.44, 5.4), (94, 0.64, 4.4), (-40, 0.22, 3.6), (38, 0.24, 3.6), (-50, 0.62, 3.6), (52, 0.60, 3.8), (-62, 0.80, 3.0), (66, 0.80, 3.2))): a = np.radians(a); q = K(a, t, 0.3); e = A(np.sin(a), 0.42, np.cos(a)); e /= np.linalg.norm(e); g.posa('pua%d' % i, con(q - e * 0.6, q + e * L, 1.05, 0.06), OS, w=0.85, res=0.11)
    # sèpals verds darrere el cap
    if v < 2:
        for i in range(6): a = np.radians(120 + 24 * i); e = R_(a); fulla(g, 'sep%d' % i, [h(*(e * 2.5 + A(0, 0, -3.4))), h(*(e * 7.5 + A(0, 0, -3.6))), h(*(e * 11.5 + A(0, -1.0, -2.0)))], 2.3, VER, T @ A(np.cos(a), -np.sin(a), 0), rev=VER2, plec=0.25, nervi=0.26, w=0.85)
    else:
        for i in range(6): a = np.radians(-90 + 36 * i); e = A(np.sin(a), 0, np.cos(a)); fulla(g, 'sep%d' % i, [e * 3.2 + A(0, 15.2, 0.6), e * 7.8 + A(0, 16.0, 0.6), e * 11.2 + A(0, 13.0, 0.6)], 2.3, VER, A(np.cos(a), 0, -np.sin(a)), rev=VER2, plec=0.25, nervi=0.26, w=0.85)
    # el circell que rega: una regadora rovellada
    m = A(-15.0, 12.4, 6.4); Tr = rot((0, 0, 1), 24) @ rot((0, 1, 0), 16); k = lambda *q: m + Tr @ A(*q); C = corba([(-2.0, 9.0, 1.6), (-7.0, 6.4, 5.0), (-12.0, 8.4, 6.6), (-13.0, 15.0, 7.0), k(-0.6, 5.4, 0.9), k(0.2, 6.3, -0.4), k(1.0, 5.0, -0.8)], pas=8); g.posa('cir1', tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.7, 1], [1.35, 0.85, 0.5]), 11), VER, w=0.95, pell=taques(VER, VER2, 1.8, 0.2, 5, 0.1))
    ROV = taques(FE, '#8f5538', 1.7, 0.08, 6, 0.1); g.posa('reg', treu(torn([(0, -3.0), (3.0, -3.0), (3.15, -2.6), (2.75, 2.8), (2.95, 3.2), (0, 3.2)], m, Tr), torn([(0, -1), (2.4, -1), (2.45, 4), (0, 4)], m, Tr)), FE, w=1.0, res=0.13, brill=0.35, rev='#241c1e', pell=ROV); g.posa('broc', con(k(-2.4, -1.6, 0), k(-6.4, 2.6, 0), 0.95, 0.6), FE, w=0.85, brill=0.35, res=0.11, pell=ROV); d = k(-6.4, 2.6, 0) - k(-2.4, -1.6, 0); d /= np.linalg.norm(d); g.posa('pom', torn([(0, -0.6), (0.7, -0.6), (1.75, 0.9), (1.6, 1.3), (0, 1.5)], k(-6.4, 2.6, 0), base(d, (0, 0, 1))), FE, w=0.8, brill=0.35, res=0.1, pell=ROV); g.posa('nansa', tubm(corba([k(2.6, -1.8, 0), k(5.0, 0.4, 0), k(3.8, 4.8, 0), k(0.4, 5.8, 0), k(-1.8, 3.2, 0)], pas=8), 0.36, 8), FE, w=0.7, brill=0.35)
    for i, (x, y_, l) in enumerate(((-7.7, -1.4, 1.0), (-8.5, -4.2, 0.8), (-7.2, -6.0, 0.7))): p = m + A(x + 0.6, y_ + 1.6, 0); g.posa('got%d' % i, U(esfera(p, 0.42 * l), con(p, p + A(0, 1.1 * l, 0), 0.36 * l, 0.05), k=0.1), '#8fd0dc', w=0.5, brill=0.7, res=0.07, emet=0.25)
    # el circell que caça: una trampa oberta
    C = corba([(2.0, 8.6, 1.6), (7.4, 5.8, 4.8), (12.2, 8.2, 6.8), (13.2, 13.0, 7.2)], pas=9); g.posa('cir2', tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 1], [1.35, 0.95]), 11), VER, w=0.95, pell=taques(VER, VER2, 1.8, 0.2, 7, 0.1)); q0 = C[-1]; e = C[-1] - C[-3]; e /= np.linalg.norm(e); lob = [(-2.9, 0.0), (-3.3, 1.8), (-2.3, 4.0), (0, 5.0), (2.3, 4.0), (3.3, 1.8), (2.9, 0.0)]; X = A(0.42, 0.05, 0.9); X /= np.linalg.norm(X)
    for s in (-1, 1):
        di = rot(X, 34 * s) @ e; Bl = np.stack([X, di, np.cross(X, di)], 1); g.posa('lob%d' % s, placa(lob[::-1], 0.55, q0 + e * 0.3, Bl, r=0.25), VER3, w=0.95, res=0.12, pell=lambda V, N, Bl=Bl, s=s: hexa(VER3) + (hexa('#b83a48') - hexa(VER3)) * ((N @ Bl[:, 2]) * -s < -0.3)[:, None] * 1.0)
        for i, (x, y_) in enumerate(((-3.2, 1.6), (-2.7, 3.4), (-1.0, 4.8), (1.0, 4.8), (2.7, 3.4), (3.2, 1.6))): b = q0 + e * 0.3 + Bl @ A(x * 0.94, y_ * 0.94, 0); u = Bl @ A(x * 0.5, y_ * 0.55, 0.5 * s * -1); u /= np.linalg.norm(u); g.posa('pu%d%d' % (s, i), con(b, b + u * 1.9, 0.36, 0.05), OS, w=0.6, res=0.08)
    return g

NOMS = {'flor': 0, 'flor2': 1, 'flor2_tancada': 2}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
