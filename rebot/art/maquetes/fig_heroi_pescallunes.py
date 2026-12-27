# El Pescallunes: va pescar la lluna un dia que es banyava a la bassa, i des de llavors la porta a coll perquè no se li torni a escapar. Vell, tossut i amb molta calma.
import sys
from heroi import *
from maq import Malla
BLAU, BLAU2, HAB, HAB2, BAR, BAR2, PELL, PELL2, PALL, PALL2, LLU, LLU2, OR, CORD, LL, BRANC, BOT = '#2f5f8f', '#1b3557', '#274b74', '#16294a', '#eef0ee', '#a9b6c6', '#e8b18c', '#bd7a5c', '#d9b26a', '#9a7238', '#fff3c4', '#e8c25e', '#e2b552', '#8a6a46', '#ffe9a0', '#6a4a35', '#4b3a36'

def lluna(g, c, T, r):
    """Una lluna minvant de debò, amb cràters i cara d'adormida."""
    q = lambda *v: c + T @ A(*v); cos = treu(ovoide(c, (r, r, r * 0.44), T), ovoide(q(r * 0.60, r * 0.12, 0), (r * 0.86, r * 0.86, r * 2.0), T), k=0.5); cr = [esfera(q(r * x, r * y, r * 0.52), r * k) for x, y, k in ((-0.70, 0.18, 0.20), (-0.60, -0.42, 0.17), (-0.36, 0.66, 0.15), (-0.16, -0.76, 0.14))]
    def pell(V, N):
        L = (V - c) @ T / r; d = np.hypot(L[:, 0] - 0.62, L[:, 1] - 0.12); C = hexa('#fffbe6') + (hexa('#ffdf86') - hexa('#fffbe6')) * st(0.95, 1.45, d + 0.10 * soroll3(V * 0.5, 4))[:, None]; return C + (hexa('#d99a3e') - C) * st(1.40, 1.70, d + 0.08 * soroll3(V * 0.4, 6))[:, None] * 0.8
    g.posa('lluna', rugos(treu(cos, *cr, k=0.25), 0.06, 1.2, 3), LLU, w=1.25, emet=0.62, ombra=0, res=0.16, pell=pell); g.glow(c + T @ A(-r * 0.35, 0, 1), r * 1.75, LL, 0.55); g.glow(c + T @ A(-r * 0.5, 0, 2), r * 0.9, '#fff6d6', 0.35); g.fanal(c + T @ A(r * 0.1, 0, 4), LL, 1.1, 16.0); return q

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=64, y0=48, alt=54.5); dz = tria(pose, q=0, a=0.8, f=-1.6, c=0.5, d=0.5); dy = tria(pose, q=0, a=-0.8, f=-0.6, c=-0.4, d=-0.4); dx = tria(pose, q=0, a=0.8, f=-1.9, c=0.3, d=-0.3); o = A(dx, dy, dz); z = tria(pose, q=0, a=-1.6, f=2.4, c=-0.7, d=0.7)
    # la lluna, a coll, lligada amb corda
    TL = rot((0, 0, 1), tria(pose, q=-24, a=-34, f=-8, c=-27, d=-21)) @ rot((0, 1, 0), 14); cl = A(-5.6, 25.2 + tria(pose, q=0, a=1.0, f=-0.6, c=0.6, d=0.6), -6.6) + o; ql = lluna(g, cl, TL, 12.6)
    botes(g, pose, (2.3, 7.6 + dy, 0), BOT, 1.7, 2.4, 3.4, 4.0, '#3b4660', doblec='#6a5146')
    # l'hàbit blau, ample, amb onades brodades a baix
    tors = U(ovoide(A(0, 14.2, 0) + o, (5.6, 5.4, 4.6)), ovoide(A(0, 9.4, 0) + o * 0.6, (5.6, 3.6, 4.6)), k=1.8)
    G = vestit(U(tors.infla(0.3), *[con(A(2.3 * s, 8.4, 0) + o * 0.4, p * A(1, 0, 1) + A(0, 3.2, 0), 2.5, 3.0) for s, (p, _, _) in zip((-1, 1), peus(pose, 3.4, 4.0))], k=0.8), 12.0 + dy, 2.2, (5.6, 4.6), (10.0, 8.4), (dx * 0.8, dz * 0.8), (-0.4, -0.4), 0.9, 6, nu=66, nv=26, s=6, vent=(z * 2.2, 0, -2), passos=190)
    def onades(V, N): y = V[:, 1]; a = np.arctan2(V[:, 0], V[:, 2]); C = drap(HAB, HAB2, 4)(V, N); k = y - 5.0 - 0.75 * np.abs(np.sin(a * 6.0)); C = np.where((np.abs(k) < 0.34)[:, None], hexa('#cfe6f2'), C); return np.where(((k < -0.34) & (k > -1.0))[:, None], hexa('#4f8fc0'), C)
    g.posa('fald', graella(fina(G, 4, True), True), HAB, rev='#101b33', w=1.2, plec=0.36, pell=onades); g.posa('tors', tors, HAB, w=1.05, res=0.15, pell=drap(HAB, HAB2, 5))
    C = A(0, 11.6, 0) + o * 0.8; corda(g, 'faixa', np.array([C + A(5.9 * np.sin(a), 0.35 * np.sin(2 * a), 4.9 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 49)]), 0.75, CORD, 1.1, w=0.85)
    # la corda que lliga la lluna, creuada al pit
    corda(g, 'cre', corba([ql(-6.6, -3.0, 4.6), A(-5.4, 20.4, 3.8) + o, A(-0.6, 16.0, 6.0) + o, A(4.4, 12.4, 4.4) + o], pas=12), 0.55, CORD, 1.1, w=0.75)
    # el cap: barba blanca de cascada, nas gros i un barret de con enorme
    cc = A(0.6, 21.0, 1.6) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), 3), a=rot((0, 0, 1), -6), f=rot((0, 0, 1), 13), c=rot((0, 0, 1), 0), d=rot((0, 0, 1), 4)) @ rot((0, 1, 0), 6) @ rot((1, 0, 0), tria(pose, q=8, a=9, f=-6, c=10, d=10)); h = lambda *q: cc + T @ A(*q); cap = U(ovoide(h(0, 0.8, 0), (4.6, 4.4, 4.2), T), ovoide(h(0, -0.4, 2.4), (3.4, 2.4, 2.2), T), k=0.8); g.posa('cap', cap, PELL, w=1.0, res=0.13, pell=drap(PELL, PELL2, 3, 0.5)); [g.posa('ore%d' % s, ovoide(h(4.7 * s, 0.2, -0.2), (0.9, 1.6, 1.1), T @ rot((0, 0, 1), -14 * s)), PELL, w=0.9, res=0.1) for s in (-1, 1)]
    g.posa('nas', U(ovoide(h(0.1, 0.0, 5.0), (1.5, 1.3, 1.5), T), con(h(0, 1.8, 4.0), h(0.1, 0.2, 5.0), 0.8, 1.1), k=0.6), '#ee9d78', w=0.95, res=0.1)
    for s in (-1, 1):
        p, n = toca(cap, h(1.95 * s, 1.35, 0), T @ A(0, 0, -1)); g.posa('ull%d' % s, ovoide(p + n * 0.1, (0.62, 0.72 if pose != 'f' else 0.22, 0.3), base(T @ A(0, 1, 0), n)), '#fff6d0', w=0.4, emet=1, res=0.06, ombra=0); g.glow(p + n * 0.7, 2.0, LL, 0.4)
        ce = corba([h(0.7 * s, 2.0 if pose != 'f' else 2.6, 4.4), h(2.2 * s, 2.7, 4.6), h(4.0 * s, 2.2, 3.9), h(5.4 * s, 0.9, 3.2)], pas=6); g.posa('ce%d' % s, tubm(ce, np.interp(np.linspace(0, 1, len(ce)), [0, 0.3, 1], [0.7, 0.95, 0.12]), 8), BAR, w=0.85, pell=drap(BAR, BAR2, 4))
        mu = corba([h(0.3 * s, -1.1, 5.2), h(2.2 * s, -1.6, 5.4), h(4.4 * s, -3.4, 4.4), h(5.8 * s + z * 0.4, -6.4, 3.6)], pas=7); g.posa('mus%d' % s, tubm(mu, np.interp(np.linspace(0, 1, len(mu)), [0, 0.3, 1], [0.9, 1.25, 0.12]), 9), BAR, w=0.95, pell=drap(BAR, BAR2, 5))
    ble = []
    for i, (x, l, zz) in enumerate(((-3.8, 7.0, 2.6), (-2.2, 10.4, 3.6), (-0.6, 13.4, 4.0), (1.0, 12.0, 4.0), (2.6, 9.6, 3.4), (4.0, 6.6, 2.4))): P = corba([h(x * 0.9, -0.8, zz), h(x * 1.12, -0.8 - l * 0.4, zz + 1.2), h(x * 0.9 + z * 0.5 + 0.5 * np.sin(i * 2), -0.8 - l * 0.75, zz + 1.0), h(x * 0.6 + z * 1.2 + 0.8 * np.sin(i * 2.4), -0.8 - l, zz + 1.5)], pas=6); u = np.linspace(0, 1, len(P)); ble.append(tub(list(P[::2]), list(np.interp(u[::2], [0, 0.35, 0.8, 1], [1.5, 1.7, 0.95, 0.15])), k=0.3))
    barba = U(*ble, k=0.35); g.posa('barba', barba, BAR, w=1.1, res=0.14, pell=lambda V, N: hexa(BAR) + (hexa(BAR2) - hexa(BAR)) * st(0.0, 0.45, soroll3(V * A(1.0, 0.25, 0.8), 6) + 0.25 * st(cc[1] - 5, cc[1] - 14, V[:, 1]))[:, None])
    for x, l in ((-1.5, 8.0), (0.3, 10.6), (1.9, 8.4)): g.raya([toca(barba, h(x + 0.3 * np.sin(k * 0.9), -3.0 - k, 0), T @ A(0, 0, -1), 60)[0] for k in np.linspace(0, l * 0.75, 7)], 0.4, marge=1.0)
    # barret de palla, amb un cascavell i una estrella de mar
    bh = h(0, 3.2, -0.2); TB = T @ rot((1, 0, 0), -7) @ rot((0, 0, 1), -4); esb = torn([(0, 0.6), (9.6, -1.5), (10.0, -1.0), (6.2, 1.8), (2.8, 5.2), (0.5, 8.8), (0, 9.0)], bh, TB, ang=lambda a, r, y: 1 + 0.02 * np.sin(a * 5 + 1) * (r > 6) + 0.012 * np.cos(a * 17))
    g.posa('bar', rugos(esb, 0.07, 0.9, 5), PALL, w=1.25, res=0.15, pell=lambda V, N: (lambda L: (lambda a, r: hexa(PALL) + (hexa(PALL2) - hexa(PALL)) * np.clip(st(0.2, 0.9, np.cos(a * 26)) * 0.45 + st(0.35, 0.8, np.sin(r * 3.4)) * 0.5 + st(0.1, 0.45, soroll3(V * 0.5, 3)) * 0.4, 0, 1)[:, None])(np.arctan2(L[:, 0], L[:, 2]), np.hypot(L[:, 0], L[:, 2]) * 1.0))((V - bh) @ TB)); cg = torn([(0, 1.5), (7.0, 1.5), (5.5, 3.3), (0, 3.6)], bh, TB); g.posa('cint', cg, '#a83f3c', w=0.9, res=0.13)
    g.posa('casc', esfera(bh + TB @ A(0, 9.3, 0), 1.0), OR, w=0.85, brill=0.55, res=0.09)
    # la canya, amb un ganxo gros, i una estrella que ha picat
    sh, co, m, d = A(5.4, 16.8, 1.2) + o, *(A(*v) for v in tria(pose, q=((10.6, 12.6, 3.8), (13.0, 14.0, 8.4), (0.20, 1, -0.05)), a=((11.8, 17.0, 1.6), (15.0, 20.4, 5.8), (0.72, 1, 0.12)), f=((11.0, 13.0, 2.0), (14.0, 12.4, 6.0), (0.75, 0.8, 0)), c=((10.4, 12.4, 3.0), (12.6, 13.2, 7.4), (0.26, 1, -0.05)), d=((10.6, 12.8, 4.6), (12.8, 14.4, 9.2), (0.14, 1, -0.05)))); co = co + o; m = m + o; d /= np.linalg.norm(d)
    up = tria(pose, q=19.0, a=14.0, f=14.0); cu = (0.5, 0.1); P = corba([m - d * tria(pose, q=11.5, a=9.0, f=9.0), m, m + d * up * 0.62, m + d * up + A(1.4, 0, 0.3)], pas=12); g.posa('canya', tubm(P, np.linspace(0.85, 0.42, len(P)), 10), '#b98d4e', w=1.0, pell=lambda V, N: np.where((np.abs(np.mod((V - m) @ d + 100, 4.2) - 2.1) < 0.26)[:, None], hexa('#6e4c28'), taques('#c49a58', '#94703c', 1.8, 0.2, 4, 0.1, (0.5, 3, 0.5))(V, N))); pt = P[-1]
    pen = tria(pose, q=0, a=2.6, f=-2.6, c=-1.0, d=1.0); es = pt + A(1.6 + pen, -7.4, 1.0); F_ = corba([pt, pt + A(1.6, -1.6, 0.4), es + A(0, 1.9, 0)], pas=8); g.posa('fil', tubm(F_, 0.15, 6), '#e8eef6', w=0.45); E5 = [(np.sin(a) * r_, np.cos(a) * r_) for a, r_ in zip(np.linspace(0, 2 * np.pi, 11)[:-1], [2.5, 1.15] * 5)]; TE = rot((0, 1, 0), -20) @ rot((0, 0, 1), 10 + pen * 6); g.posa('est', placa(E5[::-1], 0.7, es, TE, r=0.22, bisell=0.7), '#ffe9a0', w=0.95, emet=0.85, ombra=0, res=0.09, pell=lambda V, N: hexa('#fffbe2') + (hexa('#ffc850') - hexa('#fffbe2')) * st(0.6, 2.2, np.linalg.norm(V - es, axis=1))[:, None]); g.glow(es, 5.4, LL, 0.55); g.fanal(es + A(0, 0, 2), LL, 0.5, 7.0)
    wr = puny(g, 'm1', m, d, m - co, PELL2, 0.75, 1.35, ma=-1, w=0.95); maniga(g, 'b1', sh, co, wr, HAB, (2.8, 2.7, 2.6, 3.5), '#101b33', drap(HAB, HAB2, 12))
    # l'altra mà aguanta la corda de la lluna
    sh, co, m = A(-5.4, 17.0, 1.0) + o, *(A(*v) + o for v in tria(pose, q=((-11.0, 13.0, 3.4), (-7.6, 17.4, 7.2)), a=((-11.4, 14.2, 2.6), (-8.4, 18.6, 6.8)), f=((-11.6, 14.0, 2.6), (-9.0, 18.6, 6.4)), c=((-10.8, 13.0, 4.2), (-7.4, 17.0, 8.0)), d=((-11.0, 13.2, 2.4), (-7.8, 17.8, 6.8)))); wr = puny(g, 'm2', m, A(-0.6, 1, 0.2), m - co, PELL2, 0.5, 1.3, w=0.95); maniga(g, 'b2', sh, co, wr, HAB, (2.8, 2.7, 2.6, 3.4), '#101b33', drap(HAB, HAB2, 13))
    return g

NOMS = {'pescallunes': '', 'pescallunes_a': 'a', 'pescallunes_f': 'f', 'pescallunes_c': 'c', 'pescallunes_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
