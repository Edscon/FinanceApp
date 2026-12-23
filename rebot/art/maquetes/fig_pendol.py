# El Pèndol: fa «tic». El «tac» el poses tu.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-22, cap=5, U=50, y0=46.6); FUS, FUS2, FUS3, OR, IVO, FE, NEG, LL = '#6b4130', '#4a2c24', '#8a5a3e', '#cfa148', '#e9dec4', '#a8a6ad', '#1c1316', '#ff9a2a'
    vet = lambda c1, c2, s: lambda V, N: hexa(c1) + (hexa(c2) - hexa(c1)) * st(0.0, 0.35, soroll3(V * A(1.5, 0.2, 1.1), s))[:, None]
    # potes amb urpes clavades a terra
    for s in (-1, 1):
        q = A(5.0 * s, 0, 2.6); Q = rot((0, 1, 0), 26 * s); g.posa('pt%d' % s, con((4.6 * s, 4.0, 1.4), q + A(0, 1.2, 0), 1.7, 1.25), OR, w=0.95, brill=0.4, res=0.13)
        for k in (-1, 0, 1): dit(g, 'dp%d%d' % (s, k), [q + A(0, 1.2, 0), q + Q @ A(1.3 * k, 1.35, 1.9), q + Q @ A(1.9 * k, 0.5, 3.2)], 0.85, 0.5, OR, NEG, w=0.8, ku=1.4, brill=0.4)
    g.posa('socol', rugos(U(caixa((0, 5.4, 0), (6.6, 2.4, 4.4), 0.25), caixa((0, 7.9, 0), (6.0, 0.5, 4.0), 0.2), caixa((0, 3.2, 0), (7.1, 0.6, 4.8), 0.2)), 0.05, 1.0, 3), FUS, w=1.1, res=0.16, pell=vet(FUS, FUS2, 4)); g.posa('plaf', caixa((0, 5.4, 4.3), (4.4, 1.3, 0.3), 0.15), FUS3, w=0.7, res=0.12, pell=vet(FUS3, FUS, 6))
    finestra = placa([(-3.4, 9.6), (3.4, 9.6), (3.4, 20.0), (2.4, 21.6), (0, 22.3), (-2.4, 21.6), (-3.4, 20.0)], 3.0, (0, 0, 3.7), r=0.08); g.posa('tronc', rugos(treu(caixa((0, 15.8, 0), (4.9, 8.0, 3.5), 0.2), finestra), 0.05, 1.0, 5), FUS, w=1.1, res=0.15, rev=NEG, pell=vet(FUS, FUS2, 7)); g.posa('fons', caixa((0, 15.8, 0.4), (3.5, 6.6, 0.2), 0.05), '#140c10', w=0, pla=1, res=0.2)
    g.posa('ribet', tubm(np.array([(x, y, 3.6) for x, y in [(-3.5, 9.6), (-3.5, 20.0), (-2.5, 21.7), (0, 22.5), (2.5, 21.7), (3.5, 20.0), (3.5, 9.6)]]), 0.34, 8), OR, w=0.6, brill=0.5)
    # el pèndol: una destral de botxí
    a = np.radians(27); pv = A(0, 23.6, 4.6); d = A(np.sin(a), -np.cos(a), 0.10); d /= np.linalg.norm(d); Bp = base(-d, (0, 0.1, 1)); e = pv + d * 14.4; g.posa('vara', con(pv, e + d * 1.0, 0.5, 0.5), OR, w=0.8, brill=0.5, res=0.1); th = np.linspace(np.radians(-68), np.radians(68), 19); ex = [(6.9 * np.sin(t), 2.4 - 6.9 * np.cos(t)) for t in th]; inn = [(5.2 * np.sin(t), 4.6 - 4.6 * np.cos(t)) for t in np.linspace(np.radians(58), np.radians(-58), 9)]; g.posa('fulla', placa(ex + inn, 0.62, e, Bp, r=0.03, bisell=0.5), FE, w=1.1, brill=0.6, res=0.12, pell=taques(FE, '#7b7078', 1.8, 0.3, 4, 0.08)); g.raya([e + Bp @ A(6.0 * np.sin(t), 2.4 - 6.0 * np.cos(t), 0.7) for t in np.linspace(-1.05, 1.05, 26)], 0.28, marge=0.7)
    g.posa('disc', torn([(0, -0.9), (2.1, -0.9), (2.5, 0), (2.1, 0.9), (0, 0.9)], e, Bp @ rot((1, 0, 0), 90)), OR, w=0.95, brill=0.55, res=0.12); crani(g, 'crn', e + Bp @ A(0, 0.1, 1.0), Bp, 0.38, IVO, ull=None, dents=4, w=0.6); g.posa('sang', placa([(-2.2, -4.35), (-1.0, -4.45), (0.5, -4.5), (1.4, -4.3), (1.0, -3.4), (0.2, -3.9), (-0.6, -3.0), (-1.4, -3.7)], 0.68, e, Bp, r=0.02, suau=True), '#8d2027', w=0, brill=0.5, res=0.1)
    # cap: la caixa del rellotge
    T = rot((0, 0, 1), -5); o = A(0, 24.4, 0.2); h = lambda *q: o + T @ A(*q); g.posa('mig', caixa(h(0, 0.0, 0), (6.4, 0.7, 4.6), 0.25, T), FUS3, w=0.95, res=0.14, pell=vet(FUS3, FUS, 5)); g.posa('caixa', rugos(caixa(h(0, 6.2, 0), (5.9, 5.8, 4.0), 0.25, T), 0.05, 1.0, 7), FUS, w=1.1, res=0.16, pell=vet(FUS, FUS2, 8)); g.posa('corn', caixa(h(0, 12.2, 0), (7.0, 0.7, 4.9), 0.25, T), FUS3, w=1.0, res=0.14, pell=vet(FUS3, FUS, 9))
    for s in (-1, 1): g.posa('cop%d' % s, torn([(0, 0.6), (0.9, 0.6), (0.7, 2.0), (0.62, 9.6), (0.9, 11.2), (0, 11.2)], h(5.7 * s, 0.2, 4.0), T), OR, w=0.75, brill=0.45, res=0.11); g.posa('fro%d' % s, tubm(corba([h(6.4 * s, 13.0, 2.6), h(4.6 * s, 14.6, 2.6), h(2.8 * s, 16.4, 2.6), h(1.4 * s, 17.4, 2.6), h(0.9 * s, 16.2, 2.6), h(1.8 * s, 15.6, 2.6)], pas=8), np.interp(np.linspace(0, 1, 41), [0, 0.5, 1], [1.5, 1.15, 0.45]), 11), FUS3, w=0.95)
    g.posa('urna', torn([(0, 12.8), (1.0, 12.8), (0.7, 13.6), (1.5, 14.8), (1.3, 16.0), (0.5, 16.6), (0.3, 18.6), (0, 18.8)], h(0, 0, 2.4), T), OR, w=0.85, brill=0.5, res=0.11)
    # esfera que és una cara: les agulles són les celles
    c = h(0, 6.2, 4.1); g.posa('marc', torn([(0, -0.3), (5.2, -0.3), (5.4, 0.2), (4.9, 0.8), (4.3, 0.4), (0, 0.4)], c, T @ rot((1, 0, 0), 90)), OR, w=1.0, brill=0.5, res=0.13); g.posa('esf', ovoide(c + T @ A(0, 0, 0.35), (4.4, 4.4, 0.35), T), IVO, w=0.6, res=0.12, omb=0.7, pell=taques(IVO, '#c9b48e', 2.4, 0.34, 4, 0.14))
    for i in range(12): b = i * np.pi / 6; g.raya([c + T @ A(np.sin(b) * r, np.cos(b) * r, 0.74) for r in (3.45, 4.0)], 0.46 if i % 3 == 0 else 0.28, marge=0.6)
    for s in (-1, 1): p = c + T @ A(1.75 * s, 0.15, 0.7); g.posa('con%d' % s, ovoide(p, (1.35, 0.95, 0.25), T @ rot((0, 0, 1), 18 * s)), NEG, w=0.6, pla=1, res=0.08); g.posa('ull%d' % s, ovoide(p + T @ A(0.05, -0.05, 0.25), (0.72, 0.55, 0.15), T @ rot((0, 0, 1), 18 * s)), LL, w=0, emet=1, res=0.06); g.glow(p + T @ A(0, 0, 0.6), 2.4, '#ff8a2a', 0.45)
    for b, l, w_ in ((-61, 3.5, 0.46), (62, 3.9, 0.42)): b = np.radians(b); dd = T @ A(np.sin(b), np.cos(b), 0); g.posa('ag%d' % (b * 10), placa([(-w_ * 0.8, -0.3), (w_ * 0.8, -0.3), (w_ * 1.0, l * 0.62), (w_ * 1.7, l * 0.70), (0, l), (-w_ * 1.7, l * 0.70), (-w_ * 1.0, l * 0.62)], 0.2, c + T @ A(0, 0.15, 1.05), base(dd, T @ A(0, 0, 1)), r=0.03), NEG, w=0.4, res=0.06)
    g.posa('nas', ovoide(c + T @ A(0, 0.0, 1.25), (0.68, 0.68, 0.45), T), OR, w=0.6, brill=0.6, res=0.08); g.raya([c + T @ A(x, -2.15 - 0.10 * x * x + 0.0, 0.76) for x in np.linspace(-2.0, 2.0, 13)], 0.55, marge=0.6); [g.raya([c + T @ A(x, -2.15 - 0.10 * x * x + k, 0.78) for k in (-0.45, 0.45)], 0.3, marge=0.6) for x in (-1.5, -0.75, 0, 0.75, 1.5)]
    # braços: cadenes amb contrapesos com a manyoples
    for s in (-1, 1): cadena(g, 'cad%d' % s, corba([h(6.4 * s, 3.0, 1.6), A(8.6 * s, 22.4, 3.0), A(8.8 * s, 18.0 - 2.0 * (s > 0), 3.6)], pas=8), OR, 0.95, w=0.45); p = A(8.8 * s, 14.6 - 2.0 * (s > 0), 3.6); g.posa('pes%d' % s, torn([(0, -3.0), (0.9, -3.0), (1.6, -2.4), (1.6, 2.0), (1.0, 2.7), (0.5, 3.2), (0, 3.2)], p), OR, w=0.95, brill=0.55, res=0.12, pell=taques(OR, '#8f6a34', 1.8, 0.26, 5 + s, 0.1))
    return g

NOMS = {'pendol': 0}
if __name__ == '__main__': fes().fes('pendol')
