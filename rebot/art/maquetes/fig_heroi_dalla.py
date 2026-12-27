# La Dalla: fa la feina de sempre, a peu i de nit. No és dolenta: és puntual. A la làmpada hi porta les ànimes que encara no han volgut marxar.
import sys
from heroi import *
CAP, CAP2, CAP3, FOL, OS, OS2, FUL, FUL2, FUL3, MAN, MAN2, LL, LLB, ANI, ANI2, FER, FER2, OR, OR2 = '#3a2c5c', '#181230', '#5c4a8c', '#7a2a5a', '#ece2cc', '#8c7c6c', '#c8d8dc', '#5a7084', '#f4ffff', '#6a4a3a', '#33211f', '#5cffb0', '#eafff4', '#7dffc0', '#1e9a78', '#4a4660', '#201d30', '#d8a850', '#7a4e28'
nit = lambda s: drap(CAP, CAP2, s, 0.55, 0.02, 0.45); fer = taques(FER, FER2, 1.8, 0.18, 7); dor = taques(OR, OR2, 1.5, 0.2, 3); osp = taques(OS, OS2, 1.7, 0.18, 6); fus = taques(MAN, MAN2, 1.9, 0.2, 9, 0.12, (0.6, 2.4, 0.6))

def anima(g, nom, p, d, k=1.0, cara=True, z=0.0):
    """Una ànima petita: una flama amb dos ulls i la boca oberta."""
    p, d = A(*p), A(*d) / np.linalg.norm(d); c = p + d * 1.5 * k; q = A(-d[1], d[0], 0)
    P = corba([c, c + d * 1.8 * k + q * (0.5 + z) * k, c + d * 3.6 * k - q * 0.5 * k, c + d * 5.6 * k + q * (0.9 + z) * k], pas=6); m = U(esfera(c, 1.55 * k), con(c, P[3], 1.5 * k, 1.15 * k), k=0.3 * k); g.posa(nom, m, ANI, w=0.85, emet=0.72, ombra=0, res=0.09, pell=lambda V, N: hexa(ANI2) + (hexa('#e6fff4') - hexa(ANI2)) * st(-0.3, 0.9, N[:, 1] * 0.3 + N[:, 2] * 0.9)[:, None]); g.posa(nom + 'q', tubm(P, np.linspace(1.35, 0.05, len(P)) * k, 9), ANI, w=0.8, emet=0.7, ombra=0, res=0.09); g.glow(c, 4.6 * k, LL, 0.42)
    if cara: [g.posa('%so%d' % (nom, i), ovoide(c + A(x, y, 1.42) * k, (rx * k, ry * k, 0.3 * k)), '#0c3a30', w=0, emet=0.0, ombra=0, res=0.05) for i, (x, y, rx, ry) in enumerate(((-0.52, 0.25, 0.30, 0.42), (0.52, 0.25, 0.30, 0.42), (0.0, -0.65, 0.30, 0.42)))]

def cap_dalla(g, cc, T, cara='', k=1.0, z=0.0):
    """Mitja màscara d'os sota una caputxa que li va gran; a dins hi crema un foc verd."""
    h = lambda *v: cc + T @ (A(*v) * k)
    cr = U(ovoide(h(0, 1.0, 0.2), (3.9 * k, 4.1 * k, 3.9 * k), T), con(h(0, -1.6, 1.6), h(0, -3.6, 2.6), 2.5 * k, 1.35 * k), con(h(-2.4, -0.7, 2.6), h(2.4, -0.7, 2.6), 1.1 * k, 1.1 * k), k=0.9 * k)
    for s in (-1, 1): cr = treu(cr, ovoide(h(1.62 * s, 0.55, 4.1), (1.18 * k, 1.12 * k, 1.5 * k), T @ rot((0, 0, 1), 14 * s)), k=0.25 * k)
    cr = treu(cr, con(h(0, -0.5, 4.3), h(0, -1.45, 4.5), 0.25 * k, 0.55 * k), k=0.12 * k); g.posa('cr', cr, OS, w=1.05, res=0.11, pell=osp)
    for s in (-1, 1): p = h(1.62 * s, 0.50, 3.15); g.posa('ul%d' % s, ovoide(p, (1.35 * k, 1.3 * k, 0.6 * k), T @ rot((0, 0, 1), 15 * s)), '#10352c', w=0, emet=0.25, ombra=0, res=0.07); g.posa('up%d' % s, ovoide(p + T @ A(0.1, -0.1, 0.75), ((0.66 if cara != 'a' else 0.8) * k, (0.56 if cara != 'f' else 0.3) * k, 0.3 * k), T @ rot((0, 0, 1), 15 * s)), LLB, w=0, emet=1.0, ombra=0, res=0.05); g.glow(p + T @ A(0.1, 0, 1.4), 1.9 * k, LL, 0.55); g.glow(p + T @ A(0.5 * s, 1.5, 1.2), 1.7 * k, LL, 0.28)
    # l'esquerda i els punts d'or amb què se la va apedaçar
    f = lambda x, y: toca(cr, h(x, y, 0), T @ A(0, 0, -1)); g.raya([f(*q)[0] for q in ((1.4, 4.6), (1.0, 3.6), (1.7, 2.9), (1.3, 1.9))], 0.7, marge=1.3); [g.posa('gr%d' % i, con(f(x - 0.55, y + 0.1)[0], f(x + 0.55, y - 0.1)[0], 0.15 * k, 0.15 * k), OR, w=0.4, brill=0.6, res=0.05) for i, (x, y) in enumerate(((1.15, 4.0), (1.4, 3.1), (1.5, 2.3)))]
    ob = {'a': 1.1, 'f': 0.9}.get(cara, 0.12)
    for i in range(6): x = (i - 2.5) * 0.66; p = h(x, -3.75 + 0.12 * abs(x), 3.55 - 0.16 * x * x); g.posa('dd%d' % i, U(ovoide(p, (0.32 * k, 0.72 * k, 0.4 * k), T), k=0), OS, w=0.55, res=0.06, pell=osp)
    g.posa('foc', ovoide(h(0, -4.6, 2.3), (1.8 * k, (0.5 + ob * 0.6) * k, 0.8 * k), T), '#1a6a54', w=0, emet=0.6, res=0.08); g.posa('mx', torn([(1.0, -0.6), (1.6, -0.6), (1.7, 0.5), (1.1, 0.6)], h(0, -5.3 - ob, 2.7), T).escala((1.35, 1, 1), h(0, -5.3 - ob, 2.7)), OS, w=0.85, res=0.09, pell=osp)
    # la caputxa: alta, caiguda enrere, amb la vora com una boca; per dins, porpra
    nu, nv = 60, 26; V = np.zeros((nu, nv, 3))
    for i, a in enumerate(np.linspace(0, 2 * np.pi, nu, endpoint=False)):
        ca, sa = np.cos(a), np.sin(a); vora = h(5.7 * ca + 0.15 * np.sin(5 * a), 0.6 + (7.6 if sa > 0 else 6.4) * sa + 0.2 * np.cos(7 * a), 3.4 + 1.5 * max(0, sa) ** 2 - 1.0 * abs(ca))
        for j, t in enumerate(np.linspace(0, 1, nv)): u = t ** 0.9; r = np.sqrt(max(0.0, 1 - u ** 2.4)); q = h(5.7 * ca * r * (1 + 0.16 * np.sin(np.pi * u)), 0.6 + (7.6 if sa > 0 else 6.4) * sa * r + (5.2 * u ** 1.8 + 0.7 * np.sin(np.pi * u)), 3.4 - 10.0 * u + 1.2 * np.sin(np.pi * u) - (1.0 * abs(ca) - 1.5 * max(0, sa) ** 2) * (1 - u)); V[i, j] = vora if j == 0 else q
    g.posa('cpx', graella(np.concatenate([V, V[:1]], 0)[::-1]), CAP, rev=FOL, w=1.2, plec=0.30, pell=nit(5)); P = np.concatenate([V[:, 0], V[:1, 0]]); g.posa('cpv', tubm(P, 0.50 * k, 8), CAP3, w=0.95, res=0.1, pell=drap(CAP3, CAP, 8, 1.0)); g.posa('cpp', tubm(corba([h(0, 5.4, -5.8), h(-0.6 + z * 0.2, 6.8, -8.4), h(-1.8 + z * 0.4, 5.0, -10.6), h(-2.6 + z * 0.6, 2.0, -11.4)], pas=6), np.linspace(1.9, 0.12, 19) * k, 10), CAP, w=1.0, pell=nit(6)); p = h(-2.7 + z * 0.6, 1.6, -11.4); g.fanal(h(0, -2, 8), LL, 0.16, 8 * k); return h

def dalla(g, m, d, L, n, ll=1.0, z=0.0):
    """La dalla: mànec tort de noguera i una fulla que canta quan passa a prop d'algú."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, zz=0.0: m + B @ A(x, y, zz); P = corba([w_(-0.5, -14.0), w_(0.35, -7.0), w_(0, 0), w_(-0.35, L * 0.45), w_(0.1, L * 0.8), w_(0.6, L)], pas=8); g.posa('dm', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.5, 1], [0.62, 0.72, 0.85]), 10), MAN, w=1.0, pell=fus); g.posa('dr', con(w_(-0.5, -14.6), w_(-0.42, -12.6), 0.95, 0.85), FER, w=0.9, brill=0.5, res=0.1, pell=fer)
    q = w_(0.6, L); g.posa('dc', U(con(q + B @ A(0, -1.6, 0), q + B @ A(0, 1.2, 0), 1.45, 1.6), con(q, q + B @ A(-2.6, 0.6, 0), 1.2, 1.0), k=0.4), FER, w=1.0, brill=0.5, res=0.11, pell=fer); crani(g, 'dk', q + B @ A(0.1, 0.7, 1.5), B @ rot((0, 0, 1), -4), 0.40, OS)
    # la fulla: una lluna menguant cap a l'esquerra
    fo, de = [], []
    for t in np.linspace(0, 1, 15): a = np.radians(8 + 104 * t); fo.append((-1.4 - 17.0 * ll * np.sin(a) ** 1.0 * 1.0, 1.9 + 3.6 * np.sin(np.pi * min(1, t * 1.15)) - 13.5 * ll * (1 - np.cos(a)) * 0.72 * t ** 0.35))
    for t in np.linspace(1, 0, 15)[1:]: a = np.radians(8 + 104 * t); x, y = -1.4 - 17.0 * ll * np.sin(a), 1.9 + 3.6 * np.sin(np.pi * min(1, t * 1.15)) - 13.5 * ll * (1 - np.cos(a)) * 0.72 * t ** 0.35; g_ = 4.6 * (1 - t) ** 0.55 * (0.7 + 0.3 * np.sin(np.pi * t)); de.append((x + g_ * 0.55 * t, y - g_))
    m_ = fo + de; ar = lambda C: sum(C[i][0] * C[(i + 1) % len(C)][1] - C[(i + 1) % len(C)][0] * C[i][1] for i in range(len(C))); m_ = m_ if ar(m_) > 0 else m_[::-1]
    def full(V, N): L_ = (V - q) @ B; t = st(1.5, -9.0, L_[:, 1] + 0.55 * L_[:, 0] * 0.0 + 1.6 * soroll3(V * 0.5, 3)); C = hexa(FUL2) + (hexa(FUL) - hexa(FUL2)) * st(-1.0, 2.6, L_[:, 1] + 0.5 * soroll3(V * 0.9, 5))[:, None]; return C + (hexa(FUL3) - C) * (st(0.25, 0.8, 1 - np.abs(N @ B[:, 2])) * 0.8)[:, None]
    g.posa('df', placa(m_, 0.75, q, B, r=0.05, bisell=0.38), FUL, w=1.15, brill=0.85, res=0.12, pell=full); vora = np.array([q + B @ A(x, y + 0.25, 0.45) for x, y in de[::-1]]); g.posa('dv', tubm(corba(list(vora[::2]), pas=5), 0.17, 6), LL, w=0, emet=0.95, ombra=0); [g.glow(v, 3.6, LL, 0.20) for v in vora[2::3]]; g.fanal(q + B @ A(-8 * ll, -2, 6), LL, 0.42, 11)
    for i, t in enumerate((0.30, 0.52)): v = q + B @ A(*de[::-1][int(t * 13)], 0.7); g.raya([v + B @ A(0.6, 1.5, 0), v + B @ A(0.1, 0.8, 0), v + B @ A(0.4, 0.2, 0)], 0.5, marge=1.2)
    return q, B

def lampada(g, p, k=1.0, z=0.0):
    """Un rellotge de sorra de ferro: en lloc de sorra, ànimes."""
    B = rot((0, 0, 1), z * 3.0); w_ = lambda x, y, zz=0.0: p + B @ (A(x, y, zz) * k)
    for y, r in ((0.0, 2.7), (-8.6, 2.9)): g.posa('lt%d' % int(-y), torn([(0, -0.55), (r, -0.5), (r + 0.35, 0), (r, 0.5), (0, 0.55)], w_(0, y - 1.0), B, ), OR, w=0.95, brill=0.55, res=0.1, pell=dor)
    g.posa('lv', U(ovoide(w_(0, -3.2), (2.05 * k, 2.1 * k, 2.05 * k), B), ovoide(w_(0, -7.4), (2.15 * k, 2.0 * k, 2.15 * k), B), k=0.35 * k), ANI, w=0.8, emet=0.62, ombra=0, res=0.1, brill=0.8, pell=lambda V, N: hexa(ANI2) + (hexa('#d8fff0') - hexa(ANI2)) * (st(-0.2, 0.9, N[:, 2] + 0.6 * soroll3(V * 0.7, 6)))[:, None]); [g.posa('lb%d' % i, con(w_(2.6 * np.sin(a), -0.9, 2.6 * np.cos(a)), w_(2.75 * np.sin(a), -9.6, 2.75 * np.cos(a)), 0.32 * k, 0.32 * k), OR, w=0.7, brill=0.5, res=0.08, pell=dor) for i, a in enumerate(np.radians((-72, -14, 48, 110)))]; g.posa('la', aro(w_(0, 0.9), 0.65 * k, 1.15 * k, 0.45 * k, B @ rot((1, 0, 0), 90), 0.12), OR, w=0.8, brill=0.5, res=0.08, pell=dor)
    [g.posa('lo%d' % i, ovoide(w_(x, y, 2.05), (0.26 * k, 0.38 * k, 0.2 * k)), '#0c3a30', w=0, ombra=0, res=0.05) for i, (x, y) in enumerate(((0.35, -2.9), (1.25, -2.9), (0.8, -3.8), (-0.4, -7.2), (0.5, -7.2), (0.05, -8.1)))]; g.glow(w_(0, -5, 2), 8.5 * k, LL, 0.55); g.fanal(w_(0, -5, 5), LL, 0.7, 10 * k); return w_

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=94, y0=70, alt=78); o = cosse(pose, a=(0.9, -0.3, 0.9)); z = tria(pose, q=0, a=-2.6, f=2.6, c=-1.0, d=0.6)
    tors = U(ovoide(A(0, 16.4, 0) + o, (5.0, 5.4, 4.2)), ovoide(A(0, 11.6, 0) + o * 0.7, (4.4, 3.4, 4.0)), k=1.6); g.posa('tors', tors, CAP, w=1.05, res=0.15, pell=nit(4)); f = lambda x, y, e=0.0: toca(tors.infla(e), A(x, y, 0) + o, (0, 0, -1))
    G = vestit(U(tors.infla(0.2), ovoide(A(0, 8.0, 0) + o * 0.5, (5.4, 4.4, 5.0)), k=1.5), 12.6 + o[1], 1.2, (4.4, 4.0), (10.6, 8.6), (o[0] * 0.8, o[2] * 0.8), (z * 0.8 - 1.0, 0.0), 1.1, 9, nu=90, nv=32, s=7, vent=(z * 2.0 - 1.4, 0, -1.4), passos=200); Gf = fina(G, 4, True); g.posa('fald', graella(esparraca(Gf, 0.30, 11, 5, True), True), CAP, rev=FOL, w=1.2, plec=0.36, pell=nit(6))
    G = vestit(tors.infla(0.9), 12.0 + o[1], 2.6, (5.4, 5.0), (8.6, 8.0), (o[0], o[2]), (z * 0.6 - 0.6, 1.6), 0.9, 6, nu=44, nv=24, s=9, a0=-38, a1=38, vent=(z * 2.0 - 1.0, 0.3, 1.5), passos=130); g.posa('fal2', graella(esparraca(fina(G, 4), 0.34, 7, 8)), FOL, rev=CAP, w=1.1, plec=0.34, pell=drap(FOL, '#3a1236', 9))
    # els peus: ossos nets
    for s, (p, a, ta) in zip((-1, 1), peus(pose, 3.0, 3.6)): Q = rot((0, 1, 0), a) @ rot((1, 0, 0), ta); p = A(p[0], p[1] + 0.4, p[2]); os(g, 'ti%d' % s, A(2.0 * s, 7.6, 0) + o * 0.5, p + Q @ A(0, 1.2, -0.8), 0.62, OS); [g.posa('do%d%d' % (s, i), U(con(p + Q @ A(x * 0.4, 0.8, -0.4), p + Q @ A(x, 0.3, 2.6), 0.52, 0.48), con(p + Q @ A(x, 0.3, 2.6), p + Q @ A(x * 1.25, 0.05, 4.7 - 0.25 * abs(x)), 0.50, 0.32), k=0.12), OS, w=0.75, res=0.08, pell=osp) for i, x in enumerate((-1.7, -0.55, 0.6, 1.7))]
    # el cinyell de corda, amb les creus de fusta dels que ja ha dut
    C0 = A(0, 11.6, 0) + o * 0.8; corda(g, 'cd', [C0 + A(5.2 * np.sin(a), 0.25 * np.sin(3 * a), 4.8 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 26)], 0.72, OR, 7) if 'corda' in globals() else None
    p, n = toca(tors.infla(1.0), C0 + A(-1.6, 0, 0), (0, 0, -1)); lampada(g, p + A(-0.6 + z * 0.3, -1.6, 1.8), 0.72, z)
    for i, (x, dy, k) in enumerate(((2.6, -2.6, 0.6), (4.2, -3.4, 0.5))): q, n = toca(tors.infla(1.0), C0 + A(x, 0, 0), (0, 0, -1)); v = q + A(z * 0.3, dy, 1.2); g.posa('hk%d' % i, con(q, v, 0.18, 0.18), MAN, w=0.4, res=0.06); g.posa('hc%d' % i, U(con(v + A(0, 0.4, 0), v + A(0.2, -4.2 * k - 1, 0.2), 0.42, 0.42), con(v + A(-1.2, -1.4, 0.05), v + A(1.3, -1.2, 0.1), 0.40, 0.40), k=0.05), MAN, w=0.75, res=0.08, pell=fus)
    # la capa esparracada
    ct = U(tors.infla(0.5), con(A(-2, 19.6, -0.4) + o, A(-6.6, 18.4, 0) + o, 2.4, 2.7), con(A(2, 19.6, -0.4) + o, A(6.6, 18.4, 0) + o, 2.4, 2.7), k=1.2); Gc = fina(vestit(ct, 21.0 + o[1], 2.0, (4.4, 4.0), (15.6, 12.0), (o[0], o[2] - 0.4), (o[0] - 2.4 + z * 1.0, o[2] - 3.4), 1.3, 8, nu=80, nv=32, s=12, a0=58, a1=302, vent=(z * 2.6 - 3.0, 1.2, -6), passos=210), 4); g.posa('capa', graella(esparraca(Gc, 0.42, 15, 6)), CAP, rev=FOL, w=1.25, plec=0.36, pell=nit(8))
    # el coll: la caputxa hi reposa, amb una calavera de fermall
    col = [A(6.2 * np.sin(a), 20.2 - 1.6 * np.cos(a) ** 2 * (1 if np.cos(a) > 0 else 0.2), 4.8 * np.cos(a) + 0.2) + o for a in np.linspace(0, 2 * np.pi, 26)]; g.posa('coll', tubm(corba(col, pas=3), 1.75, 10), CAP3, w=1.05, pell=drap(CAP3, CAP, 11, 0.9)); p = A(0.2, 17.9, 6.6) + o; crani(g, 'fm', p, rot((1, 0, 0), 6), 0.34, OS); [g.posa('fc%d' % s, tubm(corba([p + A(0.9 * s, 0.1, 0), p + A(3.0 * s, -0.9, -0.5), p + A(5.0 * s, 0.6, -2.2)], pas=6), 0.30, 7), OR, w=0.6, brill=0.6, pell=dor) for s in (-1, 1)]
    cc = A(0.2, 27.2, 1.8) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -11), f=rot((0, 0, 1), 13), c=rot((0, 0, 1), -6), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 8) @ rot((1, 0, 0), tria(pose, q=9, a=4, f=-8, c=9, d=9)); cap_dalla(g, cc, T, pose, 1.0, z)
    ma_os = lambda n, m, d, d2: puny(g, n, m, d, d2, OS, 0.72, 1.35, ma=-1 if n == 'm1' else 1, w=0.95)
    sh = A(5.6, 18.4, 0.8) + o; co, m, d = gest(pose, q=((12.2, 14.4, 2.6), (14.6, 15.6, 7.8), (0.05, 1, -0.02)), a=((13.0, 17.4, 1.8), (16.4, 17.8, 6.8), (0.82, 0.75, 0.3)), f=((12.4, 15.4, 1.4), (16.0, 16.6, 5.0), (0.42, 1, 0)), c=((12.0, 14.0, 2.0), (14.2, 15.0, 7.0), (0.12, 1, -0.02)), d=((12.4, 14.8, 3.6), (14.8, 16.2, 8.4), (0.0, 1, -0.02))); co, m = co + o, m + o; d /= np.linalg.norm(d); dalla(g, m, d, 27.0 if pose != 'a' else 22.0, (0.05, 0.02, 1), 1.22, z); agafa(g, '1', -1, sh, co, m, d, 0.78, OS, CAP, 1.25, (2.6, 2.7, 3.0, 4.6), FOL, nit(12))
    # l'altra mà: a sobre, una ànima que encara dubta
    sh = A(-5.6, 18.4, 0.8) + o; co, m, d = gest(pose, q=((-12.0, 14.0, 2.4), (-13.4, 15.4, 6.4), (-0.80, 0.50, 0.40)), a=((-13.0, 16.4, 0.8), (-17.0, 18.0, 5.0), (-0.75, 0.55, 0.4)), f=((-12.4, 15.0, 1.4), (-15.2, 17.0, 5.0), (-0.6, 0.7, 0.3)), c=((-11.8, 13.8, 3.0), (-13.0, 14.8, 7.0), (-0.76, 0.46, 0.46)), d=((-12.2, 14.2, 1.6), (-14.0, 15.8, 6.0), (-0.82, 0.54, 0.36))); co, m = co + o, m + o; d /= np.linalg.norm(d); g.posa('mb', U(con(sh, co, 2.6, 2.7), con(co, m - d * 1.4, 2.6, 2.4), k=0.8), CAP, w=1.0, res=0.14, pell=nit(13)); u = m - d * 1.2; g.posa('mv', torn([(1.4, -0.5), (2.7, -0.4), (3.0, 0.5), (2.5, 0.9), (1.4, 0.6)], u, base((m - co) / np.linalg.norm(m - co), (0, 1, 0.1))), FOL, w=0.95, res=0.12, pell=drap(FOL, '#3a1236', 6)); ma(g, 'ma', m, d, A(0.45, 0.85, 0.15), OS, 1.12, 0.30, 0.40, urpa='#d8ccb0', polze=1.0); anima(g, 'an', m + A(-2.6, 4.6, 2.0), (0.10, 1, 0), 1.05, True, z * 0.2); anima(g, 'a2', A(-17.0, 26.5, -1.0) + o * 0.3, (0.5, 0.9, 0), 0.62, True, 0.3); return g

NOMS = {'dalla': '', 'dalla_a': 'a', 'dalla_f': 'f', 'dalla_c': 'c', 'dalla_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
