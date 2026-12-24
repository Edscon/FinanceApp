# Els trastos de la gent del camí: la tauleta del te de l'Eriçó, els llits que lloga la Dispesera i el carbó de la Fornal.
from peces import *
from mira import hexa, st
from fig_objectes import fig
from fig_icones import fusta, metall, FU, FU2, OR, OR2, BO

FE, FE2 = '#5a5862', '#35333d'
CERA, CERA2 = '#e6d8b6', '#b89a6a'

def espelma(g, nom, p, h=3.4, r=0.95):
    """Espelma curta i regalimada, amb la flama i la seva claror."""
    p = A(*p); g.posa(nom, U(con(p, p + A(0, h, 0), r * 1.05, r * 0.92), *[con(p + A(r * np.sin(a), h - 0.2, r * np.cos(a)), p + A(r * 1.12 * np.sin(a), h - l, r * 1.12 * np.cos(a)), 0.26, 0.34) for a, l in ((0.2, 2.2), (1.5, 1.3), (-1.0, 2.7))], ovoide(p, (r * 1.9, 0.42, r * 1.7)), k=0.35), CERA, w=0.7, res=0.1, pell=taques(CERA, CERA2, 1.4, 0.25, 3))
    flama3(g, nom + 'f', p + A(0, h, 0), 2.7, k=0.7); g.glow(p + A(0, h + 1.2, 0.4), 6.4, '#ffc46a', 0.5); g.fanal(p + A(0, h + 1.6, 1.0), '#ffb45a', 1.0, 13)

def tassa(g, nom, p, k=1.0, col='#7d5a40'):
    p = A(*p); g.posa(nom, torn([(0, 0), (1.25 * k, 0), (1.5 * k, 0.4 * k), (1.75 * k, 2.3 * k), (1.45 * k, 2.35 * k), (1.25 * k, 0.6 * k), (0, 0.55 * k)], p), col, w=0.75, res=0.1, brill=0.35, rev='#3a2620')
    g.posa(nom + 't', torn([(0, 1.7 * k), (1.42 * k, 1.7 * k), (1.42 * k, 1.9 * k), (0, 1.9 * k)], p), '#b5652c', w=0.4, res=0.1, brill=0.8)

def taula():
    g = fig(U=36, y0=28, gir=-14, cap=26)
    # el tauler és una llesca de tronc: escorça al cantell, anells a la cara
    cant = lambda a, r, y: 1 + 0.035 * np.sin(3 * a + 0.6) + 0.02 * np.sin(7 * a)
    def pell(V, N):
        r = np.hypot(V[:, 0], V[:, 2]); a = np.arctan2(V[:, 0], V[:, 2]); q = r / (9.3 * cant(a, r, 0)); n = 0.5 + 0.5 * np.sin(r * 5.2 + 0.7 * np.sin(3 * a) + 0.5 * np.sin(5 * a + 1)); c = hexa('#b98a5a') + (hexa('#8f6440') - hexa('#b98a5a')) * st(0.52, 0.82, n)[:, None]
        return np.where((q > 0.93)[:, None] | (N[:, 1] < 0.5)[:, None], hexa('#5a3d2c'), c)
    g.posa('t', torn([(0, 5.2), (8.7, 5.2), (9.3, 5.8), (9.3, 7.2), (8.9, 7.6), (0, 7.6)], ang=cant), '#a97a4c', w=1.2, res=0.13, pell=pell)
    for i, a in enumerate((0.5, 2.6, 4.7)): p = A(6.2 * np.sin(a), 0, 6.2 * np.cos(a)); g.posa('p%d' % i, cares(con(p * 1.12, p * 0.9 + A(0, 5.6, 0), 1.15, 1.35), 1.6, 0.3, i), '#6b4a34', w=0.95)
    q, n = A(3.6, 7.62, 5.6), A(0, 1, 0); g.raya([q, q + A(-1.6, 0, -1.8), q + A(-2.0, 0, -3.0)], 0.32, marge=0.6)
    # tetera de ferro colat, amb la nansa alta
    c = A(-2.2, 7.6, -1.4); s = U(ovoide(c + A(0, 3.0, 0), (3.9, 3.0, 3.7)), torn([(0, 0), (2.6, 0), (2.9, 0.5), (2.6, 1.0), (0, 1.0)], c), k=0.6)
    g.posa('te', rugos(s, 0.05, 0.7, 4), '#4d4a57', w=1.1, res=0.13, brill=0.6, pell=metall('#575462', '#33303b', 4)); g.posa('tv', tub([c + A(-3.2, 2.6, 0.8), c + A(-5.4, 3.4, 1.4), c + A(-6.4, 5.2, 1.8)], [1.05, 0.8, 0.62], k=0.4), '#4d4a57', w=0.9, res=0.12, brill=0.5)
    g.posa('ta', torn([(0, 5.3), (2.0, 5.3), (2.1, 5.7), (0.6, 6.4), (0, 6.5)], c), '#5a5666', w=0.8, res=0.1, brill=0.5); g.posa('tb', esfera(c + A(0, 6.9, 0), 0.62), OR, w=0.6, res=0.1, brill=0.6)
    a = np.linspace(-1.25, 1.25, 17); g.posa('tn', tubm(np.array([c + A(4.2 * np.sin(t), 3.6 + 5.2 * np.cos(t), 0) for t in a]), 0.42, 9), '#8a5a34', w=0.7)
    for i in range(3): a = -0.5 + 0.5 * i; p, m = toca(s, (c[0] + 3.0 * np.sin(a), c[1] + 3.3, 0), (0, 0, -1)); g.posa('tr%d' % i, esfera(p, 0.32), '#7d7888', w=0.35, res=0.08)
    tassa(g, 'c1', (4.2, 7.6, 1.6), 1.06); tassa(g, 'c2', (-0.2, 7.6, 5.2), 0.98, '#6a7060'); espelma(g, 'e', (4.0, 7.6, -4.4), 3.6)
    for k, (x, h) in enumerate(((-0.5, 3.6), (0.6, 2.8))): g.raya([A(4.2, 10.4, 1.6) + A(x + 0.45 * np.sin(t * 5 + k), h * t, 0.2) for t in np.linspace(0, 1, 12)], 0.26, c='#d8cdc3', marge=9)
    # una galeta mig menjada
    g.posa('ga', treu(torn([(0, 0), (1.7, 0), (1.8, 0.4), (1.6, 0.7), (0, 0.75)], (1.6, 7.6, 3.4)), esfera((3.2, 8.0, 4.2), 1.1)), '#c99a5a', w=0.55, res=0.1); return g

def llit():
    g = fig(U=46, y0=30, gir=-10, cap=30); W, D = 13.0, 6.4; H = 5.2
    ta = lambda s: taques('#80583c', '#553828', 1.5, 0.22, s, 0.12, (0.5, 3.0, 1))
    # el capçal a l'esquerra: dos muntants i posts desiguals; al peu, una travessa
    for i, z in enumerate((-D, D)):
        g.posa('m%d' % i, cares(caixa((-W, 6.6, z), (1.0, 6.6, 1.0), 0.25), 1.8, 0.2, i), FU, w=1.05, pell=ta(i)); g.posa('mb%d' % i, ovoide((-W, 13.9, z), (1.35, 1.15, 1.35)), '#6b4a34', w=0.8, res=0.12)
        g.posa('n%d' % i, cares(caixa((W, 4.2, z), (0.95, 4.2, 0.95), 0.25), 1.8, 0.2, 7 + i), FU, w=1.0, pell=ta(4 + i)); g.posa('nb%d' % i, ovoide((W, 8.8, z), (1.2, 1.0, 1.2)), '#6b4a34', w=0.75, res=0.12)
    for i, (y, h) in enumerate(((7.0, 1.3), (10.2, 1.5))): g.posa('q%d' % i, caixa((-W, y, 0), (0.5, h, D), 0.15), '#7a5236', w=0.95, pell=ta(9 + i))
    g.posa('peu', caixa((W, 6.0, 0), (0.45, 1.2, D), 0.15), '#7a5236', w=0.95, pell=ta(12)); g.posa('ll', caixa((0, 2.9, D + 0.2), (W, 1.1, 0.5), 0.15), '#7a5236', w=1.0, pell=ta(13)); g.posa('ld', caixa((0, 2.9, -D - 0.2), (W, 1.1, 0.5), 0.15), '#6b4830', w=0.9)
    # matalàs de palla, que surt per la costura
    ma_ = rugos(caixa((0, H, 0), (W - 0.9, 1.5, D - 0.2), 1.0), 0.16, 2.6, 5); g.posa('ma', ma_, '#c8b894', w=1.05, pell=taques('#d1c29f', '#a08f6c', 2.2, 0.25, 4))
    # coixí amb el sot del cap
    co = U(rugos(ovoide((-9.0, H + 1.9, 0.2), (3.0, 1.15, 5.2)), 0.12, 1.8, 3), *[con((-9.0 + 2.2 * a, H + 1.7, 0.2 + 4.5 * b), (-9.0 + 2.9 * a, H + 1.7, 0.2 + 5.5 * b), 0.9, 0.35) for a in (-1, 1) for b in (-1, 1)], k=1.3); co = treu(co, ovoide((-8.8, H + 4.0, 0.0), (2.2, 1.7, 2.6)), k=0.9); g.posa('co', co, '#e4dccb', w=1.0, pell=taques('#ebe4d5', '#bdb19c', 2.2, 0.28, 6))
    g.raya([toca(co, (-9.8 + 0.5 * t, 0, -2.4 + 1.2 * t), (0, -1, 0))[0] for t in np.linspace(0, 2, 6)], 0.26, marge=0.8)
    # la manta: cau pel costat de davant en plecs, amb pedaços
    u = np.linspace(-5.6, 12.0, 64); v = np.linspace(0, 1, 34); G = np.zeros((34, 64, 3)); prof = lambda t: (D + 0.6 - 2 * (D + 0.6) * np.clip((t - 0.36) / 0.64, 0, 1))
    for j, t in enumerate(v):
        cau = np.clip((0.36 - t) / 0.36, 0, 1); z = prof(t) + 0.9 * cau; y = H + 1.95 - 5.4 * cau ** 1.05
        ple = 0.34 * np.sin(u * 1.35 + 0.5 * np.sin(u * 0.6)) * (0.35 + 1.1 * cau); G[j] = np.stack([u + 0.2 * np.sin(t * 9) - 0.6 * cau, y + 0.5 * np.exp(-((u + 1.0) / 5.0) ** 2) * (1 - cau) + ple * (1 - cau) * 0.7 + 0.16 * np.sin(u * 0.9 + t * 6), z + ple], 1)
    def quad(V, N):
        c = np.where((np.floor((V[:, 0] + 40) / 3.1) % 2 == 0)[:, None], hexa('#7c3a3a'), hexa('#6a2f35')); r = np.abs(((V[:, 0] + 40) % 3.1) - 1.55) < 0.16; return np.where(r[:, None], hexa('#c99a52'), c)
    g.posa('mt', graella(G[::-1]), '#733640', w=1.15, rev='#3f1f26', pell=quad); g.posa('ge', tubm(np.array([A(-5.7, H + 2.2 + 0.2 * np.sin(q * 1.3), q) for q in np.linspace(-D - 0.4, D + 0.9, 18)]), 0.85, 9), '#d9cdb6', w=0.9)
    g.posa('pd', placa([(-1.5, -1.3), (1.4, -1.5), (1.6, 1.3), (-1.3, 1.5)], 0.14, (6.4, H + 2.55, 1.2), rot((1, 0, 0), -88) @ rot((0, 0, 1), 12), r=0.05), '#4f6a72', w=0.7, res=0.12)
    for i in range(7): a = i * 0.9; o = A(6.4 + 1.55 * np.cos(a), H + 2.75, 1.2 + 1.45 * np.sin(a)); g.raya([o, o + A(0.5 * np.cos(a), 0, 0.5 * np.sin(a))], 0.24, c='#e4dccb', marge=3)
    R = np.random.default_rng(3)
    for i in range(7): o = A(R.uniform(-11.6, -6.4), H - 1.0 + R.uniform(-0.3, 0.5), D); g.raya([o, o + A(R.uniform(-0.8, 0.8), -R.uniform(0.9, 2.0), R.uniform(0.4, 1.0))], 0.3, c='#d9b45e', marge=3)
    # les sabatilles d'algú que encara no ha tornat
    for i, x in enumerate((-10.4, -7.8)): c = A(x, 0.7, D + 3.4 + 0.5 * i); g.posa('s%d' % i, treu(ovoide(c, (0.95, 0.8, 1.9)), ovoide(c + A(0, 0.75, -0.8), (0.62, 0.7, 0.9))), '#4f6a72', w=0.7, res=0.1, rev='#2a3a40')
    return g

def tros(c, r, s):
    """Un tros de carbó: talls plans i cantells vius, res d'esferes."""
    R = np.random.default_rng(100 + s); D = np.array([(np.cos(a) * np.cos(e), np.sin(e), np.sin(a) * np.cos(e)) for a, e in zip(np.arange(9) * 2.4 + R.uniform(0, 6), np.linspace(-1.2, 1.2, 9))]); D += R.normal(size=D.shape) * 0.18; D /= np.linalg.norm(D, axis=1)[:, None]
    f = esfera(c, r * 1.6)
    for d in D: f = comu(f, pla(A(*c) + d * r * R.uniform(0.78, 1.05), d))
    return f

def carbo():
    g = fig(U=36, y0=27, gir=-12, cap=26); R = np.random.default_rng(8)
    # caixa baixa de fusta reforçada, plena de carbó; al davant, el que ha vessat
    for i, (c, h, r) in enumerate((((0, 2.8, 5.6), (8.2, 2.8, 0.55), 0), ((0, 3.4, -5.4), (8.2, 3.4, 0.5), 0), ((-8.2, 3.0, 0), (0.5, 3.0, 5.8), 0), ((8.2, 3.0, 0), (0.5, 3.0, 5.8), 0))): g.posa('f%d' % i, cares(caixa(c, h, 0.15), 2.2, 0.16, i), FU, w=1.05, pell=taques('#7d563a', '#4f3424', 1.5, 0.24, i + 2, 0.12, (3.0, 0.5, 1)))
    g.raya([(-8.0, 2.9, 6.2), (-2, 2.8, 6.25), (4, 3.0, 6.25), (8.0, 2.9, 6.2)], 0.4, marge=0.9)
    for s in (-1, 1): g.posa('c%d' % s, caixa((6.9 * s, 2.9, 5.75), (0.75, 3.05, 0.62), 0.12), FE, w=0.8, brill=0.4, pell=metall('#696672', FE2, 3)); [reblo(g, 'r%d%d' % (s, k), (6.9 * s, 1.2 + 3.4 * k, 6.4), (0, 0, 1), '#8a8692', 0.3) for k in range(2)]
    n = 0
    for f, (y, m, rx, rz) in enumerate(((4.6, 13, 6.6, 3.9), (6.6, 9, 4.7, 2.9), (8.3, 5, 2.6, 1.8), (9.6, 2, 0.9, 0.7))):
        for k in range(m):
            a = 2 * np.pi * k / m + 0.5 * f; c = A(rx * np.sin(a) * R.uniform(0.75, 1.02), y + R.uniform(-0.4, 0.4), rz * np.cos(a) * R.uniform(0.7, 1.0)); r = R.uniform(1.35, 2.0); viu = R.random() < 0.26 and f > 0
            g.posa('k%d' % n, tros(c, r, n), '#2c2a31' if not viu else '#d9501f', w=0.7, res=0.16, brill=0.75 if not viu else 0.2, emet=0.55 if viu else 0, pell=taques('#3a3741', '#211f26', 1.2, 0.2, n) if not viu else taques('#ff9a3a', '#7a2314', 1.0, 0.2, n)); n += 1
            if viu: g.glow(c + A(0, 0.6, 1.4), 2.6, '#ff7a2a', 0.5)
    for i, (x, z, r) in enumerate(((-3.4, 8.8, 1.3), (-1.0, 9.8, 0.9), (4.6, 9.0, 1.15))): g.posa('v%d' % i, tros((x, r * 0.8, z), r, 40 + i), '#2f2d35', w=0.7, res=0.14, brill=0.7, pell=taques('#3a3741', '#211f26', 1.2, 0.2, 40 + i))
    # la pala, clavada
    d = A(0.50, 0.86, -0.1); d /= np.linalg.norm(d); p = A(1.8, 8.4, 1.0); g.posa('ma', con(p, p + d * 11.0, 0.5, 0.45), '#a97a4c', w=0.8); g.posa('mp', con(p + d * 11.0 - A(1.5, -0.7, 0), p + d * 11.0 + A(1.5, -0.7, 0), 0.62, 0.62), '#8a5e3e', w=0.8)
    B = base(d, (0.1, 0.3, 0.9)); g.posa('pl', placa([(-2.0, -3.2), (2.0, -3.2), (2.2, 1.0), (1.2, 2.0), (-1.2, 2.0), (-2.2, 1.0)], 0.3, p - d * 0.4, B, r=0.1, bisell=0.2), FE, w=0.95, brill=0.5, res=0.13, pell=metall('#7a7684', '#454250', 5))
    g.fanal((0, 8.0, 3.0), '#ff7a2a', 0.8, 9); return g

NOMS = {'taula_te': 0, 'llit': 1, 'carbo': 2}
def fes(v): return (taula, llit, carbo)[v]()
if __name__ == '__main__': fes(0).fes('taula_te')
