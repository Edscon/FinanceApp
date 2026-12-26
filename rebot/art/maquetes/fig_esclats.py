# Els esclats de L'Eixam: foc, vapor, glaç i llot. Cada un és una tira de pocs dibuixos que es passen molt de pressa (art/efectes.py els ajunta).
# Es fan com tota la resta, amb volum, llum i tinta: així un esclat i un personatge semblen del mateix llibre.
from fig_llocs import *

FOC = ('#fffbe6', '#ffe98c', '#ffb53c', '#f4691f', '#b52f1a', '#5a1c1c')         # del més calent al més fred
FUM, FUM2 = '#5a4d55', '#2f2932'
OR_ = np.pi * (3 - 5 ** 0.5)

def rampa(cols, u):
    """Color a graons suaus, com pintat: u va de 0 (el primer) a 1 (l'últim)."""
    C = np.array([hexa(c) for c in cols]); u = np.clip(u, 0, 1) * (len(cols) - 1); i = np.minimum(u.astype(int), len(cols) - 2); f = st(0.28, 0.72, u - i)[:, None]; return C[i] * (1 - f) + C[i + 1] * f
def tros_(U_=64, y0=40, gir=-14, cap=26, px=14, **o): return cosa(U_, y0, gir=gir, cap=cap, px=px, **o)   # px: punts per unitat
def cims(n, s, puja=0.0):
    """n direccions repartides per mitja esfera, sense semblar-ho."""
    R = np.random.default_rng(s); L = []
    for i in range(n): y = np.clip((i + 0.5) / n + R.uniform(-0.06, 0.06) + puja, 0.02, 1); a = i * OR_ + R.uniform(-0.25, 0.25); r = np.sqrt(max(0, 1 - y * y)); L.append(A(np.cos(a) * r, y, np.sin(a) * r))
    return L

def llengues(n, r0, r1, s, volta=0.35, fons=0.80, y=0.86):
    """El contorn d'una flamarada vista de cara: n llengües que surten del mig i es cargolen cap al mateix costat. Torna els punts."""
    Q = np.random.default_rng(s); P = []; a = Q.uniform(0, 6); L = Q.uniform(0.72, 1.28, n); L /= L.sum(); L *= 2 * np.pi
    for i in range(n):
        w = L[i]; l = r1 * Q.uniform(0.74, 1.06) * (1.0 if i % 2 else 0.86); v = volta * Q.uniform(0.6, 1.25); f = r0 * fons * Q.uniform(0.88, 1.08); X = lambda an, r: (np.cos(an) * r, np.sin(an) * r * y)
        T = np.linspace(0, 1, 7); esq = [X(a + w * (0.46 * u ** 1.5) + v * u ** 2 * 0.7, f + (l - f) * u) for u in T]; dre = [X(a + w * (1 - 0.50 * u ** 0.8) + v * u ** 2 * 0.7, f + (l - f) * u ** 1.15) for u in T[:-1]]
        P += esq + dre[::-1]; a += w
    return np.array(P)

def capa(g, nom, P, c, z, col, w=0, gruix=0.12):
    """Una capa plana que mira a càmera, a z unitats per davant del punt c."""
    B = g.R.T; g.posa(nom, placa(P, gruix, c + B @ A(0, 0, z), B, r=0.02), col, w=w, emet=1, res=0.17, ombra=0)

def coliflor(o, r, s, n=15):
    """Una bafarada: una bola gran plena de boles petites."""
    Q = np.random.default_rng(s); L = [esfera(o, r * 0.86)]
    for i in range(n): y = 1 - 2 * (i + 0.5) / n; a = i * OR_ + s; q = np.sqrt(1 - y * y); L.append(esfera(o + A(np.cos(a) * q, y, np.sin(a) * q) * r * 0.70, r * Q.uniform(0.34, 0.52)))
    return U(*L, k=r * 0.035)

def fumades(g, c, i, n, D, r, s, cols=('#7c6a68', '#453a44'), y=0.62, arc=(0, 1), w=1.15, res=0.34, **o):
    """Una corona de bafarades al voltant de c, a D unitats, més petites com més amunt."""
    Q = np.random.default_rng(s)
    for j in range(n):
        a = 2 * np.pi * (arc[0] + (arc[1] - arc[0]) * (j + 0.5) / n) + Q.uniform(-0.16, 0.16); d = D * Q.uniform(0.82, 1.14); k = r * Q.uniform(0.72, 1.18); p = c + A(np.cos(a) * d, abs(np.sin(a * 1.5 + s)) * d * y * 0.7, -np.sin(a) * d * 0.80)
        g.posa(g.nom('fm_'), coliflor(p, k, 7 * j + s), cols[0], w=w, res=res, pell=taques(cols[0], cols[1], 4.0, 0.10, 3 + j, 0.30), **o)

def esclat(i):
    """Una bola de foc que s'infla, es trenca i es torna fum. i: 0…4"""
    R = 20.0; g = tros_(); Q = np.random.default_rng(31 + i); c = A(0, 8.0, 0)
    if i == 0:
        capa(g, 'f1', llengues(11, 6.4, 17.5, 3, 0.10, 0.62), c, 0.0, FOC[3], 1.5); capa(g, 'f2', llengues(11, 5.4, 12.2, 3, 0.10, 0.66), c, 0.6, FOC[2]); capa(g, 'f3', llengues(9, 4.6, 8.6, 8, 0.10, 0.72), c, 1.2, FOC[0])
    if i == 1:
        fumades(g, c - A(0, 2, 0), i, 7, 17.0, 5.4, 2, arc=(-0.04, 0.54)); capa(g, 'f0', llengues(13, 14.6, 23.5, 5, 0.30), c, 9.0, FOC[4], 1.5); capa(g, 'f1', llengues(13, 12.6, 19.6, 5, 0.30), c, 9.6, FOC[3])
        capa(g, 'f2', llengues(10, 9.4, 14.6, 12, 0.34), c + A(0.6, -0.6, 0), 10.2, FOC[2]); capa(g, 'f3', llengues(8, 6.6, 10.4, 21, 0.34), c + A(0.9, -1.0, 0), 10.8, FOC[1]); capa(g, 'f4', llengues(6, 4.0, 6.0, 4, 0.3), c + A(1.0, -1.2, 0), 11.4, FOC[0])
    if i == 2:
        fumades(g, c - A(0, 2, 0), i, 9, 20.0, 6.0, 4, arc=(-0.14, 0.64)); fumades(g, c + A(0, 5.0, -4.0), i, 5, 12.0, 6.0, 9, y=0.9, arc=(0.02, 0.48))
        capa(g, 'f0', llengues(11, 11.6, 19.0, 15, 0.62, 0.74), c + A(0, 0.5, 0), 12.0, FOC[4], 1.35); capa(g, 'f1', llengues(11, 9.8, 15.8, 15, 0.62, 0.74), c + A(0, 0.3, 0), 12.6, FOC[3]); capa(g, 'f2', llengues(8, 6.6, 10.8, 22, 0.6, 0.74), c + A(0.4, -0.3, 0), 13.2, FOC[2]); capa(g, 'f3', llengues(6, 3.8, 6.2, 5, 0.5, 0.74), c + A(0.5, -0.6, 0), 13.8, FOC[1])
        g.fanal(c + A(0, 2, 6), '#ff7a22', 2.6, 13)
    if i == 3:
        fumades(g, c - A(0, 1.0, 0), i, 12, 21.5, 5.6, 6, y=0.7); fumades(g, c + A(0, 9.0, -5.0), i, 4, 12.0, 5.0, 3, y=0.8, arc=(0.04, 0.46)); g.fanal(c + A(0, 0, 3), '#ff6a1e', 2.6, 17)
        for k, (x, y, h, s) in enumerate(((-6.0, -1.0, 0.78, 2), (6.4, -2.6, 0.62, 7), (1.0, 4.6, 0.50, 11))): p = c + A(x, y, 4.0); capa(g, f'l{k}a', llengues(5, 4.4, 9.6, s, 0.7, 0.7) * h, p, 5.0, FOC[4], 1.0); capa(g, f'l{k}b', llengues(5, 3.4, 7.2, s, 0.7, 0.7) * h, p, 5.4, FOC[2])
    if i == 4: fumades(g, c + A(0, 2.0, 0), i, 11, 23.0, 3.7, 8, y=0.85); fumades(g, c + A(0, 12.0, -4.0), i, 4, 12.5, 3.2, 5, y=0.8, arc=(0.04, 0.46))
    # les espurnes i els tions que en surten
    for j in range((8, 11, 11, 8, 5)[i]):
        a = j * OR_ + 0.4; d = A(np.cos(a), 0, np.sin(a)); d = g.R.T @ A(np.cos(a), np.sin(a) * 0.86, 0.35); o = c + d * R * (0.98, 1.34, 1.52, 1.62, 1.66)[i] * Q.uniform(0.86, 1.12); l = R * Q.uniform(0.05, 0.11) * (1.25, 1.2, 1.0, 0.75, 0.5)[i]
        g.posa(g.nom('xi_'), U(esfera(o, l * 0.42), con(o, o - d * l * 2.6, l * 0.40, 0.05), k=0.2), FOC[1 if j % 3 else 0] if i < 3 else FOC[2], w=0.8, res=0.16, emet=1, ombra=0)
    if i < 4: g.glow(c + A(0, 0, 6), R * (1.35, 1.75, 1.6, 1.3)[i], '#ff8a2a', (0.75, 0.60, 0.36, 0.16)[i])
    return g

def flamarada(i):
    """Una mata de foc baixa i ampla: moltes de costat fan una onada. i: 0…2"""
    g = tros_(40, 33, px=20); c = A(0, 0, 0); Q = np.random.default_rng(60 + i); B = g.R.T
    X = np.linspace(-10.5, 10.5, 5) + Q.uniform(-0.8, 0.8, 5); H = np.array((13.0, 20.0, 24.5, 18.5, 12.0)) * Q.uniform(0.80, 1.16, 5); H = np.roll(H, (0, 1, -1)[i]) if i else H; V = Q.uniform(-2.6, 2.6, 5) + (1.6, -1.8, 0.6)[i]
    def mata(k, dy):
        P = [(-13.6 * k, 1.6 + dy), (-13.0 * k, 4.6 * k + dy)]
        for x, h, v in zip(X, H, V): P += [(x * k - 2.7 * k, 5.2 * k + dy), (x * k - 1.9 * k + v * 0.2, h * k * 0.60 + dy), (x * k + v * k, h * k + dy), (x * k + v * k * 0.9 + 0.2, h * k * 0.94 + dy), (x * k + 1.9 * k + v * 0.35, h * k * 0.54 + dy), (x * k + 2.6 * k, 5.6 * k + dy)]
        return np.array(P + [(13.4 * k, 4.4 * k + dy), (13.6 * k, 1.4 + dy), (7.0 * k, -0.9 + dy), (-6.0 * k, -1.1 + dy)])
    for j, (k, col, dy) in enumerate(((1.0, FOC[4], 0.0), (0.86, FOC[3], 0.5), (0.64, FOC[2], 0.9), (0.40, FOC[1], 1.2))): g.posa(f'f{j}', placa(mata(k, dy), 0.12, c + B @ A(0, 0, 0.6 * j), B, r=0.02, suau=True), col, w=1.35 if j == 0 else 0, emet=1, res=0.13, ombra=0)
    for x, y, r in ((-6.0, 1.02, 0.95), (4.4, 1.12, 0.8), (9.0, 0.92, 0.65)): p = c + B @ A(x + V[1] * 0.5, y * 21.0 + 2.0 * i, 0.4); g.posa(g.nom('xi_'), U(esfera(p, r), con(p, p + B @ A(-V[1] * 0.2, r * 2.8, 0), r * 0.8, 0.05), k=0.2), FOC[2], w=0.8, res=0.12, emet=1, ombra=0)
    g.glow(c + A(0, 9, 5), 17, '#ff7a22', 0.40); return g

VAP = ('#f2f1ec', '#a9b4c6')
def vapor(i):
    """Una bafarada de vapor que puja, tenyida de taronja per sota. i: 0…3"""
    g = tros_(); c = A(0, 7.0, 0)
    if i == 0: fumades(g, c, i, 7, 8.4, 6.2, 3, VAP, y=0.5); g.posa('m', coliflor(c + A(0, 2.0, 0), 8.0, 4), VAP[0], w=1.15, res=0.34, pell=taques(*VAP, 4.0, 0.14, 5, 0.3))
    if i == 1: fumades(g, c, i, 10, 14.5, 7.4, 6, VAP, y=0.55); fumades(g, c + A(0, 7.0, -2.0), i, 6, 7.0, 7.2, 8, VAP, y=0.8)
    if i == 2: fumades(g, c + A(0, 2, 0), i, 12, 20.0, 6.6, 9, VAP, y=0.65); fumades(g, c + A(0, 12.0, -3.0), i, 5, 10.0, 6.4, 2, VAP, y=0.8, arc=(0, 0.5))
    if i == 3: fumades(g, c + A(0, 5, 0), i, 12, 23.0, 4.2, 12, VAP, y=0.8); fumades(g, c + A(0, 17.0, -3.0), i, 5, 12.0, 4.0, 7, VAP, y=0.8, arc=(0, 0.5))
    if i < 3: g.fanal(c - A(0, 5.0, -5.0), '#ff8a3a', (2.0, 1.7, 0.9)[i], 13); g.glow(c, 24 + 4 * i, '#ffd0a0', (0.34, 0.26, 0.14)[i])
    return g

GEL = ('#ffffff', '#dff5ff', '#9adcff', '#4f9fe0', '#2f62b0')
def glac(i):
    """El glaç que rebenta: agulles que surten del mig, plenes, i trencades volant. i: 0…2"""
    g = tros_(); c = A(0, 5.0, 0); Q = np.random.default_rng(5); D = cims(26, 14, -0.10); pell = lambda a, l, s: (lambda V, N: rampa(GEL[::-1], 0.02 + 0.98 * np.linalg.norm(V - a, axis=1) / l + 0.16 * soroll3(V * 0.5, s)))
    for j, d in enumerate(D):
        L = Q.uniform(0.95, 1.30) if j % 3 == 0 else Q.uniform(0.50, 0.86); r = Q.uniform(1.25, 1.75) * (1.15 if j % 3 == 0 else 0.95); l = 23.0 * L * (0.58, 1.0, 0.40)[i]; a = c + d * (0, 1.0, 14.0 + 9.0 * L)[i] * A(1, 0.85, 1)
        if i == 2:
            d = d + A(Q.uniform(-0.6, 0.6), Q.uniform(-0.6, 0.6), Q.uniform(-0.6, 0.6)); d /= np.linalg.norm(d); s_ = U(con(a, a + d * l * 0.70, r, 0.06), con(a, a - d * l * 0.30, r, 0.10), k=0.05)
        else: s_ = U(con(a, a + d * l * 0.34, r * 0.62, r), con(a + d * l * 0.34, a + d * l, r, 0.06), k=0.05)
        g.posa(g.nom('gl_'), cares(s_, 1.3, 0.26, 10 + j, bloc=True), GEL[2], w=1.15, res=0.19, brill=0.9, emet=0.40, pell=pell(a - d * l * (0.3 if i == 2 else 0), l * (0.9 if i == 2 else 1), 3 + j))
    if i < 2: g.fanal(c + A(0, 3, 6), '#bfeaff', 1.4, 15)
    for j in range((6, 12, 16)[i]):
        a = j * OR_ + 1.1; p = c + g.R.T @ A(np.cos(a), np.sin(a) * 0.86, 0.3) * (15.0, 28.0, 32.0)[i] * Q.uniform(0.82, 1.12); r = Q.uniform(0.55, 1.1) * (0.8, 1.0, 0.8)[i]; e = A(np.cos(a), np.sin(a), 0) @ g.R; g.posa(g.nom('es_'), cares(U(con(p, p + e * r * 2.2, r * 0.7, 0.05), con(p, p - e * r * 1.2, r * 0.7, 0.05), k=0.05), 0.8, 0.3, j), GEL[1], w=0.75, res=0.12, emet=0.7, ombra=0)
    g.glow(c + A(0, 2, 6), 27, '#86d6ff', (0.50, 0.42, 0.14)[i]); return g

LLO = ('#b6e24e', '#5f8f24', '#eaffa8')
def llot(i):
    """Una pústula que rebenta: s'infla, esclata en corona, vola i cau. i: 0…3"""
    g = tros_(); c = A(0, 0, 0); Q = np.random.default_rng(8); pell = lambda s: taques(LLO[0], LLO[1], 3.4, 0.05, s, 0.35)
    if i == 0:
        m = U(ovoide((0, 6.4, 0), (11.4, 8.8, 10.4)), *[esfera(A(np.cos(a) * 8.6 * np.cos(e), 6.4 + 7.4 * np.sin(e), np.sin(a) * 8.2 * np.cos(e)), r) for a, e, r in ((0.4, 0.5, 3.2), (1.3, 0.1, 3.8), (2.1, 0.7, 2.6), (2.9, 0.2, 3.4), (1.0, 1.0, 3.0), (4.2, 0.6, 3.6), (5.3, 0.3, 3.0), (1.8, 0.35, 2.2))], k=0.7)
        g.posa('b', comu(m, TERRA), LLO[0], w=1.5, res=0.3, brill=1.0, emet=0.12, pell=pell(4))
    n = (0, 11, 13, 9)[i]
    for j in range(n):
        a = j * 2 * np.pi / n + Q.uniform(-0.2, 0.2); d = A(np.cos(a), 0, np.sin(a) * 0.92); h = (0, 15.0, 9.0, 0)[i] * Q.uniform(0.6, 1.2); R_ = (0, 17.0, 23.0, 25.0)[i] * Q.uniform(0.84, 1.12)
        if i < 3:
            P = corba([c + d * R_ * 0.34, c + d * R_ * 0.60 + A(0, h * 0.72, 0), c + d * R_ * 0.86 + A(0, h, 0), c + d * R_ * 1.05 + A(0, h * 0.84, 0)], pas=5); r = Q.uniform(1.7, 2.5) * (1, 1, 0.74)[i]; m = len(P)
            g.posa(g.nom('ll_'), U(tub(P, np.linspace(r * (1.25 if i == 1 else 0.35), r * 0.45, m), k=0.4), esfera(P[-1], r * 1.02), k=0.7), LLO[0], w=1.3, res=0.2, brill=1.0, emet=0.12, pell=pell(6 + j))
        p = c + d * R_ * (0, 1.36, 1.30, 1.0)[i] + A(0, (0, h * 1.1, h * 0.7, 0.4)[i], 0); r = Q.uniform(0.9, 1.7) * (0, 1, 1, 0.9)[i]; g.posa(g.nom('go_'), ovoide(p, (r, r * (1 if i < 3 else 0.45), r)), LLO[0], w=1.0, res=0.14, brill=1.0, emet=0.15)
    if i:
        T = np.linspace(0, 2 * np.pi, 90)[:-1]; f = 1 + 0.10 * np.sin(5 * T + 1) + 0.07 * np.sin(8 * T + i) + 0.05 * np.sin(13 * T); r = (0, 11.0, 15.0, 17.0)[i]; q = np.c_[np.cos(T) * r * f, np.sin(T) * r * 0.92 * f]
        g.posa('to', placa(q, 0.9, (0, 0.2, 0), PLA, r=0.5), LLO[1], w=1.2, res=0.24, brill=0.9, emet=0.10, pell=lambda V, N: hexa(LLO[1]) + (hexa('#7fb233') - hexa(LLO[1])) * st(0.95, 0.35, np.hypot(V[:, 0], V[:, 2]) / r + 0.2 * soroll3(V * 0.3, 5))[:, None])
        for x, z, k in ((-3.4, 2.0, 2.6), (4.2, -1.4, 2.0), (1.0, 5.6, 1.5))[:(0, 3, 3, 2)[i]]: g.posa(g.nom('bb_'), comu(esfera((x, 0.5, z), k), TERRA), LLO[0], w=0.9, res=0.14, brill=1.0, emet=0.12)
    g.glow(c + A(0, 6, 6), 22, '#a2dc4e', (0.36, 0.40, 0.26, 0.10)[i]); return g

OS_, OS2 = '#efe4cd', '#a8937c'
def os_(i):
    """Un os: sencer, amb l'esquerda que s'hi obre, i partit en dos. i: 0…1"""
    g = tros_(44, 24, px=20, cap=0, gir=0); a = np.radians(24); d = A(np.cos(a), np.sin(a), 0); n = A(-np.sin(a), np.cos(a), 0); L = 13.5; pell = lambda V, N: hexa(OS2) + (hexa(OS_) - hexa(OS2)) * st(-0.35, 0.30, N[:, 1] * 0.6 + 0.4 * soroll3(V * 0.4, 3))[:, None]
    dent = lambda o, k, s: placa([o + q for q in (A(k * 0, -6), A(k * 0, -2.4), A(k * 2.2, -1.2), A(k * -0.8, 0.5), A(k * 1.8, 2.2), A(k * 0, 6), A(k * 22, 6), A(k * 22, -6))], 6.0, (0, 0, 0), base_, r=0.05)
    base_ = np.c_[d, n, A(0, 0, 1)]
    def meitat(sx, o, gir):
        c = A(*o); D = rot((0, 0, 1), gir) @ (d * sx); N_ = rot((0, 0, 1), gir) @ n
        s = U(con(c, c + D * L * 0.80, 2.15, 2.5), esfera(c + D * L + N_ * 2.7, 3.5), esfera(c + D * L - N_ * 2.7, 3.7), k=1.3); return s, c, D, N_
    if i == 0:
        s1, *_ = meitat(1, (0, 0, 0), 0); s2, *_ = meitat(-1, (0, 0, 0), 0); m = rugos(U(s1, s2, k=0.4), 0.10, 1.4, 3); g.posa('o', m, OS_, w=1.6, res=0.15, pell=pell)
        clivella(g, m, [tuple((n * y + d * x)[:2]) for x, y in ((0.3, 2.8), (-0.9, 1.0), (0.9, -0.4), (-0.6, -2.6))], 1.2); g.posa('ll', placa([(-0.5, 3.2), (-1.5, 0.9), (0.2, -0.3), (-1.2, -3.2), (0.5, -0.9), (1.9, -0.1), (0.2, 1.0)], 0.2, (0, 0, 3.2), base_, r=0.02), '#ff5468', w=0, emet=1, res=0.09, ombra=0)
    else:
        for sx, o, gir in ((1, d * 4.6 + A(0.4, 1.9, 0), 13), (-1, -d * 4.6 + A(-0.4, 1.4, 0), -15)):
            s, c, D, N_ = meitat(sx, o, gir); X = np.c_[D, N_, A(0, 0, 1)]; m = treu(rugos(s, 0.10, 1.4, 4), placa([(-9, -5), (0.6, -5), (-0.4, -1.9), (1.6, -0.9), (-0.8, 0.5), (1.3, 1.7), (-0.2, 5), (-9, 5)], 6.0, c, X, r=0.03), k=0.06); g.posa(g.nom('o_'), m, OS_, w=1.6, res=0.15, pell=pell, rev='#7a2f34')
        Q = np.random.default_rng(4)
        for j in range(9): b = j * OR_ + 0.7; q = A(np.cos(b), np.sin(b), 0); p = q * Q.uniform(5.0, 11.0) + A(0, 1.0, 1.0); l = Q.uniform(0.9, 1.9); g.posa(g.nom('es_'), cares(U(con(p, p + q * l * 1.3, l * 0.42, 0.05), con(p, p - q * l * 0.7, l * 0.42, 0.05), k=0.05), 0.7, 0.3, j), OS_, w=0.9, res=0.1, pell=pell)
    g.glow((0, 0, 4), 15, '#ff5468', 0.34); return g

def martell():
    """El martell fantasma del Ressò: el cop que es repeteix sol. Mira cap avall a l'esquerra, i el joc el fa girar."""
    g = tros_(44, 30, px=20, cap=0, gir=0); d = A(np.sin(np.radians(-38)), np.cos(np.radians(-38)), 0); n = A(d[1], -d[0], 0); X = np.c_[n, d, A(0, 0, 1)]; T = ('#e6fffa', '#7ff0dc', '#2fae9f', '#165f63'); o = A(6.5, -6.0, 0)
    pell = lambda V, N: rampa(T, 0.62 - 0.42 * N[:, 1] + 0.012 * (V @ -d) * 3 + 0.26 * soroll3(V * 0.35, 5))
    c = o + d * 21.0; cap = treu(cares(rugos(caixa(c, (8.2, 4.8, 4.8), 0.6, X), 0.12, 1.6, 3), 2.2, 0.16, 3, bloc=True), caixa(c + d * 5.0, (2.6, 0.9, 9), 0.2, X), k=0.3)
    g.posa('ma', con(o - d * 3.0, o + d * 16.8, 1.25, 1.35), T[2], w=1.5, res=0.13, emet=0.7, pell=pell); [g.posa(g.nom('cu_'), aro(o + d * y, 1.3, 1.75, 0.7, base(d), 0.1), T[1], w=0.8, res=0.1, emet=0.75) for y in (-1.6, 0.6, 2.8)]
    g.posa('ca', cap, T[1], w=1.7, res=0.16, emet=0.7, brill=0.8, pell=pell); [g.posa(g.nom('vo_'), caixa(c + n * sx * 7.4, (1.0, 5.4, 5.3), 0.3, X), T[1], w=1.2, res=0.14, emet=0.75, pell=pell) for sx in (-1, 1)]
    g.posa('pu', esfera(o - d * 4.0, 1.9), T[1], w=1.2, res=0.12, emet=0.75); g.glow(c + A(0, 0, 6), 17, '#4fe6cf', 0.50); return g

VERD = ('#fbffd2', '#e4f58a', '#b4dc4a', '#6fa52e', '#35611f')
def flamarada_verda(i):
    """La mateixa mata de foc, amb el verd del gas que hi crema per sota."""
    global FOC
    vell = FOC; FOC = (vell[0], '#f4f59a', '#c4e052', '#7fb633', '#3b6a22', vell[5])
    try: return flamarada(i)
    finally: FOC = vell

NEU = ('#ffffff', '#d9f3ff', '#9fd9f6', '#5aa9d8', '#4fe6cf')
def torb(i):
    """Una ventada de neu que gira arran de terra: mitges llunes que s'obren cap enfora, neu que fan rodolar i flocs. Quatre dibuixos fan un terç de volta, i tornen a encaixar."""
    g = tros_(cap=43); Q = np.random.default_rng(17); gir = -i * (2 * np.pi / 3) / 4
    for j in range(3):
        for n, (r0, r1, a0, L, W, y0, y1, col) in enumerate(((7.0, 24.0, 0.0, 2.35, 9.0, 1.2, 4.6, NEU[2]), (3.4, 14.0, 1.15, 2.2, 5.4, 3.4, 7.0, NEU[1]), (17.5, 28.0, 1.02, 1.25, 2.6, 0.8, 1.6, NEU[4]))):
            s = np.linspace(0, 1, 40); a = gir + j * 2 * np.pi / 3 + a0 - s * L; r = r0 + (r1 - r0) * s ** 0.9; y = y0 + (y1 - y0) * np.sin(np.pi * s * 0.62)
            P = np.c_[np.cos(a) * r, y, -np.sin(a) * r]; w = W * np.sin(np.pi * np.clip(s * 0.97 + 0.015, 0, 1)) ** 0.85 * (0.45 + 0.55 * s) + 0.06; N = np.c_[-np.cos(a) * 0.30, np.ones(40), np.sin(a) * 0.30]
            c0, c1 = hexa(col), hexa(NEU[0]); g.posa(g.nom('ci_'), cinta(P, w, N, 0.55), col, w=1.3, emet=0.6, ombra=0, pell=lambda V, N_, c0=c0, c1=c1, n=n: c0 + (c1 - c0) * np.clip(0.30 + 0.9 * soroll3(V * (0.22, 0.4, 0.22), 3 + n), 0, 1)[:, None])
        # la neu que rodola al cap de cada ràfega
        a = gir + j * 2 * np.pi / 3 - 2.35; p = A(np.cos(a) * 25.2, 3.0, -np.sin(a) * 25.2); g.posa(g.nom('ne_'), coliflor(p, 3.6, 5 + j, 9), VAP[0], w=1.1, res=0.24, emet=0.25, pell=taques(*VAP, 3.0, 0.12, 5, 0.3)); q = A(np.cos(a + 0.30) * 21.6, 2.0, -np.sin(a + 0.30) * 21.6); g.posa(g.nom('ne_'), coliflor(q, 2.5, 8 + j, 8), VAP[0], w=1.0, res=0.22, emet=0.25, pell=taques(*VAP, 3.0, 0.12, 6, 0.3))
    for k in range(18):
        a = k * OR_ + gir * 1.0 + 0.3; r = Q.uniform(9.0, 29.0); p = A(np.cos(a) * r, Q.uniform(2.0, 12.0), -np.sin(a) * r * 0.95); z = Q.uniform(0.6, 1.15); g.posa(g.nom('fl_'), esfera(p, z), NEU[0], w=0.7, res=0.14, emet=0.7, ombra=0)
    g.glow((0, 4, 0), 27, '#9fe6ff', 0.34); return g

def bola(i):
    """La bola de foc que roda: el cap encès cap a la dreta i la cua que s'esfilagarsa. El joc la gira cap on va. i: 0…2"""
    g = tros_(56, 28, px=16, cap=0, gir=0); Q = np.random.default_rng(80 + i); c = A(9.0, 0, 0)
    def forma(k, dx, s):
        R_ = 10.0 * k; q = np.random.default_rng(s); P = [(dx + np.cos(a) * R_, np.sin(a) * R_) for a in np.linspace(-1.45, 1.45, 9)]
        for y, l, v in ((0.86, 0.95, 0.30), (0.34, 1.75, 0.12), (-0.22, 1.35, -0.10), (-0.72, 0.88, -0.30)):
            l = l * q.uniform(0.84, 1.22) * 14.0 * k; P += [(dx - 3.0 * k, (y + 0.20) * R_), (dx - l * 0.62, (y + 0.14 + v * 0.5) * R_), (dx - l, (y + v) * R_), (dx - l * 0.55, (y - 0.12 + v * 0.3) * R_), (dx - 5.0 * k, (y - 0.24) * R_)]
        return np.array(P)
    for j, (k, col, dx) in enumerate(((1.0, FOC[4], 0.0), (0.86, FOC[3], 0.7), (0.66, FOC[2], 1.6), (0.44, FOC[1], 2.6))): g.posa(f'f{j}', placa(forma(k, dx, 90 + i), 0.12, c + A(0, 0, 0.6 * j), r=0.02, suau=True), col, w=1.5 if j == 0 else 0, emet=1, res=0.12, ombra=0)
    g.posa('nu', ovoide(c + A(4.0, 1.4, 3.0), (3.0, 2.6, 0.3)), FOC[0], w=0, emet=1, res=0.12, ombra=0)
    for x, y, r in ((-15.0, 5.4, 1.0), (-19.0, -3.2, 0.8), (-10.0, -8.6, 0.7)): p = c + A(x + 3.0 * i - 3.0, y, 0.2); g.posa(g.nom('xi_'), U(esfera(p, r), con(p, p + A(-r * 3.0, 0, 0), r * 0.8, 0.05), k=0.2), FOC[2], w=0.8, res=0.12, emet=1, ombra=0)
    g.glow(c + A(0, 0, 4), 18, '#ff8a2a', 0.55); return g

def pedra_glac():
    """La pedra de glaç de la Calamarsa: un grapat de vidres soldats, amb la punta de baix més llarga perquè cau de punta."""
    g = tros_(26, 13, px=24, cap=10, gir=-16); pell = lambda V, N: rampa(GEL[::-1], 0.46 + 0.30 * N[:, 1] + 0.10 * N[:, 0] + 0.20 * soroll3(V * 0.3, 4))
    for j, (o, d, l, r) in enumerate((((0, 2.4, 1.6), (0.05, -1, 0.10), 13.0, 5.4), ((-2.6, 0.6, 0.6), (-0.62, 0.80, 0.2), 8.6, 3.2), ((2.4, 0.8, 0.6), (0.55, 0.85, 0.25), 9.4, 3.4), ((0.2, 1.8, -1.2), (0.0, 1, -0.2), 11.0, 3.4), ((-3.2, -1.4, 1.4), (-0.75, -0.62, 0.3), 7.0, 2.5), ((3.4, -1.0, 1.4), (0.85, -0.45, 0.3), 6.6, 2.4))):
        o, d = A(*o), A(*d); d = d / np.linalg.norm(d); g.posa(g.nom('v_'), cares(U(con(o - d * 1.0, o + d * l * 0.45, r * 0.9, r), con(o + d * l * 0.45, o + d * l, r, 0.10), k=0.05), 1.7, 0.30, 6 + j, bloc=True), GEL[2], w=1.35, res=0.17, brill=1.0, emet=0.32, pell=pell)
    g.glow((0, 0, 4), 12, '#86d6ff', 0.40); return g

FA = dict(martell=martell, pedra_glac=pedra_glac, **{f'{k}{i}': (lambda i=i, f=f: f(i)) for k, f, n in (('esclat', esclat, 5), ('flamarada', flamarada, 3), ('verda', flamarada_verda, 3), ('vapor', vapor, 4), ('glac', glac, 3), ('llot', llot, 4), ('os', os_, 2), ('torb', torb, 4), ('bola', bola, 3)) for i in range(n)})
def fes(v): return FA[v]()
NOMS = {'ef_esclat0': 'esclat0', 'ef_esclat1': 'esclat1', 'ef_esclat2': 'esclat2', 'ef_esclat3': 'esclat3', 'ef_esclat4': 'esclat4', 'ef_flamarada0': 'flamarada0', 'ef_flamarada1': 'flamarada1', 'ef_flamarada2': 'flamarada2', 'ef_verda0': 'verda0', 'ef_verda1': 'verda1', 'ef_verda2': 'verda2', 'ef_vapor0': 'vapor0', 'ef_vapor1': 'vapor1', 'ef_vapor2': 'vapor2', 'ef_vapor3': 'vapor3', 'ef_glac0': 'glac0', 'ef_glac1': 'glac1', 'ef_glac2': 'glac2', 'ef_llot0': 'llot0', 'ef_llot1': 'llot1', 'ef_llot2': 'llot2', 'ef_llot3': 'llot3', 'ef_os0': 'os0', 'ef_os1': 'os1', 'ef_torb0': 'torb0', 'ef_torb1': 'torb1', 'ef_torb2': 'torb2', 'ef_torb3': 'torb3', 'ef_bola0': 'bola0', 'ef_bola1': 'bola1', 'ef_bola2': 'bola2', 'ef_martell': 'martell', 'ef_pedra_glac': 'pedra_glac'}
