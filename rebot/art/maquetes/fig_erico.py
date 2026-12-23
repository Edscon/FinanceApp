# L'eriçó de les espases: tothom que l'ha volgut matar li ha deixat l'arma clavada. Ell es pren el te.
from peces import *
from mira import Figura

def fes(v=0):
    g = Figura(gir=-33, cap=8); BRU, BRU2, CREMA, FE = '#5d4a43', '#776052', '#c9b69a', '#8d8a88'
    cos = U(ovoide((0, 7.4, 0), (7.4, 7.2, 6.6)), ovoide((0, 14.2, 1.3), (5.6, 5.0, 5.2)), k=3.2); cos = comu(cos, pla((0, 0.5, 0), (0, -1, 0)), 0.4)
    morro = con((0, 13.4, 5.0), (0, 12.7, 9.0), 2.5, 1.0); front = U(cos, morro, k=1.8)
    g.posa('panxa', front, CREMA, w=1.05)
    # el pèl fosc fa de caputxa: deixa lliures la cara i la panxa
    obre = U(ovoide((0, 13.0, 7.6), (4.3, 3.9, 5.2)), ovoide((0, 6.4, 6.6), (5.4, 6.4, 4.0)), con((0, 8, 7), (0, 13, 7), 4.3, 3.6), k=1.2)
    g.posa('pell', rugos(treu(cos.infla(0.55), obre, k=0.25), 0.16, 1.1, 2), BRU, w=1.0)
    g.posa('nas', ovoide((0, 13.0, 9.9), (0.92, 0.74, 0.72)), '#1d181b', w=0.7, brill=0.8, res=0.12)
    for s in (-1, 1):
        g.posa('orella%d' % s, treu(ovoide((4.1 * s, 17.8, 2.2), (1.7, 1.8, 0.9), rot((0, 0, 1), -30 * s)), ovoide((4.1 * s, 17.8, 3.1), (1.0, 1.1, 0.7))), BRU2, w=0.8, res=0.14)
    # la capa de punxes: rengleres atapeïdes, ajagudes cap enrere, amb la punta clara
    from mira import hexa, st
    R = np.random.default_rng(4); n = 0; cr = hexa('#cbb99d'); fo = hexa('#4b3a36'); fo2 = hexa('#66514a')
    for f in range(11):
        el_ = np.radians(86 - 13.2 * f); m = [5, 9, 11, 12, 13, 13, 13, 13, 12, 12, 11][f]
        for k in range(m):
            az = np.radians(180 + (k + 0.5 * (f % 2) - (m - 1) / 2) * 232 / max(1, m - 1) + R.uniform(-4, 4)); d = A(np.sin(az) * np.cos(el_), np.sin(el_), np.cos(az) * np.cos(el_)); y = 9.6 + 9.4 * np.sin(el_); 
            # troba la superfície des de l'eix cap enfora
            t = np.linspace(1.5, 12, 90); P = A(0, 9.2, 0.4) + d * A(1, 1.05, 1) * t[:, None]; dd = cos.infla(0.5)(P.astype(f4)); i = int(np.argmin(np.abs(dd))); p = P[i]
            if p[2] > 3.6 or p[1] < 2.2: continue
            e = 0.3; nn = A(*[float(cos((p + v)[None].astype(f4))[0] - cos((p - v)[None].astype(f4))[0]) for v in np.eye(3) * e]); nn /= np.linalg.norm(nn)
            o = nn * 0.80 + A(0, 0.10 - 0.055 * f, -0.52); o /= np.linalg.norm(o); L = R.uniform(3.6, 4.7) * (0.82 if f in (0, 10) else 1); c0 = fo if (k + f) % 2 else fo2
            pel = (lambda p, o, L, c0: lambda V, N: (lambda t: c0 * (1 - t) + cr * t)(st(0.62, 0.74, ((V - p) @ o) / L)[:, None]))(p, o, L, c0)
            g.posa('punxa%d' % n, con(p - o * 0.9, p + o * L, 0.86, 0.06), '#4b3a36', w=0.56, res=0.15, pell=pel); n += 1
    # cara: morro llarg, ulls mig tancats i celles que ho han vist tot
    for s in (-1, 1):
        u, nn = toca(front, (1.85 * s, 14.85, 0), (0, 0, -1)); B = base((0, 1, 0), nn + A(0, 0, 0.5)); u = u - nn * 0.25; g.posa('ull%d' % s, ovoide(u, (0.72, 0.78, 0.45), B), '#1b1518', w=0.5, res=0.08, pla=1, omb=0); g.posa('lluor%d' % s, esfera(u + B @ A(0.2, -0.02, 0.46), 0.17), '#efe6da', w=0, emet=1, res=0.05)
        g.posa('parp%d' % s, comu(ovoide(u + A(0, 0.06, -0.02), (0.98, 0.98, 0.66), B), pla(u + A(0, 0.18, 0), B @ rot((0, 0, 1), 7 * s) @ A(0, -1, 0))), '#a8947b', w=0.75, res=0.08)
        g.raya([u + B @ A(-1.1 * s, 1.75, 0.2), u + B @ A(0, 1.95, 0.3), u + B @ A(1.15 * s, 1.45, 0.1)], 0.5, marge=1.2)
    g.raya([(-1.7, 11.75, 6.6), (-0.7, 11.35, 7.7), (0.0, 11.5, 8.3), (0.7, 11.35, 7.7), (1.7, 11.75, 6.6)], 0.34, marge=0.9)
    for s in (-1, 1):
        for i in range(3): g.raya([(1.1 * s, 12.6 - 0.35 * i, 7.9), (2.7 * s, 12.9 - 0.75 * i, 8.0), (3.9 * s, 12.7 - 1.15 * i, 7.4)], 0.16, marge=3)
    # les armes dels que ho van provar
    espasa(g, 'e1', (-2.4, 16.5, -3.4), (-0.42, 0.88, -0.22), (0.5, 0.1, 0.9), 6.2, 1.0, '#96928e', '#7a6440', '#6a2f2c', 1.15)
    espasa(g, 'e2', (3.4, 15.8, -3.4), (0.52, 0.84, -0.2), (-0.3, 0.1, 0.9), 4.6, 0.8, '#8a8582', '#565056', '#4b3a30', 0.95)
    espasa(g, 'e3', (-6.2, 9.4, -2.0), (-0.95, 0.30, -0.1), (0.2, 0.2, 0.95), 3.4, 0.7, '#8a7a70', '#7a6440', '#3f4a52', 0.8, creu=1.8)
    d = A(-0.86, 0.72, -0.25); d /= np.linalg.norm(d); p = A(-4.6, 13.2, -3.0); g.posa('ast', con(p, p + d * 11.0, 0.34, 0.3), '#7a5a40', w=0.7); B = base(d, (0.4, 0.3, 0.9))
    g.posa('ploma', placa([(-1.05, -2.0), (0, -3.0), (1.05, -2.0), (1.05, 0.5), (0, 0.0), (-1.05, 0.5)], 0.12, p + d * 11.0, B, r=0.02), '#a33a34', w=0.65, res=0.12)
    d = A(0.95, 0.42, -0.35); d /= np.linalg.norm(d); p = A(5.6, 10.4, -2.4); g.posa('fletxa', con(p, p + d * 7.2, 0.26, 0.24), '#7a5a40', w=0.6); g.posa('ploma2', placa([(-0.8, -1.6), (0, -2.3), (0.8, -1.6), (0.8, 0.4), (0, 0.0), (-0.8, 0.4)], 0.1, p + d * 7.2, base(d, (-0.2, 0.3, 0.9)), r=0.02), '#c9b69a', w=0.6, res=0.12)
    # peus
    for s in (-1, 1):
        g.posa('peu%d' % s, U(ovoide((3.0 * s, 0.95, 5.0), (1.9, 1.0, 2.6), rot((0, 1, 0), 16 * s)), *[ovoide((3.0 * s + (i - 1) * 1.0 + 0.6 * s, 0.7, 7.2 - 0.3 * abs(i - 1)), (0.62, 0.62, 0.8)) for i in range(3)], k=0.4), BRU2, w=0.85)
    # tassa de fusta, i les dues potes que se l'escalfen
    c = A(0.4, 8.6, 8.2); T = rot((0, 0, 1), -6) @ rot((1, 0, 0), 8)
    g.posa('tassa', torn([(0, -1.9), (1.75, -1.9), (2.05, -1.6), (2.15, 1.7), (1.8, 1.75), (1.7, -1.2), (0, -1.2)], c, T), '#8a6242', w=0.9, res=0.14, rev='#3b2620'); g.posa('te', torn([(0, 0.8), (1.75, 0.8), (1.75, 1.05), (0, 1.05)], c, T), '#b5652c', w=0.5, res=0.14, pla=0.6)
    for y in (-1.0, 0.9): g.posa('cercol%d' % (y > 0), torn([(1.9, y - 0.22), (2.28, y - 0.22), (2.32, y + 0.22), (1.9, y + 0.22)], c, T), '#6a6465', w=0.45, res=0.12)
    for s in (-1, 1):
        g.posa('brac%d' % s, tub([(6.0 * s, 11.6, 2.8), (6.2 * s, 9.2, 5.8), (3.6 * s + 0.4, 8.2, 7.9)], [1.5, 1.55, 1.25], k=0.5), BRU2, w=0.95)
        for i in range(4): a = np.radians(40 + 26 * i); y = 0.95 - i * 0.72; g.posa('dit%d%d' % (s, i), tub([c + A(2.9 * s, y * 0.8, -0.5), c + A(2.55 * s * np.cos(0.35), y, 1.15), c + A(2.45 * s * np.cos(1.0), y - 0.05, 2.1)], [0.62, 0.56, 0.44], k=0.2), BRU2, w=0.62, res=0.13)
    # fum
    for k, (x, h) in enumerate(((-0.5, 3.6), (0.7, 2.7))): g.raya([c + A(x + 0.5 * np.sin(t * 5 + k), 2.2 + h * t, 0.2) for t in np.linspace(0, 1, 14)], 0.3, c='#cfc4bb', marge=9)
    return g

NOMS = {'erico': 0}
if __name__ == '__main__': fes().fes('erico')
