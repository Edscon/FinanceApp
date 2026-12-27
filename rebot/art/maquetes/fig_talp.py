# El Talp: era el que obria les galeries, i el van deixar a baix quan la mina va tancar. No hi veu, però sent cada pas que fas. El casc encara té el llum
# encès, i d'estar-se tants anys quiet entre els cristalls n'hi han crescut a l'esquena.
from peces import *
from mira import Figura, hexa, st

PEL, PEL2, PEL3, NAS, NAS2, CUI, CUI2, LLAU, LLAU2, UNG, UNG2, VID, VID2, FER = '#4a4350', '#322c3a', '#6d6472', '#c9848a', '#e3aaa6', '#6b4a35', '#4a3227', '#c39a4a', '#8a6630', '#e2d3b4', '#a08c6c', '#b48cff', '#f0e4ff', '#5c5a66'

def fes(v=0):
    """v: 0, a l'aguait; 1, les urpes enlaire; 2 i 3, el mateix amb les ulleres trencades i el casc abonyegat; 4 i 5, encallat a terra fins a la cintura."""
    alt_, fer, enc = v in (1, 3), v in (2, 3, 5), v >= 4
    g = Figura(gir=-20, cap=8, U=62 if alt_ else 56, alt=58 if alt_ else 52, y0=52 if alt_ else 46); R = np.random.default_rng(9); dy = -7.6 if enc else 0.0; a_ = lambda x, y, z: A(x, y + dy, z)
    pelt = lambda V, N: (lambda t, b: (hexa(PEL) * (1 - t) + hexa(PEL2) * t) * (1 - b) + hexa(PEL3) * b)(st(-0.05, 0.4, soroll3(V * A(0.9, 0.35, 0.9), 4))[:, None], (st(0.35, 0.75, soroll3(V * A(1.6, 0.4, 1.6), 7)) * 0.6)[:, None])
    # --- cames curtes amb peus d'ungles
    if not enc:
        for s, z, an in ((-1, 1.2, -24), (1, 2.6, 24)):
            Q = rot((0, 1, 0), an); p = A(5.0 * s, 0, z); q = lambda *w: p + Q @ A(*w); g.posa('peu%d' % s, comu(U(ovoide(q(0, 1.3, 1.6), (2.9, 1.7, 3.6), Q), con(q(0, 1.6, 0), A(4.4 * s, 6.0, z - 0.6), 2.4, 3.2), k=0.8), pla(q(0, 0.08, 0), A(0, -1, 0))), PEL2, w=1.0, res=0.16, pell=pelt)
            for i in range(3): g.posa('up%d%d' % (s, i), tubm(corba([q(-1.5 + 1.5 * i, 1.2, 4.2), q(-1.6 + 1.6 * i, 1.3, 5.6), q(-1.7 + 1.7 * i, 0.3, 6.6)], pas=5), np.linspace(0.62, 0.08, 11), 8), UNG, w=0.6, brill=0.3)
    # --- el cos: una bóta de pèl amb davantal de cuir
    cos = U(ovoide(a_(0, 10.6, 0), (8.6, 8.2, 7.6)), ovoide(a_(0, 17.4, -0.8), (9.4, 6.0, 6.8)), k=3.0); cos = comu(cos, pla((0, 0.2, 0), (0, -1, 0))) if enc else cos; g.posa('cos', rugos(cos, 0.16, 1.6, 4), PEL, w=1.2, res=0.2, pell=pelt)
    for i in range(16): t = np.radians(-150 + 20 * i); y = R.uniform(11, 19); (lambda p, n: g.posa('floc%d' % i, con(p - n * 0.8, p + n * 0.9 + A(0, -2.6, 0), 1.25, 0.05), PEL, w=0.7, res=0.13, pell=pelt))(*toca(cos, a_(0, y, 0), -A(np.sin(t), 0, np.cos(t)))) if abs(np.sin(t)) > 0.72 or np.cos(t) < 0 else None
    dav = lambda x, y, e: (lambda p, n: p + n * e)(*toca(cos, a_(x, y, 0), (0, 0, -1)))
    X, Y = np.linspace(-1, 1, 21), np.linspace(0, 1, 15); am = lambda y: np.interp(y, [0, 0.35, 0.62, 1], [6.2, 6.0, 4.4, 3.7]); D = np.stack([[dav(am(y) * x, 3.6 + 13.6 * y if not enc else 9.0 + 8.2 * y, 0.5 + 0.35 * np.sin(x * 5 + y * 3)) for y in Y] for x in X]); g.posa('dav', graella(fina(D, 3)), CUI, rev='#241812', w=1.05, plec=0.35, pell=taques(CUI, CUI2, 0.5, 0.2, 8, 0.2), brill=0.12)
    if not enc: g.posa('butx', graella(fina(np.stack([[dav(3.4 * x, 5.0 + 3.4 * y, 1.0) for y in np.linspace(0, 1, 7)] for x in np.linspace(-1, 1, 11)]), 3)), CUI2, w=0.8); [g.posa('ei%d' % i, con(dav(x, 7.6, 0.8), dav(x, 10.4 + h, 1.0), 0.34, 0.34), c, w=0.55, res=0.08) for i, (x, h, c) in enumerate(((-1.6, 0.4, FER), (0.2, 0.0, '#8a5b3c'), (1.7, 0.7, FER)))]
    for s in (-1, 1): P = np.array([dav(3.6 * s, 17.0, 0.7), dav(5.2 * s, 19.6, 0.5), a_(6.2 * s, 23.0, 0.4), a_(5.6 * s, 22.4, -4.0), a_(4.0 * s, 17.0, -7.8)]); g.posa('tir%d' % s, tubm(corba(P, pas=8), 0.62, 8), CUI2, w=0.7); reblo(g, 'rb%d' % s, dav(3.5 * s, 16.8, 1.0), A(0, 0, 1), LLAU, 0.75, 0.5)
    # --- els cristalls de l'esquena
    for i, (x, y, z, d, l, r) in enumerate(((-5.0, 19.0, -4.6, (-0.55, 1, -0.5), 11.5, 1.9), (-1.6, 21.0, -5.6, (-0.12, 1, -0.5), 13.0, 2.1), (2.4, 21.0, -5.4, (0.25, 1, -0.55), 11.0, 1.8), (5.8, 18.6, -4.4, (0.75, 1, -0.4), 9.0, 1.6), (-7.8, 15.6, -3.6, (-1, 0.55, -0.4), 8.6, 1.6), (7.8, 14.8, -3.4, (1, 0.45, -0.4), 7.0, 1.3))):
        o, D_ = a_(x, y, z), A(*d) / np.linalg.norm(d); g.posa('vi%d' % i, gemma(o, D_, l * (0.62 if fer and i in (1, 4) else 1), r, 6, i + 2), VID, w=0.95, emet=0.6, brill=0.45, pell=(lambda o, D_, l: lambda V, N: (lambda t: hexa('#6a46bc') * (1 - t) + hexa(VID2) * t)((st(0.1, 0.98, (V - o) @ D_ / l) * 0.75 + 0.25 * st(-0.2, 0.8, N[:, 1]))[:, None]))(o, D_, l))
    g.glow(a_(-1, 27, -7), 14.0, VID, 0.34); g.fanal(a_(-6, 25, -3.4), VID, 0.8, 9.0)
    # --- el cap: sense coll, tot morro. El nas és una estrella de carn, i és amb el que hi veu
    c = a_(0.6, 21.6, 5.4) + (A(0, 1.0, -0.4) if alt_ else 0); T = rot((0, 0, 1), -5 if not enc else 10) @ rot((1, 0, 0), 14 if not alt_ else -16); q = lambda *w: c + T @ A(*w); bo = 1.0 if alt_ or enc else 0.0
    cap = U(ovoide(c, (5.8, 5.0, 5.4), T), con(q(0, -0.6, 2.4), q(0, -0.6, 7.4), 3.7, 2.1), ovoide(q(-2.6, -1.9, 3.6), (2.0, 1.7, 2.2), T), ovoide(q(2.6, -1.9, 3.6), (2.0, 1.7, 2.2), T), k=1.1); g.posa('cap', rugos(cap, 0.12, 1.5, 6), PEL, w=1.1, res=0.15, pell=pelt)
    g.posa('barra', U(con(q(0, -3.0 - bo * 1.1, 2.4), q(0, -2.7 - bo * 2.2, 5.6), 2.2, 1.2), k=0.4), PEL, w=0.95, res=0.14, pell=pelt)
    if bo: g.posa('gola', con(q(0, -2.4, 2.6), q(0, -2.4, 6.2), 2.2, 1.4), '#2a1016', w=0, pla=1, res=0.14); g.posa('lleng', ovoide(q(0.1, -3.9, 5.2), (1.1, 0.5, 1.7), T @ rot((1, 0, 0), 18)), '#a3515a', w=0.45, res=0.1)
    for s in (-1, 1): g.posa('de%d' % s, placa([(-0.62, 0.5), (0.62, 0.5), (0.5, -2.2 + 0.4 * (1 - bo)), (-0.4, -2.4 + 0.4 * (1 - bo))], 0.3, q(0.72 * s, -2.3, 7.0), T, r=0.1), UNG, w=0.6, res=0.08)
    m = q(0, -0.6, 8.9); g.posa('mor', ovoide(m, (1.75, 1.6, 1.3), T), NAS, w=0.8, res=0.1, brill=0.35)
    for i in range(14): a = 2 * np.pi * (i + 0.5) / 14; e = T @ A(np.sin(a), np.cos(a), 0); f = T @ A(0, 0, 1); l = 2.5 + 0.5 * np.sin(i * 2.4) + 0.5 * bo; g.posa('es%d' % i, tubm(corba([m + e * 1.1 + f * 0.4, m + e * (1.1 + l * 0.6) + f * (0.9 + 0.35 * (i % 2)), m + e * (1.1 + l) + f * (0.5 + 1.1 * (i % 2))], pas=5), np.linspace(0.62, 0.28, 11), 8), NAS2 if i % 2 else NAS, w=0.55, brill=0.35)
    for s in (-1, 1): g.posa('narh%d' % s, ovoide(m + T @ A(0.62 * s, 0.1, 1.05), (0.34, 0.42, 0.3), T), '#4a1c28', w=0, res=0.06)
    for s in (-1, 1):   # bigotis
        for i, (y, l) in enumerate(((-1.0, 5.4), (-1.8, 4.6))): P = q(2.6 * s, y, 6.0); g.posa('bg%d%d' % (s, i), tubm(corba([P, P + T @ A(l * 0.5 * s, 0.5 - 0.4 * i, 0.5), P + T @ A(l * s, 0.1 - 1.1 * i, -0.2)], pas=5), np.linspace(0.16, 0.05, 11), 6), '#b8b0b4', w=0.3)
    # ulleres de soldador: vidre negre, que de tant en tant fa una espurna
    for s in (-1, 1):
        p, n = toca(cap, q(2.45 * s, 1.35, 0), T @ A(0, 0, -1)); f = n + T @ A(0, 0, 1.2); f = f / np.linalg.norm(f); B = base(f.copy(), T @ A(0, 1, 0)); w3 = lambda x, y, z=0: p + B @ A(x, z, -y)   # l'eix del cilindre mira endavant
        g.posa('ulf%d' % s, torn([(0, -0.8), (2.15, -0.8), (2.2, 0.7), (2.0, 1.15), (0, 1.15)], p, B), LLAU2, w=0.85, brill=0.6, res=0.1); g.posa('ulv%d' % s, torn([(0, 0.9), (1.5, 0.9), (1.45, 1.3), (0.8, 1.55), (0, 1.6)], p, B, suau=True), '#15121c', w=0.55, res=0.08, brill=1.0)
        if fer and s < 0: [g.raya([w3(*a, 1.62), w3(*b, 1.5)], 0.3, c='#d8d2e6', marge=1.2) for a, b in (((-0.2, 0.1), (-1.0, 0.9)), ((-0.2, 0.1), (0.9, 0.7)), ((-0.2, 0.1), (0.3, -1.1)), ((-0.2, 0.1), (-1.1, -0.5)))]
        else: e = w3(0.42, 0.5, 1.62); g.posa('llu%d' % s, ovoide(e, (0.52, 0.16, 0.30), B @ rot((0, 1, 0), 35)), '#ffe2ae', w=0, emet=0.95, res=0.05); g.glow(e, 1.5, '#ffcf8a', 0.4)
    g.posa('pont', con(q(-0.6, 1.5, 5.4), q(0.6, 1.5, 5.4), 0.5, 0.5), LLAU2, w=0.6, res=0.09)
    # --- el casc, i el llum
    O = q(0, 3.3, -0.6); Tc = T @ rot((0, 0, 1), -8 if fer else 0) @ rot((1, 0, 0), -6); h = lambda *w: O + Tc @ A(*w); casc = torn([(0, -0.6), (6.6, -0.9), (7.0, -0.2), (5.5, 0.4), (5.2, 2.4), (3.9, 4.2), (1.7, 5.2), (0, 5.4)], O, Tc)
    if fer: casc = treu(casc, ovoide(h(-3.6, 4.6, 2.8), (2.0, 1.5, 1.8), Tc))
    g.posa('casc', cares(casc, 2.2, 0.06, 4), LLAU, w=1.05, res=0.14, brill=0.55, pell=taques(LLAU, LLAU2, 0.6, 0.2, 5, 0.22)); g.posa('crest', tubm(corba([h(0, 0.9, 5.0), h(0, 3.4, 3.9), h(0, 5.5, 0.2), h(0, 3.6, -4.0)], pas=8), 0.55, 8), LLAU2, w=0.7, brill=0.5)
    l0 = h(0, 1.9, 5.0); f = Tc @ A(0, 0.05, 1); g.posa('llb', con(l0 - f * 0.4, l0 + f * 1.5, 1.35, 2.15), LLAU2, w=0.85, brill=0.6, res=0.11); g.posa('llv', ovoide(l0 + f * 2.6, (1.85, 1.85, 0.8), base(Tc @ A(0, 1, 0), f.copy())), '#ffd894', w=0.5, emet=1, res=0.09); g.glow(l0 + f * 3.0, 9.0, '#ffb95a', 0.62 if not fer else 0.42); g.glow(l0 + f * 3.0, 3.6, '#fff0cc', 0.6); g.fanal(l0 + f * 5.0 + A(0, -1, 0), '#ffc274', 1.1, 9.0)
    # --- els braços i les pales
    def pala(n, wr, d, dors, s, k=1.0):
        """La mà de talp: ampla com una pala, amb cinc ungles llargues. d: cap on va; dors: cap on mira el dors."""
        B = base(A(*d), A(*dors)); p = lambda x, y, z=0: wr + B @ (A(x, y, z) * k); g.posa(n, U(ovoide(p(0, 2.2, 0), (3.7 * k, 3.1 * k, 1.5 * k), B), con(p(0, -0.6), p(0, 1.6), 1.9 * k, 2.4 * k), *[ovoide(p(x, 4.6 - 0.16 * x * x, 0.1), (0.95 * k, 1.1 * k, 1.0 * k), B) for x in (-2.7, -1.35, 0, 1.35, 2.7)], k=0.6), NAS, w=0.95, res=0.13, pell=lambda V, N: hexa('#b9797c') + (hexa('#8d5a62') - hexa('#b9797c')) * st(-0.1, 0.35, soroll3(V * 0.8, 3))[:, None])
        for i, x in enumerate((-2.8, -1.4, 0, 1.4, 2.8)): y0 = 5.2 - 0.16 * x * x; l = 4.8 - 0.22 * x * x; g.posa('%su%d' % (n, i), tubm(corba([p(x, y0, 0.2), p(x * 1.12, y0 + l * 0.55, 0.65), p(x * 1.05, y0 + l, -0.5)], pas=6), np.interp(np.linspace(0, 1, 13), [0, 0.6, 1], [0.78 * k, 0.62 * k, 0.07]), 9), UNG, w=0.7, brill=0.35, pell=lambda V, N: hexa(UNG) + (hexa(UNG2) - hexa(UNG)) * st(0.0, 0.4, soroll3(V * 1.2, 5))[:, None])
    def braç(n, sh, co, wr): g.posa(n, rugos(tub([sh, co, wr], [3.7, 3.3, 2.2], k=0.8), 0.14, 1.5, 6), PEL, w=1.05, res=0.17, pell=pelt); [g.posa('%sf%d' % (n, i), con(co + A(x, -0.6, z), co + A(x * 1.9, -3.6, z * 1.2), 1.1, 0.05), PEL, w=0.65, res=0.12, pell=pelt) for i, (x, z) in enumerate(((-1.6, 1.4), (0.4, 2.2), (1.8, 0.6)))]
    if alt_:
        for s, wr, d, do in ((-1, A(-14.0, 25.6, 6.4), (-0.18, 1, 0.42), (0.25, 0.4, -0.9)), (1, A(14.6, 24.4, 6.4), (0.24, 1, 0.42), (-0.25, 0.4, -0.9))): braç('br%d' % s, a_(7.6 * s, 18.2, 0.4), A(13.2 * s, 16.8, 3.2), wr); pala('ma%d' % s, wr, d, do, s, 1.08)
    elif enc:
        for s, wr, d in ((-1, A(-12.0, 3.4, 7.6), (-0.45, -0.38, 0.85)), (1, A(12.2, 3.4, 7.2), (0.5, -0.38, 0.8))): braç('br%d' % s, a_(7.6 * s, 18.0, 0.8), A(13.0 * s, 9.6, 2.2), wr); pala('ma%d' % s, wr, d, (0.1 * s, 0.9, 0.4), s)
    else:
        for s, wr, d in ((-1, A(-9.6, 9.4, 9.8), (0.35, -0.55, 0.75)), (1, A(10.2, 10.0, 9.4), (-0.28, -0.60, 0.75))): braç('br%d' % s, a_(7.8 * s, 18.0, 0.6), A(12.8 * s, 12.4, 3.4), wr); pala('ma%d' % s, wr, d, (0.15 * s, 0.75, 0.65), s)
    if enc:   # la terra que ha aixecat al voltant
        for i in range(26): t = 2 * np.pi * i / 26 + R.uniform(-0.1, 0.1); r = (10.2 if i % 2 else 12.6) + R.uniform(-0.6, 0.8); k = R.uniform(2.2, 3.4) * (1 if i % 2 else 0.75); p = A(r * np.sin(t), k * 0.35, r * 0.86 * np.cos(t)); g.posa('ter%d' % i, cares(rugos(ovoide(p, (k * 1.2, k, k)), 0.3, 1.2, i), 1.6, 0.3, i, bloc=True), ('#5a4d5e', '#4a3f50', '#6b5c6a')[i % 3], w=0.95, res=0.16)
        for i, (t, l) in enumerate(((-70, 5.2), (62, 6.0), (18, 3.8), (-30, 4.2))): a = np.radians(t); e = A(np.sin(a), 0, np.cos(a)); g.posa('vt%d' % i, gemma(e * 12.0 + A(0, 0.4, 0), e * 0.6 + A(0, 1, 0), l, 1.2, 6, i + 3), VID, w=0.8, emet=0.6, brill=0.4)
    return g

NOMS = {'talp': 0, 'talp_a': 1, 'talp_ferit': 2, 'talp_ferit_a': 3, 'talp_clavat': 4, 'talp_ferit_clavat': 5}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
