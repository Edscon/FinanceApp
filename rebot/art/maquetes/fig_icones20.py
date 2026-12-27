# Icones (20): el tret a L'Eixam dels herois de la 0.071. De cada un, la cosa amb què el fa, i prou.
import importlib
from peces import *
from fig_icones import *
from fig_icones2 import xispes, ona, clivellar
H = lambda n: importlib.import_module('fig_heroi_' + n)
def drap_(a, b, s=3): return taques(a, b, 2.4, 0.26, s, 0.22)

def fes(v):
    g = fig(U={'sega': 40, 'titelles': 33, 'filo': 32, 'plats': 32, 'quiquiriquic': 31}.get(v, 28)); B = g.R.T
    if v == 'plats':       # el bol ple, amb un pebrot que hi crema i el fum
        c = B @ A(0, -4.0, 0); T = B @ rot((1, 0, 0), 26); h = lambda x, y, z=0.0: c + T @ A(x, y, z)
        g.posa('bol', torn([(0, -7.4), (4.8, -7.4), (5.2, -6.0), (9.6, -2.6), (11.8, 2.8), (12.6, 3.7), (11.8, 4.7), (10.6, 3.5), (0, 2.5)], c, T), '#c4603a', w=1.55, brill=0.35, res=0.15, pell=taques('#cc6a40', '#6e2a24', 3.0, 0.2, 5)); q = np.random.default_rng(2)
        g.posa('sop', U(ovoide(h(0, 3.7, 0), (10.8, 1.6, 10.6), T), *[esfera(h(q.uniform(-7.4, 7.4), 4.7, q.uniform(-4, 7)), q.uniform(1.3, 2.2)) for i in range(8)], k=0.5), '#ffb040', w=1.2, emet=0.85, ombra=0, res=0.15, pell=lambda V, N: hexa('#ff9a34') + (hexa('#fff0b0') - hexa('#ff9a34')) * (st(0.2, 0.95, N[:, 1]) * 0.8)[:, None])
        p = B @ A(-0.8, 0.6, 3); d = B @ A(0.18, 1, 0); P = corba([p, p + d * 5.4 + B @ A(1.0, 0, 0), p + d * 10.6 + B @ A(-0.6, 0, 0)], pas=8); g.posa('peb', tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.4, 0.9, 1], [2.7, 2.9, 0.9, 0.05]), 12), '#e2322e', w=1.45, brill=0.7, pell=drap_('#ee3e34', '#8a1420', 4)); flama3(g, 'fl', p + d * 8.8 + B @ A(0, 0, 0.6), 6.4, k=0.95)
        [g.posa('fu%d' % i, tubm(corba([B @ A(x, 1.6, 2), B @ A(x + 1.6 * q, 5.0, 2), B @ A(x - 0.8 * q, 8.6, 2), B @ A(x + 1.0 * q, 12.0, 2)], pas=8), np.concatenate([np.linspace(0.25, 0.95, 13), np.linspace(0.95, 0.1, 12)]), 8), '#ffe9c8', w=1.0, emet=0.7, ombra=0) for i, (x, q) in enumerate(((-7.4, 1), (7.4, -1)))]
        g.glow(B @ A(0, 3, 6), 13, '#ff9a40', 0.4); xispes(g, [(-10.4, 8.6, -0.6, 1, 0.6), (10.6, 9.8, 0.6, 1, 0.55)], '#ffd070')
    elif v == 'titelles':  # la creu de fusta, els fils i una mà d'os que n'ha quedat penjada
        R = H('titellaire'); T = B @ rot((0, 0, 1), 9) @ rot((1, 0, 0), 62); L = R.creu(g, 'cr', B @ A(0, 7.6, 0), T, 2.35); p = B @ A(0.6, -7.8, 1); M = B @ rot((0, 0, 1), -4)
        crani(g, 'cr2', p + M @ A(0, 1.2, 0), M, 0.98, R.OS, w=1.35, barra=True, ull=R.LL, dents=5, pell=taques(R.OS, R.OS2, 1.8, 0.24, 6)); g.glow(p + B @ A(0, 0.4, 6), 7, R.LL, 0.42)
        for i, (a, x, y) in enumerate(((L[0], -5.4, 3.6), (L[1], 5.4, 3.6), (L[4], 0.2, 6.6))): R.fil(g, 'fi%d' % i, a, p + M @ A(x, y, 1), 0.0)
        xispes(g, [(-11.4, -3.0, -1, 0.4, 0.55), (11.6, -1.0, 1, 0.6, 0.6)], R.LLB)
    elif v == 'filo':      # el granat gros que surt de la roca, amb el cartutx a punt
        R = H('barrinaire'); c = B @ A(0, -8.4, 0); g.posa('ro', cares(rugos(ovoide(c, (11.4, 5.0, 7.0), B), 0.3, 3, 4), 12, 0.6, 3, bloc=True), '#6a5a62', w=1.5, res=0.15, pell=taques('#77666e', '#3a2f3a', 3, 0.22, 5, 0.2))
        for i, (x, a, L, r) in enumerate(((-1.6, 6, 17.6, 3.5), (-5.6, 32, 12.4, 2.7), (3.4, -22, 13.0, 2.7), (7.0, -52, 8.4, 2.0))): R.cristall(g, 'cr%d' % i, c + B @ A(x, 2.0, 1), B @ rot((0, 0, 1), a) @ A(0, 1, 0.08), L, r, i + 2, 1.45, 0.45)
        R.barrina(g, c + B @ A(4.6, 5.0, 7.6), B @ A(0.26, 1, 0.1), 1.6); g.glow(B @ A(-2, 2, 5), 13, R.GRA, 0.32)
    elif v == 'quiquiriquic': # el cap del gall, cantant
        R = H('penell'); T = B @ rot((0, 1, 0), 44) @ rot((1, 0, 0), -14); m = len(g.P) if hasattr(g, 'P') else None; R.cap_penell(g, B @ A(-3.6, -1.6, 0), T, 'a', 1.42)
        for i, r in enumerate((8.0, 11.6)): ona(g, 'o%d' % i, B @ A(1.6, 0.6, 3), r, '#ffe9a0', -34, 40, 1.05 - 0.1 * i)
    elif v == 'gebre':     # un floc que es trenca en caramells
        R = H('hivernera'); c = B @ A(0, 0, 0); R.floc(g, 'fl', c + B @ A(0, 0, 2.0), 12.6, B @ rot((0, 0, 1), 10), '#dff6ff', w=1.45, q=0.115)
        for i in range(6): a = 40 + 60 * i; d = B @ rot((0, 0, 1), a) @ A(0, 1, 0); R.caramell(g, 'ca%d' % i, c + d * 1.4, d, 9.4, 2.4, i + 2, 1.35, 0.5)
        g.posa('nu', gemma(c + B @ A(0, 0, 3.4) - B @ A(0, 2.6, 0), B @ A(0, 1, 0), 5.2, 2.5, 6, 3, 0.5), R.COR, w=1.25, brill=0.9, emet=0.55, res=0.1); g.glow(c + B @ A(0, 0, 5), 12, R.LL, 0.36); g.glow(c + B @ A(0, 0, 6), 5, R.COR, 0.4)
    elif v == 'sega':      # la dalla i l'ànima que se'n va
        R = H('dalla'); d = B @ rot((0, 0, 1), -20) @ A(0, 1, 0); R.dalla(g, B @ A(3.4, -3.6, 0), d, 13.0, B @ A(0, 0, 1), 1.0); R.anima(g, 'an', B @ A(-7.0, -13.6, 4), B @ A(0.12, 1, 0), 2.3)
    return g

NOMS = {'ic_t_plats': 'plats', 'ic_t_titelles': 'titelles', 'ic_t_filo': 'filo', 'ic_t_quiquiriquic': 'quiquiriquic', 'ic_t_gebre': 'gebre', 'ic_t_sega': 'sega'}
if __name__ == '__main__': fes('plats').fes('ic_t_plats')
