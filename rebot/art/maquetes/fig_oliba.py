# L'òliba de L'Eixam: no fa soroll ni quan bat les ales. Vola al costat de l'heroi, blanca de cara, i quan veu el més gros de la
# colla plega les ales i hi cau amb les urpes per davant. Quatre postures: planant (0), caient (1) i batent les ales, avall (2) i amunt (3).
from peces import *
from mira import Figura, hexa, st
from fig_icones9 import cara_oliba, OLI, OLI2, CARA, CARA2

PLOMA = ((0, 0.42), (0.12, 0.8), (0.5, 1.0), (0.82, 0.9), (0.95, 0.62), (1, 0.2))


def barres(p, d, k=2.9, s=1):
    """Ploma torrada, amb barres fosques de través i la punta clara. p: d'on surt; d: cap on va; k: cada quant hi ha una barra."""
    p, d = np.asarray(p, float), np.asarray(d, float) / np.linalg.norm(d)
    def f(V, N):
        t = (V - p) @ d; o = taques('#dba364', '#a56c34', 1.6, 0.2, s)(V, N); m = st(0.30, 0.38, np.abs((t / k + 0.06 * soroll3(V * 0.8, 3 + s)) % 1 - 0.5))[:, None]
        return hexa('#6b4323') + (o - hexa('#6b4323')) * m
    return f


def fes(v=0):
    cau = v == 1
    g = Figura(gir=-13, cap=6, U=62 if v == 0 else 72, y0=48 if v == 0 else 58); B = rot((0, 1, 0), 16); o = A(0, 9.0, 0); q = lambda *p: o + B @ A(*p); R = np.random.default_rng(6)
    # la cua: curta, en ventall
    arrel = q(0, 7.0, -4.4)
    for i in range(5):
        u = (i - 2) / 2; L = 10.4 - 1.4 * abs(u); d = B @ A(u * (0.42 if not cau else 0.2), -0.86, -0.42); fi = arrel + d * L
        fulla(g, 'cua%d' % i, [arrel + B @ A(u * 0.7, 0, 0), (arrel + fi) / 2 + B @ A(0, 0.4, 0.6), fi], 1.75, OLI, B @ A(1, 0.1, 0), rev=OLI2, plec=0.16, nervi=0.2, forma=PLOMA, w=0.85, pell=barres(arrel, d, 2.8, i))
    # el cos: torrat per darrere i blanc per davant, amb quatre pigues
    Tc = B @ rot((1, 0, 0), -30 if not cau else -52)
    cos = ovoide(q(0, 10.8, -0.2), (5.2, 7.4, 5.4), Tc); g.posa('cos', rugos(cos, 0.12, 0.9, 4), OLI, w=1.05, res=0.14, pell=taques(OLI, OLI2, 1.7, 0.26, 4, 0.2, (1, 0.5, 1)))
    pan = ovoide(q(0, 9.6, 1.9), (4.6, 6.0, 4.4), Tc); g.posa('panxa', rugos(pan, 0.14, 0.8, 7), CARA, w=0.6, res=0.13, pell=taques(CARA, CARA2, 1.4, 0.32, 7, 0.24, (1, 0.5, 1)))
    for i in range(9): h, n_ = toca(pan, q(R.uniform(-2.9, 2.9), R.uniform(6.0, 12.4), 0), B @ A(0, 0, -1)); g.posa('pg%d' % i, ovoide(h, (0.3, 0.46, 0.22), base((0, 1, 0.1), n_)), '#8a5e34', w=0, res=0.06)
    # les potes: planant, recollides; caient, amb les urpes obertes cap endavant
    for s in (-1, 1):
        a = q(2.2 * s, 6.4, 2.2); t = q(2.6 * s, 3.6, 4.4) if not cau else q(3.0 * s, 1.6, 8.0)
        g.posa('cuixa%d' % s, con(a, (a + t) / 2, 1.8, 1.25), CARA, w=0.85, res=0.11, pell=taques(CARA, CARA2, 1.2, 0.3, 5)); g.posa('tars%d' % s, con((a + t) / 2, t, 1.05, 0.7), '#e6b45c', w=0.8, res=0.09)
        for j, an in enumerate((-40, 0, 40, 180)):
            e = B @ (rot((0, 0, 1), an) @ A(0, -1, 0)); k = 1.0 if cau else 0.62; m = t + e * 1.7 * k + B @ A(0, 0, 1.3 * k); dit(g, 'dit%d%d' % (s, j), [t, m, t + e * 3.3 * k + B @ A(0, -0.2, 0.7 * k)], 0.62, 0.42, '#e6b45c', '#1a1416', w=0.75, ku=2.1)
    # les ales: amples i rodones, amb barres; el revers, clar
    for s in (-1, 1):
        if not cau: esp, colze, can = q(4.0 * s, 15.2, -0.6), q(10.4 * s, 19.8, -2.0), q(17.4 * s, 20.4, -1.6)
        else: esp, colze, can = q(3.8 * s, 15.4, -1.0), q(8.0 * s, 22.4, -3.6), q(12.0 * s, 28.2, -5.2)
        if v > 1: Rz = B @ rot((0, 0, 1), (-34 if v == 2 else 27) * s) @ B.T; colze, can = esp + Rz @ (colze - esp), esp + Rz @ (can - esp)
        else: Rz = np.eye(3)
        g.posa('bras%d' % s, tubm(corba([esp, colze, can], pas=8), np.linspace(2.3, 1.15, 17), 10), OLI, w=0.95, grup='ala%d' % s, pell=taques(OLI, OLI2, 1.5, 0.26, 6))
        for i in range(6):
            a = esp + (colze - esp) * (i / 2.6) if i < 3 else colze + (can - colze) * ((i - 3) / 3.0)
            d = B @ (A((0.08 + 0.12 * i) * s, -1, -0.2) if not cau else A((0.30 + 0.16 * i) * s, -1 + 0.05 * i, -0.3)); d = Rz @ d / np.linalg.norm(d); L = 10.2 + 0.7 * i
            fulla(g, 'sec%d%d' % (s, i), [a, a + d * L * 0.5 + B @ A(0.5 * s, 0, 0.7), a + d * L], 2.35, OLI, B @ A(1 * s, 0.1, 0.5), rev=CARA2, plec=0.12, nervi=0.2, forma=PLOMA, w=0.85, grup='ala%d' % s, pell=barres(a, d, 3.0, i))
        for i in range(6):
            an = np.radians((-66 + 23 * i) if not cau else (-34 + 21 * i)); d = Rz @ B @ A(np.cos(an) * s, np.sin(an), -0.14); L = 13.0 - 0.7 * abs(i - 3); a = can + B @ A(-0.12 * s * (5 - i), -0.2 * (5 - i), 0); cs = Rz @ B @ A(-np.sin(an) * s, np.cos(an), 0.4)
            fulla(g, 'pri%d%d' % (s, i), [a, a + d * L * 0.5 + B @ A(0, 0.5, 0.6), a + d * L], 2.0, OLI, cs, rev=CARA2, plec=0.12, nervi=0.2, forma=PLOMA, w=0.85, grup='ala%d' % s, pell=barres(a, d, 3.2, i + 7))
        g.posa('espat%d' % s, rugos(ovoide(esp + B @ A(1.5 * s, 0.4, 0.4), (3.3, 2.7, 2.6), B @ rot((0, 0, 1), (34 if not cau else 58) * s)), 0.1, 0.8, 3), OLI, w=0.75, res=0.11, pell=taques('#d79a58', OLI2, 1.3, 0.26, 3, 0.2))
    # el cap, de cara: el cor blanc
    Th = B @ rot((0, 1, 0), 6) @ rot((1, 0, 0), 8 if not cau else 20); c = q(0.1, 18.4, 3.4) if not cau else q(0.1, 17.4, 5.4); h = lambda *p: c + Th @ A(*p)
    g.posa('cap', rugos(ovoide(c, (5.9, 5.3, 5.0), Th), 0.1, 0.9, 5), OLI, w=1.05, res=0.13, pell=taques(OLI, OLI2, 1.7, 0.26, 5, 0.2, (1, 0.6, 1)))
    cara_oliba(g, 'f', h(0, -0.5, 4.6), Th, 0.78); g.glow(h(0, 0, 6.5), 7.5, '#fff2d6', 0.22)
    return g


NOMS = {'oliba': 0, 'oliba_a': 1, 'oliba_b': 2, 'oliba_c': 3}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
