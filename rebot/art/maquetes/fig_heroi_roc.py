# El Roc: un dolmen que un dia es va aixecar. A sota la llosa, on hi havia una tomba, ara hi ha algú que mira. Li ha crescut un roure a l'esquena i no pensa deixar que el talli ningú.
import sys
from heroi import *
PED, PED2, PED3, MOL, MOL2, NEG, LL, LL2, FUS, FUL, FUL2 = '#938d9a', '#4e495a', '#b9b3ba', '#7d9c46', '#415c2c', '#0d1012', '#4df0b0', '#e6fff4', '#5e4334', '#4f7d3e', '#22402f'

def fes(pose=''):
    g = Figura(gir=-25, cap=7, U=64, y0=47.5, alt=53.5); dy = tria(pose, q=0, a=-0.8, f=-0.6, c=0.5, d=0.5); dx = tria(pose, q=0, a=-0.8, f=-1.8, c=-0.5, d=0.5); dz = tria(pose, q=0, a=0.4, f=-1.4); o = A(dx, dy, dz); inc = tria(pose, q=-3, a=7, f=9, c=-5, d=1); Ti = rot((0, 0, 1), inc) @ rot((1, 0, 0), tria(pose, q=4, a=5, f=-6)); O = A(0, 12, 0) + o; w = lambda *q: O + Ti @ (A(*q) - A(0, 12, 0))
    def pell(s, mol=0.62): return lambda V, N: (lambda b, m: b + ((hexa(MOL) + (hexa(MOL2) - hexa(MOL)) * st(0.0, 0.3, soroll3(V * 0.9, s + 7))[:, None]) - b) * m[:, None])(taques(PED, PED2, 2.8, 0.20, s, 0.12)(V, N), st(mol - 0.06, mol + 0.06, N[:, 1] + 0.42 * soroll3(V * 0.5, s + 3)))
    bloc = lambda n, sdf, s, mol=0.72, w=1.15, res=0.18, am=0.5, mida=3.2, **k: g.posa(n, cares(rugos(sdf, 0.09, 1.2, s), mida, am, s), PED, w=w, res=res, rev=NEG, pell=pell(s, mol), **k)
    def brasa(n, p, r, k=0.4): g.posa(n, esfera(p, r), LL, w=0, emet=0.95, ombra=0, res=0.16, pell=lambda V, N: hexa('#1c8f78') + (hexa('#b8ffe4') - hexa('#1c8f78')) * st(0.3, 0.95, N @ (g.R.T @ A(0, 0, 1)))[:, None]); g.glow(p, r * 2.0, LL, k)
    # dues cames curtes, de pedra
    for s, (p, a, ta) in zip((-1, 1), peus(pose, 4.6, 3.4)):
        R = rot((0, 1, 0), a * 0.6); b = A(p[0], p[1] * 0.8, p[2] * 0.8 - 0.4); bloc('peu%d' % s, caixa(b + A(0, 2.1, 0.6), (3.1, 2.0, 3.7), 0.6, R), 4 + s, 0.9); bloc('cam%d' % s, caixa(b * A(0.92, 1, 0.8) + A(0, 6.2, 0) + o * 0.4, (2.8, 2.6, 2.9), 0.7, R), 9 + s, 0.95); brasa('gen%d' % s, b * A(0.96, 1, 0.9) + A(0, 4.2, 0.4) + o * 0.2, 1.7, 0.25)
    # la cambra del dolmen: el cos, buit al davant, i a dins dos ulls
    tors = U(caixa(w(0, 14.0, -0.6), (6.6, 6.4, 5.0), 1.5, Ti), caixa(w(0, 19.0, -1.2), (8.4, 3.6, 5.2), 1.4, Ti), k=1.4); buit = U(caixa(w(0.2, 18.4, 5.0), (4.9, 3.5, 5.4), 1.3, Ti), k=0.4)
    g.posa('tors', cares(rugos(treu(tors, buit), 0.10, 1.3, 3), 3.4, 0.45, 4), PED, w=1.2, res=0.18, rev=NEG, pell=pell(4, 0.75)); g.posa('fons', caixa(w(0.2, 18.4, 0.1), (5.6, 4.2, 0.5), 0.2, Ti), '#0c1714', w=0, pla=1, res=0.2)
    tan = pose == 'f'
    for s in (-1, 1):
        p = w(0.2 + 2.25 * s, 18.7, 1.6); E = Ti @ rot((0, 0, 1), -4 * s); al = np.array([(-2.0, 1.45), (0.2, 0.55), (1.75, -0.45), (1.3, -1.15), (-0.5, -1.0), (-1.7, -0.1)]) * (A(1, 1) if not tan else A(1, 0.42))
        g.posa('ull%d' % s, placa([(x * -s, y) for x, y in al][::1 if s < 0 else -1], 0.3, p, E, r=0.06), LL2, w=0, emet=1, res=0.07, ombra=0); g.glow(p + Ti @ A(0, 0, 1.4), 4.8, LL, 0.75)
    g.fanal(w(0, 18, 7.5), LL, 0.9, 10.0)
    # una espiral gravada a la panxa, que respira llum
    t = np.linspace(0.8, 4.3 * np.pi, 90); s_ = lambda x, y: toca(tors, w(x, y, 0), Ti @ A(0, 0, -1), 60)[0]; Sp = np.array([s_(0.2 + 0.155 * a * np.sin(a), 10.8 + 0.155 * a * np.cos(a)) for a in t]); g.posa('esp', tubm(Sp, 0.34, 7), LL, w=0.35, emet=1, ombra=0, res=0.1); g.glow(w(0.2, 10.8, 5.6), 4.6, LL, 0.42)
    # la llosa: una taula de pedra damunt les espatlles, amb terra i molsa
    LT = Ti @ rot((0, 0, 1), -3); L0 = w(0, 25.4, -0.4); l = lambda *q: L0 + LT @ A(*q); llo = placa([(-14.2, -1.6), (-13.0, 2.0), (-8.0, 3.1), (0.0, 3.4), (8.0, 2.9), (13.2, 1.6), (14.0, -1.0), (11.4, -2.9), (4.0, -2.6), (-4.0, -3.0), (-11.6, -3.2)], 7.4, L0, LT, r=0.7)
    g.posa('llosa', cares(rugos(llo, 0.16, 1.6, 9), 3.4, 0.34, 12), PED, w=1.3, res=0.2, pell=pell(12, 0.42)); fr = lambda x, y: toca(llo, l(x, y, 0), LT @ A(0, 0, -1), 60)[0]
    for q in ([(-10.6, 1.6), (-9.2, 0.2), (-10.0, -1.2), (-8.8, -2.6)], [(6.4, 1.8), (7.4, 0.2), (6.6, -1.6)], [(7.4, 0.2), (9.4, -0.6)]): g.raya([fr(*k) for k in q], 0.6, marge=1.0)
    for i, (x, z, h) in enumerate(((-11.4, 6.2, 5.0), (-9.2, 7.0, 6.6), (-6.8, 7.2, 4.0), (10.6, 6.6, 4.4), (12.4, 5.2, 6.0))): p = l(x, -0.6, z + 0.6); d = A(0.08 * (-1) ** i, -1, 0.12); [fulla(g, 'he%d%d' % (i, j), [p + d * j * 1.7, p + d * (j * 1.7 + 1.2) + A(0.9 * (-1) ** j, 0, 0.5), p + d * (j * 1.7 + 2.5) + A(1.3 * (-1) ** j, 0, 0.4)], 1.25, (FUL, MOL, '#93b857')[(i + j) % 3], A(1, 0.2, 0.2), rev=MOL2, plec=0.25, nervi=0.26, w=0.75) for j in range(int(h / 1.7))]
    # el roure
    sw = tria(pose, q=0, a=2.0, f=-2.6, c=-0.8, d=0.8); b0 = l(-4.2, 2.6, -1.4); C = corba([b0 - A(0, 1.2, 0), b0 + A(-0.8, 2.2, 0), b0 + A(0.4 - sw * 0.2, 4.6, 0.3), b0 + A(-0.4 - sw * 0.5, 7.4, 0)], pas=8); g.posa('tronc', rugos(tub(list(C[::3]), list(np.interp(np.linspace(0, 1, len(C[::3])), [0, 0.25, 1], [2.7, 1.5, 1.0])), k=0.4), 0.12, 0.8, 4), FUS, w=1.0, res=0.12, pell=taques(FUS, '#4a3328', 1.2, 0.2, 5, 0.12, (0.5, 2.4, 0.5))); e = C[-1]; m1 = C[int(len(C) * 0.55)]; g.posa('bra', con(m1, m1 + A(4.0 - sw * 0.3, 2.6, 0.6), 1.0, 0.6), FUS, w=0.85, res=0.12)
    [g.posa('arr%d' % i, tubm(corba([b0 + A(0, 0.9, 0), b0 + A(x * 0.45, 0.5, z * 0.6), l(-4.2 + x, 3.3 - abs(x) * 0.05, -1.4 + z), l(-4.2 + x * 1.35, 2.2, -1.4 + z * 1.4)], pas=6), np.linspace(1.0, 0.35, 19), 8), FUS, w=0.8) for i, (x, z) in enumerate(((-3.6, 2.4), (-0.6, 4.4), (3.4, 2.8), (4.6, 0.4)))]
    g.posa('sec', tubm(corba([e + A(0.4, 0.4, 0), e + A(3.4, 4.6, 0.2), e + A(3.0, 7.4, 0), e + A(5.2, 9.0, 0)], pas=6), np.linspace(0.6, 0.14, 19), 8), FUS, w=0.75)
    copa = U(*[ovoide(q, r) for q, r in ((e + A(-0.2 - sw * 0.2, 1.4, 0), (4.6, 3.6, 4.0)), (e + A(-4.4 - sw * 0.3, -0.6, 0.6), (3.3, 2.7, 3.0)), (m1 + A(4.6 - sw * 0.4, 4.0, 0.8), (3.9, 3.1, 3.4)), (e + A(1.8 - sw * 0.5, 3.4, -0.4), (3.2, 2.6, 2.8)))], k=0.6)
    g.posa('copa', rugos(rugos(copa, 1.0, 1.9, 6), 0.5, 0.8, 8), FUL, w=1.2, res=0.17, pell=lambda V, N: (lambda f, k: (hexa(FUL2) + (hexa(FUL) - hexa(FUL2)) * f[:, None]) + (hexa('#a9c65a') - hexa(FUL)) * k[:, None] * 0.8)(st(-0.5, 0.25, N[:, 1] + 0.5 * soroll3(V * 0.8, 3)), st(0.62, 0.8, N[:, 1] + 0.6 * soroll3(V * 0.9, 8))))
    vis = g.R.T @ A(0, 0, 1)
    for i, (x, y) in enumerate(((-4.6, -1.2), (-1.8, 0.4), (0.6, 3.0), (2.0, 0.2), (5.2, -1.6), (-0.2, 2.0))): p, n = toca(copa, e + A(x, y, 0), -vis, 60); g.raya([p + A(-1.0, -0.2, 0), p + A(-0.3, 0.45, 0), p + A(0.3, 0.1, 0), p + A(0.9, 0.5, 0)], 0.42, marge=1.0)
    # els braços: dos menhirs acabats en puny; el de l'esquerra, el doble de gros
    def brac(s, co, m, k, sem, gr=0.0):
        sh = w(9.6 * s, 20.4, 0.8); co = A(*co) + o; m = A(*m) + (o * 0.4 if m[1] < 8 else o); u = m - co; u /= np.linalg.norm(u); B = base(-u, (0.25 * s, 0.15, 1)); R1 = base((sh - co) / np.linalg.norm(sh - co), (0, 0, 1)); brasa('es%d' % s, sh, 3.0 * k, 0.25)
        bloc('hu%d' % s, U(caixa((sh + co) / 2, (2.9 * k, np.linalg.norm(sh - co) * 0.44, 2.9 * k), 1.0, R1), ovoide(sh + A(0.8 * s, 0.6, 0.4), (3.7 * k, 3.5 * k, 3.7 * k)), k=0.8), 20 + sem, 0.6); brasa('co%d' % s, co, 2.5 * k, 0.4)
        L = np.linalg.norm(m - co); a_ = co + u * 1.2; mid = (a_ + m) / 2; H = (L - 1.2) / 2; f = lambda *q: mid + B @ A(*q); bloc('av%d' % s, U(con(f(0, H * 0.72, 0), f(0, -H * 0.6, 0), 2.7 * k, 4.0 * k), caixa(f(0, -H * 0.45, 0), (3.5 * k, H * 0.5, 3.3 * k), 1.0, B), k=0.8), 31 + sem, 0.85, w=1.25, am=0.45)
        P = lambda x, y, z: m + B @ (A(x, y, z) * k); bloc('pu%d' % s, caixa(P(0, -1.0, -0.4), (3.9 * k, 2.7 * k, 3.0 * k), 0.9, B), 50 + sem, 1.2, w=1.2, am=0.25)
        for i in range(4): x = (i - 1.5) * 2.02; bloc('d%d%d' % (s, i), caixa(P(x, -1.5 - 0.25 * (1 - abs(i - 1.4) * 0.5), 2.9), (0.94 * k, 2.35 * k, 1.35 * k), 0.5, B @ rot((1, 0, 0), -10)), 40 + i + sem, 2.0, w=1.0, res=0.14, am=0.18, mida=1.6)
        bloc('po%d' % s, caixa(P(-3.7 * s * (1 if s > 0 else 1), 0.0, 2.0), (1.0 * k, 1.9 * k, 1.3 * k), 0.5, B @ rot((0, 0, 1), 16 * s)), 48 + sem, 2.0, w=1.0, res=0.14, am=0.18, mida=1.6)
        if gr: t = np.linspace(0.8, 3.6 * np.pi, 70); av = caixa(f(0, -H * 0.45, 0), (3.5 * k, H * 0.5, 3.3 * k), 1.0, B); g.raya([f(0.2, H * 0.02, 0) + B @ A(0.15 * a * np.sin(a), 0.15 * a * np.cos(a), 3.7 * k) for a in t], 0.5, marge=2.2)
        g.fanal(co + A(0, 0, 3.5), LL, 0.35, 5.0)
    brac(-1, *tria(pose, q=((-13.6, 13.4, 1.6), (-13.8, 4.4, 5.4)), a=((-14.0, 12.8, -0.6), (-14.6, 4.4, 1.6)), f=((-14.2, 14.0, 3.0), (-15.0, 5.2, 7.2)), c=((-13.6, 13.4, 3.4), (-13.8, 5.4, 9.4)), d=((-13.4, 13.0, -1.2), (-14.0, 4.4, -0.6))), 1.12, 0)
    brac(1, *tria(pose, q=((12.8, 13.6, 2.6), (13.6, 6.0, 7.6)), a=((15.4, 20.6, 3.0), (17.0, 29.2, 8.4)), f=((13.8, 15.6, 0.6), (17.0, 8.6, 1.8)), c=((12.8, 13.6, 0.8), (13.4, 5.6, 2.2)), d=((13.0, 13.8, 5.0), (13.6, 7.0, 10.8))), 0.96, 3)
    return g

NOMS = {'roc': '', 'roc_a': 'a', 'roc_f': 'f', 'roc_c': 'c', 'roc_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
