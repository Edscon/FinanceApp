# Equipament (1): el que va al cap i al pit. Cada peça és d'algú que ja no la fa servir: té cops, sargits i cremades, i de lluny
# es reconeix per la silueta. Al cap: un capell de ferro, una caputxa de corb, una barretina i una corona de roses seques.
# Al pit: un pitral reblat, una pell de llop, un davantal de ferrer i una capa de molsa.
from peces import *
from fig_icones import *
from fig_icones11 import llisa

FE1, FE2, FE3 = '#7d7f8e', '#454653', '#b9bccb'
VERM, VERM2 = '#9c2230', '#54101e'


def tiges(g, nom, L, r, col, col2, w=0.9, s=4): g.posa(nom, tubm(L, r, 10), col, w=w, res=0.12, pell=taques(col, col2, 1.6, 0.3, s))


def capell():
    g = fig(U=30, gir=-14, cap=12); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z)
    B = T @ rot((0, 0, 1), 9) @ rot((1, 0, 0), 10); o = q(0, 1.2, 0); h = lambda x, y, z=0.0: o + B @ A(x, y, z)
    # la corretja, per darrere i per davant, amb la sivella
    for s in (-1, 1):
        L = corba([h(7.4 * s, -1.6, 1), h(7.0 * s, -6.2, 2.4), h(3.6 * s, -10.4, 3.4), h(0.2 * s, -11.8, 3.8)], pas=9); tiges(g, 'co%d' % s, L, 0.95, '#7a4a2a', '#40240f', 1.1)
    g.posa('si', aro(h(3.4, -10.9, 4.0), 1.25, 2.1, 0.45, B @ rot((0, 0, 1), 32) @ rot((1, 0, 0), 90), 0.2), OR, w=0.9, res=0.1, brill=0.8)
    # l'ala, ampla i abonyegada
    ala = torn([(0, -1.5), (6.4, -1.5), (9.8, -2.9), (12.9, -4.4), (13.5, -4.1), (13.3, -3.4), (10.2, -1.7), (7.6, -0.2), (0, 0.2)], o, B)
    ala = treu(rugos(ala, 0.22, 4.0, 5), esfera(h(10.6, -4.6, 11.6), 3.2), k=1.0)
    g.posa('al', ala, FE1, w=1.7, res=0.15, brill=0.55, pell=taques(FE1, FE2, 3.0, 0.32, 5, 0.14))
    # la copa: puja en punta i té un bony de cop
    copa = torn([(0, -0.6), (7.7, -0.6), (7.9, 1.0), (7.4, 4.0), (6.0, 7.0), (3.8, 9.2), (1.5, 10.5), (0, 11.0)], o, B, suau=False)
    copa = treu(rugos(copa, 0.10, 3.0, 3), esfera(h(-7.6, 7.2, 6.2), 3.9), k=0.9)
    g.posa('cu', copa, FE1, w=1.7, res=0.15, brill=0.6, pell=taques('#8b8d9c', FE2, 3.2, 0.32, 7, 0.14))
    # la cresta, de davant a darrere, amb reblons, i la tira de baix
    L = corba([h(0.0, 0.2, 8.4), h(0.2, 4.2, 7.9), h(0.2, 8.0, 5.3), h(0, 11.2, 0.6), h(0, 9.4, -4.6)], pas=9)
    g.posa('cr', tubm(L, np.interp(np.linspace(0, 1, len(L)), [0, 0.6, 1], [1.15, 1.0, 0.8]), 12), FE3, w=1.1, res=0.12, brill=0.8, pell=taques(FE3, FE1, 2.0, 0.3, 4))
    for i, t in enumerate((0.13, 0.33, 0.52)): p = L[int(t * (len(L) - 1))]; reblo(g, 'rc%d' % i, p + (p - h(0, 3, 0)) / np.linalg.norm(p - h(0, 3, 0)) * 1.0, p - h(0, 3, 0), OR, 0.62, 0.55)
    g.posa('ti', aro(h(0, 0.6, 0), 7.7, 8.5, 1.0, B, 0.25), '#5a5b69', w=1.1, res=0.13, brill=0.5, pell=taques('#666878', '#34353f', 2.2, 0.3, 8))
    for i, a in enumerate((-66, -38, 14, 40, 66)): t = np.radians(a); d = B @ A(np.sin(t), 0, np.cos(t)); reblo(g, 'rt%d' % i, h(0, 0.6, 0) + d * 8.6, d, OR, 0.72, 0.6)
    g.raya([h(a, b, c) for a, b, c in ((3.4, 7.2, 6.0), (4.6, 5.0, 6.6), (6.0, 3.6, 5.8))], 0.5, marge=0.9); g.raya([h(a, b, c) for a, b, c in ((5.2, 7.0, 4.9), (6.2, 5.6, 4.8))], 0.4, marge=0.9)
    return g


def corb():
    g = fig(U=30, gir=-14, cap=6); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z)
    B = T @ rot((0, 1, 0), 52); o = q(-3.2, 0.4, 0); h = lambda x, y, z=0.0: o + B @ A(x, y, z); N1, N2, BL = '#35324a', '#17151f', '#5b6ea8'
    pl = taques(N1, N2, 2.2, 0.3, 4, 0.16); brillant = lambda V, N: pl(V, N) + (hexa(BL) - pl(V, N)) * (0.55 * st(0.55, 0.95, (N @ (T @ A(-0.5, 0.78, 0.36)))))[:, None]
    # el coll de plomes, tres fileres que cauen damunt les espatlles
    k = 0
    for f, (y, r, l, n) in enumerate(((-6.4, 5.6, 7.4, 15), (-4.2, 5.2, 6.4, 14), (-2.6, 5.4, 5.0, 13))):
        for i in range(n):
            a = np.radians(-172 + 344 * (i + 0.5 * (f % 2)) / (n - 1)); d = A(np.sin(a), 0, np.cos(a)); c = h(0, y, 0) + B @ d * (r * 0.8)
            e = 1 + 0.16 * np.sin(i * 2.3 + f); L = [c, c + B @ d * (2.6 * e) + T @ A(0, -l * 0.42 * e, 0), c + B @ d * (3.7 * e) + T @ A(0, -l * e, 0)]
            fulla(g, 'p%d' % k, L, 1.75, N1, np.cross(B @ d, T @ A(0, 1, 0)), w=1.0, pell=brillant, rev=N2); k += 1
    # la caputxa: rodona, amb la boca fosca
    cap = U(ovoide(h(0, 3.4, -0.6), (7.0, 7.2, 7.4), B), con(h(0, 1.0, 0), h(0, -5.4, 0), 6.4, 6.0), k=1.6)
    boca = ovoide(h(0, 0.4, 7.0), (4.3, 5.6, 4.6), B)
    g.posa('ca', treu(cap, boca, k=0.5), N1, w=1.6, res=0.15, pell=brillant); g.posa('fo', ovoide(h(0, 0.6, 2.6), (4.6, 6.0, 3.2), B), '#0c0a10', w=0.6, res=0.14, pla=1)
    # plomes curtes al clatell i al front
    for i in range(17):
        a, y = [(-150 + 34 * j, 8.6 - 0.5 * (j % 2)) for j in range(9)][i] if i < 9 else (-164 + 44 * (i - 9), 5.2); a = np.radians(a); d = A(np.sin(a), 0, np.cos(a))
        if abs(np.degrees(np.arctan2(d[0], d[2]))) < (46 if i >= 9 else 100): continue
        r = 4.6 if i < 9 else 6.6; c = h(0, y, -0.6) + B @ d * r; L = [c, c + B @ d * 1.9 + T @ A(0, -1.0, 0), c + B @ d * 2.7 + T @ A(0, -4.4, 0)]; fulla(g, 'n%d' % i, L, 1.7, N1, np.cross(B @ d, T @ A(0, 1, 0)), w=0.95, pell=brillant, rev=N2)
    # el bec, que surt del front i es corba avall
    L = corba([h(0, 6.8, 3.4), h(0, 7.6, 8.6), h(0, 6.6, 14.0), h(0, 3.2, 18.4), h(0, -0.6, 20.2)], pas=10); m = len(L); W = np.interp(np.linspace(0, 1, m), [0, 0.25, 0.65, 1], [3.4, 2.9, 1.8, 0.12])
    g.posa('be', tubm(L, W, 16), '#8d8598', w=1.6, res=0.13, brill=0.9, pell=taques('#9a92a2', '#4d475a', 2.8, 0.3, 6, 0.14)); g.raya([L[j] + T @ A(0.4, -0.35 * W[j], W[j] * 0.95) for j in range(4, m - 3, 3)], 0.6, marge=1.2)
    for s in (-1, 1): g.posa('na%d' % s, ovoide(h(2.35 * s, 8.6, 9.4), (0.35, 0.5, 1.2), B), '#0c0a10', w=0, res=0.1)
    # els ullets, dos punts d'ambre que miren des de dins
    for s in (-1, 1): g.posa('u%d' % s, ovoide(h(1.75 * s, 0.9, 5.7), (0.85, 0.5, 0.4), B @ rot((0, 0, 1), 14 * s)), '#ffc24a', w=0, emet=1, res=0.09)
    g.glow(h(0, 0.9, 6.4), 4.6, '#ffb03a', 0.34)
    return g


def barretina():
    g = fig(U=30, gir=-12, cap=10); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); B = T @ rot((0, 0, 1), 6) @ rot((1, 0, 0), 12); o = q(-3.4, -5.4, 0); h = lambda x, y, z=0.0: o + B @ A(x, y, z)
    pl = taques(VERM, VERM2, 2.8, 0.3, 4, 0.15)
    # el sac de llana: puja, es doblega i li cau la punta a la dreta
    bossa = tub([h(0, 2.0, 0), h(-0.7, 5.6, 0), h(0.4, 9.6, 0.3), h(4.6, 12.2, 1.2), h(9.4, 10.6, 2.6), h(12.0, 5.6, 3.4), h(12.6, -0.6, 3.8), h(12.0, -5.4, 4.0)], [7.2, 7.4, 6.2, 4.7, 4.1, 3.7, 3.4, 3.0], k=2.0)
    bossa = comu(bossa, U(pla(h(0, -0.4, 0), B @ A(0, -1, 0)), esfera(h(13.0, -4.0, 4.0), 7.0)), 0.1)
    g.posa('sa', rugos(bossa, 0.16, 1.1, 5), VERM, w=1.7, res=0.16, brill=0.12, pell=pl)
    # la vora negra, girada, amb el punt marcat
    g.posa('vo', rugos(torn([(0, -2.2), (7.4, -2.2), (8.5, -1.6), (8.8, 0.2), (8.5, 1.9), (7.4, 2.5), (0, 2.4)], h(0, -0.2, 0), B, suau=False), 0.14, 0.9, 7), '#2b2630', w=1.6, res=0.15, pell=taques('#3a3440', '#17131b', 2.4, 0.3, 6, 0.14))
    for i, a in enumerate(range(-66, 72, 12)): t = np.radians(a); d = B @ A(np.sin(t), 0, np.cos(t)); g.raya([h(0, -0.2, 0) + d * r + B @ A(0, y, 0) for r, y in ((8.6, -1.5), (8.95, 0.1), (8.7, 1.7))], 0.42, marge=0.9)
    # els plecs de la doblegada
    for L in ([(3.4, 7.0, 6.2), (5.2, 9.0, 5.8), (6.2, 12.0, 5.4)], [(5.6, 6.6, 5.2), (7.2, 8.4, 5.4), (8.6, 11.0, 5.6)], [(-5.4, 4.0, 5.6), (-3.2, 5.4, 7.2), (-0.6, 5.0, 8.0)], [(9.4, 3.6, 7.0), (11.0, 4.4, 7.6), (13.2, 4.0, 7.2)], [(9.8, -1.6, 7.0), (11.4, -1.0, 7.6), (13.4, -1.4, 7.4)]): g.raya([h(*p) for p in corba(L, pas=6)], 0.75, marge=1.6)
    # l'agulla: una calavera petita d'or que travessa la llana
    a, z = h(-6.0, 7.4, 6.6), h(1.4, 4.4, 9.4); d = (z - a) / np.linalg.norm(z - a); g.posa('ag', con(a - d * 2.2, z + d * 2.4, 0.42, 0.16), AC3, w=0.9, res=0.1, brill=1.0)
    crani(g, 'k', a - d * 1.2 + T @ A(0, 0.2, 1.0), T @ rot((0, 0, 1), 18), 0.40, OR, w=0.9, ull='#2a1408', fons='#2a1408', ang=8, dents=4, pell=metall('#ffdf86', OR2, 5))
    # un sargit
    for i, (x, y) in enumerate(((3.2, 4.4), (4.2, 4.0), (5.2, 3.6))): g.raya([h(x - 0.3, y + 0.8, 7.0), h(x + 0.3, y - 0.8, 7.0)], 0.5, marge=2.4)
    return g


def roses():
    g = fig(U=30, gir=-10, cap=24); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); B = rot((0, 0, 1), 5); o = A(0, -0.6, 0); h = lambda x, y, z=0.0: o + B @ A(x, y, z); FO, FO2 = '#4a3a3c', '#231a1f'
    r = np.random.default_rng(7); n = 150; a = np.linspace(0, 2 * np.pi, n); L = []
    for k in range(3):
        f = a * 5 + k * 2 * np.pi / 3; R = 8.6 + 1.3 * np.cos(f) + 0.35 * np.sin(3 * a + k); C = np.stack([R * np.sin(a), 1.6 * np.sin(f) + 0.5 * np.sin(2 * a + 1.0), R * np.cos(a)], 1); C[-1] = C[0]; C = np.array([h(*p) for p in C]); L.append(C)
        g.posa('br%d' % k, tubm(np.vstack([C, C[1:3]]), 1.25, 10), FO, w=1.15, res=0.13, brill=0.45, pell=taques(('#5a4648', '#4c3d44', '#604a42')[k], FO2, 1.6, 0.3, 4 + k))
    # les punxes: llargues cap enfora i cap amunt, fosques de baix
    for i in range(26):
        t = 2 * np.pi * (i + 0.35 * r.uniform(-1, 1)) / 26; C = L[i % 3]; p = C[int(t / (2 * np.pi) * (n - 1))]; d = A(np.sin(t), 0, np.cos(t)); up = (0.45, 1.5, -0.5, 1.0)[i % 4]; v = B @ (d + A(0, up, 0)); v = v / np.linalg.norm(v); l = (4.6, 5.8, 3.8, 5.2)[i % 4] * r.uniform(0.9, 1.15)
        e = p + v * l; c = np.cross(v, (0.3, 0.2, 0.9)) * 0.5; X = corba([p - v * 0.5, p + v * l * 0.55 + c * 0.35, e], pas=7); W = np.interp(np.linspace(0, 1, len(X)), [0, 0.3, 1], [1.25, 0.8, 0.05])
        g.posa('pu%d' % i, tubm(X, W, 9), '#c9b39a', w=0.9, res=0.1, brill=0.6, pell=lambda V, N, p=p, v=v, l=l: hexa('#6a5146') + (hexa('#e4d2b4') - hexa('#6a5146')) * st(0.0, 0.5, ((V - p) @ v) / l)[:, None])
    # tres roses seques, una de grossa al davant, i les fulles que els queden
    def rosa(n, c, k, d):
        d = d / np.linalg.norm(d); R = base((0.0, 1.0, 0.2), d); Z = R[:, 2]; Q = lambda x, y, z: c + (R[:, 0] * x + R[:, 1] * y + Z * z) * k
        g.posa(n + 'c', ovoide(Q(0, 0, 0.7), (1.0 * k, 1.0 * k, 1.2 * k), R), '#4a0d18', w=0.8, res=0.1)
        for f, (m, r0, r1, h1, o) in enumerate(((5, 2.0, 3.7, 0.6, 0.0), (5, 1.5, 2.7, 1.7, 0.6), (4, 0.9, 1.7, 2.6, 0.2))):
            for i in range(m):
                t0 = o + 2 * np.pi * i / m; G = []
                for u in np.linspace(-1, 1, 9):
                    t = t0 + u * 0.92 * np.pi / m * 1.35; e = 1 - 0.30 * u * u; G.append([Q(np.cos(t) * r, np.sin(t) * r, z) for r, z in ((r0 * 0.45, -0.3), (r0 * 0.85, h1 * 0.35), (r0 + (r1 - r0) * 0.55 * e, h1 * 0.85 * e), (r1 * e, h1 * e), (r1 * e * 1.05, h1 * e - 0.45))])
                g.posa('%s%d%d' % (n, f, i), graella(np.array(G)), '#8e1a2a', w=0.85, rev='#6a1220', brill=0.25, pell=taques(('#9a2030', '#a82636', '#b83040')[f], '#560d1a', 1.4, 0.3, i + f * 5))
    for i, (x, y, z, k) in enumerate(((-1.6, -2.0, 10.4, 1.35), (7.6, -0.4, 7.4, 0.95), (-8.6, 0.0, 6.4, 0.85))):
        c = h(x, y, z); d = B @ A(x * 0.5, 2.6, z); rosa('ro%d' % i, c, k, d)
        for s in (-1, 1): p = c + B @ A(1.4 * s * k, -0.8, 0); fulla(g, 'fu%d%d' % (i, s), [p, p + B @ A(2.2 * s, -0.4, 0.8) * k, p + B @ A(4.2 * s, -2.0, 0.8) * k], 1.25 * k, '#5e6a38', B @ A(0.2 * s, 0.7, 0.7), w=0.9, pell=taques('#6c7840', '#3a3f1e', 1.4, 0.3, i))
    g.glow(h(-1.6, -1.0, 11), 6.5, '#d0304a', 0.16)
    return g


def pitral():
    g = fig(U=33, gir=-16, cap=6); T = g.R.T; B = T @ rot((0, 1, 0), 16); o = T @ A(0, 1.6, 0); h = lambda x, y, z=0.0: o + B @ A(x, y, z)
    # les corretges de les espatlles i del costat
    for s in (-1, 1): L = corba([h(6.0 * s, 7.4, 3.2), h(6.6 * s, 10.8, 1.2), h(6.4 * s, 10.4, -2.6)], pas=8); g.posa('co%d' % s, tubm(L, 1.55, 10), '#6d4226', w=1.2, res=0.13, pell=taques('#7d4d2c', '#3e2412', 2.0, 0.3, 3)); g.posa('sv%d' % s, caixa(h(6.3 * s, 8.4, 4.0), (2.1, 1.0, 0.6), 0.25, B @ rot((1, 0, 0), -34)), OR, w=0.9, res=0.1, brill=0.5, pell=metall('#e8b850', OR2, 4))
    # el cos: pit bombat, cintura estreta, coll i braços oberts
    cos = U(ovoide(h(0, 2.0, -1.2), (10.4, 9.2, 7.2), B), ovoide(h(0, -6.4, -1.0), (7.8, 5.4, 6.0), B), k=2.6); cos = U(cos, con(h(0, 7.4, 5.4), h(0, -9.0, 4.6), 0.35, 0.35), k=2.0)
    cos = treu(cos, ovoide(h(0, 11.6, 2.6), (4.9, 4.6, 9.0), B), ovoide(h(12.0, 6.0, 0), (4.6, 7.0, 10.0), B), ovoide(h(-12.0, 6.0, 0), (4.6, 7.0, 10.0), B), k=0.35)
    cos = comu(comu(cos, pla(h(0, 0, -1.6), B @ A(0, 0, -1)), 0.2), pla(h(0, -9.0, 0), B @ A(0, -1, 0)), 0.25); cos = treu(cos, esfera(h(-5.4, -1.2, 9.4), 3.4), k=0.9)
    g.posa('co', rugos(cos, 0.08, 3.0, 4), FE1, w=1.8, res=0.16, brill=0.65, rev='#17141a', pell=taques('#8a8c9b', FE2, 3.4, 0.32, 5, 0.14))
    # dues làmines a la cintura
    for i, (y, r) in enumerate(((-9.4, 8.2), (-11.7, 9.0))):
        P = [(r * np.sin(t) * 1.04, y - 0.9 * np.cos(t), r * 0.72 * np.cos(t) - 0.6) for t in np.radians(np.linspace(-84, 84, 25))]; G = np.array([[h(x * (1 + 0.03 * k), yy - 2.6 * k, z + 0.9 * k) for k in np.linspace(0, 1, 6)] for x, yy, z in P])
        g.posa('la%d' % i, graella(G[::-1]), '#6d6f7e', w=1.4, brill=0.6, rev='#17141a', pell=taques('#777988', '#3a3b47', 2.6, 0.32, 6 + i, 0.14))
    # el rivet de llautó i els reblons
    def vora(n, P, r=0.55): L = np.array([toca(cos, h(x, y, 30), B @ A(0, 0, -1))[0] for x, y in P]); g.posa(n, tubm(L, r, 9), OR2, w=0.9, res=0.11, brill=0.7, pell=metall('#d9a648', '#7a521e', 4)); return L
    vora('vc', [(5.0 * np.sin(t), 11.4 - 4.7 * np.cos(t)) for t in np.radians(np.linspace(-52, 52, 21))])
    for s in (-1, 1): vora('vb%d' % s, [(s * (12.0 - 4.9 * np.cos(t)), 5.6 + 7.2 * np.sin(t)) for t in np.radians(np.linspace(-58, 34, 17))])
    for i, (x, y) in enumerate(((-6.4, 5.6), (6.4, 5.6), (-6.6, 1.0), (6.6, 1.0), (-6.2, -3.8), (6.2, -3.8), (-5.4, -7.4), (5.4, -7.4), (-2.6, 5.4), (2.6, 5.4))): p, n_ = toca(cos, h(x, y, 30), B @ A(0, 0, -1)); reblo(g, 'r%d' % i, p, n_, FE3, 0.78, 0.6)
    g.raya([toca(cos, h(x, y, 30), B @ A(0, 0, -1))[0] for x, y in ((3.6, 3.6), (4.6, 0.8), (4.2, -1.8), (5.0, -4.0))], 0.6, marge=0.9); g.raya([toca(cos, h(x, y, 30), B @ A(0, 0, -1))[0] for x, y in ((2.6, 1.8), (3.2, -0.4))], 0.4, marge=0.9)
    g.raya([toca(cos, h(x, y, 30), B @ A(0, 0, -1))[0] for x, y in ((-7.0, -0.2), (-5.4, -0.9), (-3.6, -0.4))], 0.45, marge=0.9)
    return g


def llop():
    g = fig(U=33, gir=-12, cap=6); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); P1, P2, P3 = '#8d8a92', '#4b4852', '#c9c5c8'; r = np.random.default_rng(5)
    # la pell: dues bandes que cauen de les espatlles, amb els flocs de la vora
    def banda(s):
        vora = [(1.2, 3.6), (8.6, 5.2), (11.2, 2.0), (12.2, -2.6), (11.0, -7.6), (9.6, -12.2), (6.4, -10.6), (4.6, -6.6), (2.0, -2.4)]
        P = []
        for i, (a, b) in enumerate(zip(vora, vora[1:] + vora[:1])):
            a, b = np.array(a), np.array(b); m = 3 if i in (1, 2, 3, 4, 5, 6) else 1; d = b - a; n = np.array([d[1], -d[0]]); n = n / np.linalg.norm(n) * -1
            for j in range(m): P += [a + d * j / m, a + d * (j + 0.62) / m + n * (r.uniform(0.9, 1.6) if m > 1 else 0)]
        g.posa('pe%d' % s, placa([(s * x, y) for x, y in (P if s > 0 else P[::-1])], 1.5, q(0, 0, -1.0), T @ rot((0, 1, 0), -10 * s), r=0.5), P1, w=1.7, res=0.16, pell=taques(P1, P2, 2.6, 0.34, 4 + s, 0.16, eix=(1.8, 0.7, 1)))
        for i in range(20):
            x, y = r.uniform(3.4, 10.6), r.uniform(-9.4, 3.4)
            if x < 3.4 + max(0, -y) * 0.42: continue
            g.raya([q(s * x, y, 1.2), q(s * (x + 0.3), y - 0.9, 1.3), q(s * (x + 0.1), y - 2.0, 1.2)], 0.5, marge=2.6)
        # la pota que penja, amb les urpes
        L = corba([q(s * 7.6, -9.6, 0.6), q(s * 7.2, -12.0, 1.2), q(s * 6.0, -13.4, 1.6)], pas=6); g.posa('po%d' % s, U(tub(L, 1.5, 0.4), ovoide(L[-1], (1.9, 1.35, 1.5), T), k=0.6), P2, w=1.1, res=0.12, pell=taques('#5d5a64', '#34323a', 1.6, 0.3, 4))
        for j in (-1, 0, 1): g.posa('ug%d%d' % (s, j), con(L[-1] + T @ A(-0.4 * s + 1.0 * j, -0.7, 0.8), L[-1] + T @ A(-0.6 * s + 1.25 * j, -2.2, 1.2), 0.42, 0.06), '#efe3c8', w=0.7, res=0.08)
    banda(-1); banda(1)
    # el coll de pèl espès
    for i in range(22):
        a = np.radians(-100 + 200 * i / 21); d = A(np.sin(a) * 1.0, -abs(np.cos(a)) * 0.55 - 0.1, 0.35); c = q(6.0 * np.sin(a), 3.0 - 2.2 * np.cos(a), 1.6); e = r.uniform(0.85, 1.2); L = [c, c + T @ d * 2.4 * e, c + T @ (d + A(0, -0.55, 0)) * 4.6 * e]; fulla(g, 'cl%d' % i, L, 1.45, P3 if i % 3 else P1, T @ A(np.cos(a), np.sin(a) * 0.4, 0), w=0.9, pell=taques(P3 if i % 3 else P1, P1 if i % 3 else P2, 1.6, 0.3, i))
    # el cap del llop, ajagut damunt el pit: orelles, musell, nas i els ullals de dalt
    c = lambda x, y, z=0.0: q(0, 5.4, 4.0) + T @ rot((1, 0, 0), 16) @ A(x, y, z); R = T @ rot((1, 0, 0), 16)
    for s in (-1, 1):
        g.posa('or%d' % s, placa(llisa([(-2.3, -1.6), (-1.6, 2.6), (0.4, 6.4), (2.0, 2.4), (2.3, -1.6)], [2, 0]), 0.8, c(4.6 * s, 4.6, -0.6), R @ rot((0, 0, 1), -20 * s) @ rot((0, 1, 0), 16 * s), r=0.4), P1, w=1.4, res=0.13, pell=taques(P1, P2, 1.8, 0.3, 5)); g.posa('oi%d' % s, placa(llisa([(-1.2, -1.2), (-0.7, 1.8), (0.4, 4.2), (1.1, 1.6), (1.2, -1.2)], [2, 0]), 0.5, c(4.6 * s, 4.6, 0.5), R @ rot((0, 0, 1), -20 * s) @ rot((0, 1, 0), 16 * s), r=0.2), '#3b2c34', w=0.5, res=0.12)
    cap = U(ovoide(c(0, 1.0, 0), (6.4, 5.0, 4.6), R), ovoide(c(-3.4, -1.0, 0.8), (3.2, 3.0, 3.2), R), ovoide(c(3.4, -1.0, 0.8), (3.2, 3.0, 3.2), R), k=1.2); cap = U(cap, con(c(0, -0.6, 3.0), c(0, -5.4, 5.6), 3.0, 2.0), k=1.0)
    def pell(V, N): x = (V - c(0, 0, 0)) @ R; o = taques(P1, P2, 2.2, 0.3, 6, 0.16)(V, N); m = st(1.9, 1.0, np.abs(x[:, 0])) * st(-0.5, 1.5, x[:, 1]) + st(2.2, 3.4, np.abs(x[:, 0])) * st(0.8, -1.0, x[:, 1]) * 0.9; return o + (hexa(P3) - o) * np.clip(1.0 * st(2.4, 3.6, np.abs(x[:, 0])) * st(0.6, -1.2, x[:, 1]), 0, 1)[:, None] + (hexa(P2) - o) * (0.7 * st(1.4, 0.6, np.abs(x[:, 0])) * st(0.0, 1.8, x[:, 1]))[:, None]
    g.posa('cp', cap, P1, w=1.7, res=0.14, brill=0.25, pell=pell); g.posa('ns', U(ovoide(c(0, -6.2, 7.0), (1.6, 1.05, 1.0), R), ovoide(c(0, -6.9, 6.8), (0.8, 0.8, 0.8), R), k=0.3), '#1b171d', w=0.9, res=0.1, brill=1.0)
    for s in (-1, 1):
        g.raya([toca(cap, c(x * s, y, 30), R @ A(0, 0, -1))[0] for x, y in ((1.7, 0.2), (2.8, 0.9), (4.2, 0.7), (5.0, 1.5))], 1.15, marge=0.9); g.raya([toca(cap, c(x * s, y, 30), R @ A(0, 0, -1))[0] for x, y in ((1.5, 1.8), (2.9, 2.6), (4.2, 2.6))], 0.6, marge=0.9)
        g.posa('ul%d' % s, con(c(1.25 * s, -7.0, 5.4), c(1.35 * s, -9.6, 5.6), 0.55, 0.07), '#f4ecd6', w=0.9, res=0.09, brill=0.7); g.raya([toca(cap, c(x * s, y, 30), R @ A(0, 0, -1))[0] for x, y in ((0.5, -5.6), (1.2, -5.2), (1.9, -3.8))], 0.55, marge=1.2)
    return g


def davantal():
    g = fig(U=30, gir=-12, cap=4); T = g.R.T; B = T @ rot((0, 0, 1), -3); q = lambda x, y, z=0.0: B @ A(x, y, z); C1, C2 = '#8c5630', '#4b2a16'
    amp = lambda v: np.interp(v, [0, 0.10, 0.30, 0.42, 0.55, 1.0], [4.3, 4.7, 5.4, 8.6, 9.0, 9.8]); y = lambda v: 9.4 - 22.0 * v; nu, nv = 57, 46
    fons = lambda u, v: 2.6 * (1 - u * u) + (1.05 * np.cos(u * 9.0 + 0.6) * max(0, v - 0.40) * 1.7)
    G = np.array([[q(amp(v) * u + 0.3 * np.sin(5 * v), y(v) + (0.8 * np.cos(u * 6) + 0.5 * np.sin(u * 13)) * max(0, v - 0.9) * 8 - 0.9 * u * u * (v < 0.05), fons(u, v)) for v in np.linspace(0, 1, nv)] for u in np.linspace(-1, 1, nu)])
    # la tira del coll i la de darrere
    L = corba([q(-3.9, 8.8, 1.2), q(-4.6, 12.4, -0.6), q(0, 14.0, -1.6), q(4.6, 12.4, -0.6), q(3.9, 8.8, 1.2)], pas=9); g.posa('co', tubm(L, 0.95, 10), C2, w=1.2, res=0.13, pell=taques('#6b3f22', '#2f1a0d', 1.8, 0.3, 4))
    g.posa('da', graella(G[::-1]), C1, w=1.8, rev=C2, brill=0.3, pell=taques(C1, C2, 3.2, 0.32, 5, 0.15))
    z = lambda u, v: q(amp(v) * u + 0.3 * np.sin(5 * v), y(v), fons(u, v) + 0.12)
    # el pespunt
    for s in (-1, 1):
        for i in range(17): v = 0.06 + i * 0.054; g.raya([z(s * (1 - 0.75 / amp(v)), v), z(s * (1 - 0.75 / amp(v + 0.026)), v + 0.026)], 0.5, marge=1.0)
    for i in range(6): g.raya([z(-0.72 + i * 0.27, 0.045), z(-0.72 + i * 0.27 + 0.13, 0.045)], 0.5, marge=1.0)
    # la tira de la cintura, amb el nus i els caps que pengen
    P = np.array([z(u, 0.40 + 0.012 * np.cos(u * 3)) + B @ A(0, 0, 0.4) for u in np.linspace(-1.02, 1.02, 21)]); g.posa('ci', graella(np.stack([P + B @ A(0, k, 0.25 * np.cos(k)) for k in np.linspace(1.0, -1.0, 6)], 1)), '#5a351d', w=1.2, brill=0.4, pell=taques('#6d4224', '#2f1a0d', 2.0, 0.3, 7))
    n = z(0.34, 0.40) + B @ A(0, 0, 1.3); g.posa('nu', U(ovoide(n, (1.5, 1.35, 1.1), B), k=0.3), '#6d4224', w=1.1, res=0.12, pell=taques('#7a4b29', '#3a2110', 1.6, 0.3, 3))
    for i, P_ in enumerate((((0, 0), (1.4, -2.6), (0.8, -5.6), (1.9, -8.0)), ((0, 0), (-1.2, -2.2), (-0.6, -4.4), (-1.6, -6.2)))): L = corba([n + B @ A(a, b, 0.5) for a, b in P_], pas=7); g.posa('cu%d' % i, tubm(L, np.linspace(0.95, 0.7, len(L)), 9), '#6d4224', w=1.0, res=0.12, pell=taques('#7a4b29', '#3a2110', 1.6, 0.3, 5 + i))
    # la butxaca, amb el martell a dins
    bx, by = -3.6, -6.0; m0, m1 = q(bx - 0.4, by - 1.0, 3.4), q(bx - 1.4, by + 6.4, 3.8); g.posa('ma', con(m0, m1, 0.75, 0.72), FU, w=1.0, res=0.12, pell=fusta(3)); g.posa('mc', caixa(m1 + B @ A(-0.1, 0.4, 0), (2.7, 1.35, 1.3), 0.3, B @ rot((0, 0, 1), 8)), FE1, w=1.3, res=0.12, brill=0.7, pell=taques(FE3, FE2, 2.0, 0.3, 4))
    g.posa('bu', placa([(-3.4, 2.4), (-3.0, -2.6), (0, -3.3), (3.0, -2.6), (3.4, 2.4), (0, 2.0)], 0.55, q(bx, by, 3.6), B, r=0.3), '#7a4a28', w=1.3, res=0.13, pell=taques('#96603a', '#4b2a16', 2.4, 0.3, 8, 0.14)); g.raya([q(bx + a, by + b, 4.3) for a, b in ((-2.5, 1.7), (-2.2, -2.0), (0, -2.6), (2.2, -2.0), (2.5, 1.7))], 0.5, marge=1.0)
    # les cremades: forats amb la vora encesa
    for i, (u, v, k) in enumerate(((0.46, 0.60, 1.0), (0.62, 0.80, 1.35), (-0.30, 0.90, 0.9), (0.30, 0.20, 0.75), (0.10, 0.74, 0.6))):
        c = z(u, v) + B @ A(0, 0, 0.15); f = [(1.25 * k * (1 + 0.22 * np.sin(3 * t + i)) * np.cos(t), 1.05 * k * (1 + 0.2 * np.cos(2 * t + i)) * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 15)[:-1]]
        g.posa('fr%d' % i, placa([(a * 1.35, b * 1.35) for a, b in f], 0.12, c, B, r=0.05), '#ff7a26', w=0.8, res=0.09, emet=0.9); g.posa('ff%d' % i, placa(f, 0.22, c + B @ A(0, 0, 0.1), B, r=0.05), '#160b0a', w=0, res=0.09); g.glow(c, 2.6 * k, '#ff7a26', 0.4)
    return g


def molsa():
    g = fig(U=30, gir=-12, cap=6); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); V1, V2, V3 = '#6f8f3a', '#33491f', '#a7c258'; pl = taques(V1, V2, 2.0, 0.34, 4, 0.18)
    def clapes(V, N): o = pl(V, N); m = st(0.36, 0.5, soroll3(V * 0.42, 9)); return o + (hexa(V3) - o) * (0.7 * m)[:, None]
    nu, nv = 121, 44; r = lambda v: np.interp(v, [0, 0.08, 0.22, 0.5, 1.0], [3.4, 5.4, 7.6, 9.2, 11.4])
    def pt(a, v): p = 0.95 * v * np.cos(9 * a + 1.2 * v) + 0.45 * v * np.sin(16 * a); R = r(v) + p; return q(R * np.sin(a), 5.2 - 17.6 * v, R * 0.72 * np.cos(a))
    A0 = np.radians(np.linspace(14, 346, nu)); G = np.array([[pt(a, v) for v in np.linspace(0, 1, nv)] for a in A0])
    g.posa('fo', ovoide(q(0, -4.0, -1.0), (6.6, 9.0, 3.0), T), '#120f0c', w=0.4, res=0.16, pla=1)
    g.posa('ca', graella(esparraca(G, 0.17, 15, 6)), V1, w=1.8, rev='#1c2a14', pell=clapes)
    # la caputxa, buida
    cp = treu(U(ovoide(q(0, 7.2, -0.8), (5.6, 5.9, 5.2), T), con(q(0, 9.4, -1.6), q(-1.2, 13.4, -3.6), 3.4, 0.7), k=2.0), ovoide(q(0.2, 6.2, 4.0), (3.6, 4.3, 4.6), T), k=0.5)
    g.posa('cp', rugos(cp, 0.24, 1.1, 5), V1, w=1.7, res=0.15, pell=clapes); g.posa('cf', ovoide(q(0.2, 6.2, 0.6), (3.8, 4.4, 2.0), T), '#0e0c0a', w=0.4, res=0.14, pla=1)
    # els coixins de molsa de les espatlles i les gotes de rosada
    for i, (x, y, z, k) in enumerate(((-6.4, 1.6, 4.0, 2.4), (-4.0, 3.0, 5.0, 1.9), (5.8, 1.8, 4.4, 2.5), (3.4, 3.0, 5.2, 1.8), (8.4, -1.6, 4.0, 1.8), (-8.4, -1.8, 3.4, 1.7), (0.6, 12.4, 0.6, 1.5))): g.posa('mo%d' % i, rugos(ovoide(q(x, y, z), (k, k * 0.72, k * 0.8), T), 0.34, 0.8, 5 + i), V3, w=1.0, res=0.12, pell=taques(V3, V1, 1.0, 0.36, 7 + i, 0.2))
    # els bolets
    for i, (x, y, z, k, a, col) in enumerate(((-6.8, 3.4, 5.0, 1.15, 14, '#d8542e'), (-4.6, 4.4, 5.6, 0.8, -8, '#e0703a'), (6.6, 3.6, 5.2, 1.0, -16, '#d8542e'))):
        R = T @ rot((0, 0, 1), a); c = q(x, y, z); g.posa('bp%d' % i, con(c, c + R @ A(0, 2.2 * k, 0), 0.75 * k, 0.62 * k), '#efe0c0', w=0.9, res=0.09); g.posa('bc%d' % i, torn([(0, 1.6), (2.2, 1.5), (2.5, 1.9), (2.2, 2.8), (1.2, 3.7), (0, 4.0)] if k == 1 else [(a_ * k, b_ * k) for a_, b_ in [(0, 1.6), (2.2, 1.5), (2.5, 1.9), (2.2, 2.8), (1.2, 3.7), (0, 4.0)]], c, R), col, w=1.1, res=0.1, brill=0.6)
        for j, (u, v) in enumerate(((-0.9, 2.9), (0.6, 3.3), (1.3, 2.4))): g.posa('bt%d%d' % (i, j), esfera(c + R @ A(u * k, v * k, 1.35 * k + 0.25), 0.36 * k), '#fff2d6', w=0, res=0.08)
    # el fermall: una fulla de fusta
    g.posa('fe', placa(llisa([(0, -2.6), (1.7, -0.8), (1.6, 0.9), (0, 2.8), (-1.6, 0.9), (-1.7, -0.8)], [0, 3]), 0.6, q(0.2, 0.8, 7.0), T @ rot((0, 0, 1), -30), r=0.3), '#8a5a30', w=1.1, res=0.11, brill=0.4, pell=fusta(5)); g.raya([q(-0.9, -0.8, 7.8), q(1.3, 2.6, 7.8)], 0.5, marge=1.0)
    for i, (x, y, z) in enumerate(((-7.4, -5.6, 5.6), (4.6, -7.4, 7.2), (7.6, -4.4, 5.6), (-3.8, -10.4, 7.6))): g.posa('ro%d' % i, esfera(q(x, y, z), 0.55), '#dff6ff', w=0.5, emet=0.9, res=0.08); g.glow(q(x, y, z), 1.6, '#bff0ff', 0.3)
    return g


NOMS = {'ic_eq_capell': 'capell', 'ic_eq_corb': 'corb', 'ic_eq_barretina': 'barretina', 'ic_eq_roses': 'roses', 'ic_eq_pitral': 'pitral', 'ic_eq_llop': 'llop', 'ic_eq_davantal': 'davantal', 'ic_eq_molsa': 'molsa'}
def fes(v): return globals()[v]()
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
