# Les boles (3): els herois de la 0.070 fets un cabdell. El mateix cap i la mateixa llum que quan van drets, i tot rodó.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)
C = A(0, 9.0, 0)

def escura(g, T):
    """Una bola de sutge amb totes les pues enfora: el raspall és ell."""
    R = H('escura'); B = T @ rot((0, 1, 0), 4); R.pues(g, 'pub', C + A(0, 0, -2.6), B @ rot((0, 0, 1), 6), 13.2, 30, 5, '#2c2734'); R.pues(g, 'puf', C + A(0, 0, -1.0), B, 11.4, 26, 8, '#48424f')
    g.posa('bola', rugos(ovoide(C, (8.0, 7.7, 7.6)), 0.22, 2.2, 5), R.CARB, w=1.2, res=0.13, pell=drap('#524c69', '#221d2f', 5)); R.cap_escura(g, C + T @ A(0.2, 1.6, 3.2), T @ rot((1, 0, 0), 5), '', 1.14, 0.0, 0.62)

def moliner(g, T):
    """La torre sola, que roda de cap a cap amb les aspes obertes: una roda de molí."""
    R = H('moliner'); R.moli(g, C + T @ A(0, 1.6, 0), T, '', 1.16, 26.0, True, 13.6)
    p = C + T @ A(0, -5.4, 0); g.posa('sac', velo(p, 7.2), R.SAC, w=1.1, res=0.14, pell=drap(R.SAC, R.SAC2, 5))

def velo(p, r): return rugos(ovoide(p, (r * 1.12, r * 0.62, r)), 0.2, 3.0, 4)

def pastor(g, T):
    """Tot llana: ell, la pell del marrà i el xai, embolicats en una sola bola."""
    R = H('pastor'); BO = [(C, np.array((7.4, 7.0, 7.0)))]
    for i in range(22): a = 2 * np.pi * i / 11 + 0.28 * (i // 11); e = (-0.5, 0.35)[i // 11]; d = A(np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)); BO.append((C + d * 6.4, np.full(3, 2.6)))
    R.velló(g, 'bola', BO, 4, 0.25, ((-5.4, 5.4, 1.4, 0.6), (5.6, 5.0, 1.5, 2.2), (-6.4, 11.6, 1.3, 1.0))); R.cap_pastor(g, C + T @ A(-0.4, 3.0, 4.2), T, '', 1.02); R.xai(g, C + T @ A(6.4, -4.0, 6.6), T @ rot((0, 0, 1), 8), 0.86)

def teixidora(g, T):
    """El cabdell és ella: el fil li va embolicant la cara, i les potes surten per on poden."""
    R = H('teixidora'); R.cabdell(g, 'bola', C, 8.8, T, 5); R.cap_teixidora(g, C + T @ A(0.3, 1.6, 4.6), T @ rot((1, 0, 0), 3), '', 1.0)
    q = lambda *v: C + T @ A(*v)
    for i, P in enumerate((((-6.4, 2.6, -1), (-13.0, 9.0, -1), (-17.4, 4.0, 0), (-18.6, -4.4, 1)), ((-7.0, -1.6, 0), (-12.8, 1.4, 1), (-15.0, -4.0, 2), (-13.6, -9.0, 3)), ((6.4, 2.6, -1), (13.0, 8.4, -1), (17.4, 3.2, 0), (18.2, -5.0, 1)), ((7.0, -1.6, 0), (12.6, 1.0, 1), (14.8, -4.4, 2), (13.2, -9.0, 3)))): R.pota(g, 'po%d' % i, [q(*v) for v in P], 1.05)

def bus(g, T):
    """El casc sol, que ja és una bola: el rap no s'ha mogut de la finestra."""
    R = H('bus'); R.casc(g, C + A(0, 0.4, 0), T, '', 1.26)

def nuvol(g, T):
    """Tot núvol, i un impermeable que ja no troba on posar-se."""
    R = H('nuvol'); R.cap_nuvol(g, C + T @ A(0, 0.2, 0), T, '', 1.12, 0.6, False)
    for i, (x, y, z, l) in enumerate(((-9.0, -5.0, 1, 2.2), (-5.0, -6.2, 3, 2.6), (6.0, -6.0, 3, 2.4), (10.6, -4.2, 1, 2.0), (-13.6, -3.0, 0, 1.8))): p = C + A(x, y, z); g.posa('go%d' % i, con(p, p + A(0.3, l, 0), 0.5, 0.05), R.AIG, w=0.5, emet=0.75, ombra=0, res=0.07)

def ocellaire(g, T):
    """La gàbia rodola i l'ocell s'agafa fort a la perxa."""
    R = H('ocellaire'); R.gabia(g, C + T @ A(0, -0.6, 0), T, '', 1.2)
    for i, a in enumerate((118, 146, 214, 242, -118, -142)): d = T @ rot((0, 0, 1), a) @ A(0, 1, 0); R.ploma(g, 'pl%d' % i, C + d * 5.4 + A(0, -0.8, -3.0), d, T @ A(0.1, 0, 1), 8.6, 2.0, (R.PLO3, R.PLO, R.ROIG)[i % 3], R.PLO2, (R.PLO4, '#ff9a5a')[i % 3 == 2], 0.85, 4 + i)

def astrologa(g, T):
    """Una bola de nit estelada, amb els cabells com una cua d'estel i els planetes que encara li donen voltes."""
    R = H('astrologa'); R.esfera_armillar(g, C + T @ A(0, 1.0, -4.6), T @ rot((0, 1, 0), 8), 1.10, 20.0); g.posa('bola', ovoide(C, (8.4, 8.0, 7.8)), R.NIT, w=1.2, res=0.13, pell=R.nit(4, 0.0, 17.0)); R.cap_astrologa(g, C + T @ A(0.4, 2.0, 4.2), T, '', 1.04, 1.4)

def fes(v): alt = dict(escura=46, moliner=48, pastor=40, teixidora=46, bus=42, nuvol=38, ocellaire=42, astrologa=42).get(v, 42); g = Figura(gir=-25, cap=0, U=62 if v == 'moliner' else 54, y0=alt - 9.0, alt=alt + 1.0); globals()[v](g, rot((0, 0, 1), -6)); return g
NOMS = {'escura_bola': 'escura', 'moliner_bola': 'moliner', 'pastor_bola': 'pastor', 'teixidora_bola': 'teixidora', 'bus_bola': 'bus', 'nuvol_bola': 'nuvol', 'ocellaire_bola': 'ocellaire', 'astrologa_bola': 'astrologa'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
