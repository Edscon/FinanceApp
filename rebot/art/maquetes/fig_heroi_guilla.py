# La Guilla: va guanyar el sabre jugant-se'l a cara o creu, i encara no ha ensenyat la moneda.
from peces import *
from mira import Figura, hexa, st

PEL, PEL2, CRE, CRE2, NEG, ABR, ABR2, TEA, TEA2, CUIR, CUIR2, OR, ACER, CAM = '#cf6a30', '#97431f', '#f0dfc2', '#c9a98a', '#1c1216', '#3b4260', '#272b42', '#2f8a86', '#1c5a5c', '#7a4c32', '#50301f', '#d9a94c', '#cdd4de', '#d8cdb8'

def fes(v=0):
    g = Figura(gir=-27, cap=8, U=56, y0=48.5); drap = lambda c1, c2, s, k=0.42: lambda V, N: hexa(c1) + (hexa(c2) - hexa(c1)) * st(0.05, 0.4, soroll3(V * k, s))[:, None]
    # cua gruixuda, amb la punta blanca
    P = corba([(-0.5, 8.6, -3.4), (-5.6, 5.0, -6.2), (-11.6, 5.4, -6.4), (-15.6, 10.6, -5.6), (-15.4, 17.0, -5.0), (-12.0, 21.6, -5.0)], pas=8); t = np.linspace(0, 1, len(P)); r = np.interp(t, [0, 0.2, 0.55, 0.78, 0.92, 1], [1.2, 2.4, 3.5, 2.9, 1.5, 0.12]); L0 = lambda V: t[((V[:, None] - P[None]) ** 2).sum(2).argmin(1)]; Tn = np.gradient(P, axis=0); Tn /= np.linalg.norm(Tn, axis=1)[:, None]; Ln = np.cross(Tn, (0.35, 0.1, 0.93)); Ln /= np.linalg.norm(Ln, axis=1)[:, None]
    fl = [con(P[j] + Ln[j] * a * r[j] * 0.55, P[j] + Ln[j] * a * (r[j] + 1.15) + Tn[j] * 2.3, 1.25, 0.10) for j, a in ((10, -1), (15, -1), (20, -1), (25, -1), (30, -1), (13, 1), (18, 1), (23, 1), (28, 1), (33, 1))]
    g.posa('cua', U(tub(list(P[:-1:2]) + [P[-1]], list(r[:-1:2]) + [0.12], k=0.5), *fl, k=0.55), PEL, w=1.15, res=0.17, pell=lambda V, N: (lambda q: hexa(PEL) + (hexa(CRE) - hexa(PEL)) * st(0.68, 0.71, q + 0.05 * soroll3(V * 0.9, 5))[:, None] + (hexa(PEL2) - hexa(PEL)) * (st(0.1, 0.45, soroll3(V * 0.5, 4)) * (q < 0.66))[:, None] * 0.8)(L0(V)))
    for a in (-0.45, 0.35): g.raya([P[j] + (Ln[j] * np.sin(a) + A(0.3, 0, 0.95) * np.cos(a)) * r[j] for j in range(11, 33)], 0.28, marge=0.9)
    # botes altes i calces
    for s, (p, a, hp) in ((-1, (A(-3.0, 0, -1.8), -26, A(-1.9, 10.2, -0.4))), (1, (A(3.8, 0, 2.8), 26, A(1.9, 10.2, 0.4)))):
        tb = bota(g, 'bo%d' % s, p, a, CUIR, 1.4, 3.6, punta=1.12); kn = hp * 0.42 + tb * 0.58 + A(0.3, 0, 0.7); g.posa('ca%d' % s, tub([hp, kn, tb], [1.9, 1.6, 1.35], k=0.7), '#857a72', w=0.9, res=0.13); u = kn - tb; u /= np.linalg.norm(u); g.posa('gi%d' % s, torn([(0, -1.2), (1.75, -1.2), (2.4, 0.9), (2.1, 1.2), (0, 0.9)], tb, base(u, (0, 0, 1)), ang=lambda a_, r_, y: 1 + 0.06 * np.sin(3 * a_ + s)), CUIR2, w=0.9, res=0.11); Q = rot((0, 1, 0), a)
        for k in (1.7, 3.2): g.raya([p + Q @ A(np.sin(q) * 1.62, k + 0.3 * np.cos(q), np.cos(q) * 1.62 - 0.35) for q in np.linspace(-1.2, 1.2, 11)], 0.34, marge=0.6)
    tors = U(ovoide((0, 15.6, -0.1), (4.3, 4.6, 3.6)), ovoide((0, 11.2, 0), (3.7, 2.6, 3.3)), k=1.8); g.posa('tors', tors, CAM, w=1.0, res=0.13, pell=drap(CAM, '#b3a288', 4))
    s_ = lambda x, y: toca(tors, (x, y, 0), (0, 0, -1)); g.raya([s_(0.3, y)[0] for y in np.linspace(18.0, 12.4, 8)], 0.36, marge=0.7); [g.raya([s_(-0.5, y + 0.25)[0], s_(1.1, y - 0.2)[0]], 0.28, marge=0.7) for y in (17.0, 15.8, 14.6, 13.4)]
    # faixa i sivella
    for i, (y, c1) in enumerate(((12.6, TEA), (11.4, TEA), (10.3, CUIR2))): g.posa('fx%d' % i, tubm(np.array([(4.05 * np.sin(q), y + 0.2 * np.sin(2 * q + i), 3.55 * np.cos(q)) for q in np.linspace(0, 2 * np.pi, 41)]), 0.85 if i < 2 else 0.7, 10), c1, w=0.85, pell=drap(c1, TEA2 if i < 2 else CUIR2, 4 + i, 0.6))
    p, n = A(0.6, 10.3, 4.2), A(0.1, 0, 1); g.posa('siv', treu(ovoide(p, (1.15, 1.0, 0.42)), ovoide(p + A(0, 0, 0.3), (0.6, 0.5, 0.6))), OR, w=0.7, brill=0.55, res=0.08)
    # casaca llarga, oberta i amb faldons
    cos = U(tors.infla(0.7), *[con((1.9 * s, 10.2, 0.4 * s), (3.0 * s, 1.5, 1.2 * s), 2.1, 2.0) for s in (-1, 1)], k=0.8); Gc = vestit(cos, 13.2, 2.6, (4.4, 3.7), (8.8, 7.6), (0, 0), (-1.4, -1.2), 1.1, 7, nu=60, nv=26, a0=34, a1=322, s=7, vent=(-6, 0, -3), passos=220); g.posa('cas', graella(esparraca(fina(Gc, 4), 0.08, 9, 4)), ABR, rev='#5b2430', w=1.15, plec=0.38, pell=drap(ABR, ABR2, 6))
    jac = comu(tors.infla(0.75), U(pla((0.0, 0, 0), (0, 0, 1)), *[pla((1.9 * s, 0, 0), (-0.86 * s, 0.06, 0.5)) for s in (-1, 1)])); g.posa('jac', jac, ABR, w=1.0, res=0.13, pell=drap(ABR, ABR2, 7))
    # cap: orelles altes, musell fi i mitja rialla
    c = A(0.7, 24.6, 2.3); T = rot((0, 0, 1), 6) @ rot((0, 1, 0), -7) @ rot((1, 0, 0), 5); h = lambda *q: c + T @ A(*q)
    cap = U(ovoide(h(0, 0.3, 0), (4.9, 4.2, 4.4), T), con(h(0, -0.9, 2.4), h(0, -1.75, 8.8), 2.45, 0.95), *[ovoide(h(2.9 * s, -1.4, 1.0), (2.2, 2.0, 2.4), T) for s in (-1, 1)], k=1.1); boca = placa([(1.4, -2.75), (4.6, -3.0), (9.9, -2.62), (9.9, -2.42), (4.6, -2.66), (1.6, -2.2)], 3.0, c, T @ rot((0, 1, 0), -90))
    def pell(V, N): q = (V - c) @ T; m = q[:, 1] + 1.55 - 0.10 * q[:, 2] - 0.42 * np.clip(np.abs(q[:, 0]) - 1.6, 0, 3) + 0.5 * soroll3(V * 1.1, 9); t_ = st(0.12, -0.12, m)[:, None]; b = hexa(PEL) + (hexa(PEL2) - hexa(PEL)) * st(0.05, 0.45, soroll3(V * 0.55, 3))[:, None] * 0.8; return b * (1 - t_) + hexa(CRE) * t_
    g.posa('cap', rugos(treu(cap, boca), 0.07, 0.8, 2), PEL, w=1.15, res=0.12, rev='#2a1214', pell=pell); g.posa('nas', ovoide(h(0, -1.15, 9.6), (0.95, 0.75, 0.75), T), NEG, w=0.7, brill=0.65, res=0.09)
    # galtes de pèl
    for s in (-1, 1):
        for i, (x, y, z, l, a) in enumerate(((3.6, -1.0, 0.6, 3.6, -28), (3.4, -2.2, 1.2, 3.4, -52), (2.6, -3.0, 1.8, 2.8, -74))): a = np.radians(a); d = T @ A(np.cos(a) * s, np.sin(a), -0.25); q = h(x * s, y, z); g.posa('ga%d%d' % (s, i), con(q, q + d * l, 1.35, 0.05), CRE, w=0.9, res=0.11)
        # orella
        o = h(2.6 * s, 3.0, -0.4); Bo = base(T @ A(0.42 * s, 1, -0.10), T @ A(0.35 * s, 0.0, 1)); fo = [(-1.9, -0.4), (-2.2, 2.2), (-1.3, 5.2), (0.2 * s, 8.6), (1.5, 5.2), (2.2, 2.2), (1.9, -0.4)]; fo = fo if s < 0 else [(-1.9, -0.4), (-2.2, 2.2), (-1.3, 5.2), (0.2, 8.6), (1.2, 6.2), (0.5, 5.2), (1.7, 4.4), (2.2, 2.2), (1.9, -0.4)]
        g.posa('or%d' % s, placa(fo[::-1], 0.75, o, Bo, r=0.1, bisell=0.5), PEL, w=1.1, res=0.11, pell=lambda V, N, o=o, Bo=Bo: (lambda q: hexa(PEL) + (hexa(NEG) - hexa(PEL)) * st(5.0, 5.7, q[:, 1] + 0.4 * np.sin(q[:, 0] * 5))[:, None])((V - o) @ Bo)); g.posa('oi%d' % s, placa([(-1.1, 0.4), (-1.3, 2.2), (-0.7, 4.4), (0.15 * s, 6.2), (0.75, 4.2), (1.3, 2.2), (1.1, 0.4)][::-1], 0.3, o + Bo @ A(0, 0, 0.55), Bo, r=0.05), '#5a2a26', w=0.5, res=0.1)
        for i in range(3): q = o + Bo @ A(-0.9 + 0.8 * i, 0.4, 0.8); g.posa('op%d%d' % (s, i), con(q, q + Bo @ A(-0.25 + 0.3 * i, 2.3, 0.35), 0.5, 0.04), CRE, w=0.55, res=0.08)
        # ull mig tancat, de qui ja ha guanyat
        p, n = toca(cap, h(2.05 * s, 0.75, 0), T @ A(0, 0, -1)); n = n + T @ A(0.25 * s, 0, 0.2); B = base(T @ A(0, 1, 0), n) @ rot((0, 0, 1), 13 * s); g.posa('con%d' % s, placa([(-1.35, -0.1), (-0.3, -0.62), (1.05, -0.45), (1.45, 0.35), (0.2, 0.5), (-1.0, 0.45)] if s > 0 else [(-1.45, 0.35), (-1.05, -0.45), (0.3, -0.62), (1.35, -0.1), (1.0, 0.45), (-0.2, 0.5)], 0.3, p + n * 0.05, B, r=0.05), '#fff0c8', w=0.75, res=0.06, emet=0.25); g.posa('iri%d' % s, ovoide(p + B @ A(0.1, -0.08, 0.32), (0.55, 0.46, 0.12), B), '#ffb52e', w=0, emet=0.9, res=0.05); g.posa('nin%d' % s, ovoide(p + B @ A(0.14, -0.08, 0.42), (0.16, 0.42, 0.1), B), NEG, w=0, emet=1, res=0.04)
        g.posa('cel%d' % s, con(p + B @ A(-1.5 * s, 0.35, 0.3), p + B @ A(1.65 * s, 1.0, 0.0), 0.46, 0.3), PEL2, w=0.7, res=0.08)
        P_ = [toca(cap, h(x, y, z), T @ A(-s, 0, 0))[0] for x, y, z in ((0, -2.5, 6.8), (0, -2.75, 5.0), (0, -2.35, 3.4), (0, -1.2, 2.2))]; g.raya(P_, 0.6, marge=0.9)
    p = h(0.75, -2.75, 6.0); g.posa('ull', con(p, p + T @ A(0.1, -1.25, 0.05), 0.32, 0.05), '#fff6e0', w=0.5, res=0.06); g.raya([toca(cap, h(-2.9, y, 0), T @ A(0, 0, -1))[0] for y in np.linspace(3.2, -1.4, 9)], 0.5, marge=0.9, c='#f3d8bd')
    # mocador al coll
    for i, (y, r_, g_) in enumerate(((19.4, 4.0, 1.15), (20.4, 3.5, 1.0))): t_ = np.linspace(0, 2 * np.pi, 41); g.posa('moc%d' % i, tubm(np.array([(0.2 + r_ * np.sin(q), y - 0.5 * np.cos(q) + 0.25 * np.sin(2 * q + i), 0.4 + r_ * 0.86 * np.cos(q)) for q in t_]), g_ * (1 + 0.08 * np.sin(5 * t_)), 11), TEA, w=0.95, pell=drap(TEA, TEA2, 5 + i, 0.6))
    n0 = A(0.7, 18.7, 4.4); g.posa('nus', ovoide(n0, (1.2, 1.0, 0.9)), TEA, w=0.85, res=0.1)
    for i, (dx, l) in enumerate(((-1.3, 4.6), (1.0, 5.2))): C = corba([n0, n0 + A(dx * 0.6, -l * 0.45, 0.5), n0 + A(dx, -l, 0.2)], pas=9); W = np.linspace(0.6, 1.3, len(C)); G = np.stack([C + np.stack([k * W, 0 * W, 0.2 * k * k * W], 1) for k in np.linspace(-1, 1, 11)], 0); g.posa('mc%d' % i, graella(esparraca(fina(G, 2), 0.2, 2, 3 + i)), TEA, rev=TEA2, w=0.85)
    # el sabre a l'espatlla
    man = lambda n, a, b, c_: g.posa(n, U(con(a, b, 2.15, 1.75), con(b, c_, 1.7, 1.5), k=0.8), ABR, w=1.0, res=0.13, pell=drap(ABR, ABR2, 12)); puny_ = lambda n, w3, u: g.posa(n, torn([(0, -1.6), (1.75, -1.6), (2.15, 0.3), (1.9, 0.6), (0, 0.5)], w3, base(u, (0.1, 0.2, 1))), CUIR, w=0.85, res=0.11)
    d = A(-0.56, 0.80, -0.24); d /= np.linalg.norm(d); m = A(-7.8, 16.0, 6.4); B = base(d, (0.42, 0.12, 0.90)); sb = lambda *k: m + B @ A(*k); y = np.linspace(0, 1, 23); bx = -5.2 * y ** 2.0; amp = np.interp(y, [0, 0.3, 0.72, 0.9, 1], [1.25, 1.5, 2.2, 1.3, 0.05]); pts = [(b + 0.55 * a_, 2.6 + 20.5 * k) for b, a_, k in zip(bx, amp, y)] + [(b - 1.0 * a_, 2.6 + 20.5 * k) for b, a_, k in list(zip(bx, amp, y))[::-1]]; g.posa('full', placa(pts[::-1], 0.42, m, B, r=0.04, bisell=0.42), ACER, w=1.1, brill=0.65, res=0.12); g.raya([sb(b - 0.12, 2.8 + 20.5 * k, 0.45) for b, k in zip(bx[1:-4], y[1:-4])], 0.28, marge=0.6)
    g.posa('grd', U(caixa(sb(0, 2.3, 0), (2.3, 0.42, 0.75), 0.2, B), esfera(sb(-2.3, 2.3, 0), 0.62), esfera(sb(2.3, 2.3, 0), 0.62)), OR, w=0.8, brill=0.55, res=0.09); g.posa('mang', con(sb(0, 2.0, 0), sb(0, -3.0, 0), 0.6, 0.55), CUIR2, w=0.8, res=0.1); g.posa('pom', ovoide(sb(0, -3.5, 0), (0.95, 0.85, 0.95), B), OR, w=0.7, brill=0.55, res=0.09); sh, co = A(-5.0, 18.0, 0.2), A(-9.2, 13.0, 2.0); wr = puny(g, 'm2', m, d, m - co, PEL2, 0.58, 1.1, w=0.85); u = wr - co; u /= np.linalg.norm(u); man('b2', sh, co, wr - u * 0.5); puny_('p2', wr - u * 0.4, u)
    # l'altra mà juga amb la moneda
    sh, co, wr = A(5.0, 18.0, 0.4), A(9.4, 13.0, 1.8), A(11.4, 16.6, 6.4); u = wr - co; u /= np.linalg.norm(u); man('b1', sh, co, wr - u * 0.3); puny_('p1', wr - u * 0.2, u); ma(g, 'm1', wr + u * 0.6, u * 0.5 + A(0.55, 0.25, 0.55), (0.05, -0.9, 0.35), PEL2, 1.0, corb=0.62, sep=12, urpa=NEG, polze=-1, w=0.85); e = wr + A(2.6, 6.2, 2.4); g.posa('mon', torn([(0, -0.28), (1.55, -0.28), (1.7, 0), (1.55, 0.28), (0, 0.28)], e, rot((0, 0, 1), 24) @ rot((1, 0, 0), 66)), '#e0ab42', w=0.85, brill=0.4, res=0.08); g.glow(e + A(0.7, 0.7, 1), 1.6, '#ffe09a', 0.35)
    for a_, b_ in ((A(1.9, 1.6, 0), A(3.0, 2.6, 0)), (A(-1.7, 1.7, 0), A(-2.6, 2.8, 0)), (A(0.1, 2.4, 0), A(0.15, 3.8, 0))): g.raya([e + a_, e + b_], 0.36, marge=2)
    return g

NOMS = {'guilla': 0}
if __name__ == '__main__': fes().fes('guilla')
