# Icones (16): les nou ultis de L'Eixam. Van al botó gros de baix a la dreta i a les targetes per triar-les: cada una és una sola cosa,
# grossa i de cara, que es reconeix igual apagada que encesa. Han de fer més respecte que qualsevol altra icona.
from peces import *
from fig_icones import *
from fig_icones11 import llisa
from fig_icones2 import clivellar

NIT, NIT2, BRO, BRO2 = '#2c2f55', '#1b1c38', '#d9a441', '#7d5320'


def fes(v):
    g = fig(gir=-14, cap=8); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); gir = lambda a: T @ rot((0, 0, 1), a)
    def peca(n, P, gr, c, R, col, col2, bis=0.0, w=1.6, r=0.3, emet=0.0, brill=0.35, s=4, mida=3.0):
        g.posa(n, placa(P, gr, c, R, r=r, bisell=bis), col, w=w, res=0.14, emet=emet, brill=brill, pell=taques(col, col2, mida, 0.3, s, 0.14))

    if v == 'ulti':         # la ulti, en general: el medalló que deixa el primer enemic fort. Un sol de bronze i, al mig, la flama que no és de ningú
        for i in range(10):
            L, w_ = (13.6, 2.5) if i % 2 == 0 else (11.4, 2.1); peca('ra%d' % i, [(-w_, 6.0), (-w_ * 0.72, 9.0), (0, L), (w_ * 0.72, 9.0), (w_, 6.0)], 1.1, q(0, 0, -0.8), gir(36 * i), '#f0b94c' if i % 2 == 0 else '#d2463a', '#8a5a1e' if i % 2 == 0 else '#7e1f1c', bis=0.8, w=1.5, r=0.12, brill=0.6, s=i)
        g.posa('co', aro(q(0, 0, 0.4), 5.9, 9.0, 1.9, T @ rot((1, 0, 0), 90), 0.55), OR, w=1.7, res=0.13, brill=0.8, pell=metall('#f3c564', OR2, 4))
        for i in range(8): a = np.radians(45 * i + 22.5); reblo(g, 'rb%d' % i, q(np.cos(a) * 7.6, np.sin(a) * 7.6, 2.4), T @ A(0, 0, 1), '#fff0b8', 0.95, 0.7)
        o = q(0, 0, 0.2); g.posa('vi', ovoide(o, (6.3, 6.3, 2.0), T), '#1a1226', w=0.6, res=0.12, brill=0.8, pell=lambda V, N: hexa('#43305f') + (hexa('#140b1f') - hexa('#43305f')) * st(1.0, 6.0, np.hypot(*((V - o) @ T)[:, :2].T))[:, None])
        flama3(g, 'fl', q(0.1, -4.6, 2.6), 10.2, ('#b06cff', '#ff8ad8', '#fff3ff'), k=1.3, inc=0.1); g.glow(q(0, 0, 5), 11, '#d08cff', 0.42)
        return g

    if v == 'mitjanit':     # la campana gran, volada cap a un costat, i l'agulla a dalt de tot: les dotze
        B = gir(-15); k = 0.86; o = q(0.8, -5.4, 0); h = lambda x, y, z=0.0: o + B @ (A(x, y, z) * k); P_ = lambda L: [(r * k, y * k) for r, y in L]
        ext = P_([(0, 0.0), (10.6, 0.0), (11.0, 0.9), (10.0, 2.0), (8.5, 4.4), (7.3, 8.0), (6.6, 12.0), (5.8, 15.0), (4.2, 16.8), (0, 17.4)])
        cam = torn(ext, o, B); bell = treu(cam, torn(P_([(0, -2), (9.4, -2), (8.6, 1.4), (6.4, 5.0), (5.2, 10.0), (4.2, 14.0), (0, 15.0)]), o, B))
        g.posa('bat', con(h(0.6, 4, 1), h(2.0, -2.4, 2.2), 0.9, 1.2), AC2, w=1.2, res=0.13, brill=0.4); g.posa('bat2', esfera(h(2.3, -3.4, 2.4), 2.3), AC, w=1.5, res=0.13, brill=0.6, pell=metall())
        g.posa('cam', rugos(bell, 0.05, 1.6, 4), BRO, w=1.7, res=0.14, brill=0.55, rev='#3a2414', pell=metall(BRO, BRO2, 5))
        g.posa('fons', torn(P_([(0, 0.6), (8.8, 0.6), (6.4, 5.0), (0, 6)]), o, B), '#1a0f0c', w=0, pla=1, res=0.2)
        for y, r in ((2.3, 9.9), (14.2, 6.2)): g.posa('ce%d' % (y * 10), aro(h(0, y, 0), (r - 1.0) * k, (r + 0.35) * k, 0.42, B, 0.15), OR3, w=0.9, res=0.11, brill=0.7)
        g.posa('jou', caixa(h(0, 18.7, 0), A(5.4, 1.35, 1.6) * k, 0.4, B), FU, w=1.5, res=0.13, pell=fusta(4)); g.posa('coll', con(h(0, 16.4, 0), h(0, 18.0, 0), 1.5, 1.3), OR2, w=1.0, res=0.13, brill=0.5)
        for x in (-3.2, 3.2): g.posa('fe%d' % x, caixa(h(x, 18.7, 0), A(0.6, 1.65, 1.9) * k, 0.15, B), AC2, w=0.9, res=0.12, brill=0.5)
        # l'esfera del rellotge, de cara i ben enfora de la panxa, amb les quatre hores que compten
        e = h(0, 8.4, 0) + T @ A(0, 0, 8.6); R = B; g.posa('esv', torn([(0, -0.9), (5.0, -0.9), (5.4, -0.3), (5.0, 0.4), (4.2, 0.4), (4.2, 0), (0, 0)], e, R @ rot((1, 0, 0), 90)), OR2, w=1.3, res=0.11, brill=0.7, pell=metall(OR3, OR2, 6))
        g.posa('esf', torn([(0, -0.3), (4.3, -0.3), (4.3, 0.1), (0, 0.1)], e, R @ rot((1, 0, 0), 90)), '#f6eed8', w=0.5, res=0.1, emet=0.35)
        for i in range(12): t = np.radians(30 * i); m = i % 3 == 0; p = e + R @ A(np.sin(t) * (3.35 if m else 3.6), np.cos(t) * (3.35 if m else 3.6), 0.2); g.posa('h%d' % i, caixa(p, (0.28 if m else 0.16, 0.62 if m else 0.3, 0.14), 0.05, R @ rot((0, 0, 1), -30 * i)), '#3a2414', w=0, res=0.06)
        g.posa('ag', placa([(-0.62, -0.9), (0.62, -0.9), (0.62, 1.6), (0, 3.7), (-0.62, 1.6)], 0.3, e + R @ A(0, 0, 0.5), R, r=0.05), '#b3202e', w=0.7, res=0.07); g.posa('bo', esfera(e + R @ A(0, 0, 0.7), 0.85), '#7a1420', w=0.5, res=0.07)
        # l'ona del toc, a banda i banda
        for s in (-1, 1):
            for j, (r, a) in enumerate(((11.0, 24), (13.2, 17))): L = [q(np.sin(t) * r * s, -3.0 + np.cos(t) * r, -2) for t in np.radians(np.linspace(90 - a - 10, 90 + a - 10, 13))]; g.posa('on%d%d' % (s, j), tubm(np.array(L), (0.95 - 0.2 * j) * np.sin(np.linspace(0.25, np.pi - 0.25, 13)) + 0.1, 8), '#ffdf8a', w=0.8, emet=0.9, ombra=0)
        g.glow(q(0, 0, 6), 13, '#ffc85a', 0.36)
    elif v == 'correfoc':   # el diable de la colla, de cara: caputxa amb banyes, el mocador fins al nas i el foc a dins dels ulls
        for i, (x, y, a, L, w_) in enumerate(((-9.2, -6.2, 24, 11.5, 3.2), (-5.0, -8.6, 8, 9.5, 3.0), (9.4, -6.2, -22, 12.0, 3.2), (5.2, -8.6, -8, 9.0, 3.0), (0.0, -9.4, 0, 6.8, 3.0))):
            P = [(-w_ * 0.8, -2.4), (-w_, 1.5), (-w_ * 0.45, L * 0.5), (-w_ * 0.5, L * 0.72), (0.15 * w_, L), (w_ * 0.42, L * 0.55), (w_, 1.8), (w_ * 0.8, -2.4)]
            g.posa('fl%d' % i, placa(llisa(P, [0, 4, 7]), 0.8, q(x, y, -5.0), gir(a), r=0.15), '#ff7a22', w=1.3, res=0.13, emet=1, ombra=0, pell=lambda V, N, y=y: (lambda u: hexa('#ffd05a') + (hexa('#f04a1a') - hexa('#ffd05a')) * st(-9.0, 1.5, u)[:, None])((V @ T)[:, 1]))
        c = q(0, 0.6, 0); B = T; h = lambda x, y, z=0.0: c + B @ A(x, y, z)
        for s in (-1, 1): C = corba([h(5.0 * s, 5.4, 0), h(8.6 * s, 7.6, 0.6), h(10.4 * s, 11.4, 1.0), h(8.6 * s, 14.0, 1.4)], pas=9); g.posa('ba%d' % s, tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.4, 1], [2.6, 1.9, 0.12]), 14), '#e8dcc0', w=1.5, brill=0.3, pell=taques('#efe4ca', '#a98f6a', 1.8, 0.3, 4)); anells(g, C, np.interp(np.linspace(0, 1, len(C)), [0, 0.4, 1], [2.6, 1.9, 0.12]), 4, 0.35, ini=5, fi=8)
        cap_ = U(ovoide(h(0, 0.4, 0), (8.4, 8.8, 7.6), B), con(h(0, 6.0, -1), h(0.8, 11.0, -2.4), 4.4, 0.9), ovoide(h(0, -6.4, 0.4), (8.0, 4.4, 6.4), B), k=2.2); cap_ = treu(cap_, ovoide(h(0, -0.4, 6.8), (5.9, 6.6, 5.6), B), k=0.6)
        g.posa('cap', rugos(cap_, 0.09, 1.3, 6), '#b3281f', w=1.8, res=0.16, rev='#2a0c0a', pell=taques('#c5321f', '#6e1716', 2.8, 0.26, 5, 0.16))
        g.posa('neg', ovoide(h(0, -0.4, 2.2), (5.6, 6.2, 2.2), B), '#120709', w=0, pla=1, res=0.15)
        moc = comu(U(ovoide(h(0, -3.6, 3.0), (5.6, 4.4, 4.0), B), con(h(0, -4.6, 5.0), h(0, -9.2, 4.6), 3.2, 0.6), k=1.2), pla(h(0, -1.5, 0), B @ A(0, 1, -0.1)), 0.2); g.posa('moc', rugos(moc, 0.06, 1.1, 5), '#231a24', w=1.4, res=0.13, pell=taques('#332633', '#17101a', 2.0, 0.28, 5))
        for i, x in enumerate((-3.0, -1.0, 1.0, 3.0)): p = toca(moc, h(x, -3.5, 0), B @ A(0, 0, -1))[0]; g.posa('de%d' % i, placa([(-0.85, 0.6), (0.85, 0.6), (0, -1.5)], 0.3, p + B @ A(0, 0, 0.1), B, r=0.04), '#f4ead6', w=0.6, res=0.08)
        for s in (-1, 1): e = h(2.55 * s, 0.9, 4.4); g.posa('ull%d' % s, placa(np.array([(-1.9, 0.9), (0.3, 0.55), (1.9, -0.9), (-0.7, -0.95)]) * (s, 1), 0.35, e, B, r=0.08), '#ffd64a', w=0, emet=1, res=0.07); g.glow(e, 3.2, '#ff8a2a', 0.6)
        g.glow(q(0, -6, 6), 13, '#ff6a22', 0.36)
    elif v == 'gelada':     # una flor de gel de sis braços: el fred quan mana ell
        for i in range(6):
            a = 60 * i; B = gir(a); P = [(-1.5, 2.0), (-1.9, 6.6), (0, 13.2), (1.9, 6.6), (1.5, 2.0)]
            peca('b%d' % i, P, 1.5, q(0, 0, 0), B, '#a9e4ff', '#5aa9e2', bis=0.9, w=1.6, r=0.1, emet=0.3, brill=0.9, s=3 + i)
            for s in (-1, 1):
                for y0, L, k in ((5.4, 5.4, 1.0), (8.6, 3.2, 0.8)): peca('r%d%d%d' % (i, s, y0), [(-0.95 * k, 0), (-1.05 * k, L * 0.5), (0, L), (1.05 * k, L * 0.5), (0.95 * k, 0)], 1.1, q(0, 0, -0.5) + B @ A(0, y0 - 0.6, 0), B @ rot((0, 0, 1), -52 * s), '#8fd4f8', '#4a94d2', bis=0.6, w=1.2, r=0.08, emet=0.25, brill=0.9, s=5 + i)
        P = [(4.7 * np.cos(np.radians(60 * i + 30)), 4.7 * np.sin(np.radians(60 * i + 30))) for i in range(6)]; peca('c', P, 2.0, q(0, 0, 1.4), T, '#e2f8ff', '#8fd4f8', bis=1.2, w=1.5, r=0.12, emet=0.5, brill=1.0, s=9)
        g.posa('ce', placa(np.array(P) * 0.46, 0.4, q(0, 0, 3.6), T, r=0.1), '#ffffff', w=0, emet=1, res=0.08); g.glow(q(0, 0, 5), 14, '#8fdcff', 0.42)
    elif v == 'estels':     # tres llàgrimes de foc que cauen juntes, la grossa al davant
        for i, (x, y, r, L) in enumerate(((6.6, 3.0, 3.4, 8.0), (-6.8, 3.6, 2.9, 7.4), (-1.8, -5.6, 6.0, 15.6))):
            d = A(0.52, 0.86); n = A(-d[1], d[0]); o = A(x, y); z = -2.0 + 1.6 * i
            P = [o - n * r * 0.80, o + d * L * 0.45 - n * r * 0.52, o + d * L * 0.98 - n * r * 0.46, o + d * L * 0.62 - n * r * 0.02, o + d * L * 1.22 + n * r * 0.06, o + d * L * 0.60 + n * r * 0.30, o + d * L * 0.88 + n * r * 0.60, o + d * L * 0.36 + n * r * 0.62, o + n * r * 0.80]
            g.posa('cu%d' % i, placa([tuple(p[:2]) for p in P][::-1], 0.7, q(0, 0, z - 1.0), T, r=0.1), '#4fe6cf', w=1.3, res=0.13, emet=0.85, ombra=0, pell=lambda V, N, o=o, L=L, d=d: (lambda u: hexa('#f2fffb') + (hexa('#1f9d9a') - hexa('#f2fffb')) * st(0.0, 1.0, u)[:, None])(((V @ T)[:, :2] - o[:2]) @ d[:2] / L))
            g.posa('es%d' % i, placa(estel(5, r * 1.12, r * 0.52, 90 + 31), 1.7 * (0.6 + 0.07 * r), q(x, y, z), T, r=0.15, bisell=0.28 * r), '#ffe9a0', w=1.5 if r > 5 else 1.2, res=0.12, emet=0.42, brill=0.9, pell=taques('#fff0b4', '#f0b84a', 2.4, 0.3, 4 + i))
            g.posa('ce%d' % i, ovoide(q(x, y, z + 1.9 + 0.12 * r), A(1.0, 1.0, 0.4) * r * 0.30, T), '#ffffff', w=0, emet=1, res=0.09); g.glow(q(x, y, z + 3), r * 2.3, '#bff8e6', 0.5)
    elif v == 'corbs':      # el cap del corb que crida els altres, i dos que ja arriben
        NE, NE2, NE3 = '#3b3866', '#17162a', '#605b92'; K = T @ rot((0, 0, 1), 10); c = q(-1.6, 1.6, 0); z = lambda x, y, zz=0.0: c + K @ A(x, y, zz)
        for i, (a, L, w_, r0) in enumerate(((118, 6.6, 2.0, 5.0), (142, 8.4, 2.3, 5.0), (165, 9.6, 2.4, 5.0), (188, 10.6, 2.5, 4.6), (211, 11.6, 2.6, 4.2), (234, 12.4, 2.7, 3.8), (257, 12.4, 2.6, 3.6), (280, 11.0, 2.4, 3.6), (302, 8.6, 2.0, 3.6))):
            t = np.radians(a); d = A(np.cos(t), np.sin(t)); n = A(-d[1], d[0]); o_ = d * r0 * 0.4; P = [o_ - n * w_ * 0.9, o_ + d * L * 0.62 - n * w_ * 0.95, o_ + d * L, o_ + d * L * 0.66 + n * w_ * 0.55, o_ + n * w_ * 0.9]
            peca('co%d' % i, [tuple(p[:2]) for p in P], 0.7, z(0, 0, -2.6 + 0.24 * (i % 2)), K, NE if i % 2 else NE3, NE2, w=1.4, r=0.14, brill=0.45, s=3 + i)
        cap_ = U(ovoide(z(0, 0, 0), (6.6, 5.7, 5.0), K), ovoide(z(3.2, 0.2, 0.6), (4.2, 4.1, 3.8), K), con(z(-2.0, -2.4, 0), z(-3.4, -6.4, 0), 4.2, 3.2), k=1.6)
        g.posa('cap', rugos(cap_, 0.12, 0.9, 6), NE, w=1.8, res=0.14, brill=0.45, pell=taques('#4a4676', NE2, 1.5, 0.3, 6, 0.2, (1.6, 0.7, 1)))
        for i, (x, y, a, L) in enumerate(((-3.4, -1.0, 214, 5.0), (-1.4, -3.0, 236, 5.4), (0.9, -4.0, 258, 4.8), (-4.0, 1.6, 188, 4.6))): p = toca(cap_, z(x, y, 0), K @ A(0, 0, -1))[0]; d = K @ A(np.cos(np.radians(a)), np.sin(np.radians(a)), -0.12); g.posa('fl%d' % i, con(p, p + d * L, 1.35, 0.06), NE3 if i % 2 else NE, w=1.0, res=0.1, brill=0.4)
        g.posa('go', placa([(4.6, 0.6), (10.6, -0.8), (9.4, -3.0), (4.4, -2.8)], 0.8, z(0, 0, 0.2), K, r=0.15), '#d02c38', w=0.5, res=0.09, emet=0.6)
        g.posa('b2', placa(llisa([(3.6, -2.2), (7.6, -2.9), (11.2, -5.6), (6.8, -5.4), (3.0, -4.6)], [0, 2, 4]), 1.2, z(0, 0, 0.6), K, r=0.2, bisell=0.6), '#8c8296', w=1.5, res=0.1, brill=0.7, pell=taques('#a097aa', '#5c5468', 1.6, 0.3, 5))
        g.posa('b1', placa(llisa([(3.4, 3.7), (7.4, 4.2), (11.8, 2.6), (14.6, -1.8), (10.4, -0.2), (3.6, 0.2)], [0, 3, 5]), 1.7, z(0, 0, 1.0), K, r=0.25, bisell=0.8), '#b9b0c2', w=1.7, res=0.1, brill=0.9, pell=taques('#cfc8d6', '#776e84', 1.8, 0.3, 4))
        g.raya([z(5.6, 2.2, 2.9), z(7.4, 2.4, 2.9)], 0.6, marge=1.0)
        e = z(1.6, 1.3, 4.9); g.posa('uf', ovoide(e, (2.0, 1.6, 0.7), K @ rot((0, 0, 1), -14)), '#120e1c', w=0, pla=1, res=0.09); g.posa('ull', ovoide(e + K @ A(0.1, -0.1, 0.5), (1.35, 1.0, 0.4), K @ rot((0, 0, 1), -14)), '#ff4646', w=0.6, emet=1, res=0.06); g.posa('nin', ovoide(e + K @ A(0.35, -0.1, 0.9), (0.42, 0.7, 0.2), K), '#2a060a', w=0, emet=1, res=0.05)
        g.posa('cel', con(z(-0.8, 3.0, 4.6), z(4.0, 1.9, 4.5), 1.0, 0.45), NE2, w=0.9, res=0.09); g.glow(e, 3.6, '#ff3a3a', 0.7)
        for i, (x, y, k, a) in enumerate(((8.2, 9.8, 1.0, 8), (-9.0, 11.0, 0.8, -12))): P = [(-5.0, 1.6), (-2.6, 2.4), (-0.6, 0.6), (0.4, 1.4), (1.6, 0.9), (2.8, 2.8), (5.2, 2.6), (2.6, -0.2), (0.6, -1.8), (-1.2, -1.4), (-2.8, 0.4)]; g.posa('oc%d' % i, placa((np.array(P) * k)[::-1], 0.5, q(x, y, -1), gir(a), r=0.1), NE2, w=1.1, res=0.1, brill=0.3)
        g.glow(q(-1, 0, -4), 14, '#8a5cff', 0.34)
    elif v == 'esbarzer':   # un cercle d'esbarzer que s'ha tancat, amb una mora a dins
        for k, (r, f, w_, z) in enumerate(((9.6, 0.4, 1.7, 0.0), (9.4, 2.6, 1.45, 0.4))):
            t = np.linspace(0, 2 * np.pi, 97); C = np.array([q(np.cos(a) * (r + 1.15 * np.sin(4 * a + f)), np.sin(a) * (r + 1.15 * np.sin(4 * a + f)), z + 1.5 * np.cos(4 * a + f)) for a in t]); col = ('#5d7f3a', '#7a4a3c')[k]; g.posa('c%d' % k, tubm(C, w_, 14), col, w=1.5, pell=taques(*(('#74984a', '#3c5628'), ('#8c5a46', '#4a2a22'))[k], 2.2, 0.3, 4 + k))
            for i in range(9):
                j = (i * 11 + 4 + 5 * k) % 96; p = C[j]; d = p / np.linalg.norm(p) * (1 if (i + k) % 3 else -1); u = C[(j + 1) % 96] - C[j]; u /= np.linalg.norm(u); d = d + u * 0.45; d /= np.linalg.norm(d); g.posa('e%d%d' % (k, i), con(p + d * w_ * 0.5, p + d * (w_ + 3.4), 1.05, 0.08), '#f0e4c4', w=1.1, res=0.09, brill=0.4)
        for i, (a, s) in enumerate(((52, 1), (168, -1), (286, 1))): t = np.radians(a); p = q(np.cos(t) * 9.8, np.sin(t) * 9.8, 4.4); peca('f%d' % i, [(x * 1.15, y * 1.15) for x, y in ((0, -3.4), (2.2, -1.4), (2.0, 0.6), (3.0, 1.4), (1.2, 2.2), (0, 4.6), (-1.2, 2.2), (-3.0, 1.4), (-2.0, 0.6), (-2.2, -1.4))], 0.5, p, gir(a - 90 + 25 * s), '#8fbe4a', '#4f7f2c', w=1.2, r=0.1, s=3 + i)
        c = q(0, -0.4, 1.6); R = np.random.default_rng(4); D = [A(np.sin(b) * np.cos(a), np.cos(b), np.sin(b) * np.sin(a)) for b, n_ in ((0.25, 3), (0.85, 7), (1.45, 9), (2.05, 8), (2.65, 4)) for a in np.arange(n_) * 2 * np.pi / n_ + b * 3]
        for i, d in enumerate(D): p = c + T @ (d * A(3.7, 4.5, 3.7)); (g.posa('m%d' % i, esfera(p, 1.75), ('#6b2f8a', '#7f3aa0', '#58266f')[i % 3], w=0.95, res=0.1, brill=0.9)) if d[2] > -0.45 else None
        g.posa('mc', ovoide(c, (3.6, 4.4, 3.6), T), '#3a1648', w=0, res=0.15)
        for i in range(5): a = 72 * i + 18; peca('s%d' % i, [(-0.9, 0), (-0.7, 2.0), (0, 3.6), (0.7, 2.0), (0.9, 0)], 0.35, q(0, 4.6, 3.4), gir(a - 90), '#8fbe4a', '#4f7f2c', w=0.8, r=0.06, s=i)
        g.glow(q(0, 0, 5), 12, '#a2dc4e', 0.30)
    elif v == 'arrel':      # el llamp que ha tret arrels
        L = [([(2.4, 12.2), (-2.4, 6.4), (1.8, 5.6), (-1.0, 0.0)], 0.5, 2.3), ([(-1.0, 0.0), (-4.0, -3.4), (-4.6, -6.2), (-8.4, -9.4), (-9.2, -12.0)], 2.0, 0.2), ([(-1.0, 0.0), (1.6, -3.4), (0.4, -6.6), (2.4, -9.6), (1.6, -12.4)], 2.0, 0.2), ([(-1.0, 0.0), (4.0, -1.8), (5.6, -5.0), (9.4, -7.0), (10.4, -10.4)], 1.9, 0.2), ([(-4.0, -3.4), (-8.0, -3.8), (-11.2, -6.8)], 1.1, 0.15), ([(0.4, -7.0), (-2.2, -9.6), (-2.6, -12.6)], 1.0, 0.15), ([(5.6, -5.0), (5.6, -8.8), (7.4, -12.2)], 1.0, 0.15), ([(-2.2, 6.2), (-6.4, 4.4), (-9.8, 5.6)], 1.1, 0.15), ([(1.6, 5.4), (6.0, 3.4), (8.6, 5.0), (11.6, 3.6)], 1.2, 0.15)]
        for i, (P, a, b) in enumerate(L):
            C = []; n = len(P)
            for j in range(n - 1): C += [np.array(P[j]) + (np.array(P[j + 1]) - np.array(P[j])) * t for t in np.linspace(0, 1, 9)[: 9 if j == n - 2 else 8]]
            C = np.array([q(x, y, 0.4 * (i % 3)) for x, y in C]); r = np.linspace(a, b, len(C)); g.posa('a%d' % i, tubm(C, r, 12), '#8f63ee', w=1.6 if i < 4 else 1.2, emet=0.4, brill=0.5, grup='arrel', pell=taques('#a47cff', '#5f3cc0', 2.4, 0.3, 3 + i)); g.posa('l%d' % i, tubm(C + (T @ A(-0.1, 0.2, 1)) * r[:, None] * 0.75, r * 0.46, 8), '#f4ecff', w=0, emet=1, ombra=0)
        g.posa('nu', esfera(q(-1.0, 0.0, 0.2), 2.5), '#a47cff', w=1.6, res=0.12, emet=0.4, grup='arrel'); g.posa('nv', esfera(q(-1.0, 0.1, 2.6), 1.5), '#ffffff', w=0, res=0.1, emet=1); g.glow(q(-1, 0, 4), 14, '#a988ff', 0.55)
    elif v == 'mans':       # la mà d'or, oberta, amb una moneda que ha estat una altra cosa
        P = taques('#f8cf62', '#c08a2c', 2.4, 0.3, 5, 0.14)
        for i in range(12): a = 30 * i + 15; L = 13.6 if i % 2 else 11.6; peca('ra%d' % i, [(-0.9, 6), (-0.2, L), (0.2, L), (0.9, 6)], 0.3, q(0, 0.6, -5), gir(a), '#ffe9a0', '#ffd25a', w=0.9, r=0.05, emet=0.8, s=i)
        ma(g, 'ma', q(-0.4, -9.4, 0), T @ A(0.02, 1, 0.05), T @ A(0, 0.05, -1), '#f2c14e', k=2.75, corb=0.10, sep=13, polze=-1, w=1.6, g=1.02, res=0.13, brill=0.9, pell=P)
        g.posa('pu', torn([(0, -4.4), (4.1, -4.4), (4.6, -3.6), (4.2, -1.2), (3.6, 0.2), (0, 0.2)], q(-0.4, -9.0, 0), T), '#7a2436', w=1.5, res=0.14, pell=taques('#8c2c40', '#4c1422', 2.0, 0.3, 6)); g.posa('pv', aro(q(-0.4, -9.4, 0), 3.0, 4.4, 0.75, T, 0.2), '#ffe08a', w=1.1, res=0.12, brill=0.8)
        disc(g, 'mo', q(-0.2, -3.6, 3.6), T @ rot((1, 0, 0), 90), r=3.9, h=0.75, col='#ffe08a', col2='#d99a34', dents=0); g.posa('ms', placa(estel(4, 2.5, 0.8, 90), 0.4, q(-0.2, -3.6, 4.6), T, r=0.06), '#fffbe6', w=0.5, res=0.07, emet=0.9)
        for i, (x, y, k) in enumerate(((-10.6, 5.6, 1.0), (10.6, 7.2, 1.3), (9.8, -5.6, 0.9))): g.posa('ll%d' % i, placa(estel(4, 2.6 * k, 0.6 * k, 90), 0.3, q(x, y, 3), T, r=0.05), '#fffbe0', w=0.6, res=0.08, emet=1)
        g.glow(q(0, 0, 5), 14, '#ffd45a', 0.46)
    elif v == 'passes':     # la bota d'un gegant que acaba de trepitjar: el terra s'aixeca al voltant
        B = T @ rot((0, 1, 0), 32); o = q(0.6, -7.4, 0); h = lambda x, y, z=0.0: o + B @ A(x, y, z)
        for i, (x, a, L, w_) in enumerate(((-9.0, 30, 6.4, 2.2), (-5.6, 14, 5.0, 2.1), (9.4, -28, 6.8, 2.2), (6.4, -12, 5.2, 2.1), (-2.6, 6, 3.4, 2.1), (2.6, -8, 3.2, 2.1))): peca('te%d' % i, [(-w_, -2.6), (-w_ * 0.8, L * 0.5), (-0.1, L), (w_ * 0.9, L * 0.42), (w_, -2.6)], 1.6, q(x, -9.0, -3.4 if abs(x) > 5 else 6.0), gir(a), '#8d7f8f', '#574c60', bis=0.5, w=1.4, r=0.15, s=i)
        peu = U(con(h(0, 2.2, -2.4), h(0, 2.2, 5.0), 4.0, 3.9), con(h(0, 2.2, 5.0), h(0.4, 1.9, 8.4), 3.9, 3.2), con(h(0, 2.0, -3.0), h(-0.2, 12.0, -3.8), 3.7, 4.0), k=2.0); peu = comu(peu, pla(h(0, 0.2, 0), B @ A(0, -1, 0)), 0.2)
        g.posa('peu', rugos(peu, 0.10, 1.5, 6), '#8a5a3a', w=1.8, res=0.16, brill=0.2, pell=taques('#9c6a44', '#573422', 2.6, 0.28, 5, 0.16))
        g.posa('so', comu(U(con(h(0, 0.4, -3.2), h(0, 0.4, 5.0), 4.3, 4.3), con(h(0, 0.4, 5.0), h(0.4, 0.4, 8.6), 4.3, 3.6), k=1.6), caixa(h(0, -0.4, 2.6), (9, 1.35, 14), 0.2, B), 0.2), '#3a2a26', w=1.6, res=0.15, pell=taques('#4a3832', '#241816', 2.0, 0.3, 4))
        g.posa('gi', torn([(3.2, 11.0), (4.9, 11.0), (5.7, 12.4), (5.6, 14.6), (4.7, 15.0), (3.2, 14.4)], h(-0.2, 0, -3.8), B, ang=lambda a, r, y: 1 + 0.03 * np.cos(8 * a)), '#d8c9a8', w=1.6, res=0.14, pell=taques('#e2d4b4', '#a08c68', 1.8, 0.3, 5))
        for y, z in ((7.8, -3.4), (4.4, 1.2)): R_ = B @ rot((1, 0, 0), 0 if z < 0 else 58); g.posa('co%d' % (y * 10), aro(h(0, y, z), 3.4, 4.5 if z < 0 else 4.35, 0.85, R_, 0.2), '#4a2e20', w=1.2, res=0.13); p = toca(peu, h(0, y, z), B @ A(-0.35, 0.0 if z < 0 else -0.8, -1), 20)[0]; g.posa('si%d' % (y * 10), caixa(p, (1.3, 1.3, 0.8), 0.2, B), OR, w=1.0, res=0.1, brill=0.7)
        for s in (-1, 1):
            for k, (x, y, a) in enumerate(((10.6, 0.4, 22), (11.0, 5.0, 8))): peca('im%d%d' % (s, k), [(-0.6, -1.9), (-0.2, 2.6), (0.2, 2.6), (0.6, -1.9)], 0.4, q(x * s, y, 1), gir(-(a + 62) * s), '#fff0c8', '#ffd98a', w=0.9, r=0.06, emet=0.8, s=k)
        g.glow(q(0, -8, 6), 11, '#ffcf8a', 0.30)
    return g


NOMS = {'ic_ulti': 'ulti', 'ic_u_mitjanit': 'mitjanit', 'ic_u_correfoc': 'correfoc', 'ic_u_gelada': 'gelada', 'ic_u_estels': 'estels', 'ic_u_corbs': 'corbs', 'ic_u_esbarzer': 'esbarzer', 'ic_u_arrel': 'arrel', 'ic_u_mans': 'mans', 'ic_u_passes': 'passes'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
