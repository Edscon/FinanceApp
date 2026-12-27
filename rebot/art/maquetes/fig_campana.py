# El cavaller de la campana: es va posar la campana del seu poble i li va treure el batall perquè no toqués mai més. S'hi recolza, cansat, i vigila.
import numpy as np, sys
from maq import *
from mira import Figura
from peces import *

def fes(v=0):
    g = Figura(gir=-30, cap=8)
    BR, BR2, FE, FE2, ROIG, CUIR = '#56786f', '#a07d4c', '#77706e', '#5f5a5c', '#8b3530', '#755544'
    # --- campana: inclinada, li cau sobre els ulls
    T = rot((1, 0, 0), 13) @ rot((0, 0, 1), -5); O = A(0.1, 16.2, 1.2)
    ext = [(0, 13.6), (2.2, 13.5), (3.6, 13.0), (4.5, 12.0), (4.95, 10.4), (5.15, 8.4), (5.5, 6.2), (6.2, 4.1), (7.2, 2.5), (8.5, 1.25), (9.0, 0.45), (8.85, -0.1), (8.2, -0.1), (7.6, 0.6), (6.4, 2.2), (5.3, 4.4), (4.6, 7.0), (4.3, 10.0), (3.6, 11.8), (0, 12.4)]
    camp = torn(ext, O, T, suau=False)
    # esquerda: surt de la vora, s'obre a l'alçada de l'ull i s'acaba prima
    fr = rot((0, 1, 0), -13)
    z = [(-0.35, -1.0), (0.85, -1.0), (1.1, 0.9), (0.55, 2.1), (1.35, 3.0), (2.15, 4.5), (1.25, 5.3), (0.95, 6.4), (1.5, 7.6), (0.95, 8.7), (1.3, 10.6), (0.45, 8.8), (0.6, 7.5), (-0.15, 6.5), (-0.3, 5.7), (-1.75, 5.2), (-1.15, 3.9), (-0.45, 3.0), (-0.9, 1.9)]
    if v: z = [(x * 2.0 + 0.25, y * 1.16) for x, y in z]   # ferit (fig_ferits.py): l'esquerda s'ha obert, i a la vora n'hi falta un tros
    tall = placa(z, 9, O + T @ fr @ A(0, 0, 9.5), T @ fr, r=0.02); osca = U(*[esfera(O + T @ A(8.8 * np.sin(q), 0.0, 8.8 * np.cos(q)), r) for q, r in ((-1.15, 0.62), (0.62, 0.5), (0.75, 0.36))])
    if v: F2 = T @ rot((0, 1, 0), 52); osca = U(osca, placa([(-3.6, -2), (3.4, -2), (2.9, 0.8), (1.9, 1.9), (2.3, 3.4), (0.7, 2.6), (0.1, 4.4), (-0.9, 2.5), (-2.3, 2.9), (-2.4, 1.0)], 7, O + F2 @ A(0, 0, 9.5), F2, r=0.02))
    camp = rugos(treu(camp, tall, osca), 0.1, 2.4, 5)
    pat = taques('#52766d', '#87764f', 2.6, 0.24, 8, 0.05, (0.8, 2.2, 0.8), lambda V, N: 0.42 * np.exp(-((((V - O) @ T)[:, 1] - 0.2) / 0.75) ** 2))
    g.posa('campana', camp, BR, res=0.12, rev='#1c1a22', w=1.2, brill=0.12, pell=pat)
    q = lambda x, y, z_: O + T @ A(x, y, z_)
    for r, y, h in ((5.32, 7.2, 0.26), (5.05, 9.6, 0.22), (7.5, 2.25, 0.28)):
        g.posa('cordo%d' % int(y), treu(torn([(r - 0.5, y - h), (r + 0.12, y - h), (r + 0.32, y), (r + 0.08, y + h), (r - 0.5, y + h)], O, T), tall), BR, res=0.12, w=0.5, pell=pat)
    for i, a in enumerate(np.linspace(-170, 170, 19)):
        if abs(a + 13) < 17: continue
        sa = np.radians(a); b = np.radians(a + 5); f = lambda t, y: q((5.02 + 0.1) * np.sin(t), y, (5.02 + 0.1) * np.cos(t))
        g.raya([f(sa, 7.85), f(b, 8.5), f(sa, 9.05)], 0.27)
    # nanses: la corona
    for i in range(4):
        a = np.radians(20 + 90 * i); d = A(np.sin(a), 0, np.cos(a)); p = [q(*(d * k + A(0, y, 0))) for k, y in ((1.7, 12.9), (2.75, 14.2), (2.7, 15.5), (1.6, 16.5), (0.3, 16.6))]
        g.posa('nansa%d' % i, tubm(corba(p, pas=7), np.linspace(0.66, 0.56, 29), 12), BR2, w=0.85, brill=0.25)
    g.posa('pom', con(q(0, 12.8, 0), q(0, 16.4, 0), 0.95, 0.8), BR2, w=0.8)
    # el que hi ha a dins: foscor i un ull
    g.posa('dins', ovoide(q(0, 5.6, 0.2), (4.1, 5.4, 4.1), T), '#0d0b10', w=0, pla=1)
    F = T @ fr; e = O + F @ A(0.25, 4.45, 4.35)
    g.posa('ull', placa([(-1.35, -0.15), (-0.5, 0.36), (0.5, 0.42), (1.3, 0.75), (0.95, -0.05), (0.25, -0.42), (-0.55, -0.4)], 0.2, e, F @ rot((0, 0, 1), 8), r=0.05), '#ffb14e', w=0, emet=1, res=0.07)
    g.posa('nina', ovoide(e + F @ A(0.12, 0.02, 0.18), (0.24, 0.36, 0.14), F), '#fff0c4', w=0, emet=1, res=0.07)
    g.fanal(e + F @ A(0, 0.2, 0.5), '#ff6a1c', 1.15, 2.6); g.glow(e, 5.0, '#ff5a14', 0.5); g.glow(e, 1.9, '#ffb35a', 0.5)
    # --- cos
    pit = U(ovoide((0, 12.4, 0.2), (6.3, 5.6, 5.4)), ovoide((0, 13.4, 2.2), (4.6, 4.2, 4.2)), k=2.0); pit = treu(pit, pla((0, 8.1, 0), (0, 1, 0))); g.posa('pit', cares(pit, 1.6, 0.06), FE, res=0.17, brill=0.16)
    g.raya([(0.0, 16.0, 5.6), (0.1, 14, 6.6), (0.0, 11.5, 6.4), (0.1, 8.8, 5.2)], 0.4, marge=0.8)
    for i, (r, y) in enumerate(((5.9, 8.7), (6.5, 7.4), (7.0, 6.1))):
        g.posa('falda%d' % i, torn([(r - 0.9, y + 0.7), (r - 0.25, y + 0.65), (r + 0.25, y - 1.0), (r + 0.05, y - 1.1), (r - 0.9, y - 0.5)], (0, 0, 0.1)).escala((1, 1, 0.9)), FE2 if i % 2 else FE, w=0.8, brill=0.14, res=0.16)
    # faldó de drap estripat
    u = np.linspace(-1, 1, 15); v = np.linspace(0, 1, 16); G = np.array([[(2.3 * a * (1 + 0.15 * b), 8.4 - 7.2 * b + 0.5 * np.sin(a * 9) * b, 6.55 + 0.9 * b + 0.35 * np.sin(a * 5 + b * 2) * b) for b in v] for a in u])
    g.posa('drap', graella(esparraca(fina(G, 5), 0.3, 5, 4)), ROIG, rev='#4a1d22', w=0.85, plec=0.42)
    # la corda de la campana li fa de cinturó
    t = np.linspace(-np.pi, np.pi, 80); corda(g, 'corda', np.c_[6.35 * np.sin(t), 8.75 + 0.35 * np.sin(t + 0.6), 0.1 + 5.75 * np.cos(t)], 0.62, '#a58a63', w=0.55)
    p0 = A(-3.4, 8.4, 5.4); corda(g, 'cap', corba([p0, p0 + A(-0.3, -1.6, 0.9), p0 + A(0.1, -3.4, 1.0), p0 + A(-0.2, -5.0, 1.2)], pas=10), 0.55, '#a58a63', w=0.5); g.posa('nus', cares(ovoide(p0 + A(0, 0.1, 0.4), (1.05, 0.95, 0.8)), 0.6, 0.1), '#a58a63', w=0.65)
    for i, (dx, dz) in enumerate(((-0.55, 0.1), (0.0, 0.35), (0.5, 0.0))): g.posa('flo%d' % i, tub([p0 + A(-0.2, -4.8, 1.2), p0 + A(-0.2 + dx, -6.3 - 0.2 * i % 2, 1.2 + dz)], [0.3, 0.1]), '#a58a63', w=0.45, res=0.1)
    # --- cames
    for s, a, z_ in ((-1, -30, -0.6), (1, 24, 1.8)):
        t = bota(g, 'bota%d' % s, (3.2 * s, 0, z_), a, FE2, 1.25, 2.6, punta=1.0); g.posa('cama%d' % s, con(t, (2.9 * s, 7.4, 0.2), 1.75, 2.1), FE, w=0.9, brill=0.12)
    # --- el batall: li fa de bastó
    b0, b1 = A(4.4, 3.7, 10.2), A(1.6, 17.2, 9.4); d = b1 - b0; d /= np.linalg.norm(d)
    g.posa('barra', con(b0, b1, 0.62, 0.5), FE2, w=0.85, brill=0.2)
    g.posa('bola', U(cares(ovoide(b0, (3.0, 3.1, 3.0)), 1.4, 0.05, 7), con(b0 - d * 2.4, b0 - d * 3.0, 1.15, 1.0), k=0.5), FE2, brill=0.22, w=1.05, pell=taques('#5a565c', '#7a5442', 1.7, 0.3, 4, 0.05))
    an2 = base(d, (1, 0, 0)); g.posa('anella', S(lambda P: np.hypot(np.hypot(*(((P - (b1 + d * 1.2).astype(f4)) @ an2.astype(f4))[:, :2].T)) - 1.05, ((P - (b1 + d * 1.2).astype(f4)) @ an2.astype(f4))[:, 2]) - 0.36, b1 - 2.6, b1 + 3.2), FE2, w=0.8, brill=0.2)
    # mans, una sobre l'altra
    m1 = b0 + d * 11.6; m2 = b0 + d * 8.4
    c1 = puny(g, 'ma1', m1, d, m1 - A(-7.6, 11.5, 4.6), CUIR, 0.52, 1.12, guant=FE, ma=1, w=0.8)
    c2 = puny(g, 'ma2', m2, d, m2 - A(8.0, 9.6, 5.0), CUIR, 0.54, 1.12, guant=FE, ma=-1, w=0.8)
    for s, c in ((-1, c1), (1, c2)):
        sh = A(6.3 * s, 14.4, 0.4); co = A(8.0 * s, 10.2, 3.6)
        g.posa('brac%d' % s, tub([sh, co], [1.9, 1.6]), CUIR, w=0.85); g.posa('avant%d' % s, tub([co, c + (co - c) * 0.12], [1.62, 1.25]), FE, w=0.85, brill=0.14)
        g.posa('colze%d' % s, ovoide(co + A(0.35 * s, 0, 0.2), (1.9, 1.9, 1.9)), FE2, w=0.8, brill=0.2)
        for i in range(3):
            y = 15.6 - i * 1.35; g.posa('esp%d%d' % (s, i), closca(treu(ovoide((5.9 * s + 0.35 * i * s, y, 0.4), (3.1 - 0.12 * i, 2.5, 3.5 - 0.15 * i), rot((0, 0, 1), -24 * s)), pla((0, y - 1.15, 0), (0, 1, 0))), 0.4), FE if i % 2 == 0 else FE2, w=0.8, brill=0.16, rev='#2a2830')
    # --- capa estripada, penja del coll i arrossega
    nu, nv = 34, 26; Gc = np.zeros((nu, nv, 3))
    for i in range(nu):
        a = np.radians(-112 + 224 * i / (nu - 1)); 
        for j in range(nv):
            t = j / (nv - 1); r = 5.6 + 3.0 * t; Gc[i, j] = (np.sin(a) * r, 16.6 - 16.2 * t, -np.cos(a) * r - 0.5 - 1.6 * t)
    fx = np.zeros((nu, nv), bool); fx[:, 0] = True
    cos = U(pit, con((-3.2, 1, -0.6), (-2.9, 8, 0.2), 1.9, 2.3), con((3.2, 1, 1.8), (2.9, 8, 0.2), 1.9, 2.3), ovoide((0, 8, 0), (7.2, 3, 6.4)), ovoide((-6.2, 15, 0.4), (3.3, 2.7, 3.7)), ovoide((6.2, 15, 0.4), (3.3, 2.7, 3.7)), k=0.8)
    Gc = roba(Gc, fx, cos, vent=(-9, 0, -4), passos=220, dobla=0.02)
    m = graella(esparraca(fina(Gc, 5), 0.22, 8, 6))
    g.posa('capa', m, ROIG, rev='#4a1d22', w=0.95, plec=0.34)
    # el temps: talls i esquerdes a la tinta
    for P, w, de in (([(-5.4, -23.2), (-4.6, -22.5), (-4.9, -21.6), (-4.1, -20.9)], 0.3, 'campana'), ([(-0.6, -28.6), (0.3, -28.3)], 0.26, 'campana'), ([(-8.6, -18.6), (-7.7, -18.9)], 0.26, 'campana'), ([(-6.6, -20.2), (-6.0, -19.6)], 0.24, 'campana')): g.tinta(P, w, de, corba=0)
    return g

NOMS = {'cavaller': 0}
if __name__ == '__main__': fes().fes('cavaller')
