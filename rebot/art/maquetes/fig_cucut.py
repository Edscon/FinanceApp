# El Cucut: a les tres havia de sortir. A les tres i cinc encara dormia. Ara surt quan vol, i amb molt mala llet.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-26, cap=7, U=46 if v == 0 else 54, y0=42.6 if v == 0 else 46); FUS, FUS2, FUS3, OCR, IVO, OR, NEG, OS, FE = '#80543a', '#5b3a2a', '#9c6c48', '#c48a3c', '#eadfc6', '#cfa148', '#241a1c', '#ddd0b4', '#8d8b92'
    vet = lambda c1, c2, s: lambda V, N: hexa(c1) + (hexa(c2) - hexa(c1)) * st(0.0, 0.35, soroll3(V * A(1.4, 0.22, 1.0), s))[:, None]
    # potes d'ocell
    for s in (-1, 1):
        k, t = A(3.8 * s, 6.8, -1.6), A(3.7 * s, 1.0, 0.6 + 0.6 * s); g.posa('cuix%d' % s, con((3.0 * s, 10.0, 0), k, 2.0, 1.15), FUS2, w=0.9, res=0.13); P = np.array([k + (t - k) * q for q in np.linspace(0, 1, 16)]); g.posa('tar%d' % s, tubm(P, np.linspace(0.95, 0.78, 16), 11), OCR, w=0.9); anells(g, P, np.linspace(0.95, 0.78, 16), 2, 0.22, ini=2, fi=1); Q = rot((0, 1, 0), 18 * s)
        for j, a in enumerate((-38, 0, 38, 180)): e = Q @ rot((0, 1, 0), a) @ A(0, 0, 1); L = 3.6 if j < 3 else 1.9; dit(g, 'dp%d%d' % (s, j), [t, t + e * L * 0.55 + A(0, 0.25, 0), t + e * L + A(0, -0.55, 0)], 0.78, 0.46, OCR, '#2b2226', w=0.8, ku=1.7)
    # pinyes penjant de cadenes
    for i, (x, y) in enumerate(((-1.3, 5.6), (1.5, 3.8))):
        cadena(g, 'cad%d' % i, np.array([(x, 10.6, 3.6), (x, y + 1.6, 3.7)]), OR, 0.72, w=0.4); g.posa('pin%d' % i, torn([(0, -2.0), (0.6, -1.7), (1.15, -0.4), (0.9, 1.0), (0.3, 1.7), (0, 1.7)], (x, y, 3.7)), '#6d5442', w=0.75, res=0.1)
        for r_ in range(3): g.raya([A(x + (1.05 - 0.12 * r_) * np.sin(a), y + 0.7 - 0.75 * r_ + 0.18 * np.cos(a * 6), 3.7 + (1.05 - 0.12 * r_) * np.cos(a)) for a in np.linspace(-1.4, 1.4, 16)], 0.24, marge=0.5)
    # caseta
    T = rot((0, 0, 1), -4 if v == 0 else 5); o = A(0, 10.0, 0); h = lambda *q: o + T @ A(*q); g.posa('base', caixa(h(0, 0.2, 0), (6.9, 0.9, 4.6), 0.25, T), FUS2, w=1.0, res=0.15); paret = placa([(-6.4, 0.8), (6.4, 0.8), (6.4, 10.4), (0, 18.4), (-6.4, 10.4)], 3.7, o, T, r=0.15); porta = placa([(-2.5, 9.4), (2.5, 9.4), (2.5, 12.8), (1.7, 14.4), (0, 15.2), (-1.7, 14.4), (-2.5, 12.8)], 3.0, h(0, 0, 3.7), T, r=0.05); g.posa('caseta', rugos(treu(paret, porta), 0.06, 1.0, 4), FUS, w=1.1, res=0.15, rev=NEG, pell=vet(FUS, '#6a4430', 4)); g.posa('fosc', placa([(-2.5, 9.4), (2.5, 9.4), (2.5, 12.8), (0, 15.2), (-2.5, 12.8)], 0.2, h(0, 0, 1.4), T), NEG, w=0, pla=1)
    for x in (-4.2, -2.2, 2.4, 4.4): g.raya([h(x + 0.1 * np.sin(y), y, 3.8) for y in np.linspace(1.4, 13 - abs(x), 20)], 0.26, marge=0.4)
    # teulada
    for s in (-1, 1):
        a = np.degrees(np.arctan2(7.0, 6.0)); Bt = T @ rot((0, 0, 1), -a * s); ct = h(4.0 * s, 14.4, 0.2); g.posa('teu%d' % s, caixa(ct, (6.4, 0.72, 5.4), 0.2, Bt), FUS3, w=1.05, res=0.15, pell=vet(FUS3, FUS, 6 + s))
        for i in range(5): x = -5.0 + 2.5 * i; g.raya([ct + Bt @ A(x + 0.35 * np.sin(k * 3), 0.78, z) for k, z in enumerate(np.linspace(-5, 5.3, 9))], 0.3, marge=0.5); g.raya([ct + Bt @ A(x, 0.7, 5.45), ct + Bt @ A(x, -0.7, 5.45)], 0.3, marge=0.5)
        # fulles tallades al frontal
        for i in range(3): p = ct + Bt @ A((1.2 + 2.4 * i) * s, -0.7, 5.6); e = Bt @ A(0.85 * s, -0.75, 0.0); fulla(g, 'ful%d%d' % (s, i), [p, p + e * 1.3 + T @ A(0, 0, 0.4), p + e * 2.8], 1.05, '#5f7a45' if i % 2 else '#4c6640', T @ A(0.6, 0.6 * s, 0.4), plec=0.3, nervi=0.2, w=0.7, forma=((0, 0.2), (0.2, 0.8), (0.35, 0.62), (0.55, 1.0), (0.7, 0.7), (0.85, 0.5), (1, 0.03)))
    crani(g, 'cr', h(0, 19.8, 5.4), T @ rot((1, 0, 0), 6), 0.50, OS, ull='#ffb03a', dents=4, w=0.8)
    for s in (-1, 1):
        P = corba([h(0.9 * s, 21.2, 5.0), h(3.2 * s, 22.8, 4.6), h(4.6 * s, 25.8, 4.0), h(4.0 * s, 28.6, 3.6)], pas=8); g.posa('ban%d' % s, tubm(P, np.linspace(0.78, 0.2, len(P)), 10), OS, w=0.8)
        for i, (k, e) in enumerate(((9, (1.6, 1.8, 0)), (15, (2.0, 1.2, 0)))): g.posa('bra%d%d' % (s, i), con(P[k], P[k] + T @ (A(*e) * A(s, 1, 1)), 0.5, 0.12), OS, w=0.7, res=0.1)
    # esfera
    e = h(0, 4.8, 3.8); g.posa('marc', torn([(0, -0.3), (4.0, -0.3), (4.2, 0.2), (3.8, 0.7), (3.35, 0.4), (0, 0.4)], e, T @ rot((1, 0, 0), 90)), OR, w=0.95, brill=0.5, res=0.13); g.posa('esf', ovoide(e + T @ A(0, 0, 0.35), (3.4, 3.4, 0.3), T), IVO, w=0.6, res=0.12, omb=0.6)
    for i in range(12): a = i * np.pi / 6; g.raya([e + T @ A(np.sin(a) * r, np.cos(a) * r, 0.72) for r in (2.45, 3.0)], 0.42 if i % 3 == 0 else 0.26, marge=0.6)
    for a, l, w_ in ((92, 1.7, 0.42), (32, 2.55, 0.32)): a = np.radians(a); d = T @ A(np.sin(a), np.cos(a), 0); g.posa('ag%d' % l, placa([(-w_ * 0.5, -0.6), (w_ * 0.5, -0.6), (w_ * 0.6, l * 0.6), (w_ * 1.5, l * 0.68), (0, l), (-w_ * 1.5, l * 0.68), (-w_ * 0.6, l * 0.6)], 0.16, e + T @ A(0, 0, 0.85), base(d, T @ A(0, 0, 1)), r=0.03), NEG, w=0.35, res=0.06)
    g.posa('eix', ovoide(e + T @ A(0, 0, 1.0), (0.5, 0.5, 0.25), T), OR, w=0.5, brill=0.5, res=0.07)
    # ales de fusta: braços en gerra, o obertes de ràbia
    for s in (-1, 1):
        for i in range(4):
            a = np.radians((-62 - 9 * i) if v == 0 else (34 - 24 * i)); p = h(6.0 * s, 8.6 - 0.9 * i, 0.8); d = T @ A(np.cos(a) * s, np.sin(a), 0.12); L = (5.8 - 0.5 * i) if v == 0 else (8.4 - 0.9 * i); g.posa('ala%d%d' % (s, i), placa([(-0.75, 0), (0.75, 0), (1.15, L * 0.55), (0.75, L * 0.9), (0, L), (-0.75, L * 0.9), (-1.15, L * 0.55)], 0.4, p + A(0, 0, -0.3 * i), base(d, (0, 0.05, 1)), r=0.12, suau=True), (FUS3, FUS)[i % 2], w=0.85, res=0.12); g.raya([p + A(0, 0, 0.45 - 0.3 * i) + d * L * k for k in np.linspace(0.2, 0.8, 6)], 0.22, marge=0.6)
        g.posa('esp%d' % s, ovoide(h(6.0 * s, 8.4, 0.8), (1.3, 1.9, 1.7), T), FUS2, w=0.85, res=0.12)
    c = h(0, 11.8, 3.9)
    if v == 0:
        for s in (-1, 1): Bp = T @ rot((0, 1, 0), 0); g.posa('por%d' % s, treu(placa([(0.12 * s, -2.35), (2.4 * s, -2.35), (2.4 * s, 1.0), (1.65 * s, 2.5), (0.12 * s, 3.2)][::s], 0.3, c, Bp, r=0.06), ovoide(c + T @ A(1.25 * s, 0.55, 0), (0.85, 0.6, 1.0), T @ rot((0, 0, 1), 16 * s))), '#8c3a30', w=0.8, res=0.09); g.posa('ull%d' % s, ovoide(c + T @ A(1.25 * s, 0.55, -0.6), (0.95, 0.7, 0.2), T), '#ffc23a', w=0, emet=1, res=0.07); g.posa('nin%d' % s, ovoide(c + T @ A(1.25 * s + 0.15, 0.5, -0.35), (0.24, 0.42, 0.15), T), '#2a120a', w=0, emet=1, res=0.05); g.glow(c + T @ A(1.25 * s, 0.55, 0.6), 2.2, '#ff9a2a', 0.45)
        g.posa('pany', esfera(c + T @ A(0.32, -0.6, 0.4), 0.26), OR, w=0.45, brill=0.5, res=0.07)
    else:
        for s in (-1, 1): Bp = T @ rot((0, 1, 0), -104 * s); q = c + T @ A(2.5 * s, 0, 0.1); g.posa('por%d' % s, placa([(-0.05 * s, -2.35), (-2.3 * s, -2.35), (-2.3 * s, 3.2), (-1.6 * s, 2.5), (-0.05 * s, 1.0)][::-s], 0.3, q, Bp, r=0.06), '#8c3a30', w=0.85, res=0.09)
        a_ = c + T @ A(0, 0.2, -1.6); b_ = A(8.6, 25.6, 11.6); L = np.linspace(0, 1, 120); d = b_ - a_; d /= np.linalg.norm(d); B = base(d, (0, 1, 0.2)); g.posa('molla', tubm(np.array([a_ + (b_ - a_) * t + A(0, 1.4 * np.sin(np.pi * t), 0) + B @ A(np.cos(t * 44) * 1.25, 0, np.sin(t * 44) * 1.25) for t in L]), 0.30, 8), FE, w=0.6, brill=0.5)
        # l'ocell: tot os i fúria
        o2 = b_ + A(0.6, 0.6, 1.0); D = A(0.72, -0.08, 0.68); D /= np.linalg.norm(D); Bo = base((0, 1, 0.1), D); u = lambda *k: o2 + Bo @ A(*k); cr = treu(U(ovoide(u(0, 0.6, 0), (2.5, 2.4, 2.9), Bo), con(u(0, 0.3, 2.0), u(0, 0.1, 3.6), 1.5, 1.1), k=0.7), *[ovoide(u(1.75 * s, 0.9, 1.2), (1.1, 0.95, 1.0), Bo) for s in (-1, 1)], k=0.2); g.posa('ocr', cr, OS, w=1.0, res=0.11, rev=NEG, pell=taques(OS, '#a4917a', 1.8, 0.26, 4, 0.1))
        g.posa('oci', ovoide(u(0, 0.8, 1.0), (1.75, 0.95, 0.95), Bo), NEG, w=0, pla=1, res=0.1); [g.posa('ou%d' % s, ovoide(u(1.95 * s, 0.9, 1.25), (0.35, 0.55, 0.55), Bo), '#ffb03a', w=0, emet=1, res=0.06) for s in (-1, 1)]; g.glow(u(-2.2, 0.9, 1.6), 2.6, '#ff9a2a', 0.5)
        g.posa('bs', U(con(u(0, 0.7, 2.8), u(0, 0.5, 6.6), 1.05, 0.18), k=0), OCR, w=0.9, brill=0.35, res=0.1); g.posa('bi', con(u(0, -0.8, 2.2), u(0, -2.7, 5.6), 0.85, 0.14), OCR, w=0.9, brill=0.35, res=0.1); g.posa('lle', con(u(0, -0.2, 2.6), u(0, -0.9, 5.2), 0.42, 0.12), '#b03a3a', w=0.55, res=0.08)
        for i, (x, a) in enumerate(((-0.5, 24), (0, 4), (0.5, -16))): r_ = np.radians(a); g.posa('cre%d' % i, con(u(x, 2.6, -0.4), u(x + 0.4 * x, 2.6 + 3.4 * np.cos(r_), -1.4 - 1.2 * i * 0.3 - 2.2 * np.sin(r_ + 0.6)), 0.62, 0.08), '#8c3a30', w=0.75, res=0.1)
        for s in (-1, 1): [g.posa('oa%d%d' % (s, i), con(u(1.6 * s, -1.6, -1.4), u((3.4 + 0.7 * i) * s, -0.6 + 1.5 * i, -3.6 - 0.2 * i), 0.55, 0.12), '#8c3a30' if i % 2 else '#a5483a', w=0.7, res=0.1) for i in range(3)]
        g.posa('oc', ovoide(u(0, -1.9, -1.3), (1.6, 1.5, 1.8), Bo), '#8c3a30', w=0.9, res=0.11)
    return g

NOMS = {'cucut': 0, 'cucut_fora': 1}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
