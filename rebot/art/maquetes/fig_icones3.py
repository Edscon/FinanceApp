# Icones (3): més relíquies, les maleïdes i les llegendàries.
from peces import *
from fig_icones import *
import fig_icones as I
from fig_icones2 import clivellar, xispes, ona

def fulla_ala(g, n, a, l, w, col, col2, o=(-7.0, -6.6, 0), z=0.0):
    """Una ploma llarga que surt de o cap a l'angle a."""
    d = A(np.cos(np.radians(a)), np.sin(np.radians(a)), 0); X = A(-d[1], d[0], 0); o = A(*o) + A(0, 0, z); P = [o, o + d * l * 0.5 + X * l * 0.05, o + d * l]; fulla(g, n, P, w, col, X, rev=col2, w=1.25, nervi=0.4, forma=((0, 0.35), (0.25, 0.8), (0.6, 1.0), (0.85, 0.8), (1, 0.12)), pell=taques(col, col2, 2.2, 0.32, 4))

def ala(g, n, o, k=1.0, m=1, cols=('#e6eff2', '#8fa9ba', '#b9ccd6', '#6f8a9e')):
    """Una ala oberta: plomes llargues a sota i curtes a sobre. m: 1 cap a la dreta, -1 cap a l'esquerra."""
    for i, (a, l, w) in enumerate(((84, 15.0, 2.2), (69, 19.4, 2.4), (54, 22.4, 2.5), (39, 22.6, 2.5), (24, 20.4, 2.4), (9, 16.4, 2.2))): fulla_ala(g, '%sp%d' % (n, i), a if m > 0 else 180 - a, l * k, w * k, cols[0], cols[1], o=o, z=-0.7 * i * k)
    for i, (a, l, w) in enumerate(((76, 9.6, 2.0), (58, 11.8, 2.1), (40, 12.2, 2.1), (22, 10.4, 2.0))): fulla_ala(g, '%sq%d' % (n, i), a if m > 0 else 180 - a, l * k, w * k, cols[2], cols[3], o=o, z=(1.6 - 0.4 * i) * k)
    o = A(*o); g.posa(n + 'r', U(ovoide(o + A(0.4 * m, 0.4, 1.6) * k, A(2.4, 2.3, 1.9) * k), con(o + A(0.4 * m, 0.4, 1.6) * k, o + A(3.6 * m, 5.4, 1.4) * k, 1.8 * k, 0.8 * k), k=0.8), cols[3], w=1.2, res=0.13, pell=taques(cols[1], cols[3], 1.6, 0.26, 3))

def cutxilla(g, n, o, d, k=1.0, fr=(0, 0, 1), mir=1):
    """Ganivet de carnisser: o, on el mànec troba la fulla; d, cap on va la fulla; mir: de quin costat talla."""
    B = base(d, fr); o = A(*o); P = np.array([(-3.6, 0.4), (-3.9, 12.6), (-2.6, 14.4), (3.4, 14.4), (4.4, 12.2), (4.2, 1.0), (2.8, 0.0), (0.4, -0.8)]) * (k * mir, k); q = lambda x, y, z=0: o + B @ (A(x * mir, y, z) * k)
    sang = lambda V, N: (lambda Q: np.where(((Q[:, 0] * mir + 0.9 * np.sin(Q[:, 1] * 1.3) + 0.7 * np.sin(Q[:, 1] * 2.9 + 1)) < -1.6)[:, None], taques('#b3202e', '#7a1524', 1.6, 0.3, 4)(V, N), metall(AC3, AC, 5)(V, N)))((V - o) @ B / k)
    g.posa(n + 'f', treu(placa(P, 0.95 * k, o, B, r=0.08), con(q(2.4, 11.8, -3), q(2.4, 11.8, 3), 0.95 * k, 0.95 * k)), AC3, w=1.55, res=0.12, brill=0.5, pell=sang); g.posa(n + 'm', con(q(0.9, -1.0), q(1.2, -10.4), 1.45 * k, 1.7 * k), FU, w=1.4, res=0.13, pell=fusta(4, eix=(1.2, 1.2, 0.8)))
    g.posa(n + 'v', con(q(0.8, -0.4), q(0.9, -1.6), 1.75 * k, 1.75 * k), OR, w=1.1, res=0.12, brill=0.5); [reblo(g, '%sr%d' % (n, i), q(1.0, -3.6 - 2.9 * i, 1.5), B @ A(0, 0, 1), OR3, r=0.6 * k, w=0.6) for i in range(3)]

def caputxa(g, col='#4a4460', cols=('#544d6c', '#2d293e'), ulls='#ffc24a', dolent=True, c=(0, 0, 0)):
    """Un encaputxat de mig cos: només se li veuen els ulls."""
    c = A(*c); cos = U(ovoide(c + A(0, 2.6, -0.8), (8.2, 8.6, 7.0)), con(c + A(0, 8.6, -1.4), c + A(1.4, 12.4, -4.4), 3.4, 0.5), k=2.0); cos = U(cos, torn([(0, -11.4), (10.4, -11.4), (9.8, -8.6), (7.4, -4.0), (0, -2.0)], c + A(0, 0, -0.6), ang=lambda a, r, y: 1 + 0.05 * np.cos(7 * a)), k=1.8); cos = treu(cos, ovoide(c + A(0, 1.6, 6.6), (5.5, 6.3, 5.2)), k=0.5)
    g.posa('c', cos, col, w=1.55, res=0.17, pell=taques(*cols, 2.6, 0.28, 4), rev='#17131f'); g.posa('n', ovoide(c + A(0, 1.6, 1.6), (5.3, 6.0, 2.4)), '#0d0b12', w=0, pla=1, res=0.17)
    for q in (-1, 1): P = np.array([(-1.7, 0.7), (0.4, 0.4), (1.7, -0.7), (-0.6, -0.8)]) if dolent else np.array([(-1.5, -0.1), (-0.4, 0.95), (1.1, 0.7), (1.5, -0.3), (0.2, -0.8)]); g.posa('u%d' % q, placa(P * (q, 1), 0.3, c + A(2.3 * q, 1.8, 4.6), r=0.1), ulls, w=0, emet=1, res=0.07); g.glow(c + A(2.3 * q, 1.8, 5), 2.8, ulls, 0.5)
    for L in ([(-6.8, 6.4), (-5.8, 9.4), (-3.6, 11.0)], [(5.2, -7.0), (6.8, -10.0)], [(-3.6, -7.0), (-5.0, -10.6)]): clivellar(g, cos, [(x + c[0], y + c[1]) for x, y in L], 0.5)
    return cos

def fes(v):
    g = fig()
    if v == 'ale':
        flama3(g, 'fa', (0, -11.4, -3.0), 22.0, ('#d8321e', '#ff7a2a', '#ffc65a'), k=1.12, inc=0.05); s = cor(0.62, (0, -4.0, 2.4)); g.posa('c', s, '#5a1420', w=1.35, res=0.12, brill=0.8, pell=taques('#6d1a28', '#33101a', 1.8, 0.2, 4)); clivellar(g, s, [(-3.0, -1.6), (-1.0, -3.4), (-1.6, -5.6), (0.2, -7.6)], 0.5)
        for i, L in enumerate(([(2.6, 0.2), (1.2, -2.0), (2.4, -4.2), (0.8, -6.4)], [(1.2, -2.0), (-0.6, -1.4)], [(2.4, -4.2), (4.0, -3.6)])): g.posa('l%d' % i, tubm(np.array([cara(s, x, y)[0] for x, y in corba(np.array(L), pas=5)]), 0.36, 7), '#ffc65a', w=0, emet=1, ombra=0)
        g.glow((0, -3, 4), 12, '#ff5a2a', 0.45); g.fanal((0, 3, 3), '#ff7a2a', 0.7, 8)
    elif v == 'estrella':
        T = rot((0, 0, 1), 7); g.posa('a', placa(estel(5, 12.2, 5.4), 3.2, (0, -0.4, 0), T, r=0.15, bisell=0.8), OR, w=1.6, res=0.14, brill=0.8, pell=metall('#eab04a', '#a8722a', 5)); g.glow((0, 0, 4), 11, '#ffd27a', 0.32); xispes(g, [(-10.4, 8.4, -1.6, 1.8, 0.6), (10.8, 6.8, 2.0, 1.4, 0.6), (9.0, -9.0, 1.6, -1.6, 0.5)], '#fff0b8')
    elif v == 'segon': ala(g, 'a', (-7.4, -7.6, 0), 1.0); g.glow((2, 2, 4), 9, '#a8f0ff', 0.2)
    elif v == 'cascavell':
        g = fig(cap=8); s = esfera((0, -1.8, 0), 8.8); sl = U(caixa((0, -7.4, 0), (0.62, 5.6, 12), 0.3), esfera((0, -3.0, 8.0), 1.5), k=0.3); g.posa('b', treu(s, sl), OR, w=1.55, res=0.15, brill=0.9, pell=metall(OR, OR2, 4), rev='#2c1c10'); g.posa('d', esfera((0, -2.2, 0), 6.6), '#1d120c', w=0, pla=1, res=0.3); g.posa('ce', aro((0, -0.6, 0), 8.3, 9.5, 1.0), OR3, w=1.2, res=0.14, brill=0.7)
        g.posa('n', torn([(0, 6.2), (2.8, 6.2), (2.4, 8.0), (0, 8.4)]), OR, w=1.2, res=0.13, brill=0.6); g.posa('a', anella((0, 9.6, 0), 1.9, 0.7, (0.2, 0, 1)), OR, w=1.1, brill=0.6)
        for q in (-1, 1): g.posa('l%d' % q, placa(corba([(0, 0.8), (3.8, 3.4), (7.4, 2.6), (7.0, -1.2), (3.6, -1.6)], True, 7) * (q, 1), 0.9, (0, 7.2, 3.0), rot((0, 0, 1), -6 * q), r=0.3), VE, w=1.25, res=0.13, pell=taques(VE, VE2, 2.0, 0.3, 4)); g.posa('t%d' % q, placa(np.array([(0, 0.6), (3.0, -5.4), (4.8, -4.4), (5.6, -6.2), (1.8, 0.2)]) * (q, 1), 0.5, (0, 7.0, 4.2), r=0.1), VE2, w=1.0, res=0.12)
        g.posa('nu', ovoide((0, 7.4, 4.4), (1.7, 1.6, 1.1)), VE, w=1.1, res=0.11)
    elif v == 'cometa':
        B = g.R.T; T = rot((0, 0, 1), 0); P = [(3.4, -9.2), (8.8, -3.8), (5.4, 1.4), (3.4, 3.4), (4.4, 6.6), (-1.0, 5.6), (-2.6, 12.2), (-5.0, 6.8), (-10.4, 11.4), (-7.0, 4.6), (-12.4, 3.4), (-6.0, 1.2), (-6.2, -4.2), (-3.4, -2.8), (-1.0, -5.4)]
        for i, (c, k, o) in enumerate((('#2f7fd0', 1.0, (0, 0)), (CY, 0.76, (0.9, -1.0)), ('#e8ffff', 0.48, (2.0, -2.6)))): g.posa('f%d' % i, placa(np.array(P) * k, 0.3, B @ A(o[0], o[1], -2 + 0.4 * i), B, r=0.05), c, w=1.1 if i == 0 else 0, emet=1, res=0.12, ombra=0)
        g.posa('b', cares(rugos(esfera((3.6, -4.6, 2.0), 5.6), 0.14, 1.4, 4), 2.6, 0.5, 5), '#8fa6b8', w=1.55, res=0.15, pell=taques('#a9bfcf', '#4f6478', 2.0, 0.24, 4)); g.glow((1, -2, 5), 12, CY, 0.4); g.fanal((-3, 3, 5), CY, 1.0, 9); [g.posa('q%d' % i, ovoide(cara(esfera((3.6, -4.6, 2.0), 5.6), x, y)[0], (r_, r_, 0.4), base((0, 1, 0), cara(esfera((3.6, -4.6, 2.0), 5.6), x, y)[1])), '#3d5064', w=0.8, res=0.09) for i, (x, y, r_) in enumerate(((5.0, -3.4, 1.4), (2.4, -7.0, 1.1)))]
    elif v == 'pic':
        d = A(0.66, 0.75, 0); d /= np.linalg.norm(d); X = A(d[1], -d[0], 0); o = A(4.4, 5.0, 1.0); g.posa('m', con(o + d * 1.8, o - d * 18.6, 1.25, 1.4), FU, w=1.4, res=0.14, pell=fusta(4, eix=(1.2, 1.2, 0.8))); C = corba([o - X * 10.6 - d * 4.2, o - X * 5.4 - d * 0.6, o + d * 0.4, o + X * 5.4 - d * 0.6, o + X * 10.6 - d * 4.2], pas=9); t = np.linspace(-1, 1, len(C)); g.posa('p', tubm(C, 0.22 + 1.75 * np.sqrt(np.maximum(1 - np.abs(t) ** 1.5, 0)), 11), AC, w=1.5, brill=0.6, pell=metall(AC, AC2)); g.posa('c', caixa(o + d * 0.2, (2.6, 2.4, 2.2), 0.5, base(d, (0, 0, 1))), AC2, w=1.3, res=0.13, brill=0.4)
        for i, (x, y, r_) in enumerate(((7.4, -7.6, 3.0), (2.8, -9.6, 2.1), (10.4, -3.2, 1.7))): g.posa('n%d' % i, cares(ovoide((x, y, 3), (r_ * 1.15, r_, r_)), 1.4, 0.7, i + 4), OR3, w=1.2, res=0.11, brill=0.7, pell=metall('#f0c04c', '#b0782c', i))
    elif v == 'segell':
        for q in (-1, 1): g.posa('r%d' % q, placa(np.array([(0.2, -2.0), (4.8, -3.0), (7.6, -11.4), (4.8, -10.0), (2.6, -12.4), (0.0, -4.0)]) * (q, 1), 0.7, (0, 0, -1.6), r=0.1), '#8f6f3c' if q < 0 else '#a8854a', w=1.25, res=0.13, pell=taques('#b8924f', '#7a5c30', 2.0, 0.28, 4))
        R = rot((0, 0, 1), 10) @ rot((1, 0, 0), 84); s = torn([(0, -1.4), (8.4, -1.4), (9.4, -0.4), (9.2, 0.9), (8.0, 1.5), (6.9, 1.2), (6.6, 0.5), (0, 0.5)], (0, 2.0, 0), R, ang=lambda a, r, y: 1 + 0.055 * np.sin(5 * a + 1) + 0.035 * np.sin(9 * a)); g.posa('s', s, VE, w=1.55, res=0.14, brill=0.9, pell=taques(VE, VE2, 2.8, 0.34, 4))
        F = np.array([(-1.6, -5.4), (-3.6, -2.6), (-3.0, 0.6), (-1.2, 2.0), (-0.6, 5.6), (2.0, 2.6), (3.6, -0.6), (3.2, -3.6), (1.4, -5.4)]) * 0.8; g.posa('f', placa(F, 0.7, (0, 2.0, 1.2), rot((1, 0, 0), -6), r=0.3, suau=True), '#d8505a', w=1.0, brill=0.8, res=0.11)
    elif v == 'trevol':
        for i, a in enumerate((45, 135, 225, 315)): e = A(np.cos(np.radians(a)), np.sin(np.radians(a)), 0); T = rot((0, 0, 1), a - 90) @ rot((1, 0, 0), 14); s = cor(0.60, e * 6.3 + A(0, 1.4, 0), T); g.posa('f%d' % i, s, '#4f7f3c', w=1.4, res=0.12, brill=0.45, pell=taques('#5d9444', '#2c5030', 2.0, 0.24, 4 + i)); g.raya([cara(s, *(A(0, 1.4, 0) + e * t)[:2])[0] for t in np.linspace(1.6, 8.4, 9)], 0.5, marge=0.9)
        g.posa('t', tubm(corba([(0, 0.6, -1.0), (1.4, -4.6, -1.4), (4.4, -8.4, -1.0), (5.0, -11.6, 0)], pas=8), np.linspace(1.0, 0.75, 25), 9), '#3f6a35', w=1.15); g.posa('g', U(esfera((-4.6, -8.6, 3.0), 1.5), con((-4.6, -8.2, 3.0), (-4.8, -5.0, 2.6), 0.9, 0.2), k=0.4), '#15131a', w=0.9, res=0.1, brill=1.0)
    elif v == 'baldufa':
        T = rot((0, 0, 1), -13) @ rot((1, 0, 0), 6); p = [(0, -11.4), (0.7, -10.6), (1.4, -8.4), (3.8, -5.6), (7.6, -1.4), (8.7, 1.6), (7.9, 3.9), (3.6, 5.4), (1.7, 6.2), (1.4, 9.6), (1.9, 10.8), (0, 11.4)]
        pell = lambda V, N: (lambda y: np.where(((y > -4.2) & (y < -1.4))[:, None], hexa('#e6d8b4'), np.where((y < -8.0)[:, None], hexa(AC), np.where(((y > 1.4) & (y < 2.6))[:, None], hexa(OR), np.where((y > 5.8)[:, None], taques(FU, FU2, 1.4, 0.3, 3)(V, N), taques('#b8433a', '#772630', 2.4, 0.28, 4)(V, N))))))((V @ T)[:, 1])
        g.posa('b', torn(p, (0, 0.4, 0), T), '#b8433a', w=1.55, res=0.14, brill=0.6, pell=pell); g.posa('c', tubm(np.array([(0, 0.4, 0) + T @ A(np.sin(t) * (2.0 + 0.12 * t), 6.4 - 0.05 * t, np.cos(t) * (2.0 + 0.12 * t)) for t in np.linspace(0, 5 * np.pi, 80)]), 0.42, 7), '#e0cfa4', w=0.7)
        for i, (r, a0, a1) in enumerate(((10.6, 205, 240), (10.6, 300, 335), (12.2, 14, 40), (12.2, 150, 172))): ona(g, 'o%d' % i, g.R.T @ A(0, 0.4, 0), r, '#cfe8ee', a0, a1, 0.5, 0.9)
    elif v == 'ganivet':
        cutxilla(g, 'g', (-2.6, -2.8, 0), (0.72, 0.69, 0))
        for i, (x, y, r_) in enumerate(((-9.4, 6.4, 1.3), (-10.4, 2.6, 0.9))): g.posa('g%d' % i, U(esfera((x, y, 2), r_), con((x, y, 2), (x + 0.4, y + r_ * 2.2, 2), r_ * 0.7, 0.1), k=0.4), '#b3202e', w=0.9, res=0.09, brill=0.9)
    elif v == 'ratxa':
        B = g.R.T
        for i, (x, k, c) in enumerate(((-7.2, 0.70, '#f2e3bd'), (-0.6, 0.90, '#ffb43c'), (7.0, 1.10, '#ff4a2a'))): a = np.linspace(-1.05, 1.05, 24); w = 5.0 * np.cos(a * 1.42) ** 0.8; P = [(6.4 * (np.cos(t) - 0.6), 10.4 * np.sin(t) * 1.06) for t in a] + [(6.4 * (np.cos(t) - 0.6) - u, 10.4 * np.sin(t) * 1.0) for t, u in zip(a[::-1], w[::-1])]; g.posa('t%d' % i, placa(np.array(P) * k, 1.2, B @ A(x, 0, i * 1.2), B @ rot((0, 0, 1), -20), r=0.05, bisell=0.7), c, w=1.45, res=0.11, emet=0.28 if i == 0 else 0.4, brill=0.3)
        g.glow(B @ A(8, 0, 6), 9, '#ff5a2a', 0.35)
    elif v == 'emboscada': caputxa(g); espasa_(g, 'd', (5.8, -5.4, 8.4), (0.30, 0.95, 0.1), L=11.0, amp=1.4, k=0.82, puny_=CU2)
    elif v == 'vidre':   # una daga de vidre: talla molt i es trenca de res
        q = espasa_(g, 'e', (-3.6, -4.6, 0), (0.60, 0.80, 0), L=17.0, amp=2.7, k=1.02, fulla='#cdb0ff', fulla2='#9b76e6', guarda='#5c566a', puny_='#3a2f4a'); L = lambda P, w: g.raya([q(x, y, 0.72) for x, y in P], w, marge=1.0)
        L([(-1.8, 3.4), (0.4, 5.0), (-0.6, 7.4), (1.2, 9.4), (0.0, 12.0)], 0.75); L([(0.4, 5.0), (2.4, 4.2)], 0.5); L([(-0.6, 7.4), (-2.4, 8.8)], 0.5); L([(1.2, 9.4), (2.4, 10.6)], 0.5)
        for i, (x, y, r_) in enumerate(((9.8, 3.0, 1.5), (1.4, 9.4, 1.5), (10.4, -2.4, 1.0))): g.posa('t%d' % i, gemma((x, y, 2), (0.6, 0.8 * (-1) ** i, 0.1), r_ * 2.6, r_ * 0.8, 4, i, punta=0.5), '#d9c2ff', w=1.0, emet=0.2, brill=0.6)
        g.glow((2, 3, 6), 11, '#a65cff', 0.42)
    elif v == 'rabia':
        s = U(ovoide((0, 1.0, 0), (8.4, 7.4, 5.4)), ovoide((0, -5.0, 1.0), (6.0, 5.0, 4.8)), k=2.4); s = U(s, *[con((1.0 * q, 3.0, 5.2), (6.6 * q, 5.8, 3.6), 1.5, 1.2) for q in (-1, 1)], ovoide((0, -0.6, 5.6), (1.9, 1.6, 1.6)), *[ovoide((4.6 * q, -1.6, 4.2), (2.4, 1.8, 1.4)) for q in (-1, 1)], k=1.0); s = treu(s, *[ovoide((3.4 * q, 1.4, 6.0), (2.0, 1.2, 2.2), rot((0, 0, 1), 20 * q)) for q in (-1, 1)], ovoide((0, -6.0, 6.4), (4.0, 1.7, 2.4)), k=0.25)
        g.posa('m', s, '#b52f33', w=1.55, res=0.14, brill=0.6, pell=taques('#c43a3a', '#6f1a26', 2.8, 0.26, 4), rev='#1c0a0e'); g.posa('din', ovoide((0, -1.4, 1.6), (6.4, 6.4, 2.4)), '#1a0a0e', w=0, pla=1, res=0.16)
        for q in (-1, 1): C = corba([(5.6 * q, 5.8, 0), (9.2 * q, 7.6, 0.4), (10.2 * q, 10.4, 1.2), (8.4 * q, 12.4, 2.0)], pas=8); W = np.linspace(1.9, 0.2, len(C)); g.posa('h%d' % q, tubm(C, W, 11), BO, w=1.3, pell=taques(BO, '#9a7f62', 1.2, 0.26, 3)); g.posa('u%d' % q, ovoide((3.3 * q, 1.5, 4.0), (0.95, 0.75, 0.5)), '#ffd24a', w=0, emet=1, res=0.08); g.posa('cl%d' % q, con((2.7 * q, -7.4, 5.2), (3.5 * q, -3.6, 6.4), 0.95, 0.12), BO, w=0.95, res=0.1)
        for i in range(4): g.posa('d%d' % i, caixa(((i - 1.5) * 1.25, -5.2, 5.0), (0.55, 0.75, 0.4), 0.15), BO, w=0.7, res=0.09)
        g.glow((0, 1.4, 6), 7, '#ffb02e', 0.22)
    elif v == 'avar':
        R = rot((0, 1, 0), 14) @ rot((1, 0, 0), 84); I.disc(g, 'd', (0, 0, 0), R, 11.0, 1.8); crani(g, 'k', R @ A(0, 0.2, 0) + A(0, 0.6, 0), rot((0, 1, 0), 14), 1.14, '#e8b850', w=1.15, ull='#c79bff', ang=12, pell=metall('#ecc058', '#a8762c', 4), fons='#3a2212'); g.glow((0, 0, 6), 12, '#9a5cff', 0.36)
    elif v == 'plom':
        s = cor(); g.posa('c', s, '#7d8494', w=1.6, res=0.15, brill=0.45, pell=taques('#8b93a4', '#4a4f5e', 3.0, 0.26, 4)); clivellar(g, s, [(0, 5.0), (0.2, 0.0), (0, -5.0), (0, -9.0)], 0.7); clivellar(g, s, [(-9.6, 0.4), (-5.0, -0.6), (0, -0.4), (5.0, -0.8), (9.4, 0.4)], 0.7)
        for i, (x, y) in enumerate(((-7.4, 5.6), (-2.6, 5.4), (2.6, 5.4), (7.4, 5.6), (-6.4, -2.8), (6.4, -2.8), (-1.8, -3.0), (1.9, -3.0))): p, n = cara(s, x, y); reblo(g, 'r%d' % i, p, n, '#c3cad6', r=0.95, w=0.8)
    elif v == 'rellotge':
        c = A(-0.8, -2.0, 0); R = rot((0, 1, 0), 12) @ rot((1, 0, 0), 84); X = R @ rot((1, 0, 0), -90); g.posa('d', torn([(0, -2.0), (8.2, -2.0), (9.3, -0.8), (9.3, 0.9), (8.6, 1.8), (7.6, 1.8), (7.3, 1.0), (0, 1.0)], c, R), OR, w=1.55, res=0.14, brill=0.8, pell=lambda V, N: np.where(((np.hypot(*((V - c) @ R)[:, [0, 2]].T) < 7.25) & (((V - c) @ R)[:, 1] > 0.4))[:, None], taques('#efe6cf', '#c4b594', 2.6, 0.34, 4)(V, N), metall(OR, OR2)(V, N)))
        q = lambda x, y, z=1.3: c + X @ A(x, y, z); [g.raya([q(np.sin(t) * 5.6, np.cos(t) * 5.6, 1.05), q(np.sin(t) * 6.7, np.cos(t) * 6.7, 1.05)], 0.6 if i % 3 else 0.95, marge=0.6) for i, t in enumerate(np.linspace(0, 2 * np.pi, 13)[:-1])]; g.posa('m1', con(q(0, -0.8), q(0.4, 5.0), 0.5, 0.28), NEG, w=0.3, res=0.08); g.posa('m2', con(q(0.6, 0.4), q(-3.4, -1.8), 0.6, 0.32), NEG, w=0.3, res=0.08); g.posa('m0', esfera(q(0, 0, 1.4), 0.85), OR3, w=0.6, res=0.08, brill=0.6)
        clivell = [(3.0, 6.6), (2.0, 3.8), (4.2, 1.8), (6.8, 1.2)]; g.raya([q(x, y, 1.05) for x, y in clivell], 0.45, marge=0.6); g.raya([q(4.2, 1.8, 1.05), q(4.6, -1.0, 1.05)], 0.4, marge=0.6); g.posa('co', torn([(0, 9.0), (1.9, 9.0), (1.9, 11.2), (0, 11.2)], c, None), OR, w=1.15, res=0.12, brill=0.7); g.posa('a', anella(c + A(0, 12.6, 0), 2.0, 0.6, (0.2, 0, 1)), OR, w=1.0, brill=0.6)
        T = rot((0, 0, 1), -24); g.posa('e', treu(placa([(-2.6, 2.4), (0, 4.4), (2.6, 2.4), (2.6, -4.0), (-2.6, -4.0)], 0.45, (9.0, 1.4, 5.0), T, r=0.15), con(A(9.0, 1.4, 3) + T @ A(0, 2.4, 0), A(9.0, 1.4, 7) + T @ A(0, 2.4, 0), 0.55, 0.55)), '#e3d4ac', w=1.2, res=0.11); g.posa('f', tubm(corba([c + A(0.6, 11.6, 1.0), (6.6, 9.4, 3.6), A(9.0, 1.4, 5.4) + T @ A(0, 2.4, 0)], pas=8), 0.28, 6), '#a5302f', w=0.6)
        [g.raya([A(9.0, 1.4, 5.5) + T @ A(-1.5, y, 0), A(9.0, 1.4, 5.5) + T @ A(1.5, y, 0)], 0.5, marge=0.6) for y in (-0.4, -2.2)]
    elif v == 'corona': g = fig(cap=17); corona_(g, (0, -2.4, 0), 1.06, col='#e8b44c', col2='#a5742c', gemmes=(CY, '#e2404a', '#8be070'), punxes=5, vellut='#8a2440'); g.glow((0, 0, 8), 11, '#ffd27a', 0.22)
    elif v == 'eco':
        s = esfera((-6.4, 0, 0), 5.0); g.posa('b', s, '#5fd6ee', w=1.5, res=0.14, brill=1.0, emet=0.2, pell=taques('#8ceaf8', '#2f93b8', 2.8, 0.3, 4)); [ona(g, 'o%d' % i, g.R.T @ A(-6.4, 0, 2), r, c, -48, 48, w) for i, (r, c, w) in enumerate(((8.4, '#b8f6ff', 1.15), (12.6, CY, 1.0), (16.6, '#3aa4c4', 0.8)))]; g.glow((-6, 0, 4), 10, CY, 0.4)
    elif v == 'tempesta':
        C = [((-5.6, 4.0, 0), 4.6), ((-0.6, 7.0, -0.6), 5.4), ((5.4, 5.0, 0), 4.8), ((0.6, 3.0, 2.0), 5.0), ((-8.6, 2.6, 0.4), 3.0), ((8.8, 3.0, 0.4), 3.0)]; s = comu(U(*[esfera(c, r) for c, r in C], k=1.0), pla((0, 0.2, 0), (0, -1, 0)), 1.0); g.posa('n', s, '#5d5870', w=1.55, res=0.16, pell=lambda V, N: hexa('#7b7590') + (hexa('#37334a') - hexa('#7b7590')) * st(7.0, 0.5, V[:, 1] + 1.2 * soroll3(V * 0.5, 3))[:, None])
        P = [(2.4, 2.0), (-3.6, -5.0), (-0.4, -5.0), (-2.6, -12.2), (4.8, -3.4), (1.4, -3.4), (5.0, 2.0)]; g.posa('l', placa(P, 1.4, (0.6, 0, 4.4), r=0.08, bisell=0.8), '#ffe27a', w=1.45, res=0.11, brill=0.4, emet=0.35); g.glow((0.6, -5, 6), 8, '#ffe07a', 0.45); [g.posa('g%d' % i, con((x, y, 2), (x - 0.9, y - 2.8, 2), 0.42, 0.62), '#7fc4e8', w=0.75, res=0.09, emet=0.2) for i, (x, y) in enumerate(((-7.4, -2.4), (8.6, -2.0), (-5.0, -7.4), (7.0, -7.6)))]
    elif v == 'cega':
        s = U(ovoide((0, -3.4, 0), (9.6, 7.8, 7.8)), con((0, 1.4, 0), (0, 5.4, 0), 5.0, 2.8), k=2.6); s = comu(s, pla((0, -10.8, 0), (0, -1, 0)), 0.4); g.posa('b', s, '#4b4560', w=1.55, res=0.16, pell=taques('#585170', '#2f2a40', 2.6, 0.28, 4)); a = np.linspace(0, 2 * np.pi, 61)
        G = np.stack([np.stack([A(np.sin(t) * R, y, np.cos(t) * R) for y, R in ((5.0, 2.9), (6.6, 3.5 + 0.5 * np.cos(7 * t)), (8.6, 4.8 + 1.0 * np.cos(7 * t)), (10.2 + 0.7 * np.cos(7 * t), 5.8 + 1.3 * np.cos(7 * t)))]) for t in a[::-1]]); g.posa('v', graella(G), '#4b4560', w=1.4, rev='#17131f'); corda(g, 'c', np.array([(3.7 * np.sin(t), 5.2, 3.7 * np.cos(t)) for t in np.linspace(0, 2 * np.pi, 40)]), 0.8, OR, w=0.9)
        Q = [cara(s, x, y)[0] + A(0, 0, 0.2) for x, y in corba(np.array([(-2.8, -0.2), (-1.6, 2.0), (1.4, 2.0), (2.8, -0.4), (1.4, -2.6), (0.1, -4.2), (0.1, -5.6)]), pas=6)]; g.posa('q', tubm(np.array(Q), 0.95, 9), OR3, w=1.1, brill=0.6); p, n = cara(s, 0.1, -8.2); g.posa('p', ovoide(p, (1.15, 1.15, 0.8), base((0, 1, 0), n)), OR3, w=1.0, res=0.1, brill=0.6)
    return g

NOMS = {'ic_ale': 'ale', 'ic_estrella': 'estrella', 'ic_segon': 'segon', 'ic_cascavell': 'cascavell', 'ic_cometa': 'cometa', 'ic_pic': 'pic', 'ic_segell': 'segell', 'ic_trevol': 'trevol', 'ic_baldufa': 'baldufa', 'ic_ganivet': 'ganivet', 'ic_ratxa': 'ratxa',
        'ic_emboscada': 'emboscada', 'ic_vidre': 'vidre', 'ic_rabia': 'rabia', 'ic_avar': 'avar', 'ic_plom': 'plom', 'ic_rellotge': 'rellotge', 'ic_corona': 'corona', 'ic_eco': 'eco', 'ic_tempesta': 'tempesta', 'ic_cega': 'cega'}
