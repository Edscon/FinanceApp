# El Roc: la pedra que duia una espasa clavada. Durant cent anys hi va passar gent a estirar-la, i un dia la pedra en va tenir prou i es va aixecar. L'espasa encara hi és.
import sys
from heroi import *
PED, PED2, PED3, MOL, MOL2, NEG, LL, LL2, FUL, FUL2 = '#7f7986', '#3f3a49', '#aaa3ae', '#6f8a40', '#354a26', '#0b0d10', '#3df0b8', '#e6fff4', '#4b6e35', '#1f3626'
ACER, OR, OR2, CUI, CUI2, DRAP, DRAP2, ROV = '#a9b2c4', '#c08f42', '#6e4722', '#4a3026', '#2a1a16', '#b02338', '#5a1226', '#8a4a2c'
def roca(s, mol=0.62): return lambda V, N: (lambda b, m: b + ((hexa(MOL) + (hexa(MOL2) - hexa(MOL)) * st(0.0, 0.3, soroll3(V * 0.9, s + 7))[:, None]) - b) * m[:, None])(taques(PED, PED2, 3.0, 0.22, s, 0.14)(V, N), st(mol - 0.06, mol + 0.06, N[:, 1] + 0.42 * soroll3(V * 0.5, s + 3)))

def espasa(g, p, T, k=1.0, vent=0.0, fulla_=6.0):
    """L'espasa clavada: només se'n veu el tros de fulla de sota la creu. p: per on entra a la pedra. T: cap on va el mànec (l'eix y)."""
    X = lambda *v: p + T @ (A(*v) * k); H = fulla_
    g.posa('fu', placa([(x * k, y * k) for x, y in ((-1.75, -2.0), (1.75, -2.0), (1.95, H), (-1.95, H))], 0.55 * k, p, T, r=0.05, bisell=0.4), ACER, w=1.15, brill=0.55, res=0.13, pell=lambda V, N: (lambda e, r: (hexa('#6b7488') * (1 - e) + hexa('#dbe3ef') * e) * (1 - r) + hexa(ROV) * r)(st(-0.15, 0.4, soroll3(V * A(0.4, 0.3, 0.4), 5) + 0.2)[:, None], st(0.18, 0.4, soroll3(V * 0.7, 9))[:, None] * 0.8))
    g.raya([X(0, y, 0.72) for y in np.linspace(0.6, H - 0.6, 6)], 0.45, marge=1.0)
    g.posa('cr', U(con(X(-6.0, H + 1.5, 0), X(0, H + 0.4, 0), 0.8 * k, 1.15 * k), con(X(6.0, H + 1.5, 0), X(0, H + 0.4, 0), 0.8 * k, 1.15 * k), esfera(X(-6.4, H + 1.6, 0), 1.25 * k), esfera(X(6.4, H + 1.6, 0), 1.25 * k), k=0.3), OR, w=1.15, brill=0.5, res=0.12, pell=taques(OR, OR2, 1.4, 0.3, 4))
    g.posa('mn', con(X(0, H + 1.2, 0), X(0, H + 7.6, 0), 1.05 * k, 0.95 * k), CUI, w=1.0, res=0.11, pell=taques(CUI, CUI2, 1.4, 0.3, 6)); [g.raya([X(1.05 * np.sin(a), H + 2.2 + 1.25 * i + 0.4 * a / 1.4, 1.05 * np.cos(a)) for a in np.linspace(-1.4, 1.4, 7)], 0.42, marge=0.8) for i in range(4)]
    g.posa('po', torn([(0, -1.6), (1.2, -1.5), (1.95, 0), (1.2, 1.5), (0, 1.6)], X(0, H + 8.9, 0), T).escala((k, k, k), X(0, H + 8.9, 0)), OR, w=1.1, brill=0.55, res=0.12, pell=taques(OR, OR2, 1.4, 0.3, 5)); g.posa('gm', esfera(X(0, H + 8.9, 1.2), 0.85 * k), LL, w=0.5, emet=0.9, res=0.09)
    q = X(0, H + 1.9, -0.4); v = vent; g.posa('nu', U(ovoide(q, (1.75 * k, 1.1 * k, 1.75 * k), T), ovoide(q + A(-1.3, -0.2, 0.7) * k, (1.0 * k,) * 3), k=0.4), DRAP, w=1.0, res=0.12, pell=drap(DRAP, DRAP2, 4, 0.5))
    for i, (a, b, n) in enumerate(((2.5, 1.0, 5), (1.9, 0.72, 8))): cinta_vent(g, 'dr%d' % i, [q, q + A(-4.2 - v * 0.4, -0.2 - 1.4 * i, -1.6) * k, q + A(-8.8 - v, 1.2 - 3.0 * i + 0.4 * v, -2.0) * k * (0.5 + b / 2), q + A(-13.4 - v * 1.3, 0.2 - 3.6 * i + v, -2.2) * k * (0.4 + b * 0.6)], a * k, DRAP, DRAP2, s=n, w=1.1)

def fes(pose=''):
    g = Figura(gir=-25, cap=7, U=70, y0=57, alt=63); dy = tria(pose, q=0, a=-0.8, f=-0.6, c=0.5, d=0.5); dx = tria(pose, q=0, a=-0.8, f=-1.8, c=-0.5, d=0.5); dz = tria(pose, q=0, a=0.4, f=-1.4); o = A(dx, dy, dz); inc = tria(pose, q=-2, a=7, f=9, c=-5, d=1); Ti = rot((0, 0, 1), inc) @ rot((1, 0, 0), tria(pose, q=4, a=6, f=-6)); O = A(0, 12, 0) + o; w = lambda *q: O + Ti @ (A(*q) - A(0, 12, 0)); vis = g.R.T @ A(0, 0, 1)
    bloc = lambda n, sdf, s, mol=0.72, w=1.2, res=0.18, am=0.5, mida=3.4, **k: g.posa(n, cares(rugos(sdf, 0.09, 1.2, s), mida, am, s), PED, w=w, res=res, rev=NEG, pell=roca(s, mol), **k)
    def brasa(n, p, r, k=0.4): g.posa(n, esfera(p, r), LL, w=0, emet=0.95, ombra=0, res=0.16, pell=lambda V, N: hexa('#127a66') + (hexa('#b8ffe4') - hexa('#127a66')) * st(0.3, 0.95, N @ vis)[:, None]); g.glow(p, r * 2.0, LL, k)
    # dues cames curtes i gruixudes
    for s, (p, a, ta) in zip((-1, 1), peus(pose, 5.2, 3.4)):
        R = rot((0, 1, 0), a * 0.6); b = A(p[0], p[1] * 0.8, p[2] * 0.8 - 0.4); bloc('peu%d' % s, U(caixa(b + A(0, 1.7, 1.0), (3.5, 1.6, 4.2), 0.7, R), caixa(b + A(0, 3.0, -0.4), (3.0, 1.6, 2.9), 0.8, R), k=0.6), 4 + s, 0.9); bloc('cam%d' % s, caixa(b * A(0.9, 1, 0.8) + A(0, 7.2, 0) + o * 0.4, (3.2, 2.5, 3.2), 0.8, R), 9 + s, 0.95); brasa('gen%d' % s, b * A(0.96, 1, 0.9) + A(0, 5.0, 0.4) + o * 0.2, 1.8, 0.25)
    # la panxa, partida de dalt a baix per l'esquerda que va obrir l'espasa
    pan = U(caixa(w(0, 13.4, -0.4), (6.6, 4.6, 5.0), 1.6, Ti), ovoide(w(0, 18.6, -1.2), (10.2, 5.6, 6.2), Ti), k=1.8); g.posa('pan', cares(rugos(pan, 0.10, 1.3, 3), 3.8, 0.55, 4), PED, w=1.25, res=0.18, rev=NEG, pell=roca(4, 0.78))
    f_ = lambda S, x, y: toca(S, w(x, y, 0), Ti @ A(0, 0, -1), 60)[0]
    def esquerda(n, S, P, r): P = np.array([f_(S, *p) for p in P]); g.posa(n, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.5, 1], [r, r * 0.8, 0.12]), 6), LL, w=0.45, emet=1, ombra=0, res=0.1); [g.glow(q, r * 6.5, LL, 0.28) for q in P[::2]]
    esquerda('es0', pan, [(1.2, 16.4), (0.2, 14.8), (1.5, 13.4), (0.5, 11.8), (1.1, 10.2)], 0.55); esquerda('es1', pan, [(0.2, 14.8), (-1.6, 13.8), (-2.2, 12.2)], 0.38)
    # el cap: un bloc encaixat entre les espatlles, amb un ràfec per celles i dos ulls al fons
    C0 = w(0, 25.0, 2.4); Tc = Ti @ rot((0, 1, 0), tria(pose, q=3, a=6, f=-6, c=4, d=4)) @ rot((1, 0, 0), 4); c = lambda *q: C0 + Tc @ A(*q); tan = pose == 'f'; ob = 1.0 if pose == 'a' else 0.0
    cr = U(caixa(c(0, 2.0, 0), (6.9, 4.6, 5.8), 1.7, Tc), caixa(c(0, -3.6, 0.9), (5.6, 2.9, 5.2), 1.3, Tc), k=0.9); ce = placa([(-7.4, 1.9), (-7.0, 4.0), (-1.4, 3.0), (0, 2.3), (1.4, 3.0), (7.0, 4.2), (7.4, 2.0), (3.6, 0.7), (0, -0.7), (-3.6, 0.5)], 2.0, c(0, 0.6, 4.9), Tc, r=0.5)
    S_ = treu(U(cr, ce, k=0.35), *[ovoide(c(3.0 * s, -0.9, 6.4), (2.5, 1.55, 2.6), Tc) for s in (-1, 1)], k=0.25); bo = placa([(-4.0, -4.1), (-2.6, -3.7 + 0.4 * ob), (0.0, -4.2 + 0.6 * ob), (2.8, -3.6 + 0.4 * ob), (4.2, -4.0), (3.0, -5.0 - 1.0 * ob), (0.2, -5.2 - 1.3 * ob), (-3.0, -4.9 - 1.0 * ob)][::-1], 1.6, c(0, 0, 6.4), Tc, r=0.1); S_ = treu(S_, bo, k=0.2)
    g.posa('cap', cares(rugos(S_, 0.09, 1.2, 6), 3.0, 0.36, 8), PED, w=1.25, res=0.15, rev=NEG, pell=roca(12, 0.60)); g.posa('fon', caixa(c(0, -1.0, 3.6), (5.4, 1.5, 0.3), 0.1, Tc), NEG, w=0, pla=1, res=0.2)
    for s in (-1, 1):
        al = np.array([(-1.9, 1.05), (0.0, 0.45), (1.6, -0.35), (1.1, -0.95), (-0.5, -0.9), (-1.6, -0.2)]) * (A(1, 1) if not tan else A(1, 0.42)); g.posa('ull%d' % s, placa([(x * -s, y) for x, y in al][::1 if s < 0 else -1], 0.3, c(2.95 * s, -0.95, 4.5), Tc, r=0.06), LL2, w=0, emet=1, res=0.07, ombra=0); g.glow(c(2.95 * s, -0.95, 6.2), 4.4, LL, 0.75)
    [g.posa('de%d' % i, con(c(x, -5.0 - 0.7 * ob, 5.5), c(x * 0.98, -3.0, 5.9), 0.85, 0.42), PED3, w=0.8, res=0.12) for i, x in enumerate((-2.5, 2.6))]; g.fanal(c(0, -1, 9.5), LL, 0.8, 8.0)
    # barba de molsa i heura
    for i, (x, h) in enumerate(((-4.6, 3), (-3.0, 4), (-1.2, 5), (0.8, 4), (2.6, 4), (4.4, 2))): p = c(x, -6.0, 5.4 - abs(x) * 0.18); d = A(0.05 * (-1) ** i, -1, 0.10); [fulla(g, 'he%d%d' % (i, j), [p + d * j * 1.45, p + d * (j * 1.45 + 1.1) + A(0.7 * (-1) ** j, 0, 0.5), p + d * (j * 1.45 + 2.3) + A(1.0 * (-1) ** j, 0, 0.4)], 1.2, (FUL, MOL, '#86a84c')[(i + j) % 3], A(0.6, 0.2, 1), rev=MOL2, plec=0.25, nervi=0.26, w=0.75) for j in range(h)]
    # l'espasa, clavada al cap, i les esquerdes que en surten
    Te = Tc @ rot((0, 0, 1), tria(pose, q=-17, a=-20, f=-12, c=-15, d=-19)) @ rot((1, 0, 0), -6); pe = c(2.0, 6.3, 0.4); espasa(g, pe, Te, 1.0, tria(pose, q=0, a=2.4, f=-1.6, c=0.8, d=-0.6)); g.glow(pe + A(0, 0.4, 3), 4.6, LL, 0.6)
    fc = lambda x, y: toca(S_, c(x, y, 0), Tc @ A(0, 0, -1), 60)[0]; P = np.array([fc(x, y) for x, y in ((2.5, 6.0), (1.6, 5.0), (2.9, 4.2), (2.1, 3.3))]); g.posa('ec0', tubm(P, [0.5, 0.42, 0.34, 0.12], 6), LL, w=0.45, emet=1, ombra=0, res=0.1); P = np.array([fc(x, y) for x, y in ((3.4, 5.9), (4.8, 5.2), (5.0, 4.4))]); g.posa('ec1', tubm(P, [0.42, 0.34, 0.12], 6), LL, w=0.45, emet=1, ombra=0, res=0.1)
    # els braços: roques encadenades per la llum, i dos punys; el de l'esquerra, el doble de gros
    def brac(s, co, m, k, sem):
        sh = w(10.2 * s, 21.0, 0.4); co = A(*co) + o; m = A(*m) + (o * 0.4 if m[1] < 8 else o); u = m - co; u /= np.linalg.norm(u); B = base(-u, (0.25 * s, 0.15, 1)); R1 = base((sh - co) / np.linalg.norm(sh - co), (0, 0, 1)); brasa('eb%d' % s, sh, 3.0 * k, 0.25)
        bloc('hu%d' % s, U(ovoide(sh + A(1.0 * s, 0.8, 0.2), (4.7 * k, 4.3 * k, 4.6 * k)), caixa((sh + co) / 2 - A(0, 0.4, 0), (2.7 * k, np.linalg.norm(sh - co) * 0.40, 2.7 * k), 1.0, R1), k=0.9), 20 + sem, 0.55, am=0.6); brasa('co%d' % s, co, 2.5 * k, 0.4)
        L = np.linalg.norm(m - co); a_ = co + u * 1.2; mid = (a_ + m) / 2; H = (L - 1.2) / 2; f = lambda *q: mid + B @ A(*q); bloc('av%d' % s, U(con(f(0, H * 0.72, 0), f(0, -H * 0.6, 0), 2.7 * k, 4.0 * k), caixa(f(0, -H * 0.45, 0), (3.5 * k, H * 0.5, 3.3 * k), 1.0, B), k=0.8), 31 + sem, 0.85, w=1.25, am=0.5)
        P = lambda x, y, z: m + B @ (A(x, y, z) * k); bloc('pu%d' % s, caixa(P(0, -1.0, -0.4), (3.9 * k, 2.7 * k, 3.0 * k), 0.9, B), 50 + sem, 1.2, w=1.2, am=0.25)
        for i in range(4): x = (i - 1.5) * 2.02; bloc('d%d%d' % (s, i), caixa(P(x, -1.5 - 0.25 * (1 - abs(i - 1.4) * 0.5), 2.9), (0.94 * k, 2.35 * k, 1.35 * k), 0.5, B @ rot((1, 0, 0), -10)), 40 + i + sem, 2.0, w=1.0, res=0.14, am=0.18, mida=1.6)
        bloc('pz%d' % s, caixa(P(-3.7 * s, 0.0, 2.0), (1.0 * k, 1.9 * k, 1.3 * k), 0.5, B @ rot((0, 0, 1), 16 * s)), 48 + sem, 2.0, w=1.0, res=0.14, am=0.18, mida=1.6); g.fanal(co + A(0, 0, 3.5), LL, 0.35, 5.0)
    brac(-1, *tria(pose, q=((-15.0, 14.0, 1.6), (-14.8, 4.6, 5.4)), a=((-15.4, 13.4, -0.6), (-15.6, 4.6, 1.6)), f=((-15.6, 14.6, 3.0), (-16.0, 5.4, 7.2)), c=((-15.0, 14.0, 3.4), (-14.8, 5.6, 9.4)), d=((-14.8, 13.6, -1.2), (-15.0, 4.6, -0.6))), 1.16, 0)
    brac(1, *tria(pose, q=((14.0, 14.2, 2.6), (14.4, 6.2, 7.4)), a=((16.6, 21.4, 3.0), (18.0, 30.0, 8.4)), f=((15.0, 16.2, 0.6), (18.0, 9.0, 1.8)), c=((14.0, 14.2, 0.8), (14.4, 5.8, 2.2)), d=((14.2, 14.4, 5.0), (14.6, 7.2, 10.8))), 0.98, 3)
    return g

NOMS = {'roc': '', 'roc_a': 'a', 'roc_f': 'f', 'roc_c': 'c', 'roc_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
