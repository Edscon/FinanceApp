# L'Astròloga: va llegir al cel el dia exacte que s'apagaria tot. Hi va posar data, va fer la maleta i va sortir a canviar-ho.
import sys
from heroi import *
NIT, NIT2, NIT3, LIL, LIL2, OR, OR2, OR3, PELL, PELL2, CAB, CAB2, CAB3, LL, LLB, EST, IVO, IVO2, VEL, VEL2 = '#2e3a78', '#141736', '#5564b0', '#7a5ab8', '#38265c', '#e0b050', '#80522c', '#ffe9ae', '#7a4c40', '#472a30', '#dfe6fb', '#7f8bc4', '#ffffff', '#ffd66a', '#fff0b8', '#8fc8ff', '#efe6d2', '#a3948c', '#a7b2ee', '#4c5698'
dor = taques(OR, OR2, 1.7, 0.18, 5)

def nit(s, y0=0.0, y1=24.0):
    """La roba és el cel: fosca a dalt, lila cap a la vora, i plena d'estels de debò."""
    def f(V, N):
        t = st(y1 * 0.75, y0, V[:, 1])[:, None]; C = drap(NIT, NIT2, s, 0.45, -0.05, 0.45)(V, N); C = C + (drap(LIL, LIL2, s + 2, 0.5, -0.05, 0.45)(V, N) - C) * t; b = soroll3(V * 0.22, s + 9); C = C + (hexa('#8f7ae0') - C) * (st(0.18, 0.42, b) * 0.35)[:, None]
        q = np.floor(V * 0.62); h = np.abs(np.sin(q @ np.array([12.9898, 78.233, 37.719]) + s) * 43758.5453) % 1; c = (q + 0.5) / 0.62 + (np.stack([(h * 17) % 1, (h * 31) % 1, (h * 7) % 1], 1) - 0.5) * 0.7; d = np.linalg.norm(V - c, axis=1); r = 0.20 + 0.30 * ((h * 91) % 1); return np.where(((h > 0.50) & (d < r))[:, None], hexa('#fff4c8'), C)
    return f

def estel(g, nom, c, r, col=LL, B=None, em=1.0, w=0.7): B = B if B is not None else np.eye(3); g.posa(nom, placa([((r if i % 2 == 0 else r * 0.36) * np.cos(np.pi / 2 + np.pi * i / 4), (r if i % 2 == 0 else r * 0.36) * np.sin(np.pi / 2 + np.pi * i / 4)) for i in range(8)], r * 0.32, c, B, r=0.05, bisell=r * 0.12), col, w=w, emet=em, ombra=0, res=max(0.05, r * 0.06)); g.glow(c, r * 2.4, col, 0.45)

def astre(g, nom, c, r, cols, s=1, anell=None, T=None, w=1.0):
    """Un planeta petit, amb bandes, cràters i, si en té, anell."""
    T = T if T is not None else rot((0, 0, 1), 24); g.posa(nom, esfera(c, r), cols[0], w=w, res=0.08, emet=0.30, pell=lambda V, N: (lambda L, b: hexa(cols[0]) + (hexa(cols[1]) - hexa(cols[0])) * st(0.0, 0.35, b)[:, None] + (hexa(cols[2]) - hexa(cols[0])) * (st(0.35, 0.8, N[:, 1] - N[:, 0] * 0.5) * 0.7)[:, None])((V - c) @ T, np.sin(((V - c) @ T)[:, 1] / r * 6 + 1.2 * soroll3(V * 0.9, s))))
    if anell: g.posa(nom + 'a', aro(c, r * 1.35, r * 1.95, r * 0.14, T @ rot((1, 0, 0), 16), 0.05), anell, w=0.75, emet=0.35, res=0.08)
    g.glow(c, r * 2.0, cols[2], 0.30)

def cap_astrologa(g, cc, T, cara='', k=1.0, z=0.0):
    """Pell fosca, ulls que miren molt lluny, i els cabells com una Via Làctia que no li cau mai del tot."""
    h = lambda *v: cc + T @ (A(*v) * k); cap = U(ovoide(h(0, 0.3, 0), (4.2 * k, 4.6 * k, 4.2 * k), T), con(h(0, -2.0, 1.5), h(0, -4.2, 2.7), 2.8 * k, 1.05 * k), k=1.1 * k); fi = drap(PELL, PELL2, 3, 0.4, 0.05, 0.6); g.posa('cap', cap, PELL, w=1.0, res=0.12, pell=lambda V, N: (lambda C, L: C + (hexa('#b0606a') - C) * (np.exp(-((np.abs(L[:, 0]) - 2.4) ** 2 + (L[:, 1] + 1.3) ** 2) / 1.5) * 0.4)[:, None])(fi(V, N), ((V - cc) @ T) / k))
    ulls(g, cap, h, T, 1.75, 0.25, '#ffeaa0', LL, (1.15 * k, 0.72 * k), 13 if cara != 'f' else -12, 3.0 * k, {'a': 0.85, 'f': 0.5}.get(cara, 1.0), blanc='#fffbe0'); f = lambda x, y: toca(cap, h(x, y, 0), T @ A(0, 0, -1)); g.posa('nas', U(con(h(0.0, 0.4, 4.0), h(0.05, -1.0, 4.7), 0.35 * k, 0.5 * k), ovoide(h(0.05, -1.25, 4.4), (0.62 * k, 0.42 * k, 0.5 * k), T), k=0.4 * k), PELL, w=0.7, res=0.08, pell=drap('#8a5648', PELL2, 4))
    C = [f(x, -2.65 + (0.14 if cara != 'f' else -0.18) * x * x)[0] for x in np.linspace(-1.0, 1.0, 7)]; g.posa('lla', cinta(corba(C, pas=3), 0.55 * k * np.sin(np.linspace(0.25, np.pi - 0.25, 19)), np.array([f(0, -2.6)[1]] * 19), 0.18), '#d8a040', w=0.6, brill=0.6)
    for s in (-1, 1): ce = corba([h(0.7 * s, 1.35 if cara != 'f' else 2.0, 4.2), h(2.0 * s, 2.0, 4.0), h(3.5 * s, 1.5, 2.9)], pas=5); g.posa('ce%d' % s, tubm(ce, np.interp(np.linspace(0, 1, len(ce)), [0, 0.5, 1], [0.32, 0.42, 0.1]) * k, 8), CAB, w=0.6, pell=drap(CAB, CAB2, 4)); [g.posa('pi%d%d' % (s, i), ovoide(f(s * x, y)[0], (r * k,) * 3), '#ffe6a0', w=0, emet=0.9, ombra=0, res=0.05) for i, (x, y, r) in enumerate(((1.3, -0.75, 0.17), (2.0, -1.05, 0.2), (2.7, -0.85, 0.17)))]
    p, n = f(0, 2.4); estel(g, 'fr', p + n * 0.3, 1.15 * k, LL, base(T @ A(0, 1, 0), n), w=0.6)
    # cabells: blocs grossos que surten de la clenxa i volen cap enrere
    R = np.random.default_rng(6); pc = lambda s: (lambda V, N: (lambda C, a: C + (hexa('#b9a4ff') - C) * a[:, None])(drap(CAB, CAB2, s, 0.6, -0.05, 0.4)(V, N), st(0.05, 0.4, soroll3(V * 0.22, 31)) * 0.75))
    g.posa('cbb', U(ovoide(h(0, 1.7, -1.4), (5.1 * k, 4.6 * k, 4.4 * k), T), ovoide(h(-1.8, 3.6, -1.6), (3.6 * k, 3.0 * k, 3.6 * k), T), k=1.0), CAB, w=1.1, res=0.14, pell=pc(5))
    F = (((-0.3, 5.0, 2.4), (-3.4, 4.6, 3.2), (-5.3, 1.6, 2.2), (-5.6, -3.0, 1.0), (-7.6, -7.6, 0.0), 2.0), ((0.2, 5.2, 2.2), (3.4, 4.8, 3.0), (5.2, 2.0, 1.9), (5.2, -2.0, 0.8), (6.4, -5.6, 0.4), 1.75), ((-1.4, 5.4, 0.6), (-5.6, 5.4, 0.4), (-8.4, 1.4, -0.8), (-10.4, -3.6, -1.2), (-14.0, -6.0, -1.0), 2.3), ((-0.6, 5.8, -0.6), (-5.0, 7.4, -1.6), (-10.0, 5.2, -2.2), (-14.0, 1.0, -2.0), (-18.0, 0.8, -1.4), 2.2), ((-2.0, 3.0, -3.0), (-6.8, -1.0, -3.0), (-9.6, -7.0, -3.0), (-13.2, -11.0, -2.4), (-15.4, -11.2, -2.0), 2.2), ((2.0, 4.0, -2.0), (6.0, 1.6, -2.0), (7.0, -3.6, -2.0), (8.2, -8.2, -1.6), (10.4, -9.6, -1.2), 1.8))
    for i, B in enumerate(F): P = [h(x - z * 0.10 * max(0, 5 - y), y + z * 0.12 * j, q) for j, (x, y, q) in enumerate(B[:5])]; C = corba(P, pas=9); t = np.linspace(0, 1, len(C)); g.posa('ca%d' % i, tubm(C, np.interp(t, [0, 0.25, 0.65, 1], [0.7, 1.0, 0.85, 0.05]) * B[5] * k * 0.86, 12), CAB, w=1.0, pell=pc(7 + i)); [g.raya([q_ + A(0.42 * B[5] * k * m, 0.12 * B[5] * k, 0.80 * B[5] * k) for q_ in C[int(len(C) * 0.2):int(len(C) * 0.75):3]], 0.4, marge=1.6) for m in ((-0.6, 0.6) if i in (0, 1) else ())]
    for i, (x, y, r) in enumerate(((-7.0, 3.4, 0.7), (-12.4, 2.6, 0.95), (-9.4, -4.0, 0.7), (-15.6, 2.4, 0.55), (-12.0, -8.6, 0.65), (3.2, 5.0, 0.6))): estel(g, 'ce_%d' % i, h(x, y, 2.4 if i < 1 else 1.6) + A(0, 0, 0.6), r * k * 1.25, LL, rot((0, 0, 1), 12 * i), w=0.45)
    for s in (-1, 1): p = h(4.5 * s, -2.4, 1.2); g.posa('ar%d' % s, aro(p + A(0, -1.0, 0), 0.75 * k, 1.15 * k, 0.35 * k, T @ rot((0, 1, 0), 50 * s) @ rot((1, 0, 0), 90), 0.1), OR, w=0.6, brill=0.6, res=0.07); g.posa('al%d' % s, esfera(p + A(0, -2.6, 0.2), 0.5 * k), OR, w=0.55, brill=0.6, res=0.07)
    return h

def esfera_armillar(g, c, T, k=1.0, gir=0.0):
    """L'halo: una esfera armil·lar d'or, amb els planetes que ella mateixa empeny."""
    h = lambda *v: c + T @ (A(*v) * k); R = 12.6
    for i, (B, r, q, mr) in enumerate(((rot((1, 0, 0), 90), R, 0.62, 1), (rot((0, 0, 1), 26 + gir) @ rot((1, 0, 0), 18), R * 0.95, 0.42, 0), (rot((0, 0, 1), -38 + gir) @ rot((1, 0, 0), 66), R * 0.97, 0.40, 0))):
        t = np.linspace(0, 2 * np.pi, 81); P = np.array([h(*((B @ A(r * np.cos(a), 0, r * np.sin(a))) * A(1, 1, 0.22))) for a in t]); g.posa('es%d' % i, tubm(P, q * k, 9), OR, w=0.9 if i == 0 else 0.7, brill=0.6, pell=dor)
        if mr: [g.posa('et%d' % j, con(h(R * np.cos(a), R * np.sin(a), 0), h((R + (2.6 if j % 6 == 0 else 1.2)) * np.cos(a), (R + (2.6 if j % 6 == 0 else 1.2)) * np.sin(a), 0), (0.75 if j % 6 == 0 else 0.42) * k, 0.06), OR, w=0.6, brill=0.55, res=0.09, pell=dor) for j, a in enumerate(np.linspace(0, 2 * np.pi, 24, endpoint=False) + np.pi / 2)]
    for i, (a, r, q, col, an) in enumerate(((58 + gir, 1.0, 2.3, ('#e88a4a', '#a8442e', '#ffd08a'), None), (128 + gir, 1.0, 1.9, ('#58a8d8', '#2c5a9c', '#c8f0ff'), None), (18 + gir, 1.06, 2.0, ('#d8b478', '#8a5c44', '#fff0c0'), '#e8cf9a'))): t = np.radians(a); astre(g, 'pl%d' % i, h(R * r * np.cos(t), R * r * np.sin(t), 1.6), q * k, col, i + 2, an)
    t = np.radians(196 + gir); lu = h(R * np.cos(t), R * np.sin(t), 1.4); g.posa('lun', treu(esfera(lu, 2.0 * k), esfera(lu + A(1.0, 0.8, 0.9) * k, 1.7 * k)), '#fff2c4', w=0.85, emet=0.5, ombra=0, res=0.08); g.glow(lu, 4.4 * k, LL, 0.35)

def bastó(g, m, d, L=17.0):
    """El bastó: un compàs de navegar obert, i entre les dues puntes, l'estel que ha agafat."""
    d = d / np.linalg.norm(d); B = base(d, (0, 0.05, 1)); w_ = lambda x, y, zz=0.0: m + B @ A(x, y, zz); g.posa('bto', con(w_(0, -13.0), w_(0, L * 0.62), 0.55, 0.65), '#5a3a34', w=1.0, res=0.12, pell=taques('#7a5040', '#3c2430', 1.8, 0.2, 4, 0.12, (0.6, 2.0, 0.6))); g.posa('bpu', con(w_(0, -12.6), w_(0, -15.0), 0.75, 0.05), OR, w=0.8, brill=0.6, res=0.09, pell=dor)
    for i, y in enumerate((-4.4, 4.6)): g.posa('ba%d' % i, torn([(0, y - 0.6), (1.0, y - 0.5), (1.15, y), (1.0, y + 0.5), (0, y + 0.6)], m, B), OR, w=0.75, brill=0.6, res=0.08, pell=dor)
    q = w_(0, L * 0.66); g.posa('bju', ovoide(q, (1.5, 1.5, 1.2), B), OR, w=0.95, brill=0.6, res=0.1, pell=dor)
    for s in (-1, 1): C = corba([q, w_(3.4 * s, L * 0.66 + 1.8), w_(4.7 * s, L * 0.66 + 5.6), w_(2.7 * s, L * 0.66 + 9.8)], pas=8); g.posa('bc%d' % s, tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.5, 1], [0.85, 0.72, 0.08]), 10), OR, w=0.95, brill=0.6, pell=dor)
    e = w_(0, L * 0.66 + 5.6, 0.3); estel(g, 'est', e, 3.0, LL, rot((0, 0, 1), 8), w=0.85); estel(g, 'es2', e + A(0, 0, 0.5), 1.7, '#fff6d8', rot((0, 0, 1), 53), w=0); g.glow(e, 9, LL, 0.55); g.fanal(e + A(0, -1, 5), LL, 0.6, 11); return e

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=86, y0=58, alt=65); o = cosse(pose, a=(0.9, 0.4, 0.8)); z = tria(pose, q=0, a=-2.2, f=2.4, c=-1.0, d=0.6)
    tors = U(ovoide(A(0, 17.0, 0) + o, (4.6, 5.0, 3.9)), ovoide(A(0, 12.2, 0) + o * 0.7, (4.0, 3.2, 3.6)), k=1.6); g.posa('tors', tors, NIT, w=1.05, res=0.14, pell=nit(4)); G = vestit(U(tors.infla(0.2), ovoide(A(0, 8.0, 0) + o * 0.5, (5.4, 4.2, 5.0)), k=1.5), 12.8 + o[1], 0.4, (4.2, 3.8), (11.8, 10.0), (o[0] * 0.8, o[2] * 0.8), (z * 0.6, 0.4), 1.0, 8, nu=90, nv=32, s=5, vent=(z * 1.8, 0, -1), passos=190); Gf = graella(esparraca(fina(G, 4, True), 0.05, 18, 5, True), True); g.posa('fald', Gf, NIT, rev=LIL2, w=1.2, plec=0.34, pell=nit(6)); f = lambda x, y, e=0.0: toca(tors.infla(e), A(x, y, 0) + o, (0, 0, -1))
    # la capa, de cel també, oberta, amb vora d'or
    ct = U(tors.infla(0.5), con(A(-2, 20.0, -0.6) + o, A(-6.0, 18.6, -0.4) + o, 2.2, 2.6), con(A(2, 20.0, -0.6) + o, A(6.0, 18.6, -0.4) + o, 2.2, 2.6), k=1.2); Gc = vestit(ct, 20.8 + o[1], 2.0, (4.2, 3.7), (14.8, 11.4), (o[0], o[2] - 0.4), (o[0] + 0.2 + z * 0.8, o[2] - 2.6), 1.2, 7, nu=78, nv=32, s=9, a0=62, a1=298, vent=(z * 2.4, 1.0, -6), passos=210); Gc = fina(Gc, 4); g.posa('capa', graella(Gc), NIT, rev='#4a3a8c', w=1.2, plec=0.34, pell=nit(8, 2, 26)); [g.posa('vo%d' % i, tubm(P, 0.38, 7), OR, w=0.6, brill=0.55, pell=dor) for i, P in enumerate((np.asarray(Gc)[:, 0], np.asarray(Gc)[:, -1]) if np.asarray(Gc).shape[1] > np.asarray(Gc).shape[0] else (np.asarray(Gc)[0], np.asarray(Gc)[-1]))]
    # la faixa amb el zodíac i el collar de llunes
    C0 = A(0, 12.6, 0) + o * 0.8; g.posa('faix', torn([(0, -1.5), (4.6, -1.5), (4.9, 0), (4.6, 1.5), (0, 1.5)], C0).escala((1, 1, 0.9), C0), OR, w=1.0, brill=0.5, res=0.13, pell=dor); p, n = toca(tors.infla(1.0), C0, (0, 0, -1)); Be = base((0, 1, 0), n); g.posa('me', ovoide(p + n * 0.3, (2.0, 2.0, 0.55), Be), '#2a3270', w=0.95, res=0.09, brill=0.5); g.posa('mea', aro(p + n * 0.4, 1.75, 2.35, 0.7, base(n, (0, 1, 0)), 0.15), OR, w=0.8, brill=0.6, res=0.08); estel(g, 'mee', p + n * 0.95, 1.5, LL, Be, w=0.5)
    for i, s in enumerate((-1, 1)): fulla(g, 'cf%d' % i, [p + A(0.6 * s, -1.6, 0.2), p + A(1.4 * s + z * 0.2, -5.0, 1.4), p + A(2.0 * s + z * 0.4, -8.6, 2.2)], 1.05, OR, A(1, 0, 0.1), rev=OR2, w=0.8)
    for i, x in enumerate(np.linspace(-3.0, 3.0, 7)): p, n = f(x, 17.6 - 1.4 * (1 - (x / 3) ** 2), 0.2); g.posa('co%d' % i, ovoide(p, (0.62 if i != 3 else 1.1, 0.62 if i != 3 else 1.1, 0.35), base((0, 1, 0), n)), OR if i != 3 else '#fff2c4', w=0.6, brill=0.55, emet=0 if i != 3 else 0.6, res=0.07)
    cl = A(0, 21.0, -0.2) + o
    for i in range(9): a = np.radians(-104 + 208 * i / 8 + 0.0); d = A(np.sin(a), 0, np.cos(a) - 0.15); q = cl + d * A(3.2, 0, 2.9) + A(0, 0.2 + (1.4 if abs(a) > 1.0 else 0), 0); g.posa('gc%d' % i, placa([(-1.1, -0.6), (1.1, -0.6), (0.9, 2.0), (0, 3.4), (-0.9, 2.0)], 0.32, q, base(A(0, 1, 0) + d * 0.75, d), r=0.08), OR, w=0.75, brill=0.5, res=0.09, pell=dor)
    cc = A(-0.1, 26.6, 0.8) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -10), f=rot((0, 0, 1), 12), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 7) @ rot((1, 0, 0), tria(pose, q=6, a=3, f=-7, c=7, d=7)); esfera_armillar(g, A(-0.4, 29.0, -5.4) + o * 1.1, rot((0, 0, 1), z * 1.2) @ rot((0, 1, 0), 8), 1.0, tria(pose, q=0, a=34, f=-20, c=6, d=-6)); cap_astrologa(g, cc, T, pose, 1.02, z)
    # el bastó en una mà; l'altra té un planeta que flota
    pm = nit(12, 8, 24); sh = A(5.2, 18.8, 0.4) + o; co, m, d = gest(pose, q=((10.8, 14.4, 3.2), (12.8, 15.4, 8.0), (0.14, 1, -0.02)), a=((12.2, 18.6, 2.8), (15.2, 19.8, 7.4), (0.60, 0.9, 0.12)), f=((11.4, 15.6, 1.6), (14.4, 16.6, 5.6), (0.48, 1, 0)), c=((10.6, 14.0, 2.6), (12.4, 14.8, 7.4), (0.20, 1, -0.02)), d=((11.0, 14.6, 4.0), (13.2, 15.8, 8.8), (0.08, 1, -0.02))); co, m = co + o, m + o; bastó(g, m, d); agafa(g, '1', -1, sh, co, m, d / np.linalg.norm(d), 0.6, PELL, NIT, 1.2, (2.2, 2.3, 3.0, 3.4), OR, pm)
    sh = A(-5.2, 18.8, 0.4) + o; co, m = gest(pose, q=((-10.6, 14.2, 3.0), (-13.6, 14.8, 8.0)), a=((-11.8, 18.2, 1.4), (-15.0, 21.0, 5.6)), f=((-11.0, 15.8, 2.6), (-12.4, 19.4, 6.8)), c=((-10.4, 13.8, 3.6), (-13.0, 14.0, 9.0)), d=((-10.8, 14.4, 2.2), (-14.0, 15.2, 7.2))); co, m = co + o, m + o; u = (m - co) / np.linalg.norm(m - co); maniga(g, 'b2', sh, co, m - u * 1.2, NIT, (2.2, 2.3, 3.1, 3.5), OR, nit(13, 8, 24)); ma(g, 'm2', m, u * 0.8 + A(-0.3, 0.15, 0.2), A(0.1, 1, 0.25), PELL, 1.2, 0.5, polze=1, w=0.8, pell=drap(PELL, PELL2, 7)); pf = m + A(-0.9, 4.8, 1.6); astre(g, 'pm', pf, 2.3, ('#a47ae8', '#5c3aa8', '#f0d8ff'), 9, '#ffe0a0', rot((0, 0, 1), -20)); g.glow(pf, 6, '#c8a4ff', 0.35)
    return g

NOMS = {'astrologa': '', 'astrologa_a': 'a', 'astrologa_f': 'f', 'astrologa_c': 'c', 'astrologa_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
