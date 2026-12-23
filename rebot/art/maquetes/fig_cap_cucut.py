# El Cucut Major: un rellotge de caçador. Abans hi penjaven llebres; ara hi penja el que queda dels que han vingut a donar-li corda.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    boig, fora = v >= 2, v % 2 == 1
    g = Figura(gir=-24, cap=6, U=56 if not fora else 62, y0=48.6 if not fora else 50); FUS, FUS2, FUS3, OCR, IVO, OR, NEG, OS, FE = ('#74493a', '#4d3029', '#92603f', '#c48a3c', '#eadfc6', '#cfa148', '#1c1214', '#ddd0b4', '#8d8b92') if not boig else ('#80433a', '#54292a', '#9c563e', '#c48a3c', '#e6cdb0', '#cfa148', '#1c0e10', '#ddcab0', '#8d8b92'); LL, LL2 = ('#ffb03a', '#fff0b0') if not boig else ('#ff4a24', '#ffd08a')
    vet = lambda c1, c2, s: lambda V, N: hexa(c1) + (hexa(c2) - hexa(c1)) * st(0.0, 0.35, soroll3(V * A(1.2, 0.2, 0.9), s))[:, None]
    # potes de rapinyaire amb calces de ploma
    for s in (-1, 1):
        k, t = A(5.6 * s, 6.6, -1.4), A(5.4 * s, 1.3, 1.4 + 0.8 * s); g.posa('cuix%d' % s, con((4.4 * s, 10.4, 0), k, 3.2, 1.9), FUS2, w=1.0, res=0.14)
        for i in range(7): a = np.radians(-110 + 36 * i); b = A(4.9 * s, 8.6 - 0.5 * (i % 2), -0.6) + A(np.sin(a) * 2.6, 0, np.cos(a) * 2.6); g.posa('plo%d%d' % (s, i), placa([(-0.9, 0), (0.9, 0), (1.0, 2.4), (0, 4.6), (-1.0, 2.4)], 0.25, b, base(A(np.sin(a) * 0.12, -1, np.cos(a) * 0.12), (np.sin(a), 0, np.cos(a))), r=0.05, suau=True), FUS if i % 2 else FUS2, w=0.75, res=0.1)
        P = np.array([k + (t - k) * q for q in np.linspace(0, 1, 16)]); g.posa('tar%d' % s, tubm(P, np.linspace(1.4, 1.15, 16), 12), OCR, w=0.95); anells(g, P, np.linspace(1.4, 1.15, 16), 2, 0.26, ini=5, fi=1); Q = rot((0, 1, 0), 16 * s)
        for j, a in enumerate((-40, 0, 40, 180)): e = Q @ rot((0, 1, 0), a) @ A(0, 0, 1); L = 5.0 if j < 3 else 2.6; dit(g, 'dp%d%d' % (s, j), [t, t + e * L * 0.55 + A(0, 0.45, 0), t + e * L + A(0, -0.7, 0)], 1.15, 0.66, OCR, '#241c20', w=0.9, ku=1.7)
    # caseta
    T = rot((0, 0, 1), -3 if not fora else 4); o = A(0, 10.0, 0); h = lambda *q: o + T @ A(*q); g.posa('base', caixa(h(0, 0.2, 0), (10.0, 1.05, 5.6), 0.25, T), FUS2, w=1.1, res=0.17); g.posa('base2', caixa(h(0, -1.2, 0), (8.6, 0.7, 4.8), 0.2, T), FUS3, w=0.9, res=0.16)
    paret = placa([(-8.6, 1.0), (8.6, 1.0), (8.6, 11.0), (0, 20.4), (-8.6, 11.0)], 4.6, o, T, r=0.15); pp = [(-2.8, 10.6), (2.8, 10.6), (2.8, 13.8), (1.9, 15.6), (0, 16.5), (-1.9, 15.6), (-2.8, 13.8)]; g.posa('caseta', rugos(treu(paret, placa(pp, 3.4, h(0, 0, 4.6), T, r=0.05)), 0.07, 1.2, 4), FUS, w=1.2, res=0.17, rev=NEG, pell=vet(FUS, FUS2, 4)); g.posa('fosc', placa(pp, 0.2, h(0, 0, 1.6), T), NEG, w=0, pla=1)
    for x in (-6.6, -4.6, 5.0, 6.9): g.raya([h(x + 0.12 * np.sin(y), y, 4.7) for y in np.linspace(1.8, 17.5 - abs(x) * 1.1, 22)], 0.28, marge=0.4)
    for s in (-1, 1): g.posa('cant%d' % s, caixa(h(8.1 * s, 5.6, 4.6), (0.75, 4.8, 0.5), 0.15, T), FUS3, w=0.75, res=0.12)
    # teulada de dos vessants amb fulles tallades
    an = np.degrees(np.arctan2(9.4, 8.6))
    for s in (-1, 1):
        Bt = T @ rot((0, 0, 1), -an * s); ct = h(5.5 * s, 15.7, 0.3); g.posa('teu%d' % s, rugos(caixa(ct, (8.3, 0.9, 6.6), 0.2, Bt), 0.06, 1.0, 5), FUS3, w=1.15, res=0.17, pell=vet(FUS3, FUS, 6 + s))
        for i in range(7): x = -7.0 + 2.3 * i; g.raya([ct + Bt @ A(x + 0.4 * np.sin(k * 3 + i), 0.98, z) for k, z in enumerate(np.linspace(-6, 6.5, 10))], 0.32, marge=0.5); g.raya([ct + Bt @ A(x, 0.85, 6.65), ct + Bt @ A(x, -0.85, 6.65)], 0.32, marge=0.5)
        for i in range(5): p = ct + Bt @ A((-3.0 + 2.55 * i) * s, -0.8, 6.8); e = Bt @ A(0.75 * s, -0.8, 0.0); fulla(g, 'ful%d%d' % (s, i), [p, p + e * 1.6 + T @ A(0, 0, 0.5), p + e * (3.4 + 0.4 * (i % 2))], 1.4, ('#6a7a3c', '#7d5a34', '#8f4a30')[(i + (s > 0)) % 3], T @ A(0.6, 0.6 * s, 0.4), plec=0.3, nervi=0.24, w=0.8, forma=((0, 0.2), (0.2, 0.8), (0.35, 0.6), (0.55, 1.0), (0.7, 0.66), (0.85, 0.5), (1, 0.03)))
    # esfera
    e = h(0, 5.2, 4.8); g.posa('marc', torn([(0, -0.4), (5.0, -0.4), (5.3, 0.2), (4.8, 0.9), (4.2, 0.5), (0, 0.5)], e, T @ rot((1, 0, 0), 90)), OR, w=1.05, brill=0.5, res=0.13); g.posa('esf', ovoide(e + T @ A(0, 0, 0.45), (4.25, 4.25, 0.35), T), IVO, w=0.6, res=0.12, omb=0.6, pell=taques(IVO, '#c4a888', 2.0, 0.34 if not boig else 0.16, 5, 0.1))
    for i in range(12): a = i * np.pi / 6; g.raya([e + T @ A(np.sin(a) * r, np.cos(a) * r, 0.86) for r in (3.0, 3.8)], 0.52 if i % 3 == 0 else 0.32, marge=0.6)
    for a, l, w_ in ((-60, 2.4, 0.5), (58, 3.4, 0.4)) if not boig else ((128, 2.4, 0.5), (-160, 3.4, 0.4)): a = np.radians(a); d = T @ A(np.sin(a), np.cos(a), 0); g.posa('ag%d' % (l * 10), placa([(-w_ * 0.5, -0.7), (w_ * 0.5, -0.7), (w_ * 0.6, l * 0.6), (w_ * 1.7, l * 0.68), (0, l), (-w_ * 1.7, l * 0.68), (-w_ * 0.6, l * 0.6)], 0.16, e + T @ A(0, 0, 1.0), base(d, T @ A(0, 0, 1)), r=0.03), NEG, w=0.35, res=0.06)
    g.posa('eix', ovoide(e + T @ A(0, 0, 1.15), (0.6, 0.6, 0.3), T), OR, w=0.5, brill=0.5, res=0.07)
    if boig:
        for L in ([(-0.6, 4.2), (-0.2, 2.4), (-1.4, 0.8), (-0.6, -0.8), (-2.2, -2.2), (-2.6, -3.2)], [(-1.4, 0.8), (-3.0, 1.2)], [(-0.6, -0.8), (0.8, -1.8), (0.9, -3.8)]): g.raya([e + T @ A(x, y, 0.88) for x, y in L], 0.44, marge=0.8)
        a0 = e + T @ A(2.6, -2.2, 0.6); L = np.linspace(0, 1, 90); g.posa('mol', tubm(np.array([a0 + T @ A(2.6 * t + 0.75 * np.cos(t * 34) * (0.5 + t * 0.6), -1.4 * t + 1.0 * np.sin(t * 34) * (0.5 + t * 0.6), 4.0 * t) for t in L]), 0.22, 7), FE, w=0.5, brill=0.5)
    # crani de cérvol amb la corona i les banyes, i dues alabardes creuades
    c = h(0, 18.6, 7.2); Tc = T @ rot((1, 0, 0), 4); q = lambda *k: c + Tc @ A(*k)
    for s in (-1, 1): a = np.radians(52 * s); d = T @ A(np.sin(a), np.cos(a), 0); p = h(0, 19.6, 3.2 + 0.5 * s); B = base(d, T @ A(0, 0, 1)); g.posa('asta%d' % s, con(p - d * 7.0, p + d * 13.0, 0.42, 0.42), FUS2, w=0.8, res=0.1); g.posa('fulla%d' % s, placa([(-0.55, 10.6), (0.55, 10.6), (3.0 * s, 10.2), (3.4 * s, 12.0), (2.8 * s, 13.8), (0.55, 12.8), (0.45, 14.4), (0, 17.6), (-0.45, 14.4)][::1 if s > 0 else 1], 0.34, p, B, r=0.03, bisell=0.4), '#a8a6ad', w=0.85, brill=0.55, res=0.1)
    cs = treu(U(ovoide(q(0, 0.8, -0.8), (2.9, 2.6, 2.9), Tc), con(q(0, 0.2, 0.8), q(0, -4.8, 3.0), 2.05, 1.2), *[con(q(1.4 * s, 1.2, 1.2), q(2.7 * s, 0.7, 0.2), 0.8, 0.7) for s in (-1, 1)], k=1.0), *[ovoide(q(2.05 * s, -0.2, 1.8), (0.95, 0.95, 1.3), Tc) for s in (-1, 1)], *[con(q(0.42 * s, -4.6, 4.2), q(0.5 * s, -5.6, 3.9), 0.3, 0.4) for s in (-1, 1)], k=0.2); g.posa('cs', cs, OS, w=1.0, res=0.11, rev=NEG, pell=taques(OS, '#a4917a', 2.0, 0.26, 4, 0.1))
    for s in (-1, 1):
        g.posa('csf%d' % s, ovoide(q(1.75 * s, -0.2, 0.9), (0.95, 0.95, 0.8), Tc), NEG, w=0, pla=1, res=0.09); u = q(2.1 * s, -0.15, 1.75); g.posa('csu%d' % s, esfera(u, 0.42), LL, w=0, emet=1, res=0.06); g.glow(u, 1.8, LL, 0.45)
        P = corba([q(1.5 * s, 2.4, -0.6), q(4.6 * s, 4.8, -1.2), q(8.8 * s, 7.0, -0.8), q(11.0 * s, 11.6, 0.2), q(9.6 * s, 16.6, 1.0)], pas=9); rr = np.linspace(1.05, 0.22, len(P)); g.posa('ban%d' % s, tubm(P, rr, 11), OS, w=0.95, pell=taques(OS, '#a4917a', 1.8, 0.3, 5, 0.1))
        for i, (k, ee) in enumerate(((7, (0.6, 3.4, 1.6)), (15, (0.4, 4.8, 0.6)), (22, (3.0, 3.2, 0.2)), (29, (3.0, 1.6, 0.4)))): b = P[k]; f = b + Tc @ (A(*ee) * A(s, 1, 1)); g.posa('bra%d%d' % (s, i), tubm(corba([b, b * 0.45 + f * 0.55 + A(0.3 * s, -0.3, 0), f], pas=7), np.linspace(rr[k] * 0.82, 0.1, 15), 9), OS, w=0.8)
    k0 = q(0, 3.0, -0.8); g.posa('cor', aro(k0, 1.95, 2.6, 0.7, Tc, 0.1), OR, w=0.8, brill=0.55, res=0.09)
    for i in range(8): a = i * np.pi / 4; b = k0 + Tc @ A(2.3 * np.sin(a), 0.4, 2.3 * np.cos(a)); d = Tc @ A(0.6 * np.sin(a), 2.8, 0.6 * np.cos(a)); g.posa('cp%d' % i, con(b, b + d, 0.72, 0.12), OR, w=0.7, brill=0.55, res=0.09); g.posa('cj%d' % i, esfera(b + d * 1.08, 0.36), '#c8483e', w=0.5, brill=0.6, res=0.07)
    # trofeus penjats: un elm i una bota
    p = h(-10.4, 4.0, 5.2); cadena(g, 'tc1', np.array([h(-9.4, 10.6, 5.0), p + A(0, 3.4, 0)]), FE, 0.8, w=0.4); Te = rot((0, 0, 1), 12) @ rot((0, 1, 0), 12); el = torn([(0, -3.0), (2.7, -3.0), (2.9, -1.6), (2.8, 0.8), (2.0, 2.6), (0.6, 3.3), (0.4, 3.9), (0, 4.0)], p, Te); vis = U(caixa(p + Te @ A(0, 0.3, 2.6), (2.0, 0.35, 2.0), 0.1, Te), caixa(p + Te @ A(0, -1.4, 2.6), (0.3, 1.6, 2.0), 0.1, Te)); g.posa('elm', treu(el, vis), FE, w=0.95, brill=0.4, res=0.11, rev=NEG, pell=taques(FE, '#8a5a40', 1.7, 0.3, 6, 0.06)); g.posa('elf', torn([(0, -2.6), (2.3, -2.6), (2.4, 0.8), (0, 2.0)], p, Te), NEG, w=0, pla=1, res=0.12)
    p = h(10.2, 5.0, 4.6); cadena(g, 'tc2', np.array([h(9.4, 10.4, 4.6), p + A(0, 2.6, 0)]), FE, 0.8, w=0.4); Tb = rot((0, 0, 1), -10) @ rot((0, 1, 0), 40); b_ = lambda *k: p + Tb @ A(*k); g.posa('bot', U(con(b_(0, 2.4, 0), b_(0, -1.6, 0), 1.35, 1.15), con(b_(0, -2.0, 0.2), b_(0, -2.6, 2.6), 1.15, 0.85), k=0.8), '#6a4030', w=0.9, res=0.11); g.posa('bov', torn([(0, 1.6), (1.6, 1.6), (1.7, 2.6), (0, 2.6)], p, Tb), '#8a5a40', w=0.75, res=0.1)
    # pesos: boles de punxes
    for i, (x, y) in enumerate(((-1.9, 6.0), (2.2, 3.9))):
        cadena(g, 'cad%d' % i, np.array([(x, 9.0, 4.2), (x, y + 1.6, 4.4)]), OR, 0.85, w=0.42); m = A(x, y, 4.4); g.posa('bol%d' % i, esfera(m, 1.45), FE, w=0.85, brill=0.45, res=0.11)
        for j, dd in enumerate(((1, 0, 0.3), (-1, 0, 0.3), (0, -1, 0.2), (0.7, 0.7, 0.4), (-0.7, 0.7, 0.4), (0.7, -0.7, 0.4), (-0.7, -0.7, 0.4), (0, 0, 1))): dd = A(*dd) / np.linalg.norm(dd); g.posa('bp%d%d' % (i, j), con(m + dd * 1.2, m + dd * 2.4, 0.42, 0.05), FE, w=0.55, brill=0.45, res=0.08)
    # ales: taulons tallats com plomes
    for s in (-1, 1):
        for i in range(5):
            a = np.radians((-66 - 8 * i) if not fora else (46 - 22 * i)); p = h(8.7 * s, 9.4 - 0.8 * i, -0.4); d = T @ A(np.cos(a) * s, np.sin(a), -0.10); L = (8.0 - 0.7 * i) if not fora else (12.0 - 1.1 * i); g.posa('ala%d%d' % (s, i), placa([(-0.9, 0), (0.9, 0), (1.45, L * 0.55), (0.95, L * 0.9), (0, L), (-0.95, L * 0.9), (-1.45, L * 0.55)], 0.45, p + A(0, 0, -0.35 * i), base(d, (0, 0.05, 1)), r=0.12, suau=True), (FUS3, FUS)[i % 2], w=0.95, res=0.13); g.raya([p + A(0, 0, 0.5 - 0.35 * i) + d * L * k for k in np.linspace(0.2, 0.85, 6)], 0.24, marge=0.6)
        g.posa('esp%d' % s, ovoide(h(8.6 * s, 9.2, -0.2), (1.6, 2.4, 2.0), T), FUS2, w=0.95, res=0.13)
    c = h(0, 13.0, 4.9); ROIG = '#8c342e' if not boig else '#a02a26'
    if not fora:
        for s in (-1, 1): p = c + T @ A(1.4 * s, 0.7, 0); g.posa('por%d' % s, treu(placa([(0.12 * s, -2.4), (2.7 * s, -2.4), (2.7 * s, 0.9), (1.85 * s, 2.6), (0.12 * s, 3.4)][::s], 0.32, c, T, r=0.06), ovoide(p, (0.95, 0.68, 1.0), T @ rot((0, 0, 1), 16 * s))), ROIG, w=0.85, res=0.09); g.posa('ull%d' % s, ovoide(p + T @ A(0, 0, -0.6), (1.05, 0.8, 0.2), T), LL, w=0, emet=1, res=0.07); g.posa('nin%d' % s, ovoide(p + T @ A(0.15, -0.05, -0.35), (0.26, 0.48, 0.15), T), '#2a120a', w=0, emet=1, res=0.05); g.glow(p + T @ A(0, 0, 0.6), 2.6, LL, 0.45)
        g.posa('pany', esfera(c + T @ A(0.34, -0.7, 0.45), 0.3), OR, w=0.45, brill=0.5, res=0.07)
    else:
        for s in (-1, 1): Bp = T @ rot((0, 1, 0), -106 * s); q_ = c + T @ A(2.8 * s, 0, 0.1); g.posa('por%d' % s, placa([(-0.05 * s, -2.4), (-2.6 * s, -2.4), (-2.6 * s, 3.4), (-1.8 * s, 2.6), (-0.05 * s, 1.0)][::-s], 0.32, q_, Bp, r=0.06), ROIG, w=0.9, res=0.09)
        g.glow(c, 5.0, LL, 0.4); C = corba([c + T @ A(0, 0.2, -2.0), c + A(1.6, 1.6, 5.0), c + A(6.6, 2.8, 8.4), c + A(11.6, 1.2, 9.6)], pas=8); g.posa('esp', tubm(C, 0.75, 9), '#a4917a', w=0.6)
        for i in range(2, len(C) - 1, 2): d = C[i + 1] - C[i - 1]; Bv = base(d, (0, 1, 0.1)); g.posa('ver%d' % i, U(torn([(0, -0.5), (1.45, -0.5), (1.6, 0.0), (1.45, 0.5), (0, 0.5)], C[i], Bv), con(C[i], C[i] + Bv @ A(0, 0, 2.3), 0.5, 0.2), k=0.4), OS, w=0.7, res=0.1)
        o2 = C[-1] + A(1.4, 0.2, 0.8); D = A(0.80, -0.14, 0.58); D /= np.linalg.norm(D); Bo = base((0, 1, 0.1), D); u = lambda *k: o2 + Bo @ A(*k); cr = treu(U(ovoide(u(0, 0.8, 0), (3.5, 3.3, 4.0), Bo), con(u(0, 0.4, 2.8), u(0, 0.1, 5.0), 2.1, 1.5), *[con(u(1.2 * s, 2.0, 3.2), u(3.2 * s, 1.9, 1.0), 0.8, 0.7) for s in (-1, 1)], k=0.9), *[ovoide(u(2.6 * s, 1.0, 1.8), (1.5, 1.2, 1.4), Bo) for s in (-1, 1)], k=0.2); g.posa('ocr', cr, OS, w=1.1, res=0.13, rev=NEG, pell=taques(OS, '#a4917a', 2.0, 0.26, 4, 0.1))
        g.posa('oci', ovoide(u(0, 1.0, 1.5), (2.5, 1.25, 1.3), Bo), NEG, w=0, pla=1, res=0.11); [g.posa('ou%d' % s, ovoide(u(2.75 * s, 0.95, 1.9), (0.5, 0.62, 0.62), Bo), LL, w=0, emet=1, res=0.07) for s in (-1, 1)]; g.glow(u(-3.0, 0.9, 2.4), 4.0, LL, 0.5); g.fanal(u(-3.4, 1.0, 4.0), LL, 0.5, 4.0)
        g.posa('bs', U(con(u(0, 0.9, 4.0), u(0, 0.9, 8.6), 1.5, 0.75), con(u(0, 0.9, 8.6), u(0, -0.6, 10.6), 0.75, 0.12), k=0.4), OCR, w=1.0, brill=0.35, res=0.11); g.posa('bi', con(u(0, -1.2, 3.2), u(0, -4.2, 7.6), 1.25, 0.16), OCR, w=1.0, brill=0.35, res=0.11); g.posa('lle', dit_ := tubm(corba([u(0, -0.3, 3.4), u(0, -1.0, 6.2), u(0, -0.6, 8.0)], pas=7), np.linspace(0.6, 0.1, 15), 9), '#c0383c', w=0.6)
        kk = u(0, 4.0, -0.8); g.posa('cor2', aro(kk, 1.75, 2.35, 0.65, Bo, 0.1), OR, w=0.8, brill=0.55, res=0.09)
        for i in range(7): a = i * 2 * np.pi / 7; b = kk + Bo @ A(2.05 * np.sin(a), 0.4, 2.05 * np.cos(a)); d = Bo @ A(0.5 * np.sin(a), 2.5, 0.5 * np.cos(a)); g.posa('cr%d' % i, con(b, b + d, 0.66, 0.1), OR, w=0.65, brill=0.55, res=0.08)
        for i in range(9): a = np.radians(-150 + 37 * i); e_ = Bo @ A(np.sin(a), np.cos(a), -0.9); b = u(0, 0.2, -2.6) + Bo @ A(np.sin(a) * 1.8, np.cos(a) * 1.8, 0); g.posa('col%d' % i, con(b, b + e_ * (3.6 + 0.8 * (i % 2)), 0.95, 0.1), ROIG if i % 2 else FUS2, w=0.8, res=0.1)
    return g

NOMS = {'cucut_rei': 0, 'cucut_rei_fora': 1, 'cucut_rei2': 2, 'cucut_rei2_fora': 3}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
