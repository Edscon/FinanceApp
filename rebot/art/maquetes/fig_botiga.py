# Els fons de la botiga: un lloc pintat per a cada apartat, apaïsat i fosc al mig i a baix, que és on hi va el títol i comencen les targetes.
# Fan servir les mateixes coses que s'hi venen: cofres, gerres i pedres.
from fig_retrats7 import *
import fig_baguls, fig_piles
from fig_monedes import GR, SA
from fig_icones27 import VE, VE2, OS_, OS2

def ample(pal, llav, y0=74): g = Escena(U=124, alt=84, y0=y0, px=10); g.pal, g.llav, g.rg = PAL[pal], llav, np.random.default_rng(llav); return g
def cosa(g, v, k, o, mod=fig_baguls): g.encasta(mod.fes(v), k, A(*o))
def fusta_(g, m, s=5, eix=(3, 1, 1), a='#5a4232', b='#271b18', w=0.95): return g.posa(g.nom('fu_'), rugos(m, 0.22, 3.4, s), a, w=w, res=0.6, pell=taques(a, b, 5, 0.2, s, 0.15, eix))
def penja(g, x, y, z, l, k=2.3, cols=CALID, col='#ffa42e'):   # un fanal penjat d'un cordill
    g.posa(g.nom('fc_'), con(A(x, y + l, z), A(x, y + 3.6 * k, z), 0.35, 0.35), '#1c1820', w=0.6, res=0.4); fig_portes.llanterna(g, g.nom('fa_'), A(x, y, z), rot((0, 1, 0), 20), k, '#4a4852', cols, 0.8, w=0.95); g.glow(A(x, y, z + 6), 22, col, 0.42); g.fanal(A(x, y - 4, z + 14), col, 0.85, 70)

def tendal(g, y, z, x0=-70.0, x1=70.0, n=14, cau=15.0):
    """Un tendal de franges que travessa la part de dalt i acaba en llengües."""
    W = (x1 - x0) / n
    for i in range(n):
        L = []
        for j in range(8): u = j / 7; x = x0 + W * (i + u); b = np.sin(np.pi * u); L.append(corba([(x * 0.94, y + 13, z - 20), (x, y + 5 + 0.8 * np.sin(i * 1.7), z - 4), (x, y - 0.4 * b, z), (x, y - cau * 0.42 - cau * 0.36 * b, z + 0.6)], pas=8))
        c, d = (('#6e1a24', '#2c0a10'), ('#8d8168', '#4c4232'))[i % 2]; g.posa(g.nom('te_'), graella(np.stack(L, 1)), c, w=1.05, rev='#1c080c' if i % 2 == 0 else '#3c3426', res=0.6, pell=taques(c, d, 9, 0.12, 3 + i, 0.2, (1.6, 0.5, 1)))
    fusta_(g, con((x0, y + 1.5, z - 2), (x1, y + 1.5, z - 2), 1.5, 1.5), 9)

def prestatge(g, x0, x1, y, z, f=11.0, s=3):
    fusta_(g, caixa(((x0 + x1) / 2, y - 1.5, z), ((x1 - x0) / 2, 1.5, f), 0.5), s)
    for x in (x0 + 5, x1 - 5): fusta_(g, con((x, y - 2, z + f * 0.6), (x, y - 11, z - f), 1.2, 1.2), s + 2, (1, 3, 1))

def avui():
    """El mercat de nit: la parada oberta, amb els fanals encesos i la vila adormida al darrere."""
    g = ample('pont', 201); R = g.rg; cel(g, '#3a4a78', '#0d1230', '#5a6a98', s=81, estrelles=30, terra_=10); lluna(g, (26, 62, -200), 12, '#f2f0e0', '#b0b6c8', '#bcd0ff', 0.4); terra_nua(g, '#2e2c3c', '#14131c', 9)
    for i, (x, w, h) in enumerate(((-52, 15, 44), (-24, 13, 34), (2, 16, 26), (32, 13, 32), (58, 17, 46))):
        silueta(g, [(x - w, -14), (x + w, -14), (x + w, h - 11), (x + w + 2.5, h - 12), (x, h + 7), (x - w - 2.5, h - 12), (x - w, h - 11)], -150 + 3 * i, ('#1b2036', '#171b30')[i % 2]); finestreta(g, x + (4 if i % 2 else -5), h * 0.46, -144 + 3 * i, 2.2, 3.0) if i != 2 else None
    for q in (-1, 1): fusta_(g, con((56 * q, -12, 12), (56 * q, 80, 6), 2.8, 2.4), 6 + q, (1, 3, 1))
    prestatge(g, -62, -24, 22, -8, 9, 4); prestatge(g, 24, 62, 22, -8, 9, 8)
    cosa(g, 'fang', 0.70, (-48, 32.5, -6)); crani(g, 'cr1', A(-33, 27.6, -4), rot((0, 1, 0), 26), 1.3, '#c9bda2', w=0.95, ull='#0e1018', fons='#0e1018', dents=4)
    cosa(g, 'saf3', 0.62, (34, 29.6, -5), fig_piles); cosa(g, 'gra3', 0.56, (49, 29.0, -4), fig_piles)
    cosa(g, 'vell', 0.86, (-44, 8, 6)); cosa(g, 'tor3', 0.9, (44, 9, 6), fig_piles)
    tendal(g, 62, 16); penja(g, -26, 45, 8, 16); penja(g, 27, 47, 8, 14); g.fanal(A(0, 40, 40), '#ffb870', 0.35, 90); return g

def cofres():
    """La cambra del tresor: els cofres apilats i ningú que en porti el compte."""
    g = ample('preso', 203); g.pal = {**g.pal, 'paret1': '#46465e', 'paret2': '#34344a', 'paret3': '#25253a'}; ar = lambda x, y, a, b: abs(x) < 24 + a * 0.4 and y < 58 - (x / 24) ** 2 * 12 + b * 0.4
    mur(g, w=(14, 24), h=(11, 15), buit=ar); treu_fons(g); g.posa('w1', caixa((0, 60, ZP - 40), (120, 90, 2), 0.5), '#0d0f1c', w=0, res=4); lloses(g)
    for i in range(11): a = np.pi * (i + 0.5) / 11; bloc(g, A(29 * np.cos(a), 44 + 18 * np.sin(a), ZP + 1), A(4.6, 4.0, 6.0), 400 + i, w=0.95)
    for q in (-1, 1): [bloc(g, A(29 * q, 4 + 10 * i, ZP + 1), A(5.0, 4.8, 6.0), 430 + i + 9 * q, w=0.95) for i in range(5)]
    for i in range(7): x = -21 + 7 * i; g.posa(g.nom('ba_'), con((x, -4, ZP - 4), (x, 62, ZP - 4), 1.0, 1.0), '#565c6e', **ferro_(1.1, i))
    for y in (14, 38): g.posa(g.nom('bh_'), caixa((0, y, ZP - 3), (26, 1.2, 1.0), 0.3), '#4c5264', **ferro_(1.0, int(y)))
    cosa(g, 'rei', 1.12, (-43, 11, -10)); cosa(g, 'ferrer', 0.95, (44, 10, -14)); cosa(g, 'vell', 0.72, (-26, 6, 22)); cosa(g, 'triar', 0.86, (30, 5, 30) if 0 else (62, 14, -44)); cosa(g, 'vell', 0.6, (-62, 30, -30) if 0 else (24, 5, 18))
    R = g.rg
    for i in range(26): x = R.uniform(8, 40) * R.choice((-1, 1)); z = R.uniform(6, 44); g.posa(g.nom('mo_'), torn([(0, -0.3), (1.7, -0.3), (1.7, 0.3), (0, 0.3)], (x, -1.6 + R.uniform(0, 0.7), z), rot((0, 0, 1), R.uniform(-24, 24)) @ rot((1, 0, 0), R.uniform(-20, 20))), '#e0aa48', w=0.6, brill=0.7, res=0.3)
    for x in (-52, 52): torxa(g, (x, 44, ZP + 10), 14, '#6aa8ff', ['#2f6cff', '#8fc6ff', '#f0f8ff'], 0.85)
    g.fanal(A(0, 44, 40), '#a8c0ff', 0.4, 90); return g

def herois():
    """El celler de les gerres: a cada una n'hi ha un que espera, i n'hi ha que ja no poden esperar més."""
    g = ample('fons', 205); g.pal = {**g.pal, 'paret1': '#4a3a4c', 'paret2': '#382c3c', 'paret3': '#281f2e'}; mur(g, w=(16, 26), h=(11, 15)); lloses(g)
    prestatge(g, -64, -20, 46, ZP + 22, 10, 3); prestatge(g, -64, -20, 16, ZP + 22, 10, 5); prestatge(g, 20, 64, 46, ZP + 22, 10, 7); prestatge(g, 20, 64, 16, ZP + 22, 10, 9)
    for v, k, x, y, z in (('fang', 0.62, -54, 55.4, 0), ('negra', 0.60, -39, 55.6, 0), ('fang', 0.55, -26, 54.4, 0), ('reial', 0.60, 28, 55.6, 0), ('fang', 0.60, 43, 55.2, 0), ('negra', 0.62, 58, 55.6, 0),
                          ('reial', 0.66, -50, 26.2, 0), ('fang', 0.66, -32, 25.6, 0), ('fang', 0.6, 27, 25.0, 0), ('negra', 0.72, 46, 27.0, 0)): cosa(g, v, k, (x, y, ZP + 22 + z))
    cosa(g, 'negra', 1.05, (-49, 10, 14)); cosa(g, 'reial', 1.05, (50, 10, 14)); teranyina(g, (-1, 70, ZP + 8), 26, s=5)
    vidres = [(x, z, s) for x, z, s in ((-22, 24, 1.0), (-14, 34, 0.7), (24, 28, 1.0), (15, 36, 0.8))]
    for i, (x, z, k) in enumerate(vidres): g.posa(g.nom('vi_'), placa([(-3 * k, 0), (2.4 * k, -1 * k), (3.4 * k, 5 * k), (-0.6 * k, 9 * k)], 0.8, (x, -2, z), rot((0, 0, 1), 20 * (-1) ** i), r=0.1), '#dfeaf6', w=0.9, brill=0.9, emet=0.25, res=0.3); g.glow(A(x, 1, z + 3), 7, '#9fd0ff', 0.35)
    ciris_ = [(-8, 6, -52), (6, 9, -56), (0, 5, -44)]
    for x, h, z in ciris_: g.posa(g.nom('ci_'), torn([(0, 0), (2.1, 0), (2.0, h), (0, h - 0.4)], (x, -2.4, z)), '#d8cfb8', w=0.8, res=0.4); flama3(g, g.nom('cf_'), A(x, h - 2.0, z), 8, CALID, 1.0, 0.05); g.glow(A(x, h + 1, z + 3), 13, '#ffa42e', 0.4)
    g.fanal(A(0, 16, -40), '#ffb060', 0.9, 70); g.fanal(A(46, 24, 34), '#6ab0ff', 0.55, 50); g.fanal(A(-46, 24, 34), '#ff5a5a', 0.45, 50); return g

def monedes():
    """La veta: a una banda surten blaves i a l'altra vermelles, i pel mig ningú no hi baixa sol."""
    g = ample('mina', 207) if 'mina' in PAL else ample('fons', 207); R = g.rg; g.posa('w1', caixa((0, 40, ZP - 40), (120, 90, 2), 0.5), '#0d0b14', w=0, res=4, ombra=0, pla=1, emet=0.5); terra_nua(g, '#2c2a36', '#131219', 5)
    for i in range(46):   # les parets de roca, que es tanquen cap al fons
        q = R.choice((-1, 1)); y = R.uniform(-6, 84); z = R.uniform(ZP - 26, 20); x = q * (30 + (z - ZP) * 0.24 + abs(y - 30) * -0.10 + R.uniform(0, 26)); pedra(g, x, y, z, R.uniform(9, 16), int(R.integers(999)), '#444154', '#1f1d29')
    for i in range(9): x = -36 + 9 * i; pedra(g, x, 82 - 0.004 * x * x + R.uniform(-3, 3), R.uniform(ZP - 10, ZP + 20), R.uniform(10, 15), 700 + i, '#3a3748', '#1b1924')
    for z in (ZP + 4, -20): [fusta_(g, con((26 * q * (1 + (z - ZP) * 0.006), -6, z), (22 * q * (1 + (z - ZP) * 0.006), 62, z), 2.6, 2.3), 5 + q, (1, 3, 1)) for q in (-1, 1)]; fusta_(g, con((-32 - (z - ZP) * 0.2, 61, z + 1), (32 + (z - ZP) * 0.2, 63, z + 1), 2.6, 2.6), 11)
    # les dues vetes: cristalls amb les arestes vives, com els de les monedes, que surten de terra i de la paret
    for q, cols, llum in ((-1, SA, '#2f8cff'), (1, GR, '#ff2f4a')):
        for i, (x, y, z, a, l, r) in enumerate(((36, -5, 4, 16, 40, 6.6), (47, -5, 8, -4, 56, 8.4), (57, -5, 6, -20, 42, 7.0), (28, -5, 16, 36, 23, 4.8), (53, -5, 22, 10, 25, 5.4), (41, -5, 22, 28, 19, 4.4), (66, 30, -8, 66, 25, 5.0), (66, 50, -20, 88, 24, 4.8))):
            d = rot((0, 0, 1), a * q) @ A(0.0, 1, 0.16); fig_piles.punxa(g, g.nom('px_'), A(x * q, y, z), d / np.linalg.norm(d), l, r, cols, 40 + i, 1.15)
        for i, (x, z, k) in enumerate(((36, 26, 7), (50, 32, 6), (60, 24, 8), (27, 22, 5))): pedra(g, x * q, -3, z, k, 60 + i, '#444154', '#1f1d29')
        g.glow(A(47 * q, 22, 26), 38, llum, 0.36); g.fanal(A(34 * q, 26, 40), llum, 0.8, 62); g.glow(A(62 * q, 50, 0), 18, llum, 0.3)
    penja(g, 0, 40, ZP + 6, 20, 1.7)
    for x in (-7, 7): g.posa(g.nom('ra_'), caixa((x * 1.0, -3.4, -10), (0.9, 0.9, 74), 0.2), '#4a4a58', **ferro_(1.0, 7 + x))
    for i in range(9): fusta_(g, caixa((0, -4.4, ZP + 8 + 15 * i), (13, 0.9, 2.6), 0.3), 60 + i)
    return g

FA = dict(avui=avui, cofres=cofres, herois=herois, monedes=monedes)
def fes(v): return FA[v]()
NOMS = {'botiga_avui': 'avui', 'botiga_cofres': 'cofres', 'botiga_herois': 'herois', 'botiga_monedes': 'monedes'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
