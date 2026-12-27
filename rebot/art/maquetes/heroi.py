# heroi.py — el que comparteixen els vuit herois nous: les cinc postures (quiet, dues passes, atacant i ferit), com planten els peus, i peces grosses que es llegeixen de lluny.
from peces import *
from mira import Figura, hexa, st
SUF = {'': '', 'a': '_a', 'f': '_f', 'c': '_c', 'd': '_d'}   # quiet · a punt d'atacar · rebent un cop · un peu davant · l'altre peu davant
def noms(n): return {n + s: k for k, s in SUF.items()}
quad = lambda p=9: lambda a, r, y: (np.abs(np.cos(a)) ** p + np.abs(np.sin(a)) ** p) ** (-1 / p)   # secció quadrada per a torn()
drap = lambda c1, c2, s, k=0.42, a=0.05, b=0.4: lambda V, N: hexa(c1) + (hexa(c2) - hexa(c1)) * st(a, b, soroll3(V * k, s))[:, None]
def tria(pose, **o): return o.get(pose or 'q', o['q'])   # el valor d'aquesta postura o, si no en té, el de quan està quiet
def peus(pose, obre=3.4, pas=4.6):
    """(turmell, cap on mira, taló aixecat) de cada peu, esquerre de la pantalla i dret."""
    return tria(pose, q=((A(-obre, 0, -1.4), -28, 0), (A(obre, 0, 2.2), 16, 0)),
        a=((A(-obre - 1.6, 0, -3.4), -36, 0), (A(obre + 2.0, 0, 4.0), 20, 0)),
        f=((A(-obre - 0.6, 0, 1.6), -20, 0), (A(obre + 0.4, 1.7, 3.6), 14, -26)),
        c=((A(-obre + 0.4, 1.5, -pas), -14, 34), (A(obre + 0.6, 0.1, pas), 16, -10)),
        d=((A(-obre - 0.2, 0.1, pas), -4, -10), (A(obre - 0.4, 1.5, -pas), 20, 34)))
def botes(g, pose, hp, col, k=1.7, alt=3.2, obre=3.4, pas=4.6, cama=None, r=(2.1, 1.8), punta=1.0, doblec=None):
    """Dues botes grosses i el tros de cama que es veu. hp: maluc dret; col: color de la bota."""
    for s, (p, a, ta) in zip((-1, 1), peus(pose, obre, pas)):
        n0 = marca(g); t = bota(g, 'bo%d' % s, A(p[0], 0, p[2]), a, col, k, alt, punta=punta)
        if doblec: g.posa('do%d' % s, torn([(0, -0.55 * k), (1.35 * k, -0.55 * k), (1.62 * k, 0.45 * k), (1.4 * k, 0.7 * k), (0, 0.6 * k)], t, rot((0, 1, 0), a)), doblec, w=0.9, res=0.13)
        Q = rot((0, 1, 0), a); m = mou(g, n0, Q @ rot((1, 0, 0), ta) @ Q.T, p * A(1, 0, 1) + Q @ A(0, 0, 2.2 * k * punta), A(0, p[1] * 0.35, 0)) if ta else (lambda q: q)
        if cama: h = A(hp[0] * s, hp[1], hp[2]); g.posa('ca%d' % s, con(h, m(t), *r), cama, w=0.95, res=0.14)
def maniga(g, nom, sh, co, wr, col, r=(2.4, 2.1, 1.9, 2.5), rev='#1b1820', pell=None, boca=0.35, w=1.05):
    """Màniga ampla amb la boca oberta: de l'espatlla al canell passant pel colze."""
    u = wr - co; u /= np.linalg.norm(u); e = wr - u * boca
    g.posa(nom, treu(U(con(sh, co, r[0], r[1]), con(co, e, r[2], r[3]), k=1.0), con(e - u * 1.4, e + u * 1.5, r[3] * 0.62, r[3] * 0.92)), col, w=w, res=0.14, rev=rev, **(dict(pell=pell) if pell else {}))
def cinta_vent(g, nom, P, am, col, col2, s=1, ona=0.55, w=1.0, forma=(0.55, 0.95, 1.2), n=13):
    """Una tira de roba que vola (bufanda, llaç)."""
    C = corba(P, pas=10); m = len(C); t = np.linspace(0, 1, m); u = np.linspace(-1, 1, n); W = am * np.interp(t, [0, 0.2, 1], forma)
    G = np.stack([C + np.stack([0.25 * np.sin(t * 9 + s) * k * W, k * W, ona * k * W * np.cos(t * 7 + s)], 1) for k in u], 0); g.posa(nom, graella(esparraca(fina(G, 2), 0.2, 4, 2 + s)), col, rev=col2, w=w, plec=0.36, pell=drap(col, col2, 9 + s, 0.5))
