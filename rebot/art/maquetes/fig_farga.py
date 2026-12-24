# La Farga de l'Eixam: el que hi ha al voltant del foc. Forns que no s'apaguen, encluses amb la feina a mitges, carbó,
# ferralla i eines que ningú ha vingut a recollir. Mateixa mirada i mateixa mida que les peces del camp de nit.
from fig_camp import *
from fig_panta import galleda
from fig_trobades import tros as boci

PLA = rot((1, 0, 0), -90)   # per ajeure una placa a terra
MAO, MAO2, SUT = '#7c665c', '#4f4142', '#2b2529'      # pedra de forn, la seva ombra i el sutge
CARB, CARB2, VIU, VIU2 = '#2c2a31', '#1b1a20', '#ff9a3a', '#7a2314'
ACER, ACER2 = '#666a76', '#3f424d'
CUIR, CUIR2 = '#6f4d38', '#412d23'
CEN, CEN2 = '#4b4548', '#332e32'                      # terra de cendra
MAN, MAN2 = '#9a7450', '#6a4c35'                      # mànecs
FOCS = ('#ff7a1e', '#ffc24a', '#fff3c4')
AIGF = ('#34505a', '#16242c', '#a6d2dc')              # aigua de trempar

def cendra(g, c, r, s, w=0.85):
    """El terra de la farga: cendra trepitjada."""
    g.posa(g.nom('m_'), comu(cares(rugos(ovoide(c, r), 0.3, 2.0, s), 1.5, 0.2, s), TERRA), CEN, w=w, res=0.18, pell=taques(CEN, CEN2, 2.0, 0.12, s, 0.2), ombra=0)

def fumat(a=MAO, b=MAO2, s=4, y0=8.0, y1=30.0, k=0.78):
    """Pedra de forn: dos tons, i el sutge que s'hi enfila."""
    f0 = pedra(a, b, s=s)
    def f(V, N): c = f0(V, N); t = (k * st(y0, y1, V[:, 1] + 3.0 * soroll3(V * 0.22, s + 3)))[:, None]; return c + (hexa(SUT) - c) * t
    return f

def acer(s=3, a=ACER, b=ACER2): return taques(a, b, 2.0, 0.2, s, 0.14)

def roent_(fred, p, d, l0, l1, viu='#ffcf6a', mig='#e8501c'):
    """Ferro que encara és calent: blanc-groc a prop de p i, seguint d, vermell i després fred."""
    p, d = A(*p), A(*d) / np.linalg.norm(d)
    def f(V, N): t = st(l0, l1, (V - p) @ d + 0.5 * soroll3(V * 0.6, 3))[:, None]; h = hexa(viu) + (hexa(mig) - hexa(viu)) * st(0.0, 0.55, t); return h + (hexa(fred) - h) * st(0.5, 1.0, t)
    return f

def calius(g, c, rx, rz, n, s, viu=0.4, k=1.0, llum=0.5, alt=0.5):
    """Un llit de carbons: uns de negres i uns d'encesos."""
    c = A(*c); R = np.random.default_rng(s)
    for i in range(n):
        a = 2.4 * i + R.uniform(0, 0.5); d = np.sqrt((i + 0.5) / n); r = R.uniform(0.9, 1.4) * k; p = c + A(np.sin(a) * rx * d, r * 0.6 + R.uniform(0, alt) * k * (1 - d), np.cos(a) * rz * d); v = R.random() < viu
        g.posa(g.nom('k_'), boci(p, r, s * 31 + i), VIU if v else CARB, w=0.6, res=0.15, brill=0.2 if v else 0.7, emet=0.6 if v else 0, pell=taques('#ffa23a', VIU2, 1.0, 0.2, i) if v else taques('#3a3741', '#211f26', 1.2, 0.2, i))
    if llum: g.glow(c + A(0, 0.8 * k, rz * 0.5), max(rx, rz) * 1.3, '#ff7a2a', llum)

def enclusa_(g, o, T, k=1.0, s=3):
    """Una enclusa: la taula, la cintura, el peu i la banya. Torna on és cada punt i la forma."""
    o = A(*o); w = lambda *v: o + T @ (A(*v) * k)
    P = [(-3.6, 0), (3.6, 0), (3.9, 1.1), (2.3, 2.3), (1.9, 4.3), (4.9, 5.5), (5.4, 7.6), (-4.6, 7.6), (-4.2, 5.6), (-1.9, 4.3), (-2.3, 2.3), (-3.9, 1.1)]
    f = U(placa([(x * k, y * k) for x, y in P], 2.3 * k, o, T, r=0.25 * k), comu(con(w(-4.2, 6.4, 0), w(-9.8, 7.1, 0), 2.1 * k, 0.3 * k), pla(w(0, 7.6, 0), T[:, 1])), k=0.3 * k)
    g.posa(g.nom('e_'), rugos(f, 0.05 * k, 1.2, s), ACER, w=1.05, brill=0.45, res=0.13, pell=acer(s))
    g.raya([w(-4.2, 7.62, 2.25), w(5.2, 7.62, 2.25)], 0.3, marge=0.8); g.raya([w(-3.4, 5.9, 2.34), w(4.6, 5.9, 2.34)], 0.26, marge=0.8)
    return w, f

def martell_(g, p, d, k=1.0, n=(0, 0, 1), cap=(1.5, 1.25, 2.7), l=11.5):
    """Un martell de ferrer: p és el cap; d, cap on va el mànec."""
    p = A(*p); B = base(d, n); d = B[:, 1]
    g.posa(g.nom('h_'), con(p + d * 0.8 * k, p + d * l * k, 0.55 * k, 0.48 * k), MAN, w=0.8, res=0.11, pell=fusta_(MAN, MAN2, 4, d))
    g.posa(g.nom('h_'), rugos(caixa(p, (cap[2] * k, cap[1] * k, cap[0] * k), 0.25 * k, B), 0.04, 1.0, 3), ACER, w=0.9, brill=0.45, res=0.11, pell=acer(5))

def tenalles_(g, p, d, k=1.0, n=(0, 1, 0), obre=0.16):
    """Unes tenalles: dues barres que es creuen en un rebló. p: el rebló; d: cap a les boques."""
    p = A(*p); B = base(d, n); d = B[:, 1]; X = B[:, 0]
    for s_ in (-1, 1):
        C = corba([p - d * 9.0 * k + X * s_ * (1.0 + 9.0 * obre) * k, p - d * 4.0 * k + X * s_ * 0.9 * k, p, p + d * 2.2 * k - X * s_ * 0.75 * k, p + d * 4.0 * k - X * s_ * 0.2 * k], pas=6)
        g.posa(g.nom('t_'), tubm(C, np.linspace(0.3, 0.36, len(C)) * k, 6), ACER, w=0.6, brill=0.4, res=0.1, pell=acer(4))
    reblo(g, g.nom('t_'), p + B[:, 2] * 0.3 * k, B[:, 2], '#8a8692', 0.4 * k)

def lingot_(g, c, T, k=1.0, s=1, calent=False):
    """Un lingot: una barra de cares inclinades. c: el centre de la base."""
    c = A(*c); P = [(-1.5 * k, 0), (1.5 * k, 0), (1.05 * k, 1.5 * k), (-1.05 * k, 1.5 * k)]; f = rugos(placa(P, 3.4 * k, c, T, r=0.12 * k), 0.04, 1.0, s)
    if calent: g.posa(g.nom('l_'), f, '#ff8a2a', w=0.8, res=0.12, emet=0.75, pell=taques('#ffb347', '#d9501f', 1.4, 0.2, s, 0.2))
    else: g.posa(g.nom('l_'), f, ACER, w=0.85, brill=0.4, res=0.12, pell=taques('#70747f', '#454853', 1.6, 0.2, s, 0.14))

def manxa_(g, o, d, k=1.0, obre=17, s=3, n=(0, 1, 0)):
    """Una manxa: dues posts en forma de pera, el cuir plegat entremig i el broc de ferro. o: la punta del broc; d: cap enrere."""
    o = A(*o); B = base(d, n); pera = np.array([(-0.7, 2.0), (0.7, 2.0), (1.5, 4.6), (4.8, 9.6), (5.8, 14.2), (5.0, 18.2), (2.6, 20.6), (0, 21.2), (-2.6, 20.6), (-5.0, 18.2), (-5.8, 14.2), (-4.8, 9.6), (-1.5, 4.6)]) * k
    G = lambda a: rot(B[:, 0], a) @ B; B2 = G(obre); cuir = comu(comu(placa(pera * 0.95, 12 * k, o, B, r=0.1), pla(o, -B[:, 2])), pla(o, B2[:, 2]))
    g.posa(g.nom('x_'), cuir, CUIR, w=0.75, res=0.16, pell=taques(CUIR, CUIR2, 1.6, 0.15, s, 0.16))
    for i, a in enumerate((0, obre)): g.posa(g.nom('x_'), rugos(placa(pera, 0.42 * k, o, G(a), r=0.12), 0.06, 1.2, s + i), SEC, w=1.0, res=0.14, pell=fusta_(SEC, SEC2, s + i, B[:, 1]))
    for f in (0.3, 0.62): Q = G(obre * f); g.raya([o + Q @ A(x * 0.97, y, 0) for x, y in pera[3:]], 0.3, marge=1.2)
    g.posa(g.nom('x_'), con(o + B[:, 1] * 2.6 * k, o - B[:, 1] * 2.2 * k, 0.95 * k, 0.5 * k), ACER, w=0.8, brill=0.4, res=0.11, pell=acer(s))
    for y in (6.0, 13.0, 18.6): [reblo(g, g.nom('x_'), o + B2 @ A(x * k, y * k, 0.5 * k), B2[:, 2], '#8a8692', 0.34 * k) for x in ((-1, 1) if y < 7 else (-3.4, 3.4))]
    return B2

def forn():
    """El forn gran. No s'ha apagat mai: la manxa és inflada i el ganxo, dins del foc, com si algú hagués de tornar de seguida."""
    g = cosa(104, 86, gir=-12); R = np.random.default_rng(5); cendra(g, (0, 0, 8.0), (31.0, 1.3, 16.0), 4)
    ext = [(0, 0), (17.2, 0), (17.8, 6.0), (16.6, 14.0), (13.8, 21.0), (9.8, 26.2), (6.4, 28.8), (0, 29.6)]; cos_ = torn(ext)
    boca = [(-6.6, 0), (6.6, 0), (6.6, 7.2), (5.4, 10.6), (3.1, 12.9), (0, 13.7), (-3.1, 12.9), (-5.4, 10.6), (-6.6, 7.2)]; F = rot((0, 1, 0), 5); w0 = A(0, 2.2, 0)
    buit = comu(torn([(0, 1.4), (14.2, 1.4), (14.6, 8), (12.8, 15), (9.2, 20.6), (0, 22.2)]), pla((0, 0, -2.0), (0, 0, -1))); forat = placa(boca, 9, w0 + F @ A(0, 0, 14), F, r=0.3)
    s = treu(cos_, buit, forat); g.posa('cos', cares(rugos(s, 0.16, 2.0, 7), 2.6, 0.13, 8, bloc=True), MAO, w=1.25, res=0.21, rev='#b8431a', pell=fumat(MAO, MAO2, 4, 10, 31))
    g.posa('dins', comu(torn([(0, 1.5), (14.0, 1.5), (14.4, 8), (12.6, 15), (9.0, 20.4), (0, 22.0)]), pla((0, 0, 3.0), (0, 0, 1))), '#e0601f', w=0, emet=1, res=0.24, ombra=0, pell=lambda V, N: (lambda t: np.array([1.0, 0.66, 0.22]) * (1 - t) + np.array([0.55, 0.12, 0.07]) * t)(np.clip((V[:, 1] - 3.0) / 11.0, 0, 1)[:, None]))
    # el marc de ferro de la boca, amb reblons
    m2 = np.array([(x * 1.17, y * 1.08 - 0.4) for x, y in boca]); marc = treu(placa(m2, 4.0, w0 + F @ A(0, 0, 15), F), placa(boca, 9, w0 + F @ A(0, 0, 14), F)); g.posa('marc', comu(marc, cos_.infla(0.8)), ACER2, w=0.95, brill=0.3, res=0.16, pell=acer(6, '#55525c', '#33313a'))
    # les filades de pedra
    rad = lambda y: np.interp(y, [e[1] for e in ext], [e[0] for e in ext]) + 0.12; pt = lambda a, y: A(rad(y) * np.sin(a), y, rad(y) * np.cos(a)); fora = lambda a, y: not (abs(np.sin(a - np.radians(5)) * rad(y)) < 8.6 and y < 16.6 and np.cos(a) > 0)
    for j, y in enumerate((5.4, 10.4, 15.4, 20.2, 24.6)):
        for a0, a1 in ((-1.75, -0.05), (0.05, 1.9)):
            L = [pt(a, y + 0.25 * np.sin(a * 5 + j)) for a in np.linspace(a0, a1, 30) if fora(a, y)]
            if len(L) > 2: g.raya(L, 0.42, marge=1.5)
        for i in range(9):
            a = -1.7 + 0.42 * i + 0.21 * (j % 2); y0 = y - (5.0 if j else 5.4);
            if fora(a, y - 2.5): g.raya([pt(a, y0 + 0.4), pt(a + 0.02, y - 0.3)], 0.36, marge=1.5)
    # el foc: carbons, flames i el ganxo que algú hi va deixar
    calius(g, (0, 3.2, 10.0), 5.6, 4.6, 16, 3, viu=0.6, k=1.1, llum=0)
    g.fanal((0.6, 7.0, 21.0), '#ff7a2a', 1.15, 15); g.glow(A(0.6, 8.0, 17.0), 13.0, '#ff7a2a', 0.5)
    p0, p1 = A(2.6, 4.6, 13.0), A(10.6, 7.6, 27.6); g.posa('gx', con(p0, p1, 0.36, 0.36), ACER, w=0.6, brill=0.4, res=0.1, emet=0.45, pell=roent_(ACER, p0, p1 - p0, 2.0, 9.0)); g.posa('gxa', anella(p1 + A(0.5, 0.9, 0.6), 1.1, 0.3, (0.6, 0.2, 0.75)), ACER, w=0.55, brill=0.4, res=0.1)
    # la xemeneia, torta, i el seu barret
    X = rot((0, 0, 1), 7) @ rot((1, 0, 0), -5); x0 = A(-3.4, 26.6, -3.0); g.posa('xem', rugos(torn([(0, 0), (4.3, 0), (4.0, 13.4), (0, 13.4)], x0, X), 0.12, 1.6, 4), MAO, w=1.1, res=0.17, pell=fumat(MAO, MAO2, 6, 24, 34, 0.9))
    for y in (4.4, 9.0): g.raya([x0 + X @ A(4.2 * np.sin(a), y + 0.2 * np.sin(a * 3), 4.2 * np.cos(a)) for a in np.linspace(-1.7, 1.9, 18)], 0.36, marge=1.3)
    xt = x0 + X @ A(0, 13.4, 0); g.posa('xf', torn([(0, 0.0), (3.3, 0.0), (3.3, 0.5), (0, 0.5)], xt, X), '#16100f', w=0, pla=1, res=0.14, ombra=0); g.posa('xb', U(torn([(0, 5.2), (5.6, 2.9), (5.5, 2.5), (0, 4.2)], xt, X), *[con(xt + X @ A(3.4 * np.sin(a), 0.2, 3.4 * np.cos(a)), xt + X @ A(3.9 * np.sin(a), 3.4, 3.9 * np.cos(a)), 0.3, 0.3) for a in (0.5, 2.3, 4.2, 5.6)]), ACER2, w=0.9, brill=0.3, res=0.14, pell=acer(8, '#55525c', '#33313a'))
    g.glow(xt + A(0, 1.6, 1.5), 5.0, '#ff7a2a', 0.35)
    # la manxa, al seu cavallet, amb el broc dins la paret
    o = A(-16.6, 6.6, 3.0); B2 = manxa_(g, o, (-0.93, 0.06, 0.36), 1.05, 18, 3)
    for z in (-1, 1): q = o + A(-13.0, 0, 5.0) + A(0.36, 0, 0.93) * z * 4.6; tros(g, (q[0], 0, q[2]), (q[0] + 0.3, 6.4, q[2]), 0.95, 5 + z, w=0.9)
    q = A(o[0] - 13.0, 6.1, o[2] + 5.0); tros(g, q - A(0.36, 0, 0.93) * 6.4, q + A(0.36, 0, 0.93) * 6.4, 0.8, 9, w=0.85)
    e = o + B2 @ A(0, 21.6, 0.6); tros(g, e, e + A(-4.4, 3.2, 1.8), 0.5, 11, 0.42, w=0.7, c=MAN, c2=MAN2)
    # carbó a punt, a la dreta
    calius(g, (20.6, 0, 10.6), 5.4, 3.6, 13, 9, viu=0.0, k=1.25, llum=0, alt=2.4)
    return g

def enclusa():
    """L'enclusa. L'espasa encara és roent: qui la picava va deixar el martell a mig cop."""
    g = cosa(52, 40); R = np.random.default_rng(3); cendra(g, (0.5, 0, 3.0), (17.0, 1.0, 9.6), 6)
    soca = comu(cares(rugos(torn([(0, 0), (7.8, 0), (6.9, 1.4), (6.5, 8.4), (0, 8.7)]), 0.22, 1.6, 4), 1.6, 0.10, 5), TERRA); g.posa('so', soca, SEC, w=1.1, res=0.15, pell=fusta_(SEC, SEC2, 3))
    for i in range(9): a = -1.5 + i * 0.4; g.raya([A(6.8 * np.sin(a) * (1 - 0.01 * t), 0.8 + 7.2 * t, 6.8 * np.cos(a) + 0.1) + A(0.2 * np.sin(t * 7 + i), 0, 0) for t in np.linspace(0.05, 1, 7)], 0.3, marge=1.2)
    T = rot((0, 1, 0), 12); w, f = enclusa_(g, (0.4, 8.5, 0), T, 1.22)
    # la fulla, roent pel mig, travessada sobre la taula
    b0 = w(-3.2, 7.75, 1.0); d = T @ A(0.97, 0.0, 0.26); Bf = base(d, (0, 1, 0)); g.posa('fu', placa([(-1.05, 0), (1.05, 0), (0.95, 12.5), (0, 15.0), (-0.95, 12.5)], 0.2, b0, Bf, r=0.05, bisell=0.2), '#c9c4bc', w=0.75, res=0.1, emet=0.7, brill=0.3, pell=roent_('#8d8a88', b0 + d * 5.0, d, 3.0, 9.6))
    g.posa('fe', con(b0, b0 - d * 4.4, 0.42, 0.3), ACER, w=0.6, brill=0.3, res=0.09)
    g.fanal(b0 + d * 5.0 + A(0, 2.4, 1.6), '#ff7a2a', 0.9, 8.5); g.glow(b0 + d * 5.0 + A(0, 0.6, 0.8), 5.2, '#ff8a3a', 0.5)
    # el martell, deixat damunt; les tenalles i tres claus, a terra
    martell_(g, w(3.4, 8.85, -0.2), T @ A(0.2, -0.05, 0.97), 1.0, (0, 1, 0))
    tenalles_(g, (-11.6, 0.6, 7.6), (0.9, 0, -0.42), 0.95)
    for i, (x, z, a) in enumerate(((8.6, 9.4, 0.4), (11.2, 7.4, 2.0), (9.8, 6.0, 3.6))): g.posa(g.nom('c_'), con((x, 0.4, z), (x + 2.2 * np.cos(a), 0.4, z + 2.2 * np.sin(a)), 0.3, 0.1), ACER, w=0.45, brill=0.4, res=0.08)
    return g

def abeurador():
    """L'abeurador de trempar. A dins hi ha una fulla que algú va posar a refredar; l'aigua ja fa anys que no bull."""
    g = cosa(60, 42); R = np.random.default_rng(7); cendra(g, (0, 0, 3.0), (20.0, 1.0, 10.0), 8)
    T = rot((0, 1, 0), -8); o = A(0, 0, 0); w = lambda *v: o + T @ A(*v)
    pica = treu(caixa(w(0, 4.0, 0), (13.0, 4.0, 5.6), 0.7, T), caixa(w(0, 5.6, 0), (11.2, 3.6, 4.0), 0.6, T)); g.posa('pi', cares(rugos(pica, 0.12, 1.5, 5), 2.2, 0.13, 6, bloc=True), PED, w=1.15, res=0.17, rev='#2a2c33', pell=fumat(PED, PED2, 5, 2.0, 12.0, 0.45))
    g.posa('ai', caixa(w(0, 6.2, 0), (11.4, 0.5, 4.2), 0.2, T), AIGF[0], w=0, res=0.2, emet=0.25, pla=0.85, ombra=0, pell=lambda V, N: hexa(AIGF[1]) + (hexa(AIGF[0]) - hexa(AIGF[1])) * np.clip(0.5 + 0.6 * soroll3(V * (0.25, 1, 0.5), 4), 0, 1)[:, None])
    for a0, a1, z, wd in ((-9.0, -3.0, -2.4, 0.4), (2.0, 8.6, 2.2, 0.34), (-2.0, 1.6, -0.4, 0.26)): g.posa(g.nom('w_'), tubm(np.array([w(x, 6.74, z + 0.3 * np.sin(x * 0.9)) for x in np.linspace(a0, a1, 14)]), wd * np.sin(np.linspace(0.1, 3.04, 14)), 5), AIGF[2], w=0, emet=0.8, pla=1, res=0.1, ombra=0)
    # la fulla, dreta dins l'aigua, i la seva ombra
    p = w(4.6, 6.4, -0.6); Bf = base(A(0.16, 1, -0.1), T @ A(0.25, 0, 1)); g.posa('fu', placa([(-1.1, 0), (1.1, 0), (1.15, 10.0), (0.42, 10.9), (0.42, 14.4), (-0.42, 14.4), (-0.42, 10.9), (-1.15, 10.0)], 0.2, p, Bf, r=0.05, bisell=0.2), '#8d8a88', w=0.8, brill=0.45, res=0.1, pell=taques('#96938f', '#5d5b5c', 1.6, 0.2, 3, 0.14))
    g.raya([p + Bf @ A(0, y, 0.24) for y in (0.6, 9.6)], 0.26, marge=0.6)
    # el drap, a la vora, i la galleda
    prof = corba([(0, 7.0, 3.0), (0, 8.4, 4.4), (0, 8.5, 5.9), (0, 6.6, 6.5), (0, 3.4, 6.55)], pas=5)
    G = np.array([[w(x + 0.2 * np.sin(j * 0.9 + i), q[1] - 0.7 * (i % 2) * (j > len(prof) - 3) - 0.1 * (i == 2), q[2] + 0.14 * np.sin(i * 1.7 + j * 0.8)) for j, q in enumerate(prof)] for i, x in enumerate(np.linspace(-9.8, -5.4, 6))])
    g.posa('dr', graella(G), '#8a7a66', w=0.75, rev='#5c5044', pell=taques('#8f7f6a', '#5f5346', 1.4, 0.15, 5, 0.2))
    galleda(g, (-19.0, 0, 5.6), rot((0, 1, 0), 30), 1.05)
    pedres(g, ((17.6, 7.4, 1.6), (20.4, 5.4, 1.1)))
    return g

def eines():
    """El penjador de les eines. El davantal encara és al seu lloc, amb les cremades; només hi falta un martell."""
    g = cosa(56, 52); R = np.random.default_rng(9); cendra(g, (0, 0, 2.0), (18.0, 1.0, 7.6), 5)
    for sx in (-1, 1): tros(g, (13.4 * sx, 0, 0), (13.0 * sx, 30.0 + sx, 0), 1.35, 4 + sx, 1.15, w=1.0); tros(g, (13.2 * sx, 0.5, 0), (13.2 * sx + 0.3, 0.9, 6.6), 0.9, 8 + sx, w=0.85)
    tros(g, (-15.6, 26.4, 0.3), (15.8, 27.4, 0.3), 1.1, 9, w=0.95); tros(g, (-13.0, 12.0, 0.2), (13.2, 12.4, 0.2), 0.8, 12, w=0.85)
    ganxo = lambda x, y=26.0: g.posa(g.nom('g_'), tubm(corba([(x, y + 1.6, 1.4), (x, y - 0.6, 1.6), (x + 0.5, y - 1.5, 1.8), (x + 1.1, y - 0.9, 1.9)], pas=5), 0.26, 6), ACER, w=0.5, brill=0.4, res=0.09)
    # les tenalles, el martell i el lloc buit
    ganxo(-9.4); tenalles_(g, (-8.9, 15.4, 1.9), (0, -1, 0.05), 1.0, (0, 0, 1), 0.1)
    ganxo(-3.6); martell_(g, (-3.2, 22.6, 2.0), (0.05, -1, 0.04), 0.95, (0, 0, 1), l=10.5)
    ganxo(1.6)
    # el davantal de cuir, amb el pit, les tires i tres cremades
    P = [(-3.9, 0), (3.9, 0), (4.6, -7.4), (5.4, -15.4), (4.4, -17.0), (2.2, -16.2), (0.2, -17.4), (-2.4, -16.4), (-4.6, -17.2), (-5.4, -15.0), (-4.6, -7.4)]; od = A(8.0, 25.4, 1.3); Td = rot((0, 0, 1), -3) @ rot((1, 0, 0), 4)
    g.posa('dv', rugos(placa(P, 0.3, od, Td, r=0.12), 0.18, 2.4, 6), CUIR, w=0.95, res=0.15, pell=taques(CUIR, CUIR2, 2.2, 0.12, 4, 0.2)); q = lambda x, y: od + Td @ A(x, y, 0.36)
    for x in (-3.2, 3.2): g.posa(g.nom('d_'), tubm(corba([q(x, 0), q(x * 0.6, 1.6), (8.0 + x * 0.2, 27.6, 1.2)], pas=5), 0.3, 6), CUIR2, w=0.55, res=0.09)
    for x, y, r_ in ((-1.6, -6.0, 1.0), (2.2, -10.6, 0.75), (-2.6, -13.0, 0.6)): g.posa(g.nom('d_'), ovoide(q(x, y) - Td @ A(0, 0, 0.2), (r_, r_ * 1.2, 0.2), Td), '#1d1513', w=0.4, pla=1, res=0.07, ombra=0)
    g.raya([q(-4.4, -7.6), q(4.4, -7.6)], 0.3, marge=1.0)
    # a terra: una cadena i la galleda dels claus
    cadena(g, 'cd', corba([(-13.4, 11.6, 1.2), (-13.0, 5.0, 2.2), (-11.6, 0.6, 4.0), (-7.6, 0.4, 5.6), (-4.6, 0.4, 4.6)], pas=10), ACER, 0.95, w=0.5, res=0.09)
    w = galleda(g, (3.6, 0, 6.0), rot((0, 1, 0), -20), 0.8)
    for i in range(7): a = R.uniform(0, 6.28); g.posa(g.nom('c_'), con(w(1.6 * np.cos(a), 5.4, 1.6 * np.sin(a)), w(2.2 * np.cos(a), 7.6 + R.uniform(0, 1.2), 2.2 * np.sin(a)), 0.22, 0.1), ACER, w=0.4, brill=0.4, res=0.08)
    return g

SAC, SAC2 = '#8c7a5c', '#5e5140'
def sac_(g, c, k=1.0, s=1, T=None, obert=False, plec=((-2.2, 8.4, -2.9, 4.2), (1.9, 8.6, 2.8, 5.0), (0.2, 8.2, 0.6, 3.4))):
    """Un sac d'arpillera, lligat pel coll o obert i ple de carbó. c: el centre de la base."""
    c = A(*c); T = np.eye(3) if T is None else T; w = lambda *v: c + T @ (A(*v) * k); cos0 = ovoide(w(0, 4.7, 0), (4.5 * k, 5.3 * k, 3.7 * k), T)
    pell = lambda V, N: (lambda q, t: q + (hexa(SUT) - q) * t)(taques(SAC, SAC2, 1.4, 0.1, s, 0.2)(V, N), (0.75 * st(4.5 * k, -0.5, V[:, 1] - c[1] + 1.2 * soroll3(V * 0.5, s)))[:, None])
    if obert:
        f = treu(comu(cos0, pla(w(0, 8.0, 0), T[:, 1])), ovoide(w(0, 5.6, 0), (3.9 * k, 4.6 * k, 3.1 * k), T)); g.posa(g.nom('s_'), comu(rugos(f, 0.16 * k, 1.5, s), TERRA), SAC, w=1.0, res=0.14, rev='#3a3028', pell=pell)
        g.posa(g.nom('s_'), anella(w(0, 8.0, 0), 3.25 * k, 0.6 * k, T[:, 1], (1, 0.82)), '#9a8868', w=0.8, res=0.12, pell=taques('#9a8868', SAC2, 1.2, 0.2, s + 1, 0.2)); calius(g, w(0, 7.5, 0), 2.6 * k, 2.1 * k, 9, s + 4, viu=0, k=0.95 * k, llum=0, alt=1.6)
    else:
        f = U(cos0, con(w(0, 9.0, 0), w(0.7, 11.7, 0.2), 1.25 * k, 2.0 * k), k=0.9 * k); g.posa(g.nom('s_'), comu(rugos(f, 0.16 * k, 1.5, s), TERRA), SAC, w=1.0, res=0.14, pell=pell)
        g.posa(g.nom('s_'), anella(w(0.25, 9.85, 0.05), 1.42 * k, 0.3 * k, T @ A(0.25, 1, 0)), '#c9b78a', w=0.5, res=0.09)
    for x0, y0, x1, y1 in plec: clivella(g, cos0, [(c[0] + (T @ A(x0 + (x1 - x0) * t + 0.3 * np.sin(t * 5), y0 + (y1 - y0) * t, 0))[0] * k, c[1] + (T @ A(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0))[1] * k) for t in np.linspace(0, 1, 5)], 0.3)
    return w

def pala_(g, p, d, k=1.0, n=(0, 0, 1)):
    """Una pala de carbó: p és on es clava; d, cap on va el mànec."""
    p = A(*p); B = base(d, n); d = B[:, 1]
    g.posa(g.nom('q_'), placa([(-2.3 * k, 0), (2.3 * k, 0), (2.5 * k, 4.6 * k), (0.9 * k, 6.0 * k), (-0.9 * k, 6.0 * k), (-2.5 * k, 4.6 * k)], 0.2 * k, p - d * 2.0 * k, B, r=0.1), ACER, w=0.8, brill=0.4, res=0.1, pell=acer(7))
    g.posa(g.nom('q_'), con(p + d * 3.6 * k, p + d * 17.0 * k, 0.55 * k, 0.5 * k), MAN, w=0.8, res=0.11, pell=fusta_(MAN, MAN2, 6, d)); g.posa(g.nom('q_'), con(p + d * 17.0 * k - B[:, 0] * 1.7 * k, p + d * 17.0 * k + B[:, 0] * 1.7 * k, 0.5 * k, 0.5 * k), MAN, w=0.75, res=0.1)

def sacs():
    """Els sacs de carbó. El darrer va caure i ningú no el va tornar a posar dret: la pala encara és on la van clavar."""
    g = cosa(54, 40); cendra(g, (2.0, 0, 3.0), (20.0, 1.0, 9.6), 9)
    sac_(g, (-8.6, 0, -1.0), 1.2, 3, rot((0, 1, 0), 14) @ rot((0, 0, 1), 4))
    sac_(g, (2.2, 0, 1.4), 1.1, 5, rot((0, 1, 0), -10), obert=True)
    T = base((1, 0.03, 0.36), (0, 1, 0)); sac_(g, (8.4, 3.7, 4.6), 1.05, 8, T, obert=True, plec=())
    calius(g, (19.4, 0, 9.2), 4.4, 3.0, 13, 6, viu=0, k=1.05, llum=0, alt=0.9)
    pala_(g, (-1.6, 0.6, 7.0), (-0.42, 1, -0.16), 0.95)
    return g

def tall_(g, a, b, r, s, c='#b79462', esc=('#5e4a3c', '#3b2f29')):
    """Un tronc serrat: l'escorça i, al cap que es veu (b), la fusta clara amb els anells."""
    a, b = A(*a), A(*b); L = np.linalg.norm(b - a); d = (b - a) / L; B = base(d, (0, 1, 0) if abs(d[1]) < 0.9 else (0, 0, 1)); R = np.random.default_rng(s); X = base(d, (0.2, 0.1, 1))
    f = comu(comu(con(a - d * r, b + d * r, r, r), pla(b, d)), pla(a, -d)); g.posa(g.nom('f_'), cares(rugos(f, 0.1 * r, 1.0, s), 1.2, 0.12, s, bloc=True), esc[0], w=0.9, res=0.13, pell=fusta_(esc[0], esc[1], s, d))
    for i in range(3): u = R.uniform(-0.8, 0.8); k = R.uniform(0.06, 0.5); g.raya([a + d * L * (k + t * 0.38) + X @ A(np.sin(u + 0.12 * np.sin(t * 6)), 0, np.cos(u)) * r * 0.97 for t in np.linspace(0, 1, 8)], 0.26, marge=0.9)
    g.posa(g.nom('a_'), torn([(0, -0.2), (r * 0.86, -0.2), (r * 0.86, 0.14), (0, 0.14)], b, B), c, w=0.5, res=0.1, pell=taques(c, '#8f6f48', 0.8, 0.25, s, 0.2), ombra=0)
    for f_ in (0.6, 0.3): g.raya([b + d * 0.2 + (B[:, 0] * np.cos(t) + B[:, 2] * np.sin(t)) * r * f_ * (1 + 0.08 * np.sin(3 * t + s)) for t in np.linspace(0, 6.28, 14)], 0.2, marge=0.4)
    t = R.uniform(0, 6.28); g.raya([b + d * 0.2 + (B[:, 0] * np.cos(t) + B[:, 2] * np.sin(t)) * r * f_ for f_ in (0.1, 0.5, 0.8)], 0.24, marge=0.4)

def llenya():
    """La llenya per fer carbó, apilada entre dues estaques. La destral encara és clavada al piló."""
    g = cosa(60, 44); R = np.random.default_rng(4); cendra(g, (1.0, 0, 3.0), (22.0, 1.0, 10.0), 12); T = rot((0, 1, 0), 10); q = lambda x, y, z: T @ A(x, y, z) + A(-6.0, 0, 0)
    for sx in (-1, 1): tros(g, q(10.6 * sx, 0, 0.5), q(10.9 * sx, 12.6 + sx, 0.5), 0.85, 5 + sx, w=0.9)
    n = 0
    for j, m in enumerate((4, 3, 2)):
        for i in range(m): n += 1; r_ = R.uniform(2.05, 2.5); x = (i - (m - 1) / 2) * 4.8 + R.uniform(-0.25, 0.25); y = 2.3 + j * 4.0; l = R.uniform(6.0, 7.4); tall_(g, q(x, y, -l + R.uniform(-0.8, 0.8)), q(x, y, l), r_, 10 + n)
    # el piló, la destral i dos tascons acabats de partir
    g.posa('pi', comu(cares(rugos(torn([(0, 0), (5.0, 0), (4.5, 1.0), (4.3, 5.4), (0, 5.6)], (15.6, 0, 5.0)), 0.2, 1.5, 3), 1.6, 0.1, 4), TERRA), '#5e4a3c', w=1.0, res=0.14, pell=fusta_('#6a5443', '#3b2f29', 3))
    g.posa('pt', torn([(0, 5.5), (4.1, 5.5), (4.0, 5.75), (0, 5.8)], (15.6, 0, 5.0)), '#b79462', w=0.5, res=0.12, pell=taques('#b79462', '#8f6f48', 1.0, 0.25, 3, 0.2), ombra=0)
    for f in (0.66, 0.36): g.raya([A(15.6 + 4.2 * f * np.cos(t), 5.86, 5.0 + 4.2 * f * np.sin(t) * (1 + 0.1 * np.sin(2 * t))) for t in np.linspace(0, 6.28, 18)], 0.2, marge=0.4)
    p = A(15.2, 5.6, 5.0); d = A(0.52, 1, 0.1); B = base(d, (0, 0, 1)); g.posa('dc', placa([(-2.5, -0.4), (0.9, -1.0), (1.3, 1.0), (-2.5, 1.9), (-3.2, 0.7)], 0.5, p + B @ A(0, 2.4, 0), B, r=0.1, bisell=0.25), ACER, w=0.85, brill=0.45, res=0.1, pell=acer(4))
    g.posa('dm', con(p + B @ A(0.6, 2.6, 0), p + B @ A(0.9, 13.6, 0), 0.52, 0.6), MAN, w=0.8, res=0.11, pell=fusta_(MAN, MAN2, 5, d))
    for i, (x, z, a) in enumerate(((23.0, 9.0, 34), (8.0, 10.4, -52))):
        Q = rot((0, 1, 0), a); f = comu(comu(con(A(x, 1.9, z) - Q @ A(0, 0, 5.6), A(x, 1.9, z) + Q @ A(0, 0, 5.6), 2.2, 2.2), pla((x, 1.9, z), (0, 1, 0))), comu(pla(A(x, 0, z) + Q @ A(0, 0, 3.4), Q @ A(0, 0, 1)), pla(A(x, 0, z) - Q @ A(0, 0, 3.4), Q @ A(0, 0, -1))))
        g.posa(g.nom('t_'), comu(f, TERRA), '#b79462', w=0.8, res=0.12, pell=lambda V, N: np.where((N[:, 1] > 0.7)[:, None], hexa('#b79462'), hexa('#5e4a3c')) * (0.9 + 0.2 * soroll3(V * 0.8, 3))[:, None])
        g.raya([A(x, 1.95, z) + Q @ A(0.5 * np.sin(t * 7), 0, -3.0 + 6.0 * t) for t in np.linspace(0, 1, 7)], 0.2, marge=0.5)
    return g

def carbonera():
    """La carbonera: una pila de llenya tapada amb terra que crema a poc a poc, dies i dies. L'escala és on la van deixar l'últim cop que hi van pujar."""
    g = cosa(84, 62, gir=-12); R = np.random.default_rng(7); cendra(g, (0, 0, 6.0), (30.0, 1.2, 14.0), 3)
    ext = [(0, 0), (17.6, 0), (17.2, 3.0), (15.6, 7.4), (12.4, 11.4), (8.0, 14.4), (3.6, 16.0), (0, 16.4)]; rad = lambda y, d=0.0: np.interp(y, [e[1] for e in ext], [e[0] for e in ext]) + d; pt = lambda a, y, d=0.0: A(rad(y, d) * np.sin(a), y, rad(y, d) * np.cos(a))
    esq = [[(-0.7, 14.9), (-0.82, 13.0), (-0.66, 11.2), (-0.86, 9.4)], [(0.3, 15.0), (0.42, 12.8), (0.26, 10.6), (0.5, 8.8), (0.4, 7.2)], [(1.2, 13.8), (1.36, 12.0), (1.26, 10.2)], [(-0.16, 5.0), (-0.3, 3.4), (-0.18, 2.0)]]
    forats = [(a, 6.4 + 0.5 * np.sin(a * 7)) for a in (-1.3, -0.82, -0.36, 0.1, 0.56, 1.02, 1.5)] + [(a, 11.0) for a in (-1.1, -0.26, 0.74)]
    solc = U(*[con(pt(a0, y0), pt(a1, y1), 0.36, 0.3) for L in esq for (a0, y0), (a1, y1) in zip(L, L[1:])]); boca = con((0, 14.2, 0), (0, 18, 0), 2.0, 2.9)
    pila = treu(rugos(torn(ext), 0.3, 2.6, 5), solc, U(*[esfera(pt(a, y), 0.9) for a, y in forats]), boca)
    def terra(V, N):
        c = taques('#5a5148', '#3b3531', 1.8, 0.1, 4, 0.2)(V, N); c = c + (hexa('#7c7672') - c) * (0.8 * st(0.6, 0.92, N[:, 1] + 0.4 * soroll3(V * 0.3, 8)))[:, None]; an = np.arctan2(V[:, 0], V[:, 2])
        for a, y in forats: c = c + (hexa('#1d1a1c') - c) * (0.85 * st(0.17, 0.04, np.abs(an - a)) * st(y + 5.0, y + 0.6, V[:, 1]) * (V[:, 1] > y - 0.4))[:, None]
        return c
    g.posa('pila', comu(pila, TERRA), '#5a5148', w=1.2, res=0.2, rev='#b8431a', pell=terra)
    g.posa('viu', torn([(0, 0), (16.9, 0), (16.5, 3.0), (14.9, 7.4), (11.7, 11.2), (7.4, 14.0), (0, 15.2)]), '#ffa23a', w=0, emet=1, res=0.25, ombra=0, pell=lambda V, N: np.array([1.0, 0.6, 0.18]) * (0.7 + 0.3 * np.clip(soroll3(V * 0.5, 3) + 0.5, 0, 1))[:, None])
    for a, y in forats[::2]: g.glow(pt(a, y, 0.8), 3.2, '#ff7a2a', 0.36)
    g.glow(A(0, 16.0, 1.0), 6.0, '#ff7a2a', 0.5); g.fanal((1.0, 18.0, 9.0), '#ff7a2a', 0.8, 11)
    # la llenya que encara no hi ha entrat, a l'esquerra
    for i, (x, z, h, inc) in enumerate(((-20.6, 1.0, 13.4, 3.6), (-23.4, 4.4, 11.6, 4.8), (-19.0, 6.4, 9.8, 2.6), (-26.0, 0.6, 12.4, 6.2))): tall_(g, (x, 0, z), (x + inc, h, z - 1.5), 1.75, 20 + i)
    # l'escala, repenjada, i la galleda per si s'encén
    L0, L1 = (A(11.6, 0, 13.4), A(7.4, 15.4, 5.2)), (A(17.4, 0, 11.0), A(12.2, 14.2, 2.6))
    for i, (a, b) in enumerate((L0, L1)): tros(g, a, b + (b - a) * 0.16, 0.6, 30 + i, w=0.85, c=MAN, c2=MAN2)
    for i, t in enumerate((0.16, 0.37, 0.58, 0.79, 1.0)): tros(g, L0[0] + (L0[1] - L0[0]) * t, L1[0] + (L1[1] - L1[0]) * t, 0.42, 40 + i, w=0.7, c=MAN, c2=MAN2)
    galleda(g, (24.6, 0, 9.0), rot((0, 1, 0), 20), 0.95)
    return g

def lingots():
    """Els lingots, apilats i comptats. N'hi ha un que encara és calent, i les tenalles amb què el van treure."""
    g = cosa(52, 36); cendra(g, (0, 0, 2.6), (19.0, 1.0, 9.0), 14); carreu(g, (-3.0, 1.3, 0), (10.4, 1.3, 6.4), 7, rot((0, 1, 0), 6), k=1, molsa=2)
    T1, T2 = rot((0, 1, 0), 84), rot((0, 1, 0), -4)
    for i, z in enumerate((-3.5, 0.0, 3.5)): lingot_(g, (-5.4 + 0.3 * i, 2.6, z), T1, 1.1, 3 + i)
    for i, x in enumerate((-7.4, -3.8)): lingot_(g, (x + 0.2, 4.25, 0.3 * i), T2, 1.1, 7 + i)
    lingot_(g, (-5.4, 5.9, 0.6), rot((0, 1, 0), 70), 1.1, 11)
    # el calent, apartat, i les tenalles
    lingot_(g, (4.0, 2.6, 2.0), rot((0, 1, 0), 52), 1.1, 5, calent=True); g.fanal((4.0, 5.6, 4.6), '#ff7a2a', 0.85, 8.5); g.glow(A(4.0, 3.6, 3.2), 5.0, '#ff8a3a', 0.5)
    tenalles_(g, (10.4, 0.5, 7.6), (-0.86, 0.12, -0.5), 0.95, obre=0.2)
    # el motlle: dues canals, i en una hi ha quedat el metall
    Tm = rot((0, 1, 0), -18); om = A(13.4, 0, -1.0); wm = lambda *v: om + Tm @ A(*v); mot = treu(caixa(wm(0, 1.3, 0), (4.6, 1.3, 4.4), 0.35, Tm), *[caixa(wm(x, 2.4, 0), (1.35, 0.9, 3.3), 0.2, Tm) for x in (-2.0, 2.0)])
    g.posa('mo', cares(rugos(mot, 0.08, 1.3, 4), 1.8, 0.12, 5, bloc=True), PED2, w=1.0, res=0.13, rev='#25232b', pell=fumat('#5f5a66', '#3d3a46', 5, 0.5, 3.0, 0.5))
    g.posa('mv', caixa(wm(-2.0, 1.9, 0), (1.3, 0.4, 3.25), 0.15, Tm), '#ff9a3a', w=0, emet=1, res=0.12, ombra=0, pell=taques('#ffc24a', '#e8501c', 1.2, 0.2, 3, 0.25)); g.glow(wm(-2.0, 2.6, 1.0), 4.0, '#ff7a2a', 0.42)
    return g

def biga(g, a, b, amp, gruix, s, n=(0, 0, 1), c=SEC, c2=SEC2, w=1.0):
    """Una biga escairada, de a a b. Torna on és cada punt de la cara que mira a n."""
    a, b = A(*a), A(*b); L = np.linalg.norm(b - a); B = base(b - a, n); R = np.random.default_rng(s)
    g.posa(g.nom('b_'), cares(rugos(caixa((a + b) / 2, (amp, L / 2, gruix), 0.22, B), 0.07, 1.3, s), 1.8, 0.1, s + 1, bloc=True), c, w=w, res=0.15, pell=fusta_(c, c2, s, b - a))
    for i in range(3): x = R.uniform(-0.7, 0.7) * amp; y0 = R.uniform(0.05, 0.5) * L; l = R.uniform(0.2, 0.42) * L; g.raya([a + B @ A(x + 0.14 * np.sin(t * 5 + i), y0 + l * t, gruix + 0.05) for t in np.linspace(0, 1, 8)], 0.24, marge=0.9)
    return lambda x, y, z=0.0: a + B @ A(x, y, gruix + z)

def fulla_(g, p, d, L, amp, s=1, n=(0, 0, 1), trenc=False, col='#8d8a88'):
    """Una fulla sense mànec, de punta cap a d."""
    p = A(*p); B = base(d, n); P = [(-amp, 0), (amp, 0), (amp * 0.92, L - 2.4 * amp), (0, L), (-amp * 0.92, L - 2.4 * amp)] if not trenc else [(-amp, 0), (amp, 0), (amp * 0.95, L), (amp * 0.3, L - 0.9), (-0.2 * amp, L + 0.3), (-amp * 0.95, L - 1.3)]
    g.posa(g.nom('f_'), placa(P, 0.2, p, B, r=0.05, bisell=0.22), col, w=0.75, brill=0.45, res=0.1, pell=taques('#96938f', '#5d5b5c', 1.6, 0.2, s, 0.14)); g.raya([p + B @ A(0, y, 0.26) for y in (0.5, L - 2.6 * amp - (1.0 if trenc else 0))], 0.22, marge=0.6)

def espases():
    """Les fulles a mig fer, de punta enlaire dins d'una bota. Cap no ha arribat a tenir mànec; l'única acabada és la del ferrer."""
    g = cosa(48, 44); cendra(g, (0.6, 0, 2.4), (15.0, 0.9, 8.0), 13); per = [(0, 0), (5.6, 0), (6.6, 4.0), (6.9, 7.5), (6.6, 11.0), (5.8, 14.5), (0, 14.5)]; o = A(-2.0, 0, 0); rr = lambda y: np.interp(y, [e[1] for e in per], [e[0] for e in per])
    g.posa('bo', rugos(treu(torn(per, o), torn([(0, 11.0), (5.0, 11.0), (5.1, 16), (0, 16)], o)), 0.05, 0.9, 2), '#6f5846', w=1.1, res=0.13, rev='#2a1f1a', pell=fusta_('#77604c', '#4a382e', 4))
    for a in np.arange(14) * np.pi / 7: g.raya([o + A(rr(y) * 1.012 * np.sin(a), y, rr(y) * 1.012 * np.cos(a)) for y in np.linspace(0.4, 14.2, 12)], 0.3, marge=0.5)
    for i, y in enumerate((3.2, 11.6)): g.posa('c%d' % i, aro(o + A(0, y, 0), rr(y) - 0.4, rr(y) + 0.4, 0.8), FER, w=0.8, brill=0.45, res=0.12, pell=ferro_(3 + i)); [reblo(g, g.nom('r_'), o + A((rr(y) + 0.42) * np.sin(a), y, (rr(y) + 0.42) * np.cos(a)), (np.sin(a), 0, np.cos(a)), FER, 0.34) for a in (-0.9, 0.3, 1.2)]
    for i, (x, z, dx, dz, L, amp, tr) in enumerate(((-4.6, -1.0, -0.2, -0.05, 17.0, 1.0, 0), (-2.0, -2.2, 0.02, -0.1, 21.0, 1.15, 0), (0.6, -1.0, 0.18, -0.04, 15.0, 0.95, 1), (-3.2, 1.2, -0.1, 0.1, 14.0, 0.9, 0), (-0.6, 1.4, 0.12, 0.12, 18.0, 1.05, 0))): fulla_(g, (x, 10.6, z), (dx, 1, dz), L, amp, 3 + i, (0.2 * (i % 2) - 0.1, 0, 1), tr)
    # la del ferrer, repenjada, i dues barres per estirar
    q = espasa(g, 'es', (9.6, 0.2, 4.4), (-0.42, 1, -0.2), (0.2, 0, 1), vist=12.6, amp=1.0, k=1.05)
    for i, (x, z, a, l) in enumerate(((8.6, 8.4, 14, 6.6), (11.0, 9.6, -8, 5.0))): g.posa(g.nom('b_'), caixa((x, 0.42, z), (l, 0.34, 0.7), 0.12, rot((0, 1, 0), a)), ACER, w=0.7, brill=0.4, res=0.1, pell=acer(i + 2))
    return g

def escut_(g, c, n, r=7.0, s=1, col='#6f3a36', amunt=(0, 1, 0), tall=None):
    """Un escut rodó de posts, amb la vora i el bony de ferro. n: cap on mira."""
    c = A(*c); B = base(n, amunt); f = torn([(0, -0.3), (r, -0.3), (r, 0.3), (r * 0.5, 0.95), (0, 1.15)], c, B); w = lambda x, z, y=0.0: c + B @ A(x, y, z)
    if tall is not None: f = treu(f, placa([(-0.2, r * 1.2), (0.5, r * 1.2), (tall, -r * 0.2), (tall - 0.25, -r * 0.25)], 3, c, B @ PLA, r=0.03))
    g.posa(g.nom('u_'), rugos(f, 0.06, 1.2, s), col, w=1.0, res=0.14, rev='#3a2c26', pell=taques(col, '#3d2426', 2.0, 0.15, s, 0.2))
    v = aro(c + B[:, 1] * 0.1, r - 0.8, r + 0.22, 0.55, B); g.posa(g.nom('u_'), v if tall is None else treu(v, placa([(-0.2, r * 1.2), (0.5, r * 1.2), (tall, -r * 0.2), (tall - 0.25, -r * 0.25)], 3, c, B @ PLA, r=0.03)), ACER, w=0.8, brill=0.4, res=0.13, pell=ferro_(s))
    g.posa(g.nom('u_'), ovoide(c + B[:, 1] * 1.0, (1.9, 1.3, 1.9), B), ACER, w=0.8, brill=0.5, res=0.11, pell=acer(s))
    for i in range(8): a = 0.4 + i * np.pi / 4; reblo(g, g.nom('u_'), w((r - 0.3) * np.cos(a), (r - 0.3) * np.sin(a), 0.68), B[:, 1], '#8a8692', 0.34)
    for x in (-r * 0.42, r * 0.42): h = np.sqrt(r * r - x * x) * 0.9; g.raya([w(x, -h, 0.62 + 0.3 * (1 - abs(t))), w(x, h, 0.62)][:2] if False else [w(x, z, 0.5 + 0.5 * (1 - (x * x + z * z) / (r * r))) for z in np.linspace(-h, h, 7)], 0.24, marge=0.8)
    return w

def elm_(g, c, T, k=1.0, s=1, gran=True):
    """Un elm: el gran, tancat, amb la creu de llautó i l'escletxa dels ulls; o el petit, amb el nasal."""
    c = A(*c); w = lambda *v: c + T @ (A(*v) * k)
    if gran:
        f = treu(torn([(0, 0), (3.3 * k, 0), (3.45 * k, 5.4 * k), (2.9 * k, 6.7 * k), (0, 7.1 * k)], c, T), torn([(0, -1), (2.9 * k, -1), (3.0 * k, 5.2 * k), (0, 6.2 * k)], c, T), caixa(w(0, 4.5, 3.2), (2.5 * k, 0.3 * k, 1.2 * k), 0.1, T))
        g.posa(g.nom('e_'), rugos(f, 0.05, 1.2, s), ACER, w=1.0, brill=0.45, res=0.12, rev='#17151a', pell=ferro_(s, 0.3)); g.posa(g.nom('e_'), comu(U(caixa(w(0, 3.6, 3.3), (0.36 * k, 3.0 * k, 0.3 * k), 0.1, T), caixa(w(0, 4.5, 3.3), (2.6 * k, 0.75 * k, 0.26 * k), 0.1, T)), treu(torn([(0, 0), (3.62 * k, 0), (3.77 * k, 5.4 * k), (3.2 * k, 6.9 * k), (0, 7.3 * k)], c, T), caixa(w(0, 4.5, 3.2), (2.3 * k, 0.3 * k, 1.4 * k), 0.08, T))), '#a8894f', w=0.7, brill=0.4, res=0.1)
        for i in range(5): g.posa(g.nom('e_'), ovoide(w(1.3 + 0.55 * (i % 2), 1.0 + 0.55 * i, 3.1 - 0.06 * i), (0.2 * k, 0.2 * k, 0.12 * k), T), '#17151a', w=0, pla=1, res=0.06, ombra=0)
    else:
        f = treu(comu(ovoide(w(0, 0, 0), (3.2 * k, 4.2 * k, 3.5 * k), T), pla(w(0, 0, 0), -T[:, 1])), ovoide(w(0, -0.3, 0), (2.85 * k, 3.8 * k, 3.15 * k), T)); g.posa(g.nom('e_'), rugos(f, 0.05, 1.2, s), ACER, w=1.0, brill=0.45, res=0.12, rev='#17151a', pell=ferro_(s, 0.3))
        g.posa(g.nom('e_'), aro(w(0, 0.3, 0), 3.0 * k, 3.5 * k, 0.4 * k, T), '#a8894f', w=0.7, brill=0.4, res=0.1); g.posa(g.nom('e_'), caixa(w(0, -1.4, 3.3), (0.5 * k, 1.9 * k, 0.22 * k), 0.12, T), ACER, w=0.7, brill=0.4, res=0.1, pell=ferro_(s + 1))
    return w

def ferralla():
    """La ferralla: el que el Forjador torna a fondre. Escuts, elms i espases dels qui van arribar abans; en un escut encara hi ha la fletxa."""
    g = cosa(92, 74, gir=-12); R = np.random.default_rng(11); cendra(g, (0, 0, 5.0), (32.0, 1.2, 14.0), 7)
    g.posa('munt', comu(cares(rugos(ovoide((-1.0, 0, 0), (20.4, 15.0, 10.0)), 0.3, 2.0, 4), 3.0, 0.75, 4, bloc=True), TERRA), '#4a3f40', w=1.1, res=0.22, pell=taques('#54474a', '#2f292c', 2.0, 0.05, 5, 0.25, extra=lambda V, N: 0.4 * (soroll3(V * 0.9, 9) > 0.25)))
    # la xatarra menuda: plaques, barres i anelles que surten del munt
    for i in range(46):
        a = R.uniform(-1.7, 1.7); e = R.uniform(0.1, 1.3) ** 0.8; p = A(-1.0 + 21.6 * np.sin(a) * np.cos(e), 15.8 * np.sin(e), 10.9 * np.cos(a) * np.cos(e)); T = euler(R.uniform(-70, 70), R.uniform(0, 180), R.uniform(-70, 70)); k = R.integers(0, 4); col = (ACER, FER, '#55525c', '#6a5148')[i % 4]; sk = taques(col, ROV, 1.6, R.uniform(0.05, 0.4), i, 0.16)
        if k == 0: g.posa(g.nom('x_'), placa([(-2.4, -1.6), (2.0, -2.0), (2.8, 1.2), (0.4, 2.4), (-2.0, 1.6)], 0.22, p, T, r=0.1).escala(R.uniform(0.7, 1.3), p), col, w=0.7, brill=0.3, res=0.13, pell=sk)
        elif k == 1: g.posa(g.nom('x_'), con(p - T[:, 1] * R.uniform(2, 5), p + T[:, 1] * R.uniform(2, 5), 0.4, 0.34), col, w=0.6, brill=0.3, res=0.11, pell=sk)
        elif k == 2: g.posa(g.nom('x_'), anella(p, R.uniform(1.4, 2.6), 0.34, T[:, 2]), col, w=0.55, brill=0.3)
        else: g.posa(g.nom('x_'), cares(caixa(p, (R.uniform(1, 2.2), R.uniform(0.8, 1.6), R.uniform(0.3, 0.8)), 0.15, T), 1.2, 0.2, i), col, w=0.7, brill=0.3, res=0.13, pell=sk)
    # la roda del carro que els va portar
    roda_(g, A(18.6, 8.2, -2.0), rot((0, 1, 0), -26) @ rot((0, 0, 1), 12), 8.8, 8, falten=((0.5, 1.5),))
    # espases i una llança, clavades al capdamunt
    espasa(g, 'e1', (-3.6, 14.6, 1.0), (-0.36, 1, 0.1), (0.2, 0, 1), vist=6.6, amp=1.0, k=1.05); espasa(g, 'e2', (4.6, 13.4, 2.0), (0.5, 1, 0.16), (-0.1, 0, 1), vist=4.8, amp=0.9, k=0.95, col='#7d7a78')
    fulla_(g, (-9.6, 11.6, 3.0), (-0.75, 1, 0.2), 9.0, 1.0, 4, (0.1, 0, 1), True); tros(g, (9.6, 11.0, -1.0), (15.0, 27.0, -3.0), 0.5, 6, 0.42, w=0.75, c=MAN, c2=MAN2); punxa(g, (15.0, 27.0, -3.0), (0.32, 1, -0.12), 0.95, 3)
    # l'escut rodó, repenjat al davant, amb la fletxa; i el partit, a terra
    w = escut_(g, (-13.6, 7.0, 9.4), (-0.3, 0.42, 1), 7.2, 3, '#6f3a36', (0, 1, -0.3))
    a0 = w(1.6, 2.2, 0.8); d = A(0.3, 0.75, 1.0); d /= np.linalg.norm(d); g.posa('fl', con(a0, a0 + d * 6.4, 0.26, 0.24), MAN, w=0.55, res=0.08); [g.posa(g.nom('fl'), placa([(0, 0), (1.1, 0.6), (1.1, 2.6), (0, 2.0)], 0.06, a0 + d * 4.2, base(d, v), r=0.03), '#b9b1a4', w=0.45, res=0.07) for v in ((1, 0, 0), (-0.5, 0.86, 0), (-0.5, -0.86, 0))]
    escut_(g, (9.0, 1.0, 13.4), (0.1, 1, 0.24), 6.2, 5, '#4b5a52', (0, 0, -1), tall=1.6)
    # una cuirassa foradada, al mig
    cq = A(-2.6, 11.4, 8.2); Tq = rot((0, 1, 0), -12) @ rot((1, 0, 0), -30); wq = lambda *v: cq + Tq @ A(*v); pit = comu(closca(ovoide(cq, (4.9, 6.4, 3.4), Tq), 0.4), pla(wq(0, 0, -0.4), -Tq[:, 2]))
    pit = treu(pit, caixa(wq(0, -7.4, 0), (8, 2.6, 8), 0.1, Tq), con(wq(0, 6.6, -1), wq(0, 6.6, 6), 2.2, 2.2), con(wq(-5.4, 3.4, -1), wq(-5.4, 3.4, 6), 2.5, 2.5), con(wq(5.4, 3.4, -1), wq(5.4, 3.4, 6), 2.5, 2.5), ovoide(wq(1.2, -0.6, 3.2), (0.7, 1.1, 1.2), Tq))
    g.posa('cq', pit, ACER, w=1.0, brill=0.45, res=0.12, rev='#17151a', pell=ferro_(8, 0.26)); zq = lambda x, y: 3.42 * np.sqrt(max(0.0, 1 - (x / 4.9) ** 2 - (y / 6.4) ** 2)) + 0.06
    g.raya([wq(0, y, zq(0, y)) for y in np.linspace(-4.4, 4.0, 8)], 0.26, marge=0.8); g.raya([wq(x, -3.4 + 0.2 * abs(x), zq(x, -3.4)) for x in np.linspace(-3.6, 3.6, 7)], 0.24, marge=0.8)
    # dos elms: el gran, de cantó, i el petit, de cap per avall
    elm_(g, (2.6, 4.4, 10.2), rot((0, 1, 0), 24) @ rot((0, 0, 1), -64), 1.15, 4)
    elm_(g, (-22.6, 3.4, 8.0), rot((0, 1, 0), -30) @ rot((1, 0, 0), 150), 1.05, 6, gran=False)
    # una cadena que penja
    cadena(g, 'cd', corba([(-6.0, 14.6, 4.4), (-5.6, 11.0, 8.0), (-3.6, 7.6, 10.2), (-4.4, 3.6, 12.0), (-2.6, 0.6, 14.0), (1.4, 0.4, 15.6)], pas=10), ACER, 1.0, w=0.5, res=0.09)
    return g

def gresol():
    """El gresol, penjat del trespeus damunt de les brases. Algú va abocar una espasa al motlle i no l'ha vingut a treure: el metall encara fa llum."""
    g = cosa(76, 62, gir=-12); R = np.random.default_rng(5); cendra(g, (2.0, 0, 5.0), (28.0, 1.1, 13.0), 11); c = A(-9.0, 0, 0)
    # el clot del foc: un rotlle de pedres i les brases
    for i in range(10): a = 2 * np.pi * i / 10 + 0.2; g.posa(g.nom('r_'), roc(c + A(7.4 * np.sin(a), 1.2, 7.4 * np.cos(a)), (2.3, 2.0, 2.0), 3 + i, 0.5), MAO, w=0.9, res=0.13, pell=fumat(MAO, MAO2, 3 + i, 0.6, 3.4, 0.6))
    calius(g, c + A(0, 0.4, 0), 5.2, 5.0, 18, 8, viu=0.6, k=1.15, llum=0.5)
    g.fanal(c + A(0, 4.0, 9.0), '#ff7a2a', 1.0, 13)
    # el trespeus i la cadena
    cim = c + A(0, 30.0, 0); peus = [c + A(11.6 * np.sin(a), 0, 11.6 * np.cos(a)) for a in (0.5, 2.6, 4.7)]
    for i, q in enumerate(peus): barra(g, q, cim + (cim - q) * 0.06, 0.55, 3 + i, w=0.8)
    g.posa('an', anella(cim - A(0, 1.2, 0), 1.5, 0.34, (0, 1, 0)), ACER, w=0.55, brill=0.4); cadena(g, 'cd', [cim - A(0, 1.6, 0), c + A(0, 19.6, 0)], ACER, 1.0, w=0.5, res=0.09)
    # el gresol: gruixut, negre de foc, amb el bec i el metall a dins
    o = c + A(0, 7.4, 0); per = [(0, 0), (3.4, 0), (4.6, 1.6), (5.4, 6.4), (5.9, 7.6), (5.3, 8.0), (0, 8.0)]; pot = treu(torn(per, o), torn([(0, 1.0), (2.9, 1.0), (4.3, 2.4), (4.9, 9.0), (0, 9.0)], o)); bec = treu(con(o + A(4.6, 7.2, 2.4), o + A(6.6, 8.0, 3.6), 1.5, 1.0), con(o + A(4.2, 7.9, 2.2), o + A(7.2, 8.9, 3.9), 1.1, 0.8))
    g.posa('pot', rugos(U(pot, bec, k=0.3), 0.08, 1.4, 4), '#4d4850', w=1.1, res=0.14, rev='#241f24', pell=fumat('#5d5760', '#39343c', 4, o[1] + 6.0, o[1] - 1.0, 0.75))
    g.posa('met', torn([(0, 6.2), (4.75, 6.2), (4.75, 6.8), (0, 6.8)], o), '#ffb347', w=0, emet=1, res=0.14, ombra=0, pell=taques('#ffd27a', '#f0641e', 1.6, 0.15, 3, 0.3)); g.glow(o + A(0, 8.4, 1.0), 6.4, '#ff8a3a', 0.55)
    for a_, l in ((0.5, 3.4), (-0.9, 2.2)): q, n = toca(torn(per, o), o + A(5.6 * np.sin(a_), 7.0, 0), (0, 0, -1)); g.posa(g.nom('g_'), U(con(q + n * 0.1, q + n * 0.1 - A(0, l, 0), 0.34, 0.26), esfera(q + n * 0.15 - A(0, l + 0.2, 0), 0.5), k=0.3), '#ff9a3a', w=0.45, emet=1, res=0.08, ombra=0)
    ansa = corba([o + A(-5.5, 7.4, 0), o + A(-4.6, 10.8, 0), o + A(0, 12.4, 0), o + A(4.6, 10.8, 0), o + A(5.5, 7.4, 0)], pas=8); g.posa('ansa', tubm(ansa, 0.34, 7), ACER, w=0.6, brill=0.4, res=0.1)
    # el motlle de sorra, amb l'espasa
    Tm = rot((0, 1, 0), 16); om = A(13.4, 0, 8.6); wm = lambda *v: om + Tm @ A(*v); P = np.array([(8.0, 0), (6.2, 0.8), (-3.4, 0.95), (-3.4, 2.4), (-4.4, 2.4), (-4.4, 0.5), (-6.6, 0.5), (-6.9, 0.95), (-7.7, 0.95), (-8.0, 0), (-7.7, -0.95), (-6.9, -0.95), (-6.6, -0.5), (-4.4, -0.5), (-4.4, -2.4), (-3.4, -2.4), (-3.4, -0.95), (6.2, -0.8)])
    g.posa('mc', cares(rugos(treu(caixa(wm(0, 1.4, 0), (10.6, 1.4, 4.6), 0.3, Tm), caixa(wm(0, 2.2, 0), (9.9, 1.4, 3.9), 0.2, Tm)), 0.07, 1.3, 3), 1.8, 0.1, 4, bloc=True), SEC, w=1.0, res=0.14, pell=fusta_(SEC, SEC2, 3, Tm[:, 0]))
    g.posa('ms', rugos(treu(caixa(wm(0, 1.3, 0), (9.95, 1.0, 3.95), 0.15, Tm), placa(P, 0.7, wm(0, 2.3, 0), Tm @ PLA, r=0.05)), 0.05, 0.8, 6), '#5f564f', w=0.8, res=0.11, rev='#2a2523', pell=taques('#665c54', '#463f3b', 1.0, 0.1, 6, 0.25))
    g.posa('mv', placa(P * 0.97, 0.16, wm(0, 1.86, 0), Tm @ PLA, r=0.04), '#ffb347', w=0, emet=1, res=0.1, ombra=0, pell=lambda V, N: (lambda t: np.array([1.0, 0.8, 0.36]) * (1 - t) + np.array([0.86, 0.26, 0.1]) * t)(st(-5.0, 8.0, (V - om) @ Tm[:, 0] + soroll3(V * 0.6, 2))[:, None])); g.glow(wm(-1.0, 2.6, 1.0), 7.0, '#ff7a2a', 0.42)
    # el cullerot, repenjat a les pedres
    g.posa('cu', con(c + A(9.4, 3.0, 3.0), A(4.0, 0.5, 15.6), 0.36, 0.36), ACER, w=0.6, brill=0.4, res=0.1, pell=acer(6)); g.posa('cu2', treu(ovoide(c + A(9.0, 3.6, 2.2), (1.9, 1.5, 1.9)), ovoide(c + A(9.0, 4.3, 2.2), (1.6, 1.4, 1.6))), ACER, w=0.7, brill=0.4, res=0.1, rev='#241f24', pell=acer(7))
    return g

def martinet():
    """El martinet: el mall que pica sol, quan gira la roda. Es va quedar aixecat, amb la barra a sota encara roent."""
    g = cosa(102, 80, gir=-14); cendra(g, (1.0, 0, 5.0), (37.0, 1.2, 15.0), 6); ox = -6.0; q = lambda x, y, z=0.0: A(x + ox, y, z)
    # la bancada: dues soles a terra, dos peus drets amb l'eix del mall, i el travesser
    for z in (-6.2, 6.2): biga(g, q(-3.0, 1.0, z), q(31.0, 1.0, z), 1.3, 1.0, 20 + int(z), n=(0, 1, 0)); biga(g, q(6.0, 1.6, z), q(6.0, 25.0, z), 1.6, 1.5, 30 + int(z)); tros(g, q(13.6, 1.8, z), q(7.2, 13.6, z), 0.85, 40 + int(z), w=0.85); biga(g, q(26.0, 1.6, z), q(26.0, 20.0, z), 1.4, 1.3, 50 + int(z))
    biga(g, q(6.0, 24.6, -8.4), q(6.0, 24.6, 8.4), 1.5, 1.4, 11, n=(1, 0, 0)); barra(g, q(6.0, 15.0, -7.4), q(6.0, 15.0, 7.4), 0.85, 3, w=0.8)
    # el mall: la biga, les anelles i el cap de ferro
    d = A(-35.0, 10.84, 0); d /= np.linalg.norm(d); per = A(d[1], -d[0], 0) * -1; a0, a1 = q(20.5, 10.5), q(-15.0, 21.5); biga(g, a0, a1, 1.35, 1.2, 13, c='#77604c', c2='#4a382e')
    for t in (0.36, 0.44, 0.9): g.posa(g.nom('a_'), aro(a0 + (a1 - a0) * t, 1.55, 1.95, 0.6, base(d, (0, 0, 1))), ACER, w=0.7, brill=0.4, res=0.11, pell=ferro_(int(t * 10)))
    hc = a1 + per * 3.4; B = base(per, (0, 0, 1)); g.posa('cap', rugos(U(caixa(hc, (2.7, 4.6, 2.5), 0.4, B), caixa(hc + per * 4.9, (3.1, 0.9, 2.9), 0.35, B), k=0.3), 0.06, 1.3, 4), ACER, w=1.15, brill=0.5, res=0.14, pell=acer(9)); g.raya([hc + B @ A(x, -2.6, 2.56) for x in (-2.5, 2.5)], 0.3, marge=0.6)
    # l'enclusa de sota: un bloc d'acer sobre un tronc, i la barra roent
    e = q(-17.4, 0, 0); g.posa('so', comu(cares(rugos(torn([(0, 0), (7.4, 0), (6.6, 1.4), (6.3, 6.6), (0, 6.9)], e), 0.22, 1.6, 4), 1.6, 0.10, 5), TERRA), SEC, w=1.1, res=0.15, pell=fusta_(SEC, SEC2, 3))
    for i in range(8): a = -1.4 + i * 0.4; g.raya([e + A(6.5 * np.sin(a), 0.8 + 5.6 * t, 6.5 * np.cos(a) + 0.1) + A(0.2 * np.sin(t * 7 + i), 0, 0) for t in np.linspace(0.05, 1, 6)], 0.3, marge=1.2)
    g.posa('bl', rugos(caixa(e + A(0, 8.6, 0), (4.6, 1.9, 3.8), 0.35), 0.05, 1.2, 6), ACER, w=1.05, brill=0.45, res=0.13, pell=acer(4))
    b0 = e + A(-7.6, 10.95, 2.2); db = A(0.97, 0, -0.22); g.posa('ba', con(b0, b0 + db * 13.0, 0.62, 0.62), '#c9c4bc', w=0.7, res=0.1, emet=0.75, pell=roent_('#77737a', b0 + db * 7.6, -db, 2.6, 8.0)); g.fanal(b0 + db * 8.0 + A(0, 2.0, 3.0), '#ff7a2a', 0.9, 9); g.glow(b0 + db * 8.4 + A(0, 0.6, 0.8), 5.4, '#ff8a3a', 0.5)
    # l'arbre de lleves i la roda que el fa girar
    o = q(26.0, 17.0, 0); g.posa('ar', rugos(con(o - A(0, 0, 7.6), o + A(0, 0, 9.4), 1.5, 1.5), 0.06, 1.2, 3), '#6f5846', w=1.0, res=0.13, pell=fusta_('#6f5846', SEC2, 5, (0, 0, 1)))
    for i in range(4): a = 0.5 + i * np.pi / 2 + np.pi * 0.86; g.posa(g.nom('ll'), caixa(o + A(np.cos(a) * 3.0, np.sin(a) * 3.0, 0), (2.4, 0.95, 1.5), 0.2, rot((0, 0, 1), np.degrees(a))), '#77604c', w=0.85, res=0.12, pell=fusta_('#77604c', SEC2, i, (np.cos(a), np.sin(a), 0)))
    roda_(g, o + A(0, 0, 9.6), np.eye(3), 10.4, 8)
    for i in range(8): a = 2 * np.pi * (i + 0.8) / 8; p = o + A(10.2 * np.cos(a), 10.2 * np.sin(a), 9.6); g.posa(g.nom('pl'), comu(caixa(p, (2.3, 0.45, 2.0), 0.12, rot((0, 0, 1), np.degrees(a) + 90 + 24)), TERRA), '#77604c', w=0.8, res=0.12, pell=fusta_('#77604c', SEC2, i, (0, 0, 1)))
    # el que hi havia a mà: unes tenalles a terra i la galleda
    tenalles_(g, q(-6.6, 0.6, 12.4), (0.9, 0, 0.3), 1.0); galleda(g, q(-27.4, 0, 8.6), rot((0, 1, 0), 24), 0.95)
    return g

def mola():
    """La mola d'esmolar, amb la maneta i el canalet de l'aigua. L'última espasa s'hi va quedar repenjada, a mig esmolar."""
    g = cosa(56, 48); cendra(g, (0.6, 0, 3.0), (18.0, 1.0, 9.0), 15); Z = rot((1, 0, 0), 90)
    for z in (-3.6, 3.6):
        for sx in (-1, 1): tros(g, (6.8 * sx, 0, z), (0.7 * sx, 12.0, z), 0.85, 20 + sx + int(z), w=0.9)
    for sx in (-1, 1): tros(g, (5.4 * sx, 2.6, -4.2), (5.4 * sx, 2.6, 4.2), 0.6, 30 + sx, w=0.75)
    o = A(0, 10.6, 0); g.posa('pe', rugos(torn([(0, -1.35), (6.9, -1.35), (7.3, -0.9), (7.3, 0.9), (6.9, 1.35), (0, 1.35)], o, Z), 0.08, 1.4, 4), '#8d8780', w=1.15, res=0.14, pell=taques('#96908a', '#6a6561', 1.2, 0.15, 6, 0.2))
    for r_, w_ in ((6.3, 0.3), (4.4, 0.22), (2.6, 0.22)): g.raya([o + A(r_ * np.cos(t) * (1 + 0.02 * np.sin(5 * t)), r_ * np.sin(t), 1.4) for t in np.linspace(0.3, 6.0, 26)], w_, marge=0.7)
    g.posa('pl', caixa(o + A(0, 0, 1.45), (1.2, 1.2, 0.2), 0.12, rot((0, 0, 1), 20)), ACER, w=0.6, brill=0.4, res=0.1, pell=ferro_(3)); barra(g, o - A(0, 0, 5.4), o + A(0, 0, 6.6), 0.5, 3, w=0.7)
    barra(g, o + A(0, 0, 6.6), o + A(2.6, -2.9, 6.6), 0.42, 4, w=0.65); g.posa('mn', con(o + A(2.6, -2.9, 6.4), o + A(2.6, -2.9, 9.6), 0.6, 0.55), MAN, w=0.7, res=0.1, pell=fusta_(MAN, MAN2, 4, (0, 0, 1)))
    # el canalet, amb l'aigua bruta de pols de pedra
    g.posa('ca', cares(rugos(treu(caixa((0, 1.5, 0), (5.0, 1.5, 2.6), 0.3), caixa((0, 2.3, 0), (4.4, 1.5, 2.0), 0.2)), 0.07, 1.2, 4), 1.6, 0.1, 5, bloc=True), '#6f5846', w=0.95, res=0.13, rev='#2a1f1a', pell=fusta_('#6f5846', SEC2, 6, (1, 0, 0)))
    g.posa('ai', caixa((0, 2.3, 0), (4.5, 0.3, 2.1), 0.1), AIGF[0], w=0, res=0.16, emet=0.2, pla=0.85, ombra=0)
    # l'espasa, amb la punta a la pedra, i el drap de l'oli
    espasa(g, 'es', (4.0, 16.2, 1.9), (0.52, -1, 0.24), (0.3, 0.1, 1), vist=14.6, amp=1.0, k=1.05)
    g.posa('dr', rugos(ovoide((-10.6, 0.5, 6.4), (2.6, 0.5, 1.9), rot((0, 1, 0), 30)), 0.2, 1.0, 3), '#8a7a66', w=0.7, res=0.1, pell=taques('#8f7f6a', '#4a4038', 1.0, 0.1, 5, 0.25)); g.posa('ol', torn([(0, 0), (1.3, 0), (1.5, 1.6), (0.7, 2.4), (0.55, 3.4), (0, 3.4)], (-13.4, 0, 3.4)), '#4d4850', w=0.75, brill=0.4, res=0.1, pell=acer(4, '#5d5760', '#39343c'))
    return g

def teiera():
    """La teiera: una graella de ferro dalt d'un pal, on es cremen les teies per fer llum a qui treballa de nit. Al peu, el feix que quedava."""
    g = cosa(54, 47); cendra(g, (0, 0, 2.0), (11.6, 0.9, 6.6), 16); cim = A(0.8, 30.0, 0)
    for i, a in enumerate((0.4, 2.5, 4.6)): C = corba([cim * (1, 0.34, 1), A(2.6 * np.sin(a), 6.0, 2.6 * np.cos(a)), A(6.4 * np.sin(a), 0.4, 6.4 * np.cos(a))], pas=7); g.posa(g.nom('p_'), tubm(C, 0.42, 7), ACER, w=0.65, brill=0.4, res=0.1, pell=ferro_(i))
    barra(g, (0.2, 6.0, 0), cim, 0.6, 3, w=0.85); g.posa('nu', ovoide((0.4, 15.6, 0), (1.0, 1.3, 1.0)), ACER, w=0.7, brill=0.4, res=0.1, pell=ferro_(5)); [g.raya([A(0.25 + 0.7 * np.sin(t * 9 + k), 8.0 + 6.4 * t, 0.7 * np.cos(t * 9 + k)) for t in np.linspace(0, 1, 12)], 0.22, marge=0.4) for k in (0, 3.14)]
    # la graella: dos cèrcols, les barres i el plat
    g.posa('pl', torn([(0, 0), (2.9, 0), (3.2, 0.5), (0, 0.6)], cim), ACER2, w=0.8, brill=0.3, res=0.1, pell=ferro_(7))
    for y, r_ in ((0.6, 3.1), (4.0, 4.5), (6.4, 5.0)): g.posa(g.nom('c_'), anella(cim + A(0, y, 0), r_, 0.32, (0, 1, 0)), ACER, w=0.55, brill=0.4)
    for i in range(9): a = 2 * np.pi * i / 9 + 0.15; g.posa(g.nom('b_'), tubm(corba([cim + A(2.9 * np.sin(a), 0.3, 2.9 * np.cos(a)), cim + A(4.6 * np.sin(a), 4.0, 4.6 * np.cos(a)), cim + A(5.1 * np.sin(a), 6.6, 5.1 * np.cos(a)), cim + A(5.9 * np.sin(a), 8.0, 5.9 * np.cos(a))], pas=6), 0.26, 6), ACER, w=0.5, brill=0.4, res=0.09, pell=ferro_(i))
    calius(g, cim + A(0, 1.0, 0), 3.2, 3.0, 12, 4, viu=0.7, k=1.0, llum=0, alt=3.0); g.fanal(cim + A(0, 6.0, 6.0), '#ff8a2a', 1.2, 14); g.glow(cim + A(0, 4.4, 1.0), 9.0, '#ff7a2a', 0.5)
    # un ganxo amb la cadena de penjar el calder, i el feix de teies
    barra(g, cim + A(0, -6.0, 0), cim + A(-5.6, -4.4, 0.6), 0.34, 4, w=0.55); cadena(g, 'cd', corba([cim + A(-5.6, -4.6, 0.6), cim + A(-5.9, -9.6, 0.8), cim + A(-5.6, -13.6, 0.9)], pas=6), ACER, 0.85, w=0.45, res=0.08); g.posa('gx', tubm(corba([cim + A(-5.6, -13.6, 0.9), cim + A(-5.7, -15.4, 0.9), cim + A(-4.9, -16.4, 0.9), cim + A(-4.1, -15.6, 0.9)], pas=6), 0.26, 6), ACER, w=0.5, brill=0.4, res=0.08)
    T = rot((0, 1, 0), 24); R = np.random.default_rng(3)
    for i in range(7): a = 2 * np.pi * i / 7; c0 = A(7.6, 1.2, 4.0) + A(0, 0.75 * np.sin(a), 0) + T @ A(0, 0, 0.75 * np.cos(a)); l = R.uniform(4.6, 5.6); g.posa(g.nom('t_'), con(c0 - T @ A(l, 0, 0), c0 + T @ A(l, 0, 0), 0.42, 0.36), '#a8834f', w=0.55, res=0.09, pell=fusta_('#a8834f', '#6f5334', i, T @ A(1, 0, 0)))
    g.posa('ll', anella(A(7.6, 1.2, 4.0), 1.42, 0.22, T @ A(1, 0, 0)), '#c9b78a', w=0.45, res=0.08)
    return g

def roda_ferro(g, o, k=1.0, s=1, T=None):
    """Una roda petita de vagoneta: plena, amb la pestanya i quatre forats."""
    Z = (np.eye(3) if T is None else T) @ rot((1, 0, 0), 90); o = A(*o); f = treu(torn([(0, -0.5 * k), (2.5 * k, -0.5 * k), (2.5 * k, 0.3 * k), (2.9 * k, 0.3 * k), (2.9 * k, 0.6 * k), (0, 0.6 * k)], o, Z), *[con(o + Z @ A(1.5 * k * np.cos(a), -2, 1.5 * k * np.sin(a)), o + Z @ A(1.5 * k * np.cos(a), 2, 1.5 * k * np.sin(a)), 0.5 * k, 0.5 * k) for a in (0.4, 2.0, 3.6, 5.2)])
    g.posa(g.nom('w_'), comu(f, TERRA), ACER, w=0.85, brill=0.4, res=0.11, rev='#17151a', pell=ferro_(s, 0.3)); g.posa(g.nom('w_'), ovoide(o - Z[:, 1] * 0.6 * k, (0.7 * k, 0.4 * k, 0.7 * k), Z), ACER, w=0.5, brill=0.5, res=0.08)

def vagoneta():
    """La vagoneta de la mena. Va descarrilar amb l'última càrrega i ningú no l'ha tornat a posar a la via."""
    g = cosa(72, 50, gir=-12); R = np.random.default_rng(8); cendra(g, (0, 0, 4.0), (27.0, 1.1, 12.0), 9); Tv = rot((0, 1, 0), 10); v = lambda x, y, z: Tv @ A(x, y, z)
    # la via: dos carrils sobre travesses
    for i, x in enumerate((-19.0, -11.4, -3.8, 3.8, 11.4, 19.0)): biga(g, v(x, 0.5, -6.6), v(x, 0.5, 6.6), 1.3, 0.55, 3 + i, n=(0, 1, 0), c='#5e4a3c', c2='#3b2f29', w=0.85)
    for z in (-4.2, 4.2): g.posa(g.nom('c_'), caixa(v(0, 1.5, z), (23.0, 0.5, 0.5), 0.14, Tv), ACER, w=0.75, brill=0.45, res=0.12, pell=ferro_(int(z) + 9, 0.34)); [reblo(g, g.nom('c_'), v(x, 1.1, z + 0.75), (0, 1, 0), '#8a8692', 0.32) for x in (-19.0, -11.4, -3.8, 3.8, 11.4, 19.0)]
    # la caixa, tombada cap endavant, amb una roda fora del carril
    Tc = Tv @ rot((1, 0, 0), 9) @ rot((0, 0, 1), -5); oc = v(-3.0, 3.4, 1.2); c = lambda x, y, z=0.0: oc + Tc @ A(x, y, z); P = [(-6.6, 0), (6.6, 0), (8.4, 8.0), (-8.4, 8.0)]
    cx = treu(placa(P, 4.8, oc, Tc, r=0.25), placa([(-5.9, 0.9), (5.9, 0.9), (7.9, 9.6), (-7.9, 9.6)], 4.2, oc, Tc, r=0.2)); g.posa('cx', cares(rugos(cx, 0.08, 1.3, 4), 1.8, 0.1, 5, bloc=True), '#6f5846', w=1.1, res=0.14, rev='#2a1f1a', pell=fusta_('#77604c', '#4a382e', 4, Tc[:, 0]))
    for y in (2.7, 5.4): g.raya([c(-6.6 - 0.225 * y, y, 4.86), c(6.6 + 0.225 * y, y, 4.86)], 0.28, marge=0.8)
    for x0, x1 in ((-6.75, -8.55), (6.75, 8.55)): g.posa(g.nom('f_'), caixa(c((x0 + x1) / 2, 4.0, 4.9), (0.62, 4.3, 0.22), 0.1, Tc @ rot((0, 0, 1), np.degrees(np.arctan2(x0 - x1, 8.0)))), ACER, w=0.7, brill=0.4, res=0.11, pell=ferro_(3, 0.3))
    g.posa('fv', caixa(c(0, 7.7, 4.9), (8.5, 0.5, 0.22), 0.1, Tc), ACER, w=0.7, brill=0.4, res=0.11, pell=ferro_(5, 0.3)); [reblo(g, g.nom('f_'), c(x, 7.7, 5.16), Tc[:, 2], '#8a8692', 0.34) for x in (-7.0, -3.5, 0, 3.5, 7.0)]
    for x in (-4.4, 4.4):
        for z in (-4.4, 4.9): roda_ferro(g, c(x, -1.0, z), 1.0, int(x + z) + 12, Tc)
        barra(g, c(x, -1.0, -4.4), c(x, -1.0, 4.9), 0.42, 4, w=0.6)
    # la mena: rocs de color de rovell amb vetes que brillen; uns quants per terra
    mena = lambda V, N: (lambda q, t: q + (hexa('#b9b4bd') - q) * t)(taques('#7a5648', '#4a3632', 1.2, 0.1, 5, 0.25)(V, N), (0.8 * st(0.5, 0.58, soroll3(V * 1.1, 7)))[:, None])
    for i in range(11): a = 2.4 * i; d = np.sqrt((i + 0.5) / 11); r_ = R.uniform(1.6, 2.5); g.posa(g.nom('m_'), cares(rugos(ovoide(c(6.4 * d * np.sin(a), 7.6 + 2.6 * (1 - d) + R.uniform(0, 0.6), 3.2 * d * np.cos(a)), (r_, r_ * 0.8, r_ * 0.9)), 0.1, 1.0, i), 1.3, 0.4, i, bloc=True), '#7a5648', w=0.75, brill=0.35, res=0.13, pell=mena)
    for i, (x, z, r_) in enumerate(((-9.0, 10.6, 2.0), (-5.0, 12.6, 1.5), (-12.6, 8.0, 1.3), (-1.6, 11.0, 1.2))): g.posa(g.nom('m_'), comu(cares(rugos(ovoide((x, r_ * 0.5, z), (r_, r_ * 0.8, r_ * 0.9)), 0.1, 1.0, i + 20), 1.3, 0.4, i + 20, bloc=True), TERRA), '#7a5648', w=0.75, brill=0.35, res=0.12, pell=mena)
    # el pic, repenjat
    p0, p1 = A(14.6, 0.3, 9.0), A(11.0, 13.4, 5.6); tros(g, p0, p1, 0.55, 6, 0.5, w=0.8, c=MAN, c2=MAN2); B = base(p1 - p0, (0.3, 0, 1)); C = corba([p1 + B @ A(-5.4, -1.4, 0), p1 + B @ A(-2.6, 0.3, 0), p1 + B @ A(0, 0.8, 0), p1 + B @ A(2.6, 0.3, 0), p1 + B @ A(5.4, -1.4, 0)], pas=8); g.posa('pic', tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.5, 1], [0.16, 0.72, 0.16]), 7), ACER, w=0.75, brill=0.45, res=0.1)
    return g

FA = dict(forn=forn, enclusa=enclusa, abeurador=abeurador, eines=eines, sacs=sacs, llenya=llenya, carbonera=carbonera, lingots=lingots, espases=espases, ferralla=ferralla, gresol=gresol, martinet=martinet, mola=mola, teiera=teiera, vagoneta=vagoneta)
def fes(v): return FA[v]()
NOMS = {'farga_forn': 'forn', 'farga_enclusa': 'enclusa', 'farga_abeurador': 'abeurador', 'farga_eines': 'eines', 'farga_sacs': 'sacs', 'farga_llenya': 'llenya', 'farga_carbonera': 'carbonera', 'farga_lingots': 'lingots', 'farga_espases': 'espases', 'farga_ferralla': 'ferralla', 'farga_gresol': 'gresol', 'farga_martinet': 'martinet', 'farga_mola': 'mola', 'farga_teiera': 'teiera', 'farga_vagoneta': 'vagoneta'}
