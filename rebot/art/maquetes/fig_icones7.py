# Icones (7): el que passa a mitja nit a L'Eixam. Una cosa sola a cada icona, i que es llegeixi a la mida d'una ungla.
from peces import *
from fig_icones import *
import fig_icones as I
from fig_icones2 import xispes, ona


def fes(v):
    g = fig()
    if v == 'cuca':      # una cuca de llum que vola torta, amb les ales obertes: la cua és el que mana
        B = g.R.T; T = B @ rot((0, 0, 1), -20); q = lambda x, y, z=0.0: T @ A(x, y, z); el = lambda a, b, n=26: [(a * np.cos(t), b * np.sin(t)) for t in np.linspace(0, 2 * np.pi, n, endpoint=False)]
        for s in (-1, 1):
            R = T @ rot((0, 0, 1), -56 * s); c = q(1.6 * s, 2.2, -1.2) + R @ A(0, 6.4, 0)
            g.posa('ala%d' % s, placa(el(3.3, 7.2), 0.4, c, R, r=0.05), '#d6e8f0', w=1.35, res=0.13, emet=0.2, pell=taques('#e4f1f6', '#a9c6d4', 2.2, 0.3, 3 + s))
            for i, x in enumerate((-1.1, 0.4, 1.7)): g.raya([c + R @ A(x * 0.4, -5.6, 0.3), c + R @ A(x, 0.5, 0.3), c + R @ A(x * 1.2, 5.0 - abs(x), 0.3)], 0.42, marge=0.9)
        g.posa('cua', ovoide(q(0, -5.4), (4.5, 6.4, 4.3), T), '#8dffd0', w=1.5, res=0.14, emet=0.85, pell=lambda V, N: hexa('#5fe0b0') + (hexa('#f4fff8') - hexa('#5fe0b0')) * st(-0.2, 0.9, N @ (B @ A(-0.2, 0.25, 1)))[:, None])
        for y in (-3.2, -6.0): g.raya([q(4.4 * np.sin(a), y - 0.9 * np.cos(a), 4.4 * np.cos(a)) for a in np.linspace(-1.2, 1.2, 12)], 0.5, marge=0.9)
        g.posa('pit', ovoide(q(0, 1.2), (4.3, 3.0, 3.6), T), '#8a3f2e', w=1.5, res=0.13, brill=0.4, pell=taques('#9a4a34', '#5a2420', 1.6, 0.3, 4))
        g.posa('cap', ovoide(q(0, 4.6, 0.4), (3.2, 2.7, 3.0), T), '#2a2129', w=1.5, res=0.12, brill=0.3)
        for s in (-1, 1):
            g.posa('ant%d' % s, tubm(corba([q(1.2 * s, 6.4, 0.6), q(2.6 * s, 9.2, 0.8), q(5.2 * s, 10.4, 0.8)], pas=8), np.linspace(0.62, 0.4, 17), 8), '#2a2129', w=1.0)
            g.posa('ull%d' % s, esfera(q(1.7 * s, 5.0, 2.9), 0.8), '#ffd97a', w=0.5, emet=1, res=0.07)
        g.glow(q(0, -5.4, 6), 12.0, '#8dffd0', 0.55)
    elif v == 'lluna':   # la lluna roja: plena, tacada, i amb un núvol que li passa per davant
        s = esfera((0, 1.0, 0), 9.4); g.posa('ll', s, '#d9483a', w=1.6, res=0.15, emet=0.42, pell=taques('#e8553f', '#8f1f2c', 3.4, 0.34, 4, 0.2))
        for cx, cy, r in ((-3.6, 4.4, 2.4), (3.4, 0.6, 1.7), (-1.6, -1.6, 1.2), (4.6, 5.6, 1.0)):
            g.raya([cara(s, cx + r * np.cos(a), cy + r * np.sin(a))[0] for a in np.linspace(0.5, 5.3, 16)], 0.55, marge=0.8)
        nuv = U(ovoide((-6.6, -5.6, 8.4), (5.2, 2.3, 2.2)), ovoide((0.4, -4.6, 9.0), (5.6, 3.0, 2.4)), ovoide((7.0, -6.0, 8.4), (4.6, 2.1, 2.2)), ovoide((3.6, -7.2, 8.6), (5.6, 1.9, 2.0)), k=1.4)
        g.posa('nuv', nuv, '#3b2c47', w=1.5, res=0.15, pell=taques('#47354f', '#2a1f36', 2.6, 0.3, 6))
        for i, (x, y, r) in enumerate(((-9.6, 8.6, 0.75), (9.8, 9.4, 0.6), (10.6, 2.4, 0.5))): g.posa('es%d' % i, esfera(g.R.T @ A(x, y, 2), r), '#ffd9c4', w=0.6, emet=1, res=0.07)
        g.glow((0, 1.0, 7), 14.0, '#ff4a3a', 0.5)
    elif v == 'garsa':   # el cap de la garsa, amb la moneda al bec i l'ull posat en tu
        import fig_garsa as G
        g = Figura(gir=-8, cap=8, U=22, y0=11.6, px=38); T = rot((0, 1, 0), 54) @ rot((0, 0, 1), -6) @ rot((1, 0, 0), 4); c = A(-3.4, 0.6, 0)
        g.posa('coll', comu(ovoide(c + A(-0.6, -5.0, -1.0), (4.3, 4.6, 4.4)), pla(c + A(0, -8.2, 0), (0, -1, 0)), 0.3), G.NE, w=1.0, res=0.13, pell=taques(G.NE, G.NE2, 1.5, 0.3, 8, 0.2))
        g.posa('pit', comu(ovoide(c + A(0.6, -7.4, 1.6), (4.4, 2.6, 4.0)), pla(c + A(0, -8.2, 0), (0, -1, 0)), 0.3), G.BLANC, w=0.8, res=0.13, pell=taques(G.BLANC, '#cfc8b6', 1.3, 0.3, 7, 0.24))
        h, _ = G.cap_(g, c, T, obert=1.0); m = h(0, -1.75, 10.0); Tm = T @ rot((0, 1, 0), 26) @ rot((0, 0, 1), 90)
        g.posa('moneda', torn([(0, -0.26), (2.0, -0.26), (2.2, 0), (2.0, 0.26), (0, 0.26)], m, Tm), OR, w=1.0, brill=0.8, res=0.06, emet=0.3, pell=metall(OR, OR2)); g.posa('moneda2', torn([(1.25, 0.24), (1.42, 0.38), (1.6, 0.24)], m, Tm), OR2, w=0.3, res=0.05)
        g.glow(m, 4.2, '#ffc04a', 0.5)
        for i, (x, y, k) in enumerate(((7.4, 5.6, 0.62), (9.0, -5.4, 0.45))): g.posa('x%d' % i, placa(np.array(estel(4, 2.8, 0.85)) * k, 0.4, g.R.T @ A(x, y, 6), g.R.T, r=0.03, bisell=0.7), '#fff3cf', w=0.7, res=0.08, emet=0.7)
    elif v == 'gripau':  # el gripau del Pantà, sencer, amb el sac inflat
        import fig_gripau as GR
        g = GR.fes(0); g.U = g.alt = 36; g.px = 30; g.W = g.H = 1080; g.y0 = 18 + 10.6
        for p in g.P: p['w'] *= 1.45
        for t in g.T: t['w'] *= 1.3
    elif v == 'cendra':  # brases que cauen del cel, amb el foc cap amunt, i volves de cendra
        B = g.R.T
        for i, (x, y, k) in enumerate(((-4.4, 3.0, 1.0), (5.0, -2.2, 0.8), (-2.2, -8.0, 0.6))):
            c = B @ A(x, y, 2.0 * i); flama3(g, 'f%d' % i, c + B @ A(0.1, 1.2 * k, -0.6), 10.5 * k, k=1.15, inc=0.25)
            g.posa('b%d' % i, cares(rugos(ovoide(c, (3.3 * k, 2.8 * k, 3.0 * k)), 0.22 * k, 1.3, 3 + i), 1.5 * k, 0.24, 4 + i), '#3a2c30', w=1.45, res=0.11, emet=0.5,
                   pell=lambda V, N, c=c, k=k: hexa('#33262b') + (hexa('#ff9a3a') - hexa('#33262b')) * st(0.9 * k, -2.2 * k, (V - c) @ (B @ A(0, 1, 0)) + 0.9 * k * soroll3(V / (1.1 * k), 3))[:, None])
            g.glow(c + B @ A(0, 1.5 * k, 4), 6.5 * k, '#ff8a2a', 0.42)
        for i, (x, y, r, a) in enumerate(((7.6, 7.4, 1.0, 20), (-9.4, -3.0, 0.9, -30), (9.6, -8.4, 0.7, 50), (2.4, 9.6, 0.65, 10), (-8.6, 9.0, 0.6, 70), (4.4, -10.2, 0.55, -15))):
            g.posa('v%d' % i, placa([(-r, 0), (-0.2 * r, 0.75 * r), (r, 0.2 * r), (0.4 * r, -0.8 * r)], 0.3, B @ A(x, y, 3), B @ rot((0, 0, 1), a), r=0.04), '#9a929c', w=0.8, res=0.07)
    return g


NOMS = {'ic_cuca': 'cuca', 'ic_lluna': 'lluna', 'ic_garsa': 'garsa', 'ic_gripau': 'gripau', 'ic_cendra': 'cendra'}
if __name__ == '__main__': fes('cuca').fes('ic_cuca')
