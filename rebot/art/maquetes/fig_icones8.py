# Icones (8): el tret de cada heroi a L'Eixam. De cada heroi, la cosa amb què el fa, i prou: s'ha de llegir a la mida d'una ungla.
from peces import *
from fig_icones import *
import fig_icones as I
from fig_icones2 import xispes, ona, clivellar


def fes(v):
    g = fig(); B = g.R.T
    if v == 'encenedor':   # la perxa del Fanaler: fusta, virolla de llautó, el ganxo d'obrir el fanal i el ble encès a la punta
        a, b = B @ A(-8.8, -11.8, 0), B @ A(2.6, 2.4, 0); d = (b - a) / np.linalg.norm(b - a); X = B @ A(0.78, -0.62, 0)
        g.posa('pal', con(a, b, 1.5, 1.25), FU, w=1.5, res=0.13, pell=fusta(3, eix=(1.2, 1.2, 0.8)))
        g.posa('vir', con(b - d * 1.8, b + d * 2.0, 1.85, 1.55), OR, w=1.35, res=0.12, brill=0.7, pell=metall(OR, OR2))
        g.posa('ganxo', tubm(corba([b + d * 0.4, b + d * 1.2 + X * 3.4, b + d * -0.6 + X * 6.6, b + d * -3.8 + X * 5.6], pas=8), np.linspace(1.0, 0.5, 25), 8), OR, w=1.25, res=0.1, brill=0.6, pell=metall(OR, OR2))
        p = b + d * 2.4; flama3(g, 'f', p + B @ A(0.1, -0.5, 0.9), 15.0, k=1.12, inc=0.22)
        g.glow(p + B @ A(0, 3.6, 4), 10.5, '#ffb04a', 0.5); xispes(g, [(-3.8, 9.6, -1.5, 1.4, 0.5), (11.0, 6.6, 1.6, 1.2, 0.45)], '#ffe2a0')
    elif v == 'gir':       # la cua de la Guilla fent la volta sencera: plena, amb el pèl de punta i la punta blanca
        T = np.linspace(0, 1, 46); an = np.radians(204 - 292 * T); r = 6.3 + 2.3 * T; Z = B @ A(0, 0, 1)
        P = np.array([B @ A(np.cos(a) * q - 0.6, np.sin(a) * q + 0.2, 2.4 * t) for a, q, t in zip(an, r, T)]); R = np.interp(T, [0, 0.12, 0.55, 0.84, 1], [0.9, 2.3, 4.4, 3.5, 0.3])
        D = np.gradient(P, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; W = np.cross(Z, D)  # W: cap enfora de la volta
        blens = [con(P[j] + W[j] * R[j] * 0.55, P[j] + W[j] * (R[j] + 1.5) + D[j] * 2.6, 1.25, 0.1) for j in (6, 12, 18, 24, 30)] + [con(P[j] - W[j] * R[j] * 0.5, P[j] - W[j] * (R[j] + 0.9) + D[j] * 2.0, 1.0, 0.1) for j in (15, 23)]
        def pell(V, N):
            j = np.linalg.norm(V[:, None, :] - P[None, :, :], axis=2).argmin(1); lat = ((V - P[j]) * W[j]).sum(1) / R[j]
            t = T[j] + ((V - P[j]) * D[j]).sum(1) / (np.linalg.norm(P[1] - P[0]) * 45)  # per on va de la cua, sense graons
            blanc = t + 0.085 * (2 * np.abs((lat * 1.25 + 0.25) % 1 - 0.5) - 0.5) > 0.735
            return np.where(blanc[:, None], taques('#f5e8d0', '#dccdb0', 1.8, 0.22, 4)(V, N), taques('#d87436', '#b4582a', 1.9, 0.24, 5)(V, N))
        g.posa('cua', U(tub(list(P[::3]), list(R[::3]), k=0.6), *blens, k=0.45), '#cf6a30', w=1.55, res=0.14, pell=pell)
        ona(g, 'o1', (-0.6, 0.2, -1), 13.4, '#ffe9c4', 100, 150, 0.62); ona(g, 'o2', (-0.6, 0.2, -1), 13.0, '#ffe9c4', 282, 322, 0.5)
    elif v == 'aleteig':   # les ales de l'Arna obertes de cop: les de dalt amb l'ull de llum, les de baix curtes, i l'aire que mouen
        el = lambda a, b, n=28: [(a * np.cos(t), b * np.sin(t)) for t in np.linspace(0, 2 * np.pi, n, endpoint=False)]
        for s in (-1, 1):
            R2 = B @ rot((0, 0, 1), -124 * s); c2 = B @ A(0.9 * s, 0.4, -0.8) + R2 @ A(0, 4.9, 0)
            g.posa('baix%d' % s, placa([(x * s, y) for x, y in ((0, -5.2), (2.6, -3.6), (3.6, 1.0), (2.4, 5.0), (0.2, 6.4), (-2.4, 4.0), (-3.2, -1.2))], 0.45, c2, R2, r=0.3), '#a58cc4', w=1.4, res=0.12, pell=taques('#b29ad0', '#7a659c', 2.0, 0.3, 6 + s))
            R = B @ rot((0, 0, 1), -62 * s); c = B @ A(1.0 * s, 1.2, 0) + R @ A(0, 6.5, 0)
            g.posa('ala%d' % s, placa([(x * s * 0.84, y * 0.84) for x, y in ((0.2, -8.2), (2.8, -6.6), (4.6, -1.0), (5.2, 4.6), (3.6, 8.6), (0.4, 9.6), (-2.6, 6.8), (-4.2, 1.0), (-2.6, -5.6))], 0.5, c, R, r=0.3), '#6f5a94', w=1.55, res=0.13, pell=taques('#7a65a2', '#453761', 2.2, 0.32, 3 + s))
            u = c + R @ A(0.4 * s, 2.0, 0.4); g.posa('anell%d' % s, ovoide(u, (2.2, 2.2, 0.35), R), '#efe6d2', w=0.9, res=0.09); g.posa('ull%d' % s, ovoide(u + B @ A(0, 0, 0.3), (1.3, 1.3, 0.3), R), '#c07cff', w=0, emet=1, res=0.07); g.glow(u + B @ A(0, 0, 2), 4.4, '#c07cff', 0.55)
            for x in (-1.5, 1.4): g.raya([c + R @ A(x * 0.4, -5.6, 0.4), c + R @ A(x * 1.25, -1.4, 0.4), c + R @ A(x * 1.7, 3.8 - abs(x), 0.4)], 0.45, marge=0.9)
        g.posa('cos', ovoide(B @ A(0, 0.2, 1.4), (1.65, 5.6, 1.7)), '#efe6d2', w=1.35, res=0.11, pell=taques('#efe6d2', '#b3a38e', 1.5, 0.3, 4))
        for s in (-1, 1): g.posa('ant%d' % s, tubm(corba([B @ A(0.5 * s, 5.2, 1.6), B @ A(1.6 * s, 8.4, 1.6), B @ A(3.6 * s, 9.6, 1.6)], pas=8), np.linspace(0.5, 0.3, 17), 8), '#efe6d2', w=0.9)
        ona(g, 'o1', (0, 4.0, -2), 14.4, '#f6e8ff', 236, 262, 0.55); ona(g, 'o2', (0, 4.0, -2), 14.4, '#f6e8ff', 278, 304, 0.55)
    elif v == 'estampada':  # un roc que pica de ple: l'estrella del cop al darrere i l'esquerda al davant
        g.posa('cop', placa([((13.6, 6.6, 11.2, 7.4, 14.2, 6.2, 10.4, 7.0, 13.0, 6.4, 11.6, 7.6, 14.0, 6.8)[i] * np.cos(np.radians(8 + i * 360 / 14 + (3, 0, -4, 0, 5, 0, -3, 0, 4, 0, -5, 0, 2, 0)[i])), (13.6, 6.6, 11.2, 7.4, 14.2, 6.2, 10.4, 7.0, 13.0, 6.4, 11.6, 7.6, 14.0, 6.8)[i] * np.sin(np.radians(8 + i * 360 / 14 + (3, 0, -4, 0, 5, 0, -3, 0, 4, 0, -5, 0, 2, 0)[i]))) for i in range(14)], 0.5, B @ A(0.6, -0.6, -5.0), B, r=0.04), '#ffe9a8', w=1.3, emet=0.85, res=0.11, ombra=0)
        s = cares(rugos(ovoide(B @ A(-0.4, 0.4, 0), (7.4, 6.6, 6.2)), 0.42, 1.2, 3), 2.4, 0.3, 5)
        g.posa('roc', s, PE, w=1.6, res=0.15, pell=lambda V, N: (lambda p, m: p + (taques('#6f8a48', '#4b6236', 2.0, 0.3, 6)(V, N) - p) * m)(taques(PE, PE2, 2.4, 0.34, 4)(V, N), st(3.0, 4.4, (V @ B)[:, 1] + 0.8 * soroll3(V * 0.5, 7))[:, None]))
        clivellar(g, s, [(0.6, 3.2), (1.8, 0.8), (0.4, -1.0), (2.2, -3.4), (1.4, -5.2)], 0.6); clivellar(g, s, [(1.8, 0.8), (3.8, 1.4)], 0.5); clivellar(g, s, [(0.4, -1.0), (-1.8, -1.8)], 0.5)
        g.glow(B @ A(0.6, -0.6, -2), 15.0, '#ffd27a', 0.35)
    elif v == 'metxa':     # la metxa del Cremallot: una corda cargolada a terra, amb la punta encesa que se la va menjant
        T = np.linspace(0, 1, 60); an = np.radians(-330 + 700 * T); r = 2.1 + 6.3 * T
        P = [B @ A(np.cos(a) * q - 2.0, np.sin(a) * q * 0.9 - 3.2, 2.4 * (1 - t)) for a, q, t in zip(an, r, T)]; P += [B @ A(6.9, 1.6, 0.4), B @ A(7.6, 4.4, 0.9), B @ A(7.0, 7.0, 1.3)]
        P = np.array(P); g.posa('corda', tubm(P, 1.3, 8), '#c9b48a', w=1.45, res=0.13, pell=lambda V, N: (lambda c, k: c + (hexa('#3a2a24') - c) * k)(taques('#d6c298', '#917a52', 3.2, 0.42, 5)(V, N), st(3.6, 6.4, (V @ B)[:, 1] + 0.5 * (V @ B)[:, 0])[:, None] * 0.85))
        tip = P[-1]; flama3(g, 'f', tip + B @ A(0.1, -0.6, 0.8), 11.5, k=1.15, inc=0.2); g.glow(tip + B @ A(0, 2.6, 4), 9.0, '#ffb04a', 0.55)
        xispes(g, [(2.2, 9.4, -1.6, 1.3, 0.5), (11.4, 8.2, 1.5, 1.0, 0.45), (10.8, 2.4, 1.6, -0.5, 0.4)], '#ffe2a0')
    elif v == 'estrebada':  # l'ham del Pescallunes amb el fil tibant: ja ha clavat, i estira
        Tq = B @ rot((0, 0, 1), 14); q = lambda x, y, z=0.0: Tq @ (A(x, y, z) * 1.18) + B @ A(-0.6, -1.2, 0)
        L = [(-3.4, 7.6), (-3.4, 2.8), (-3.4, -2.0)] + [(1.4 + 4.8 * np.cos(t), -2.0 + 4.8 * np.sin(t)) for t in np.linspace(np.pi, 2 * np.pi, 15)][1:] + [(6.3, 0.8), (6.5, 3.6)]
        P = np.array([q(x, y) for x, y in L]); R = np.interp(np.linspace(0, 1, len(P)), [0, 0.6, 0.9, 1], [1.4, 1.65, 1.25, 0.16])
        g.posa('ham', tubm(P, R, 10), AC, w=1.6, res=0.12, brill=0.85, pell=metall(AC3, AC2, 4))
        g.posa('barba', con(q(6.4, 2.6), q(3.9, 0.0), 0.85, 0.1), AC, w=1.3, res=0.09, brill=0.85, pell=metall(AC3, AC2, 4))
        g.posa('anella', tubm(np.array([q(-3.4 + 1.5 * np.cos(t), 9.0 + 1.5 * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 19)]), 0.62, 8), AC, w=1.25, res=0.09, brill=0.8)
        g.posa('fil', tubm(np.array([q(-3.4, 10.4, 0.2), q(-3.6, 14.2, 0.2), q(-3.8, 19.0, 0.2)]), 0.36, 8), '#cfe0ff', w=0.85, emet=0.9, res=0.07, ombra=0)
        ona(g, 'o1', q(6.5, 3.6), 3.6, '#e8f0ff', 12, 100, 0.5); ona(g, 'o2', q(6.5, 3.6), 6.2, '#e8f0ff', 20, 92, 0.5); g.glow(q(-3.5, 12, 2), 5.0, '#cfe0ff', 0.4)
    elif v == 'armadura':   # la torre de l'Escuder, sola i amb llum a dins: plantada, i tothom se la creu
        import fig_heroi_escuder as E
        T = rot((0, 0, 1), 3); g = Figura(gir=-22, cap=8, U=16.5, y0=9.4, alt=17.0, px=62); q = lambda *k: T @ A(*k); arc = lambda r, h_: [(-r, -h_)] + [(-r * np.cos(a), h_ * 0.25 + r * np.sin(a)) for a in np.linspace(0, np.pi, 11)] + [(r, -h_)]
        mur = torn([(0, -6.6), (5.4, -6.6), (5.6, -5.6), (4.7, -4.6), (4.5, 2.2), (5.6, 3.4), (5.7, 4.6), (0, 4.6)], (0, 0, 0), T); g.posa('mur', treu(mur, placa(arc(1.9, 2.2)[::-1], 3.0, q(0, -2.2, 4.6), T, r=0.05)), E.FER, w=1.5, res=0.11, brill=0.3, pell=E.ferro(6, 0.8)); g.posa('dins', caixa(q(0, -2.0, 2.6), (2.6, 3.2, 0.3), 0.1, T), '#ffd070', w=0, emet=1, ombra=0, res=0.1)
        g.posa('arc', tubm(np.array([toca(mur, q(x * 1.18, y * 1.1 - 2.2, 0), T @ A(0, 0, -1))[0] for x, y in corba(arc(1.9, 2.2), pas=3)]), 0.55, 8), E.OR, w=1.15, brill=0.5); [g.posa('re%d' % i, con(q(x, -4.6, 4.3), q(x, 0.6, 4.3), 0.24, 0.24), E.NEG, w=0, res=0.07) for i, x in enumerate((-0.7, 0.7))]; g.posa('re9', con(q(-1.9, -2.6, 4.35), q(1.9, -2.6, 4.35), 0.24, 0.24), E.NEG, w=0, res=0.07)
        g.posa('cer', aro(q(0, 2.6, 0), 4.4, 5.5, 0.45, T, 0.18), E.OR, w=1.15, brill=0.5, res=0.1); E.merlets(g, 't', q(0, 4.2, 0), T, 5.0, 1.35, 7, alt=2.4); g.glow(q(0, -1.8, 5), 5.5, E.LL, 0.55); g.fanal(q(0, -2, 7), E.LL, 0.6, 6.0)
    elif v == 'carta':      # la carta del Carter: sobre clos amb lacre, de biaix, que ja vola
        T = B @ rot((0, 0, 1), -13); c = B @ A(1.0, 0.2, 0); W, H = 10.4, 7.2; f = lambda x, y, z=0.62: c + T @ A(x * W, y * H, z)
        g.posa('c', caixa(c, (W, H, 0.5), 0.25, T), '#e6e2d6', w=1.6, res=0.14, pell=taques('#efeadb', '#c4bca6', 3.0, 0.26, 4))
        g.raya([f(-0.96, 0.93), f(0, -0.12), f(0.96, 0.93)], 0.68, marge=0.6); g.raya([f(-0.96, -0.92), f(-0.22, 0.03)], 0.5, marge=0.6); g.raya([f(0.96, -0.92), f(0.22, 0.03)], 0.5, marge=0.6)
        g.posa('s', ovoide(f(0, -0.12, 0.75), (2.6, 2.5, 0.8), T), '#a5342e', w=1.2, brill=0.6, res=0.09, pell=taques('#b83a32', '#7a2420', 1.6, 0.3, 3))
        xispes(g, [(-11.4, 6.4, -2.8, 0.7, 0.6), (-12.2, 0.4, -2.4, 0.6, 0.55), (-10.4, -5.4, -2.6, 0.7, 0.55)], '#8fdcff', z=2); g.glow(c + B @ A(0, 0, 4), 12.5, '#8fdcff', 0.3)
    return g


NOMS = {'ic_t_encenedor': 'encenedor', 'ic_t_gir': 'gir', 'ic_t_aleteig': 'aleteig', 'ic_t_estampada': 'estampada', 'ic_t_metxa': 'metxa', 'ic_t_estrebada': 'estrebada', 'ic_t_armadura': 'armadura', 'ic_t_carta': 'carta'}
if __name__ == '__main__': fes('encenedor').fes('ic_t_encenedor')
