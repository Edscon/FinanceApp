# La Bruixa: un gripau que es va beure la poció que havia de tornar-lo príncep. Era la de l'altra ampolla. Des de llavors, si ella no pot, que no pugui ningú.
import sys
from heroi import *
PELL, PELL2, PELL3, PAN, PAN2, ROB, ROB2, ROB3, BAR, BAR2, FUS, FUS2, PAL, PAL2, OR, OR2, CUI, CUI2, VER, VER2, LL, FERR = '#5c7a3c', '#1c2b1f', '#a8bd62', '#d6cd92', '#7b7a4c', '#4a2a5e', '#170d22', '#7a4a90', '#3a2a4a', '#120c1a', '#5f4532', '#291b1a', '#b98a4a', '#5a3a26', '#d9a045', '#6f4326', '#5a3a30', '#2a1a1c', '#a3203a', '#3f0c20', '#ff4ae0', '#5a5462'
FO = ('#a0148a', '#ff5ae0', '#fff0ff'); dor = taques(OR, OR2, 1.6, 0.16, 5, 0.3); fus = lambda s=1: taques(FUS, FUS2, 1.7, 0.2, s, 0.12, (0.6, 2.4, 0.6))
def gripau(s=1, clar=0.0, pan=None):
    """Pell de gripau: verd brut amb taques fosques de vora neta i la panxa groga."""
    def f(V, N):
        r = soroll3(V * 0.46, s) * 0.75 + soroll3(V * 1.1, s + 3) * 0.25; C = hexa(PELL) + (hexa(PELL2) - hexa(PELL)) * (st(0.13, 0.18, r) * 0.80)[:, None]; C = C + (hexa(PELL3) - C) * (st(0.15, 0.85, 0.75 * N[:, 1] + 0.25 * soroll3(V * 0.8, s + 5) + clar) * 0.55)[:, None]
        if pan is not None: m = pan(V, N); P = hexa(PAN) + (hexa(PAN2) - hexa(PAN)) * st(0.0, 0.5, soroll3(V * 0.6, 6))[:, None]; C = C + (P - C) * m[:, None]
        return C
    return f
def berrugues(g, nom, s, P, d, r=0.6, sd=1):
    """Berrugues: boletes que surten de la superfície, cada una amb la seva ombra."""
    rn = np.random.default_rng(sd)
    for i, p in enumerate(P):
        q, n = toca(s, p, d); k = r * (0.7 + 0.6 * rn.random()); g.posa('%s%d' % (nom, i), ovoide(q, (k, k, k * 0.75), base((0, 1, 0), n)), PELL3, w=0.6, res=0.08, pell=taques(PELL3, PELL, 0.8, 0.1, 3 + i))

def testa(g, c, T, cara='', k=1.0, z=0.0):
    """Cap de gripau: més ample que alt, una boca que va d'orella a orella i dos ulls que li surten per sobre."""
    X = lambda *v: c + T @ (A(*v) * k); R_ = lambda *r: np.array(r) * k; tz = T @ A(0, 0, 1); ob = {'a': 1.0, 'f': 0.55}.get(cara, 0.14)
    s = U(ovoide(X(0, 0.4, -0.4), R_(8.4, 4.4, 6.2), T), ovoide(X(0, -0.2, 3.0), R_(6.4, 3.0, 4.6), T), *[ovoide(X(4.7 * x, 3.7, 1.8), R_(3.0, 2.9, 3.0), T) for x in (-1, 1)], k=1.1 * k); s = treu(s, ovoide(X(0, -3.6 - 0.3 * ob, 3.0), R_(8.0, 1.9 + 0.5 * ob, 6.4), T), k=0.3 * k); g.posa('cap', rugos(s, 0.14 * k, 1.1 * k, 3), PELL, w=1.25, res=0.15, pell=gripau(4))
    J = T @ rot((1, 0, 0), 20 * ob); Y = lambda *v: X(0, -1.8, -2.6) + J @ (A(v[0], v[1] + 1.8, v[2] + 2.6) * k); b = U(ovoide(Y(0, -3.5, -0.2), R_(8.1, 2.4, 6.0), J), ovoide(Y(0, -3.3, 3.0), R_(6.1, 1.9, 4.5), J), ovoide(Y(0, -5.6, 1.6), R_(5.2, 2.9, 4.4), J), k=1.0 * k); b = treu(b, ovoide(Y(0, -0.6, 2.6), R_(7.6, 2.0, 6.6), J), k=0.3 * k); g.posa('bar', b, PAN, w=1.2, res=0.15, pell=gripau(8, 0.0, lambda V, N: st(1.6, -0.6, ((V - Y(0, -3.0, 0)) @ J)[:, 1] / k + 0.35 * soroll3(V * 0.8, 3))))
    g.posa('gol', ovoide(X(0, -2.3 - 0.8 * ob, 1.6), R_(6.9, 0.8 + 1.7 * ob, 5.2), T), '#4a0c2a', w=0, pla=1, res=0.14); g.posa('lle', ovoide(Y(0.6, -2.0, 3.4), R_(3.4, 0.75, 3.8), J), '#c8486e', w=0.85, res=0.12, pell=taques('#cc4c72', '#7a1f44', 1.4, 0.14, 5))
    for i, (x, l) in enumerate(((-4.9, 1.5), (-1.7, 1.0), (3.1, 1.7))): a = X(x, -1.9, 6.3 - 0.085 * x * x); g.posa('dn%d' % i, con(a, a + T @ A(0.1, -l, 0.15) * k, 0.55 * k, 0.12 * k), '#e6d8b0', w=0.7, res=0.08)
    for x in (-1, 1):
        # l'ull: rodó, encès, amb la nineta plana dels gripaus i la parpella pesada
        e = X(4.9 * x, 4.3, 3.3); a_ = {'f': 0.45}.get(cara, 1.0); g.posa('ob%d' % x, esfera(e, 2.15 * k), FO[1], w=0.95, emet=0.75, ombra=0, res=0.1, pell=lambda V, N, e=e: hexa(FO[2]) + (hexa(FO[1]) - hexa(FO[2])) * st(0.9 * k, 1.9 * k, np.linalg.norm(((V - e) @ T)[:, :2], axis=1))[:, None]); g.posa('ni%d' % x, ovoide(e + T @ A(-0.25 * x, -0.1, 1.95) * k, R_(1.25, 0.34, 0.4), T @ rot((0, 0, 1), 9 * x)), '#1a0618', w=0, pla=1, res=0.07); g.glow(e + tz, 4.4 * k, LL, 0.45)
        g.posa('pa%d' % x, comu(esfera(e, 2.65 * k), pla(e + T @ A(0, 0.55 if cara != 'f' else -0.4, 0) * k, T @ rot((0, 0, 1), 15 * x) @ A(0, -1, 0.15))), PELL, w=1.0, res=0.12, pell=gripau(11 + x, 0.1)); g.posa('nr%d' % x, ovoide(toca(s, X(1.0 * x, 1.1, 0), -tz)[0], R_(0.4, 0.3, 0.3), T), '#101a10', w=0.4, res=0.06)
    berrugues(g, 'be', s, [X(*p) for p in ((-6.6, 0.4, 0), (-5.6, -0.8, 0), (-2.2, 2.4, 0), (0.4, 3.0, 0), (6.4, 0.2, 0), (2.6, 1.9, 0), (-3.6, 0.7, 0), (5.0, -0.7, 0))], -tz, 0.72 * k, 3)
    # el barret: ala ampla, vinclat, amb sivella i una agulla d'os
    H = T @ rot((0, 0, 1), 8 + z * 1.4) @ rot((1, 0, 0), -13); h = lambda *v: X(0.2, 5.6, -1.6) + H @ (A(*v) * k); ala = torn([(0, -0.5), (6.0, -0.6), (10.6, -1.3), (11.6, -1.0), (11.2, -0.5), (6.2, 0.5), (0, 0.6)], h(0, 0, 0), H, ang=lambda a, r, y: 1 + 0.07 * np.cos(3 * a + 0.8) + 0.04 * np.cos(5 * a)); g.posa('ala', ala.escala((k, k, k), h(0, 0, 0)), BAR, w=1.25, res=0.15, rev=BAR2, pell=drap('#4a3560', BAR2, 5, 0.42))
    P = corba([h(0, -0.4, 0), h(-0.4, 4.6, -0.2), h(-0.2, 9.0, -0.8), h(2.4, 12.6, -1.4), h(6.2, 13.4, -1.2), h(9.2, 11.4, -0.4)], pas=9); r_ = np.interp(np.linspace(0, 1, len(P)), [0, 0.2, 0.42, 0.62, 0.8, 1], [6.1, 5.0, 3.7, 2.5, 1.5, 0.15]) * k * (1 + 0.07 * np.sin(np.linspace(0, 22, len(P)))); g.posa('con', tubm(P, r_, 22), BAR, w=1.25, pell=drap('#4a3560', BAR2, 6, 0.42))
    g.posa('cin', tubm(P[2:8], r_[2:8] + 0.35 * k, 22), VER, w=0.95, pell=drap(VER, VER2, 7, 0.6)); p = h(0.2, 1.9, 6.0); Bs = H @ rot((1, 0, 0), -12); g.posa('siv', treu(caixa(p, R_(1.9, 1.75, 0.45), 0.2, Bs), caixa(p, R_(1.05, 0.95, 2.0), 0.15, Bs)), OR, w=0.95, brill=0.5, res=0.1, pell=dor)
    q = h(8.8, 11.2, -0.3); g.posa('bor', ovoide(q + A(0.2, -1.7, 0.2), (0.95, 1.5, 0.95)), OR, w=0.85, brill=0.5, res=0.1, pell=dor); return X

def flascó(g, c, B, k=1.0, foc=1.0):
    """Una ampolla rodona plena de malefici: bull, brilla i li surt fum pel coll."""
    X = lambda *v: c + B @ (A(*v) * k); g.posa('fl', esfera(X(0, 0, 0), 3.9 * k), FO[1], w=1.15, emet=0.72, ombra=0, res=0.12, pell=lambda V, N: (lambda L: (hexa(FO[2]) + (hexa(FO[1]) - hexa(FO[2])) * st(1.0, 2.6, np.hypot(L[:, 0] + 0.6, L[:, 1] + 0.6))[:, None]) * st(3.4, 1.0, L[:, 1] - 0.4 * np.sin(L[:, 0] * 1.6))[:, None] * 0.62 + (hexa('#7a2a78') * 0.9)[None] * st(0.6, 2.0, L[:, 1] - 0.4 * np.sin(L[:, 0] * 1.6))[:, None] + (hexa(FO[0]) * 0.38)[None])((V - c) @ B / k))
    g.posa('co', torn([(1.15, 3.2), (1.35, 5.6), (1.9, 6.0), (1.9, 6.6), (1.2, 6.7), (0.9, 5.6), (0.8, 3.2)], c, B).escala((k, k, k), c), '#9a6aa0', w=0.95, res=0.1, brill=0.6, emet=0.2); g.posa('crd', torn([(1.3, 3.5), (1.75, 3.7), (1.75, 4.5), (1.3, 4.7)], c, B).escala((k, k, k), c), PAL, w=0.8, res=0.1, pell=taques(PAL, PAL2, 0.8, 0.1, 3))
    for i, (x, y, r) in enumerate(((-1.5, -0.4, 0.7), (1.3, 0.6, 0.5), (0.4, -1.8, 0.42), (-0.3, 1.0, 0.35))): g.posa('bu%d' % i, esfera(X(x, y, np.sqrt(max(0.1, 3.75 ** 2 - x * x - y * y))), r * k), FO[2], w=0.45, emet=1, ombra=0, res=0.06)
    p = X(-1.7, 1.9, 2.9); g.posa('ref', ovoide(p, np.array((0.5, 1.1, 0.25)) * k, B @ rot((0, 0, 1), -38)), '#ffffff', w=0, emet=1, ombra=0, res=0.06); flama3(g, 'fu', X(0, 6.4, 0), 5.2 * foc * k, FO, 1.0, 0.25); g.glow(c, 7.4 * k * foc, LL, 0.55); g.glow(X(0, 8, 0), 4 * foc, LL, 0.35); g.fanal(X(0, 0, 5.5), LL, 0.6 * foc, 12)

def escombra(g, m, d, n, baix, dalt):
    """Una escombra de bruixa: mànec tort i un feix de branques lligat amb corda i un drap."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, z_=0.0: m + B @ A(x, y, z_); t = np.linspace(-baix, dalt, 28); g.posa('man', tubm(np.array([w_(0.4 * np.sin(y * 0.33), y, 0.25 * np.cos(y * 0.5)) for y in t]), 0.78 + 0.10 * np.sin(t * 1.5), 9), FUS, w=1.05, pell=fus(3)); rn = np.random.default_rng(4)
    g.posa('fei', torn([(0, 0), (1.35, -0.2), (2.2, 2.2), (3.2, 5.2), (3.7, 7.8), (0, 8.2)], w_(0.2, dalt - 0.6), B, ang=lambda a, r, y: 1 + 0.07 * np.cos(9 * a + y)), PAL, w=1.1, res=0.15, pell=lambda V, N: (lambda L: taques(PAL, PAL2, 1.6, 0.18, 4, 0.2, (1.6, 0.25, 1.6))(V, N) * (0.62 + 0.38 * st(0.02, 0.2, np.abs(((np.arctan2(L[:, 0], L[:, 2]) * 5.5 + 0.5 * np.sin(L[:, 1])) % 1) - 0.5)))[:, None])((V - w_(0, 0)) @ B))
    for i in range(17): a = 2 * np.pi * i / 17 + 0.2 * rn.random(); r = 2.5 + 0.9 * rn.random(); D = np.array([np.sin(a), 0, np.cos(a)]); a0 = w_(0.2, dalt + 5.4) + B @ (D * r); g.posa('bra%d' % i, con(a0, a0 + B @ (D * (1.0 + 1.4 * rn.random()) + A(0, 5.0 + 3.0 * rn.random(), 0)), 0.75, 0.06), PAL, w=0.75, res=0.11, pell=taques(PAL, PAL2, 1.2, 0.2, 5 + i, 0.2, (1.4, 0.3, 1.4)))
    for i, y in enumerate((0.5, 1.9)): g.posa('lig%d' % i, torn([(1.4 + 0.5 * i, -0.45), (2.25 + 0.5 * i, -0.35), (2.3 + 0.5 * i, 0.35), (1.5 + 0.5 * i, 0.45)], w_(0.2, dalt + y), B), VER, w=0.85, res=0.11, pell=drap(VER, VER2, 5 + i)); q = w_(1.6, dalt + 1.2, 1.6); [cinta_vent(g, 'ev%d' % i, [q, q + A(1.4 + i, -2.2, 0.5), q + A(2.0 + 1.4 * i, -5.4 - i, 0.3), q + A(3.4 + 1.2 * i, -8.0 - 1.4 * i, -0.2)], 0.95, VER, '#5a1020', s=5 + i) for i in (0, 1)]; return w_

def fes(pose=''):
    g = Figura(gir=-20, cap=8, U=96, y0=65, alt=73); o = cosse(pose, a=(0.6, 0.6, 0.8)); z = tria(pose, q=0, a=-2.2, f=2.8, c=-1.1, d=0.7)
    # potes de gripau: amples i planes, amb quatre dits
    for s, (p, a, t) in zip((-1, 1), peus(pose, 4.8, 4.2)):
        B = rot((0, 1, 0), a) @ rot((1, 0, 0), t); X = lambda *v: p + B @ A(*v); g.posa('po%d' % s, U(ovoide(X(0, 1.0, 0.6), (2.2, 1.5, 2.6), B), *[con(X(0.55 * x, 0.9, 1.8), X(1.55 * x, 0.55, 5.0 - 0.3 * abs(x)), 0.85, 0.55) for x in (-1.6, -0.5, 0.5, 1.6)], *[esfera(X(1.55 * x, 0.6, 5.1 - 0.3 * abs(x)), 0.82) for x in (-1.6, -0.5, 0.5, 1.6)], k=0.45), PELL, w=1.05, res=0.12, pell=gripau(14 + s)); hp = A(3.4 * s, 8.0, -0.4) + o * 0.6; g.posa('cu%d' % s, con(hp, X(0, 1.6, 0), 2.6, 1.8), PELL, w=1.0, res=0.14, pell=gripau(17 + s))
    cos_ = U(ovoide(A(0, 16.2, -0.4) + o, (7.4, 5.8, 5.8)), ovoide(A(0, 11.6, 0.6) + o * 0.7, (8.4, 5.6, 7.0)), k=1.6); g.posa('cos', cos_, ROB, w=1.1, res=0.16, pell=drap(ROB, ROB2, 4)); f = lambda x, y, e=0.0: toca(cos_.infla(e), A(x, y, 0) + o * 0.9, (0, 0, -1))
    # el vestit, amb la vora feta parracs i pedaços cosits
    vc = tria(pose, q=0.4, a=-3.4, f=4.0, c=-1.6, d=0.6); Gv = vestit(cos_.infla(0.4), 15.6 + o[1], 2.4, (8.0, 6.4), (13.6, 11.6), (o[0] * 0.9, o[2] * 0.9), (vc * 0.4, -0.2), 1.1, 11, nu=96, nv=26, s=6, vent=(vc, 0.4, -1), passos=200)
    def pv(V, N): C = drap(ROB, ROB2, 8, 0.40, -0.02, 0.5)(V, N); m = st(0.30, 0.34, soroll3(V * A(0.30, 0.26, 0.30), 15)); C = C + (hexa(ROB3) - C) * (m * 0.55)[:, None]; return C + (hexa('#12081a') - C) * (st(7.0, 2.0, V[:, 1]) * 0.5)[:, None]
    g.posa('ves', graella(esparraca(fina(Gv, 4, True), 0.26, 14, 5, True), True), ROB, rev='#24102e', w=1.3, plec=0.38, pell=pv)
    # davantal amb una butxaca, la corda i els pots penjats
    C0 = A(0, 13.6, 0.5) + o * 0.85; g.posa('crd2', treu(cos_.infla(1.15), caixa(C0 + A(0, 12.0, 0), (20, 11.1, 20), 0.1), caixa(C0 - A(0, 12.0, 0), (20, 11.1, 20), 0.1), k=0.2), CUI, w=1.0, res=0.15, pell=drap(CUI, CUI2, 8)); p, n = f(0.2, 13.6, 1.0); g.posa('sv', treu(caixa(p + n * 0.3, (1.7, 1.5, 0.4), 0.2, base((0, 1, 0), n)), caixa(p, (0.9, 0.75, 2.5), 0.1, base((0, 1, 0), n))), OR, w=0.9, brill=0.5, res=0.1, pell=dor)
    for i, (x, col, l) in enumerate(((-5.4, FO[1], LL), (5.2, '#7ae05a', '#7ae05a'))):
        p, n = f(x, 13.0, 1.3); q = p + n * 1.2 + A(z * 0.2, -3.0, 0.2); g.posa('pf%d' % i, U(ovoide(q, (1.35, 1.6, 1.35)), con(q, q + A(0, 2.3, 0), 0.9, 0.7), k=0.4), col, w=0.9, emet=0.6, ombra=0, res=0.1, brill=0.5); g.posa('pt%d' % i, con(q + A(0, 2.2, 0), q + A(0, 3.2, 0), 0.85, 0.8), PAL2, w=0.75, res=0.09); g.glow(q, 2.6, l, 0.4)
    p, n = f(1.6, 10.4, 2.4); crani(g, 'csi', p + n * 0.9 + A(0, -0.8, 0.8), base((0.1, 1, 0), n), 0.55, '#e6dabf', w=0.8, ull=LL, fons='#1a0618', dents=4, pell=taques('#e6dabf', '#8e7a68', 1.4, 0.16, 6), em=1)
    # el mantellet: tapa les espatlles, i un cordó d'or
    ce = U(cos_.infla(0.6), con(A(-3, 18.6, -0.4) + o, A(-7.6, 17.2, 0) + o, 3.2, 3.8), con(A(3, 18.6, -0.4) + o, A(7.6, 17.2, 0) + o, 3.2, 3.8), k=1.2); Ge = vestit(ce, 21.8 + o[1], 12.6 + o[1], (6.4, 5.6), (13.0, 10.2), (o[0], o[2] - 0.2), (o[0] + z * 0.4, o[2] - 0.6), 0.9, 9, nu=80, nv=20, s=8, a0=24, a1=336, vent=(z * 2.0, 0, -2), passos=170); g.posa('mtl', graella(esparraca(fina(Ge, 4), 0.30, 13, 6)), BAR, rev=ROB3, w=1.2, plec=0.36, pell=drap('#45315a', BAR2, 9)); q = A(0, 20.0, 5.4) + o; g.posa('fbl', esfera(q, 1.35), FO[1], w=0.95, emet=0.8, ombra=0, res=0.1); g.glow(q, 3, LL, 0.4); g.posa('fba', anella(q - A(0, 0, 0.2), 1.55, 0.42, A(0, 0, 1)), OR, w=0.85, brill=0.5, pell=dor)
    cc = A(0, 25.6, 3.0) + o * 1.3; T = rot((0, 0, 1), tria(pose, q=-3, a=-8, f=12, c=-6, d=1)) @ rot((0, 1, 0), tria(pose, q=2, a=0, f=0, c=1, d=3)) @ rot((1, 0, 0), tria(pose, q=6, a=0, f=-9, c=8, d=6)); testa(g, cc, T, pose, 1.0, z)
    man = drap(ROB, ROB2, 12)
    # la mà de l'escombra
    sh = A(7.0, 17.6, 0.6) + o; co, m, d = gest(pose, q=((13.4, 13.8, 2.4), (16.0, 15.6, 7.6), (0.10, 1, 0.0)), a=((13.8, 15.0, 1.6), (17.8, 15.4, 6.6), (0.55, 1, 0.0)), f=((13.6, 14.6, 1.0), (17.2, 17.6, 5.4), (0.42, 1, -0.05)), c=((13.2, 13.6, 1.6), (15.6, 15.6, 6.8), (0.18, 1, 0.04)), d=((13.6, 14.0, 3.2), (16.2, 15.8, 8.4), (0.04, 1, -0.04))); co, m = co + o, m + o; d /= np.linalg.norm(d); escombra(g, m, d, (-0.1, 0, 1), tria(pose, q=14.6, a=13, f=14), 12.0); agafa(g, '1', -1, sh, co, m, d, 0.86, PELL, ROB, 1.6, (3.0, 2.8, 2.7, 4.2), ROB3, man)
    # la mà de l'ampolla: la porta amunt, oberta, com qui ensenya un regal
    sh = A(-7.0, 17.6, 0.6) + o; co, m, d = gest(pose, q=((-13.0, 13.8, 3.0), (-15.6, 16.6, 8.6), (-0.10, 0.85, 0.45)), a=((-14.0, 17.4, 1.6), (-18.6, 22.8, 6.0), (-0.35, 1, 0.25)), f=((-13.4, 14.4, 2.0), (-17.0, 17.6, 6.6), (-0.45, 0.9, 0.2)), c=((-12.8, 13.4, 3.6), (-15.2, 15.8, 9.4), (-0.06, 0.85, 0.48)), d=((-13.2, 14.0, 2.2), (-15.8, 17.0, 7.6), (-0.14, 0.88, 0.42))); co, m = co + o, m + o; d /= np.linalg.norm(d); ma(g, 'mo', m, d, (0.1, 0.35, 1), PELL, 1.75, 0.62, 24, urpa=None, polze=-1, w=1.0, g=1.0, pell=gripau(25)); maniga(g, 'b2', sh, co, m, ROB, (3.0, 2.8, 2.7, 4.2), ROB3, man); flascó(g, m + d * 6.4 + A(0, 1.8, 1.4), rot((0, 0, 1), tria(pose, q=9, a=-12, f=24, c=12, d=6)), 1.0, tria(pose, q=1.0, a=1.5, f=0.7))
    return g

NOMS = {'bruixa': '', 'bruixa_a': 'a', 'bruixa_f': 'f', 'bruixa_c': 'c', 'bruixa_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
