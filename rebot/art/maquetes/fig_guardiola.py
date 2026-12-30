# El porquet guardiola (0.102), en gran, per treure el cap per dalt del seu plafó, i en petit, per a la icona.
# És de fang cuit i més vell que la casa: l'han trencat tres vegades per buidar-lo i tres vegades l'han cosit amb grapes de ferro. D'ençà d'això no es fia de
# ningú, i tot el que li entra pel llom se'l queda. El que porta a dins li surt en llum per les esquerdes i pels ulls.
from fig_corb import *
from fig_icones28 import fig

fang = lambda s=3: taques('#b0664f', '#74392f', 3.0, 0.3, s, 0.16)
fosc = lambda s=3: taques('#7c4136', '#4c241f', 2.2, 0.3, s, 0.14)
FERRO = '#7a7f90'

def porquet(g, c, T, k=1.0, w=1.6):
    """Mira cap a +Z. c: el centre del cos."""
    X = lambda x, y, z=0.0: c + T @ (A(x, y, z) * k); r = lambda *v: tuple(x * k for x in v); d = lambda *v: T @ A(*v)
    # el cos i el cap, d'una sola peça, amb la ranura al llom
    cos = U(ovoide(X(0, 0, -2), r(12.4, 10.8, 13.4), T), ovoide(X(0, 1.4, 9.0), r(9.6, 9.0, 7.4), T), k=3.2 * k)
    buit = caixa(X(0, 11.0, -3.6), r(1.35, 5.0, 6.0), 0.3 * k, T)
    g.posa('co', rugos(treu(cos, buit, k=0.25 * k), 0.14, 2.8, 4), '#b0664f', w=w, res=0.2 * k, brill=0.34, rev='#1c1424', pell=fang(5))
    g.posa('ra', caixa(X(0, 6.6, -3.6), r(1.3, 0.7, 5.7), 0.2, T), '#5fb0ff', w=0, res=0.2, emet=1, ombra=0)
    # la vora de la ranura, gastada de tant posar-hi coses
    # el morro, amb els dos forats, i la boca que riu de costat
    m = d(0, -0.08, 1); g.posa('mo', U(con(X(0, -0.4, 13.6), X(0, -0.9, 17.8), 4.6 * k, 4.9 * k), k=0.4), '#c07a62', w=w * 0.9, res=0.16 * k, brill=0.4, pell=taques('#c67f67', '#8a4a3c', 2.6, 0.24, 7, 0.14))
    g.posa('mp', rugos(con(X(0, -0.9, 17.4), X(0, -1.0, 19.9), 5.3 * k, 5.1 * k), 0.08, 2.0, 5), '#cf8c72', w=w * 0.8, res=0.14 * k, brill=0.22, pell=taques('#d08d74', '#99584a', 2.2, 0.22, 9, 0.14))
    for s in (-1, 1): g.posa('na%d' % s, ovoide(X(1.95 * s, 0.1, 25.0), r(1.05, 1.7, 0.8), T @ rot(Z_, -10 * s)), '#2a1016', w=0.5, res=0.09, pla=0.7)
    b = [toca(cos, X(x, y, 40), d(0, 0, -1))[0] + d(0, 0, 0.1) for x, y in ((-7.4, -1.6), (-5.6, -4.2), (-2.6, -5.8), (1.0, -6.2), (4.6, -5.0), (6.8, -2.8))]; g.raya(b, 0.95 * k, marge=2.0)
    # els ullals: un de sencer i l'altre amb la punta de llautó
    for s in (-1, 1):
        p = toca(cos, X(5.0 * s, -4.7, 40), d(0, 0, -1))[0]; P = corba([p - d(0, 0, 0.8 * k), p + d(0.9 * s, 0.6, 2.4) * k, p + d(1.7 * s, 3.6, 3.0) * k, p + d(1.3 * s, 6.0, 2.4) * k], pas=8); t = np.linspace(0, 1, len(P)); R_ = np.interp(t, [0, 0.6, 1], [1.25, 0.95, 0.14]) * k; i = int(len(P) * 0.62)
        if s > 0: g.posa('uk', tubm(P, R_, 12), '#eadfc2', w=1.1, res=0.1, brill=0.4, pell=taques('#efe4c8', '#a08a5e', 2.0, 0.25, 4))
        else: g.posa('ue', tubm(P[:i + 1], R_[:i + 1], 12), '#eadfc2', w=1.1, res=0.1, brill=0.4, pell=taques('#efe4c8', '#a08a5e', 2.0, 0.25, 6)); g.posa('ul', tubm(P[i - 1:], R_[i - 1:] + 0.22 * k, 12), LLAU, w=1.0, res=0.1, brill=0.8, pell=met(4))
    # els ulls, petits i de mala jeia, amb la llum de dins
    for s in (-1, 1):
        p, n = toca(cos, X(4.6 * s, 4.4, 40), d(0, 0, -1)); B = base(d(0, 1, 0), n); p = p - n * 0.35 * k
        g.posa('uf%d' % s, ovoide(p, r(2.3, 1.75, 1.0), B), '#160f1c', w=1.0, res=0.1); g.posa('ui%d' % s, ovoide(p + B @ A(-0.25 * s, -0.15, 0.62) * k, r(1.35, 1.05, 0.6), B), '#8fd2ff', w=0, res=0.08, emet=1, ombra=0); g.posa('un%d' % s, ovoide(p + B @ A(-0.35 * s, -0.15, 1.05) * k, r(0.42, 0.85, 0.3), B), '#0e2350', w=0, res=0.06, emet=1, ombra=0)
        g.posa('ce%d' % s, ovoide(p + B @ A(0.1 * s, 1.75, 0.55) * k, r(3.1, 1.05, 1.35), B @ rot(Z_, 20 * s)), '#a55c47', w=1.1, res=0.12, pell=fang(9)); g.glow(p + n * 0.6 * k, 4.6 * k, '#4aa8ff', 0.5)
    # les orelles: una mossegada, l'altra amb una anella
    F0 = [(0.4, 9.8), (2.6, 7.4), (4.2, 3.6), (3.6, -0.6), (-3.6, -0.6), (-4.2, 3.6), (-2.2, 7.4)]; F1 = [(0.4, 9.8), (2.0, 8.0), (1.7, 6.6), (3.1, 6.2), (4.2, 3.6), (3.6, -0.6), (-3.6, -0.6), (-4.2, 3.6), (-2.2, 7.4)]
    for s, F in ((-1, F0), (1, F1)):
        o = X(7.6, 6.4, 6.8) if s > 0 else X(-6.0, 8.0, 8.0); D = T @ rot(Z_, -30 * s) @ rot(Y_, 24 if s > 0 else 14) @ rot(X_, 8 if s > 0 else 30); esc = lambda L, q: [(x * k * q, y * k * q) for x, y in L]
        g.posa('or%d' % s, placa(esc(F, 1.0), 0.95 * k, o, D, r=0.4 * k, bisell=0.4 * k), '#a55c47', w=w * 0.85, res=0.14 * k, brill=0.3, pell=fang(20 + s)); g.posa('oi%d' % s, placa(esc(F0, 0.62), 0.5 * k, o + D @ A(0, 0.7, 0.85) * k, D, r=0.2 * k), '#6e2f33', w=0.7, res=0.13 * k, pla=0.4)
        if s < 0: g.posa('an', aro(o + D @ A(-1.9, 6.6, 0) * k, 1.0 * k, 1.75 * k, 0.4 * k, D @ rot(Y_, 74)), LLAU, w=0.95, res=0.1, brill=0.8, pell=met(6))
    # les potes, curtes, amb la peülla de ferro
    for i, (x, z) in enumerate(((-7.0, 6.4), (7.0, 6.4), (-7.0, -9.0), (7.0, -9.0))):
        g.posa('po%d' % i, con(X(x, -7.0, z), X(x * 1.06, -12.6, z), 3.9 * k, 3.1 * k), '#a55c47', w=w * 0.9, res=0.17 * k, brill=0.3, pell=fang(30 + i)); g.posa('pf%d' % i, torn([(0, 0), (3.5 * k, 0), (3.7 * k, 0.5 * k), (3.4 * k, 2.4 * k), (0, 2.4 * k)], X(x * 1.06, -15.4, z), T), FERRO, w=1.2, res=0.15 * k, brill=0.6, pell=rovell(4 + i))
    P = [X(2.6 * np.sin(a) * (0.6 + 0.05 * a), 3.4 + 2.6 * np.cos(a) * (0.6 + 0.05 * a), -15.0 - 0.36 * a) for a in np.linspace(0, 9.5, 34)]; g.posa('cu', tubm(np.array(P), np.linspace(1.25, 0.5, 34) * k, 9), '#a55c47', w=1.1, res=0.12, pell=fang(40))
    # les esquerdes, amb la llum de dins, i les grapes que les tanquen
    def esquerda(n_, L, G, o, dir):
        Q = [toca(cos, X(*(o(u, v))), d(*dir)) for u, v in L]; P = [p + n * 0.05 for p, n in Q]; g.raya(P, 0.9 * k, marge=99); g.raya([p + n * 0.12 for p, n in Q], 0.42 * k, marge=99, c='#9fdcff'); g.glow(P[len(P) // 2] + Q[len(P) // 2][1], 5.0 * k, '#3f9cff', 0.34)
        for j, i in enumerate(G):
            p, n = Q[i]; t = Q[i + 1][0] - Q[i - 1][0]; t = t / np.linalg.norm(t); e = np.cross(n, t); V = [p - e * 2.1 * k - n * 0.3 * k, p - e * 1.8 * k + n * 0.75 * k, p + e * 1.8 * k + n * 0.75 * k, p + e * 2.1 * k - n * 0.3 * k]
            g.posa('gr%s%d' % (n_, j), tub(V, [0.52 * k] * 4, k=0.2), '#a7acbc', w=0.95, res=0.09, brill=0.7, pell=rovell(50 + j))
    esquerda('a', [(9.2, -5.0), (6.6, -4.4), (7.6, -1.6), (3.8, -1.0), (5.0, 1.8), (1.0, 2.0), (2.4, 5.2), (-0.8, 5.8)], (1, 3, 5), lambda y, z: (40, y, z - 1), (-1, 0, 0))
    esquerda('b', [(1.4, 9.4), (2.4, 7.8), (0.8, 6.6), (1.9, 5.2)], (1,), lambda x, y: (x, y, 60), (0, 0, -1))
    esquerda('c', [(-2.4, -9.0), (0.2, -8.0), (-1.6, -5.6), (1.2, -4.0)], (1,), lambda y, z: (40, y, z), (-1, 0, 0))
    return X, cos

def gran():
    g = Figura(gir=0, cap=0, U=62, y0=20, alt=50, px=12); T = g.R.T @ rot(X_, 21) @ rot(Y_, -37); c = g.R.T @ A(1.5, 1.0, 0); X, cos = porquet(g, c, T, 1.06, 1.7); q = lambda x, y, z=0.0: g.R.T @ A(x, y, z)
    gm = lambda n, p, k, gz, s, ll=1.05, w=1.35: gema(g, n, p, g.R.T, k, SA, gz, s, ll, w)
    gm('ge', X(0.2, 14.6, -4.4), 0.54, 14, 21, 1.15, 1.5); g.glow(X(0, 12, -3), 9, '#3f9cff', 0.5); g.fanal(X(0, 16, 0), '#6fb4ff', 0.55, 18)
    for i, (x, y, z, k, gz) in enumerate(((-19.5, -16.0, 12, 0.58, 24), (-13.4, -18.6, 16, 0.42, -40), (20.5, -15.6, 10, 0.60, -18), (15.0, -18.6, 14, 0.40, 52), (25.4, -18.0, 12, 0.36, 12), (-25.0, -18.4, 10, 0.36, -8))): gm('t%d' % i, q(x, y, z), k, gz, 30 + i)
    return g

def petit():
    g = fig(U=39, gir=0, cap=0); T = g.R.T @ rot(X_, 20) @ rot(Y_, -34); X, cos = porquet(g, g.R.T @ A(1.2, -1.6, 0), T, 0.86, 1.9)
    gema(g, 'ge', X(0.2, 14.4, -3.4), g.R.T, 0.46, SA, 14, 21, 1.1, 1.5); g.glow(X(0, 12, -3), 8, '#3f9cff', 0.45)
    return g

def fes(v): return gran() if v == 'gran' else petit()
NOMS = {'ret_guardiola': 'gran', 'ic_guardiola': 'petit'}
