# La Garsa: tot el que brilla és seu, i el que no, també. Ha buidat més d'una tomba abans que tu hi arribessis: en porta el
# medalló al coll i un anell a la pota. Vola amb la bossa penjada del bec i, de tant en tant, es posa a terra a comptar què
# s'emporta: hi planta la pota a sobre, en treu una moneda i et mira de reüll, amb un sol ull, per saber si corres prou.
from peces import *
from mira import Figura, hexa, st

NE, NE2, BLAU, VERD, BLANC, BEC, POTA, CU, OR, OR2 = '#262433', '#3b3850', '#2d4f72', '#2a5a50', '#e8e2d2', '#3d383c', '#4a4248', '#8a5a3c', '#e2b04a', '#a8742c'
PLOMA = ((0, 0.42), (0.12, 0.8), (0.5, 1.0), (0.82, 0.86), (0.95, 0.55), (1, 0.2))
PUNTA = ((0, 0.4), (0.15, 0.78), (0.55, 1.0), (0.8, 0.8), (1, 0.06))
MONEDA = [(0, -0.2), (1.18, -0.2), (1.32, 0), (1.18, 0.2), (0, 0.2)]


def bossa(g, p, B, k=1.0, gir=0.0):
    """La bossa de cuir, plena, amb el coll arrugat i dues monedes que treuen el nas."""
    T = B @ rot((0, 0, 1), gir); q = lambda *v: np.asarray(p, float) + T @ (A(*v) * k)
    s = U(ovoide(q(0, -3.3, 0), (3.3 * k, 3.0 * k, 3.0 * k), T), con(q(0, -1.2, 0), q(0, 0.6, 0), 1.9 * k, 1.05 * k), k=1.0 * k)
    g.posa('bossa', rugos(s, 0.12 * k, 1.1, 4), CU, w=1.0, res=0.11, pell=taques('#8f5a3c', '#5a3524', 1.6, 0.26, 4))
    n = 30; a = np.linspace(0, 2 * np.pi, n + 1)
    G = np.stack([np.stack([q(np.sin(t) * R, y, np.cos(t) * R) for y, R in ((0.5, 1.0), (1.2, 1.25 + 0.2 * np.cos(6 * t)), (2.0, 1.75 + 0.4 * np.cos(6 * t)))]) for t in a[::-1]])
    g.posa('bcoll', graella(G), CU, w=0.85, rev='#2c1710')
    corda(g, 'bcord', np.array([q(1.2 * np.sin(t), 0.6, 1.2 * np.cos(t)) for t in np.linspace(0, 2 * np.pi, 26)]), 0.3 * k, '#d8c08c', w=0.55)
    for i, (x, y, z, r_) in enumerate(((0.5, 1.9, 0.7, 24), (-0.7, 1.7, 0.2, -30))):
        g.posa('bmon%d' % i, torn(MONEDA, q(x, y, z), T @ rot((0, 0, 1), r_) @ rot((1, 0, 0), 70)), OR, w=0.55, brill=0.6, res=0.07, emet=0.25)
    g.raya([q(-2.2, -1.6, 2.0), q(-2.7, -3.4, 2.1), q(-2.2, -5.0, 1.9)], 0.24, marge=0.6); g.raya([q(1.4, -1.4, 2.6), q(1.9, -3.0, 2.6)], 0.22, marge=0.6)
    g.glow(q(0, 1.8, 0.8), 3.2 * k, '#ffc04a', 0.5)
    return q


def cap_(g, c, T, obert=0.0):
    """El cap: negre blavós, bec fort i un ull d'ambre que no perd res de vista. obert: quant bada el bec."""
    h = lambda *v: np.asarray(c, float) + T @ A(*v)
    s = ovoide(h(0, 0, 0), (4.7, 4.5, 4.9), T)
    g.posa('cap', rugos(s, 0.1, 0.9, 5), NE, w=1.0, res=0.13, pell=taques(NE, NE2, 1.5, 0.3, 5, 0.2, (1, 0.4, 1)))
    g.posa('bec1', con(h(0, 0.3, 3.6), h(0, -0.5, 10.6), 1.75, 0.16), BEC, w=0.95, res=0.09, brill=0.35)
    g.posa('bec2', con(h(0, -1.1 - 0.2 * obert, 3.4), h(0, -2.0 - 0.9 * obert, 8.8), 1.25, 0.14), '#2e2a2e', w=0.85, res=0.09, brill=0.25)
    g.raya([h(0.9, 0.1, 5.0), h(0.55, -0.25, 8.0)], 0.22, marge=0.5)
    for s_ in (-1, 1):
        e = h(3.25 * s_, 1.0, 2.7)
        g.posa('ull%d' % s_, esfera(e, 1.0), '#ffc24a', w=0.5, emet=1, res=0.06); g.posa('nin%d' % s_, esfera(e + T @ A(0.5 * s_, 0.0, 0.62), 0.5), '#120e14', w=0, emet=1, res=0.05)
        # la cella baixa: mira de reüll
        g.posa('cella%d' % s_, ovoide(e + T @ A(0.25 * s_, 0.95, 0.1), (1.25, 0.6, 1.3), T @ rot((1, 0, 0), -22)), NE, w=0.6, res=0.07)
        g.glow(e + T @ A(0.4 * s_, 0, 0.6), 2.2, '#ffb03a', 0.42)
    # tres plomes eriçades al clatell
    for i, x in enumerate((-1.1, 0, 1.1)):
        g.posa('cresta%d' % i, con(h(x, 3.2, -2.6), h(x * 1.5, 5.2, -4.8 + 0.4 * abs(x)), 0.85, 0.1), NE2 if i == 1 else NE, w=0.75, res=0.09)
    return h, s


def pota(g, s, B, a, k, t, obertes=False, anell=False, urpes=None):
    """Una pota: cuixa amb ploma, tars amb escates i quatre dits. urpes: cap on s'arrapen (si agafa alguna cosa)."""
    g.posa('cuixa%d' % s, con(a, k, 1.75, 0.95), NE, w=0.85, res=0.11)
    P = np.array([k + (t - k) * u for u in np.linspace(0, 1, 12)]); g.posa('tars%d' % s, tubm(P, np.linspace(0.62, 0.52, 12), 9), POTA, w=0.8); anells(g, P, np.linspace(0.62, 0.52, 12), 2, 0.2, ini=2, fi=1)
    if anell: g.posa('anell%d' % s, anella(P[6], 0.78, 0.26, P[7] - P[5]), OR, w=0.5, brill=0.7, emet=0.3); g.glow(P[6], 1.6, '#ffc04a', 0.4)
    Q = B @ rot((0, 1, 0), 16 * s)
    for j, an in enumerate((-36, 0, 36, 180)):
        e = Q @ rot((0, 1, 0), an) @ A(0, 0, 1); L = 2.9 if j < 3 else 1.7
        if urpes is not None: mig, fi = t + e * L * 0.55 + A(0, 0.3, 0), t + e * L * 0.95 + np.asarray(urpes, float)
        else: mig, fi = t + e * L * 0.55 + A(0, 0.25 if not obertes else -0.2, 0), t + e * L + A(0, -0.5 if not obertes else -1.5, 0)
        dit(g, 'dit%d%d' % (s, j), [t, mig, fi], 0.5, 0.3, POTA, '#1c171b', w=0.65, ku=1.9)


def medallo(g, tot, q, B, y0, cau, enrere=0.0):
    """La cadena del coll i el medalló, amb una pedra que fa llum: el que va treure d'una tomba."""
    P = []
    for t in np.linspace(0, 2 * np.pi, 40):
        r = B @ A(np.sin(t), 0, np.cos(t)); p, n = toca(tot, q(0, y0 - cau * np.cos(t), 1.2), -r, 14.0); P.append(p + n * 0.3)
    P = np.array(P); cadena(g, 'cad', P, OR, 0.72, w=0.45, gruix=0.24)
    p0 = P[2]; n0 = toca(tot, p0, -(B @ A(np.sin(0.32), 0, np.cos(0.32))), 6.0)[1]; c = p0 + A(0, -1.7, 0) + n0 * (0.5 + enrere) + B @ A(0, 0, -enrere)
    T = base(n0, (0, 1, 0)) @ rot((1, 0, 0), 90)
    g.posa('med', torn([(0, -0.26), (1.45, -0.26), (1.62, 0), (1.45, 0.26), (0, 0.26)], c, T), OR, w=0.6, brill=0.7, res=0.07, emet=0.2)
    g.posa('pedra', esfera(c + n0 * 0.3, 0.82), '#ff6a55', w=0.35, emet=1, res=0.06); g.glow(c + n0 * 0.4, 3.0, '#ff5a3a', 0.55)
    g.raya([p0 + n0 * 0.3, c + A(0, 1.2, 0) + n0 * 0.2], 0.2, marge=0.4)


def fes(v=0):
    vol = v == 1
    g = Figura(gir=-13, cap=6) if not vol else Figura(gir=-13, cap=6, U=64, y0=50)
    B = rot((0, 1, 0), 34 if not vol else 18)   # de tres quarts, amb el bec cap a la dreta
    o = A(-2.0, 0, 0) if not vol else A(0, 9.5, 0)
    q = lambda *p: o + B @ A(*p)
    # la cua: llarga, verd fosc. A terra la porta aixecada; volant, oberta en ventall
    arrel = q(0, 7.4, -5.2)
    n = 5 if not vol else 7
    for i in range(n):
        u = (i - (n - 1) / 2) / ((n - 1) / 2); L = 20.5 - 4.0 * abs(u)
        if not vol: fi = q(u * 0.9, 13.4 + u * 3.4 - 0.8 * abs(u), -22.6 + 3.0 * abs(u)); mig = (arrel + fi) / 2 + B @ A(u * 0.3, -1.0 + 0.5 * u, 0); cs = B @ A(-0.35, 1, 0.1)
        else: fi = q(u * 6.2, 7.4 - L * 0.92 + 2.0 * abs(u), -5.2 - L * 0.42); mig = (arrel + fi) / 2 + B @ A(u * 0.5, 0.9, 0.6); cs = B @ A(1, 0.1, 0)
        fulla(g, 'cua%d' % i, [arrel + B @ (A(u * 0.5, 0, 0) if vol else A(0, u * 0.7, 0)), mig, fi], 1.9 if not vol else 1.75, (VERD if i % 2 else '#22443e') if vol else ('#34806f' if i % 2 else '#2a6257'), cs, rev='#1d3a35', plec=0.18, nervi=0.2, forma=PLOMA, w=0.85, omb=1.0 if vol else 0.4)
    # el cos: pit enfora, i la panxa i les espatlles blanques
    Tc = B @ rot((1, 0, 0), -26 if not vol else -44)
    cos = ovoide(q(0, 11.6, 0), (5.7, 7.3, 6.4), Tc)
    g.posa('cos', rugos(cos, 0.12, 0.9, 4), NE, w=1.05, res=0.14, pell=taques(NE, NE2, 1.6, 0.3, 4, 0.2, (1, 0.5, 1)))
    g.posa('panxa', rugos(ovoide(q(0, 9.3, 2.7), (4.7, 5.0, 4.4), Tc), 0.14, 0.8, 7), BLANC, w=0.55, res=0.13, pell=taques(BLANC, '#cfc8b6', 1.3, 0.3, 7, 0.24, (1, 0.5, 1)))
    R = np.random.default_rng(5)
    for i in range(9):
        a = R.uniform(-1.2, 1.2); y = R.uniform(11.0, 13.2); p = q(np.sin(a) * 4.5, y, 2.4 + np.cos(a) * 3.4); g.posa('floc%d' % i, con(p, p + B @ A(np.sin(a) * 0.9, -2.2, 0.9), 1.0, 0.08), NE2 if i % 3 else NE, w=0.6, res=0.11)
    # les potes: a terra, la de darrere trepitja la bossa; volant, les porta plegades
    sac = q(3.1, 5.3, 9.4)
    if not vol:
        pota(g, -1, B, q(-2.5, 5.8, 0.6), q(-2.7, 3.2, 1.5), q(-2.8, 0.55, 1.2), anell=True)
        pota(g, 1, B, q(2.5, 5.9, 0.8), q(2.9, 5.7, 4.2), q(3.0, 5.0, 7.5), urpes=B @ A(0, -1.5, 0.3))
    else:
        for s in (-1, 1): pota(g, s, B, q(2.4 * s, 6.0, 1.0), q(3.0 * s, 4.0, 3.4), q(2.6 * s, 2.2, 5.6), obertes=True, anell=s < 0)
    # les ales
    for s in (-1, 1):
        if not vol:
            esp = q(5.3 * s, 15.2, 0.6); punta = q(3.4 * s, 4.4, -10.4)
            for i in range(4):
                e = punta + B @ A(0.7 * s * i, 2.3 * i, 1.4 * i + 0.2); m = (esp + e) / 2 + B @ A(2.6 * s, 0.4, -0.6)
                fulla(g, 'rem%d%d' % (s, i), [esp + B @ A(0.5 * s, -1.2 * i, 0), m, e], 2.3, '#3a6a96' if i % 2 == 0 else '#2d527a', B @ A(0.25 * s, 0.6, 1), rev=NE, plec=0.14, nervi=0.2, forma=PLOMA, w=0.85, grup='ala%d' % s, omb=0.5)
            g.posa('espat%d' % s, rugos(ovoide(esp + B @ A(0.35 * s, -1.5, -0.4), (1.7, 3.0, 2.9), B @ rot((1, 0, 0), -30)), 0.1, 0.8, 3), BLANC, w=0.7, res=0.11, pell=taques(BLANC, '#cfc8b6', 1.2, 0.3, 3, 0.24))
        else:
            # ales curtes i rodones, de garsa: cobertores blaves, i les primàries blanques amb la punta fosca
            esp = q(4.6 * s, 16.0, -0.4); colze = q(9.6 * s, 20.6, -1.8); can = q(15.4 * s, 22.6, -1.2)
            g.posa('bras%d' % s, tubm(corba([esp, colze, can], pas=8), np.linspace(2.1, 1.0, 17), 10), NE, w=0.95, grup='ala%d' % s)
            for i in range(6):
                a = esp + (colze - esp) * (i / 2.6) if i < 3 else colze + (can - colze) * ((i - 3) / 3.2)
                d = B @ A((0.1 + 0.16 * i) * s, -1, -0.2); d /= np.linalg.norm(d); L = 10.6 + 0.8 * i
                fulla(g, 'sec%d%d' % (s, i), [a, a + d * L * 0.5 + B @ A(0.5 * s, 0, 0.7), a + d * L], 2.1, BLAU if i % 2 else '#27435f', B @ A(1 * s, 0.1, 0.5), rev=NE, plec=0.12, nervi=0.2, forma=PLOMA, w=0.85, grup='ala%d' % s)
            for i in range(6):
                an = np.radians(-58 + 25 * i); d = B @ A(np.cos(an) * s, np.sin(an), -0.12); L = 12.4 - 0.8 * abs(i - 3)
                a = can + B @ A(-0.4 * s * (5 - i) * 0.3, -0.2 * (5 - i), 0); cs = B @ A(-np.sin(an) * s, np.cos(an), 0.4)
                fulla(g, 'pri%d%d' % (s, i), [a, a + d * L * 0.5 + B @ A(0, 0.5, 0.6), a + d * L], 1.75, BLANC, cs, rev='#bdb6a4', plec=0.12, nervi=0.18, forma=PUNTA, w=0.85, grup='ala%d' % s)
                fulla(g, 'prp%d%d' % (s, i), [a + d * L * 0.7 + B @ A(0, 0, 0.15), a + d * L * 0.86 + B @ A(0, 0, 0.2), a + d * L * 1.02 + B @ A(0, 0, 0.15)], 1.5, NE, cs, rev=NE, plec=0.12, nervi=0, forma=((0, 0.75), (0.5, 1.0), (1, 0.08)), w=0.6, grup='ala%d' % s)
            g.posa('espat%d' % s, rugos(ovoide(esp + B @ A(1.6 * s, 0.6, 0.2), (3.4, 2.6, 2.6), B @ rot((0, 0, 1), 34 * s)), 0.1, 0.8, 3), BLANC, w=0.7, res=0.11, pell=taques(BLANC, '#cfc8b6', 1.2, 0.3, 3, 0.24))
    # el cap, tort: un ull per a tu i l'altre per al botí
    Th = B @ rot((0, 1, 0), 10 if not vol else 22) @ rot((0, 0, 1), -13 if not vol else 9) @ rot((1, 0, 0), 12 if not vol else 16)
    c = q(0.2, 20.6, 2.7) if not vol else q(0.1, 19.6, 5.0)
    h, cap = cap_(g, c, Th, obert=0.0 if vol else 1.0)
    coll = ovoide((c + q(0, 14.6, 1.2)) / 2, (3.9, 3.6, 4.0), B)
    g.posa('coll', rugos(coll, 0.1, 0.9, 8), NE, w=0.7, res=0.13)
    medallo(g, U(cos, coll, cap, k=0.9), q, B, 16.1 if not vol else 15.7, 1.7, enrere=0.0 if not vol else 0.4)
    if not vol:
        # la bossa a terra, sota la pota, i una moneda al bec: l'està comptant
        bossa(g, sac, rot((0, 1, 0), 20), 0.86, gir=7)
        m = h(0, -1.6, 9.7); Tm = Th @ rot((0, 1, 0), -38) @ rot((0, 0, 1), 90); g.posa('moneda', torn([(0, -0.22), (1.5, -0.22), (1.66, 0), (1.5, 0.22), (0, 0.22)], m, Tm), OR, w=0.75, brill=0.8, res=0.06, emet=0.12)
        g.posa('moneda2', torn([(0.95, 0.2), (1.08, 0.3), (1.2, 0.2)], m, Tm), OR2, w=0.3, res=0.05, emet=0.1); g.glow(m, 2.6, '#ffc04a', 0.3)
    else:
        # volant, la bossa penja del bec pel cordó
        bec = h(0.1, -0.9, 7.6); cau = bec + A(-2.4, -7.4, -0.6)
        for i, (x, dx, dz) in enumerate(((0.9, -0.6, 0.2), (-0.9, -1.2, -0.1))):
            corda(g, 'cordo%d' % i, corba([bec + Th @ A(x, 0.1, 0), bec + A(0.5 * np.sign(x) - 0.1, -1.5, 0.2), (bec + cau) / 2 + A(dx, 0, dz), cau + A(-0.15 * i, 1.0, -0.1 * i)], pas=8), 0.3, '#d8c08c', w=0.55)
        bossa(g, cau - A(0, 1.0, 0), rot((0, 1, 0), 20), 1.0, gir=16)
    return g


NOMS = {'garsa': 0, 'garsa_a': 1}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
