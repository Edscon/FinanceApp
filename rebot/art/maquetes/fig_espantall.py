# L'Espantall: cap de nap buidat amb un caliu a dins. Va arrencar l'estaca del camp i se'n va anar; com que només té una cama, la forca li fa de crossa. Els corbs no li tenen gens de por.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    """v: 0, dret; 1, li ha saltat el cap; 2, encès; 3, encès i sense cap; 4, un ninot com ell però apagat, sense corb: a dins no hi ha ningú."""
    buit = v == 4; v = 0 if buit else v; cau, foc = v & 1, v >> 1; g = Figura(gir=-24, cap=7); NAP, NAP2, ROBA, PALLA, FUS, CUIR, FE = '#cbb8a1', '#84465c', '#525c68', '#bd964e', '#6e513c', '#8a6647', '#6f6663'; R = np.random.default_rng(8)
    if foc: ROBA, PALLA, FUS = '#40424c', '#a8702e', '#4a372c'
    CA = ('#ff8a2a', '#ffc65a', '#fff2c0'); fl = lambda nom, p, h_, w_=0.8, inc=0.12: flama3(g, nom, np.asarray(p, float), h_, CA, w_, inc)
    def cremat(col, y0, y1):   # la vora de baix, socarrimada i amb brases
        def f(V, N): n = soroll3(V * 0.7, 21) * 1.6; t = st(y1, y0, V[:, 1] + n)[:, None]; b = (st(0.35, 0.1, np.abs(V[:, 1] + n - y0 - 0.5)) * st(-0.1, 0.25, soroll3(V * 0.9, 5)))[:, None]; C = hexa(col) + (hexa('#17120f') - hexa(col)) * t; return C + (np.array([1.0, 0.46, 0.12]) - C) * b
        return f
    def palla(nom, p, d, n, l, ob=0.45, r=0.17):
        d = np.asarray(d, float); d /= np.linalg.norm(d)
        for i in range(n):
            v = d + R.normal(size=3) * ob; v /= np.linalg.norm(v); a = np.asarray(p, float) + R.normal(size=3) * 0.35; L = l * R.uniform(0.6, 1.1); g.posa('%s%d' % (nom, i), tubm(corba([a, a + v * L * 0.5, a + v * L + A(0, -0.12 * L, 0)], pas=5), np.linspace(r, r * 0.45, 11), 6), PALLA if i % 3 else '#9a7436', w=0.42)
    # estaca, amb la terra del camp encara enganxada
    peu, coll = A(3.0, 0.4, 0.4), A(-0.9, 19.2, 0.2); ei = coll - peu; ei /= np.linalg.norm(ei); g.posa('estaca', cares(con(peu, coll, 0.85, 0.75), 0.6, 0.12, 3), FUS, w=0.9, res=0.14); g.posa('terra', cares(rugos(ovoide(peu + A(0, 0.6, 0), (2.3, 1.25, 2.0)), 0.25, 0.8, 4), 0.7, 0.16, 5), '#4a3730', w=0.9, res=0.14)
    for i, (dx, dz) in enumerate(((-2.0, 1.2), (1.9, 0.9), (0.6, 2.2))): g.posa('arrel%d' % i, tubm(corba([peu + A(dx * 0.7, 0.8, dz * 0.7), peu + A(dx * 1.2, 0.5, dz * 1.1), peu + A(dx * 1.6, 0.05, dz * 1.3)], pas=6), np.linspace(0.26, 0.08, 13), 6), '#5d4637', w=0.45)
    # travesser d'espatlles
    b0, b1 = A(-6.2, 15.9, 1.0), A(12.0, 18.6, -0.6); g.posa('braç', cares(con(b0, b1, 0.55, 0.48), 0.5, 0.1, 6), FUS, w=0.8, res=0.12)
    # camisa penjada: el cos és aire i palla
    cos = U(con((-0.2, 9.4, 0.2), (-0.7, 15.6, 0.2), 2.7, 3.1), ovoide((-0.7, 16.6, 0.1), (4.3, 1.9, 2.5)), con((1.6, 7, 0.2), (0.6, 10, 0.2), 1.0, 1.6), k=1.4)
    G = vestit(cos, 18.2, 5.6, (3.3, 1.9), (6.2, 4.9), (-0.8, 0.1), (0.4, 0.2), 0.75, 8, vent=(5, 0, 0), s=11, corba_=0.8, nv=24); g.posa('camisa', graella(esparraca(fina(G, 4, True), 0.26, 10, 4, True), True), ROBA, rev='#1d1d25', w=1.05, plec=0.36, **(dict(pell=cremat(ROBA, 8.0, 11.5)) if foc else {}))
    corda(g, 'cint', np.array([A(-0.15 + 3.75 * np.sin(t), 10.5 + 0.3 * np.sin(t + 1), 0.2 + 3.5 * np.cos(t)) for t in np.linspace(-np.pi, np.pi, 60)]), 0.4, '#a58a63', w=0.5); p = A(1.6, 10.4, 3.5); corda(g, 'cap', corba([p, p + A(0.3, -1.6, 0.7), p + A(0.2, -3.4, 0.7)], pas=8), 0.36, '#a58a63', w=0.45)
    palla('ps', (0.6, 7.0, 2.4), (0.1, -1, 0.35), 9, 3.2); palla('pn', (-0.6, 19.0, 1.4), (0.2, 0.05, 1), 8, 2.6, 0.7); palla('pn2', (-2.6, 18.8, 0.8), (-1, 0.1, 0.5), 5, 2.4, 0.5)
    # màniga estesa, la tela penja
    s0, s1 = A(2.2, 17.2, 0.1), A(9.4, 18.2, -0.4); g.posa('man2', tub([s0, (6.0, 17.5, -0.1), s1], [2.0, 1.7, 1.75], k=0.6), ROBA, w=0.95)
    u, v = np.linspace(0, 1, 14), np.linspace(0, 1, 14); G = np.array([[s0 + (s1 - s0) * (0.1 + 0.9 * a) + A(0, -1.0 - 5.2 * b, 0.9 + 0.35 * np.sin(a * 9) * b) for b in v] for a in u]); fx = np.zeros((14, 14), bool); fx[:, 0] = True; G = roba(G, fx, U(tub([s0, s1], [1.5, 1.5]), cos), vent=(5, 0, 1), passos=150, dobla=0.02); g.posa('penja', graella(esparraca(fina(G, 4), 0.42, 4, 9)), ROBA, rev='#1d1d25', w=0.9, plec=0.36, **(dict(pell=cremat(ROBA, 13.6, 16.0)) if foc else {})); palla('pm', s1 + A(0.4, 0, 0.2), (1, -0.25, 0.3), 10, 3.4, 0.4)
    # pedaç cosit
    pp, nn = toca(cos.infla(0.7), (-1.6, 14.0, 0), (0, 0, -1)); B = base((0.15, 1, 0), nn); g.posa('pedac', placa([(-1.2, -1.2), (1.3, -1.0), (1.1, 1.3), (-1.3, 1.1)], 0.22, pp + nn * 0.35, B, r=0.05), '#8a4a3c', w=0.6, res=0.12)
    for x, y, a in ((-1.2, -0.3, 0), (-1.2, 0.6, 0), (1.2, -0.3, 0), (1.2, 0.6, 0), (-0.4, 1.2, 1), (0.5, 1.2, 1), (-0.4, -1.1, 1), (0.5, -1.05, 1)): o = pp + nn * 0.62; v_ = A(0.35, 0, 0) if not a else A(0, 0.35, 0); g.raya([o + B @ (A(x, y, 0) - v_), o + B @ (A(x, y, 0) + v_)], 0.24, marge=1.2)
    # --- cap de nap, tallat i buidat
    c, T = (A(-0.9, 24.8, 1.2), rot((0, 0, 1), 9) @ rot((0, 1, 0), 6) @ rot((1, 0, 0), 5)) if not cau else (A(8.2, 5.1, 9.6), rot((0, 0, 1), -54) @ rot((0, 1, 0), -4) @ rot((1, 0, 0), 4)); q = lambda *v: c + T @ A(*v); Ti = T.T
    perf = corba([(0.35, -5.0), (1.5, -4.5), (3.6, -3.5), (5.2, -1.6), (5.75, 0.6), (5.2, 2.7), (3.6, 4.1), (1.6, 4.5)], pas=6); perf = np.vstack([[0, -5.05], perf, [0, 4.4]]); ple = torn(perf, c, T, ang=lambda a, r, y: 1 + 0.02 * np.sin(a * 3 + 1) + 0.012 * np.sin(a * 8))
    ull = np.array([(-0.3, -0.75), (1.0, -0.5), (1.75, 0.35), (1.95, 1.55), (0.7, 0.95), (-0.55, 0.05)]); boca = [(-4.2, 0.75), (-3.3, -0.1), (-2.95, 0.35), (-2.35, -0.75), (-1.75, -0.2), (-1.15, -1.25), (-0.35, -0.55), (0.35, -1.35), (1.0, -0.6), (1.75, -1.1), (2.3, -0.2), (2.95, -0.45), (3.3, 0.3), (4.2, 0.95), (3.0, 0.75), (2.5, 0.3), (1.9, 0.6), (1.2, -0.05), (0.6, 0.35), (0.0, -0.25), (-0.7, 0.3), (-1.4, -0.05), (-2.0, 0.55), (-2.7, 0.5), (-3.3, 0.8)]
    if cau: ull = np.array([(1.25 * np.sin(a) + 0.6, 1.2 * np.cos(a) + 0.2) for a in np.linspace(0, 2 * np.pi, 15)[:-1]][::-1]); boca = [(1.9 * np.sin(a) * (1 + 0.18 * np.cos(a * 4)), 1.15 * np.cos(a) * (1 + 0.2 * np.sin(a * 5)) - 0.4) for a in np.linspace(0, 2 * np.pi, 21)[:-1]][::-1]   # la cara que fa quan cau
    F = lambda x: T @ rot((0, 1, 0), x); fora = treu(ple, ple.infla(-0.95), placa(ull * 1.12, 6, c + F(17) @ A(0.55, 0.55, 5), F(17), r=0.02), placa(ull * A(-1.12, 1.12), 6, c + F(-17) @ A(-0.55, 0.55, 5), F(-17), r=0.02), placa(np.array(boca) * A(0.92, 1.25), 5, q(0, -1.9, 5), T, r=0.02))
    def pell(V, N):
        L = (V - c) @ T; d = ple(V.astype(f4)); n = soroll3(V * 0.8, 3) * 0.5 + soroll3(V * A(2.2, 0.5, 2.2), 5) * 0.35; t = st(-0.2, 0.2, (L[:, 1] - 1.0) * 0.42 + n * 0.8)[:, None]; C = hexa(NAP) * (1 - t) + hexa(NAP2) * t; k = st(-0.10, -0.2, d)[:, None]; return C * (1 - k) + (hexa('#2a1a1e') if buit else np.array([0.98, 0.68, 0.30])) * k
    g.posa('nap', fora, NAP, w=1.15, res=0.12, rev='#1d1218' if buit else '#d96a1c', pell=pell, brill=0.12); g.posa('foc', ple.infla(-1.0), '#120b10' if buit else '#ffb03c', w=0, emet=0.6 if buit else 1, res=0.2, pell=(lambda V, N: np.tile(hexa('#120b10'), (len(V), 1))) if buit else lambda V, N: (lambda t: np.array([1.0, 0.80, 0.36]) * (1 - t) + np.array([0.93, 0.36, 0.10]) * t)(st(0.8, 4.6, np.linalg.norm((V - q(0, -0.9, 3.6)) * A(1, 1.2, 1), axis=1))[:, None]))
    g.posa('cua', tubm(corba([q(0, -4.5, 0.6), q(0.1, -5.7, 1.7), q(0.7, -7.2, 2.1), q(0.3, -8.6, 2.9), q(0.9, -9.8, 3.2)], pas=9), np.interp(np.linspace(0, 1, 37), [0, 0.25, 0.7, 1], [1.35, 0.75, 0.32, 0.06]), 10), NAP, w=0.8)
    for y, a0, a1 in ((3.2, 40, 75), (2.4, -80, -52), (-3.0, 38, 62), (-3.4, -60, -34)): r_ = float(np.interp(y, perf[:, 1], perf[:, 0])) * 1.02; g.raya([q(r_ * np.sin(np.radians(a)), y, r_ * np.cos(np.radians(a))) for a in np.linspace(a0, a1, 8)], 0.26, marge=0.6)
    # fulles seques: el pentinat
    for i, (a, l, h, w_, col) in enumerate(() if foc else ((-150, 4.0, 6.4, 1.9, '#59603a'), (150, 4.6, 6.0, 1.9, '#59603a'), (-95, 6.6, 5.6, 1.9, '#6f7440'), (88, 6.8, 5.0, 1.9, '#7d7a3e'), (-38, 4.2, 6.6, 1.7, '#7d7a3e'), (36, 3.8, 5.6, 1.6, '#6f7440'))):
        r = np.radians(a); d = A(np.sin(r), 0, np.cos(r)); sd = A(np.cos(r), 0, -np.sin(r)); fulla(g, 'fulla%d' % i, [q(*(d * 0.7 + A(0, 3.8, 0))), q(*(d * l * 0.28 + A(0, 3.9 + h * 0.62, 0))), q(*(d * l * 0.66 + A(0, 3.9 + h * 0.92, 0))), q(*(d * l + A(0, 3.9 + h * 0.62, 0)))], w_, col, T @ sd, rev='#4b5133', plec=0.3, ona=0.08, omb=0.75)
    if foc:   # el pentinat ja crema
        for i, (x, y, z, h_, w_) in enumerate(((0, 4.0, 0.2, 9.5, 1.15), (-2.6, 3.2, 0.6, 6.4, 0.95), (2.7, 3.0, 0.8, 5.8, 0.95), (0.6, 3.6, 2.2, 5.0, 0.8))): fl('fcap%d' % i, q(x, y, z), h_, w_, 0.10 + 0.08 * x)
        fl('fman', A(10.4, 18.0, 0.2), 4.4, 0.7); fl('fcoll', A(-3.6, 18.6, 0.8), 4.0, 0.7); fl('fcint', A(3.2, 9.0, 3.2), 3.6, 0.6)
    if cau: palla('pcoll', (-0.8, 19.4, 0.4), (0.1, 1, 0.3), 16, 3.0, 0.55); palla('pcap', q(0, -4.2, 0.6), T @ A(0, -1, 0.2), 7, 2.2, 0.5)
    if cau and foc: fl('fcoll2', A(-0.8, 19.6, 0.6), 7.0, 1.0)
    # --- la forca li fa de crossa
    f0, f1 = A(-12.4, 0.2, 4.6), A(-9.6, 26.0, 3.2); d = f1 - f0; d /= np.linalg.norm(d); g.posa('manec', cares(con(f0, f1, 0.52, 0.46), 0.5, 0.08, 2), '#7a5a40', w=0.85, res=0.12); Bf = base(d, (0.35, 0, 1)); w3 = lambda x, y, z=0: f1 + Bf @ A(x, y, z)
    g.posa('virolla', con(w3(0, -1.4), w3(0, 0.6), 0.72, 0.62), FE, w=0.7, res=0.12, brill=0.25)
    for i, P in enumerate(([w3(0, 0.3), w3(0, 3.0), w3(0.0, 7.6, 0.8)], [w3(0, 0.8), w3(-1.6, 1.2), w3(-2.5, 2.6), w3(-2.5, 7.3, 0.8)], [w3(0, 0.8), w3(1.6, 1.2), w3(2.5, 2.6), w3(2.5, 7.0, 0.8)])): P = corba(P, pas=9); g.posa('pua%d' % i, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.7, 1], [0.46, 0.4, 0.06]), 9), FE, w=0.8, brill=0.3, grup='pues', pell=taques('#6f6663', '#8a5540', 1.4, 0.2, 5, 0.06) if not foc else (lambda V, N: (lambda t: hexa('#6f6663') * (1 - t) + (np.array([1.0, 0.40, 0.10]) * (1 - t) + np.array([1.0, 0.86, 0.46]) * t) * t)(st(1.0, 6.4, (V - f1) @ d)[:, None])), **(dict(emet=0.7) if foc else {}))
    if foc: g.glow(w3(0, 5.6, 0.6), 5.0, '#ff7a1c', 0.5); g.fanal(w3(0, 4.6, 2.4), '#ff7a24', 0.8, 5.0)
    m = f0 + d * 16.0; sh, co = A(-3.4, 16.9, 0.4), A(-7.0, 13.2, 1.4); c1 = puny(g, 'ma1', m, d, m - A(-7.4, 12.2, 0.6), CUIR, 0.5, 1.12, ma=1, w=0.8); g.posa('man1', tub([sh, co, c1 + (co - c1) * 0.4], [2.0, 1.75, 1.7], k=0.7), ROBA, w=0.95); palla('pc', c1 + (co - c1) * 0.2, (c1 - co), 8, 2.0, 0.7)
    if buit: return g
    # --- el corb, al braç com si fos una branca
    p = A(8.8, 19.0, -0.3) if not cau else A(-0.9, 20.2, 0.4); NE = '#2b2833'; Bc = rot((0, 1, 0), -52 if not cau else 34); k_ = lambda *v: p + Bc @ A(*v)
    g.posa('ccos', U(ovoide(k_(0, 3.0, 0.1), (1.75, 2.3, 1.9), Bc @ rot((1, 0, 0), 24)), ovoide(k_(0, 5.3, 1.1), (1.4, 1.35, 1.45), Bc), k=1.1), NE, w=0.9, res=0.12); g.posa('cbec', U(con(k_(0, 5.35, 2.0), k_(0, 4.85, 4.7), 0.66, 0.12), k=0.1), '#4a4346', w=0.75, res=0.08, brill=0.3); g.raya([k_(0.45, 5.15, 2.4), k_(0.2, 4.95, 3.8)], 0.22, marge=0.5)
    for s in (-1, 1): g.posa('cala%d' % s, placa([(-0.9, 1.7), (0.5, 2.0), (1.15, 0.8), (0.9, -1.0), (0.1, -3.2), (-0.4, -1.8), (-1.0, -2.4), (-1.1, -0.6)], 0.25, k_(1.55 * s, 3.2, -0.3), Bc @ rot((0, 1, 0), 90) @ rot((0, 0, 1), -20), r=0.08, suau=True), '#393544', w=0.7, res=0.1); g.posa('cull%d' % s, esfera(k_(1.02 * s, 5.65, 1.85), 0.34), '#ffd27a', w=0.35, emet=1, res=0.05); g.posa('cnin%d' % s, esfera(k_(1.12 * s, 5.65, 2.12), 0.15), '#141016', w=0, emet=1, res=0.04); g.posa('cpot%d' % s, con(k_(0.55 * s, 1.4, 0.3), k_(0.55 * s, 0.1, 0.5), 0.2, 0.2), '#6b5a48', w=0.4, res=0.08)
    g.posa('ccua', placa([(-0.8, 0), (0.8, 0), (1.1, -3.4), (0.3, -2.9), (0, -3.8), (-0.4, -2.9), (-1.1, -3.3)], 0.2, k_(0, 2.0, -1.5), Bc @ rot((1, 0, 0), 28), r=0.05), NE, w=0.75, res=0.1)
    g.fanal(q(0, -0.8, 6.6), '#ff8a2c', 0.75, 5.0); g.glow(q(0, 0.0, 5), 8.5, '#ff7a1c', 0.42 + 0.14 * foc); g.glow(q(0, -0.6, 5), 4.0, '#ffb45a', 0.3)
    return g

NOMS = {'espantall': 0, 'espantall_caigut': 1, 'espantall2': 2, 'espantall2_caigut': 3, 'espantall_fals': 4}
if __name__ == '__main__':
    import sys
    [fes(NOMS[k]).fes(k) for k in sys.argv[1:] or NOMS]
