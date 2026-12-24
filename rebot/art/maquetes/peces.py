# peces.py — parts que es repeteixen: punys que agafen de debò, botes, braços.
import numpy as np
from maq import *


def puny(fig, nom, p, eix, avant, col, r=0.55, k=1.0, dits=4, gira=0.0, guant=None, w=0.8, ma=1, polze=True, obert=0.0):
    """Mà tancada al voltant d'una barra. p: centre de la barra on agafa; eix: direcció de la barra; avant: del canell cap a la barra.
    r: radi de la barra; k: mida; ma: 1/-1 sentit en què s'enrosquen els dits."""
    Y = np.asarray(eix, float); Y /= np.linalg.norm(Y); Z = np.asarray(avant, float); Z = Z - Y * (Z @ Y); Z /= np.linalg.norm(Z); X = np.cross(Y, Z) * ma
    p = np.asarray(p, float); fr = 0.52 * k; pas = 0.98 * k; H = (dits - 1) / 2 * pas
    P = lambda a, rad, y: p + (np.sin(a) * X - np.cos(a) * Z) * rad + Y * y   # a = 0 és la banda del canell
    R = r + fr * 0.82
    # palmell: un bloc que va del canell als artells
    B = np.stack([X, Y, Z], 1)
    c = p - Z * (r + 0.72 * k) + X * 0.25 * k
    pal = caixa(c, (1.15 * k, H + 0.62 * k, 0.74 * k), 0.5 * k, B)
    pal = U(pal, con(P(0.0, r + 1.0 * k, -0.1 * k), P(0.0, r + 2.2 * k, -0.1 * k), 0.95 * k, 0.85 * k), k=0.6 * k)
    fig.posa(nom, pal, col, w=w, grup=nom)
    for i in range(dits):
        y = (i - (dits - 1) / 2) * pas; e = 1 - 0.07 * abs(i - 1.2); f = fr * e * (1.04 if i in (1, 2) else 0.96)
        A_ = np.radians([48, 100, 158, 214, 262 - 40 * obert]); Rr = [R + 0.42 * k, R + 0.34 * k, R + 0.14 * k, R + 0.05 * k, R]
        T = [P(a, q * (1 + 0.0 * i), y) for a, q in zip(A_, Rr)]
        fig.posa(nom + 'd%d' % i, tub(T, [f * 1.12, f * 1.12, f * 1.04, f, f * 0.9], k=0.16 * k), col, w=w * 0.9)
    if polze:
        y0 = H + 0.15 * k; T = [P(np.radians(-34), r + 0.95 * k, y0 - 0.5 * k), P(np.radians(-86), R + 0.5 * k, y0 - 0.1 * k), P(np.radians(-138), R + 0.55 * k, y0 - 0.45 * k), P(np.radians(-172), R + 0.62 * k, y0 - 0.95 * k)]
        fig.posa(nom + 'p', tub(T, [0.72 * k, 0.66 * k, 0.6 * k, 0.5 * k], k=0.3 * k), col, w=w * 0.9)
    can = P(0.0, r + 2.4 * k, -0.1 * k)
    if guant:
        d = -Z; fig.posa(nom + 'g', torn([(0.0, 0.0), (0.95 * k, 0.0), (1.15 * k, 0.35 * k), (1.35 * k, 1.5 * k), (1.75 * k, 2.5 * k), (1.55 * k, 2.55 * k), (0.0, 2.0 * k)], can - d * 0.5 * k, base(d, Y)), guant, w=w)
    return can


def marca(fig): return len(fig.P), len(fig.T), len(fig.fan), len(fig.halo)


def mou(fig, n, T, c=(0, 0, 0), t=(0, 0, 0)):
    """Gira (T, al voltant de c) i mou (t) tot el que s'ha posat des de la marca n. Torna la mateixa transformació, per a un punt."""
    c, t = A(*c), A(*t); f = lambda V: (np.asarray(V, float) - c) @ T.T + c + t
    for p in fig.P[n[0]:]: m = p['m']; p['m'] = Malla(f(m.V), m.F, m.N @ T.T, m.C)
    for q in fig.T[n[1]:]: q['P'] = f(q['P'])
    for q in fig.fan[n[2]:] + fig.halo[n[3]:]: q['p'] = f(q['p'])
    return f


def bota(fig, nom, p, ang, col, k=1.0, alt=3.0, w=0.9, sola=None, punta=1.0, R=None):
    """Bota plantada a terra. p: turmell a terra; ang: cap on apunta la punta (graus, 0 = endavant)."""
    Q = rot((0, 1, 0), ang); p = np.asarray(p, float); q = lambda *v: p + Q @ (np.array(v, float) * k)
    s = U(con(q(0, 1.0, 0.0), q(0, 0.95, 1.6 * punta), 1.0 * k, 0.92 * k), con(q(0, 0.8, 1.6 * punta), q(0, 0.72, 2.5 * punta), 0.9 * k, 0.72 * k), con(q(0, 1.0, -0.2), q(0, alt, -0.35), 0.98 * k, 1.12 * k), k=0.8 * k)
    s = comu(s, pla((0, 0.06, 0), (0, -1, 0)), 0.15); fig.posa(nom, s, col, w=w)
    return q(0, alt, -0.35)


def esparraca(G, prof=0.16, dents=9, s=3, tancat=False, min_=0.0):
    """Escurça cada columna d'una tela fina perquè la vora de baix quedi estripada en dents irregulars."""
    nu, nv = G.shape[:2]; r = np.random.default_rng(s); x = np.sort(np.r_[0, (np.arange(1, dents * 2) + r.uniform(-0.32, 0.32, dents * 2 - 1)) / (dents * 2), 1]); h = np.where(np.arange(len(x)) % 2, r.uniform(0.35, 1.0, len(x)), r.uniform(0.0, 0.25, len(x)))
    if tancat: h[-1] = h[0]
    H = min_ + prof * np.interp(np.linspace(0, 1, nu), x, h); O = np.empty_like(G)
    for i in range(nu):
        v = np.linspace(0, (1 - H[i]) * (nv - 1), nv); j = np.minimum(v.astype(int), nv - 2); f = (v - j)[:, None]; O[i] = G[i, j] * (1 - f) + G[i, j + 1] * f
    return O


def corda(fig, nom, P, r, col, volta=1.1, w=0.7, **o):
    """Corda trenada: dos cordons que s'enrosquen sobre la corba P."""
    P = np.asarray(P, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(8, int(L[-1] / 0.35)); t = np.linspace(0, L[-1], n); C = np.stack([np.interp(t, L, P[:, i]) for i in range(3)], 1)
    T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; u = np.cross(T, (0.21, 0.93, 0.3)); u /= np.linalg.norm(u, axis=1)[:, None]; v = np.cross(T, u); a = t / r * volta
    for k in range(2):
        b = a + np.pi * k; Q = C + (u * np.cos(b)[:, None] + v * np.sin(b)[:, None]) * r * 0.52; fig.posa(nom + str(k), tubm(Q, r * 0.62), col, w=w, **o)


def tubm(P, r, n=9):
    """Tub com a malla (per a corbes llargues): radi constant o per punt."""
    P = np.asarray(P, float); r = np.broadcast_to(r, len(P)); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-9)[:, None]; u = np.cross(T[0], (0.3, 0.2, 0.93)); u /= np.linalg.norm(u); U_ = []
    for t in T: u = u - t * (u @ t); u /= np.linalg.norm(u); U_.append(u)
    U_ = np.array(U_); V = np.cross(T, U_); a = np.arange(n) / n * 2 * np.pi; G = P[:, None] + (U_[:, None] * np.cos(a)[None, :, None] + V[:, None] * np.sin(a)[None, :, None]) * r[:, None, None]
    m = graella(G, False, True); k = len(m.V); V2 = np.vstack([m.V, P[:1], P[-1:]]); F = [[k, (j + 1) % n, j] for j in range(n)] + [[k + 1, (len(P) - 1) * n + j, (len(P) - 1) * n + (j + 1) % n] for j in range(n)]
    return Malla(V2, np.vstack([m.F, F]))


def reblo(fig, nom, p, n, col, r=0.32, w=0.42):
    B = base((0, 1, 0) if abs(np.asarray(n, float)[1]) < 0.9 * np.linalg.norm(n) else (1, 0, 0), n); fig.posa(nom, ovoide(p, (r, r, r * 0.6), B), col, w=w, brill=0.35, res=0.09)


def taques(c1, c2, mida=2.2, tall=0.1, s=3, vora=0.12, eix=(1, 1, 1), extra=None):
    """Color de dos tons amb vora de pintura: pàtina, òxid, molsa."""
    from mira import hexa, st
    a, b = hexa(c1), hexa(c2)
    def f(V, N):
        q = V / (np.asarray(eix, float) * mida); v = soroll3(q, s) * 0.65 + soroll3(q * 2.3, s + 1) * 0.35 + (0 if extra is None else extra(V, N)); t = st(tall - vora, tall + vora, v)[:, None]; return a * (1 - t) + b * t
    return f


def vestit(cos, y0, y1, r0, r1, c0=(0, 0), c1=None, ona=0.8, n=9, nu=56, nv=26, a0=None, a1=None, vent=(0, 0, 0), passos=200, dobla=0.02, s=1, fort=1.0, fila=1, marge=0.35, corba_=1.0, folga=1.0, fric=0.35, terra=0.12):
    """Faldilla o capa que cau d'un anell (y0, radis r0) fins a y1 (radis r1). a0/a1 en graus: capa oberta."""
    tancat = a0 is None; r0 = np.broadcast_to(np.asarray(r0, float), 2); r1 = np.broadcast_to(np.asarray(r1, float), 2); c1 = c0 if c1 is None else c1; R = np.random.default_rng(s); f1, f2 = R.uniform(0, 6.28, 2)
    G = np.zeros((nu, nv, 3))
    for i in range(nu):
        a = 2 * np.pi * i / nu if tancat else np.radians(a0 + (a1 - a0) * i / (nu - 1))
        for j in range(nv):
            t = j / (nv - 1); q = t ** corba_; w = ona * t * (np.cos(n * a + f1) + 0.45 * np.cos((n * 0.5 + 1) * a + f2) if not tancat else np.cos(n * a + f1) + 0.45 * np.cos((n // 2 + 1) * a + f2)); r = r0 + (r1 - r0) * q + w
            G[i, j] = ((c0[0] + (c1[0] - c0[0]) * q) + np.sin(a) * r[0], y0 + (y1 - y0) * t, (c0[1] + (c1[1] - c0[1]) * q) + np.cos(a) * r[1])
    G = G[::-1].copy(); fx = np.zeros((nu, nv), bool); fx[:, :fila] = True   # del dret: la cara bona mira enfora
    return roba(G, fx, cos, tancat=tancat, vent=vent, passos=passos, dobla=dobla, marge=marge, folga=folga, fric=fric, terra=terra)


def espasa(fig, nom, p, d, n, vist=5.0, amp=0.95, col='#8d8a88', guarda='#6d5a45', puny_='#5a3a30', k=1.0, trenc=False, creu=2.3):
    """Una espasa clavada a p: es veu un tros de fulla i la resta cap enfora (d)."""
    B = base(d, n); d = B[:, 1]; p = np.asarray(p, float); q = p + d * vist
    if vist > 0.2: fig.posa(nom + 'f', placa([(-amp, -1.5), (amp, -1.5), (amp * 1.05, vist), (-amp * 1.05, vist)], 0.42, p, B, r=0.04, bisell=0.42), col, w=0.75, brill=0.25, res=0.13)
    fig.posa(nom + 'g', caixa(q, (creu * k, 0.42 * k, 0.5 * k), 0.2, B), guarda, w=0.75, brill=0.2, res=0.14); fig.posa(nom + 'm', con(q + d * 0.4, q + d * 3.0 * k, 0.52 * k, 0.46 * k), puny_, w=0.7, res=0.14)
    fig.posa(nom + 'p', ovoide(q + d * 3.5 * k, (0.85 * k, 0.8 * k, 0.6 * k), B), guarda, w=0.75, brill=0.25, res=0.14)
    for i in range(3): y = 0.8 + i * 0.75; c = q + d * y * k; X, Z = B[:, 0], B[:, 2]; fig.raya([c + (X * np.sin(a) + Z * np.cos(a)) * 0.56 * k + d * 0.25 * np.sin(a) for a in np.linspace(-1.5, 1.5, 9)], 0.2, marge=0.5)
    return q


def teules(fig, O, T, perfil, files, n=16, w=0.26, s=1, salta=0.0, tick=0.8):
    """Rengleres de teules o fustes sobre un con: perfil [(r, y)…] de dalt a baix."""
    pr = np.asarray(perfil, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(pr, axis=0).T))]; R = np.random.default_rng(s); f = lambda t: (np.interp(t, L / L[-1], pr[:, 0]), np.interp(t, L / L[-1], pr[:, 1])); q = lambda a, t: (lambda r, y: O + T @ A((r + 0.05) * np.sin(a), y, (r + 0.05) * np.cos(a)))(*f(t))
    ts = np.linspace(0.08, 1, files + 1)
    for i, t in enumerate(ts[:-1]):
        t2 = ts[i + 1]; m = max(5, int(n * (0.35 + 0.65 * f(t2)[0] / pr[:, 0].max()))); da = 2 * np.pi / m
        for k in range(m):
            a = k * da + (i % 2) * da / 2 + R.uniform(-0.12, 0.12) * da
            if R.random() < salta: continue
            b = t2 + R.uniform(-0.012, 0.014); fig.raya([q(a, t + (t2 - t) * (1 - tick)), q(a + R.uniform(-0.02, 0.02), b)], w)
            if i < files - 1 or True: fig.raya([q(a, b), q(a + da * 0.5, b + 0.012), q(a + da, b + R.uniform(-0.01, 0.01))], w)


def flama3(fig, nom, p, h, cols=('#ff7a1e', '#ffc24a', '#fff3c4'), k=1.0, inc=0.0):
    """Flama pintada: tres capes que miren a càmera."""
    B = fig.R.T; p = np.asarray(p, float); F = [(-0.5, 0.0), (-0.95, 0.5), (-0.7, 1.05), (-0.95, 1.5), (-0.35, 1.35), (0.05 + inc, 2.5), (0.3, 1.5), (0.75, 1.7), (0.7, 1.0), (0.9, 0.5), (0.45, 0.0)]
    for i, (c, s) in enumerate(zip(cols, (1, 0.68, 0.38))): fig.posa(nom + str(i), placa(np.array(F) * h / 2.5 * s * np.array([k, 1]), 0.12, p + B @ A(0, 0.05 * i * h, 0.16 * i), B, r=0.03, suau=True), c, w=0, emet=1, res=0.09, ombra=0)


def toca(s, o, d, lluny=40.0):
    """Primer punt de la superfície venint de fora: raig que passa per o i va en direcció d. Torna (punt, normal). Si no toca res, el punt del raig que hi passa més a prop."""
    d = np.asarray(d, float); d /= np.linalg.norm(d); p = np.asarray(o, float) - d * lluny; f = lambda q: float(s(np.asarray(q, f4)[None])[0]); prop = (1e9, p)
    for _ in range(400):
        v = f(p); prop = min(prop, (v, p), key=lambda t: t[0])
        if v < 0.004: break
        if np.linalg.norm(p - o) > 3 * lluny: p = prop[1]; break
        p = p + d * max(v * 0.7, 0.004)
    n = A(*[f(p + e) - f(p - e) for e in np.eye(3) * 0.12]); return p, n / max(np.linalg.norm(n), 1e-9)


def cadena(fig, nom, P, col, mida=1.0, w=0.55, gruix=0.2, **o):
    """Cadena de baules que segueix la corba P."""
    P = np.asarray(P, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; pas = 1.15 * mida; n = max(2, int(L[-1] / pas)); a = np.linspace(0, 2 * np.pi, 17)
    for i in range(n):
        t = (i + 0.5) * L[-1] / n; f = lambda t: A(*[np.interp(t, L, P[:, k]) for k in range(3)]); c = f(t); d = f(t + 0.2) - f(t - 0.2); B = base(d, (0.3, 0.2, 0.9) if i % 2 else (0.9, 0.1, -0.35)); x = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** 0.8 * 0.46 * mida; y = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** 0.8 * 0.82 * mida
        fig.posa('%s%d' % (nom, i), tubm(np.array([c + B @ A(u, v, 0) for u, v in zip(x, y)]), gruix * mida, 7), col, w=w, brill=0.25, **o)


def anella(c, r, g, N, esc=(1, 1)):
    """Aro de radi r i gruix g, amb l'eix N."""
    B = base((0, 1, 0) if abs(np.asarray(N, float)[1]) < 0.9 * np.linalg.norm(N) else (0, 0, 1), N); a = np.linspace(0, 2 * np.pi, 49); return tubm(np.array([np.asarray(c, float) + B @ A(np.cos(t) * r * esc[0], np.sin(t) * r * esc[1], 0) for t in a]), g, 9)


def fulles(fig, nom, p, d, n, forma, gruix, col, **o):
    """Una fulla, ploma o llengua plana: polígon amb la base a p, cap a d, mirant a n."""
    fig.posa(nom, placa(forma, gruix, p, base(d, n), r=min(0.05, gruix * 0.4), **{k: o.pop(k) for k in ('bisell', 'suau') if k in o}), col, **o)


def fulla(fig, nom, P, ample, col, costat, rev=None, plec=0.35, nervi=0.26, forma=((0, 0.18), (0.1, 0.16), (0.3, 0.75), (0.55, 1.0), (0.8, 0.62), (1, 0.03)), ona=0.0, w=0.8, **o):
    """Fulla doblegada pel nervi: segueix la corba P; costat: cap on s'obre."""
    P = corba(P, pas=10); n = len(P); t = np.linspace(0, 1, n); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; C = np.broadcast_to(np.asarray(costat, float), (n, 3)); B = C - T * (C * T).sum(1)[:, None]; B /= np.linalg.norm(B, axis=1)[:, None]; N = np.cross(B, T)
    a = ample * np.interp(t, *np.array(forma).T); v = np.linspace(-1, 1, 9); G = np.stack([P + B * (a * k)[:, None] + N * ((np.abs(k) * plec + ona * np.sin(t * 13 + k) * abs(k)) * a)[:, None] for k in v], 1); fig.posa(nom, graella(G), col, rev=rev or col, w=w, **o)
    if nervi: fig.raya(P[3:-3] + N[3:-3] * 0.02, nervi, marge=0.4)
    return P


def aro(c, ri, re, h, R=None, bis=0.12):
    """Anella de secció quadrada (collars, cèrcols): buida de debò."""
    return treu(torn([(0, -h), (re - bis, -h), (re, -h + bis), (re, h - bis), (re - bis, h), (0, h)], c, R), torn([(0, -h - 1), (ri, -h - 1), (ri, h + 1), (0, h + 1)], c, R))


def dit(fig, nom, P, r0, r1, col, urpa=None, w=0.7, ku=2.2, **o):
    """Dit, dit de peu o tentacle: segueix la corba P i s'aprima; urpa: color de l'ungla."""
    C = corba(P, pas=7); n = len(C); t = np.linspace(0, 1, n); fig.posa(nom, tubm(C, np.interp(t, [0, 0.5, 0.92, 1], [r0, r0 * 0.9, r1, r1 * 0.55]), 10), col, w=w, **o)
    if urpa: d = C[-1] - C[-5]; d /= np.linalg.norm(d); fig.posa(nom + 'u', con(C[-1] - d * r1 * 0.6, C[-1] + d * r0 * ku, r1 * 0.8, 0.04), urpa, w=w * 0.8, res=0.08)
    return C


def ma(fig, nom, wr, d, n, col, k=1.0, corb=0.5, sep=14, dits=4, urpa=None, polze=1, llarg=1.0, w=0.8, g=1.0, res=0.12, **o):
    """Mà oberta. wr: canell; d: cap on van els dits; n: cap on mira el dors; corb: com es pleguen cap al palmell; polze: 1/-1 costat."""
    B = base(d, n); X, Y, Z = B.T; wr = np.asarray(wr, float)
    fig.posa(nom, U(ovoide(wr + Y * 1.55 * k, (1.55 * k * g, 1.75 * k, 0.85 * k), B), con(wr - Y * 0.4 * k, wr + Y * 0.9 * k, 0.9 * k, 1.0 * k), k=0.6 * k), col, w=w, res=res, **o)
    for i in range(dits):
        u = i - (dits - 1) / 2; a = np.radians(u * sep); p = wr + Y * (2.7 - 0.12 * u * u) * k + X * u * 0.78 * k * g; L = llarg * k * (1 - 0.07 * abs(u - 0.3)); e = np.cos(a) * Y + np.sin(a) * X; P = [p - e * 0.5 * k]; c = 0.05
        for l in (1.75, 1.1, 0.9): c += corb * 0.8; P.append(P[-1] + (e * np.cos(c) - Z * np.sin(c)) * l * L)
        dit(fig, nom + 'd%d' % i, P, 0.52 * k, 0.4 * k, col, urpa, w=w * 0.9, **o)
    if polze: p = wr + X * polze * 0.9 * k + Y * 0.5 * k; dit(fig, nom + 'p', [p, p + (X * polze * 1.0 + Y * 0.7 - Z * 0.3) * k, p + (X * polze * 1.4 + Y * 1.9 - Z * (0.5 + corb)) * k], 0.62 * k, 0.44 * k, col, urpa, w=w * 0.9, **o)


def crani(fig, nom, c, T, k, col, w=1.0, barra=False, ull='#ffb03a', fons='#160d10', dents=6, ang=14, pell=None, em=0, mida=(1.3, 1.2), rug=0.07, forats=True):
    """Crani de frent, ample de pòmuls i amb les conques grosses. Torna (sdf, q)."""
    c = np.asarray(c, float); q = lambda *v: c + T @ (A(*v) * k); s = U(ovoide(q(0, 1.2, -0.8), np.array((4.5, 4.2, 4.7)) * k, T), ovoide(q(0, -1.2, 1.6), np.array((3.5, 2.6, 2.7)) * k, T), k=1.4 * k)
    s = U(s, *[con(q(3.0 * g, -1.15, 2.6), q(3.6 * g, -0.7, 0.2), 0.85 * k, 0.7 * k) for g in (-1, 1)], *[con(q(0.9 * g, 1.25, 3.7), q(3.1 * g, 1.45, 2.7), 0.72 * k, 0.6 * k) for g in (-1, 1)], caixa(q(0, -3.3, 2.5), np.array((2.0, 0.9, 1.35)) * k, 0.5 * k, T), k=0.7 * k)
    cq = [ovoide(q(1.7 * g, -0.1, 4.0), np.array((mida[0], mida[1], 1.8)) * k, T @ rot((0, 0, 1), -ang * g)) for g in (-1, 1)]; nas = [con(q(0.2 * g, -1.25, 4.15), q(0.5 * g, -2.2, 4.1), 0.26 * k, 0.5 * k) for g in (-1, 1)]
    if forats: s = treu(s, *cq, *nas, k=0.22 * k)
    fig.posa(nom, rugos(s, rug * k, 1.4 * k, 3), col, w=w, res=max(0.1, 0.12 * k), pell=pell or taques(col, '#a4917a', 2.4 * k, 0.28, 4, 0.1), rev=fons)
    for g in (-1, 1):
        fig.posa(nom + 'f%d' % g, ovoide(q(1.65 * g, -0.1, 2.75), np.array((mida[0] * 1.12, mida[1] * 1.12, 0.75)) * k, T @ rot((0, 0, 1), -ang * g)), fons, w=0, pla=1, emet=em, res=0.12)
        if ull: fig.posa(nom + 'u%d' % g, ovoide(q(1.62 * g, -0.12, 3.5), np.array((0.5, 0.42, 0.2)) * k, T @ rot((0, 0, 1), -ang * g)), ull, w=0, emet=1, res=0.07)
    fig.posa(nom + 'n', caixa(q(0, -1.75, 3.48), np.array((1.0, 0.95, 0.3)) * k, 0.1, T), fons, w=0, pla=1, emet=em, res=0.12)
    for i in range(dents): x = (i - (dents - 1) / 2) * 0.64; fig.posa(nom + 'd%d' % i, caixa(q(x, -4.3, 3.62 - 0.14 * x * x), np.array((0.31, 0.62, 0.3)) * k, 0.13 * k, T @ rot((0, 1, 0), 9 * x)), col, w=0.55 * w, res=0.08)
    if barra:
        m = U(*[con(q(3.1 * g, -1.9, 0.4), q(2.75 * g, -5.0, 1.3), 0.75 * k, 0.85 * k) for g in (-1, 1)], *[con(q(2.75 * g, -5.0, 1.3), q(0.9 * g, -6.3, 3.3), 0.85 * k, 0.9 * k) for g in (-1, 1)], con(q(-0.9, -6.3, 3.3), q(0.9, -6.3, 3.3), 0.9 * k, 0.9 * k), k=0.6 * k); fig.posa(nom + 'm', rugos(m, rug * k, 1.4 * k, 8), col, w=w, res=max(0.1, 0.12 * k), pell=pell or taques(col, '#a4917a', 2.4 * k, 0.28, 5, 0.1))
        for i in range(dents - 1): x = (i - (dents - 2) / 2) * 0.66; fig.posa(nom + 'e%d' % i, caixa(q(x, -5.35, 3.6 - 0.16 * x * x), np.array((0.3, 0.55, 0.28)) * k, 0.12 * k, T @ rot((0, 1, 0), 9 * x)), col, w=0.55 * w, res=0.08)
    return s, q


def os(fig, nom, a, b, r, col, w=0.75, cap=1.55, res=0.12):
    """Os llarg amb els dos caps partits."""
    a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; d /= np.linalg.norm(d); X = base(d, (0.3, 0.2, 0.93))[:, 0]; e = r * 0.75
    fig.posa(nom, U(con(a, b, r, r * 0.92), *[esfera(p + X * e * s, r * cap * 0.72) for p in (a, b) for s in (-1, 1)], k=r * 0.9), col, w=w, res=res, pell=taques(col, '#a4917a', 2.0, 0.3, 4, 0.1))


def gemma(p, d, l, r, n=6, s=1, punta=0.34, incl=0.25, front=(0.3, 0.2, 0.9)):
    """Cristall de n cares acabat en punta, amb les arestes vives."""
    R = np.random.default_rng(s); B = base(d, front); p = np.asarray(p, float); a = (np.arange(n) + R.uniform(-0.16, 0.16, n)) / n * 2 * np.pi + R.uniform(0, 1); h = l * (1 - punta) * (1 + R.uniform(-0.13, 0.13, n)); q = lambda t, y, k: p + B @ A(np.sin(t) * r * k, y, np.cos(t) * r * k)
    V = [q(t, 0, 0.72) for t in a] + [q(t, y, 1.0) for t, y in zip(a, h)] + [p + B @ A(incl * r * np.sin(a[0]), l, incl * r * np.cos(a[0])), p]; F = []
    for i in range(n): j = (i + 1) % n; F += [[i, j, n + j], [i, n + j, n + i], [n + i, n + j, 2 * n], [2 * n + 1, j, i]]
    m = dura(Malla(np.array(V), np.array(F))); c = m.V.mean(0); return Malla(m.V, m.F, np.where(((m.V - c) * m.N).sum(1)[:, None] < 0, -m.N, m.N))


def anells(fig, P, r, pas=4, w=0.22, a0=1.35, ini=3, fi=3, **o):
    """Ratlles que volten un tub (cua, tentacle, banya)."""
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; r = np.broadcast_to(r, len(P)); C = fig.R.T @ A(0, 0, 1)
    for i in range(ini, len(P) - fi, pas): Z = C - T[i] * (C @ T[i]); Z /= np.linalg.norm(Z); X = np.cross(T[i], Z); fig.raya([P[i] + (X * np.sin(t) + Z * np.cos(t)) * r[i] * 1.01 + T[i] * 0.12 * r[i] * np.cos(t) for t in np.linspace(-a0, a0, 9)], w, marge=0.5, **o)


def llanterna(fig, nom, o, T, k, fe, cols, f=1.0, posts=5, w=0.85, a0=0.3, ansa=True, foc=1.0):
    """Fanal de mà amb la flama de debò a dins."""
    o = np.asarray(o, float); q = lambda *v: o + T @ (A(*v) * k); P = lambda L: [(r * k, y * k) for r, y in L]
    fig.posa(nom + 'b', torn(P([(0, -3.5), (2.3, -3.5), (2.55, -3.1), (2.2, -2.5), (0, -2.4)]), o, T), fe, w=w, res=0.12, brill=0.3); fig.posa(nom + 't', torn(P([(0, 2.1), (2.7, 2.1), (2.8, 2.45), (1.6, 3.5), (0.9, 4.0), (0.8, 4.7), (0, 4.8)]), o, T), fe, w=w, res=0.12, brill=0.3)
    for i in range(posts): a = a0 + i * 2 * np.pi / posts; fig.posa(nom + 'p%d' % i, con(q(2.05 * np.sin(a), -2.6, 2.05 * np.cos(a)), q(2.05 * np.sin(a), 2.2, 2.05 * np.cos(a)), 0.24 * k, 0.24 * k), fe, w=0.6 * w, res=0.1)
    flama3(fig, nom + 'f', q(0, -2.3, 0), 4.2 * k * foc, cols)
    if ansa: fig.posa(nom + 'a', anella(q(0, 5.55, 0), 1.0 * k, 0.22 * k, T @ A(0.35, 0, 1)), fe, w=0.6 * w, brill=0.3)
    fig.fanal(q(0, -0.4, 0), cols[0], f, 7.0 * max(k, 0.8)); fig.glow(q(0, -0.4, 0), 6.5 * k, cols[0], 0.42); fig.glow(q(0, -0.8, 0), 3.0 * k, cols[1], 0.4); return q


def dentat(n, r1, r2, gir=0.12, ample=0.19):
    """Contorn d'una roda de n dents, per fer-ne una placa."""
    P = []; w = 2 * np.pi / n
    for i in range(n):
        a = i * w + gir
        for f, r in ((-ample - 0.07, r1), (-ample, r2), (ample, r2), (ample + 0.07, r1)): P.append((np.sin(a + f * w) * r, np.cos(a + f * w) * r))
    return P[::-1]
