# Icones (25): les vuit millores permanents de la 0.083. Van dins d'un rombe: una sola cosa, grossa i al mig.
import importlib
from heroi import *
from fig_icones import *
from fig_icones2 import ona, xispes
H = lambda n: importlib.import_module('fig_heroi_' + n)
FO, LL = ['#1b4fc4', '#4aa8ff', '#e6f6ff'], '#5ab4ff'  # el foc fred
SAN, SAN2, FE, FE2, ROV = '#a5202c', '#5a0f1c', '#8b93a3', '#4c5262', '#9a5a32'
ferro = lambda s=1: taques(FE, FE2, 2.2, 0.3, s, 0.12)

def fes(v):
    g = fig(U={'mal': 33, 'rapid': 33, 'saber': 31, 'recarrega': 28, 'critmal': 38}.get(v, 28)); B = g.R.T; q = lambda x, y, z=0.0: B @ A(x, y, z)
    if v == 'mal':          # una espasa curta i ampla, plantada en foc fred
        R = H('rei'); R.FO, R.LL, R.FULL, R.FULL2 = FO, LL, '#b4bccb', '#5c6478'  # la del Rei, amb la ranura de foc fred
        for i, (x, y, h, k) in enumerate(((-6.6, -7.6, 11.0, 1.9), (6.4, -7.8, 12.0, 1.9), (-3.0, -8.4, 7.0, 1.5), (3.6, -8.6, 7.2, 1.5))): flama3(g, 'fo%d' % i, q(x, y, -6 + 1.5 * (i > 1)), h, FO, k, 0.12 * np.sign(x))
        d = B @ A(0.10, 0.99, 0); R.mandoble(g, q(-0.9, -5.2, 3), d, B @ A(0, 0, 1), 17.0, 0.8); g.glow(q(0, -4, -4), 15, LL, 0.4)
    elif v == 'vida':       # un cor de debò, amb venes, cinglat amb ferro
        T = B @ rot((0, 0, 1), -7); X = lambda *w_: q(0, -1.2, 0) + T @ (A(*w_) * 1.0); s = rugos(cor(1.16, q(0, -1.2, 0), T), 0.28, 2.2, 4)
        for i, (x, y, dx, r) in enumerate(((-2.0, 6.2, -1.5, 1.75), (1.8, 6.4, 1.7, 2.1), (4.7, 6.2, 3.0, 1.25))): a, b = X(x, y, -1), X(x + dx, y + 5.2 - 1.2 * (i == 2), -1.4); g.posa('tu%d' % i, treu(con(a, b, r, r * 0.92), con(b - (b - a) * 0.12, b + (b - a) * 0.5, r * 0.6, r * 0.6)), SAN, w=1.25, res=0.13, pell=taques('#b8323a', SAN2, 1.4, 0.2, 3 + i))
        g.posa('cor', s, SAN, w=1.6, brill=0.7, res=0.16, pell=lambda V, N: (lambda C: C + (hexa('#e2505a') - C) * (st(0.35, 0.95, (N @ (T @ A(-0.45, 0.65, 0.6)))) * 0.55)[:, None])(taques(SAN, SAN2, 3.0, 0.34, 5)(V, N)))
        for P in ([(-4.4, 5.4), (-3.4, 2.4), (-4.2, 0.2), (-3.0, -2.2)], [(4.8, 5.2), (4.0, 3.2), (4.9, 1.4)], [(-0.2, 5.6), (0.4, 3.0), (-0.4, 1.0)]): g.raya([toca(s, X(x, y, 0), T @ A(0, 0, -1))[0] for x, y in corba(P, pas=6)], 0.45, marge=1.0)
        gros = cor(1.235, q(0, -1.2, 0), T)
        for i, (a, y) in enumerate(((16, 0.6), (-24, -3.4))): D = T @ rot((0, 0, 1), a); n_ = D @ A(0, 1, 0); c = X(0, y, 0); g.posa('ci%d' % i, comu(comu(gros, pla(c + n_ * 1.05, n_)), pla(c - n_ * 1.05, -n_)), FE, w=1.35, brill=0.6, res=0.14, pell=ferro(4 + i)); [(lambda h: g.posa('re%d%d' % (i, j), esfera(h[0], 0.62), OR, w=0.8, brill=0.6, res=0.08))(toca(gros, X(x, y, 0) + D @ A(x, 0, 0) - T @ A(x, 0, 0), T @ A(0, 0, -1))) for j, x in enumerate((-5.6 + 1.6 * i, 0.4, 5.6 - 1.0 * i))]
        g.glow(q(0, 0, 0), 13, '#ff4a55', 0.28)
    elif v == 'rapid':      # una bota de camí amb la punta de ferro, l'esperó i un drap que ja va endarrerit
        T = B @ rot((0, 0, 1), 9); X = lambda x, y, z=0.0: q(1.0, 1.0, 0) + T @ (A(x, y, z) * 1.16); pe = taques('#7a4a30', '#40241a', 2.4, 0.28, 4)
        s = U(con(X(-3.0, -4.6), X(-3.6, 6.4), 3.3 * 1.16, 3.9 * 1.16), con(X(-3.0, -5.8), X(3.6, -7.0), 3.2 * 1.16, 2.7 * 1.16), k=2.0); s = comu(s, pla(X(0, -9.0), T @ A(0, -1, 0)), 0.2)
        g.posa('so', comu(comu(U(con(X(-3.4, -8.2), X(4.6, -8.6), 3.7 * 1.16, 3.2 * 1.16)), pla(X(0, -8.4), T @ A(0, 1, 0))), pla(X(0, -10.4), T @ A(0, -1, 0)), 0.2), '#2c1a16', w=1.3, res=0.15); g.posa('bo', rugos(s, 0.22, 2.0, 5), '#7a4a30', w=1.6, res=0.16, pell=pe)
        g.posa('pu', comu(con(X(1.6, -6.5), X(3.7, -7.0), 3.35 * 1.16, 3.0 * 1.16), pla(X(2.4, 0), T @ A(-1, 0.25, 0)), 0.1), FE, w=1.35, brill=0.6, res=0.14, pell=ferro(6)); g.posa('gi', aro(X(-3.6, 6.6), 3.2, 5.6, 2.3, T), '#93603e', w=1.45, res=0.15, pell=taques('#9c6845', '#5c3524', 2.0, 0.24, 6)); g.posa('di', ovoide(X(-3.6, 8.5), (3.7, 0.6, 3.7), T), NEG, w=0.5, pla=1, res=0.14)
        for i, (y, r) in enumerate(((-1.6, 4.35), (2.4, 4.45))): g.posa('co%d' % i, aro(X(-3.2 - 0.05 * y, y), r - 0.5, r + 0.28, 0.72, T @ rot((0, 0, 1), 6 - 10 * i)), '#3a201a', w=1.0, res=0.13); g.posa('si%d' % i, aro(X(-0.9 + 0.1 * i, y - 0.1, 3.6), 0.8, 1.5, 0.35, T @ rot((1, 0, 0), 78)), OR, w=0.9, brill=0.6, res=0.09)
        g.posa('br', con(X(-6.4, -5.8), X(-9.4, -5.2), 0.75, 0.6), FE, w=1.0, res=0.1); g.posa('ro', placa(estel(7, 2.5, 1.15), 0.7, X(-10.2, -5.0), T, r=0.05), OR, w=1.05, brill=0.6, res=0.1)
        cinta_vent(g, 'dr', [X(-3.8, 4.4, -4.2), X(-7.8, 5.8, -5.0), X(-11.4, 4.6, -5.0), X(-14.6, 6.6, -4.4)], 3.2, VE, VE2, 3, 0.8, 1.2)
        for i, (x, y, l) in enumerate(((-9.6, 0.4, 7.0), (-9.2, -2.3, 4.6))): g.posa('ve%d' % i, con(X(x, y, -4), X(x - l, y + 0.2, -4), 0.62, 0.1), '#e8edf6', w=0.8, emet=0.8, ombra=0, res=0.09)
    elif v == 'recarrega':  # un rellotge d'ossos: la sorra és foc fred i no triga gens
        R = H('rei'); T = B @ rot((0, 0, 1), -13); X = lambda x, y, z=0.0: T @ A(x, y, z)
        for y, n in ((-10.2, 'a'), (10.2, 'b')): g.posa('t' + n, torn([(0, -1.4), (8.2, -1.4), (8.8, -0.8), (8.8, 0.8), (8.2, 1.4), (0, 1.4)], X(0, y), T), FE, w=1.45, res=0.15, brill=0.5, pell=ferro(3)); [g.posa('r%s%d' % (n, i), esfera(X(np.sin(a) * 8.6, y, np.cos(a) * 8.6), 0.62), OR, w=0.75, brill=0.6, res=0.08) for i, a in enumerate((-0.95, -0.3, 0.35, 1.0))]
        p = [(0, -8.8), (5.4, -8.8), (6.1, -6.6), (5.2, -3.6), (2.0, -1.2), (0.95, 0), (2.0, 1.2), (5.2, 3.6), (6.1, 6.6), (5.4, 8.8), (0, 8.8)]
        def pell(V, N): L = V @ T; y = L[:, 1]; r = np.hypot(L[:, 0], L[:, 2]); k = (y < -4.0) | ((y > 0.4) & (y < 3.4 + 0.25 * r)) | (r < 1.5); return np.where(k[:, None], taques(FO[1], FO[0], 1.6, 0.34, 4)(V, N), taques('#aebdc9', '#5d7284', 2.4, 0.3, 6)(V, N))
        g.posa('v', torn(p, X(0, 0), T, r=0.1), '#aebdc9', w=1.4, res=0.13, brill=1.0, pell=pell, emet=0.18)
        for i, a in enumerate((0.95, 2.5, 3.8, -0.95)): e = A(np.sin(a), 0, np.cos(a)) * 7.4; os(g, 'c%d' % i, X(*(e + A(0, -8.6, 0))), X(*(e + A(0, 8.6, 0))), 0.95, '#ddd2ba', w=1.1, cap=1.5, res=0.12)
        g.glow(X(0, -6, 4), 9, LL, 0.55); g.glow(X(0, 1.5, 4), 6, LL, 0.4)
    elif v == 'saber':      # un llibre gruixut, lligat amb ferro, i la marca que crema a la tapa
        T = B @ rot((0, 0, 1), -10) @ rot((0, 1, 0), -24) @ rot((1, 0, 0), 6); X = lambda x, y, z=0.0: T @ A(x, y, z); R = H('rei'); pe = taques('#5a2c34', '#2c141c', 2.6, 0.3, 4)
        g.posa('pa', caixa(X(0.3, 0, 0), (6.9, 9.3, 2.5), 0.2, T), BO, w=1.2, res=0.16, pell=lambda V, N: taques(BO, BO2, 1.6, 0.3, 3, 0.12, (0.5, 0.5, 5))(V, N))
        for i, z in enumerate((-3.1, 3.1)): g.posa('ta%d' % i, caixa(X(0, 0, z), (7.9, 10.4, 0.75), 0.3, T), '#5a2c34', w=1.5, res=0.16, pell=pe)
        g.posa('ll', comu(con(X(-7.7, -10.2), X(-7.7, 10.2), 3.8, 3.8), pla(X(-6.6, 0), T @ A(1, 0, 0)), 0.1), '#5a2c34', w=1.45, res=0.16, pell=pe)
        for i, y in enumerate((-6.6, 0, 6.6)): g.posa('ne%d' % i, comu(aro(X(-7.7, y), 3.2, 4.4, 0.8, T), pla(X(-6.2, 0), T @ A(1, 0, 0))), FE, w=1.1, res=0.13, pell=ferro(5 + i))
        for i, (x, y) in enumerate(((7.0, 9.4), (7.0, -9.4), (-4.4, 9.4), (-4.4, -9.4))): sx, sy = np.sign(x) if x > 0 else -1, np.sign(y); P = [(x + 0.9 * (x > 0) , y + 1.0 * sy), (x - 4.2 * (1 if x > 0 else 0) , y + 1.0 * sy), (x + 0.9 * (x > 0), y - 4.2 * sy)] if x > 0 else None; P and g.posa('cn%d' % i, placa(P if sy > 0 else P[::-1], 0.6, X(0, 0, 3.9), T, r=0.06), OR, w=1.1, brill=0.6, res=0.12, pell=metall(OR, OR2))
        g.posa('ma', aro(X(0.8, 0.2, 4.0), 3.4, 4.3, 0.35, T @ rot((1, 0, 0), 90)), FO[1], w=1.0, emet=0.9, ombra=0, res=0.1); g.posa('es', placa(estel(4, 5.6, 1.35), 0.4, X(0.8, 0.2, 4.2), T, r=0.05), FO[2], w=1.0, emet=1, ombra=0, res=0.1); g.glow(X(0.8, 0.2, 5), 11, LL, 0.6); g.fanal(X(0.8, 0.2, 9), LL, 0.5, 12)
        g.posa('tn', placa([(6.6, 1.7), (6.6, -1.7), (9.4, -1.5), (9.4, 1.5)], 0.7, X(0, 0, 3.2), T, r=0.1), FE, w=1.0, res=0.11, pell=ferro(7))
    elif v == 'crit':       # un dau d'os: a la cara que mira, una calavera
        T = B @ rot((0, 0, 1), 12) @ rot((1, 0, 0), 30) @ rot((0, 1, 0), -34); X = lambda x, y, z=0.0: q(0, -0.4, 0) + T @ A(x, y, z); h = 7.0; oss = taques('#e6dcc4', '#ab9878', 2.8, 0.26, 4)
        s = rugos(caixa(X(0, 0, 0), (h, h, h), 1.5, T), 0.16, 2.2, 5); g.posa('da', s, '#e6dcc4', w=1.7, res=0.16, brill=0.35, pell=oss)
        E = T @ rot((0, 1, 0), 0); c = X(0, 1.1, h - 2.3); crani(g, 'ca', c, E, 0.86, '#c0323c', w=1.1, barra=True, dents=4, ull=None, fons='#1a0a0e', pell=taques('#c8363f', '#7a1a28', 1.6, 0.2, 3))
        for i, (x, z) in enumerate(((-3.4, -3.4), (3.4, 3.4), (0, 0))): g.posa('pt%d' % i, ovoide(X(x, h, z), (1.55, 0.35, 1.55), T), '#2a1518', w=0.9, res=0.09)
        for i, (y, z) in enumerate(((-3.3, -3.3), (3.3, 3.3), (-3.3, 3.3), (3.3, -3.3), (0, 0))): g.posa('pr%d' % i, ovoide(X(h, y, z), (0.35, 1.45, 1.45), T), '#2a1518', w=0.9, res=0.09)
        g.raya([toca(s, X(x, h + 3, z), T @ A(0, -1, 0))[0] for x, z in ((-6.0, 2.2), (-4.0, 3.4), (-2.6, 2.6), (-1.2, 4.4))], 0.55, marge=1.0); g.glow(q(0, 0, -6), 15, '#ffb03a', 0.4)
        xispes(g, [(-10.6, 8.2, -2.6, 2.2, 0.7), (10.8, 7.6, 2.6, 2.0, 0.7), (-11.6, -6.4, -2.6, -1.2, 0.6)])
    elif v == 'critmal':    # una daga clavada de dalt a baix en un crani, que s'esquerda
        T = B @ rot((0, 0, 1), -8) @ rot((0, 1, 0), 16); c = q(-1.6, -5.4, 0); s, X = crani(g, 'cr', c, T, 1.72, '#ddd2ba', w=1.5, barra=True, dents=6, ull='#ff8a2a', fons='#120a0c', pell=taques('#e2d8c0', '#9f8d70', 2.6, 0.26, 4))
        for x in (-1, 1): g.glow(X(1.7 * x, -0.1, 4.6), 3.4, '#ff8a2a', 0.6)
        for P in ([(0.4, 5.0), (-0.2, 3.6), (0.8, 2.7), (0.1, 1.6)], [(1.4, 4.8), (2.6, 3.7), (2.4, 2.9), (3.4, 2.2)], [(-0.6, 4.9), (-1.9, 4.0), (-1.8, 3.2), (-2.9, 2.6)]): g.raya([toca(s, X(x, y, 9), T @ A(0, 0, -1))[0] for x, y in P], 0.8, marge=1.4)
        d = B @ A(-0.30, -0.95, 0); M = base(d, B @ A(0, 0, 1)); o = q(3.4, 9.2, 0); K = lambda x, y, z=0.0: o + M @ A(x, y, z)
        g.posa('fu', placa([(-1.9, 0), (-1.75, 7.0), (-0.9, 10.4), (0.9, 10.4), (1.75, 7.0), (1.9, 0)], 0.9, o, M, r=0.05, bisell=0.6), AC3, w=1.35, brill=0.7, res=0.12, pell=metall(AC3, AC, 5)); g.posa('gu', U(con(K(-4.2, -0.4), K(4.2, -0.4), 1.0, 1.0), esfera(K(-4.6, 0), 1.35), esfera(K(4.6, 0), 1.35), k=0.3), OR, w=1.25, brill=0.5, res=0.12, pell=metall(OR, OR2)); g.posa('mn', con(K(0, -1.0), K(0, -5.4), 1.1, 0.95), CU, w=1.15, res=0.12, pell=taques(CU, CU2, 1.0, 0.16, 3, 0.2, (0.5, 2.6, 0.5))); g.posa('po', esfera(K(0, -6.4), 1.65), VE, w=1.1, brill=0.9, res=0.11)
        E = estel(8, 11.5, 5.0, 100); g.posa('es', placa([(x * (1 + 0.16 * (i % 4 == 0)), y * (1 + 0.16 * (i % 4 == 0))) for i, (x, y) in enumerate(E)], 0.4, q(1.4, 1.4, -11), B, r=0.05), '#ff9a2e', w=1.3, emet=0.95, ombra=0, res=0.16); g.glow(q(1.4, 1.4, -9), 14, '#ffb03a', 0.45)
    elif v == 'cura':       # una ampolla rodona de remei: verd que brilla, tap de suro i un drap vermell al coll
        VR, VR2, VR3 = '#1d6a3a', '#54d06a', '#d8ffd0'; T = B @ rot((0, 0, 1), 11); c = q(0.6, -3.4, 0); X = lambda x, y, z=0.0: c + T @ A(x, y, z); r = 7.9
        def pell(V, N): L = (V - c) @ T; y = L[:, 1] - 0.5 * np.sin(L[:, 0] * 0.9); a = st(3.0, 2.2, y)[:, None]; d_ = st(1.0, 6.4, np.hypot(L[:, 0] + 1, L[:, 1] + 2.4))[:, None]; return (hexa(VR3) + (hexa(VR2) - hexa(VR3)) * st(0.0, 0.45, d_[:, 0])[:, None] + (hexa(VR) - hexa(VR2)) * st(0.45, 1.0, d_[:, 0])[:, None]) * a + hexa('#6d8c86') * (1 - a)
        g.posa('am', esfera(c, r), VR2, w=1.6, emet=0.45, brill=1.0, res=0.16, pell=pell); g.posa('col', torn([(2.3, 6.8), (2.5, 10.6), (3.6, 11.0), (3.6, 12.2), (2.2, 12.4), (1.9, 10.6), (1.8, 6.8)], c, T), '#7e9c96', w=1.35, res=0.13, brill=0.9); g.posa('tp', con(X(0, 11.6), X(0, 14.8), 2.0, 2.35), '#a5764c', w=1.3, res=0.13, pell=taques('#b08055', '#6e4a30', 1.2, 0.3, 4))
        g.posa('dr', aro(X(0, 8.4), 2.2, 3.35, 1.3, T), VE, w=1.2, res=0.12, pell=drap(VE, VE2, 4)); cinta_vent(g, 'dc', [X(-2.4, 8.4, 2.6), X(-5.4, 7.0, 3.6), X(-7.8, 7.6, 3.4), X(-10.2, 5.6, 3.0)], 2.2, VE, VE2, 4, 0.6, 1.1)
        for i, (x, y, k) in enumerate(((-2.6, -0.6, 1.0), (2.6, 1.0, 0.75), (0.8, -3.2, 0.6), (3.6, -2.0, 0.5))): g.posa('bu%d' % i, esfera(X(x, y, np.sqrt(max(0.1, (r - 0.4) ** 2 - x * x - y * y))), k), VR3, w=0.5, emet=1, ombra=0, res=0.08)
        g.posa('rf', ovoide(X(-3.9, 3.9, 5.4), (0.9, 2.1, 0.4), T @ rot((0, 0, 1), -42)), '#ffffff', w=0, emet=1, ombra=0, res=0.08); g.glow(c, 13, VR2, 0.5)
    return g

NOMS = {'ic_m_mal': 'mal', 'ic_m_cors': 'vida', 'ic_m_rapid': 'rapid', 'ic_m_recarrega': 'recarrega', 'ic_m_saber': 'saber', 'ic_m_crit': 'crit', 'ic_m_critmal': 'critmal', 'ic_m_cura': 'cura'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
