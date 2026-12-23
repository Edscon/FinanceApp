# El Follet: de cada casa en roba una cosa. De l'última en va robar la cara, i ara la fa servir per presentar-se.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-22, cap=5); VIO, VIO2, CLAR, POR, OR, GUANT = '#7d4fe0', '#4a2a9c', '#ecd9ff', '#e9dfcf', '#c79d4a', '#d8d0c8'
    # cos de foc que s'acaba en cua
    cos = tub([(0.2, 21.0, 0), (-0.4, 15.4, 0), (1.2, 9.6, -0.4), (-1.2, 5.2, -0.4)], [7.0, 5.8, 3.9, 2.2], k=2.4)
    def foc(V, N): t = N[:, 2] * 0.9 + 0.16 * soroll3(V / 2.2, 4) + 0.012 * (V[:, 1] - 18); a = st(0.18, 0.40, t)[:, None]; b = st(0.74, 0.92, t)[:, None]; o = hexa(VIO2) * (1 - a) + hexa(VIO) * a; return o * (1 - b) + hexa('#a884ff') * b
    F = dict(w=1.05, emet=0.62, pell=foc, grup='foc', ombra=0); g.posa('cos', cos, VIO, res=0.18, **F)
    L = (([(0, 24, -0.6), (-3.6, 30.0, -0.8), (0.4, 34.6, -0.8), (-2.2, 40.0, -0.6)], 4.8), ([(-3.6, 22.6, -1.0), (-8.6, 25.6, -1.2), (-8.0, 30.2, -1.2), (-10.8, 34.0, -1.0)], 3.3), ([(3.8, 23.4, -1.0), (8.0, 26.4, -1.4), (6.8, 31.0, -1.4), (9.0, 35.0, -1.2)], 3.1), ([(-4.0, 15.0, -0.4), (-8.4, 14.6, -0.6), (-10.2, 18.6, -0.6)], 2.4), ([(-1.0, 6.4, -0.4), (-2.2, 3.2, -0.4), (1.0, 1.6, -0.4), (4.6, 2.6, -0.2), (5.0, 5.4, 0)], 2.3), ([(1.6, 9.6, -0.6), (5.6, 8.8, -0.8), (7.6, 11.4, -0.8)], 2.0))
    for i, (P, r0) in enumerate(L): C = corba(P, pas=9); t = np.linspace(0, 1, len(C)); g.posa('ll%d' % i, tubm(C, r0 * np.interp(t, [0, 0.3, 0.7, 1], [1, 0.86, 0.46, 0.03]), 14), VIO, **F)
    for i, (P, r0) in enumerate((([(-0.4, 25.0, 4.0), (-2.4, 29.6, 2.2), (0.2, 33.4, 1.4)], 2.0), ([(-5.6, 23.0, 1.8), (-7.6, 26.0, 1.2), (-7.4, 29.4, 0.8)], 1.2))): C = corba(P, pas=8); g.posa('cl%d' % i, tubm(C, r0 * np.interp(np.linspace(0, 1, len(C)), [0, 0.35, 1], [0.35, 1, 0.03]), 12), '#b795ff', w=0, emet=0.9, ombra=0)
    g.glow((0, 21, 0), 17.0, '#8a5cff', 0.34); g.glow((0, 30, 0), 9.0, '#b08aff', 0.28)
    # la cara de debò: un ull i mig somriure
    p, n = toca(cos, (-3.2, 22.0, 0), (0, 0, -1)); B = base((0, 1, 0), n); g.posa('ullv', placa([(-2.1, -0.5), (-0.6, -1.25), (1.5, -0.95), (2.3, 0.1), (0.4, 1.0), (-1.4, 0.9)], 0.35, p, B @ rot((0, 0, 1), -20), r=0.1, suau=True), '#fff6ff', w=0.6, emet=1, res=0.08); g.posa('ninv', ovoide(p + B @ A(0.55, -0.15, 0.45), (0.34, 0.8, 0.2), B), '#2a0f4a', w=0, emet=1, res=0.05); g.glow(p + B @ A(0, 0, 1), 3.6, '#ffffff', 0.35)
    p, n = toca(cos, (-2.8, 17.6, 0), (0, 0, -1)); B = base((0, 1, 0), n); bo = [(-3.3, 1.9), (-1.6, 0.3), (0.4, -0.3), (2.8, -0.3), (2.8, -1.9), (0.0, -2.0), (-2.0, -1.0), (-3.0, 0.6)]; g.posa('boca', placa(bo, 0.3, p, B, r=0.08), '#1d0c36', w=0.55, emet=1, res=0.08)
    for i, (x, y, s) in enumerate(((-2.2, 0.6, -1), (-1.0, 0.0, -1), (0.4, -0.35, -1), (1.8, -0.35, -1), (-1.6, -0.95, 1), (-0.2, -1.7, 1), (1.3, -1.85, 1))): g.posa('dv%d' % i, placa([(-0.52, 0), (0.52, 0), (0.05, 1.0 * s)], 0.14, p + B @ A(x, y, 0.4), B, r=0.02), '#f6eaff', w=0, emet=1, res=0.06)
    # la cara robada, amb un pal
    Tm = rot((0, 1, 0), 10) @ rot((0, 0, 1), -9) @ rot((1, 0, 0), -4); cm = A(3.9, 20.4, 7.0); m = lambda *q: cm + Tm @ A(*q); msk = comu(closca(ovoide(cm, (5.0, 6.5, 3.8), Tm), 0.62), pla(m(0, 0, 0.2), Tm @ A(0, 0, -1))); arc = lambda cx, cy, w_, a, g_: [(cx + x * w_, cy + a * (1 - x * x)) for x in np.linspace(-1, 1, 9)] + [(cx + x * w_, cy + (a - g_) * (1 - x * x)) for x in np.linspace(1, -1, 9)]
    msk = treu(msk, *[placa(arc(1.95 * s, 0.7, 1.35, 1.5, 1.0), 6, m(0, 0, 3), Tm, r=0.05) for s in (-1, 1)], placa([(-3.0, -1.2), (-1.5, -2.2), (0, -2.55), (1.5, -2.2), (3.0, -1.2), (2.1, -3.2), (0.8, -4.2), (-0.8, -4.2), (-2.1, -3.2)], 6, m(0, 0, 3), Tm, r=0.05), k=0.1); msk = U(msk, con(m(0, 0.9, 3.7), m(0, -1.0, 4.4), 0.35, 0.62), k=0.5)
    g.posa('mascara', msk, POR, w=1.05, res=0.1, brill=0.45, rev='#3a2a58', pell=lambda V, N: hexa(POR) + (hexa('#b58f86') - hexa(POR)) * (st(1.7, 0.4, np.hypot(np.abs(((V - cm) @ Tm)[:, 0]) - 3.1, ((V - cm) @ Tm)[:, 1] + 0.6)) * 0.75)[:, None]); g.raya([m(5.0 * np.cos(a) * 0.985, 6.5 * np.sin(a) * 0.985, 0.55) for a in np.linspace(0, 2 * np.pi, 50)], 0.5, c='#a47c36', marge=0.8)
    f = lambda x, y: toca(msk, m(x, y, 0), Tm @ A(0, 0, -1))[0]; g.raya([f(1.2, 6.0), f(0.5, 4.9), f(1.4, 4.0), f(0.8, 3.0)], 0.32, marge=0.6); g.posa('llag', U(con(f(-2.0, 0.2) + Tm @ A(0, 0, 0.05), f(-2.1, -0.9), 0.08, 0.42), k=0), '#8d2f3a', w=0.45, res=0.07); dm = Tm @ A(0.14, -1, 0.04); g.posa('pal', con(m(0.2, -5.9, 0.9), m(0.2, -5.9, 0.9) + dm * 10.0, 0.42, 0.36), OR, w=0.7, brill=0.4, res=0.1)
    q = m(0.2, -5.9, 0.9) + dm * 5.4; c2 = puny(g, 'ma2', q, -dm, (0.55, 0.4, 0.75) if False else (-0.35, 0.35, 0.85), GUANT, 0.42, 1.12, w=0.8); d = c2 - q; d /= np.linalg.norm(d); g.posa('pu2', torn([(0, -0.3), (1.5, -0.3), (2.1, 1.3), (1.9, 1.5), (0, 1.0)], c2 - d * 0.2, base(d, (0, 1, 0))), VIO2, w=0.75, res=0.11)
    # el que porta amagat a l'altra mà
    q = A(-11.4, 11.6, 3.0); dd = A(-0.42, -1, 0.10); dd /= np.linalg.norm(dd); Bd = base(dd, (0.3, 0, 1)); c1 = puny(g, 'ma1', q, dd, (0.2, -0.85, 0.35) if False else (-0.75, -0.1, 0.5), GUANT, 0.42, 1.12, w=0.8, ma=-1); d = c1 - q; d /= np.linalg.norm(d); g.posa('pu1', torn([(0, -0.3), (1.5, -0.3), (2.1, 1.3), (1.9, 1.5), (0, 1.0)], c1 - d * 0.2, base(d, (0, 1, 0))), VIO2, w=0.75, res=0.11)
    g.posa('punyal', placa([(-0.85, 0), (0.85, 0), (1.15, 2.6), (0.75, 5.2), (-0.35, 8.4), (-0.75, 5.0), (-0.95, 2.4)], 0.4, q + dd * 2.5, Bd, r=0.03, bisell=0.45), '#a9a6b6', w=0.85, brill=0.55, res=0.1); g.posa('creu', caixa(q + dd * 2.3, (1.9, 0.36, 0.45), 0.15, Bd), OR, w=0.7, brill=0.4, res=0.1); g.posa('pom', esfera(q - dd * 2.6, 0.72), OR, w=0.65, brill=0.4, res=0.1)
    return g

NOMS = {'follet': 0}
if __name__ == '__main__': fes().fes('follet')
