# El Menairó: vivia en un canut d'agulles amb set-cents com ell, i treballaven tota la nit per a qui el tingués. Ja ningú no els mana res i no saben
# estar-se quiets. Porta l'agulla de casa com si fos una llança, encara enfilada, i d'estar-se tant a la mina li han crescut cristalls a l'esquena.
from peces import *
from mira import Figura, hexa, st

PELL, PELL2, BAR, BAR2, SAC, SAC2, CUI, ACER, FIL, BARBA, VID, VID2 = '#a7988f', '#7d6a70', '#82282f', '#4a1822', '#6d6473', '#474051', '#5b4032', '#b9bcc9', '#c93a3a', '#d8d2cc', '#b48cff', '#e9dcff'

def fes(v=0):
    """v = 1: la punxada, amb tot el cos darrere de l'agulla i la boca oberta."""
    g = Figura(gir=-24, cap=8, **(dict(U=46, alt=44, y0=38) if v else {}))
    L = rot((1, 0, 0), 16) if v else np.eye(3); p = lambda *w: A(*w) if not v else L @ A(*w) + A(0, 0, 0.6)   # tot ell s'aboca endavant
    # cames i botes
    P1, P2 = ((-2.3, 0, 1.9), (2.4, 0, -0.4)) if not v else ((-3.2, 0, 5.2), (3.4, 0.2, -4.6))
    for s, P, a in ((-1, P1, -24), (1, P2, 26 if not v else 14)): bota(g, 'bo%d' % s, P, a, CUI, k=0.98, alt=2.4, w=0.85, sola='#2b1f1b'); g.posa('ca%d' % s, tub([p(1.5 * s, 5.2, 0), A(*P) + A(0.1 * s, 2.2, -0.3)], [1.35, 1.05]), SAC2, w=0.8, res=0.13)
    # el sac que porta de camisa, lligat amb un cordill
    cos = U(ovoide(p(0, 7.4, 0), (3.5, 3.5, 2.9), L), con(p(0, 9.6, 0), p(0, 11, 0.3), 2.1, 1.6), k=0.8); g.posa('cos', cos, SAC2, w=0.9, res=0.17)
    G = vestit(cos.infla(0.15) if not v else ovoide((0, 7.4, 0), (3.6, 3.5, 3.0)), 10.4, 3.0, (2.3, 2.2), (4.8, 4.3), (0, 0), (0, 0.2), 0.5, 8, nu=60, nv=22, s=11, passos=150, corba_=0.9); G = esparraca(fina(G, 4, True), 0.24, 11, 4, True)
    if v: G = np.stack([p(*w) for w in G.reshape(-1, 3)]).reshape(G.shape)
    g.posa('sac', graella(G, True), SAC, rev='#2c2634', w=1.0, plec=0.4, pell=lambda V, N: hexa(SAC) * (1 - 0.20 * st(0.1, 0.5, soroll3(V * 0.55, 6))[:, None]))
    corda(g, 'cint', np.array([p(3.75 * np.sin(t), 6.7 - 0.2 * np.sin(t), 0.1 + 3.35 * np.cos(t)) for t in np.linspace(-np.pi, np.pi, 60)]), 0.36, '#b59b6c', w=0.45); [g.posa('nus%d' % i, tubm(corba([p(1.0, 6.7, 3.5), p(1.2 + 0.7 * i, 5.4, 4.0), p(1.0 + 1.2 * i, 4.0 - 0.6 * i, 4.2)], pas=5), np.linspace(0.32, 0.2, 11), 7), '#b59b6c', w=0.45) for i in (0, 1)]
    # el pedaç, cosit de qualsevol manera
    e = p(-1.7, 4.9, 4.05); B = base((0.1, 1, -0.12), (-0.35, 0.05, 1)); g.posa('pedac', placa([(-1.0, -0.9), (0.9, -1.1), (1.1, 0.8), (-0.8, 1.0)], 0.12, e, B, r=0.08), '#7f5a45', w=0.6, res=0.09); [g.raya([e + B @ A(x, y, 0.25), e + B @ A(x * 1.4, y * 1.3, 0.2)], 0.24, c='#d8c9a4', marge=0.6) for x, y in ((-1.0, 0.1), (1.05, -0.2), (0, 0.95), (0.1, -1.0))]
    # els cristalls que li han crescut darrere l'espatlla
    for i, (x, y, z, d, l, r) in enumerate(((-3.0, 10.0, -1.8, (-0.85, 0.75, -0.35), 5.6, 1.15), (-2.0, 11.0, -2.4, (-0.30, 1, -0.45), 6.8, 1.25), (-3.6, 8.2, -1.6, (-1, 0.22, -0.3), 4.2, 0.95), (-0.4, 10.6, -2.8, (0.25, 1, -0.6), 4.6, 0.95))): g.posa('vi%d' % i, gemma(p(x, y, z), d, l, r, 6, i + 2), VID if i % 2 else '#9a6ff0', w=0.8, emet=0.62, brill=0.4, pell=(lambda o, D, l: lambda V, N: (lambda t: hexa('#7f56d8') * (1 - t) + hexa(VID2) * t)((st(0.1, 0.95, (V - o) @ D / l) * 0.75 + 0.25 * st(-0.2, 0.8, N[:, 1]))[:, None]))(p(x, y, z), A(*d) / np.linalg.norm(d), l))
    g.fanal(p(-3.2, 11.6, -0.6), VID, 0.7, 6.0); g.glow(p(-3.4, 12.0, -2), 6.5, VID, 0.34)
    # --- el cap: tot nas, celles i barba
    c = p(0.4, 14.4, 1.2) + (A(0, 0.4, 0.8) if v else 0); T = rot((0, 0, 1), -6) @ rot((1, 0, 0), 9 if not v else -2); q = lambda *w: c + T @ A(*w); bo = 1.0 if v else 0.0
    cap = U(ovoide(c, (4.9, 4.3, 4.4), T), ovoide(q(-2.7, -1.5, 2.4), (1.7, 1.45, 1.6), T), ovoide(q(2.7, -1.5, 2.4), (1.7, 1.45, 1.6), T), con(q(-2.6, 1.2, 3.4), q(2.6, 1.2, 3.4), 0.95, 0.95), k=0.7)
    con_ = U(*[ovoide(q(1.75 * s, -0.05, 4.3), (1.15, 0.92, 0.9), T) for s in (-1, 1)], k=0); boca = ovoide(q(0.1, -3.0, 4.0), (1.9, 1.5, 1.9), T)
    pc = lambda V, N: (lambda t: hexa(PELL) * (1 - t) + hexa('#b0605e') * t)((st(2.6, 0.8, np.minimum(np.linalg.norm(V - q(-2.9, -1.5, 3.9), axis=1), np.linalg.norm(V - q(2.9, -1.5, 3.9), axis=1))) * 0.55)[:, None])
    g.posa('cap', treu(cap, con_, *([boca] if v else [])), PELL, w=1.05, res=0.13, pell=pc)
    g.posa('conca', ovoide(q(0, 0.0, 3.0), (3.4, 1.2, 1.2), T), '#1a1218', w=0, pla=1, res=0.12)
    for s in (-1, 1):   # els ulls, dues escletxes: d'anys de picar vidre, la mateixa llum
        e = q(1.72 * s, -0.12, 4.2); al = np.array([(-0.95, 0.42), (0.2, 0.12), (0.95, -0.30), (0.45, -0.52), (-0.5, -0.36)]) * A(-s, 1.0 + 0.45 * v); g.posa('ull%d' % s, placa(al if s < 0 else al[::-1], 0.2, e, T, r=0.05), '#f3e4ff', w=0.35, emet=1, res=0.05); g.glow(e, 2.0, '#c79cff', 0.6)
    g.posa('nas', U(con(q(0, 0.7, 4.3), q(0.1, -0.6, 6.2), 0.8, 1.05), ovoide(q(0.15, -1.15, 6.9), (1.35, 1.25, 1.35), T), ovoide(q(-0.95, -1.35, 5.9), (0.7, 0.6, 0.75), T), ovoide(q(1.2, -1.35, 5.9), (0.7, 0.6, 0.75), T), k=0.5), '#b0736a', w=0.95, res=0.11, brill=0.12); g.raya([q(-0.65, 0.5, 5.2), q(0.1, 0.3, 5.5), q(0.75, 0.5, 5.2)], 0.24, marge=0.6)
    if v: g.posa('gola', ovoide(q(0.1, -3.0, 2.9), (1.8, 1.4, 1.2), T), '#2a1016', w=0, pla=1, res=0.12); [g.posa('dn%d' % i, caixa(q(x, -2.05, 4.6), (0.42, 0.5, 0.22), 0.1, T), '#e6d9b8', w=0.4, res=0.07) for i, x in enumerate((-0.75, 0.55))]
    # orelles llargues
    for s in (-1, 1): o = q(4.5 * s, 0.0, 0.4); Bo = T @ euler(0, -34 * s, -20 * s); fo = np.array([(0, -1.0), (1.6, -1.1), (3.4, -0.1), (4.7, 1.7), (2.6, 1.4), (0.8, 1.2), (0, 1.0)]) * A(s, 1); g.posa('or%d' % s, treu(placa(fo, 0.45, o, Bo, r=0.2, suau=True), placa(fo * A(0.6, 0.5) + A(0.7 * s, 0.05), 0.4, o + Bo @ A(0, 0, 0.6), Bo, r=0.1, suau=True)), PELL, w=0.9, res=0.11)
    # celles, bigoti i barba: flocs
    floc = lambda n, P, r, col=BARBA: g.posa(n, tubm(corba(P, pas=6), np.interp(np.linspace(0, 1, 6 * (len(P) - 1) + 1), [0, 0.35, 1], [r * 0.6, r, 0.08]), 8), col, w=0.62, res=0.1, brill=0.05)
    for s in (-1, 1):
        for i, (x, y, l) in enumerate(((0.75, 0.95, 1.7), (1.7, 1.35, 2.2), (2.6, 1.3, 2.1))): floc('ce%d%d' % (s, i), [q(x * s, y - 0.2, 5.0 - 0.3 * i), q((x + 0.7) * s, y + 0.35, 5.5 - 0.4 * i), q((x + l) * s, y - 0.15 + 0.35 * i, 5.0 - 0.5 * i)], 0.62)
        for i, (x, y, dx, dy) in enumerate(((0.5, -2.1, 2.4, -0.9), (0.4, -2.3, 1.9, -2.2))): floc('bi%d%d' % (s, i), [q(x * s, y, 5.7), q((x + dx * 0.55) * s, y - 0.15 + dy * 0.2, 5.9), q((x + dx) * s, y + dy - bo * 0.2, 5.0)], 0.78)
    for i, (x, l, z) in enumerate(((-3.3, 3.0, 3.0), (3.3, 3.0, 3.0), (-2.4, 4.6, 4.0), (2.4, 4.4, 4.0), (-1.3, 5.8, 4.5), (1.2, 5.6, 4.5), (0.0, 6.6, 4.7))): y = -2.9 - bo * (1.3 if abs(x) < 2 else 0.4); floc('ba%d' % i, [q(x, y + 0.7, z), q(x * 0.92, y - l * 0.45, z + 0.75), q(x * 0.55 + 0.25, y - l, z + 0.1)], 1.02 if abs(x) < 2.6 else 0.8, BARBA if i % 2 else '#bdb4b4')
    # la barretina: la vora girada i la punta que cau de costat
    O = q(0.0, 2.1, -0.1); Tb = T @ rot((0, 0, 1), 7) @ rot((1, 0, 0), -7); g.posa('vora', torn([(3.4, -1.0), (4.9, -1.1), (5.35, 0.0), (5.05, 1.0), (3.8, 1.1)], O, Tb), BAR2, w=1.0, res=0.13)
    b = lambda *w: O + Tb @ A(*w); C = corba([b(0, 0.6, 0), b(-0.2, 3.2, -0.2), b(-1.9, 5.9, -0.3), b(-5.0, 6.6, 0.2), b(-7.4, 4.6, 1.0), b(-7.8, 1.6, 1.6)] if not v else [b(0, 0.6, 0), b(-0.2, 3.2, -0.6), b(-1.6, 6.0, -2.0), b(-4.0, 7.8, -4.6), b(-6.4, 7.6, -7.2), b(-8.0, 6.0, -8.6)], pas=8); t = np.linspace(0, 1, len(C))
    g.posa('barr', tubm(C, np.interp(t, [0, 0.2, 0.45, 0.8, 1], [4.8, 4.2, 2.9, 1.9, 0.9]) * (1 + 0.04 * np.sin(t * 31)), 20), BAR, w=1.05, plec=0.35, pell=taques(BAR, '#631f2a', 0.7, 0.2, 4, 0.2)); [g.raya([C[i] + A(dx, 0.2, 2.6 - 1.6 * i / len(C)), C[i + 5] + A(dx * 0.6, 0.1, 2.3 - 1.7 * i / len(C))], 0.26, marge=1.2) for i, dx in ((10, -0.6), (18, 0.4), (26, -0.2))]
    # --- l'agulla: d'acer, més llarga que ell, i encara enfilada
    if not v: m = A(8.2, 9.4, 5.2); d = A(0.10, 1, 0.06)
    else: m = p(4.2, 7.4, 6.0); d = A(0.62, -0.10, 0.80)
    d /= np.linalg.norm(d); lo, hi = (9.2, 14.6) if not v else (9.6, 12.2); a, z = (m - d * lo, m + d * hi) if v else (m + d * hi, m - d * lo)   # a: el cul amb el forat; z: la punta
    n = z - a; n /= np.linalg.norm(n); Bn = base(n, (0.3, 0.1, 1)); g.posa('agulla', treu(U(con(a + n * 1.2, z - n * 3.4, 0.62, 0.55), con(z - n * 3.6, z, 0.55, 0.05), ovoide(a + n * 1.6, (0.98, 2.1, 0.62), Bn), k=0.3), ovoide(a + n * 1.7, (0.42, 1.25, 1.6), Bn)), ACER, w=0.85, res=0.1, brill=0.9, pell=lambda V, N: hexa('#8f93a6') + (hexa('#e8ecf6') - hexa('#8f93a6')) * st(-0.1, 0.7, N[:, 0] + 0.5 * N[:, 1])[:, None])
    f0 = a + n * 1.7; side = -1 if not v else 1
    g.posa('fil', tubm(corba([f0 + A(0, 0, -0.6), f0 + A(1.2, 0.8, 0.9), f0 + A(2.4, -1.6, 0.8), f0 + A(1.4, -4.4, 0.6), f0 + A(2.6, -7.0, 0.2), f0 + A(1.8, -9.4, 0.4)] if not v else [f0 + A(0, 0, -0.6), f0 + A(-1.0, 1.2, 0.5), f0 + A(-3.4, 1.6, -0.8), f0 + A(-5.8, 0.2, -1.6), f0 + A(-8.0, 1.4, -2.0)], pas=8), 0.26, 7), FIL, w=0.5)
    # les mans, agafades de debò
    if not v:
        c1 = puny(g, 'ma1', m, d, m - p(3.6, 9.0, 0.8), PELL, 0.62, 1.12, ma=1, w=0.75); g.posa('br1', tub([p(3.0, 10.0, 0.4), A(6.6, 7.2, 1.6), c1], [1.35, 1.25, 1.0]), SAC, w=0.9, res=0.13)
        h = A(-5.0, 7.0, 4.2); g.posa('br2', tub([p(-3.0, 10.0, 0.4), A(-5.6, 8.2, 0.8), h], [1.35, 1.2, 0.95]), SAC, w=0.9, res=0.13); ma(g, 'ma2', h, A(0.62, -0.35, 0.72), A(-0.45, 0.75, 0.5), PELL, k=0.92, corb=0.62, sep=11, polze=1, w=0.65)
    else:
        m2 = m - d * 5.4; c1 = puny(g, 'ma1', m, d, m - p(2.6, 9.2, 1.4), PELL, 0.62, 1.12, ma=1, w=0.75); g.posa('br1', tub([p(2.8, 10.0, 0.6), p(4.8, 8.0, 2.6), c1], [1.35, 1.2, 1.0]), SAC, w=0.9, res=0.13); c2 = puny(g, 'ma2', m2, d, A(0.4, -0.2, 1), PELL, 0.62, 1.08, ma=-1, w=0.75); g.posa('br2', tub([p(-2.8, 10.0, 0.4), p(-5.0, 7.0, -1.0), c2], [1.35, 1.2, 0.95]), SAC, w=0.9, res=0.13)
    return g

NOMS = {'menairo': 0, 'menairo_a': 1}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
