# En Bacó, la guardiola (0.107), en gran, per treure el cap per dalt del seu plafó, i en petit, per a la icona.
# Un porquet que ha fet de la ranura del cap un truc de fira: es llença els safirs enlaire i se'ls encesta ell mateix, sense mirar i picant-te l'ullet. Tot el que
# guarda és teu, i n'està ben orgullós: per això abraca la pedra grossa com qui agafa un amic pel coll.
from fig_corb import *
from fig_icones28 import fig

PELL, PELL2, ROSA = '#eda493', '#c26a68', '#f6bcaa'
pell_ = lambda s=3: taques(PELL, PELL2, 5.0, 0.05, s, 0.06)
FOSC, MOC, MOC2, CAM, CAM2, JUP, JUP2 = '#2a1218', '#b03a3f', '#5e1824', '#d8cbb0', '#8a7762', '#3b4668', '#1c2136'

def cap_(g, c, T, k=1.0, w=1.5):
    """El cap: mira cap a +Z, amb l'ull de la dreta del full aclucat."""
    q = lambda *v: c + T @ (A(*v) * k); r = lambda *v: tuple(x * k for x in v); d = lambda *v: T @ A(*v)
    cr = U(ovoide(q(0, 1.0, -0.8), r(12.0, 10.8, 10.6), T), ovoide(q(-6.6, -3.6, 2.8), r(6.4, 5.6, 6.0), T), ovoide(q(6.6, -3.6, 2.8), r(6.4, 5.6, 6.0), T), k=4.0 * k)
    Tr = T @ rot(X_, 40); cf = q(0, 9.3, 5.2); forat = caixa(cf, r(3.3, 3.6, 0.8), 0.2 * k, Tr)   # la ranura, prou endavant perquè es vegi de cara
    g.posa('cr', treu(cr, forat, k=0.3 * k), PELL, w=w, res=0.17 * k, brill=0.3, rev='#1a1016', pell=pell_(5))
    g.posa('vo', treu(caixa(cf + Tr @ A(0, 0.35, 0) * k, r(4.6, 0.85, 2.0), 0.75 * k, Tr), forat), LLAU, w=w * 0.85, res=0.12 * k, brill=0.9, pell=met(5))   # la ranura, vorejada d'or
    # el morro: curt i rodó
    g.posa('mo', con(q(0, -0.4, 5.0), q(0, -0.5, 7.4), 5.4 * k, 4.6 * k), PELL, w=w * 0.8, res=0.15 * k, brill=0.3, pell=pell_(8))
    g.posa('mp', ovoide(q(0, -0.5, 11.7), r(5.2, 3.9, 1.7), T), ROSA, w=w, res=0.13 * k, brill=0.5)
    for s in (-1, 1): g.posa('na%d' % s, ovoide(q(1.9 * s, -0.4, 13.2), r(0.8, 1.35, 0.5), T @ rot(Z_, -10 * s)), '#8c3a40', w=0.6, res=0.08 * k, pla=0.8)
    # la boca: un somriure obert, més amunt d'un costat, amb la llengua i una fila de dents
    M = [(-6.6, -4.2), (-5.0, -6.2), (-2.0, -7.6), (1.6, -7.7), (5.0, -6.2), (7.6, -3.4), (8.8, -0.8)]; P = corba(np.array([toca(cr, q(x, y, 30), d(0, 0, -1))[0] for x, y in M]), pas=8); t = np.linspace(0, 1, len(P))
    R_ = np.interp(t, [0, 0.14, 0.45, 0.72, 0.9, 1], [0.25, 0.8, 1.9, 1.95, 0.8, 0.25]) * k; g.posa('bo', tubm(P, R_, 12), '#4a1420', w=1.15, res=0.1, pla=0.85)
    i0, i1 = int(0.20 * len(P)), int(0.84 * len(P)); up = d(0, 1, 0); nz = d(0, 0, 1)
    g.posa('de', tubm(np.array([P[j] + up * R_[j] * 0.52 + nz * R_[j] * 0.95 for j in range(i0, i1)]), np.interp(np.linspace(0, 1, i1 - i0), [0, 0.2, 0.8, 1], [0.12, 0.62, 0.62, 0.12]) * k, 10), '#fbf4e2', w=0.75, res=0.08, pla=0.5)
    i0, i1 = int(0.34 * len(P)), int(0.76 * len(P)); g.posa('ll', tubm(np.array([P[j] - up * R_[j] * 0.42 + nz * R_[j] * 0.70 for j in range(i0, i1)]), np.interp(np.linspace(0, 1, i1 - i0), [0, 0.35, 0.65, 1], [0.15, 0.85, 0.85, 0.15]) * k, 10), '#e0606a', w=0.7, res=0.08, pla=0.4)
    for L in ([(9.6, -2.0), (10.0, -0.4), (9.2, 1.0)], [(-7.0, -5.2), (-7.6, -4.2), (-7.4, -3.0)]): g.raya([toca(cr, q(x, y, 30), d(0, 0, -1))[0] for x, y in corba(np.array([(x, y, 0) for x, y in L], float), pas=5)[:, :2]], 0.6 * k, marge=1.2)   # els clotets
    # un ull ben obert i l'altre que pica
    p, n = toca(cr, q(-5.6, 4.2, 40), d(0, 0, -1)); B = base(d(0, 1, 0), n * 0.6 + d(0, 0, 0.6)); p = p - n * 0.4 * k
    g.posa('ul', ovoide(p, r(2.55, 3.15, 1.1), B), '#fff8ea', w=1.15, res=0.09 * k, omb=0.3, brill=0.2); o = p + B @ A(0.42, -0.10, 0.85) * k
    g.posa('ir', ovoide(o, r(1.75, 2.3, 0.45), B), '#7a3f1c', w=0.7, res=0.06 * k, omb=0.3); g.posa('ni', ovoide(o + B @ A(0.05, 0.15, 0.22) * k, r(1.2, 1.7, 0.4), B), '#1a0c12', w=0, res=0.05 * k, pla=1)
    g.posa('b1', ovoide(o + B @ A(-0.62, 0.95, 0.62) * k, r(0.62, 0.72, 0.2), B), '#ffffff', w=0, res=0.04 * k, emet=1, ombra=0); g.posa('b2', ovoide(o + B @ A(0.62, -0.95, 0.62) * k, r(0.3, 0.34, 0.2), B), '#ffe2c0', w=0, res=0.04 * k, emet=1, ombra=0)
    sup = lambda L, n=11: np.array([toca(cr, q(x, y, 30), d(0, 0, -1))[0] for x, y in corba(np.array([(x, y, 0) for x, y in L], float), pas=n)[:, :2]])
    C = sup([(-8.5, 5.4), (-7.6, 7.2), (-5.6, 7.9), (-3.6, 6.9)]); g.posa('pa', tubm(C + n * 0.2 * k, np.interp(np.linspace(0, 1, len(C)), [0, 0.5, 1], [0.2, 0.62, 0.2]) * k, 9), PELL, w=1.0, res=0.09)
    C = sup([(3.0, 3.0), (4.1, 4.7), (5.8, 5.2), (7.5, 4.4), (8.6, 2.6)]); g.posa('gu', tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.5, 1], [0.22, 0.72, 0.22]) * k, 9), FOSC, w=0, res=0.07, pla=1)   # el que pica: un arc content
    for L, a in (([(-9.4, 8.2), (-7.4, 10.2), (-4.4, 10.2)], 0.72), ([(4.4, 7.5), (6.4, 7.9), (8.8, 6.0)], 0.66)): C = sup(L, 7); g.posa('ce%d' % L[0][0], tubm(C + d(0, 0, 0.25) * k, np.interp(np.linspace(0, 1, len(C)), [0, 0.35, 1], [0.3, a, 0.18]) * k, 9), '#8a3c3c', w=0.9, res=0.08)
    for s in (-1, 1):   # les galtes vermelles
        for i in range(3): a = 8.4 * s + (i - 1) * 1.15; g.raya([toca(cr, q(a + 0.45 * u, -1.6 + 1.5 * u, 30), d(0, 0, -1))[0] for u in np.linspace(-0.5, 0.5, 5)], 0.6 * k, marge=1.2, c='#cf5a5c')
    # les orelles, toves: l'una dreta, l'altra amb la punta caiguda i l'anella
    F0 = [(0.6, 11.4), (2.6, 9.0), (4.8, 5.0), (4.9, 1.6), (3.4, -1.0), (-3.4, -1.0), (-4.9, 1.6), (-4.6, 5.0), (-1.8, 9.0)]; F1 = [(4.4, 6.2), (4.9, 3.6), (4.6, 1.0), (3.4, -1.0), (-3.4, -1.0), (-4.6, 1.0), (-4.9, 3.6), (-4.4, 6.2), (0, 6.9)]
    F2 = [(4.5, 0.4), (3.6, -2.8), (0.8, -5.6), (-1.0, -5.4), (-3.6, -2.6), (-4.5, 0.4), (0, 1.3)]; esc = lambda L, u: [(x * k * u, y * k * u) for x, y in L]
    for s, F in ((-1, F0), (1, F1)):
        o = q(8.4 * s, 7.6, -1.0); D = T @ rot(Z_, -36 * s) @ rot(Y_, 24 * s) @ rot(X_, 10)
        g.posa('or%d' % s, placa(esc(F, 1.0), 1.25 * k, o, D, r=0.7 * k, bisell=0.6 * k), PELL, w=w * 0.9, res=0.14 * k, brill=0.25, pell=pell_(20 + s)); g.posa('oi%d' % s, placa(esc(F0 if s < 0 else F1, 0.66), 0.5 * k, o + D @ A(0, 0.6, 1.15) * k, D, r=0.4 * k), '#c4606a', w=0.7, res=0.12 * k, pla=0.35)
    oo = o + D @ A(0, 6.3, 0.9) * k; g.posa('op', placa(esc(F2, 1.0), 1.1 * k, oo, D @ rot(X_, -26), r=0.7 * k, bisell=0.5 * k), PELL, w=w * 0.9, res=0.14 * k, brill=0.25, pell=pell_(27))
    g.posa('an', aro(o + D @ A(4.7, 0.2, 0.9) * k, 1.2 * k, 2.1 * k, 0.5 * k, T @ rot(Z_, -12) @ rot(X_, 90) @ rot(Z_, 14)), LLAU, w=0.95, res=0.09 * k, brill=0.95, pell=met(6))
    return cr

def mocador(g, c, T, r1, r2, k=1.0, w=1.4):
    """El mocador del coll: el rotllo, el nus de costat i les dues puntes."""
    L = np.array([c + T @ A(r1 * np.sin(a), -1.6 * np.cos(a) + 0.35 * np.sin(5 * a), r2 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 49)]); g.posa('mc', rugos(tub(L, [(2.5 + 0.35 * np.sin(7 * a)) * k for a in np.linspace(0, 2 * np.pi, 49)], k=0.8 * k), 0.10, 1.6, 4), MOC, w=w, res=0.18, brill=0.15, pell=drap(MOC, MOC2, 5, 0.26))
    n = c + T @ A(r1 * 0.52, -1.5, r2 * 0.92); g.posa('mn', ovoide(n, (2.3 * k, 2.0 * k, 1.8 * k), T @ rot(Z_, -20)), MOC, w=w * 0.9, res=0.14, pell=drap(MOC, MOC2, 8, 0.26))
    for i, (x, y, z) in enumerate(((2.6, -8.2, 1.6), (7.6, -5.4, 0.6))): V = corba([n, n + T @ A(x * 0.45, y * 0.35, z + 0.9) * k, n + T @ A(x, y, z) * k], pas=6); g.posa('mq%d' % i, tubm(V, np.interp(np.linspace(0, 1, len(V)), [0, 0.6, 1], [1.0, 2.1, 0.5]) * k, 11), MOC, w=w * 0.85, res=0.14, pell=drap(MOC, MOC2, 11 + i, 0.3))

def dit_(g, n, P, r0, r1, w=1.0): P = corba(P, pas=7); g.posa(n, tubm(P, np.linspace(r0, r1, len(P)), 12), PELL, w=w, res=0.13, brill=0.2, pell=pell_(33))
def brac(g, n, sh, co, m):   # la màniga arromangada i l'avantbrac despullat
    sh, co, m = A(*sh), A(*co), A(*m); x = co + (m - co) * 0.18; maniga(g, n + 's', sh, co, x, CAM, (5.4, 5.2, 4.8, 5.4), '#4a3a30', drap(CAM, CAM2, 14, 0.24), w=1.35); g.posa(n + 'a', con(x, m, 3.7, 3.0), PELL, w=1.3, res=0.17, brill=0.2, pell=pell_(9))

def gran():
    g = Figura(gir=-12, cap=5, U=78, y0=60.5, alt=60.5, px=12); q = lambda x, y, z=0.0: A(x, y, z)
    # la panxa, amb la camisa i la jupa oberta
    pa = U(ovoide(q(0, 2, 0.6), (14.2, 14.2, 11.8)), ovoide(q(0, 12, -0.5), (10.8, 7.6, 8.6)), k=4); g.posa('pa', pa, CAM, w=1.5, res=0.2, pell=drap(CAM, CAM2, 6, 0.2))
    ju = treu(U(ovoide(q(0, 1.4, -0.8), (15.8, 15.4, 12.4)), ovoide(q(0, 12.6, -1.4), (12.4, 7.6, 9.2)), k=4), con(q(0, -18, 14), q(0, 18, 13), 5.6, 3.6), k=0.5); g.posa('ju', rugos(ju, 0.10, 3.0, 7), JUP, w=1.6, res=0.2, rev='#12131f', brill=0.15, pell=drap(JUP, JUP2, 8, 0.24))
    for i, y in enumerate((5.6, 0.2)):
        p, n = toca(pa, (0.6, y, 0), (0, 0, -1)); reblo(g, 'bt%d' % i, p + n * 0.15, n, '#f0c870', 1.2, 0.95)
    mocador(g, q(0, 16.6, 0.6), rot(X_, 8), 9.6, 8.4, 1.1)
    # el cap, tombat cap a la pedra que cau
    cap_(g, q(-0.6, 29.6, 2.6), rot(Z_, 7) @ rot(Y_, 12) @ rot(X_, 3), 1.16, 1.6)
    # amb un brac, la pedra grossa, com un amic
    S_ = q(-17.0, 1.5, 9.0); gema(g, 'gg', S_, g.R.T @ rot(Z_, 6), 1.16, SA, -10, 21, 1.2, 1.6); g.glow(S_ + A(0, 2, 5), 16, '#2f8cff', 0.42); g.fanal(S_ + A(8, 6, 8), '#5fa6ff', 0.55, 24)
    m = S_ + A(-8.6, 4.6, 1.0); brac(g, 'be', (-10.6, 13.4, 0.0), (-20.6, 15.4, 0.0), m); g.posa('mep', ovoide(m + A(-0.4, -0.6, 1.8), (2.8, 3.6, 3.2)), PELL, w=1.2, res=0.15, brill=0.2, pell=pell_(31))
    for i, y in enumerate((2.0, -0.6, -3.0)): dit_(g, 'me%d' % i, [m + A(-0.6, y - 0.4, 3.0), m + A(2.2, y - 0.5, 6.8), m + A(6.2, y - 0.9, 8.0)], 1.75, 1.45)
    # i amb l'altre s'ha llençat un safir cap a la ranura: el polze encara és enlaire
    co, m = q(19.6, 5.6, 5.0), q(20.4, 18.6, 11.0); brac(g, 'bd', (10.8, 13.2, 0.0), co, m); u = A(0.05, 0.9, 0.25)
    pm = m + u * 2.4; g.posa('mdp', ovoide(pm, (3.7, 3.4, 2.8), rot(Z_, -6)), PELL, w=1.25, res=0.15, brill=0.2, pell=pell_(35))
    for i, y in enumerate((1.9, -0.2, -2.2)): dit_(g, 'md%d' % i, [pm + A(2.4, y + 0.6, 0.8), pm + A(1.6, y + 0.5, 3.2), pm + A(-1.6, y + 0.3, 3.3)], 1.6, 1.35)
    dit_(g, 'mdt', [pm + A(-1.8, 1.6, 1.0), pm + A(-2.6, 4.6, 1.8), pm + A(-1.8, 7.4, 1.6)], 1.7, 1.4, 1.1)
    v = q(5.0, 53.4, 6.0); gema(g, 'gv', v, g.R.T, 0.70, SA, 24, 61, 1.15, 1.45); g.glow(v, 10, '#3f94ff', 0.6); g.fanal(v + A(-2, -3, 4), '#7ab6ff', 0.7, 20)
    for i, L in enumerate(([(19.4, 32.5), (18.6, 42.0), (13.6, 49.0)], [(22.2, 34.0), (21.6, 43.6), (16.0, 51.4)])): g.raya(corba(np.array([(x, y, 6.0) for x, y in L], float), pas=9), 0.6 - 0.12 * i, marge=99, c='#cfe6ff')   # el camí que ha fet
    # les que ja té
    for i, (x, y, z, k, gz, ll) in enumerate(((13.4, -7.6, 13.0, 0.74, 20, 1.1), (6.6, -9.6, 14.6, 0.56, -34, 1.0), (19.6, -9.0, 10.0, 0.60, 48, 1.05), (-5.0, -9.4, 15.0, 0.62, 12, 1.05))): gema(g, 'gs%d' % i, q(x, y, z), g.R.T, k, SA, gz, 40 + i, ll, 1.3)
    g.glow(q(12, -7, 14), 13, '#2f8cff', 0.3)
    return g

def petit(): g = fig(U=45, gir=0, cap=0); T = g.R.T @ rot(Z_, 6) @ rot(Y_, 10) @ rot(X_, 5); cap_(g, g.R.T @ A(-0.2, -1.6, 0), T, 1.12, 1.9); return g

def fes(v): return gran() if v == 'gran' else petit()
NOMS = {'ret_guardiola': 'gran', 'ic_guardiola': 'petit'}
