# El Gegant: un rei de festa major que es va quedar al magatzem. Els corcs se li han menjat mitja cara i fa anys que ningú no el treu a ballar, però ell encara
# balla. A sota les faldilles hi ha els peus del geganter, que no en va sortir mai; per l'espiell de la panxa mira algú.
from peces import *
from mira import Figura, hexa, st

VEL, VEL2, OR, OR2, ERM, PELL, GUIX, BAR, FUS, OS, CAPA = '#7f2b35', '#521c26', '#c99a3f', '#8d6630', '#ddd2bd', '#cf9f80', '#e6dac0', '#2c2327', '#8a6442', '#d8cbb0', '#2f4a48'


def maca(g, m, d, l0, l1, w=0.95):
    """La maça de cerimònia: pal daurat i cap de fulles. m: on l'agafa; d: cap al cap de la maça; l0, l1: el que en queda a cada banda de la mà."""
    B = base(d, (0.3, 0.2, 1)); g.posa('mpal', con(m - d * l0, m + d * l1, 0.62, 0.72), FUS, w=w * 0.9, res=0.13, brill=0.2)
    for k, y in enumerate((-l0 + 0.4, l1 * 0.42, l1 - 0.6)): g.posa('manell%d' % k, torn([(0, -0.5), (0.95, -0.45), (1.12, 0), (0.95, 0.45), (0, 0.5)], m + d * y, B), OR, w=0.65, res=0.1, brill=0.45)
    o = m + d * (l1 + 2.6); g.posa('mcap', torn([(0, -3.0), (1.1, -2.9), (2.3, -1.4), (2.75, 0.4), (2.3, 2.0), (1.0, 2.9), (0, 3.0)], o, B, ang=lambda a, r, y: 1 + 0.09 * np.cos(8 * a)), OR, w=1.05, res=0.13, brill=0.5)
    for i in range(8): a = (i + 0.5) * np.pi / 4; q = lambda y, r: o + B @ A(np.sin(a) * r, y, np.cos(a) * r); g.raya([q(-2.2, 1.75), q(-0.6, 2.6), q(0.6, 2.75), q(2.0, 2.1)], 0.26, marge=0.7)
    g.posa('mpom', ovoide(o + d * 3.5, (0.85, 1.0, 0.85), B), VEL, w=0.7, res=0.1, brill=0.35); return o


def fes(v=0):
    """v: 0, dret i mirant enlloc; 1, ballant, amb els braços que li volen; 2, ferit: cap tort, un braç menys i la llum que se li escapa; 3, ferit i ballant."""
    balla, mal, H_ = v in (1, 3), v in (2, 3), 3.4
    g = Figura(gir=-20, cap=8, U=74 if balla else 50, alt=60, y0=55.5); R = np.random.default_rng(12)
    # --- els peus del geganter
    for s, x, z, a, dy in ((-1, -2.7, 2.6, -16, 0.0), (1, 2.5, 3.6, 20, 0.0)) if not balla else ((-1, -4.0, 2.0, -30, 0.0), (1, 2.2, 5.2, 8, 1.7)):
        Q = rot((0, 1, 0), a) @ rot((1, 0, 0), -22 if dy else 0); p = A(x, dy, z); f = lambda *w: p + Q @ (A(*w) * 0.84); os(g, 'tib%d' % s, f(0.0, 1.5, -0.4), f(-0.1 * s, 6.2, -1.6), 0.62, OS, w=0.7)
        g.posa('peu%d' % s, U(ovoide(f(0, 0.95, 0.3), (1.05, 0.85, 1.5), Q), ovoide(f(0, 0.75, -0.9), (0.8, 0.8, 0.9), Q), k=0.4), OS, w=0.75, res=0.1)
        for i in range(4): u = (i - 1.5) * 0.52; g.posa('dit%d%d' % (s, i), tub([f(u * 0.9, 0.75, 1.3), f(u * 1.25, 0.8, 2.3), f(u * 1.4, 0.34, 3.2)], [0.33, 0.3, 0.24], k=0.1), OS, w=0.55, res=0.08)
    n0 = marca(g)
    # --- capa, per darrere
    cos = U(con((0, 4.0, 0), (0, 21.0 + H_, 0), 7.6, 4.2), ovoide((0, 23.6 + H_, 0), (6.4, 4.8, 4.6)), k=1.6); y1 = 3.2
    G = vestit(cos.infla(0.5), 26.6 + H_, y1 + (4.6 if balla else 0), (7.6, 5.2), (16.5, 12.0) if balla else (11.6, 9.6), (0, -0.4), (0, -1.0) if not balla else (0, -3.4), 1.1, 9, nu=60, nv=30, a0=86, a1=274, s=6, passos=140, terra=2.2, vent=(0, 0, -6) if balla else (0, 0, 0))
    g.posa('capa', graella(esparraca(fina(G, 4), 0.10, 9, 4)), CAPA, rev='#5a2028', w=1.05, plec=0.34)
    # --- faldilles de vellut, amb la sanefa brodada
    sy = 0.0 if not balla else 2.2
    def vellut(V, N):
        a = np.arctan2(V[:, 0], V[:, 2]); y = V[:, 1] - sy + soroll3(V * 0.5, 3) * 0.3; C = np.broadcast_to(hexa(VEL), (len(V), 3)).copy(); r = np.hypot(V[:, 0], V[:, 2]); u = a * 11
        dm = st(0.10, 0.24, np.abs(np.sin(u * 0.5 + 0.6)) * np.abs(np.cos((y + 1.0) * 0.62)) - 0.62) * st(8.4, 9.4, y); C += (hexa('#9a3b41') - C) * dm[:, None]   # el domàs
        ban = st(4.3, 4.45, y) * st(8.0, 7.85, y); C += (hexa(OR2) - C) * ban[:, None]; rom = st(0.02, 0.12, 0.72 - np.abs(((u * 1.15 / np.pi) % 1) - 0.5) * 2.0 - np.abs(y - 6.15) / 1.9) * ban; C += (hexa('#d8ab4c') - C) * rom[:, None]
        for q in (4.3, 8.0): C += (hexa('#e0b858') - C) * (st(0.26, 0.16, np.abs(y - q)))[:, None]
        cor = st(0.36, 0.5, soroll3(V * 0.42, 8)) * 0.65; return C * (1 - cor[:, None] * 0.42)   # rosegat i brut
    G = vestit(cos, 21.4 + H_, 2.9 + sy, (4.7, 4.3), (13.6, 12.0) if balla else (9.9, 9.0), (0, 0), (0.6, 0.4) if balla else (0, 0.4), 1.25 if balla else 0.85, 11, nu=84, nv=34, s=4, passos=150, terra=2.0, vent=(9, 0, 0) if balla else (0, 0, 0)); H = esparraca(fina(G, 4, True), 0.07, 17, 4, True); g.posa('falda', graella(H, True), VEL, rev='#24101a', w=1.15, plec=0.34, pell=vellut)
    # --- davantal brodat, pit i faixa
    ct = 21.2 + H_; lp = 15.0 + H_ - (1.6 if balla else 0); fz = lambda y: 4.55 + 0.25 * max(0.0, ct - y); na, nb = 17, 30; T_ = np.linspace(0, 1, nb); G = np.array([[(3.5 * a * (1 + 0.42 * b) + (1.6 * b * b if balla else 0), ct - lp * b, fz(ct - lp * b) + 0.95 - 0.55 * a * a * (1 + b) + 0.22 * np.sin(a * 5 + b * 6) * b + (1.2 * b * b if balla else 0)) for b in T_] for a in np.linspace(1, -1, na)])
    def brodat(V, N):
        y = V[:, 1]; b = np.clip((ct - y) / lp, 0, 1); x = (V[:, 0] - (1.6 * b * b if balla else 0)) / (3.5 * (1 + 0.42 * b)); C = np.broadcast_to(hexa('#d9c9a2'), (len(V), 3)).copy(); vo = st(0.74, 0.79, np.abs(x)); C += (hexa(OR) - C) * vo[:, None]
        for yc, c1 in ((12.2, '#8c2f38'), (7.6 + sy * 0.6, '#2f5d58')):
            d = np.abs(x) * 1.5 + np.abs(y - yc) / 2.0; C += (hexa(OR2) - C) * st(1.10, 1.02, d)[:, None]; C += (hexa(c1) - C) * st(0.88, 0.80, d)[:, None]; C += (hexa('#e0b858') - C) * st(0.36, 0.28, d)[:, None]
        t = st(0.30, 0.44, soroll3(V * 0.45, 5))[:, None] * 0.5; return C * (1 - 0.4 * t)
    g.posa('davant', graella(esparraca(fina(G, 3), 0.05, 6, 9)), '#d9c9a2', rev='#6a5a42', w=0.95, plec=0.3, pell=brodat)
    e = G[:, -1]
    for i in range(1, na - 1, 2): p = e[i] + A(0, 0.5, 0.1); g.posa('ser%d' % i, U(con(p, p + A(0.05 * (i - 8), -1.5, 0.2), 0.3, 0.42)), OR, w=0.5, res=0.09, brill=0.25)
    # --- l'espiell: una reixeta de llautó a la panxa, i algú a dins
    p = A(0.1, 17.6 + H_ * 0.5, fz(17.6 + H_ * 0.5) + 1.2); B = base((0, 1, -0.28), (0, 0.28, 1)); P = lambda *w: p + B @ (A(*w) * 1.22)
    g.posa('espfons', caixa(P(0, 0, -0.02), (2.4, 1.72, 0.3), 0.12, B), '#12080a', w=0, pla=1, emet=0.9, res=0.1); g.posa('espmarc', treu(caixa(P(0, 0, 0.1), (2.95, 2.22, 0.46), 0.25, B), caixa(P(0, 0, 0.3), (2.24, 1.55, 1.8), 0.12, B)), OR, w=0.8, res=0.1, brill=0.5)
    for s in (-1, 1): g.posa('ullp%d' % s, ovoide(P(0.72 * s, 0.05, 0.34), (0.55, 0.44 if not mal else 0.64, 0.12), B @ rot((0, 0, 1), 10 * s)), '#ffe08a', w=0, emet=1, res=0.05)
    for x in (-1.3, 0.0, 1.3): g.posa('bar%d' % (x * 10), con(P(x, -1.35, 0.42), P(x, 1.35, 0.42), 0.15, 0.15), OR2, w=0.45, res=0.07, brill=0.3)
    g.fanal(P(0, -0.3, 2.4), '#ff9a3a', 0.55, 4.0); g.glow(P(0, 0, 0.6), 4.6, '#ff8a2a', 0.42)
    n1 = marca(g)
    g.posa('pit', ovoide((0, 23.2, 0.2), (6.3, 4.9, 4.8)), VEL, w=1.0, res=0.18)
    g.posa('faixa', torn([(0, -1.0), (5.35, -1.0), (5.55, 0), (5.35, 1.0), (0, 1.0)], (0, 20.6, 0.2)).escala((1, 1, 0.94), (0, 20.6, 0.2)), OR2, w=0.8, res=0.15, brill=0.25)
    # --- coll d'ermini, amb les cuetes negres, i el collar
    coll = treu(U(ovoide((0, 25.6, -0.1), (8.5, 2.5, 6.3)), ovoide((0, 24.4, 2.4), (6.6, 2.0, 4.3)), k=1.4), con((0, 24, 0.4), (0, 32, 0.4), 2.7, 3.4)); g.posa('ermini', rugos(coll, 0.16, 0.9, 6), ERM, w=1.05, res=0.15)
    for i, (a, y) in enumerate([(a, y) for y, L in ((26.9, (-66, -38, 30, 62)), (25.2, (-84, -52, -18, 16, 50, 82)), (23.6, (-40, -8, 26))) for a in L]):
        r = np.radians(a); q, n = toca(coll, (0, y, 0.4), A(-np.sin(r), 0, -np.cos(r))); d = A(0.12 * np.sin(r), -1, 0.1); g.posa('cua%d' % i, con(q + n * 0.02, q + n * 0.12 + d * 0.95, 0.30, 0.08), '#2a2226', w=0, res=0.07)
    C_ = corba([(-5.4, 25.2, 4.2), (-3.4, 22.8, 6.0), (0.1, 21.9, 6.9), (3.5, 22.9, 6.0), (5.4, 25.3, 4.1)], pas=8)
    for i in range(0, len(C_), 3): q, n = toca(U(coll, ovoide((0, 23.2, 0.2), (6.3, 4.9, 4.8))), C_[i], A(0, 0, -1)); g.posa('col%d' % i, ovoide(q + n * 0.25, (0.62, 0.62, 0.36), base((0, 1, 0), n)), OR, w=0.6, res=0.09, brill=0.5)
    q = A(0.1, 21.2, 6.3); g.posa('medalla', torn([(0, -0.3), (1.25, -0.3), (1.35, 0), (1.25, 0.3), (0, 0.3)], q, base((0, 0.2, 1), (0, 1, 0))), OR, w=0.7, res=0.1, brill=0.5); g.posa('medg', ovoide(q + A(0, 0.05, 0.35), (0.6, 0.6, 0.3)), '#3f9a94', w=0.45, res=0.07, brill=0.6)
    # --- mànigues i mans de cartró
    def maniga(s, P, r=(2.7, 2.5, 2.15), fora=False):
        g.posa('man%d' % s, rugos(tub([A(*q) for q in P], list(r), k=0.8), 0.12, 2.2, 4 + s), VEL, w=1.05, res=0.17); d = A(*P[-1]) - A(*P[-2]); d /= np.linalg.norm(d); B = base(d, (0, 0.2, 1)); g.posa('puny%d' % s, torn([(1.2, -1.2), (2.6, -1.1), (2.85, 0.5), (2.5, 1.0), (1.2, 1.0)], A(*P[-1]), B), ERM, w=0.8, res=0.13)
        g.posa('gal%d' % s, torn([(1.2, -0.3), (2.75, -0.3), (2.85, 0), (2.75, 0.3), (1.2, 0.3)], A(*P[-1]) - d * 1.4, B), OR, w=0.6, res=0.12, brill=0.4); return A(*P[-1]), d
    if balla:
        w1, d1 = maniga(-1, [(-6.6, 25.0, 0.4), (-11.0, 26.4, 1.6), (-15.6, 27.0, 3.0)]); m = w1 + d1 * 2.9; dm = A(-0.99, 0.12, 0.16); dm /= np.linalg.norm(dm); maca(g, m, dm, 2.6, 7.6); puny(g, 'ma1', m, dm, d1 + A(0, -0.35, 0.3), PELL, 0.72, 1.5, ma=1, w=0.85)
        if not mal: w2, d2 = maniga(1, [(6.6, 25.0, -0.2), (11.4, 27.2, -0.6), (16.2, 26.6, 0.4)]); ma(g, 'ma2', w2 + d2 * 0.6, d2 + A(0, -0.28, 0.1), (0.1, 0.5, 1), PELL, 1.5, 0.24, 15, w=0.85, res=0.13)
    else:
        w1, d1 = maniga(-1, [(-6.9, 24.8, 0.6), (-9.6, 19.6, 1.2), (-10.6, 14.6, 3.4)]); m = w1 + d1 * 2.6; dm = A(-0.17, -1, 0.10); dm /= np.linalg.norm(dm); maca(g, m, dm, 5.0, 4.9 + H_); puny(g, 'ma1', m, -dm, d1 * 0.4 + A(-0.1, -0.1, 0.9), PELL, 0.7, 1.45, ma=1, w=0.85)
        if not mal: w2, d2 = maniga(1, [(6.9, 24.8, 0.4), (10.0, 19.8, 0.8), (10.8, 14.2, 2.4)]); ma(g, 'ma2', w2 + d2 * 0.5, d2 + A(0.04, 0, 0.14), (0.45, 0.1, 1), PELL, 1.55, 0.30, 9, w=0.85, res=0.13, polze=-1)
    if mal:   # el braç li ha caigut: màniga estripada, el pal de dins i un filferro
        sh, co = (A(6.9, 24.8, 0.4), A(9.6, 20.4, 1.0)) if not balla else (A(6.6, 25.0, -0.2), A(11.4, 27.0, -0.4)); d = co - sh; d /= np.linalg.norm(d); g.posa('man1', rugos(tub([sh, co], [2.7, 2.3], k=0.6), 0.12, 2.2, 5), VEL, w=1.05, res=0.17); g.posa('pal2', cares(con(co, co + d * 3.4, 0.6, 0.42), 0.6, 0.12, 4), FUS, w=0.8, res=0.11)
        for i in range(7): a = i * 0.9; B = base(d, (0, 0, 1)); q = co + d * 1.2 + B @ A(np.sin(a) * 2.0, 0, np.cos(a) * 2.0); g.posa('esq%d' % i, con(q - d * 0.6, q + d * R.uniform(0.9, 2.4) + A(0, -0.4, 0.1), 0.85, 0.08), VEL if i % 2 else VEL2, w=0.65, res=0.11)
        g.posa('fil', tubm(corba([co + d * 2.0, co + d * 4.0 + A(0.9, 0, 0.6), co + d * 5.4 + A(0.2, 0, 1.2), co + d * 6.6 + A(1.2, 0, 0.4)], pas=9), 0.13, 6), '#5b5452', w=0.45)
    # --- cap de cartró pedra
    nh = marca(g); c = A(0.2, 33.6, 1.0); T = rot((0, 0, 1), -5) @ rot((0, 1, 0), -11) @ rot((1, 0, 0), 6); q = lambda *w: c + T @ A(*w); g.posa('collet', con((0, 25.6, 0.4), (0.1, 30.0, 0.6), 2.5, 2.4), PELL, w=0.8, res=0.15)
    cap = U(ovoide(q(0, 0.6, -0.2), (5.3, 5.6, 5.2), T), ovoide(q(0, -2.6, 1.4), (4.2, 3.4, 4.0), T), k=1.2); cap = U(cap, *[ovoide(q(2.5 * s, -0.9, 3.6), (1.7, 1.35, 1.3), T) for s in (-1, 1)], con(q(-2.6, 2.1, 4.3), q(2.6, 2.1, 4.3), 0.8, 0.8), k=0.8)
    nas = U(con(q(0, 1.9, 4.9), q(0.05, -0.5, 6.9), 0.7, 1.0), ovoide(q(0.05, -0.75, 6.6), (1.15, 0.95, 1.2), T), ovoide(q(-0.95, -0.9, 5.8), (0.7, 0.6, 0.8), T), ovoide(q(1.05, -0.9, 5.8), (0.7, 0.6, 0.8), T), k=0.5); cap = U(cap, nas, k=0.5)
    k = 1.28 if mal else 1.0; fo = cares(rugos(U(ovoide(q(2.75, 1.5, 4.4), A(2.05, 2.35, 3.4) * k, T), ovoide(q(3.5, -0.9, 3.4), A(1.6, 1.8, 3.0) * k, T), k=0.6), 0.35, 0.9, 5), 1.0, 0.3, 7); buit = cap.infla(-0.62)
    def cartro(V, N):
        L = (V - c) @ T; C = np.broadcast_to(hexa(PELL), (len(V), 3)).copy(); C += (hexa('#b9604f') - C) * (0.6 * st(1.9, 0.9, np.hypot(L[:, 0] + 2.7, L[:, 1] + 1.0)) * (L[:, 2] > 1))[:, None]   # la galta pintada
        n = soroll3(V * 0.62, 4) * 0.7 + soroll3(V * 1.7, 6) * 0.3; C += (hexa(GUIX) - C) * st(0.26, 0.31, n)[:, None]; vo = st(0.55, 0.15, fo(V.astype(f4))); C += (hexa(GUIX) - C) * vo[:, None]   # on ha saltat la pintura es veu el guix
        fi = st(-0.10, -0.2, cap(V.astype(f4)))[:, None]; return C * (1 - fi) + hexa('#8a6a4a') * fi
    g.posa('cap', treu(cap, buit, fo), PELL, w=1.1, res=0.12, rev='#2a1712', pell=cartro, brill=0.18)
    g.posa('dins', ovoide(q(0.6, 0.2, -1.0), (3.9, 4.3, 3.2), T), '#5e2c12', w=0, emet=1, res=0.2, pell=lambda V, N: (lambda t: np.array([1.0, 0.70, 0.28]) * (1 - t) + np.array([0.42, 0.13, 0.05]) * t)(st(0.6, 3.6, np.linalg.norm((V - q(2.6, 0.2, 2.0)) * A(1, 1, 0.7), axis=1))[:, None]))
    for i, (a0, a1) in enumerate((((1.2, 4.6, 2.0), (4.4, -2.0, 1.6)), ((0.8, 0.6, 2.6), (5.2, 1.6, 1.4)), ((1.4, -2.0, 2.2), (5.0, -0.6, 1.6)))): g.posa('llata%d' % i, caixa((q(*a0) + q(*a1)) / 2, (0.42, np.linalg.norm(A(*a1) - A(*a0)) / 2, 0.22), 0.08, base(q(*a1) - q(*a0), T @ A(0.4, 0, 1))), FUS, w=0.6, res=0.1)
    g.fanal(q(2.8, 0.8, 4.2), '#ffa040', 0.9, 4.6); g.glow(q(3.0, 0.9, 4.2), 5.6 * k, '#ff8a2a', 0.42); g.glow(q(2.8, 0.6, 3.6), 2.8 * k, '#ffc264', 0.45)
    for i, (x, y) in enumerate(((-3.4, -2.2), (-1.0, 3.4), (-4.2, 1.6), (-2.9, 3.5), (0.9, 2.9), (-1.9, -1.9))): p_, n_ = toca(cap, q(x, y, 0), T @ A(0, 0, -1)); g.posa('corc%d' % i, ovoide(p_, (0.17 + 0.05 * (i % 2), 0.17 + 0.05 * (i % 2), 0.1), base(T @ A(0, 1, 0), n_)), '#2a1a16', w=0, pla=1, res=0.05)
    # l'ull pintat, que no mira ningú, i la cella
    p_, n_ = toca(cap, q(-2.05, 0.85, 0), T @ A(0, 0, -1)); B = base(T @ A(0, 1, 0), n_ + T @ A(-0.1, 0, 0.7)); u = lambda *w: p_ + B @ A(*w)
    g.posa('ull', ovoide(u(0, 0, 0.0), (1.45, 1.22, 0.42), B), '#efe6d0', w=0.7, res=0.07, brill=0.3, omb=0.5); g.posa('iris', ovoide(u(-0.22, 0.05, 0.34), (0.60, 0.64, 0.16), B), '#3d5a52', w=0.4, res=0.05); g.posa('nina', ovoide(u(-0.22, 0.05, 0.46), (0.24, 0.27, 0.1), B), '#140e10', w=0, pla=1, res=0.04); g.posa('lluu', esfera(u(0.05, 0.36, 0.52), 0.17), '#fff6e2', w=0, emet=1, res=0.04)
    g.posa('parp', comu(ovoide(u(0, 0.05, 0.0), (1.65, 1.42, 0.62), B), pla(u(0, 0.88, 0), B @ A(0.08, -1, 0))), '#b98469', w=0.75, res=0.07)
    g.posa('cella1', tubm(corba([q(-4.3, 2.0, 3.6), q(-2.9, 3.35, 5.0), q(-1.0, 2.7, 5.7)], pas=8), np.interp(np.linspace(0, 1, 17), [0, 0.5, 1], [0.22, 0.62, 0.46]), 9), BAR, w=0.6)
    if not mal: g.posa('cella2', tubm(corba([q(0.9, 2.75, 5.7), q(1.6, 3.2, 5.6), q(2.0, 3.5, 5.3)], pas=6), np.interp(np.linspace(0, 1, 13), [0, 1], [0.46, 0.3]), 9), BAR, w=0.55)
    # barba, bigoti i cabells, tallats a la fusta
    bar = U(ovoide(q(0, -5.0, 2.6), (4.3, 3.0, 3.2), T), ovoide(q(0, -7.4, 3.2), (3.0, 2.4, 2.4), T), *[ovoide(q(3.9 * s, -3.0, 1.6), (1.4, 2.6, 2.2), T) for s in (-1, 1)], k=1.0); bar = treu(bar, ovoide(q(0, -3.35, 5.6), (1.75, 0.85, 1.5), T), k=0.2); g.posa('barba', bar, BAR, w=1.0, res=0.14)
    for i, (x, y, l, dx) in enumerate(((-3.2, -5.4, 3.0, -0.8), (-1.6, -6.4, 3.9, -0.3), (0.1, -6.8, 4.5, 0.2), (1.8, -6.3, 3.8, 0.5), (3.3, -5.2, 3.0, 1.0))): g.posa('rinx%d' % i, tubm(corba([q(x, y + 1.6, 4.9 - 0.12 * x * x), q(x + dx * 0.5, y - l * 0.3, 5.7 - 0.12 * x * x), q(x + dx, y - l * 0.72, 5.1 - 0.1 * x * x), q(x + dx * 1.6 + 0.5, y - l, 5.6 - 0.1 * x * x)], pas=7), np.interp(np.linspace(0, 1, 22), [0, 0.4, 1], [0.95, 0.85, 0.16]), 9), BAR, w=0.75)
    g.posa('llavi', ovoide(q(0, -3.75, 5.0), (1.5, 0.5, 0.9), T), '#a5443f', w=0.55, res=0.09, brill=0.25); g.posa('dentg', caixa(q(0, -3.05, 5.15), (1.35, 0.34, 0.4), 0.12, T), '#e6dcc2', w=0.5, res=0.08); [g.raya([q(x, -3.4, 5.6), q(x, -2.7, 5.6)], 0.2, marge=0.6) for x in (-0.8, -0.3, 0.25, 0.8)]
    for s in (-1, 1): P = corba([q(0.15 * s, -1.75, 6.4), q(1.9 * s, -2.5, 6.0), q(4.0 * s, -2.3, 4.8), q(5.5 * s, -0.7, 4.4), q(5.0 * s, 0.35, 4.6)], pas=8); g.posa('bigoti%d' % s, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.3, 0.7, 1], [0.7, 0.98, 0.55, 0.1]), 10), '#3a2d2f', w=0.85)
    for s in (-1, 1):
        for i, (x, z, l) in enumerate(((4.9, 1.0, 6.4), (5.3, -1.0, 7.4), (4.6, -3.0, 7.8))): g.posa('cab%d%d' % (s, i), tubm(corba([q(x * s, 2.6, z), q((x + 0.7) * s, 0.0, z), q((x + 0.1) * s, 2.4 - l * 0.7, z), q((x + 1.0) * s, 2.4 - l, z + 0.2), q((x + 0.6) * s, 3.2 - l, z + 0.8)], pas=6), np.interp(np.linspace(0, 1, 25), [0, 0.5, 1], [1.25, 1.2, 0.3]), 10), BAR, w=0.8)
    # --- corona, amb una fulla de menys
    nc = marca(g); K = lambda *w: q(*(A(*w) + A(0, 4.1, -0.3))); TT = T; g.posa('gorra', ovoide(K(0, 1.7, 0), (4.6, 3.0, 4.6), TT), VEL, w=0.85, res=0.16)
    g.posa('cercol', torn([(4.4, -0.95), (5.35, -0.95), (5.6, -0.6), (5.45, 0.0), (5.6, 0.65), (5.4, 1.0), (4.4, 1.0)], K(0, 0, 0), TT), OR, w=0.95, res=0.14, brill=0.5)
    for i in range(9):
        a = i * 2 * np.pi / 9 + 0.18; d = TT @ A(np.sin(a), 0.16, np.cos(a)); o = K(np.sin(a) * 5.35, 0.75, np.cos(a) * 5.35); up = TT @ A(np.sin(a) * 0.2, 1, np.cos(a) * 0.2); B = base(up, d)
        if i == 1 or (mal and i in (0, 2)): g.posa('pt%d' % i, placa([(-1.1, 0), (1.1, 0), (0.7, 0.9), (0.1, 0.5), (-0.6, 1.2)], 0.3, o, B, r=0.06), OR, w=0.7, res=0.1, brill=0.4); continue
        g.posa('pt%d' % i, placa([(-1.55, 0), (1.55, 0), (0.95, 1.5), (0.42, 3.5), (-0.42, 3.5), (-0.95, 1.5)] if i % 2 else [(-1.5, 0), (1.5, 0), (0.8, 1.6), (-0.8, 1.6)], 0.34, o, B, r=0.08, suau=True), OR, w=0.85, res=0.1, brill=0.5); g.posa('bl%d' % i, esfera(o + up * (4.0 if i % 2 else 2.0), 0.62 if i % 2 else 0.5), OR, w=0.65, res=0.08, brill=0.6); g.posa('gm%d' % i, ovoide(K(np.sin(a) * 5.6, 0.0, np.cos(a) * 5.6), (0.62, 0.55, 0.32), base(TT @ A(0, 1, 0), d)), ('#3f9a94', '#b23a44', '#5a6fb0')[i % 3], w=0.5, res=0.07, brill=0.7)
    puja = lambda *w: A(*w) + A(0, H_, 0); mou(g, n1, np.eye(3), (0, 0, 0), (0, H_, 0))
    if mal: mou(g, nc, rot((0, 0, 1), -14) @ rot((1, 0, 0), 8), puja(*K(0, 0, 0)), (0.6, -0.5, 0.3)); mou(g, nh, rot((0, 0, 1), -17) @ rot((1, 0, 0), 9), (0, 27.0 + H_, 0), (0.6, -0.4, 0.6))
    if balla: mou(g, nh, rot((0, 0, 1), 9), (0, 27.0 + H_, 0)); mou(g, n0, rot((0, 0, 1), -6) @ rot((1, 0, 0), 3), (0, 3.0, 0))
    return g


NOMS = {'gegant': 0, 'gegant_a': 1, 'gegant_ferit': 2, 'gegant_ferit_a': 3}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
