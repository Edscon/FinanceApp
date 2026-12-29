# Icones (27): la de la botiga de la 0.087. Una parada de mercat de nit: el tendal vermell i d'os, el taulell de fusta vella i, a sobre, el que s'hi ven.
from heroi import *
from fig_icones import *
from fig_icones2 import xispes
from fig_monedes import tallada, pedra_, GR, SA

llenya = lambda s=1, a='#7a5238', b='#3c261b': taques(a, b, 1.7, 0.28, s, 0.12, (4.0, 0.6, 1))
VE, VE2, OS_, OS2 = '#a8282f', '#4c1119', '#ddd2ba', '#8d7c60'
def gema(g, nom, c, T, k, cols, gz=0, s=3, llarg=1.0, w=1.35):
    P = pedra_([(-7.6, 4.8, 0.2), (-0.8, 9.6, -0.6), (6.6, 6.4, 0.6), (7.4, -0.6, -0.4), (1.0, -10.4, 0.2), (-5.6, -4.2, 0.8)], [(-4.0, 4.0), (3.2, 4.6), (3.4, -0.6), (-1.4, -3.0)], [(-4, 3), (4, 4), (3, -3), (-2, -4)], 4.4)
    tallada(g, nom, [(x * k, y * k * llarg, z * k) for x, y, z in P], c, T @ rot((0, 0, 1), gz), *cols, w=w, s=s)

def fes(v):
    g = fig(U=36, gir=-20, cap=9); T = g.R.T @ rot((0, 1, 0), 0) @ rot((0, 0, 1), 0); B = rot((0, 0, 1), -2); X = lambda x, y, z=0.0: A(0, -0.6, 0) + B @ A(x, y, z)
    # els dos muntants del davant i els del darrere
    for i, (x, z) in enumerate(((-9.4, 5.0), (9.4, 5.0), (-9.4, -4.6), (9.4, -4.6))): g.posa('mu%d' % i, rugos(con(X(x, -12.4, z), X(x, 6.6, z), 1.05, 0.95), 0.12, 1.6, 3 + i), '#7a5238', w=1.3, res=0.14, pell=llenya(3 + i))
    # el fons, fosc, i el taulell: tres posts i un sobre gruixut
    g.posa('fo', caixa(X(0, -1.0, -5.0), (9.0, 8.0, 0.4), 0.1, B), '#17131c', w=0.8, res=0.2, pla=1)
    for i in range(3): g.posa('po%d' % i, rugos(caixa(X(0.2 * (-1) ** i, -11.2 + 2.55 * i, 6.0), (10.4, 1.22, 0.7), 0.3, B), 0.12, 2.2, 4 + i), '#7a5238', w=1.3, res=0.15, pell=llenya(9 + i, ('#7a5238', '#6c4730', '#805a3d')[i]))
    g.posa('so', rugos(caixa(X(0, -3.6, 3.4), (11.4, 0.95, 4.6), 0.35, B), 0.1, 2.4, 7), '#8d6344', w=1.45, res=0.16, pell=llenya(14, '#8d6344', '#4a2f20'))
    for i, x in enumerate((-9.6, 9.6)):
        for j in range(3): g.posa('cl%d%d' % (i, j), esfera(X(x, -11.2 + 2.55 * j, 6.9), 0.5), '#a9adb8', w=0.7, res=0.08, brill=0.6)
    # el que s'hi ven: un granat, un safir i una gerra petita
    R = g.R.T
    gema(g, 'gr', X(-5.4, 0.4, 5.0), R, 0.46, GR, 10, 3); gema(g, 'sa', X(0.6, 0.9, 4.6), R, 0.46, SA, -12, 8, 1.15)
    g.posa('ge', rugos(torn([(0, -3.0), (1.7, -2.9), (2.7, -1.0), (2.5, 0.8), (1.4, 1.9), (1.5, 2.9), (0, 2.9)], X(6.3, 0.4, 4.4), B), 0.08, 1.4, 4), '#94664a', w=1.2, res=0.11, pell=taques('#8d6048', '#432a21', 1.8, 0.34, 4)); g.posa('dr', torn([(0, 2.4), (1.9, 2.3), (2.0, 3.1), (0.9, 3.9), (0, 4.0)], X(6.3, 0.4, 4.4), B), VE, w=1.0, res=0.1, pell=taques(VE, VE2, 1.4, 0.34, 5))
    g.glow(X(-2, 1, 8), 9, '#ff8a6a', 0.14)
    # el tendal: sis franges que cauen cap endavant i acaben en llengua
    n, W = 6, 25.0
    for i in range(n):
        x0 = -W / 2 + i * W / n; m = 7; L = []
        for j in range(m + 1):
            u = j / m; x = x0 + W / n * u; b = np.sin(np.pi * u)
            C = corba([X(x * 0.86, 13.0, -4.8), X(x * 0.94, 11.4, 1.6), X(x, 7.6, 8.0), X(x * 1.01, 6.4 - 0.2 * b, 8.6), X(x * 1.01, 4.6 - 1.9 * b, 8.7)], pas=7); L.append(C)
        G = np.stack(L, 1); c, d = ((VE, VE2), (OS_, OS2))[i % 2]
        g.posa('te%d' % i, graella(G), c, w=1.45, rev='#3a1016' if i % 2 == 0 else '#6d6048', res=0.16, pell=taques(c, d, 2.8, 0.30, 3 + i, 0.12, (1.6, 0.5, 1)))
    g.posa('ll', con(X(-11.0, 13.0, -4.8), X(11.0, 13.0, -4.8), 0.85, 0.85), '#7a5238', w=1.2, res=0.13, pell=llenya(20)); g.posa('ld', con(X(-13.2, 7.4, 8.0), X(13.2, 7.4, 8.0), 0.6, 0.6), '#5c3a30', w=1.0, res=0.12, pell=llenya(21))
    # el fanal que penja d'un costat
    q = X(10.6, 1.2, 9.4); g.posa('fc', con(X(10.6, 7.0, 8.6), q + A(0, 3.6, 0), 0.22, 0.22), '#8b8f9b', w=0.7, res=0.08); llanterna(g, 'fa', q, B, 0.78, '#4e5362', ['#ff8a1e', '#ffc85a', '#fff2c0'], 1.0, 4, 1.1, 0.5, False, 1.1)
    return g

NOMS = {'ic_nav_botiga': 'botiga'}
