# sala.py — una sala sencera com a maqueta: terra, parets i racons, vista des de dalt (càmera a 45°, sense perspectiva).
# Les mides són les del joc: el terra fa 178 × 287 i el full hi afegeix les parets (11 a cada costat, 24 a dalt i 11 a baix).
from peces import *
from mira import Figura, hexa, st
from scipy.spatial import Voronoi

RW, RH, MX, MT, MB, K, ALT = 178, 287, 11, 24, 11, 0.5 ** 0.5, 24.0
PLA = rot((1, 0, 0), -90)   # per ajeure una placa a terra: (u, v, w) → (u, w, −v)
mescla = lambda a, b, t: '#' + ''.join('%02x' % int(round(np.clip(v, 0, 1) * 255)) for v in hexa(a) + (hexa(b) - hexa(a)) * t)

def lloc(x, y, h=0.0):
    """Punt de la maqueta que es veu al punt (x, y) de la sala quan és a l'alçada h."""
    return A(x - RW / 2, h, (y + h * K) / K)

def retalla(P, p, n):
    """Polígon tallat per una recta: es queda la banda contrària a n."""
    P = np.asarray(P, float); d = (P - np.asarray(p, float)) @ (np.asarray(n, float) / np.linalg.norm(n)); O = []
    for i in range(len(P)):
        j = (i + 1) % len(P)
        if d[i] <= 0: O.append(P[i])
        if (d[i] < 0) != (d[j] < 0) and abs(d[i] - d[j]) > 1e-9: O.append(P[i] + (P[j] - P[i]) * d[i] / (d[i] - d[j]))
    return np.array(O)

def parteix(P, c, n, buit, R, zig=1.3):
    """Trenca un polígon convex en dos per una esquerda en ziga-zaga que passa per c."""
    P = np.asarray(P, float); n = np.asarray(n, float) / np.linalg.norm(n); d = (P - c) @ n; I = [i for i in range(len(P)) if (d[i] < 0) != (d[(i + 1) % len(P)] < 0)]
    if len(I) != 2: return [P]
    q = [P[i] + (P[(i + 1) % len(P)] - P[i]) * d[i] / (d[i] - d[(i + 1) % len(P)]) for i in I]; m = max(2, int(np.linalg.norm(q[1] - q[0]) / 6)); t = np.linspace(0, 1, m + 1)[1:-1] + R.uniform(-0.3, 0.3, m - 1) / m; Z = q[0] + (q[1] - q[0]) * t[:, None] + n * (R.uniform(0.35, 1.0, m - 1) * zig * np.where(np.arange(m - 1) % 2, 1, -1))[:, None]; g = n * buit / 2; a, b = I
    U1 = np.vstack([P[a + 1:b + 1]]); U2 = np.vstack([P[b + 1:], P[:a + 1]]); s = 1 if d[a + 1] > 0 else -1
    return [np.vstack([q[0] + g * s, U1, q[1] + g * s, Z[::-1] + g * s]), np.vstack([q[1] - g * s, U2, q[0] - g * s, Z - g * s])]

def area(P): x, y = np.asarray(P).T; return abs(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1))) / 2

def encongeix(P, g):
    """Encongeix un polígon convex una distància g per cada costat."""
    P = np.asarray(P, float); c = P.mean(0); O = P
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]; n = A(b[1] - a[1], a[0] - b[0]); n /= max(np.linalg.norm(n), 1e-9)
        if n @ (c - a) > 0: n = -n
        O = retalla(O, a - n * g, n)
        if len(O) < 3: return O
    return O

class Sala(Figura):
    def __init__(s, pal, llav=1, px=12, llum=(0.20, 0.80, 0.66)):
        super().__init__(gir=0, cap=45, D=1e7, px=px, U=RW + 2 * MX, alt=RH + MT + MB, y0=MT, llum=llum, fi=0.5); s.L = s.R @ s.L; s.pal, s.llav, s.rg, s.n = pal, llav, np.random.default_rng(llav), 0; s.calma = 1.0

    def nom(s, p='p'): s.n += 1; return p + str(s.n)
    def terra(s, m, col, **o): return s.posa(s.nom('t_'), m, col, **{**dict(w=0.46, tinta=s.pal['junt'], ta=0.7, pla=0.6, canto=0.5), **o})
    def paret(s, m, col, **o): return s.posa(s.nom('w_'), m, col, **{**dict(w=0.66, res=0.42), **o})

    def linies(s, ib, zb, N, M):
        """Les línies del terra es trenquen i s'afinen cap al centre: el mig de la sala ha de quedar net."""
        out = []
        for q in super().linies(ib, zb, N, M):
            if 'f' not in q or not s.P[q['f'] - 1]['nom'].startswith('t_') or len(q['P']) < 4: out.append(q); continue
            P = q['P']; x, y = P[:, 0] / s.px - MX, P[:, 1] / s.px - MT; d = np.minimum(np.minimum(x, RW - x), np.minimum(y, RH - y)); Z = np.zeros(len(x)); n = 0.6 * soroll3(np.c_[x / 21, y / 21, Z], s.llav + 4) + 0.4 * soroll3(np.c_[x / 7, y / 7, Z], s.llav + 5)
            v = n + 0.62 - 0.92 * s.calma * st(6, 58, d); g = q['g'] * (0.45 + 0.55 * st(0, 0.5, v)) * (1 - 0.3 * s.calma * st(6, 58, d)); ok = np.r_[False, v > 0, False]; i0 = np.nonzero(ok[1:] & ~ok[:-1])[0]; i1 = np.nonzero(~ok[1:] & ok[:-1])[0]
            for a, b in zip(i0, i1):
                if b - a >= 7: out.append({**q, 'P': P[a:b], 'g': g[a:b], 'v': bool(q['v']) and a == 0 and b == len(P)})
        return out

    # --- terra
    def tons(s, k=None):
        p = s.pal; t = s.rg.random() if k is None else k; a = mescla(p['terra2'], p['terra1'], t); return a, mescla(a, p['terra3'], 0.38)

    def llosa(s, P, h=0.0, col=None, inc=1.2, gr=1.5, rug=0.13, pell=None, talla=None, **o):
        """Una pedra plana. P: polígon en coordenades de la sala (x, y)."""
        P = np.asarray(P, float)
        if len(P) < 3 or area(P) < 14: return
        c = P.mean(0); R = s.rg; T = rot((1, 0, 0), R.uniform(-inc, inc)) @ rot((0, 0, 1), R.uniform(-inc, inc)) @ PLA; V = np.c_[P[:, 0] - c[0], -(P[:, 1] - c[1]) / K]; a, b = col or s.tons(); sd = int(R.integers(1, 999)); m = placa(V, gr, lloc(c[0], c[1]) + A(0, h - gr, 0), T, r=0.55); m = rugos(m, rug, 2.6, sd)
        s.terra(m, a, res=0.5, pell=pell(a, b, sd) if pell else s.pellterra(a, b, sd), **o)

    def pellterra(s, a, b, sd, mol=None):
        """Dos tons a grans pinzellades, més fosc prop de les parets i molsa als racons."""
        p = s.pal; f0 = taques(a, b, 7.0, 0.16, sd, 0.18); mo = p.get('molsa'); lim = p.get('mol', 0.62) if mol is None else mol
        def f(V, N):
            c = f0(V, N); x, y = V[:, 0] + RW / 2, V[:, 2] * K; d = np.minimum(np.minimum(x, RW - x), np.minimum(y, RH - y)); n = soroll3(np.c_[x / 34, y / 34, 0 * x], s.llav + 8)
            c = c * (1 + 0.16 * n + 0.10 * st(10, 70, d) - 0.16 * st(16, 0, d))[:, None]; q = hexa(p['fred']); c = c + (c.mean(1)[:, None] * q / q.mean() - c) * (0.45 * st(-0.1, 0.5, soroll3(np.c_[x / 46, y / 46, 0 * x + 3], s.llav + 9)))[:, None]
            if mo is not None: k = st(lim - 0.07, lim + 0.07, 0.62 * st(30, 0, d) + 0.50 * soroll3(V * (0.09, 0.09, 0.07), s.llav + 2) + 0.17 * soroll3(V * 0.36, s.llav + 3)); w = hexa(mo) + (hexa(p['molsa2']) - hexa(mo)) * st(-0.35, 0.35, soroll3(V * 0.24, s.llav + 6))[:, None]; c = c + (w - c) * k[:, None] * 0.82
            return c
        return f

    def fons(s, col=None): s.terra(rugos(caixa((0, -4.0, (RH / 2) / K), (RW / 2 + 1, 2.6, RH / 2 / K + 14), 0.2), 0.3, 5.0, 3), col or s.pal['fang'], w=0, res=1.2, pell=s.pellterra(col or s.pal['fang'], mescla(col or s.pal['fang'], '#000000', 0.25), 5))

    def esmicola(s, P, trenc, buit=0.8, mena=0):
        """Pot partir una llosa en trossos i escantonar-la."""
        R = s.rg; P = np.asarray(P, float); L = [P]
        if R.random() < trenc:
            c = P.mean(0) + R.uniform(-4, 4, 2); a = R.uniform(0, np.pi); L = parteix(P, c, (np.cos(a), np.sin(a)), buit, R)
        O = []
        for q in L:
            if len(q) == 4 and R.random() < 0.4: i = R.integers(len(q)); n = q[i] - q.mean(0); n = n / np.linalg.norm(n) + R.normal(0, 0.25, 2); q = retalla(q, q[i] - n * R.uniform(1.5, 4.5), n)
            O.append(q)
        return O

    def lloses(s, h=(24, 36), w=(24, 46), buit=1.0, trenc=0.26, falta=0.0, jit=1.6, **o):
        """Enllosat de filades irregulars."""
        R = s.rg; y = -2.0
        while y < RH + 16:
            hh = R.uniform(*h); x = -R.uniform(2, 26)
            while x < RW + 1:
                ww = R.uniform(*w); x1 = x + ww; a, b = max(x, -3), min(x1, RW + 3)
                if b - a > 5 and R.random() > falta: P = A((a, y), (b, y), (b, y + hh), (a, y + hh)) + R.uniform(-jit, jit, (4, 2)) + A((buit / 2, buit / 2), (-buit / 2, buit / 2), (-buit / 2, -buit / 2), (buit / 2, -buit / 2)); [s.llosa(q, R.uniform(-0.45, 0.35), **o) for q in s.esmicola(P, trenc)]
                x = x1
            y += hh

    def roques(s, mida=30, buit=1.6, falta=0.1, h=(-0.5, 0.5), trenc=0.15, **o):
        """Terra de roca partida en plaques de forma lliure."""
        R = s.rg; nx, ny = int((RW + 40) / mida) + 1, int((RH + 50) / mida) + 1; G = np.array([(-20 + (i + 0.5 * (j % 2)) * mida, -20 + j * mida) for i in range(nx) for j in range(ny)], float) + R.uniform(-0.33, 0.33, (nx * ny, 2)) * mida; V = Voronoi(G)
        for r in V.point_region:
            v = V.regions[r]
            if not v or -1 in v: continue
            P = V.vertices[v]
            for p, n in (((-3, 0), (-1, 0)), ((RW + 3, 0), (1, 0)), ((0, -3), (0, -1)), ((0, RH + 16), (0, 1))):
                if len(P) > 2: P = retalla(P, p, n)
            if len(P) < 3 or R.random() < falta: continue
            P = encongeix(P, buit / 2)
            if len(P) > 2: [s.llosa(q, R.uniform(*h), **o) for q in s.esmicola(P, trenc)]

    def pedretes(s, n=26, r=(0.7, 2.0), cols=None):
        R = s.rg
        for i in range(n):
            u = R.random(); k = R.uniform(*r); x = R.uniform(1, RW - 1) if u < 0.4 else R.uniform(1, 13) if u < 0.7 else RW - R.uniform(1, 13); y = (R.uniform(2, 10) if R.random() < 0.6 else R.uniform(RH - 12, RH - 2)) if u < 0.4 else R.uniform(4, RH - 4); a, b = cols or s.tons(); s.terra(rugos(cares(ovoide(lloc(x, y) + A(0, k * 0.4, 0), (k, k * 0.7, k * R.uniform(0.8, 1.2)), rot((0, 1, 0), R.uniform(0, 180))), 1.6, 0.4, i), 0.05, 0.8, i), a, w=0.42, res=0.22, ta=0.9)

    # --- parets
    def pedra(s, k=None):
        p = s.pal; t = s.rg.random() if k is None else k; a = mescla(p['paret2'], p['paret1'], t); return a, mescla(a, p['paret3'], 0.5)

    def pellparet(s, a, b, sd, mol=None):
        p = s.pal; f0 = taques(a, b, 3.6, 0.20, sd, 0.14); mo = p.get('molsa'); lim = p.get('molp', 0.95) if mol is None else mol
        def f(V, N):
            c = f0(V, N)
            if mo is not None: k = st(lim - 0.05, lim + 0.05, N[:, 1] * 0.75 + 0.55 * soroll3(V * 0.10, s.llav + 3) + 0.14 * soroll3(V * 0.42, 4))[:, None]; w = hexa(mo) + (hexa(p['molsa2']) - hexa(mo)) * st(-0.35, 0.35, soroll3(V * 0.30, s.llav + 7))[:, None]; c = c + (w - c) * k * 0.92
            return c * (1 - 0.22 * st(9, 0, V[:, 1]) * (V[:, 2] > -1) * (V[:, 2] < 6))[:, None]
        return f

    def bloc(s, c, h, inc=1.2, rad=0.7, tall=0.30, col=None, mol=None, pell=None, **o):
        R = s.rg; sd = int(R.integers(1, 999)); a, b = col or s.pedra(); T = rot((0, 1, 0), R.uniform(-inc, inc)) @ rot((0, 0, 1), R.uniform(-inc, inc) * 0.5); return s.paret(cares(rugos(caixa(c, h, rad, T), 0.14, 1.8, sd), 2.6, tall, sd, bloc=True), a, pell=(pell or s.pellparet)(a, b, sd, mol) if pell is None else pell(a, b, sd), **o)

    def nucli(s, col='#141218', enrere=0.0, baixa=1.2):
        """El cos fosc de les parets: fa l'ombra i tapa els junts."""
        zf = (RH + ALT * K) / K; Z = (zf + 14 + 9) / 2; h = ALT / 2 - baixa; [s.paret(caixa(((RW / 2 + 5.4) * q, h, zf / 2 + 2), (5.0, h, Z), 0.2), col, res=0.9, w=0) for q in (-1, 1)]; s.paret(caixa((0, h, zf + 7.2), (RW / 2 + 10, h, 6.6), 0.2), col, res=0.9, w=0); s.paret(caixa((0, h, -4.2 - enrere), (RW / 2 + 10, h, 3.2), 0.2), col, res=0.9, w=0)

    def dalt(s, files=(10.0, 10.0), w=(17, 30), cim=(20, 34), vol=1.0, peu=True):
        """Paret del fons: filades de carreus de cara i un cimal que vola."""
        R = s.rg; y = 0.0
        for k, h in enumerate(files):
            x = -RW / 2 - 2 - R.uniform(0, 12)
            while x < RW / 2 + 2: ww = R.uniform(*w); s.bloc(A(x + ww / 2, y + h / 2, -3.2 + R.uniform(-0.25, 0.25)), A(ww / 2 - 0.10, h / 2 - 0.08, 3.4)); x += ww
            y += h
        x = -RW / 2 - 2 - R.uniform(0, 14)
        while x < RW / 2 + 2: ww = R.uniform(*cim); s.bloc(A(x + ww / 2, y + (ALT - y) / 2 + R.uniform(-0.15, 0.25), -3.2), A(ww / 2 - 0.10, (ALT - y) / 2, 3.6 + vol), mol=s.pal.get('molc', 0.80)); x += ww
        if peu:
            x = -RW / 2 - R.uniform(0, 9)
            while x < RW / 2 + 2: ww = R.uniform(9, 20); s.bloc(A(x + ww / 2, 1.5, 0.5 + R.uniform(-0.2, 0.3)), A(ww / 2 - 0.10, R.uniform(1.6, 2.4), 1.4), col=s.pedra(R.uniform(0, 0.5))); x += ww

    def costats(s, l=(22, 40), amp=4.9):
        """Parets dels costats i de baix: se'n veu la part de dalt."""
        R = s.rg; zf = (RH + ALT * K) / K; m = s.pal.get('molc', 0.80)
        for q in (-1, 1):
            z = -8.0
            while z < zf: ll = R.uniform(*l); z1 = zf if zf - z - ll < 14 else z + ll; j = R.uniform(-0.5, 0.5); s.bloc(A((RW / 2 + amp + j) * q, ALT - 2.0 + R.uniform(-0.3, 0.3), (z + z1) / 2), A(amp + 0.35, 2.4, (z1 - z) / 2 - 0.12), mol=m, inc=0.8); z = z1
        x = -RW / 2 - 1
        while x < RW / 2 + 1: ww = R.uniform(20, 38); x1 = RW / 2 + 1 if RW / 2 + 1 - x - ww < 12 else x + ww; s.bloc(A((x + x1) / 2, ALT - 2.0 + R.uniform(-0.3, 0.3), zf + 6.9 + R.uniform(-0.5, 0.5)), A((x1 - x) / 2 - 0.12, 2.4, 6.9), mol=m, inc=0.8); x = x1
        [s.bloc(A((RW / 2 + 4.6) * q, ALT - 1.0, z), A(6.3, 3.2, 8.0 if z > 0 else 6.6), mol=m, inc=2.0, w=0.75) for q in (-1, 1) for z in (zf + 6.4, -3.0)]

    def pilar(s, x, w=5.0, f=2.4, cap=True):
        """Pilastra adossada a la paret del fons."""
        x -= RW / 2; s.bloc(A(x, 2.0, 0.8), A(w + 1.2, 2.2, f + 1.2), w=0.72); s.bloc(A(x, 8.0, 0.4), A(w, 4.0, f), w=0.72); s.bloc(A(x, 15.6, 0.4), A(w, 3.8, f), w=0.72)
        if cap: s.bloc(A(x, 22.6, 0.4), A(w + 1.6, 2.6, f + 2.0), w=0.75, mol=s.pal.get('molc', 0.80))

    # --- altres terres
    def pellfusta(s, a, b, sd, eix=(3.4, 1.0, 0.34), m=2.2, tall=0.16):
        f0 = taques(a, b, m, tall, sd, 0.16, eix)
        def f(V, N):
            c = f0(V, N); d = np.minimum(np.minimum(V[:, 0] + RW / 2, RW / 2 - V[:, 0]), np.minimum(V[:, 2] * K, RH - V[:, 2] * K)); return c * (1 + 0.08 * st(10, 70, d) - 0.18 * st(18, 0, d) + 0.08 * soroll3(np.c_[V[:, 0] / 40, V[:, 2] / 40, 0 * d], s.llav + 8))[:, None]
        return f

    def posts(s, h=(11.5, 15.5), l=(46, 92), claus=True):
        """Terra de fusta: posts de paret a paret, amb claus i juntes."""
        R = s.rg; y = -2.0
        while y < RH + 16:
            hh = R.uniform(*h); x = -R.uniform(4, 60)
            while x < RW + 1:
                ll = R.uniform(*l); a, b = max(x, -3), min(x + ll, RW + 3); x += ll
                if b - a < 4: continue
                c, d = s.tons(); sd = int(R.integers(1, 999)); s.terra(rugos(caixa(lloc((a + b) / 2, y + hh / 2) + A(0, R.uniform(-0.35, 0.3) - 1.2, 0), ((b - a) / 2 - 0.35, 1.2, hh / 2 / K - 0.5), 0.45, rot((0, 1, 0), R.uniform(-0.35, 0.35)) @ rot((1, 0, 0), R.uniform(-0.8, 0.8))), 0.10, 2.4, sd), c, res=0.5, pell=s.pellfusta(c, d, sd))
                for i in range(3):   # vetes i algun nus
                    u, w = R.uniform(a + 4, max(a + 5, b - 18)), y + hh * R.uniform(0.2, 0.8); L = R.uniform(8, 24); s.raya([lloc(min(u + t * L, b - 1), w + 0.7 * np.sin(t * 5 + i)) + A(0, 0.3, 0) for t in np.linspace(0, 1, 9)], 0.22, marge=1.0, c=s.pal['junt'], a=0.4)
                if R.random() < 0.3 and b - a > 24: u, w = R.uniform(a + 8, b - 8), y + hh / 2; [s.raya([lloc(u + k * 2.6 * np.cos(t), w + k * 1.4 * np.sin(t)) + A(0, 0.3, 0) for t in np.linspace(0, 6.0, 14)], 0.24, marge=1.0, c=s.pal['junt'], a=0.45) for k in (0.45, 1.0)]
                if claus: [s.terra(ovoide(lloc(u, y + hh * w) + A(0, 0.1, 0), (0.75, 0.35, 0.75)), s.pal.get('clau', '#2c2622'), w=0.3, res=0.2) for u in (a + 2.6, b - 2.6) for w in (0.28, 0.72) if 1 < u < RW - 1]
            y += hh

    def planxes(s, nx=3, ny=6):
        """Planxes de metall amb el cantell aixecat, reblons i alguna reixeta."""
        R = s.rg; xs = np.linspace(-2, RW + 2, nx + 1) + np.r_[0, R.uniform(-5, 5, nx - 1), 0]; ys = np.linspace(-2, RH + 16, ny + 1) + np.r_[0, R.uniform(-5, 5, ny - 1), 0]
        for i in range(nx):
            for j in range(ny):
                parts = [(xs[i], ys[j], xs[i + 1], ys[j + 1])]
                if R.random() < 0.4: u = xs[i] + (xs[i + 1] - xs[i]) * R.uniform(0.4, 0.6); parts = [(xs[i], ys[j], u, ys[j + 1]), (u, ys[j], xs[i + 1], ys[j + 1])]
                for x0, y0, x1, y1 in parts:
                    a, b = s.tons(); sd = int(R.integers(1, 999)); c = lloc((x0 + x1) / 2, (y0 + y1) / 2); h = A((x1 - x0) / 2 - 0.4, 1.2, (y1 - y0) / 2 / K - 0.6); sol = caixa(c + A(0, R.uniform(-0.25, 0.25) - 1.2, 0), h, 0.4)
                    rx = R.random(); vora_ = min(np.min(np.abs(A(x0, RW - x1))), np.min(np.abs(A(y0, RH - y1)))) < 30
                    if rx < 0.34 and vora_: n = 5; sol = treu(sol, *[caixa(c + A(0, 0, (k - (n - 1) / 2) * h[2] * 0.26), (h[0] * 0.55, 3, h[2] * 0.062), 0.4) for k in range(n)])
                    s.terra(rugos(sol, 0.05, 3.0, sd), a, res=0.45, brill=0.12, pell=s.pellterra(a, s.pal['rovell'] if R.random() < 0.55 else b, sd))
                    if rx >= 0.34: s.raya([c + A(h[0] * u, 0.12, h[2] * w) for u, w in ((-0.86, -0.86), (0.86, -0.86), (0.86, 0.86), (-0.86, 0.86), (-0.86, -0.86))], 0.26, marge=0.8, c=s.pal['junt'], a=0.5)
                    [s.terra(ovoide(c + A((h[0] - 3.2) * u, 0.15, (h[2] - 4.2) * w), (1.05, 0.7, 1.05)), mescla(a, '#ffffff', 0.12), w=0.36, res=0.2, brill=0.3) for u in (-1, 1) for w in (-1, 0, 1)]

    def anellterra(s, x, y, r, col, w=0.6, a0=0, a1=360, a=0.6, n=70):
        s.raya([lloc(x + r * np.sin(t), y - r * np.cos(t) * 1.0) + A(0, 0.35, 0) for t in np.radians(np.linspace(a0, a1, n))], w, marge=2.0, c=col, a=a)

    def mates(s, n, on, cols, h=(3.0, 6.5), k=1.0, **o):
        """Mates d'herba: cada fulla és una punxa doblegada. on(R) torna (x, y)."""
        R = s.rg
        for i in range(n):
            x, y = on(R); m = R.integers(3, 6); H = R.uniform(*h) * k; P = lloc(x, y)
            for j in range(m): a = (j - (m - 1) / 2) * 0.42 + R.uniform(-0.15, 0.15); e = P + A((j - (m - 1) / 2) * 0.75 * k, 0, R.uniform(-0.6, 0.6)); l = H * R.uniform(0.7, 1.1); s.posa(s.nom('h_'), tubm(corba([e, e + A(np.sin(a) * l * 0.35, l * 0.6, 0.3), e + A(np.sin(a) * l * 0.95, l * 0.98, 0.9)], pas=4), np.linspace(0.62, 0.06, 9) * k, 5), cols[int(R.integers(len(cols)))], **{**dict(w=0.40, tinta=s.pal['junt'], ta=0.85, canto=0.6), **o})

    # --- altres parets
    def dalt_troncs(s, r=(3.1, 4.1)):
        """Estacada: troncs drets amb la punta feta a cop de destral, lligats amb corda."""
        R = s.rg; x = -RW / 2 - 6
        while x < RW / 2 + 8:
            q = R.uniform(*r); x += q; a, b = s.pedra(); H = ALT + R.uniform(-2.0, 1.6); c = A(x, 0, -3.0 + R.uniform(-0.6, 0.6)); s.paret(rugos(U(con(c, c + A(R.uniform(-0.3, 0.3), H - 4.5, 0), q, q * 0.95), con(c + A(0, H - 5, 0), c + A(0, H + 1.2, 0), q * 0.95, 0.5), k=0.5), 0.14, 1.2, int(R.integers(99))), a, w=0.75, pell=taques(a, b, 1.6, 0.16, int(R.integers(99)), 0.14, (0.5, 3.4, 0.5))); s.raya([c + A(q * 0.35 * np.sin(k), 3 + 14 * k, q * 0.96) for k in np.linspace(0, 1, 8)], 0.26, marge=1.0); x += q * 0.96
        for y in (6.6, 15.6): corda(s, s.nom('w_c'), np.array([(u, y + 0.5 * np.sin(u * 0.13), 1.0 + 0.5 * np.sin(u * 0.86)) for u in np.linspace(-RW / 2 - 2, RW / 2 + 2, 160)]), 0.75, s.pal['corda'], w=0.4)

    def costats_troncs(s, r=(4.2, 5.3)):
        R = s.rg; zf = (RH + ALT * K) / K
        def tronc(p, q):
            a, b = s.pedra(); f = taques('#8f704e', '#735637', 1.4, 0.2, int(R.integers(99)), 0.14); cc = A(p[0], 0, p[2]); H = ALT + R.uniform(-1.4, 1.0); s.paret(rugos(torn([(0, 0), (q, 0), (q, H - 0.7), (q - 0.7, H), (0, H + 0.15)], cc, ang=lambda t, rr, y: 1 + 0.03 * np.sin(5 * t + p[2])), 0.10, 1.4, int(R.integers(99))), a, w=0.75, pell=lambda V, N: np.where((N[:, 1] > 0.75)[:, None], f(V, N) * (0.86 + 0.14 * np.sin(np.hypot(V[:, 0] - cc[0], V[:, 2] - cc[2]) * 3.4))[:, None], taques(a, b, 1.6, 0.16, 3, 0.14)(V, N)))
            for k in (0.35, 0.66): s.raya([cc + A(q * k * np.cos(t), H + 0.3, q * k * np.sin(t)) for t in np.linspace(R.uniform(0, 3), 5.6 + R.uniform(0, 1), 22)], 0.24, marge=1.0)
        for q in (-1, 1):
            z = -5.0
            while z < zf + 10: k = R.uniform(*r); z += k * 0.98; tronc(A((RW / 2 + 5.2) * q + R.uniform(-0.6, 0.6), 0, z), k); z += k * 0.98
        x = -RW / 2 + 1
        while x < RW / 2 - 1: k = R.uniform(5.2, 6.4); x += k * 0.98; tronc(A(x, 0, zf + 6.6 + R.uniform(-0.6, 0.6)), k); x += k * 0.98

    def dalt_columnes(s, r=4.6):
        """Paret de columnes de basalt."""
        R = s.rg; hx = [(r * np.cos(a), r * np.sin(a)) for a in np.radians(np.arange(0, 360, 60))]; dx = r * 1.52
        for fil in range(2):
            for i in range(-15, 16):
                H = ALT + R.uniform(-1.5, 1.5) if fil == 0 else R.uniform(5, 19) * (1 if R.random() < 0.8 else 0.4); x = i * dx; z = -4.6 + (r * 0.88 if i % 2 else 0) + (fil * r * 1.76) - 4.0
                if z > 1.6: continue
                a, b = s.pedra(); s.paret(rugos(placa(hx, H / 2, (x, H / 2, z), PLA @ rot((0, 0, 1), R.uniform(-4, 4)), r=0.35), 0.10, 1.4, i + 50), a, w=0.72, res=0.36, pell=s.pellparet(a, b, int(R.integers(99))))

    def costats_columnes(s, r=5.0):
        R = s.rg; zf = (RH + ALT * K) / K; hx = [(r * np.cos(a), r * np.sin(a)) for a in np.radians(np.arange(0, 360, 60))]
        def col(x, z): a, b = s.pedra(); H = ALT + R.uniform(-3.4, 1.0); s.paret(rugos(placa(hx, 5.0, (x, H - 5.0, z), PLA @ rot((0, 0, 1), R.uniform(-4, 4)), r=0.35), 0.10, 1.4, int(R.integers(99))), a, w=0.72, res=0.4, pell=s.pellparet(a, b, int(R.integers(99))))
        for q in (-1, 1): [col((RW / 2 + 4.6 + (7.6 if j else 0)) * q, -6 + i * r * 1.76 + (r * 0.88 if j else 0)) for j in range(2) for i in range(int((zf + 18) / (r * 1.76)) + 1)]
        [col(-RW / 2 - 2 + i * r * 1.52, zf + 5.0 + j * r * 1.76 + (r * 0.88 if i % 2 else 0)) for j in range(2) for i in range(int((RW + 4) / (r * 1.52)) + 2)]

    def dalt_roca(s, n=26, amp=0.42):
        """Paret de roca viva."""
        R = s.rg
        for fil, (y, ry) in enumerate(((3.0, 5.6), (11.5, 7.0), (20.0, 5.2))):
            x = -RW / 2 - 4
            while x < RW / 2 + 6: w = R.uniform(7.5, 13); a, b = s.pedra(); sd = int(R.integers(999)); s.paret(cares(rugos(ovoide((x + w * 0.8, y + R.uniform(-1, 1), -4.4 + R.uniform(-0.6, 0.8) + (0.8 if fil == 0 else 0)), (w, ry * R.uniform(0.9, 1.15), 5.2)), 0.22, 2.2, sd), 3.2, amp, sd), a, w=0.75, pell=s.pellparet(a, b, sd)); x += w * 1.45

    def costats_roca(s, amp=0.42):
        R = s.rg; zf = (RH + ALT * K) / K
        def roca(x, z, rx, rz): a, b = s.pedra(); sd = int(R.integers(999)); s.paret(cares(rugos(ovoide((x, ALT - 5.0 + R.uniform(-1.2, 0.8), z), (rx, 6.4, rz)), 0.22, 2.4, sd), 3.2, amp, sd), a, w=0.75, pell=s.pellparet(a, b, sd))
        for q in (-1, 1):
            z = -6.0
            while z < zf + 8: k = R.uniform(8, 15); z += k * 0.72; roca((RW / 2 + 6.0 + R.uniform(-0.6, 0.8)) * q, z, R.uniform(6.2, 7.4), k); z += k * 0.72
        x = -RW / 2 - 2
        while x < RW / 2 + 2: k = R.uniform(8, 15); x += k * 0.72; roca(x, zf + 8.4 + R.uniform(-0.6, 0.8), k, R.uniform(8.6, 10)); x += k * 0.72

    def dalt_fusta(s):
        """Paret de maó i bigues, amb posts drets a dalt."""
        R = s.rg; x = -RW / 2 - 4; M = s.pal['mao']
        for fil in range(3):
            x = -RW / 2 - 3 - (fil % 2) * 4.5
            while x < RW / 2 + 2: w = R.uniform(8.5, 10.5); a = mescla(M[0], M[1], R.random()); s.bloc(A(x + w / 2, 1.9 + fil * 3.7, -2.6 + R.uniform(-0.25, 0.25)), A(w / 2 - 0.12, 1.75, 2.8), col=(a, mescla(a, M[2], 0.5)), w=0.6, rad=0.5); x += w
        x = -RW / 2 - 3
        while x < RW / 2 + 2: w = R.uniform(6.5, 9.5); a, b = s.pedra(); s.paret(rugos(caixa((x + w / 2, 17.0, -2.4 + R.uniform(-0.3, 0.3)), (w / 2 - 0.10, 6.0, 1.6), 0.3), 0.08, 1.6, int(R.integers(99))), a, w=0.6, pell=taques(a, b, 1.7, 0.16, int(R.integers(99)), 0.14, (0.45, 3.2, 0.45))); x += w
        B = s.pal['biga']; big = lambda c, h, eix: s.paret(cares(rugos(caixa(c, h, 0.5), 0.12, 1.6, int(R.integers(99))), 2.4, 0.2, int(R.integers(99)), bloc=True), B[0], w=0.78, pell=taques(B[0], B[1], 1.8, 0.18, int(R.integers(99)), 0.14, eix)); big((0, 11.6, -0.6), (RW / 2 + 6, 1.5, 2.2), (3.4, 0.5, 0.5)); big((0, 22.8, -3.0), (RW / 2 + 6, 1.9, 5.0), (3.4, 0.5, 0.5)); [big((u - RW / 2, 11.5, 0.2), (2.3, 11.5, 2.2), (0.5, 3.4, 0.5)) for u in (3, 14, RW - 14, RW - 3)]

    def costats_fusta(s):
        R = s.rg; zf = (RH + ALT * K) / K; B = s.pal['biga']; big = lambda c, h, eix: s.paret(cares(rugos(caixa(c, h, 0.5, rot((0, 1, 0), R.uniform(-0.3, 0.3))), 0.12, 1.8, int(R.integers(99))), 2.4, 0.2, int(R.integers(99)), bloc=True), (lambda t: mescla(B[0], B[1], t))(R.random() * 0.6), w=0.78, pell=taques(B[0], B[1], 1.8, 0.14, int(R.integers(99)), 0.14, eix))
        for q in (-1, 1):
            for j, dx in enumerate((2.4, 7.4)):
                z = -8.0 - 20 * j
                while z < zf + 12: l = R.uniform(60, 100); big(((RW / 2 + dx) * q, ALT - 2.0 + R.uniform(-0.3, 0.3), z + l / 2), (2.35, 2.2, l / 2 - 0.2), (0.5, 0.5, 3.6)); z += l
            z = 8
            while z < zf: big(((RW / 2 + 4.8) * q, ALT + 0.6, z), (5.6, 1.1, 2.4), (3.0, 0.5, 0.5)); [reblo(s, s.nom('w_r'), ((RW / 2 + d) * q, ALT + 1.8, z), (0, 1, 0.01), '#8d8f9a', 0.62, 0.36) for d in (2.4, 7.4)]; z += R.uniform(52, 84)
        for j, dz in enumerate((3.2, 10.0)):
            x = -RW / 2 - 6 - 20 * j
            while x < RW / 2 + 4: l = R.uniform(60, 100); big((x + l / 2, ALT - 2.0 + R.uniform(-0.3, 0.3), zf + dz), (l / 2 - 0.2, 2.2, 3.25), (3.6, 0.5, 0.5)); x += l

    def dalt_metall(s):
        """Paret de planxes, canonades i una filera de reblons."""
        R = s.rg; x = -RW / 2 - 4
        while x < RW / 2 + 2: w = R.uniform(22, 32); a, b = s.pedra(); s.paret(rugos(caixa((x + w / 2, 10.5, -2.6 + R.uniform(-0.25, 0.25)), (w / 2 - 0.12, 10.4, 2.6), 0.4), 0.05, 2.0, 3), a, w=0.62, brill=0.15, pell=taques(a, s.pal['rovell'] if R.random() < 0.6 else b, 3.0, 0.26, int(R.integers(99)), 0.12)); [reblo(s, s.nom('w_r'), (x + u, y, 0.1), (0, 0, 1), mescla(a, '#ffffff', 0.15), 0.62, 0.36) for u in (1.8, w - 1.8) for y in (2.4, 7.6, 12.8, 18.0)]; x += w
        a, b = s.pedra(0.9); s.paret(caixa((0, 22.4, -3.0), (RW / 2 + 6, 1.7, 5.0), 0.4), a, w=0.78, brill=0.15, pell=taques(a, s.pal['rovell'], 3.4, 0.30, 5, 0.12)); L = s.pal['llauto']
        for y, r, col in ((16.2, 1.7, L[0]), (4.6, 1.3, L[1])):
            s.paret(tubm(np.array([(u, y, 1.6) for u in np.linspace(-RW / 2 - 3, RW / 2 + 3, 40)]), r, 12), col, w=0.62, brill=0.5, pell=taques(col, '#5f8a78', 3.0, 0.32, 6, 0.14))
            for u in np.arange(-RW / 2 + 9, RW / 2, 26): s.paret(aro((u, y, 1.6), r * 0.6, r + 0.55, 1.1, rot((0, 0, 1), 90)), s.pal['ferro'], w=0.55, brill=0.4, res=0.25)

    def costats_metall(s):
        R = s.rg; zf = (RH + ALT * K) / K; L = s.pal['llauto']
        for q in (-1, 1):
            z = -8.0
            while z < zf + 12: l = R.uniform(34, 52); a, b = s.pedra(); s.paret(rugos(caixa(((RW / 2 + 5.0) * q, ALT - 2.0 + R.uniform(-0.2, 0.2), z + l / 2), (5.0, 2.2, l / 2 - 0.15), 0.4), 0.05, 2.0, 4), a, w=0.7, brill=0.12, pell=taques(a, s.pal['rovell'] if R.random() < 0.6 else b, 3.2, 0.26, int(R.integers(99)), 0.12)); [reblo(s, s.nom('w_r'), ((RW / 2 + d) * q, ALT + 0.3, z + u), (0, 1, 0.01), mescla(a, '#ffffff', 0.15), 0.62, 0.36) for d in (1.3, 8.4) for u in (2.4, l / 2, l - 2.4)]; z += l
            s.paret(tubm(np.array([((RW / 2 + 4.9) * q, ALT + 1.6, z) for z in np.linspace(-6, zf + 12, 60)]), 1.7, 12), L[0], w=0.62, brill=0.5, pell=taques(L[0], '#5f8a78', 3.0, 0.32, 7, 0.14)); [s.paret(aro(((RW / 2 + 4.9) * q, ALT + 1.6, z), 1.0, 2.3, 1.1, rot((1, 0, 0), 90)), s.pal['ferro'], w=0.55, brill=0.4, res=0.25) for z in np.arange(18, zf, 44)]
        x = -RW / 2 - 6
        while x < RW / 2 + 4: l = R.uniform(34, 52); a, b = s.pedra(); s.paret(rugos(caixa((x + l / 2, ALT - 2.0, zf + 6.9), (l / 2 - 0.15, 2.2, 6.9), 0.4), 0.05, 2.0, 4), a, w=0.7, brill=0.12, pell=taques(a, s.pal['rovell'] if R.random() < 0.6 else b, 3.2, 0.26, int(R.integers(99)), 0.12)); [reblo(s, s.nom('w_r'), (x + u, ALT + 0.3, zf + d), (0, 1, 0.01), mescla(a, '#ffffff', 0.15), 0.62, 0.36) for d in (1.8, 10.8) for u in (2.4, l / 2, l - 2.4)]; x += l


class Peca(Sala):
    """Una peça solta de la sala (porta, llum, guarniment) amb la mateixa càmera, la mateixa llum i les mateixes pedres. L'origen és el peu de la paret."""
    CAP = 45   # per veure la mateixa peça de cara (a l'escena d'inici) es canvia aquí
    def __init__(s, pal, llav=1, U=44, alt=44, y0=34, px=40):
        Figura.__init__(s, gir=0, cap=Peca.CAP, D=1e7, px=px, U=U, alt=alt, y0=y0, llum=(0.20, 0.80, 0.66)); s.L = s.R @ s.L; s.pal, s.llav, s.rg, s.n, s.calma = pal, llav, np.random.default_rng(llav), 0, 0.0
