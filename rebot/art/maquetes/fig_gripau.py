# El Gripau: fa cinquanta anys que canta cada nit per una granota que no ha vingut mai. Encara duu la flor.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-27, cap=8); VERD, VERD2, PAN, OR, SAC = '#6f7f45', '#4c5a34', '#b7ae7f', '#e9b23a', '#c8c37c'
    cos = U(ovoide((0, 7.6, -0.6), (9.0, 7.6, 8.2)), ovoide((0, 14.6, 0.6), (8.2, 4.8, 6.8)), k=3.2); cos = U(cos, *[ovoide((4.6 * s, 18.8, 1.8), (2.9, 2.5, 2.9)) for s in (-1, 1)], k=1.4); cos = treu(cos, pla((0, 0.1, 0), (0, 1, 0)), k=0.3)
    pell = lambda V, N: (lambda t, u: (hexa(VERD) * (1 - u) + hexa(VERD2) * u) * (1 - t) + hexa(PAN) * t)(st(0.42, 0.62, N[:, 2] - np.abs(V[:, 0]) * 0.035 - np.maximum(V[:, 1] - 11.4, 0) * 0.4 + 0.1 * soroll3(V / 1.5, 5))[:, None], st(0.15, 0.4, soroll3(V / 2.4, 8))[:, None]); g.posa('cos', rugos(cos, 0.12, 1.6, 4), VERD, w=1.15, res=0.2, brill=0.3, pell=pell)
    # sac del coll, inflat de cançó
    sc = ovoide((0.2, 9.2, 6.4), (5.6, 4.6, 4.4)); g.posa('sac', sc, SAC, w=0.95, res=0.16, brill=0.5, pell=lambda V, N: hexa('#a8a35e') + (hexa('#ecebae') - hexa('#a8a35e')) * st(-0.1, 0.8, N[:, 2])[:, None])
    for a in (-52, -24, 6, 34): g.raya([toca(sc, (0.2 + np.sin(np.radians(a)) * 5.4 * np.sin(t), 9.2 + 4.4 * np.cos(t), 0), (0, 0, -1))[0] for t in np.linspace(0.45, 1.5, 9)], 0.22, marge=0.6)
    g.glow((0.2, 9.4, 10.5), 6.5, '#dfe67a', 0.26)
    # boca avall, de cantant trist
    f = lambda x, y: toca(cos, (x, y, 0), (0, 0, -1))[0]; g.raya([f(x, 14.5 - 0.020 * x * x + 0.35 * np.cos(x * 0.9)) for x in np.linspace(-7.3, 7.3, 34)], 0.75, marge=0.7); [g.raya([f(7.2 * s, 13.9), f(7.5 * s, 13.1), f(7.0 * s, 12.4)], 0.42, marge=0.7) for s in (-1, 1)]; [q.update(darrere=1 + [p['nom'] for p in g.P].index('cos')) for q in g.T[-3:]];  # la boca és del cos, no del sac: quan s'infla no se l'emporta
    [g.posa('nar%d' % s, ovoide(f(0.75 * s, 16.4), (0.28, 0.2, 0.2)), '#23281a', w=0, pla=1, res=0.06) for s in (-1, 1)]
    # ulls grossos i mig tancats
    for s in (-1, 1):
        p, n = toca(cos, (4.6 * s, 19.0, 0), (0, 0, -1)); n = n + A(0.15 * s, 0.05, 0.4); B = base((0, 1, 0), n); e = p - B @ A(0, 0, 1.2); g.posa('ull%d' % s, esfera(e, 2.15), OR, w=0.85, res=0.12, brill=0.5, omb=0.6, pell=lambda V, N, e=e, B=B: hexa('#f0c04a') + (hexa('#b8691e') - hexa('#f0c04a')) * st(0.9, 2.0, np.hypot(*((V - e) @ B)[:, :2].T))[:, None]); g.posa('nin%d' % s, ovoide(e + B @ A(-0.1, -0.35, 1.95), (1.15, 0.42, 0.3), B), '#14130c', w=0, pla=1, omb=0, res=0.07)
        g.posa('parp%d' % s, comu(esfera(e, 2.5), pla(e + B @ A(0, 0.55 if s > 0 else 0.25, 0), B @ rot((0, 0, 1), -16 * s) @ A(0, -1, 0))), VERD, w=0.95, res=0.11); g.posa('bossa%d' % s, comu(esfera(e, 2.4), pla(e + B @ A(0, -1.35, 0), B @ A(0, 1, 0))), VERD2, w=0.7, res=0.11)
    R = np.random.default_rng(9)
    for i in range(30):
        a = R.uniform(-3.1, 3.1); y = R.uniform(7, 18.5); p, n = toca(cos, (0, y, 0), (-np.sin(a), 0, -np.cos(a)))
        if n[2] > 0.72 and y < 15.5: continue
        r = R.uniform(0.4, 1.0); g.posa('ber%d' % i, ovoide(p - n * 0.15, (r, r, r * 0.7), base((0, 1, 0), n)), '#8b9a58' if i % 2 else VERD2, w=0.55, res=0.12, brill=0.4)
    # potes del darrere plegades
    for s in (-1, 1):
        g.posa('cuixa%d' % s, ovoide((8.3 * s, 4.8, 0.4), (3.2, 4.7, 4.6), rot((1, 0, 0), -18)), VERD, w=1.0, res=0.18, brill=0.25, pell=taques(VERD, VERD2, 2.2, 0.2, 8, 0.12)); q = A(7.4 * s, 0, 3.4); Q = rot((0, 1, 0), 26 * s); g.posa('peu%d' % s, U(con(q + A(0, 0.8, -1), q + Q @ A(0, 0.65, 2.4), 1.1, 0.95), k=0), VERD, w=0.85, res=0.13)
        for k in (-1.5, -0.5, 0.5, 1.5): dit(g, 'dt%d%d' % (s, k * 2), [q + Q @ A(0.5 * k, 0.6, 2.2), q + Q @ A(1.05 * k, 0.65, 4.0), q + Q @ A(1.5 * k, 0.35, 5.6)], 0.42, 0.4, VERD2, w=0.7)
    # mà al cor
    sh, co, wr = A(-7.0, 12.0, 2.2), A(-9.6, 7.2, 4.6), A(-6.2, 7.0, 9.0); g.posa('br1', tub([sh, co, wr], [1.9, 1.5, 1.15], k=0.6), VERD, w=0.95, brill=0.25); ma(g, 'ma1', wr, (0.86, 0.34, 0.36), (-0.25, 0.1, 1), VERD, 0.95, corb=0.3, sep=17, dits=4, polze=-1, w=0.8)
    # la flor, pansida
    m = A(8.6, 9.2, 8.0); d = A(-0.04, 1, 0.10); d /= np.linalg.norm(d); sh, co = A(7.0, 12.0, 2.2), A(10.6, 7.6, 3.6); g.posa('tija', tubm(corba([m - d * 4.6, m, m + d * 5.4, m + d * 8.8 + A(1.2, -0.2, 0.3), m + d * 9.0 + A(2.7, -1.4, 0.5)], pas=8), 0.36, 9), '#5c7a3e', w=0.7); c1 = puny(g, 'ma2', m, d, m - co, VERD, 0.34, 0.95, dits=3, w=0.8); g.posa('br2', tub([sh, co, c1], [1.9, 1.5, 1.1], k=0.6), VERD, w=0.95, brill=0.25)
    o = m + d * 9.0 + A(2.8, -1.6, 0.5); D = A(0.35, -0.9, 0.2); D /= np.linalg.norm(D); Bf = base(D, (0, 0, 1))
    for i in range(9): a = i * 2 * np.pi / 9; e = Bf @ A(np.sin(a), 0, np.cos(a)); fulla(g, 'pet%d' % i, [o, o + e * 1.4 + D * 1.0, o + e * 2.3 + D * 2.6, o + e * 2.2 + D * 4.0 + A(0, -0.5, 0)], 0.85, '#d9cfe4' if i % 2 else '#c3b0d6', np.cross(D, e), rev='#a893c2', plec=0.3, nervi=0.14, forma=((0, 0.35), (0.4, 1.0), (0.8, 0.7), (1, 0.05)), w=0.65)
    g.posa('petal', ovoide((11.4, 0.35, 9.0), (1.1, 0.16, 0.7), rot((0, 1, 0), 30)), '#c3b0d6', w=0.6, res=0.08); return g

NOMS = {'gripau': 0}
if __name__ == '__main__': fes().fes('gripau')
