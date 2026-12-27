# Icones (18): el tret a L'Eixam dels herois de la 0.069. De cada un, la cosa amb què el fa, i prou.
import importlib
from peces import *
from fig_icones import *
from fig_icones2 import xispes, ona, clivellar
H = lambda n: importlib.import_module('fig_heroi_' + n)

def fes(v):
    g = fig(); B = g.R.T
    if v == 'barrilada':   # la bóta que roda, de cara, amb el vi que s'escapa i l'aire que deixa al darrere
        R = H('boter'); c = B @ A(1.4, -0.4, 0); T = B @ rot((0, 1, 0), 16) @ rot((1, 0, 0), 90); f = R.fusta_(4, (1, 1, 1)); g.posa('cos', torn([(0, -8), (7.4, -8), (9.6, 0), (7.8, 7.4), (6.6, 7.4), (6.6, 5.6), (0, 5.6)], c, T, suau=False), R.FUS, w=1.6, res=0.14, pell=f); g.posa('cer', aro(c + T @ A(0, 6.2, 0), 6.7, 8.7, 1.1, T, 0.3), R.FER, w=1.3, brill=0.4, res=0.12); g.posa('cer2', aro(c + T @ A(0, 0.5, 0), 8.6, 10.1, 1.1, T, 0.3), R.FER, w=1.2, brill=0.4, res=0.12); q = lambda x, y, z=5.8: c + T @ A(x, z, -y)
        for x in (-2.6, 2.6): g.raya([q(x, -5.9), q(x, 5.9)], 0.7, marge=0.9)
        g.posa('vi', tubm(corba([q(-0.6, 4.0), q(0.8, 1.4), q(-1.2, -0.8), q(0.4, -4.2)], pas=6), 1.2 * np.sin(np.linspace(0.2, np.pi - 0.2, 19)) + 0.1, 8), '#ff5a6a', w=1.0, emet=1, ombra=0); g.glow(q(0, 0, 7), 9, '#ff5a5a', 0.5)
        for i, (y, l) in enumerate(((5.6, 4.0), (0.2, 5.0), (-5.4, 4.0))): g.posa('air%d' % i, tubm(np.array([B @ A(-10.0 - l * t, y, 0) for t in np.linspace(0, 1, 9)]), 0.7 * np.sin(np.linspace(0.3, np.pi - 0.1, 9)), 8), '#ffd8c0', w=0.9, emet=0.85, ombra=0)
    elif v == 'espores':   # el bolet que rebenta
        R = H('boletaire'); T = B @ rot((0, 0, 1), 6); c = B @ A(0, -0.4, 0); g.posa('peu', U(con(B @ A(0.6, -9.4, 0), c, 3.6, 2.8), ovoide(B @ A(0.6, -8.8, 0), (4.4, 2.6, 4.2)), k=1.2), '#d8d0b0', w=1.4, res=0.13, pell=taques('#e6dcba', '#93906c', 2, 0.24, 3)); K = torn([(0, -1.4), (9.4, -2.6), (11.2, -0.6), (10.0, 4.0), (6.4, 7.6), (0, 9.0)], c, T, suau=True); g.posa('cap', K, R.VERM, w=1.6, brill=0.4, res=0.14, pell=taques(R.VERM, R.VERM2, 3.4, 0.22, 4, 0.2)); q = lambda x, y: toca(K, c + T @ A(x, y, 0), T @ A(0, 0, -1), 60)
        for i, (x, y, r) in enumerate(((-5.4, 3.0, 2.2), (1.2, 4.6, 2.6), (6.6, 1.4, 1.9), (-1.6, 0.2, 1.5))): p, n = q(x, y); g.posa('pic%d' % i, ovoide(p, (r, r * 0.9, 0.6), base(T @ A(0, 1, 0), n)), R.PIC, w=1.0, emet=0.95, ombra=0, res=0.09)
        g.glow(c + B @ A(0, 3, 9), 13, R.LL, 0.42); xispes(g, [(-11.4, 8.6, -1.0, 1.0, 0.7), (-6.2, 12.0, -0.4, 1.2, 0.6), (8.6, 11.0, 0.7, 1.1, 0.7), (11.8, 6.4, 1.0, 0.8, 0.5), (1.6, 13.0, 0.1, 1.0, 0.55)], '#d8ff9a')
    elif v == 'brases':    # la pala del Carboner, curulla de brasa
        a, b = B @ A(-10.6, -12.0, 0), B @ A(-1.6, -2.8, 0); d = (b - a) / np.linalg.norm(b - a); Z = B @ A(0, 0, 1); X = np.cross(d, Z); T = np.stack([X, d, Z], 1); g.posa('pal', con(a, b, 1.45, 1.25), FU, w=1.5, res=0.13, pell=fusta(3, eix=(1.2, 1.2, 0.8))); c = b + d * 6.0; P = [(-1.6, -6.4), (1.6, -6.4), (5.6, -4.4), (6.0, 2.0), (4.0, 6.8), (0, 8.4), (-4.0, 6.8), (-6.0, 2.0), (-5.6, -4.4)]
        g.posa('pala', placa(P, 1.4, c, T, r=0.3, bisell=0.4), AC, w=1.55, res=0.13, brill=0.6, pell=metall(AC, AC2, 4)); R = H('carboner')
        for i, (x, y, r) in enumerate(((-2.4, -0.6, 2.9), (2.6, 0.4, 3.0), (0.2, 3.6, 2.7), (0.4, 0.6, 2.8))): p = c + T @ A(x, y, 1.8 + (i == 3) * 1.6); g.posa('br%d' % i, cares(rugos(ovoide(p, (r, r * 0.86, r * 0.8), T), 0.25, 1.4, i), 1.5, 0.5, i), '#ff8a2a', w=1.15, emet=0.75, res=0.12, pell=lambda V, N, p=p, i=i: hexa('#ffd070') + (hexa('#4a2018') - hexa('#ffd070')) * st(0.0, 0.32, soroll3(V * 0.55, 3 + i))[:, None])
        flama3(g, 'f', c + T @ A(-0.4, 2.6, 3.6), 8.8, k=1.05, inc=0.12); g.glow(c + B @ A(0, 1, 5), 12, '#ff8a3a', 0.5); xispes(g, [(-3.6, 10.6, -1.2, 1.2, 0.5), (11.8, 9.0, 1.2, 1.0, 0.5)], '#ffe2a0')
    elif v == 'redoble':   # el timbal, picat al bell mig, i el so que en surt
        R = H('timbaler'); T = B @ rot((0, 0, 1), -7) @ rot((1, 0, 0), 34); c = B @ A(0, -3.6, 0); g.posa('cx', torn([(0, -5.4), (8.0, -5.4), (8.4, 0), (8.0, 5.0), (0, 5.0)], c, T), '#34507c', w=1.55, res=0.14, pell=taques('#3a5a8c', '#1f2f50', 2.6, 0.24, 4)); K = [c + T @ A(np.cos(k * np.pi / 7) * 8.5, (1, -1)[k % 2] * 3.7, np.sin(k * np.pi / 7) * 8.5) for k in range(8)]; g.posa('zz', tubm(np.concatenate([np.linspace(K[i], K[i + 1], 8, endpoint=False) for i in range(7)]), 0.55, 7), '#f0e6d0', w=0.9)
        for s in (-1, 1): g.posa('ce%d' % s, aro(c + T @ A(0, 5.2 * s, 0), 7.4, 9.1, 1.0, T, 0.3), OR, w=1.3, brill=0.5, res=0.12, pell=metall(OR, OR2))
        g.posa('pe', torn([(0, 5.6), (7.8, 6.2), (7.8, 4.6), (0, 4.2)], c, T), '#ffe3a0', w=1.0, emet=0.45, res=0.13, pell=lambda V, N: hexa('#fff6d0') + (hexa('#eda848') - hexa('#fff6d0')) * st(1.0, 7.6, np.linalg.norm((V - c) @ T * A(1, 0, 1), axis=1))[:, None]); p = c + T @ A(0, 5, 0); g.glow(p + B @ A(0, 0, 3), 9, '#ffb648', 0.5)
        for i, r in enumerate((9.6, 12.4)): [ona(g, 'o%d%d' % (i, s), p + B @ A(0, 1.0, 0), r, '#ffd890', 90 + s * 38 - 17, 90 + s * 38 + 17, 0.75 - 0.12 * i) for s in (-1, 1)]
        h = p + B @ A(0.4, 0.6, 1.5); e = h + B @ A(4.6, 9.0, 2); g.posa('mc', con(h, e, 0.75, 0.6), FU, w=1.15, res=0.1); g.posa('mb', esfera(h, 2.1), '#fff0cc', w=1.25, emet=0.25, res=0.11)
    elif v == 'guardia':   # una abella, grossa i de mal geni
        c = B @ A(-0.4, -1.2, 0); T = B @ rot((0, 0, 1), -12); q = lambda x, y, z=0.0: c + T @ A(x, y, z); fr = lambda V, N: (lambda x: np.where((np.sin(x * 0.92 + 0.9) > 0.05)[:, None], hexa('#ffc42a'), hexa('#2a1a1c')) * (1 + 0.12 * soroll3(V * 0.5, 3))[:, None])(((V - c) @ T)[:, 0])
        for s, (a, l, w) in enumerate(((112, 9.6, 3.9), (142, 8.4, 3.3))): R2 = T @ rot((0, 0, 1), a - 90); g.posa('al%d' % s, placa([(np.sin(t) * w, l * 0.5 + np.cos(t) * l * 0.5) for t in np.linspace(0, 2 * np.pi, 22, endpoint=False)], 0.4, q(1.4 - 1.6 * s, 4.0, -1.4 - s), R2, r=0.2), '#e8f2ff', w=1.3, emet=0.4, res=0.12, pell=taques('#f4f9ff', '#a8c0dc', 2.2, 0.3, s))
        g.posa('cos', ovoide(q(-2.2, 0), (7.6, 5.2, 5.0), T), '#ffc42a', w=1.55, res=0.13, brill=0.3, pell=fr); g.posa('cap', ovoide(q(6.6, 0.6, 0.6), (4.0, 4.1, 3.9), T), '#2a1a1c', w=1.45, res=0.12, brill=0.4); g.posa('coll', ovoide(q(3.6, 0.8, 0.2), (2.6, 4.7, 4.5), T), '#e8a83a', w=1.1, res=0.13, pell=taques('#f0b84a', '#a0642a', 1.0, 0.36, 5)); g.posa('fi', con(q(-9.4, -0.5), q(-13.6, -1.4), 1.3, 0.12), '#3a2426', w=1.2, res=0.09)
        for s, (x, z) in enumerate(((6.4, 4.0), (9.0, 2.6))): p = q(x, 1.0, z); g.posa('ull%d' % s, placa([(-1.4, -0.9), (1.3, -0.5), (1.3, 0.5), (-1.4, 1.5)][::1], 0.3, p + B @ A(0, 0, 0.8), T, r=0.1), '#ffe9a0', w=0, emet=1, ombra=0, res=0.07); g.glow(p + B @ A(0, 0, 1.4), 2.8, '#ffc640', 0.6)
        for s in (0, 1): g.posa('an%d' % s, tubm(corba([q(7.6 + s, 4.0, 1), q(9.4 + s * 1.4, 7.0, 1), q(12.0 + s, 7.6 - s, 1)], pas=6), 0.42, 7), '#2a1a1c', w=0.9)
        for i, x in enumerate((-4.0, -0.6, 2.8)): g.posa('po%d' % i, tubm(corba([q(x, -4.2, 2), q(x - 0.8, -7.0, 2.4), q(x + 0.8, -8.8, 2.4)], pas=5), 0.5, 7), '#2a1a1c', w=0.9)
        [g.posa('v%d' % i, tubm(np.array([q(-11.8 + 1.6 * i, 6.8 - 3.6 * i) + T @ A(-3.2 * t, 0, 0) for t in np.linspace(0, 1, 8)]), 0.55 * np.sin(np.linspace(0.3, np.pi - 0.1, 8)), 7), '#ffe9a0', w=0.8, emet=0.8, ombra=0) for i in range(2)]
    elif v == 'elements':  # un matràs que bull, amb una bombolla de cada element que en surt
        R = H('homuncle'); c = B @ A(0, -5.4, 0); T = B; pr = [(0, -6.6), (3.4, -6.4), (7.6, -2.4), (7.4, 2.4), (3.0, 6.0), (2.6, 9.0), (3.4, 9.4), (3.4, 10.2), (0, 10.2)]; g.posa('vid', torn(pr, c, T, suau=True), '#8df03c', w=1.55, emet=0.7, ombra=0, res=0.13, pell=lambda V, N: (lambda y: np.where((y > 1.6)[:, None], hexa('#4d7a78'), np.where((y > 0.9)[:, None], hexa('#f0ffd0'), hexa('#a6ff4a') + (hexa('#2f8a3a') - hexa('#a6ff4a')) * st(1.0, -6.4, y)[:, None])))(((V - c) @ T)[:, 1] + 0.3 * np.sin(((V - c) @ T)[:, 0]))); g.posa('br', tubm(corba([c + B @ A(-5.4, 2.6, 5.4), c + B @ A(-6.2, 0, 5.4), c + B @ A(-5.2, -2.6, 5.8)], pas=6), 0.6, 7), '#ffffff', w=0, emet=1, ombra=0); g.glow(c + B @ A(0, 0, 6), 10, R.LL, 0.5)
        for i, (x, y, r, col, cl) in enumerate(((-7.6, 7.2, 3.0, '#ff8a3a', '#ffe0a0'), (0.2, 9.8, 2.6, '#86d6ff', '#eefaff'), (7.8, 7.0, 3.0, '#b18cff', '#f0e6ff'))): p = B @ A(x, y, 1); g.posa('bo%d' % i, esfera(p, r), col, w=1.35, emet=0.7, ombra=0, res=0.11, pell=taques(col, cl, 2.4, 0.35, i)); g.posa('bl%d' % i, ovoide(p + B @ A(-r * 0.35, r * 0.4, r * 0.85), (r * 0.26, r * 0.2, 0.2), B), '#ffffff', w=0, emet=1, ombra=0, res=0.07); g.glow(p, r * 2.1, col, 0.5)
    elif v == 'llumetes':  # l'espelma d'una banya i les llumetes que s'hi apleguen
        R = H('cervol'); a = B @ A(-0.4, -9.6, 0); g.posa('ce', rugos(con(a, a + B @ A(0, 10.2, 0), 3.9, 3.5), 0.3, 1.6, 3), R.CER, w=1.55, res=0.14, pell=taques(R.CER, R.CER2, 2.2, 0.26, 4)); [g.posa('go%d' % i, tub([a + B @ A(x, 10.0, 2.6), a + B @ A(x * 1.12, 10.0 - l, 3.3)], [1.1, 0.9], k=0.4), R.CER, w=1.15, res=0.12) for i, (x, l) in enumerate(((-2.9, 4.4), (0.2, 6.4), (2.8, 3.4)))]; t = a + B @ A(0, 10.4, 0)
        flama3(g, 'f', t, 11.0, ('#1fae9c', '#5ff0d0', '#eafff8'), 1.15, 0.1); g.glow(t + B @ A(0, 4, 3), 10, R.LL, 0.55)
        for i, (x, y, r) in enumerate(((-9.6, 5.6, 1.7), (9.4, 1.4, 1.9), (8.4, 10.6, 1.4), (-8.6, -5.0, 1.4))): p = B @ A(x, y, 1); g.posa('ll%d' % i, esfera(p, r), '#d8fff4', w=1.2, emet=1, ombra=0, res=0.09); g.glow(p, r * 3.2, R.LL, 0.6)
    elif v == 'cavall':    # el crani del cavall del Comte, amb la crin encesa
        R = H('arnau'); R.cavall(g, 'cv', B @ A(0.2, -1.6, 0), B @ rot((0, 0, 1), 6) @ rot((0, 1, 0), 14), 1.32, True)
    return g

NOMS = {'ic_t_barrilada': 'barrilada', 'ic_t_espores': 'espores', 'ic_t_brases': 'brases', 'ic_t_redoble': 'redoble', 'ic_t_guardia': 'guardia', 'ic_t_elements': 'elements', 'ic_t_llumetes': 'llumetes', 'ic_t_cavall': 'cavall'}
if __name__ == '__main__': fes('barrilada').fes('ic_t_barrilada')
