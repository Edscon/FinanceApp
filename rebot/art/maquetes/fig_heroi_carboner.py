# El Carboner: feia carbó al bosc i una nit la carbonera se li va empassar la barraca. Va sortir-ne amb la feina a l'esquena: el sac no s'ha apagat mai més.
import sys
from heroi import *
SAC, SAC2, SAC3, PELL, PELL2, SUT, CAM, CAM2, ARM, ARM2, FER, FER2, FUS, LL, BOT, PANT, MOC, MOC2, CORD = '#8c7355', '#4d3c30', '#b39a74', '#d79c7a', '#9c6450', '#4a4046', '#6c6a74', '#3e3c48', '#54402f', '#33271f', '#767c8a', '#3e414e', '#80603c', '#ff7a2a', '#3a2e2c', '#45404e', '#3f7276', '#1f3f48', '#c0a070'
CEN, CEN2, GUA = '#c3bcbc', '#7a7480', '#5f4836'
br = lambda c, r: lambda V, N: hexa('#fff0b0') + (hexa('#ff7a22') - hexa('#fff0b0')) * st(0.15 * r, 0.75 * r, np.linalg.norm(V - c, axis=1))[:, None] + (hexa('#b8301a') - hexa('#ff7a22')) * st(0.8 * r, 1.25 * r, np.linalg.norm(V - c, axis=1))[:, None]
def carbo(g, nom, p, r, s, ences=False):
    m = cares(ovoide(p, (r, r * 0.9, r * 0.95)), r * 1.1, r * 0.5, s); g.posa(nom, m, '#2b2730', w=0.85, res=0.12, brill=0.3, **(dict(pell=lambda V, N: hexa('#241f28') + (hexa('#ff7a22') - hexa('#241f28')) * st(0.05, 0.3, soroll3(V * 1.1, s))[:, None], emet=0.55, ombra=0) if ences else dict(pell=taques('#3a3640', '#1c1a22', 1.2, 0.2, s))))
def cap_carboner(g, cc, T, cara='', k=1.0, moc=True):
    h = lambda *v: cc + T @ (A(*v) * k); cap = U(ovoide(cc, (4.5 * k, 4.7 * k, 4.3 * k), T), ovoide(h(0, -2.4, 1.2), (3.9 * k, 2.6 * k, 3.6 * k), T), k=0.8 * k); fi = drap(PELL, PELL2, 3, 0.4, -0.1, 0.4)
    g.posa('cap', cap, PELL, w=1.0, res=0.13, pell=lambda V, N: (lambda C, q: C + (hexa(SUT) - C) * q[:, None])(fi(V, N), np.clip(st(2.0, 0.6, np.abs(((V - cc) @ T)[:, 1] / k - 1.0)) * (0.35 + 0.65 * st(-0.3, 0.2, soroll3(V * 0.9, 9))) * 0.8 + st(0.3, 0.6, soroll3(V * 0.6, 12)) * 0.35, 0, 0.8)))   # taques de sutge, sobretot on s'ha fregat els ulls
    [g.posa('ore%d' % s, ovoide(h(4.6 * s, -0.4, -0.4), (0.9 * k, 1.5 * k, 1.0 * k), T), PELL2, w=0.85, res=0.1) for s in (-1, 1)]; ulls(g, cap, h, T, 1.95, 1.0, '#ffd9a0', LL, (1.0 * k, 0.6 * k), -8 if cara != 'f' else 14, 2.8 * k, 1.0 if cara != 'f' else 0.5, blanc='#fff0c8')
    g.posa('nas', U(ovoide(h(0.1, -0.7, 4.8), (1.35 * k, 1.35 * k, 1.4 * k), T), con(h(0, 1.4, 3.8), h(0.1, -0.4, 4.7), 0.7 * k, 1.0 * k), k=0.5 * k), PELL, w=0.95, res=0.1, pell=drap('#8d6454', PELL2, 4, 0.7)); ob = tria(cara, q=0, a=1, f=1)
    if ob: g.posa('boca', ovoide(h(0.1, -3.2, 4.1), (1.6 * k, 0.9 * k, 0.7 * k), T), '#1c1014', w=0.8, res=0.09)
    else: g.raya([toca(cap, h(x, -3.0 + 0.10 * x * x, 0), T @ A(0, 0, -1))[0] for x in np.linspace(-1.9, 1.9, 9)], 0.6, marge=0.8)
    for s in (-1, 1): ce = corba([h(0.6 * s, 1.7 if cara != 'f' else 2.6, 4.2), h(2.3 * s, 2.5, 4.4), h(4.0 * s, 2.7 if cara != 'f' else 1.8, 3.2)], pas=6); g.posa('ce%d' % s, tubm(ce, np.interp(np.linspace(0, 1, len(ce)), [0, 0.4, 1], [0.55, 0.8, 0.15]) * k, 8), CEN, w=0.8, pell=drap(CEN, CEN2, 4))
    R = np.random.default_rng(5)
    for i in range(16): a = np.radians(-75 + 150 * (i % 8) / 7); f = i // 8; p = h(4.3 * np.sin(a), -2.0 - 1.9 * np.cos(a) - 0.6 * f, 2.6 * np.cos(a) + 1.2 - 0.8 * f); g.posa('ba%d' % i, con(p, p + T @ A(1.2 * np.sin(a) + R.uniform(-0.4, 0.4), -1.9, 0.8) * k, 0.95 * k, 0.08), CEN, w=0.75, res=0.11, pell=lambda V, N, p=p: (lambda C: C + (hexa('#ff8a3a') - C) * st(1.2 * k, 2.2 * k, np.linalg.norm(V - p, axis=1))[:, None] * 0.9)(drap(CEN, CEN2, 6 + i)(V, N)))   # barba de cendra, amb les puntes que encara cremen
    if moc:   # mocador lligat al cap, amb el nus al clatell
        cl = comu(cap.infla(0.45), pla(h(0, 2.3, 0), T @ rot((1, 0, 0), 14) @ A(0, -1, 0)), 0.3); g.posa('moc', cl, MOC, w=1.05, res=0.13, pell=drap(MOC, MOC2, 7, 0.6)); c = [h(4.6 * np.sin(a), 2.5 + 0.0 * a, 4.4 * np.cos(a)) for a in np.linspace(-2.2, 2.2, 25)]; g.posa('mocv', tubm(np.array(c), 0.75 * k, 9), MOC, w=0.9, pell=drap('#4d8486', MOC2, 8, 0.7)); cinta_vent(g, 'nus', [h(-4.2, 2.6, -1.8), h(-6.6, 3.6, -2.6), h(-8.6, 2.4, -3.2), h(-10.6, 3.2, -3.4)], 1.4 * k, MOC, MOC2, 2)
    return h

def fes(pose=''):
    g = Figura(gir=-25, cap=8, U=74, y0=50, alt=56.5); o = cosse(pose, a=(1.0, -0.8, 0.8)); z = tria(pose, q=0, a=-2.0, f=2.4, c=-0.8, d=0.6)
    botes(g, pose, (2.6, 7.6 + o[1], 0), BOT, 1.85, 2.8, 3.8, 4.4, PANT, r=(2.7, 2.2), doblec='#6a5146')
    # el sac: enorme, de roba grossa, mal cosit, amb la brasa que se li veu per les costures
    TS = rot((0, 0, 1), tria(pose, q=7, a=16, f=0, c=9, d=5)); cs = A(-4.0, 22.4, -5.0) + o * 1.1; q = lambda *v: cs + TS @ A(*v); sac = U(ovoide(q(0, 0, 0), (11.4, 10.4, 8.8), TS), ovoide(q(1.6, -5.4, 0.4), (9.4, 7.0, 7.8), TS), ovoide(q(1.8, 8.4, -0.6), (5.4, 5.2, 4.8), TS), k=2.4); sac = rugos(sac, 0.35, 3.4, 5)
    tr = taques(SAC, SAC2, 3.4, 0.16, 6, 0.3); tx = lambda V: ((V - cs) @ TS); g.posa('sac', sac, SAC, w=1.3, res=0.19, pell=lambda V, N: (lambda C, L: C + (hexa('#ff8a34') - C) * (st(0.12, 0.5, soroll3(V * 0.22, 8)) * st(-2, -9, L[:, 1]) * 0.55)[:, None] + (((np.sin(L[:, 0] * 7) * np.sin(L[:, 1] * 7)) > 0.72)[:, None] * -0.06))(tr(V, N), tx(V)))
    col_ = [q(6.0 * np.sin(a) + 1.8, 13.2 + 0.8 * np.sin(a * 5), 5.4 * np.cos(a) - 0.6) for a in np.linspace(0, 2 * np.pi, 41)]; g.posa('boca_s', torn([(3.6, -2.6), (6.0, -0.6), (6.6, 1.2), (5.9, 1.7), (4.8, 0.2), (0, -1.0)], q(1.8, 13.0, -0.6), TS, ang=lambda a, r, y: 1 + 0.07 * np.sin(a * 6 + 1)), SAC3, rev=SAC2, w=1.1, res=0.14, pell=drap(SAC3, SAC, 4, 0.6)); corda(g, 'llig', np.array([q(5.0 * np.sin(a) + 1.8, 10.8 + 0.3 * np.sin(a * 2), 4.6 * np.cos(a) - 0.6) for a in np.linspace(0, 2 * np.pi, 41)]), 0.6, CORD, 1.1, w=0.85)
    for i, (x, y, zz, r, e) in enumerate(((-1.6, 14.4, 2.2, 2.5, 0), (2.4, 15.0, 2.8, 2.7, 1), (5.2, 14.2, 0.4, 2.2, 0), (0.6, 16.6, -0.4, 2.3, 1), (3.8, 16.8, -0.8, 2.0, 0))): p = q(x, y, zz); carbo(g, 'cb%d' % i, p, r, 3 + i, e)
    for i, (pts, nn) in enumerate((([(-7.8, 4.6), (-6.4, 1.6), (-6.8, -1.6), (-5.2, -4.6)], 5), ([(6.4, 8.2), (8.4, 5.4), (9.0, 2.6)], 3))):   # costures obertes: la brasa i els punts de corda que les aguanten
        L = [toca(sac, q(x, y, 0), A(0, 0, -1), 60) for x, y in pts]; C = corba([p for p, n in L], pas=8); N_ = L[1][1]; g.posa('cost%d' % i, cinta(C, 1.5 * np.sin(np.linspace(0.15, np.pi - 0.15, len(C))), np.array([N_] * len(C)), 0.3), '#ff8a2a', w=0.85, emet=1, ombra=0, pell=lambda V, N, C=C: hexa('#fff2b8') + (hexa('#ff7a22') - hexa('#fff2b8')) * st(0.1, 0.65, np.min(np.linalg.norm(V[:, None] - C[None], axis=2), axis=1))[:, None])
        for j in range(nn): m = C[int((j + 0.7) / (nn + 0.4) * (len(C) - 1))]; t = np.cross(C[-1] - C[0], N_); t /= np.linalg.norm(t); g.posa('pt%d%d' % (i, j), tubm(corba([m - t * 1.5 + A(0, 0.3, 0), m + N_ * 0.55, m + t * 1.5 - A(0, 0.3, 0)], pas=5), 0.24, 7), CORD, w=0.55)
        g.glow(C[len(C) // 2] + N_, 6.0, LL, 0.5); g.fanal(C[len(C) // 2] + N_ * 3, LL, 0.6, 9.0)
    g.glow(q(2.4, 16.0, 3), 7.5, LL, 0.55); g.fanal(q(3.0, 17.5, 3), LL, 0.6, 9)
    # el cos: camisa de llana i davantal de cuir cremat
    tors = U(ovoide(A(0, 13.0, 0) + o, (5.9, 5.4, 4.8)), ovoide(A(0, 9.4, 0) + o * 0.6, (5.4, 3.2, 4.6)), k=1.6); g.posa('tors', tors, CAM, w=1.1, res=0.15, pell=drap(CAM, CAM2, 5)); cam_ = [con(A(2.6 * s, 8.0, 0) + o * 0.5, p * A(1, 0, 1) + A(0, 3.2, 0), 2.8, 3.2) for s, (p, _, _) in zip((-1, 1), peus(pose, 3.8, 4.4))]
    G = vestit(U(tors.infla(0.35), *cam_, k=0.8), 15.8 + o[1], 3.4, (5.9, 5.0), (8.6, 7.6), (o[0] * 0.8, o[2] * 0.8), (0, 0), 0.6, 5, nu=60, nv=26, s=6, a0=-74, a1=74, vent=(z * 2.4, 0, 0), passos=180); g.posa('dav', graella(esparraca(fina(G, 4), 0.14, 7, 5)), ARM, rev=ARM2, w=1.1, plec=0.34, pell=taques(ARM, ARM2, 3.0, 0.2, 7, 0.2)); f = lambda x, y, e=0.9: toca(tors.infla(e), (x + o[0], y + o[1], 0), (0, 0, -1))
    # les corretges del sac
    for s in (-1, 1): Pc = [f(3.5 * s, y, 0.7) for y in (17.4, 15.6, 13.4, 11.6)]; g.posa('cor%d' % s, cinta(corba([A(4.2 * s, 19.2, -0.6) + o] + [p for p, n in Pc] + [A(5.8 * s, 10.4, 1.0) + o], pas=7), 1.6, np.array([A(0.1 * s, 0.25, 1)] * 36), 0.45), '#6e4a2e', w=0.95); p, n = f(3.5 * s, 14.4, 1.0); g.posa('ci%d' % s, treu(caixa(p, (1.15, 0.85, 0.3), 0.15, base((0, 1, 0), n)), caixa(p, (0.6, 0.4, 1), 0.1, base((0, 1, 0), n))), '#b9893f', w=0.75, brill=0.5, res=0.08)
    cc = A(0.8, 20.8, 2.6) + o * 1.25; T = tria(pose, q=rot((0, 0, 1), -4), a=rot((0, 0, 1), -10), f=rot((0, 0, 1), 13), c=rot((0, 0, 1), -7), d=rot((0, 0, 1), -2)) @ rot((0, 1, 0), 5) @ rot((1, 0, 0), tria(pose, q=8, a=4, f=-7, c=9, d=9)); cap_carboner(g, cc, T, pose)
    # la pala, amb una brasa a sobre
    pm = drap(CAM, CAM2, 12); sh = A(6.0, 16.2, 0.8) + o; co, m, d = gest(pose, q=((11.4, 12.2, 3.4), (13.4, 14.0, 8.2), (0.24, 1, -0.05)), a=((12.0, 15.0, 3.0), (15.4, 15.6, 8.0), (0.90, 0.75, 0.15)), f=((11.6, 13.0, 1.8), (14.6, 13.6, 5.8), (0.62, 0.9, 0)), c=((11.2, 12.0, 2.6), (13.0, 13.4, 7.4), (0.30, 1, -0.05)), d=((11.4, 12.4, 4.4), (13.4, 14.4, 9.0), (0.18, 1, -0.05))); co, m = co + o, m + o; d /= np.linalg.norm(d); dn, up = tria(pose, q=11.0, a=8.0, f=8.0), 11.5
    g.posa('pal', con(m - d * dn, m + d * up, 0.8, 0.8), FUS, w=1.0, res=0.13, pell=taques(FUS, '#4e3822', 1.6, 0.2, 4, 0.1, (0.5, 2.6, 0.5))); B = base(d, (0.25, 0.1, 1)); t_ = m + d * up; u, v_ = np.meshgrid(np.linspace(-1, 1, 15), np.linspace(0, 1, 13), indexing='ij'); fw = np.interp(v_, [0, 0.12, 0.6, 0.85, 1], [2.2, 3.6, 3.9, 3.1, 0.6]); Gp = np.stack([u * fw, v_ * 9.6 - 0.6, 1.15 * (np.abs(u) ** 2.4) - 0.5 * np.sin(v_ * 2.6)], -1); Gp = t_ + Gp @ B.T
    g.posa('pala', graella(fina(Gp, 2)), FER, rev=FER2, w=1.15, brill=0.4, pell=taques('#868c9a', FER2, 2.4, 0.2, 7, 0.3)); g.posa('vir', con(t_ - d * 2.4, t_ + d * 1.2, 1.15, 1.35), FER2, w=0.9, brill=0.35, res=0.11)
    for i, (x, y, r) in enumerate(((-0.6, 4.2, 1.7), (1.2, 5.8, 1.4), (0.7, 2.8, 1.2))): carbo(g, 'pc%d' % i, t_ + B @ A(x, y, 1.3), r, 20 + i, i != 1)
    pf = t_ + B @ A(0.3, 5.0, 2.4); flama3(g, 'fp', pf, tria(pose, q=5.4, a=9.0, f=4.0), ('#ff6a1e', '#ffb03a', '#fff0b8'), 1.0, tria(pose, q=-0.1, a=-0.6, f=0.6)); g.glow(pf + A(0, 1.6, 1), 7.0, LL, 0.55); g.fanal(pf + A(0, 1, 2), LL, 0.7, 9.0)
    agafa(g, '1', -1, sh, co, m, d, 0.8, GUA, CAM, 1.45, (2.7, 2.5, 2.3, 2.9), '#2e2a34', pm)
    # l'altra mà estira la corda del sac
    sh = A(-6.0, 16.4, 0.8) + o; co, m = gest(pose, q=((-10.8, 15.4, 4.2), (-7.6, 19.4, 6.8)), a=((-11.6, 16.4, 3.2), (-9.4, 21.0, 5.6)), f=((-11.4, 15.8, 3.2), (-9.8, 20.8, 5.6)), c=((-10.6, 15.0, 5.0), (-7.4, 18.8, 7.6)), d=((-10.8, 15.6, 3.4), (-7.8, 19.8, 6.0))); co, m = co + o, m + o; corda(g, 'tira', corba([q(-0.4, 10.2, 3.6), m + A(0.6, 3.0, -1.0), m, m - A(0.6, 4.4, -0.4)], pas=10), 0.62, CORD, 1.1, w=0.85); agafa(g, '2', 1, sh, co, m, A(0.15, 1, -0.2), 0.62, GUA, CAM, 1.4, (2.7, 2.5, 2.3, 2.9), '#2e2a34', drap(CAM, CAM2, 13))
    R = np.random.default_rng(3)
    for i in range(tria(pose, q=7, a=13, f=9)): a = R.uniform(0.2, 2.6); p = q(1.8 + 6 * np.cos(a) * R.uniform(0.3, 1.1), 17.4 + R.uniform(0, 5.0), 1); g.posa('gu%d' % i, esfera(p, R.uniform(0.18, 0.4)), '#ffd070', w=0.3, emet=1, ombra=0, res=0.06); g.glow(p, 1.4, LL, 0.4)
    return g

NOMS = {'carboner': '', 'carboner_a': 'a', 'carboner_f': 'f', 'carboner_c': 'c', 'carboner_d': 'd'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
