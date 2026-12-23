# El Carter: un corb vell que porta cartes a gent que ja no hi és. Les que no troben ningú tornen soles. Avui no entén la lletra.
from peces import *
from mira import Figura, hexa, st

def carta(g, nom, p, B, k=1.0, emet=0.0, col='#d9cfbd', segell=True):
    W, H = 2.1 * k, 1.45 * k; g.posa(nom, caixa(p, (W, H, 0.14), 0.05, B), col, w=0.75, res=0.11, emet=emet); f = lambda x, y: p + B @ A(x * W, y * H, 0.17)
    g.raya([f(-0.95, 0.92), f(0, -0.12), f(0.95, 0.92)], 0.26, marge=0.5); g.raya([f(-0.95, -0.9), f(-0.22, 0.02)], 0.18, marge=0.5); g.raya([f(0.95, -0.9), f(0.22, 0.02)], 0.18, marge=0.5)
    if segell: g.posa(nom + 's', ovoide(f(0, -0.12), (0.5 * k, 0.48 * k, 0.16), B), '#a5342e', w=0.45, brill=0.4, res=0.07)

def fes(v=0):
    g = Figura(gir=-26, cap=8); PLO, PLO2, BLAU, BLAU2, OCRE, LLAU, BEC, LLUM, POTA = '#3b3846', '#4d485a', '#52677a', '#3f5061', '#a87c42', '#c79d4a', '#6a5f57', '#8fdcff', '#8d6f4c'
    # --- potes d'ocell
    for s, x, z, a in ((-1, -2.8, 0.0, -24), (1, 3.0, 1.8, 20)):
        Q = rot((0, 1, 0), a); p = A(x, 0, z); g.posa('cany%d' % s, tubm(corba([p + A(0, 5.6, -0.2), p + A(0, 3.0, -0.5), p + A(0, 0.7, 0)], pas=7), 0.55, 9), POTA, w=0.8)
        for k in (-1, 0, 1): d = Q @ rot((0, 1, 0), 34 * k) @ A(0, 0, 1); g.posa('dit%d%d' % (s, k), tubm(corba([p + A(0, 0.75, 0), p + d * 1.5 + A(0, 0.75, 0), p + d * 2.7 + A(0, 0.42, 0), p + d * 3.5 + A(0, 0.1, 0)], pas=6), np.interp(np.linspace(0, 1, 19), [0, 0.7, 1], [0.58, 0.45, 0.08]), 9), POTA, w=0.75)
        g.posa('esp%d' % s, tubm(corba([p + A(0, 0.75, 0), p - Q @ A(0, 0, 1.4) + A(0, 0.5, 0), p - Q @ A(0, 0, 2.2) + A(0, 0.1, 0)], pas=6), np.linspace(0.5, 0.08, 13), 9), POTA, w=0.7)
        for y in (2.0, 2.9, 3.8): g.raya([p + A(0.56 * np.sin(t), y, -0.35 + 0.56 * np.cos(t)) for t in np.linspace(-1.3, 1.3, 8)], 0.22, marge=0.5)
    # --- casaca rodona, amb faldons
    cos = U(ovoide((0, 10.6, 0.2), (6.6, 6.4, 6.0)), ovoide((-0.1, 16.0, 0.3), (5.0, 4.0, 4.6)), k=2.2); g.posa('casaca', cos, BLAU, w=1.1, res=0.17)
    G = vestit(cos.infla(0.1), 9.4, 3.6, (6.5, 6.0), (8.2, 7.4), (0, 0.2), (-0.4, 0.0), 0.5, 7, nu=60, nv=15, a0=14, a1=346, s=7, vent=(-4, 0, -1), passos=150); g.posa('faldons', graella(fina(G, 4)), BLAU, rev='#7c3b34', w=1.0, plec=0.36)
    g.posa('cinto', treu(cos.infla(0.42), pla((0, 8.7, 0), (0, 1, 0)), pla((0, 10.0, 0), (0, -1, 0))), BLAU2, w=0.75, res=0.16)
    f = lambda x, y, s_=cos.infla(0.02): toca(s_, (x, y, 0), (0, 0, -1)); g.raya([f(0.2, y)[0] for y in np.linspace(18.6, 5.2, 16)], 0.42, marge=0.6)
    for s in (-1, 1):
        for y in (16.4, 13.9, 11.4): p, n = f(0.2 + 1.55 * s, y); g.posa('bot%d%d' % (s, y), ovoide(p, (0.5, 0.5, 0.3), base((0, 1, 0), n)), LLAU, w=0.5, brill=0.5, res=0.08)
    g.posa('coll', torn([(2.9, 17.6), (3.9, 17.3), (4.4, 18.6), (4.7, 19.9), (4.3, 20.1), (3.3, 19.2)], (-0.1, 0.4, 0.4)), '#8b3f37', w=0.9, res=0.14, rev='#4a211f')
    # --- cap de corb
    c = A(-0.2, 23.2, 1.0); T = rot((0, 0, 1), -6) @ rot((0, 1, 0), 4) @ rot((1, 0, 0), 13); q = lambda *v: c + T @ A(*v); tes = U(ovoide(c, (4.2, 4.0, 4.3), T), ovoide(q(0, -3.0, -0.4), (3.7, 2.8, 3.6), T), k=1.6); g.posa('cap', rugos(tes, 0.08, 1.2, 3), PLO, w=1.05, res=0.14)
    P = corba([q(0, 0.2, 3.2), q(0, 0.35, 6.2), q(0, -0.4, 9.4), q(0, -2.4, 11.8)], pas=9); g.posa('becd', tubm(P, np.interp(np.linspace(0, 1, 28), [0, 0.25, 0.7, 1], [2.0, 1.75, 1.05, 0.1]), 16), BEC, w=1.05, brill=0.35); P = corba([q(0, -1.5, 3.0), q(0, -1.9, 5.8), q(0, -2.6, 8.6), q(0, -3.3, 9.8)], pas=9); g.posa('becb', tubm(P, np.interp(np.linspace(0, 1, 28), [0, 0.3, 0.75, 1], [1.35, 1.1, 0.6, 0.1]), 14), '#564c47', w=0.9, brill=0.25)
    for s in (-1, 1): g.raya([q(1.35 * s, 0.75, 5.0), q(1.25 * s, 0.85, 5.8)], 0.34, marge=0.9)
    for s in (-1, 1):
        u, n = toca(tes, q(2.5 * s, 0.75, 0), T @ A(0, 0, -1)); n = n + T @ A(0.55 * s, 0, 0.1); B = base(T @ A(0, 1, 0), n); g.posa('ull%d' % s, ovoide(u - B @ A(0, 0, 0.1), (1.35, 1.3, 0.55), B), '#e9dfcd', w=0.7, res=0.09, omb=0.35); g.posa('nin%d' % s, ovoide(u + B @ A(0.35 * -s + 0.1, -0.4, 0.4), (0.42, 0.5, 0.2), B), '#15121a', w=0, pla=1, res=0.06, omb=0)
        g.posa('parp%d' % s, comu(ovoide(u - B @ A(0, 0, 0.1), (1.68, 1.62, 0.92), B), pla(u + B @ A(0, 0.28, 0), B @ rot((0, 0, 1), (-10 if s < 0 else 4)) @ A(0, -1, 0))), PLO2, w=0.85, res=0.09)
    R = np.random.default_rng(3)
    for i in range(16): a = np.radians(105 + 150 * i / 15 + R.uniform(-5, 5)); d = A(np.sin(a), 0, np.cos(a)); y = R.uniform(-4.4, 1.0); p = q(*(d * 3.3 + A(0, y, 0))); g.posa('plo%d' % i, con(p, p + T @ (d * 2.6 + A(0, -1.5, 0)), 1.0, 0.08), PLO if i % 3 else PLO2, w=0.75, res=0.13)
    for i, (x, l) in enumerate(((-1.5, 2.4), (-0.5, 3.0), (0.6, 2.7), (1.5, 2.1))): p = q(x, -3.6, 2.7); g.posa('bar%d' % i, con(p, p + T @ A(0.1 * x, -l, 0.7), 0.85, 0.08), PLO if i % 2 else PLO2, w=0.7, res=0.13)
    # gorra de carter, tirada de costat
    Tg = T @ rot((0, 0, 1), 9) @ rot((1, 0, 0), -11); o = q(0.1, 2.5, -0.5); w3 = lambda *v: o + Tg @ A(*v); g.posa('gorra', torn([(0, 0), (4.3, 0), (4.45, 0.5), (4.35, 2.0), (4.9, 3.2), (4.75, 4.0), (3.4, 4.6), (0, 4.9)], o, Tg, ang=lambda a, r, y: 1 + 0.035 * np.sin(a * 2 + 1) * (y > 2.5)), BLAU, w=1.1, res=0.14); g.posa('gband', torn([(3.9, 0.35), (4.52, 0.35), (4.5, 1.75), (3.9, 1.75)], o, Tg), '#8b3f37', w=0.6, res=0.13)
    vis = comu(torn([(3.2, 0.25), (6.6, -0.95), (6.75, -0.7), (3.2, 0.75)], o, Tg), pla(w3(0, 0, 1.6), Tg @ A(0, 0, -1)), 0.3); g.posa('visera', vis, '#2b2730', w=0.95, res=0.12, brill=0.4)
    b = w3(0, 1.1, 4.55); g.posa('corn', tubm(np.array([b + Tg @ A(0.62 * np.cos(t), 0.62 * np.sin(t), 0.1 + 0.02 * t) for t in np.linspace(-0.6, 5.6, 30)]), np.linspace(0.36, 0.16, 30), 8), LLAU, w=0.45, brill=0.5)
    # --- bossa plena de cartes, a l'esquena i al costat
    Bb = rot((0, 0, 1), 7) @ rot((0, 1, 0), -40); bp = A(-8.0, 8.4, 2.2); bs = lambda *v: bp + Bb @ A(*v)
    for i, (x, y, z, a, k) in enumerate(((-2.2, 4.4, -0.7, 12, 1.0), (0.6, 5.0, -0.9, -10, 1.05), (2.3, 4.0, -0.2, -24, 0.95), (-0.9, 4.2, 0.5, 5, 0.9))): carta(g, 'cb%d' % i, bs(x, y, z), Bb @ rot((0, 0, 1), a + 82), k, segell=i % 2 == 0)
    g.posa('bossa', U(caixa(bs(0, 0, 0), (3.9, 3.7, 1.9), 1.0, Bb), ovoide(bs(0, -1.0, 0.6), (3.9, 3.0, 2.0), Bb), k=0.8), OCRE, w=1.05, res=0.15, pell=taques('#a87c42', '#8b6236', 2.0, 0.25, 6, 0.08)); sol = placa([(-4.0, 1.5), (4.0, 1.5), (4.1, -0.6), (2.4, -2.4), (0, -3.0), (-2.4, -2.4), (-4.1, -0.6)], 0.28, bs(0, 2.2, 2.35), Bb @ rot((1, 0, 0), -4), r=0.1); g.posa('solapa', sol, '#96693a', w=0.9, res=0.12)
    g.posa('civ', caixa(bs(0, -0.4, 2.75), (0.6, 0.8, 0.22), 0.1, Bb), LLAU, w=0.6, brill=0.45, res=0.09); g.raya([bs(x, y, 2.75) for x, y in ((-3.5, -0.3), (-2.1, -1.8), (0, -2.35), (2.1, -1.8), (3.5, -0.3))], 0.2, marge=0.6)
    Pc = [toca(cos.infla(0.5), (x, y, 0), (0, 0, -1)) for x, y in ((-5.0, 10.4), (-2.6, 12.6), (0.2, 15.0), (2.6, 17.0), (3.8, 18.0))]; g.posa('corretja', cinta(corba([p for p, n in Pc], pas=8), 1.35, np.array([Pc[min(4, int(round(i / 8)))][1] for i in range(33)]), 0.35), '#7a5330', w=0.8)
    # --- la carta que no s'entén, arran de l'ull
    lp = A(6.6, 17.4, 10.6); Bl = base((-0.18, 1, 0.30), (-0.45, 0.12, 1)); u = np.linspace(-1, 1, 9); v = np.linspace(-1, 1, 9); G = np.array([[lp + Bl @ A(2.5 * a, 3.1 * b, 0.35 * a * a + 0.22 * np.sin(b * 3)) for b in v] for a in u]); g.posa('full', graella(fina(G, 3)), '#e8fbff', rev='#cfeefa', w=0.7, emet=0.75)
    for i, y in enumerate((2.0, 1.2, 0.4, -0.4, -1.2, -2.0)): g.raya([lp + Bl @ A(x, y + 0.13 * np.sin(x * 5 + i * 2), 0.42 + 0.05 * x * x) for x in np.linspace(-1.8, 1.8 - (1.4 if i == 5 else 0.3 * (i % 2)), 18)], 0.2, c='#42768e', marge=0.9)
    # braços: mànigues i dits de ploma
    sh, co, wr = A(4.6, 16.2, 0.8), A(8.8, 12.4, 3.0), A(7.8, 13.6, 8.0); g.posa('br2', tub([sh, co, wr], [2.2, 2.2, 1.9], k=0.6), BLAU, w=1.05); g.posa('pu2', torn([(0, -0.9), (2.1, -0.9), (2.35, 0.9), (0, 0.9)], wr + (wr - co) * 0.02, base(wr - co, (0, 1, 0))), '#8b3f37', w=0.8, res=0.13)
    for i, (dx, dy, dz) in enumerate(((-1.5, 2.6, 2.6), (-0.6, 3.1, 2.5), (0.5, 3.2, 2.2))): g.posa('dp%d' % i, tubm(corba([wr + A(-0.5 + 0.5 * i, 0.3, 0.6), wr + A(dx * 0.6, dy * 0.6, dz), wr + A(dx, dy, dz + 0.5)], pas=7), np.interp(np.linspace(0, 1, 15), [0, 0.6, 1], [0.8, 0.62, 0.12]), 10), PLO if i % 2 else PLO2, w=0.75)
    g.posa('dpp', tubm(corba([wr + A(-0.7, 0.2, 0.4), wr + A(-1.6, 1.2, 1.2), wr + A(-1.6, 2.2, 1.6)], pas=7), np.interp(np.linspace(0, 1, 15), [0, 0.6, 1], [0.75, 0.55, 0.12]), 10), PLO, w=0.7)
    sh, co, wr = A(-4.8, 16.2, 0.8), A(-9.2, 13.4, 1.2), A(-8.4, 12.6, 5.4); g.posa('br1', tub([sh, co, wr], [2.2, 2.2, 1.9], k=0.6), BLAU, w=1.05); g.posa('pu1', torn([(0, -0.9), (2.1, -0.9), (2.35, 0.9), (0, 0.9)], wr, base(wr - co, (0, 1, 0))), '#8b3f37', w=0.8, res=0.13)
    for i in range(4): p = wr + A(-1.1 + 0.75 * i, -0.2, 0.7); g.posa('dq%d' % i, tubm(corba([p, p + A(0.05, -0.6, 1.2), p + A(0.0, -2.2, 1.3)], pas=7), np.interp(np.linspace(0, 1, 15), [0, 0.6, 1], [0.78, 0.62, 0.12]), 10), PLO if i % 2 else PLO2, w=0.75)
    # --- cartes que tornen soles
    carta(g, 'v1', A(-11.4, 26.4, 1.0), g.R.T @ euler(14, 24, 20), 1.25, 0.25, '#d6eef7'); carta(g, 'v2', A(12.6, 28.6, -1.0), g.R.T @ euler(-10, -26, -16), 1.1, 0.25, '#d6eef7')
    for p, r_ in ((A(-11.4, 26.4, 1.0), 4.6), (A(12.6, 28.6, -1.0), 4.2)): g.glow(p, r_, LLUM, 0.34)
    for p, s in ((A(-11.4, 26.4, 1.0), -1), (A(12.6, 28.6, -1.0), 1)):
        for k in range(2): g.raya([p + g.R.T @ A(s * (3.4 + 0.9 * k + 0.5 * np.sin(t * 3)), -2.6 + 3.2 * t + 1.0 * k, 0) for t in np.linspace(0, 1, 10)], 0.22, c='#8fdcff', marge=40)
    g.fanal(lp + A(-0.9, 0.3, -0.6), LLUM, 0.95, 5.5); g.glow(lp, 6.5, LLUM, 0.4)
    return g

NOMS = {'carter': 0}
if __name__ == '__main__': fes().fes('carter')
