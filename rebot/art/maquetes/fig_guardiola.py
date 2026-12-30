# En Bacó, la guardiola (0.107), en gran, per treure el cap per dalt del seu plafó, i en petit, per a la icona.
# Va començar de guardiola de fang en una casa de préstecs; un dia es va comptar el que duia a dins i va decidir que el negoci era seu. Ara va dret, amb l'abric
# de l'antic amo, la cadena d'or i el cadenat; el que li dones se'l posa per la ranura del cap, i et mira de cua d'ull per veure si en portes més.
from fig_corb import *
from fig_icones28 import fig
from fig_piles import munt as pila

PELL, PELL2, ROSA = '#cf8474', '#8c4644', '#e0a08c'
pell_ = lambda s=3: taques(PELL, PELL2, 3.2, 0.24, s, 0.18)
ABR, ABR2, PLEL, PLEL2, ARM = '#43304f', '#1f1528', '#d9cbb4', '#84715f', '#7d2b34'

def cap_(g, c, T, k=1.0, w=1.5, mira_=0.55):
    """El cap: mira cap a +Z. mira_: cap a quin costat mira de cua d'ull."""
    q = lambda *v: c + T @ (A(*v) * k); r = lambda *v: tuple(x * k for x in v); d = lambda *v: T @ A(*v)
    cr = U(ovoide(q(0, 1.6, -1.2), r(10.2, 9.4, 9.4), T), ovoide(q(-6.4, -4.2, 2.6), r(5.8, 5.2, 5.8), T), ovoide(q(6.4, -4.2, 2.6), r(5.8, 5.2, 5.8), T), ovoide(q(0, -7.6, 3.4), r(7.2, 4.6, 5.8), T), k=3.0 * k)
    forat = caixa(q(0, 11.4, -0.6), r(4.3, 4.0, 0.95), 0.2 * k, T)
    g.posa('cr', rugos(treu(cr, forat, k=0.2 * k), 0.10, 2.4, 4), PELL, w=w, res=0.17 * k, brill=0.22, rev='#1a1016', pell=pell_(5))
    # la ranura, vorejada d'or, amb la pedra que hi acaba de posar
    vora = treu(caixa(q(0, 10.2, -0.6), r(5.7, 1.15, 2.3), 0.5 * k, T), caixa(q(0, 11.4, -0.6), r(4.3, 4.0, 0.95), 0.2 * k, T)); g.posa('vo', vora, LLAU, w=w * 0.85, res=0.12 * k, brill=0.9, pell=met(5))
    for s in (-1, 1): reblo(g, 'vr%d' % s, q(5.0 * s, 11.3, -0.6), d(0, 1, 0), '#f3d48c', 0.42 * k, 0.6)
    gema(g, 'ge', q(-0.4, 15.0, -0.6), T, 0.50 * k, SA, 12, 21, 1.1, 1.35); g.glow(q(0, 14, 1), 8 * k, '#3f94ff', 0.42)
    # el morro: gros, rodó i rosat, amb els dos forats
    g.posa('mo', con(q(0, 0.6, 5.0), q(0, 0.5, 8.6), 5.0 * k, 4.5 * k), PELL, w=w * 0.9, res=0.15 * k, brill=0.25, pell=pell_(8))
    g.posa('mp', rugos(ovoide(q(0, 0.4, 12.4), r(5.9, 4.7, 1.9), T), 0.06, 2.0, 5), ROSA, w=w, res=0.13 * k, brill=0.4, pell=taques('#e6a893', '#b56a5c', 2.6, 0.2, 9, 0.2))
    for s in (-1, 1): g.posa('na%d' % s, ovoide(q(2.15 * s, 0.4, 14.05), r(1.05, 1.75, 0.6), T @ rot(Z_, -14 * s)), '#3a1118', w=0.7, res=0.08 * k, pla=0.8)
    for y, a in ((5.6, 2.3), (6.8, 1.7)): g.raya([toca(cr, q(x, y - 0.6 * (x / a) ** 2, 30), d(0, 0, -1))[0] for x in np.linspace(-a, a, 9)], 0.5 * k, marge=1.2)
    # la boca: un somriure de costat que ensenya les dents, una d'or
    M = [(-8.8, -2.6), (-7.4, -5.2), (-4.2, -7.2), (0, -7.9), (4.2, -7.0), (7.6, -4.6), (9.6, -0.8)]; P = np.array([toca(cr, q(x, y, 30), d(0, 0, -1))[0] for x, y in M]); P = corba(P, pas=8); t = np.linspace(0, 1, len(P))
    R_ = np.interp(t, [0, 0.3, 0.62, 0.85, 1], [0.3, 1.55, 2.25, 1.7, 0.3]) * k; g.posa('bo', tubm(P, R_, 12), '#34101a', w=1.0, res=0.1, pla=0.7)
    for i, u in enumerate((0.20, 0.285, 0.37, 0.455, 0.54, 0.625, 0.71, 0.795, 0.875)):
        j = int(u * (len(P) - 1)); p, tg = P[j], P[j + 1] - P[j - 1]; n = d(0, 0, 1); tg = tg / np.linalg.norm(tg); D = np.stack([tg, np.cross(n, tg), n], 1); D[:, 2] /= np.linalg.norm(D[:, 2]); h = R_[j] * 0.80
        g.posa('de%d' % i, caixa(p + n * R_[j] * 0.84, (0.92 * k, h, 0.55 * k), 0.28 * k, D), '#f0c45a' if i == 6 else '#eadfc4', w=0.75, res=0.08 * k, brill=0.8 if i == 6 else 0.35)
    for s, u in ((-1, 0.10), (1, 0.93)):   # els ullals
        p = P[int(u * (len(P) - 1))]; V = corba([p - d(0, 0.6, 0.6) * k, p + d(0.8 * s, 1.6, 1.8) * k, p + d(1.2 * s, 4.4, 2.0) * k], pas=8); g.posa('uk%d' % s, tubm(V, np.interp(np.linspace(0, 1, len(V)), [0, 0.6, 1], [1.15, 0.85, 0.12]) * k, 12), '#efe3c6', w=1.0, res=0.09, brill=0.45, pell=taques('#f1e6ca', '#a68f62', 2.0, 0.24, 4 + s))
    g.raya([toca(cr, q(x, y, 30), d(0, 0, -1))[0] for x, y in ((10.2, -2.6), (10.6, -0.6), (10.0, 1.0))], 0.6 * k, marge=1.2)   # el plec de la galta que riu
    # els ulls, humans i murris: l'un mig aclucat, l'altre amb la cella amunt
    for s in (-1, 1):
        p, n = toca(cr, q(4.9 * s, 4.7, 40), d(0, 0, -1)); B = base(d(0, 1, 0), n * 0.6 + d(0, 0, 0.6)); p = p - n * 0.55 * k; cl = s > 0
        g.posa('ul%d' % s, ovoide(p, r(2.75, 2.35, 1.35), B), '#f6ecd0', w=1.05, res=0.09 * k, omb=0.35, brill=0.3); o = p + B @ A(mira_, -0.25, 1.12) * k
        g.posa('ir%d' % s, ovoide(o, r(1.28, 1.38, 0.42), B), '#8a4a1c', w=0.6, res=0.06 * k, omb=0.3); g.posa('ni%d' % s, ovoide(o + B @ A(0.08, 0, 0.26) * k, r(0.72, 0.85, 0.3), B), '#150b10', w=0, res=0.05 * k, pla=1); g.posa('br%d' % s, ovoide(o + B @ A(-0.5, 0.6, 0.5) * k, r(0.34, 0.34, 0.2), B), '#ffffff', w=0, res=0.04 * k, emet=1, ombra=0)
        dal, bai = (1.55, 2.15) if cl else (2.0, 2.3); g.posa('pd%d' % s, ovoide(p + B @ A(0, dal, 0.35) * k, r(3.15, 1.5 if cl else 1.1, 1.55), B @ rot(Z_, 15 * s)), PELL, w=1.0, res=0.1 * k, pell=pell_(12)); g.posa('pb%d' % s, ovoide(p + B @ A(0, -bai, 0.25) * k, r(2.9, 1.0, 1.35), B @ rot(Z_, 5 * s)), PELL, w=0.9, res=0.1 * k, pell=pell_(14))
        y, a = (3.1, 24) if cl else (4.5, -26)   # la cella, de pèl gruixut
        C = [p + B @ A(x, y + 0.055 * (4 - x * x) + np.tan(np.radians(a)) * x * 0.75, 0.9) * k for x in np.linspace(-2.9, 2.9, 9)]; g.posa('ce%d' % s, rugos(tub(C, [0.45 * k, 0.8 * k, 0.98 * k, 1.05 * k, 1.05 * k, 1.0 * k, 0.9 * k, 0.7 * k, 0.4 * k], k=0.3 * k), 0.12 * k, 0.7 * k, 5), '#5b2c2c', w=1.0, res=0.09 * k)
    # les orelles, grosses i en punta: l'una doblegada, l'altra amb una mossegada i dues anelles
    F0 = [(0.6, 11.6), (3.4, 8.0), (5.0, 3.8), (4.0, -0.6), (-4.0, -0.6), (-4.8, 3.8), (-2.6, 8.4)]; F1 = [(0.6, 11.6), (2.6, 9.0), (2.0, 7.4), (4.2, 6.4), (5.0, 3.8), (4.0, -0.6), (-4.0, -0.6), (-4.8, 3.8), (-2.6, 8.4)]; esc = lambda L, u: [(x * k * u, y * k * u) for x, y in L]
    for s, F in ((-1, F0), (1, F1)):
        o = q(7.6 * s, 7.2, -0.6); D = T @ rot(Z_, -42 * s) @ rot(Y_, 26 * s) @ rot(X_, 12)
        g.posa('or%d' % s, placa(esc(F, 1.0), 1.05 * k, o, D, r=0.45 * k, bisell=0.45 * k), PELL, w=w * 0.9, res=0.14 * k, brill=0.2, pell=pell_(20 + s)); g.posa('oi%d' % s, placa(esc(F0, 0.66), 0.5 * k, o + D @ A(0, 0.9, 1.0) * k, D, r=0.25 * k), '#7c2f38', w=0.8, res=0.12 * k, pla=0.35)
        if s > 0:
            for i, (x, y) in enumerate(((3.9, 3.0), (3.6, 1.0))): g.posa('an%d' % i, aro(o + D @ A(x + 0.6, y, 0.2) * k, 1.0 * k, 1.75 * k, 0.42 * k, D @ rot(Y_, 68)), LLAU, w=0.9, res=0.09 * k, brill=0.9, pell=met(6 + i))
    return cr

def coll(g, c, T, r1, r2, k=1.0, n=22, w=1.3, s=5):
    """El coll de pell de l'abric: dues voltes de flocs, amb taques d'ermini."""
    R = np.random.default_rng(s); g.posa('cb', tubm(np.array([c + T @ A(r1 * np.sin(a), -0.6 * np.cos(a), r2 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 49)]), 2.7 * k, 11), PLEL, w=w, res=0.2, pell=taques(PLEL, PLEL2, 2.0, 0.26, s))
    for j in range(2):
        for i in range(n):
            a = 2 * np.pi * (i + 0.5 * j) / n + R.uniform(-0.05, 0.05); d = A(np.sin(a), 0, np.cos(a)); p = c + T @ (d * A(r1, 1, r2) + d * (1.0 + 0.7 * j) * k + A(0, (1.2 - 2.0 * j) * k - 0.6 * np.cos(a), 0)); f = T @ (d * R.uniform(2.6, 3.6) + A(R.uniform(-0.5, 0.5), -R.uniform(2.2, 3.4), 0)) * k
            C2 = '#3b2a30' if (i * 5 + j * 3) % 9 == 0 else PLEL; g.posa('cf%d_%d' % (j, i), tubm(corba([p, p + f * 0.55 + T @ A(0, 0.5, 0) * k, p + f], pas=5), np.interp(np.linspace(0, 1, 11), [0, 0.45, 1], [1.45, 1.35, 0.12]) * k, 9), C2, w=0.95, res=0.14, pell=taques(C2, PLEL2 if C2 == PLEL else '#1c1318', 1.6, 0.3, 30 + i))

def gran():
    g = Figura(gir=-14, cap=6, U=78, y0=60.5, alt=60.5, px=12); q = lambda x, y, z=0.0: A(x, y, z)
    # la panxa, dins d'una armilla que a penes corda, i l'abric de l'antic amo
    pa = U(ovoide(q(0, 6, 1.5), (14.6, 15.5, 12.4)), ovoide(q(0, 17, -0.5), (12.0, 8.5, 9.0)), k=4)
    g.posa('pa', pa, ARM, w=1.5, res=0.2, pell=drap('#8c303a', '#45141d', 6)); 
    ab = treu(U(ovoide(q(0, 5, -0.6), (17.0, 17.6, 13.4)), ovoide(q(0, 17.4, -1.6), (14.6, 8.6, 9.8)), k=4), con(q(0, -14, 15), q(0, 21, 13), 10.6, 6.0), k=0.5); g.posa('ab', rugos(ab, 0.16, 3.0, 7), ABR, w=1.6, res=0.2, rev='#120c17', pell=drap('#4a3557', ABR2, 8, 0.34))
    for s in (-1, 1):   # la vora de l'abric, de pell
        V = [toca(pa, (x * s, y, 0), (0, 0, -1))[0] + A(1.0 * s, 0, 0.9) for x, y in ((6.6, 20), (8.2, 14), (9.4, 8), (10.0, 2), (10.0, -4))]; V = corba(V, pas=8); g.posa('vp%d' % s, rugos(tub(V, [1.9 + 0.25 * np.sin(i * 1.7) for i in range(len(V))], k=0.6), 0.34, 1.0, 5), PLEL, w=1.25, res=0.18, pell=taques(PLEL, PLEL2, 1.8, 0.28, 14 + s))
    for i, y in enumerate((14.6, 10.0, 5.2, 0.4)):   # els botons, i els plecs de la roba que estira
        p, n = toca(pa, (0, y, 0), (0, 0, -1)); reblo(g, 'bt%d' % i, p + n * 0.15, n, '#f0c870', 1.15, 0.95)
        for s in (-1, 1): g.raya([toca(pa, (s * x, y + 0.5 * np.sin(x * 0.6) * (1 if i % 2 else -1), 0), (0, 0, -1))[0] for x in np.linspace(1.6, 5.0 + (i % 2), 7)], 0.5, marge=1.6)
    # la cadena d'or, amb el cadenat
    C = [toca(pa, (x, 13.2 - 7.4 * np.cos(x / 8.6 * np.pi / 2) ** 0.9, 0), (0, 0, -1))[0] + A(0, 0, 0.9) for x in np.linspace(-8.4, 8.4, 25)]; cadena(g, 'cd', C, LLAU, mida=1.75, w=0.8, gruix=0.32)
    p = C[12] + A(0, -3.4, 1.2); g.posa('ca', caixa(p, (3.0, 2.6, 1.1), 0.5, rot(Z_, -5)), LLAU, w=1.2, res=0.12, brill=0.9, pell=met(8)); g.posa('cn', tubm(np.array([p + A(1.8 * np.sin(a), 2.4 + 2.1 * np.cos(a), 0) for a in np.linspace(-1.7, 1.7, 17)]), 0.5, 9), '#aeb4c4', w=0.95, res=0.1, brill=0.7); g.posa('cf', U(ovoide(p + A(0, 0.4, 1.1), (0.75, 0.75, 0.3)), caixa(p + A(0.05, -0.7, 1.1), (0.34, 0.9, 0.25), 0.1)), '#2a1410', w=0.5, res=0.07, pla=0.8)
    coll(g, q(0, 22.6, 0.4), rot(X_, 6), 10.6, 8.6, 1.12)
    cap_(g, q(-0.6, 34.0, 3.4), rot(Z_, 6) @ rot(Y_, 15) @ rot(X_, -3), 1.04, 1.55, 0.85)
    # abraça el sac amb una mà
    S = q(-15.5, 3.8, 12.6); sc = U(ovoide(S + A(0, -3.0, 0), (9.2, 8.6, 7.4)), con(S + A(0, 0, 0), S + A(0.6, 8.0, 0), 7.2, 4.6), k=3.0); g.posa('sa', rugos(sc, 0.28, 2.4, 5), '#7a5a40', w=1.55, res=0.2, pell=taques('#80603f', '#3f2b1d', 3.0, 0.32, 4, 0.14))
    for i, (a, b) in enumerate((((-3.4, 6.6), (-6.4, -5)), ((0.0, 6.4), (-0.9, -6)), ((3.4, 6.4), (6.0, -4)))): g.raya([toca(sc, S + A(a[0] + (b[0] - a[0]) * t + 0.5 * np.sin(t * 5), a[1] + (b[1] - a[1]) * t, 40), (0, 0, -1))[0] for t in np.linspace(0, 1, 12)], 0.62, marge=1.2)
    for i, (x, y, z, k, gz, ll) in enumerate(((-4.4, 11.0, -1.0, 0.50, 28, 1.05), (4.6, 11.0, -1.4, 0.50, -30, 1.1), (0.2, 13.0, 0.8, 0.66, 6, 1.12), (-1.8, 9.6, 3.2, 0.34, 60, 1.0), (3.0, 9.4, 3.0, 0.34, -50, 1.0))): gema(g, 'sg%d' % i, S + A(x, y, z), g.R.T, k, SA, gz, 40 + i, ll, 1.3)
    g.posa('sv', rugos(torn([(4.4, 6.6), (6.0, 6.2), (7.2, 7.6), (6.8, 9.0), (5.6, 9.2), (4.8, 8.2)], S + A(0.5, 0, 0)), 0.34, 1.5, 6), '#8f6c4a', w=1.4, res=0.16, pell=taques('#8f6c4a', '#4a3423', 2.2, 0.3, 7)); corda(g, 'sl', [S + A(0.5 + 5.7 * np.sin(a), 5.6, 5.7 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 28)], 0.62, VER); g.glow(S + A(0, 11, 5), 12, '#2f8cff', 0.34); g.fanal(S + A(1, 14, 6), '#5fa6ff', 0.6, 20)
    co, m = q(-20.5, 6.0, 4.0), S + A(1.0, 0.6, 8.6); u = A(0.96, 0.10, 0.20); wr = m - u * 4.6; maniga(g, 'be', q(-11.4, 18.4, 0.0), co, wr, ABR, (5.2, 4.8, 4.4, 5.4), '#120c17', drap('#4a3557', ABR2, 14, 0.34), w=1.4)
    grapa(g, 'me', wr, u, A(0, 0.1, 1), 1.0, -1)
    # i amb l'altra ensenya la millor, entre dos dits, amb l'anell a la vista
    co, m = q(20.6, 8.4, 7.0), q(18.4, 20.0, 14.6); u = m - co; u /= np.linalg.norm(u); maniga(g, 'bd', q(11.6, 18.2, 0.0), co, m - u * 2.6, ABR, (5.2, 4.7, 4.2, 5.4), '#120c17', drap('#4a3557', ABR2, 18, 0.34), w=1.4)
    gp = m + A(-0.6, 9.2, 2.4); pinca(g, 'md', m, u, gp); gema(g, 'mg', gp + A(0, 3.0, 0.4), g.R.T, 0.60, SA, -10, 61, 1.12, 1.35); g.glow(gp + A(0, 3, 3), 9, '#3f94ff', 0.6); g.fanal(gp + A(-3, 2, 4), '#7ab6ff', 0.75, 22)
    for i, (x, y, t) in enumerate(((-6.0, 8.6, 1.5), (6.4, 6.4, 1.1), (5.4, 11.4, 0.9))): [g.raya([gp + A(x, y, 1) - v * t, gp + A(x, y, 1) + v * t], 0.42, marge=99, c='#e6f3ff') for v in (A(0, 1.2, 0), A(0.8, 0, 0))]
    return g

def dit_(g, n, P, r0, r1, w=1.0):   # un dit gros, amb l'ungla fosca de porc
    P = corba(P, pas=7); g.posa(n, tubm(P, np.linspace(r0, r1, len(P)), 12), PELL, w=w, res=0.13, pell=pell_(33)); u = P[-1] - P[-3]; u = u / np.linalg.norm(u); g.posa(n + 'u', con(P[-1] - u * 0.5, P[-1] + u * 1.0, r1 * 1.12, r1 * 0.72), '#4a2c30', w=0.9, res=0.1, brill=0.5)
def puno(g, n, wr, u):   # el puny de punta que surt de la màniga
    g.posa(n + 'pc', torn([(2.6, -0.6), (3.6, -0.4), (4.0, 1.2), (3.6, 2.4), (2.6, 2.2)], wr - u * 0.4, base(u, (0.2, 0.1, 1)), ang=lambda a, r, y: 1 + 0.06 * np.sin(9 * a)), '#d8d2c6', w=1.0, res=0.13)
def grapa(g, n, wr, u, nrm, k, s):   # la mà oberta que abraça el sac
    puno(g, n, wr, u); v = np.cross(nrm, u); v /= np.linalg.norm(v); pm = wr + u * 3.6; g.posa(n + 'pm', U(ovoide(pm, (3.3, 3.0, 2.0), np.stack([u, v, np.cross(u, v)], 1)), con(wr, pm, 2.5, 2.7), k=0.8), PELL, w=1.15, res=0.15, pell=pell_(31))
    for i, y in enumerate((-2.0, 0.05, 2.0)): dit_(g, '%sd%d' % (n, i), [pm + u * 1.4 + v * y, pm + u * 4.2 + v * y * 1.25 + nrm * 0.7, pm + u * 6.6 + v * y * 1.35 - nrm * 0.7], 1.32, 1.12)
    dit_(g, n + 'p', [pm - u * 0.6 + v * 2.2, pm + u * 0.8 + v * 4.2 + nrm * 0.6, pm + u * 2.6 + v * 5.0], 1.25, 1.05); g.posa(n + 'an', aro(pm + u * 3.0 + v * 0.05 * 1.2 + nrm * 0.45, 1.25, 1.95, 0.5, base(u, nrm)), LLAU, w=0.85, res=0.09, brill=0.9, pell=met(9))
def pinca(g, n, wr, u, o):   # la mà que ensenya la pedra: polze i índex la tenen, els altres dits, oberts
    puno(g, n, wr - u * 2.0, u); pm = wr + u * 2.0; g.posa(n + 'pm', U(ovoide(pm, (3.1, 3.3, 2.4)), con(wr - u * 1.5, pm, 2.4, 2.6), k=0.8), PELL, w=1.15, res=0.15, pell=pell_(35))
    dit_(g, n + '1', [pm + A(1.4, 1.8, 0.6), pm + A(3.2, 4.8, 1.4), o + A(1.9, -0.2, 0.6)], 1.3, 1.05); dit_(g, n + 'p', [pm + A(-2.0, 0.6, 1.0), pm + A(-3.6, 3.0, 2.0), o + A(-1.8, -0.4, 1.0)], 1.35, 1.1)
    dit_(g, n + '2', [pm + A(2.4, 0.4, 0.2), pm + A(5.0, 2.4, 0.8), pm + A(7.0, 5.0, 0.4)], 1.25, 1.0); dit_(g, n + '3', [pm + A(2.4, -1.4, 0.2), pm + A(5.2, -0.6, 0.6), pm + A(7.6, 0.8, 0.0)], 1.15, 0.9); g.posa(n + 'an', aro(pm + A(4.0, 1.6, 0.6), 1.1, 1.8, 0.5, base((0.75, 0.6, 0.15), (0, 0, 1))), LLAU, w=0.85, res=0.09, brill=0.9, pell=met(9))

def petit():
    g = fig(U=45, gir=0, cap=0); T = g.R.T @ rot(Z_, 5) @ rot(Y_, 17) @ rot(X_, 2); coll(g, g.R.T @ A(-0.4, -12.6, -2.4), g.R.T @ rot(X_, 10), 9.4, 7.4, 1.05, 18, 1.5); cap_(g, g.R.T @ A(-0.4, -3.4, 0), T, 1.0, 1.8, 0.7); return g

def fes(v): return gran() if v == 'gran' else petit()
NOMS = {'ret_guardiola': 'gran', 'ic_guardiola': 'petit'}
