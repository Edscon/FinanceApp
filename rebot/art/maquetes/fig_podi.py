# El podi de l'Arena, que surt a dalt del rànquing: tres pedres al mig del clot, de nit, amb la grada plena al darrere. A sobre hi van els tres herois de la
# setmana (els posa el joc), i a la cara de cada pedra, el nom i el temps: per això són llises.
from fig_botiga import *
import fig_arena, fig_camp

ferp = lambda s, a='#5f646e', b='#33343e': taques(a, b, 4, 0.24, s, 0.16)
ALTS = {-1: 17.0, 0: 27.0, 1: 14.0}

def pedestal(g, q, x, h, w, s):
    """Una pedra amb sòcol i cornisa. La del mig porta el drap dels senyors; la de l'esquerra, una planxa de ferro; la de la dreta, res."""
    p = lambda c, m, i, col=('#7c6c62', '#493c3a'): g.posa(g.nom('pd_'), cares(rugos(caixa(c, m, 0.7, rot((0, 1, 0), (0.8, -0.6, 0.5)[i % 3])), 0.24, 3.0, s + i), 3.6, 0.36, s + i, bloc=True), col[0], w=1.1, res=0.4, pell=taques(col[0], col[1], 5, 0.2, s + i, 0.18))
    z = 14.0; d = 11.0
    p((x, 1.6, z), (w + 2.4, 2.4, d + 2.4), 0); p((x, h / 2 + 0.4, z), (w, h / 2 - 1.4, d), 1); p((x, h - 1.7, z), (w + 1.7, 1.7, d + 1.7), 2, ('#8d7c6e', '#55463f'))
    if q == 0:
        nx, ny = 26, 16; G = np.zeros((nx, ny, 3))
        for i, u in enumerate(np.linspace(-1, 1, nx)):
            for j, t in enumerate(np.linspace(0, 1, ny)): on = 0.5 * np.sin(u * 9) * t; G[i, j] = (x + u * (w - 1.6 + 0.8 * t), h - 0.1 - t * (h * 0.80 + 1.6 * np.cos(u * 14) * (t > 0.96)) + (0.6 if j == 0 else 0), z + d + (1.9 + 0.6 * on if t > 0.02 else -3))
        g.posa('drp', graella(G[::-1]), '#7d2226', w=1.1, rev='#2c0c10', res=0.4, pell=taques('#8a262a', '#4c141a', 7, 0.18, 6, 0.16, (1.4, 0.4, 1)))
        for i in range(9): u = -0.9 + 0.225 * i; g.posa(g.nom('sr_'), con((x + u * w, h * 0.185, z + d + 2.2), (x + u * w + 0.2, h * 0.185 - 2.6, z + d + 2.4), 0.55, 0.3), '#c79a4a', w=0.6, brill=0.5, res=0.3)
    if q == -1:
        g.posa('pla', cares(rugos(caixa((x, h * 0.48, z + d + 0.5), (w - 2.0, h * 0.30, 0.7), 0.4), 0.14, 2.6, 4), 3.0, 0.14, 4, bloc=True), '#56606f', w=1.0, brill=0.4, res=0.35, pell=ferp(4, '#5f6b7c', '#343a48')); [reblo(g, g.nom('rb'), A(x + a * (w - 3.4), h * 0.48 + b * h * 0.22, z + d + 1.4), A(0, 0, 1), '#aab0b8', 0.8) for a in (-1, 1) for b in (-1, 1)]
    if q == 1: [g.raya([(x + a, y, z + d + 0.4) for a, y in L], 0.6, marge=1.4) for L in (((-9, 11), (-6.6, 9.4), (-7, 7)), ((10, 5), (8, 4), (8.6, 2.6)))]

def podi():
    g = Escena(U=124, alt=78, y0=66, px=10); g.pal, g.llav, g.rg = PAL['preso'], 230, np.random.default_rng(230); R = g.rg; L = fig_arena
    cel(g, '#6a2a28', '#120d18', '#8e3e30', s=33, estrelles=14, terra_=6); g.glow(A(0, 34, -196), 92, '#ff7a3a', 0.34)
    # la grada, en tres graons, i els que hi seuen: només se'n veu la fosca
    for k, (z, y, c) in enumerate(((-178, 40, '#2c1a22'), (-160, 27, '#22141c'), (-142, 14, '#190f16'))):
        silueta(g, [(x, y + 1.6 * np.sin(x * 0.03 + k)) for x in np.linspace(-120, 120, 30)] + [(120, -30), (-120, -30)], z, c)
        for i in range(17):
            x = -104 + 13 * i + (k % 2) * 6 + R.uniform(-2, 2); h = R.uniform(8.5, 11.5); v = R.integers(4)
            cap = {0: [(-2.6, h), (-3.0, h + 3), (-1.4, h + 1.6), (0, h + 3.8), (1.4, h + 1.6), (3.0, h + 3), (2.6, h)], 1: [(-2.8, h - 1), (-2.2, h + 1.6), (0.4, h + 4.6), (2.6, h + 1.4), (2.8, h - 1)], 2: [(-4.6, h), (-4.6, h + 0.9), (-2.2, h + 1), (-1.8, h + 3.6), (1.8, h + 3.6), (2.2, h + 1), (4.6, h + 0.9), (4.6, h)], 3: [(-2.4, h - 0.6), (-2.0, h + 1.6), (0, h + 2.6), (2.0, h + 1.6), (2.4, h - 0.6)]}[int(v)]
            silueta(g, [(x + a, y - 2 + b) for a, b in [(5.4, -2), (5.0, 4.6), (2.2, h - 3.4), *cap[::-1], (-2.2, h - 3.4), (-5.0, 4.6), (-5.4, -2)]], z + 3, c)
            if R.random() < 0.34 and abs(x) > 26: [g.posa(g.nom('ul_'), esfera((x + a, y - 2 + h + 0.9, z + 8), 0.42), '#ff9a3c', w=0, emet=1, ombra=0, res=0.2) for a in (-0.9, 0.9)]
    terra_nua(g, '#5d4b3e', '#2e2420', 9)
    # el clos: les mateixes estaques del camp, i els dos braserons
    for i in range(13):
        x = -84 + 14 * i
        if abs(abs(x) - 56) < 5: continue
        g.encasta(L.estaca('abcadacbadacb'[i]), 0.78, A(x, -1.0, -62 + 0.004 * x * x))
    for q in (-1, 1): g.encasta(L.pilar(), 0.86, A(56 * q, -1.5, -40)); flama3(g, 'f%d' % q, A(56 * q, 45.5, -40), 15, k=2.6, inc=0.12 * q); g.glow(A(56 * q, 50, -30), 30, '#ff8a2e', 0.5); g.fanal(A(50 * q, 48, -14), '#ff9a4c', 1.0, 80)
    for q, x, w in ((-1, -39, 17.5), (1, 39, 17.5), (0, 0, 19.5)): pedestal(g, q, x, ALTS[q], w, 60 + 7 * q)
    crani(g, 'c1', A(-60.5, 2.0, 24), rot((0, 1, 0), 40) @ rot((0, 0, 1), -14), 0.95, '#c4b596', w=0.95, ull=None, dents=4); crani(g, 'c2', A(61, 1.6, 20), rot((0, 1, 0), -36), 0.85, '#c4b596', w=0.95, ull=None, dents=4)
    g.fanal(A(0, 66, 60), '#ffd0a0', 0.5, 110); return g

def fes(v): return podi()
NOMS = {'ret_podi': 'podi'}
