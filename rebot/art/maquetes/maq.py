# maq.py — maquetes de personatges: volums (SDF), torn, plaques, tubs, cintes i roba simulada.
# Unitats del joc: x cap a la dreta, y cap amunt (0 = terra), z cap a qui mira.
import numpy as np, numba as nb
from skimage.measure import marching_cubes

f4 = np.float32
A = lambda *a: np.array(a, float)


def rot(eix, graus):
    e = np.asarray(eix, float); e = e / np.linalg.norm(e); a = np.radians(graus)
    K = np.array([[0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K


def euler(rx=0, ry=0, rz=0):
    return rot((0, 0, 1), rz) @ rot((0, 1, 0), ry) @ rot((1, 0, 0), rx)


def base(dalt, front=(0, 0, 1)):
    """Matriu les columnes de la qual són dreta, amunt i endavant."""
    y = np.asarray(dalt, float); y /= np.linalg.norm(y)
    z = np.asarray(front, float); z = z - y * (z @ y); z /= np.linalg.norm(z)
    return np.stack([np.cross(y, z), y, z], 1)


# ---------- SDF ----------
class S:
    def __init__(s, f, lo, hi):
        s.f, s.lo, s.hi = f, np.asarray(lo, float), np.asarray(hi, float)

    def __call__(s, P):
        return s.f(P)

    def mou(s, t):
        t = np.asarray(t, float)
        return S(lambda P: s.f(P - t.astype(f4)), s.lo + t, s.hi + t)

    def gira(s, R, c=(0, 0, 0)):
        c = np.asarray(c, float); Ri = R.astype(f4); cc = c.astype(f4)
        k = np.array([[x, y, z] for x in (s.lo[0], s.hi[0]) for y in (s.lo[1], s.hi[1]) for z in (s.lo[2], s.hi[2])])
        q = (k - c) @ R.T + c
        return S(lambda P: s.f((P - cc) @ Ri + cc), q.min(0), q.max(0))

    def escala(s, k, c=(0, 0, 0)):
        k = np.asarray(k, float) * np.ones(3); c = np.asarray(c, float); m = k.min()
        return S(lambda P: s.f(((P - c) / k + c).astype(f4)) * m, np.minimum((s.lo - c) * k, (s.hi - c) * k) + c, np.maximum((s.lo - c) * k, (s.hi - c) * k) + c)

    def deforma(s, g, marge=2.0):
        """g(P) torna el punt de l'espai original que ocupa P."""
        return S(lambda P: s.f(g(P).astype(f4)), s.lo - marge, s.hi + marge)

    def infla(s, r):
        return S(lambda P: s.f(P) - r, s.lo - r, s.hi + r)


def esfera(c, r):
    c = np.asarray(c, f4)
    return S(lambda P: np.linalg.norm(P - c, axis=1) - r, c - r, c + r)


def ovoide(c, r, R=None):
    c = np.asarray(c, f4); r = np.asarray(r, f4)
    def f(P):
        q = P - c
        if R is not None: q = q @ R.astype(f4)
        k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1)
        return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
    m = float(r.max()) if R is not None else r
    return S(f, c - m, c + m)


def caixa(c, h, r=0.3, R=None):
    c = np.asarray(c, f4); h = np.asarray(h, f4)
    def f(P):
        q = P - c
        if R is not None: q = q @ R.astype(f4)
        q = np.abs(q) - (h - r)
        return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
    m = float(np.linalg.norm(h)) if R is not None else h
    return S(f, c - m, c + m)


def con(a, b, ra, rb):
    """Con arrodonit entre a i b (radis ra i rb)."""
    a = np.asarray(a, float); b = np.asarray(b, float); ba = b - a; L2 = ba @ ba; rr = ra - rb; a2 = L2 - rr * rr; il = 1 / L2
    af, baf = a.astype(f4), ba.astype(f4)
    def f(P):
        pa = P - af; y = pa @ baf; z = y - L2
        q = pa * L2 - y[:, None] * baf; x2 = (q * q).sum(1); y2 = y * y * L2; z2 = z * z * L2
        k = np.sign(rr) * rr * rr * x2
        d = (np.sqrt(np.maximum(x2 * a2 * il, 0)) + y * rr) * il - ra
        m1 = np.sign(z) * a2 * z2 > k; m2 = np.sign(y) * a2 * y2 < k
        d = np.where(m2, np.sqrt(x2 + y2) * il - ra, d)
        return np.where(m1, np.sqrt(x2 + z2) * il - rb, d)
    m = max(ra, rb)
    return S(f, np.minimum(a, b) - m, np.maximum(a, b) + m)


def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25


def U(*s, k=0.0):
    def f(P):
        d = s[0](P)
        for q in s[1:]: d = smin(d, q(P), k)
        return d
    return S(f, np.min([q.lo for q in s], 0), np.max([q.hi for q in s], 0))


def treu(a, *b, k=0.0):
    def f(P):
        d = a(P)
        for q in b: d = -smin(-d, q(P), k)
        return d
    return S(f, a.lo, a.hi)


def comu(a, b, k=0.0):
    return S(lambda P: -smin(-a(P), -b(P), k), np.maximum(a.lo, b.lo), np.minimum(a.hi, b.hi))


def closca(a, t):
    return S(lambda P: np.abs(a(P) + t / 2) - t / 2, a.lo, a.hi)


def pla(p, n):
    """Semiespai: dins és el costat contrari a n."""
    n = np.asarray(n, float); n = (n / np.linalg.norm(n)).astype(f4); p = np.asarray(p, f4)
    return S(lambda P: (P - p) @ n, (-99,) * 3, (99,) * 3)


def tub(P, r, k=0.3):
    P = [np.asarray(p, float) for p in P]; r = np.broadcast_to(r, len(P))
    return U(*[con(P[i], P[i + 1], r[i], r[i + 1]) for i in range(len(P) - 1)], k=k)


@nb.njit(cache=True, fastmath=True, parallel=True)
def _poli(X, Y, V):
    n = len(V); out = np.empty(len(X), np.float32)
    for i in nb.prange(len(X)):
        px, py = X[i], Y[i]; d = 1e18; s = 1.0; j = n - 1
        for k in range(n):
            ex = V[j, 0] - V[k, 0]; ey = V[j, 1] - V[k, 1]; wx = px - V[k, 0]; wy = py - V[k, 1]
            t = (wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12); t = 0.0 if t < 0 else 1.0 if t > 1 else t
            bx = wx - ex * t; by = wy - ey * t; q = bx * bx + by * by
            if q < d: d = q
            c1 = py >= V[k, 1]; c2 = py < V[j, 1]; c3 = ex * wy > ey * wx
            if (c1 and c2 and c3) or ((not c1) and (not c2) and (not c3)): s = -s
            j = k
        out[i] = s * np.sqrt(d)
    return out


def corba(P, tancat=False, pas=12):
    """Catmull-Rom centrípet pels punts P (2D o 3D)."""
    P = np.asarray(P, float); n = len(P); out = []
    g = (lambda i: P[i % n]) if tancat else (lambda i: P[i] if 0 <= i < n else (2 * P[0] - P[1] if i < 0 else 2 * P[-1] - P[-2]))
    for i in range(n if tancat else n - 1):
        p0, p1, p2, p3 = g(i - 1), g(i), g(i + 1), g(i + 2)
        d = lambda a, b: max(1e-4, np.linalg.norm(a - b) ** 0.5)
        t1 = d(p0, p1); t2 = t1 + d(p1, p2); t3 = t2 + d(p2, p3)
        for t in np.linspace(t1, t2, pas, endpoint=False):
            m = lambda a, b, ta, tb: a + (b - a) * (t - ta) / (tb - ta)
            A1, A2, A3 = m(p0, p1, 0, t1), m(p1, p2, t1, t2), m(p2, p3, t2, t3)
            out.append(m(m(A1, A2, 0, t2), m(A2, A3, t1, t3), t1, t2))
    if not tancat: out.append(P[-1])
    return np.array(out)


def torn(perfil, c=(0, 0, 0), R=None, r=0.0, suau=False, ang=None):
    """Cos de revolució: perfil [(radi, y)…] tancat per l'eix. ang(θ, r, y) pot modular el radi (acanalats)."""
    V = np.asarray(perfil, float)
    if suau: V = corba(V, pas=8)
    V = np.vstack([V, [[0, V[-1][1]], [0, V[0][1]]]]) if V[0][0] > 1e-6 or V[-1][0] > 1e-6 else V
    c = np.asarray(c, f4); m = np.abs(V[:, 0]).max() + r; y0, y1 = V[:, 1].min() - r, V[:, 1].max() + r
    def f(P):
        q = P - c
        if R is not None: q = q @ R.astype(f4)
        rr = np.hypot(q[:, 0], q[:, 2])
        if ang is not None: rr = rr / ang(np.arctan2(q[:, 0], q[:, 2]), rr, q[:, 1])
        return _poli(rr.astype(f4), q[:, 1].astype(f4), V) - r
    m2 = m * (1.25 if ang is not None else 1)
    lo, hi = A(-m2, y0, -m2), A(m2, y1, m2)
    if R is not None:
        k = np.array([[x, y, z] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]) @ R.T
        lo, hi = k.min(0), k.max(0)
    return S(f, lo + c, hi + c)


def placa(poli, gruix, c=(0, 0, 0), R=None, r=0.12, bisell=0.0, suau=False):
    """Polígon 2D (x, y) extrudit en z. bisell: s'aprima cap a la vora (fulles)."""
    V = np.asarray(poli, float)
    if suau: V = corba(V, True, 8)
    c = np.asarray(c, f4)
    def f(P):
        q = P - c
        if R is not None: q = q @ R.astype(f4)
        d = _poli(q[:, 0].astype(f4), q[:, 1].astype(f4), V) + r
        g = gruix - r if not bisell else np.minimum(gruix, 0.12 + np.maximum(-d, 0) * bisell) - r
        w = np.abs(q[:, 2]) - g
        k = 1.0 if not bisell else 1 / np.hypot(1, bisell)
        return (np.minimum(np.maximum(d, w * k), 0) + np.hypot(np.maximum(d, 0), np.maximum(w * k, 0))) - r
    lo = A(V[:, 0].min(), V[:, 1].min(), -gruix); hi = A(V[:, 0].max(), V[:, 1].max(), gruix)
    if R is not None:
        k = np.array([[x, y, z] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]) @ R.T
        lo, hi = k.min(0), k.max(0)
    return S(f, lo + c, hi + c)


def _hash3(i, j, k, s):
    h = (i * 374761393 + j * 668265263 + k * 2147483647 + s * 1274126177) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return ((h ^ (h >> 16)) & 0xffff) / 65535.0


def soroll3(P, s=1):
    i = np.floor(P).astype(np.int64); f = P - i; f = f * f * (3 - 2 * f); out = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2])
                out = out + w * _hash3(i[:, 0] + a, i[:, 1] + b, i[:, 2] + c, s)
    return out * 2 - 1


def rugos(a, amp=0.15, mida=2.0, s=1):
    return S(lambda P: a(P) + amp * soroll3(P / mida, s).astype(f4), a.lo - amp, a.hi + amp)


def cares(a, mida=1.6, amp=0.35, s=3, n=26, bloc=False):
    """Talla la forma amb plans, com si fos fusta desbastada: treu l'aire de bola. bloc: la forma és una caixa i només se n'escantonen els cantells."""
    R = np.random.default_rng(s); D = R.normal(size=(n, 3)); D /= np.linalg.norm(D, axis=1)[:, None]
    m = (a.lo + a.hi) / 2; h = (a.hi - a.lo) / 2
    sup = np.abs(D * h).sum(1) if bloc else np.linalg.norm(D * h, axis=1)
    def f(P):
        d = a(P); q = (P - m).astype(f4)
        t = (q @ D.T.astype(f4) - (sup * (1 - amp * R_[None]))).max(1)
        return -smin(-d, -t, mida * 0.2)
    R_ = R.uniform(0.1, 0.5, n)
    return S(f, a.lo, a.hi)


# ---------- malles ----------
class Malla:
    def __init__(s, V, F, N=None, C=None):
        s.V = np.asarray(V, float); s.F = np.asarray(F, np.int64); s.N = normals(s.V, s.F) if N is None else N; s.C = C

    def mou(s, t): return Malla(s.V + np.asarray(t, float), s.F, s.N, s.C)

    def gira(s, R, c=(0, 0, 0)):
        c = np.asarray(c, float); return Malla((s.V - c) @ R.T + c, s.F, s.N @ R.T, s.C)

    def escala(s, k, c=(0, 0, 0)):
        c = np.asarray(c, float); return Malla((s.V - c) * k + c, s.F, None, s.C)

    def suma(s, *o):
        L = [s, *o]; n = 0; F = []
        for q in L: F.append(q.F + n); n += len(q.V)
        C = None if any(q.C is None for q in L) else np.vstack([q.C for q in L])
        return Malla(np.vstack([q.V for q in L]), np.vstack(F), np.vstack([q.N for q in L]), C)


def normals(V, F):
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for i in range(3): np.add.at(N, F[:, i], n)
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]


def malla(s, res=0.22):
    lo, hi = s.lo - 2.5 * res, s.hi + 2.5 * res
    n = np.maximum(4, np.ceil((hi - lo) / res).astype(int) + 1)
    while n.prod() > 14e6: res *= 1.15; n = np.maximum(4, np.ceil((hi - lo) / res).astype(int) + 1)
    ax = [lo[i] + np.arange(n[i]) * res for i in range(3)]
    D = np.empty(n, f4)
    YZ = np.stack(np.meshgrid(ax[1], ax[2], indexing='ij'), -1).reshape(-1, 2).astype(f4)
    b = max(1, int(6e5 // len(YZ)))
    for i in range(0, n[0], b):
        x = ax[0][i:i + b]; P = np.empty((len(x) * len(YZ), 3), f4)
        P[:, 0] = np.repeat(x, len(YZ)); P[:, 1:] = np.tile(YZ, (len(x), 1))
        D[i:i + b] = s(P).reshape(len(x), n[1], n[2])
    V, F, N, _ = marching_cubes(D, 0.0, spacing=(res,) * 3, gradient_direction='ascent')
    V = V + lo
    e = res * 0.6; G = np.stack([s((V + d).astype(f4)) - s((V - d).astype(f4)) for d in np.eye(3) * e], 1)
    N = G / np.maximum(np.linalg.norm(G, axis=1), 1e-9)[:, None]
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    if (fn * N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
    return Malla(V, F, N)


def graella(P, tancat_u=False, tancat_v=False):
    """Malla d'una graella de punts P[nu, nv, 3]."""
    nu, nv = P.shape[:2]; I = np.arange(nu * nv).reshape(nu, nv); F = []
    ui = range(nu if tancat_u else nu - 1); vi = range(nv if tancat_v else nv - 1)
    for i in ui:
        for j in vi:
            a, b, c, d = I[i, j], I[(i + 1) % nu, j], I[(i + 1) % nu, (j + 1) % nv], I[i, (j + 1) % nv]; F += [[a, b, c], [a, c, d]]
    return Malla(P.reshape(-1, 3), np.array(F))


def cinta(P, amp, N, gruix=0.25, mig=0.0):
    """Tira amb gruix que segueix la corba P; amp: amplada (o llista), N: cap on mira la cara."""
    P = np.asarray(P, float); n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    N = np.broadcast_to(np.asarray(N, float), (n, 3)); B = np.cross(T, N); B /= np.maximum(np.linalg.norm(B, axis=1), 1e-9)[:, None]; M = np.cross(B, T)
    w = np.broadcast_to(np.asarray(amp, float), n)[:, None] / 2; g = gruix / 2
    sec = [(-1, 1), (-0.5, 1 + mig), (0.5, 1 + mig), (1, 1), (1, -1), (-1, -1)]
    G = np.stack([P + B * w * a + M * g * b for a, b in sec], 1)
    m = graella(G, False, True)
    V, F = list(m.V), list(m.F); k = len(sec)
    for e, o in ((0, 1), (n - 1, -1)):
        c = len(V); V.append(P[e])
        for j in range(k): F.append([c, e * k + (j + 1) % k, e * k + j] if o > 0 else [c, e * k + j, e * k + (j + 1) % k])
    return dura(Malla(np.array(V), np.array(F)))


def dura(m, ang=45):
    """Normals per cara, per a peces amb arestes vives."""
    V = m.V[m.F].reshape(-1, 3); F = np.arange(len(V)).reshape(-1, 3); n = np.cross(V[1::3] - V[0::3], V[2::3] - V[0::3]); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
    return Malla(V, F, np.repeat(n, 3, 0))


# ---------- roba ----------
class Camp:
    """SDF mostrejat en una graella, per xocar-hi de pressa."""
    def __init__(s, sdf, lo, hi, res=0.3):
        s.lo = np.asarray(lo, float); s.res = res; n = np.ceil((np.asarray(hi) - s.lo) / res).astype(int) + 1
        ax = [s.lo[i] + np.arange(n[i]) * res for i in range(3)]
        s.D = sdf(np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3).astype(f4)).reshape(n).astype(np.float64)


@nb.njit(cache=True, fastmath=True)
def _tri(D, x, y, z):
    n0, n1, n2 = D.shape
    if x < 0 or y < 0 or z < 0 or x >= n0 - 1 or y >= n1 - 1 or z >= n2 - 1: return 9.0
    i, j, k = int(x), int(y), int(z); a, b, c = x - i, y - j, z - k; v = 0.0
    for p in range(2):
        for q in range(2):
            for r in range(2):
                v += D[i + p, j + q, k + r] * (a if p else 1 - a) * (b if q else 1 - b) * (c if r else 1 - c)
    return v


@nb.njit(cache=True, fastmath=True)
def _roba(X, fix, C, L0, com, D, lo, res, passos, dt, g, vent, turb, it, mrg, terra, fric, esm, xoc):
    n = len(X); V = np.zeros_like(X); P = X.copy(); m = len(C)
    gx = np.empty(3)
    for s in range(passos):
        for i in range(n):
            if fix[i]: P[i] = X[i]; continue
            t = np.sin(X[i, 0] * 0.7 + s * 0.05) * np.sin(X[i, 1] * 0.5 + 1.3) * turb
            for k in range(3):
                V[i, k] = (V[i, k] + dt * (g[k] + vent[k] * (1 + t))) * esm
                P[i, k] = X[i, k] + dt * V[i, k]
        for q in range(it):
            for c in range(m):
                a, b = C[c, 0], C[c, 1]; wa = 0.0 if fix[a] else 1.0; wb = 0.0 if fix[b] else 1.0
                if wa + wb == 0: continue
                dx = P[a, 0] - P[b, 0]; dy = P[a, 1] - P[b, 1]; dz = P[a, 2] - P[b, 2]; d = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9
                e = d - L0[c]
                if com[c] < 0 and e > 0: continue
                k = e / d / (wa + wb + abs(com[c]) / (dt * dt)); P[a, 0] -= wa * k * dx; P[a, 1] -= wa * k * dy; P[a, 2] -= wa * k * dz
                P[b, 0] += wb * k * dx; P[b, 1] += wb * k * dy; P[b, 2] += wb * k * dz
            for i in range(n):
                if fix[i]: continue
                x = (P[i, 0] - lo[0]) / res; y = (P[i, 1] - lo[1]) / res; z = (P[i, 2] - lo[2]) / res
                d = _tri(D, x, y, z)
                if d < mrg:
                    e = 0.5
                    gx[0] = _tri(D, x + e, y, z) - _tri(D, x - e, y, z); gx[1] = _tri(D, x, y + e, z) - _tri(D, x, y - e, z); gx[2] = _tri(D, x, y, z + e) - _tri(D, x, y, z - e)
                    l = np.sqrt(gx[0] ** 2 + gx[1] ** 2 + gx[2] ** 2) + 1e-9; p = mrg - d
                    for k in range(3):
                        P[i, k] += gx[k] / l * p
                    # fregament
                    dn = 0.0
                    for k in range(3): dn += (P[i, k] - X[i, k]) * gx[k] / l
                    for k in range(3): P[i, k] -= fric * ((P[i, k] - X[i, k]) - dn * gx[k] / l)
                if P[i, 1] < terra:
                    P[i, 1] = terra; P[i, 0] -= 0.5 * (P[i, 0] - X[i, 0]); P[i, 2] -= 0.5 * (P[i, 2] - X[i, 2])
        if xoc > 0 and s % 2 == 0:
            # xoc amb si mateixa: cel·les
            h = xoc; o = np.array([P[:, 0].min(), P[:, 1].min(), P[:, 2].min()]); nx = int((P[:, 0].max() - o[0]) / h) + 2; ny = int((P[:, 1].max() - o[1]) / h) + 2; nz = int((P[:, 2].max() - o[2]) / h) + 2
            cap = np.full(nx * ny * nz, -1, np.int64); seg = np.full(n, -1, np.int64)
            for i in range(n):
                a, b, c = int((P[i, 0] - o[0]) / h), int((P[i, 1] - o[1]) / h), int((P[i, 2] - o[2]) / h); k = (a * ny + b) * nz + c; seg[i] = cap[k]; cap[k] = i
            for i in range(n):
                a, b, c = int((P[i, 0] - o[0]) / h), int((P[i, 1] - o[1]) / h), int((P[i, 2] - o[2]) / h)
                for da in range(-1, 2):
                    for db in range(-1, 2):
                        for dc in range(-1, 2):
                            aa, bb, cc = a + da, b + db, c + dc
                            if aa < 0 or bb < 0 or cc < 0 or aa >= nx or bb >= ny or cc >= nz: continue
                            j = cap[(aa * ny + bb) * nz + cc]
                            while j >= 0:
                                if j > i:
                                    dx = P[i, 0] - P[j, 0]; dy = P[i, 1] - P[j, 1]; dz = P[i, 2] - P[j, 2]; d = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9
                                    if d < h:
                                        k = 0.5 * (h - d) / d * 0.6
                                        if not fix[i]: P[i, 0] += dx * k; P[i, 1] += dy * k; P[i, 2] += dz * k
                                        if not fix[j]: P[j, 0] -= dx * k; P[j, 1] -= dy * k; P[j, 2] -= dz * k
                                j = seg[j]
        for i in range(n):
            for k in range(3):
                if not fix[i]: V[i, k] = (P[i, k] - X[i, k]) / dt; X[i, k] = P[i, k]
    return X


def roba(G, fix, cos, tancat=False, passos=260, dt=0.05, g=-22.0, vent=(0, 0, 0), turb=0.4, it=14, dobla=0.02, estira=0.0, marge=0.35, terra=0.12, fric=0.35, esm=0.985, folga=1.0, xoc=0.55, L=None, res=0.35):
    """Simula una graella de tela G[nu, nv, 3]. fix: màscara de punts clavats. cos: SDF on xoca. L: graella plana de repòs."""
    nu, nv = G.shape[:2]; I = np.arange(nu * nv).reshape(nu, nv); C = []; K = []; Q = (G if L is None else L).reshape(-1, 3)
    def lliga(a, b, k):
        C.extend(np.stack([a.ravel(), b.ravel()], 1).tolist()); K.extend([k] * a.size)
    def par(du, dv, k):
        if tancat:
            J = np.roll(I, -du, 0); A_ = I;
        else:
            J = I[du:] if du else I; A_ = I[:nu - du] if du else I
        if dv > 0: lliga(A_[:, :nv - dv], J[:, dv:], k)
        elif dv < 0: lliga(A_[:, -dv:], J[:, :nv + dv], k)
        else: lliga(A_, J, k)
    par(1, 0, estira + 1e-6); par(0, 1, 1e-6); par(1, 1, 2e-4); par(1, -1, 2e-4)
    par(2, 0, dobla); par(0, 2, dobla)
    C = np.array(C); K = np.array(K, float)
    if L is not None and tancat: raise ValueError('L i tancat')
    L0 = np.linalg.norm(Q[C[:, 0]] - Q[C[:, 1]], axis=1) * folga
    r = np.random.default_rng(5).permutation(len(C)); C, K, L0 = C[r], K[r], L0[r]
    X = G.reshape(-1, 3).copy()
    lo, hi = np.minimum(X.min(0), cos.lo) - 3, np.maximum(X.max(0), cos.hi) + 3
    camp = Camp(cos, lo, hi, res)
    _roba(X, np.asarray(fix).ravel().astype(np.bool_), C, L0, K, camp.D, camp.lo, res, passos, dt, A(0, g, 0), np.asarray(vent, float), turb, it, marge, terra, fric, esm, xoc)
    return X.reshape(nu, nv, 3)


def fina(G, k=3, tancat=False):
    """Torna la graella més fina amb corbes."""
    for eix, t in ((0, tancat), (1, False)):
        H = np.moveaxis(G, eix, 0); G = np.moveaxis(np.stack([corba(H[:, j], t, k) for j in range(H.shape[1])], 1), 0, eix)
    return G
