# El Taüt: qui hi ha a dins no vol sortir, però tampoc vol estar sol. Ha fet lloc a les rates.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-20, cap=7); FUS, FUS2, FE, OS = '#75553f', '#573d30', '#6f6a6a', '#dccfb3'
    B = base((-0.07, 1, -0.10), (0.02, 0.10, 1)); o = A(-0.6, 17.6, 0); q = lambda x, y, z=0.0: o + B @ A(x, y, z)
    P = np.array([(-4.4, 14.2), (4.4, 14.2), (7.6, 6.6), (4.9, -14.6), (-4.9, -14.6), (-7.6, 6.6)]); inn = P * A(0.80, 0.90) + A(0, -0.2)
    # peus d'os que surten pel fons podrit
    for s in (-1, 1):
        p = A(2.9 * s - 0.2, 0, 1.4 + 0.6 * s); Q = rot((0, 1, 0), 22 * s); os(g, 'tib%d' % s, (2.4 * s, 4.6, 0.6), p + A(0, 1.3, 0), 0.72, OS, w=0.8); g.posa('tal%d' % s, U(ovoide(p + Q @ A(0, 0.8, -0.3), (1.05, 0.85, 1.3), Q), ovoide(p + Q @ A(0, 0.7, 1.1), (1.25, 0.62, 1.3), Q), k=0.5), OS, w=0.85, res=0.11)
        for k in (-1, 0, 1): dit(g, 'dp%d%d' % (s, k), [p + Q @ A(0.72 * k, 0.65, 1.8), p + Q @ A(1.0 * k, 0.7, 3.0), p + Q @ A(1.15 * k, 0.3, 4.1)], 0.46, 0.34, OS, w=0.7)
    caixa_ = treu(placa(P, 3.3, o, B, r=0.16), placa(inn, 3.3, q(0, 0, 1.4), B, r=0.1), caixa(q(3.0, -14.6, 1.4), (1.3, 1.1, 3), 0.1, B @ rot((0, 0, 1), 18)), k=0.1); vet = lambda k, s: lambda V, N: hexa(FUS) + (hexa(FUS2) - hexa(FUS)) * st(0.0, 0.35, soroll3(((V - o) @ B) * A(1.5, 0.16, 0.8) * k, s))[:, None]
    g.posa('caixa', rugos(caixa_, 0.09, 1.2, 4), FUS, w=1.15, res=0.17, rev='#1b1212', pell=vet(1.0, 4)); g.posa('dins', placa(inn * 0.97, 0.3, q(0, 0, -1.4), B), '#120c10', w=0, pla=1)
    # la tapa, oberta un pam
    Bt = B @ rot((0, 1, 0), 34); ot = q(7.7, 0, 3.7); w = lambda x, y, z=0.0: ot + Bt @ A(x - 7.7, y, z); tapa = placa(P * A(1.03, 1.01), 0.72, w(0, 0, 0), Bt, r=0.14); tapa = treu(tapa, caixa(w(-5.4, -12.4, 0), (1.2, 1.6, 2), 0.1, Bt @ rot((0, 0, 1), 28)), caixa(w(-7.2, 9.4, 0), (0.7, 1.1, 2), 0.1, Bt @ rot((0, 0, 1), -24)), k=0.1); g.posa('tapa', rugos(tapa, 0.08, 1.2, 7), FUS, w=1.15, res=0.15, rev=FUS2, pell=lambda V, N: hexa('#7f5d45') + (hexa('#5f4333') - hexa('#7f5d45')) * st(0.0, 0.35, soroll3(((V - ot) @ Bt) * A(1.5, 0.16, 0.8), 6))[:, None])
    for x in (-2.5, 2.6): g.raya([w(x + 0.12 * np.sin(y * 0.7), y, 0.8) for y in np.linspace(13.6, -14.0, 30)], 0.34, marge=0.6)
    R = np.random.default_rng(4)
    for i in range(13): x = R.uniform(-5.6, 5.6); y = R.uniform(-12, 9); l = R.uniform(2.0, 4.6); g.raya([w(x + 0.16 * np.sin(t * 5 + i), y + l * t, 0.8) for t in np.linspace(0, 1, 8)], 0.2, marge=0.6)
    # faixes de ferro amb claus i una creu tapant el nom
    for y, k in ((9.4, 6.3), (-7.4, 5.9)): g.posa('fx%d' % y, caixa(w(0, y, 0.55), (k, 0.85, 0.5), 0.12, Bt), FE, w=0.8, brill=0.35, res=0.13, pell=taques(FE, '#7a5140', 1.6, 0.3, 3, 0.07)); [reblo(g, 'rf%d%d' % (y, j), w(x, y, 1.1), Bt[:, 2], '#8b8583', 0.36) for j, x in enumerate(np.linspace(-k + 0.9, k - 0.9, 5))]
    g.posa('crv', caixa(w(0, 1.4, 0.62), (0.85, 4.6, 0.5), 0.12, Bt), '#a98a4e', w=0.85, brill=0.4, res=0.12); g.posa('crh', caixa(w(0, 2.9, 0.62), (2.9, 0.85, 0.5), 0.12, Bt), '#a98a4e', w=0.85, brill=0.4, res=0.12); g.posa('crc', ovoide(w(0, 2.9, 1.2), (1.0, 1.0, 0.4), Bt), '#c4a35c', w=0.6, brill=0.5, res=0.1)
    # dits que empenyen la tapa, i els ulls de dins
    for i in range(4): y = 5.4 - 1.5 * i; k = -7.35 + 0.1 * i; dit(g, 'dit%d' % i, [w(k + 0.2, y + 0.2, -2.4), w(k - 0.9, y + 0.2, -0.5), w(k - 0.35, y + 0.1, 1.15), w(k + 1.25, y - 0.05, 1.3), w(k + 2.5, y - 0.2, 0.95)], 0.55, 0.42, OS, w=0.75); g.raya([w(k - 0.35, y + 0.6, 1.5), w(k - 0.2, y - 0.4, 1.5)], 0.22, marge=0.8)
    for i, (x, y, r) in enumerate(((-2.7, 10.8, 0.85), (-0.7, 10.6, 0.75))): g.posa('ull%d' % i, ovoide(q(x, y, 0.4), (r, r * 0.74, 0.3), B @ rot((0, 0, 1), 14 if i == 0 else -14)), '#ffb64a', w=0, emet=1, res=0.08); g.posa('nin%d' % i, ovoide(q(x + 0.2, y - 0.05, 0.7), (0.2, 0.34, 0.12), B), '#2a0f0a', w=0, emet=1, res=0.05); g.glow(q(x, y, 1), 3.0, '#ff8a2a', 0.42)
    for i, (x, y) in enumerate(((-2.7, -8.0), (-1.7, -8.2), (-2.4, -11.0), (-1.5, -11.2), (-1.7, -4.6), (-0.8, -4.6))): g.posa('ur%d' % i, ovoide(q(x, y, 0.6), (0.36, 0.4, 0.15), B), '#ff5a3a', w=0, emet=1, res=0.05)
    P_ = corba([q(-3.6, -13.0, 1.6), A(-6.6, 2.4, 5.2), A(-10.6, 1.0, 6.2), A(-13.6, 1.8, 5.0), A(-15.4, 4.4, 4.2)], pas=9); r = np.linspace(0.72, 0.1, len(P_)); g.posa('cua', tubm(P_, r, 9), '#a87a70', w=0.75); anells(g, P_, r, 4, 0.18, ini=8)
    return g

NOMS = {'taut': 0}
if __name__ == '__main__': fes().fes('taut')
