# El Carter: un corb vell que porta cartes a gent que ja no hi és. Les que no troben ningú tornen soles, enceses. No se'n fia, però les reparteix totes.
import sys
from heroi import *
PLO, PLO2, PLO3, BLAU, BLAU2, OCRE, OCRE2, LLAU, BEC, BEC2, LLUM, POTA, VERM, VERM2, NEG = '#3a3950', '#1e1c2c', '#62658a', '#4a7196', '#294763', '#b98540', '#7c5228', '#e0ae4c', '#8d8078', '#51484c', '#8fdcff', '#9a784e', '#ab3a3c', '#66202b', '#15121a'
plo = lambda s: lambda V, N: hexa(PLO) + (hexa(PLO2) - hexa(PLO)) * st(-0.1, 0.35, soroll3(V * 0.6, s))[:, None] + (hexa(PLO3) - hexa(PLO)) * (st(0.45, 0.9, N[:, 1] + 0.4 * soroll3(V * 0.9, s + 3)) * 0.6)[:, None]
blau = lambda s: drap(BLAU, BLAU2, s, 0.45, -0.05, 0.4)

def carta(g, nom, p, B, k=1.0, emet=0.0, col='#ded3bd', segell=True):
    W, H = 2.1 * k, 1.45 * k; g.posa(nom, caixa(p, (W, H, 0.14), 0.05, B), col, w=0.85, res=0.1, emet=emet, ombra=0 if emet else 1); f = lambda x, y: p + B @ A(x * W, y * H, 0.17)
    g.raya([f(-0.95, 0.92), f(0, -0.12), f(0.95, 0.92)], 0.32, marge=0.5); g.raya([f(-0.95, -0.9), f(-0.22, 0.02)], 0.2, marge=0.5); g.raya([f(0.95, -0.9), f(0.22, 0.02)], 0.2, marge=0.5)
    if segell: g.posa(nom + 's', ovoide(f(0, -0.12), (0.5 * k, 0.48 * k, 0.16), B), '#b5342e', w=0.5, brill=0.4, res=0.06)

def cap_corb(g, c, T, cara='', k=1.0, plomes=True):
    """El cap de sempre: gorra de través, bec gros i la parpella baixa de qui ja no es creu res. L'ull agafa la llum de la carta."""
    q = lambda *v: c + T @ (A(*v) * k); tes = U(ovoide(c, (4.4 * k, 4.2 * k, 4.4 * k), T), ovoide(q(0, -3.0, -0.4), (3.9 * k, 2.9 * k, 3.7 * k), T), k=1.6 * k); g.posa('cap', rugos(tes, 0.08, 1.2, 3), PLO, w=1.15, res=0.12, pell=plo(5))
    ob = tria(cara, q=0, a=1.0, f=0.7); pb = lambda V, N: hexa(BEC) + (hexa(BEC2) - hexa(BEC)) * np.clip(st(0.05, 0.45, soroll3(V * 0.7, 4)) * 0.6 + st(6.5, 11.5, ((V - c) @ T)[:, 2] / k) * 0.7, 0, 1)[:, None]
    P = corba([q(0, -1.5, 3.0), q(0, -1.9 - 0.7 * ob, 5.8), q(0, -2.6 - 1.6 * ob, 8.6), q(0, -3.2 - 1.9 * ob, 9.9)], pas=9); g.posa('becb', tubm(P, np.interp(np.linspace(0, 1, 28), [0, 0.3, 0.75, 1], [1.5, 1.25, 0.7, 0.1]) * k, 14), BEC2, w=0.95, brill=0.25)
    if ob: g.posa('boca', tubm(corba([q(0, -0.9, 3.0), q(0, -1.1 - 0.35 * ob, 6.0), q(0, -1.6 - 0.8 * ob, 8.0)], pas=6), np.linspace(1.2, 0.3, 13) * k, 10), '#7a2030', w=0.5)
    P = corba([q(0, 0.3, 3.0), q(0, 0.55, 6.2), q(0, -0.3, 9.6), q(0, -2.7, 12.2)], pas=9); be = tubm(P, np.interp(np.linspace(0, 1, 28), [0, 0.25, 0.7, 1], [2.45, 2.1, 1.25, 0.12]) * k, 18); g.posa('becd', be, BEC, w=1.15, brill=0.45, pell=pb)
    for s in (-1, 1): g.raya([q(1.75 * s, 0.85, 5.0), q(1.6 * s, 1.0, 6.0)], 0.5, marge=0.9)
    for s in (-1, 1):
        u, n = toca(tes, q(2.55 * s, 0.75, 0), T @ A(0, 0, -1)); n = n + T @ A(0.5 * s, 0, 0.1); B = base(T @ A(0, 1, 0), n); al = 1.0 if cara != 'f' else 0.75
        g.posa('ull%d' % s, ovoide(u - B @ A(0, 0, 0.1), (1.6 * k, 1.5 * k, 0.6 * k), B), '#e8f8ff', w=0.8, res=0.07, omb=0.2, emet=0.85, ombra=0, pell=lambda V, N, u=u: hexa('#f6fdff') + (hexa('#8fd6f2') - hexa('#f6fdff')) * st(0.6 * k, 1.6 * k, np.linalg.norm(V - u, axis=1))[:, None]); g.posa('nin%d' % s, ovoide(u + B @ (A(0.35 * -s + 0.15, -0.38, 0.45) * k), (0.42 * k, 0.55 * k, 0.2 * k), B), NEG, w=0, pla=1, res=0.05, omb=0); g.glow(u + n * 0.6, 3.0 * k, LLUM, 0.5)
        g.posa('parp%d' % s, comu(ovoide(u - B @ A(0, 0, 0.1), (1.95 * k, 1.85 * k, 1.0 * k), B), pla(u + B @ (A(0, 0.12 * al, 0) * k), B @ rot((0, 0, 1), (-16 if s < 0 else 16) * (1 if cara != 'f' else -1.2)) @ A(0, -1, 0))), PLO, w=0.95, res=0.08, pell=plo(9))
    if plomes:
        R = np.random.default_rng(3)
        for i in range(18): a = np.radians(100 + 160 * i / 17 + R.uniform(-5, 5)); d = A(np.sin(a), 0, np.cos(a)); y = R.uniform(-4.6, 0.8); p = q(*(d * 3.4 + A(0, y, 0))); g.posa('plo%d' % i, con(p, p + T @ (d * 3.2 + A(0, -1.6, 0)) * k, 1.1 * k, 0.08), PLO, w=0.85, res=0.12, pell=plo(20 + i))
        for i, (x, l) in enumerate(((-1.7, 2.6), (-0.6, 3.4), (0.6, 3.1), (1.7, 2.4))): p = q(x, -3.6, 2.7); g.posa('bar%d' % i, con(p, p + T @ A(0.1 * x, -l, 0.7) * k, 0.95 * k, 0.08), PLO, w=0.8, res=0.12, pell=plo(40 + i))
    Tg = T @ rot((0, 0, 1), 9) @ rot((1, 0, 0), -11); o = q(0.1, 2.5, -0.5); w3 = lambda *v: o + Tg @ (A(*v) * k); E = lambda m: m.escala((k, k, k), o) if k != 1 else m
    g.posa('gorra', E(torn([(0, 0), (4.5, 0), (4.65, 0.5), (4.55, 2.0), (5.5, 3.5), (5.3, 4.4), (3.6, 5.1), (0, 5.4)], o, Tg, ang=lambda a, r, y: 1 + 0.035 * np.sin(a * 2 + 1) * (y > 2.5))), BLAU, w=1.2, res=0.13, pell=blau(7)); g.posa('gband', E(torn([(4.0, 0.35), (4.75, 0.35), (4.72, 1.85), (4.0, 1.85)], o, Tg)), VERM, w=0.75, res=0.11, pell=drap(VERM, VERM2, 4))
    vis = comu(torn([(3.2, 0.25), (7.0, -1.15), (7.15, -0.8), (3.2, 0.85)], o, Tg), pla(o + Tg @ A(0, 0, 1.6), Tg @ A(0, 0, -1)), 0.3); g.posa('visera', E(vis), '#1f1c28', w=1.05, res=0.11, brill=0.55)
    b = w3(0, 1.25, 4.8); g.posa('corn', tubm(np.array([b + Tg @ (A(0.85 * np.cos(t), 0.8 * np.sin(t), 0.1 + 0.02 * t) * k) for t in np.linspace(-0.6, 5.6, 30)]), np.linspace(0.42, 0.2, 30) * k, 8), LLAU, w=0.6, brill=0.55); g.posa('corp', con(b + Tg @ (A(0.6, -0.55, 0.15) * k), b + Tg @ (A(1.7, -0.95, 0.2) * k), 0.26 * k, 0.6 * k), LLAU, w=0.6, brill=0.55, res=0.06)
    return q

def fes(pose=''):
    g = Figura(gir=-26, cap=8, U=64, y0=49.5, alt=55.5); dz = tria(pose, q=0, a=0.5, f=-1.3, c=0.4, d=0.4); dy = tria(pose, q=0, a=0.4, f=-0.4, c=-0.25, d=-0.25); dx = tria(pose, q=0, a=0.6, f=-1.5, c=0.3, d=-0.3); o = A(dx, dy, dz)
    # --- potes d'ocell
    PE = tria(pose, q=((A(-2.9, 0, 0.0), -24, 0), (A(3.1, 0, 1.8), 20, 0)), a=((A(-3.9, 0, -1.4), -30, 0), (A(4.3, 0, 2.8), 22, 0)), f=((A(-3.2, 0, 1.2), -20, 0), (A(3.4, 1.4, 3.0), 14, 0)), c=((A(-2.7, 1.3, -3.0), -12, 0), (A(3.3, 0, 3.4), 14, 0)), d=((A(-3.0, 0, 3.4), -6, 0), (A(2.9, 1.3, -3.0), 16, 0)))
    for s, (p, a, _) in zip((-1, 1), PE):
        Q = rot((0, 1, 0), a); al = A(2.5 * s, 6.4, 0) + o * 0.4; g.posa('cany%d' % s, tubm(corba([al, (al + p) / 2 + A(0, 0.4, -0.5), p + A(0, 0.7, 0)], pas=7), 0.72, 10), POTA, w=0.95, pell=drap(POTA, '#644a30', 3)); g.posa('cama%d' % s, con(al + A(0, 1, 0), al * 0.62 + p * 0.38, 2.0, 1.25), PLO2, w=0.95, res=0.12, pell=plo(3 + s))
        for k in (-1, 0, 1): d = Q @ rot((0, 1, 0), 34 * k) @ A(0, 0, 1); dit(g, 'dit%d%d' % (s, k), [p + A(0, 0.75, 0), p + d * 1.8 + A(0, 0.95, 0), p + d * 3.3 + A(0, 0.4, 0)], 0.68, 0.46, POTA, NEG, w=0.9, ku=2.0)
        d = -(Q @ A(0, 0, 1)); dit(g, 'esp%d' % s, [p + A(0, 0.75, 0), p + d * 1.2 + A(0, 0.7, 0), p + d * 2.0 + A(0, 0.35, 0)], 0.6, 0.4, POTA, NEG, w=0.8)
        for y in (0.30, 0.45, 0.6): c_ = al * y + (p + A(0, 0.7, 0)) * (1 - y); g.raya([c_ + A(0.74 * np.sin(t), 0.1, -0.35 + 0.74 * np.cos(t)) for t in np.linspace(-1.3, 1.3, 8)], 0.28, marge=0.7)
    # --- casaca rodona, amb faldons que es mouen i folre vermell
    cos = U(ovoide(A(0, 10.6, 0.2) + o * 0.7, (6.6, 6.2, 6.0)), ovoide(A(-0.1, 16.0, 0.3) + o, (5.1, 4.1, 4.6)), k=2.2); g.posa('casaca', cos, BLAU, w=1.15, res=0.14, pell=blau(4)); vx = tria(pose, q=-0.4, a=-2.0, f=1.8, c=-1.2, d=-1.2)
    G = vestit(cos.infla(0.1), 9.4 + dy * 0.7, 3.3, (6.5, 6.0), (8.9, 8.0), (dx * 0.7, 0.2 + dz * 0.7), (vx, 0.0), 0.75, 7, nu=70, nv=20, a0=15, a1=345, s=7, vent=(vx * 4 - 2, 0, -1), passos=170); g.posa('faldons', graella(esparraca(fina(G, 4), 0.12, 9, 5)), BLAU, rev=VERM, w=1.1, plec=0.38, pell=blau(6))
    for i, x in enumerate((-2.6, 0.0, 2.6)): a = A(x, 7.4, -5.2) + o * 0.5; g.posa('cu%d' % i, con(a, a + A(x * 0.5 + vx * 1.3 - 1.6, -5.2, -2.8), 1.5, 0.25), PLO, w=0.95, res=0.13, pell=plo(60 + i))
    Y0 = 8.7 + dy * 0.7; g.posa('cinto', treu(cos.infla(0.45), pla((0, Y0, 0), (0, 1, 0)), pla((0, Y0 + 1.5, 0), (0, -1, 0))), BLAU2, w=0.9, res=0.13); f = lambda x, y, s_=cos.infla(0.02): toca(s_, (x + dx * (0.7 + 0.3 * (y - 9) / 9), y + dy, 0), (0, 0, -1)); g.raya([f(0.2, y)[0] for y in np.linspace(18.6, 10.6, 12)], 0.5, marge=0.6)
    for s in (-1, 1):
        for y in (16.4, 13.9, 11.4): p, n = f(0.2 + 1.6 * s, y); g.posa('bot%d%d' % (s, y), ovoide(p, (0.62, 0.62, 0.36), base((0, 1, 0), n)), LLAU, w=0.65, brill=0.6, res=0.07)
    g.posa('coll', torn([(2.9, 17.6), (4.1, 17.2), (4.8, 18.6), (5.2, 20.2), (4.7, 20.4), (3.4, 19.2)], A(-0.1, 0.4, 0.4) + o), VERM, w=1.0, res=0.12, rev=VERM2, pell=drap(VERM, VERM2, 8))
    # --- el cap
    T = tria(pose, q=rot((0, 0, 1), -6), a=rot((0, 0, 1), -10), f=rot((0, 0, 1), 12), c=rot((0, 0, 1), -8), d=rot((0, 0, 1), -4)) @ rot((0, 1, 0), 4) @ rot((1, 0, 0), tria(pose, q=13, a=5, f=-6, c=14, d=14)); c = A(-0.2, 23.4, 1.0) + o * 1.25; cap_corb(g, c, T, pose)
    # --- bossa plena de cartes, al costat
    Bb = rot((0, 0, 1), 7 + vx * 2) @ rot((0, 1, 0), -40); bp = A(-8.0, 8.6, 2.2) + o * 0.6; bs = lambda *v: bp + Bb @ A(*v)
    for i, (x, y, z, a, k) in enumerate(((-2.5, 5.2, -0.7, 14, 1.0), (2.5, 4.5, -0.2, -24, 0.95), (-0.7, 3.8, 0.5, 5, 0.9))): carta(g, 'cb%d' % i, bs(x, y, z), Bb @ rot((0, 0, 1), a + 82), k, segell=i % 2 == 0)
    g.posa('bossa', U(caixa(bs(0, 0, 0), (3.9, 3.7, 1.9), 1.0, Bb), ovoide(bs(0, -1.0, 0.6), (3.9, 3.0, 2.0), Bb), k=0.8), OCRE, w=1.15, res=0.13, pell=drap(OCRE, OCRE2, 6, 0.5)); sol = placa([(-4.0, 1.5), (4.0, 1.5), (4.1, -0.6), (2.4, -2.4), (0, -3.0), (-2.4, -2.4), (-4.1, -0.6)], 0.28, bs(0, 2.2, 2.35), Bb @ rot((1, 0, 0), -4), r=0.1); g.posa('solapa', sol, OCRE2, w=1.0, res=0.1, pell=drap('#9a6a34', OCRE2, 8, 0.5))
    g.posa('civ', caixa(bs(0, -0.4, 2.75), (0.7, 0.9, 0.22), 0.1, Bb), LLAU, w=0.7, brill=0.55, res=0.08); g.raya([bs(x, y, 2.75) for x, y in ((-3.5, -0.3), (-2.1, -1.8), (0, -2.35), (2.1, -1.8), (3.5, -0.3))], 0.26, marge=0.6)
    Pc = [toca(cos.infla(0.5), A(x, y, 0) + o, (0, 0, -1)) for x, y in ((-5.0, 10.4), (-2.6, 12.6), (0.2, 15.0), (2.6, 17.0), (3.8, 18.0))]; g.posa('corretja', cinta(corba([p for p, n in Pc], pas=8), 1.45, np.array([Pc[min(4, int(round(i / 8)))][1] for i in range(33)]), 0.4), '#7a4c2c', w=0.95)
    # --- la carta que no s'entén, agafada de debò: el polze al davant i tres plomes al darrere
    mc = lambda s, co, wr, r=2.3: (maniga(g, 'br%d' % s, A(4.8 * s, 16.4, 0.8) + o, co, wr, BLAU, (2.6, 2.35, 2.2, 2.35), VERM, blau(12 + s)), g.posa('pu%d' % s, torn([(0, -1.0), (2.5, -1.0), (2.95, 0.7), (2.6, 1.1), (1.9, 0.6), (0, 0.6)], wr - (wr - co) / np.linalg.norm(wr - co) * 0.4, base(wr - co, (0, 1, 0))), VERM, w=1.0, res=0.11, pell=drap(VERM, VERM2, 5 + s)))
    co, wr = (A(*v) + o for v in tria(pose, q=((8.8, 12.6, 3.2), (8.6, 14.4, 8.0)), a=((9.4, 15.6, 3.0), (11.4, 19.4, 7.4)), f=((9.2, 14.0, 2.4), (11.0, 17.6, 5.6)), c=((8.6, 12.4, 2.6), (8.4, 13.8, 7.4)), d=((8.8, 12.6, 4.0), (8.6, 14.6, 8.6)))); mc(1, co, wr)
    lp = wr + A(-0.4, 5.0, 2.2); gi = tria(pose, q=0, a=-16, f=24, c=-3, d=3); Bl = rot((0, 0, 1), gi) @ base((-0.14, 1, 0.22), (-0.42, 0.10, 1)); u = np.linspace(-1, 1, 11); G = np.array([[lp + Bl @ A(3.0 * a, 3.7 * b, 0.45 * a * a + 0.25 * np.sin(b * 3)) for b in u] for a in u])
    dp = lambda n, P, r: g.posa(n, tubm(corba(P, pas=7), np.interp(np.linspace(0, 1, len(corba(P, pas=7))), [0, 0.6, 1], [r, r * 0.8, 0.14]), 10), PLO, w=0.9, pell=plo(30)); L = lambda x, y, z: lp + Bl @ A(x, y, z)
    g.posa('palm', ovoide(wr + A(-0.1, 0.9, 0.4), (1.7, 1.6, 1.2)), PLO, w=0.9, res=0.1, pell=plo(31)); [dp('dp%d' % i, [wr + A(-0.9 + 0.8 * i, 0.8, 0.0), L(-1.6 + 1.5 * i, -3.6, -1.0), L(-2.0 + 1.9 * i, -0.8 + 0.7 * (i == 1), -0.7)], 0.95) for i in range(3)]
    g.posa('full', graella(fina(G, 3)), '#ecfcff', rev='#d4f0fb', w=0.95, emet=0.85, ombra=0)
    for i, y in enumerate((2.5, 1.6, 0.7, -0.2, -1.1)): g.raya([L(x, y + 0.15 * np.sin(x * 4.4 + i * 2), 0.50 + 0.05 * x * x) for x in np.linspace(-2.2, 2.2 - (1.8 if i == 4 else 0.4 * (i % 2)), 18)], 0.26, c='#3c7492', marge=0.9)
    dp('dpp', [wr + A(-1.0, 0.8, 1.0), L(-1.4, -3.4, 1.2), L(-0.5, -1.7, 0.95)], 0.95); dp('dpq', [wr + A(0.8, 0.8, 1.0), L(1.2, -3.6, 1.2), L(1.0, -2.0, 0.95)], 0.85)
    g.fanal(lp + A(-1.2, 0.4, 2.4), LLUM, 0.75, 7.5); g.glow(lp, 9.0, LLUM, 0.5)
    # l'altra mà, damunt la bossa; atacant, llança
    co, wr = (A(*v) + o for v in tria(pose, q=((-9.2, 13.6, 1.4), (-8.6, 12.6, 5.8)), a=((-9.8, 17.0, 0.4), (-13.0, 20.6, 3.4)), f=((-9.4, 14.6, 1.8), (-12.2, 17.8, 4.6)), c=((-9.0, 13.4, 2.4), (-8.2, 12.6, 6.8)), d=((-9.4, 13.6, 0.4), (-9.2, 12.4, 4.8)))); mc(-1, co, wr); u_ = (wr - co) / np.linalg.norm(wr - co); up = pose in ('a', 'f'); g.posa('palq', ovoide(wr + u_ * 0.7, (1.7, 1.4, 1.5)), PLO, w=0.9, res=0.1, pell=plo(32))
    for i in range(4): p = wr + A(-1.2 + 0.8 * i, 0, 0.5) + u_ * 0.6; e = (u_ * 2.4 + A(-0.8 + 0.55 * i, 0.4, 0)) if up else A(0.05, -0.7, 1.4); dp('dq%d' % i, [p, p + e, p + (e * 1.9 if up else A(0, -2.8, 1.5))], 0.88)
    # cartes que volen: una quan està quiet, un raig de paper quan ataca
    for i, (x, y, z, a, k) in enumerate(tria(pose, q=((14.4, 27.0, 2.0, 22, 0.95),), a=((-16.6, 26.6, 4.0, 24, 1.1), (-19.0, 19.6, 4.0, -16, 1.0), (15.4, 30.6, 3.0, -24, 1.1), (19.6, 24.4, 4.0, 14, 1.0), (18.0, 14.6, 5.0, -12, 0.95)), f=((13.0, 9.0, 6.0, 40, 0.95), (-14.4, 25.0, 3.0, 24, 0.9), (16.0, 26.0, 3.0, -30, 0.95)), c=((13.6, 27.6, 1.0, 10, 0.95),), d=((14.8, 26.2, 2.0, 32, 0.95),))): p = A(x, y, z) + o * 0.4; carta(g, 'cv%d' % i, p, rot((0, 0, 1), a) @ rot((0, 1, 0), -18 + 20 * (i % 2)), k, 0.55, '#e4f6ff'); g.glow(p, 4.6 * k, LLUM, 0.5)
    return creix(g, 1.32)

NOMS = {'carter': '', 'carter_a': 'a', 'carter_f': 'f', 'carter_c': 'c', 'carter_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
