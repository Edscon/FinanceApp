# L'Ofegat: va baixar a buscar un tresor i es va quedar a baix. El que ha tornat a pujar porta el seu escafandre, el seu abric i la seva àncora; ell, no.
import sys
from heroi import *
LLA, LLA2, LLA3, VER, ABR, ABR2, ABR3, FOL, LON, LON2, TEN, TEN2, VEN, VEN2, FER, FER2, ROV, CUI, CUI2, LL, LLB, FON, DENT = '#c98a3a', '#55301c', '#f0c46a', '#3c8478', '#24324f', '#0b1022', '#3a4c74', '#5e2338', '#6b5a49', '#2c2422', '#75284f', '#260d28', '#e2a6a0', '#a85a6e', '#4a4c58', '#1a1a24', '#7e4226', '#54382c', '#241618', '#38f0dc', '#eafffb', '#04191f', '#e8f2dc'
lla = lambda V, N: (lambda C, t: C + (hexa(VER) - C) * t[:, None])(taques(LLA, LLA2, 2.3, 0.22, 4, 0.2)(V, N), st(0.30, 0.55, soroll3(V * 0.42, 15)) * 0.72)
abr = lambda s: drap(ABR, ABR2, s, 0.5, -0.05, 0.4); lon = drap(LON, LON2, 7, 0.55, 0.0, 0.42); cui = taques(CUI, CUI2, 1.8, 0.2, 5); fer = lambda V, N: (lambda C, t: C + (hexa(ROV) - C) * t[:, None])(taques(FER, FER2, 1.9, 0.18, 8)(V, N), st(0.22, 0.5, soroll3(V * 0.5, 21)) * 0.8)

def tentacle(g, nom, P, r0, v, s=1, r1=0.22, vent=0.9, w=1.05, res=1.0, n0=0.10):
    """Un tentacle: de l'arrel a la punta seguint P. v: cap on té les ventoses a l'arrel; la banda de sota es manté encara que s'enrotlli."""
    C = corba(P, pas=9); n = len(C); t = np.linspace(0, 1, n); R = r0 * (1 - t) ** 0.85 + r1; T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; u = A(*v); Q = []
    for k in T: u = u - k * (u @ k); u /= np.linalg.norm(u); Q.append(u)
    Q = np.array(Q); from scipy.spatial import cKDTree; arb = cKDTree(C)
    def pell(V, N): i = arb.query(V)[1]; q = ((V - C[i]) * Q[i]).sum(1) / R[i]; D = taques(TEN, TEN2, 1.5, 0.16, 30 + s, 0.25)(V, N); return D + (taques(VEN, VEN2, 1.6, 0.25, 40 + s)(V, N) - D) * st(0.30, 0.60, q)[:, None]
    g.posa(nom, tubm(C, R, 14), TEN, w=w, brill=0.45, pell=pell); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; x = L[-1] * n0; k = 0
    while x < L[-1] * 0.95:
        i = min(n - 1, int(np.searchsorted(L, x))); r = R[i]; b = np.cross(T[i], Q[i]) * (1 if k % 2 else -1); d = Q[i] * vent + b * 0.42; d /= np.linalg.norm(d); p = C[i] + d * r * 0.96; m = max(0.14, 0.40 * r); B = base(T[i], d)
        g.posa('%sv%d' % (nom, k), ovoide(p, (m, m, m * 0.5), B), VEN, w=0.5, res=max(0.05, m * 0.2)); x += max(0.35, r * 0.72); k += 1
    return C, Q

def closa(g, nom, p, n, k=1.0, s=1):
    """Un grapat de clovisses enganxades."""
    R = np.random.default_rng(s); B = base((0, 1, 0) if abs(A(*n)[1]) < 0.9 else (1, 0, 0), n)
    for i in range(4): q = p + B @ A(*(R.uniform(-1.1, 1.1, 2) * k), 0); g.posa('%s%d' % (nom, i), torn([(0, -0.2), (0.62, -0.2), (0.34, 0.62), (0.16, 0.5), (0, 0.2)], q, base(n, (0.3, 0.2, 0.9))).escala(0.8 * k + 0.3 * R.uniform(), q), '#cfc7b2', w=0.55, res=0.07, pell=taques('#d6cdb8', '#7f8a80', 0.8, 0.2, s + i))

def elm(g, cc, T, pose='', k=1.0, trencat=True):
    """L'elm de bus: una bola de llautó amb la finestra al davant. A dins hi ha aigua, i dues llums que miren."""
    q = lambda *v: cc + T @ (A(*v) * k); ob = {'a': 1.0, 'f': 0.55}.get(pose, 0.25); r = 6.5; W0 = q(0.2, -0.2, 0); bola_ = ovoide(cc, (r * k, 6.7 * k, r * k), T)
    g.posa('elm', treu(bola_, con(q(0, -0.3, 2.0), q(0, -0.3, 9.0), 4.5 * k, 4.5 * k), k=0.15 * k), LLA, w=1.25, brill=0.6, res=0.15, pell=lla, rev=LLA2)
    g.posa('fos', ovoide(q(0, -0.3, 2.3), (4.8 * k, 4.8 * k, 1.5 * k), T), FON, w=0, emet=0.25, ombra=0, res=0.2, pell=lambda V, N: (lambda L: hexa('#031014') + (hexa('#0b5560') - hexa('#031014')) * st(-3.2, 4.6, -L[:, 1] / k + 0.9 * soroll3(V * 0.6, 3))[:, None])((V - cc) @ T))
    Bf = T @ rot((1, 0, 0), 90); g.posa('ff', aro(q(0, -0.3, 5.0), 4.15 * k, 5.35 * k, 0.85 * k, Bf, 0.25), LLA, w=1.15, brill=0.7, res=0.12, pell=lla)
    for i in range(8): a = 2 * np.pi * (i + 0.5) / 8; reblo(g, 'fr%d' % i, q(4.75 * np.cos(a), -0.3 + 4.75 * np.sin(a), 5.95), T @ A(0, 0, 1), LLA3, 0.42 * k, 0.55)
    # el que mira: dos ulls esbiaixats i dents d'agulla
    for s in (-1, 1):
        B = T @ rot((0, 0, 1), 27 * s); p = q(1.95 * s, 0.95, 4.0); a = {'a': 1.15, 'f': 0.5}.get(pose, 0.95); g.posa('ui%d' % s, placa(np.array([(-1.6, 0.1), (-0.6, 0.8), (0.8, 0.7), (1.55, 0.05), (0.5, -0.6), (-0.8, -0.5)])[::-1] * k * A(1, a), 0.2, p, B, r=0.04, suau=True), LL, w=0, emet=1, ombra=0, res=0.06); g.posa('up%d' % s, ovoide(p + T @ A(-0.1 * s, 0, 0.3), (0.72 * k, 0.32 * k * a, 0.14 * k), B), LLB, w=0, emet=1, ombra=0, res=0.05); g.glow(p + T @ A(0, 0, 1), 3.0 * k, LL, 0.6)
    for i in range(7):
        x = (i - 3) * 0.95; y = -1.15 + 0.09 * x * x; h_ = 0.85 + 0.35 * ((i * 5) % 3) / 2; g.posa('da%d' % i, con(q(x, y, 4.0), q(x * 0.97, y - h_ - 0.15, 4.2), 0.26 * k, 0.06 * k), DENT, w=0.4, emet=0.45, ombra=0, res=0.05)
        if i < 6: x += 0.48; y = -3.15 - 0.9 * ob + 0.13 * x * x; g.posa('db%d' % i, con(q(x, y, 4.0), q(x * 0.97, y + h_ + 0.1, 4.2), 0.25 * k, 0.06 * k), DENT, w=0.4, emet=0.45, ombra=0, res=0.05)
    g.fanal(q(0, 0.2, 7.0), LL, 0.75, 7.0 * k); g.glow(q(0, -0.3, 5), 6.4 * k, LL, 0.26)
    # l'esquerda del vidre i la nansa de dalt
    g.raya([q(*v, 5.15) for v in ((3.3, 1.9), (2.2, 2.3), (1.7, 3.2))], 0.5, c='#c8fff4', marge=2.5); g.raya([q(*v, 5.15) for v in ((2.2, 2.3), (1.1, 2.1))], 0.4, c='#c8fff4', marge=2.5)
    g.posa('val', torn([(0, 0), (2.7, 0), (2.9, 0.6), (1.9, 1.0), (1.7, 1.5), (2.3, 1.8), (2.1, 2.5), (0, 2.9)], q(0.2, 6.2, -0.6), T).escala(k, q(0.2, 6.2, -0.6)), LLA, w=1.0, brill=0.6, res=0.11, pell=lla)
    for y, a in ((3.4, 5.55),): g.raya([q(a * np.sin(t), y + 0.25, a * np.cos(t) - 0.0) for t in np.linspace(1.0, 2.6, 9)], 0.6, marge=1.0); g.raya([q(a * np.sin(-t), y + 0.25, a * np.cos(t)) for t in np.linspace(1.0, 2.6, 9)], 0.6, marge=1.0)
    # la finestra del costat, petada, i el que n'ha sortit
    n_ = T @ A(-0.90, 0.10, 0.42); n_ /= np.linalg.norm(n_); p = cc + n_ * 6.0 * k; Bs = base(n_, (0, 0, 1)); g.posa('fs', aro(p, 1.7 * k, 2.6 * k, 0.75 * k, Bs, 0.2), LLA, w=1.0, brill=0.7, res=0.1, pell=lla); g.posa('fsn', ovoide(p - n_ * 0.4 * k, np.array((1.9, 0.5, 1.9)) * k, Bs), FON, w=0, res=0.12, ombra=0)
    if trencat: z = tria(pose, q=0.0, a=1.2, f=-1.2, c=0.5, d=-0.5); tentacle(g, 'tc', [p - n_ * 0.6 * k, p + n_ * 1.6 * k + A(0, 0.5, 0) * k, p + A(-3.0, 3.6 + z * 0.4, 1.0) * k, p + A(-2.2 + z * 0.3, 7.0, 0.6) * k, p + A(-4.0 + z * 0.6, 9.4, 0.8) * k, p + A(-6.2 + z * 0.4, 8.6, 1.4) * k, p + A(-5.6 + z * 0.3, 7.0, 1.6) * k], 1.25 * k, (-1, 0.2, 0.7), 3, 0.2, w=0.9, n0=0.25)
    closa(g, 'cl', q(3.9, 4.6, 2.4), T @ A(0.6, 0.72, 0.38), 0.95 * k, 4); return q

def ancora(g, m, d, L, n, k=1.0, cad=True):
    """L'àncora, agafada pel mig amb les ungles amunt: fa de martell, de ham i de creu."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, z=0.0: m + B @ A(x, y, z); g.posa('ac', con(w_(0, -13.5), w_(0, L), 0.82 * k, 1.12 * k), FER, w=1.1, brill=0.4, res=0.14, pell=fer)
    C = corba([w_(-9.6 * k, L - 7.2 * k), w_(-8.6 * k, L - 3.0 * k), w_(-4.8 * k, L + 0.4 * k), w_(0, L + 1.4 * k), w_(4.8 * k, L + 0.4 * k), w_(8.6 * k, L - 3.0 * k), w_(9.6 * k, L - 7.2 * k)], pas=8); t = np.linspace(-1, 1, len(C)); g.posa('ab', tubm(C, (1.75 - 0.95 * np.abs(t) ** 1.3) * k, 12), FER, w=1.15, brill=0.4, pell=fer); g.posa('ap', con(w_(0, L + 0.5 * k), w_(0, L + 4.4 * k), 1.5 * k, 0.12), FER, w=1.0, res=0.11, pell=fer)
    for s in (-1, 1): p = w_(9.5 * s * k, L - 6.4 * k); Bp = B @ rot((0, 0, 1), -9 * s); g.posa('au%d' % s, placa(np.array([(0, -5.6), (1.2, -2.4), (2.6, 0.9), (0.9, 0.35), (0, 1.0), (-0.9, 0.35), (-2.6, 0.9), (-1.2, -2.4)]) * k, 0.55 * k, p, Bp, r=0.05, bisell=0.4), FER, w=1.1, brill=0.55, res=0.12, pell=fer)
    g.posa('at', U(con(w_(-5.4 * k, -9.6), w_(5.4 * k, -9.6), 0.85 * k, 0.85 * k), esfera(w_(-5.6 * k, -9.6), 1.25 * k), esfera(w_(5.6 * k, -9.6), 1.25 * k), k=0.3), CUI, w=1.0, res=0.13, pell=taques('#5a4032', '#2a1a16', 1.6, 0.18, 4, 0.12, (2.4, 0.7, 0.7))); g.posa('aa', aro(w_(0, -15.4), 1.25 * k, 1.95 * k, 0.38 * k, B @ rot((1, 0, 0), 90) @ rot((0, 0, 1), 14), 0.15), FER, w=0.9, res=0.1, pell=fer)
    closa(g, 'cla', w_(1.6 * k, L - 0.4, 1.0), B @ A(0.35, -0.1, 0.93), 0.8, 9); return w_, C

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=100, y0=74, alt=82); o = cosse(pose, a=(1.0, -0.5, 1.0)); z = tria(pose, q=0, a=-2.6, f=2.6, c=-1.2, d=0.9); ph = tria(pose, q=0.0, a=0.35, f=-0.4, c=0.8, d=-0.8)
    # els tentacles que fan de cames
    for i, (a, L, r, al, h_) in enumerate(((-152, 12.0, 2.2, 1, 5.4), (152, 11.0, 2.2, -1, 5.0), (-98, 13.4, 2.4, 1, 6.2), (96, 13.0, 2.4, -1, 6.6), (-52, 12.2, 2.5, 1, 5.2), (50, 12.6, 2.5, -1, 5.6), (-4, 10.4, 2.6, 1, 4.4))):
        b = np.radians(a + 9 * ph * (-1) ** i); f_ = 1 + 0.10 * ph * (-1) ** i; L = L * f_; u = A(np.sin(b), 0, np.cos(b)); v = A(np.cos(b), 0, -np.sin(b)) * al; h_ = h_ * (1 + 0.2 * ph * (-1) ** i); p = lambda x, y, s=0.0: u * x + v * s + A(0, y, 0)
        tentacle(g, 'te%d' % i, [p(1.6, 9.6) + o * 0.5, p(4.2, 6.0, -0.4), p(6.6, 2.6, -0.6), p(L * 0.82, 1.35, 0.2), p(L * 1.12, 2.0, 1.4), p(L * 1.24, h_ * 0.72, 2.2), p(L * 1.10, h_, 2.4), p(L * 0.96, h_ * 0.82, 2.2), p(L * 1.0, h_ * 0.56, 2.0)], r, -u * 0.9 - A(0, 1, 0), i, n0=0.34)
    # el cos: lona gruixuda, cinturó de ploms
    tors = U(ovoide(A(0, 16.6, 0) + o, (5.9, 5.4, 4.7)), ovoide(A(0, 11.0, 0.1) + o * 0.6, (5.5, 4.2, 4.7)), k=1.8); g.posa('tors', tors, LON, w=1.1, res=0.15, pell=lon)
    for y in (15.4, 17.0): L = [toca(tors, A(x, y - 0.05 * x * x, 0) + o * 0.8, (0, 0, -1))[0] + A(0, 0, 0.05) for x in np.linspace(-3.4, 3.2, 9)]; g.raya(L, 0.55, marge=1.2)
    C0 = A(0, 11.4, 0.1) + o * 0.7; g.posa('cin', torn([(0, -1.0), (5.7, -1.0), (6.0, 0), (5.7, 1.0), (0, 1.0)], C0).escala((1, 1, 0.9), C0), CUI, w=1.05, res=0.13, pell=cui)
    for i, a in enumerate((-58, -30, 32, 58)): b = np.radians(a); p, n = toca(torn([(0, -1.6), (6.0, -1.6), (6.0, 1.6), (0, 1.6)], C0).escala((1, 1, 0.9), C0), C0, -A(np.sin(b), 0, np.cos(b))); g.posa('pl%d' % i, caixa(p + n * 0.35, (1.05, 1.65, 0.62), 0.25, base((0, 1, 0), n)), '#5b5f6a', w=0.95, brill=0.4, res=0.1, pell=taques('#6a6e7a', '#30323c', 1.4, 0.2, i))
    p, n = toca(tors.infla(0.6), C0, (0, 0, -1)); g.posa('siv', placa([(-1.9, -1.5), (1.9, -1.5), (1.9, 1.5), (-1.9, 1.5)], 0.45, p + n * 0.2, base((0, 1, 0), n), r=0.3), LLA, w=1.0, brill=0.7, res=0.1, pell=lla); g.posa('si2', ovoide(p + n * 0.7, (0.75, 0.75, 0.3), base((0, 1, 0), n)), LL, w=0.5, emet=0.85, ombra=0, res=0.08); g.glow(p + n, 2.6, LL, 0.4)
    # l'abric de capità: obert, estripat i xop
    esq = U(ovoide(A(0, 16.8, -0.3) + o, (6.4, 5.6, 5.3)), ovoide(A(0, 10.6, 0) + o * 0.6, (6.4, 4.6, 5.6)), con(A(-2, 20.4, -0.4) + o, A(-7.0, 19.4, 0) + o, 2.4, 2.8), con(A(2, 20.4, -0.4) + o, A(7.0, 19.4, 0) + o, 2.4, 2.8), k=1.4)
    Gc = fina(vestit(esq, 21.8 + o[1], 4.6, (5.6, 4.8), (13.2, 10.6), (o[0], o[2] - 0.2), (o[0] - 0.8 + z * 0.9, o[2] - 1.4), 1.2, 9, nu=92, nv=34, s=14, a0=34, a1=326, vent=(z * 2.0 - 1.0, 0.4, -3), passos=210), 4); g.posa('abr', graella(esparraca(Gc, 0.34, 13, 8)), ABR, rev=FOL, w=1.25, plec=0.34, pell=abr(6))
    for s in (-1, 1): P = Gc[0 if s > 0 else -1]; m_ = int(len(P) * 0.52); g.posa('vo%d' % s, tubm(P[:m_] + A(0, 0, 0.12), 0.42, 8), LLA, w=0.9, brill=0.5, pell=lla); [reblo(g, 'bt%d%d' % (s, j), P[int(len(P) * (0.10 + 0.13 * j))] + A(1.35 * s, 0, 0.55), A(0.35 * s, 0.1, 1), LLA3, 0.62, 0.7) for j in range(3)]
    # el pitral de l'escafandre
    c0 = A(0, 20.0, 0.1) + o; g.posa('pit', torn([(0, -0.8), (7.6, -0.8), (7.9, -0.2), (7.4, 0.9), (5.6, 2.3), (4.9, 3.1), (4.9, 4.4), (0, 4.4)], c0).escala((1, 1, 0.84), c0), LLA, w=1.2, brill=0.6, res=0.14, pell=lla)
    for i in range(12): a = 2 * np.pi * (i + 0.5) / 12; reblo(g, 'rp%d' % i, c0 + A(6.7 * np.sin(a), 1.35, 6.7 * 0.84 * np.cos(a)), A(np.sin(a) * 0.6, 0.8, np.cos(a) * 0.6), LLA3, 0.5, 0.6)
    g.posa('col', aro(c0 + A(0, 4.2, 0), 3.6, 5.6, 0.75, None, 0.3), LLA, w=1.1, brill=0.7, res=0.13, pell=lla)
    # l'elm
    cc = A(0.2, 29.4, 0.9) + o * A(1.25, 1, 1.2); T = tria(pose, q=rot((0, 0, 1), -5), a=rot((0, 0, 1), -11), f=rot((0, 0, 1), 13), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -3)) @ rot((0, 1, 0), 8) @ rot((1, 0, 0), tria(pose, q=9, a=5, f=-9, c=10, d=9)); elm(g, cc, T, pose, 1.0)
    # el braç de l'àncora
    sh = A(6.6, 18.6, 0.9) + o; co, m, d = gest(pose, q=((13.2, 13.8, 2.6), (15.6, 14.6, 8.2), (0.10, 1, -0.02)), a=((14.0, 17.8, 1.8), (18.0, 18.6, 6.6), (0.62, 1, 0.2)), f=((13.4, 15.2, 1.4), (16.8, 16.2, 5.4), (0.42, 1, 0)), c=((13.0, 13.4, 2.0), (15.2, 14.0, 7.4), (0.16, 1, -0.02)), d=((13.4, 14.2, 3.6), (15.8, 15.4, 8.8), (0.04, 1, -0.02))); co, m = co + o, m + o; d /= np.linalg.norm(d); w_, C = ancora(g, m, d, 20.0 if pose != 'a' else 18.0, (0.10, 0.02, 1)); agafa(g, '1', -1, sh, co, m, d, 0.96, CUI, ABR, 1.5, (3.0, 2.8, 2.6, 3.6), FOL, abr(12), guant=LLA)
    P = [w_(0, -15.4, 0.9), w_(1.6, -12.4, 3.0), w_(3.0, -6.6, 2.6), w_(2.2, -2.6, 2.2)]; cadena(g, 'cd', corba(P, pas=8), FER, 1.25, 0.7, 0.26, pell=fer)
    # l'altre braç ja no és un braç
    sh = A(-6.6, 18.6, 0.9) + o; co, m = gest(pose, q=((-11.6, 14.0, 2.6), (-14.2, 12.8, 5.4)), a=((-12.6, 17.0, 1.6), (-16.4, 17.6, 4.6)), f=((-12.0, 15.6, 1.8), (-15.0, 17.6, 4.4)), c=((-11.4, 13.8, 3.2), (-13.8, 12.4, 6.2)), d=((-11.8, 14.2, 2.0), (-14.6, 13.4, 4.6))); co, m = co + o, m + o; maniga(g, 'b2', sh, co, m, ABR, (3.0, 2.8, 2.7, 3.9), FOL, abr(13)); y = tria(pose, q=0.0, a=2.6, f=2.0, c=-0.6, d=0.6); x = tria(pose, q=0.0, a=-3.4, f=0.6, c=0.3, d=-0.4)
    K, _ = tentacle(g, 'tb', [co, m, m + A(-3.6 + x * 0.4, 0.6 + y * 0.4, 1.6), m + A(-6.4 + x, 4.4 + y, 2.2), m + A(-5.4 + x, 9.0 + y, 2.0), m + A(-7.4 + x * 1.2, 12.6 + y, 2.2), m + A(-10.8 + x * 1.2, 12.6 + y, 2.6), m + A(-11.6 + x * 1.2, 9.8 + y, 2.8), m + A(-9.6 + x * 1.2, 8.9 + y, 3.0)], 2.35, (0.3, -1, 0.5), 11, 0.3, n0=0.16)
    b = K[-1] + A(0.0, 1.9, 0.6); g.posa('ll', esfera(b, 1.55), LL, w=0.7, emet=1, ombra=0, res=0.1); g.posa('l2', esfera(b + g.R.T @ A(-0.35, 0.4, 1.0), 0.75), LLB, w=0, emet=1, ombra=0, res=0.08); g.glow(b, 7.0, LL, 0.55); g.fanal(b + A(0, 0, 2.5), LL, 0.7, 9)
    R = np.random.default_rng(7)
    for i in range(6): p = cc + g.R.T @ A(R.uniform(-9, 9), R.uniform(7, 15), 2); r = R.uniform(0.28, 0.6); g.posa('bo%d' % i, esfera(p, r), LL, w=0.45, emet=0.8, ombra=0, res=0.07); g.glow(p, r * 2.6, LL, 0.3)
    return g

NOMS = {'ofegat': '', 'ofegat_a': 'a', 'ofegat_f': 'f', 'ofegat_c': 'c', 'ofegat_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
