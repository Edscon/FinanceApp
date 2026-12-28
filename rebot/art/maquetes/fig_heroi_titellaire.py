# El Titellaire: teixia tan fi que els ninots es movien sols. Ara ell és a dalt i tota la resta penja: quan es mor algú a prop, sempre li queda un fil per lligar.
import sys
from heroi import *
NEG, NEG2, NEG3, LL, LLB, VER, VER2, OR, OR2, ROB, ROB2, FUS, FUS2, FUS3, OS, OS2, BOT, BLA, BLA2 = '#3a2f42', '#120d18', '#6a587a', '#ff3049', '#ffd9d2', '#a3203a', '#3f0c20', '#d9a045', '#6f4326', '#2c2434', '#110c16', '#7c5238', '#3d2720', '#a8744a', '#e6dac4', '#94817c', '#1d1722', '#d8ccc0', '#8a7884'
FO = ('#c0102c', '#ff4a5c', '#ffe6de'); dor = taques(OR, OR2, 1.6, 0.16, 5, 0.3); fus = lambda s=1, e=(0.6, 2.4, 0.6), a=FUS, b=FUS2: taques(a, b, 1.7, 0.2, s, 0.12, e)
def quit(s=1):
    """Closca negra i vellutada: gairebé sense color, amb un reflex morat on li toca la llum."""
    def f(V, N): C = drap(NEG, NEG2, s, 0.5, -0.05, 0.45)(V, N); return C + (hexa(NEG3) - C) * (st(0.45, 0.95, N[:, 1] + 0.25 * soroll3(V * 0.8, s + 4)) * 0.5)[:, None]
    return f
def tros_pota(g, n, a, b, r0, r1, w=1.0):
    """Un artell de pota: estret als extrems i amb quatre pèls drets."""
    d = b - a; L = np.linalg.norm(d); d = d / L; t = np.linspace(0, 1, 17); g.posa(n, tubm(a[None] + d * (t * L)[:, None], (r0 + (r1 - r0) * t) * (0.78 + 0.30 * np.sin(np.pi * np.clip(t * 1.05, 0, 1))), 11), NEG, w=w, brill=0.35, pell=quit(3))
def pota(g, n, P, r=1.35):
    P = [A(*p) if not isinstance(p, np.ndarray) else p for p in P]; tros_pota(g, n + 'a', P[0], P[1], r, r * 0.95); tros_pota(g, n + 'b', P[1], P[2], r * 0.92, r * 0.62); g.posa(n + 'c', con(P[2], P[3], r * 0.62, 0.07), NEG, w=0.95, res=0.11, brill=0.4, pell=quit(5))
    for i, q in enumerate((P[1], P[2])): e = r * (0.98 - 0.26 * i); g.posa(n + 'n%d' % i, ovoide(q, (e, e, e)), VER, w=0.95, brill=0.5, res=0.1, pell=drap('#d03048', VER2, 4 + i, 0.8))

def testa(g, c, T, cara='', k=1.0, z=0.0):
    """Cap de vídua negra: vuit ulls encesos, els ullals com dos ganxos i un barret de copa que ha vist massa funcions."""
    X = lambda *v: c + T @ (A(*v) * k); R_ = lambda *r: np.array(r) * k; tz = T @ A(0, 0, 1); ob = {'a': 1.0, 'f': 0.55}.get(cara, 0.0)
    s = U(ovoide(X(0, 0.9, -0.6), R_(5.3, 4.7, 4.9), T), ovoide(X(0, -1.4, 2.0), R_(4.1, 2.9, 3.4), T), k=1.2 * k); g.posa('cap', rugos(s, 0.12 * k, 1.0 * k, 3), NEG, w=1.2, res=0.13, brill=0.3, pell=quit(2))
    for i, (x, y, r) in enumerate(((1.62, 0.0, 1.42), (3.75, 0.9, 0.95), (1.05, 2.55, 0.72), (3.0, 3.0, 0.62))):
        for q in (-1, 1):
            p, n = toca(s, X(x * q, y, 0), -tz); a = 1.0 if cara != 'f' else 0.62; Bu = base(T @ A(-0.3 * q, 1, 0), n); g.posa('uv%d%d' % (i, q), ovoide(p, (r * 1.16 * k, r * 1.16 * k * a, 0.45 * k), Bu), '#0a060c', w=0.8, res=0.08); g.posa('ui%d%d' % (i, q), ovoide(p + n * 0.28 * k, (r * 0.92 * k, r * 0.92 * k * a, 0.36 * k), Bu), FO[1], w=0, emet=1, ombra=0, res=0.06, pell=lambda V, N, p=p, r=r, Bu=Bu: hexa(FO[2]) + (hexa(FO[1]) - hexa(FO[2])) * st(0.30 * r * k, 0.62 * r * k, np.linalg.norm(((V - p) @ Bu)[:, :2] - np.array([0.10, 0.16]) * r * k, axis=1))[:, None]); g.glow(p + n, 3.0 * r * k, LL, 0.55)
    for q in (-1, 1):
        a, b = X(1.45 * q, -2.3, 3.6), X((1.7 + 1.3 * ob) * q, -5.7, 4.9 + 0.8 * ob); g.posa('qe%d' % q, U(con(a, b, 1.6 * k, 1.15 * k), k=0), NEG, w=1.1, brill=0.45, res=0.11, pell=quit(7)); g.posa('ul%d' % q, tubm(corba([b, b + T @ A((0.35 + 0.5 * ob) * q, -1.9, 0.2) * k, b + T @ A((-0.45 + 0.6 * ob) * q, -4.0, -0.5) * k], pas=6), np.linspace(0.92, 0.05, 13) * k, 9), VER, w=0.95, brill=0.7, pell=lambda V, N, b=b: hexa('#d8354a') + (hexa(LLB) - hexa('#d8354a')) * st(1.6 * k, 4.0 * k, np.linalg.norm(V - b, axis=1))[:, None])
        P = [X(3.0 * q, -2.4, 2.6), X((5.4 + 0.8 * ob) * q, -3.2, 4.8), X((5.0 + 1.6 * ob) * q, -5.8, 6.6)]; g.posa('pp%d' % q, tubm(corba(P, pas=7), np.linspace(1.0, 0.55, 15) * k, 9), NEG, w=0.95, brill=0.35, pell=quit(9)); g.posa('pb%d' % q, esfera(P[2], 0.95 * k), NEG, w=0.9, res=0.1, pell=quit(11))
    # el barret: alt, abonyegat i amb una cinta vermella
    H = T @ rot((0, 0, 1), -9 + z) @ rot((1, 0, 0), -9); h = lambda *v: X(0, 4.0, -0.8) + H @ (A(*v) * k); g.posa('bar', torn([(0, -0.55), (6.9, -0.3), (8.0, 0.55), (7.7, 0.95), (4.8, 0.7), (0, 0.7)], h(0, 0, 0), H, ang=lambda a, r, y: 1 + 0.05 * np.cos(2 * a + 0.6)).escala((k, k, k), h(0, 0, 0)), ROB, w=1.2, res=0.13, rev=ROB2, pell=drap('#463a52', ROB2, 5, 0.45)); g.posa('cop', torn([(0, 0.3), (4.5, 0.3), (4.15, 3.4), (4.6, 7.2), (5.3, 9.6), (4.9, 10.2), (0, 9.7)], h(0, 0, 0), H @ rot((0, 0, 1), 3), ang=lambda a, r, y: 1 + 0.06 * np.cos(3 * a + 0.35 * y)).escala((k, k, k), h(0, 0, 0)), ROB, w=1.2, res=0.13, pell=drap('#463a52', ROB2, 6, 0.45)); g.posa('cin', torn([(3.9, 0.7), (4.85, 0.75), (4.62, 3.0), (3.9, 2.9)], h(0, 0, 0), H @ rot((0, 0, 1), 3)).escala((k, k, k), h(0, 0, 0)), VER, w=0.95, res=0.12, pell=drap('#c22c44', VER2, 7, 0.6))
    q = h(1.6, 1.9, 4.6); g.posa('siv', placa([(np.cos(a) * 1.35 * k, np.sin(a) * 1.35 * k) for a in np.radians(np.arange(0, 360, 60) + 30)], 0.6, q, H, r=0.1, bisell=0.3), OR, w=0.85, brill=0.5, res=0.09, pell=dor); return X

def titella(g, P, T, k=1.0, z=0.0, viu=True):
    """El primer actor: un esquelet petit amb corona de paper, que balla encara que no vulgui."""
    h = lambda *v: P + T @ (A(*v) * k); crani(g, 'tc', h(0, 3.6, 0.2), T @ rot((0, 0, 1), 10 - z * 3), 0.43 * k, OS, w=0.85, barra=True, ull=LL, dents=5, pell=taques(OS, OS2, 1.1, 0.24, 6)); g.glow(h(0, 3.4, 1.8), 3.4 * k, LL, 0.5)
    g.posa('tk', placa([(-1.7 * k, 0), (1.7 * k, 0), (1.95 * k, 2.1 * k), (0.85 * k, 1.1 * k), (0, 2.5 * k), (-0.85 * k, 1.1 * k), (-1.95 * k, 2.1 * k)], 0.35 * k, h(-0.25, 5.4, 0.5), T @ rot((0, 0, 1), 14 - z * 3), r=0.04), OR, w=0.7, brill=0.4, res=0.07, pell=dor); os(g, 'te', h(0, 1.6, 0), h(0, -2.0, 0), 0.36 * k, OS, w=0.6, cap=1.2)
    for i, y in enumerate((1.0, 0.1, -0.8)): g.posa('tr%d' % i, tubm(np.array([h(1.35 * (1 - 0.14 * i) * np.cos(t), y - 0.25 * np.sin(t), 0.9 * np.sin(t)) for t in np.linspace(-0.4, np.pi + 0.4, 11)]), 0.27 * k, 7), OS, w=0.5, pell=taques(OS, OS2, 0.9, 0.24, 3 + i))
    g.posa('tf', torn([(0, -1.6), (1.1, -1.7), (2.3, -3.6), (2.0, -3.7), (0, -2.6)], P, T, ang=lambda a, r, y: 1 + 0.10 * np.cos(6 * a)).escala((k, k, k), P), '#5a2a6a', w=0.75, res=0.08, pell=drap('#74408a', '#2c1338', 5, 0.8)); M = []
    for s in (-1, 1):
        c, m = h(2.6 * s, 0.4 + (1.4 if s > 0 else -0.6), 0.6), h((4.2 if s > 0 else 3.8) * s, 2.9 if s > 0 else 1.2, 1.2); os(g, 'tb%d' % s, h(1.3 * s, 1.3, 0.2), c, 0.32 * k, OS, w=0.6, cap=1.35); os(g, 'ta%d' % s, c, m, 0.3 * k, OS, w=0.6, cap=1.35); M.append(m); g.posa('tm%d' % s, esfera(m, 0.62 * k), OS, w=0.6, res=0.07); gn, pe = h(1.3 * s, -4.6 + 0.5 * s, 0.9), h((2.1 + 0.4 * z * s) * s, -7.0 + 0.7 * s, 0.2); os(g, 'tx%d' % s, h(0.6 * s, -2.8, 0), gn, 0.36 * k, OS, w=0.6, cap=1.3); os(g, 'tp%d' % s, gn, pe, 0.33 * k, OS, w=0.6, cap=1.3); g.posa('tq%d' % s, ovoide(pe + T @ A(0.3 * s, -0.5, 0.6) * k, (0.62 * k, 0.45 * k, 1.05 * k), T), '#5a2a6a', w=0.6, res=0.07)
    e = M[1]; d = T @ rot((0, 0, 1), -26) @ A(0, 1, 0); g.posa('ts', con(e - d * 1.0 * k, e + d * 4.6 * k, 0.34 * k, 0.08), '#d8dce6', w=0.65, brill=0.6, res=0.07); g.posa('tg', con(e + d * 0.6 * k - T @ A(0.9, 0.4, 0) * k, e + d * 0.6 * k + T @ A(0.9, 0.4, 0) * k, 0.25 * k, 0.25 * k), OR, w=0.5, res=0.07); return [h(-0.3, 5.6, 0.4), M[0], M[1], h(1.3, -4.1, 1.2), h(-1.3, -5.1, 1.2)]

def creu(g, n, c, T, k=1.0):
    """El comandament: dues fustes en creu, amb un forat per a cada fil."""
    h = lambda *v: c + T @ (A(*v) * k); g.posa(n + '0', con(h(0, 0, -4.4), h(0, 0.2, 5.2), 0.62 * k, 0.62 * k), FUS3, w=0.85, res=0.1, pell=fus(5, (0.6, 0.6, 2.2), FUS3, FUS)); L = []
    for i, (zz, w_) in enumerate(((3.6, 4.6), (-0.6, 3.4))): g.posa(n + 'c%d' % i, con(h(-w_, 0.3, zz), h(w_, 0.3, zz), 0.55 * k, 0.55 * k), FUS3, w=0.85, res=0.1, pell=fus(6 + i, (2.2, 0.6, 0.6), FUS3, FUS)); L += [h(-w_ + 0.4, -0.2, zz), h(w_ - 0.4, -0.2, zz)]
    return L + [h(0, -0.2, 4.8)]

def fil(g, n, a, b, cau=0.0): P = corba([a, (a + b) / 2 + A(0, -cau, 0.3), b], pas=8); g.posa(n, tubm(P, 0.22, 6), '#ff3a50', w=0.42, emet=1, ombra=0); g.glow((a + b) / 2, 1.8, LL, 0.30)

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=96, y0=61.5, alt=69); o = cosse(pose, a=(0.9, -0.2, 0.8)); z = tria(pose, q=0, a=-2.2, f=2.4, c=-1.0, d=0.6); al = tria(pose, q=0.0, a=1.0, f=0.5, c=0.12, d=-0.10)
    botes(g, pose, (2.4, 9.6 + o[1], -0.4), BOT, 1.8, 3.6, 3.3, 4.6, ROB, r=(1.9, 1.5), punta=1.3, doblec='#4a3f56')
    # el ventre: gros, negre i lluent, amb el rellotge de sorra encès
    v = A(-7.4 + z * 0.4, 12.2, -7.6) + o * 0.5; vb = ovoide(v, (7.8, 8.4, 8.0), rot((0, 0, 1), 16)); g.posa('ven', vb, NEG, w=1.2, res=0.16, brill=0.6, pell=quit(13)); p, n = toca(vb, v + A(-3.6, -2.2, 0), g.R.T @ A(0.05, -0.02, -1)); Bv = base(rot((0, 0, 1), 16) @ A(0, 1, 0), n); F = [(x * 0.86, y * 0.86) for x, y in [(-2.5, 3.6), (-2.1, 4.1), (2.1, 4.1), (2.5, 3.6), (0.55, 0.2), (0.55, -0.2), (2.5, -3.6), (2.1, -4.1), (-2.1, -4.1), (-2.5, -3.6), (-0.55, -0.2), (-0.55, 0.2)]]; g.posa('sor', placa(F[::-1], 1.6, p - n * 0.55, Bv, r=0.1, bisell=0.3), FO[1], w=0.95, emet=1, ombra=0, res=0.09, pell=lambda V, N: hexa(FO[2]) + (hexa(FO[1]) - hexa(FO[2])) * st(0.6, 3.0, np.abs((V - p) @ Bv)[:, 0] + 0.25 * np.abs(((V - p) @ Bv)[:, 1]))[:, None]); g.glow(p + n, 7.0, LL, 0.42)
    # quatre potes que li surten de l'esquena
    for s in (-1, 1):
        a = A(2.6 * s, 19.4, -2.6) + o; pota(g, 'pa%d' % s, [a, A((9.4 + 2.0 * al) * s, 35.5 + 4.0 * al, -4.4) + o, A((17.6 + 2.6 * al) * s, 32.6 + 9.0 * al, -2.0) + o * 0.6, A((21.4 + 2.0 * al) * s, 24.0 + 14.0 * al, 0.4) + o * 0.4], 1.45); b = A(3.0 * s, 17.4, -3.2) + o; pota(g, 'pc%d' % s, [b, A((14.6 + 1.6 * al) * s, 26.6 + 4.0 * al, -6.0) + o, A((21.2 + 1.4 * al) * s, 20.0 + 7.0 * al, -4.4) + o * 0.6, A((21.8 + 3.0 * al) * s, 9.6 + 9.0 * al, -2.6) + o * 0.3], 1.35)
    tors = U(ovoide(A(0, 16.4, 0) + o, (5.0, 5.4, 4.2)), ovoide(A(0, 11.2, 0) + o * 0.6, (4.2, 3.2, 3.8)), k=1.5); g.posa('tors', tors, VER, w=1.05, res=0.14, pell=drap('#9a2038', VER2, 4)); f = lambda x, y, e=0.0: toca(tors.infla(e), A(x, y, 0) + o, (0, 0, -1))
    for i, y in enumerate((18.6, 16.6, 14.6, 12.8)): p, n = f(0.1, y, 0.1); g.posa('bt%d' % i, ovoide(p, (0.62, 0.62, 0.35), base((0, 1, 0), n)), OR, w=0.65, brill=0.6, res=0.06, pell=dor)
    # la levita: solapes, cua partida i vores d'or
    lev = treu(tors.infla(0.85), caixa(A(0, 14.0, 6.0) + o, (2.4, 8.0, 6.0), 0.3)); g.posa('lev', lev, ROB, w=1.1, res=0.14, pell=drap('#443852', ROB2, 8)); vc = tria(pose, q=-0.6, a=-3.6, f=4.0, c=-1.8, d=-0.2)
    for s in (-1, 1): P = [f(x * s, y, 1.15) for x, y in ((1.7, 20.4), (3.9, 18.6), (2.7, 16.4), (2.3, 12.4))]; g.posa('sol%d' % s, cinta(corba([p for p, n in P[:3]], pas=7), np.interp(np.linspace(0, 1, 15), [0, 0.5, 1], [1.5, 2.2, 0.3]), np.array([P[min(2, int(round(i / 7)))][1] for i in range(15)]), 0.45), ROB, w=1.0, pell=drap('#5a4a68', ROB, 9 + s)); g.posa('vor%d' % s, tubm(corba([p for p, n in P], pas=7), 0.34, 7), OR, w=0.65, brill=0.45, pell=dor)
    Gl = vestit(tors.infla(0.8), 13.0 + o[1], 3.0, (5.3, 4.5), (9.6, 8.6), (o[0] * 0.8, o[2] * 0.8), (vc * 0.5, -1.8), 0.9, 7, nu=66, nv=24, a0=34, a1=326, s=7, vent=(vc * 2, 0.6, -3), passos=180); g.posa('fal', graella(esparraca(fina(Gl, 4), 0.20, 9, 5)), ROB, rev=VER, w=1.15, plec=0.36, pell=drap('#443852', ROB2, 6))
    g.posa('gol', treu(torn([(2.6, 19.6), (4.6, 19.2), (5.9, 20.8), (7.4, 23.6), (6.9, 24.0), (3.6, 21.8)], A(0, -0.4, -0.6) + o, rot((1, 0, 0), 4), ang=lambda a, r, y: 1 + 0.07 * np.cos(7 * a)), con(A(0, 17.6, 9.0) + o, A(0, 27, 9.0) + o, 1.2, 9.4), k=0.0), BLA, w=1.0, res=0.12, rev=BLA2, pell=drap(BLA, BLA2, 8))
    cc = A(0, 28.6, 3.4) + o * 1.2; T = tria(pose, q=rot((0, 0, 1), -5), a=rot((0, 0, 1), -10), f=rot((0, 0, 1), 13), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 4) @ rot((1, 0, 0), tria(pose, q=9, a=2, f=-8, c=10, d=9)); testa(g, cc, T, pose, 1.0, z)
    # la mà de la creu, i el titella que en penja
    man = drap('#443852', ROB2, 12); pm = quit(15); sh = A(5.4, 18.0, 1.0) + o; co, m, d = gest(pose, q=((11.6, 15.8, 2.8), (14.0, 19.4, 7.4), (0.15, 0.10, 1)), a=((12.6, 19.0, 1.0), (16.6, 24.2, 5.6), (0.35, 0.25, 1)), f=((12.0, 16.4, 1.2), (15.6, 21.2, 4.6), (-0.2, 0.3, 1)), c=((11.4, 15.4, 2.0), (13.6, 18.8, 6.6), (0.18, 0.12, 1)), d=((11.8, 16.0, 3.6), (14.2, 20.0, 8.2), (0.10, 0.10, 1))); co, m = co + o, m + o; d /= np.linalg.norm(d); x_ = np.cross(A(0, 1, 0), d); x_ /= np.linalg.norm(x_); TC = np.stack([x_, np.cross(d, x_), d], 1); Q = creu(g, 'cr', m + A(0, 0.1, 0.8), TC, 0.9); M = titella(g, m + A(*tria(pose, q=(0.6, -13.0, 1.8), a=(1.8, -13.4, 3.4), f=(1.4, -12.4, 0.6), c=(-0.2, -13.0, 1.4), d=(1.0, -13.0, 2.2))), rot((0, 1, 0), 10) @ rot((0, 0, 1), tria(pose, q=4, a=-14, f=22, c=10, d=-4)), 1.06, z)
    for i, (a, b) in enumerate(((4, 0), (0, 1), (1, 2), (3, 3), (2, 4))): fil(g, 'fi%d' % i, Q[a], M[b], 0.0)
    agafa(g, '1', -1, sh, co, m, d, 0.62, NEG, ROB, 1.35, (2.4, 2.2, 1.9, 2.7), VER, man)
    # l'altra mà, oberta: fils sols, que busquen algú
    sh = A(-5.4, 18.0, 1.0) + o; co, wr, d = gest(pose, q=((-11.6, 14.8, 2.8), (-13.2, 18.6, 7.4), (-0.18, 1, 0.25)), a=((-12.8, 17.0, 1.4), (-16.6, 21.4, 5.4), (-0.45, 1, 0.3)), f=((-12.0, 15.6, 2.0), (-15.0, 19.8, 5.0), (-0.5, 1, 0.0)), c=((-11.4, 14.4, 3.6), (-12.8, 18.0, 8.2), (-0.12, 1, 0.28)), d=((-11.8, 14.8, 2.0), (-13.8, 19.0, 6.6), (-0.24, 1, 0.22))); co, wr = co + o, wr + o; d /= np.linalg.norm(d); ma(g, 'ma', wr, d, A(0.25, -0.25, 1), NEG, 1.5, corb=0.62, sep=20, urpa=VER, polze=-1, w=0.95, pell=pm); maniga(g, 'b2', sh, co, wr, ROB, (2.4, 2.2, 1.9, 2.7), VER, man)
    X = np.cross(d, A(0, 0, 1)); X /= np.linalg.norm(X)
    for i, u in enumerate((-1.5, -0.4, 0.7, 1.7)): a = wr + d * (5.8 - 0.35 * u * u) + X * u * 1.6 + A(0, 0, 1.4); b = a + A(0.7 * u - 1.4 + z * 0.5, -8.4 - 1.8 * (i % 2), 2.0); fil(g, 'fs%d' % i, a, b, 1.2 * (-1) ** i); g.posa('ga%d' % i, tubm(corba([b, b + A(0.1, -1.1, 0.1), b + A(0.8, -1.5, 0.3), b + A(1.0, -0.6, 0.3)], pas=5), 0.28, 6), '#d8dce6', w=0.55, brill=0.6)
    return g

NOMS = {'titellaire': '', 'titellaire_a': 'a', 'titellaire_f': 'f', 'titellaire_c': 'c', 'titellaire_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
