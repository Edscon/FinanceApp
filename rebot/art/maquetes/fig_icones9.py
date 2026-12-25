# Icones (9): els artefactes de L'Eixam que s'obren jugant, les seves fusions i el que en surt volant.
# Els artefactes, una cosa sola i de formes grosses. Les fusions, amb el cèrcol d'or de totes les altres.
from peces import *
from fig_icones import *
import fig_icones as I
from fig_icones2 import xispes, ona, clivellar
from fig_icones5 import cercol

PALLA, PALLA2, MEL = '#dcb25a', '#93682c', '#ffb226'
OLI, OLI2, CARA, CARA2 = '#c88c48', '#7e5228', '#f7eedb', '#cfbb96'
GEL, GEL2, GEL3 = '#a9e4ff', '#4f9fd2', '#f2fcff'
FUM, FUM2 = '#f0b88a', '#b8683a'


def el(a, b, n=28): return [(a * np.cos(t), b * np.sin(t)) for t in np.linspace(0, 2 * np.pi, n, endpoint=False)]


def abella(g, n, c, T, k=1.0, ales=(118, 92), corona=False):
    """Una abella de costat, amb el cap cap a la dreta de T. ales: cap on apunten, en graus."""
    c = np.asarray(c, float); q = lambda x, y, z=0.0: c + T @ (A(x, y, z) * k); X = T[:, 0]
    for i, (an, x, L, w) in enumerate(((ales[0], 1.2, 8.6, 3.0), (ales[1], 3.4, 7.4, 2.6))):
        a = np.radians(an); d = A(np.cos(a), np.sin(a), 0); R = T @ base(d, (0, 0, 1)); p = q(x, 2.4, -0.8 + 1.4 * i)
        g.posa(n + 'al%d' % i, placa([(u * k, v * k) for u, v in el(w, L * 0.5)], 0.32 * k, p + T @ (d * L * 0.46 * k), R, r=0.05), '#dcedf4', w=1.25 * min(1, k * 1.2), res=0.12 * k, emet=0.35, pell=taques('#eef8fc', '#a9c6d6', 2.2 * k, 0.3, 3 + i))
        for u in (-0.9, 0.8): g.raya([p + T @ (d * L * 0.12 * k) + R @ A(u * 0.3 * k, 0, 0.4 * k), p + T @ (d * L * 0.7 * k) + R @ A(u * k, 0, 0.4 * k)], 0.34 * k, marge=0.9)
    def franja(V, N):
        x = ((V - c) @ X) / k; t = st(0.36, 0.46, np.abs(((x + 1.6) / 2.9) % 1 - 0.5) * 1.02); o = taques('#ffc93e', '#d9912a', 2.0 * k, 0.3, 4)(V, N); return o + (hexa('#2b1c1a') - o) * (1 - t)[:, None]
    g.posa(n + 'pa', ovoide(q(-3.9, -1.0), A(5.9, 4.0, 4.0) * k, T @ rot((0, 0, 1), 12)), '#ffc93e', w=1.45 * min(1, k * 1.2), res=0.13 * k, brill=0.5, emet=0.22, pell=franja)
    g.posa(n + 'fi', con(q(-9.2, -2.2), q(-11.6, -2.9), 0.8 * k, 0.06), '#2b1c1a', w=0.9 * min(1, k * 1.2), res=0.1 * k)
    g.posa(n + 'pi', rugos(ovoide(q(2.4, 0.3), A(3.5, 3.4, 3.4) * k, T), 0.2 * k, 0.8 * k, 4), '#a5692c', w=1.35 * min(1, k * 1.2), res=0.12 * k, pell=taques('#c88a3c', '#6e4320', 1.4 * k, 0.24, 6))
    g.posa(n + 'ca', ovoide(q(6.6, -0.3), A(2.7, 2.7, 2.6) * k, T), '#2f2024', w=1.35 * min(1, k * 1.2), res=0.11 * k, brill=0.5)
    e = q(7.4, 0.3, 2.1); g.posa(n + 'ul', ovoide(e, A(1.0, 1.25, 0.7) * k, T), '#ffd98a', w=0.4, emet=1, res=0.07 * k); g.glow(e, 2.4 * k, '#ffc04a', 0.45)
    for j, (dx, dy) in enumerate(((2.9, 3.4), (4.4, 2.2))): g.posa(n + 'an%d' % j, tubm(corba([q(7.6, 1.8, 0.6), q(7.6 + dx * 0.5, 1.8 + dy * 0.8, 0.8), q(7.6 + dx, 1.8 + dy, 0.8)], pas=7), np.linspace(0.42, 0.28, 15) * k, 7), '#2f2024', w=0.8 * min(1, k * 1.2))
    for j, x in enumerate((-0.4, 2.0, 4.2)): g.posa(n + 'po%d' % j, tubm(corba([q(x, -2.4, 1.6), q(x - 0.6, -4.4, 2.0), q(x - 1.6, -5.6, 2.0)], pas=6), 0.34 * k, 7), '#2f2024', w=0.7 * min(1, k * 1.2))
    if corona: I.corona_(g, corona, 0.3)
    return q


def cara_oliba(g, n, c, T, k=1.0, ulls=True):
    """La cara de l'òliba: un cor blanc amb la vora fosca, els ulls negres i el bec avall."""
    c = np.asarray(c, float); q = lambda x, y, z=0.0: c + T @ (A(x, y, z) * k)
    P = np.array([(0, 4.6), (2.2, 7.0), (5.4, 7.2), (7.4, 4.2), (6.8, 0.2), (4.0, -3.8), (0, -6.4), (-4.0, -3.8), (-6.8, 0.2), (-7.4, 4.2), (-5.4, 7.2), (-2.2, 7.0)])
    g.posa(n + 'vo', placa(P * 1.12 * k, 0.8 * k, q(0, 0, -0.5), T, r=0.2 * k, suau=True), '#7a4a24', w=1.4 * min(1, k * 1.15), res=0.13 * k)
    g.posa(n + 'co', placa(P * k, 1.0 * k, q(0, 0, 0.1), T, r=0.35 * k, suau=True), CARA, w=0.9 * min(1, k * 1.15), res=0.12 * k, emet=0.12, pell=taques(CARA, CARA2, 2.4 * k, 0.36, 5, 0.2))
    for s in (-1, 1):
        g.posa(n + 'cl%d' % s, ovoide(q(2.9 * s, 1.9, 0.7), A(2.5, 2.8, 0.7) * k, T @ rot((0, 0, 1), 18 * s)), '#c79a66', w=0, res=0.12 * k)
        if ulls:
            g.posa(n + 'ul%d' % s, ovoide(q(2.9 * s, 1.5, 1.3), A(1.6, 1.75, 0.9) * k, T @ rot((0, 0, 1), 20 * s)), '#120d12', w=0.9 * min(1, k * 1.15), brill=0.6, res=0.09 * k)
            g.posa(n + 'br%d' % s, ovoide(q(2.9 * s - 0.5, 1.75, 2.15), A(0.4, 0.5, 0.25) * k, T), '#e8f6ff', w=0, emet=1, res=0.05 * k)
            # la cella baixa: caça, no mira
            g.posa(n + 'ce%d' % s, con(q(0.9 * s, 1.7, 1.9), q(5.0 * s, 4.3, 1.5), 0.62 * k, 0.95 * k), '#a06a38', w=0.9 * min(1, k * 1.15), res=0.09 * k, pell=taques('#b87d44', '#6e4424', 1.2 * k, 0.2, 5))
    g.posa(n + 'be', con(q(0, 0.6, 1.0), q(0, -2.8, 2.0), 1.15 * k, 0.28 * k), '#e9bfa0', w=1.0 * min(1, k * 1.15), res=0.09 * k, brill=0.5)
    for s in (-1, 1): g.raya([q(0.5 * s, 3.8, 1.3), q(0.9 * s, 2.0, 1.4), q(0.9 * s, 0.6, 1.5)], 0.4 * k, marge=0.8)
    return q


def monjo(g, n, c, k, cols, ulls, w=1.5):
    """Un encaputxat de mig cos, amb la caputxa rodona caiguda: només se li veuen els ulls."""
    c = np.asarray(c, float); f = lambda x, y, z=0.0: c + A(x, y, z) * k
    cos = U(ovoide(f(0, 2.6, -0.8), A(6.6, 7.0, 5.8) * k), torn([(0, -10.8 * k), (8.8 * k, -10.8 * k), (8.0 * k, -7.0 * k), (5.8 * k, -2.4 * k), (0, 0)], c, ang=lambda a, r, y: 1 + 0.05 * np.cos(7 * a + 0.4)), k=1.8 * k)
    cos = treu(cos, ovoide(f(0, 1.7, 5.4), A(4.3, 4.9, 4.4) * k), k=0.4 * k); g.posa(n + 'c', cos, cols[0], w=w, res=0.15 * k, pell=taques(*cols, 2.4 * k, 0.28, 4), rev='#17131f'); g.posa(n + 'n', ovoide(f(0, 1.7, 1.2), A(4.2, 4.8, 2.0) * k), '#0b0a10', w=0, pla=1, res=0.15 * k)
    for s in (-1, 1): e = f(1.75 * s, 1.6, 3.6); g.posa(n + 'u%d' % s, ovoide(e, A(0.95, 0.62, 0.3) * k, rot((0, 0, 1), -14 * s)), ulls, w=0, emet=1, res=0.06); g.glow(e + A(0, 0, 0.4), 2.4 * k, ulls, 0.5)
    for L in ([(-4.6, -3.6), (-5.4, -7.0), (-5.0, -10.2)], [(4.2, -3.8), (5.2, -7.2), (5.0, -10.2)], [(-5.2, 5.2), (-4.2, 7.6), (-2.2, 9.0)]): clivellar(g, cos, [(x * k + c[0], y * k + c[1]) for x, y in L], 0.45)
    return f


def fumera(g, n, L, w, z, c=FUM, c2=FUM2):
    """Un fil de fum que puja cargolant-se, de cara."""
    B = g.R.T; P = np.array([B @ A(x, y, z) for x, y in corba(np.array(L), pas=8)]); m = len(P)
    g.posa(n, tubm(P, w * np.sin(np.linspace(0.12, np.pi * 0.94, m)) ** 0.8 + 0.08, 9), c, w=0.8, emet=0.3, ombra=0, pell=taques(c, c2, 2.6, 0.28, 5))


def encenser_(g, n, c, k=1.0, cadenes=True, dalt=None):
    """L'encenser: un got de llautó calat, amb la brasa a dins."""
    c = np.asarray(c, float); P = lambda L: [(r * k, y * k) for r, y in L]; f = lambda x, y, z=0.0: c + A(x, y, z) * k; ww = min(1, 0.45 + k * 0.6)
    g.posa(n + 'br', esfera(f(0, 0.6, 0), 4.5 * k), '#ff7a2a', w=0, emet=1, res=0.16 * k)
    bol = torn(P([(0, -7.2), (3.1, -7.2), (3.3, -6.4), (1.7, -5.5), (2.0, -4.7), (5.4, -3.2), (6.6, -0.9), (6.7, 0.2), (6.1, 0.5), (0, 0.5)]), c, ang=lambda a, r, y: 1 + 0.018 * np.cos(9 * a))
    g.posa(n + 'bo', treu(bol, *[ovoide(f(6.0 * np.sin(a), -1.7, 6.0 * np.cos(a)), A(0.85, 1.0, 1.6) * k, rot((0, 1, 0), np.degrees(a))) for a in np.arange(8) * np.pi / 4 + 0.2], k=0.12), OR, w=1.45 * ww, res=0.13 * k, brill=0.7, pell=metall(OR, OR2))
    tapa = torn(P([(0, 0.9), (6.5, 0.9), (6.6, 1.5), (5.7, 3.4), (3.7, 5.2), (1.9, 6.0), (1.5, 7.0), (0, 7.2)]), c)
    g.posa(n + 'ta', treu(tapa, *[ovoide(f(4.9 * np.sin(a), 3.1, 4.9 * np.cos(a)), A(0.8, 1.55, 2.2) * k, rot((0, 1, 0), np.degrees(a))) for a in np.arange(8) * np.pi / 4 - 0.18], k=0.12), OR, w=1.45 * ww, res=0.13 * k, brill=0.7, pell=metall('#e6b450', OR2, 5))
    g.posa(n + 'po', esfera(f(0, 7.8, 0), 1.25 * k), OR3, w=1.0 * ww, brill=0.7, res=0.1 * k)
    if cadenes:
        t = f(0, 17.6, 0) if dalt is None else np.asarray(dalt, float)
        for i, a in enumerate((-1.0, 0.95, 3.14)): cadena(g, n + 'k%d' % i, [f(6.3 * np.sin(a), 0.7, 6.3 * np.cos(a)), t], OR, 1.0 * k, w=0.6 * ww, gruix=0.26)
        g.posa(n + 'an', anella(t + A(0, 0.9, 0) * k, 1.35 * k, 0.45 * k, (0.1, 0.1, 1)), OR, w=1.1 * ww, brill=0.7)
    g.glow(f(0, 1.0, 5), 9.0 * k, '#ff8a3a', 0.42); g.fanal(f(0, 1.6, 6.5), '#ff8a3a', 0.7, 8 * k)
    return f


def fes(v):
    g = fig(); B = g.R.T
    if v == 'rusc':          # un rusc de palla trenada, amb la porta fosca i la mel que vessa; dues abelles ja han sortit
        g = fig(gir=-10, cap=12); B = g.R.T; o = A(-1.6, 0, 0); rad = lambda y: 8.6 * np.sqrt(max(0.0, 1 - ((y + 9.4) / 19.6) ** 2.2))
        g.posa('dins', comu(ovoide(o + A(0, -9.4, 0), (8.5, 19.0, 8.5)), pla((0, -10.6, 0), (0, -1, 0))), PALLA2, w=0, res=0.2)
        for i, y in enumerate(np.linspace(-9.0, 9.0, 9)):
            r = rad(y); g.posa('r%d' % i, anella(o + A(0, y, 0), max(r - 0.2, 0.7), 1.34, (0.02 * (-1) ** i, 1, 0.03)), PALLA, w=1.25, pell=taques(PALLA, PALLA2, 1.5, 0.3, i, 0.14, (2.4, 0.8, 2.4)))
            for a in np.linspace(-1.35, 1.35, max(4, int(r * 1.35))): a = a + 0.09 * (i % 2); g.raya([o + A(np.sin(a + d) * (r + 1.12), y + h, np.cos(a + d) * (r + 1.12)) for d, h in ((-0.05, 0.75), (0.05, -0.75))], 0.36, marge=0.9)
        p = o + A(0.6, -6.2, 9.2); g.posa('por', ovoide(p, (2.9, 2.5, 1.3)), '#1c100c', w=1.35, res=0.12)
        g.posa('mel', U(tub([p + A(-0.6, -1.6, 0.9), p + A(-0.9, -2.8, 1.4), p + A(-0.8, -3.9, 1.5)], [1.25, 0.95, 1.05], k=0.4), tub([p + A(1.2, -1.7, 0.9), p + A(1.3, -2.7, 1.3)], [0.9, 0.8], k=0.4), k=0.6), '#a2dc4e', w=1.0, res=0.09, brill=1.0, emet=0.35); g.glow(p + A(0, -2, 2), 5.0, '#a2dc4e', 0.45)
        abella(g, 'a', B @ A(8.2, 4.6, 8), B @ rot((0, 0, 1), 16), 0.50); abella(g, 'b', B @ A(-9.4, 8.4, 6), B @ rot((0, 1, 0), 180) @ rot((0, 0, 1), 10), 0.36)
    elif v == 'oliba':       # una òliba de cara: el cor blanc i dos ulls negres que ja t'han vist
        g = fig(gir=-8, cap=5); B = g.R.T; R = np.random.default_rng(4)
        cos = comu(ovoide((0, -8.4, -0.8), (9.0, 8.0, 6.6)), pla((0, -11.6, 0), (0, -1, 0)), 0.4); g.posa('cos', rugos(cos, 0.14, 0.9, 4), OLI, w=1.5, res=0.16, pell=taques(OLI, OLI2, 2.0, 0.24, 4, 0.2, (1, 0.5, 1)))
        pit = comu(ovoide((0, -9.4, 2.0), (5.6, 6.6, 5.2)), pla((0, -11.6, 0), (0, -1, 0)), 0.4); g.posa('pit', rugos(pit, 0.14, 0.8, 7), CARA, w=0.8, res=0.14, pell=taques(CARA, CARA2, 1.6, 0.3, 7, 0.24, (1, 0.5, 1)))
        s = ovoide((0, 3.2, -0.6), (9.0, 8.0, 6.8)); g.posa('cap', rugos(s, 0.12, 0.9, 5), OLI, w=1.55, res=0.16, pell=taques(OLI, OLI2, 2.2, 0.26, 5, 0.2, (1, 0.6, 1)))
        for i in range(15):   # les taques del clatell i de les espatlles
            x, y = (R.uniform(-7.4, 7.4), R.uniform(7.4, 10.6)) if i < 8 else (R.choice((-1, 1)) * R.uniform(5.6, 8.0), R.uniform(-10.6, -6.4)); h, n_ = toca(U(s, cos), (x, y, 0), (0, 0, -1)); g.posa('t%d' % i, ovoide(h, (0.5, 0.75, 0.3), base((0, 1, 0.1), n_)), '#4a2c18' if i % 3 else CARA, w=0, res=0.08)
        for i, (x, y) in enumerate(((-2.4, -8.6), (0.4, -7.6), (2.6, -9.0), (-0.8, -10.4), (1.6, -10.8))): h, _ = toca(pit, (x, y, 0), (0, 0, -1)); g.posa('p%d' % i, ovoide(h, (0.38, 0.62, 0.3)), '#8a5e34', w=0, res=0.07)
        cara_oliba(g, 'f', B @ A(0, 2.6, 7.2), B, 1.08)
    elif v == 'encenser':    # l'encenser penjat de les cadenes, amb la brasa que es veu pels forats i el fum que en surt
        g = fig(gir=-12, cap=10); encenser_(g, 'e', A(0.4, -4.4, 0), 0.92)
        fumera(g, 'f1', [(-3.6, -1.2), (-6.4, 1.0), (-5.6, 3.8), (-8.6, 6.2), (-10.8, 9.2), (-8.6, 11.4), (-6.6, 9.8), (-7.8, 8.4)], 1.45, 7); fumera(g, 'f2', [(4.0, -1.0), (7.4, 1.4), (6.4, 4.4), (9.2, 6.6), (11.0, 5.0), (9.6, 3.6)], 1.25, 7)
    elif v == 'carambell':   # quatre caramells de glaç que pengen de la neu; el gros degota
        g = fig(gir=-10, cap=6); B = g.R.T
        def pell(V, N):
            t = np.clip((7.0 - V[:, 1]) / 18.0, 0, 1); o = hexa(GEL3) + (hexa(GEL) - hexa(GEL3)) * st(0.0, 0.32, t)[:, None]; m = st(0.30, 0.62, t + 0.22 * soroll3(V * 0.5, 4))[:, None]; o = o + (hexa(GEL2) - o) * 0.85 * m; return o + (hexa(GEL3) - o) * (0.9 * st(0.5, 0.95, N @ (B @ A(-0.8, 0.2, 0.55))))[:, None]
        for i, (x, L, r, z) in enumerate(((-7.9, 9.2, 1.9, 0.6), (-2.7, 17.4, 3.2, 1.4), (3.7, 13.4, 2.7, 0.8), (8.7, 8.0, 1.75, 0.2))):
            t = np.linspace(0, 1, 30); P = np.array([A(x + 0.25 * np.sin(5 * u + i), 7.4 - L * u, z) for u in t]); g.posa('c%d' % i, tubm(P, r * ((1 - t) ** 0.82 * (1 + 0.07 * np.sin(16 * t + i)) + 0.025), 14), GEL, w=1.45, brill=1.0, emet=0.16, pell=pell)
            u = np.linspace(0.12, 0.6, 9); g.posa('l%d' % i, tubm(np.array([A(x - r * 0.42 * (1 - k) ** 0.8, 7.4 - L * k, z + r * 0.86 * (1 - k) ** 0.8) for k in u]), np.linspace(0.42, 0.12, 9) * r / 3, 7), '#ffffff', w=0, emet=1, ombra=0)
        neu = U(ovoide((-6.4, 8.2, 0), (5.4, 2.9, 4.6)), ovoide((0.2, 9.2, 0.4), (5.8, 3.5, 5.0)), ovoide((6.8, 8.2, 0), (5.2, 2.8, 4.4)), k=1.4); g.posa('neu', neu, '#f7fbff', w=1.5, res=0.15, pell=taques('#ffffff', '#b9d3ea', 2.6, 0.36, 4, 0.2))
        g.posa('gota', U(esfera((-2.4, -12.5, 1.6), 0.8), con((-2.4, -12.4, 1.6), (-2.4, -11.2, 1.6), 0.6, 0.08), k=0.3), GEL, w=0.9, brill=1.0, emet=0.3, res=0.07); g.glow(B @ A(0, 0, 6), 12, '#8fe0ff', 0.3)
    elif v == 'reina':       # l'abella reina, de dalt, amb la corona posada: les ales obertes i la panxa llarga
        q = lambda x, y, z=0.0: B @ A(x, y, z)
        for s in (-1, 1):
            for i, (an, L, w, y) in enumerate(((58, 11.0, 3.1, 2.6), (104, 8.2, 2.6, 0.6))):
                a = np.radians(an); d = B @ A(np.sin(a) * s, np.cos(a), 0); R = base(d, B @ A(0, 0, 1)); p = q(2.0 * s, y, -1.0 - i); g.posa('al%d%d' % (s, i), placa(el(w, L * 0.5), 0.34, p + d * L * 0.5, R, r=0.05), '#dcedf4', w=1.3, res=0.12, emet=0.3, pell=taques('#eef8fc', '#a3c0d2', 2.4, 0.3, 3 + i))
                for u in (-1.1, 0.2, 1.3): g.raya([p + d * L * 0.1 + R @ A(u * 0.3, 0, 0.4), p + d * L * 0.55 + R @ A(u, 0, 0.4), p + d * L * 0.86 + R @ A(u * 0.9, 0, 0.4)], 0.36, marge=0.9)
        def franja(V, N): y = V @ (B @ A(0, 1, 0)); t = st(0.30, 0.40, np.abs((y / 3.0) % 1 - 0.5)); o = taques('#ffc93e', '#d9912a', 2.0, 0.3, 4)(V, N); return hexa('#2b1c1a') + (o - hexa('#2b1c1a')) * t[:, None]
        g.posa('pa', U(ovoide(q(0, -3.6, 1.0), (4.0, 5.2, 3.9), B), con(q(0, -5.0, 1.0), q(0, -10.4, 1.0), 3.2, 0.7), k=1.2), '#ffc93e', w=1.5, res=0.13, brill=0.5, emet=0.2, pell=franja); g.posa('fi', con(q(0, -10.8, 1.0), q(0, -13.0, 1.0), 0.6, 0.05), '#2b1c1a', w=0.9, res=0.08)
        g.posa('pi', rugos(ovoide(q(0, 2.4, 1.6), (3.9, 3.3, 3.5), B), 0.22, 0.8, 4), '#a5692c', w=1.4, res=0.12, pell=taques('#c88a3c', '#6e4320', 1.4, 0.24, 6)); g.posa('ca', ovoide(q(0, 6.2, 2.4), (3.3, 2.7, 3.0), B), '#2f2024', w=1.4, res=0.11, brill=0.5)
        for s in (-1, 1): g.posa('ul%d' % s, ovoide(q(1.75 * s, 6.4, 4.7), (1.05, 1.3, 0.6), B @ rot((0, 0, 1), -16 * s)), '#ffe09a', w=0.5, emet=1, res=0.07); g.posa('an%d' % s, tubm(corba([q(1.2 * s, 8.2, 3.2), q(3.2 * s, 9.6, 3.4), q(5.0 * s, 8.8, 3.4)], pas=7), np.linspace(0.45, 0.3, 15), 7), '#2f2024', w=0.9)
        I.corona_(g, B @ A(0, 10.0, 2.6), 0.36); g.glow(q(0, -2, 5), 9.0, '#ffc04a', 0.3); cercol(g)
    elif v == 'cacera':      # l'òliba que cau amb les ales obertes i les urpes per davant
        q = lambda x, y, z=0.0: B @ A(x, y, z)
        for s in (-1, 1):
            P = [(0.6, -1.4), (1.6, 4.4), (5.6, 9.2), (10.8, 11.2), (12.8, 9.4), (11.4, 8.2), (12.8, 6.4), (11.0, 5.4), (11.8, 3.2), (9.6, 2.8), (9.6, 0.4), (7.2, 0.6), (6.4, -1.8), (4.2, -1.2), (2.4, -3.2)]
            g.posa('al%d' % s, placa([(x * s, y) for x, y in P][::s], 0.6, q(1.0 * s, 1.0, -2.2), B, r=0.2), OLI, w=1.5, res=0.13, pell=lambda V, N, s=s: (lambda o, r: o + (hexa(CARA) - o) * (0.85 * st(0.52, 0.60, np.abs((r / 3.0) % 1 - 0.5) + 0.12))[:, None])(taques('#d79c58', '#8a5a2c', 2.2, 0.26, 4)(V, N), np.hypot((V @ B)[:, 0] - 1.0 * s, (V @ B)[:, 1] + 1.0)))
            for x, y in ((11.6, 8.6), (11.2, 5.8), (9.8, 3.2), (7.4, 1.0), (4.6, -0.8)): g.raya([q(1.0 * s + x * s * u, 1.0 + 1.6 + (y - 1.6) * u, -1.4) for u in (0.42, 0.7, 0.96)], 0.45, marge=0.9)
        g.posa('cua', placa([(-2.2, -2), (-3.6, -8.4), (-1.4, -7.4), (0, -9.0), (1.4, -7.4), (3.6, -8.4), (2.2, -2)], 0.5, q(0, -1.6, -2.0), B, r=0.1), OLI2, w=1.3, res=0.12, pell=taques('#a87440', '#6a4222', 1.8, 0.3, 5))
        g.posa('cos', rugos(ovoide(q(0, -1.8, 1.0), (3.9, 5.4, 3.6), B), 0.14, 0.8, 4), CARA, w=1.35, res=0.13, pell=taques(CARA, CARA2, 1.6, 0.3, 7, 0.24, (1, 0.5, 1)))
        g.posa('cap', ovoide(q(0, 5.0, 2.0), (4.9, 4.4, 3.8), B), OLI, w=1.4, res=0.13, pell=taques(OLI, OLI2, 1.8, 0.26, 5)); cara_oliba(g, 'f', q(0, 4.8, 5.6), B, 0.62)
        for s in (-1, 1):
            a, t = q(1.8 * s, -4.8, 3.2), q(3.0 * s, -8.0, 7.0); g.posa('pt%d' % s, con(a, t, 1.5, 0.95), CARA, w=1.1, res=0.1)
            for j, an in enumerate((-38, 0, 38)): d = B @ (rot((0, 0, 1), an) @ A(0, -1, 0)); dit(g, 'u%d%d' % (s, j), [t, t + d * 1.6 + B @ A(0, 0, 1.0), t + d * 3.2 + B @ A(0, 0, 0.6)], 0.75, 0.5, '#e8b45a', '#1c1518', w=1.0, ku=1.9)
        cercol(g)
    elif v == 'processo':    # la processó: un encaputxat al davant amb l'encenser i dos més que el segueixen
        for s in (-1, 1): monjo(g, 'd%d' % s, (8.3 * s, 0.6, -5.0), 0.70, ('#7d7396', '#453c5c'), '#ff9a4a', 1.35)
        monjo(g, 'm', (0, 0.2, 1.0), 0.88, ('#5d5070', '#30283f'), '#ffb45a', 1.55); encenser_(g, 'e', A(0, -6.9, 9.0), 0.50, True, A(0, 0.2, 7.6)); g.glow(B @ A(0, -6.4, 13), 9.5, '#ff9a4a', 0.4)
        cercol(g)
    elif v == 'hivern':      # un floc de glaç de sis branques: tot el que toca es queda quiet
        q = lambda x, y, z=0.0: B @ A(x, y, z); pg = taques('#d4f2ff', '#5fa9da', 2.2, 0.26, 4, 0.2)
        for i in range(6):
            a = np.radians(30 + 60 * i); d = B @ A(np.cos(a), np.sin(a), 0); g.posa('r%d' % i, gemma(q(0, 0, 1) + d * 1.4, d, 10.4, 1.7, 6, i, punta=0.34, incl=0.1), GEL, w=1.35, brill=1.0, emet=0.2, pell=pg)
            for s in (-1, 1): e = a + s * np.radians(52); d2 = B @ A(np.cos(e), np.sin(e), 0); g.posa('b%d%d' % (i, s), gemma(q(0, 0, 1.4) + d * 5.2, d2, 4.6, 1.05, 5, i + 7 * s + 9, punta=0.4, incl=0.1), GEL, w=1.1, brill=1.0, emet=0.2, pell=pg)
        g.posa('mig', placa([(3.7 * np.cos(np.radians(60 * i)), 3.7 * np.sin(np.radians(60 * i))) for i in range(6)], 1.5, q(0, 0, 2.6), B, r=0.05, bisell=0.8), '#8fd0f2', w=1.3, brill=0.8, emet=0.1, res=0.1, pell=taques('#bfe9ff', '#5fa9da', 1.8, 0.3, 5)); g.posa('mig2', placa([(1.9 * np.cos(np.radians(30 + 60 * i)), 1.9 * np.sin(np.radians(30 + 60 * i))) for i in range(6)], 0.8, q(0, 0, 3.7), B, r=0.05, bisell=0.4), GEL3, w=0.9, brill=1.0, emet=0.3, res=0.08); g.glow(q(0, 0, 6), 12, '#8fe0ff', 0.2); cercol(g)
    elif v in ('abella', 'abella2'):   # la que vola: amb les ales amunt i amb les ales enrere
        abella(g, 'a', B @ A(1.2, -1.6, 0), B @ rot((0, 0, 1), 4), 1.0, (122, 88) if v == 'abella' else (176, 148)); g.glow(B @ A(-2, -2, 5), 8.0, '#ffc04a', 0.3)
    elif v == 'glac':        # el tros de glaç que surt disparat: apunta a la dreta
        g = Figura(gir=0, cap=0, U=28, y0=14, px=30); pg = taques('#dff6ff', '#4f9fd2', 2.6, 0.24, 4, 0.2, (2.4, 1, 1))
        g.posa('a', gemma((-10.4, 0.4, 0), (1, -0.02, 0), 23.0, 3.9, 6, 3, punta=0.62, incl=0.2), GEL, w=1.5, brill=1.0, emet=0.24, pell=pg); g.posa('b', gemma((-9.4, -1.6, 1.6), (0.9, -0.36, 0.1), 10.6, 2.2, 5, 5, punta=0.5), GEL, w=1.25, brill=1.0, emet=0.24, pell=pg); g.posa('c', gemma((-9.6, 2.4, 1.0), (0.92, 0.34, 0.1), 8.4, 1.8, 5, 8, punta=0.5), GEL, w=1.2, brill=1.0, emet=0.24, pell=pg)
        g.glow((0, 0, 4), 10, '#8fe0ff', 0.4)
    return g


NOMS = {'ic_' + k: k for k in ('rusc', 'oliba', 'encenser', 'carambell', 'reina', 'cacera', 'processo', 'hivern', 'abella', 'abella2', 'glac')}
if __name__ == '__main__': fes('rusc').fes('ic_rusc')
