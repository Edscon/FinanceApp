# Icones (6): la gent del camí. La tassa de les trobades, les armes que l'Eriçó deixa treure i els tractes de la Dispesera.
from peces import *
from fig_icones import *
import fig_icones as I
from fig_icones2 import clivellar, xispes, ona

def fum(g, c, L, col='#e6ddd4', w=0.95):
    """Fils de vapor, gruixuts i de cara: a la mida d'una ungla també s'han de veure."""
    B = g.R.T
    for i, (x, h, f) in enumerate(L):
        t = np.linspace(0, 1, 22); P = np.array([A(*c) + B @ A(x + (0.5 + 0.7 * s) * np.sin(s * 5.4 + f), h * s, 4.0) for s in t]); g.posa('fum%d' % i, tubm(P, w * np.sin(np.linspace(0.35, np.pi - 0.12, 22)) ** 0.7, 9), col, w=0.9, emet=0.35, res=0.1)

def fes(v):
    g = fig()
    if v == 'trobada':   # una tassa de te que fuma, amb la nansa cap a tu: algú t'espera assegut
        g = fig(cap=24, gir=-22); f = lambda y: np.interp(y, [-8.4, -7.2, -4.0, 0.0, 2.4], [4.4, 6.0, 8.0, 9.0, 9.2])
        P = [(0, -8.6), (4.4, -8.6), (4.6, -7.8), (6.2, -7.2), (8.1, -4.0), (9.0, 0.0), (9.3, 2.6), (8.3, 2.7), (7.9, 0.4), (6.8, -4.0), (0, -5.6)]
        s = torn(P); g.posa('t', s, '#3f8f8c', w=1.6, res=0.15, brill=0.7, rev='#d9cdb8', pell=lambda V, N: np.where((np.abs(V[:, 1] - 0.2 - 0.5 * np.sin(6 * np.arctan2(V[:, 0], V[:, 2]))) < 0.75)[:, None], hexa('#efe3c6'), taques('#4a9c98', '#28666a', 2.4, 0.3, 4)(V, N)))
        g.posa('te', torn([(0, 0.6), (8.0, 0.6), (8.0, 1.2), (0, 1.2)]), '#c9702c', w=0.8, res=0.14, brill=0.9, pell=taques('#d8823a', '#9a4c1c', 2.6, 0.3, 2)); a = np.linspace(-1.35, 1.35, 20)
        g.posa('n', tubm(np.array([A(8.2 + 4.6 * np.cos(t), -1.6 + 4.2 * np.sin(t), 0.0) for t in a]), 1.15, 10), '#3f8f8c', w=1.4, brill=0.6, pell=taques('#4a9c98', '#28666a', 2.0, 0.3, 5)); g.posa('p', torn([(0, -10.4), (9.6, -10.0), (10.6, -9.0), (9.8, -8.8), (0, -9.4)]), '#c9a36a', w=1.4, res=0.15, brill=0.5, pell=taques('#d8b47c', '#94703e', 2.6, 0.28, 6))
        fum(g, (0, 3.0, 0), ((-3.0, 7.6, 0.3), (1.4, 9.4, 1.6), (5.2, 6.2, 0.9)), w=1.05); g.glow((0, 4, 5), 9, '#ffc47a', 0.28)
    elif v == 'espasa':  # la de cavaller: ampla, oscada, amb la creu torta
        q = espasa_(g, 'e', (-4.6, -5.2, 0), (0.66, 0.75, 0), L=17.6, amp=2.7, k=1.12, fulla='#dfe5ea', fulla2='#8d97a6', guarda='#c08a3e', puny_='#7a2c2c')
        g.posa('ll', placa([(-0.42, 1.0), (0.42, 1.0), (0.28, 13.6), (0, 14.6), (-0.28, 13.6)], 0.16, q(0, 0, 0.86), base((0.66, 0.75, 0), (0, 0, 1)), r=0.03), '#7d8796', w=0.6, res=0.09); [g.raya([q(2.75, y, 0.3), q(1.7, y + 0.35, 0.9)], 0.5, marge=1.2) for y in (5.4, 8.8)]
        for i, (x, y) in enumerate(((-7.6, 5.8), (7.6, -5.8))): g.posa('x%d' % i, placa(estel(4, 2.6, 0.8), 0.5, g.R.T @ A(x, y, 5), g.R.T, r=0.03, bisell=0.7), '#fff3cf', w=0.9, res=0.09, emet=0.6)
    elif v == 'fletxa':  # travessa: entra per una banda i surt per l'altra
        B = g.R.T; d = A(0.80, 0.60, 0.0); o = B @ A(-9.4, -7.4, 0); e = B @ d; T = base(e, B @ A(0, 0, 1)); q = lambda x, y, z=0: o + T @ A(x, y, z)
        g.posa('as', con(q(0, 0.6), q(0, 18.6), 0.92, 0.86), '#9a6c42', w=1.4, res=0.12, pell=fusta(3)); g.posa('pu', placa([(-3.1, 16.6), (0, 24.4), (3.1, 16.6), (0, 18.6)], 1.3, q(0, 0, 0), T, r=0.05, bisell=0.7), AC3, w=1.5, res=0.11, brill=0.6, pell=metall('#e4eaf0', '#8b95a4', 5))
        for s in (-1, 1): g.posa('pl%d' % s, placa([(0.7 * s, 0.4), (3.8 * s, -2.4), (4.0 * s, 1.8), (0.7 * s, 5.4)], 0.5, q(0, 0, 0.1), T, r=0.05), '#b8343a', w=1.3, res=0.11, pell=taques('#c8424a', '#7c1f2b', 1.8, 0.3, 4)); [g.raya([q(0.9 * s, 0.4 + 1.5 * i, 0.5), q(3.7 * s, -1.2 + 1.3 * i, 0.5)], 0.45, marge=0.9) for i in (0, 1, 2)]
        g.posa('ll', torn([(0.8, -0.5), (1.35, -0.5), (1.35, 0.5), (0.8, 0.5)], q(0, 15.4), T), OR, w=0.9, res=0.1, brill=0.5)
        for i, (x0, y0, l) in enumerate(((-2.6, 11.6, 5.0), (4.6, 9.4, 4.2))): g.posa('v%d' % i, con(q(x0 * 1.7, y0 - 5.4), q(x0 * 1.7, y0 - 5.4 + l), 0.16, 0.5), '#f4ead4', w=0.7, emet=0.6, res=0.08)
    elif v == 'daga':    # curta i torta, d'algú que venia pel darrere
        B = base((0.62, 0.78, 0), (0, 0, 1)); o = A(-3.4, -3.6, 0); q = lambda x, y, z=0: o + B @ A(x, y, z); P = [(-2.7, 0.0), (-3.0, 5.0), (-1.4, 10.4), (2.6, 15.6), (2.2, 9.6), (2.9, 5.0), (2.7, 0.0)]
        verd = lambda V, N: (lambda Q: np.where(((Q[:, 1] > 8.4 + 0.9 * np.sin(Q[:, 0] * 2.2)))[:, None], taques('#8fd25a', '#4f8f38', 1.6, 0.3, 3)(V, N), metall('#d5dce4', '#828c9c', 5)(V, N)))((V - o) @ B)
        g.posa('f', placa(P, 1.05, o, B, r=0.05, bisell=0.65, suau=False), AC3, w=1.5, res=0.12, brill=0.6, pell=verd); g.posa('gu', tubm(corba([q(-5.6, 1.6), q(-3.6, -0.5), q(0, -0.9), q(3.6, -0.5), q(5.6, -2.6)], pas=8), 1.1, 10), '#6d5b78', w=1.3, brill=0.5, pell=metall('#8a7596', '#4a3c55', 4))
        g.posa('m', con(q(0, -1.2), q(0, -8.4), 1.45, 1.25), '#3b2f3c', w=1.3, res=0.12); [g.raya([q(np.sin(a) * 1.5, -2.6 - 1.7 * i + 0.4 * np.sin(a), np.cos(a) * 1.5) for a in np.linspace(-1.3, 1.3, 9)], 0.5, marge=0.7) for i in range(3)]; g.posa('po', gemma(q(0, -8.2), q(0, -9.2) - q(0, -8.2), 3.4, 1.9, 6, 2, punta=0.6), '#6fd06a', w=1.2, brill=0.9, emet=0.25)
        for i, (x, y, r) in enumerate(((7.6, 6.2, 1.0), (9.4, 2.4, 0.7))): c = g.R.T @ A(x, y, 3); g.posa('go%d' % i, U(esfera(c, r), con(c, c + g.R.T @ A(0, r * 2.4, 0), r * 0.8, 0.08), k=0.2), '#8fd25a', w=1.0, brill=0.8, res=0.09, emet=0.2)
    elif v == 'maca':    # la maça: un cap de ferro amb punxes que ha quedat clavat per la banda bona
        B = base((0.60, 0.80, 0), (0, 0, 1)); o = A(-6.6, -8.6, 0); q = lambda x, y, z=0: o + B @ A(x, y, z); g.posa('m', con(q(0, 0), q(0, 12.6), 1.25, 1.05), FU, w=1.4, res=0.12, pell=fusta(4)); c = q(0, 16.4)
        g.posa('c', cares(esfera(c, 5.0), 2.2, 0.18, 3), '#6d7080', w=1.55, res=0.14, brill=0.6, pell=metall('#828696', '#45475a', 4)); D = [(0, 1, 0.1), (0.95, 0.35, 0.25), (-0.95, 0.35, 0.25), (0.62, -0.72, 0.3), (-0.62, -0.72, 0.3), (0.05, 0.12, 1), (0.6, 0.75, -0.2), (-0.6, 0.75, -0.2)]
        for i, d in enumerate(D): d = B @ A(*d); d /= np.linalg.norm(d); g.posa('p%d' % i, con(c + d * 4.2, c + d * 8.6, 1.35, 0.12), '#c9ced8', w=1.15, res=0.1, brill=0.6, pell=metall('#dbe0e8', '#8c92a0', i))
        for y in (11.4, 0.6): g.posa('a%d' % int(y), torn([(0.9, -0.7), (1.9, -0.7), (1.9, 0.7), (0.9, 0.7)], q(0, y), B), OR, w=1.0, res=0.1, brill=0.5, pell=metall(OR, OR2)); 
        for i in range(3): g.raya([q(np.sin(a) * 1.4, 2.6 + 1.6 * i + 0.4 * np.sin(a), np.cos(a) * 1.4) for a in np.linspace(-1.3, 1.3, 9)], 0.5, marge=0.7)
        for i, (x, y, k) in enumerate(((-6.6, 8.4, 1.0), (9.2, -5.4, 0.8))): g.posa('x%d' % i, placa(np.array(estel(4, 2.8, 0.85)) * k, 0.5, g.R.T @ A(x, y, 5), g.R.T, r=0.03, bisell=0.7), '#ffe9b8', w=0.9, res=0.09, emet=0.6)
    elif v == 'palla':   # un grapat de palla lligat, i el forat de la bossa que t'hi buiden
        g = fig(cap=14); R = np.random.default_rng(6); n = 0
        for i in range(34):
            a = R.uniform(-1, 1); z = R.uniform(-3.4, 3.4); p = A(a * 3.4, -0.6, z); u = A(a * 9.0 + R.uniform(-0.8, 0.8), 8.6 + R.uniform(-2.4, 2.4) - 2.0 * a * a, z * 1.7); d = A(a * 8.0 + R.uniform(-0.8, 0.8), -9.6 + R.uniform(-1.0, 1.0), z * 1.7)
            col = ('#e9c25e', '#cf9f3e', '#f3d98a', '#b98832')[i % 4]; g.posa('t%d' % n, tub([d, p, u], [0.62, 0.66, 0.34], k=0.5), col, w=0.85, res=0.13); n += 1
        g.posa('c', torn([(3.0, -1.9), (4.6, -1.5), (4.8, 0.0), (4.6, 1.3), (3.0, 1.7)], (0, -0.6, 0), ang=lambda a, r, y: 1 + 0.10 * np.cos(2 * a)), '#8a4a34', w=1.4, res=0.14, pell=taques('#9c5840', '#5c2e22', 1.4, 0.25, 4, 0.12, (0.6, 3, 1))); g.raya([A(4.9 * np.sin(a), -0.7 + 0.2 * np.sin(4 * a), 4.6 * np.cos(a)) for a in np.linspace(-1.2, 1.2, 12)], 0.55, marge=0.9)
        g.posa('ll', tubm(corba([(1.6, -0.4, 4.6), (3.6, -2.6, 5.4), (3.0, -5.6, 5.8)], pas=7), 0.7, 8), '#8a4a34', w=1.0); g.posa('l2', tubm(corba([(1.2, -0.6, 4.7), (-0.6, -3.0, 5.6), (-0.2, -5.0, 5.8)], pas=7), 0.7, 8), '#8a4a34', w=1.0)
    elif v in ('llit', 'cambra'):
        g = fig(cap=24, gir=-20, U=34); foc = v == 'cambra'; W, D = 10.4, 6.2; mn, mn2 = ('#6a3fa0', '#40246c') if foc else ('#3f7fa8', '#24507a'); fr = '#f2c45c' if foc else '#e9dcc0'
        for x, h in ((-W, 7.4), (W, 3.6)):
            g.posa('cb%d' % x, U(caixa((x, h / 2 - 5.4, 0), (0.8, h / 2 + 4.4, D), 0.2), k=0.1), '#8a5a3a', w=1.45, res=0.15, pell=fusta(3 + int(x), eix=(0.5, 3.0, 1.2)))
            for z in (-D, D): g.posa('pm%d%d' % (x, z), U(con((x, -10.2, z), (x, h - 0.6, z), 1.15, 1.05), esfera((x, h + 0.6, z), 1.7), k=0.3), OR if foc else '#7a4c30', w=1.3, res=0.13, brill=0.5 if foc else 0, pell=metall(OR, OR2, 3) if foc else fusta(5))
        g.posa('ma', caixa((0, -4.0, 0), (W - 0.4, 2.0, D - 0.3), 0.9), '#e4d9c2', w=1.4, res=0.15, pell=taques('#ece3d0', '#b3a488', 2.4, 0.28, 4)); g.posa('co', U(ovoide((-6.7, -1.0, 0.2), (2.6, 1.15, 4.9)), *[con((-6.7 + 1.7 * a, -1.1, 0.2 + 4.2 * b), (-6.7 + 2.3 * a, -1.1, 0.2 + 5.1 * b), 0.85, 0.35) for a in (-1, 1) for b in (-1, 1)], k=1.2), '#fbf5e8', w=1.4, res=0.13, pell=taques('#fdf8ee', '#c4b9a4', 2.4, 0.28, 6))
        u = np.linspace(-3.6, W - 0.5, 44); G = np.zeros((26, 44, 3))
        for j, t in enumerate(np.linspace(0, 1, 26)): cau = np.clip((0.34 - t) / 0.34, 0, 1); z = D + 0.5 - 2 * (D + 0.5) * np.clip((t - 0.34) / 0.66, 0, 1) + 0.8 * cau; pl = 0.32 * np.sin(u * 1.5) * (0.3 + 1.0 * cau); G[j] = np.stack([u, -1.2 + 0.8 * np.exp(-((u - 2.6) / 4.0) ** 2) * (1 - cau) - 5.6 * cau + pl * (1 - cau), z + pl], 1)
        g.posa('mt', graella(G[::-1]), mn, w=1.5, rev=mn2, pell=lambda V, N: np.where((np.abs(((V[:, 0] + 40) % 4.4) - 2.2) < 0.42)[:, None], hexa(fr), taques(mn, mn2, 2.6, 0.24, 5)(V, N))); g.posa('ge', tubm(np.array([A(-3.8, -0.8 + 0.2 * np.sin(q), q) for q in np.linspace(-D - 0.3, D + 0.8, 14)]), 1.1, 9), fr, w=1.2)
        if foc:
            B = g.R.T; g.posa('hc', cor(0.52, B @ A(5.4, 7.4, 6), B), VE, w=1.4, res=0.12, brill=0.9, pell=taques(VE, '#8e2234', 3.0, 0.3, 4, 0.3)); g.posa('mes', U(con(B @ A(10.2, 4.0, 8), B @ A(10.2, 8.4, 8), 0.85, 0.85), con(B @ A(8.0, 6.2, 8), B @ A(12.4, 6.2, 8), 0.85, 0.85), k=0.1), OR3, w=1.2, res=0.1, emet=0.3); g.glow(B @ A(5.4, 7.4, 7), 6, '#ff6a6a', 0.35)
        else:
            B = g.R.T; c = B @ A(3.0, 8.4, 5); g.posa('llu', treu(con(c - B @ A(0, 0, 0.9), c + B @ A(0, 0, 0.9), 4.2, 4.2), con(c + B @ A(2.4, 1.5, -5), c + B @ A(2.4, 1.5, 5), 3.7, 3.7)), '#f7e2a0', w=1.3, res=0.11, emet=0.35, pell=taques('#fbeab4', '#d8b760', 2.0, 0.3, 4)); g.posa('est', placa(estel(4, 2.2, 0.75), 0.5, B @ A(9.6, 10.2, 5), B, r=0.03, bisell=0.7), '#fff3cf', w=0.9, res=0.09, emet=0.5); g.glow(c, 6, '#ffe9a8', 0.3)
    return g

NOMS = {'ic_trobada': 'trobada', 'ic_a_espasa': 'espasa', 'ic_a_fletxa': 'fletxa', 'ic_a_daga': 'daga', 'ic_a_maca': 'maca', 'ic_palla': 'palla', 'ic_llit': 'llit', 'ic_cambra': 'cambra'}
if __name__ == '__main__': fes('trobada').fes('ic_trobada')
