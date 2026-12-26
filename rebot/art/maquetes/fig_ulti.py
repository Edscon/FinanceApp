# El que surt al camp quan es llança una ulti de L'Eixam. El diable és de la colla del poble: porta trenta anys corrent sota les espurnes
# i encara riu quan s'encén la forca. Es fa de dues postures (una cama i l'altra), perquè corri de debò. Els corbs, de tres.
from peces import *
from mira import Figura, hexa, st
from fig_icones import estel, metall, fusta, disc, OR, OR2, OR3, AC, AC2, AC3, FU, FU2
from fig_icones11 import llisa

ROIG, ROIG2, NEGRE, NEGRE2, FOC, OS, OS2 = '#c2391f', '#7a1c16', '#241c26', '#120c12', '#ffb42e', '#efe4ca', '#a98f6a'
BRO, BRO2 = '#d9a441', '#7d5320'


def flames(c0, c1, y, alt, n, s=0.0, o=(0, 0, 0), extra=None):
    """Color de roba amb la vora de baix pintada de flames: c1 per sota d'una línia de dents que puja i baixa."""
    a, b = hexa(c0), hexa(c1)
    def f(V, N):
        w = V - np.asarray(o, float); an = np.arctan2(w[:, 0], w[:, 2]); u = (an / (2 * np.pi) * n + s) % 1; d = (1 - np.abs(2 * u - 1)) ** 0.8 * (0.75 + 0.25 * np.sin(np.floor(an / (2 * np.pi) * n + s) * 2.4)); lim = y + alt * d; t = st(lim + 0.12, lim - 0.12, w[:, 1])[:, None]
        base_ = a if extra is None else extra(V, N); return base_ * (1 - t) + b * t
    return f


def diable(v=0):
    """Corre cap a la dreta amb la forca enlaire; v: quina cama va al davant."""
    g = Figura(gir=-16, cap=6, U=62, alt=66, y0=59); B = rot((0, 1, 0), 30); I = rot((0, 0, 1), -11); d = 1 if v == 0 else -1; q = lambda *p: B @ A(*p); inc = lambda *p: q(0, 11, 0) + B @ rot((1, 0, 0), 13) @ A(*p)
    drap = taques(ROIG, ROIG2, 2.4, 0.26, 4, 0.18, (1, 1.6, 1)); PAL, PAL2 = '#8a5a34', '#4e2f1c'
    # les cames: una empeny enrere i l'altra puja, amb el genoll ben alt
    def cama(n, s, davant):
        a = q(1.9 * s, 11.6, 0.2); gen, tur, inclin = (q(2.6 * s, 11.2, 6.2), q(2.4 * s, 5.2, 4.6), 24) if davant else (q(2.2 * s, 6.6, -1.6), q(2.0 * s, 2.6, -6.6), 58)
        g.posa(n + 'c', U(con(a, gen, 2.3, 1.95), con(gen, tur, 1.95, 1.6), k=0.9), NEGRE, w=1.15, res=0.13, pell=taques('#33283a', NEGRE2, 2.0, 0.28, 4 + s)); u = (tur - gen) / np.linalg.norm(tur - gen)
        g.posa(n + 'f', torn([(0, 0.0), (1.75, 0.0), (2.35, 2.6), (2.05, 2.7), (0, 1.6)], tur - u * 1.7, base(u), ang=lambda an, r, y: 1 - 0.0 * y), ROIG, w=0.9, res=0.11, pell=lambda V, N, t=tur: np.where((np.abs(((V - t) @ np.linalg.norm(np.eye(3), axis=0)) * 0) < 1)[:, None], hexa('#e2622a'), hexa(ROIG)))
        m = marca(g); bota(g, n + 'b', (0, 0, 0), 0, '#3a2a26', 1.18, 2.6, w=1.15); mou(g, m, B @ rot((1, 0, 0), inclin if not davant else -inclin * 0.4), t=tur - B @ rot((1, 0, 0), inclin if not davant else -inclin * 0.4) @ A(0, 2.9, -0.35)); return gen
    cama('l1', -d, False); cama('l2', d, True)
    # la jaqueta: de llauna no, de feltre gruixut; cap avall s'obre i acaba en flames negres
    P = [(0, 0.4), (5.7, -0.8), (6.0, -0.2), (4.9, 3.2), (4.0, 6.6), (4.4, 10.4), (3.9, 12.6), (0, 13.6)]; TJ = B @ rot((1, 0, 0), 13); o = q(0, 9.0, -0.6)
    jaq = torn(P, o, TJ, ang=lambda a, r, y: 1 + 0.08 * np.cos(7 * a + 0.6 + 0.5 * d) * np.clip((7 - y) / 7, 0, 1)); g.posa('jaq', rugos(jaq, 0.1, 1.2, 3), ROIG, w=1.25, res=0.14, rev='#1a0c0e', pell=lambda V, N: flames(ROIG, NEGRE2, 0.6, 3.6, 11, 0.2, (0, 0, 0), lambda V_, N_: drap(V, N))((V - o) @ TJ, N))
    j = lambda x, y, z=0.0: o + TJ @ A(x, y, z)
    C = [(lambda pn: pn[0] + pn[1] * 0.22)(toca(jaq, j(0, 6.6, 0), TJ @ A(-np.sin(t), 0, -np.cos(t)), 20.0)) for t in np.linspace(0, 2 * np.pi, 30)]; corda(g, 'cin', np.array(C), 0.5, '#d8b25a', w=0.8); g.posa('siv', caixa(C[0] + TJ @ A(0, 0, 0.4), (1.1, 1.1, 0.5), 0.2, TJ), OR, w=0.9, res=0.09, brill=0.7)
    for i, t in enumerate((0.55, -0.5, 1.2)): p = C[0] if i > 2 else (lambda pn: pn[0] + pn[1] * 0.5)(toca(jaq, j(0, 6.0, 0), TJ @ A(-np.sin(t), 0, -np.cos(t)), 20.0)); g.posa('pic%d' % i, esfera(p + A(0, -0.9, 0), 0.85), OR3, w=0.75, res=0.08, brill=0.9)
    # la cua, que s'escapa per sota i li va al darrere
    C = corba([j(0, 1.6, -3.6), q(-1.4, 9.4 + d, -8.6), q(0.6, 12.6 + d, -13.0), q(2.6, 9.6 - d, -15.4), q(1.0, 12.2, -18.6)], pas=9); g.posa('cua', tubm(C, np.linspace(0.95, 0.42, len(C)), 9), ROIG2, w=0.95, pell=taques('#96281c', '#571210', 1.6, 0.3, 4)); u = C[-1] - C[-4]; u /= np.linalg.norm(u); g.posa('pcu', placa([(-0.5, -0.4), (-2.2, 0.0), (0, 4.0), (2.2, 0.0), (0.5, -0.4)], 0.5, C[-1], base(u, g.R.T @ A(0, 0, 1)), r=0.12), ROIG, w=1.0, res=0.09)
    # l'esclavina, negra i dentada
    e0 = j(0, 10.4, 0); n = 40; a = np.linspace(0, 2 * np.pi, n + 1); G = np.stack([np.stack([e0 + TJ @ A(np.sin(t) * r * 1.12, y + (0.25 * np.cos(9 * t) if k > 1 else 0), np.cos(t) * r) for k, (r, y) in enumerate(((2.4, 3.4), (4.2, 2.6), (5.5, 0.2), (6.2, -3.6)))]) for t in a[::-1]]); g.posa('esc', graella(esparraca(fina(G, 4, True), 0.52, 9, 4, True), True), NEGRE, w=1.15, rev='#0c080c', plec=0.3, pell=taques('#382c3e', NEGRE2, 2.0, 0.28, 6))
    # el cap
    K = B @ rot((1, 0, 0), 6) @ rot((0, 0, 1), -4); k = 0.66; c = j(0.2, 17.6, 1.6); h = lambda x, y, z=0.0: c + K @ (A(x, y, z) * k)
    for s in (-1, 1): H = corba([h(5.0 * s, 5.0, 0), h(8.8 * s, 7.2, 0.6), h(10.8 * s, 11.4, 1.0), h(8.8 * s, 14.8, 1.4)], pas=9); R_ = np.interp(np.linspace(0, 1, len(H)), [0, 0.4, 1], [2.6, 1.9, 0.12]) * k; g.posa('ba%d' % s, tubm(H, R_, 12), OS, w=1.1, brill=0.3, pell=taques(OS, OS2, 1.4, 0.3, 4)); anells(g, H, R_, 4, 0.24, ini=5, fi=8)
    cx = U(ovoide(h(0, 0.4, 0), A(8.4, 8.8, 7.8) * k, K), con(h(0, 6.0, -2), h(0.0, 11.0, -5.4), 4.4 * k, 0.9 * k), ovoide(h(0, -6.4, -0.4), A(7.6, 4.4, 6.4) * k, K), k=1.6); cx = treu(cx, ovoide(h(0, -0.4, 6.8), A(5.9, 6.6, 5.6) * k, K), k=0.4)
    g.posa('cap', rugos(cx, 0.08, 1.1, 6), ROIG, w=1.25, res=0.13, rev='#2a0c0a', pell=taques('#d2432a', ROIG2, 2.2, 0.26, 5, 0.16)); g.posa('neg', ovoide(h(0, -0.4, 2.2), A(5.6, 6.2, 2.2) * k, K), '#120709', w=0, pla=1, res=0.12)
    moc = comu(U(ovoide(h(0, -3.6, 3.0), A(5.6, 4.4, 4.0) * k, K), con(h(0, -4.6, 5.0), h(0, -10.4, 4.6), 3.2 * k, 0.5 * k), k=0.8), pla(h(0, -1.4, 0), K @ A(0, 1, -0.1)), 0.15); g.posa('moc', rugos(moc, 0.05, 1.0, 5), NEGRE, w=1.0, res=0.11, pell=taques('#3a2c3e', '#17101a', 1.6, 0.28, 5))
    for i, x in enumerate((-3.0, -1.0, 1.0, 3.0)): p = toca(moc, h(x, -3.5, 0), K @ A(0, 0, -1))[0]; g.posa('de%d' % i, placa(np.array([(-0.95, 0.7), (0.95, 0.7), (0, -1.6)]) * k, 0.25, p + K @ A(0, 0, 0.08), K, r=0.03), '#f4ead6', w=0.45, res=0.07)
    for s in (-1, 1): e = h(2.6 * s, 0.9, 4.4); g.posa('ull%d' % s, placa(np.array([(-2.1, 1.0), (0.3, 0.6), (2.1, -1.0), (-0.7, -1.1)]) * (s * k, k), 0.3, e, K, r=0.06), '#ffd64a', w=0, emet=1, res=0.06); g.glow(e, 2.6, '#ff8a2a', 0.6)
    # la forca, ben alta, amb una carretilla lligada a cada punta
    T = g.R.T; pu, u = q(5.4, 30.6 + d * 0.9, 13.0), T @ A(0.30 + 0.05 * d, 0.95, 0.06); u /= np.linalg.norm(u); F = base(u, T @ A(0, 0, 1)); w = lambda x, y, z=0.0: pu + F @ A(x, y, z)
    g.posa('pal', con(w(0, -18.5), w(0, 8.0), 0.68, 0.62), PAL, w=1.05, res=0.11, pell=taques(PAL, PAL2, 1.3, 0.26, 5, 0.12, (0.7, 2.2, 0.7)))
    g.posa('cr', con(w(-4.2, 8.6), w(4.2, 8.6), 0.72, 0.72), AC2, w=1.05, res=0.11, brill=0.4); g.posa('vi', aro(w(0, 7.4), 0.5, 1.15, 0.8, F, 0.15), OR2, w=0.8, res=0.1, brill=0.5)
    for x in (-4.2, 0.0, 4.2): g.posa('pu%d' % x, U(con(w(x, 8.6), w(x * 1.04, 13.2), 0.66, 0.6), con(w(x * 1.04, 12.8), w(x * 1.04, 16.2), 1.15, 0.08), k=0.2), AC, w=1.05, res=0.1, brill=0.6, pell=metall(AC, AC2, 4))
    for x in (-4.4, 0.0, 4.4): e = w(x, 16.6); g.posa('xi%d' % x, placa(estel(7, 2.7, 0.9, 20 * x), 0.3, e, g.R.T, r=0.05), '#fff6d0', w=0, emet=1, res=0.08, ombra=0); g.glow(e, 5.4, '#ffb43a', 0.6); g.glow(e, 2.4, '#fffbe6', 0.7)
    g.fanal(w(0, 16), '#ff9a3a', 1.5, 16)
    # els braços: tots dos amunt, agafats al pal
    for s, y in ((1, 0.4), (-1, -13.4)):
        sh = j(4.0 * s, 11.6, 0.6); m = w(0, y); col = (sh + m) / 2 + (B @ A(3.6, -2.6, 1.0) if s > 0 else B @ A(-2.4, -3.4, 2.4)); av = m - col; wr = puny(g, 'm%d' % s, m, u, av, '#d9a24a', 0.66, 1.02, w=0.9, ma=s)
        g.posa('br%d' % s, U(con(sh, col, 2.25, 1.75), con(col, wr - (wr - col) * 0.10, 1.75, 1.95), k=0.7), ROIG, w=1.15, res=0.13, pell=drap, rev='#2a0c0a'); t = (wr - col) / np.linalg.norm(wr - col); g.posa('pn%d' % s, torn([(0, -0.7), (1.9, -0.7), (2.25, 0.5), (1.95, 0.8), (0, 0.4)], wr - t * 0.5, base(t)), NEGRE, w=0.9, res=0.1)
    return g


NE, NE2, NE3, BEC = '#35325c', '#17162a', '#5f5a92', '#a59cae'
PLOMA = ((0, 0.4), (0.15, 0.82), (0.55, 1.0), (0.82, 0.8), (1, 0.1))

def corb(v=0):
    """v 0: ales amunt; 1: ales avall; 2: es tira en picat, amb les ales enrere. Vola cap a la dreta."""
    g = Figura(gir=-12, cap=10, U=50, alt=46, y0=30); B = rot((0, 1, 0), 58) @ rot((1, 0, 0), (-6, 4, 40)[v]); o = A(0, 7.0, 0); q = lambda *p: o + B @ A(*p)
    cos = U(ovoide(q(0, 0, 0), (3.5, 3.4, 6.2), B), ovoide(q(0, 0.6, 5.0), (2.9, 2.9, 3.4), B), k=1.6); g.posa('cos', rugos(cos, 0.12, 0.9, 4), NE, w=1.2, res=0.13, brill=0.35, pell=taques('#403c6a', NE2, 1.5, 0.28, 4, 0.18, (1, 0.6, 1)))
    cap_ = ovoide(q(0, 2.0, 8.4), (2.9, 2.8, 3.2), B); g.posa('cap', rugos(cap_, 0.09, 0.8, 6), NE, w=1.15, res=0.11, brill=0.4, pell=taques('#4a4676', NE2, 1.3, 0.28, 6)); g.posa('b1', con(q(0, 2.2, 10.6), q(0, 0.2, 16.0), 1.35, 0.12), BEC, w=1.0, res=0.08, brill=0.7); g.posa('b2', con(q(0, 1.0, 10.4), q(0, -1.7, 14.6), 1.0, 0.12), '#7e7588', w=0.9, res=0.08, brill=0.5); g.posa('go', ovoide(q(0, 1.0, 11.6), (0.6, 0.6, 1.4), B), '#d02c38', w=0, emet=0.7, res=0.07)
    for s in (-1, 1): e = q(2.2 * s, 2.9, 9.7); g.posa('ull%d' % s, ovoide(e, (0.65, 0.85, 1.05), B), '#ff4646', w=0.45, emet=1, res=0.06); g.glow(e, 2.4, '#ff3a3a', 0.65)
    for i, x in enumerate((-1.4, -0.5, 0.5, 1.4)): fulla(g, 'cua%d' % i, [q(x * 0.6, 0.2, -4.6), q(x * 1.6, 0.6, -9.0), q(x * 2.8, 0.4, -13.0 + abs(x))], 1.5, NE if i % 2 else NE3, B @ A(1, 0, 0), rev=NE2, plec=0.14, nervi=0.18, forma=PLOMA, w=0.95)
    for s in (-1, 1):
        esp = q(2.6 * s, 1.6, 2.6)
        if v == 0: colze, can, dd = q(7.6 * s, 8.4, 1.8), q(11.6 * s, 15.0, -0.4), lambda f: A((0.75 - 0.5 * f) * s, 0.62 * f + 0.05, -0.75 + 0.45 * f)
        elif v == 1: colze, can, dd = q(8.4 * s, 1.4, 2.6), q(13.6 * s, -4.0, 0.8), lambda f: A((0.35 + 0.45 * f) * s, -0.45 - 0.35 * f, -0.80 + 0.35 * f)
        else: colze, can, dd = q(6.6 * s, 3.4, -1.2), q(9.0 * s, 4.6, -6.4), lambda f: A((0.15 + 0.30 * f) * s, 0.10, -1.0)
        g.posa('bras%d' % s, tubm(corba([esp, colze, can], pas=8), np.linspace(1.9, 0.9, 17), 10), NE, w=1.05, grup='ala%d' % s, pell=taques('#4a4676', NE2, 1.3, 0.3, 5))
        N_ = 8
        for i in range(N_):
            f = i / (N_ - 1); a = esp + (colze - esp) * (f * 2.0) if f < 0.5 else colze + (can - colze) * ((f - 0.5) * 2); d = dd(f); d = B @ (d / np.linalg.norm(d)); L = (7.0 + 6.6 * f) * (1.0 if v < 2 else 0.95)
            cs = can - esp; cs = cs / np.linalg.norm(cs); fulla(g, 'pl%d%d' % (s, i), [a, a + d * L * 0.5 + B @ A(0, 0.4, 0), a + d * L], 1.95, (NE, NE3)[i % 2], cs, rev=NE2, plec=0.12, nervi=0.18, forma=PLOMA, w=0.95, grup='ala%d' % s)
    return g


def toc():
    """La campana de mitjanit, en ple cop: el bronze cap a un costat i el batall cap a l'altre."""
    g = Figura(gir=-10, cap=4, U=60, alt=64, y0=60); T = g.R.T; B = T @ rot((0, 0, 1), -20); k = 1.9; o = T @ A(-6.0, 12.0, 0); h = lambda x, y, z=0.0: o + B @ (A(x, y, z) * k); P_ = lambda L: [(r * k, y * k) for r, y in L]
    ext = P_([(0, 0.0), (10.4, 0.0), (10.9, 0.8), (10.1, 1.8), (8.5, 4.2), (7.2, 8.0), (6.5, 12.0), (5.8, 15.0), (4.4, 16.9), (0, 17.6)]); cam = torn(ext, o, B); bell = treu(cam, torn(P_([(0, -2), (9.6, -2), (9.2, 0.6), (7.0, 4.6), (5.8, 9.0), (5.0, 13.4), (0, 15.6)]), o, B))
    pat = metall('#e0ae4c', BRO2, 6); g.posa('fons', torn(P_([(0, 0.5), (9.0, 0.5), (6.8, 4.8), (0, 6)]), o, B), '#1a0f0c', w=0, pla=1, res=0.3)
    D = T @ rot((0, 0, 1), 16); b0, b1 = h(0.3, 6, 0.6), h(0.3, 6, 0.6) + D @ A(0, -17.5, 3.0); g.posa('bt', con(b0, b1, 1.3, 1.7), AC2, w=1.5, res=0.2, brill=0.4); g.posa('bb', ovoide(b1 + D @ A(0, -1.2, 0), (4.4, 4.0, 4.4), D), AC, w=1.9, res=0.2, brill=0.7, pell=metall(AC3, AC2, 4))
    g.posa('cam', rugos(bell, 0.08, 2.4, 4), BRO, w=2.1, res=0.22, brill=0.6, rev='#3a2414', pell=pat)
    for y, r, m in ((2.0, 9.95, 0.42), (4.6, 8.4, 0.24), (13.6, 6.35, 0.36), (15.2, 5.85, 0.24)): g.posa('ce%d' % (y * 10), aro(h(0, y, 0), (r - 1.2) * k, (r + 0.32) * k, m * k, B, 0.2), OR3 if m > 0.3 else OR, w=1.2, res=0.18, brill=0.8)
    # l'esfera: una lluna amb dotze hores i totes dues agulles a dalt
    e = h(0, 9.3, 0) + T @ A(0, 0, 16.6); R = B; g.posa('esv', torn([(0, -1.6), (9.2, -1.6), (9.8, -0.6), (9.2, 0.8), (7.8, 0.8), (7.8, 0), (0, 0)], e, R @ rot((1, 0, 0), 90)), OR2, w=1.7, res=0.17, brill=0.8, pell=metall(OR3, OR2, 6)); g.posa('esf', torn([(0, -0.4), (8.0, -0.4), (8.0, 0.2), (0, 0.2)], e, R @ rot((1, 0, 0), 90)), '#f6eed8', w=0.7, res=0.15, emet=0.5, pell=taques('#fbf4e0', '#ddceaa', 2.8, 0.3, 4))
    for i in range(12): t = np.radians(30 * i); m = i % 3 == 0; p = e + R @ A(np.sin(t) * 6.4, np.cos(t) * 6.4, 0.35); g.posa('h%d' % i, caixa(p, (0.42 if m else 0.24, 1.0 if m else 0.55, 0.2), 0.08, R @ rot((0, 0, 1), -30 * i)), '#3a2414', w=0, res=0.09)
    g.posa('ag', placa([(-0.95, -1.8), (0.95, -1.8), (0.95, 3.0), (0, 6.4), (-0.95, 3.0)], 0.4, e + R @ A(0, 0, 0.9), R, r=0.08), '#b3202e', w=1.0, res=0.1); g.posa('ah', placa([(-0.45, 0), (0.45, 0), (0, 7.4)], 0.3, e + R @ A(0, 0, 1.4), R, r=0.05), '#3a1418', w=0.6, res=0.09); g.posa('bo', esfera(e + R @ A(0, 0, 1.4), 1.25), '#7a1420', w=0.7, res=0.09, brill=0.6)
    # el jou de fusta, amb els ferros
    J = B; g.posa('jou', rugos(placa(llisa([(-6.4, -1.3), (6.4, -1.3), (7.0, 0.2), (4.6, 1.5), (0, 2.6), (-4.6, 1.5), (-7.0, 0.2)], [0, 1, 2, 6]), 1.7 * k, h(0, 18.6, 0), J @ np.diag([1, 1, 1]), r=0.2), 0.0, 1, 1).escala((1, 1, 1)) if False else rugos(caixa(h(0, 18.9, 0), A(6.2, 1.5, 1.7) * k, 0.6, B), 0.08, 1.6, 6), FU, w=1.9, res=0.2, pell=fusta(4, eix=(5, 1, 1))); g.posa('coll', con(h(0, 16.6, 0), h(0, 18.2, 0), 3.2, 2.8), OR2, w=1.3, res=0.2, brill=0.5)
    for x in (-3.4, 3.4): g.posa('fe%d' % x, caixa(h(x, 18.9, 0), A(0.55, 1.75, 2.0) * k, 0.25, B), AC2, w=1.2, res=0.17, brill=0.5); reblo(g, 'rb%d' % x, h(x, 18.9, 2.05), B @ A(0, 0, 1), AC3, 0.75, 0.8)
    for s in (-1, 1): g.posa('ei%d' % s, con(h(6.0 * s, 18.9, 0), h(7.6 * s, 18.9, 0), 1.2, 1.0), AC, w=1.2, res=0.16, brill=0.6)
    g.fanal(e + T @ A(0, 0, 14), '#ffe0a0', 0.8, 26); g.glow(e, 20, '#ffd27a', 0.34); return g


def estrella():
    """L'estel que cau, amb la cua. Va cap avall i cap a l'esquerra: el joc el gira cap on convé."""
    g = Figura(gir=0, cap=0, U=30, alt=54, y0=44, px=40); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); r = 7.0; L = 34.0
    P = [(-r * 0.72, 0), (-r * 0.62, L * 0.30), (-r * 0.80, L * 0.62), (-r * 0.36, L * 0.46), (-r * 0.16, L * 0.98), (r * 0.12, L * 0.52), (r * 0.40, L * 0.78), (r * 0.46, L * 0.40), (r * 0.82, L * 0.54), (r * 0.72, 0)]
    grad = lambda V: (lambda u: hexa('#f4fffb') + (hexa('#1f9d9a') - hexa('#f4fffb')) * st(0.0, 0.85, u)[:, None])((V @ T)[:, 1] / L); g.posa('cu', placa(P, 0.8, q(0, 0, -2.0), T, r=0.15), '#4fe6cf', w=1.4, res=0.15, emet=0.9, ombra=0, pell=lambda V, N: grad(V))
    g.posa('cv', placa([(-r * 0.34, 0), (-r * 0.22, L * 0.34), (0, L * 0.62), (r * 0.20, L * 0.30), (r * 0.34, 0)], 0.5, q(0, 0, -0.6), T, r=0.1), '#ffffff', w=0, res=0.12, emet=1, ombra=0)
    g.posa('es', placa(estel(5, r * 1.15, r * 0.54, -90), 2.0, q(0, 0, 0.6), T, r=0.2, bisell=1.9), '#ffe9a0', w=1.7, res=0.13, emet=0.45, brill=0.9, pell=taques('#fff2bc', '#f0b84a', 2.6, 0.3, 4)); g.posa('ce', ovoide(q(0, 0, 3.0), A(2.2, 2.2, 0.7), T), '#ffffff', w=0, emet=1, res=0.1)
    g.glow(q(0, 0, 4), 13, '#c8fff0', 0.6); return g


def esbarzer(v=0):
    """Una mata que surt de cop: tres sarments que es dobleguen, amb punxes de debò, unes fulles i unes quantes mores."""
    g = Figura(gir=-10, cap=16, U=44, alt=40, y0=32); R = np.random.default_rng(7 + v); T = g.R.T
    S = (([(-8, 0, 0), (-10.5, 9, 1), (-4, 17, 1), (5, 16, 1), (9.5, 7, 1.5)], [(7, 0, -2), (10.5, 9.5, -2), (5.5, 20, -2), (-1.5, 22, -1)], [(-1, 0, 3), (-3.5, 6, 4), (2, 11, 4), (8, 9, 4), (12, 3, 4)]), ([(-3, 0, 0), (-6, 10, 0), (-1, 20, 0), (6, 23, 0.5), (11, 18, 0.5)], [(5, 0, 2), (9, 7, 3), (6, 14, 3), (-2, 14, 3), (-8, 8, 3)], [(-9, 0, -1), (-12.5, 6, -1), (-11, 13, -1), (-6, 16, -1)]), ([(9, 0, 0), (12, 8, 0), (7, 16, 0), (-2, 16, 0.5), (-9, 9, 0.5), (-12, 2, 0.5)], [(-5, 0, 3), (-7, 8, 3), (-1, 13, 3), (6, 10, 3.5), (7, 3, 3.5)], [(1, 0, -3), (-1, 11, -3), (3, 21, -3), (9, 23, -3)]))[v]
    for k, P in enumerate(S):
        for j, (dx, dz, r_) in enumerate(((-2.2, 1.6, 1.9), (1.8, 2.2, 2.2), (0.2, -1.6, 2.0))): g.posa('tb%d%d' % (k, j), comu(cares(ovoide(A(*P[0]) + A(dx, 0.3, dz), (r_ * 1.15, r_ * 0.95, r_), rot((0, 1, 0), 40 * j)), 1.0, 0.3, j + k), pla((0, -0.1, 0), (0, -1, 0))), '#5f4e42', w=1.0, res=0.12, pell=taques('#6c5a4c', '#3c2f28', 1.6, 0.3, j))
        C = corba(P, pas=14); n = len(C); r = np.interp(np.linspace(0, 1, n), [0, 0.5, 1], [2.0, 1.45, 0.35]); col = (('#7a9a4c', '#3f5828'), ('#8c5a44', '#4a2a22'), ('#688a42', '#38502a'))[k]; g.posa('s%d' % k, tubm(C, r, 12), col[0], w=1.35, pell=taques(*col, 2.0, 0.3, 4 + k + v), brill=0.2)
        for j, i in enumerate(range(5, n - 4, 5)):
            u = C[i + 1] - C[i - 1]; u /= np.linalg.norm(u); s = (-1) ** j; d = np.cross(u, T @ A(0, 0, 1)) * s + u * 0.35 + T @ A(0, 0, 0.25); d /= np.linalg.norm(d); g.posa('p%d_%d' % (k, j), con(C[i] + d * r[i] * 0.4, C[i] + d * (r[i] + 3.0), 0.95, 0.07), '#f2e6c8', w=0.95, res=0.09, brill=0.4)
        for j, i in enumerate((int(n * 0.38), int(n * 0.72))):
            u = C[i + 1] - C[i - 1]; u /= np.linalg.norm(u); s = 1 if (j + k) % 2 else -1; d = np.cross(u, T @ A(0, 0, 1)) * s + u * 0.5; d /= np.linalg.norm(d); g.posa('f%d_%d' % (k, j), placa(np.array([(0, -0.6), (1.5, 0.6), (1.3, 1.9), (2.1, 2.5), (0.9, 3.2), (0, 5.2), (-0.9, 3.2), (-2.1, 2.5), (-1.3, 1.9), (-1.5, 0.6)]) * 1.05, 0.3, C[i] + d * r[i] + T @ A(0, 0, 1.2), base(d, T @ A(0.2 * s, 0.35, 1)), r=0.08), '#9cc94e', w=1.0, res=0.09, pell=taques('#a4d056', '#5a8a30', 1.6, 0.3, 5 + j + k))
    for i, (x, y, z) in enumerate(((-6.5, 5.0, 5), (3.6, 4.2, 6), (9.6, 5.4, 5))[: 2 + (v != 1)]): c = A(x + 1.5 * v - 1.5, y, z); g.posa('mc%d' % i, esfera(c, 1.7), '#3a1648', w=0, res=0.12); [g.posa('m%d_%d' % (i, j), esfera(c + 1.55 * d, 0.95), ('#6b2f8a', '#8a3fae', '#5a2872')[j % 3], w=0.65, res=0.08, brill=0.9) for j, d in enumerate(T @ A(np.sin(b) * np.cos(a), np.cos(b), np.sin(b) * np.sin(a)) for b, m in ((0.3, 1), (1.0, 5), (1.7, 6), (2.5, 3)) for a in np.arange(m) * 2 * np.pi / m + b * 3) if (d @ T)[2] > -0.4]
    for i in range(7): a = R.uniform(0, 6.28); g.posa('t%d' % i, comu(cares(ovoide((np.cos(a) * R.uniform(6, 12), 0.2, np.sin(a) * 4 + 1), (R.uniform(1.4, 2.4), R.uniform(0.9, 1.6), 1.6)), 0.9, 0.3, i), pla((0, -0.1, 0), (0, -1, 0))), '#5a4a3e', w=0.95, res=0.12)
    return g


def ma_or():
    """La mà d'or que surt de terra, oberta, a punt de picar de mans amb l'altra. El polze, cap a dins (a la dreta)."""
    g = Figura(gir=-8, cap=8, U=44, alt=62, y0=55); T = g.R.T; P = taques('#f8cf62', '#c08a2c', 2.8, 0.3, 5, 0.14); I = T @ rot((0, 0, 1), -10); o = A(-2.0, 17.0, 0)
    G = lambda *p: o + I @ A(*p)
    g.posa('av', torn([(0, -19), (4.4, -19), (4.6, -12), (3.7, -4), (3.4, 1.0), (0, 1.4)], o, I), '#f2c14e', w=1.7, res=0.18, brill=0.9, pell=P); g.posa('pu', torn([(0, -13.6), (6.2, -13.6), (6.9, -12.2), (6.4, -8.0), (5.7, -5.8), (0, -5.8)], o, I, ang=lambda a, r, y: 1 + 0.02 * np.cos(10 * a)), '#7a2436', w=1.7, res=0.17, pell=taques('#8c2c40', '#4c1422', 2.4, 0.3, 6))
    for y, r in ((-13.4, 7.1), (-5.9, 6.2)): g.posa('ar%d' % (y * 10), aro(G(0, y, 0), 4.0, r, 0.8, I, 0.25), '#ffe08a', w=1.3, res=0.14, brill=0.85)
    for i in range(5): a = np.radians(-60 + 30 * i); p = G(np.sin(a) * 6.75, -9.9, np.cos(a) * 6.75); g.posa('gm%d' % i, ovoide(p, (1.0, 1.4, 0.8), I @ rot((0, 1, 0), np.degrees(a))), ('#4fe6cf', '#ff5a4a')[i % 2], w=0.9, res=0.09, brill=1.0, emet=0.3)
    ma(g, 'ma', G(0, 1.0, 0), I @ A(0.05, 1, 0.02), I @ A(-0.15, 0.05, -1), '#f2c14e', k=3.5, corb=0.10, sep=11, polze=1, w=1.7, g=1.02, res=0.17, brill=0.9, pell=P)
    g.posa('an', aro(G(-1.2, 15.4, 0), 1.5, 2.5, 0.7, I, 0.2), '#fff0b0', w=1.0, res=0.11, brill=1.0) if False else None
    R = np.random.default_rng(5)
    for i in range(11): a = 2 * np.pi * i / 11 + R.uniform(-0.2, 0.2); d = R.uniform(6.4, 9.6); g.posa('t%d' % i, comu(cares(ovoide((np.cos(a) * d - 4.8, 0.3, np.sin(a) * d * 0.7), (R.uniform(1.8, 3.0), R.uniform(1.3, 2.6), 2.0)), 1.2, 0.35, i), pla((0, -0.1, 0), (0, -1, 0))), ('#6a5a52', '#d8a63e')[i % 3 == 0], w=1.2, res=0.14, brill=0.5 if i % 3 == 0 else 0)
    for i, (x, y, k) in enumerate(((-13.0, 34.0, 1.1), (13.5, 30.0, 1.4), (10.8, 14.0, 0.9))): g.posa('ll%d' % i, placa(estel(4, 3.0 * k, 0.65 * k, 90), 0.3, T @ A(x, y, 8), T, r=0.05), '#fffbe0', w=0.7, res=0.09, emet=1)
    g.glow(G(0, 9, 5), 20, '#ffd45a', 0.42); return g


def gel(v=0):
    """Un grapat de cristalls que rebenten el terra."""
    g = Figura(gir=-10, cap=12, U=42, alt=46, y0=39); L = ((0, 0, 0, 3, 28, 4.4), (-7, 0, 1, -20, 20, 3.4), (7.4, 0, 0.5, 24, 21, 3.5), (-3.6, 0, 4, -10, 13, 2.7), (4.2, 0, 4.4, 13, 14, 2.8), (-11.4, 0, 2.4, -38, 11, 2.3), (11.6, 0, 2.2, 40, 11, 2.3)) if v == 0 else ((-3.4, 0, 0, -9, 23, 3.9), (5.0, 0, 0.6, 15, 26, 4.0), (-9.4, 0, 1.6, -30, 14, 2.8), (0.6, 0, 4.2, 2, 13, 2.8), (11.0, 0, 2.0, 38, 13, 2.6), (-5.2, 0, 5, -16, 8, 2.0))
    for i, (x, y, z, a, l, r) in enumerate(L):
        d = rot((0, 0, 1), -a) @ rot((1, 0, 0), 5) @ A(0, 1, 0); g.posa('k%d' % i, gemma(A(x, y - 1.5, z), d, l + 1.5, r, n=6, s=3 + i + 10 * v, punta=0.30, incl=0.35), '#a4dcff', w=1.45, brill=1.0, emet=0.26, pell=lambda V, N, y0=y, l=l: (lambda u: hexa('#5aa6e4') + (hexa('#eafaff') - hexa('#5aa6e4')) * st(0.05, 0.95, u)[:, None])(np.clip((V[:, 1] - y0) / l, 0, 1) * 0.75 + 0.25 * (N[:, 0] < 0)))
    R = np.random.default_rng(3 + v)
    for i in range(8): a = 2 * np.pi * i / 8 + R.uniform(-0.2, 0.2); g.posa('n%d' % i, comu(ovoide((np.cos(a) * R.uniform(9, 14), 0.2, np.sin(a) * 4.6 + 2), (R.uniform(2.2, 3.6), R.uniform(0.8, 1.5), 2.0)), pla((0, -0.1, 0), (0, -1, 0))), '#e6f6ff', w=1.0, res=0.12, pell=taques('#f2fbff', '#b4dcf4', 1.6, 0.3, i))
    g.glow(A(0, 12, 8), 16, '#8fdcff', 0.30); return g


def petjada():
    """La petjada del gegant, vista des de dalt: les lloses enfonsades al mig i aixecades al voltant."""
    g = Figura(gir=0, cap=48, U=76, alt=56, y0=30); R = np.random.default_rng(8)
    peu = llisa([(-7, -14), (7, -14), (8.6, -4), (6.6, 2), (10.4, 10), (8, 20), (0, 23), (-9, 20), (-10.8, 10), (-6.4, 2), (-8.4, -4)], [0, 1]); Q = rot((1, 0, 0), 90)
    g.posa('peu', placa([(x, -y) for x, y in peu][::-1], 0.3, (0, 0.05, 0), rot((1, 0, 0), -90), r=0.1), '#1c1620', w=1.6, res=0.22, ombra=0, pell=taques('#251d2a', '#100b14', 3.0, 0.3, 4))
    for i in range(18):
        a = 2 * np.pi * i / 18 + R.uniform(-0.1, 0.1); u = A(np.cos(a), 0, np.sin(a)); ro = 1 / np.sqrt((np.cos(a) / 13.0) ** 2 + (np.sin(a) / 22.5) ** 2) + 2.0; c = u * ro; s = R.uniform(0.85, 1.25); T = rot((0, 1, 0), -np.degrees(a)) @ rot((0, 0, 1), R.uniform(20, 38)); g.posa('ll%d' % i, cares(rugos(caixa(c + A(0, 1.0, 0), A(R.uniform(2.6, 4.2), 0.95, R.uniform(2.6, 3.8)) * s, 0.35, T), 0.1, 1.2, i), 1.8, 0.2, i), '#8b7f92', w=1.35, res=0.17, pell=taques(('#988c9e', '#857a8e', '#a0949f')[i % 3], '#5a5064', 2.4, 0.3, i))
    for i in range(14): a = R.uniform(0, 6.28); d = R.uniform(1.15, 1.45); g.posa('p%d' % i, cares(ovoide((np.cos(a) * 17 * d, 0.7, np.sin(a) * 26 * d * 0.8), A(1.3, 1.0, 1.2) * R.uniform(0.7, 1.4)), 0.9, 0.3, i), '#8b7f92', w=1.0, res=0.12)
    for i in range(9): a = 2 * np.pi * i / 9 + 0.35; P = [A(np.cos(a + R.uniform(-0.08, 0.08)) * (15 + 5.2 * k), 0.06, np.sin(a + R.uniform(-0.08, 0.08)) * (24 + 4.0 * k)) for k in range(4)]; g.raya(P, 1.1, marge=1.0)
    return g


def medalla():
    """El que deixa anar el primer fort de cada mapa: un sol de bronze amb un vidre negre al mig i, a dins, una flama que no és de ningú."""
    g = Figura(gir=-14, cap=10, U=38, alt=42, y0=34); T = g.R.T; o = T @ A(0, 15.0, 0); R = T; q = lambda x, y, z=0.0: o + R @ A(x, y, z)
    for i in range(12):
        a = 30 * i; L = 13.6 if i % 2 == 0 else 11.0; B = R @ rot((0, 0, 1), a); g.posa('ra%d' % i, placa([(-1.9, 5.5), (-1.5, 8.6), (0, L), (1.5, 8.6), (1.9, 5.5)], 0.9, q(0, 0, -0.6), B, r=0.12, bisell=0.7), OR if i % 2 == 0 else '#c23a2c', w=1.3, res=0.11, brill=0.8, pell=metall('#eeba54', OR2, 3 + i) if i % 2 == 0 else taques('#d2463a', '#7e1f1c', 1.8, 0.3, i))
    g.posa('co', aro(q(0, 0, 0.4), 5.6, 8.2, 1.7, R @ rot((1, 0, 0), 90), 0.5), OR, w=1.5, res=0.13, brill=0.8, pell=metall('#f0c060', OR2, 4)); g.posa('ci', aro(q(0, 0, 1.9), 5.4, 6.3, 0.6, R @ rot((1, 0, 0), 90), 0.2), OR3, w=0.8, res=0.1, brill=0.9)
    for i in range(8): a = np.radians(45 * i + 22.5); reblo(g, 'rb%d' % i, q(np.cos(a) * 7.3, np.sin(a) * 7.3, 2.2), R @ A(0, 0, 1), '#fff0b8', 0.75, 0.6)
    g.posa('vi', ovoide(q(0, 0, 0.2), (5.9, 5.9, 2.0), R), '#1a1226', w=0.6, res=0.12, brill=1.0, pell=lambda V, N: hexa('#3a2a5a') + (hexa('#120a1c') - hexa('#3a2a5a')) * st(1.0, 5.6, np.hypot(*((V - o) @ R)[:, :2].T))[:, None])
    flama3(g, 'fl', q(0.2, -3.7, 2.4), 8.0, ('#b06cff', '#ff8ad8', '#fff3ff'), k=1.15, inc=0.1)
    g.posa('an', anella(q(0, 15.6, 0), 1.9, 0.62, R @ A(0.2, 0, 1)), OR, w=1.2, brill=0.7); P = corba([q(0, 17.2, 0), q(3.6, 19.0, 0), q(8.8, 16.4, 0.4), q(11.2, 11.6, 0.8)], pas=7); cadena(g, 'cd', P, OR, 1.55, w=0.8, gruix=0.22)
    g.fanal(q(0, 0, 7), '#c88aff', 1.0, 9); g.glow(q(0, 0, 4), 13, '#c07cff', 0.5); g.glow(q(0, 0, 4), 20, '#ffd27a', 0.26); return g


def anell():
    """L'anell del botó: dues voltes de ferro amb un canal al mig (el joc hi pinta la càrrega) i quatre urpes que l'aguanten."""
    g = Figura(gir=0, cap=0, D=4000, U=64, y0=32, px=30); F1, F2, F3 = '#6d6b78', '#3f3d49', '#a3a0b0'; Q = rot((1, 0, 0), 90); r1, r2 = 27.0, 20.0
    g.posa('fo', aro((0, 0, -1.0), r2, r1, 0.7, Q, 0.2), '#17141d', w=0, res=0.22, pell=taques('#1e1a26', '#0e0b12', 3.0, 0.3, 4))
    g.posa('ex', aro((0, 0, 0.3), r1 - 1.6, r1 + 1.5, 1.7, Q, 0.6), F1, w=1.7, res=0.2, brill=0.35, pell=taques(F1, F2, 2.6, 0.28, 5)); g.posa('in', aro((0, 0, 0.3), r2 - 1.5, r2 + 1.1, 1.5, Q, 0.5), F1, w=1.5, res=0.2, brill=0.35, pell=taques('#787585', F2, 2.6, 0.28, 7))
    g.posa('fi', aro((0, 0, 1.7), r1 - 0.5, r1 + 0.5, 0.6, Q, 0.2), OR, w=0.7, res=0.16, brill=0.8, pell=metall('#eab74e', OR2, 4))
    for i in range(4):
        B = rot((0, 0, 1), 45 + 90 * i); c = lambda x, y, z=0.0: B @ A(x, y, z)
        P = [(-3.4, r2 - 2.6), (-3.9, r1 - 2.0), (-3.0, r1 + 1.8), (0, r1 + 5.0), (3.0, r1 + 1.8), (3.9, r1 - 2.0), (3.4, r2 - 2.6), (0, r2 - 4.6)]
        g.posa('ur%d' % i, placa(P[::-1], 1.3, (0, 0, 2.2), B, r=0.3, bisell=0.7), F3, w=1.5, res=0.17, brill=0.45, pell=taques('#8d8a9a', '#4d4a58', 2.2, 0.28, 3 + i)); g.posa('gm%d' % i, ovoide(c(0, r1 - 3.2, 3.8), (1.9, 2.5, 1.4), B), '#c22f2c', w=1.1, res=0.12, brill=1.0, emet=0.25)
        for s in (-1, 1): g.posa('rb%d%d' % (i, s), ovoide(c(2.3 * s, r2 - 0.6, 3.5), (0.6, 0.6, 0.45)), OR3, w=0.6, res=0.09, brill=0.7)
    return g


FA = {'diable': (diable, 0), 'diable_b': (diable, 1), 'corb': (corb, 0), 'corb_b': (corb, 1), 'corb_c': (corb, 2), 'u_toc': (toc,), 'u_estel': (estrella,), 'u_esbarzer1': (esbarzer, 0), 'u_esbarzer2': (esbarzer, 1), 'u_esbarzer3': (esbarzer, 2),
      'u_ma': (ma_or,), 'u_gel1': (gel, 0), 'u_gel2': (gel, 1), 'u_petjada': (petjada,), 'u_medalla': (medalla,), 'u_anell': (anell,)}
def fes(v): f = FA[v]; return f[0](*f[1:])
NOMS = {'diable': 'diable', 'diable_b': 'diable_b', 'corb': 'corb', 'corb_b': 'corb_b', 'corb_c': 'corb_c', 'u_toc': 'u_toc', 'u_estel': 'u_estel', 'u_esbarzer1': 'u_esbarzer1', 'u_esbarzer2': 'u_esbarzer2', 'u_esbarzer3': 'u_esbarzer3',
        'u_ma': 'u_ma', 'u_gel1': 'u_gel1', 'u_gel2': 'u_gel2', 'u_petjada': 'u_petjada', 'u_medalla': 'u_medalla', 'u_anell': 'u_anell'}
if __name__ == '__main__':
    import sys
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
