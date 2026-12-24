# El que hi ha penjat o encastat a la paret del fons de cada lloc. Es posa entre portes i llums, segons la llavor de la sala.
from sala import *
from fig_sales import PAL
from fig_portes import espelma, BLAU, CALID, FRED

FE, FE2, OR, FU, FU2 = '#5f636e', '#7d4f3a', '#b08a48', '#7a5c40', '#4f3928'
fe = lambda s_=3, m=2.0: dict(w=0.72, brill=0.35, res=0.16, pell=taques(FE, FE2, m, 0.26, s_, 0.13))
fusta = lambda s_=3, eix=(3.2, 0.5, 0.5), a=FU, b=FU2, w=0.75: dict(w=w, res=0.18, pell=taques(a, b, 1.6, 0.16, s_, 0.14, eix))
P_ = lambda pal, s_, U=34, alt=42, y0=31: Peca(PAL[pal], s_, U=U, alt=alt, y0=y0)
clau = lambda g, p, c='#a4a7b2', r=0.5: reblo(g, g.nom('r_'), p, (0, 0.1, 1), c, r, 0.34)

def ninxol():
    """Nínxol amb els ossos de qui va fer la cripta."""
    g = P_('cripta', 21); t = np.radians(np.linspace(-90, 90, 16)); g.posa('fo', placa(np.r_[[(-5.6, 4.4)], np.c_[np.sin(t) * 5.6, 12.4 + np.cos(t) * 5.6], [(5.6, 4.4)]][::-1], 0.2, (0, 0, 0.55), r=0.1), '#0d0b11', w=0.5, emet=0.6, res=0.3)
    for i in range(7): a0 = -90 + i * 180 / 7; a = np.radians(np.linspace(a0 + 1, a0 + 180 / 7 - 1, 6)); Q = np.r_[np.c_[np.sin(a) * 8.2, 12.4 + np.cos(a) * 8.2], np.c_[np.sin(a[::-1]) * 5.4, 12.4 + np.cos(a[::-1]) * 5.4]]; c = Q.mean(0); col = g.pedra(); g.paret(cares(rugos(placa((Q - c)[::-1], 1.2, (c[0], c[1], 1.2), r=0.4), 0.1, 1.4, i), 1.8, 0.2, i, bloc=True), col[0], w=0.72, res=0.2, pell=g.pellparet(*col, i))
    [g.bloc(A(6.8 * q, 8.2, 1.2), A(1.5, 4.0, 1.25), w=0.72) for q in (-1, 1)]; g.bloc(A(0, 3.6, 1.9), A(8.8, 1.1, 2.2), w=0.75)
    crani(g, 'k1', A(-2.6, 7.0, 1.9), rot((0, 1, 0), 14), 0.50, '#c9bda4', w=0.62, ull=None); crani(g, 'k2', A(2.5, 6.8, 2.1), rot((0, 1, 0), -20) @ rot((0, 0, 1), -12), 0.48, '#bfb196', w=0.62, ull=None); crani(g, 'k3', A(0.3, 10.8, 1.5), rot((1, 0, 0), 8) @ rot((0, 0, 1), 8), 0.48, '#d2c7b0', w=0.62, ull='#62eaff')
    espelma(g, A(5.2, 4.7, 3.2), 2.2, 0.5); espelma(g, A(-5.8, 4.7, 3.0), 3.0, 0.5); return g

def cadenes():
    """Dos grillons; un és obert i no sembla que l'obrissin amb clau."""
    g = P_('cripta', 22)
    for x, l, ob in ((-4.6, 9.5, 0), (4.8, 7.0, 1)):
        g.posa(g.nom('p_'), caixa((x, 18.4, 0.7), (1.7, 1.7, 0.4), 0.2), FE, **fe(4)); g.posa(g.nom('a_'), anella((x, 17.8, 1.9), 1.1, 0.32, (0.2, 0.3, 1)), FE, w=0.55, brill=0.35); [clau(g, (x + a, 18.4 + b, 1.2), r=0.34) for a in (-1.1, 1.1) for b in (-1.1, 1.1)]
        P = corba([(x, 16.6, 1.8), (x + 0.3, 16.6 - l * 0.5, 2.0), (x + 0.9, 17.0 - l, 2.3)], pas=8); cadena(g, g.nom('c_'), P, '#787c88', 0.95, w=0.5); c = A(x + 1.0, 15.0 - l, 2.5)
        if ob: B = rot((0, 0, 1), 20); [g.posa(g.nom('g_'), tubm(np.array([c + B @ A((0.25 + 1.5 * np.sin(t)) * q + 0.5 * q * (1 - np.cos(t)), -1.5 + 1.5 * np.cos(t), 0) for t in np.linspace(0, np.pi, 16)]), 0.42, 8), FE, w=0.6, brill=0.35) for q in (-1, 1)]
        else: g.posa(g.nom('g_'), anella(c + A(0, -1.5, 0), 1.6, 0.44, (0.2, 0.5, 1)), FE, w=0.6, brill=0.35)
    return g

def drap(g, x, y, w, h, a, b, z=1.2, dents=5, s=3, ona=0.35, emb=None):
    """Una tela que penja d'un ferro, amb la vora de baix estripada."""
    nu, nv = 40, 30; G = np.zeros((nu, nv, 3))
    for i in range(nu):
        for j in range(nv): u, v = i / (nu - 1), j / (nv - 1); G[i, j] = (x + (u - 0.5) * w * (1 - 0.05 * v), y - h * v, z + 0.35 + ona * (0.4 + v) * np.sin(u * 9.5 + s) + 0.5 * v)
    G = esparraca(G, 0.22, dents, s); f = taques(a, b, 2.4, 0.18, s, 0.14, (0.8, 2.6, 1))
    def pell(V, N):
        c = f(V, N); u = np.abs(V[:, 0] - x) / (w / 2)
        c = np.where(((u > 0.80) & (u < 0.90))[:, None], hexa('#b08a48'), c)
        return c if emb is None else emb(V, c)
    g.posa(g.nom('d_'), graella(G[::-1]), a, w=0.75, rev=b, pell=pell, plec=0.5); g.posa(g.nom('f_'), con((x - w / 2 - 1.4, y + 0.2, z), (x + w / 2 + 1.4, y + 0.2, z), 0.42, 0.42), FE, w=0.6, brill=0.4, res=0.14); [g.posa(g.nom('f_'), esfera((x + (w / 2 + 1.5) * q, y + 0.2, z), 0.75), OR, w=0.6, brill=0.5, res=0.14) for q in (-1, 1)]

def estendard():
    """L'estendard de l'orde dels fanals, menjat per les arnes."""
    g = P_('cripta', 23)
    def emb(V, c):
        x, y = V[:, 0], V[:, 1] - 13.2; m = ((np.abs(x) < 1.7 - 0.12 * y) & (np.abs(y) < 2.2)) | ((np.abs(x) < 2.3) & (np.abs(np.abs(y) - 2.5) < 0.42)) | (np.abs(np.hypot(x, y - 3.6) - 1.1) < 0.32); f = (np.abs(x) < 0.75 * np.clip((1.6 - y) / 2.4, 0, 1)) & (y > -1.4) & (y < 1.5); c = np.where(m[:, None], hexa('#c79a4e'), c); return np.where(f[:, None], hexa('#a9ecf5'), c)
    drap(g, 0, 21.2, 11.0, 17.0, '#34456b', '#222d4a', emb=emb, s=4); return g

def cara():
    """Un vell de pedra amb barba que escup aigua verda des de fa segles."""
    g = P_('panta', 24, 38, 46, 32); a, b = g.pedra(0.8); c = A(0, 13.6, 1.0); q = lambda *v: c + A(*v); pe = lambda k: g.pellparet(a, b, k, 0.9)
    g.paret(cares(rugos(aro(q(0, 0, 0.2), 6.9, 8.9, 1.3, rot((1, 0, 0), 90)), 0.1, 1.5, 3), 2.4, 0.2, 3, bloc=True), a, w=0.8, res=0.2, pell=pe(3)); g.posa('fo', torn([(0, 0), (7.2, 0), (7.2, 0.4), (0, 0.4)], q(0, 0, -0.9), rot((1, 0, 0), 90)), b, w=0, res=0.3)
    f = U(ovoide(q(0, 0.6, 0.2), (5.0, 5.9, 2.2)), *[con(q(0.7 * e, 2.0, 2.2), q(4.0 * e, 2.9, 1.3), 0.95, 0.8) for e in (-1, 1)], con(q(0, 1.9, 2.2), q(0, -0.5, 3.2), 0.7, 1.15), *[esfera(q(2.7 * e, -0.5, 1.7), 1.35) for e in (-1, 1)], k=0.7); f = treu(f, *[ovoide(q(2.1 * e, 1.05, 2.5), (1.25, 0.72, 1.0), rot((0, 0, 1), 10 * e)) for e in (-1, 1)], k=0.3)
    f = U(f, *[tub([q(0.5 * e, -1.5, 2.9), q(2.4 * e, -2.1, 2.7), q(4.3 * e, -3.6, 1.8)], (0.75, 0.8, 0.3), k=0.2) for e in (-1, 1)], *[tub([q(x, -3.4, 2.0), q(x * 1.12, -5.4, 2.3), q(x * 1.0 + 0.4 * np.sign(x), -l, 1.9)], (1.0, 0.85, 0.25), k=0.3) for x, l in ((-3.6, 6.6), (-2.3, 7.8), (2.3, 7.8), (3.6, 6.6))], k=0.35); f = treu(f, ovoide(q(0, -3.0, 2.8), (1.5, 1.1, 1.9)), k=0.2)
    g.paret(rugos(f, 0.09, 1.2, 4), a, w=0.75, res=0.17, pell=pe(5)); g.posa('bo', ovoide(q(0, -3.0, 1.6), (1.4, 1.0, 0.6)), '#0b120d', w=0, pla=1, res=0.2); [g.raya([q(x0, 4.9 + y, 3), q(0, 4.5 + y, 3.4), q(-x0, 4.9 + y, 3)], 0.36, marge=2.5) for x0, y in ((-2.0, 0), (-1.5, 0.9))]
    A_ = '#6fa98c'; g.posa('ai', U(tub([q(0, -3.3, 1.8), q(0, -3.9, 3.6), q(0.1, -8.5, 4.6), q(0, -13.2, 4.8)], (0.95, 0.95, 0.9, 1.2), k=0.4), k=0.1), A_, w=0.55, brill=0.6, res=0.18, pell=lambda V, N: hexa('#4f8a74') + (hexa('#b5e6cc') - hexa('#4f8a74')) * st(0.05, 0.3, soroll3(V * (1.6, 0.25, 1.2), 4))[:, None]); g.posa('ba', torn([(0, -0.3), (5.8, -0.3), (5.6, 0.25), (0, 0.35)], (0, 0.1, 5.8), ang=lambda a, r, y: 1 + 0.08 * np.sin(2 * a + 1) + 0.06 * np.sin(3 * a)), '#3b6a5a', w=0.6, brill=0.4, res=0.25); [g.raya([A(r * np.cos(t), 0.5, 5.6 + r * np.sin(t)) for t in np.linspace(0.4, 5.6, 20)], 0.3, marge=1.5, c='#c2ead6') for r in (1.9, 3.4)]
    [fulla(g, g.nom('l_'), [q(x, y, 1.7), q(x * 1.12, y - 0.9, 2.3), q(x * 1.18, y - 2.7, 2.2)], 1.05, ('#74903f', '#587434')[k % 2], (1, 0, 0.3), nervi=0.2, w=0.5) for k, (x, y) in enumerate(((-6.6, 6.8), (-4.6, 8.4), (-2.2, 9.2), (0.6, 9.4), (3.2, 9.0), (5.4, 7.8), (7.0, 5.8), (-7.9, 4.6)))]; return g

def bolets():
    """Bolets de soca, vells i amples com plats."""
    g = P_('panta', 25)
    for k, (x, y, r) in enumerate(((-3.6, 16.6, 3.9), (2.8, 13.0, 4.6), (-3.0, 9.2, 3.4), (3.6, 6.8, 2.6), (6.6, 17.6, 2.3))):
        p = A(x, y, 0.4); g.posa(g.nom('b_'), comu(torn([(0, -1.5), (r * 0.35, -1.2), (r * 0.9, -0.2), (r, 0.25), (r * 0.8, 0.75), (r * 0.4, 1.05), (0, 1.1)], p, rot((1, 0, 0), 10), ang=lambda a, rr, yy: 1 + 0.05 * np.sin(5 * a + x)), pla(p, (0, 0, -1)), 0.2), '#a5653c', w=0.78, res=0.16, pell=lambda V, N, p=p, r=r: (lambda d: np.where((d > 0.86)[:, None], hexa('#e2cfa4'), np.where((np.sin(d * 15) > 0.35)[:, None], hexa('#8a4c30'), hexa('#b87444'))))(np.hypot(V[:, 0] - p[0], V[:, 2] - p[2]) / r))
    return g

def forn():
    """La boca del forn: sempre encesa."""
    g = P_('brasa', 26); g.posa('pl', rugos(caixa((0, 12, 0.8), (7.6, 8.2, 0.6), 0.4), 0.06, 1.4, 3), FE, **fe(4, 2.6)); [clau(g, (6.4 * a, 12 + 7.0 * b, 1.5), r=0.6) for a in (-1, 1) for b in (-1, 0, 1)]; g.posa('an', aro((0, 11.6, 1.6), 4.9, 6.2, 0.9, rot((1, 0, 0), 90)), FE, **fe(5)); g.posa('fo', torn([(0, 0), (5.0, 0), (5.0, 0.2), (0, 0.2)], (0, 11.6, 1.1), rot((1, 0, 0), 90)), '#ff8a2e', w=0, emet=1, res=0.16, pell=lambda V, N: hexa('#d9421a') + (hexa('#ffd070') - hexa('#d9421a')) * st(-0.15, 0.35, soroll3(V * 0.6, 5) + 0.5 * st(14, 8, V[:, 1]))[:, None])
    for x in (-3.0, -1.0, 1.0, 3.0): h = np.sqrt(25 - x * x); g.posa(g.nom('v_'), con((x, 11.6 - h, 2.3), (x, 11.6 + h, 2.3), 0.42, 0.42), FE, w=0.55, brill=0.3, res=0.14)
    g.posa('ta', caixa((0, 11.6, 2.7), (5.4, 0.55, 0.4), 0.2), FE, **fe(6)); g.fanal(A(0, 9, 8), '#ff7a2a', 0.9, 9); g.glow(A(0, 11.6, 2), 12, '#ff7a2a', 0.48); return g

def eines():
    """Penjador amb les eines del ferrer."""
    g = P_('brasa', 27); g.posa('ba', con((-8.6, 19.6, 1.2), (8.6, 19.6, 1.2), 0.62, 0.62), FE, **fe(3)); [g.posa(g.nom('s_'), caixa((8.0 * q, 19.6, 0.7), (1.0, 1.5, 0.5), 0.2), FE, **fe(4)) for q in (-1, 1)]
    ganxo = lambda x: g.posa(g.nom('g_'), tubm(np.array([(x + 0.7 * np.sin(t), 18.9 + 0.8 * np.cos(t), 1.9) for t in np.linspace(-1.6, 2.6, 12)]), 0.24, 7), FE, w=0.45)
    ganxo(-5.6); g.posa('m1', con((-5.6, 17.6, 2.0), (-5.6, 7.6, 2.2), 0.62, 0.75), FU, **fusta(3, (0.5, 3, 0.5))); g.posa('m2', cares(caixa((-5.6, 6.6, 2.3), (2.9, 1.5, 1.4), 0.3), 1.4, 0.15, 3, bloc=True), '#6d717c', w=0.75, brill=0.4, res=0.16)   # mall
    ganxo(0); T = [corba([(0.9 * q, 17.4, 2.0), (1.1 * q, 13.4, 2.1), (-0.15 * q, 10.8, 2.2), (-1.7 * q, 8.6, 2.3), (-0.3 * q, 5.8, 2.4)], pas=7) for q in (-1, 1)]; [g.posa('t%d' % i, tubm(P, np.linspace(0.42, 0.62, len(P)), 8), '#6d717c', w=0.62, brill=0.4) for i, P in enumerate(T)]; clau(g, (0, 10.9, 2.9), r=0.6)   # estenalles
    ganxo(5.4); g.posa('a1', con((5.4, 17.4, 2.0), (5.4, 6.6, 2.2), 0.36, 0.42), '#6d717c', w=0.6, brill=0.4, res=0.14); g.posa('a2', anella((5.4, 18.0, 2.0), 0.8, 0.26, (0, 0.2, 1)), '#6d717c', w=0.5); g.posa('a3', tub([(5.4, 6.8, 2.2), (5.4, 5.0, 2.3), (6.6, 4.6, 2.4), (7.2, 5.8, 2.4)], (0.42, 0.4, 0.35, 0.2), k=0.1), '#ff8a3a', w=0.55, emet=0.6, res=0.13); g.glow(A(6, 5.2, 2.4), 4, '#ff7a2a', 0.4); return g

def bandes(d, B, v=0.12):
    c = np.zeros((len(d), 3))
    for q, k in B: c = c + (hexa(k) - c) * st(q - v, q + v, d)[:, None]
    return c

def agata():
    """Un nòdul tallat i polit: a dins hi ha una cova en miniatura."""
    g = P_('geoda', 28); R = g.rg; c = A(0, 12.4, 1.4); f = lambda a, r, y: 1 + 0.06 * np.sin(2 * a + 1) + 0.05 * np.sin(3 * a + 2); a, b = g.pedra(0.5); g.paret(cares(rugos(torn([(0, -2.2), (6.8, -2.0), (8.2, -0.6), (8.3, 0.4), (7.8, 1.0), (0, 1.0)], c, rot((1, 0, 0), 90), ang=f), 0.3, 2.0, 4), 2.2, 0.3, 5), a, w=0.82, res=0.22, pell=g.pellparet(a, b, 6)); B = [(0, '#241a3a'), (2.7, '#d9ccff'), (3.2, '#8468c8'), (4.1, '#efe8ff'), (4.5, '#6b50a8'), (5.4, '#b9a3e8'), (5.8, '#54408a'), (6.7, '#9c86d4')]
    g.paret(torn([(0, 0), (7.1, 0), (7.2, 0.4), (7.0, 0.7), (0, 0.8)], c + A(0, 0, 0.8), rot((1, 0, 0), 90), ang=f), '#8468c8', w=0.62, res=0.13, brill=0.45, pell=lambda V, N: bandes(np.hypot(V[:, 0] - c[0], V[:, 1] - c[1]) / (1 + 0.10 * np.sin(2 * np.arctan2(V[:, 0], V[:, 1] - c[1]) + 1)) + 0.4 * soroll3(V * 0.5, 3), B))
    [g.posa(g.nom('g_'), gemma(c + A(np.sin(t) * 2.7, np.cos(t) * 2.7, 1.5), (-np.sin(t) * 0.8, -np.cos(t) * 0.8, 0.9), R.uniform(1.4, 2.4), R.uniform(0.45, 0.7), 6, i), ('#c6b2ff', '#a78df0', '#8a6cd8')[i % 3], w=0.42, brill=0.5, emet=0.3) for i, t in enumerate(np.linspace(0, 6.28, 15)[:-1])]; g.glow(c + A(0, 0, 2), 7, '#c9a8ff', 0.42); return g

def drusa():
    """Agulles de cristall que creixen cap a la llum."""
    g = P_('geoda', 29); c = A(0, 12.6, 0.2); L = ((0, 0, 0, 1, 11, 2.2), (-2.6, -1, -0.5, 0.8, 8.4, 1.7), (2.7, -0.8, 0.52, 0.8, 8.8, 1.8), (-4.4, -2.6, -0.9, 0.35, 6.2, 1.4), (4.4, -2.4, 0.9, 0.3, 6.0, 1.4), (-1.0, -2.6, -0.2, 0.3, 5.0, 1.4), (1.8, -3.2, 0.3, 0.1, 4.6, 1.3), (-2.8, -4.4, -0.6, -0.4, 4.6, 1.1), (2.6, -5.0, 0.5, -0.5, 4.4, 1.1), (0, -4.8, 0, -0.6, 4.2, 1.2)); [g.posa(g.nom('g_'), gemma(c + A(x, y, 0), (dx, dy, 0.95 if i > 4 else 0.6), l, r, 6, i), ('#a78df0', '#8a6cd8', '#c6b2ff')[i % 3], w=0.68, brill=0.5, emet=0.18) for i, (x, y, dx, dy, l, r) in enumerate(L)]; g.fanal(c + A(0, 2, 7), '#b48cf5', 0.5, 8); g.glow(c + A(0, 1, 2), 11, '#b48cf5', 0.32); return g

def serres():
    """Tauler d'eines: cada una té el seu lloc dibuixat i en falta una."""
    g = P_('taller', 30, 38); g.posa('ta', cares(rugos(caixa((0, 12.6, 0.8), (11.4, 7.6, 0.6), 0.4), 0.08, 1.6, 3), 2.2, 0.15, 3, bloc=True), '#6b4f36', **fusta(5, (3.4, 0.6, 0.5), '#6f5238', '#4d3726')); [clau(g, (10.2 * a, 12.6 + 6.4 * b, 1.5), r=0.45) for a in (-1, 1) for b in (-1, 1)]
    D = [(1.2, -2.3), (1.0, 2.5), (-9.4, 1.0), (-9.4, -0.9)]; n = 12; dent = [(1.2 - 10.6 * i / n, -2.3 + 1.4 * i / n - (0.55 if i % 2 else 0)) for i in range(n + 1)]; c = A(1.6, 16.4, 1.9); g.posa('se', placa([(1.0, 2.5)] + [(-9.4, 1.0)] + dent[::-1], 0.14, c, r=0.03), '#a9adb8', w=0.6, brill=0.45, res=0.12); g.posa('sm', treu(ovoide(c + A(2.9, 0.2, 0.1), (2.5, 2.9, 0.6)), ovoide(c + A(3.0, 0.2, 0.1), (1.0, 1.4, 2))), FU, **fusta(6, (0.6, 2.4, 0.6), '#9a6c42', '#74502f'))   # serra
    g.posa('mm', con((-6.6, 13.6, 2.0), (-6.6, 5.8, 2.1), 0.5, 0.62), FU, **fusta(4, (0.5, 3, 0.5), '#9a6c42', '#74502f')); g.posa('mc', U(caixa((-6.6, 13.4, 2.1), (1.2, 1.0, 1.0), 0.2), con((-7.4, 13.5, 2.1), (-9.8, 12.8, 2.1), 0.7, 0.25), con((-5.6, 13.5, 2.1), (-4.4, 13.5, 2.1), 0.8, 0.9), k=0.2), '#8b8f9a', w=0.68, brill=0.45, res=0.14)   # martell
    for i, (x, l, col) in enumerate(((-2.0, 6.2, '#b0452e'), (0.8, 5.2, '#3f6a8a'), (3.4, 6.6, '#b08a48'))): g.posa(g.nom('t_'), con((x, 11.4, 1.9), (x, 11.4 - l * 0.45, 1.9), 0.72, 0.6), col, w=0.6, res=0.14); g.posa(g.nom('t_'), con((x, 11.4 - l * 0.45, 1.9), (x, 11.4 - l, 1.9), 0.24, 0.2), '#a9adb8', w=0.45, brill=0.45, res=0.1)
    g.raya([A(7.2 + 1.8 * np.sin(t), 9.4 + 2.6 * np.cos(t), 1.45) for t in np.linspace(0, 6.2, 24)], 0.34, marge=1.0, c='#d9c49a', a=0.7); g.raya([A(7.2, y, 1.45) for y in np.linspace(6.8, 5.2, 5)], 0.34, marge=1.0, c='#d9c49a', a=0.7); return g

def prestatge():
    """Prestatge amb pots, rodes i un rellotge que encara va."""
    g = P_('taller', 31, 38); [g.posa(g.nom('p_'), cares(caixa((0, y, 1.8), (10.4, 0.6, 2.2), 0.2), 1.8, 0.12, 3, bloc=True), FU, **fusta(4 + int(y))) for y in (6.2, 14.2)]; [g.posa(g.nom('s_'), placa([(0, 0), (3.0, 0), (0, -3.2)], 0.45, (x, y - 0.6, 0.2), rot((0, 1, 0), -90), r=0.1), FU2, w=0.6, res=0.18) for y in (6.2, 14.2) for x in (-8.4, 8.4)]
    pot = lambda x, y, r, h, col, tap='#8a6a45': (g.posa(g.nom('v_'), torn([(0, 0), (r * 0.9, 0), (r, 0.4), (r, h * 0.72), (r * 0.7, h), (0, h)], (x, y, 2.2)), col, w=0.6, brill=0.5, res=0.14), g.posa(g.nom('v_'), torn([(0, 0), (r * 0.8, 0), (r * 0.8, 0.8), (0, 0.9)], (x, y + h, 2.2)), tap, w=0.55, res=0.13)); pot(-8.0, 14.8, 1.5, 3.6, '#5a8a80'); pot(-4.6, 14.8, 1.3, 2.8, '#a05a3a'); pot(8.2, 14.8, 1.4, 3.2, '#8a7a4a'); pot(-1.6, 6.8, 1.6, 3.4, '#7a5a8a'); pot(8.0, 6.8, 1.7, 4.0, '#4f7a94')
    for x, y, r, n, m in ((-7.0, 9.8, 3.0, 10, OR), (3.6, 9.6, 2.7, 9, '#7d8088')): G = rot((0, 0, 1), x * 7) ; c = A(x, y, 2.0); g.posa(g.nom('e_'), treu(placa(dentat(n, r * 0.78, r), 0.6, c, G, r=0.1), con(c - A(0, 0, 3), c + A(0, 0, 3), r * 0.28, r * 0.28)), m, w=0.62, brill=0.4, res=0.15, pell=taques(m, FE2, 2.0, 0.3, 4, 0.13))
    c = A(3.0, 14.8, 2.2); g.posa('rc', U(caixa(c + A(0, 2.4, 0), (2.6, 2.4, 1.3), 0.4), con(c + A(-2.8, 4.8, 0), c + A(0, 7.0, 0), 0.6, 0.6), con(c + A(2.8, 4.8, 0), c + A(0, 7.0, 0), 0.6, 0.6), placa([(-2.6, 0), (2.6, 0), (0, 2.0)], 1.0, c + A(0, 4.7, 0), r=0.1), k=0.15), '#8a5a34', **fusta(7, (0.8, 2, 0.8), '#8a5a34', '#5f3d24')); g.posa('re', torn([(0, 0), (1.9, 0), (1.9, 0.3), (0, 0.35)], c + A(0, 2.6, 1.25), rot((1, 0, 0), 90)), '#eadfc6', w=0.5, res=0.12); [g.raya([c + A(np.sin(a) * r, 2.6 + np.cos(a) * r, 1.62) for r in np.linspace(0, l, 5)], w, marge=1) for a, l, w in ((0.6, 1.4, 0.32), (-1.2, 1.0, 0.45))]; return g

def manometre():
    """Manòmetre i clau de pas: l'agulla és on no hauria de ser."""
    g = P_('maquina', 32, 38, 44, 32); c = A(-3.6, 15.4, 3.6); L = '#a87f42'; tu = dict(w=0.7, brill=0.5, res=0.18, pell=taques(L, '#5f8a78', 2.6, 0.3, 5, 0.13)); g.posa('t1', tub([(-3.6, 1.0, 2.6), (-3.6, 9.4, 2.6)], 1.5), L, **tu); g.posa('t2', tub([(-3.6, 6.4, 2.6), (1.0, 6.4, 2.6), (5.4, 6.4, 2.6), (5.4, 1.0, 2.6)], 1.3, k=0.3), L, **tu); [g.posa(g.nom('a_'), aro(p, 0.8, 2.1, 0.6, B), FE, w=0.6, brill=0.4, res=0.16) for p, B in (((-3.6, 9.2, 2.6), np.eye(3)), ((-3.6, 2.0, 2.6), np.eye(3)), ((5.4, 2.0, 2.6), np.eye(3)), ((-0.6, 6.4, 2.6), rot((0, 0, 1), 90)))]
    g.posa('mc', torn([(0, -1.6), (4.6, -1.5), (5.2, -0.8), (5.2, 0.6), (4.7, 1.1), (4.3, 0.7), (0, 0.6)], c, rot((1, 0, 0), 84)), L, **tu); g.posa('me', torn([(0, 0), (4.3, 0), (4.3, 0.2), (0, 0.25)], c + A(0, 0.1, 0.6), rot((1, 0, 0), 84)), '#eadfc6', w=0.45, res=0.14, pell=lambda V, N: (lambda a, r: np.where(((a > 0.6) & (r > 2.6) & (r < 3.8))[:, None], hexa('#c23a26'), hexa('#eadfc6')))(np.arctan2(V[:, 0] - c[0], V[:, 1] - c[1]), np.hypot(V[:, 0] - c[0], V[:, 1] - c[1]))); q = lambda a, r: c + A(np.sin(a) * r, np.cos(a) * r, 0.98); [g.raya([q(a, r) for r in np.linspace(3.0, 3.8, 4)], 0.4, marge=1) for a in np.radians(np.arange(-130, 131, 32.5))]; g.raya([q(1.45, r) for r in np.linspace(-0.8, 3.0, 8)], 0.62, marge=1, c='#1a1010'); clau(g, c + A(0, 0, 1.2), '#8d8f9a', 0.55)
    v = A(5.4, 9.6, 3.4); g.posa('vt', con((5.4, 6.8, 2.6), v, 0.7, 0.6), FE, w=0.6, brill=0.4, res=0.15); g.posa('vr', anella(v, 2.9, 0.5, (0, 0.55, 1)), '#b0402c', w=0.7, brill=0.4); B = base((0, 1, -0.55), (0, 0.55, 1)); [g.posa(g.nom('v_'), con(v, v + B @ A(np.sin(a) * 2.8, np.cos(a) * 2.8, 0), 0.38, 0.38), '#b0402c', w=0.5, brill=0.4, res=0.13) for a in np.arange(4) * np.pi / 2 + 0.4]; g.posa('vm', esfera(v, 0.9), '#8d8f9a', w=0.55, brill=0.5, res=0.13); [g.glow(A(-6.4 + k * 1.2, 21.5 + k * 1.4, 3), 2.4 + k, '#cfe0dc', 0.16) for k in range(3)]; return g

def quadre():
    """Quadre de comandament: una palanca, tres llums i cables que ningú no ha endreçat."""
    g = P_('maquina', 33, 38); g.posa('cx', rugos(caixa((0, 13.0, 1.4), (7.2, 7.0, 1.4), 0.5), 0.05, 1.8, 3), '#56656a', w=0.8, brill=0.25, res=0.2, pell=taques('#56656a', '#6b4a3c', 2.6, 0.26, 4, 0.13)); g.posa('pf', caixa((0, 13.0, 2.9), (5.9, 5.7, 0.25), 0.2), '#3c474b', w=0.5, res=0.2); [clau(g, (6.4 * a, 13 + 6.2 * b, 3.0), r=0.45) for a in (-1, 1) for b in (-1, 1)]
    for i, (x, col) in enumerate(((-3.6, '#ff6a3a'), (-3.6, '#ffc45a'), (-3.6, '#8fe06a'))): y = 16.4 - i * 3.1; g.posa(g.nom('l_'), aro((x, y, 3.2), 0.75, 1.25, 0.35, rot((1, 0, 0), 90)), FE, w=0.45, brill=0.4, res=0.12); g.posa(g.nom('l_'), ovoide((x, y, 3.3), (0.85, 0.85, 0.7)), col, w=0.35, emet=0.8 if i < 2 else 0.15, brill=0.5, res=0.12); (g.glow(A(x, y, 3.5), 3.2, col, 0.42) if i < 2 else None)
    g.posa('rn', caixa((2.2, 13.0, 3.2), (0.7, 4.2, 0.2), 0.2), '#14181a', w=0.4, res=0.16); g.posa('pa', con((2.2, 12.6, 3.2), (3.0, 15.4, 6.0), 0.5, 0.45), '#8d8f9a', w=0.6, brill=0.45, res=0.14); g.posa('pb', esfera((3.1, 15.8, 6.3), 1.25), '#b0402c', w=0.68, brill=0.55, res=0.14)
    for k, (x0, x1, d) in enumerate(((-5.0, -8.6, 0), (-3.0, -4.4, 1), (0.5, 3.0, 2), (4.6, 8.2, 1))): P = corba([(x0, 6.4, 1.6), (x0 + (x1 - x0) * 0.2, 3.6 - d * 0.4, 2.4), (x0 + (x1 - x0) * 0.7, 1.6, 2.2 + d * 0.5), (x1, 0.5, 3.4 + d)], pas=8); g.posa(g.nom('k_'), tubm(P, 0.5, 8), ('#8a3a2c', '#33383c', '#a87f42', '#2f5560')[k], w=0.55, brill=0.2)
    return g

def finestra():
    """Finestra gòtica: a fora hi ha lluna plena."""
    g = P_('campanar', 34, 54, 60, 38); t = np.linspace(0, 1, 12); og = lambda w, h, y0: np.r_[[(-w, y0)], np.c_[-w + w * t ** 1.6, y0 + h * 0.52 + h * 0.48 * np.sin(t * np.pi / 2)], np.c_[w - w * t[::-1] ** 1.6, y0 + h * 0.52 + h * 0.48 * np.sin(t[::-1] * np.pi / 2)][1:], [(w, y0)]][::-1]
    g.posa('ce', placa(og(5.4, 17.2, 4.6), 0.15, (0, 0, 0.6), r=0.05), '#5a78c0', w=0, emet=1, res=0.2, pell=lambda V, N: (lambda d: np.where((d < 2.1)[:, None], hexa('#f4f1dc'), hexa('#2c3f78') + (hexa('#86a4e6') - hexa('#2c3f78')) * np.clip(st(9, 2, d) + 0.25 * st(0.05, 0.3, soroll3(V * (0.16, 0.5, 1), 4)), 0, 1)[:, None]))(np.hypot(V[:, 0] - 1.6, V[:, 1] - 16.0))); a, b = g.pedra(0.9); g.paret(cares(rugos(treu(placa(og(7.8, 20.4, 3.2), 1.3, (0, 0, 1.2), r=0.4), placa(og(5.3, 17.0, 4.7), 4, (0, 0, 1.2), r=0.05)), 0.09, 1.5, 3), 2.0, 0.18, 4, bloc=True), a, w=0.8, res=0.2, pell=g.pellparet(a, b, 5)); g.bloc(A(0, 3.0, 2.0), A(8.8, 1.1, 2.4), w=0.75)
    [g.posa(g.nom('b_'), con((x, 4.6, 1.2), (x, 20.6 - abs(x) * 0.9, 1.2), 0.34, 0.34), '#23283a', w=0.4, res=0.14) for x in (-1.8, 1.8)]; [g.posa(g.nom('b_'), con((-5.4, y, 1.2), (5.4, y, 1.2), 0.32, 0.32), '#23283a', w=0.4, res=0.14) for y in (9.0, 13.6)]; g.glow(A(0, 13, 2), 14, '#a9c4ff', 0.34); g.glow(A(-3, 0, 14), 13, '#8fb0ff', 0.20); return g

def campaneta():
    """Campana de servei amb la corda gastada."""
    g = P_('campanar', 35); g.posa('bi', cares(rugos(caixa((0, 21.2, 2.2), (7.4, 1.3, 1.5), 0.3), 0.1, 1.5, 3), 2.0, 0.2, 3, bloc=True), FU, **fusta(4)); [g.posa(g.nom('t_'), tub([(6.0 * q, 14.6, 0.6), (5.6 * q, 18.2, 1.4), (4.6 * q, 20.4, 2.2)], 0.75, k=0.3), FU2, w=0.65, res=0.18) for q in (-1, 1)]; c = A(0, 11.2, 3.6); g.posa('ca', treu(torn([(0, 0), (4.7, 0), (4.9, 0.5), (4.1, 1.7), (3.1, 3.6), (2.8, 5.8), (2.0, 7.2), (0, 7.7)], c), torn([(0, -1), (4.1, -1), (3.5, 1.5), (2.4, 5), (0, 6)], c)), OR, w=0.85, brill=0.55, res=0.17, pell=taques(OR, '#5f8a78', 2.4, 0.26, 5, 0.13)); [g.raya([c + A(np.sin(a) * r, y, np.cos(a) * r) for a in np.linspace(-1.4, 1.4, 20)], 0.36, marge=0.6) for y, r in ((1.9, 4.05), (6.2, 2.75))]; g.posa('an', anella(c + A(0, 8.5, 0), 0.9, 0.38, (1, 0, 0.2)), OR, w=0.55, brill=0.5); g.posa('ba', U(con(c + A(0.3, 3, 0), c + A(0.5, -0.4, 0.2), 0.35, 0.4), esfera(c + A(0.5, -0.8, 0.2), 1.1), k=0.2), FE, w=0.6, brill=0.4, res=0.15); corda(g, 'co', corba([c + A(0.5, -1.8, 0.2), c + A(0.2, -4.6, 0.6), c + A(0.9, -8.2, 0.8)], pas=8), 0.42, '#b59a66', w=0.42); g.posa('nu', esfera(c + A(0.9, -8.4, 0.8), 0.8), '#b59a66', w=0.5, res=0.14); return g

def escut():
    """L'escut i les llances de qui fa la guàrdia."""
    g = P_('vetlla', 36, 40, 46, 35)
    for q in (-1, 1): a, b = A(-9.6 * q, 1.6, 1.8 + 0.5 * q), A(8.2 * q, 25.4, 1.4 + 0.5 * q); d = (b - a) / np.linalg.norm(b - a); g.posa(g.nom('l_'), con(a, b, 0.55, 0.5), FU, **fusta(5, (1.6, 1.6, 0.5))); B = base(d, (0, 0, 1)); g.posa(g.nom('l_'), placa([(-0.3, 0), (0.3, 0), (1.35, 1.6), (0, 5.0), (-1.35, 1.6)], 0.3, b, B, r=0.05, bisell=0.3), '#9a9ea9', w=0.65, brill=0.5, res=0.12); g.posa(g.nom('l_'), con(b - d * 0.8, b + d * 0.5, 0.75, 0.7), OR, w=0.5, brill=0.45, res=0.12)
    c = A(0, 12.6, 3.4); T = rot((1, 0, 0), 82); g.posa('es', torn([(0, -0.4), (6.6, -0.8), (7.0, -0.4), (6.8, 0.2), (5.8, 0.5), (3.4, 1.2), (2.0, 1.5), (0, 1.5)], c, T), '#7a3a30', w=0.85, res=0.2, pell=lambda V, N: (lambda a, r: np.where((r > 5.9)[:, None], hexa('#6f737e'), np.where((np.sin(a * 2 + 0.6) > 0)[:, None], hexa('#8a3f32'), hexa('#c9b48a')) * (0.9 + 0.12 * soroll3(V * 1.2, 4))[:, None]))(np.arctan2(V[:, 0], V[:, 1] - c[1]), np.hypot(V[:, 0], V[:, 1] - c[1]))); g.posa('um', torn([(0, 0), (2.1, 0), (1.9, 0.7), (1.0, 1.5), (0, 1.8)], c + T @ A(0, 1.3, 0), T), '#8d919c', w=0.7, brill=0.55, res=0.15); [clau(g, c + A(np.sin(a) * 6.3, np.cos(a) * 6.3, 0.3), r=0.5) for a in np.arange(10) * np.pi / 5]; g.raya([c + A(-4.4 + 1.1 * k, 3.4 - 0.9 * k, 1.1) for k in np.linspace(0, 3.2, 8)], 0.5, marge=1.2); g.raya([c + A(2.6 + 0.8 * k, -1.8 - 0.9 * k, 1.1) for k in np.linspace(0, 2.6, 8)], 0.42, marge=1.2); return g

def pell_():
    """Una pell d'ós estirada dins d'un bastiment."""
    g = P_('vetlla', 37, 38, 44, 33); E = [(-7.4, 4.0), (7.6, 3.4), (7.0, 21.6), (-7.0, 21.0)]
    for i in range(4): a, b = np.array(E[i], float), np.array(E[(i + 1) % 4], float); d = (b - a) / np.linalg.norm(b - a); a, b = a - d * 1.8, b + d * 1.8; g.posa(g.nom('p_'), rugos(con((*a, 1.4 + 0.5 * (i % 2)), (*b, 1.4 + 0.5 * (i % 2)), 0.72, 0.66), 0.08, 1.2, i), FU, **fusta(4 + i, (0.5, 3, 0.5) if i % 2 else (3, 0.5, 0.5)))
    F = [(-1.4, -8.0), (1.6, -8.2), (2.2, -5.6), (5.4, -6.8), (6.0, -5.0), (3.6, -3.0), (3.9, 1.0), (3.4, 3.4), (5.8, 5.6), (5.0, 7.0), (2.4, 5.6), (1.7, 7.4), (0, 8.2), (-1.8, 7.4), (-2.4, 5.6), (-5.0, 6.8), (-5.6, 5.2), (-3.2, 3.2), (-3.8, 0.6), (-3.4, -3.0), (-5.8, -5.4), (-5.0, -6.8), (-2.2, -5.4)]; g.posa('pe', placa(F, 0.3, (0, 12.4, 1.8), r=0.1, suau=True), '#8a6a4a', w=0.8, res=0.16, pell=lambda V, N: (lambda d: hexa('#a8875f') + (hexa('#5f452f') - hexa('#a8875f')) * st(1.0, 3.6, d + 0.9 * soroll3(V * 0.9, 4))[:, None])(np.abs(V[:, 0]) * 1.0 + 0.2 * np.abs(V[:, 1] - 12.4)))
    for (x, y), (u, w) in zip(((5.2, 6.4), (-5.0, 6.4), (5.2, 18.0), (-5.0, 17.8), (0, 20.2), (0, 4.8)), ((7.2, 4.6), (-7.0, 4.8), (6.9, 20.0), (-6.8, 19.6), (0, 21.8), (0.1, 3.2))): g.posa(g.nom('t_'), tubm(np.array([A(x, y, 2.1) * (1 - k) + A(u, w, 1.9) * k for k in np.linspace(0, 1, 6)]), 0.24, 6), '#b59a66', w=0.4)
    return g

def vena():
    """Un filó obert i el pic que s'hi va quedar clavat."""
    g = P_('mina', 38, 38, 44, 33); a, b = g.pedra(0.3); g.paret(cares(rugos(ovoide((0, 11.0, -0.4), (8.6, 8.4, 2.2)), 0.35, 2.0, 5), 2.2, 0.4, 6), a, w=0.8, res=0.22, pell=lambda V, N: (lambda c, k: c + (hexa('#2b1d24') - c) * k[:, None])(g.pellparet(a, b, 5)(V, N), st(3.0, 2.0, np.abs((V[:, 1] - 11) - 0.7 * V[:, 0] + 1.2 * np.sin(V[:, 0] * 0.8))))); R = g.rg
    [g.posa(g.nom('g_'), gemma(A(x, 11 + 0.7 * x - 1.2 * np.sin(x * 0.8) + R.uniform(-1.0, 1.0), 1.4), (R.uniform(-0.5, 0.5), R.uniform(-0.2, 0.7), 1.0), R.uniform(2.2, 3.8), R.uniform(0.7, 1.15), 6, i), ('#e08acb', '#c062a8', '#f4b4e4')[i % 3], w=0.5, brill=0.55, emet=0.22) for i, x in enumerate(np.linspace(-6.4, 6.2, 13))]; g.glow(A(0, 11, 3), 9, '#ff8fe0', 0.32)
    p = A(4.6, 9.0, 2.6); m = A(12.0, 3.0, 5.0); g.posa('pm', con(p + (m - p) * 0.0, m, 0.62, 0.72), FU, **fusta(4, (1.6, 1.4, 0.6))); B = base((0.62, 0.78, -0.1), (0, 0, 1)); g.posa('pc', tubm(np.array([p + B @ A(0.2 - 0.05 * u * u * 1.1, u, 0) for u in np.linspace(-4.6, 4.6, 20)]), np.interp(np.linspace(0, 1, 20), [0, 0.45, 0.55, 1], [0.12, 0.95, 0.95, 0.2]), 9), '#8b8f9a', w=0.7, brill=0.45); return g

def penjador():
    """El casc i la corda del que va plegar l'últim."""
    g = P_('mina', 39); g.posa('ta', cares(rugos(caixa((0, 19.2, 1.0), (8.6, 1.4, 0.8), 0.3), 0.1, 1.6, 3), 2.0, 0.2, 3, bloc=True), FU, **fusta(4)); [g.posa(g.nom('g_'), tub([(x, 19.0, 1.6), (x, 18.6, 3.4), (x, 19.8, 4.0)], 0.4, k=0.1), FE, w=0.5, brill=0.4, res=0.13) for x in (-4.8, 4.6)]
    c = A(-4.8, 15.2, 4.0); T = rot((1, 0, 0), -40); g.posa('ca', treu(torn([(0, -1.6), (4.6, -1.7), (5.2, -1.4), (4.3, -0.6), (3.9, 1.0), (2.6, 2.8), (0, 3.5)], c, T), torn([(0, -4), (3.6, -4), (3.2, 0.8), (0, 2.6)], c, T)), '#7a4a2e', w=0.8, brill=0.3, res=0.17, rev='#1c120d', pell=taques('#86532f', '#5c3822', 2.2, 0.2, 5, 0.13)); [g.posa(g.nom('ne'), tubm(np.array([c + T @ A(np.sin(a) * r, y, np.cos(a) * r) for r, y in ((4.4, -0.7), (4.0, 1.0), (2.7, 2.85), (0.2, 3.6))]), 0.3, 6), '#5c3822', w=0.45) for a in (0, 0.9, -0.9)]; l = c + T @ A(0, 0.6, 4.0); g.posa('ll', torn([(0, 0), (1.3, 0), (1.5, 1.0), (0, 1.0)], l, rot((1, 0, 0), 90)), FE, w=0.55, brill=0.45, res=0.13); g.posa('lf', torn([(0, 0), (1.15, 0), (0, 0.3)], l + A(0, 0, 1.0), rot((1, 0, 0), 90)), '#ffd070', w=0.3, emet=0.9, res=0.12); g.glow(l + A(0, 0, 1), 5, '#ffc45a', 0.42)
    for k in range(4): corda(g, g.nom('c_'), np.array([A(4.6 + (2.5 + 0.25 * k) * np.sin(t), 13.4 - 0.4 * k + (4.6 + 0.2 * k) * np.cos(t), 2.4 + 0.55 * k) for t in np.linspace(0, 6.28, 70)]), 0.5, ('#b59a66', '#a48a58')[k % 2], w=0.4)
    return g

def fanals():
    """Els fanals que l'Apagallums ja s'ha begut."""
    g = P_('fons', 40, 40)
    for x, l in ((-7.6, 4.0), (0.2, 7.0), (7.8, 3.0)):
        g.posa(g.nom('p_'), caixa((x, 22.0, 1.2), (0.9, 0.9, 1.4), 0.2), FE, **fe(4)); cadena(g, g.nom('c_'), [(x, 21.2, 2.6), (x + 0.2, 21.6 - l, 2.8)], '#4d5266', 0.8, w=0.45); o = A(x + 0.2, 16.6 - l, 2.8); F = '#454b63'; k = 0.86; q = lambda *v: o + A(*v) * k; g.posa(g.nom('b_'), torn([(0, -3.0), (2.0, -3.0), (2.3, -2.6), (1.9, -2.1), (0, -2.0)], o), F, w=0.62, brill=0.35, res=0.14); g.posa(g.nom('b_'), torn([(0, 1.8), (2.3, 1.8), (2.4, 2.1), (1.4, 3.0), (0.7, 3.5), (0.6, 4.2), (0, 4.3)], o), F, w=0.62, brill=0.35, res=0.14); [g.posa(g.nom('b_'), con(o + A(1.75 * np.sin(a), -2.2, 1.75 * np.cos(a)), o + A(1.75 * np.sin(a), 1.9, 1.75 * np.cos(a)), 0.2, 0.2), F, w=0.42, res=0.12) for a in np.arange(5) * 1.257 + 0.3]; g.posa(g.nom('v_'), torn([(0, -2.0), (0.5, -2.0), (0.42, -0.6), (0, -0.5)], o), '#1c1f2c', w=0.4, res=0.12); g.posa(g.nom('v_'), ovoide(o + A(0, -0.3, 0), (0.18, 0.4, 0.18)), '#5f7bd0', w=0, emet=0.9, res=0.08); [g.glow(o + A(0.3 * j, 0.6 + 1.6 * j, 0), 1.5 + 0.5 * j, '#8fa0d0', 0.12) for j in range(3)]
    return g

def gravat():
    """Un ull gravat que et segueix."""
    g = P_('fons', 41); c = A(0, 12.6, 0.6); a, b = g.pedra(0.9); g.paret(cares(rugos(torn([(0, -1), (8.2, -1), (8.6, 0.2), (8.0, 0.9), (0, 0.9)], c, rot((1, 0, 0), 90)), 0.1, 1.6, 4), 2.2, 0.2, 5, bloc=True), a, w=0.8, res=0.22, pell=g.pellparet(a, b, 6)); q = lambda x, y: c + A(x, y, 1.05); C = '#9dbeff'; t = np.linspace(-1, 1, 24)
    [g.raya([q(6.4 * u, s_ * 3.3 * (1 - u * u)) for u in t], 0.75, marge=2, c=C) for s_ in (-1, 1)]; g.raya([q(2.2 * np.cos(a), 2.2 * np.sin(a)) for a in np.linspace(0, 6.28, 30)], 0.7, marge=2, c=C); g.raya([q(0, y) for y in np.linspace(-1.3, 1.3, 6)], 1.2, marge=2, c=C); [g.raya([q(np.sin(a) * r, np.cos(a) * r) for r in np.linspace(5.2, 6.9, 5)], 0.6, marge=2, c=C) for a in np.radians((-50, -25, 0, 25, 50))]; g.raya([q(0, y) for y in np.linspace(-4.6, -7.0, 5)], 0.7, marge=2, c=C); g.glow(c + A(0, 0, 1), 9.5, '#8fb4ff', 0.36); return g

FA = dict(ninxol=ninxol, cadenes=cadenes, estendard=estendard, cara=cara, bolets=bolets, forn=forn, eines=eines, agata=agata, drusa=drusa, serres=serres, prestatge=prestatge, manometre=manometre, quadre=quadre, finestra=finestra, campaneta=campaneta, escut=escut, pell=pell_, vena=vena, penjador=penjador, fanals=fanals, gravat=gravat)
def fes(v): return FA[v]()
NOMS = {'paret_ninxol': 'ninxol', 'paret_cadenes': 'cadenes', 'paret_estendard': 'estendard', 'paret_cara': 'cara', 'paret_bolets': 'bolets', 'paret_forn': 'forn', 'paret_eines': 'eines', 'paret_agata': 'agata', 'paret_drusa': 'drusa', 'paret_serres': 'serres', 'paret_prestatge': 'prestatge', 'paret_manometre': 'manometre', 'paret_quadre': 'quadre', 'paret_finestra': 'finestra', 'paret_campaneta': 'campaneta', 'paret_escut': 'escut', 'paret_pell': 'pell', 'paret_vena': 'vena', 'paret_penjador': 'penjador', 'paret_fanals': 'fanals', 'paret_gravat': 'gravat'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
