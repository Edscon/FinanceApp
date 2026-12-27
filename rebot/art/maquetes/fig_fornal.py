# La Fornal: el ferrer va marxar i el foc no es va apagar mai. Ara surt a buscar llenya ella sola.
import sys
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    # 0, encès; 1, roent; 2, apagat: tal com arriba, amb la caldera freda i la reixeta fosca
    fred = v == 2; v = 0 if fred else v
    g = Figura(gir=-24, cap=8); FE, FE2, MAO, OR, CEN = ('#5a5556', '#434046', '#7d5a4a', '#a07a45', '#8d8681') if v == 0 else ('#6b4a42', '#4a3436', '#7d5a4a', '#c08a45', '#ff7a2a')
    ROENT = lambda y0, y1, s=1.0: lambda V, N: hexa(FE) + (hexa('#e8501c') - hexa(FE)) * (s * st(y1, y0, V[:, 1] + 1.6 * soroll3(V / 2.4, 5)))[:, None]
    O = A(0, 0, 0)
    # cos: estufa de ferro colat amb la boca oberta
    ext = [(0, 5.0), (6.2, 5.0), (7.6, 6.2), (8.5, 9.2), (8.8, 13.0), (8.3, 17.2), (6.8, 20.2), (4.6, 21.8), (0, 22.4)]; cos = torn(ext, O); boca = [(-4.1, 0), (4.1, 0), (4.1, 4.6), (3.3, 7.2), (1.8, 8.6), (0, 9.1), (-1.8, 8.6), (-3.3, 7.2), (-4.1, 4.6)]; F = rot((0, 1, 0), 2); w = A(0, 7.4, 6.5)
    buit = comu(torn([(0, 5.8), (6.4, 5.8), (7.6, 9.2), (7.9, 13), (7.4, 17), (5.6, 19.6), (0, 20.6)], O), pla((0, 0, -3.5), (0, 0, -1))); obre = placa(boca, 5, w, F); g.posa('cos', rugos(treu(cos, buit, obre), 0.1, 2.2, 7), FE, w=1.15, brill=0.2, res=0.17, rev='#c2491d', pell=taques('#5a5556', '#7a4f3e', 2.6, 0.36, 9, 0.06) if v == 0 else lambda V, N: (lambda d: hexa(FE) + (hexa('#ff6a22') - hexa(FE)) * d[:, None])(np.clip(1.25 - np.hypot(V[:, 0] - 0.2, (V[:, 1] - 11.2) * 0.86) / 7.6 + 0.22 * soroll3(V / 1.7, 4), 0, 0.86) * (V[:, 2] > 0)))
    g.posa('dins', comu(torn([(0, 5.9), (6.3, 5.9), (7.5, 9.2), (7.8, 13), (7.3, 17), (5.5, 19.5), (0, 20.5)], O), pla((0, 0, 1.0), (0, 0, 1))), '#e0601f', w=0, emet=1, res=0.22, pell=(lambda V, N: hexa('#1c1518') + (hexa('#4a2320') - hexa('#1c1518')) * np.clip((10.5 - V[:, 1]) / 4.0, 0, 1)[:, None]) if fred else lambda V, N: (lambda t: np.array([0.98, 0.62, 0.20]) * (1 - t) + np.array([0.62, 0.15, 0.08]) * t)(np.clip((V[:, 1] - 8.5) / 8.0, 0, 1)[:, None]))
    m2 = np.array([(x * 1.2, y * 1.09 - 0.55) for x, y in boca]); marc = treu(placa(m2, 3.0, w, F), placa(boca, 6, w, F)); g.posa('marc', comu(marc, cos.infla(0.75)), FE2, w=0.95, brill=0.3, res=0.15)
    R = np.random.default_rng(3)
    for i in range(15): x = R.uniform(-3.7, 3.7); z = 3.2 + R.uniform(0, 3.2); p = A(x, 7.5 + R.uniform(0, 1.1) + 0.5 * (1 - abs(x) / 4), z); hot = R.random() < 0.5 and not fred; g.posa('brasa%d' % i, cares(ovoide(p, (1.15, 0.85, 1.0), euler(*R.uniform(-60, 60, 3))), 0.4, 0.2, i + 1), '#ffb03a' if hot else '#3a2a2c', w=0.5, res=0.14, emet=0.9 if hot else 0)
    for i, (x, h, z, inc) in enumerate(() if fred else ((-1.7, 6.0, 4.4, 0.2), (1.5, 6.8, 4.0, -0.25), (0.0, 4.6, 5.4, 0.1))): flama3(g, 'fl%d' % i, (x, 8.2, z), h, k=1.0, inc=inc)
    # porta oberta, penjada de les frontisses
    Tp = rot((0, 1, 0), 118); wp = w + A(4.7, 0, 1.6); po = np.array([(x + 4.1, y) for x, y in boca]) * A(0.98, 0.98); g.posa('porta', placa(po, 0.45, wp, Tp, r=0.12), FE2, w=0.95, brill=0.25, res=0.14)
    for y in (1.6, 5.4): g.posa('front%d' % int(y), con(wp + A(-0.4, y - 0.6, -0.2), wp + A(-0.4, y + 0.6, -0.2), 0.5, 0.5), OR, w=0.65, res=0.12, brill=0.3); g.raya([wp + Tp @ A(0.4, y, 0.5), wp + Tp @ A(4.6, y + 0.1, 0.5)], 0.36, marge=0.6)
    for y, r in ((6.0, 7.75), (18.2, 8.05)): g.posa('cer%d' % int(y), torn([(r - 0.8, y - 0.55), (r + 0.1, y - 0.5), (r + 0.35, y), (r + 0.05, y + 0.5), (r - 0.8, y + 0.5)], O), FE2, w=0.7, brill=0.3, res=0.15)
    for k, a in enumerate(np.linspace(-160, 160, 17)): r = np.radians(a); reblo(g, 'rb%d' % k, (8.35 * np.sin(r), 18.2, 8.35 * np.cos(r)), (np.sin(r), 0, np.cos(r)), OR, 0.34)
    # cap: tapa amb reixeta i dos ulls de brasa
    c = A(0.3, 23.6, 1.6); T = rot((1, 0, 0), 10) @ rot((0, 0, 1), -6); q = lambda *v: c + T @ A(*v)
    cap = torn([(0, -2.0), (4.1, -2.0), (4.4, -1.2), (4.2, 1.8), (3.2, 3.6), (1.4, 4.5), (0, 4.7)], c, T); vis = placa([(-3.3, 0.35), (-0.5, -0.1), (0.5, -0.1), (3.3, 0.35), (3.0, 1.35), (0.6, 0.75), (-0.6, 0.75), (-3.0, 1.35)], 3, q(0, 0.2, 4), T, r=0.03); g.posa('cap', rugos(treu(cap, vis, closca(torn([(0, -1.6), (3.6, -1.6), (3.6, 3), (0, 3.8)], c, T), 9)), 0.07, 1.5, 3), FE, w=1.1, brill=0.25, res=0.13); g.posa('capf', torn([(0, -1.5), (3.6, -1.5), (3.5, 2.6), (0, 3.4)], c, T), '#160f12', w=0, pla=1)
    for s in (-1, 1): g.posa('ull%d' % s, placa([(-0.95, 0.35), (0.7, -0.15), (0.95, 0.1), (0.35, 0.42), (-0.7, 0.66)] if s < 0 else [(0.95, 0.35), (0.7, 0.66), (-0.35, 0.42), (-0.95, 0.1), (-0.7, -0.15)], 0.15, q(1.6 * s, 0.42, 3.55), T @ rot((0, 1, 0), 18 * s), r=0.03), '#6a3a2c' if fred else '#ffb545', w=0, emet=1, res=0.07)
    for i in range(4): x = -1.35 + 0.9 * i; g.posa('reix%d' % i, caixa(q(x, -1.05, 4.28 - 0.12 * x * x), (0.2, 0.55, 0.2), 0.08, T), '#4a2a26' if fred else '#ff8a2a', w=0.35, emet=1, res=0.07)
    # tub de xemeneia
    x0 = A(-4.2, 19.2, -2.6); g.posa('xem', torn([(1.35, 0), (1.75, 0), (1.75, 9.4), (1.35, 9.4)], x0, rot((0, 0, 1), 9)), FE2, w=1.0, res=0.14, rev='#141116', brill=0.2)
    for y in (1.2, 5.6): g.posa('xc%d' % y, torn([(1.6, y - 0.45), (2.1, y - 0.4), (2.1, y + 0.4), (1.6, y + 0.45)], x0, rot((0, 0, 1), 9)), FE, w=0.65, res=0.13)
    xt = x0 + rot((0, 0, 1), 9) @ A(0, 10.4, 0); g.posa('barret', U(torn([(0, 1.5), (2.6, 0.2), (2.55, -0.05), (0, 0.9)], xt, rot((0, 0, 1), 9)), *[con(xt + A(1.4 * s, 0.4, 0), xt + A(1.4 * s, -1.4, 0), 0.2, 0.2) for s in (-1, 1)]), FE2, w=0.9, res=0.12)
    if v:
        # roent: foc per la xemeneia, el cap encès i esquerdes de brasa
        for i, (x, z, l, inc) in enumerate(((-0.9, 0.0, 6.0, -0.3), (0.9, 0.2, 7.4, 0.2), (0.0, 0.6, 5.0, 0.0))): flama3(g, 'fx%d' % i, xt + A(x, 0.9, z), l, k=0.95, inc=inc)
        g.glow(xt + A(0, 4.0, 1), 8.0, '#ff6a1c', 0.45); g.fanal(xt + A(0, 3.0, 2), '#ff7a24', 0.8, 6.0)
    # potes d'estufa
    for s, z, a in ((-1, 2.6, -32), (1, 3.4, 30), (-1, -3.6, -140), (1, -3.6, 140)):
        d = rot((0, 1, 0), a) @ A(0, 0, 1); p = [A(4.4 * s, 6.4, z), A(4.6 * s, 6.2, z) + d * 1.6, A(4.4 * s, 3.2, z) + d * 2.2, A(4.4 * s, 1.0, z) + d * 1.9, A(4.4 * s, 0.75, z) + d * 3.4]; g.posa('pota%d%d' % (s, z), tubm(corba(p, pas=8), np.interp(np.linspace(0, 1, 33), [0, 0.3, 0.8, 1], [1.7, 1.55, 1.1, 0.8]), 12), FE2, w=0.95, brill=0.25)
    # braç de l'enclusa
    e = A(-13.2, 7.2, 4.2); Te = rot((0, 1, 0), 28) @ rot((0, 0, 1), 8); q2 = lambda *v: e + Te @ A(*v)
    enc = U(caixa(q2(0, 1.6, 0), (3.6, 1.35, 1.9), 0.25, Te), con(q2(-3.2, 1.9, 0), q2(-6.4, 2.3, 0), 1.25, 0.25), caixa(q2(0.2, -0.6, 0), (1.7, 1.3, 1.35), 0.4, Te), caixa(q2(0.2, -2.5, 0), (3.0, 0.95, 2.1), 0.3, Te), k=0.7); g.posa('enclusa', rugos(enc, 0.08, 1.6, 4), FE2, w=1.1, brill=0.3, res=0.15)
    co = A(-12.4, 14.6, 0.4); g.posa('br1', tub([(-7.8, 17.8, 0), co], [2.0, 1.8]), FE, w=0.95, brill=0.2); g.posa('co1', ovoide(co, (2.35, 2.35, 2.35)), FE2, w=0.85, brill=0.3); g.posa('av1', con(co, q2(0, 2.6, 0), 1.75, 1.5), FE, w=0.95, brill=0.2); g.posa('es1', ovoide((-8.4, 18.4, 0), (3.1, 2.8, 3.2)), FE2, w=0.95, brill=0.3)
    # braç del martell
    h = A(11.6, 12.0, 5.2); d = A(0.30, 1, 0.12); d /= np.linalg.norm(d); Bh = base(d, (0.4, 0, 1)); g.posa('manec', con(h - d * 4.6, h + d * 7.0, 0.5, 0.5), MAO, w=0.8, res=0.13); mt = h + d * 7.6; g.posa('martell', rugos(U(caixa(mt, (3.5, 1.7, 1.75), 0.25, Bh), caixa(mt + Bh @ A(3.2, 0, 0), (0.7, 2.05, 2.1), 0.2, Bh)), 0.08, 1.5, 8), CEN, w=1.1, brill=0.3, res=0.15, **({} if v == 0 else dict(emet=0.72, pell=taques('#ff6a1e', '#ffc04a', 1.7, 0.18, 6, 0.16))))
    co = A(12.0, 14.0, -0.8); g.posa('br2', tub([(7.8, 17.8, 0), co], [2.0, 1.8]), FE, w=0.95, brill=0.2); c2 = puny(g, 'ma2', h, d, h - co + A(0, 1.2, 0), FE2, 0.52, 1.3, ma=-1, w=0.8); g.posa('co2', ovoide(co, (2.35, 2.35, 2.35)), FE2, w=0.85, brill=0.3); g.posa('av2', con(co, c2, 1.75, 1.4), FE, w=0.95, brill=0.2); g.posa('es2', ovoide((8.4, 18.4, 0), (3.1, 2.8, 3.2)), FE2, w=0.95, brill=0.3)
    if fred: return g
    g.fanal((0, 10.5, 8.0), '#ff7a24', 1.25, 7.0); g.glow((0, 11.0, 6), 11, '#ff6a1c', 0.5); g.glow((0, 9.0, 6), 5, '#ffc060', 0.4); g.glow(q(0, 0.4, 3.6), 4.6, '#ff7a24', 0.38)
    return g

NOMS = {'forjador': 0, 'forjador2': 1, 'forjador_fred': 2}
if __name__ == '__main__': [fes(NOMS[k]).fes(k) for k in sys.argv[1:] or NOMS]
