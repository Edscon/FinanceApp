# El Corb i la guardiola (0.092), en gran, per treure el cap per dalt dels seus plafons.
# El Corb va darrere dels exèrcits, mai al davant: quan els altres enterren, ell tria. Porta a l'esquena el que ja no farà servir ningú i el ven rient, amb la
# punta del bec de llautó, que la de debò la va perdre estirant un anell massa ben posat. El casc també és d'algú, i la fletxa ja hi era.
# La guardiola és un cofre amb gana: no mossega ningú mentre li caiguin safirs.
from heroi import *
from fig_baguls import tapa, cercol, posts, rovell, llenya, tomb, FUS
from fig_piles import munt, SA
from fig_icones27 import gema
X_, Y_, Z_ = (1, 0, 0), (0, 1, 0), (0, 0, 1)
PLO, PLO2, PLO3 = '#34324a', '#181624', '#5f6288'
CAP, CAP2, REV, VER, VER2, CUI, CUI2, LLAU, LLAU2, FE, OSS = '#6a4a38', '#3a2620', '#1d141a', '#9c2a30', '#4d131b', '#6e4730', '#38231a', '#d6a14a', '#74502a', '#8a90a2', '#ddd0b2'
BLAUS = ('#2f6cff', '#8fc6ff', '#f0f8ff')
plo = lambda s: lambda V, N: hexa(PLO) + (hexa(PLO2) - hexa(PLO)) * st(-0.1, 0.35, soroll3(V * 0.45, s))[:, None] + (hexa(PLO3) - hexa(PLO)) * (st(0.45, 0.9, N[:, 1] + 0.4 * soroll3(V * 0.7, s + 3)) * 0.55)[:, None]
fe = lambda s=3: taques('#8d93a6', '#3a3d4b', 2.4, 0.3, s, 0.12)
met = lambda s=3: taques(LLAU, LLAU2, 1.8, 0.28, s, 0.14)

def cap(g, c, T):
    q = lambda *v: c + T @ A(*v)
    g.posa('cr', rugos(U(ovoide(c, (6.4, 6.0, 6.8), T), ovoide(q(0, -4.2, -1.0), (5.8, 4.4, 5.8), T), k=2.4), 0.12, 1.6, 3), PLO, w=1.4, res=0.15, pell=plo(5))
    # el bec obert de bat a bat: a dalt, la punta de llautó clavada amb reblons
    P = corba([q(0, 0.6, 4.4), q(0, 2.9, 9.4), q(0, 2.6, 14.0), q(0, -0.6, 18.4)], pas=10); t = np.linspace(0, 1, len(P)); W = np.interp(t, [0, 0.25, 0.65, 0.9, 1], [3.7, 3.4, 2.4, 1.1, 0.2]); k = int(len(P) * 0.72)
    g.posa('bd', tubm(P[:k + 1], W[:k + 1], 18), '#6e6670', w=1.4, brill=0.5, pell=taques('#7b727a', '#3b3540', 2.2, 0.3, 4))
    g.posa('bp', tubm(P[k - 1:], np.maximum(W[k - 1:] + 0.32, 0.2), 18), LLAU, w=1.25, brill=0.8, pell=met(4))
    for i, a in enumerate((-0.9, 0.1, 1.0)): n = T @ A(np.sin(a), np.cos(a), 0); reblo(g, 'rb%d' % i, P[k + 1] + n * (W[k + 1] + 0.32), n, '#f0cf86', 0.42, 0.6)
    B = corba([q(0, -2.4, 4.2), q(0, -6.2, 8.6), q(0, -8.6, 13.4)], pas=10); g.posa('bb', tubm(B, np.interp(np.linspace(0, 1, len(B)), [0, 0.4, 1], [3.1, 2.3, 0.2]), 16), '#544c56', w=1.3, brill=0.35, pell=taques('#5d5560', '#2c2731', 2.2, 0.3, 6))
    g.posa('go', ovoide(q(0, -1.6, 5.4), (2.5, 3.2, 3.6), T @ rot(X_, 22)), '#4a0f1a', w=0.6, res=0.14, pla=0.6)
    L = corba([q(0, -2.6, 5.0), q(0, -3.6, 8.0), q(0, -4.4, 10.8), q(0, -4.0, 12.8)], pas=8); g.posa('ll', tubm(L, np.interp(np.linspace(0, 1, len(L)), [0, 0.5, 1], [1.3, 1.0, 0.25]), 10), '#b8384a', w=0.9, brill=0.5)
    for s in (-1, 1): g.raya([q(2.6 * s, 2.0, 7.6), q(2.4 * s, 2.7, 9.2)], 0.7, marge=0.9)
    # l'ull, mig aclucat de tant riure
    for s in (-1, 1):
        o = q(5.0 * s, 1.5, 3.4); n = T @ A(0.86 * s, 0.1, 0.5); D = base(T @ A(0, 1, 0), n)
        g.posa('ul%d' % s, ovoide(o, (2.5, 2.1, 0.9), D), '#ffc046', w=1.0, res=0.09, emet=0.95, ombra=0); g.posa('ni%d' % s, ovoide(o + D @ A(0.35 * s, -0.15, 0.62), (0.72, 1.1, 0.35), D), '#140d10', w=0, emet=1, res=0.06)
        for y, a, r in ((1.5, -12 * s, 1.9), (-1.9, 8 * s, 1.5)): g.posa('pa%d%d' % (s, y > 0), ovoide(o + D @ A(0, y, 0.25), (2.6, r * 0.62, 1.0), D @ rot(Z_, a)), PLO, w=1.0, res=0.1, pell=plo(9))
        g.glow(o + n * 0.8, 4.4, '#ffb03a', 0.55)
    R = np.random.default_rng(5)
    for i in range(30):   # la crinera esborrifada
        a = np.radians(95 + 170 * (i % 15) / 14 + R.uniform(-6, 6)); y = (-1.4, -5.6)[i // 15] + R.uniform(-1.6, 1.6); d = A(np.sin(a), 0, np.cos(a)); p = q(*(d * 5.0 + A(0, y, 0))); g.posa('pc%d' % i, con(p, p + T @ (d * 5.0 + A(0, -2.6 + R.uniform(-0.8, 0.8), 0)), 1.7, 0.1), PLO, w=1.0, res=0.15, pell=plo(20 + i))
    for i, (x, l) in enumerate(((-3.4, 4.4), (-1.4, 6.2), (0.8, 5.6), (2.8, 4.2))): p = q(x, -6.6, 3.6); g.posa('ba%d' % i, con(p, p + T @ A(0.15 * x, -l, 1.4), 1.6, 0.1), PLO, w=1.0, res=0.15, pell=plo(60 + i))
    # el casc d'un altre, abonyegat, amb la fletxa que ja portava
    H = T @ rot(Z_, 8) @ rot(X_, -20); o = q(0.2, 4.0, -2.0); ab = lambda a, r, y: 1 - 0.10 * np.exp(-((a - 0.9) ** 2) * 5) * (y > 2) + 0.02 * np.sin(3 * a)
    g.posa('ca', rugos(torn([(0, 0.4), (6.6, 0.2), (6.9, 1.6), (6.6, 4.4), (4.9, 7.4), (2.4, 9.1), (0, 9.5)], o, H, ang=ab), 0.08, 1.8, 4), FE, w=1.5, res=0.16, brill=0.75, pell=fe(5))
    g.posa('cv', torn([(6.2, 0.1), (10.0, -1.5), (10.3, -1.0), (6.7, 1.5)], o, H, ang=lambda a, r, y: 1 + 0.05 * np.sin(2 * a + 1)), FE, w=1.4, res=0.16, brill=0.65, pell=fe(8))
    C = np.array([o + H @ A(0, 9.8 * np.sin(b), 7.0 * np.cos(b)) for b in np.linspace(0.12, 2.6, 20)]); g.posa('cc', tubm(C, np.linspace(0.8, 0.8, 20), 8), LLAU, w=1.0, brill=0.7, pell=met(7))
    for i, a in enumerate(np.linspace(-1.9, 1.9, 7)): n = H @ A(np.sin(a), 0.1, np.cos(a)); reblo(g, 'rc%d' % i, o + H @ A(6.95 * np.sin(a), 1.5, 6.95 * np.cos(a)), n, '#e2c27a', 0.48, 0.6)
    a, b = o + H @ A(-11.5, 11.4, 1.0), o + H @ A(8.4, 3.6, 2.4); d = (b - a) / np.linalg.norm(b - a); g.posa('fl', con(a, b, 0.42, 0.42), '#8d6a44', w=0.95, res=0.1)
    for i, r in enumerate((0, 2.1, 4.2)): D = base(d, H @ A(np.cos(r), np.sin(r), 0.4)); g.posa('fp%d' % i, placa([(0.2, 4.4), (1.9, 3.4), (1.9, 0.4), (0.2, -0.4)], 0.18, a + d * 0.4, D, r=0.05), '#c23a3c', w=0.8, res=0.09)
    g.posa('fu', con(b, b + d * 3.4, 1.15, 0.05), '#b4bccb', w=1.0, res=0.09, brill=0.7)

def corb_():
    g = Figura(gir=-30, cap=6, U=84, y0=62.5, alt=62.5, px=12); q = lambda x, y, z=0.0: A(x, y, z); dr = lambda a, b, s, m=0.4: drap(a, b, s, m)
    # el fardell de l'esquena: un sac apedaçat, un escut i tot el que en sobresurt
    sac = U(ovoide(q(-13.5, 12, -11), (12.5, 13, 10)), ovoide(q(-15, 25, -12), (9.5, 8.5, 8)), k=5); g.posa('sa', rugos(sac, 0.3, 3.0, 5), '#7a5a42', w=1.6, res=0.24, pell=taques('#7d5d44', '#43301f', 3.4, 0.28, 4, 0.14))
    for i, (x, y, z, d, k_) in enumerate(((-21, 31, -12, (-0.42, 0.9, -0.1), 1.35), (-13, 33, -14, (-0.10, 1, -0.05), 1.5), (-26, 25, -9, (-0.80, 0.62, 0.1), 1.2))):   # empunyadures d'espases
        d = A(*d); d /= np.linalg.norm(d); p = q(x, y, z); espasa(g, 'es%d' % i, p + d * 1.5, d, (0.2, 0.1, 1), 8.0, 1.1, '#9aa0b0', ('#c89a48', '#8d8a88', '#b07a3c')[i], ('#5a2430', '#4a3428', '#2f3a52')[i], k=k_, creu=2.6)
    for i, (x, y, dx, l) in enumerate(((-7.5, 33, 0.12, 15), (-17.5, 33, -0.2, 14))):   # llances trencades
        d = A(dx, 1, -0.05); d /= np.linalg.norm(d); p = q(x, y, -14); g.posa('la%d' % i, con(p, p + d * l, 0.62, 0.55), '#7a5638', w=1.0, res=0.14); D = base(d, (0.1, 0, 1)); g.posa('lp%d' % i, placa([(0, 5.6), (1.7, 1.6), (0.7, 0), (-0.7, 0), (-1.7, 1.6)], 0.42, p + d * l, D, r=0.1, bisell=0.2), '#a4abbc', w=1.1, res=0.1, brill=0.7, pell=fe(11 + i))
    E = rot(Y_, -38) @ rot(X_, -8); e = q(-23, 11, 0.5); g.posa('ec', torn([(0, 0), (8.6, -1.3), (8.8, -0.6), (4, 1.0), (0, 1.4)], e, E @ rot(X_, 90)), '#5a3a34', w=1.5, res=0.17, pell=llenya(6, '#6a4238', '#331e1c')); g.posa('ev', aro(e + E @ A(0, 0, -0.6), 7.9, 9.3, 0.75, E @ rot(X_, 90)), FE, w=1.3, res=0.15, brill=0.6, pell=fe(4)); g.posa('eu', torn([(0, 0), (2.9, 0.2), (2.4, 1.6), (0, 2.6)], e + E @ A(0, 0, 0.9), E @ rot(X_, 90)), FE, w=1.2, res=0.13, brill=0.7, pell=fe(6))
    for i, a in enumerate(np.linspace(0, 2 * np.pi, 9)[:-1]): reblo(g, 'er%d' % i, e + E @ A(8.6 * np.cos(a), 8.6 * np.sin(a), 0.4), E @ A(0, 0, 1), '#c7ccd8', 0.6, 0.6)
    # el cos geperut, amb la capa apedaçada i l'estola de malla
    cos = U(ovoide(q(1, 6, 0), (13.5, 13, 9.5)), ovoide(q(0.5, 17, -1.5), (10, 7.5, 7.8)), k=4); g.posa('co', rugos(cos, 0.18, 2.6, 7), CAP, w=1.6, res=0.2, pell=taques('#70503c', '#3a2620', 3.2, 0.3, 8, 0.14))
    for i, (x0, y0, x1, y1) in enumerate(((-7, 14, -10, -6), (-2.5, 12, -3.6, -8), (8.6, 14, 11.4, -4), (4.6, 11, 6.6, -8))): g.raya([toca(cos, (x0 + (x1 - x0) * t + 0.5 * np.sin(6 * t + i), y0 + (y1 - y0) * t, 0), (0, 0, -1))[0] for t in np.linspace(0, 1, 14)], 0.75, marge=1.2)
    for i, (x, y, c, a) in enumerate(((7.6, 2.5, '#5a3040', 12), (-7.0, 0.5, '#4f5a4c', -9))):
        p, n = toca(cos, (x, y, 0), (0, 0, -1)); D = base(rot(Z_, a) @ A(0, 1, 0), n); g.posa('pe%d' % i, caixa(p, (3.0, 2.8, 0.5), 0.4, D), c, w=1.0, res=0.13); [g.raya([p + D @ A(u, v, 0.55), p + D @ A(u * 1.38, v * 1.38, 0.35)], 0.42, marge=1.4) for u, v in ((-2.6, 1.6), (-2.6, -0.4), (2.6, 1.4), (2.6, -0.8), (-1.2, 2.5), (1.0, 2.5), (-0.8, -2.5), (1.4, -2.5))]
    for j in range(4):   # la malla, a rengles
        y, r1, r2 = 19.6 - 1.9 * j, 8.6 + 0.9 * j, 7.4 + 0.75 * j
        for i in range(21): a = np.radians(-112 + 224 * (i + 0.5 * (j % 2)) / 20); p = q(0.6 + r1 * np.sin(a), y - 1.1 * np.cos(a) - 0.5 * np.cos(2 * a), -0.6 + r2 * np.cos(a)); g.posa('ma%d_%d' % (j, i), aro(p, 0.62, 1.15, 0.24, base((np.sin(a) * 0.3, -0.9, 0.3), (np.sin(a), 0.3, np.cos(a))) @ rot(X_, 90)), '#7e8496', w=0.55, res=0.1, brill=0.6)
    # el mocador vermell, amb un cap que voleia
    tt = np.linspace(0, 2 * np.pi, 45); g.posa('mo', tubm(np.array([(0.4 + 7.4 * np.sin(a), 22.0 - 1.2 * np.cos(a) + 0.4 * np.sin(2 * a), 0.0 + 6.8 * np.cos(a)) for a in tt]), 1.9 * (1 + 0.10 * np.sin(5 * tt)), 11), VER, w=1.35, pell=taques('#a63036', VER2, 2.4, 0.3, 4))
    cinta_vent(g, 'mc', [q(-5.6, 20.6, 5.4), q(-8.0, 16.6, 8.6), q(-6.6, 11.8, 9.8), q(-9.2, 7.0, 10.4)], 3.6, VER, VER2, 5, 0.6, 1.25)
    cap(g, q(-0.4, 30.4, 2.0), rot(Z_, 5) @ rot(Y_, 44) @ rot(X_, -9))
    # el bastó: una llança partida amb un travesser d'on penja la botiga
    m = q(17.5, 13.2, 10.0); d = A(0.07, 1, -0.03); d /= np.linalg.norm(d); u0, u1 = m - d * 24, m + d * 39; g.posa('va', rugos(con(u0, u1, 0.98, 0.86), 0.14, 1.6, 3), '#84603e', w=1.35, res=0.16, pell=llenya(5, '#8a6442', '#46301f'))
    for k_, y in enumerate((22.5, 24.0, 33.0)): corda(g, 'lv%d' % k_, [m + d * y + A(1.35 * np.sin(a), 0.5 * a / 6, 1.35 * np.cos(a)) for a in np.linspace(0, 12, 30)], 0.42, ('#a63036', '#a63036', '#c2a26a')[k_], w=0.7)
    t0 = m + d * 34; T = rot(Z_, -6); g.posa('tr', rugos(con(t0 + T @ A(-9.4, 0.8, 0), t0 + T @ A(9.0, 0, 0), 0.75, 0.62), 0.12, 1.5, 6), '#7a5638', w=1.2, res=0.14, pell=llenya(9, '#805a3c', '#3e2a1c'))
    fl = u1; D = base(d, (0, 0, 1)); g.posa('pu', placa([(0, 7.0), (2.3, 2.2), (1.0, 0), (-1.0, 0), (-1.5, 1.4), (-0.4, 3.0), (-1.4, 4.2)], 0.5, fl, D, r=0.12, bisell=0.2), '#a4abbc', w=1.35, res=0.12, brill=0.75, pell=fe(9))
    a = t0 + T @ A(8.0, 0, 0); cadena(g, 'c1', [a, a + A(0.1, -4.4, 0.4)], '#767c8c', mida=1.3, w=0.75, gruix=0.3); llanterna(g, 'fa', a + A(0.1, -13.6, 0.4), rot(Z_, -3) @ rot(Y_, 20), 1.42, '#4a4852', BLAUS, 0.6, w=1.05); g.glow(a + A(0, -10, 3), 11, '#3f94ff', 0.5); g.fanal(a + A(-3, -10, 8), '#6fb0ff', 0.7, 24)
    a = t0 + T @ A(-8.6, 0.6, 0); g.posa('c2', con(a, a + A(-0.4, -3.2, 0.6), 0.3, 0.3), '#3a2a22', w=0.6, res=0.1); crani(g, 'cn', a + A(-0.6, -5.6, 0.8), rot(Y_, 16) @ rot(Z_, 7), 0.66, '#d8cbab', w=1.15, barra=False, ull=None, fons='#120c0e', dents=4, pell=taques('#dccfb0', '#85714f', 2.0, 0.28, 4))
    a = t0 + T @ A(-3.6, 0.3, 0.4); g.posa('c3', con(a, a + A(0, -4.6, 0.8), 0.26, 0.26), '#3a2a22', w=0.6, res=0.1); b = a + A(0, -8.0, 1.0); g.posa('bo', U(ovoide(b, (2.9, 3.0, 2.5)), con(b + A(0, 2, 0), b + A(0, 4.2, 0), 1.6, 1.1), k=1.0), '#8a5a3c', w=1.1, res=0.12, pell=taques('#8f5e3e', '#4c2e20', 1.8, 0.3, 6)); corda(g, 'bl', [b + A(1.45 * np.sin(x), 3.0, 1.45 * np.cos(x)) for x in np.linspace(0, 6.3, 20)], 0.36, '#d8c08c', w=0.6)
    # la mà que agafa el bastó
    co = q(13.4, 7.4, 6.4); wr = puny(g, 'm1', m, d, m - co, '#54505e', 0.95, 1.75, w=1.1, ma=1); maniga(g, 'b1', q(8.6, 17.6, 1.6), co, wr, CAP, (4.2, 3.7, 3.2, 4.2), REV, taques('#70503c', '#3a2620', 2.8, 0.3, 14, 0.14), w=1.35)
    # l'altra ensenya la mercaderia: un calze d'or amb una pedra blava
    co, wr = q(-11.4, 3.4, 10.6), q(-8.6, 4.6, 17.0); cp = q(-7.2, 6.2, 20.0); puny(g, 'm2', cp, (0.10, 1, 0.08), cp - co, '#54505e', 0.85, 1.6, w=1.1, ma=-1); maniga(g, 'b2', q(-7.6, 17.0, 3.4), co, wr, CAP, (4.2, 3.7, 3.2, 4.2), REV, taques('#70503c', '#3a2620', 2.8, 0.3, 16, 0.14), w=1.35)
    K = rot(Z_, 6) @ rot(X_, 6); g.posa('cz', treu(torn([(0, -4.6), (3.3, -4.6), (3.1, -3.9), (1.2, -3.0), (0.85, 0), (1.0, 2.4), (2.6, 3.4), (4.0, 5.6), (4.2, 8.6), (3.9, 9.0), (0, 9.0)], cp, K), torn([(0, 5.2), (3.2, 6.4), (3.5, 9.4), (0, 9.6)], cp, K)), LLAU, w=1.3, res=0.13, brill=0.9, pell=met(5)); g.posa('cg', aro(cp + K @ A(0, 5.4, 0), 3.6, 4.35, 0.5, K), '#f0c870', w=0.8, res=0.1, brill=0.9)
    gema(g, 'cs', cp + K @ A(0.2, 9.6, 0.4), g.R.T, 0.42, SA, 14, 3, 1.0, 1.1); g.glow(cp + A(0, 9, 2), 6.5, '#3f94ff', 0.55)
    for i, (x, y) in enumerate(((-5.4, 12.0), (5.4, 13.6), (4.8, 6.4))): [g.raya([cp + A(x, y, 1) - v, cp + A(x, y, 1) + v], 0.4, marge=99, c='#ffe9b0') for v in (A(0, 1.3, 0), A(0.85, 0, 0))]
    return g

def guardiola():
    """El cofre amb dents: la tapa és la mandíbula de dalt i de dins li surten la llengua i els safirs que encara no s'ha empassat."""
    g = Figura(gir=0, cap=0, U=62, y0=20, alt=50, px=12); T = tomb(g, -18, 13, -3); X = lambda x, y, z=0.0: g.R.T @ A(0, -5.0, 0) + T @ A(x, y, z); D = T @ rot(X_, -40); H = lambda x, y, z=0.0: X(0, 2.6, -8.6) + D @ A(x, y, z + 8.6)
    # la caixa, ampla i baixa, i el fons fosc de la gola
    posts(g, 'po', X, T, 3, 17.0, 13.0, 9.4, -11.0, lambda s: llenya(s, '#6d4734', '#33211a'), FUS, 0.2)
    g.posa('go', caixa(X(0, 1.6, 0), (16.2, 1.2, 8.6), 0.4, T), '#3d0b16', w=0.6, res=0.2, pla=0.7)
    ta = rugos(treu(tapa(H, D, 17.6, 9.6, 0.7, 0.8), tapa(H, D, 16.2, 8.3, -0.6, 0.8)), 0.16, 2.6, 5); g.posa('ta', ta, '#73503a', w=1.7, res=0.2, rev='#4a1420', pell=llenya(8, '#735139', '#3a271d'))
    g.posa('pa', comu(con(H(-15.8, -1.6, 0), H(15.8, -1.6, 0), 8.0, 8.0), pla(H(0, 0.9, 0), -(D @ A(0, 1, 0)))), '#4a101c', w=0.7, res=0.2, pla=0.6)
    for i, x in enumerate((-11.6, 11.6)):
        g.posa('cb%d' % i, caixa(X(x, -4.6, 9.7), (1.9, 6.8, 0.55), 0.2, T), '#6d7180', w=1.45, res=0.17, brill=0.45, pell=rovell(6 + i)); [g.posa('rb%d%d' % (i, j), esfera(X(x, y, 10.4), 0.78), '#a9adb8', w=0.85, res=0.1, brill=0.6) for j, y in enumerate((-9.4, 0.2))]
        g.posa('ca%d' % i, cercol(H, D, x, 9.6, 0.7, 1.9, 0.55, 0.8), '#6d7180', w=1.45, res=0.17, brill=0.45, pell=rovell(3 + i))
    for i, (x, z) in enumerate(((-16.2, 8.6), (16.2, 8.6), (16.2, -8.0))): g.posa('pe%d' % i, caixa(X(x, -11.0, z), (2.2, 2.2, 2.2), 0.4, T), '#c39a4e', w=1.4, res=0.16, brill=0.6, pell=met(9 + i))
    # les dents: les de baix, dretes i desiguals; les de dalt, com ganivets
    R = np.random.default_rng(4)
    for i, x in enumerate(np.linspace(-14.6, 14.6, 9)):
        if abs(x) < 1: continue
        l = 3.0 + R.uniform(-0.5, 1.1) + (1.5 if i in (1, 7) else 0); p = X(x, 1.4, 8.6); g.posa('db%d' % i, con(p, p + T @ A(R.uniform(-0.4, 0.4), l, 0.5), 1.25, 0.14), '#e6dabb', w=1.15, res=0.11, brill=0.4, pell=taques('#ece1c4', '#9a8458', 1.4, 0.24, 3 + i))
    for i, x in enumerate(np.linspace(-15.0, 15.0, 10)):
        l = 3.6 + R.uniform(-0.6, 0.9) + (2.4 if i in (2, 7) else 0); p = H(x, -0.1, 7.9); g.posa('dd%d' % i, con(p, p + D @ A(R.uniform(-0.3, 0.3), -l, 0.8), 1.4, 0.14), '#e6dabb', w=1.15, res=0.11, brill=0.4, pell=taques('#ece1c4', '#9a8458', 1.4, 0.24, 23 + i))
    # la llengua, que ja en té un d'agafat, i el pany que penja
    L = corba([X(-1.0, 1.6, -2.0), X(-0.4, 3.0, 6.0), X(0.6, 1.4, 12.2), X(1.6, -4.0, 13.8), X(3.6, -7.6, 14.6)], pas=9); n_ = np.array([T @ A(0, 1, 0.1)] * 14 + [T @ A(0, 0.5, 1)] * 9 + [T @ A(0, 0.1, 1)] * (len(L) - 23)); g.posa('lg', cinta(L, np.interp(np.linspace(0, 1, len(L)), [0, 0.5, 0.85, 1], [4.6, 4.4, 3.6, 1.0]), n_, 1.3), '#8a1f36', w=1.4, brill=0.35, pell=taques('#96243c', '#4c0c1c', 2.4, 0.3, 4)); g.raya([L[i] + n_[i] * 0.9 for i in range(8, len(L) - 4)], 0.7, marge=1.4)
    gm = lambda n, p, k, gz, s, ll=1.05, w=1.35: gema(g, n, p, g.R.T, k, SA, gz, s, ll, w)
    for i, (x, y, z, k, gz) in enumerate(((-9.4, 4.4, 2.6, 0.62, 24), (8.2, 4.6, 2.0, 0.66, -22), (-4.4, 5.4, 0.4, 0.60, -10), (3.6, 6.0, -0.6, 0.64, 12), (12.6, 3.6, 4.4, 0.46, -40), (-13.0, 3.6, 4.6, 0.46, 44))): gm('g%d' % i, X(x, y, z), k, gz, 4 + i)
    gm('gg', X(0.4, 5.4, 8.2), 0.60, -8, 21, 1.1, 1.5)
    for i, (x, y, z, k, gz) in enumerate(((-15.4, -11.8, 12.4, 0.50, 30), (-10.0, -13.0, 14.4, 0.40, -48), (13.4, -12.0, 13.6, 0.58, -20), (8.4, -13.4, 15.0, 0.36, 60), (18.6, -12.6, 10.4, 0.40, 24))): gm('t%d' % i, X(x, y, z), k, gz, 31 + i, 1.1, 1.25)
    # els ulls, sota la tapa, i la llum blava que en surt
    for s in (-1, 1): p = H(5.6 * s, 2.7, 8.9); B = D @ rot(X_, 12) @ rot(Z_, -16 * s); g.posa('uf%d' % s, ovoide(p, (3.0, 2.2, 1.2), B), '#17131f', w=1.3, res=0.12); g.posa('ul%d' % s, ovoide(p + B @ A(0, -0.1, 0.7), (2.1, 1.35, 0.8), B), '#8fdcff', w=0.7, res=0.09, emet=1, ombra=0); g.posa('un%d' % s, ovoide(p + B @ A(-0.3 * s, -0.2, 1.4), (0.5, 1.05, 0.3), B), '#0a1524', w=0, emet=1, res=0.06); g.posa('ce%d' % s, caixa(p + B @ A(0, 1.9, 0.9), (3.1, 0.8, 1.1), 0.4, B), '#6d7180', w=1.2, res=0.12, brill=0.4, pell=rovell(12 + s)); g.glow(p + B @ A(0, 0, 1.5), 5.2, '#4fb2ff', 0.6)
    g.glow(X(0, 5, 9), 17, '#2f8cff', 0.42); g.fanal(X(0, 9, 15), '#6fb4ff', 0.8, 26)
    return g

def fes(v): return corb_() if v == 'corb' else guardiola()
NOMS = {'ret_corb': 'corb', 'ret_guardiola': 'guardiola'}
