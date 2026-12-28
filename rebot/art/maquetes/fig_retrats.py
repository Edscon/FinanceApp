# Els fons dels retrats: un lloc pintat per a cada heroi, vist de cara, de nit i amb la seva llum.
# L'heroi trepitja (0, 0, 0), fa uns 100 d'alt i tapa el mig: el que fa el lloc és als costats i a dalt.
from sala import *
import fig_portes, fig_preso, fig_objectes2, fig_guarnits, fig_hort
from fig_inici import Escena, bloc
from fig_sales import PAL
from fig_portes import BLAU, CALID, FRED
from fig_guarnits import FE, FE2, OR, FU, FU2, fusta
from fig_pont import farol
from fig_icones import espasa_, corona_

ZP = -74.0   # la paret del fons
FERRO = dict(w=0.8, brill=0.35, res=0.5)


def escena(pal, llav=3):
    g = Escena(U=110, alt=144, y0=130, px=12); g.pal, g.llav, g.rg = PAL[pal], llav, np.random.default_rng(llav); return g


def lloses(g, z0=ZP, z1=64, w=(20, 34), h=(14, 20), col=None, y=0.0):
    R = g.rg; g.posa('t0', caixa((0, y - 8, -10), (150, 2, 170), 0.5), g.pal['fang'], w=0, res=6); z = z0
    while z < z1:
        hh = R.uniform(*h); x = -88 - R.uniform(0, 20)
        while x < 88:
            ww = R.uniform(*w); P = A((x, z), (x + ww, z), (x + ww, z + hh), (x, z + hh)) + R.uniform(-1.1, 1.1, (4, 2)); a, b = col or g.tons(); sd = int(R.integers(999)); c = P.mean(0)
            g.posa(g.nom('t_'), rugos(placa(np.c_[P[:, 0] - c[0], -(P[:, 1] - c[1])] * 0.965, 2.0, (c[0], y - 4.4 + R.uniform(-0.5, 0.3), c[1]), rot((1, 0, 0), R.uniform(-0.8, 0.8)) @ PLA, r=0.5), 0.2, 4, sd), a, w=0.6, res=0.8, pell=taques(a, b, 9, 0.18, sd, 0.16)); x += ww
        z += hh


def posts(g, z0=ZP, z1=70, a='#6b5038', b='#46321f', ample=(9, 13), y=0.0):
    """Un terra de taulons, que fugen cap al fons."""
    R = g.rg; g.posa('t0', caixa((0, y - 9, -10), (150, 2, 170), 0.5), '#130d0a', w=0, res=6); x = -92.0
    while x < 92:
        w = R.uniform(*ample); sd = int(R.integers(999)); z = z0
        while z < z1: l = R.uniform(50, 96); e = z1 if z1 - z - l < 5 else z + l; g.posa(g.nom('t_'), cares(rugos(caixa((x + w / 2, y - 2.2 + R.uniform(-0.4, 0.2), (z + e) / 2), (w / 2 - 0.35, 2.0, (e - z) / 2 - 0.5), 0.5), 0.16, 5, sd), 7, 0.4, sd, bloc=True), a, w=0.65, res=0.8, pell=taques(a, b, 7, 0.18, sd, 0.15, (0.8, 0.8, 3.4))); z = e
        x += w


def mur(g, z=ZP, y1=165, buit=None, h=(14, 18), w=(22, 36), x0=-92.0, x1=92.0, tall=0.6, y0=-4.0, just=False, vora=14):
    """Una paret de blocs. just: els blocs dels extrems es retallen exactament a x0 i x1 (per fer lloc a una finestra). Torna fins on arriba."""
    R = g.rg; y, fila = y0, 0
    while y < y1:
        hh = R.uniform(*h); x = x0 - (fila % 2) * 11 - R.uniform(0, 6)
        while x < x1:
            ww = R.uniform(*w)
            if just:
                e = x + ww; e = x1 if x1 - e < 9 else e; a_ = max(x, x0)
                if e - a_ > 5: bloc(g, A((a_ + e) / 2, y + hh / 2, z - 5 + R.uniform(-0.8, 0.8)), A((e - a_) / 2 - 0.4, hh / 2 - 0.4, 5), int(R.integers(999)), w=0.8, tall=tall, res=0.95)
                x = max(e, x0) if e - a_ > 5 else x + ww
                continue
            if buit is None or not buit(x + ww / 2, y + hh / 2, ww / 2, hh / 2): bloc(g, A(x + ww / 2, y + hh / 2, z - 5 + R.uniform(-0.8, 0.8)), A(ww / 2 - 0.4, hh / 2 - 0.4, 5), int(R.integers(999)), w=0.8, tall=tall, res=0.95)
            x += ww
        y += hh; fila += 1
    g.posa(g.nom('w0'), caixa(((x0 + x1) / 2, (y0 + y1) / 2 + 4, z - 11), ((x1 - x0) / 2 + vora, (y1 - y0) / 2 + 14, 2), 0.5), '#0a080c', w=0, res=6); return y


def cel(g, baix, dalt, nuvol, z=-210, estrelles=46, terra_=30, s=3):
    """El cel de nit, amb núvols estirats i estrelles."""
    def pell(V, N): t = st(terra_, 150, V[:, 1])[:, None]; c = hexa(baix) + (hexa(dalt) - hexa(baix)) * t; n = soroll3(V * (0.012, 0.045, 0.01), s) + 0.4 * soroll3(V * (0.04, 0.12, 0.01), s + 1); return c + (hexa(nuvol) - c) * (0.75 * st(0.12, 0.5, n))[:, None]
    g.posa('cel', caixa((0, 90, z), (170, 150, 2), 0.5), baix, w=0, pla=1, emet=0.62, ombra=0, res=3.2, pell=pell); R = np.random.default_rng(s)
    for i in range(estrelles): r = R.choice((0.35, 0.5, 0.8), p=(0.5, 0.35, 0.15)); g.posa(g.nom('s_'), esfera((R.uniform(-92, 92), R.uniform(52, 176), z + 4), r), '#dfe6ff', w=0, emet=1, ombra=0, res=0.3)


def lluna(g, c, r, col='#f4ecd0', col2='#c9b98a', halo='#cfd6ff', k=0.4):
    c = A(*c); g.posa('lluna', ovoide(c, (r, r, 1.5)), col, w=0.5, emet=0.95, ombra=0, res=0.6, pell=lambda V, N: hexa(col) + (hexa(col2) - hexa(col)) * (0.8 * st(0.05, 0.35, soroll3(V * 3.2 / r, 5)) + 0.35 * st(0.6 * r, 1.05 * r, np.hypot(V[:, 0] - c[0] - 0.3 * r, V[:, 1] - c[1] - 0.2 * r)))[:, None].clip(0, 1)); g.glow(c + A(0, 0, 3), r * 2.6, halo, k)


def silueta(g, P, z, col, w=0.6, h=4.0, **o): P = np.asarray(P, float); c = P.mean(0); return g.posa(g.nom('i_'), placa(P - c, h, (c[0], c[1], z), r=0.4), col, w=w, res=1.2, **{**dict(pla=0.6, ombra=0), **o})


def finestreta(g, x, y, z, w, h, col='#ffb84e', k=0.4):
    g.posa(g.nom('f_'), caixa((x, y, z), (w, h, 0.5), 0.2), col, w=0.4, emet=1, ombra=0, res=0.4); g.posa(g.nom('f_'), caixa((x, y, z + 0.7), (0.3, h, 0.3), 0.1), '#1a1518', w=0, res=0.25); g.posa(g.nom('f_'), caixa((x, y + h * 0.1, z + 0.7), (w, 0.3, 0.3), 0.1), '#1a1518', w=0, res=0.25); g.glow(A(x, y, z + 3), (w + h) * 2.2, col, k)


def fanaler():
    """Un carrer costerut de nit: els fanals que li toca encendre."""
    g = escena('vila' if 'vila' in PAL else 'inici', 5); g.pal = PAL['inici']; cel(g, '#4a4468', '#171527', '#6a6088', s=4); lluna(g, (-46, 132, -200), 9, k=0.35)
    for x, w, h, t, z, c in ((-70, 26, 74, 30, -150, '#2b2738'), (-22, 24, 92, 34, -168, '#242031'), (26, 24, 80, 28, -160, '#292536'), (72, 28, 96, 34, -150, '#2b2738')):
        silueta(g, [(x - w, -10), (x + w, -10), (x + w, h), (x + w * 1.12, h), (x, h + t), (x - w * 1.12, h), (x - w, h)], z, c); [finestreta(g, x + a * w, h * b, z + 3, 3.2, 4.6, '#e8a24a', 0.22) for a, b in ((-0.45, 0.75), (0.4, 0.5))]; silueta(g, [(x + w * 0.4, h + t * 0.3), (x + w * 0.62, h + t * 0.3), (x + w * 0.62, h + t), (x + w * 0.4, h + t)], z - 3, c)
    lloses(g, -140, 64, (11, 18), (9, 13)); R = g.rg
    # la casa de l'esquerra: paret de pedra, biga i una finestra encesa
    mur(g, -46, 112, buit=lambda x, y, a, b: abs(x + 53) < 11 + a * 0.4 and 40 < y < 78, x0=-104.0, x1=-40.0, w=(14, 24), h=(11, 15), vora=-5); a, b = '#5a4330', '#3a2a1e'; fu = lambda m, s, e: g.posa(g.nom('b_'), cares(rugos(m, 0.2, 5, s), 6, 0.5, s, bloc=True), a, w=0.9, res=0.6, pell=taques(a, b, 6, 0.18, s, 0.15, e))
    fu(caixa((-52, 34, -38), (14, 2.4, 4.5), 0.6), 3, (3, 1, 1)); [fu(caixa((-52 + 12 * q, 57, -40), (2.2, 22, 2.6), 0.6), 5 + q, (1, 3, 1)) for q in (-1, 1)]; fu(caixa((-52, 80, -39), (15, 2.6, 3.4), 0.6), 9, (3, 1, 1)); finestreta(g, -52, 57, -45, 10.5, 20, '#ffb14a', 0.5); g.fanal(A(-46, 56, -24), '#ffa040', 0.8, 34)
    fu(caixa((-62, 114, -34), (30, 3.4, 12), 0.8, rot((0, 0, 1), -4)), 11, (3, 1, 1)); [g.posa(g.nom('te'), rugos(ovoide((-90 + 9.6 * i, 119 - 0.5 * i, -26), (5.6, 2.2, 12), rot((0, 0, 1), -4)), 0.2, 4, i), '#4a3f4c', w=0.8, res=0.7) for i in range(7)]
    # el fanal de la dreta, de peu
    x = 43.0; pe = taques('#4d4a52', '#6d4a3a', 4, 0.28, 5, 0.13); g.posa('p0', torn([(0, -2), (8, -2), (8, 2), (5.4, 4), (3.6, 9), (2.2, 14), (0, 14)], (x, 0, -30)), '#4d4a52', pell=pe, **FERRO); g.posa('p1', con((x, 10, -30), (x, 84, -30), 1.9, 1.5), '#4d4a52', pell=pe, **FERRO); [g.posa(g.nom('p'), aro((x, y, -30), 1.0, 3.0, 0.9), '#4d4a52', **FERRO) for y in (26, 62, 80)]
    farol(g, (x, 96, -30), 2.9); g.fanal(A(x, 92, -8), '#ffb45a', 1.0, 46); g.fanal(A(x - 6, 14, -6), '#ffb45a', 0.4, 40); return g


def munt(g, c, r, s=3, n=46):
    """Un munt de monedes, amb gemmes que hi brillen."""
    c = A(*c); R = np.random.default_rng(s); f = rugos(ovoide(c, r), 0.9, 4.0, s); g.posa(g.nom('mu'), f, '#c08a2c', w=0.95, res=0.6, brill=0.4, pell=taques('#d79c34', '#80551c', 4.0, 0.3, s, 0.2))
    for i in range(n):
        a, e = R.uniform(-1.5, 1.5), R.uniform(0.08, 1.25); d = A(np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)); p = c + d * A(*r); u = d / A(*r); u /= np.linalg.norm(u); q = u + R.normal(0, 0.38, 3); k = R.uniform(2.5, 3.3); g.posa(g.nom('m_'), torn([(0, -0.5), (k, -0.5), (k, 0.5), (k * 0.78, 0.5), (k * 0.74, 0.2), (0, 0.2)], p + u * 0.5, base(q / np.linalg.norm(q), (0.3, 0.2, 1))), R.choice(('#e8b24a', '#d99c36', '#f2c766')), w=0.5, brill=0.7, res=0.32)
    for i in range(5): a, e = R.uniform(-1.1, 1.1), R.uniform(0.3, 1.0); p = c + A(np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)) * A(*r); g.posa(g.nom('j_'), gemma(p - A(0, 1, 0), (R.uniform(-0.4, 0.4), 1, 0.4), 5.4, 1.9, 6, i, 0.5), ('#c8324a', '#3fb49a', '#6a5ad0')[i % 3], w=0.6, brill=0.8, emet=0.12)


def cortina(g, x0, x1, y0=140, y1=8, z=-50, recull=0.42, costat=1, col='#8a2735', c2='#4e131f', s=5, n=26):
    """Una cortina de teatre, recollida a mitja alçada cap a un costat."""
    nu, nv = 60, 26; G = np.zeros((nu, nv, 3))
    for i in range(nu):
        for j in range(nv): u, v = i / (nu - 1), j / (nv - 1); e = 1 - recull * np.sin(np.pi * min(1, v * 1.2)) ** 2; k = u if costat > 0 else 1 - u; G[i, j] = ((x0 + (x1 - x0) * k * e) if costat > 0 else (x1 - (x1 - x0) * (1 - u) * e), y0 + (y1 - y0) * v, z + 4.4 * np.sin(u * n + 0.6 * np.sin(v * 5)) * (0.7 + 0.5 * v))
    g.posa(g.nom('cor'), graella(G[::-1]), col, w=1.0, rev=c2, plec=0.6, pell=taques(col, c2, 7, 0.2, s, 0.18, (0.6, 3, 1)))


def arlequi():
    """L'escenari d'un teatre buit: el decorat encara penja, i els llums de peu cremen per a ningú."""
    g = escena('preso', 7); posts(g, a='#7a5638', b='#4d3320'); R = g.rg; g.posa('w0', caixa((0, 80, ZP - 12), (120, 110, 2), 0.5), '#1c1a34', w=0, res=6, pell=taques('#232145', '#15132a', 26, 0.3, 4, 0.6)); lu = A(14, 104, ZP + 2)
    g.posa('llu', torn([(0, -1.2), (32, -1.2), (33, 0), (32, 1.2), (0, 1.2)], lu, rot((1, 0, 0), 90)), '#f0dca0', w=1.0, res=0.7, emet=0.35, pell=taques('#f6e6b4', '#d9b878', 11, 0.25, 6, 0.14)); g.glow(lu, 58, '#ffd890', 0.35); g.fanal(lu + A(0, -10, 40), '#ffd8a0', 0.7, 80)
    for i, (x, y, k) in enumerate(((-34, 118, 5.6), (-22, 84, 4.4), (52, 128, 5.0), (56, 84, 6.0), (-4, 136, 4.0))): c = A(x, y, ZP + 14); g.posa(g.nom('fil'), con(c, A(x, 165, ZP + 14), 0.35, 0.35), '#8d7a5a', w=0.4, res=0.4); an = np.radians(90 + 36 * np.arange(10)); g.posa(g.nom('es'), placa([(np.cos(a) * k * (1 if q % 2 == 0 else 0.45), np.sin(a) * k * (1 if q % 2 == 0 else 0.45)) for q, a in enumerate(an)], 1.0, c, rot((0, 1, 0), 14 * (i % 3 - 1)) @ rot((0, 0, 1), 8 * i), r=0.1), '#e8c878', w=0.8, res=0.35, pell=taques('#efcf7c', '#b98a44', 4, 0.2, i, 0.14))
    for i, (x, z, h, k) in enumerate(((-62, -58, 20, 1), (-30, -64, 14, 1.2), (30, -64, 16, 1.1), (64, -58, 24, 1))): P = [(-24 * k, 0)] + [(-24 * k + 48 * k * t, h * (0.55 + 0.45 * np.sin(t * np.pi * 3 + i))) for t in np.linspace(0, 1, 19)] + [(24 * k, 0)]; g.posa(g.nom('ona'), placa(P[::-1], 0.9, (x, 0, z), np.eye(3), r=0.1), ('#3a5a86', '#2f4a74')[i % 2], w=0.9, res=0.6, pell=taques(('#3f628f', '#334f7a')[i % 2], '#22365a', 8, 0.2, i, 0.16))
    cortina(g, -80, -18, costat=1); cortina(g, 18, 82, costat=-1, s=8)
    for i in range(6):   # la bambolina de dalt
        x = -75 + 30 * i; a = np.linspace(0, np.pi, 13); g.posa(g.nom('bam'), placa(([(-16, 16), (-16, 0)] + [(-16 * np.cos(q), -13 * np.sin(q)) for q in a] + [(16, 0), (16, 16)]), 1.8, (x, 146, -44 + (i % 2) * 2), np.eye(3), r=0.4), '#9a2c3a', w=1.0, res=0.6, pell=taques('#9a2c3a', '#5c1826', 7, 0.2, i, 0.16, (3, 0.6, 1))); g.posa(g.nom('ser'), tubm(np.array([(x - 16 * np.cos(q), 146 - 13 * np.sin(q), -41.5 + (i % 2) * 2) for q in a]), 1.3, 8), OR, w=0.7, brill=0.5)
    for i, x in enumerate((-66, -44, 44, 66)): p = A(x, 0, 44); g.posa(g.nom('peu'), torn([(0, 0), (6, 0), (6.4, 1.4), (4.6, 2.6), (5.4, 8.0), (0, 8.0)], p, ang=lambda a, r, y: np.where(np.cos(a) > 0.3, 0.6, 1.0)), '#b07c38', w=0.8, brill=0.5, res=0.35); g.posa(g.nom('fl'), ovoide(p + A(0, 8.6, 0), (2.0, 3.4, 2.0)), '#fff0c0', w=0, emet=1, ombra=0, res=0.3); g.glow(p + A(0, 9, 0), 19, '#ff9a5a', 0.5); g.fanal(p + A(0, 12, -10), '#ff9a6a', 0.7, 34)
    return g


def arna():
    """Una cova de cristalls amb un forat al sostre: la lluna l'ha feta sortir."""
    g = escena('geoda', 9); R = g.rg; cel(g, '#5a4a86', '#1b1530', '#8474b4', s=6, estrelles=26); lluna(g, (-6, 112, -196), 33, '#efe4ff', '#b8a2dc', '#c9a8ff', 0.5); D = ('#3b3350', '#241e34')
    lloses(g, -120, 64, (16, 30), (12, 20))
    # la boca de la cova, en pedres fosques
    for i in range(30):
        t = np.pi * (-0.16 + 1.32 * i / 29); r = 74 + R.uniform(-3, 6); p = A(np.cos(t) * r * 0.86, 62 + np.sin(t) * r * 1.02, -58 + R.uniform(-6, 6)); sd = int(R.integers(999)); g.posa(g.nom('r_'), cares(rugos(ovoide(p, (R.uniform(17, 23), R.uniform(16, 21), 15), rot((0, 0, 1), np.degrees(t))), 0.8, 7, sd), 9, 1.3, sd), D[0], w=1.0, res=1.2, pell=taques(*D, 11, 0.2, sd, 0.18))
    COL = ('#c6a2ff', '#a27af0', '#7f56d6', '#dcc2ff')
    for x, z, k, q in ((-46, -20, 1.0, 1), (47, -26, 1.15, -1)):
        for i, (dx, l, r, inc) in enumerate(((0, 46, 7.0, 0.05), (-9, 32, 5.4, -0.42), (9, 34, 5.8, 0.40), (-3, 24, 4.6, -0.2), (15, 21, 4.4, 0.72), (-16, 19, 4.0, -0.8), (4, 16, 4.0, 0.25))): g.posa(g.nom('g_'), gemma(A(x + dx * k, -5, z + (14 if i in (3, 6) else 0)), (inc * 1.0, 1, 0.14), l * k, r * k, 6, i + 3), COL[i % 4], w=0.9, brill=0.6, emet=0.26)
        g.fanal(A(x, 24, z + 26), '#b98cff', 0.8, 36); g.glow(A(x, 20, z + 10), 40, '#b98cff', 0.4)
    # capolls de seda, un d'obert
    for x, y, z, k in ((-33, 108, -40, 1.0), (36, 100, -38, 1.2), (50, 118, -46, 0.8)): g.raya([(x, 150, z), (x, y + 9 * k, z)], 0.55, marge=60, c='#d9d0ea', a=0.7); g.posa(g.nom('ca'), rugos(torn([(0, -10 * k), (2.4 * k, -8 * k), (4.8 * k, -2 * k), (4.4 * k, 4 * k), (1.8 * k, 9 * k), (0, 10 * k)], (x, y, z), suau=True), 0.14, 1.6, 3), '#cfc4e6', w=0.75, res=0.4, emet=0.22, pell=taques('#ded3f2', '#8f7fb8', 2.0, 0.2, 4, 0.2, (0.5, 2.6, 1))); g.glow(A(x, y, z + 5), 15 * k, '#c9a8ff', 0.3)
    return g


def roc():
    """El pont vell on es va despertar: dos pilars trencats i les muntanyes."""
    g = escena('pont', 11); cel(g, '#4f6a6e', '#141c28', '#7f9a94', s=8, estrelles=30); lluna(g, (40, 124, -200), 10, '#eef6ea', '#b7ccb4', '#cfeee0', 0.4)
    silueta(g, [(-110, -10), (-110, 62), (-84, 90), (-62, 66), (-40, 100), (-16, 62), (6, 84), (30, 56), (56, 92), (86, 60), (110, 76), (110, -10)], -190, '#2c3d47', w=0.5); silueta(g, [(-110, -10), (-110, 40), (-78, 56), (-46, 34), (-12, 48), (24, 30), (60, 52), (92, 34), (110, 44), (110, -10)], -165, '#1f2c35', w=0.5)
    lloses(g, -120, 64, (18, 30), (13, 19)); R = g.rg; M, M2 = '#77964a', '#4c6334'; a0, b0 = '#77706c', '#4b4648'
    for q, alt_, z in ((-1, 118, -34), (1, 84, -40)):
        x = 46 * q; y = -4.0; i = 0
        while y < alt_: h = R.uniform(13, 17); sd = int(R.integers(999)); w = 15 - 0.025 * y; m = cares(rugos(caixa((x + R.uniform(-0.8, 0.8), y + h / 2, z), (w, h / 2 - 0.4, 13), 1.4, rot((0, 1, 0), R.uniform(-4, 4))), 0.5, 6, sd), 8, 0.9, sd, bloc=True); m = treu(m, ovoide((x + 12 * -q, alt_ + 3, z + 8), (15, 15, 16))) if y + h > alt_ - 6 else m; g.posa(g.nom('c_'), m, a0, w=1.0, res=0.85, pell=lambda V, N, f=taques(a0, b0, 9, 0.2, sd, 0.16): (lambda c, k: c + (hexa(M) + (hexa(M2) - hexa(M)) * st(-0.2, 0.3, soroll3(V * 0.2, 7))[:, None] - c) * k)(f(V, N), st(0.72, 0.86, N[:, 1] * 0.8 + 0.6 * soroll3(V * 0.07, 5))[:, None])); y += h
        # la runa que s'encén, com la seva
        c = A(x, 52, z + 14.2); t = np.linspace(0.6, 4.2 * np.pi, 60); g.posa(g.nom('ru'), tubm(np.array([c + A(0.55 * s_ * np.sin(s_), 0.55 * s_ * np.cos(s_), 0) for s_ in t]), 0.75, 7), '#7df0c0', w=0, emet=1, ombra=0); g.glow(c, 22, '#7df0c0', 0.42); g.fanal(c + A(0, 0, 14), '#7df0c0', 0.6, 26)
        for j in range(3): P = corba([(x + (8 * j - 8), alt_ - 4 - 6 * j, z + 13), (x + (8 * j - 10), alt_ - 22 - 5 * j, z + 15), (x + (8 * j - 7), alt_ - 40 - 4 * j, z + 14.6)], pas=8); g.posa(g.nom('he'), tubm(P, 0.6, 6), '#4c5a30', w=0.5); [fulla(g, g.nom('fu'), [p, p + A(3.0 * s_, -2.2, 1.4), p + A(5.0 * s_, -5.4, 1.2)], 4.6, (M, '#8fae56', M2)[(k + j) % 3], (0.2, 0.2, 1), nervi=0.2, w=0.5) for k, (p, s_) in enumerate(zip(P[1::3], (1, -1) * 9))]
    for x, y, z, r in ((-18, 112, -60, 5), (14, 124, -70, 4), (30, 104, -56, 3.2), (-30, 128, -66, 3)): sd = int(R.integers(999)); g.posa(g.nom('su'), cares(rugos(ovoide((x, y, z), (r * 1.2, r, r)), 0.3, 3, sd), 4, 0.9, sd), a0, w=0.8, res=0.45); g.glow(A(x, y - r, z), r * 2.6, '#7df0c0', 0.35)
    return g


def cremallot():
    """La capella on mai no s'apaga res: el vitrall i els ciris."""
    g = escena('cripta', 13); y = mur(g, y1=38); [mur(g, y0=y, x0=x0, x1=x1, just=True, vora=0) for x0, x1 in ((-92.0, -33.6), (33.6, 92.0))]; lloses(g); R = g.rg
    # el vitrall: una rosassa que li fa de nimbe i, a sota, un reixat de rombes
    C0 = A(0, 101); vid = lambda P, col, e=0.62: (lambda P, c: g.posa(g.nom('v_'), placa(c + (P - c) * 0.93 - c, 0.8, (c[0], c[1], ZP - 4), r=0.15), col, w=0.75, emet=e, ombra=0, res=0.35, pell=taques(col, '#141c3c', 6, 0.22, int(R.integers(99)), 0.2)))(np.asarray(P, float), np.asarray(P, float).mean(0)); g.posa('v0', caixa((0, 98, ZP - 7), (33, 56, 1), 0.3), '#0a0c16', w=0, res=4)
    def falca(r0, r1, a0, a1): t = np.linspace(a0, a1, 5); return [C0 + r0 * A(np.sin(u), np.cos(u)) for u in t] + [C0 + r1 * A(np.sin(u), np.cos(u)) for u in t[::-1]]
    vid([C0 + 6.2 * A(np.sin(u), np.cos(u)) for u in np.linspace(0, 2 * np.pi, 18)[:-1]][::-1], '#ffd27a', 0.8)
    for r0, r1, n, cols, d in ((6.8, 14.4, 8, ('#e8943a', '#c9582f'), 0.0), (15.0, 23.6, 12, ('#2f6fb0', '#5a45a8', '#2c8f9c'), 0.5), (24.2, 29.5, 24, ('#c79a3a', '#7a3a4a'), 0.0)):
        for i in range(n): w = 2 * np.pi / n; vid(falca(r0, r1, w * (i + d), w * (i + d + 1)), cols[i % len(cols)])
    for j in range(16):
        for i in range(8):
            x, y = -28 + 8 * i + (4 if j % 2 else 0), 46 + 6.4 * j
            if np.hypot(x, y - C0[1]) > 33.0: vid([(x - 4, y), (x, y - 6.4), (x + 4, y), (x, y + 6.4)], ('#2a4f8c', '#34408a', '#27608a')[(i + 2 * j) % 3], 0.5)
    a, b = g.pedra(0.9); n = 13
    for q in (-1, 1):
        for i in range(5): bloc(g, A(29 * q, 50 + 13.5 * i, ZP + 1), A(4.4, 6.4, 5), 60 + i + 10 * q, w=0.95, inc=0.6, tall=0.4)
        for i in range(5): t = np.radians(6 + 11.5 * i); c = A(-13 * q, 112); p = c + 42 * A(np.cos(t) * q, np.sin(t)); g.posa(g.nom('ar'), cares(rugos(caixa((p[0], p[1], ZP + 1), (4.4, 4.6, 5), 0.8, rot((0, 0, 1), np.degrees(t) * q)), 0.3, 4, i), 6, 0.4, i, bloc=True), a, w=0.95, res=0.7, pell=taques(a, b, 7, 0.2, i, 0.16))
    bloc(g, A(0, 43, ZP + 2), A(33, 3.4, 7), 91, w=0.95, inc=0.2); g.glow(A(0, 90, ZP + 6), 56, '#5ab8ff', 0.36); g.fanal(A(0, 92, ZP + 30), '#6fb4ff', 0.7, 60)
    # graons amb ciris a banda i banda
    for q in (-1, 1):
        for i, (y, z, w) in enumerate(((10, -18, 15), (24, -32, 14), (40, -46, 13))): bloc(g, A(50 * q, y / 2 - 3, z), A(w + 6, y / 2 + 1, 8), 120 + i + 9 * q, w=0.9, inc=0.5, tall=0.5)
        for i, (x, y, z, h, r) in enumerate(((38, 11, -13, 17, 2.8), (46, 11, -12, 11, 3.2), (55, 11, -14, 20, 2.6), (40, 25, -28, 19, 2.8), (49, 25, -27, 13, 3.4), (58, 25, -29, 23, 2.6), (42, 41, -42, 16, 3.0), (52, 41, -42, 24, 2.8))): e = fig_preso.ciri(g, (x * q + R.uniform(-1, 1), y - 0.6, z), h, r, 8.0, i + 3, BLAU); g.glow(e, 9, '#62eaff', 0.34)
        g.fanal(A(40 * q, 52, 0), '#62eaff', 0.9, 34)
    return g


def vibria():
    """El cau: la boca de la cova dona a la vall, i allà baix encara crema un castell. A dins, tot el que ha anat guardant."""
    import importlib; g = escena('fons', 63); R = g.rg; DR = importlib.import_module('fig_heroi_dalla'); IC = importlib.import_module('fig_icones'); cel(g, '#a8442a', '#1a1024', '#d8683a', s=41, estrelles=22, terra_=30); g.glow(A(6, 44, -196), 70, '#ff8a3a', 0.5)
    for z, sd, col, y0, am in ((-186, 3, '#4a2434', 58, 13), (-172, 8, '#341a2a', 40, 9)): silueta(g, [(-120, -20), (120, -20)] + [(x, y0 + am * np.abs(np.sin(x * 0.06 + sd)) + 4 * np.sin(x * 0.19 + sd * 2) + 0.14 * abs(x)) for x in np.linspace(120, -120, 45)], z, col)
    # el castell, a contrallum, amb el foc que surt de la torre
    x, y, z = 8, 46, -178; K = '#1c1020'; T_ = lambda a, b, h: [(a, y - 16), (b, y - 16), (b, y + h), (b - 1.4, y + h), (b - 1.4, y + h - 3), ((a + b) / 2 + 1, y + h - 3), ((a + b) / 2 + 1, y + h), ((a + b) / 2 - 1, y + h), ((a + b) / 2 - 1, y + h - 3), (a + 1.4, y + h - 3), (a + 1.4, y + h), (a, y + h)]
    for a, b, h in ((x - 20, x - 11, 18), (x - 12, x + 12, 9), (x - 4, x + 5, 30), (x + 11, x + 19, 15)): silueta(g, T_(a, b, h), z, K, w=0.5)
    flama3(g, 'cf1', A(x + 1, y + 26, z + 6), 20, CALID, 1.0, 0.25); flama3(g, 'cf2', A(x - 15, y + 14, z + 6), 12, CALID, 1.0, 0.2); g.glow(A(x, y + 34, z + 8), 26, '#ff8a2a', 0.6); [finestreta(g, x + dx, y + dy, z + 5, 1.2, 2.0, '#ffb04a', 0.4) for dx, dy in ((0.5, 12), (-15.5, 2), (15, 2), (-6, 0), (6, 0))]
    for i in range(3): P = corba([A(x + 1 + 6 * i, y + 40, z), A(x + 12 + 9 * i, y + 58, z), A(x + 8 + 14 * i, y + 78, z), A(x + 26 + 14 * i, y + 100, z)], pas=8); g.posa(g.nom('fu_'), tubm(P, np.linspace(2.5, 9 - i, len(P)), 12), '#3a1c2c', w=0, pla=1, ombra=0, res=0.9)
    # la boca de la cova: roca a banda i banda i un sostre de punxes
    a, b = '#4a3f52', '#201a2a'; ro = lambda c, r, sd: g.posa(g.nom('ro_'), cares(rugos(ovoide(c, r), 1.6, 9, sd), 11, 1.1, sd, bloc=True), a, w=1.0, res=1.0, pell=taques(a, b, 11, 0.22, sd, 0.18)); k = 0
    for q in (-1, 1):
        for yy, xx, r in ((6, 88, 30), (38, 84, 27), (70, 80, 25), (100, 74, 26), (128, 58, 28)): ro(A(q * xx + 4 * np.sin(k), yy, -78 + 6 * np.cos(k)), (r, 23, 26), k + 3); k += 1
    ro(A(-20, 146, -80), (40, 22, 26), 31); ro(A(24, 147, -78), (40, 21, 26), 32)
    for i, (xx, L, r) in enumerate(((-52, 26, 8), (-34, 34, 8.5), (-14, 20, 7), (6, 30, 8), (26, 21, 7), (44, 38, 9), (60, 24, 8))): g.posa(g.nom('es_'), cares(rugos(con((xx, 134, -70), (xx + 2 * np.sin(i), 134 - L, -66), r, 0.5), 0.7, 6, i), 8, 0.6, i, bloc=True), a, w=1.0, res=0.7, pell=taques(a, b, 9, 0.22, i, 0.18, (0.8, 2.4, 0.8)))
    __import__('fig_retrats2').terra_nua(g, '#4c4050', '#251e2c', 7)
    # el tresor: dos munts, espases clavades i el que queda dels qui venien a buscar-lo
    munt(g, (-56, -6, -30), (38, 36, 28), 4, 90); munt(g, (58, -6, -30), (37, 42, 28), 9, 90); munt(g, (-74, -4, 22), (26, 17, 20), 12, 46); munt(g, (74, -4, 24), (25, 15, 20), 15, 46)
    for i, (p, d, L) in enumerate(((A(-43, 20, -14), A(-0.16, 1, 0.1), 34), (A(45, 22, -14), A(0.2, 1, 0.1), 38), (A(-52, 16, -30), A(0.12, 1, 0.1), 30))): u = d / np.linalg.norm(d); IC.espasa_(g, 'es%d' % i, p + u * L, -u, L=L * 0.9, amp=2.0, k=1.0)
    for i in range(34): xx, zz = R.uniform(-56, 56), R.uniform(-60, 46); q = R.normal(0, 0.22, 3) + A(0, 1, 0); g.posa(g.nom('mt_'), torn([(0, -0.4), (2.6, -0.4), (2.6, 0.4), (0, 0.4)], A(xx, 0.6, zz), base(q / np.linalg.norm(q), (0, 0, 1))), R.choice(('#e8b24a', '#d99c36', '#f2c766')), w=0.5, brill=0.7, res=0.32)
    B = rot((0, 0, 1), 14); g.posa('coc', aro(A(49, 8, 24), 6.6, 7.6, 3.4, rot((1, 0, 0), -24) @ B, 0.3), OR, w=1.0, brill=0.6, res=0.35); [g.posa(g.nom('cop_'), con(A(49, 8, 24) + rot((1, 0, 0), -24) @ B @ A(7.0 * np.sin(t), 2.6, 7.0 * np.cos(t)), A(49, 8, 24) + rot((1, 0, 0), -24) @ B @ A(8.4 * np.sin(t), 9.4, 8.4 * np.cos(t)), 1.9, 0.3), OR, w=0.8, brill=0.6, res=0.3) for t in np.linspace(0, 2 * np.pi, 7, endpoint=False)]
    [crani(g, 'cz%d' % i, p, rot((0, 1, 0), an) @ rot((0, 0, 1), 12), k_, '#e6dcc6', w=0.8, pell=taques('#e6dcc6', '#85766a', 6, 0.2, i, 0.18)) for i, (p, k_, an) in enumerate(((A(-44, 6, 36), 1.5, 24), (A(37, 5, -30), 1.2, -20)))]
    # brases de la darrera alenada
    for i in range(26): p = A(R.uniform(-70, 70), R.uniform(14, 128), R.uniform(-60, 20)); g.posa(g.nom('gu_'), esfera(p, R.uniform(0.5, 1.1)), '#ffd070', w=0, emet=1, ombra=0, res=0.3); g.glow(p, 4, '#ff7a3a', 0.4)
    g.fanal(A(0, 60, -110), '#ff9a4a', 0.9, 90); g.fanal(A(-30, 26, 20), '#ff8a3a', 0.6, 50); g.fanal(A(34, 30, 20), '#ff8a3a', 0.6, 50); return g


def escuder():
    """La sala d'armes dels qui guardaven el castell."""
    g = escena('cripta', 17); g.pal = PAL['inici']; mur(g); lloses(g); R = g.rg; est = lambda V, c, x0, y0: np.where((np.abs(np.hypot(V[:, 0] - x0, V[:, 1] - y0) - 7.4) < 1.1)[:, None] | ((np.abs(V[:, 0] - x0) < 1.3) & (np.abs(V[:, 1] - y0) < 13))[:, None] | ((np.abs(V[:, 1] - y0 - 4) < 1.2) & (np.abs(V[:, 0] - x0) < 6))[:, None], hexa('#e0b45a'), c)
    for q, a, b, s in ((-1, '#2f4f86', '#1c2f56', 4), (1, '#8a2f34', '#561a22', 8)):   # estendards de les dues cases
        x0 = 43.0 * q; nu, nv = 120, 210; G = np.zeros((nu, nv, 3)); h = 66
        for i in range(nu):
            for j in range(nv): u, v = i / (nu - 1), j / (nv - 1); G[i, j] = (x0 + (u - 0.5) * 30 * (1 - 0.05 * v), 137 - h * v - (9 * (0.5 - abs(u - 0.5)) if v > 0.86 else 0) * (v - 0.86) / 0.14, ZP + 5 + 1.5 * (0.4 + v) * np.sin(u * 9.5 + s))
        f = taques(a, b, 7, 0.18, s, 0.14, (0.8, 2.6, 1)); g.posa(g.nom('d_'), graella(esparraca(G, 0.10, 5, s)[::-1]), a, w=0.95, rev=b, plec=0.5, pell=lambda V, N, f=f, x0=x0: est(V, np.where(((np.abs(V[:, 0] - x0) > 12) & (np.abs(V[:, 0] - x0) < 13.6))[:, None], hexa('#c79a4e'), f(V, N)), x0, 108)); g.posa(g.nom('f_'), con((x0 - 18, 137.6, ZP + 5), (x0 + 18, 137.6, ZP + 5), 1.2, 1.2), FE, **FERRO); [g.posa(g.nom('f_'), esfera((x0 + 18.6 * e, 137.6, ZP + 5), 2.1), OR, w=0.7, brill=0.5, res=0.4) for e in (-1, 1)]
    # armer amb llances i, al davant, un escut recolzat i una armadura vella
    M = '#8b8d98'; ac = dict(w=0.75, brill=0.45, res=0.42, pell=taques(M, '#5a5d68', 7, 0.28, 5, 0.13)); a, b = '#6b4f38', '#483425'; fu = lambda m, s, e: g.posa(g.nom('b_'), cares(rugos(m, 0.2, 5, s), 6, 0.5, s, bloc=True), a, w=0.85, res=0.6, pell=taques(a, b, 7, 0.16, s, 0.14, e))
    [fu(caixa((-52, y, -48), (22, 2.2, 3.0), 0.7), 3 + y, (3, 1, 1)) for y in (16, 50)]
    for i, (x, t) in enumerate(((-66, 0), (-58, 1), (-50, 0), (-42, 2))):
        g.posa(g.nom('l_'), con((x, -4, -42), (x + 0.8, 74, -48), 1.35, 1.15), FU, w=0.7, res=0.5, pell=taques(FU, FU2, 5, 0.2, i, 0.12, (0.5, 3, 0.5)))
        if t == 0: g.posa(g.nom('l_'), placa([(-1, 0), (1, 0), (3.8, 5), (0, 17), (-3.8, 5)], 0.9, (x + 0.8, 73, -48), r=0.2, bisell=0.8), M, **ac)
        elif t == 1: g.posa(g.nom('l_'), placa([(0.6, -7), (9, -10), (12, 0), (9, 9), (0.6, 6)], 1.1, (x + 0.8, 72, -48), r=0.3, bisell=1.0), M, **ac)
        else: g.posa(g.nom('l_'), placa([(-1, 0), (1, 0), (1.2, 8), (5, 7), (5.4, 15), (3.2, 15), (3, 10), (1, 11), (0, 20), (-1, 11), (-3, 10), (-3.2, 15), (-5.4, 15), (-5, 7), (-1.2, 8)], 0.8, (x + 0.8, 70, -48), r=0.15, bisell=0.4), M, **ac)
    c = A(50, 21, -20); T = rot((0, 1, 0), -16) @ rot((1, 0, 0), -14); P = [(-15, 18), (-7, 16), (0, 19), (7, 16), (15, 18), (15, 0), (9, -14), (0, -22), (-9, -14), (-15, 0)][::-1]; g.posa('es0', placa(P, 1.6, c, T, r=0.8, bisell=1.6), M, w=1.0, brill=0.4, res=0.5, pell=ac['pell']); f = taques('#8a2f34', '#561a22', 6, 0.2, 4, 0.14); g.posa('es1', placa(np.array(P) * 0.84, 1.0, c + T @ A(0, 0, 1.7), T, r=0.5, bisell=0.5), '#8a2f34', w=0.7, res=0.45, pell=lambda V, N: np.where((((V - c) @ T)[:, 0] * ((V - c) @ T)[:, 1] > 0)[:, None], hexa('#c9b48a'), f(V, N))); g.posa('es2', ovoide(c + T @ A(0, 0, 3), (3.6, 3.6, 2.6), T), OR, w=0.8, brill=0.5, res=0.4)
    # brasers
    for x, z, k in ((47, -44, 1.5),): o = A(x, 0, z); g.posa('br0', torn([(0, 40), (5, 41), (11, 46), (13, 53), (13.6, 55), (12, 55), (0, 50)], o), FE, pell=taques(FE, '#7d4f3a', 5, 0.28, 5, 0.13), **FERRO); [g.posa(g.nom('br'), con(o + A(11 * np.sin(t), -4, 9 * np.cos(t)), o + A(3 * np.sin(t), 44, 3 * np.cos(t)), 1.3, 1.1), FE, **FERRO) for t in (0.4, 2.5, 4.6)]; [g.posa(g.nom('cb'), cares(ovoide(o + A(R.uniform(-9, 9), 54, R.uniform(-8, 8)), (4, 3.4, 4)), 3, 0.8, i), ('#ff8a2e', '#ffb84a', '#d9501c')[i % 3], w=0.5, emet=0.7, res=0.5) for i in range(12)]; [flama3(g, g.nom('fl'), o + A(dx, 54, 2 + dz), h, CALID, 1.1, 0.08) for dx, dz, h in ((-5, 0, 22), (5, -1, 26), (0, 3, 31))]; g.fanal(o + A(-6, 74, 26), '#ff9a3a', 1.2, 46); g.glow(o + A(0, 68, 8), 40, '#ff9a3a', 0.5)
    g.fanal(A(-40, 60, 10), '#ff9a3a', 0.35, 60); return g


def carter():
    """L'estafeta: una paret de caselles, i cap de buida."""
    g = escena('taller' if 'taller' in PAL else 'inici', 19); posts(g, a='#75593e', b='#4a3524'); R = g.rg; a, b = '#7a5a3c', '#4b3524'; g.posa('w0', caixa((0, 80, ZP - 14), (120, 110, 2), 0.5), '#1a100c', w=0, res=6); fu = lambda m, s, e, c=a, w=0.8: g.posa(g.nom('b_'), cares(rugos(m, 0.18, 5, s), 6, 0.35, s, bloc=True), c, w=w, res=0.62, pell=taques(c, b, 6, 0.18, s, 0.15, e))
    PX, PY = 17.0, 15.5; X = [-76.5 + PX * i for i in range(10)]; Y = [22 + PY * j for j in range(9)]; [fu(caixa((x, 84, ZP), (1.1, 66, 9), 0.4), i, (1, 3, 1)) for i, x in enumerate(X)]; [fu(caixa((0, y, ZP + 0.6), (80, 1.0, 9), 0.4), 20 + j, (3, 1, 1)) for j, y in enumerate(Y)]; fu(caixa((0, 7, ZP + 5), (84, 13, 12), 0.8), 40, (3, 1, 1), '#5f452e'); fu(caixa((0, 20.6, ZP + 6), (86, 1.8, 14), 0.6), 41, (3, 1, 1), '#8a6846')
    PA = ('#e4d9bc', '#d2c39c', '#cfd8dc', '#e0cdb4', '#c9b48e')
    for i in range(9):
        for j in range(8):
            x0, y0 = X[i] + 1.4, Y[j] + 1.1; k = R.random()
            if k < 0.10: continue
            if k < 0.62:   # cartes dretes, una mica tombades
                x = x0 + 1.4
                for q in range(int(R.integers(2, 6))): t = R.uniform(-9, 9); w = R.uniform(0.5, 0.9); g.posa(g.nom('c_'), caixa((x, y0 + 5.0, ZP + 3 + R.uniform(-2, 3)), (w, R.uniform(4.0, 5.6), 5), 0.1, rot((0, 0, 1), t)), PA[int(R.integers(5))], w=0.5, res=0.4); x += w * 2 + R.uniform(0.6, 1.8)
            elif k < 0.86:   # un feix lligat
                n_ = int(R.integers(2, 5)); [g.posa(g.nom('c_'), caixa((x0 + 6.6 + R.uniform(-0.8, 0.8), y0 + 0.9 + 1.7 * q, ZP + 3), (5.6, 0.75, 5), 0.1, rot((0, 1, 0), R.uniform(-9, 9))), PA[int(R.integers(5))], w=0.5, res=0.4) for q in range(n_)]; g.posa(g.nom('ci'), caixa((x0 + 6.6, y0 + 0.8 * n_, ZP + 8.2), (0.45, 0.86 * n_, 0.4), 0.1), '#a03a34', w=0.4, res=0.3)
            else: g.posa(g.nom('c_'), caixa((x0 + 6.4, y0 + 4, ZP + 2), (5.0, 4, 5), 0.5), '#a87c4c', w=0.7, res=0.45, pell=taques('#a87c4c', '#7a5632', 4, 0.2, i, 0.12)); g.posa(g.nom('ci'), caixa((x0 + 6.4, y0 + 4, ZP + 7.2), (0.6, 4.1, 0.4), 0.1), '#d8c39a', w=0.4, res=0.3)
    # el llum del taulell, un sac que vessa i paquets
    L = A(-39, 108, -30); cadena(g, 'ca', [(-39, 150, -30), L + A(0, 13, 0)], FE, 1.9, w=0.5); g.posa('pa', torn([(3, 12), (4, 11), (13, 2), (14, 0), (13.2, 0), (3.4, 9.6)], L), '#3f6a62', w=0.9, res=0.45, brill=0.45, rev='#fff0c0', pell=taques('#3f6a62', '#284640', 6, 0.2, 3, 0.14)); g.posa('bu', esfera(L + A(0, 0.4, 0), 3.8), '#fff2c4', w=0, emet=1, ombra=0); g.glow(L, 34, '#ffc66a', 0.5); g.fanal(L + A(6, -14, 14), '#ffc66a', 1.2, 50)
    c = A(47, 0, -18); g.posa('sa', rugos(torn([(0, -3), (15, -3), (18, 5), (17, 18), (12.5, 29), (14.5, 34), (13, 35), (11, 30), (0, 28)], c, ang=lambda t, r, y: 1 + 0.06 * np.sin(5 * t + y * 0.2)), 0.4, 6, 4), '#a88f68', w=1.0, res=0.6, pell=taques('#b09a72', '#77613f', 7, 0.2, 4, 0.16)); [g.posa(g.nom('c_'), caixa(c + A(R.uniform(-9, 9), 33 + R.uniform(-2, 5), R.uniform(-5, 8)), (6.4, 4.4, 0.4), 0.1, rot((0, 0, 1), R.uniform(-50, 50)) @ rot((1, 0, 0), R.uniform(-40, 10))), PA[i % 5], w=0.65, res=0.35) for i in range(9)]
    for p, h, s in (((-47, 9, -22), (15, 9, 11), 3), ((-51, 24, -24), (10, 6.6, 9), 5)): g.posa(g.nom('pq'), cares(rugos(caixa(p, h, 0.8, rot((0, 1, 0), 9 * s - 30)), 0.2, 5, s), 7, 0.4, s, bloc=True), '#a87c4c', w=0.95, res=0.55, pell=taques('#a87c4c', '#7a5632', 6, 0.2, s, 0.14)); T = rot((0, 1, 0), 9 * s - 30); [g.posa(g.nom('ci'), caixa(p, e, 0.2, T), '#d8c39a', w=0.5, res=0.4) for e in ((1.0, h[1] + 0.25, h[2] + 0.25), (h[0] + 0.25, h[1] + 0.25, 1.0))]
    for x, y, z, t in ((-20, 1, -30, 20), (24, 1, -34, -30), (-28, 1, 24, 50), (34, 1, 20, 15)): g.posa(g.nom('c_'), caixa((x, y - 0.4, z), (6.4, 0.35, 4.4), 0.1, rot((0, 1, 0), t)), PA[abs(x) % 5], w=0.6, res=0.35)
    return g


HEROIS = dict(fanaler=fanaler, arlequi=arlequi, arna=arna, roc=roc, cremallot=cremallot, vibria=vibria, escuder=escuder, carter=carter)
def fes(v): return HEROIS[v]()
NOMS = {'retrat_fanaler': 'fanaler', 'retrat_arlequi': 'arlequi', 'retrat_arna': 'arna', 'retrat_roc': 'roc', 'retrat_cremallot': 'cremallot', 'retrat_vibria': 'vibria', 'retrat_escuder': 'escuder', 'retrat_carter': 'carter'}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
