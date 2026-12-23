# La Vetlladora: és una espelma i es va gastant. Apaga els llums dels altres perquè el seu duri una nit més. Avui en té l'últim a la mà i li sap greu.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    g = Figura(gir=-28, cap=7); CERA, CERA2, ROBA, ROBA2, LLAU, TEAL = '#d9c8ae', '#b99f80', '#4a4150', '#5b4d5c', '#9a7a45', '#74e8de'
    # --- vestit llarg, el pes a un costat
    cos = U(con((-1.6, 1, 0), (-1.2, 11, 0.2), 2.6, 2.3), con((-1.2, 11, 0.2), (0.4, 18.0, 0), 1.9, 2.2), ovoide((0.4, 18.5, 0), (3.1, 1.9, 2.2)), k=1.4)
    G = vestit(cos, 18.8, 0.3, (2.7, 2.0), (6.8, 5.8), (0.4, 0), (-2.6, -0.9), 0.85, 8, vent=(-8, 0, -1), s=6, corba_=1.9); g.posa('roba', graella(esparraca(fina(G, 4, True), 0.1, 11, 5, True), True), ROBA, rev='#17141c', w=1.05, plec=0.34)
    G = vestit(cos.infla(0.45), 20.4, 15.2, (1.5, 1.4), (5.0, 4.2), (0.5, 0.1), (0.2, 0.2), 0.4, 7, nv=14, s=3, passos=140, vent=(-3, 0, 0)); g.posa('capeta', graella(esparraca(fina(G, 4, True), 0.34, 9, 8, True), True), ROBA2, rev='#17141c', w=0.9, plec=0.4)
    g.posa('coll', torn([(1.25, -1.2), (2.0, -1.2), (1.75, 0.3), (2.15, 1.5), (1.85, 1.6), (1.2, 0.4)], (0.55, 20.4, 0.1), rot((0, 0, 1), -5)), ROBA2, w=0.8, res=0.13)
    # --- cap: una espelma amb cara
    c = A(1.2, 24.6, 0.9); T = rot((0, 0, 1), -12) @ rot((0, 1, 0), -7) @ rot((1, 0, 0), 9); q = lambda *v: c + T @ A(*v); fl = q(0.1, 6.6, -0.2)
    calor = lambda base_, a=0.75: lambda V, N: (lambda t: hexa(base_) * (1 - t) + np.array([0.99, 0.76, 0.50]) * t)(a * st(8.4, 2.4, np.linalg.norm(V - fl, axis=1))[:, None])
    cara = U(ovoide(c, (2.9, 3.4, 2.8), T), con(q(0, -1.3, 0.9), q(0, -3.35, 1.8), 1.75, 0.55), k=1.2); nas = U(cara, con(q(0, 0.35, 2.5), q(0, -0.95, 3.25), 0.24, 0.36), k=0.5)
    f = lambda x, y: toca(cara, q(x, y, 0), T @ A(0, 0, -1))[0]; ue = [f(1.25 * s, 0.05) for s in (-1, 1)]
    def pell(V, N):
        C = calor(CERA)(V, N); d = np.minimum(*[np.hypot(np.linalg.norm((V - u) @ T[:, :1], axis=1) * 0.8, np.linalg.norm((V - u) @ T[:, 1:2], axis=1) * 1.25) for u in ue]); t = 0.55 * st(1.25, 0.45, d)[:, None]; return C * (1 - t) + hexa('#7d5560') * t
    g.posa('cara', nas, CERA, w=0.9, res=0.12, pell=pell, omb=0.6)
    for s in (-1, 1):
        x = 1.25 * s; g.raya([f(x + a, 0.05 + b) for a, b in ((-0.85, 0.28), (-0.5, -0.08), (0.0, -0.24), (0.5, -0.1), (0.88, 0.24))], 0.5, marge=0.6)
        for a in (-0.5, 0.02, 0.52): g.raya([f(x + a, -0.16), f(x + a * 1.35, -0.62)], 0.22, marge=0.6)
        g.raya([f(x + a, b) for a, b in ((-0.8 if s > 0 else 0.8, 1.55), (0.0, 1.45), (0.85 if s > 0 else -0.85, 0.95))], 0.26, marge=0.6)
    g.raya([f(-0.5, -2.12), f(0.0, -2.02), f(0.5, -2.2)], 0.36, marge=0.6); g.raya([f(-0.2, -2.55), f(0.22, -2.55)], 0.2, marge=0.6)
    g.posa('llagr', tub([f(1.4, -0.3), f(1.55, -1.0), f(1.5, -1.6)], [0.1, 0.13, 0.24], k=0.1), '#efe2ca', w=0.3, res=0.06, brill=0.4)
    g.posa('copa', torn([(0, 2.4), (2.5, 2.4), (2.2, 3.3), (1.95, 4.3), (2.0, 5.2), (2.2, 5.75), (1.95, 6.05), (1.6, 5.8), (1.3, 5.2), (0, 5.0)], c, T, ang=lambda a, r, y: 1 + 0.06 * np.sin(a * 4 + 1) * st(3.0, 5.0, y)), CERA, w=0.9, res=0.11, pell=calor(CERA, 0.95), omb=0.5)
    g.posa('ble', tubm(corba([q(0, 4.9, 0), q(0.05, 5.9, 0), q(0.35, 6.6, 0)], pas=6), 0.17), '#1c1518', w=0.4); flama3(g, 'fl', q(0.2, 6.0, 0.1), 5.0, k=0.92)
    for i, (a, l) in enumerate(((-62, 2.2), (-18, 1.3), (24, 2.6), (70, 1.6), (150, 2.0), (215, 2.4))): r = np.radians(a); d = A(np.sin(r), 0, np.cos(r)); g.posa('got%d' % i, tubm(corba([q(*(d * 1.9 + A(0, 5.7, 0))), q(*(d * 2.2 + A(0, 5.2, 0))), q(*(d * 2.15 + A(0, 5.5 - l, 0)))], pas=7), np.interp(np.linspace(0, 1, 15), [0, 0.3, 0.85, 1], [0.3, 0.42, 0.5, 0.2]), 10), CERA, w=0.55, pell=calor(CERA, 0.95), omb=0.5)
    # cabells de cera fosa: regalims que han anat baixant nit rere nit
    R = np.random.default_rng(21); tires = []
    for i, a in enumerate(np.linspace(46, 314, 15)):
        r = np.radians(a); d = A(np.sin(r), 0, np.cos(r)); l = 6.0 + 5.2 * abs(np.sin(i * 2.1 + 0.4)) + (2.5 if 130 < a < 235 else 0); v = A(-1.5, 0, -0.4) * R.uniform(0.3, 1.0)
        p = [q(*(d * 1.7 + A(0, 3.5, 0))), q(*(d * 3.1 + A(0, 2.1, 0))), c + d * 3.6 + A(0, -2.4, 0), c + d * 3.7 + A(0, -2.6 - l * 0.6, 0) + v * 0.5, c + d * 3.5 + A(0, -2.6 - l, 0) + v]; tires.append((p, [0.7, 0.92, 0.88, 0.72, R.uniform(0.8, 1.05)]))
    for i, (a, l) in enumerate(((-44, 6.4), (-25, 0.9), (-7, 1.5), (12, 0.7), (31, 1.3))):
        r = np.radians(a); d = A(np.sin(r), 0, np.cos(r)); p = [q(*(d * 1.75 + A(0, 3.5, 0))), q(*(d * A(2.9, 0, 2.75) + A(0, 2.35, 0)))]; n_ = max(1, int(l / 1.4)); p += [q(*(d * A(3.05, 0, 3.0) + A(0, 2.2 - l * (k + 1) / n_, 0))) for k in range(n_)]; tires.append((p, [0.6] + [0.55] * (len(p) - 2) + [0.7]))
    for k, tr in enumerate(tires): g.posa('ti%d' % k, tubm(corba(tr[0], pas=9), np.interp(np.linspace(0, 1, 9 * (len(tr[0]) - 1) + 1), np.r_[np.linspace(0, 0.93, len(tr[1])), 1.0], [*tr[1], tr[1][-1] * 0.35]), 12), CERA, w=0.7, brill=0.22, pell=calor(CERA if k % 3 else CERA2, 0.7), omb=0.75)
    # --- l'apagallums: un bastó alt amb un caputxó de llautó penjat d'un ganxo. Encara fumeja.
    e0, e1 = A(-8.0, 0.2, 5.6), A(-7.0, 29.4, 3.6); d = e1 - e0; d /= np.linalg.norm(d); m = e0 + d * 14.6; g.posa('pal', cares(con(e0, e1, 0.5, 0.42), 0.5, 0.07, 4), '#6b4e3b', w=0.8, res=0.12)
    for y in (27.0, 8.0): g.posa('viro%d' % y, torn([(0, -0.5), (0.78, -0.45), (0.86, 0), (0.78, 0.45), (0, 0.5)], e0 + d * y, base(d)), LLAU, w=0.6, brill=0.4, res=0.11)
    b = A(-13.2, 28.2, 4.2); g.posa('ganxo', tubm(corba([e1 - d * 0.6, e1 + A(0.1, 2.2, 0), e1 + A(-1.3, 4.4, 0.1), e1 + A(-3.6, 4.8, 0.3), e1 + A(-5.6, 3.2, 0.5), b + A(0, 0.3, 0)], pas=9), np.interp(np.linspace(0, 1, 46), [0, 0.5, 1], [0.62, 0.5, 0.34]), 10), LLAU, w=0.85, brill=0.4)
    g.posa('punx', tubm(corba([e1 + A(-1.0, 4.3, 0.1), e1 + A(-0.2, 5.6, 0.1), e1 + A(0.9, 6.0, 0.1)], pas=7), np.linspace(0.45, 0.1, 15), 9), LLAU, w=0.7, brill=0.4)
    Tb = rot((0, 0, 1), -9) @ rot((1, 0, 0), 4); g.posa('baula', anella(b, 0.55, 0.17, (0.4, 0, 1)), LLAU, w=0.5, brill=0.4); b = b + A(0, -0.5, 0)
    g.posa('con', torn([(0, 0.1), (0.6, 0.0), (1.05, -0.7), (1.35, -2.2), (1.9, -4.2), (2.75, -5.9), (3.15, -6.5), (2.85, -6.7), (2.35, -5.9), (1.5, -4.0), (0.8, -1.4), (0, -0.9)], b, Tb), LLAU, w=1.1, brill=0.35, res=0.13, rev='#241a16', pell=taques('#9a7a45', '#77663f', 1.8, 0.2, 3, 0.06))
    g.posa('anc', torn([(1.65, -4.25), (2.15, -4.2), (2.25, -3.9), (2.0, -3.6), (1.5, -3.6)], b, Tb), LLAU, w=0.5, brill=0.4, res=0.11)
    for k, (x, h, z, w_) in enumerate(((-1.6, 6.2, 1.2, 0.36), (0.3, 7.4, 1.6, 0.42), (1.5, 4.6, 1.0, 0.3))): g.raya([b + Tb @ A(x, -6.6, z) + A((0.35 + 0.9 * t) * np.sin(t * 6.0 + k * 1.9), -h * 0.0 - 0.2, 0) + A(0, -h * t * 0.55, 0) for t in np.linspace(0, 1, 22)], w_, c='#8d8481', marge=30)
    # mans
    sh, co = A(-2.5, 18.4, 0.2), A(-6.0, 13.6, 0.2); c1 = puny(g, 'ma1', m, d, m - co + A(0, 0.4, 0), CERA, 0.5, 0.76, ma=1, w=0.7); g.posa('man1', tub([sh, co, c1 + (co - c1) * 0.16], [1.35, 1.45, 1.85], k=0.7), ROBA, w=0.95)
    h = A(7.8, 18.6, 5.8); co = A(5.6, 14.6, 1.0); c2 = puny(g, 'ma2', h, (0.06, 1, 0), A(0.55, 0.3, 1), CERA, 0.72, 0.74, ma=-1, w=0.7); g.posa('man2', tub([(3.3, 18.4, 0.2), co, c2 + (co - c2) * 0.14], [1.35, 1.5, 1.95], k=0.7), ROBA, w=0.95)
    g.posa('esp', torn([(0, -2.1), (0.72, -2.1), (0.76, -1.6), (0.7, 1.7), (0.82, 2.1), (0.5, 2.0), (0, 1.8)], h), '#cfc3b4', w=0.7, res=0.1); g.posa('ble2', con(h + A(0, 1.8, 0), h + A(0.05, 2.7, 0), 0.1, 0.09), '#1c1518', w=0.3, res=0.06); flama3(g, 'fb', h + A(0, 2.3, 0.1), 3.4, ('#2fb9b4', '#8ff0e6', '#f0fffb'), k=0.9)
    g.fanal(q(0.6, 5.6, 1.6), '#ff9a48', 0.75, 6.5); g.fanal(h + A(0, 3.4, 0.8), TEAL, 0.8, 4.6); g.glow(q(0.3, 6.2, 0), 7.0, '#ff8a32', 0.42); g.glow(q(0.3, 5.6, 0), 3.0, '#ffd08a', 0.45); g.glow(h + A(0, 3.6, 0), 5.0, TEAL, 0.4)
    return g

NOMS = {'cera': 0}
if __name__ == '__main__': fes().fes('cera')
