# Coses escampades per terra, planes i sense volum que destorbi, i el que hi ha damunt de les parets dels costats.
from sala import *
from fig_sales import PAL
from fig_portes import espelma, BLAU, CALID, FRED
from fig_guarnits import FE, FE2, OR, FU, FU2, fe, fusta, clau, bandes

T_ = lambda pal, s_, U=36, alt=32, y0=16: Peca(PAL[pal], s_, U=U, alt=alt, y0=y0)
q = lambda x, y, h=0.0: A(x, h, y / K)   # punt del terra, en coordenades de la sala
OS = '#b5aa95'
pla_ = dict(w=0.5, canto=0.6, pla=0.4)

def costella(g, x, y, a, l, r=0.34): c = np.radians(a); g.posa(g.nom('c_'), tubm(corba([q(x, y, 0.3), q(x + np.cos(c) * l * 0.5 - np.sin(c) * l * 0.3, y + np.sin(c) * l * 0.5 + np.cos(c) * l * 0.3, 1.2), q(x + np.cos(c) * l * 0.95 - np.sin(c) * l * 0.1, y + np.sin(c) * l * 0.95 + np.cos(c) * l * 0.1, 0.3)], pas=7), np.linspace(r, r * 0.6, 15)[:15] if False else r, 7), OS, w=0.42)

def ossos():
    """Algú que no va trobar la porta."""
    g = T_('cripta', 51); crani(g, 'k', q(-6.0, -1.0, 1.9), rot((0, 1, 0), 28) @ rot((1, 0, 0), -34), 0.46, '#c4b89f', w=0.6, ull=None); [costella(g, 0.4 + i * 1.7, -2.2 + 0.5 * i, 78 + 5 * i, 4.6 - 0.35 * i) for i in range(4)]; [os(g, g.nom('o_'), q(*a, 0.5), q(*b, 0.5), 0.42, OS, w=0.5) for a, b in (((-2.0, 4.6), (4.2, 6.2)), ((7.4, -4.4), (10.4, 0.2)), ((-9.6, 4.2), (-5.4, 5.6)))]; [g.posa(g.nom('p_'), cares(ovoide(q(x, y, 0.25), (0.6, 0.35, 0.5)), 0.8, 0.3, i), OS, w=0.4, res=0.12) for i, (x, y) in enumerate(((8.8, 4.2), (-1.8, 7.8), (11.2, -2.4), (-11, 1.2)))]; return g

def claveguera():
    """Una reixa de desguàs; a sota se sent aigua."""
    g = T_('cripta', 52); g.terra(aro(q(0, 0, -0.2), 5.6, 7.4, 0.5), '#5a5866', w=0.55, res=0.22, pell=g.pellterra('#5d5c69', '#44434e', 4)); g.posa('fo', torn([(0, -1), (5.7, -1), (5.7, 0.1), (0, 0.1)], q(0, 0, -0.5)), '#09090c', w=0, emet=0.8, res=0.3); [g.posa(g.nom('b_'), con(q(x, -np.sqrt(31 - x * x) * K, 0), q(x, np.sqrt(31 - x * x) * K, 0), 0.5, 0.5), FE, w=0.5, brill=0.25, res=0.16, pell=taques(FE, FE2, 2.0, 0.2, 4, 0.13)) for x in (-3.9, -1.95, 0, 1.95, 3.9)]; g.posa('tr', caixa(q(0, 0, 0.3), (5.3, 0.3, 0.6), 0.15), FE, w=0.5, brill=0.25, res=0.16); [reblo(g, g.nom('r_'), q(6.5 * np.sin(a), 6.5 * np.cos(a) * K, 0.4), (0, 1, 0.01), '#7a7d88', 0.5, 0.34) for a in np.arange(6) * np.pi / 3 + 0.3]; return g

def cera(cols=BLAU):
    """Un cercle de guix i espelmes consumides."""
    g = T_('cripta', 53); g.terra(caixa((0, -1.5, 0), (15, 0.2, 18), 0.1), g.pal['terra2'], w=0, res=0.8) if False else None; R = g.rg; L = []
    for i, a in enumerate(np.arange(5) * 2 * np.pi / 5 + 0.3): p = q(9.0 * np.sin(a), 6.6 * np.cos(a)); L.append(p); g.posa(g.nom('t_'), torn([(0, -0.1), (1.9, -0.1), (1.7, 0.22), (0, 0.35)], p, ang=lambda t, r, y, i=i: 1 + 0.18 * np.sin(3 * t + i)), '#cfc7b4', w=0.42, res=0.16); h = R.uniform(0.7, 2.6); (espelma(g, p, h, 0.62, cols) if i % 2 == 0 else g.posa(g.nom('e_'), torn([(0, 0), (0.75, 0), (0.62, h * 0.6), (0, h * 0.5)], p), '#d9d2c2', w=0.5, res=0.12))
    return g

def fulles_(cols=('#6f7a35', '#8a6a2c', '#55692f', '#94532a')):
    """Fulles mortes i una branca."""
    g = T_('panta', 54); R = g.rg
    for i in range(13): x, y = R.uniform(-11, 11), R.uniform(-7.5, 7.5); a = R.uniform(0, 6.28); l = R.uniform(2.0, 3.2); d = A(np.cos(a), 0, np.sin(a)); p = q(x, y, 0.2); fulla(g, g.nom('l_'), [p, p + d * l * 0.5 + A(0, 0.5, 0), p + d * l + A(0, 0.1, 0)], R.uniform(0.7, 1.05), cols[i % len(cols)], A(-d[2], 0, d[0]), nervi=0.18, w=0.42, plec=0.25)
    B = corba([q(-8, 3.4, 0.4), q(-3, 1.4, 0.7), q(2.4, 1.8, 0.6), q(8.6, -1.6, 0.4)], pas=8); g.posa('br', tubm(B, np.linspace(0.62, 0.22, len(B)), 8), '#54432f', w=0.5); [g.posa(g.nom('b_'), tubm(corba([q(*a, 0.6), q((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.4, 0.9), q(*b, 0.4)], pas=5), 0.2, 6), '#54432f', w=0.4) for a, b in (((-3, 1.4), (-1.0, -2.6)), ((2.4, 1.8), (4.8, 4.8)))]; return g

def cercle():
    """Rotllana de bolets petits."""
    g = T_('panta', 55); R = g.rg
    for i, a in enumerate(np.linspace(0, 6.28, 12)[:-1]): rr = R.uniform(0.9, 1.1); p = q(9.0 * np.sin(a) * rr, 6.4 * np.cos(a) * rr); h = R.uniform(1.0, 2.0); r = R.uniform(0.7, 1.35); g.posa(g.nom('p_'), con(p, p + A(0.1, h, 0), 0.32, 0.26), '#c9c3a4', w=0.4, res=0.12); g.posa(g.nom('b_'), torn([(0, -0.2), (r * 0.8, -0.2), (r, 0.05), (r * 0.7, 0.5 * r), (0, 0.7 * r)], p + A(0.1, h, 0)), ('#9a4634', '#a5653c')[i % 2], w=0.48, res=0.12, pell=lambda V, N, k=i: np.where((soroll3(V * 1.5, k) > 0.24)[:, None], hexa('#e2d8bc'), hexa(('#9a4634', '#a5653c')[k % 2])))
    return g

def cendra():
    """Un foc vell: cendra, tions i un parell de brases que no s'apaguen."""
    g = T_('brasa', 56); R = g.rg; g.posa('ce', torn([(0, -0.2), (8.4, -0.2), (7.0, 0.35), (3.6, 0.8), (0, 1.0)], q(0, 0), ang=lambda a, r, y: 1 + 0.12 * np.sin(2 * a + 1) + 0.08 * np.sin(5 * a)), '#5a5052', w=0.42, res=0.25, pla=0.5, pell=lambda V, N: hexa('#4a4244') + (hexa('#786c6c') - hexa('#4a4244')) * st(-0.1, 0.25, soroll3(V * 0.5, 4))[:, None]); [g.posa(g.nom('t_'), cares(rugos(con(q(*a, 0.9), q(*b, 1.0), 1.0, 0.8), 0.14, 1.0, i), 1.2, 0.2, i), '#2a2022', w=0.55, res=0.16, pell=lambda V, N, i=i: (lambda k: hexa('#2a2022') + (hexa('#ff7a2a') - hexa('#2a2022')) * k[:, None])(st(0.24, 0.30, soroll3(V * 1.1, i + 3)))) for i, (a, b) in enumerate((((-6.4, 1.6), (0.6, -1.0)), ((-1.2, 3.0), (5.8, -0.4)), ((-2.0, -3.2), (3.4, 2.6))))]; [g.posa(g.nom('b_'), cares(ovoide(q(R.uniform(-6, 6), R.uniform(-3.5, 3.5), 0.8), (0.7, 0.5, 0.6)), 0.9, 0.3, i), ('#ff8a3a', '#3a2a2a', '#5a4a48')[i % 3], w=0.4, emet=0.6 if i % 3 == 0 else 0, res=0.12) for i in range(12)]; g.glow(q(0, 0, 1), 7, '#ff7a2a', 0.26); return g

def ferros():
    """L'espasa partida i l'elm del que va arribar abans."""
    g = T_('brasa', 57); B = base((0.92, 0, 0.38), (0, 1, 0)); M = '#7f7c80'; g.posa('fu', placa([(-0.85, 0), (0.85, 0), (0.85, 6.4), (0.2, 7.6), (-0.4, 6.6), (-0.85, 7.2)], 0.24, q(-0.6, 3.2, 0.35), B, r=0.04, bisell=0.24), M, w=0.5, brill=0.35, res=0.13, pell=taques(M, FE2, 2.0, 0.24, 5, 0.13)); p = q(-0.6, 3.2, 0.4); g.posa('gu', caixa(p, (2.3, 0.45, 0.4), 0.15, B), OR, w=0.5, brill=0.35, res=0.13); g.posa('mn', con(p, p - B[:, 1] * 3.0, 0.45, 0.4), '#4a332a', w=0.5, res=0.13); g.posa('po', esfera(p - B[:, 1] * 3.5, 0.75), OR, w=0.5, brill=0.35, res=0.13); c = q(-7.0, -3.4, 1.6); T = rot((0, 0, 1), 34) @ rot((1, 0, 0), -30); g.posa('el', treu(U(ovoide(c, (2.9, 3.1, 3.0), T), torn([(0, -3), (2.7, -3), (2.9, 0), (0, 0)], c, T), k=0.3), caixa(c + T @ A(0, 0.2, 2.8), (2.0, 0.42, 1.4), 0.1, T), caixa(c + T @ A(0, -1.6, 2.8), (0.35, 1.4, 1.4), 0.1, T)), M, w=0.65, brill=0.35, res=0.16, rev='#15100f', pell=taques(M, FE2, 2.2, 0.22, 6, 0.13)); g.posa('ei', ovoide(c, (2.4, 2.5, 2.4), T), '#120d0d', w=0, pla=1, res=0.2); g.posa('tr', placa([(0, 0), (1.5, 0.3), (1.0, 3.4), (0.2, 3.0)], 0.2, q(8.2, -2.4, 0.3), base((0.3, 0, -1), (0, 1, 0)), r=0.04), M, w=0.45, brill=0.35, res=0.12); return g

def esquerdills():
    """Trossos de cristall trencat."""
    g = T_('geoda', 58); R = g.rg; [g.posa(g.nom('g_'), gemma(q(R.uniform(-10.5, 10.5), R.uniform(-7, 7), 0.5), (np.cos(a), R.uniform(0.05, 0.5), np.sin(a)), R.uniform(1.4, 4.2), R.uniform(0.45, 1.0), 6, i), ('#8a76c4', '#6f5cac', '#a897da')[i % 3], w=0.45, brill=0.45, emet=0.08) for i, a in enumerate(R.uniform(0, 6.28, 17))]; return g

def llesca():
    """Una llesca d'àgata caiguda de la paret."""
    g = T_('geoda', 59); f = lambda a, r, y: 1 + 0.07 * np.sin(2 * a + 1) + 0.05 * np.sin(3 * a + 2); c = q(0, 0, 0.3); B = [(0, '#3d2f5c'), (1.6, '#a997d8'), (2.2, '#5a4884'), (3.4, '#b9a9e2'), (3.9, '#6a569c'), (5.2, '#8d79c0'), (5.8, '#4f3f76'), (7.2, '#7a68a8')]; g.posa('ll', torn([(0, -0.3), (7.9, -0.3), (8.2, 0.1), (7.8, 0.5), (0, 0.6)], c, ang=f), '#6a569c', w=0.55, res=0.14, brill=0.3, pell=lambda V, N: bandes(np.hypot(V[:, 0], V[:, 2]) / (1 + 0.1 * np.sin(2 * np.arctan2(V[:, 0], V[:, 2]) + 1)) + 0.5 * soroll3(V * 0.4, 3), B)); g.raya([q(x, y, 1.0) for x, y in ((-7.6, -1.0), (-3.6, 0.6), (-1.2, -0.6), (2.6, 1.0), (4.4, 4.2))], 0.4, marge=1.5); return g

def encenalls():
    """Encenalls, claus i un llapis de fuster."""
    g = T_('taller', 60); R = g.rg
    for i in range(12): x, y = R.uniform(-10, 10), R.uniform(-6.5, 6.5); a = R.uniform(0, 6.28); r = R.uniform(0.9, 1.6); n = 24; t = np.linspace(0, R.uniform(4, 8), n); C = q(x, y, 0.5 + r * 0.4); w_ = 0.55; X, Y_ = A(np.cos(a), 0, np.sin(a)), A(0, 1, 0); P = np.array([C + X * np.cos(u) * r * (1 - 0.06 * u) + Y_ * np.sin(u) * r * 0.55 * (1 - 0.06 * u) for u in t]); N_ = np.cross(X, Y_); g.posa(g.nom('e_'), graella(np.stack([P - N_ * w_, P, P + N_ * w_], 1)), '#b98f5e', w=0.42, rev='#94693f')
    [g.posa(g.nom('c_'), U(con(q(x, y, 0.3), q(x + np.cos(a) * 1.8, y + np.sin(a) * 1.8, 0.3), 0.18, 0.14), esfera(q(x, y, 0.35), 0.4)), '#8b8f9a', w=0.36, brill=0.4, res=0.09) for x, y, a in ((-7.6, 4.6, 0.4), (3.4, -5.2, 2.2), (8.8, 1.2, 1.1), (-3.0, -4.4, 5.0))]; a, b = q(-2.6, 2.2, 0.5), q(5.6, 4.4, 0.5); d = (b - a) / np.linalg.norm(b - a); g.posa('ll', con(a, b, 0.52, 0.52), '#a8432f', w=0.5, res=0.13); g.posa('lp', con(b, b + d * 1.4, 0.5, 0.06), '#d9b98a', w=0.42, res=0.1); return g

def oli():
    """Una taca d'oli amb un caragol a dins."""
    g = T_('maquina', 61); f = lambda a, r, y: 1 + 0.16 * np.sin(2 * a + 1) + 0.12 * np.sin(3 * a + 2) + 0.05 * np.sin(7 * a); g.posa('ta', torn([(0, -0.1), (8.0, -0.1), (7.8, 0.08), (0, 0.12)], q(0, 0), ang=f), '#1a1d20', w=0.4, res=0.24, brill=0.6, pell=lambda V, N: hexa('#16181b') + (hexa('#3a4450') - hexa('#16181b')) * st(0.22, 0.34, soroll3(V * (0.16, 1, 0.3), 6))[:, None]); [g.posa(g.nom('t_'), torn([(0, -0.1), (r, -0.1), (r * 0.95, 0.08), (0, 0.1)], q(x, y), ang=lambda a, r_, y_: 1 + 0.1 * np.sin(2 * a)), '#1a1d20', w=0.35, res=0.16, brill=0.5) for x, y, r in ((9.6, 4.2, 1.3), (-9.8, -3.6, 1.0), (7.8, -5.2, 0.8))]; [g.posa(g.nom('f_'), treu(placa([(r * np.cos(a), r * np.sin(a)) for a in np.radians(np.arange(0, 360, 60))], 0.5, q(x, y, 0.6), PLA, r=0.1), con(q(x, y, -1), q(x, y, 2), r * 0.5, r * 0.5)), '#8d8f9a', w=0.48, brill=0.45, res=0.12) for x, y, r in ((-2.6, 1.0, 1.5), (3.8, -1.6, 1.1))]; return g

def planol():
    """Un plànol que algú va trepitjar."""
    g = T_('taller', 62); nu, nv = 40, 30; G = np.zeros((nu, nv, 3)); c, s_ = np.cos(0.16), np.sin(0.16)
    for i in range(nu):
        for j in range(nv): u, v = (i / (nu - 1) - 0.5) * 18, (j / (nv - 1) - 0.5) * 12.5; h = 0.25 + 0.18 * np.sin(u * 0.7) + 2.2 * st(6.6, 9.4, u) ** 1.6; u2 = u - 1.6 * st(6.6, 9.4, u) ** 2; G[i, j] = q(u2 * c - v * s_, u2 * s_ + v * c, h)
    g.posa('pa', graella(G[::-1]), '#3f6286', w=0.55, rev='#c9c2ae', pla=0.4, pell=taques('#42668c', '#365675', 4.0, 0.12, 3, 0.2)); W = '#cfe0ee'; r = lambda x, y: q(x * c - y * s_, x * s_ + y * c, 0.75); li = lambda P, w=0.32: g.raya([r(*p) for p in P], w, marge=1.2, c=W, a=0.8); li([(-8, -5.2), (6, -5.2)], 0.24); li([(-8, 5.2), (6, 5.2)], 0.24); [li([(-3.4 + k * np.sin(t), k * np.cos(t)) for t in np.linspace(0, 6.28, 28)]) for k in (3.2, 1.2)]; [li([(-3.4 + np.sin(t) * 3.2, np.cos(t) * 3.2), (-3.4 + np.sin(t) * 4.1, np.cos(t) * 4.1)]) for t in np.arange(10) * 0.628]; li([(2.0, -3.4), (5.4, -3.4), (5.4, 0.2), (2.0, 0.2), (2.0, -3.4)]); li([(2.0, 2.2), (5.6, 2.2)], 0.24); li([(2.0, 3.4), (4.6, 3.4)], 0.24); return g

def rodetes():
    """Rodes i molles caigudes de la màquina."""
    g = T_('maquina', 63)
    for x, y, r, n, m in ((-4.6, 0.6, 4.4, 12, '#94743f'), (3.4, 3.4, 2.9, 9, '#6d717c'), (5.6, -3.6, 2.2, 8, '#94743f')): c = q(x, y, 0.4); G = PLA @ rot((0, 0, 1), x * 9); g.posa(g.nom('e_'), treu(placa(dentat(n, r * 0.78, r), 0.42, c, G, r=0.1), con(c - A(0, 3, 0), c + A(0, 3, 0), r * 0.26, r * 0.26), *([con(c + A(np.sin(a), 0, np.cos(a)) * r * 0.54 - A(0, 3, 0), c + A(np.sin(a), 0, np.cos(a)) * r * 0.54 + A(0, 3, 0), r * 0.13, r * 0.13) for a in np.arange(5) * 1.2566] if r > 4 else [])), m, w=0.5, brill=0.3, res=0.15, pell=taques(m, FE2, 2.2, 0.24, 5, 0.13))
    t = np.linspace(0, 6.28 * 5, 90); g.posa('mo', tubm(np.array([q(-9.4 + 0.075 * k * 2.2, -5.4 + 0.01 * k, 0) + A(0, 1.0 + 0.9 * np.sin(k), 0.9 * np.cos(k)) for k in t]), 0.2, 6), '#8b8f9a', w=0.38, brill=0.4); return g

def rotllo():
    """Una corda enrotllada."""
    g = T_('campanar', 64); [corda(g, g.nom('c_'), np.array([q((5.6 - 0.95 * k) * np.sin(t), (5.6 - 0.95 * k) * np.cos(t) * 0.95, 0.6 + 0.25 * (k == 1)) for t in np.linspace(0, 6.2, 60)]), 0.62, ('#9a845a', '#8a754e')[k % 2], w=0.4) for k in range(4)]; corda(g, 'cf', corba([q(5.6, -0.4, 0.6), q(8.2, 2.4, 0.6), q(6.4, 5.0, 0.6), q(10.2, 6.6, 0.5)], pas=10), 0.6, '#9a845a', w=0.4); return g

def plomes():
    """Plomes d'òliba i un os de la seva sopada."""
    g = T_('campanar', 65); R = g.rg
    for i in range(7): x, y, a = R.uniform(-9.5, 9.5), R.uniform(-6, 6), R.uniform(0, 6.28); l = R.uniform(3.4, 5.4); d = A(np.cos(a), 0, np.sin(a)); p = q(x, y, 0.25); C_ = ('#8f97b0', '#a9a08c', '#7c86a4')[i % 3]; fulla(g, g.nom('p_'), [p, p + d * l * 0.5 + A(0, 0.4, 0) + A(-d[2], 0, d[0]) * 0.3, p + d * l + A(0, 0.15, 0)], 0.85, C_, A(-d[2], 0, d[0]), nervi=0.2, w=0.42, plec=0.12, forma=((0, 0.10), (0.18, 0.10), (0.24, 0.7), (0.6, 1.0), (0.85, 0.7), (1, 0.05)))
    os(g, 'o', q(-3.0, 1.2, 0.4), q(1.2, 2.8, 0.4), 0.3, OS, w=0.42); return g

def petjades():
    """Petjades d'alguna cosa amb urpes."""
    g = T_('vetlla', 66, 36, 34, 17); g.posa('x', esfera((0, -40, 0), 0.1), '#000000', w=0)
    for i, (x, y) in enumerate(((-7.6, 5.4), (-2.8, 1.8), (0.4, -3.2), (6.4, -6.2))): d = rot((0, 1, 0), -38); c = q(x, y, 0); f = lambda u, w: c + d @ A(u, 0, w); g.posa(g.nom('t_'), torn([(0, -0.05), (1.6, -0.05), (1.5, 0.05), (0, 0.06)], f(0, 0.4), ang=lambda a, r, yy: 1 + 0.1 * np.sin(3 * a)), '#15211c', w=0, pla=1, res=0.14); [g.posa(g.nom('t_'), U(con(f(u, -1.2), f(u * 1.35, -2.6 + abs(u) * 0.3), 0.5, 0.42), con(f(u * 1.45, -3.0 + abs(u) * 0.3), f(u * 1.6, -3.9 + abs(u) * 0.35), 0.22, 0.04)), '#15211c', w=0, pla=1, res=0.12) for u in (-1.5, 0, 1.5)]
    return g

def manta():
    """Una manta i un sac: algú ha dormit aquí."""
    g = T_('vetlla', 67); nu, nv = 44, 26; G = np.zeros((nu, nv, 3)); c, s_ = np.cos(-0.22), np.sin(-0.22)
    for i in range(nu):
        for j in range(nv): u, v = (i / (nu - 1) - 0.5) * 19, (j / (nv - 1) - 0.5) * 11.5; h = 0.35 + 0.28 * np.sin(u * 0.8 + v * 0.4) + 0.16 * np.sin(v * 1.6 - u * 0.3); G[i, j] = q(u * c - v * s_ + 0.4 * np.sin(v), u * s_ + v * c + 0.3 * np.sin(u * 0.7), h)
    X_ = lambda V: (V[:, 0] * c + V[:, 2] * K * s_, -V[:, 0] * s_ + V[:, 2] * K * c); g.posa('ma', graella(G[::-1]), '#7a4238', w=0.55, rev='#4d2a26', pell=lambda V, N: (lambda u, v: np.where((np.abs(np.abs(u) - 6.6) < 0.75)[:, None], hexa('#b39a68'), np.where((np.abs(np.abs(u) - 4.9) < 0.35)[:, None], hexa('#3c5a58'), hexa('#74423a') * (1 + 0.12 * soroll3(V * 0.9, 4))[:, None])))(*X_(V))); return g

def pic():
    """El pic i quatre pedres de mineral."""
    g = T_('mina', 68); a, b = q(-6.6, 4.4, 0.6), q(5.4, -2.8, 0.7); d = (b - a) / np.linalg.norm(b - a); g.posa('ma', con(a, b, 0.6, 0.55), FU, w=0.5, res=0.15, pell=taques(FU, FU2, 1.6, 0.16, 4, 0.14, (2, 0.6, 2))); n = A(-d[2], 0, d[0]); g.posa('fe', tubm(np.array([b + n * u - d * 0.055 * u * u + A(0, 0.2, 0) for u in np.linspace(-5, 5, 20)]), np.interp(np.linspace(0, 1, 20), [0, 0.45, 0.55, 1], [0.12, 0.85, 0.85, 0.2]), 8), '#8b8f9a', w=0.55, brill=0.4); R = g.rg
    for i, (x, y, r) in enumerate(((-3.6, -4.0, 1.5), (-7.4, -1.4, 1.1), (3.2, 5.0, 1.4), (9.0, 3.4, 1.0))): g.posa(g.nom('p_'), cares(rugos(ovoide(q(x, y, r * 0.4), (r, r * 0.7, r)), 0.12, 1.2, i), 1.4, 0.4, i), '#5c4d40', w=0.48, res=0.15); [g.posa(g.nom('g_'), gemma(q(x + R.uniform(-0.5, 0.5) * r, y + R.uniform(-0.3, 0.3) * r, r * 0.8), (R.uniform(-0.6, 0.6), 1, R.uniform(-0.2, 0.6)), R.uniform(0.9, 1.6), 0.42, 6, i + k), '#c86fae', w=0.36, brill=0.45, emet=0.15) for k in range(2)]
    return g

def vidres():
    """Un fanal trencat: el vidre, el casquet i res més."""
    g = T_('fons', 69); R = g.rg; F = '#454b63'; c = q(-3.6, 0.4, 1.5); T = rot((0, 1, 0), 24) @ rot((0, 0, 1), 78); g.posa('cs', torn([(0, 0.6), (2.5, 0.6), (2.6, 0.95), (1.5, 1.9), (0.8, 2.4), (0.7, 3.2), (0, 3.3)], c, T), F, w=0.55, brill=0.3, res=0.15); g.posa('cb', torn([(0, -2.4), (2.1, -2.4), (2.4, -2.0), (2.0, -1.5), (0, -1.4)], c, T), F, w=0.55, brill=0.3, res=0.15); [g.posa(g.nom('v_'), con(c + T @ A(1.85 * np.sin(a), -1.6, 1.85 * np.cos(a)), c + T @ A(1.85 * np.sin(a), 0.7, 1.85 * np.cos(a)), 0.2, 0.2), F, w=0.4, res=0.12) for a in (0.4, 1.8, 3.3, 4.6)]
    for i in range(12): x, y, a = R.uniform(-1, 11), R.uniform(-5.5, 6), R.uniform(0, 6.28); r = R.uniform(0.7, 1.7); P = [(r * np.cos(a + k * 2.1 + R.uniform(-0.4, 0.4)), r * np.sin(a + k * 2.1)) for k in range(3)]; g.posa(g.nom('t_'), placa(P if (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]) > 0 else P[::-1], 0.1, q(x, y, 0.2), PLA, r=0.02), ('#7f92c4', '#5d6e9e')[i % 2], w=0.36, brill=0.6, res=0.1)
    return g

def grillo():
    """Un tros de cadena que no lliga res."""
    g = T_('fons', 70); cadena(g, 'c', corba([q(-10, 3.6, 0.3), q(-5.6, -1.2, 0.3), q(-0.6, 2.4, 0.3), q(3.8, -1.6, 0.3), q(7.0, 0.4, 0.3)], pas=10), '#5f6479', 1.25, w=0.45); g.posa('an', anella(q(9.4, 1.6, 0.4), 2.2, 0.42, (0.1, 1, 0.1)), '#5f6479', w=0.5, brill=0.35); return g

# --- damunt de les parets dels costats: l'origen és el terra de la vora de la paret i la peça queda a 24 d'alçada, cap enfora
D_ = lambda pal, s_: Peca(PAL[pal], s_, U=26, alt=34, y0=28)
O_ = A(-5.0, 24.2, 0)

def d_crani():
    g = D_('cripta', 71); crani(g, 'k', O_ + A(0, 2.4, 0), rot((0, 1, 0), 34), 0.58, '#c9bda4', w=0.65, ull=None); espelma(g, O_ + A(0.2, 4.8, -1.2), 1.6, 0.6); return g

def d_corb():
    """Un corb que espera."""
    g = D_('campanar', 72); o = O_; N_ = '#23263a'; T = rot((0, 1, 0), 42); f = lambda *v: o + T @ A(*v); g.posa('co', U(ovoide(f(0, 3.0, -0.3), (1.9, 2.3, 2.6), T @ rot((1, 0, 0), 24)), ovoide(f(0, 5.6, 1.4), (1.5, 1.45, 1.6), T), k=0.9), N_, w=0.75, res=0.15, pell=taques('#2b2f47', '#1a1c2a', 1.2, 0.1, 4, 0.14, (1, 2.0, 1))); g.posa('cu', placa([(-0.9, 0), (0.9, 0), (1.2, 3.8), (0, 4.4), (-1.2, 3.8)], 0.3, f(0, 2.4, -2.2), base(T @ A(0, -0.55, -1), T @ A(0, 1, -0.5)), r=0.1), '#1d2030', w=0.65, res=0.14); [g.posa(g.nom('a_'), placa([(-1.2, 1.2), (1.2, 1.4), (1.3, -1.6), (0.4, -4.4), (-0.6, -3.0)], 0.25, f(1.7 * e, 3.4, -0.4), base(T @ A(0, 1, 0.45), T @ A(e, 0.15, 0)), r=0.1), '#1d2030', w=0.62, res=0.14) for e in (-1, 1)]; g.posa('be', U(con(f(0, 5.5, 2.6), f(0, 5.0, 4.9), 0.72, 0.1), k=0.1), '#5a5148', w=0.6, res=0.12); [g.posa(g.nom('u_'), ovoide(f(0.95 * e, 6.0, 2.25), (0.34, 0.34, 0.34)), '#ffd27a', w=0.3, emet=1, res=0.09) for e in (-1, 1)]; [g.posa(g.nom('p_'), con(f(0.7 * e, 1.2, 0), f(0.8 * e, 0, 0.5), 0.2, 0.2), '#5a5148', w=0.4, res=0.1) for e in (-1, 1)]; return g

def d_herba():
    g = D_('panta', 73); g.n = 0
    for i, (x, z, k) in enumerate(((-1.8, 0.5, 1.0), (1.2, 1.4, 0.85), (0.4, -1.6, 1.15))):
        for j in range(5): a = (j - 2) * 0.42; l = 5.2 * k * (1 - 0.08 * abs(j - 2)); e = O_ + A(x + (j - 2) * 0.35, -0.2, z); g.posa(g.nom('h_'), tubm(corba([e, e + A(np.sin(a) * l * 0.35, l * 0.6, 0.3), e + A(np.sin(a) * l * 0.95, l * 0.96, 1.0)], pas=4), np.linspace(0.5, 0.05, 9), 5), ('#6d8a3e', '#55732f', '#83a04a')[(i + j) % 3], w=0.45)
    return g

def d_cristalls():
    g = D_('geoda', 74); [g.posa(g.nom('g_'), gemma(O_ + A(x, -0.4, z), (dx, 1, 0.2), l, r, 6, i), ('#a78df0', '#8a6cd8', '#c6b2ff')[i % 3], w=0.65, brill=0.5, emet=0.16) for i, (x, z, dx, l, r) in enumerate(((0, 0, 0.05, 7.6, 1.6), (-2.2, 0.8, -0.35, 5.2, 1.2), (2.2, 0.6, 0.4, 5.0, 1.2), (0.8, 2.2, 0.15, 3.4, 1.0)))]; g.glow(O_ + A(0, 3, 0), 7, '#b48cf5', 0.26); return g

def d_oliera():
    """Una setrill i una roda petita."""
    g = D_('taller', 75); c = O_ + A(-0.4, 0, 0.4); g.posa('se', torn([(0, 0), (1.9, 0), (2.0, 0.5), (1.7, 1.6), (0.5, 3.0), (0.35, 3.6), (0, 3.6)], c), OR, w=0.65, brill=0.5, res=0.14); g.posa('br', tub([c + A(0.2, 3.4, 0), c + A(1.6, 5.0, 0), c + A(3.6, 5.4, 0.2)], (0.32, 0.26, 0.16), k=0.1), OR, w=0.5, brill=0.5, res=0.12); g.posa('an', anella(c + A(-1.9, 1.9, 0), 0.95, 0.24, (0, 0, 1)), OR, w=0.45, brill=0.5); e = O_ + A(-2.6, 2.4, -1.8); G = rot((1, 0, 0), -18); g.posa('ro', treu(placa(dentat(9, 2.1, 2.8), 0.5, e, G, r=0.1), con(e - A(0, 0, 3), e + A(0, 0, 3), 0.8, 0.8)), '#7d8088', w=0.6, brill=0.35, res=0.14); return g

def d_gerra():
    """Una gerra esquerdada."""
    g = D_('mina', 76); c = O_; m = '#94613f'; g.posa('ge', treu(torn([(0, 0), (1.4, 0), (2.5, 1.8), (2.6, 3.2), (1.6, 4.6), (1.5, 5.2), (1.9, 5.6), (0, 5.6)], c), torn([(0, 3), (1.3, 4.4), (1.3, 6), (0, 6)], c), con(c + A(1.6, 6.2, 1.6), c + A(1.9, 4.0, 2.0), 1.1, 0.5)), m, w=0.7, res=0.15, rev='#2a1b14', pell=taques(m, '#6f452c', 1.8, 0.2, 4, 0.14)); g.raya([c + A(2.6 * np.sin(a), 2.6, 2.6 * np.cos(a)) for a in np.linspace(-1.4, 1.4, 14)], 0.4, marge=0.8, c='#e0c79a'); return g

def teranyina():
    """Teranyina de racó: l'origen és el racó de dalt a l'esquerra, a peu de paret."""
    g = Peca(PAL['cripta'], 77, U=60, alt=44, y0=22); g.posa('x', esfera((0, -60, 0), 0.1), '#000000', w=0); f = lambda a, r: ((r * np.cos(a)), (r * np.sin(a)))
    P = lambda x, y: (lambda t: A(x, 20 * (1 - t) ** 1.6 + 0.3, 0) + A(0, 0, y / K))(min(1, np.hypot(x, y) / 24)); g.tela = [[P(*f(a, r)) for r in np.linspace(0, R_, 14)] for a, R_ in zip(np.radians((2, 20, 40, 60, 80, 90)), (24, 22, 19, 20, 22, 24))]; return g

def nenufars():
    """Un toll amb nenúfars. Dos han florit: algú s'hi deu haver fixat, perquè no n'hi ha cap de trepitjat."""
    g = T_('panta', 71); R = g.rg; g.posa('ai', torn([(0, -0.06), (11.4, -0.06), (11.0, 0.07), (0, 0.09)], q(0, 0, 0), ang=lambda a, r, y: 1 + 0.13 * np.sin(3 * a + 0.6) + 0.07 * np.sin(5 * a + 2)), '#1b2f30', w=0.34, pla=0.85, res=0.2, pell=lambda V, N: hexa('#1b2f30') + (hexa('#2e4c47') - hexa('#1b2f30')) * st(0.0, 0.5, soroll3(V * (0.2, 1, 0.8), 4))[:, None])
    for i, (x, y, r_, a, fl) in enumerate(((-5.4, -1.6, 2.6, 0.6, True), (-1.0, 2.6, 2.1, 2.4, False), (3.4, -2.4, 2.9, 4.0, False), (6.4, 2.2, 1.8, 1.2, True), (-7.2, 3.0, 1.5, 5.2, False), (0.6, -4.4, 1.6, 3.0, False))):
        an = np.linspace(a + 0.32, a + 6.28 - 0.32, 15); P = np.r_[[(0.0, 0.0)], np.c_[np.cos(an) * r_, np.sin(an) * r_]]; c = ('#5f8a48', '#6d9450', '#557d44')[i % 3]; o = q(x, y, 0.22); g.posa(g.nom('n_'), placa(P, 0.18, o, PLA, r=0.06), c, w=0.5, res=0.1, pell=taques(c, '#3f6038', 1.5, 0.2, i, 0.14)); [g.raya([o + A(0, 0.2, 0), o + A(np.cos(t) * r_ * 0.8, 0.2, -np.sin(t) * r_ * 0.8)], 0.16, marge=0.5, c='#33502f', a=0.7) for t in an[2::3]]
        if fl:
            f0 = o + A(0.3 * r_, 0.3, 0.1)
            for j in range(7): t = 2 * np.pi * j / 7; d = A(np.cos(t), 0.55, np.sin(t)); fulla(g, g.nom('f_'), [f0, f0 + d * 0.75, f0 + d * 1.45 + A(0, 0.2, 0)], 0.5, ('#e9e2d3', '#d9c9d6')[j % 2], A(-np.sin(t), 0, np.cos(t)), nervi=0, w=0.34, plec=0.2)
            g.posa(g.nom('f_'), esfera(f0 + A(0, 0.6, 0), 0.4), '#e9c35a', w=0.3, res=0.06)
    for x, y, l in ((-2.6, -0.4, 3.4), (2.0, 0.9, 2.6), (5.0, -0.2, 1.8)): g.raya([q(x - l / 2, y, 0.12), q(x + l / 2, y, 0.12)], 0.2, marge=0.5, c='#8fbfae', a=0.6)
    return g

def canyes_t():
    """Canyes trencades i trepitjades: per aquí hi ha passat alguna cosa grossa, i tenia pressa."""
    g = T_('panta', 72); R = g.rg
    for i in range(10):
        x, y = R.uniform(-8.5, 8.5), R.uniform(-5.5, 5.5); a = R.uniform(-0.45, 0.45) + (1.25 if i % 4 == 0 else 0.0); l = R.uniform(8.0, 13.0); d = A(np.cos(a), 0, np.sin(a)); p = q(x, y, 0.3) - d * l / 2; c = ('#8a9652', '#a9a868', '#62743c')[i % 3]; C = corba([p, p + d * l * 0.5 + A(0, 0.35, 0) + A(-d[2], 0, d[0]) * R.uniform(-0.6, 0.6), p + d * l], pas=5)
        g.posa(g.nom('c_'), tubm(C, np.linspace(0.36, 0.2, len(C)), 6), c, w=0.45, res=0.1)
        for u in (0.3, 0.62): g.raya([C[int(u * (len(C) - 1))] + A(0, 0.3, 0.3), C[int(u * (len(C) - 1))] + A(0, -0.3, -0.3)], 0.2, marge=0.5)
        if i % 3 == 0: e = C[-1]; g.posa(g.nom('p_'), con(e - d * 2.6, e - d * 0.4, 0.62, 0.55), '#6a4630', w=0.5, res=0.09, pell=taques('#70492f', '#3f2a1f', 0.6, 0.2, i, 0.1)); g.posa(g.nom('p_'), con(e - d * 0.4, e + d * 0.7, 0.12, 0.05), c, w=0.3, res=0.07)
        if i % 2: m = C[len(C) // 3]; s_ = 1 if i % 4 == 1 else -1; fulla(g, g.nom('l_'), [m, m + d * 2.0 + A(-d[2], 0, d[0]) * 1.6 * s_ + A(0, 0.3, 0), m + d * 4.4 + A(-d[2], 0, d[0]) * 2.6 * s_], 0.5, c, A(0, 1, 0), nervi=0.12, w=0.36, plec=0.2)
    return g

def raspa():
    """La raspa d'un peix gros i quatre escates. Algú ha sopat aquí, i no ha fet servir plat."""
    g = T_('panta', 73); R = g.rg; T = rot((0, 1, 0), -22); f = lambda u, v, h=0.35: q(0, 0, 0) + T @ A(u, h, v); on = lambda u: 0.5 * np.sin(u * 0.45)
    g.posa('es', tubm(np.array([f(u, on(u)) for u in np.linspace(-7.6, 5.2, 16)]), 0.3, 6), OS, w=0.42, res=0.09)
    for i, u in enumerate(np.linspace(-5.6, 3.8, 10)):
        l = 3.0 - 0.26 * abs(i - 6)
        for s_ in (-1, 1): g.posa(g.nom('r_'), tubm(corba([f(u, on(u)), f(u - 0.6, on(u) + s_ * l * 0.6, 0.6), f(u - 1.4, on(u) + s_ * l, 0.3)], pas=4), np.linspace(0.19, 0.06, 9), 5), OS, w=0.34, res=0.08)
    c = f(6.6, on(5.2), 0.75); g.posa('cap', treu(ovoide(c, (2.2, 0.95, 1.5), T), ovoide(f(8.3, on(5.2) + 0.2, 0.5), (1.2, 0.5, 0.36), T), k=0.15), OS, w=0.55, res=0.08, rev='#3a342c'); g.posa('ull', esfera(f(6.3, on(5.2) - 0.35, 1.5), 0.42), '#1c1814', w=0, pla=1, res=0.06, ombra=0)
    g.posa('cua', placa([(0, 0), (-2.6, 1.9), (-1.7, 0), (-2.6, -1.9)], 0.16, f(-7.4, on(-7.6), 0.3), T @ PLA, r=0.04), '#a89c84', w=0.42, res=0.07); [g.raya([f(-7.6, on(-7.6), 0.5), f(-9.6, on(-7.6) + v, 0.5)], 0.16, marge=0.5) for v in (-1.2, 0, 1.2)]
    for i in range(7): x, y = R.uniform(-9, 9), R.uniform(-6, 6); g.posa(g.nom('e_'), torn([(0, -0.05), (0.55, -0.05), (0.5, 0.07), (0, 0.1)], q(x, y, 0.1)), ('#9eaaa3', '#c3cbc4', '#7f8f8a')[i % 3], w=0.26, res=0.06, brill=0.6)
    return g

def closques():
    """Closques buides de cargol. Són les cases que van deixar per una de més grossa."""
    g = T_('panta', 74); R = g.rg
    for i, (x, y, r_, a) in enumerate(((-6.4, -1.4, 2.3, 0.4), (-1.0, 3.0, 1.7, 2.6), (3.6, -2.6, 2.6, 4.4), (7.0, 2.4, 1.5, 1.4), (0.8, -0.6, 1.2, 5.6))):
        c1 = ('#b59a6a', '#8f7a56', '#c4ad7e')[i % 3]; c = q(x, y, r_ * 0.62); T = rot((0, 1, 0), np.degrees(a)) @ rot((0, 0, 1), 18); g.posa(g.nom('k_'), rugos(U(ovoide(c, (r_, r_ * 0.66, r_ * 0.9), T), ovoide(c + T @ A(r_ * 0.85, -r_ * 0.2, 0), (r_ * 0.62, r_ * 0.46, r_ * 0.6), T), k=0.5), 0.04, 0.8, i), c1, w=0.62, res=0.08, pell=taques(c1, '#6a573e', 0.9, 0.22, i, 0.12, (0.4, 2.0, 0.4)))
        g.raya([c + T @ A(r_ * 0.9 * (1 - u) * np.cos(u * 11.0), r_ * 0.66 * (0.35 + 0.65 * u), r_ * 0.9 * (1 - u) * np.sin(u * 11.0)) * 1.0 for u in np.linspace(0.0, 0.9, 30)], 0.26, marge=0.8)
        g.posa(g.nom('k_'), ovoide(c + T @ A(r_ * 1.32, -r_ * 0.22, 0), (r_ * 0.2, r_ * 0.34, r_ * 0.42), T), '#221a14', w=0, pla=1, res=0.06, ombra=0)
    for i in range(5): x, y = R.uniform(-9, 9), R.uniform(-5.5, 5.5); g.posa(g.nom('t_'), placa([(-0.7, -0.3), (0.6, -0.5), (0.8, 0.3), (-0.2, 0.6)], 0.14, q(x, y, 0.1), rot((0, 1, 0), R.uniform(0, 180)) @ PLA, r=0.04), '#c4ad7e', w=0.3, res=0.06)
    return g

def rotllana():
    """Una rotllana de bolets que fan llum. Diuen que no s'hi ha d'entrar. Al mig hi ha una sabata."""
    g = T_('panta', 75, 40, 34, 17); R = g.rg
    for i in range(11):
        t = 2 * np.pi * i / 11 + R.uniform(-0.12, 0.12); r_ = 9.2 * R.uniform(0.92, 1.06); p = q(np.cos(t) * r_, np.sin(t) * r_ * 0.86, 0); h = R.uniform(1.3, 2.4); k = R.uniform(0.75, 1.15); d = A(R.uniform(-0.2, 0.2), 1, R.uniform(-0.1, 0.2)); d /= np.linalg.norm(d); e = p + d * h
        g.posa(g.nom('t_'), con(p, e, 0.3 * k, 0.24 * k), '#d8cfae', w=0.4, res=0.07); g.posa(g.nom('k_'), torn([(0, 0.0), (1.25 * k, -0.25 * k), (1.3 * k, 0.05 * k), (0.75 * k, 0.75 * k), (0, 0.95 * k)], e, base(d), suau=False), '#c9e07a', w=0.5, res=0.07, emet=0.3, pell=lambda V, N, e=e, k=k: hexa('#93bb4c') + (hexa('#e6f8a4') - hexa('#93bb4c')) * st(0.2, 1.2, np.linalg.norm(V - e, axis=1) / k)[:, None]); g.glow(e, 2.6 * k, '#b7f26a', 0.3)
    T = rot((0, 1, 0), 30) @ rot((0, 0, 1), 78); c = q(0.6, -0.4, 0.9); g.posa('sb', rugos(U(ovoide(c, (2.6, 0.95, 1.1), rot((0, 1, 0), 30)), con(c + A(-1.6, 0.2, 0.7), c + A(-1.9, 1.9, 0.9), 1.0, 1.05), k=0.6), 0.05, 0.7, 3), '#5a4433', w=0.6, res=0.08, pell=taques('#604a37', '#33271e', 0.8, 0.22, 4, 0.12)); g.posa('sf', ovoide(c + A(-1.9, 1.95, 0.9), (0.8, 0.2, 0.8)), '#1c1512', w=0, pla=1, res=0.06, ombra=0)
    return g

def carbo_t():
    """Carbó vessat: els bocins i la pols negra que deixen."""
    g = T_('brasa', 71); R = g.rg; f = lambda a, r, y: 1 + 0.2 * np.sin(2 * a + 1) + 0.12 * np.sin(3 * a + 2) + 0.06 * np.sin(7 * a)
    g.posa('po', torn([(0, -0.1), (9.0, -0.1), (8.6, 0.08), (0, 0.12)], q(0, 0), ang=f), '#221f24', w=0, res=0.24, pla=0.8, pell=lambda V, N: hexa('#1d1a1f') + (hexa('#3b353a') - hexa('#1d1a1f')) * st(0.0, 0.4, soroll3(V * 0.4, 6))[:, None])
    for i in range(17): x, y = R.uniform(-9, 9) * (0.35 + 0.65 * R.random()), R.uniform(-5.4, 5.4) * (0.35 + 0.65 * R.random()); r = R.uniform(0.6, 1.4); g.posa(g.nom('c_'), cares(ovoide(q(x, y, r * 0.45), (r, r * 0.7, r * 0.85), rot((0, 1, 0), R.uniform(0, 180))), 1.0, 0.4, i, bloc=True), '#2c2a31', w=0.45, brill=0.12, res=0.12, pell=taques('#3d3a44', '#211f26', 1.2, 0.2, i))
    return g

def claus_t():
    """Claus forjats, una ferradura i dues baules: el que cau de l'enclusa i ningú no recull."""
    g = T_('brasa', 72); R = g.rg; M = '#8d8f9a'
    for i in range(9): x, y, a = R.uniform(-10, 10), R.uniform(-6, 6), R.uniform(0, 6.28); l = R.uniform(2.4, 3.6); p = q(x, y, 0.3); d = A(np.cos(a), 0, np.sin(a) / K) * l; c = M if i % 3 else '#7d4f3a'; g.posa(g.nom('n_'), con(p, p + d, 0.3, 0.07), c, w=0.4, brill=0.4, res=0.09); g.posa(g.nom('n_'), ovoide(p, (0.55, 0.32, 0.55)), c, w=0.4, brill=0.4, res=0.09)
    P = [q(-3.4 + 2.5 * np.cos(t), 1.6 + 3.0 * np.sin(t), 0.4) for t in np.linspace(-0.9, np.pi + 0.9, 22)]; g.posa('fe', tubm(P, 0.52, 7), '#6f6c76', w=0.5, brill=0.4, pell=taques('#77747e', '#7d4f3a', 1.2, 0.25, 4, 0.16))
    for t in (0.1, 0.8, 1.57, 2.34, 3.04): g.posa(g.nom('f_'), ovoide(q(-3.4 + 2.5 * np.cos(t), 1.6 + 3.0 * np.sin(t), 0.9), (0.2, 0.1, 0.2)), '#17151a', w=0, pla=1, res=0.06, ombra=0)
    for i, (x, y, a) in enumerate(((6.0, -2.6, 0.3), (8.0, -1.9, 1.2))): g.posa(g.nom('b_'), anella(q(x, y, 0.3), 1.2, 0.28, (0.12 * i, 1, 0.1), (1, 0.62)), M, w=0.42, brill=0.4)
    return g

FA = dict(carbo_t=carbo_t, claus_t=claus_t, nenufars=nenufars, canyes_t=canyes_t, raspa=raspa, closques=closques, rotllana=rotllana, ossos=ossos, claveguera=claveguera, cera=cera, cera_f=lambda: cera(FRED), fulles=fulles_, cercle=cercle, cendra=cendra, ferros=ferros, esquerdills=esquerdills, llesca=llesca, encenalls=encenalls, oli=oli, planol=planol, rodetes=rodetes, rotllo=rotllo, plomes=plomes, petjades=petjades, manta=manta, pic=pic, vidres=vidres, grillo=grillo, d_crani=d_crani, d_corb=d_corb, d_herba=d_herba, d_cristalls=d_cristalls, d_oliera=d_oliera, d_gerra=d_gerra)
def fes(v): return FA[v]()
NOMS = {'terra_carbo': 'carbo_t', 'terra_claus': 'claus_t', 'terra_nenufars': 'nenufars', 'terra_canyes': 'canyes_t', 'terra_raspa': 'raspa', 'terra_closques': 'closques', 'terra_rotllana': 'rotllana', 'terra_ossos': 'ossos', 'terra_claveguera': 'claveguera', 'terra_cera': 'cera', 'terra_cera_f': 'cera_f', 'terra_fulles': 'fulles', 'terra_cercle': 'cercle', 'terra_cendra': 'cendra', 'terra_ferros': 'ferros', 'terra_esquerdills': 'esquerdills', 'terra_llesca': 'llesca', 'terra_encenalls': 'encenalls', 'terra_oli': 'oli', 'terra_planol': 'planol', 'terra_rodetes': 'rodetes', 'terra_rotllo': 'rotllo', 'terra_plomes': 'plomes', 'terra_petjades': 'petjades', 'terra_manta': 'manta', 'terra_pic': 'pic', 'terra_vidres': 'vidres', 'terra_grillo': 'grillo', 'dalt_crani': 'd_crani', 'dalt_corb': 'd_corb', 'dalt_herba': 'd_herba', 'dalt_cristalls': 'd_cristalls', 'dalt_oliera': 'd_oliera', 'dalt_gerra': 'd_gerra'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
