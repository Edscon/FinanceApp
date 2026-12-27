# Icones (14): el viatge de L'Eixam. El portal, i un emblema per a cada mapa: una sola cosa, la que més fa pensar en aquell lloc.
from peces import *
from fig_icones import *
from fig_icones11 import llisa
from fig_objectes import pedra, PED, PED2

VERD, VERD2 = '#6f8a3e', '#4a6232'


def fes(v):
    g = fig(U={'portal': 32}.get(v, 30), gir=-14, cap=10); T = g.R.T; q = lambda x, y, z=0.0: T @ A(x, y, z); gir = lambda a: T @ rot((0, 0, 1), a)
    def peca(n, P, gr, c, R, col, col2, bis=0.0, w=1.6, r=0.3, emet=0.0, brill=0.35, s=4, pell=None, res=0.14):
        g.posa(n, placa(P, gr, c, R, r=r, bisell=bis), col, w=w, res=res, emet=emet, brill=brill, pell=pell or taques(col, col2, 3.0, 0.3, s, 0.14))
    if v == 'portal':         # un arc de pedra i, a dins, la llum que gira
        t = np.linspace(0, np.pi, 17); arc = lambda r, y: [(r * np.cos(a), y + r * np.sin(a) * 1.12) for a in t]; dins = [(7.6, -11.6)] + arc(7.6, 0.6) + [(-7.6, -11.6)]
        g.posa('ll', placa(dins, 0.7, q(0, 0, -1.6), T, r=0.2), '#3fc9b4', w=0, res=0.14, emet=1, ombra=0, pell=lambda V, N: (lambda u: hexa('#1d5f6a') + (hexa('#8ff2dc') - hexa('#1d5f6a')) * np.clip(st(0.1, 0.9, 0.5 + 0.5 * np.sin(np.hypot(u[:, 0], u[:, 1] + 1.2) * 1.15 - 1.0 * np.arctan2(u[:, 1] + 1.2, u[:, 0]) * 1.0)), 0, 1)[:, None])((V - q(0, 0, 0)) @ T))
        g.posa('nu', ovoide(q(0, -1.2, 0.2), A(2.0, 2.4, 0.8), T), '#f4fff6', w=0, emet=1, res=0.12, ombra=0); g.glow(q(0, -1.2, 2), 13, '#5fe6cc', 0.55)
        for sx in (-1, 1):
            for k in range(3): y = -9.8 + 4.5 * k; g.posa('p%d%d' % (sx, k), cares(rugos(caixa(q(10.4 * sx, y, 0), (2.7 + 0.3 * (k % 2), 2.12, 2.6), 0.5, T), 0.08, 1.4, 5 + k), 2.2, 0.2, 7 + k + sx, bloc=True), PED, w=1.5, res=0.13, pell=pedra(PED, PED2, s=4 + k))
        n = 7
        for k in range(n):
            a0, a1 = np.pi * k / n + 0.03, np.pi * (k + 1) / n - 0.03; r1 = 13.2 + (1.3 if k == 3 else 0); P = [(r * np.cos(a), 1.4 + r * np.sin(a) * 1.12) for r, L in ((7.7, np.linspace(a0, a1, 5)), (r1, np.linspace(a1, a0, 5))) for a in L]
            g.posa('v%d' % k, cares(rugos(placa(P, 2.5, q(0, 0, 0), T, r=0.35), 0.08, 1.4, 9 + k), 2.2, 0.16, k + 3), PED, w=1.5, res=0.13, pell=pedra(*((PED, PED2), ('#98939d', '#6a6574'))[k % 2], s=5 + k))
    elif v == 'cementiri':    # una làpida torta amb una creu, i la terra acabada de remoure
        R = gir(5); o = q(0.4, -9.6); f = lambda x, y, z=0.0: o + R @ A(x, y, z); t = np.linspace(0, np.pi, 13); P = [(8.4, 0)] + [(8.4 * np.cos(a), 12.0 + 8.4 * np.sin(a)) for a in t] + [(-8.4, 0)]
        s = placa(P, 2.5, o, R, r=0.6); creu = U(caixa(f(0, 11.6, 2.8), (1.35, 5.4, 1.3), 0.2, R), caixa(f(0, 13.4, 2.8), (4.2, 1.35, 1.3), 0.2, R))
        g.posa('la', cares(rugos(treu(s, creu, k=0.1), 0.1, 1.4, 5), 2.4, 0.16, 6), PED, w=1.7, res=0.13, pell=pedra(PED, PED2, '#6b7f4c', 0.7, 6, m2='#4a5f38'), rev='#3b3846')
        g.raya([f(5.4, 18.4, 2.7), f(4.2, 15.0, 2.7), f(5.8, 12.4, 2.7), f(4.6, 9.0, 2.7)], 0.55, marge=0.9)
        g.posa('te', comu(cares(rugos(ovoide(q(0, -10.4, 2.2), A(12.4, 3.0, 5.0), T), 0.3, 2.0, 5), 1.8, 0.24, 5), pla(q(0, -11.8, 0), T @ A(0, -1, 0))), '#6b5748', w=1.5, res=0.15, pell=taques('#6b5748', '#43352f', 2.2, 0.2, 5, 0.2))
        for x, z, a, h in ((-9.4, 4.0, 14, 6.0), (-7.8, 5.0, -8, 4.6), (9.6, 4.0, -16, 5.6)): e = q(x, -9.4, z); g.posa(g_n(), tubm(corba([e, e + T @ A(np.sin(np.radians(a)) * h * 0.4, h * 0.6, 0.2), e + T @ A(np.sin(np.radians(a)) * h * 1.2, h, 0.4)], pas=5), np.linspace(0.95, 0.08, 11), 6), VERD, w=0.8, res=0.12)
    elif v == 'panta':        # un nenúfar obert damunt la seva fulla
        t = np.linspace(0.42, 2 * np.pi - 0.42, 30) - 1.2; F = [(0, 0)] + [(12.6 * np.cos(a), 6.2 * np.sin(a)) for a in t]
        peca('fu', F, 0.8, q(0, -6.6, -1.0), T, '#6a964e', '#3f6a3a', w=1.6, s=7)
        for a in (0.2, 1.0, 2.2, 3.0, 4.2, 5.0): g.raya([q(0, -6.6, 0), q(10.2 * np.cos(a - 1.2), -6.6 + 5.0 * np.sin(a - 1.2), 0)], 0.42, marge=0.8)
        def petal(n, a, L, w_, y, z, c, c2): R = gir(a); P = llisa([(0, 0), (w_, L * 0.36), (w_ * 0.8, L * 0.7), (0, L), (-w_ * 0.8, L * 0.7), (-w_, L * 0.36)], [0, 3]); peca(n, P, 0.8, q(0, y, z), R, c, c2, bis=0.4, w=1.35, r=0.2, s=5 + int(abs(a)), emet=0.1)
        for i, a in enumerate((-74, 74, -50, 50, -25, 25, 0)): petal('a%d' % i, a, 12.6 - 0.02 * abs(a), 3.5, -5.0, 0.6 + 0.35 * i, '#e79ab4', '#b45c86')
        for i, a in enumerate((-52, 52, -26, 26)): petal('b%d' % i, a, 8.6, 2.8, -5.6, 3.6 + 0.35 * i, '#f6cdd8', '#d889a6')
        g.posa('co', ovoide(q(0, -4.4, 5.6), A(2.7, 2.3, 1.6), T), '#ffc94a', w=1.1, res=0.12, emet=0.5, pell=taques('#ffd766', '#e0932e', 1.2, 0.3, 4)); g.glow(q(0, -2.6, 6), 9, '#ffd98a', 0.4)
    elif v == 'farga':        # una enclusa amb la barra encara roent
        P = [(-6.6, -11.4), (6.6, -11.4), (7.2, -9.0), (4.4, -6.8), (3.6, -3.0), (8.8, -0.8), (9.8, 4.0), (-8.4, 4.0), (-13.4, 3.0), (-8.0, -0.6), (-3.6, -3.0), (-4.4, -6.8), (-7.2, -9.0)]
        peca('en', P, 3.6, q(1.4, 0, 0), T, '#6b7080', '#3d404c', bis=0.5, w=1.8, r=0.4, brill=0.55, s=5); g.raya([q(-6.6, 2.4, 3.7), q(10.6, 2.6, 3.7)], 0.5, marge=0.9)
        g.posa('ba', caixa(q(1.2, 5.7, 0.8), (9.6, 1.6, 1.9), 0.4, gir(-4)), '#ff8a2a', w=1.5, res=0.13, emet=0.95, pell=lambda V, N: (lambda u: hexa('#fff0b0') + (hexa('#f0561e') - hexa('#fff0b0')) * st(0.5, 8.6, np.abs(u))[:, None])(((V - q(1.2, 5.7, 0.8)) @ T)[:, 0])); g.glow(q(1.2, 6.4, 3), 12, '#ff8a3a', 0.55)
        for x, y, r in ((-6.4, 10.6, 0.8), (0.6, 12.4, 1.0), (7.0, 10.2, 0.75), (-11.0, 7.6, 0.6), (12.0, 8.0, 0.6)): g.posa(g_n(), ovoide(q(x, y, 1.5), A(r, r * 1.35, r * 0.6), T), '#ffd98a', w=0.5, emet=1, res=0.1, ombra=0)
    elif v == 'vila':         # un nap buidat, encès, com els que hi ha a cada finestra
        c = q(0, -1.6); P = corba([(0.8, -11.0), (3.6, -9.8), (8.4, -7.0), (11.2, -2.0), (11.4, 2.4), (9.6, 6.4), (6.2, 8.8), (3.0, 9.6)], pas=6); ple = torn(np.vstack([[0, -11.1], P, [0, 9.4]]), c, T, ang=lambda a, r, y: 1 + 0.025 * np.sin(3 * a + 1) + 0.014 * np.sin(8 * a)); F = lambda a: T @ rot((0, 1, 0), a)
        ull = np.array([(-2.6, -1.9), (0.8, -2.2), (3.0, -0.4), (3.3, 2.6), (0.6, 1.4), (-2.2, 0.8)]); bo = np.array([(-6.2, 1.6), (-4.8, -0.4), (-3.8, 0.8), (-2.6, -1.8), (-1.3, -0.3), (0.0, -2.2), (1.4, -0.4), (2.8, -1.6), (4.0, 0.6), (6.2, 1.8), (3.8, 1.9), (2.2, 0.9), (0.7, 1.9), (-0.9, 0.9), (-2.6, 1.9), (-4.4, 1.6)])
        fo = treu(ple, ple.infla(-1.5), placa(ull, 9, c + F(18) @ A(0.6, 1.4, 9), F(18), r=0.05), placa(ull * A(-1, 1), 9, c + F(-18) @ A(-0.6, 1.4, 9), F(-18), r=0.05), placa(bo, 9, c + T @ A(0, -4.6, 9), T, r=0.05))
        def pn(V, N): y = (V - c) @ T[:, 1]; k = st(-0.2, -0.4, ple(V.astype(f4)))[:, None]; C = hexa('#dccbb2') + (hexa('#8a4668') - hexa('#dccbb2')) * st(1.2, 4.4, y + 1.2 * soroll3(V * 0.4, 3))[:, None]; return C * (1 - k) + np.array([1.0, 0.70, 0.30]) * k
        g.posa('na', fo, '#dccbb2', w=1.7, res=0.15, rev='#d96a1c', pell=pn, brill=0.2); g.posa('fo', ple.infla(-1.6), '#ffb03c', w=0, emet=1, res=0.3, pell=lambda V, N: hexa('#fff0b0') + (hexa('#f0601e') - hexa('#fff0b0')) * st(2.0, 9.0, np.linalg.norm(V - (c + T @ A(0, -2.0, 7)), axis=1))[:, None])
        for i, (x, y, z, w_, cc) in enumerate(((-7.6, 14.2, -1.0, 2.6, '#51652f'), (7.4, 14.0, -1.0, 2.6, '#51652f'), (-3.0, 16.4, 0.6, 2.6, '#6f8542'), (3.8, 16.0, 1.0, 2.4, '#83964a'))): fulla(g, 'fl%d' % i, [q(x * 0.12, 7.4, z), q(x * 0.3, 11.0, z + 0.6), q(x * 0.7, y - 1.0, z + 0.8), q(x * 1.15, y - 2.4, z + 0.6)], w_, cc, T @ A(0.9, 0.4 * np.sign(x), 0), rev='#3f4d24', w=1.1, nervi=0.4)
        g.glow(q(0, -3.0, 8), 12, '#ff9a3a', 0.4)
    elif v == 'geoda':        # mitja geoda: pedra per fora, àgata al tall i, a dins, els cristalls que ja en surten
        c = q(0, -1.4); X = rot((0, 0, 1), -10); TT = T @ X; B = [(0, '#d9c9fb'), (0.18, '#8466c8'), (0.34, '#efe8ff'), (0.52, '#7a5cbc'), (0.70, '#cbb8f0'), (0.86, '#54408a'), (1.0, '#6a5a90')]
        ple = cares(rugos(ovoide(c, (13.4, 11.8, 10.0), TT), 0.5, 4.0, 6), 3.2, 0.5, 7); fo = ovoide(c, (8.8, 7.4, 9.4), TT); ta = pla(c + TT @ A(0, 0, 3.0), TT @ A(0, 0, 1))
        def pg(V, N): U_ = (V - c) @ TT; C = pedra('#6d6190', '#3f3558', s=5)(V, N); d = np.hypot(U_[:, 0] / 12.8, U_[:, 1] / 11.2) + 0.012 * soroll3(V * 0.4, 5); k = np.clip((d - 0.68) / 0.30, 0, 1); XX = np.array([b[0] for b in B]); CC = np.array([hexa(b[1]) for b in B]); an = np.stack([np.interp(k, XX, CC[:, i]) for i in range(3)], 1); return C + (an - C) * st(2.3, 2.9, U_[:, 2])[:, None]
        g.posa('ge', treu(comu(ple, ta), fo), '#6d6190', w=1.7, res=0.15, rev='#2a1c4a', pell=pg); R = np.random.default_rng(4)
        for i in range(17): a = i * 2.39996; r_ = np.sqrt((i + 0.5) / 17); x, y = 7.2 * r_ * np.cos(a), 6.0 * r_ * np.sin(a); g.posa(g_n(), gemma(c + TT @ A(x, y, -4.6 + 3.4 * r_), TT @ A(-x * 0.05 + 0.12 * np.cos(a), -y * 0.05 + 0.22, 1.0), R.uniform(5.0, 7.4), R.uniform(1.4, 2.1), 6, i), ('#8a5ae0', '#a678f4', '#6d42c4')[i % 3], w=0.8, brill=0.7, emet=0.26, res=0.13)
        for i, (x, a, l, r_) in enumerate(((1.6, 4, 17.0, 2.7), (-3.6, -20, 12.6, 2.1), (6.2, 28, 11.8, 2.0))): g.posa('cr%d' % i, gemma(q(x, -6.6, 6.0 + 0.5 * i), gir(-a) @ A(0, 1, 0.12), l, r_, 6, 3 + i, punta=0.42), ('#b18cf6', '#8a5ae0', '#9a70ec')[i], w=1.4, brill=0.8, emet=0.34, res=0.13)
        g.glow(q(0, 0, 8), 12, '#c49cff', 0.42)
    elif v == 'veta':         # una clivella a terra i els cristalls d'or que en surten
        g.posa('te', comu(cares(rugos(ovoide(q(0, -11.4, 0), A(13.0, 3.6, 5.6), T), 0.3, 2.2, 5), 2.2, 0.4, 5), pla(q(0, -13.0, 0), T @ A(0, -1, 0))), '#565066', w=1.6, res=0.15, pell=pedra('#645c78', '#3a3448', s=6)); OC = ('#ffc64a', '#ffdf86', '#e69a2a')
        for i, (x, z, a, l, r_) in enumerate(((0.4, 0.6, 2, 22.0, 3.5), (-4.8, 1.4, -20, 15.6, 2.7), (5.4, 1.2, 22, 16.4, 2.8), (-8.4, 2.4, -38, 9.6, 2.0), (9.0, 2.6, 40, 9.0, 1.9), (2.4, 3.6, 10, 8.6, 1.9), (-2.4, 3.8, -8, 7.2, 1.7))): g.posa('or%d' % i, gemma(q(x, -10.4, z), gir(-a) @ A(0, 1, 0.08), l, r_, 6, i, punta=0.40), OC[i % 3], w=1.4, brill=0.85, emet=0.36, res=0.13)
        g.glow(q(0, 0, 6), 14, '#ffc25a', 0.45)
        for x, y, r_ in ((-9.6, 6.6, 0.8), (9.8, 8.0, 0.9), (6.2, 12.6, 0.6)): g.posa(g_n(), placa(estel(4, r_ * 0.7, r_ * 2.4, 0), 0.3, q(x, y, 4), T, r=0.03), '#fff3cc', w=0, emet=1, res=0.09, ombra=0)
    elif v == 'far':          # un far apagat: a dalt no hi ha llum, i això és el que espanta
        o = q(0, -12.0); f = lambda x, y, z=0.0: o + T @ A(x, y, z)
        g.posa('to', cares(rugos(torn([(0, 0), (6.4, 0), (5.6, 3.0), (4.2, 14.4), (0, 14.4)], o, T), 0.08, 1.6, 4), 2.6, 0.12, 5), '#8f8a96', w=1.7, res=0.14, pell=lambda V, N: (lambda a, m: a + (hexa('#6a2a34') - a) * m)(pedra('#a39daa', '#6a6574', s=5)(V, N), (st(4.4, 4.7, (y := ((V - o) @ T)[:, 1])) * st(8.6, 8.3, y) + st(11.6, 11.9, y))[:, None] * 0.85))
        g.posa('ba', torn([(0, 14.2), (6.4, 14.2), (6.6, 15.6), (0, 15.6)], o, T, r=0.2), '#4a4c58', w=1.5, res=0.13, brill=0.4); g.posa('ga', torn([(0, 15.6), (3.7, 15.6), (3.7, 20.4), (0, 20.4)], o, T), '#17161f', w=1.3, res=0.13, brill=0.7, pell=taques('#23212e', '#100f16', 1.6, 0.3, 5))
        for a in (-1.0, -0.35, 0.35, 1.0): g.posa(g_n(), con(f(3.9 * np.sin(a), 15.4, 3.9 * np.cos(a)), f(3.9 * np.sin(a), 20.6, 3.9 * np.cos(a)), 0.34, 0.34), '#5b5e6b', w=0.7, res=0.1)
        g.posa('te', torn([(0, 20.2), (5.4, 20.2), (4.4, 21.8), (0, 25.4)], o, T, r=0.2), '#6a2a34', w=1.6, res=0.13, brill=0.3, pell=taques('#7d3340', '#4a1c26', 2.0, 0.3, 5)); g.posa('bo', esfera(f(0, 26.0), 0.95), '#5b5e6b', w=0.9, res=0.1)
        g.posa('ro', comu(cares(rugos(ovoide(q(0, -13.0, 0.6), A(12.4, 3.4, 5.4), T), 0.3, 2.0, 5), 2.2, 0.4, 5), pla(q(0, -14.0, 0), T @ A(0, -1, 0))), '#565262', w=1.5, res=0.15, pell=pedra('#62606e', '#3a3846', s=6)); peca('po', llisa([(-1.5, 0), (1.5, 0), (1.5, 3.0), (0, 4.6), (-1.5, 3.0)], [0, 1]), 0.6, f(0, 0.8, 6.0), T, '#17161f', '#100f16', w=0.9, r=0.1)
    return g


_K = [0]
def g_n(): _K[0] += 1; return 'x%d' % _K[0]


NOMS = {'ic_portal': 'portal', 'ic_mp_cementiri': 'cementiri', 'ic_mp_panta': 'panta', 'ic_mp_farga': 'farga', 'ic_mp_far': 'far', 'ic_mp_vila': 'vila', 'ic_mp_geoda': 'geoda', 'ic_veta': 'veta'}
if __name__ == '__main__':
    import sys
    D = {m: k for k, m in NOMS.items()}
    for m in sys.argv[1:] or D: fes(m).fes(D[m])
