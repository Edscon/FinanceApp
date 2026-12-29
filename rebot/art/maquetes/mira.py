# mira.py — de la maqueta al dibuix: qui tapa què, on van les línies, on toca la llum. Surt un pintat (PNG) i les línies (JSON).
import os
import re
import numpy as np, numba as nb, json, os
from scipy import ndimage as nd
from skimage.morphology import skeletonize
from PIL import Image
import maq
from maq import rot, Malla

SORT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sortida', '')
hexa = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# Els que surten del full expressament: els que l'omplen de banda a banda i els trossos que en continuen un altre
SAGNEN = re.compile(r'^(camp|sala|lot|tem|botiga|retrat|inici|marc|mapa|terra|paret|dalt|forat|porta)_|^(ret_podi|ret_corb|corda_cap|corda_cap_fi|baula|titol)$')
MARGE = 1.3  # el que ocupa la línia de fora, en unitats, i una mica d'aire


@nb.njit(cache=True, fastmath=True)
def _ras(X, Y, Z, N, F, C, pid, zb, ib, nb_, cb, bk):
    H, W = zb.shape
    for t in range(len(F)):
        a, b, c = F[t, 0], F[t, 1], F[t, 2]
        x0, y0, x1, y1, x2, y2 = X[a], Y[a], X[b], Y[b], X[c], Y[c]
        ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(ar) < 1e-12: continue
        xa = max(0, int(np.floor(min(x0, x1, x2) - 0.5))); xb = min(W - 1, int(np.ceil(max(x0, x1, x2) - 0.5)))
        ya = max(0, int(np.floor(min(y0, y1, y2) - 0.5))); yb = min(H - 1, int(np.ceil(max(y0, y1, y2) - 0.5)))
        for y in range(ya, yb + 1):
            py = y + 0.5
            for x in range(xa, xb + 1):
                px = x + 0.5
                w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / ar
                w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / ar
                w2 = 1 - w0 - w1
                if w0 < -1e-6 or w1 < -1e-6 or w2 < -1e-6: continue
                z = w0 * Z[a] + w1 * Z[b] + w2 * Z[c]
                if z > zb[y, x]:
                    zb[y, x] = z; ib[y, x] = pid; bk[y, x] = ar > 0
                    for k in range(3):
                        nb_[y, x, k] = w0 * N[a, k] + w1 * N[b, k] + w2 * N[c, k]
                        cb[y, x, k] = w0 * C[a, k] + w1 * C[b, k] + w2 * C[c, k]


@nb.njit(cache=True, fastmath=True)
def _rasz(X, Y, Z, F, zb):
    H, W = zb.shape
    for t in range(len(F)):
        a, b, c = F[t, 0], F[t, 1], F[t, 2]
        x0, y0, x1, y1, x2, y2 = X[a], Y[a], X[b], Y[b], X[c], Y[c]
        ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(ar) < 1e-12: continue
        xa = max(0, int(np.floor(min(x0, x1, x2) - 0.5))); xb = min(W - 1, int(np.ceil(max(x0, x1, x2) - 0.5)))
        ya = max(0, int(np.floor(min(y0, y1, y2) - 0.5))); yb = min(H - 1, int(np.ceil(max(y0, y1, y2) - 0.5)))
        for y in range(ya, yb + 1):
            py = y + 0.5
            for x in range(xa, xb + 1):
                px = x + 0.5
                w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / ar
                w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / ar
                w2 = 1 - w0 - w1
                if w0 < -1e-6 or w1 < -1e-6 or w2 < -1e-6: continue
                z = w0 * Z[a] + w1 * Z[b] + w2 * Z[c]
                if z > zb[y, x]: zb[y, x] = z


def eixos(d):
    d = np.asarray(d, float); d = d / np.linalg.norm(d); u = np.cross((0, 1, 0) if abs(d[1]) < 0.9 else (1, 0, 0), d); u /= np.linalg.norm(u)
    return u, np.cross(d, u), d


def ombra_dir(V, F, P, d, res=14, biaix=0.3):
    """0 a l'ombra, 1 a la llum, per a cada punt P, amb la llum venint de d."""
    u, v, w = eixos(d); a = V @ u; b = V @ v; ma, mb = a.min() - 1, b.min() - 1
    W, H = int((a.max() - ma + 1) * res), int((b.max() - mb + 1) * res)
    zb = np.full((H, W), -1e9); _rasz((a - ma) * res, (b - mb) * res, V @ w, F, zb)
    x = np.clip(((P @ u - ma) * res).astype(int), 0, W - 1); y = np.clip(((P @ v - mb) * res).astype(int), 0, H - 1)
    return P @ w > zb[y, x] - biaix


def ombra_punt(V, F, P, q, n=300, biaix=0.45):
    """Ombra d'una llum puntual q, amb sis vistes."""
    D = V - q; E = P - q; out = np.ones(len(P), bool); ax = np.abs(E).argmax(1)
    for k in range(3):
        for s in (1, -1):
            i, j = (k + 1) % 3, (k + 2) % 3; m = (ax == k) & (E[:, k] * s > 0)
            if not m.any(): continue
            z = D[:, k] * s; ok = z[F].min(1) > 0.25
            z = np.maximum(z, 0.25); x = (D[:, i] / z * 0.5 + 0.5) * n; y = (D[:, j] / z * 0.5 + 0.5) * n
            zb = np.full((n, n), -1e9); _rasz(x, y, 1 / z, F[ok], zb)
            e = E[m]; ze = e[:, k] * s; xe = np.clip(((e[:, i] / ze * 0.5 + 0.5) * n).astype(int), 0, n - 1); ye = np.clip(((e[:, j] / ze * 0.5 + 0.5) * n).astype(int), 0, n - 1)
            zz = zb[ye, xe]; out[m] = np.where(zz > 0, ze < 1 / np.maximum(zz, 1e-9) + biaix, True)
    return out


_T = {}
def brotxa(H, W, ang, llarg, curt, s):
    """Textura de pinzellades: soroll estirat en una direcció, variància 1."""
    k = (H, W, ang, llarg, curt, s)
    if k not in _T:
        n = int(np.hypot(H, W)) // 2 + 8; a = np.random.default_rng(s).normal(size=(n, n)).astype(np.float32)
        a = nd.gaussian_filter(a, (curt / 2, llarg / 2), mode='wrap'); a = nd.rotate(nd.zoom(a, 2, order=1), ang, reshape=False, order=1, mode='wrap')
        y, x = (a.shape[0] - H) // 2, (a.shape[1] - W) // 2; a = a[max(0, y):max(0, y) + H, max(0, x):max(0, x) + W]; _T[k] = (a - a.mean()) / a.std()
    return _T[k]


@nb.njit(cache=True, fastmath=True, parallel=True)
def kuwahara(I, M, R, ang, exc, r):
    """Kuwahara de sectors, allargat segons l'orientació local: deixa taques de pinzell amb la vora viva."""
    H, W, _ = I.shape; O = I.copy(); ns = 8
    for y in nb.prange(H):
        m = np.empty((ns, 3)); q = np.empty((ns, 3)); n = np.empty(ns)
        for x in range(W):
            if not M[y, x]: continue
            m[:] = 0; q[:] = 0; n[:] = 0; ca, sa = np.cos(ang[y, x]), np.sin(ang[y, x]); e = 1 + exc[y, x]; ra, rb = r * e, r / e; ri = int(ra) + 1
            for dy in range(-ri, ri + 1):
                yy = y + dy
                if yy < 0 or yy >= H: continue
                for dx in range(-ri, ri + 1):
                    xx = x + dx
                    if xx < 0 or xx >= W or R[yy, xx] != R[y, x]: continue
                    u = (ca * dx + sa * dy) / ra; v = (-sa * dx + ca * dy) / rb; d = u * u + v * v
                    if d > 1: continue
                    if dx == 0 and dy == 0:
                        for k in range(ns):
                            n[k] += 1
                            for c in range(3): m[k, c] += I[yy, xx, c]; q[k, c] += I[yy, xx, c] ** 2
                        continue
                    k = int((np.arctan2(v, u) / (2 * np.pi) + 1.0) * ns) % ns; g = np.exp(-2 * d); n[k] += g
                    for c in range(3): m[k, c] += g * I[yy, xx, c]; q[k, c] += g * I[yy, xx, c] ** 2
            sw = 0.0; o0 = o1 = o2 = 0.0
            for k in range(ns):
                if n[k] < 1.01: continue
                va = 0.0
                for c in range(3): a = m[k, c] / n[k]; va += abs(q[k, c] / n[k] - a * a)
                w = 1.0 / (1 + (255 * np.sqrt(va)) ** 8 * 1e-4 + 1e-9); w = max(w, 1e-12)
                sw += w; o0 += w * m[k, 0] / n[k]; o1 += w * m[k, 1] / n[k]; o2 += w * m[k, 2] / n[k]
            if sw > 0: O[y, x, 0] = o0 / sw; O[y, x, 1] = o1 / sw; O[y, x, 2] = o2 / sw
    return O


def suau1(P, s, tancat):
    """Suavitza una polilínia (passos d'un píxel) sense moure els extrems."""
    n = len(P)
    if n < 4: return P
    if tancat: return nd.gaussian_filter1d(P, s, axis=0, mode='wrap')
    s = min(s, n / 5); t = np.linspace(0, 1, n)[:, None]; b = P[0] * (1 - t) + P[-1] * t; k = int(s * 4) + 1; k = min(k, n - 1)
    Q = P - b; E = np.vstack([-Q[1:k + 1][::-1], Q, -Q[-k - 1:-1][::-1]]); return nd.gaussian_filter1d(E, s, axis=0)[k:k + n] + b


def remostra(P, pas):
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0)[:, :2].T))]; n = max(2, int(round(L[-1] / pas)) + 1); t = np.linspace(0, L[-1], n)
    return np.stack([np.interp(t, L, P[:, i]) for i in range(P.shape[1])], 1)


class Figura:
    def __init__(s, gir=-26, cap=9, D=150, px=40, U=46, y0=42.6, llum=(0.5, 0.78, 0.62), alt=None, fi=1.0):
        # alt: alçada del full si no és quadrat; fi: detall de les ombres (les sales senceres en volen menys)
        s.R = rot((1, 0, 0), cap) @ rot((0, 1, 0), -gir); s.D, s.px, s.U, s.y0, s.alt, s.fi = D, px, U, y0, alt or U, fi; s.W = int(U * px); s.H = int(s.alt * px); s.P = []; s.T = []; s.T2 = []; s.L = np.array(llum) / np.linalg.norm(llum); s.fan = []; s.halo = []

    # --- la maqueta
    def posa(s, nom, m, col, **o):
        if isinstance(m, maq.S): m = maq.malla(m, o.pop('res', 0.22))
        if 'pell' in o: m = maq.Malla(m.V, m.F, m.N, np.clip(o.pop('pell')(m.V, m.N), 0, 1))
        s.P.append(dict(nom=nom, m=m, col=col, **{**dict(w=1.0, rev=None, brill=0.0, canto=1.0, omb=1.0, emet=0, pla=0.0, plec=0.0, plecs=0.22, grup=None, llis=2.6, amb=1.0, ombra=1), **o})); return m

    def raya(s, P, w=0.32, de=None, **o):
        """Línia dibuixada sobre la superfície (costures, esquerdes, ossos de la mà)."""
        s.T.append(dict(P=np.asarray(P, float), w=w, de=de, darrere=len(s.P), **o))   # `darrere`: quantes peces hi havia, per saber de quina és

    def tinta(s, P, w=0.3, de=None, **o):
        """Línia en coordenades del dibuix (x, y amb y negativa cap amunt), retallada a les peces `de`."""
        s.T2.append(dict(P=P, w=w, de=de, **o))

    def fanal(s, p, col, f=1.0, r=9.0): s.fan.append(dict(p=np.asarray(p, float), col=col, f=f, r=r, darrere=len(s.P)))

    def glow(s, p, r, col, a): s.halo.append(dict(p=p, r=r, col=col, a=a, darrere=len(s.P)))

    # --- càmera
    def cam(s, V): return np.asarray(V, float) @ s.R.T

    def pantalla(s, Q):
        k = s.D / (s.D - Q[..., 2]); return Q[..., 0] * k * s.px + s.W / 2, s.y0 * s.px - Q[..., 1] * k * s.px

    def encabeix(s):
        """El full creix fins que hi cap tota la figura, amb la seva claror: cap dibuix no ha de quedar tallat en pla."""
        x, dalt, baix = s.U / 2, s.y0, s.alt - s.y0
        for p in s.P:
            X, Y = s.pantalla(s.cam(p['m'].V)); X, Y = (X - s.W / 2) / s.px, Y / s.px - s.y0
            x = max(x, float(np.abs(X).max()) + MARGE); dalt = max(dalt, MARGE - float(Y.min())); baix = max(baix, float(Y.max()) + MARGE)
        for h in s.halo:
            X, Y = s.pantalla(s.cam(np.array([h['p']], float))); X, Y = float(X[0] - s.W / 2) / s.px, float(Y[0]) / s.px - s.y0
            x = max(x, abs(X) + h['r']); dalt = max(dalt, h['r'] - Y); baix = max(baix, Y + h['r'])
        if (x, dalt, baix) == (s.U / 2, s.y0, s.alt - s.y0): return
        s.U, s.y0 = 2 * int(np.ceil(x)), int(np.ceil(dalt)) if dalt > s.y0 else s.y0; s.alt = int(np.ceil(s.y0 + baix)); s.W, s.H = int(s.U * s.px), int(s.alt * s.px)

    def fes(s, nom, kuw=5.5, quiet=False):
        if not SAGNEN.match(nom): s.encabeix()
        H, W, px = s.H, s.W, s.px; zb = np.full((H, W), -1e9); ib = np.zeros((H, W), np.int32); N = np.zeros((H, W, 3)); C = np.zeros((H, W, 3)); bk = np.zeros((H, W), np.bool_)
        VS, FS, n0 = [], [], 0
        for i, p in enumerate(s.P):
            m = p['m']; Q = s.cam(m.V); X, Y = s.pantalla(Q); Nc = m.N @ s.R.T; col = hexa(p['col']); K = np.broadcast_to(col, (len(Q), 3)) if m.C is None else m.C
            _ras(X, Y, Q[:, 2].copy(), Nc.copy(), m.F, np.ascontiguousarray(K), i + 1, zb, ib, N, C, bk)
            if p['ombra'] and p['emet'] < 0.3: VS.append(Q); FS.append(m.F + n0); n0 += len(Q)
        if not VS: VS, FS = [np.array([[900.0, 900, -900], [901, 900, -900], [900, 901, -900]])], [np.array([[0, 1, 2]])]   # si tot és llum, res no fa ombra
        V = np.vstack(VS); F = np.vstack(FS); M = ib > 0; s.ib, s.zb = ib, zb
        yy, xx = np.nonzero(M); z = zb[M]; k = s.D / (s.D - z); PP = np.stack([(xx + 0.5 - W / 2) / px / k, (s.y0 * px - yy - 0.5) / px / k, z], 1)
        n = N[M]; n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]; n[n[:, 2] < 0] *= -1; id_ = ib[M]; c = C[M].copy(); back = bk[M]
        at = lambda k, d=0.0: np.array([0.0] + [float(p[k]) if p[k] is not None else d for p in s.P])[id_]
        for i, p in enumerate(s.P):
            if p['rev']: q = (id_ == i + 1) & back; c[q] = hexa(p['rev'])
        # --- ombres i oclusió
        im = lambda v: (lambda A: (A.__setitem__(M, v), A)[1])(np.zeros((H, W)))
        def tou(v, r):
            a = nd.gaussian_filter(im(v), r); b = nd.gaussian_filter(M.astype(float), r); return (a / np.maximum(b, 1e-3))[M]
        PN = PP + n * 0.12
        ll = tou(ombra_dir(V, F, PN, s.L, 14 * s.fi, 0.3 / s.fi ** 0.5).astype(float), 0.05 * px); ll = 1 - (1 - ll) * at('omb', 1.0)
        ao = np.zeros(len(PP)); ws = np.zeros(len(PP)); g = np.pi * (3 - 5 ** 0.5); Up = s.R @ np.array([0, 1.0, 0])
        for i in range(56):
            y = 1 - (i + 0.5) / 56 * 2; r = np.sqrt(1 - y * y); d = np.array([np.cos(g * i) * r, y, np.sin(g * i) * r]); w = np.maximum(n @ d, 0); q = w > 0
            vis = ombra_dir(V, F, PN[q], d, 7 * s.fi, 0.4 / s.fi ** 0.5) * (0.45 if d @ Up < -0.1 else 1.0); ao[q] += w[q] * vis; ws += w
        ao = tou(ao / np.maximum(ws, 1e-6), 0.05 * px)
        # --- pintat
        t1 = (0.8 * brotxa(H, W, 62, 46, 6, 1) + 0.5 * brotxa(H, W, 24, 40, 9, 4))[M]; t2 = brotxa(H, W, 40, 60, 26, 2)[M]; t3 = brotxa(H, W, 58, 20, 2, 3)[M]
        amb = at('amb'); kd = (n @ s.L) * 0.5 + 0.5; kd = kd * (0.42 + 0.58 * ll) + t1 * 0.022 + t2 * 0.03
        e = 0.03
        q1 = st(0.50 - e, 0.50 + e, kd); q2 = st(0.86 - e, 0.86 + e, kd + 0.03 * t2); q0 = st(0.30 - e, 0.30 + e, kd)
        fosc = np.array([0.74, 0.69, 0.745]); mes = np.array([0.80, 0.77, 0.82]); pl = at('pla')[:, None]
        o = c * (fosc + (1 - fosc) * q1[:, None]) * (mes + (1 - mes) * q0[:, None]); o = o * pl + (c * (1 - pl)) * 0 + o * (1 - pl)
        o = o + (c * 1.13 + 0.035 - o) * (q2 * (1 - at('pla')))[:, None]
        br = at('brill'); hv = s.L + np.array([0, 0, 1]); hv /= np.linalg.norm(hv); sp = np.maximum(n @ hv, 0) ** 26 * ll + t1 * 0.04
        o += (st(0.55, 0.68, sp) * br)[:, None] * np.array([1.0, 0.95, 0.88])
        # vora clara: el cantell que mira la llum
        rv = n[:, 0] * 0.90 + n[:, 1] * 0.36 - n[:, 2] * 0.10; rim = st(0.70, 0.735, rv + 0.014 * t1 + 0.02 * t2) * st(0.42, 0.62, ao) * (0.35 + 0.65 * ll) * at('canto', 1.0); o += (rim * 0.17 * amb)[:, None] * (0.42 + c) * np.array([1.0, 0.95, 0.93])
        # oclusió: es pinta amb un to fred, i on no hi entra llum, negre
        ao = 1 - (1 - ao) * at('omb', 1.0); a1 = st(0.62, 0.30, ao + 0.03 * t2); a2 = st(0.24, 0.13, ao + 0.012 * t1)
        o *= 1 - (0.42 * a1 * amb)[:, None] * np.array([1.0, 1.0, 0.86]); o += (np.array([0.05, 0.036, 0.05]) - o) * (0.86 * a2 * amb)[:, None]
        # llums pròpies: dos graons, color saturat
        for f in s.fan:
            p = s.cam(f['p']); d = p - PP; l = np.linalg.norm(d, axis=1); nl = np.maximum((n * d).sum(1) / l, 0) ; vis = tou(ombra_punt(V, F, PN, p).astype(float), 0.05 * px)
            v = nl * vis / (1 + (l / f['r']) ** 2.6) + t1 * 0.02 + t2 * 0.018; col = hexa(f['col'])
            g1, g2, g3 = st(0.10, 0.17, v), st(0.32, 0.40, v), st(0.6, 0.68, v)
            o += ((0.10 * np.clip(v, 0, 1) + 0.18 * g1 + 0.30 * g2 + 0.26 * g3) * f['f'] * (1 - at('emet')))[:, None] * col * (0.22 + 1.0 * c)
        em = at('emet')[:, None]; o = o * (1 - em) + c * em
        o *= 1 + ((t1 * 0.012 + t3 * 0.010 + t2 * 0.016))[:, None] * (1 - em)
        Im = np.zeros((H, W, 3)); Im[M] = np.clip(o, 0, 1)
        if kuw:
            g_ = Im.mean(2); gx, gy = nd.gaussian_filter(g_, 2, (0, 1)), nd.gaussian_filter(g_, 2, (1, 0)); r_ = px * 0.16
            E, G_, F_ = (nd.gaussian_filter(q, r_) for q in (gx * gx, gy * gy, gx * gy)); dd = np.sqrt((E - G_) ** 2 + 4 * F_ ** 2); an = 0.5 * np.arctan2(2 * F_, E - G_) + np.pi / 2; ex = np.clip(dd / (E + G_ + 1e-7), 0, 1) * 0.7
            Im = kuwahara(Im, M, ib, an, ex, kuw * px / 40)
            pa = np.random.default_rng(9).normal(size=(H, W)); pa = nd.gaussian_filter(pa, 0.8); Im[M] *= 1 + (pa[M] / pa.std() * 0.017)[:, None]
        # sota la línia el color ha d'arribar una mica més enllà
        idx = nd.distance_transform_edt(~M, return_distances=False, return_indices=True); mar = nd.binary_dilation(M, iterations=2); Im[mar & ~M] = Im[idx[0], idx[1]][mar & ~M]
        os.makedirs(SORT, exist_ok=True); Image.fromarray(np.dstack([np.clip(Im * 255, 0, 255), mar * 255]).astype(np.uint8)).save(SORT + nom + '.png')
        # --- línies
        S_ = s.linies(ib, zb, N, M) + s.sobre(zb)
        X = lambda P: np.c_[(P[:, 0] - W / 2) / px, P[:, 1] / px - s.y0]
        J = dict(U=s.U, H=s.alt, y0=s.y0, linies=[dict(p=np.round(np.c_[X(q['P']), q['g']], 3).tolist(), w=round(float(q['w']), 3), t=q['t'], v=int(q['v']), **{k: q[k] for k in 'ca' if q.get(k)}) for q in S_], halos=[])
        for h in s.halo: q = s.cam(np.array([h['p']], float)); x, y = s.pantalla(q); J['halos'].append([round(float(x[0] - W / 2) / px, 3), round(float(y[0]) / px - s.y0, 3), h['r'], h['col'], h['a']])
        json.dump(J, open(SORT + nom + '.json', 'w'))
        if not quiet: print(nom, 'cares', sum(len(p['m'].F) for p in s.P), 'línies', len(S_))
        return J

    # --- línies
    def linies(s, ib, zb, N, M):
        H, W, px = s.H, s.W, s.px; grup = {}; g = np.zeros(len(s.P) + 1, int)
        for i, p in enumerate(s.P): g[i + 1] = grup.setdefault(p['grup'] or p['nom'] + str(i), len(grup) + 1)
        z = np.where(M, zb, min(-60.0, float(zb[M].min()) - 20) if M.any() else -60.0); nz = np.maximum(np.abs(N[..., 2]) / np.maximum(np.linalg.norm(N, axis=2), 1e-9), 0.12); sl = np.where(M, np.sqrt(1 - np.minimum(nz, 1) ** 2) / nz, 0) / px
        gi = g[ib]; E, K, D = [], [], []
        # talls entre cel·les veïnes: horitzontals i verticals. A cada tall, les dues peces i qui queda davant
        for eix in (0, 1):
            a = (slice(None, -1), slice(None)) if eix == 0 else (slice(None), slice(None, -1)); b = (slice(1, None), slice(None)) if eix == 0 else (slice(None), slice(1, None))
            dz = z[b] - z[a]; dif = gi[b] != gi[a]; salt = np.abs(dz) - 1.6 * np.minimum(sl[a], sl[b]); jo = (~dif) & M[a] & M[b] & (salt > getattr(s, 'salt', 0.13))
            y, x = np.nonzero(dif | jo); d = np.where(dif[y, x], dz[y, x], np.sign(dz[y, x]) * salt[y, x]); A_, B_ = ib[a][y, x], ib[b][y, x]
            E.append(np.c_[(y + 1) * (W + 1) + x, (y + 1) * (W + 1) + x + 1] if eix == 0 else np.c_[y * (W + 1) + x + 1, (y + 1) * (W + 1) + x + 1]); K.append(np.c_[A_, B_]); D.append(d)
        E, K, D = np.vstack(E), np.vstack(K), np.concatenate(D); GA, GB = g[K[:, 0]], g[K[:, 1]]; mig = GA == GB
        # signe: positiu si la peça de grup més alt és la de davant
        val = np.where(mig, np.abs(D), np.where((D > 0) == (GB > GA), np.abs(D), -np.abs(D))); clau = [(min(p, q), max(p, q)) for p, q in zip(GA.tolist(), GB.tolist())]
        veins = {}
        for i, (a, b) in enumerate(E.tolist()): veins.setdefault(a, []).append(i); veins.setdefault(b, []).append(i)
        vist = np.zeros(len(E), bool); Se = []
        def segueix(i, nus):
            L = [nus]; T = [i]; vist[i] = True; k = clau[i]
            while True:
                a, b = E[T[-1]]; nus = int(b if L[-1] == a else a); L.append(nus); v = [j for j in veins[nus] if j != T[-1] and clau[j] == k]
                if len(v) != 1 or vist[v[0]]: return L, T
                T.append(v[0]); vist[v[0]] = True
        for i in range(len(E)):
            if vist[i]: continue
            L, T = segueix(i, int(E[i][0])); v = [j for j in veins[L[0]] if j != i and clau[j] == clau[i]]
            if len(v) == 1 and not vist[v[0]]: L2, T2 = segueix(v[0], L[0]); L = L2[::-1] + L[1:]; T = T2[::-1] + T
            L, T = np.array(L), np.array(T); k = clau[i]; tanca = L[0] == L[-1]; va = np.clip(val[T], -1.5, 1.5)
            if k[0] == k[1]:
                if nd.gaussian_filter1d(va, 0.2 * px).max() > 0.3: Se.append(dict(L=L, T=T, f=k[0], t=2))
                continue
            sm = nd.gaussian_filter1d(va, 0.45 * px, mode='wrap' if tanca else 'nearest') > 0
            if sm.all() or not sm.any(): Se.append(dict(L=L, T=T, f=k[1] if sm[0] else k[0], t=0 if k[0] == 0 else 1)); continue
            if tanca:
                j = int(np.nonzero(sm != np.roll(sm, 1))[0][0]); T = np.roll(T, -j); sm = np.roll(sm, -j); L = np.r_[np.roll(L[:-1], -j), L[:-1][j]]
            C = np.r_[0, np.nonzero(sm[1:] != sm[:-1])[0] + 1, len(sm)]
            for u, w in zip(C[:-1], C[1:]): Se.append(dict(L=L[u:w + 1], T=T[u:w], f=k[1] if sm[u] else k[0], t=0 if k[0] == 0 else 1))
        # ajunta els trams de la mateixa peça de davant allà on es troben: el contorn segueix encara que canviï el que hi ha darrere
        caps = {}; pos = lambda q: np.array([q % (W + 1), q // (W + 1)], float); par = {}
        for i, q in enumerate(Se):
            if q['L'][0] != q['L'][-1]: caps.setdefault((int(q['L'][0]), q['f']), []).append((i, 0)); caps.setdefault((int(q['L'][-1]), q['f']), []).append((i, 1))
        def surt(e):
            L = Se[e[0]]['L']; m = min(len(L) - 1, int(0.3 * px)); v = pos(L[m]) - pos(L[0]) if e[1] == 0 else pos(L[-1 - m]) - pos(L[-1]); return v / max(np.hypot(*v), 1e-9)
        for k, v in caps.items():
            if len(v) < 2: continue
            U_ = [surt(e) for e in v]; ps = sorted((U_[a] @ U_[b], a, b) for a in range(len(v)) for b in range(a)); us = set()
            for c, a, b in ps:
                if a in us or b in us or (len(v) > 2 and c > -0.5): continue
                us |= {a, b}; par[v[a]] = v[b]; par[v[b]] = v[a]
        fet = set(); Ch = []
        def corre(e):
            """segueix a partir del cap e = (tram, extrem per on s'entra)"""
            Ls, Ts = [], []
            while True:
                i, x = e; fet.add(i); q = Se[i]; L, T = (q['L'], q['T']) if x == 0 else (q['L'][::-1], q['T'][::-1]); Ls.append(L if not Ls else L[1:]); Ts.append(T); s_ = (i, 1 - x)
                if s_ not in par or par[s_][0] in fet: return np.concatenate(Ls), np.concatenate(Ts), s_ in par
                e = par[s_]
        for cap in ([(i, x) for i in range(len(Se)) for x in (0, 1) if (i, x) not in par] + [(i, 0) for i in range(len(Se))]):
            if cap[0] in fet: continue
            L, T, _ = corre(cap); Ch.append((L, T, Se[cap[0]]['f']))
        out = []; ls = s.L; J = np.abs(D)
        for L, T, fg in Ch:
            P = np.c_[L % (W + 1), L // (W + 1)].astype(float); fr = np.where(GA[T] == fg, K[T, 0], K[T, 1]); f = int(np.bincount(fr).argmax()); p = s.P[f - 1]; v = L[0] == L[-1] and len(L) > 8
            if len(P) < 0.4 * px or p['w'] <= 0: continue
            alt = np.where(GA[T] == fg, GB[T], GA[T]); tip = np.where(GA[T] == GB[T], 2, np.where(alt == 0, 0, 1)); t = int(np.bincount(tip).argmax())
            gr = np.where(tip == 0, 1.0, np.where(tip == 1, 0.34 + 0.46 * st(0.25, 2.6, J[T]), 0.34 + 0.4 * st(0.35, 2.6, J[T]))); gr = np.r_[gr, gr[-1:]]
            P = suau1(P, p['llis'] * px / 40, v); gr = nd.gaussian_filter1d(gr, 0.35 * px, mode='wrap' if v else 'nearest'); Q = remostra(np.c_[P, gr], px * 0.12)
            if v: Q[-1] = Q[0]
            # més pes a la banda d'ombra
            tg = np.gradient(Q[:, :2], axis=0); tg /= np.maximum(np.hypot(*tg.T), 1e-9)[:, None]; nn = np.c_[tg[:, 1], -tg[:, 0]]
            q = (Q[:, :2] + nn * 4).astype(int); ok = (q[:, 0] >= 0) & (q[:, 1] >= 0) & (q[:, 0] < W) & (q[:, 1] < H); din = np.zeros(len(Q)); din[ok] = gi[q[ok, 1], q[ok, 0]] == fg; sg = 1 if din.mean() > 0.5 else -1
            nf = -nn * sg; pes = -(nf[:, 0] * ls[0] - nf[:, 1] * ls[1]); Q[:, 2] *= 1 + 0.3 * nd.gaussian_filter1d(pes, 3)
            for R in talla(Q, v, px): out.append(dict(P=R[0][:, :2], g=R[0][:, 2], w=1.08 * p['w'], t=t, v=R[1], f=f, c=p.get('tinta'), a=p.get('ta')))
        # plecs: valls marcades de la superfície
        for i, p in enumerate(s.P):
            if p['plec'] > 0: out += s.plecs(ib == i + 1, zb, N, p)
        return out

    def plecs(s, m, zb, N, p):
        px = s.px; r = p['plecs'] * px; m1 = m.astype(float); b = nd.gaussian_filter(m1, r); D = np.where(m, zb, 0)
        # corba de la superfície vista des de davant: derivada de la normal, no de la profunditat, per no fiar-se dels talls
        n = N / np.maximum(np.linalg.norm(N, axis=2), 1e-9)[..., None]; n = np.where(n[..., 2:] < 0, -n, n)
        f = lambda v, o: nd.gaussian_filter(np.where(m, v, 0), r, o) / np.maximum(b, 0.2)
        nx, ny = f(n[..., 0], 0), f(-n[..., 1], 0); a = nd.gaussian_filter(nx, 1, (0, 1)); d = nd.gaussian_filter(ny, 1, (1, 0)); c = (nd.gaussian_filter(nx, 1, (1, 0)) + nd.gaussian_filter(ny, 1, (0, 1))) / 2
        a, d, c = -a * px, -d * px, -c * px; tr, df = (a + d) / 2, np.sqrt(((a - d) / 2) ** 2 + c * c); l1 = tr + df; an = 0.5 * np.arctan2(2 * c, a - d)
        din = nd.distance_transform_edt(m) > px * 0.42
        ux, uy = np.cos(an), np.sin(an); Y, X = np.mgrid[0:s.H, 0:s.W]; g = lambda k: nd.map_coordinates(l1, [Y + uy * k, X + ux * k], order=1)
        q = din & (l1 > p['plec']) & (l1 >= g(1.5)) & (l1 >= g(-1.5)); q = nd.binary_dilation(q, iterations=1); sk = skeletonize(q); out = []
        for P in cadenes(sk):
            if len(P) < px * 1.3: continue
            v = l1[P[:, 1].astype(int), P[:, 0].astype(int)]; P = suau1(P.astype(float), 5, False); g_ = np.clip(0.55 + 0.5 * (nd.gaussian_filter1d(v, 6) / p['plec'] - 1), 0.5, 1.25)
            t = np.linspace(0, 1, len(P));
            if v[:len(v) // 3].mean() < v[-len(v) // 3:].mean(): P, g_ = P[::-1], g_[::-1]
            Q = remostra(np.c_[P, g_], px * 0.12); out.append(dict(P=Q[:, :2], g=Q[:, 2], w=0.42 * p['w'], t=3, v=False))
        return out

    def sobre(s, zb):
        """Línies posades a mà sobre la maqueta, només on es veuen."""
        out = []; px, W = s.px, s.W
        noms = {}
        for i, p in enumerate(s.P): noms.setdefault(p['nom'], []).append(i + 1)
        for t in s.T2:
            P = remostra(maq.corba(t['P'], pas=10) if len(t['P']) > 2 and t.get('corba', 1) else np.asarray(t['P'], float), 0.1); x, y = P[:, 0] * px + W / 2, (P[:, 1] + s.y0) * px; xi, yi = np.clip(x.astype(int), 0, s.W - 1), np.clip(y.astype(int), 0, s.H - 1)
            vis = np.ones(len(P), bool) if t['de'] is None else np.isin(s.ib[yi, xi], [k for d in t['de'].split(',') for k in noms[d]])
            lab, n = nd.label(vis)
            for k in range(1, n + 1):
                q = lab == k
                if q.sum() >= 4: out.append(dict(P=remostra(np.c_[x[q], y[q]], px * 0.12), g=np.ones(len(remostra(np.c_[x[q], y[q]], px * 0.12))), w=t['w'], t=4, v=False, c=t.get('c'), a=t.get('a')))
        for t in s.T:
            P = remostra(t['P'], 0.12) if len(t['P']) > 1 else t['P']; Q = s.cam(P); x, y = s.pantalla(Q); xi, yi = np.clip(x.astype(int), 0, s.W - 1), np.clip(y.astype(int), 0, s.H - 1)
            vis = Q[:, 2] > zb[yi, xi] - t.get('marge', 0.35); vis = nd.binary_closing(np.r_[False, vis, False], iterations=3)[1:-1] | vis; lab, n = nd.label(vis)
            for k in range(1, n + 1):
                q = lab == k
                if q.sum() < 4: continue
                R = remostra(np.c_[x[q], y[q], np.ones(q.sum())], px * 0.12)
                if len(R) > 2: out.append(dict(P=R[:, :2], g=R[:, 2], w=t['w'], t=t.get('t', 4), v=False, c=t.get('c'), a=t.get('a')))
        return out


def cadenes(sk):
    """Esquelet -> llistes de píxels encadenats [(x, y)…]"""
    ys, xs = np.nonzero(sk); S = set(zip(xs.tolist(), ys.tolist())); D8 = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)]
    V = lambda p: [(p[0] + a, p[1] + b) for a, b in D8 if (p[0] + a, p[1] + b) in S]; gr = {p: len(V(p)) for p in S}; vist = set(); out = []
    for p in [q for q in S if gr[q] != 2] + list(S):
        if p in vist: continue
        for q in V(p):
            if q in vist: continue
            L = [p, q]; vist.add(p)
            while gr[L[-1]] == 2:
                vist.add(L[-1]); v = [r for r in V(L[-1]) if r != L[-2] and (r not in vist or gr[r] != 2)]
                if not v: break
                L.append(v[0])
                if len(L) > 6000: break
            out.append(np.array(L))
    return out


def talla(Q, v, px, ang=0.62):
    """Separa el traç a les cantonades: la mà aixeca el pinzell. Torna [(punts, tancat)]."""
    n = len(Q); k = max(2, int(round(0.42 / 0.12)))
    if n < 2 * k + 3: return [(Q, False)]
    P = Q[:, :2]
    if v:
        R = P[:-1]; m = len(R); d1 = R - np.roll(R, k, 0); d2 = np.roll(R, -k, 0) - R
    else:
        d1 = np.zeros_like(P); d2 = np.zeros_like(P); d1[k:-k] = P[k:-k] - P[:-2 * k]; d2[k:-k] = P[2 * k:] - P[k:-k]; m = n
    a = np.abs(np.angle(np.exp(1j * (np.arctan2(d2[:, 1], d2[:, 0]) - np.arctan2(d1[:, 1], d1[:, 0])))))
    if not v: a[:k] = 0; a[-k:] = 0
    mx = nd.maximum_filter1d(a, 2 * k + 1, mode='wrap' if v else 'nearest'); I = np.nonzero((a == mx) & (a > ang))[0]; J = []
    for i in I:
        if not J or i - J[-1] > k: J.append(int(i))
    if not J: return [(Q, bool(v))]
    if v:
        Q = Q[:-1]; out = []
        for a_, b_ in zip(J, J[1:] + [J[0] + m]): out.append((np.vstack([Q, Q])[a_:b_ + 1], False))
        return out
    J = [0] + J + [n - 1]; return [(Q[a_:b_ + 1], False) for a_, b_ in zip(J[:-1], J[1:]) if b_ - a_ > 1]
