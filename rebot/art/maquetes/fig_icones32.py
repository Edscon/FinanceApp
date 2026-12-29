# Icones (32): les del passi de temporada (0.093). La gemma del nivell, plana de davant perquè s'hi llegeixi el número, i els dos cristalls de pagament:
# el petit, agafat per una urpa de ferro, i el gros, negre i lila, amb corona d'or.
from fig_icones28 import *
from fig_icones28 import fig
from fig_icones27 import gema
from fig_monedes import tallada, pedra_, SA
from fig_baguls import rovell
from fig_icones import OR, OR2

NIT_ = ('#0a0714', '#3a1a78', '#a862ff', '#f0d8ff')

def gemma(g):
    """El nivell: una llàgrima de gel fosc dins d'un cèrcol de ferro amb quatre urpes."""
    T = g.R.T @ rot(Y_, 0); q = lambda x, y, z=0.0: g.R.T @ A(0, -1.2, 0) + T @ A(x, y, z); G_ = T @ rot(X_, 90)
    P = [(0, 15.2), (5.4, 9.2), (9.6, 3.0), (10.4, -3.0), (7.6, -8.8), (0, -11.8), (-7.6, -8.8), (-10.4, -3.0), (-9.6, 3.0), (-5.4, 9.2)]
    ext = [(x * 1.20, y * 1.17, 0) for x, y in P]; g.posa('ce', treu(placa([(x * 1.23, y * 1.20) for x, y in P][::-1], 1.7, q(0, 0, -0.6), T, r=0.5), placa([(x * 0.98, y * 0.98) for x, y in P][::-1], 6, q(0, 0, 0), T, r=0.2)), '#5a6072', w=1.75, res=0.17, brill=0.55, pell=rovell(4))
    tallada(g, 'ge', pedra_([(x, y, 0) for x, y in P], [(x * 0.70, y * 0.68) for x, y in P], [(x * 0.6, y * 0.6) for x, y in P], 3.0), q(0, 0, 0.8), T, '#0a1436', '#234a9c', '#6cc0ff', '#e0f6ff', w=1.2, s=5)
    for i, (x, y) in enumerate(((9.4, 8.6), (-9.4, 8.6), (10.2, -8.6), (-10.2, -8.6))): d = A(-x, -y) / np.hypot(x, y); g.posa('ur%d' % i, tubm(corba([q(x * 1.16, y * 1.16, -0.6), q(x * 1.02, y * 1.02, 3.0), q(x * 0.74, y * 0.74, 3.6)], pas=6), np.linspace(1.7, 0.3, 13), 10), '#7b8296', w=1.35, res=0.14, brill=0.6, pell=rovell(9 + i))
    g.posa('pu', con(q(0, 17.2, 0), q(0, 21.4, 0), 1.5, 0.2), '#7b8296', w=1.3, res=0.14, brill=0.6)

def urpa(g):
    """El passi de cristall: un tros de cel glaçat, encara agafat per l'urpa que el va arrencar."""
    T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y - 1.0, z)
    for i, (x, a, L, r, s) in enumerate(((-4.6, 20, 15, 3.1, 3), (4.8, -22, 14, 2.9, 5), (0, 2, 23, 4.7, 8))): cristall_(g, 'c%d' % i, q(x, -4.6, 1.2 * i), T @ rot(Z_, a), L, r, SA, s)
    ma_(g, q, T, '#6b7184', rovell(5)); g.glow(q(0, 5, 4), 15, '#4fb2ff', 0.34)
def cristall_(g, nom, c, B, L, r, cols, s, w=1.5):
    """Un cristall llarg de sis cares, amb la punta esbiaixada."""
    n = 6; an = 2 * np.pi * (np.arange(n) + 0.5) / n; V = [B @ A(r * 0.72 * np.cos(a), 0, r * 0.72 * np.sin(a)) + c for a in an] + [B @ A(r * np.cos(a), L * (0.60 + 0.07 * np.sin(a * 2 + s)), r * np.sin(a)) + c for a in an] + [B @ A(0.16 * r, L, 0.1 * r) + c, B @ A(0, -r * 0.5, 0) + c]
    F = []
    for i in range(n): j = (i + 1) % n; F += [(i, n + i, n + j), (i, n + j, j), (n + i, 2 * n, n + j), (2 * n + 1, i, j)]
    V, F = np.array(V), np.array(F); W = V[F].reshape(-1, 3); I = np.arange(len(W)).reshape(-1, 3); N_ = np.cross(W[I[:, 1]] - W[I[:, 0]], W[I[:, 2]] - W[I[:, 0]]); N_ /= np.linalg.norm(N_, axis=1)[:, None]; cen = V.mean(0); g_ = np.sign(((W[I].mean(1) - cen) * N_).sum(1)); N_ *= g_[:, None]; I[g_ < 0] = I[g_ < 0][:, ::-1]
    llum = g.R.T @ (A(-0.5, 0.62, 0.62) / 1.0); t = np.clip((N_ @ llum) * 0.62 + 0.42, 0, 1); C = np.array([hexa(k) for k in cols]); q = np.repeat(t, 3) * 3; k = np.clip(q.astype(int), 0, 2); C_ = C[k] + (C[k + 1] - C[k]) * (q - k)[:, None]; alt = ((W - c) @ B[:, 1]) / L; C_ = C_ * (0.72 + 0.5 * np.clip(alt, 0, 1))[:, None]
    g.posa(nom, Malla(W, I, np.repeat(N_, 3, 0), np.clip(C_, 0, 1)), cols[2], w=w, pla=0.85, emet=0.25)
    for i in range(n): a, b = V[n + i], V[2 * n]; (g.raya([a + (b - a) * 0.08, a + (b - a) * 0.6], 0.5, marge=0.6) if N_[4 * i + 2] @ g.R.T[:, 2] > 0.05 else None)
def ma_(g, q, T, col, pell, k=1.0):
    """Quatre urpes que pugen i tanquen, i el peu d'on surten."""
    g.posa('pe', torn([(0, -14.4), (7.4 * k, -14.4), (7.0 * k, -12.4), (3.6 * k, -10.8), (3.0 * k, -8.8), (5.4 * k, -7.0), (5.6 * k, -5.4), (0, -5.0)], q(0, 1.0, 0) , T), col, w=1.7, res=0.16, brill=0.55, pell=pell)
    for i, (a, h) in enumerate(((-90, 1.0), (90, 1.0), (28, 0.86), (-28, 0.86))): s, c = np.sin(np.radians(a)), np.cos(np.radians(a)); P = [q(4.2 * k * s, -5.8, 4.2 * k * c), q(9.4 * k * s, -4.2, 8.4 * k * c), q(10.2 * k * s, 1.8 * h, 9.0 * k * c), q(6.6 * k * s, 7.4 * h, 6.4 * k * c)]; g.posa('ur%d' % i, tubm(corba(P, pas=8), np.interp(np.linspace(0, 1, 25), (0, 0.45, 1), (1.9, 1.5, 0.22)) * k, 11), col, w=1.5, res=0.15, brill=0.6, pell=pell)
def corona(g):
    """El passi negre: el cristall gros, amb la corona d'or d'algú que ja no la necessita."""
    T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y - 1.6, z); or_ = taques(OR, OR2, 2.0, 0.28, 5, 0.12)
    for i, (x, a, L, r, s) in enumerate(((-6.4, 27, 16, 3.3, 3), (6.6, -28, 16.5, 3.4, 5), (-2.8, 11, 21, 3.6, 6), (3.2, -10, 20, 3.6, 7), (0, 0, 27.5, 5.0, 8))): cristall_(g, 'c%d' % i, q(x, -7.0, 0.9 * i), T @ rot(Z_, a), L, r, NIT_, s)
    B = T @ rot(X_, 14); c = q(0, -8.6, 2.0); an = 2 * np.pi * np.arange(9) / 9
    g.posa('co', U(torn([(9.2, -3.0), (10.6, -3.0), (10.9, 0.6), (9.6, 0.8)], c, B), *[con(c + B @ A(10.1 * np.sin(a), 0.4, 10.1 * np.cos(a)), c + B @ A(12.4 * np.sin(a), 7.6, 12.4 * np.cos(a)), 2.0, 0.25) for a in an], k=0.6), OR, w=1.7, res=0.17, brill=0.7, pell=or_)
    g.posa('aa', torn([(9.4, -3.8), (11.2, -3.8), (11.2, -2.4), (9.4, -2.4)], c, B), OR, w=1.4, res=0.17, brill=0.7, pell=or_)
    for i, a in enumerate((-46, 0, 46)): s, k = np.sin(np.radians(a)), np.cos(np.radians(a)); gema(g, 'gr%d' % i, c + B @ A(10.9 * s, -0.8, 10.9 * k), g.R.T, 0.24, ('#2a030c', '#9c1029', '#e8485a', '#ffb39c'), 10 * i, 3 + i, 1.0, 0.95)
    g.glow(q(0, 6, 4), 17, '#a862ff', 0.36)

def fes(v):
    g = fig(U={'gemma': 42, 'urpa': 36, 'corona': 40}[v], gir=0 if v == 'gemma' else -6, cap=0 if v == 'gemma' else 8); {'gemma': gemma, 'urpa': urpa, 'corona': corona}[v](g); return g
NOMS = {'ic_temporada': 'gemma', 'ic_temp1': 'urpa', 'ic_temp2': 'corona'}
