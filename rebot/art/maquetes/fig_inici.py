# L'escena d'inici: la cambra dels fanalers, vista de cara i amb perspectiva. Unitats: 200 d'ample; l'heroi trepitja (0, 0, 0).
# La porta es fa a part, perquè canvia amb el lloc triat, i encaixa al mateix lloc de la mateixa escena.
from sala import *
import sala, fig_portes, fig_hort, fig_eixam
from fig_sales import PAL
from fig_portes import espelma, BLAU, CALID, FRED
from fig_guarnits import FE, FE2, OR, FU, FU2, fe, fusta

PARET, KP = -150.0, 4.7   # on és la paret del fons i quant s'engrandeix la porta

class Escena(Peca):
    def __init__(s, U=200, alt=380, y0=240, px=9):
        s.pal, s.llav, s.rg, s.n, s.calma = PAL['inici'], 5, np.random.default_rng(5), 0, 0.0
        Figura.__init__(s, gir=0, cap=13, D=420, px=px, U=U, alt=alt, y0=y0, llum=(0.34, 0.80, 0.52), fi=0.5); s.L = s.R @ s.L; s.salt = 1.0
    def encasta(s, g, k, o):
        """Hi posa una altra maqueta, engrandida k vegades i amb l'origen a o."""
        o = np.asarray(o, float)
        for p in g.P: s.P.append({**p, 'm': Malla(p['m'].V * k + o, p['m'].F, p['m'].N, p['m'].C), 'w': p['w'] * min(k, 1.9), 'nom': 'x_' + p['nom']})
        for t in g.T: s.T.append({**t, 'P': np.asarray(t['P'], float) * k + o, 'w': t['w'] * k * 0.8, 'marge': t.get('marge', 0.5) * k})
        for f in g.fan: s.fan.append({**f, 'p': f['p'] * k + o, 'r': f['r'] * k})
        for h in g.halo: s.halo.append({**h, 'p': np.asarray(h['p'], float) * k + o, 'r': h['r'] * k * 0.78})

def bloc(g, c, h, sd, mo=None, w=1.0, inc=1.0, tall=0.9, col=None, res=1.3):
    R = np.random.default_rng(sd); a, b = col or g.pedra(R.random()); T = rot((0, 1, 0), R.uniform(-inc, inc)) @ rot((0, 0, 1), R.uniform(-inc, inc) * 0.5); f0 = taques(a, b, 12.0, 0.2, sd, 0.16); g.posa(g.nom('w_'), cares(rugos(caixa(c, h, 2.2, T), 0.5, 7.0, sd), 9.0, tall, sd, bloc=True), a, w=w, res=res, pell=f0)

def fons():
    """La cambra: paret de carreus, banc de treball, armer, una tarima rodona i dos pilars foscos a primer terme."""
    g = Escena(); R = g.rg; p = g.pal; T = '#6b4f38', '#483425'
    # terra de lloses
    g.posa('t0', caixa((0, -8, -20), (230, 2, 260), 0.5), p['fang'], w=0, res=6)
    z = PARET - 4
    while z < 190:
        h = R.uniform(30, 40); x = -190 - R.uniform(0, 40)
        while x < 190:
            w = R.uniform(38, 66); lim = 120 * (420 - z) / 420 + 30
            if abs(x + w / 2) < lim + 40 and np.hypot(max(abs(x + w / 2) - w / 2, 0), z + h / 2) > 40 or z > 40: P = A((x, z), (x + w, z), (x + w, z + h), (x, z + h)) + R.uniform(-1.6, 1.6, (4, 2)); a, b = g.tons(); sd = int(R.integers(999)); c = P.mean(0); g.posa(g.nom('t_'), rugos(placa(np.c_[P[:, 0] - c[0], -(P[:, 1] - c[1])] * 0.975, 2.4, (c[0], -5.6 + R.uniform(-0.6, 0.4), c[1]), rot((1, 0, 0), R.uniform(-0.8, 0.8)) @ PLA, r=0.9), 0.3, 6, sd), a, w=0.7, res=1.2, tinta=p['junt'], ta=0.8, pell=taques(a, b, 13, 0.18, sd, 0.18))
            x += w
        z += h
    # tarima rodona amb un anell gravat
    a, b = g.pedra(0.9)
    for i in range(14): t0, t1 = i * 2 * np.pi / 14 + 0.02, (i + 1) * 2 * np.pi / 14 - 0.02; t = np.linspace(t0, t1, 8); Q = np.r_[np.c_[np.sin(t) * 57, np.cos(t) * 57], np.c_[np.sin(t[::-1]) * 41, np.cos(t[::-1]) * 41]]; c = Q.mean(0); a, b = g.pedra(R.random()); sd = int(R.integers(999)); g.posa(g.nom('t_'), cares(rugos(placa(np.c_[Q[:, 0] - c[0], -(Q[:, 1] - c[1])], 3.4, (c[0], -3.0, c[1]), PLA, r=0.9), 0.25, 5, sd), 7, 0.5, sd, bloc=True), a, w=0.85, res=0.9, pell=taques(a, b, 9, 0.2, sd, 0.16))
    a, b = g.pedra(0.6); g.posa('td', rugos(torn([(0, -6), (40, -6), (40.4, -0.6), (39.8, 0), (0, 0)], (0, 0, 0)), 0.2, 6, 3), a, w=0.85, res=1.1, pell=taques(a, b, 12, 0.2, 9, 0.18)); [g.raya([(r * np.sin(t), 0.4, r * np.cos(t)) for t in np.linspace(0, 6.283, 90)], w, marge=2, c='#c79a4e', a=0.55) for r, w in ((36.5, 0.9), (33.6, 0.5))]; [g.raya([(r * np.sin(t), 0.4, r * np.cos(t)) for r in np.linspace(28 if i % 2 else 24, 33.4, 6)], 0.6 if i % 2 else 1.1, marge=2, c='#c79a4e', a=0.5) for i, t in enumerate(np.arange(16) * np.pi / 8)]
    # paret del fons
    y, fila = -8.0, 0
    while y < 330:
        h = R.uniform(25, 31); x = -170 - (fila % 2) * 22 - R.uniform(0, 10)
        while x < 170: w = R.uniform(38, 62); (bloc(g, A(x + w / 2, y + h / 2, PARET - 7 + R.uniform(-1.2, 1.2)), A(w / 2 - 0.5, h / 2 - 0.5, 9), int(R.integers(999)), w=0.95) if not (abs(x + w / 2) < 38 and y < 100) else None); x += w
        y += h; fila += 1
    g.posa('w0', caixa((0, 150, PARET - 14), (190, 170, 4), 0.5), '#0c0a0e', w=0, res=8)
    for i in range(3): bloc(g, A(0, -5.4 + 3.2 * i, PARET + 32 - 10 * i), A(80 - 7 * i, 3.4, 9), 40 + i, w=0.9, inc=0.3, tall=0.5)   # graons
    # parets dels costats, en fuga
    for q in (-1, 1):
        y = -8.0
        while y < 330:
            h = R.uniform(25, 31); z = PARET - 6
            while z < -20: w = R.uniform(40, 60); bloc(g, A(140 * q, y + h / 2, z + w / 2), A(8, h / 2 - 0.5, w / 2 - 0.5), int(R.integers(999)), w=0.9); z += w
            y += h
    # banc de treball, a l'esquerra
    fu = lambda m, col=T[0], eix=(3, 0.5, 0.5), w=0.85, res=0.6, s_=4: g.posa(g.nom('b_'), m, col, w=w, res=res, pell=taques(col, T[1], 7, 0.16, s_, 0.14, eix)); o = A(-98, 0, PARET + 34)
    fu(cares(rugos(caixa(o + A(0, 39, 0), (39, 2.4, 15), 0.8), 0.25, 5, 3), 6, 0.5, 3, bloc=True), eix=(3.4, 0.5, 0.6)); [fu(cares(rugos(caixa(o + A(x, 15, z), (3.0, 23, 3.0), 0.8), 0.25, 5, 4), 6, 0.4, 4, bloc=True), eix=(0.5, 3, 0.5), s_=int(x)) for x in (-34, 34) for z in (-11, 11)]; fu(rugos(caixa(o + A(0, 6, 0), (33, 1.6, 11), 0.6), 0.2, 5, 5), T[1])
    L = lambda x, z, k, cols, y=41.4: fig_portes.llanterna(g, g.nom('l_'), o + A(x, y + 3.5 * k, z), rot((0, 1, 0), 20 * x), k, '#5d5a58', cols, 0.7, w=0.8, ansa=True); L(-9, 1, 2.6, CALID); L(24, -6, 1.9, CALID)
    c = o + A(10, 41.8, 6); nu, nv = 30, 20; G = np.zeros((nu, nv, 3))   # el mapa
    for i in range(nu):
        for j in range(nv): u, v = i / (nu - 1) - 0.5, j / (nv - 1) - 0.5; G[i, j] = c + A(u * 30, 0.4 + 5.0 * st(0.36, 0.5, abs(u)) ** 1.5 + 0.4 * np.sin(u * 9 + v * 3), v * 17 + u * 2)
    g.posa('ma', graella(G[::-1]), '#cdb98e', w=0.7, rev='#a89468', pell=taques('#cdb98e', '#a98f62', 7, 0.2, 5, 0.18)); g.raya([c + A(u * 22, 1.4, 4 * np.sin(u * 7) + u * 3) for u in np.linspace(-0.45, 0.4, 20)], 0.7, marge=2, c='#7a3a28', a=0.8)
    for x, z, r, h, col in ((1, -9, 3.4, 11, '#4f7a78'), (9, -10, 2.8, 8, '#8a5a3a'), (-18, -6, 3.0, 12, '#6a5a80'), (15.5, -9, 2.4, 10, '#6a5a80')): g.posa(g.nom('v_'), torn([(0, 0), (r * 0.9, 0), (r, 1), (r, h * 0.62), (r * 0.5, h * 0.8), (r * 0.5, h), (0, h)], o + A(x, 41.4, z)), col, w=0.75, brill=0.45, res=0.4)
    crani(g, 'cr', o + A(-9, 13.2, 6), rot((0, 1, 0), 28), 1.25, '#b9ad96', w=0.9, ull=None); bloc(g, o + A(12, 13.6, 2), A(9, 6, 7), 77, w=0.85, col=T, res=0.8)
    for k in range(3): g.posa(g.nom('ll_'), caixa(o + A(29 - k, 42.6 + 2.2 * k, 7 - k), (6.4 - 0.5 * k, 1.0, 4.4), 0.3, rot((0, 1, 0), 8 * k - 6)), ('#6b3a34', '#3c5160', '#7a6a3e')[k], w=0.65, res=0.4)
    # armer, a la dreta
    o = A(96, 0, PARET + 26); [fu(cares(rugos(caixa(o + A(x, 34, 0), (2.8, 42, 3.4), 0.8), 0.25, 5, 6), 6, 0.4, 6, bloc=True), eix=(0.5, 3, 0.5), s_=int(x) + 90) for x in (-32, 32)]; [fu(cares(rugos(caixa(o + A(0, y, 1.5), (36, 2.6, 2.6), 0.8), 0.25, 5, 7), 6, 0.4, 7, bloc=True), eix=(3, 0.5, 0.5), s_=int(y)) for y in (22, 62)]; M = '#7d808b'
    ac = dict(w=0.75, brill=0.45, res=0.4, pell=taques(M, FE2, 7, 0.28, 5, 0.13))
    g.posa('a1', con(o + A(-15, -4, 8), o + A(-17, 92, 5), 1.5, 1.3), FU, **fusta(5, (0.5, 3, 0.5))); g.posa('a2', placa([(-1, 0), (1, 0), (4.0, 5), (0, 17), (-4.0, 5)], 0.9, o + A(-17, 91, 5), r=0.2, bisell=0.8), M, **ac)   # llança
    g.posa('b1', con(o + A(-4, -4, 9), o + A(-3, 60, 6), 1.8, 1.6), FU, **fusta(6, (0.5, 3, 0.5))); g.posa('b2', placa([(1, -9), (14, -12), (17, 0), (14, 12), (1, 8)], 1.3, o + A(-3, 60, 6), r=0.3, bisell=1.2), M, **ac); g.posa('b3', placa([(-1, -8), (-13, -11), (-16, 0), (-13, 11), (-1, 8)][::-1], 1.3, o + A(-3, 60, 6), r=0.3, bisell=1.2), M, **ac)   # destral
    g.posa('c1', placa([(-3.4, 0), (3.4, 0), (3.0, 44), (0, 51), (-3.0, 44)], 0.8, o + A(15, 11, 8), rot((0, 0, 1), 3), r=0.2, bisell=0.7), M, **ac); g.posa('c2', caixa(o + A(15, 60, 8), (9, 1.6, 1.8), 0.6), OR, w=0.75, brill=0.4, res=0.4) if False else None; g.posa('c2', caixa(o + A(15.2, 9.6, 8.4), (9, 1.7, 1.9), 0.6), OR, w=0.75, brill=0.4, res=0.4); g.posa('c3', con(o + A(15.4, 8, 8.6), o + A(15.8, -4, 9), 1.5, 1.7), '#4a332a', w=0.7, res=0.4)   # espasa
    c = o + A(8, 0, 34); g.posa('br', torn([(0, -4), (10.5, -4), (12.6, 6), (13.0, 11), (12.4, 17), (10.6, 26), (0, 26)], c), T[0], w=0.95, res=0.55, pell=taques(T[0], T[1], 6, 0.16, 8, 0.14, (0.4, 3.2, 0.4))); [g.posa(g.nom('br'), aro(c + A(0, y, 0), r - 0.4, r + 0.5, 1.2), FE, w=0.7, brill=0.35, res=0.4) for y, r in ((1.5, 12.1), (20.5, 12.0))]; g.posa('bt', torn([(0, 0), (9.6, 0), (9.6, 0.6), (0, 0.6)], c + A(0, 25.4, 0)), T[1], w=0.6, res=0.5)
    # pilars de primer terme amb arrels, i runa al peu
    D1 = ('#2e2a33', '#221f27')
    for q in (-1, 1):
        y = -8
        for i in range(12): h = R.uniform(24, 32); bloc(g, A((101 + (4 if i == 0 else 0) * -1) * q, y + h / 2, 22), A(16 + R.uniform(-1.2, 1.2) + (4 if i == 0 else 0), h / 2 - 0.4, 14), 300 + i + 20 * (q > 0), w=1.2, col=D1, res=1.2); y += h
        for k in range(4): x0 = (88 + 5 * k) * q; Pp = corba([(x0 + R.uniform(-2, 2), 260, 37), (x0 - 3 * q, 200 - 14 * k, 38), (x0 + 3 * q, 140 - 16 * k, 38.5), (x0 - 2 * q, 90 - 18 * k, 38), (x0 + 1 * q, 60 - 18 * k, 37.5)], pas=10); g.posa(g.nom('r_'), tubm(Pp, np.linspace(2.4, 0.5, len(Pp)), 9), '#2a2320', w=0.9)
        for x, z, r in ((80, 44, 7), (68, 54, 4.2), (90, 58, 5.4), (62, 40, 2.8)): sd = int(R.integers(999)); g.posa(g.nom('p_'), cares(rugos(ovoide((x * q + R.uniform(-3, 3), -3 + r * 0.5, z), (r, r * 0.8, r)), 0.5, 5, sd), 5, 0.9, sd), '#3a3640', w=0.95, res=0.7, pell=taques('#3f3b45', '#2c2932', 6, 0.2, sd, 0.14))
    g.fanal(A(0, 60, 60), '#ffb870', 0.25, 90); return g

def porta(k):
    Peca.CAP = 13
    try: d = fig_hort.porta() if k == 'vila' else fig_eixam.porta() if k == 'eixam' else getattr(fig_portes, 'porta_' + k)()
    finally: Peca.CAP = 45
    g = Escena(alt=230, y0=200); g.encasta(d, KP, A(0, 4.4, PARET + 6)); return g

def fanal():
    """El fanal que penja de la volta, amb un tros de cadena."""
    g = Figura(gir=-14, cap=-4, D=150, px=22, U=40, alt=60, y0=52, llum=(0.4, 0.8, 0.5)); fig_portes.llanterna(g, 'l', (0, 11, 0), np.eye(3), 2.3, '#4a4852', CALID, 1.0, posts=6, w=1.0); cadena(g, 'c', [(0, 25.6, 0), (0, 51, 0)], '#4a4852', 3.0, w=0.8); return g

def fes(v): return fons() if v == 'fons' else fanal() if v == 'fanal' else porta(v)
NOMS = {'inici_fons': 'fons', 'inici_fanal': 'fanal', 'inici_cripta': 'cripta', 'inici_torre': 'torre', 'inici_vetlla': 'vetlla', 'inici_pou': 'pou', 'inici_mina': 'mina', 'inici_vila': 'vila', 'inici_eixam': 'eixam'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
