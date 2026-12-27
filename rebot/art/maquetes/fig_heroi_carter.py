# El Carter: un corb que porta les cartes dels morts als vius. Ha perdut la ruta, però no ha perdut mai cap carta. Les ales són l'abric, i a dins l'abric hi viuen les cartes.
import sys
from heroi import *
from maq import Malla
PL, PL2, PL3, REV, BEC, BEC2, GOR, GOR2, OR, PAP, PAP2, LAC, LL, CUIR, CUIR2, POT = '#39394f', '#1b1a29', '#5f6488', '#7a2432', '#d8a860', '#8a5c30', '#27426e', '#152543', '#d8a94c', '#f3e8cf', '#c9b48e', '#c2333a', '#ff6a58', '#7a4f36', '#4b2f22', '#c08a45'
plo = lambda s: lambda V, N: hexa(PL) + (hexa(PL2) - hexa(PL)) * st(-0.1, 0.35, soroll3(V * 0.5, s))[:, None] + (hexa(PL3) - hexa(PL)) * (st(0.45, 0.9, N[:, 1] + 0.4 * soroll3(V * 0.7, s + 3)) * 0.6)[:, None]

def carta(g, n, c, T, k=1.0, em=0.55):
    """Una carta tancada amb lacre."""
    q = lambda *v: c + T @ (A(*v) * k); g.posa(n, caixa(c, (2.3 * k, 1.55 * k, 0.16), 0.06, T), PAP, w=0.95, emet=em, ombra=0, res=0.09, pell=lambda V, N: hexa(PAP) + (hexa(PAP2) - hexa(PAP)) * st(0.2, 0.5, soroll3(V * 0.8, 4))[:, None]); z = 0.2 / k; g.raya([q(-2.2, 1.45, z), q(0, -0.25, z), q(2.2, 1.45, z)], 0.42, marge=1.2); g.posa(n + 's', ovoide(q(0, -0.2, 0.22 / k), (0.6 * k, 0.6 * k, 0.22), T), LAC, w=0.6, emet=0.35, res=0.06); g.glow(c, 3.6 * k, LL, 0.32)

def fes(pose=''):
    g = Figura(gir=-24, cap=8, U=70, y0=48.5, alt=54); dz = tria(pose, q=0, a=0.6, f=-1.6, c=0.5, d=0.5); dy = tria(pose, q=0, a=0.8, f=-0.4, c=-0.4, d=-0.4); dx = tria(pose, q=0, a=0.6, f=-1.8, c=0.4, d=-0.3); o = A(dx, dy, dz); ob = tria(pose, q=0.0, a=1.0, f=0.4, c=0.06, d=0.06); ba = tria(pose, q=0, a=0, f=1.4, c=0.9, d=-0.9)
    # potes de corb, amb urpes
    for s, (p, a, ta) in zip((-1, 1), peus(pose, 2.8, 4.0)):
        R = rot((0, 1, 0), a); q = A(p[0], p[1] * 0.7, p[2]); g.posa('pota%d' % s, con(q + A(0, 0.7, 0.4), A(2.2 * s, 7.5, 0) + o * 0.4, 0.85, 1.0), POT, w=0.9, res=0.1); g.posa('calc%d' % s, torn([(0, 5.0), (1.6, 5.4), (2.6, 7.6), (2.6, 9.4), (0, 9.4)], A(q[0] * 0.4 + 2.2 * s * 0.6, 0, q[2] * 0.4) + o * 0.3), PL2, w=0.9, res=0.13)
        for i, d_ in enumerate((-0.55, 0.05, 0.6, None)): v = R @ (A(np.sin(d_), 0, np.cos(d_)) if d_ is not None else A(0.1, 0, -0.8)); L = 3.4 if d_ is not None else 2.2; dit(g, 'di%d%d' % (s, i), [q + A(0, 0.8, 0.4), q + v * L * 0.55 + A(0, 0.95, 0.4), q + v * L + A(0, 0.35, 0.4)], 0.68, 0.5, POT, '#1a1418', w=0.8, ku=2.4)
    tors = U(ovoide(A(0, 16.0, -0.2) + o, (5.0, 5.6, 4.4)), ovoide(A(0, 11.0, 0) + o * 0.7, (4.6, 3.8, 4.2)), k=1.6); g.posa('tors', tors, GOR, w=1.0, res=0.15, pell=drap(GOR, GOR2, 4)); s_ = lambda x, y: toca(tors, A(x + dx, y + dy, 0), (0, 0, -1))
    for y in (18.2, 15.6, 13.0, 10.4):
        for s in (-1, 1): p, n = s_(1.5 * s, y); reblo(g, 'bot%d%d' % (int(y), s), p + n * 0.05, n, OR, 0.55, 0.7)
    g.raya([s_(0, y)[0] for y in np.linspace(20, 9, 9)], 0.45, marge=0.8)
    # les ales: plegades són l'abric; obertes ensenyen el folre roig i en surten cartes
    def ala(s):
        nu, nv = 144, 72; u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); th = np.radians(20 + 150 * u) * s; pf = np.abs(np.sin(u * np.pi * 7)); baix = 2.2 + 5.2 * (1 - u) ** 2.2 - 0.0 + 2.6 * (1 - pf ** 0.7) * 0.9; r = (4.6 + 5.6 * v ** 0.8) * (1 + 0.05 * np.cos(u * np.pi * 14) * v)
        C = np.stack([np.sin(th) * r * 1.08 + dx * (1 - v) + ba * v, 20.6 + dy - (20.6 + dy - baix) * v, np.cos(th) * r * 0.9 + 0.2 + dz * (1 - v) - 1.0 * v], -1)
        f = np.radians(58 - 118 * u); L = v * (21.0 - 9.5 * u ** 1.5 + 0.2) * (0.80 + 0.20 * pf ** 0.55); O = np.stack([s * (3.0 + L * np.cos(f) * 1.05) + dx, 19.4 + dy + L * np.sin(f) * 0.92, -1.4 - 1.6 * v + 1.2 * np.cos(u * np.pi * 14) * v * 0.4 + dz], -1); G = C * (1 - ob) + O * ob
        if 0 < ob < 1: G = G + np.stack([s * 2.4 * np.sin(np.pi * ob) * v, 1.6 * v * np.sin(np.pi * ob), -1.6 * v], -1)
        so = soroll3(np.stack([u * 9, v * 5, np.full_like(u, 2.0 * s)], -1).reshape(-1, 3), 5).reshape(nu, nv); q = hexa(PL) + (hexa(PL2) - hexa(PL)) * st(-0.1, 0.4, so + 0.5 * (1 - pf))[..., None]; m = st(0.60, 0.64, v) * st(0.67, 0.63, v) + st(0.34, 0.37, v) * st(0.40, 0.37, v); q = q * (1 - m[..., None] * 0.7) + hexa(PL2) * m[..., None] * 0.7; k = st(0.55, 0.95, pf) * st(0.35, 0.95, v) * 0.5; q = q * (1 - k[..., None]) + hexa(PL3) * k[..., None]
        if ob > 0.5:   # el folre, vist de davant
            q2 = hexa(REV) + (hexa('#4a1524') - hexa(REV)) * st(-0.1, 0.4, so + 0.4 * (1 - pf))[..., None]; m = st(0.60, 0.66, v + 0.02 * so)[..., None]; q = q2 * (1 - m) + q * m
        M_ = graella(G[::-1] if s > 0 else G); g.posa('ala%d' % s, Malla(M_.V, M_.F, None, np.clip((q[::-1] if s > 0 else q).reshape(-1, 3), 0, 1)), PL, w=1.25, plec=0.34, rev=REV if ob < 0.5 else None)
        for i in range(1, 7): uu = i / 7; j = int(uu * (nu - 1)); n_ = np.cross(G[min(j + 1, nu - 1), 40] - G[j - 1, 40], G[j, 50] - G[j, 24]); n_ /= np.linalg.norm(n_); n_ *= np.sign(n_ @ (g.R.T @ A(0, 0, 1))) or 1; g.raya([G[j, k] + n_ * 0.08 for k in range(int(nv * 0.42), int(nv * 0.97), 3)], 0.42, marge=0.9)
        sh = A(6.2 * s, 19.6, 0.2) + o; g.posa('mus%d' % s, U(ovoide(sh, (3.4, 2.9, 3.6)), con(A(2.0 * s, 20.8, 0) + o, sh, 2.6, 2.8), k=0.8), PL, w=1.1, res=0.14, pell=plo(8 + s))
    ala(-1); ala(1)
    # coll de plomes i mocador
    R = np.random.default_rng(3); cc = A(0.2, 21.6, 1.2) + o * 1.1
    for f_, (y, r_, n, l, w_) in enumerate(((-0.4, 4.6, 12, 4.6, 1.7), (1.4, 3.7, 10, 4.0, 1.5))):
        for i in range(n): a = 2 * np.pi * (i + 0.5 * f_) / n; e = A(np.sin(a), 0, np.cos(a)); d = e * 0.8 + A(0, -0.62, 0); d /= np.linalg.norm(d); q = cc + A(0, y, 0) + e * A(r_ * 0.7, 0, r_ * 0.62); g.posa('co%d_%d' % (f_, i), con(q, q + d * l * R.uniform(0.9, 1.15), w_, 0.1), PL, w=0.9, res=0.12, pell=plo(12 + f_))
    # el cap: ajupit cap endavant, amb un bec enorme
    T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -2), f=rot((0, 0, 1), 15), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 18) @ rot((1, 0, 0), tria(pose, q=9, a=-4, f=-10, c=12, d=12)); c = cc + T @ A(0.2, 5.6, 1.8); h = lambda *q: c + T @ A(*q)
    cap = U(ovoide(c, (5.0, 4.8, 4.8), T), *[con(h(2.6 * s, -1.2, -1.6), h(4.4 * s, -4.4 + 1.6 * i, -4.6), 2.2, 0.2) for s in (-1, 1) for i in (0, 1)], con(h(0, 0, -2.4), h(0, 0.6, -7.4), 2.4, 0.2), k=0.7); g.posa('cap', cap, PL, w=1.15, res=0.14, pell=plo(5))
    ob_ = tria(pose, q=0, a=1.0, f=0.6); bs = [h(0, 0.6, 3.6), h(0, 0.4, 7.2), h(0, -0.8, 10.8), h(0, -3.6, 13.6)]; bi = [h(0, -1.6 - 0.2 * ob_, 3.6), h(0, -2.0 - 1.4 * ob_, 6.6), h(0, -2.9 - 2.4 * ob_, 10.0)]
    pb = lambda V, N: hexa(BEC) + (hexa(BEC2) - hexa(BEC)) * np.clip(st(0.0, 0.4, soroll3(V * 0.5, 4)) * 0.7 + st(8.5, 12.5, ((V - c) @ T)[:, 2]) * 0.8, 0, 1)[:, None]; g.posa('beci', tub(corba(bi, pas=4)[::1], list(np.linspace(2.0, 0.5, 9)), k=0.4), BEC2, w=1.0, res=0.12, pell=pb); P = corba(bs, pas=5); be = tub(P, list(np.interp(np.linspace(0, 1, len(P)), [0, 0.4, 0.8, 1], [3.0, 2.35, 1.3, 0.25])), k=0.4); g.posa('becs', be, BEC, w=1.2, res=0.13, brill=0.3, pell=pb)
    g.raya([toca(be, h(-6, 0.1 - 0.16 * k ** 1.25, 4.4 + k), T @ A(1, 0, 0), 60)[0] for k in np.linspace(0, 6.0, 9)], 0.5, marge=1.0); p, n = toca(be, h(-6, 1.1, 6.0), T @ A(1, -0.2, 0), 60); g.posa('nar', ovoide(p, (0.7, 0.32, 0.4), base(T @ A(0, 1, 0), n)), '#2a1a14', w=0, pla=1, res=0.06)
    for s in (-1, 1):
        p, n = toca(cap, h(2.9 * s, 0.9, 0), T @ A(-0.35 * s, 0, -1)); B = base(T @ A(0, 1, 0), n); g.posa('orb%d' % s, ovoide(p - n * 0.2, (1.75, 1.65, 0.7), B), PL2, w=0.7, res=0.09); uv = ovoide(p + n * 0.15, (1.3, 1.25 if pose != 'f' else 0.35, 0.6), B); uv = treu(uv, pla(p + B @ A(0, 0.45, 0), -(B @ A(-0.45 * s, 1, 0)))) if pose != 'f' else uv
        g.posa('ull%d' % s, uv, '#ff5a48', w=0.4, emet=1, res=0.06, ombra=0, pell=lambda V, N, p=p, n=n: hexa('#fff0d8') + (hexa('#ff4a3a') - hexa('#fff0d8')) * st(0.35, 1.0, np.linalg.norm(V - p - n * 0.6, axis=1))[:, None]); g.glow(p + n * 0.8, 3.6, LL, 0.55)
    # gorra de carter amb visera i una corneta d'or
    TG = T @ rot((0, 0, 1), 5) @ rot((1, 0, 0), -6); gb = c + TG @ A(0, 3.4, 0.2); g.posa('gorra', torn([(0, 0.0), (4.9, 0.0), (5.1, 0.6), (4.9, 2.2), (6.3, 4.0), (5.8, 5.2), (0, 5.9)], gb, TG), GOR, w=1.2, res=0.14, pell=drap(GOR, GOR2, 7)); g.posa('gal', torn([(0, 0.35), (5.25, 0.35), (5.2, 1.7), (0, 1.7)], gb, TG), LAC, w=0.9, res=0.12); vi = torn([(0, -0.4), (5.0, 0.3), (7.6, -0.7), (7.7, -0.3), (5.0, 1.0), (0, 1.0)], gb + TG @ A(0, 0.1, 1.2), TG @ rot((1, 0, 0), 8)); g.posa('vis', comu(vi, pla(gb + TG @ A(0, 0, 2.6), TG @ A(0, 0, -1))), '#17151f', w=1.1, brill=0.6, res=0.13)
    k0 = gb + TG @ A(0, 2.4, 5.5); t = np.linspace(0, 2 * np.pi, 25); g.posa('cor', tubm(np.array([k0 + TG @ A(1.15 * np.cos(a), 0.15 + 1.0 * np.sin(a), 0.25) for a in t]), 0.36, 8), OR, w=0.7, brill=0.6); g.posa('cor2', con(k0 + TG @ A(0.6, -0.8, 0.3), k0 + TG @ A(2.3, -1.2, 0.35), 0.35, 0.85), OR, w=0.7, brill=0.6, res=0.08)
    # la bossa, plena de cartes que cremen
    bb = A(6.6, 9.6, 6.0) + o * 0.7 + A(-ba * 0.4, 0, 0); TBo = rot((0, 0, 1), -6) @ rot((0, 1, 0), 24); q = lambda *v: bb + TBo @ A(*v); g.posa('cinta', tubm(corba([A(-5.0, 20.4, 2.6) + o, A(-1.0, 16.4, 5.4) + o, A(3.4, 13.0, 5.6) + o, q(0, 3.0, 0)], pas=8), 0.62, 8), CUIR2, w=0.9)
    [carta(g, 'ca%d' % i, q(x, 3.6 + y, z), TBo @ rot((0, 0, 1), a), 0.92, 0.7) for i, (x, y, z, a) in enumerate(((-1.6, 0.4, -0.8, 14), (1.5, 0.9, -0.5, -12), (0.0, 0.2, 0.3, 4)))]
    g.posa('bos', cares(caixa(bb, (4.0, 3.2, 1.8), 0.9, TBo), 2.0, 0.12, 5), CUIR, w=1.15, res=0.14, pell=drap(CUIR, CUIR2, 6)); g.posa('sol', placa([(-4.1, 3.0), (4.1, 3.0), (3.9, 0.6), (0.6, -1.4), (-0.6, -1.4), (-3.9, 0.6)][::-1], 0.35, q(0, 0, 1.9), TBo, r=0.12), CUIR2, w=1.0, res=0.12, pell=drap('#8d5d40', CUIR, 8)); g.posa('siv', ovoide(q(0, -0.7, 2.4), (0.85, 0.85, 0.4), TBo), OR, w=0.8, brill=0.6, res=0.08); g.glow(q(0, 4.4, 1), 6.0, LL, 0.45); g.fanal(q(0, 5.5, 4), LL, 0.7, 8.0)
    # la mà (de plomes) que allarga una carta, i les que volen
    sh, co, m = A(5.8, 18.0, 2.0) + o, *(A(*v) + o for v in tria(pose, q=((11.6, 14.4, 5.6), (14.6, 17.8, 9.0)), a=((11.4, 17.0, 5.6), (15.6, 20.0, 9.6)), f=((11.0, 16.4, 4.4), (13.2, 20.4, 6.8)), c=((11.2, 14.2, 5.0), (14.2, 17.0, 8.4)), d=((11.4, 14.6, 6.2), (14.4, 18.4, 9.6)))); maniga(g, 'b1', sh, co, m, PL, (2.4, 2.0, 1.8, 2.5), REV, plo(15)); u = m - co; u /= np.linalg.norm(u); ma(g, 'm1', m + u * 0.4, u * 0.8 + A(0.2, 0.2, 0.2), A(0.2, -0.4, -1), POT, 1.15, 0.45, 16, polze=-1, w=0.9, urpa='#1a1418')
    if pose != 'f': carta(g, 'cma', m + u * 5.0 + A(0.4, 0.4, 0.8), rot((0, 0, 1), -16) @ rot((0, 1, 0), -14), 1.25, 0.8); g.fanal(m + u * 5 + A(0, 0, 3), LL, 0.5, 7.0)
    for i, (x, y, z, a, k) in enumerate(tria(pose, q=((13.6, 27.0, 3.0, 24, 0.85),), a=((-14.0, 31.0, 5.0, 24, 1.0), (-19.0, 24.0, 5.0, -14, 1.0), (-15.6, 15.6, 6.0, 10, 0.9), (12.4, 32.0, 4.0, -22, 1.0), (21.4, 28.4, 4.0, 16, 0.9), (20.4, 13.6, 5.0, -10, 0.9)), f=((12.0, 9.0, 8.0, 40, 0.9), (17.0, 14.0, 6.0, -30, 0.9), (-11.0, 26.0, 4.0, 24, 0.8)), c=((12.4, 27.4, 2.0, 10, 0.85),), d=((14.4, 26.2, 3.0, 34, 0.85),))): carta(g, 'cv%d' % i, A(x, y, z) + o * 0.5, rot((0, 0, 1), a) @ rot((0, 1, 0), -18 + 20 * (i % 2)), k, 0.8)
    return g

NOMS = {'carter': '', 'carter_a': 'a', 'carter_f': 'f', 'carter_c': 'c', 'carter_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
