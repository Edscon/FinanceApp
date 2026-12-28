# El Rei d'ossos: es va morir assegut al tron i ningú no es va atrevir a dir-l'hi. Ha baixat a veure per què no li porten el sopar.
import sys
from heroi import *
OS, OS2, FER, FER2, FER3, OR, OR2, CAP, CAP2, CAP3, PEL, PEL2, CUI, CUI2, LL, LLB, FULL, FULL2 = '#e4d8c0', '#8a7768', '#3b3646', '#15121d', '#696478', '#d9a045', '#6f4326', '#8c1830', '#2b0917', '#5b1024', '#d6cfc8', '#6d6472', '#4a332c', '#231719', '#ff3f7c', '#ffd3e2', '#8f95a6', '#3a3d4c'
FO = ('#b3124a', '#ff5a90', '#ffeaf1')
osp = taques(OS, OS2, 1.7, 0.18, 6); dor = taques(OR, OR2, 1.6, 0.16, 5, 0.3); fer = lambda s=5, m=2.4: taques(FER, FER2, m, 0.18, s, 0.25); pell = lambda s: taques(PEL, PEL2, 1.3, 0.24, s, 0.35, (0.8, 0.4, 0.8))

def calavera(g, c, T, k=1.0, cara=''):
    """Un crani ample i pesat, de rei: front baix, pòmuls grossos i una mandíbula quadrada que no li tanca bé."""
    q = lambda *v: c + T @ (A(*v) * k); R_ = lambda *r: np.array(r) * k; ob = {'a': 1.5, 'f': 0.8}.get(cara, 0.18)
    s = U(ovoide(q(0, 1.7, -0.8), R_(5.2, 4.5, 4.9), T), ovoide(q(0, -1.5, 1.6), R_(3.5, 3.1, 2.8), T), k=1.3 * k); s = U(s, *[con(q(3.1 * x, -1.6, 3.0), q(4.7 * x, -0.4, -0.2), 0.95 * k, 0.85 * k) for x in (-1, 1)], *[con(q(0.4 * x, 0.75, 4.75), q(4.2 * x, 2.2, 2.9), 1.0 * k, 0.9 * k) for x in (-1, 1)], caixa(q(0, -3.7, 2.8), R_(2.1, 1.0, 1.2), 0.5 * k, T), k=0.6 * k)
    cq = [con(q(1.15 * x, -0.95, 4.6), q(3.15 * x, 0.15, 3.9), 0.95 * k, 1.25 * k) for x in (-1, 1)]; nas = [con(q(0.3 * x, -1.5, 4.5), q(0.8 * x, -2.9, 4.5), 0.3 * k, 0.68 * k) for x in (-1, 1)]; s = treu(s, *cq, *nas, k=0.2 * k); g.posa('cr', rugos(s, 0.07 * k, 1.4 * k, 3), OS, w=1.15, res=0.12, pell=osp, rev='#12060c')
    for x in (-1, 1):
        g.posa('cq%d' % x, con(q(1.15 * x, -0.95, 3.1), q(3.1 * x, 0.15, 2.5), 1.15 * k, 1.45 * k), '#16060d', w=0, pla=1, res=0.12); p = q(2.15 * x, -0.45, 4.15); B = T @ rot((0, 0, 1), 27 * x); a = 1.0 if cara != 'f' else 0.5
        g.posa('ui%d' % x, ovoide(p, R_(1.1, 0.62 * a, 0.35), B), FO[1], w=0, emet=1, ombra=0, res=0.06); g.posa('up%d' % x, ovoide(p + T @ A(0, 0, 0.3), R_(0.62, 0.34 * a, 0.25), B), FO[2], w=0, emet=1, ombra=0, res=0.05); g.glow(p + T @ A(0, 0, 1), 3.4 * k, LL, 0.65)
    g.posa('na', caixa(q(0, -2.4, 3.7), R_(1.05, 0.95, 0.3), 0.1, T), '#16060d', w=0, pla=1, res=0.12)
    for i in range(6): x = (i - 2.5) * 0.76; g.posa('dd%d' % i, con(q(x, -4.3, 3.85 - 0.13 * x * x), q(x * 1.02, -5.6 - 0.2 * (i % 2), 4.05 - 0.13 * x * x), 0.44 * k, 0.24 * k), OR if i == 4 else OS, w=0.6, res=0.07, pell=dor if i == 4 else osp, brill=0.4 if i == 4 else 0)
    J = T @ rot((1, 0, 0), 9 * ob); j = lambda *v: q(0, -2.2, 0) + J @ (A(v[0], v[1] + 2.2 - ob * 0.55, v[2]) * k); m = U(*[con(j(3.7 * x, -1.9, 0.4), j(3.1 * x, -6.0, 1.2), 0.8 * k, 1.0 * k) for x in (-1, 1)], *[con(j(3.1 * x, -6.0, 1.2), j(1.3 * x, -7.7, 3.5), 1.0 * k, 1.05 * k) for x in (-1, 1)], con(j(-1.3, -7.7, 3.5), j(1.3, -7.7, 3.5), 1.05 * k, 1.05 * k), k=0.6 * k); g.posa('ba', m, OS, w=1.1, res=0.12, pell=osp)
    for i in range(5): x = (i - 2) * 0.8; g.posa('de%d' % i, con(j(x, -7.0, 3.95 - 0.14 * x * x), j(x, -5.75 + 0.2 * (i % 2), 4.05 - 0.14 * x * x), 0.42 * k, 0.22 * k), OS, w=0.55, res=0.07, pell=osp)
    g.posa('go', ovoide(q(0, -5.5 - ob * 0.4, 2.0), R_(2.2, 0.9 + ob * 0.5, 0.7), T), FO[0], w=0, emet=0.8, ombra=0, res=0.08); f = lambda x, y: toca(s, q(x, y, 0), T @ A(0, 0, -1))[0]; g.raya([f(*v) for v in ((3.0, 4.3), (2.4, 3.5), (3.0, 2.8), (2.5, 2.2))], 0.8, marge=1.3); g.raya([f(*v) for v in ((-3.9, -1.6), (-3.2, -2.3), (-3.3, -3.0))], 0.7, marge=1.2); return q, s

def corona(g, h, T, k):
    """Una corona massa gran i massa vella: set puntes tortes, una de trencada, i una pedra que encara crema."""
    Q = T @ rot((0, 0, 1), -7) @ rot((1, 0, 0), -6); c = h(0.1, 3.9, -0.8); g.posa('cer', torn([(4.6, -1.0), (5.6, -1.1), (5.95, 0.2), (5.8, 1.5), (4.8, 1.6)], c, Q).escala((k, k, 0.95 * k), c), OR, w=1.15, brill=0.45, res=0.13, pell=dor); g.posa('cer2', torn([(5.5, 1.05), (6.25, 1.1), (6.25, 1.75), (5.5, 1.8)], c, Q).escala((k, k, 0.95 * k), c), OR, w=0.9, brill=0.5, res=0.11, pell=dor)
    for i in range(7):
        a = 2 * np.pi * i / 7; d = Q @ A(np.sin(a), 0, np.cos(a) * 0.95); q = c + d * 5.35 * k + Q @ A(0, 1.0, 0) * k; L = (9.8, 7.2, 8.8, 7.8, 8.2, 4.2, 7.6)[i] * k; Bc = base(Q @ A(0, 1, 0) + d * 0.34, d) @ rot((0, 0, 1), (0, 6, -5, 3, 7, -4, -7)[i]); W = (2.15, 1.8, 1.8, 1.8, 1.8, 1.9, 1.8)[i]
        F = [(-W, -0.4), (W, -0.4), (W * 0.62, L * 0.34), (W * 0.42, L * 0.7), (0.05, L), (-W * 0.42, L * 0.7), (-W * 0.62, L * 0.34)] if i != 5 else [(-W, -0.4), (W, -0.4), (W * 0.7, L * 0.6), (0.6, L * 0.75), (0.1, L), (-0.5, L * 0.68), (-W * 0.65, L * 0.8)]
        g.posa('pu%d' % i, placa([(x * k, y) for x, y in F], 0.85 * k, q, Bc, r=0.1, bisell=0.4), OR, w=1.05, brill=0.45, res=0.12, pell=lambda V, N, q=q, Bc=Bc, L=L: (lambda C, t: C + (hexa('#ffd98a') - C) * t[:, None])(dor(V, N), st(0.72, 1.0, ((V - q) @ Bc)[:, 1] / L) * 0.55))
    d = Q @ A(0, 0, 1); p = c + d * 6.1 * 0.95 * k + Q @ A(0, 0.35, 0) * k; B = base(Q @ A(0, 1, 0), d); g.posa('ge', placa([(0, 1.9), (-1.25, 0.2), (0, -1.6), (1.25, 0.2)], 0.9, p, B, r=0.05, bisell=0.6), FO[1], w=0.9, emet=0.85, ombra=0, res=0.07); g.posa('ge2', placa([(0, 1.0), (-0.55, 0.15), (0, -0.7), (0.55, 0.15)], 0.3, p + d * 0.75, B, r=0.03), FO[2], w=0, emet=1, ombra=0, res=0.06); g.glow(p + d, 4.2, LL, 0.55)

def mandoble(g, m, d, n, L, llum=1.0):
    """L'espasa del regne, més alta que ell: fulla ampla, osques i una ranura que crema."""
    d = d / np.linalg.norm(d); B = base(d, n); w_ = lambda x, y, z=0.0: m + B @ A(x, y, z)
    fu = [(-2.3, 3.4), (2.3, 3.4), (2.45, L * 0.32), (1.75, L * 0.36), (2.5, L * 0.42), (2.35, L * 0.70), (1.8, L * 0.73), (2.2, L * 0.78), (1.9, L * 0.90), (0.1, L + 1.6), (-1.9, L * 0.90), (-2.3, L * 0.62), (-1.7, L * 0.58), (-2.45, L * 0.53)]
    g.posa('fu', placa(fu, 1.0, m, B, r=0.05, bisell=0.8), FULL, w=1.25, brill=0.7, res=0.14, pell=lambda V, N: (lambda C: C + (hexa('#e8ecf4') - C) * (st(0.2, 0.75, 1 - np.abs(N @ B[:, 2])) * 0.8)[:, None])(taques(FULL, FULL2, 2.6, 0.12, 5, 0.35)(V, N)))
    r = np.array([w_(0.12 * np.sin(y), y, 1.02) for y in np.linspace(4.6, L * 0.84, 24)]); g.posa('ra', cinta(r, np.linspace(0.62, 0.12, 24), np.array([B @ A(0, 0, 1)] * 24), 0.16), FO[1], w=0.6, emet=1, ombra=0); [g.glow(w_(0, L * t, 0.8), 4.4 * llum, LL, 0.36) for t in (0.2, 0.42, 0.64)]; g.fanal(w_(0, L * 0.4, 6), LL, 0.35 * llum, 10)
    g.posa('gu', U(con(w_(-5.0, 2.6), w_(5.0, 2.6), 1.0, 1.0), *[con(w_(5.0 * s, 2.6), w_(6.3 * s, 4.4), 1.0, 0.25) for s in (-1, 1)], k=0.3), OR, w=1.1, brill=0.45, res=0.12, pell=dor); g.posa('gc', ovoide(w_(0, 2.6, 0.8), (1.35, 1.35, 0.8), B), FER2, w=0.9, res=0.1, brill=0.4)
    g.posa('mn', con(w_(0, -7.2), w_(0, 2.0), 0.72, 0.8), CUI, w=0.95, res=0.11, pell=taques(CUI, CUI2, 1.0, 0.1, 3, 0.2, (0.5, 2.6, 0.5))); g.posa('pm', ovoide(w_(0, -8.2), (1.65, 1.5, 1.5), B), OR, w=1.0, brill=0.5, res=0.11, pell=dor); return w_, B

def fes(pose=''):
    g = Figura(gir=-24, cap=8, U=84, y0=62.5, alt=70.5); o = cosse(pose); z = tria(pose, q=0, a=-2.2, f=2.8, c=-1.1, d=0.6)
    # cames d'os amb gamberes: es veuen poc, però pesen
    for i, (p, a, t) in enumerate(peus(pose, 4.2, 4.6)):
        s = (-1, 1)[i]; B = rot((0, 1, 0), a) @ rot((1, 0, 0), t); X = lambda *v: p + B @ A(*v); g.posa('sa%d' % i, comu(U(ovoide(X(0, 0.7, 1.3), (2.5, 2.1, 3.7), B), con(X(0, 0.7, 3.4), X(0, 0.6, 6.2), 1.4, 0.2), k=0.6), pla(p, B @ A(0, -1, 0))), FER, w=1.1, brill=0.4, res=0.13, pell=fer(4, 2.0)); tu = X(0, 2.4, -0.4); gn = A(2.9 * s, 9.6, 0.6) + o * 0.7; mg = (tu + gn) / 2 + A(0, 0.8, 0.4)
        g.posa('gr%d' % i, con(tu, mg, 2.0, 2.6), FER, w=1.05, brill=0.4, res=0.13, pell=fer(6, 2.0)); g.posa('gn%d' % i, U(ovoide(mg + A(0, 0.9, 0.4), (2.6, 1.8, 2.4)), con(mg + A(0, 1.2, 2.0), mg + A(0, 2.4, 4.2), 1.0, 0.12), k=0.5), FER3, w=1.0, brill=0.45, res=0.12, pell=taques(FER3, FER, 1.8, 0.2, 7)); g.posa('cx%d' % i, con(mg + A(0, 1.0, 0), gn, 2.0, 2.4), CAP2, w=0.9, res=0.14)
    tors = U(ovoide(A(0, 15.8, 0) + o, (6.5, 5.6, 5.0)), ovoide(A(0, 10.8, 0) + o * 0.6, (5.2, 3.2, 4.4)), k=1.6)
    # la capa: arrossega, i és el més gros que porta
    co_ = U(tors.infla(0.7), con(A(-3, 19.4, -0.6) + o, A(-8.0, 18.2, -0.4) + o, 3.2, 3.4), con(A(3, 19.4, -0.6) + o, A(8.0, 18.2, -0.2) + o, 3.2, 3.4), k=1.2); vc = tria(pose, q=-2.0, a=-9.0, f=8.0, c=-4.0, d=-1.0); Gc = vestit(co_, 21.0 + o[1], tria(pose, q=0.5, a=2.4, f=2.2, c=1.0, d=0.8), (5.8, 5.0), (20.5, 13.5), (o[0], o[2] - 0.6), (o[0] - 1.8 + vc * 0.6, o[2] - 3.8), 1.2, 9, nu=84, nv=34, s=9, a0=56, a1=304, vent=(vc, 1.2, -7), passos=230)
    pc = lambda V, N: (lambda C: C + (hexa('#180610') - C) * (st(11, 1.0, V[:, 1] + 3 * soroll3(V * 0.3, 7)) * 0.8)[:, None])(drap(CAP, CAP2, 8, 0.45)(V, N)); g.posa('capa', graella(esparraca(fina(Gc, 4), 0.26, 12, 5)), CAP, rev=CAP3, w=1.3, plec=0.38, pell=pc)
    g.posa('mall', tors, FER2, w=1.05, res=0.15); pit = U(comu(tors.infla(0.75), pla(A(0, 12.2, 0) + o * 0.9, rot((1, 0, 0), 10) @ A(0, -1, 0)), 0.4), con(A(0, 18.4, 4.8) + o, A(0, 13.6, 5.9) + o, 0.8, 1.0), k=1.2); g.posa('pit', pit, FER, w=1.15, brill=0.45, res=0.14, pell=fer(9, 3.0))
    f = lambda x, y, e=0.05: toca(pit.infla(e), A(x, y, 0) + o, (0, 0, -1)); [g.posa('vo%d' % i, tubm(np.array([f(x * s, 13.1 + 0.05 * x * x)[0] for x in np.linspace(0, 5.4, 9)]), 0.42, 7), OR, w=0.7, brill=0.45, pell=dor) for i, s in enumerate((-1, 1))]
    # la tabarda: una tira vermella que penja del cinturó, feta parracs
    C0 = A(0, 11.0, 0) + o * 0.8; G = vestit(tors.infla(0.4), 11.4 + o[1], 5.4, (6.0, 5.0), (8.6, 7.6), (o[0] * 0.8, o[2] * 0.8), (0, 0), 0.7, 6, nu=60, nv=18, s=4, vent=(z * 2, 0, -1), passos=130); g.posa('sobr', graella(esparraca(fina(G, 4, True), 0.42, 9, 6, True), True), CAP3, rev=CAP2, w=1.05, plec=0.36, pell=drap(CAP3, CAP2, 6))
    g.posa('cint', torn([(0, -1.05), (6.0, -1.05), (6.35, 0), (6.0, 1.05), (0, 1.05)], C0).escala((1, 1, 0.86), C0), CUI, w=1.0, res=0.13, pell=drap(CUI, CUI2, 3)); p, n = toca(tors.infla(1.1), C0, (0, 0, -1)); B = base((0, 1, 0), n); g.posa('siv', placa([(np.cos(a) * 2.0, np.sin(a) * 2.0) for a in np.radians(np.arange(0, 360, 60))], 0.7, p + n * 0.2, B, r=0.12, bisell=0.3), OR, w=0.95, brill=0.5, res=0.1, pell=dor)
    for i, s in enumerate((-1, 1)): d = A(np.sin(0.95 * s), 0, np.cos(0.95 * s) * 0.9); q = C0 + d * 6.3; [g.posa('es%d%d' % (i, j), placa([(-2.4, 1.5), (-2.4, -1.1), (0, -2.3), (2.4, -1.1), (2.4, 1.5)], 0.6, q + d * (0.5 + 0.62 * j) + A(0, -1.3 - 2.3 * j, 0), base(A(0, 1, 0) + d * 0.30, d), r=0.12, bisell=0.2), FER, w=1.0, brill=0.4, res=0.12, pell=fer(12 + i, 1.8)) for j in (1, 0)]
    # el coll de pell: metxes grosses, clares, amb quatre taques fosques
    g.posa('plb', torn([(3.0, 17.6), (7.0, 17.4), (8.2, 18.4), (7.0, 20.4), (4.6, 21.8), (3.0, 21.6)], A(0, 0, 0) + o).escala((1, 1, 0.78), o), PEL2, w=0.9, res=0.16)
    for f_, (y, rx, rz, n_, L, r_) in enumerate(((18.0, 7.6, 5.7, 24, 2.9, 1.45), (19.6, 6.9, 5.2, 21, 3.0, 1.45), (21.2, 5.4, 4.2, 17, 3.0, 1.4))):
        for i in range(n_): a = 2 * np.pi * (i + 0.5 * (f_ % 2)) / n_; d = A(np.sin(a), 0, np.cos(a)); b = A(0, y - 0.8 * max(0, np.cos(a)) + 0.25 * np.sin(5 * a), 0) + o + d * A(rx, 0, rz); e = b + d * (2.4 + 0.5 * (i % 3 == 0)) + A(0.7 * np.sin(3.1 * i) + z * 0.12, -L * (0.8 + 0.25 * ((i * 7) % 4) / 3), 0); fosc = (i * 5 + f_ * 3) % 11 == 0; g.posa('pl%d%d' % (f_, i), con(b, e, r_, 0.1), '#3a3340' if fosc else PEL, w=0.85, res=0.13, pell=drap('#3a3340', '#1c1722', 4) if fosc else drap(PEL, PEL2, 20 + i + 30 * f_, 0.5, 0.0, 0.5))
    # el cap
    cc = A(0, 31.2, 3.0) + o * 1.25; T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -10), f=rot((0, 0, 1), 13), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 8) @ rot((1, 0, 0), tria(pose, q=9, a=5, f=-8, c=10, d=10)); k = 1.12; h, _ = calavera(g, cc, T, k, pose); corona(g, h, T, k); g.fanal(cc + A(0, -2, 10), LL, 0.4, 9)
    # espatlleres amb una punta d'os
    def espat(n, s, sh, co):
        u = (co - sh) / np.linalg.norm(co - sh)
        for j in (2, 1, 0): q = sh + A(0.8 * s, 0.6, 0.4) + u * (1.7 * j + 0.2); B = base(-u + A(0.4 * s, 0.9, 0.1), (0, 0, 1)); k = 1.0 - 0.10 * j; g.posa('ep%s%d' % (n, j), comu(ovoide(q, (3.8 * k, 2.9 * k, 3.7 * k), B), pla(q - B @ A(0, 0.4, 0), B @ A(0, -1, 0))), FER3 if j == 0 else FER, w=1.1, brill=0.45, res=0.13, pell=taques(FER3, FER, 2.0, 0.2, 9) if j == 0 else fer(20 + j, 2.0))
    # el braç de l'espasa: ossos i avantbraç de ferro. Quiet, la té clavada a terra i s'hi repenja
    def brac(n, s, sh, co, wr):
        g.posa('hu' + n, con(sh, co, 1.5, 1.2), OS, w=1.0, res=0.12, pell=osp); g.posa('cz' + n, U(ovoide(co, (1.9, 1.9, 1.9)), con(co, co + A(0.8 * s, -0.3, -2.4), 1.2, 0.1), k=0.4), FER3, w=1.0, brill=0.45, res=0.12, pell=taques(FER3, FER, 1.6, 0.2, 5)); u = (wr - co) / np.linalg.norm(wr - co); g.posa('av' + n, con(co + u * 1.2, wr - u * 0.4, 1.7, 2.3), FER, w=1.05, brill=0.42, res=0.12, pell=fer(30 + s, 1.8)); B = base(u, (0, 0, 1)); q = wr - u * 0.7; g.posa('ma' + n, torn([(1.7, -0.55), (2.6, -0.5), (2.65, 0.5), (1.7, 0.55)], q, B), OR, w=0.85, brill=0.45, res=0.11, pell=dor)
    sh = A(6.8, 18.0, 0.6) + o; co, m, d = gest(pose, q=((12.6, 16.4, 1.4), (14.6, 20.4, 6.6), (0.03, -1, 0.02)), a=((13.0, 19.4, 1.0), (15.4, 24.0, 4.8), (0.50, 1, 0.10)), f=((12.6, 15.2, 1.2), (15.6, 16.6, 5.4), (0.74, 0.8, 0)), c=((12.4, 16.6, 0.8), (14.4, 21.4, 5.6), (-0.10, -1, -0.03)), d=((12.8, 16.8, 2.4), (15.0, 21.0, 7.6), (0.08, -1, 0.03))); co, m = co + o, m + o * (1 if pose in ('a', 'f') else 0.6); d /= np.linalg.norm(d); w_, Bm = mandoble(g, m, d, (-0.12, 0, 1), tria(pose, q=20.2, a=19.0, f=17.0), tria(pose, q=1.0, a=1.35)); wr = puny(g, 'm1', m - d * 1.4, d, m - co, OS, 0.78, 1.5, ma=-1, w=0.95); brac('1', 1, sh, co, wr); espat('1', 1, sh, co)
    # l'altra mà mana: ossuda, oberta, amb una espurna de foc
    sh = A(-6.8, 18.0, 0.6) + o; co, m, d, n = gest(pose, q=((-12.4, 13.6, 2.6), (-14.4, 14.8, 8.0), (-0.40, 0.62, 0.66), (0.0, -0.75, 0.65)), a=((-13.4, 16.6, 1.6), (-17.6, 19.2, 6.4), (-0.75, 0.6, 0.4), (0.2, -0.3, 1)), f=((-12.6, 15.0, 2.2), (-14.2, 19.0, 6.6), (-0.3, 0.95, 0.2), (0.2, -0.3, 1)), c=((-12.2, 13.4, 3.2), (-14.0, 14.0, 8.6), (-0.40, 0.55, 0.7), (0.0, -0.75, 0.65)), d=((-12.6, 13.8, 1.8), (-14.8, 15.2, 7.2), (-0.42, 0.66, 0.6), (0.0, -0.75, 0.65))); co, m = co + o, m + o; d /= np.linalg.norm(d); brac('2', -1, sh, co, m); ma(g, 'mo', m, d, n, OS, 1.6, 0.46, 17, urpa='#b9ab92', polze=1, w=1.0, llarg=1.16, g=0.8, pell=osp); espat('2', -1, sh, co)
    if pose != 'f': pf = m + d * 5.2 + A(0, 1.0, 1.4); flama3(g, 'fm', pf, tria(pose, q=4.6, a=7.5), FO, 1.15, tria(pose, q=0.1, a=-0.3)); g.glow(pf + A(0, 2, 0), 6.0, LL, 0.55); g.fanal(pf + A(0, 1, 2), LL, 0.6, 9)
    return g

NOMS = {'rei': '', 'rei_a': 'a', 'rei_f': 'f', 'rei_c': 'c', 'rei_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
