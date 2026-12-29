# L'asta de l'estendard del passi (0.091): va a dalt de tot de la pantalla del passi, i en penja el drap on hi ha els premis. Una barra de ferro vella
# amb una calavera de banya a cada punta, dues cadenes que la sostenen i dos fanalets de foc blau que ningú no ha apagat.
from fig_icones28 import *
from fig_icones30 import BR_, BR2_, tela
from fig_baguls import rovell

def pal(g):
    q = lambda x, y, z=0.0: A(x, y, z); I = np.eye(3)
    g.posa('as', rugos(con(q(-68, 0), q(68, 0), 1.75, 1.75), 0.12, 2.2, 3), FE_, w=1.3, res=0.24, brill=0.4, pell=rovell(3))
    # el drap, doblegat per sobre de la barra: el que en penja continua al plafó
    nu, nv = 90, 12; G = np.zeros((nu, nv, 3))
    for i, u in enumerate(np.linspace(-1, 1, nu)):
        for j, v in enumerate(np.linspace(0, 1, nv)): G[i, j] = q(65 * u, 2.1 - 22 * v + (0.5 * np.sin(u * 9) if j == 0 else 0), 2.3 + 0.7 * v * np.sin(u * 23 + 1) + 0.35 * np.sin(u * 57) * v)
    g.posa('dr', graella(G), '#7d2026', w=1.3, rev='#3c0d14', res=0.3, pell=taques('#8a262c', '#47121a', 6, 0.2, 6, 0.16, (1, 0.35, 1)))
    for i, u in enumerate((-0.6, -0.34, -0.1, 0.16, 0.38, 0.62)): g.raya([q(65 * u + 0.5 * np.sin(k + i), -2.0 - 3.2 * k, 4.4) for k in range(3 + i % 3)], 0.6, marge=1.6)
    for i, x in enumerate((-51, -31, -10, 10, 31, 51)): g.posa('an%d' % i, aro(q(x, 0), 1.9, 3.0, 1.25, rot(Z_, 90 + 5 * (-1) ** i)), BR_, w=1.2, res=0.18, brill=0.5, pell=taques(BR_, BR2_, 1.8, 0.28, 4 + i))
    for s in (-1, 1):
        c = q(66.0 * s, 1.4, 6.0); T = rot(Y_, 20 * s) @ rot(Z_, -5 * s)
        crani(g, 'k%d' % s, c, T, 1.25, '#d8c9a8', w=1.25, ull='#4fb2ff', fons='#0d1420', dents=4, pell=taques('#dccfb0', '#83704f', 2.2, 0.28, 5 + s, 0.12))
        for t in (-1, 1):   # les banyes
            C = corba([c + T @ A(4.2 * t, 3.8, -0.6), c + T @ A(7.8 * t, 5.4, -0.8), c + T @ A(9.2 * t, 9.2, 0.2), c + T @ A(7.6 * t, 13.0, 1.2)], pas=8); W = np.linspace(1.5, 0.22, len(C))
            g.posa('b%d%d' % (s, t), tubm(C, W, 9), '#8d6f55', w=1.15, res=0.16, pell=taques('#9a7b5e', '#4a372b', 1.6, 0.24, 3)); anells(g, C, W, 3, 0.34)
        # la cadena que puja, i el fanalet que penja
        cadena(g, 'ca%d' % s, [q(41 * s, 2.6, 0), q(41.4 * s, 14, 0), q(41 * s, 30, 0)], '#767c8c', mida=1.9, w=0.9, gruix=0.42)
        p = q(66.6 * s, -17.6, 9.0); g.posa('cf%d' % s, con(q(66.2 * s, -4.0, 8.0), p + A(0, 8.4, 0), 0.42, 0.42), '#2a2630', w=0.7, res=0.2)
        llanterna(g, 'fa%d' % s, p, rot(Y_, 18 * s), 1.85, '#4a4852', BLAUS, 0.5, w=1.0); g.glow(p + A(0, 0, 5), 13, '#2f8cff', 0.36)

def fes(v): g = Figura(gir=0, cap=4, U=176, y0=130, px=9); pal(g); return g
NOMS = {'passi_pal': 'pal'}
