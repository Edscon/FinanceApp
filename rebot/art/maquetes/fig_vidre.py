# Els fragments dels herois: un tros de vidre trencat amb la vora del color de la raresa. Dins del marc (vid_N) el joc hi pinta l'heroi
# (web/js/fragment.js en fa servir el mateix contorn); les icones (ic_fragN) són el tros sencer, per posar-lo al costat d'una xifra.
from peces import *
from fig_icones import *
from fig_icones2 import xispes

# De la més comuna a la llegendària: [cara clara, cara, ombra, resplendor]
VORA = [('#fbf9f2', '#d3cfc3', '#837d7a', '#fffaf0'), ('#c9f7ff', '#4fc3d8', '#1f6a80', '#58c9da'), ('#f0dcff', '#b076ee', '#5c3392', '#c58cff'), ('#ffe6b0', '#ff9a3a', '#a8461a', '#ff9a3c')]
FORA = [(-5.2, 12.2), (4.7, 10.4), (10.4, 2.9), (7.4, -11.1), (-2.2, -13.1), (-10.6, -3.7)]
DINS = [(-3.9, 9.9), (3.8, 8.6), (8.2, 2.4), (5.8, -9.1), (-1.5, -10.8), (-8.2, -3.2)]
ESTELLA = [(8.1, 12.4), (12.2, 10.6), (11.0, 6.4)]


def cara(r, s=1):
    """Vidre tallat: cada cara, d'un to; amb una veta clara de biaix."""
    a, b, c, _ = [hexa(x) for x in VORA[r]]
    def f(V, N):
        l = np.clip(N @ A(-0.45, 0.75, 0.48), -0.4, 1); k = st(0.1, 0.85, l)[:, None]; q = st(-0.35, 0.15, l)[:, None]
        p = c + (b - c) * q + (a - b) * k
        v = (V[:, 0] * 0.8 + V[:, 1] * 0.6 + 0.4 * soroll3(V * 0.7, s)) % 5.4
        return p + (a - p) * (st(0.0, 0.25, v) * (1 - st(0.7, 1.0, v)))[:, None] * 0.55
    return f


def fes(v):
    mena, r = v; g = fig(); B = g.R.T; col = VORA[r]
    if mena == 'marc':
        marc = treu(placa(FORA, 1.5, (0, 0, 0), B, r=0.1, bisell=0.9), placa(DINS, 4.0, (0, 0, 0), B, r=0.05))
        g.posa('m', marc, col[1], w=1.5, res=0.12, emet=0.42, brill=0.7, pell=cara(r, 3), ombra=0)
        g.posa('e', placa(ESTELLA, 1.1, (0, 0, 0), B, r=0.08, bisell=0.7), col[1], w=1.3, res=0.1, emet=0.42, brill=0.7, pell=cara(r, 5), ombra=0)
    else:
        P = [(x * 1.06 - 1.2, y * 1.02 - 0.2) for x, y in FORA]
        g.posa('m', placa(P, 5.2, (0, 0, 0), B, r=0.1, bisell=0.85), col[1], w=1.8, res=0.12, emet=0.12 if r == 0 else 0.24, brill=0.9, pell=cara(r, 3))
        g.posa('e', placa([(x * 1.12 - 0.6, y * 1.12 - 0.4) for x, y in ESTELLA], 2.2, (0, 0, 0), B, r=0.08, bisell=0.8), col[1], w=1.5, res=0.1, emet=0.3, brill=0.9, pell=cara(r, 5))
        g.glow(B @ A(0, 0, 3), 13.0, col[3], 0.3)
    return g


NOMS = {'vid_0': ('marc', 0), 'vid_1': ('marc', 1), 'vid_2': ('marc', 2), 'vid_3': ('marc', 3), 'ic_frag0': ('tros', 0), 'ic_frag1': ('tros', 1), 'ic_frag2': ('tros', 2), 'ic_frag3': ('tros', 3)}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
