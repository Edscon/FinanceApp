# Icones (13): la resta de troballes de L'Eixam. Les poc comunes fan alguna cosa quan passa una altra; les rares ataquen, cada una amb
# el color de la seva mena; i les llegendàries canvien la nit sencera.
from peces import *
from fig_icones import *
import fig_icones as I
from fig_icones2 import xispes, ona, clivellar
from fig_icones11 import llisa

CUIR, CUIR2 = '#8a5434', '#4e2c1e'
ROV, ROV2 = '#a8683c', '#5c3222'


def fes(v):
    g = fig(U={'clau': 34, 'corn': 32, 'mirall': 32, 'petard': 32, 'navalla': 30, 'ploma': 30}.get(v, 28)); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z); gir = lambda a: B @ rot((0, 0, 1), a)
    if v == 'clau':           # una clau vella i rovellada, amb l'anella de trèvol: no se sap de quin pany era
        T = gir(38); o = q(-2.6, 4.6); f = lambda x, y, z=0.0: o + T @ A(x, y, z); pel = lambda V, N: (lambda a, m: a + (hexa('#8d95a3') - a) * m)(taques(ROV, ROV2, 2.0, 0.3, 4)(V, N), 0.75 * st(0.30, 0.46, soroll3(V / 2.2, 8))[:, None])
        g.posa('ti', con(f(0, -2.6), f(0, -18.8), 1.45, 1.35), ROV, w=1.55, res=0.12, brill=0.4, pell=pel)
        g.posa('de', U(placa([(0.4, -18.6), (0.4, -11.8), (5.0, -11.8), (5.0, -13.6), (3.2, -13.8), (3.2, -14.8), (5.6, -14.8), (5.6, -16.6), (3.2, -16.8), (3.2, -18.6)], 0.9, o, T, r=0.15)), ROV, w=1.5, res=0.11, brill=0.4, pell=pel)
        g.posa('an', U(*[treu(torn([(0, -1.1), (3.7, -1.1), (3.7, 1.1), (0, 1.1)], f(x, y), T @ rot((1, 0, 0), 90), r=0.2), con(f(x, y, -4), f(x, y, 4), 1.75, 1.75)) for x, y in ((-3.5, 1.2), (3.5, 1.2), (0, 6.2))], k=0.3), ROV, w=1.6, res=0.13, brill=0.4, pell=pel)
        for y in (-3.4, -5.4): g.posa('v%d' % int(-y), torn([(0, -0.7), (2.1, -0.7), (2.4, 0), (2.1, 0.7), (0, 0.7)], f(0, y), T), ROV, w=1.2, res=0.1, brill=0.5, pell=pel)
    elif v == 'ploma':        # una ploma de garsa: blanca per dins, i negra amb aquell blau que només es veu quan li toca la llum
        T = gir(-34); o = q(-7.0, -9.6); f = lambda x, y, z=0.0: o + T @ A(x, y, z); E = [(0.2, 3.0), (3.4, 4.6), (5.2, 9.2), (5.4, 14.0), (3.9, 18.8), (0.8, 23.4)]; D = [(-0.2, 3.0), (-3.6, 5.2), (-4.9, 9.2), (-4.5, 14.4), (-2.6, 19.2), (0.4, 23.2)]
        def negre(V, N): u = (V - o) @ T; return taques('#33415f', '#191a28', 2.2, 0.26, 4, 0.2, (0.6, 1.6, 1))(V, N) * (1 - (k := (0.65 * st(0.45, 1.0, np.sin(u[:, 1] * 0.55 + u[:, 0] * 0.5)))[:, None])) + hexa('#3f7fc4') * k
        g.posa('ne', placa(llisa([(0.1, 2.6)] + E[1:] + [(0.2, 12.0)], [0, 5, 6]), 0.7, f(0, 0, -0.1), T, r=0.15), '#26283a', w=1.6, res=0.12, brill=0.6, pell=negre)
        g.posa('bl', placa(llisa([(0.0, 2.8), (0.2, 12.0), (0.4, 22.8)] + D[1:5][::-1], [0, 2]), 0.7, f(0, 0, 0.1), T, r=0.15), '#efeae0', w=1.5, res=0.12, pell=lambda V, N: (lambda a, m: a + (hexa('#22263a') - a) * m)(taques('#f4f0e6', '#bfb8ae', 2.4, 0.28, 5, 0.16, (0.6, 1.6, 1))(V, N), st(16.6, 18.4, ((V - o) @ T)[:, 1])[:, None]))
        g.posa('ra', tubm(corba(np.array([f(-0.7, -4.6, 0.6), f(0, 2.6, 0.9), f(0.3, 12.0, 1.0), f(0.5, 22.4, 0.8)]), pas=9), np.linspace(0.75, 0.2, 28), 8), '#e6dcc6', w=0.85, brill=0.4)
        for x, y, s in ((4.6, 8.0, 1), (5.0, 12.6, 1), (4.0, 16.6, 1), (-4.2, 8.4, -1), (-4.2, 13.0, -1), (-2.9, 17.0, -1)): g.raya([f(0.3 * s, y - 2.6, 1.0), f(x * 0.96, y, 0.8)], 0.45, marge=0.9)
    elif v == 'abrulls':      # abrulls: quatre punxes de ferro que, caiguin com caiguin, sempre en tenen una cap amunt
        def abrull(n, c, k, a, s):
            R = B @ rot((0, 0, 1), a) @ rot((0, 1, 0), 18); D = [R @ A(0, 1, 0.12), R @ A(-0.92, -0.40, 0.30), R @ A(0.90, -0.44, 0.36), R @ A(0.05, -0.36, -0.95)]; c = np.asarray(c, float)
            g.posa(n, U(esfera(c, 2.6 * k), *[con(c, c + d / np.linalg.norm(d) * L * k, 2.75 * k, 0.15) for d, L in zip(D, (9.6, 9.0, 8.8, 5.0))], k=0.5 * k), AC, w=1.6, res=0.12, brill=0.75, pell=lambda V, N: (lambda o, m: o + (hexa('#9c5a38') - o) * m)(metall('#b9c1ce', AC2, s)(V, N), 0.6 * st(0.34, 0.5, soroll3(V / 1.8, s + 5))[:, None]))
            for d, L in zip(D[:3], (9.6, 9.0, 8.8)): d = d / np.linalg.norm(d); g.raya([c + d * L * u * k + B @ A(-0.25 * k, 0.25 * k, (2.75 * (1 - u)) * k + 0.2) for u in (0.3, 0.55, 0.82)], 0.42, marge=0.9)
        abrull('b', q(5.4, 3.6, -6), 0.80, -26, 3); abrull('a', q(-2.8, -2.6, 2), 1.08, 10, 5)
    elif v == 'corn':         # un corn de caça: banya clara, la boca i el broquet de llautó, i el cordó de penjar-lo
        P = corba(np.array([q(-11.0, 8.0, -4.0), q(-10.2, 1.8, -3.0), q(-6.0, -4.4, -1.4), q(0.4, -6.0, 1.2), q(5.4, -2.6, 5.2), q(7.0, 0.8, 9.2)]), pas=10); m = len(P); t = np.linspace(0, 1, m); W = 0.95 + 4.5 * t ** 1.35
        pell = lambda V, N: (lambda j, o: o + (hexa('#5b3a28') - o) * (0.85 * st(0.42, 0.05, t[j] + 0.10 * soroll3(V / 2.2, 6)))[:, None])(np.linalg.norm(V[:, None] - P[None], axis=2).argmin(1), taques('#ecd9b0', '#b98f58', 2.8, 0.3, 4)(V, N))
        g.posa('co', tubm(P[:-3], W[:-3], 18), '#e2cc9c', w=1.65, brill=0.5, pell=pell); D = lambda i: (P[min(i + 1, m - 1)] - P[i - 1]) / np.linalg.norm(P[min(i + 1, m - 1)] - P[i - 1])
        e = D(m - 1); g.posa('bo', treu(comu(con(P[-1] - e * 1.2, P[-1] + e * 2.6, 5.2, 7.0), pla(P[-1] + e * 1.8, e)), con(P[-1] - e * 0.6, P[-1] + e * 5.0, 3.8, 8.6)), OR, w=1.55, res=0.13, brill=0.8, pell=metall(OR, OR2)); g.posa('bd', ovoide(P[-1] - e * 0.4, (5.0, 0.4, 5.0), base(e)), '#2a1712', w=0, pla=1, res=0.13)
        for i, j in enumerate((14, 31)): g.posa('an%d' % i, con(P[j] - D(j) * 0.9, P[j] + D(j) * 0.9, W[j] + 0.42, W[j] + 0.5), OR, w=1.25, res=0.11, brill=0.8, pell=metall(OR, OR2, 5))
        e = D(1); g.posa('br', U(con(P[0] + e * 1.2, P[0] - e * 1.6, 1.4, 1.1), con(P[0] - e * 1.6, P[0] - e * 2.8, 1.1, 1.9), k=0.3), OR, w=1.3, res=0.1, brill=0.8, pell=metall(OR, OR2))
        g.posa('cd', tubm(corba(np.array([P[14] + q(0, 1.2, 0), q(-6.4, 4.6, -3), q(-2.6, 8.6, -3), q(0.4, 5.0, -2), P[31] + q(-0.6, 3.0, 0)]), pas=9), 0.66, 8), VE, w=1.1, pell=taques(VE, VE2, 1.6, 0.3, 4))
        for i, (r, a0, a1) in enumerate(((3.4, 44, 104), (6.0, 48, 100))): ona(g, 'o%d' % i, q(9.0, 4.6, 0), r + 4.6, '#ffe6b0', a0 - 14, a1 - 14, 0.6)
    elif v == 'cinyell':      # un cinyell de cuir cordat: la sivella grossa al davant i un forat fet de més
        g = fig(gir=-16, cap=24, U=32); B = g.R.T; c = A(0, 1.6, 0); r = 9.4; pel = taques(CUIR, CUIR2, 2.4, 0.28, 4)
        g.posa('ci', aro(c, r - 0.9, r + 0.25, 3.3, None, 0.3), CUIR, w=1.65, res=0.15, pell=pel, rev=CUIR2)
        for i, y in enumerate((-2.6, 2.6)): g.raya([c + A(np.sin(a) * (r + 0.3), y, np.cos(a) * (r + 0.3)) for a in np.linspace(-1.5, 1.5, 21)], 0.36, marge=0.9)
        an = lambda a, y, d=0.0: c + A(np.sin(a) * (r + d), y, np.cos(a) * (r + d)); s0 = -0.12; R = base((0, 1, 0), A(np.sin(s0), 0, np.cos(s0))); h = an(s0, 0, 1.0)
        g.posa('si', treu(placa([(-4.6, -5.0), (-4.6, 5.0), (4.6, 5.0), (4.6, -5.0)], 0.95, h, R, r=0.9), placa([(-2.5, -3.1), (-2.5, 3.1), (2.5, 3.1), (2.5, -3.1)], 4, h, R, r=0.4)), OR, w=1.6, res=0.13, brill=0.8, pell=metall('#e6b450', OR2))
        g.posa('pu', con(h + R @ A(-3.4, 0, 1.0), h + R @ A(4.4, 0, 1.2), 0.75, 0.6), OR3, w=1.2, res=0.1, brill=0.8)
        P = [an(0.36, 0.2, 0.5), an(0.72, -0.6, 1.3), an(1.02, -2.6, 2.4), an(1.12, -6.4, 3.0), an(1.10, -9.8, 3.2)]; C = corba(np.array(P), pas=8); G = np.stack([C + A(0, 0, 0) + np.stack([B[:, 0] * 2.5 * k * (1 if i < len(C) - 5 else (len(C) - i) / 5) for i in range(len(C))]) for k in np.linspace(-1, 1, 7)], 1); g.posa('pe', graella(G), CUIR, w=1.55, pell=taques('#9a6040', CUIR2, 2.2, 0.28, 6), rev=CUIR)
        for i, a in enumerate((0.52, -0.62, -0.92, -1.2)): e = A(np.sin(a), 0, np.cos(a)); g.posa('f%d' % i, ovoide(an(a, 0, 0.55 if i else 0.9), (0.62, 0.62, 0.3), base((0, 1, 0), e)), '#1f120e', w=0, res=0.07)
    elif v == 'mirall':       # un mirall de mà trencat: a cada tros s'hi veu una cosa diferent
        T = gir(-26); c = q(2.0, 3.6); f = lambda x, y, z=0.0: c + T @ A(x, y, z); el = lambda a, b, n=36: [(a * np.cos(t), b * np.sin(t)) for t in np.linspace(0, 2 * np.pi, n, endpoint=False)]
        g.posa('ma', torn([(0, -20.0), (1.3, -19.6), (2.2, -18.0), (1.3, -15.8), (1.5, -12.4), (2.4, -9.6), (0, -9.0)], c, T), '#8c6fc0', w=1.55, res=0.12, brill=0.6, pell=taques('#9a7ed0', '#563f86', 2.2, 0.3, 4))
        g.posa('ma2', placa(el(8.0, 9.4), 1.1, c, T, r=0.4), '#8c6fc0', w=1.65, res=0.14, brill=0.6, pell=taques('#9a7ed0', '#563f86', 2.4, 0.3, 5)); g.posa('ce', treu(placa(el(7.0, 8.4), 0.6, f(0, 0, 1.1), T, r=0.2), placa(el(6.1, 7.5), 4, f(0, 0, 1.1), T)), OR, w=1.0, res=0.12, brill=0.8, pell=metall(OR, OR2))
        X = [(0.8, 1.0)]; V_ = [(6.2 * np.cos(t), 7.6 * np.sin(t)) for t in np.radians((18, 74, 122, 176, 232, 292, 338))]; tons = ('#d7f1f8', '#8fc3d8', '#b9e2ee', '#6fa6c2', '#e9fbff', '#9fd0e2', '#7fb4cc')
        for i in range(7):
            a, b = np.array(V_[i]), np.array(V_[(i + 1) % 7]); m_ = (a + b) / 2; m_ = m_ / np.hypot(m_[0] / 6.2, m_[1] / 7.6); o = np.array(X[0]); k = (o + a + b) / 3; P = [tuple(k + (np.array(p) - k) * 0.94) for p in (o, a, m_, b)]
            if i == 5: continue   # aquest tros ja ha caigut
            g.posa('v%d' % i, placa(P, 0.4, f(0, 0, 1.25), T @ rot((0, 1, 0), (6, -5, 4, -6, 5, 0, -4)[i]) @ rot((1, 0, 0), (3, -4, 5, -3, 4, 0, -5)[i]), r=0.03), tons[i], w=0.75, res=0.1, brill=1.0, emet=0.18)
        g.posa('fo', placa(el(6.2, 7.6), 0.3, f(0, 0, 0.7), T), '#20202c', w=0, res=0.14, pla=1); g.posa('ca', placa([(-2.4, -1.6), (0.2, 2.8), (2.6, -0.6), (0.8, -2.6)], 0.45, q(9.6, -8.6, 2), gir(20), r=0.03), '#d7f1f8', w=1.3, res=0.09, brill=1.0, emet=0.2)
        g.raya([f(-4.2, 4.6, 1.9), f(-3.0, 5.8, 1.9)], 0.5, marge=0.9); g.glow(c + q(0, 0, 4), 8, '#bfeaff', 0.25)
    elif v == 'petard':       # un petard de paper vermell amb la metxa encesa: queda un pam
        T = gir(28); c = q(-1.6, -2.4); f = lambda x, y, z=0.0: c + T @ A(x, y, z); pel = lambda V, N: (lambda y, o: np.where(((np.abs(y - 5.2) < 1.25) | (np.abs(y + 5.4) < 1.25))[:, None], taques('#f2d79a', '#c79a52', 2.0, 0.3, 5)(V, N), o))(((V - c) @ T)[:, 1], taques('#d8323e', '#8e1a2c', 2.6, 0.28, 4)(V, N))
        g.posa('co', torn([(0, -8.6), (4.3, -8.6), (4.8, -8.0), (4.8, 7.6), (4.3, 8.2), (3.4, 8.2), (3.0, 7.4), (0, 7.4)], c, T), VE, w=1.7, res=0.14, brill=0.35, pell=pel); g.posa('ta', ovoide(f(0, 7.6, 0), (3.1, 0.5, 3.1), T), '#3a2320', w=0.6, res=0.1)
        g.raya([f(-1.6, -3.4, 4.6), f(-1.2, -0.2, 4.7), f(-1.7, 3.0, 4.6)], 0.42, marge=0.9); P = corba(np.array([f(0, 7.4, 0), f(0.4, 10.2, 0.6), q(-2.6, 10.0, 1), q(1.2, 9.4, 1.4), q(4.4, 11.0, 1.6)]) if 0 else np.array([f(0, 7.4, 0), f(0.2, 10.0, 0.8), f(-2.4, 12.4, 1.0), f(-5.6, 12.6, 1.0)]), pas=9)
        P = corba(np.array([f(0, 7.4, 0), f(0.2, 9.8, 0.8), f(2.0, 11.6, 1.0), f(5.2, 11.4, 1.0)]), pas=9); g.posa('me', tubm(P, 0.72, 8), '#d9c79e', w=1.1, pell=taques('#e0cfa6', '#8d774e', 1.0, 0.36, 3)); p = P[-1]
        g.posa('es', placa(estel(7, 4.6, 1.9, 80), 0.5, p + B @ A(0.6, 0, 1), B, r=0.05), '#ffd45a', w=1.0, res=0.09, emet=1); g.posa('et', placa(estel(6, 2.5, 1.2, 100), 0.4, p + B @ A(0.6, 0, 1.8), B, r=0.05), '#fff8e0', w=0, res=0.08, emet=1); g.glow(p + B @ A(0, 0, 3), 9, '#ffa63c', 0.6)
    elif v == 'neu':          # una bola de neu de vidre: a dins hi neva sempre, damunt d'un arbre sec i d'una làpida
        c = q(0, 2.4); d = lambda x, y, z=0.0: c + B @ A(x, y, z); r = 8.8
        g.posa('fo', ovoide(d(0, 0, -1.6), (r, r, 1.6), B), '#2f5f8c', w=1.3, res=0.15, emet=0.35, pell=lambda V, N: (lambda y: hexa('#1d3a66') + (hexa('#7fc0e4') - hexa('#1d3a66')) * st(6.5, -5.0, y)[:, None])((V - c) @ B[:, 1]))
        g.posa('ne', comu(U(ovoide(d(0, -7.0, 0.2), (8.4, 3.8, 2.4), B), ovoide(d(-3.6, -4.6, 0.4), (4.0, 1.9, 2.0), B), k=0.8), ovoide(d(0, 0, 0), (r - 0.3, r - 0.3, 4.0), B)), '#f4fbff', w=0.9, res=0.12, emet=0.3, pell=taques('#ffffff', '#b5d6ee', 2.2, 0.34, 4))
        g.posa('ar', U(tub([d(-3.2, -4.2, 0.8), d(-3.0, -0.8, 1.0), d(-2.2, 2.0, 1.0)], [0.95, 0.7, 0.4], k=0.3), con(d(-3.0, -0.6, 1.0), d(-5.6, 2.2, 1.0), 0.5, 0.15), con(d(-2.8, 0.4, 1.0), d(0.2, 2.8, 1.0), 0.42, 0.14), con(d(-4.4, 0.9, 1.0), d(-4.2, 3.4, 1.0), 0.3, 0.1), k=0.25), '#241c26', w=0.5, res=0.08)
        g.posa('la', placa(llisa([(-1.6, -2.2), (-1.6, 0.8), (0, 2.2), (1.6, 0.8), (1.6, -2.2)], [0, 4]), 0.6, d(3.4, -3.0, 1.2), gir(-5), r=0.12), PE, w=0.85, res=0.09, pell=taques(PE, PE2, 1.6, 0.3, 4)); g.posa('ln', ovoide(d(3.3, -0.9, 1.4), (1.6, 0.5, 0.8), gir(-5)), '#ffffff', w=0.4, res=0.08, emet=0.3)
        for i, (x, y, k) in enumerate(((-5.8, 4.6, 0.52), (-1.4, 5.8, 0.6), (2.6, 4.6, 0.5), (5.8, 2.0, 0.55), (1.2, 1.2, 0.5), (4.6, 6.0, 0.42), (-6.6, 0.6, 0.45), (-3.6, 7.0, 0.42), (6.6, -1.6, 0.42))): g.posa('f%d' % i, esfera(d(x, y, 1.8), k), '#ffffff', w=0, res=0.07, emet=1)
        g.posa('vo', tubm(np.array([d(r * np.cos(t), r * np.sin(t), 0.2) for t in np.linspace(0, 2 * np.pi, 57)]), 0.72, 8), '#c9ecfa', w=1.45, brill=1.0, emet=0.35)
        g.posa('l1', tubm(np.array([d(6.9 * np.cos(t), 6.9 * np.sin(t), 2.6) for t in np.radians(np.linspace(112, 168, 12))]), 0.75 * np.sin(np.linspace(0.15, np.pi - 0.15, 12)) + 0.1, 8), '#ffffff', w=0, emet=1, ombra=0); g.posa('l2', tubm(np.array([d(6.9 * np.cos(t), 6.9 * np.sin(t), 2.6) for t in np.radians(np.linspace(-44, -14, 9))]), 0.45 * np.sin(np.linspace(0.15, np.pi - 0.15, 9)) + 0.08, 8), '#d6f2ff', w=0, emet=1, ombra=0)
        g.posa('ba', torn([(0, -12.6), (8.0, -12.6), (8.5, -11.8), (7.9, -10.6), (6.9, -9.6), (6.6, -7.4), (6.0, -6.4), (0, -6.4)], A(0, 2.0, 0)), FU, w=1.6, res=0.15, pell=fusta(4, eix=(3.0, 0.7, 3.0))); h, nn = toca(torn([(0, -12.6), (8.0, -12.6), (8.5, -11.8), (7.9, -10.6), (6.9, -9.6), (6.6, -7.4), (6.0, -6.4), (0, -6.4)], A(0, 2.0, 0)), q(0, -7.4, 0), B @ A(0, 0, -1)); g.posa('pl', caixa(h, (2.6, 0.95, 0.4), 0.2, B), OR, w=0.9, res=0.09, brill=0.8, pell=metall(OR, OR2)); g.glow(c + q(0, 0, 5), 10.5, '#9fdcff', 0.4)
    elif v == 'ampolla':      # un llamp dins d'una ampolla tapada amb cera: no para de provar de sortir
        T = gir(-10); c = q(0, -0.6); f = lambda x, y, z=0.0: c + T @ A(x, y, z); M = [(5.4, -11.4), (6.9, -9.8), (7.1, -2.2), (6.0, 1.8), (3.0, 4.6), (2.4, 6.2), (2.4, 9.0)]; P = [(-x, y) for x, y in M] + [(x, y) for x, y in M[::-1]]
        g.posa('fo', placa(llisa(P, [0, 6, 7, 13]), 1.2, f(0, 0, -1.4), T, r=0.4), '#3b2f78', w=1.3, res=0.14, emet=0.35, pell=lambda V, N: (lambda y: hexa('#2a2158') + (hexa('#8d6ff0') - hexa('#2a2158')) * (np.exp(-((y + 3.5) / 5.0) ** 2))[:, None])(((V - c) @ T)[:, 1]))
        L = [(0.9, 4.6), (-4.0, -3.6), (-0.6, -3.2), (-2.6, -10.2), (4.8, -1.4), (1.3, -1.7), (3.6, 4.6)]; g.posa('ll', placa(L, 0.7, f(0, 0, 0.6), T, r=0.08), '#f1eaff', w=0.9, res=0.1, emet=1); g.glow(f(0.4, -3, 2), 8.5, '#b18cff', 0.75)
        for i, L_ in enumerate(([(-5.4, 0.2), (-3.8, -1.0), (-4.6, -2.4), (-3.2, -3.4)], [(5.4, -4.4), (4.2, -5.6), (5.2, -7.0), (3.8, -8.4)])): g.posa('es%d' % i, tubm(np.array([f(x, y, 1.0) for x, y in L_]), 0.32, 6), '#d9c8ff', w=0, emet=1, ombra=0)
        g.posa('vo', tubm(np.array([f(x, y, 0) for x, y in corba(np.array(P[:7]), pas=7)]), 0.74, 8), '#cbbcff', w=1.45, brill=1.0, emet=0.3); g.posa('vd', tubm(np.array([f(x, y, 0) for x, y in corba(np.array(P[7:]), pas=7)]), 0.74, 8), '#cbbcff', w=1.45, brill=1.0, emet=0.3); g.posa('vb', con(f(-5.4, -11.4), f(5.4, -11.4), 0.8, 0.8), '#cbbcff', w=1.45, brill=1.0, emet=0.3, res=0.1)
        g.posa('lx', tubm(np.array([f(-5.2, y, 1.4) for y in np.linspace(-8.4, -2.0, 9)]), 0.55 * np.sin(np.linspace(0.2, np.pi - 0.2, 9)) + 0.1, 8), '#ffffff', w=0, emet=1, ombra=0); g.posa('co', torn([(0, 7.4), (3.3, 7.4), (3.6, 8.6), (3.2, 9.8), (2.6, 10.4), (2.3, 12.4), (0, 12.8)], c, T), VE, w=1.5, res=0.11, brill=0.7, pell=taques('#c93a44', VE2, 2.0, 0.3, 4))
        g.posa('ca', U(con(f(2.9, 8.2, 1.2), f(3.1, 5.6, 1.4), 0.8, 0.7), esfera(f(3.1, 5.2, 1.4), 0.95), k=0.3), '#c93a44', w=1.0, res=0.09, brill=0.7)
    elif v == 'bolet':        # un bolet sec i arrugat que encara escup: el barret verdós, les berrugues clares i les espores
        g = fig(gir=-14, cap=6, U=32); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z); T = rot((0, 0, 1), 9); c = A(0.4, 1.4, 0)
        g.posa('pe', rugos(tub([(-1.8, -12.0, 0), (-0.6, -6.6, 0), (0.0, -0.4, 0)], [3.7, 2.4, 2.7], k=0.8), 0.16, 1.1, 3), '#e6dcbc', w=1.55, res=0.13, pell=taques('#efe6c8', '#a89a72', 2.2, 0.3, 4, 0.14, (0.6, 1.8, 0.6)))
        g.posa('fa', torn([(0, -5.0), (3.0, -5.6), (5.2, -4.6), (3.6, -3.6), (0, -3.2)], (-0.2, 0.0, 0), T, ang=lambda a, r, y: 1 + 0.10 * np.cos(9 * a)), '#d6cba6', w=1.1, res=0.11, pell=taques('#e2d8b4', '#a3976e', 1.6, 0.3, 5))
        s = rugos(torn([(0, -1.2), (6.4, -1.8), (9.8, -3.0), (11.0, -2.0), (10.0, 1.2), (7.2, 5.4), (3.6, 8.4), (0, 9.4)], c, T, ang=lambda a, r, y: 1 + 0.03 * np.cos(7 * a + 0.6)), 0.22, 1.5, 5)
        g.posa('ba', s, '#7fae3a', w=1.7, res=0.15, brill=0.5, pell=lambda V, N: (lambda o, m: o + (hexa('#3f5a2c') - o) * m)(taques('#a2cf4a', '#5d8a2c', 2.8, 0.28, 4)(V, N), 0.8 * st(1.2, -2.6, ((V - c) @ T)[:, 1])[:, None]))
        for i, (x, y, r) in enumerate(((-5.4, 4.2, 1.45), (-0.8, 6.4, 1.25), (3.4, 4.0, 1.6), (-1.6, 1.8, 1.7), (7.0, 1.0, 1.15), (-7.8, 0.4, 1.0), (2.4, 8.6, 0.8))): h, n = toca(s, q(x + 0.6, y + 0.6, 0), B @ A(0, 0, -1)); g.posa('b%d' % i, rugos(ovoide(h, (r, r * 0.9, 0.6), base((0, 1, 0.1), n)), 0.1, 0.5, i), '#f1efc4', w=0.8, res=0.08)
        for i, (x, y, r) in enumerate(((-9.6, 8.4, 0.95), (-6.0, 11.0, 0.75), (9.2, 8.4, 0.9), (6.2, 11.0, 0.65), (7.4, -6.6, 0.85), (-6.8, -6.4, 0.75))): g.posa('e%d' % i, esfera(q(x, y, 2), r), '#d3f07a', w=0.7, res=0.07, emet=1)
        g.glow(q(0, 4, 5), 12, '#a2dc4e', 0.4)
    elif v == 'navalla':      # una navalla de barber mig oberta: el mànec d'os i la fulla, amb el tall vermell
        c = q(-7.6, -5.4); M = gir(-66); L = gir(-8); f = lambda x, y, z=0.0: c + L @ A(x, y, z); h = lambda x, y, z=0.0: c + M @ A(x, y, z)
        g.posa('ma', placa(llisa([(-1.7, -2.4), (1.7, -2.4), (2.2, 3.6), (1.5, 11.0), (2.4, 18.4), (0.2, 20.6), (-2.0, 18.8), (-1.5, 11.0), (-1.9, 3.6)], [0, 1]), 1.0, c + B @ A(0, 0, -1.0), M, r=0.35), BO, w=1.65, res=0.13, brill=0.5, pell=taques('#efe4c8', '#a98c62', 2.6, 0.3, 4))
        F = [(-1.4, -1.6), (-1.7, 3.8), (-2.6, 5.2), (-2.6, 17.4), (-1.2, 18.6), (3.6, 18.0), (3.9, 5.6), (1.5, 3.8), (1.3, -1.6)]; vermell = lambda V, N: (lambda u, o: o + (hexa('#ff5468') - o) * (st(2.0, 2.9, u[:, 0] + 0.5 * soroll3(V * 0.8, 4)) * st(4.6, 6.0, u[:, 1]))[:, None])((V - c) @ L, metall('#dfe5ee', AC, 5)(V, N))
        g.posa('fu', placa(F, 0.95, c + B @ A(0, 0, 0.6), L, r=0.08, bisell=0.45), AC3, w=1.6, res=0.12, brill=0.8, pell=vermell); g.raya([f(-1.5, 6.4, 1.6), f(-1.5, 16.6, 1.6)], 0.42, marge=0.9)
        g.posa('pi', esfera(c + B @ A(0, 0.4, 1.4), 1.15), OR, w=1.1, res=0.09, brill=0.8); g.posa('pj', esfera(h(0.1, 17.8, 0.2), 0.85), OR, w=0.9, res=0.08, brill=0.8)
        for i, (x, y, r) in enumerate(((5.8, 4.2, 1.35), (8.4, 0.2, 0.95))): g.posa('g%d' % i, U(esfera(q(x, y, 1), r), con(q(x, y, 1), q(x - r * 0.3, y + r * 2.3, 1), r * 0.8, 0.12), k=0.5), '#e0253c', w=1.15, res=0.09, brill=0.7, emet=0.3)
        g.glow(f(3.0, 12, 4), 8, '#ff5468', 0.3)
    elif v == 'capsa':        # una capseta mal tancada: alguna cosa blavosa hi respira i ja en treu el nas
        g = fig(gir=-22, cap=16, U=32); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z); pel = taques('#6b4668', '#3a2440', 2.2, 0.28, 4, 0.12, (3.0, 0.6, 1))
        g.posa('ba', treu(caixa((0, -7.4, 0), (9.0, 4.4, 6.2), 0.4), caixa((0, -4.0, 0), (7.8, 3.4, 5.0), 0.2)), '#6b4668', w=1.65, res=0.15, pell=pel); g.posa('ll', caixa((0, -4.6, 0), (7.7, 0.5, 4.9), 0.1), '#baffef', w=0, res=0.16, emet=1)
        R = rot((1, 0, 0), -52); o = A(0, -2.8, -6.2); t = lambda x, y, z: o + R @ A(x, y, z); g.posa('ta', caixa(t(0, 1.3, 6.2), (9.4, 1.4, 6.5), 0.45, R), '#6b4668', w=1.65, res=0.15, pell=pel)
        for s in (-1, 1):
            g.posa('ca%d' % s, caixa((s * 8.4, -7.4, 5.7), (1.25, 4.7, 1.15), 0.25), AC, w=1.15, res=0.11, brill=0.7, pell=metall()); g.posa('cb%d' % s, caixa(t(s * 8.6, 1.3, 12.0), (1.4, 1.7, 1.2), 0.3, R), AC, w=1.15, res=0.11, brill=0.7, pell=metall())
        g.posa('pa', caixa((0, -6.0, 6.5), (1.9, 1.9, 0.5), 0.3), OR, w=1.15, res=0.1, brill=0.8, pell=metall(OR, OR2)); g.posa('po', esfera((0, -6.1, 7.0), 0.6), NEG, w=0, res=0.07, pla=1)
        L = corba(np.array([(-1.0, -4.6, 3.4), (3.4, -2.0, 5.0), (3.0, 2.6, 6.0), (-2.6, 5.0, 6.0), (-2.4, 9.4, 6.0), (2.2, 11.8, 6.0)], float), pas=9); r = np.interp(np.linspace(0, 1, len(L)), [0, 0.2, 0.45, 0.75, 1], [2.6, 3.2, 2.9, 1.7, 0.15])
        C = [A(*(q(x, y, z))) for x, y, z in L]; g.posa('es', U(*[con(C[i], C[i + 1], r[i], r[i + 1]) for i in range(len(C) - 1)], k=0.6), '#5cf0d8', w=1.45, res=0.13, emet=0.6, brill=0.4, pell=taques('#8dfbe6', '#2bb5a6', 2.6, 0.32, 4)); g.glow(q(0, 2, 7), 11, '#4fe6cf', 0.55)
        for i, (x, y, k) in enumerate(((7.6, 6.4, 0.85), (-7.4, 7.6, 0.7), (6.0, 11.0, 0.6))): g.posa('p%d' % i, esfera(q(x, y, 4), k), '#a6ffee', w=0.6, res=0.07, emet=1)
    elif v == 'doblefons':    # un cofre que a dins en porta un altre, i aquest encara és ple
        g = fig(gir=-20, cap=22, U=33); B = g.R.T; pel = fusta(3); q = lambda x, y, z=0.0: B @ A(x, y, z)
        g.posa('ba', treu(caixa((0, -6.8, 0), (10.6, 4.6, 7.2), 0.5), caixa((0, -3.2, 0), (9.4, 4.4, 6.0), 0.2)), FU, w=1.65, res=0.16, pell=pel)
        R = rot((1, 0, 0), -66); o = A(0, -2.2, -7.2); t = lambda x, y, z: o + R @ A(x, y, z); ta = comu(con(t(-10.6, 0, 7.2), t(10.6, 0, 7.2), 7.2, 7.2), pla(t(0, 0, 0), -R[:, 1])); ta = comu(ta, comu(pla((10.6, 0, 0), (1, 0, 0)), pla((-10.6, 0, 0), (-1, 0, 0)))); g.posa('ta', treu(ta, comu(con(t(-9.2, 0, 7.2), t(9.2, 0, 7.2), 5.8, 5.8), comu(pla((9.2, 0, 0), (1, 0, 0)), pla((-9.2, 0, 0), (-1, 0, 0))))), FU, w=1.65, res=0.17, pell=fusta(5))
        for i, x in enumerate((-8.2, 8.2)): g.posa('f%d' % i, caixa((x, -6.8, 0.3), (1.3, 4.9, 7.5), 0.25), AC, w=1.2, res=0.15, brill=0.6, pell=metall())
        g.posa('lb', caixa((0, -2.6, 0), (9.0, 0.5, 5.6), 0.1), '#ffcf5a', w=0, res=0.18, emet=0.9)
        # el de dins: petit, d'or
        g.posa('pb', caixa((0, 0.0, 1.4), (5.6, 3.0, 3.8), 0.4), OR, w=1.5, res=0.13, brill=0.7, pell=metall('#ecbc55', OR2, 4)); g.posa('pt', comu(con((-5.6, 3.0, 1.4), (5.6, 3.0, 1.4), 3.9, 3.9), comu(pla((0, 3.0, 0), (0, -1, 0)), comu(pla((5.7, 0, 0), (1, 0, 0)), pla((-5.7, 0, 0), (-1, 0, 0))))), OR, w=1.5, res=0.13, brill=0.7, pell=metall('#ecbc55', OR2, 6))
        g.posa('pl', caixa((0, 3.0, 1.4), (5.9, 0.5, 4.1), 0.15), CU, w=1.0, res=0.12); g.posa('pp', caixa((0, 2.2, 5.6), (1.35, 1.7, 0.5), 0.3), VE, w=1.0, res=0.09, brill=0.8); g.glow(A(0, 3, 6), 12, '#ffc23c', 0.55)
    elif v == 'dalla':        # la dalla: el mànec tort, la fulla negra amb el tall clar i un drap lligat
        g = fig(gir=-8, cap=6, U=31); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z)
        P = corba(np.array([q(-9.6, -12.4, 0), q(-5.2, -5.0, 0.4), q(-1.8, 1.4, 0), q(3.6, 8.6, 0)]), pas=9); g.posa('ma', tubm(P, np.linspace(1.35, 1.2, len(P)), 11), FU, w=1.55, pell=fusta(3, '#7a5236', '#43291d', (1.2, 1.2, 0.8))); d = P[-1] - P[-4]; d = d / np.linalg.norm(d)
        F = [(4.6, 10.2), (0.6, 12.4), (-5.4, 11.8), (-10.6, 7.4), (-12.6, 1.0), (-9.0, 4.4), (-4.6, 6.6), (0.6, 6.6), (4.4, 6.4)]
        n = lambda V: st(0.0, 1.7, np.abs(np.hypot((V @ B)[:, 0] + 1.6, (V @ B)[:, 1] - 0.4) - 6.1) - 0.2)[:, None]
        g.posa('fu', placa(llisa(F, [0, 4, 8]), 1.0, q(0, 0, 1.2), B, r=0.08, bisell=0.55), '#59586a', w=1.7, res=0.13, brill=0.8, pell=lambda V, N: (lambda o, m: hexa('#eef4ff') + (o - hexa('#eef4ff')) * m)(taques('#6c6b80', '#33323f', 2.6, 0.3, 4)(V, N), n(V)))
        g.posa('vi', con(q(4.4, 8.4, 1.0) - d * 1.0, q(4.4, 8.4, 1.0) + d * 2.4, 2.0, 1.7), OR, w=1.35, res=0.11, brill=0.8, pell=metall(OR, OR2)); g.posa('ag', con(P[13] + B @ A(0.4, 0, 0.6), P[13] + B @ A(4.8, -2.0, 1.4), 0.95, 1.05), FU, w=1.25, res=0.1, pell=fusta(5, '#7a5236', '#43291d', (1.2, 1.2, 0.8)))
        for i, (a, b, w) in enumerate((((3.2, 6.6), (8.2, 1.0), 1.5), ((3.6, 6.2), (5.4, -1.6), 1.2))): C = corba(np.array([q(a[0], a[1], 1.8), q((a[0] + b[0]) / 2 + 1.0, (a[1] + b[1]) / 2 + 1.0, 2.2), q(b[0], b[1], 2.0), q(b[0] + 0.6, b[1] - 2.8, 1.8)]), pas=8); k = np.linspace(1, 0.1, len(C)) ** 0.5; g.posa('dr%d' % i, graella(np.stack([C + B[:, 0] * 0 + np.outer(k * w * u, B @ A(0.8, 0.55, 0.1)) for u in np.linspace(-1, 1, 6)], 1)), VE, w=1.15, rev=VE2, pell=taques(VE, VE2, 1.8, 0.3, 4 + i))
        g.glow(q(-5, 8, 4), 11, '#cfe0ff', 0.4); ona(g, 'o1', q(-1.6, 0.4, -3), 13.6, '#eaf2ff', 150, 196, 0.5)
    elif v == 'bocilluna':    # un bocí de lluna: el gruix de pedra trencada i la cara clara, amb els seus cràters
        g = fig(gir=0, cap=0); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z); c = A(3.4, 0.4, 0); r = 12.0
        T = cares(pla((0, 0, 0), (1, 0.0, 0)), 3.0, 0.2, 3) if 0 else None; R = np.random.default_rng(6); tall = [(-15, 14), (-15, -14), (-1.4, -14), (0.8, -9.6), (-2.0, -7.0), (1.4, -3.4), (-1.6, -0.6), (0.6, 3.2), (-2.4, 5.6), (0.4, 9.0), (-1.4, 14)]
        s = comu(ovoide(c, (r, r, 6.4)), placa(tall, 9.0, (2.2, 0, 0), r=0.1), 0.25); crat = [(-5.8, 4.6, 2.3), (-6.2, -3.0, 1.8), (-2.0, 0.6, 1.4), (-2.6, -7.0, 1.5), (-1.6, 8.0, 1.2), (-8.0, 1.2, 1.0)]; K = [(toca(s, (x, y, 0), (0, 0, -1))[0], k) for x, y, k in crat]
        s2 = treu(s, *[ovoide(p + A(0, 0, 0.25 * k), (k, k, k * 0.55)) for p, k in K], k=0.35); g.posa('ll', s2, '#e8edf6', w=1.7, res=0.15, emet=0.32, pell=lambda V, N: (lambda o, m: o + (hexa('#7d88b4') - o) * m)(taques('#f5f8ff', '#b7c4e2', 3.4, 0.32, 4)(V, N), st(0.42, 0.72, N[:, 0])[:, None]))
        for i, (x, y, k, a) in enumerate(((4.4, 6.2, 1.8, 20), (6.0, -1.0, 1.4, 50), (4.0, -7.2, 1.55, 10))): g.posa('b%d' % i, cares(caixa((x, y, 0), (k, k * 0.86, k * 0.8), 0.15, rot((0, 0, 1), a)), 1.2, 0.2, i + 3), '#dfe7f6', w=1.2, res=0.1, emet=0.35, pell=taques('#eef3ff', '#8d99c2', 1.6, 0.3, i))
        g.glow(A(-2, 0, 6), 13.5, '#bcd2ff', 0.6)
    return g


NOMS = {'ic_tr_' + m: m for m in ('clau', 'ploma', 'abrulls', 'corn', 'cinyell', 'mirall', 'petard', 'neu', 'ampolla', 'bolet', 'navalla', 'capsa', 'doblefons', 'dalla', 'bocilluna')}
if __name__ == '__main__':
    import sys
    D = {m: k for k, m in NOMS.items()}
    for m in sys.argv[1:] or D: fes(m).fes(D[m])
