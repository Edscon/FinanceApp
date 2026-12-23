# El Troll del Peatge: ningú no passava pel seu pont, així que es va aixecar i se'l va endur a sobre. La mà parada, com sempre: aquí es paga.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-22, cap=9); PELL, PELL2, PED, PED2, FUS, OS, OR = '#74806b', '#5d695c', '#7f7772', '#676062', '#5f4838', '#d9caa9', '#c79a3f'
    # --- cames curtes i peus de pam
    for s, z, a in ((-1, 0.6, -26), (1, 2.4, 22)):
        x = 4.9 * s; Q = rot((0, 1, 0), a); p = A(x, 0, z); dits = [ovoide(p + Q @ A(-1.75 + 1.2 * i, 0.8, 4.4 - 0.35 * abs(i - 1)), (0.85, 0.8, 1.0), Q) for i in range(4)]; g.posa('peu%d' % s, comu(U(ovoide(p + Q @ A(0, 1.2, 1.6), (2.6, 1.5, 3.3), Q), con(p + A(0, 1.6, 0), p + A(-0.3 * s, 5.2, -0.4), 2.2, 2.7), *dits, k=0.7), pla((0, 0.08, 0), (0, -1, 0)), 0.2), PELL2, w=1.0, res=0.16)
        for i in range(4): u = p + Q @ A(-1.75 + 1.2 * i, 1.15, 5.15 - 0.35 * abs(i - 1)); g.posa('ungla%d%d' % (s, i), ovoide(u, (0.5, 0.42, 0.4), Q), '#3d3a36', w=0.4, res=0.08)
    # --- tors ample, panxa i esquena corbada sota el pes
    tors = U(ovoide((0, 9.4, 0.6), (8.0, 6.8, 6.8)), ovoide((0, 14.2, -0.8), (9.6, 4.9, 6.2)), k=3.2); g.posa('tors', rugos(tors, 0.12, 2.6, 4), PELL, w=1.15, res=0.19, pell=lambda V, N: (lambda t: hexa(PELL) * (1 - t) + hexa('#a39c7e') * t)((st(5.6, 3.6, np.hypot((V[:, 0] - 0.2) * 0.95, V[:, 1] - 8.6) + soroll3(V * 0.7, 3) * 0.6) * (V[:, 2] > 2))[:, None]))
    g.raya([(-0.1, 7.6, 7.3), (0.25, 7.15, 7.3)], 0.4, marge=0.9)
    # faldó de pells i cinturó de corda amb la bossa
    G = vestit(tors, 6.4, 1.6, (7.8, 6.8), (8.9, 7.8), (0, 0.6), (0, 0.6), 0.5, 12, nu=64, nv=14, s=5, passos=130); g.posa('faldo', graella(esparraca(fina(G, 4, True), 0.45, 13, 6, True), True), '#664c3b', rev='#2a1f1c', w=0.95, plec=0.4)
    corda(g, 'cint', np.array([A(8.15 * np.sin(t), 6.5, 0.6 + 7.1 * np.cos(t)) for t in np.linspace(-np.pi, np.pi, 90)]), 0.55, '#9c835e', w=0.5); b = A(4.6, 5.1, 6.9); g.posa('bossa', U(ovoide(b, (1.75, 1.7, 1.5)), con(b + A(0, 1.4, 0), b + A(0, 2.2, 0), 0.7, 1.05), k=0.6), '#80563a', w=0.85, res=0.13); g.posa('llac', torn([(0, -0.22), (0.95, -0.22), (0.95, 0.22), (0, 0.22)], b + A(0, 1.5, 0)), OR, w=0.5, res=0.11)
    # --- el pont, li descansa a les espatlles
    z0, gz = -1.9, 2.7; th = np.linspace(0, np.pi, 25); arc = [(9.0 * np.cos(t), 15.4 + 9.6 * np.sin(t)) for t in th]
    poli = [(-9.0, 15.4), (-10.6, 14.5), (-12.3, 15.5), (-13.8, 14.8), (-14.4, 17.4), (-13.6, 19.6), (-15.0, 22.0), (-14.3, 24.4), (-15.2, 26.4), (-13.6, 27.4), (-9.6, 28.7), (-5, 29.6), (0, 30.0), (5, 29.6), (9.6, 28.7), (13.2, 27.5), (13.9, 25.0), (12.9, 22.7), (14.2, 20.2), (13.2, 17.6), (13.8, 15.2), (12.0, 15.7), (10.4, 14.6)] + arc
    pat = lambda V, N: (lambda n: (lambda C, k: C * (1 - k) + hexa('#707a42') * k)((lambda t: hexa(PED) * (1 - t) + hexa(PED2) * t)(st(-0.05, 0.05, n)[:, None]), (st(0.45, 0.75, N[:, 1] + 0.35 * soroll3(V * 0.9, 8)) * 0.9)[:, None]))(soroll3(V * A(0.42, 0.6, 0.42), 2) - 0.1)
    g.posa('pont', rugos(placa(poli, gz, (0, 0, z0), r=0.35), 0.2, 1.6, 7), PED, w=1.15, res=0.17, pell=pat); zf = z0 + gz + 0.05
    R = np.random.default_rng(5); g.raya([(11.4 * np.cos(t), 15.4 + 12.0 * np.sin(t), zf) for t in np.linspace(0.02, np.pi - 0.02, 60)], 0.34, marge=0.7)
    for t in np.linspace(0.1, np.pi - 0.1, 13): e = R.uniform(-0.03, 0.03); g.raya([(9.1 * np.cos(t + e), 15.4 + 9.7 * np.sin(t + e), zf), (11.4 * np.cos(t), 15.4 + 12.0 * np.sin(t), zf)], 0.34, marge=0.7)
    for y in (18.4, 21.2, 24.0, 26.7):
        for s in (-1, 1):
            x0 = max(0, 11.4 * np.sqrt(max(0, 1 - ((y - 15.4) / 12.0) ** 2))) + 0.1; x1 = 14.0 if y < 26 else 13.0; g.raya([(s * x, y + 0.12 * np.sin(x * 2), zf) for x in np.linspace(x0, x1, 10)], 0.3, marge=0.7)
            for k in range(3): x = x0 + 1.6 + 3.0 * k + (0.9 if int(y) % 2 else 0); (x < x1 - 0.8) and g.raya([(s * x, y + 0.1, zf), (s * (x + 0.1), y + 2.55, zf)], 0.28, marge=0.7)
    # ampit: pedres soltes, en falta alguna
    for i, x in enumerate(np.arange(-13.2, 13.3, 2.95)):
        if i in (2, 7): continue
        y = 30.0 - 0.0145 * x * x; h = R.uniform(1.0, 1.45); g.posa('amp%d' % i, rugos(caixa((x, y + h * 0.75, z0 + gz - 0.7), (1.32, h, 0.85), 0.28, euler(0, R.uniform(-6, 6), -x * 1.7 + R.uniform(-4, 4))), 0.12, 1.0, i + 2), PED, w=0.9, res=0.14, pell=pat)
    for i, (x, y, l) in enumerate(((-8.0, 27.6, 3.4), (-6.8, 28.2, 2.2), (7.6, 28.0, 2.8), (12.4, 26.0, 3.2), (-13.6, 24.2, 2.6))): g.posa('heura%d' % i, tubm(corba([(x, y + 1.4, zf - 0.2), (x + 0.2, y - 0.2, zf + 0.5), (x - 0.2, y - l * 0.6, zf + 0.3), (x + 0.15, y - l, zf + 0.35)], pas=6), np.interp(np.linspace(0, 1, 19), [0, 0.5, 1], [0.5, 0.42, 0.08]), 7), '#667038', w=0.5)
    # fanal del pont
    l0 = A(-12.6, 24.6, zf); g.posa('braf', tubm(corba([l0, l0 + A(-0.2, 0.7, 1.6), l0 + A(-0.3, 0.6, 3.2), l0 + A(-0.3, -0.2, 3.7)], pas=7), 0.3), '#3f3b3f', w=0.6); f = l0 + A(-0.3, -3.6, 3.7); cadena(g, 'cad', [l0 + A(-0.3, -0.2, 3.7), f + A(0, 2.3, 0)], '#4a4548', 0.75, w=0.4)
    g.posa('fsos', torn([(0, 2.3), (0.4, 2.2), (1.6, 1.25), (1.65, 1.0), (0, 1.0)], f), '#4a4548', w=0.75, res=0.12); g.posa('fbas', torn([(0, -1.7), (1.4, -1.7), (1.5, -1.3), (0, -1.3)], f), '#4a4548', w=0.7, res=0.12); g.posa('fvid', torn([(0, -1.3), (1.15, -1.3), (1.2, 1.0), (0, 1.0)], f), '#ffc764', w=0, emet=1, res=0.14)
    for k in range(4): a = np.radians(45 + 90 * k); g.posa('fb%d' % k, con(f + A(1.25 * np.sin(a), -1.4, 1.25 * np.cos(a)), f + A(1.3 * np.sin(a), 1.1, 1.3 * np.cos(a)), 0.14, 0.14), '#4a4548', w=0.4, res=0.08)
    # --- cap: celles grosses, nas, i la mandíbula per endavant
    c = A(0.4, 16.4, 6.8); T = rot((0, 0, 1), -4) @ rot((1, 0, 0), 6); q = lambda *v: c + T @ A(*v)
    crani = U(ovoide(c, (4.7, 4.1, 4.3), T), ovoide(q(-2.0, 1.45, 2.7), (2.5, 1.0, 1.7), T @ rot((0, 0, 1), -10)), ovoide(q(2.0, 1.45, 2.7), (2.5, 1.0, 1.7), T @ rot((0, 0, 1), 10)), k=0.9); nas = U(ovoide(q(0, -1.25, 5.0), (1.5, 1.25, 1.75), T), con(q(0, 0.7, 3.6), q(0, -0.7, 4.7), 0.6, 0.95), ovoide(q(-1.2, -1.5, 4.3), (0.85, 0.72, 0.95), T), ovoide(q(1.2, -1.5, 4.3), (0.85, 0.72, 0.95), T), k=0.7)
    g.posa('cap', rugos(crani, 0.08, 1.6, 6), PELL, w=1.05, res=0.14); g.posa('nas', nas, '#86796a', w=0.9, res=0.13); barra = U(ovoide(q(0, -3.1, 2.3), (5.3, 2.1, 3.7), T), ovoide(q(0, -4.0, 3.6), (3.0, 1.4, 2.4), T), k=1.2); g.posa('barra', treu(barra, ovoide(q(0, -1.35, 2.0), (4.6, 1.0, 4.4), T)), PELL, w=1.05, res=0.14); g.posa('gola', ovoide(q(0, -1.9, 2.0), (4.3, 0.95, 3.5), T), '#231a1c', w=0, pla=1, res=0.16)
    for s, l in ((-1, 2.5), (1, 1.9)): g.posa('ullal%d' % s, tubm(corba([q(3.0 * s, -2.7, 4.4), q(3.35 * s, -1.4, 4.9), q(3.1 * s, -2.6 + l * 1.25, 5.0)], pas=8), np.interp(np.linspace(0, 1, 17), [0, 0.5, 1], [0.78, 0.62, 0.08]), 10), OS, w=0.75, brill=0.2)
    for i, x in enumerate((-1.6, -0.5, 0.7, 1.7)): g.posa('dent%d' % i, caixa(q(x, -2.15, 5.2 - 0.1 * x * x), (0.42, 0.5, 0.3), 0.15, T), OS, w=0.5, res=0.08)
    for s in (-1, 1):
        u, n = toca(crani, q(2.05 * s, 0.45, 0), T @ A(0, 0, -1)); B = base(T @ A(0, 1, 0), n + T @ A(0, 0, 0.6)); u = u + n * 0.02; g.posa('ull%d' % s, ovoide(u, (0.95, 0.62, 0.35), B), '#f3dc9a', w=0.5, emet=1, res=0.07); g.posa('nin%d' % s, ovoide(u + B @ A(0.28, -0.08, 0.3), (0.26, 0.34, 0.14), B), '#1a1214', w=0, emet=1, res=0.05)
        g.posa('parp%d' % s, comu(ovoide(u - B @ A(0, 0, 0.1), (1.25, 0.95, 0.66), B), pla(u + B @ A(0, 0.1, 0), B @ rot((0, 0, 1), 6 * s) @ A(0, -1, 0))), PELL2, w=0.7, res=0.08)
        Bo = T @ euler(8, -30 * s, -18 * s); o = q(4.3 * s, 0.6, 0.2); fo = np.array([(0, -1.1), (2.0, -1.5), (4.2, -0.9), (6.4, 0.7), (4.0, 1.3), (1.6, 1.5), (0, 1.2)]) * A(s, 1); g.posa('ore%d' % s, treu(placa(fo, 0.65, o, Bo, r=0.25, suau=True), placa(fo * A(0.62, 0.5) + A(0.9 * s, 0), 0.5, o + Bo @ A(0, 0, 0.75), Bo, r=0.1, suau=True)), PELL, w=0.95, res=0.13)
    g.posa('arrec', anella(q(-9.2, -1.6, 1.6), 0.85, 0.2, (0.5, 0.1, 1)), OR, w=0.5, brill=0.4)
    for i, (x, l) in enumerate(((-1.6, 2.0), (-0.5, 2.7), (0.7, 2.3), (1.7, 1.6))): g.posa('cabell%d' % i, tubm(corba([q(x * 0.7, 3.7, 0.4), q(x, 4.6, 0.7), q(x * 1.7, 4.4 + l * 0.5, 1.6)], pas=6), np.interp(np.linspace(0, 1, 13), [0, 1], [0.5, 0.08]), 8), '#454136', w=0.6)
    # --- la barrera del peatge, ara garrot
    d = A(0.10, 1, -0.10); d /= np.linalg.norm(d); m = A(-11.4, 10.0, 6.4); g.posa('barrera', cares(con(m - d * 9.7, m + d * 3.4, 1.35, 1.0), 0.9, 0.07, 3), '#b8a68c', w=1.0, res=0.14, pell=lambda V, N: (lambda t: hexa('#c3b196') * (1 - t) + hexa('#94382f') * t)((st(-0.08, 0.08, np.sin(((V - m) @ d) * 1.5 + ((V - m) @ A(1, 0, 0)) * 0.7 + 0.6) + soroll3(V * 1.4, 3) * 0.16))[:, None]))
    g.posa('cercol', con(m - d * 8.6, m - d * 7.7, 1.62, 1.58), PED2, w=0.7, brill=0.3, res=0.13); co = A(-12.0, 10.6, -0.4); g.posa('br1', tub([(-8.6, 14.8, -0.6), co], [3.3, 2.7], k=0.5), PELL, w=1.05); c1 = puny(g, 'ma1', m, d, m - (co + A(0.6, 0.2, 0)), PELL, 1.0, 1.6, ma=1, w=0.9); g.posa('av1', tub([co, c1], [2.75, 2.0]), PELL, w=1.05)
    # --- la mà parada
    co = A(12.0, 9.4, 0.8); wr = A(10.6, 8.0, 7.6); g.posa('br2', tub([(8.6, 14.8, -0.6), co], [3.3, 2.7], k=0.5), PELL, w=1.05); g.posa('av2', tub([co, wr], [2.75, 1.8]), PELL, w=1.05); B = rot((0, 1, 0), 6) @ rot((1, 0, 0), -16); P = lambda *v: wr + A(0, 0.1, 1.2) + B @ A(*v)
    g.posa('palm', treu(U(ovoide(P(0, 0, 1.0), (2.35, 1.05, 2.2), B), con(wr, P(0, 0, 0.4), 1.6, 1.5), k=0.8), ovoide(P(0, 1.65, 1.2), (1.75, 1.0, 1.7), B)), PELL, w=0.95, res=0.13, grup='palm')
    for i, x in enumerate((-1.65, -0.55, 0.55, 1.6)): l = (2.5, 3.0, 2.9, 2.3)[i]; g.posa('dt%d' % i, tub([P(x, 0.0, 2.3), P(x * 1.15, -0.05, 2.5 + l * 0.55), P(x * 1.2, 0.75, 2.5 + l)], [0.78, 0.74, 0.58], k=0.3), PELL, w=0.8, res=0.12)
    g.posa('polze', tub([P(-1.9, 0.1, 0.2), P(-3.0, 0.7, 1.2), P(-3.1, 1.5, 2.2)], [0.95, 0.8, 0.62], k=0.4), PELL, w=0.85, res=0.12)
    for i, (x, y, z, a) in enumerate(((-0.35, 1.35, 1.2, 14), (0.55, 1.75, 1.0, -8), (0.0, 2.2, 0.9, 5))): g.posa('mon%d' % i, torn([(0, -0.2), (1.5, -0.2), (1.56, 0), (1.5, 0.2), (1.2, 0.2), (1.12, 0.12), (0, 0.12)], P(x, y, z), B @ rot((0, 0, 1), a)), OR, w=0.6, brill=0.5, res=0.08)
    g.fanal(f + A(0.3, -0.2, 0.9), '#ffa646', 1.0, 7.5); g.glow(f, 7.5, '#ff9a3a', 0.42); g.glow(f, 3.2, '#ffd894', 0.45)
    return g

NOMS = {'troll': 0}
if __name__ == '__main__': fes().fes('troll')
