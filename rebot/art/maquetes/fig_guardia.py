# El Guardià: va caure defensant els seus. Ara els protegeix amb la seva pròpia làpida, i algú hi encén espelmes.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-28, cap=8); FE, FE2, PED, PED2, DRAP, CERA, MAO = '#858790', '#5d6069', '#8f8b84', '#6b6f5c', '#8e302f', '#e6d9bc', '#6b4c38'
    ox = lambda c: taques(c, '#7a5444', 2.0, 0.36, 5, 0.06)
    for s, a, z in ((-1, -26, 0.4), (1, 24, 1.6)): x = 3.6 * s - 1.2; t = bota(g, 'bota%d' % s, (x, 0, z), a, FE2, 1.35, 2.4, punta=1.05); g.posa('cama%d' % s, con(t, (x * 0.85, 7.6, 0.2), 1.75, 2.2), FE, w=0.95, brill=0.25, pell=ox(FE)); g.posa('gen%d' % s, ovoide((x * 0.95, 5.4, z + 0.9), (1.5, 1.35, 1.2)), FE2, w=0.8, brill=0.3, res=0.13)
    tors = U(ovoide((-1.0, 12.4, 0), (6.0, 6.2, 5.2)), ovoide((-1.0, 16.4, -0.4), (6.4, 3.8, 5.0)), k=2.0); g.posa('tors', rugos(tors, 0.08, 1.8, 4), FE, w=1.1, brill=0.25, res=0.18, pell=ox(FE))
    G = vestit(U(tors, con((-4.4, 6, 0.2), (2.4, 6, 0.2), 2.4, 2.4)), 9.2, 4.6, (6.1, 5.4), (7.0, 6.4), (-1.0, 0), None, 0.5, 6, nu=48, nv=14, s=9, passos=140); g.posa('faldo', graella(esparraca(fina(G, 4, True), 0.22, 10, 7, True), True), DRAP, rev='#4f1f20', w=0.95, plec=0.34); g.posa('cint', treu(tors.infla(0.4), pla((0, 8.4, 0), (0, 1, 0)), pla((0, 9.8, 0), (0, -1, 0))), '#4a3529', w=0.8, res=0.16)
    # estendard estripat a l'esquena
    p0 = A(-10.6, 0.3, 1.8); d = A(0.05, 1, -0.05); d /= np.linalg.norm(d); g.posa('pal', con(p0, p0 + d * 33.2, 0.55, 0.5), MAO, w=0.85, res=0.13); g.posa('punta', placa([(0, 0), (1.15, 1.2), (0.45, 2.0), (0, 4.6), (-0.45, 2.0), (-1.15, 1.2)], 0.5, p0 + d * 33.0, base(d, (0.35, 0, 1)), r=0.04, bisell=0.5), FE, w=0.8, brill=0.4, res=0.1)
    u = np.linspace(0, 1, 17); w_ = np.linspace(0, 1, 17); G = np.array([[p0 + d * (31.6 - 11.5 * b * (1 - 0.12 * a)) + A(-9.2 * a * (0.96 + 0.06 * np.sin(b * 6)), 1.3 * np.sin(a * 5 + b) * a - 1.6 * a * a, -1.6 * np.sin(a * 6.4 + b * 1.5) * a) for b in w_] for a in u]); G = np.moveaxis(esparraca(np.moveaxis(fina(G, 4), 0, 1), 0.3, 5, 11), 0, 1); g.posa('drap', graella(G), DRAP, rev='#6b2628', w=1.0, plec=0.3)
    # elm: un cubell amb una creu per mirar
    c = A(-0.8, 23.4, 1.6); T = rot((0, 0, 1), -4) @ rot((1, 0, 0), 9); h = lambda *q: c + T @ A(*q); elm = torn([(0, -5.0), (4.3, -5.0), (4.8, -4.2), (4.7, 1.0), (4.3, 3.4), (2.9, 4.8), (0, 5.4)], c, T); elm = U(elm, con(h(0, 5.4, 0.8), h(0, -4.6, 4.8), 0.6, 0.55), k=0.6); visor = U(caixa(h(0, 0.7, 5), (3.6, 0.5, 3), 0.1, T), caixa(h(0, -1.6, 5), (0.42, 2.4, 3), 0.1, T)); buit = torn([(0, -4.0), (4.0, -4.0), (3.9, 2.6), (0, 4.2)], c, T)
    g.posa('elm', rugos(treu(elm, visor, buit), 0.07, 1.8, 2), FE, w=1.1, brill=0.35, res=0.13, rev='#0d0c11', pell=ox(FE)); g.posa('elmf', torn([(0, -3.9), (3.9, -3.9), (3.8, 2.5), (0, 4.0)], c, T), '#0d0b10', w=0, pla=1)
    for s in (-1, 1): g.posa('ull%d' % s, ovoide(h(1.75 * s, 0.72, 3.65), (0.75, 0.34, 0.2), T @ rot((0, 0, 1), 10 * s)), '#ffe08a', w=0, emet=1, res=0.07)
    g.glow(h(-1.7, 0.7, 4.4), 3.0, '#ffb84a', 0.5); g.glow(h(1.7, 0.7, 4.4), 2.6, '#ffb84a', 0.4)
    for y in (-3.4, 2.0): g.posa('cer%d' % y, torn([(3.9, y - 0.45), (4.95, y - 0.4), (4.95, y + 0.4), (3.9, y + 0.45)], c, T), FE2, w=0.65, brill=0.3, res=0.13)
    for k in range(9): a = np.radians(-76 + 19 * k); a += 1e-3; reblo(g, 'rb%d' % k, h(4.98 * np.sin(a), -3.4, 4.98 * np.cos(a)), T @ A(np.sin(a), 0, np.cos(a)), FE, 0.3)
    for i, (x, y, z) in enumerate(((-2.0, -2.8, 4.5), (-2.8, -1.9, 4.05), (-3.4, -2.9, 3.55), (2.0, -2.8, 4.5), (2.8, -1.9, 4.05))): g.posa('fo%d' % i, ovoide(h(x, y, z), (0.3, 0.3, 0.3), T), '#15131a', w=0, pla=1, res=0.07)
    for s in (-1, 1): g.posa('esp%d' % s, U(ovoide((6.4 * s - 1.0, 17.6, 0.2), (3.0, 2.6, 3.4)), k=0), FE2, w=1.0, brill=0.35, res=0.16); g.raya([(6.4 * s - 1.0 + 3.0 * np.sin(a) * 0.99, 16.4, 0.2 + 3.35 * np.cos(a)) for a in np.linspace(-1.5, 1.5, 14)], 0.3, marge=0.9)
    # la làpida
    p = A(2.2, 0.35, 8.6); B = base((0.03, 1, -0.09), (0.16, 0.08, 1)); q = lambda x, y, z=0.0: p + B @ A(x, y, z); arc = [(5.6 * np.cos(a), 11.2 + 5.2 * np.sin(a)) for a in np.linspace(0, np.pi, 17)]; poli = [(-6.1, 0), (6.1, 0), (6.1, 1.6), (5.6, 1.8)] + arc + [(-5.6, 1.8), (-6.1, 1.6)]
    lap = treu(placa(poli, 1.15, p, B, r=0.22), caixa(q(5.9, 13.6, 0), (1.5, 0.9, 3), 0.1, B @ rot((0, 0, 1), 32)), caixa(q(-5.9, 5.6, 0.4), (0.6, 1.0, 2), 0.1, B @ rot((0, 0, 1), -20)), k=0.12); molsa = lambda V, N: hexa(PED) + (hexa(PED2) - hexa(PED)) * st(0.35, 0.6, soroll3(V / 2.4, 5) * 0.5 + 0.55 - ((V - p) @ B)[:, 1] * 0.052 + 0.5 * np.maximum(N[:, 1], 0))[:, None]; g.posa('lapida', rugos(lap, 0.12, 1.6, 6), PED, w=1.2, res=0.16, pell=molsa)
    arc2 = [(4.4 * np.cos(a), 11.0 + 4.1 * np.sin(a)) for a in np.linspace(0, np.pi, 15)]; g.raya([q(4.4, 2.6, 1.2)] + [q(x, y, 1.2) for x, y in arc2] + [q(-4.4, 2.6, 1.2)], 0.3, marge=0.6)
    g.posa('creuv', caixa(q(0, 11.0, 1.05), (0.62, 2.9, 0.42), 0.12, B), '#a7a298', w=0.7, res=0.11); g.posa('creuh', caixa(q(0, 11.8, 1.05), (2.0, 0.6, 0.42), 0.12, B), '#a7a298', w=0.7, res=0.11)
    for i, (y, x0, x1) in enumerate(((6.6, -3.2, 3.2), (5.3, -2.7, 2.6), (4.0, -3.1, 0.6))):
        R = np.random.default_rng(i + 2); x = x0
        while x < x1 - 0.4: w1 = R.uniform(0.5, 1.2); g.raya([q(min(x + t * w1, x1), y, 1.2) for t in np.linspace(0, 1, 5)], 0.5, marge=0.6); x += w1 + 0.35
    g.raya([q(2.0, 16.2, 1.2), q(1.6, 14.4, 1.25), q(2.6, 12.9, 1.25), q(1.9, 11.4, 1.25), q(2.7, 9.8, 1.25)], 0.4, marge=0.7); g.raya([q(2.6, 12.9, 1.25), q(3.9, 12.3, 1.25)], 0.3, marge=0.7)
    # espelmes damunt la pedra
    for i, (a, l, r) in enumerate(((112, 2.6, 0.72), (92, 3.6, 0.85), (70, 1.7, 0.7))):
        t = np.radians(a); b = q(5.6 * np.cos(t), 11.2 + 5.2 * np.sin(t) - 0.2, 0.1); g.posa('cera%d' % i, U(con(b, b + A(0, l, 0), r * 1.1, r), *[con(b + A(r * np.sin(k), l * 0.9, r * np.cos(k)), b + A(r * 1.15 * np.sin(k), l * (0.2 + 0.2 * (k % 2)), r * 1.15 * np.cos(k)), 0.26, 0.34) for k in (-1, 0, 1)], ovoide(b, (1.5 * r + 0.3, 0.4, 1.2)), k=0.3), CERA, w=0.75, res=0.1); flama3(g, 'fl%d' % i, b + A(0, l + 0.5, 0), 2.5); g.glow(b + A(0, l + 1.5, 0), 4.2, '#ff9a3a', 0.42)
    g.fanal(q(0.4, 21.0, 1.6), '#ffa348', 0.85, 6.5)
    # la mà que aguanta la pedra i la que aguanta l'estendard
    for i in range(4): y = 8.6 - 1.15 * i; dit(g, 'dl%d' % i, [q(-6.6, y, -1.2), q(-6.4, y, 0.6), q(-5.2, y - 0.05, 1.65), q(-3.9, y - 0.1, 1.5)], 0.66, 0.5, FE2, w=0.75, brill=0.3)
    g.posa('avl', tub([(5.0, 16.6, 0.4), (7.4, 11.6, 2.4), (5.4, 9.2, 6.2)], [2.0, 1.8, 1.6], k=0.5), FE, w=0.95, brill=0.25)
    m = p0 + d * 12.6 + A(0, 0, 0.0); co = A(-9.4, 13.2, -2.6); g.posa('br', con((-7.2, 16.8, 0.2), co, 1.9, 1.7), FE, w=0.95, brill=0.25); c1 = puny(g, 'ma1', m, d, m - co, FE2, 0.55, 1.2, ma=1, w=0.8); g.posa('av', con(co, c1, 1.7, 1.45), FE, w=0.95, brill=0.25, pell=ox(FE))
    return g

NOMS = {'guardia': 0}
if __name__ == '__main__': fes().fes('guardia')
