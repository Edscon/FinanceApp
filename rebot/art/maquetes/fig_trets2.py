# El que els herois de la 0.070 treuen al camp amb el seu tret: el sutge, l'aspa, el gos d'atura, el llaç, el núvol, l'ocell i els planetes. Van al full del seu heroi.
import sys, importlib
from heroi import *
H = lambda n: importlib.import_module('fig_heroi_' + n)

def sutge():
    """Una bufada de sutge: grossa, bruta i amb guspires a dins. El joc n'ajunta unes quantes i les fa voltar."""
    g = Figura(gir=0, cap=0, U=30, y0=24, alt=27); c = A(0, 11, 0); R = np.random.default_rng(4); L = [ovoide(c, (5.4, 4.8, 4.8))]
    for i in range(9): a = 2 * np.pi * i / 9 + 0.2; r = R.uniform(2.6, 3.9); L.append(ovoide(c + A(np.cos(a) * 5.4, np.sin(a) * 4.6, R.uniform(-1.5, 1.8)), (r, r * 0.95, r)))
    m = U(*L, k=0.3); g.posa('su', m, '#4a4358', w=1.2, res=0.14, pell=drap('#6a6280', '#1e1a28', 4, 0.4, -0.1, 0.5))
    for i, (x, y, r, a0, a1) in enumerate(((-3.4, 2.6, 2.2, 20, 220), (3.6, 1.8, 2.4, -40, 150), (-0.4, -3.4, 2.2, 180, 360))): g.raya([toca(m, c + A(x + r * np.cos(t), y + r * np.sin(t), 0), (0, 0, -1), 60)[0] for t in np.radians(np.linspace(a0, a1, 14))], 0.6, marge=0.8)
    for i, (x, y, r) in enumerate(((-4.6, -1.6, 0.42), (2.0, 4.8, 0.36), (5.4, -2.4, 0.4), (0.4, 0.4, 0.3), (-1.8, 6.6, 0.3))): p, n = toca(m, c + A(x, y, 0), (0, 0, -1), 60); g.posa('gu%d' % i, esfera(p, r), '#ffc070', w=0, emet=1, ombra=0, res=0.06); g.glow(p + n, 2.6, '#ff8a2a', 0.5)
    return g

def aspa():
    """Una aspa sola, dreta: el joc en posa quatre al voltant de l'heroi i les fa girar."""
    R = H('moliner'); g = Figura(gir=0, cap=0, U=26, y0=44, alt=47); R.aspa(g, 'as', A(-2.4, 0.6, 0), np.eye(3), 40.0, 0, 1); return g

def gos(f):
    """El gos d'atura: tot pèl, amb el serrell fins al nas, i un picarol encès que se sent abans que se'l vegi."""
    g = Figura(gir=-30, cap=6, U=40, y0=25, alt=29); P1, P2, P3 = '#b89468', '#5f4434', '#ecd6aa'; M = rot((0, 0, 1), (6, -7)[f]); y = (1.0, 0.0)[f]; q = lambda x, h, z=0.0: A(0, y + 9, 0) + M @ A(x, h - 9, z); pe = lambda s: drap(P1, P2, s, 0.5, -0.05, 0.5)
    def floc(nom, p, d, L, r, s, col=P1): d = d / np.linalg.norm(d); C = corba([p, p + d * L * 0.5 + A(0, -0.12 * L, 0.2), p + d * L + A(0, -0.42 * L, 0.1)], pas=6); g.posa(nom, tubm(C, r * np.interp(np.linspace(0, 1, len(C)), [0, 0.4, 1], [0.9, 1.0, 0.06]), 9), col, w=0.85, pell=drap(col, P2, s, 0.5))
    co = U(ovoide(q(-4.6, 10.4), (5.0, 4.4, 4.0), M), ovoide(q(3.4, 10.8), (4.8, 4.7, 4.2), M), k=2.4); g.posa('cos', co, P1, w=1.15, res=0.15, pell=pe(3)); R = np.random.default_rng(3)
    for i in range(15): t = i / 14; x = -8.4 + 14.6 * t; p = q(x, 9.4 + 1.2 * np.sin(i * 2.1), 3.2); floc('fl%d' % i, p, A(-0.45, -0.75, 0.25), R.uniform(3.4, 4.8), 1.15, i, P3 if i % 4 == 1 else P1)
    for i in range(7): floc('fd%d' % i, q(-7.4 + 2.0 * i, 13.6 + 0.6 * np.sin(i * 1.7), 1.2), A(-1, 0.35, 0.1), 3.4, 1.1, 20 + i)
    # potes: a davant i a darrere, plegades o esteses segons la gambada
    pot = (((5.2, 8.2, 2.4), (11.4, 4.2, 2.8)), ((4.2, 8.2, -2.2), (9.4, 2.4, -2.4)), ((-6.8, 8.0, 2.4), (-13.0, 4.6, 2.8)), ((-6.0, 8.0, -2.2), (-11.4, 2.8, -2.4))) if f == 0 else (((5.2, 8.2, 2.4), (2.2, 2.0, 2.8)), ((4.2, 8.2, -2.2), (5.2, 1.6, -2.4)), ((-6.8, 8.0, 2.4), (-2.2, 1.6, 2.8)), ((-6.0, 8.0, -2.2), (-4.6, 1.2, -2.4)))
    for i, (a, b) in enumerate(pot): a, b = q(*a), A(b[0], b[1] + (0.4 if f == 0 else 0), b[2]); g.posa('po%d' % i, U(con(a, b, 2.3, 1.45), ovoide(b + A(0.6, -0.2, 0.3), (1.9, 1.3, 1.6)), k=0.6), P1 if i % 2 == 0 else P2, w=1.0, res=0.13, pell=drap(P1 if i % 2 == 0 else '#8a6a4c', P2, 6 + i, 0.5))
    C = corba([q(-9.0, 12.0), q(-13.0, 15.6 + 1.4 * f), q(-17.4, 14.4 + 3.0 * f), q(-20.0, 16.8 + 1.6 * f)], pas=8); g.posa('cua', tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.35, 0.8, 1], [1.4, 2.4, 1.7, 0.1]), 11), P3, w=1.0, pell=drap(P3, P1, 5, 0.5))
    # el cap, endavant i baix, com quan guien
    c = q(10.0, 14.6, 1.0); T = M @ rot((0, 1, 0), 34) @ rot((1, 0, 0), 8); h = lambda *v: c + T @ A(*v); ca = U(ovoide(h(0, 0, 0), (4.1, 3.9, 3.8), T), ovoide(h(0, -1.4, 3.6), (2.0, 1.7, 2.6), T), k=1.0); g.posa('cap', ca, P1, w=1.05, res=0.12, pell=pe(9)); g.posa('nas', ovoide(h(0, -0.7, 6.1), (0.95, 0.75, 0.6), T), '#1c1620', w=0.7, brill=0.7, res=0.07); g.posa('lle', placa([(-0.8, 0), (0.8, 0), (0.7, -1.9), (0, -2.4), (-0.7, -1.9)], 0.3, h(0.3, -2.6, 5.0), T, r=0.1), '#e06a78', w=0.55, res=0.07)
    for s in (-1, 1): C = corba([h(2.6 * s, 2.6, -0.4), h(4.6 * s, 2.0, -0.4), h(5.4 * s, -1.0, 0.2)], pas=6); g.posa('or%d' % s, tubm(C, np.interp(np.linspace(0, 1, len(C)), [0, 0.5, 1], [1.4, 1.5, 0.3]), 9), P2, w=0.9, pell=drap('#7a5a40', '#3a2822', 4)); p, n = toca(ca, h(1.5 * s, 0.7, 0), T @ A(0, 0, -1)); g.posa('ul%d' % s, ovoide(p + n * 0.1, (0.62, 0.55, 0.3), base(T @ A(0, 1, 0), n)), '#ffd06a', w=0.5, emet=1, ombra=0, res=0.06); g.glow(p + n, 2.0, '#ffb648', 0.5)
    for i, (x, L) in enumerate(((-2.6, 3.6), (-1.0, 3.0), (0.8, 2.8), (2.5, 3.5))): floc('se%d' % i, h(x, 3.4, 1.8), T @ A(0.25 * x, -0.2, 1.0), L, 0.95, 30 + i, P3 if i % 2 else P1)
    for i, x in enumerate((-1.5, 0.2, 1.6)): floc('ba%d' % i, h(x, -2.6, 3.4), T @ A(0.2 * x, -1.0, 0.3), 2.6, 0.75, 40 + i, P3)
    p = q(7.0, 9.0, 4.4); g.posa('col', aro(q(6.8, 12.4, 0.6), 3.5, 4.3, 1.0, M @ rot((0, 0, 1), -58), 0.3), '#a83a34', w=0.8, res=0.1); g.posa('pic', esfera(p, 1.35), '#e8b050', w=0.85, brill=0.6, res=0.08); g.glow(p + A(0, 0, 1.4), 5.0, '#ffbe4c', 0.6); g.fanal(p + A(1, 0, 4), '#ffbe4c', 0.5, 7)
    return g

def llac():
    """El llaç que la Teixidora fa a cada lligat."""
    R = H('teixidora'); g = Figura(gir=0, cap=0, U=16, y0=12, alt=14); c = A(0, 7, 0)
    for s in (-1, 1): P = corba([c, c + A(3.0 * s, 2.6, 0.5), c + A(5.6 * s, 1.6, 0.3), c + A(4.4 * s, -1.2, 0.4), c], pas=7); g.posa('an%d' % s, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 0.5, 1], [0.8, 1.15, 0.8]), 9), R.FIL, w=1.0, emet=0.3, pell=drap(R.FIL3, R.FIL, 3)); P = corba([c, c + A(1.6 * s, -2.8, 0.4), c + A(3.4 * s, -5.0, 0.2)], pas=7); g.posa('ca%d' % s, tubm(P, np.interp(np.linspace(0, 1, len(P)), [0, 1], [0.95, 0.35]), 9), R.FIL, w=0.95, emet=0.3, pell=drap(R.FIL3, R.FIL2, 4))
    g.posa('nu', ovoide(c + A(0, 0, 0.9), (1.7, 1.6, 1.4)), R.FIL3, w=1.0, res=0.09, emet=0.35, pell=drap('#ffc0cc', R.FIL, 5)); g.glow(c + A(0, 0, 2), 6, R.LL, 0.4); return g

def nuvol():
    """El núvol petit: el mateix geni que l'heroi, en un pam."""
    R = H('nuvol'); g = Figura(gir=0, cap=0, U=44, y0=26, alt=29); R.cap_nuvol(g, A(1.4, 9.0, 0), np.eye(3), '', 1.18, 0.0, False); return g

def ocell(f):
    """L'ocell de foc, fora de la gàbia: ales amunt i ales avall."""
    R = H('ocellaire'); g = Figura(gir=-14, cap=4, U=40, y0=27, alt=31); T = rot((0, 0, 1), -5); c = A(0, 12.0, 0); k = 1.9; h = lambda *v: c + T @ (A(*v) * k)
    for s in (-1, 1):
        for i in range(5): a = ((22 + 17 * i) if f == 0 else (112 + 13 * i)) * -s; d = T @ rot((0, 0, 1), a) @ A(0, 1, 0); L = (12.6, 12.0, 10.8, 9.2, 7.4)[i]; p = h(1.4 * s, 0.6 - 0.25 * i * (1 if f == 0 else -1), -0.6 - 0.12 * i); R.ploma(g, 'al%d%d' % (s, i), p, d, T @ A(0.15 * s, 0, 1), L, 2.0, ('#ff9a3a', '#ff7a2a', '#e8542a', '#d8402a', '#b02c2a')[i], '#8a1e24', '#fff0a8', 0.85, 3 + i)
    for i, a in enumerate((166, 180, 196)): d = T @ rot((0, 0, 1), a) @ A(0, 1, 0); R.ploma(g, 'cu%d' % i, h(0, -1.6, -0.8), d, T @ A(0, 0, 1), (8.6, 10.4, 8.0)[i], 1.7, '#e8542a', '#8a1e24', '#ffe08a', 0.8, 11 + i)
    R.ocell(g, c, T, k, '', 'oc', False)
    g.glow(c + A(0, 0, 4), 15, R.LL, 0.34); g.fanal(c + A(0, 2, 9), R.LL, 0.5, 11); return g

def astre(v):
    R = H('astrologa'); g = Figura(gir=0, cap=0, U=22, y0=17, alt=19); c = A(0, 9, 0)
    COL = {'1': ('#e88a4a', '#a8442e', '#ffd08a'), '2': ('#58a8d8', '#2c5a9c', '#c8f0ff'), '3': ('#d8b478', '#8a5c44', '#fff0c0'), '4': ('#a87ae0', '#5a3a9c', '#e6ccff')}
    if v == '5': R.estel(g, 'es', c, 8.2, R.LL, rot((0, 0, 1), 10), 1.0, 1.25); g.posa('nu', esfera(c + A(0, 0, 1.2), 2.0), '#ffffff', w=0, emet=1, ombra=0, res=0.09); g.glow(c, 6.5, R.LL, 0.4); return g
    r = {'1': 6.0, '2': 5.2, '3': 4.6, '4': 5.6}[v]; R.astre(g, 'as', c, r, COL[v], int(v) + 2, '#f0d6a0' if v == '3' else None, rot((0, 0, 1), 22), 1.25)
    f = lambda x, y: toca(esfera(c, r), c + A(x, y, 0), (0, 0, -1), 60)
    if v == '1': [(lambda p, n: g.posa('cr%d' % i, ovoide(p, (q, q * 0.8, 0.3), base((0, 1, 0), n)), '#8a3424', w=0.7, res=0.08))(*f(x, y)) for i, (x, y, q) in enumerate(((-2.0, 1.6, 1.3), (2.0, -1.4, 1.6), (0.6, 3.2, 0.9)))]
    if v == '4': [(lambda p, n: g.posa('ta%d' % i, ovoide(p, (q * 1.5, q * 0.8, 0.3), base((0, 1, 0), n)), '#f0dcff', w=0.6, emet=0.5, res=0.08))(*f(x, y)) for i, (x, y, q) in enumerate(((-1.8, 1.4, 1.2), (2.4, 0.2, 0.9)))]
    return g

def fes(v): t = v.split(':'); return dict(sutge=sutge, aspa=aspa, llac=llac, nuvol=nuvol)[v]() if len(t) == 1 else dict(gos=lambda: gos(int(t[1])), ocell=lambda: ocell(int(t[1])), astre=lambda: astre(t[1]))[t[0]]()
NOMS = {'escura_x1': 'sutge', 'moliner_x1': 'aspa', 'pastor_x1': 'gos:0', 'pastor_x2': 'gos:1', 'teixidora_x1': 'llac', 'nuvol_x1': 'nuvol', 'ocellaire_x1': 'ocell:0', 'ocellaire_x2': 'ocell:1', 'astrologa_x1': 'astre:1', 'astrologa_x2': 'astre:2', 'astrologa_x3': 'astre:3', 'astrologa_x4': 'astre:4', 'astrologa_x5': 'astre:5'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(NOMS[n]).fes(n)
