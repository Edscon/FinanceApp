# L'Ocellaire: caçava ocells per al rei fins que un corb més vell que el regne li va demanar el cap. Ara el corb viu a la gàbia que ell mateix va forjar, i és qui mana.
import sys
from heroi import *
PLO, PLO2, PLO3, FER, FER2, ROV, OS, OS2, NEG, CUI, CUI2, ROB, ROB2, LL, LLB, FUS, FUS2, ACE, ACE2 = '#262a38', '#0d0e16', '#3d4660', '#6d6468', '#2c2830', '#8a4c2c', '#e2d3b4', '#94805f', '#0d0b12', '#7a4a30', '#3a221a', '#3a2c30', '#171116', '#ff8420', '#fff0c0', '#5c4634', '#2c211b', '#a9aebd', '#4b4f60'
FO = ('#e0440c', '#ff9a2a', '#fff2c0'); osp = taques(OS, OS2, 1.7, 0.18, 6); fer = lambda s=5: lambda V, N: (lambda C: C + (hexa(ROV) - C) * (st(0.30, 0.42, soroll3(V * 0.62, s + 3)) * 0.9)[:, None])(taques(FER, FER2, 1.8, 0.16, s, 0.3)(V, N))

def ploma(g, nom, p, d, n, L, a, s, w=0.9, clar=0.0):
    """Una ploma de corb: canó fosc, vora partida i un reflex blau a la punta."""
    d = d / np.linalg.norm(d); B = base(d, n); m = [(-0.34 * a, 0), (0.34 * a, 0), (0.95 * a, L * 0.40), (1.0 * a, L * 0.66), (0.60 * a, L * 0.88), (0.0, L * 1.06), (-0.66 * a, L * 0.88), (-1.0 * a, L * 0.64), (-0.58 * a, L * 0.60), (-0.94 * a, L * 0.38)]
    def pell(V, N): L_ = (V - p) @ B; t = L_[:, 1] / L; so = soroll3(V * 0.6, s); C = hexa(PLO) + (hexa(PLO2) - hexa(PLO)) * st(0.75, 0.05, t + 0.14 * so)[:, None]; C = C + (hexa(PLO3) - C) * (st(0.66, 0.92, t + 0.1 * so) * (0.55 + clar))[:, None]; return np.where((np.abs(L_[:, 0]) < 0.09 * (1.2 - t))[:, None], hexa(NEG), C)
    g.posa(nom, placa(m, 0.3, p, B, r=0.05, bisell=0.12), PLO, w=w, res=0.14, pell=pell)

def craniocell(g, nom, c, T, k, ob, em=1.0, w=1.1):
    """La calavera del corb: conca enorme, bec llarg i corbat, i foc a dins."""
    h = lambda *v: c + T @ (A(*v) * k); con_ = [ovoide(h(3.05 * s, 0.75, 1.55), (1.0 * k, 1.75 * k, 1.75 * k), T @ rot((0, 1, 0), 26 * s) @ rot((0, 0, 1), 8 * s)) for s in (-1, 1)]
    B = corba([h(0, 0.7, 2.6), h(0, 0.75, 6.0), h(0, 0.0, 9.6), h(0, -2.8, 12.4)], pas=9); m = len(B); bec = U(*[con(B[i], B[i + 1], np.interp(i, [0, m * 0.45, m - 1], [2.1, 1.6, 0.14]) * k, np.interp(i + 1, [0, m * 0.45, m - 1], [2.1, 1.6, 0.14]) * k) for i in range(m - 1)], k=0.3 * k)
    cr = treu(U(ovoide(h(0, 1.2, -0.6), (3.9 * k, 3.7 * k, 4.2 * k), T), ovoide(h(0, 0.4, 2.0), (3.0 * k, 2.4 * k, 2.4 * k), T), bec, *[con(h(1.2 * s, 2.9, 2.5), h(3.7 * s, 2.35, 0.2), 0.72 * k, 0.6 * k) for s in (-1, 1)], k=0.8 * k), *con_, *[ovoide(h(1.25 * s, 0.95, 5.0), (0.42 * k, 0.32 * k, 0.95 * k), T @ rot((1, 0, 0), 12)) for s in (-1, 1)], k=0.12)
    g.posa(nom, cr, OS, w=w, res=0.11 * k, pell=lambda V, N: (lambda C, L: C + (hexa(OS2) * 0.62 - C) * (st(8.2, 12.2, L[:, 2]) * 0.8)[:, None])(osp(V, N), (V - c) @ T / k)); g.posa(nom + 'n', ovoide(h(0, 0.7, 0.4), (3.0 * k, 2.4 * k, 2.6 * k), T), NEG, w=0, res=0.16 * k, ombra=0)
    J = corba([h(0, -1.6, 0.8), h(0, -1.9 - ob * 0.6, 4.2), h(0, -2.4 - ob * 1.7, 7.6), h(0, -3.0 - ob * 2.6, 10.0)], pas=6); g.posa(nom + 'j', U(*[con(J[i], J[i + 1], np.interp(i, [0, len(J) - 1], [1.35, 0.2]) * k, np.interp(i + 1, [0, len(J) - 1], [1.35, 0.2]) * k) for i in range(len(J) - 1)], k=0.2 * k), OS2, w=w * 0.85, res=0.1 * k, pell=taques('#c2ae8c', '#6f5c44', 1.7, 0.2, 9))
    for s in (-1, 1): p = h(2.95 * s, 0.75, 1.75); g.posa(nom + 'u%d' % s, ovoide(p, (0.8 * k * em, 1.0 * k * em, 1.0 * k * em), T), FO[2], w=0, emet=1, ombra=0, res=0.07, pell=lambda V, N, p=p: hexa(FO[2]) + (hexa(FO[1]) - hexa(FO[2])) * st(0.35 * k, 0.95 * k, np.linalg.norm((V - p) @ g.R.T[:, :2], axis=1))[:, None]); g.glow(p + T @ A(0.4 * s, 0, 1.0) * k, 4.6 * k * em, LL, 0.75)
    return h

def corb(g, nom, c, T, k, al):
    """El corb de veritat, a punt de sortir: negre, amb l'ull encès."""
    h = lambda *v: c + T @ (A(*v) * k); g.posa(nom, U(ovoide(h(0, 0, 0), (2.2 * k, 2.4 * k, 3.0 * k), T @ rot((1, 0, 0), -32)), ovoide(h(0, 2.9, 1.9), (1.65 * k, 1.6 * k, 1.75 * k), T), k=0.8 * k), PLO, w=1.0, res=0.1, brill=0.3, pell=drap(PLO, PLO2, 5, 0.7))
    B = corba([h(0, 2.8, 2.8), h(0, 2.8, 5.0), h(0, 1.5, 6.9)], pas=5); m = len(B); g.posa(nom + 'b', U(*[con(B[i], B[i + 1], np.interp(i, [0, m - 1], [1.05, 0.08]) * k, np.interp(i + 1, [0, m - 1], [1.05, 0.08]) * k) for i in range(m - 1)], k=0.1), '#1c1a24', w=0.85, res=0.08, brill=0.5)
    for s in (-1, 1): p = h(1.15 * s, 3.3, 2.75); g.posa(nom + 'u%d' % s, ovoide(p, (0.42 * k,) * 3), FO[1], w=0.4, emet=1, ombra=0, res=0.05); g.glow(p, 2.6 * k, LL, 0.6)
    for s in (-1, 1):
        for i, (a, L) in enumerate(((8, 8.4), (24, 7.6), (42, 6.4), (62, 5.0)) if al == 1 else ((-34, 8.0), (-22, 7.6), (-8, 6.6), (8, 5.2)) if al == 2 else ((150, 6.2), (160, 5.4), (170, 4.6))): r = np.radians(a); p = h(1.4 * s, 1.0 - 0.35 * i, -0.4 - 0.2 * i); d = T @ A(s * np.cos(r) if al else s * 0.42, np.sin(r) if al else -1, -0.35 if al else -0.55 + 0.1 * i); ploma(g, nom + 'a%d%d' % (s, i), p, d, T @ A(0.3 * s, 0.1, 1), L * k, 1.25 * k, 30 + i, 0.8, 0.25)
    [ploma(g, nom + 'q%d' % i, h(0, -1.4, -1.6), T @ A(0.28 * i, -1, -0.5), T @ A(0.1, 0.2, 1), 5.4 * k, 1.0 * k, 40 + i, 0.8) for i in (-1, 0, 1)]; [g.posa(nom + 'p%d' % s, tubm(np.array([h(0.8 * s, -1.6, 0.6), h(0.85 * s, -2.8, 1.0), h(0.9 * s, -3.0, 2.0)]), 0.34 * k, 7), '#1c1a24', w=0.6) for s in (-1, 1)]

def gabia(g, cc, T, cara=''):
    """La gàbia de ferro, rovellada i esbotzada, amb la calavera del corb a dins i el bec a fora."""
    h = lambda *v: cc + T @ A(*v)
    craniocell(g, 'cr', h(0, -0.6, 1.2), T, 1.16, {'a': 1.0, 'f': 0.8}.get(cara, 0.22), 0.5 if cara == 'f' else 1.0); R_ = 6.9; perf = [(R_ - 0.4, -5.4), (R_, -2.0), (R_, 2.0), (R_ - 1.0, 5.2), (R_ - 3.2, 7.8), (0.8, 9.2)]
    for i in range(10):
        a = 2 * np.pi * (i + 0.5) / 10; P = np.array([h(r * np.sin(a), y, r * np.cos(a)) for r, y in perf])
        if np.cos(a) > 0.8: # les dues del davant, doblegades cap enfora pel bec
            sg = np.sign(np.sin(a)); P = np.array([h(r * np.sin(a) + sg * (3.0 if -3 < y < 3 else 0), y, r * np.cos(a) + (1.6 if -3 < y < 3 else 0)) for r, y in perf])
        g.posa('bar%d' % i, tubm(corba(P, pas=6), 0.52, 8), FER, w=0.95, brill=0.35, pell=fer(i))
    for j, (y, r, q) in enumerate(((-5.4, R_ - 0.3, 1.05), (5.0, R_ - 0.85, 0.58))): g.posa('an%d' % j, tubm(np.array([h(r * np.sin(t), y, r * np.cos(t)) for t in np.linspace(0, 2 * np.pi, 49)]), q, 9), FER, w=1.1 if j == 0 else 0.9, brill=0.35, pell=fer(j + 20))
    g.posa('cim', torn([(0, 8.4), (2.1, 8.4), (2.4, 9.3), (1.2, 10.2), (0, 10.4)], cc, T), FER, w=1.0, brill=0.35, res=0.1, pell=fer(3)); g.posa('ane', aro(h(0, 12.2, 0), 1.3, 2.3, 0.75, T @ rot((0, 1, 0), 24) @ rot((1, 0, 0), 90), 0.18), FER, w=1.0, brill=0.35, res=0.1, pell=fer(4)); g.posa('goll', torn([(0, -7.0), (4.8, -7.0), (6.4, -6.0), (0, -5.6)], cc, T), CUI, w=1.0, res=0.13, pell=drap(CUI, CUI2, 8)); g.fanal(h(0, 0.5, 10), LL, 0.5, 11)
    return h

def fes(pose=''):
    g = Figura(gir=-24, cap=8, U=80, y0=55, alt=63); o = cosse(pose, a=(0.9, -0.2, 0.9)) + A(0, 0.4, 0); z = tria(pose, q=0, a=-2.6, f=2.8, c=-1.2, d=0.7)
    botes(g, pose, (2.3, 8.4 + o[1], -0.4), '#2a2226', 1.75, 4.2, 3.4, 4.8, ROB, r=(2.2, 1.8), doblec=CUI)
    # el cos: un gambetó de cuir fosc, i un cinturó amb claus de gàbia
    tors = U(ovoide(A(0, 15.0, 0) + o, (5.2, 5.6, 4.4)), ovoide(A(0, 10.4, 0) + o * 0.6, (4.7, 3.0, 4.2)), k=1.6); g.posa('tors', tors, ROB, w=1.05, res=0.15, pell=drap(ROB, ROB2, 4)); G = vestit(tors.infla(0.2), 12.0 + o[1], 2.8, (5.0, 4.3), (7.4, 6.6), (o[0] * 0.8, o[2] * 0.8), (z * 0.5, 0), 0.8, 7, nu=58, nv=18, s=5, vent=(z * 1.6, 0, -1), passos=140); g.posa('fal', graella(esparraca(fina(G, 4, True), 0.34, 9, 5, True), True), ROB, rev=ROB2, w=1.05, plec=0.36, pell=drap(ROB, ROB2, 6)); C0 = A(0, 12.0, 0) + o * 0.8; g.posa('cin', torn([(0, -1.0), (5.3, -1.0), (5.7, 0), (5.3, 1.0), (0, 1.0)], C0).escala((1, 1, 0.88), C0), CUI, w=1.0, res=0.13, pell=drap(CUI, CUI2, 3)); p, n = toca(tors.infla(0.9), C0, (0, 0, -1)); g.posa('siv', aro(p, 0.9, 1.7, 0.6, base((0, 1, 0), n), 0.15), FER, w=0.9, res=0.09, brill=0.4, pell=fer(2))
    # la capa de plomes: poques, grans i negres, que s'obren com unes ales plegades
    for j, (y, r, rz, L, a, m) in enumerate(((10.8, 8.0, 6.0, 9.6, 2.45, 13), (15.0, 7.8, 5.8, 8.4, 2.4, 12), (18.8, 6.6, 5.0, 7.0, 2.2, 11))):
        for i in range(m): t = np.radians(np.interp(i, [0, m - 1], [46 - 5 * j, 314 + 5 * j])); d = A(np.sin(t), 0, np.cos(t)); p = A(d[0] * r, y, d[2] * rz - 0.8) + o * (0.7 + 0.1 * j); q = A(d[0] * (0.52 + 0.05 * np.sin(i * 2.1 + j) + 0.03 * z * np.sign(d[0])) + 0.04 * z, -1, d[2] * 0.32 - 0.05); ploma(g, 'pl%d_%d' % (j, i), p, q, d * A(1, 0, 1) + A(0, 0.35, 0), L * (0.92 + 0.07 * ((i * 7 + j * 3) % 4)), a, i + 13 * j, 0.95, 0.2 * (j == 2))
    for s in (-1, 1):   # un feix de plomes dretes a cada espatlla
        for i in range(4): p = A((5.4 + 1.0 * i) * s, 20.0 - 0.9 * i, -1.2) + o; ploma(g, 'es%d%d' % (s, i), p, A((0.85 + 0.45 * i) * s + 0.04 * z, 1.0 - 0.22 * i, -0.2), A(0.3 * s, 0.2, 1), 9.6 - 0.8 * i, 2.1, 70 + i, 0.9, 0.3)
    # el cap: la gàbia de ferro, rovellada i esbotzada, amb la calavera del corb a dins i el bec a fora
    T = tria(pose, q=rot((0, 0, 1), -5), a=rot((0, 0, 1), -11), f=rot((0, 0, 1), 14), c=rot((0, 0, 1), -8), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 40) @ rot((1, 0, 0), tria(pose, q=9, a=3, f=-10, c=10, d=10)); cc = A(0.0, 28.4, 0.8) + o * 1.2; h = lambda *v: cc + T @ A(*v)
    gabia(g, cc, T, pose)
    # la llança de ganxo, de ferro negre
    pm = drap(ROB, ROB2, 12); sh = A(5.4, 17.8, 0.4) + o; co, m, d = gest(pose, q=((11.4, 14.0, 3.0), (13.8, 15.2, 7.8), (0.09, 1, -0.02)), a=((12.2, 17.6, 2.6), (15.6, 18.6, 7.0), (0.80, 0.70, 0.2)), f=((11.6, 15.0, 1.6), (14.8, 15.8, 5.6), (0.46, 1, 0)), c=((11.2, 13.6, 2.4), (13.4, 14.6, 7.0), (0.16, 1, -0.02)), d=((11.6, 14.2, 3.8), (14.0, 15.6, 8.6), (0.03, 1, -0.02))); co, m = co + o, m + o; d /= np.linalg.norm(d); B = base(d, (0, 0, 1)); w_ = lambda x, y, zz=0.0: m + B @ A(x, y, zz); L = 15.6 if pose != 'a' else 13.0; g.posa('bas', con(w_(0, -13.0 if pose != 'a' else -10.0), w_(0, L), 0.68, 0.76), FUS, w=1.05, res=0.12, pell=taques(FUS, FUS2, 1.8, 0.2, 4, 0.12, (0.6, 2.0, 0.6)))
    ac = lambda V, N: (lambda C: C + (hexa('#e4e9f4') - C) * (st(0.2, 0.9, N @ g.R.T @ A(-0.45, 0.6, 0.6)) * 0.55)[:, None])(taques(ACE, ACE2, 1.6, 0.14, 7, 0.3)(V, N)); fu = [(-0.8, 0), (0.8, 0), (1.5, 1.6), (4.6, 2.6), (5.6, 0.4), (5.0, -2.2), (7.4, 0.4), (7.0, 4.2), (4.0, 6.0), (1.7, 5.6), (0.9, 11.6), (0.0, 13.6), (-0.9, 11.4), (-1.5, 5.0), (-3.6, 4.0), (-1.4, 2.4)]; g.posa('ful', placa([(x * 1.05, y * 1.0) for x, y in fu], 0.62, w_(0, L - 0.4), B, r=0.05, bisell=0.4), ACE, w=1.05, res=0.12, brill=0.7, pell=ac); g.posa('vir', con(w_(0, L - 2.0), w_(0, L + 0.4), 1.05, 1.15), FER, w=0.95, res=0.1, brill=0.4, pell=fer(6)); agafa(g, '1', -1, sh, co, m, d, 0.72, CUI, ROB, 1.45, (2.5, 2.3, 2.3, 3.0), ROB2, pm)
    # l'altre braç, amb el guant de falconer, i el corb que hi reposa
    sh = A(-5.4, 17.8, 0.4) + o; co, m = gest(pose, q=((-11.0, 13.6, 3.0), (-14.8, 16.6, 7.6)), a=((-12.0, 17.0, 1.4), (-16.4, 19.6, 5.4)), f=((-11.6, 15.0, 2.6), (-14.4, 18.4, 7.0)), c=((-10.8, 13.4, 3.6), (-14.4, 16.0, 8.4)), d=((-11.2, 13.8, 2.2), (-15.2, 17.0, 6.8))); co, m = co + o, m + o; u = (m - co) / np.linalg.norm(m - co); maniga(g, 'b2', sh, co, co + (m - co) * 0.5, ROB, (2.5, 2.3, 2.3, 2.8), ROB2, drap(ROB, ROB2, 13)); g.posa('gu2', treu(con(m - u * 0.4, co + (m - co) * 0.10, 1.9, 3.3), con(co + (m - co) * 0.36, co, 2.3, 3.5)), CUI, w=1.05, res=0.12, rev=CUI2, pell=drap(CUI, CUI2, 6, 0.5)); puny(g, 'm2', m + u * 1.2, A(0.25, 0.2, 1), u, CUI, 0.6, 1.4, w=0.95)
    corb(g, 'cb', m + A(0.1, 4.6, 0.6) + (A(-1.4, 1.6, 0.8) if pose == 'a' else 0), rot((0, 0, 1), tria(pose, q=6, a=-8, f=12)) @ rot((0, 1, 0), tria(pose, q=30, a=38, f=16)), 1.05, pose in ('a', 'f'))
    return g

NOMS = {'ocellaire': '', 'ocellaire_a': 'a', 'ocellaire_f': 'f', 'ocellaire_c': 'c', 'ocellaire_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
