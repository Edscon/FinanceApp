# El Titellaire: portava el teatre a l'esquena de fira en fira, fins que el teatre se li va quedar a sobre. Ara els fils els estira ell, i no li cal que el públic sigui viu.
import sys
from heroi import *
TEL, TEL2, TEL3, OR, OR2, FUS, FUS2, FUS3, CAR, CAR2, LL, LLB, CAP, CAP2, ARM, ARM2, BLA, BLA2, BOT, PANT, OS, OS2, NEG = '#7c3f9e', '#371a55', '#b57ad2', '#e6b04a', '#8a562a', '#a86e42', '#5a3424', '#d39a62', '#e9bd8c', '#a2663f', '#8dff9a', '#d8ffd8', '#2f4a52', '#172630', '#c8963c', '#75481f', '#f3ead8', '#b3a39a', '#33262c', '#4c4454', '#f0e6d2', '#a3909a', '#17121c'
dor = taques(OR, OR2, 1.7, 0.18, 5); fus = lambda s=1, e=(0.6, 2.4, 0.6), a=FUS, b=FUS2: taques(a, b, 1.7, 0.2, s, 0.12, e)

def cap_titellaire(g, cc, T, cara='', k=1.0, z=0.0):
    """Una cara de fusta tallada fa molts anys, amb la mandíbula de frontissa, dins del seu propi teatre."""
    h = lambda *v: cc + T @ (A(*v) * k); cap = U(ovoide(h(0, 0.7, 0), (3.9 * k, 4.3 * k, 3.8 * k), T), ovoide(h(0, -1.6, 0.6), (3.3 * k, 2.4 * k, 3.4 * k), T), k=0.8 * k); fi = fus(3, (0.7, 1.9, 0.7), CAR, CAR2)
    g.posa('cap', cap, CAR, w=1.0, res=0.12, brill=0.2, pell=lambda V, N: (lambda C, L: C + (hexa('#c84a3a') - C) * (np.exp(-((np.abs(L[:, 0]) - 2.5) ** 2 + (L[:, 1] + 0.9) ** 2) / 0.9) * 0.85)[:, None])(fi(V, N), ((V - cc) @ T) / k)); f = lambda x, y: toca(cap, h(x, y, 0), T @ A(0, 0, -1))
    ob = {'a': 1.7, 'f': 1.2}.get(cara, 0.35); g.posa('goa', caixa(h(0, -3.0 - ob * 0.4, 2.0), (2.1 * k, (0.5 + ob * 0.7) * k, 1.5 * k), 0.2, T), '#2a1218', w=0.4, res=0.1); man = treu(U(ovoide(h(0, -4.0 - ob, 0.8), (2.5 * k, 1.35 * k, 3.1 * k), T), caixa(h(0, -3.7 - ob, 2.6), (2.0 * k, 0.8 * k, 1.1 * k), 0.4, T), k=0.5), caixa(h(0, -2.2 - ob, 2.6), (4 * k, 1.0 * k, 4 * k), 0.1, T)); g.posa('man', man, CAR, w=1.0, res=0.1, brill=0.2, pell=fus(7, (0.7, 1.9, 0.7), CAR, CAR2)); [g.posa('de%d' % i, caixa(h(x, -3.05 - ob, 3.5 - 0.15 * x * x), (0.42 * k, 0.42 * k, 0.24 * k), 0.08, T), '#fff2dc', w=0.45, res=0.05) for i, x in enumerate((-1.3, -0.45, 0.45, 1.3))]
    for s in (-1, 1): g.raya([f(1.7 * s, y)[0] for y in np.linspace(-1.9, -2.8, 4)], 0.5, marge=1.2); p = h(3.4 * s, -2.9, 1.0); g.posa('fr%d' % s, ovoide(p, (0.4 * k, 0.75 * k, 0.75 * k), T), OR, w=0.65, brill=0.5, res=0.07, pell=dor)
    # el nas: massa llarg perquè ha mentit molt; els ulls, dos forats amb llum verda
    P = corba([h(0, 0.2, 3.4), h(0.35, -0.2, 5.6), h(0.9, 0.1, 7.6), h(1.3, 0.9, 9.0)], pas=7); g.posa('nas', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.7, 1], [1.0, 0.72, 0.85]) * k, 11), CAR, w=0.95, brill=0.2, pell=fus(9, (1.8, 0.8, 0.8), '#e2a878', CAR2)); g.posa('nap', esfera(P[-1], 1.0 * k), '#d0483c', w=0.8, brill=0.4, res=0.08); ulls(g, cap, h, T, 1.75, 1.35, LLB, LL, (1.0 * k, 0.72 * k), 15 if cara != 'f' else -14, 2.9 * k, {'a': 1.0, 'f': 0.5}.get(cara, 0.9), blanc='#eaffe6')
    for s in (-1, 1): ce = corba([h(0.7 * s, 2.0 if cara != 'f' else 3.1, 3.7), h(2.0 * s, 3.1, 3.5), h(3.4 * s, 3.0 if cara != 'f' else 2.0, 2.5)], pas=6); g.posa('ce%d' % s, tubm(ce, np.interp(np.linspace(0, 1, len(ce)), [0, 0.45, 1], [0.42, 0.62, 0.1]) * k, 8), NEG, w=0.6)
    bigoti(g, lambda *v: h(v[0] * 0.72, v[1] - 1.75, v[2] + 3.9), T, NEG, '#33283c', k * 0.8, 2.2, w=0.7, gr=0.62)
    # el teatre: boca, frontó amb la lluna i el sol, i les cortines que li fan de cabells
    caix = treu(caixa(h(0, 1.2, -1.6), (7.0 * k, 7.6 * k, 3.6 * k), 0.4, T), caixa(h(0, 0.4, 2.0), (5.5 * k, 6.4 * k, 5.4 * k), 0.8, T)); g.posa('tea', caix, FUS, w=1.15, res=0.15, pell=fus(11, (0.6, 2.2, 0.6))); g.posa('fon', caixa(h(0, 1.0, -3.0), (5.7 * k, 6.6 * k, 0.4 * k), 0.1, T), '#1c1230', w=0, res=0.3, emet=0.2, pell=lambda V, N: hexa('#4a2a6a') + (hexa('#150e24') - hexa('#4a2a6a')) * st(1.5 * k, 6.5 * k, np.linalg.norm(V - h(0, 1.5, -3), axis=1))[:, None])
    fro = [(-8.2, 0), (8.2, 0), (8.4, 1.5), (5.6, 2.4), (3.6, 5.0), (0, 6.6), (-3.6, 5.0), (-5.6, 2.4), (-8.4, 1.5)]; g.posa('fro', placa([(x * k, y * k) for x, y in fro], 2.4 * k, h(0, 8.2, 0.4), T, r=0.15, bisell=0.35), OR, w=1.15, brill=0.45, res=0.13, pell=dor); g.posa('frf', placa([(x * 0.76 * k, (y * 0.72 + 0.9) * k) for x, y in fro], 0.6 * k, h(0, 8.2, 1.9), T, r=0.1), TEL, w=0.8, res=0.12, pell=drap(TEL, TEL2, 8))
    # la màscara del frontó: mig riu, mig plora
    m = h(0, 11.1, 2.5); mk = U(ovoide(m, (1.75 * k, 2.0 * k, 0.8 * k), T), k=0); g.posa('mas', mk, BLA, w=0.8, res=0.08, pell=lambda V, N: np.where((((V - m) @ T)[:, 0] > 0)[:, None], hexa('#f6ecd8'), hexa('#e8b04a'))); [g.posa('mu%d' % s, ovoide(m + T @ (A(0.7 * s, 0.35, 0.7) * k), (0.42 * k, 0.24 * k, 0.2 * k), T @ rot((0, 0, 1), 18 * s)), '#2a1a2c', w=0, res=0.05) for s in (-1, 1)]; g.raya([m + T @ (A(x, -0.75 + 0.35 * np.sin(x * 1.9), 0.85) * k) for x in np.linspace(-0.95, 0.95, 9)], 0.55, marge=1.2)
    for s in (-1, 1):
        # la cortina, recollida amb un cordó: cau fins a les espatlles
        for j, (x0, x1, x2, zz, w_) in enumerate(((5.0, 5.9, 6.9, 2.6, 1.9), (3.4, 5.2, 5.4, 3.0, 1.6), (6.3, 6.6, 8.6, 1.8, 1.7), (1.9, 4.6, 4.2, 3.1, 1.1))):
            C = corba([h(x0 * s, 7.6, zz), h((x0 * 0.6 + x1 * 0.4) * s, 3.6, zz + 0.5), h(x1 * s, -1.6, zz + 0.5), h(x2 * s, -7.0 - 0.8 * (j % 2), zz + 0.6 + z * 0.1)], pas=8); g.posa('co%d%d' % (s, j), tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.35, 0.62, 0.70, 1], [1.05, 0.95, 0.55, 0.62, 1.15]) * w_ * k, 11), TEL, w=0.95, pell=drap(TEL if j % 2 == 0 else TEL3, TEL2, 12 + j + 5 * s, 0.4, -0.05, 0.45))
        p = h(5.6 * s, -1.7, 3.8); g.posa('ab%d' % s, tubm(np.array([p + T @ (A(1.7 * np.cos(t), 0.5 * np.sin(t) * s, 1.2 * np.sin(t)) * k) for t in np.linspace(0, 2 * np.pi, 17)]), 0.42 * k, 7), OR, w=0.65, brill=0.5, pell=dor); g.posa('bo%d' % s, torn([(0, 0), (0.45, -0.1), (0.7, -0.8), (0.4, -1.0), (0.95, -2.8), (0, -2.9)], p + T @ A(0.6 * s, -0.4, 1.2) * k, rot((0, 0, 1), z * 5)).escala((k, k, k), p), OR, w=0.65, brill=0.4, res=0.08, pell=dor)
        g.posa('col%d' % s, con(h(7.2 * s, -6.0, 1.6), h(7.2 * s, 8.0, 1.6), 0.95 * k, 0.85 * k), OR, w=0.95, brill=0.45, res=0.12, pell=dor); g.posa('cop%d' % s, esfera(h(7.6 * s, 11.2, 0.6), 1.05 * k), OR, w=0.8, brill=0.6, res=0.09, pell=dor)
    # el bambolinó de dalt, amb serrell
    F = []
    for x in np.linspace(-5.4, 5.4, 7): F.append(ovoide(h(x, 7.0 - 0.5 * np.cos(x * 0.5), 3.4), (1.15 * k, 1.75 * k, 0.8 * k), T))
    g.posa('bam', U(*F, caixa(h(0, 7.8, 3.0), (6.2 * k, 0.8 * k, 0.7 * k), 0.2, T), k=0.25), TEL3, w=0.95, res=0.11, pell=drap('#a264c4', TEL, 9, 0.5)); [g.posa('se%d' % i, ovoide(h(x, 5.2 - 0.5 * np.cos(x * 0.5), 3.7), (0.55 * k, 0.45 * k, 0.4 * k), T), OR, w=0.5, brill=0.4, res=0.07) for i, x in enumerate(np.linspace(-5.4, 5.4, 7))]
    g.fanal(h(0, -4.0, 9), '#ffd9a0', 0.45, 9 * k); return h

def titella(g, P, T, k=1.0, z=0.0, viu=True):
    """El primer actor: un esquelet petit amb corona de paper, que balla encara que no vulgui."""
    h = lambda *v: P + T @ (A(*v) * k); crani(g, 'tc', h(0, 3.6, 0.2), T @ rot((0, 0, 1), 10 - z * 3), 0.43 * k, OS, w=0.85, barra=True, ull=LL, dents=5, pell=taques(OS, OS2, 1.1, 0.24, 6)); g.glow(h(0, 3.4, 1.8), 3.4 * k, LL, 0.5)
    g.posa('tk', placa([(-1.7 * k, 0), (1.7 * k, 0), (1.95 * k, 2.1 * k), (0.85 * k, 1.1 * k), (0, 2.5 * k), (-0.85 * k, 1.1 * k), (-1.95 * k, 2.1 * k)], 0.35 * k, h(-0.25, 5.4, 0.5), T @ rot((0, 0, 1), 14 - z * 3), r=0.04), OR, w=0.7, brill=0.4, res=0.07, pell=dor); os(g, 'te', h(0, 1.6, 0), h(0, -2.0, 0), 0.36 * k, OS, w=0.6, cap=1.2)
    for i, y in enumerate((1.0, 0.1, -0.8)): g.posa('tr%d' % i, tubm(np.array([h(1.35 * (1 - 0.14 * i) * np.cos(t), y - 0.25 * np.sin(t), 0.9 * np.sin(t)) for t in np.linspace(-0.4, np.pi + 0.4, 11)]), 0.27 * k, 7), OS, w=0.5, pell=taques(OS, OS2, 0.9, 0.24, 3 + i))
    g.posa('tf', torn([(0, -1.6), (1.1, -1.7), (2.3, -3.6), (2.0, -3.7), (0, -2.6)], P, T, ang=lambda a, r, y: 1 + 0.10 * np.cos(6 * a)).escala((k, k, k), P), '#c23a4a', w=0.75, res=0.08, pell=drap('#d0485a', '#6a1a2c', 5, 0.8)); M = []
    for s in (-1, 1):
        c, m = h(2.6 * s, 0.4 + (1.4 if s > 0 else -0.6), 0.6), h((4.2 if s > 0 else 3.8) * s, 2.9 if s > 0 else 1.2, 1.2); os(g, 'tb%d' % s, h(1.3 * s, 1.3, 0.2), c, 0.32 * k, OS, w=0.6, cap=1.35); os(g, 'ta%d' % s, c, m, 0.3 * k, OS, w=0.6, cap=1.35); M.append(m); g.posa('tm%d' % s, esfera(m, 0.62 * k), OS, w=0.6, res=0.07); gn, pe = h(1.3 * s, -4.6 + 0.5 * s, 0.9), h((2.1 + 0.4 * z * s) * s, -7.0 + 0.7 * s, 0.2); os(g, 'tx%d' % s, h(0.6 * s, -2.8, 0), gn, 0.36 * k, OS, w=0.6, cap=1.3); os(g, 'tp%d' % s, gn, pe, 0.33 * k, OS, w=0.6, cap=1.3); g.posa('tq%d' % s, ovoide(pe + T @ A(0.3 * s, -0.5, 0.6) * k, (0.62 * k, 0.45 * k, 1.05 * k), T), '#c23a4a', w=0.6, res=0.07)
    e = M[1]; d = T @ rot((0, 0, 1), -26) @ A(0, 1, 0); g.posa('ts', con(e - d * 1.0 * k, e + d * 4.6 * k, 0.34 * k, 0.08), '#d8dce6', w=0.65, brill=0.6, res=0.07); g.posa('tg', con(e + d * 0.6 * k - T @ A(0.9, 0.4, 0) * k, e + d * 0.6 * k + T @ A(0.9, 0.4, 0) * k, 0.25 * k, 0.25 * k), OR, w=0.5, res=0.07); return [h(-0.3, 5.6, 0.4), M[0], M[1], h(1.3, -4.1, 1.2), h(-1.3, -5.1, 1.2)]

def creu(g, n, c, T, k=1.0):
    """El comandament: dues fustes en creu, amb un forat per a cada fil."""
    h = lambda *v: c + T @ (A(*v) * k); g.posa(n + '0', con(h(0, 0, -4.4), h(0, 0.2, 5.2), 0.62 * k, 0.62 * k), FUS3, w=0.85, res=0.1, pell=fus(5, (0.6, 0.6, 2.2), FUS3, FUS)); L = []
    for i, (zz, w_) in enumerate(((3.6, 4.6), (-0.6, 3.4))): g.posa(n + 'c%d' % i, con(h(-w_, 0.3, zz), h(w_, 0.3, zz), 0.55 * k, 0.55 * k), FUS3, w=0.85, res=0.1, pell=fus(6 + i, (2.2, 0.6, 0.6), FUS3, FUS)); L += [h(-w_ + 0.4, -0.2, zz), h(w_ - 0.4, -0.2, zz)]
    return L + [h(0, -0.2, 4.8)]

def fil(g, n, a, b, cau=0.0): P = corba([a, (a + b) / 2 + A(0, -cau, 0.3), b], pas=8); g.posa(n, tubm(P, 0.17, 6), LLB, w=0.32, emet=1, ombra=0); g.glow((a + b) / 2, 1.8, LL, 0.30)

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=80, y0=54, alt=61); o = cosse(pose, a=(0.9, -0.3, 0.8)); z = tria(pose, q=0, a=-2.2, f=2.4, c=-1.0, d=0.6)
    botes(g, pose, (2.2, 8.8 + o[1], -0.2), BOT, 1.7, 3.4, 3.0, 4.6, BLA, r=(1.9, 1.5), punta=1.25, doblec=OR)
    tors = U(ovoide(A(0, 15.6, 0) + o, (4.9, 5.2, 4.1)), ovoide(A(0, 11.0, 0) + o * 0.6, (4.4, 3.2, 3.9)), k=1.6); g.posa('tors', tors, ARM, w=1.05, res=0.15, pell=drap('#c99a46', ARM2, 4)); f = lambda x, y, e=0.0: toca(tors.infla(e), A(x, y, 0) + o, (0, 0, -1)); G = vestit(tors.infla(0.2), 12.6 + o[1], 6.0, (4.6, 4.0), (6.2, 5.4), (o[0] * 0.8, o[2] * 0.8), (0, 0), 0.7, 7, nu=56, nv=14, s=5, passos=110); g.posa('fal', graella(esparraca(fina(G, 4, True), 0.05, 12, 5, True), True), ARM, rev=ARM2, w=1.0, plec=0.36, pell=drap('#c99a46', ARM2, 6))
    # l'armilla de rombes, els botons i la capa curta de fira
    for i, y in enumerate((18.2, 16.2, 14.2)): p, n = f(0.1, y, 0.1); g.posa('bt%d' % i, ovoide(p, (0.62, 0.62, 0.35), base((0, 1, 0), n)), OR, w=0.6, brill=0.6, res=0.06, pell=dor)
    for s in (-1, 1): P = corba([f(0.5 * s, 19.4, 0.25)[0], f(2.7 * s, 17.4, 0.3)[0], f(1.9 * s, 13.0, 0.3)[0], f(2.6 * s, 11.4, 0.3)[0]], pas=7); g.posa('so%d' % s, tubm(P, 0.36, 7), OR, w=0.55, brill=0.5, pell=dor)
    C0 = A(0, 12.2, 0) + o * 0.8; g.posa('cin', torn([(0, -0.9), (5.0, -0.9), (5.3, 0), (5.0, 0.9), (0, 0.9)], C0).escala((1, 1, 0.88), C0), TEL, w=0.95, res=0.13, pell=drap(TEL, TEL2, 3)); p, n = f(0.6, 12.2, 0.7); [fulla(g, 'll%d' % i, corba([p, p + A(dx * 0.6 + z * 0.3, -2.4, 0.9), p + A(dx + z * 0.8, -5.4, 0.6)], pas=6), 1.2, TEL, A(1, 0.2, 0.4), rev=TEL2, w=0.85) for i, dx in enumerate((-0.4, 1.6))]; g.posa('lln', ovoide(p + n * 0.4, (1.0, 0.95, 0.75)), TEL3, w=0.8, res=0.08)
    ct = U(tors.infla(0.6), con(A(-2, 19.4, -0.6) + o, A(-6.6, 17.8, -0.4) + o, 2.4, 2.6), con(A(2, 19.4, -0.6) + o, A(6.6, 17.8, -0.2) + o, 2.4, 2.6), k=1.2); Gc = vestit(ct, 20.2 + o[1], 3.4, (4.6, 4.0), (13.0, 9.8), (o[0], o[2] - 0.6), (o[0] + 0.3 + z * 0.8, o[2] - 2.6), 1.1, 8, nu=74, nv=30, s=9, a0=60, a1=300, vent=(z * 2.2, 1.0, -5), passos=200); g.posa('capa', graella(esparraca(fina(Gc, 4), 0.10, 15, 5)), CAP, rev='#5a2f7a', w=1.15, plec=0.36, pell=drap(CAP, CAP2, 8))
    cc = A(0.1, 26.0, 1.6) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -5), a=rot((0, 0, 1), -11), f=rot((0, 0, 1), 13), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 8) @ rot((1, 0, 0), tria(pose, q=8, a=5, f=-7, c=8, d=8)); cap_titellaire(g, cc, T, pose, 0.94, z)
    # la mà de la creu, i el titella que en penja
    pm = drap('#e6dcc8', BLA2, 12); sh = A(5.4, 17.4, 1.0) + o; co, m, d = gest(pose, q=((11.6, 15.8, 2.8), (14.0, 19.4, 7.4), (0.15, 0.10, 1)), a=((12.6, 19.0, 1.0), (16.6, 24.2, 5.6), (0.35, 0.25, 1)), f=((12.0, 16.4, 1.2), (15.6, 21.2, 4.6), (-0.2, 0.3, 1)), c=((11.4, 15.4, 2.0), (13.6, 18.8, 6.6), (0.18, 0.12, 1)), d=((11.8, 16.0, 3.6), (14.2, 20.0, 8.2), (0.10, 0.10, 1))); co, m = co + o, m + o; d /= np.linalg.norm(d); TC = np.stack([np.cross(A(0, 1, 0), d) / np.linalg.norm(np.cross(A(0, 1, 0), d)), np.cross(d, np.cross(A(0, 1, 0), d) / np.linalg.norm(np.cross(A(0, 1, 0), d))), d], 1); Q = creu(g, 'cr', m + A(0, 0.1, 0.8), TC, 0.9); M = titella(g, m + A(*tria(pose, q=(0.6, -13.0, 1.8), a=(1.8, -13.4, 3.4), f=(1.4, -12.4, 0.6), c=(-0.2, -13.0, 1.4), d=(1.0, -13.0, 2.2))), rot((0, 1, 0), 10) @ rot((0, 0, 1), tria(pose, q=4, a=-14, f=22, c=10, d=-4)), 1.06, z)
    for i, (a, b) in enumerate(((4, 0), (0, 1), (1, 2), (3, 3), (2, 4))): fil(g, 'fi%d' % i, Q[a], M[b], 0.0)
    agafa(g, '1', -1, sh, co, m, d, 0.62, BLA, BLA, 1.35, (2.3, 2.2, 1.9, 3.1), BLA2, pm)
    # l'altra mà, oberta: fils sols, que busquen algú
    sh = A(-5.4, 17.4, 1.0) + o; co, wr, d = gest(pose, q=((-11.6, 14.6, 1.8), (-13.2, 18.0, 6.0), (-0.18, 1, 0.25)), a=((-12.8, 17.0, 0.4), (-16.6, 20.8, 4.0), (-0.45, 1, 0.3)), f=((-12.0, 15.6, 1.0), (-15.0, 19.8, 3.6), (-0.5, 1, 0.0)), c=((-11.4, 14.4, 2.6), (-12.8, 17.6, 6.8), (-0.12, 1, 0.28)), d=((-11.8, 14.8, 1.0), (-13.8, 18.4, 5.2), (-0.24, 1, 0.22))); co, wr = co + o, wr + o; d /= np.linalg.norm(d); ma(g, 'ma', wr, d, A(0.25, -0.25, 1), BLA, 1.35, corb=0.62, sep=20, polze=-1, w=0.85, pell=drap(BLA, BLA2, 15)); maniga(g, 'b2', sh, co, wr, BLA, (2.3, 2.2, 1.9, 3.1), BLA2, drap('#e6dcc8', BLA2, 13))
    X = np.cross(d, A(0, 0, 1)); X /= np.linalg.norm(X)
    for i, u in enumerate((-1.5, -0.4, 0.7, 1.7)): a = wr + d * (5.4 - 0.35 * u * u) + X * u * 1.5 + A(0, 0, 1.4); b = a + A(0.7 * u - 1.4 + z * 0.5, -8.0 - 1.8 * (i % 2), 2.0); fil(g, 'fs%d' % i, a, b, 1.2 * (-1) ** i); g.posa('ga%d' % i, tubm(corba([b, b + A(0.1, -1.1, 0.1), b + A(0.8, -1.5, 0.3), b + A(1.0, -0.6, 0.3)], pas=5), 0.26, 6), '#d8dce6', w=0.5, brill=0.6)
    return g

NOMS = {'titellaire': '', 'titellaire_a': 'a', 'titellaire_f': 'f', 'titellaire_c': 'c', 'titellaire_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
