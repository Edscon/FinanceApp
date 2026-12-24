# La Vetlladora: és una espelma i es va gastant. Apaga els llums dels altres perquè el seu duri una nit més. Avui en té l'últim a la mà i li sap greu.
# Dos estats: sencera i a mig consumir, quan la cera ja li arriba a terra i només l'aguanta el bastó.
from peces import *
from mira import Figura, hexa, st

def fes(v=0):
    fosa = v == 1; g = Figura(gir=-28, cap=7); CERA, CERA2, ROBA, ROBA2, LLAU, TEAL = '#d9c8ae', '#b99f80', '#4a4150', '#5b4d5c', '#9a7a45', '#74e8de'
    # --- vestit llarg, el pes a un costat
    if not fosa:
        cos = U(con((-1.6, 1, 0), (-1.2, 11, 0.2), 2.6, 2.3), con((-1.2, 11, 0.2), (0.4, 18.0, 0), 1.9, 2.2), ovoide((0.4, 18.5, 0), (3.1, 1.9, 2.2)), k=1.4)
        G = vestit(cos, 18.8, 0.3, (2.7, 2.0), (6.8, 5.8), (0.4, 0), (-2.6, -0.9), 0.85, 8, vent=(-8, 0, -1), s=6, corba_=1.9); g.posa('roba', graella(esparraca(fina(G, 4, True), 0.1, 11, 5, True), True), ROBA, rev='#17141c', w=1.05, plec=0.34)
        G = vestit(cos.infla(0.45), 20.4, 15.2, (1.5, 1.4), (5.0, 4.2), (0.5, 0.1), (0.2, 0.2), 0.4, 7, nv=14, s=3, passos=140, vent=(-3, 0, 0)); g.posa('capeta', graella(esparraca(fina(G, 4, True), 0.34, 9, 8, True), True), ROBA2, rev='#17141c', w=0.9, plec=0.4)
        g.posa('coll', torn([(1.25, -1.2), (2.0, -1.2), (1.75, 0.3), (2.15, 1.5), (1.85, 1.6), (1.2, 0.4)], (0.55, 20.4, 0.1), rot((0, 0, 1), -5)), ROBA2, w=0.8, res=0.13)
    else:   # s'ha ensorrat damunt d'ella mateixa: la roba fa bosses i s'enganxa al bassal
        cos = U(con((-1.4, 1, 0.2), (-0.8, 6.6, 0.4), 3.4, 3.0), con((-0.8, 6.6, 0.4), (1.0, 11.4, 0.8), 2.7, 2.7), ovoide((1.2, 12.0, 0.8), (3.5, 2.0, 2.6)), k=1.6)
        G = vestit(cos, 12.6, 0.3, (3.2, 2.5), (8.6, 7.2), (1.1, 0.8), (-1.4, 0.4), 1.05, 9, vent=(-3, 0, 0), s=6, corba_=1.5); g.posa('roba', graella(esparraca(fina(G, 4, True), 0.08, 11, 5, True), True), ROBA, rev='#17141c', w=1.05, plec=0.38)
        G = vestit(cos.infla(0.5), 13.9, 8.8, (1.7, 1.6), (5.6, 4.8), (1.4, 1.0), (0.9, 1.0), 0.4, 7, nv=14, s=3, passos=140); g.posa('capeta', graella(esparraca(fina(G, 4, True), 0.36, 9, 8, True), True), ROBA2, rev='#17141c', w=0.9, plec=0.42)
        g.posa('coll', torn([(1.25, -1.2), (2.0, -1.2), (1.75, 0.3), (2.15, 1.2), (1.85, 1.3), (1.2, 0.4)], (1.7, 13.6, 1.3), rot((0, 0, 1), -14) @ rot((1, 0, 0), 16)), ROBA2, w=0.8, res=0.13)
        g.posa('bassal', rugos(U(torn([(0, 0), (10.2, 0), (10.4, 0.45), (8.6, 1.0), (4, 1.3), (0, 1.4)], (-0.6, 0, 1.8), ang=lambda a, r, y: 1 + 0.13 * np.sin(2 * a + 0.6) + 0.08 * np.sin(5 * a + 2) + 0.05 * np.sin(9 * a)), *[ovoide((x, 0.2, z), (a_, 0.7, b_)) for x, z, a_, b_ in ((-11.8, 5.2, 1.5, 1.1), (9.6, 7.4, 1.9, 1.3), (3.4, 12.4, 1.4, 1.0))], k=0.5), 0.10, 1.6, 4), CERA, w=0.9, res=0.17, brill=0.25, pell=taques(CERA, CERA2, 2.6, 0.2, 6, 0.2))
        for i, (a, y0, l) in enumerate(((-82, 9.6, 9.6), (-46, 7.4, 4.4), (-24, 9.2, 9.2), (6, 6.6, 3.4), (30, 8.8, 8.8), (58, 7.0, 4.2), (80, 9.4, 9.4))):   # regalims que li han baixat pel vestit
            r_ = np.radians(a); D = A(np.sin(r_), 0, np.cos(r_)); f_ = lambda y: 3.0 + 4.9 * max(0, 1 - y / 12.0) ** 0.85; t_ = l > 8; P_ = [A(0.4 - 0.12 * (12 - y) + 0.25 * np.sin(y * 1.1 + i), 0, 0.8) + D * (f_(y) + 0.15 + (0.35 if k else 0)) * A(1, 0, 0.92) + A(0, y, 0) for k, y in enumerate(np.linspace(y0, y0 - l + (0.6 if t_ else 0), 7))]; g.posa('rg%d' % i, tubm(corba(P_, pas=6), np.interp(np.linspace(0, 1, 37), [0, 0.35, 0.8, 1] if t_ else [0, 0.5, 0.82, 0.95, 1], [0.08, 0.42, 0.62, 1.7] if t_ else [0.08, 0.34, 0.60, 0.50, 0.12]), 12), CERA, w=0.6, brill=0.22, pell=lambda V, N, i=i: taques(CERA, CERA2, 1.8, 0.2, i, 0.2)(V, N) * (0.80 + 0.20 * st(1, 9, V[:, 1]))[:, None])
    # --- cap: una espelma amb cara
    c, T = (A(1.2, 24.6, 0.9), rot((0, 0, 1), -12) @ rot((0, 1, 0), -7) @ rot((1, 0, 0), 9)) if not fosa else (A(2.8, 17.4, 3.0), rot((0, 0, 1), -20) @ rot((0, 1, 0), -4) @ rot((1, 0, 0), 17)); q = lambda *v: c + T @ A(*v); fl = q(0.1, 6.6 if not fosa else 4.6, -0.2)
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
    g.posa('copa', torn([(0, 2.4), (2.5, 2.4), (2.2, 3.3), (1.95, 4.3), (2.0, 5.2), (2.2, 5.75), (1.95, 6.05), (1.6, 5.8), (1.3, 5.2), (0, 5.0)] if not fosa else [(0, 1.6), (2.7, 1.6), (2.9, 2.4), (3.0, 3.1), (2.7, 3.5), (2.2, 3.3), (1.7, 2.7), (0, 2.5)], c, T, ang=lambda a, r, y: 1 + 0.06 * np.sin(a * 4 + 1) * st(3.0, 5.0, y)), CERA, w=0.9, res=0.11, pell=calor(CERA, 0.95), omb=0.5)
    dy = 2.5 if fosa else 0; g.posa('ble', tubm(corba([q(0, 4.9 - dy, 0), q(0.05, 5.9 - dy, 0), q(0.35, 6.6 - dy, 0)], pas=6), 0.17), '#1c1518', w=0.4); flama3(g, 'fl', q(0.2, 6.0 - dy, 0.1), 5.0 if not fosa else 7.6, k=0.92 if not fosa else 1.12)
    for i, (a, l) in enumerate(((-62, 2.2), (-18, 1.3), (24, 2.6), (70, 1.6), (150, 2.0), (215, 2.4))): r = np.radians(a); d = A(np.sin(r), 0, np.cos(r)); g.posa('got%d' % i, tubm(corba([q(*(d * 1.9 + A(0, 5.7, 0))), q(*(d * 2.2 + A(0, 5.2, 0))), q(*(d * 2.15 + A(0, 5.5 - l, 0)))] if not fosa else [q(*(d * 2.6 + A(0, 3.3, 0))), q(*(d * 3.1 + A(0, 2.7, 0))), q(*(d * 3.3 + A(0, 3.0 - l * 1.3, 0)))], pas=7), np.interp(np.linspace(0, 1, 15), [0, 0.3, 0.85, 1], [0.3, 0.42, 0.5, 0.2]), 10), CERA, w=0.55, pell=calor(CERA, 0.95), omb=0.5)
    # cabells de cera fosa: regalims que han anat baixant nit rere nit
    R = np.random.default_rng(21); tires = []
    for i, a in enumerate(np.linspace(46, 314, 15)):
        r = np.radians(a); d = A(np.sin(r), 0, np.cos(r)); l = 6.0 + 5.2 * abs(np.sin(i * 2.1 + 0.4)) + (2.5 if 130 < a < 235 else 0); v = A(-1.5, 0, -0.4) * R.uniform(0.3, 1.0)
        p = [q(*(d * 1.7 + A(0, 3.5, 0))), q(*(d * 3.1 + A(0, 2.1, 0))), c + d * 3.6 + A(0, -2.4, 0), c + d * 3.7 + A(0, -2.6 - l * 0.6, 0) + v * 0.5, c + d * 3.5 + A(0, -2.6 - l, 0) + v]; tires.append((p, [0.7, 0.92, 0.88, 0.72, R.uniform(0.8, 1.05)]))
    for i, (a, l) in enumerate(((-44, 6.4), (-25, 0.9), (-7, 1.5), (12, 0.7), (31, 1.3)) if not fosa else ((-48, 6.8), (-27, 5.6), (-9, 1.9), (10, 1.1), (30, 2.8))):
        r = np.radians(a); d = A(np.sin(r), 0, np.cos(r)); p = [q(*(d * 1.75 + A(0, 3.5, 0))), q(*(d * A(2.9, 0, 2.75) + A(0, 2.35, 0)))]; n_ = max(1, int(l / 1.4)); p += [q(*(d * A(3.05, 0, 3.0) + A(0, 2.2 - l * (k + 1) / n_, 0))) for k in range(n_)]; tires.append((p, [0.6] + [0.55] * (len(p) - 2) + [0.7]))
    for k, tr in enumerate(tires): g.posa('ti%d' % k, tubm(corba(tr[0], pas=9), np.interp(np.linspace(0, 1, 9 * (len(tr[0]) - 1) + 1), np.r_[np.linspace(0, 0.93, len(tr[1])), 1.0], [*tr[1], tr[1][-1] * 0.35]), 12), CERA, w=0.7, brill=0.22, pell=calor(CERA if k % 3 else CERA2, 0.7), omb=0.75)
    # --- l'apagallums: un bastó alt amb un caputxó de llautó penjat d'un ganxo. Encara fumeja.
    e0, e1 = (A(-8.0, 0.2, 5.6), A(-7.0, 29.4, 3.6)) if not fosa else (A(-10.6, 0.8, 5.8), A(-6.2, 27.6, 3.4)); d = e1 - e0; d /= np.linalg.norm(d); m = e0 + d * (14.6 if not fosa else 13.0); g.posa('pal', cares(con(e0, e1, 0.5, 0.42), 0.5, 0.07, 4) if not fosa else tubm(e0 + (e1 - e0) * np.linspace(0, 1, 30)[:, None], np.linspace(0.52, 0.42, 30) + 0.03 * np.sin(np.arange(30) * 2.1), 9), '#6b4e3b', w=0.8, **({} if fosa else dict(res=0.12)))
    for y in (27.0, 8.0): g.posa('viro%d' % y, torn([(0, -0.5), (0.78, -0.45), (0.86, 0), (0.78, 0.45), (0, 0.5)], e0 + d * y, base(d)), LLAU, w=0.6, brill=0.4, res=0.11)
    b = A(-13.2, 28.2, 4.2) if not fosa else A(-12.4, 26.4, 4.0); g.posa('ganxo', tubm(corba([e1 - d * 0.6, e1 + A(0.1, 2.2, 0), e1 + A(-1.3, 4.4, 0.1), e1 + A(-3.6, 4.8, 0.3), e1 + A(-5.6, 3.2, 0.5), b + A(0, 0.3, 0)], pas=9), np.interp(np.linspace(0, 1, 46), [0, 0.5, 1], [0.62, 0.5, 0.34]), 10), LLAU, w=0.85, brill=0.4)
    g.posa('punx', tubm(corba([e1 + A(-1.0, 4.3, 0.1), e1 + A(-0.2, 5.6, 0.1), e1 + A(0.9, 6.0, 0.1)], pas=7), np.linspace(0.45, 0.1, 15), 9), LLAU, w=0.7, brill=0.4)
    Tb = rot((0, 0, 1), -9) @ rot((1, 0, 0), 4); g.posa('baula', anella(b, 0.55, 0.17, (0.4, 0, 1)), LLAU, w=0.5, brill=0.4); b = b + A(0, -0.5, 0)
    g.posa('con', torn([(0, 0.1), (0.6, 0.0), (1.05, -0.7), (1.35, -2.2), (1.9, -4.2), (2.75, -5.9), (3.15, -6.5), (2.85, -6.7), (2.35, -5.9), (1.5, -4.0), (0.8, -1.4), (0, -0.9)], b, Tb), LLAU, w=1.1, brill=0.35, res=0.13, rev='#241a16', pell=taques('#9a7a45', '#77663f', 1.8, 0.2, 3, 0.06))
    g.posa('anc', torn([(1.65, -4.25), (2.15, -4.2), (2.25, -3.9), (2.0, -3.6), (1.5, -3.6)], b, Tb), LLAU, w=0.5, brill=0.4, res=0.11)
    for k, (x, h, z, w_) in enumerate(((-1.6, 6.2, 1.2, 0.36), (0.3, 7.4, 1.6, 0.42), (1.5, 4.6, 1.0, 0.3))): g.raya([b + Tb @ A(x, -6.6, z) + A((0.35 + 0.9 * t) * np.sin(t * 6.0 + k * 1.9), -h * 0.0 - 0.2, 0) + A(0, -h * t * 0.55, 0) for t in np.linspace(0, 1, 22)], w_, c='#8d8481', marge=30)
    # mans
    sh, co = (A(-2.5, 18.4, 0.2), A(-6.0, 13.6, 0.2)) if not fosa else (A(-1.8, 12.0, 1.0), A(-6.6, 8.4, 0.8)); c1 = puny(g, 'ma1', m, d, m - co + A(0, 0.4, 0), CERA, 0.5, 0.76, ma=1, w=0.7); g.posa('man1', tub([sh, co, c1 + (co - c1) * 0.16], [1.35, 1.45, 1.85], k=0.7), ROBA, w=0.95)
    h, co, sh2 = (A(7.8, 18.6, 5.8), A(5.6, 14.6, 1.0), (3.3, 18.4, 0.2)) if not fosa else (A(9.6, 11.4, 6.8), A(8.4, 7.4, 2.4), (4.2, 12.0, 1.0)); c2 = puny(g, 'ma2', h, (0.06, 1, 0), A(0.55, 0.3, 1), CERA, 0.72, 0.74, ma=-1, w=0.7); g.posa('man2', tub([sh2, co, c2 + (co - c2) * 0.14], [1.35, 1.5, 1.95], k=0.7), ROBA, w=0.95)
    if fosa: h = h + A(0, -0.5, 0)
    g.posa('esp', torn([(0, -2.1), (0.72, -2.1), (0.76, -1.6), (0.7, 1.7), (0.82, 2.1), (0.5, 2.0), (0, 1.8)], h), '#cfc3b4', w=0.7, res=0.1); g.posa('ble2', con(h + A(0, 1.8, 0), h + A(0.05, 2.7, 0), 0.1, 0.09), '#1c1518', w=0.3, res=0.06); flama3(g, 'fb', h + A(0, 2.3, 0.1), 3.4 if not fosa else 2.6, ('#2fb9b4', '#8ff0e6', '#f0fffb'), k=0.9)
    g.fanal(q(0.6, 5.6 - dy, 1.6), '#ff9a48', 0.75 if not fosa else 0.95, 6.5 if not fosa else 7.6); g.fanal(h + A(0, 3.4, 0.8), TEAL, 0.8, 4.6); g.glow(q(0.3, 6.2 - dy * 0.6, 0), 7.0 if not fosa else 10.0, '#ff8a32', 0.42); g.glow(q(0.3, 5.6 - dy * 0.6, 0), 3.0 if not fosa else 4.4, '#ffd08a', 0.45); g.glow(h + A(0, 3.6, 0), 5.0, TEAL, 0.4)
    return g

NOMS = {'cera': 0, 'cera_fosa': 1}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
