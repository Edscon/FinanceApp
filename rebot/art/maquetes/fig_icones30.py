# Icones (30): les de les missions i el passi (0.091). El segell de lacre que es guanya fent feines, el cofre de les fites quan ja és buit,
# l'estendard del botó del passi i els dos escuts de pagament: el de ferro i el d'or.
from fig_icones28 import *
from fig_baguls import posts, llenya, rovell
from fig_icones import OR, OR2

LA, LA2 = '#b3262c', '#5c1018'
FU_, FU2_ = '#7a563a', '#3a271d'

def tela(q, w, h, dents=5, prof=0.3, s=3, ona=0.5, n=2.2, nu=44, nv=22):   # un drap penjat de dalt, amb la vora de baix estripada
    G = np.zeros((nu, nv, 3))
    for i, u in enumerate(np.linspace(-1, 1, nu)):
        for j, v in enumerate(np.linspace(0, 1, nv)): G[i, j] = q(w * u * (1 - 0.05 * v), -h * v, ona * (0.35 + v) * np.sin(n * np.pi * u + s))
    return graella(esparraca(G, prof, dents, s))

def segell(g):
    """Un segell de lacre amb una calavera marcada i dues cintes al darrere. Encara hi ha una gota que no va arribar a caure."""
    T = g.R.T @ rot(Y_, -8) @ rot(X_, 8); q = lambda x, y, z=0.0: g.R.T @ A(0, 2.2, 0) + T @ A(x, y, z); rg = np.random.default_rng(7)
    for i, (a, l, c) in enumerate(((-21, 16.5, '#8d8069'), (17, 14.6, '#a3957b'))):
        B = T @ rot(Z_, a); p = lambda x, y, z=0.0, B=B: q(0, -2, -2.2 - i * 0.6) + B @ A(x, y, z)
        g.posa('ci%d' % i, placa([(-3.1, 0), (3.1, 0), (3.3, -l), (0.1, -l + 3.2), (-3.2, -l - 0.6)], 0.35, p(0, 0), B, r=0.1), c, w=1.5, res=0.16, pell=taques(c, '#5c4f3e', 2.2, 0.28, 3 + i, 0.14))
    P = []
    for a in np.linspace(0, 2 * np.pi, 40, endpoint=False): r = 10.6 + 0.75 * np.sin(3 * a + 0.6) + 0.6 * np.sin(5 * a + 2.0) + 0.3 * np.sin(9 * a); P.append((r * np.cos(a), r * np.sin(a)))
    cos = U(placa(P, 1.7, q(0, 0), T, r=1.1, suau=True), ovoide(q(9.6, -7.4, 0), (2.0, 2.9, 1.5), T @ rot(Z_, 40)), k=1.6)
    cos = U(treu(cos, torn([(0, 0.7), (7.4, 0.7), (7.9, 6), (0, 6)], q(0, 0), T @ rot(X_, 90)), k=0.5), aro(q(0, 0, 0.9), 7.0, 8.0, 0.75, T @ rot(X_, 90)), k=0.4)
    g.posa('la', rugos(cos, 0.16, 2.6, 4), LA, w=1.75, res=0.16, brill=0.75, pell=taques('#c02c32', LA2, 2.6, 0.26, 5, 0.16))
    s, k = crani(g, 'k', q(0, 0.9, 0.3), T, 1.06, '#d0383c', w=1.15, ull=None, fons='#4a0b12', dents=4, pell=taques('#d5403f', '#7a141c', 2.0, 0.26, 6, 0.12))
    g.raya([q(-9.4, 3.6, 2.2), q(-6.4, 3.2, 2.2), q(-5.6, 1.2, 2.2)], 0.55, marge=1.4)

def buit(g):
    """El mateix cofre de les icones, obert i sense res: només pols, una teranyina i una moneda que ningú no va voler."""
    T = g.R.T @ rot(Y_, -20) @ rot(X_, 14); q = lambda x, y, z=0.0: g.R.T @ A(0, -1.4, 0) + T @ A(x, y, z)
    fu = lambda s: taques(FU_, FU2_, 2.6, 0.26, s, 0.14, (3, 0.7, 1)); me = lambda s: dict(brill=0.5, pell=taques(OR, OR2, 2.0, 0.28, s, 0.12))
    caixa_ = treu(caixa(q(0, -5.6, 0), (9.8, 4.8, 6.4), 0.4, T), caixa(q(0, -2.6, 0), (8.5, 5.6, 5.1), 0.3, T))
    g.posa('b', rugos(caixa_, 0.10, 2.4, 3), FU_, w=1.65, res=0.17, pell=fu(3)); g.posa('fo', caixa(q(0, -6.6, 0), (8.5, 2.6, 5.1), 0.2, T), '#120d10', w=0, pla=1, res=0.2)
    D = T @ rot(X_, -100); Y = lambda x, y, z=0.0: q(0, -0.7, -6.4) + D @ A(x, y, z + 6.4)   # la tapa, oberta del tot
    tall = lambda m, x0, x1: comu(m, comu(pla(Y(x1, 0, 0), D @ A(1, 0, 0)), comu(pla(Y(x0, 0, 0), D @ A(-1, 0, 0)), pla(Y(0, 0, 0), D @ A(0, -1, 0)))))
    mitja = lambda x0, x1, r, r_: treu(tall(con(Y(x0, 0, 0), Y(x1, 0, 0), r, r), x0, x1), con(Y(x0 - 9, 0, 0), Y(x1 + 9, 0, 0), r_, r_)) if r_ else tall(con(Y(x0, 0, 0), Y(x1, 0, 0), r, r), x0, x1)
    ta = treu(mitja(-9.8, 9.8, 6.5, 0), tall(con(Y(-8.6, 0, 0), Y(8.6, 0, 0), 5.3, 5.3), -8.6, 8.6))
    g.posa('t', rugos(ta, 0.10, 2.4, 5), FU_, w=1.65, res=0.17, pell=fu(6))
    for i, x in enumerate((-7.2, 7.2)):
        g.posa('fb%d' % i, treu(caixa(q(x, -5.6, 0), (1.35, 5.1, 6.9), 0.25, T), caixa(q(x, -2.8, 0), (2, 5.9, 5.1), 0.2, T)), OR, w=1.35, res=0.16, **me(3 + i))
        g.posa('ft%d' % i, mitja(x - 1.3, x + 1.3, 7.05, 6.2), OR, w=1.35, res=0.16, **me(5 + i))
        for y in (-3.2, -8.6): reblo(g, 'r%d%d' % (i, int(-y)), q(x, y, 7.0), T @ A(0, 0, 1), '#d9c07a', 0.5, 0.6)
    g.posa('p', placa([(-2.0, 1.4), (2.0, 1.4), (2.0, -1.6), (0, -3.4), (-2.0, -1.6)], 0.5, q(0, -3.0, 6.9), T, r=0.15), OR, w=1.3, res=0.13, **me(8)); g.posa('po', ovoide(q(0, -3.4, 7.5), (0.55, 0.95, 0.2), T), '#17100c', w=0, pla=1, res=0.07)
    C = q(-8.3, -1.0, 4.9)   # la teranyina de la cantonada
    F = [q(-8.3, -1.0, -1.6), q(-5.4, -1.0, 0.4), q(-2.6, -1.0, 4.9)]
    for f in F: g.raya([C + A(0, 0, 0.4), f + A(0, 0, 0.4)], 0.42, marge=3)
    for t in (0.45, 0.78): g.raya([C + (f - C) * t + A(0, 0.2, 0.4) for f in F], 0.36, marge=3)

def estendard(g):
    """L'estendard del passi: un drap vermell estripat que penja d'una asta de ferro, amb una calavera cosida."""
    T = g.R.T @ rot(Y_, 12); q = lambda x, y, z=0.0: g.R.T @ A(0, 10.2, 0) + T @ A(x, y, z)
    g.posa('as', rugos(con(q(-10.6, 0), q(10.6, 0), 0.95, 0.95), 0.06, 1.4, 3), FE_, w=1.5, res=0.14, **fef(3))
    for s in (-1, 1):
        g.posa('pu%d' % s, torn([(0, -0.4), (1.9, 0), (1.5, 1.4), (0.6, 2.0), (0, 4.6)], q(10.4 * s, 0), T @ rot(Z_, -90 * s)), BR_, w=1.4, res=0.13, brill=0.5, pell=taques(BR_, BR2_, 1.6, 0.28, 4))
        g.posa('an%d' % s, aro(q(6.0 * s, 0.1), 0.9, 1.6, 1.0, T @ rot(Z_, 90)), BR_, w=1.2, res=0.12, brill=0.5)
    m = tela(lambda x, y, z: q(x, y - 0.9, z + 0.5), 8.6, 21.0, 5, 0.34, 5, 0.55)
    g.posa('dr', m, '#8e1f26', w=1.75, rev='#3c0d14', res=0.17, pell=taques('#9c242b', '#4a0f18', 2.8, 0.26, 6, 0.16, (1, 0.4, 1)))
    for s in (-1, 1): g.raya([q(x * s, y, 2.2) for x, y in ((7.0, -2.6), (6.9, -7.0), (6.7, -12.6))], 0.6, marge=1.4)
    crani(g, 'k', q(0, -7.8, 1.5), T, 1.02, '#d8c9a8', w=1.15, ull=None, fons='#2a0a10', dents=4, pell=taques('#dccfb0', '#8d7a5c', 2.0, 0.28, 5, 0.12))

def escut(g, or_):
    """Els dos passis. El de ferro, mig rovellat, amb la flama blava dels fars. El d'or, amb corona i foc encès."""
    T = g.R.T @ rot(Y_, -10 if or_ else 10) @ rot(X_, 4); q = lambda x, y, z=0.0: g.R.T @ A(0, -1.2 if or_ else 0.6, 0) + T @ A(x, y, z)
    a, b = (OR, OR2) if or_ else (FE_, FE2_); pe = (lambda s: dict(brill=0.55, pell=taques(a, b, 2.2, 0.28, s, 0.12))) if or_ else (lambda s: dict(brill=0.45, pell=rovell(s)))
    F = np.array([(-9.4, 8.6), (-4.8, 9.2), (0, 10.6), (4.8, 9.2), (9.4, 8.6), (9.6, 1.0), (7.6, -5.6), (3.8, -10.2), (0, -12.8), (-3.8, -10.2), (-7.6, -5.6), (-9.6, 1.0)])
    if not or_:   # dues destrals creuades al darrere
        for s in (-1, 1):
            B = T @ rot(Z_, 40 * s); p = lambda x, y, z=0.0, B=B: q(0, 0, -2.6 - 0.8 * s) + B @ A(x, y, z)
            g.posa('ma%d' % s, con(p(0, -17.6), p(0, 17.8), 0.95, 0.85), '#6b4a33', w=1.3, res=0.14, pell=taques('#75523a', '#3a271d', 2, 0.26, 3, 0.12, (1, 0.3, 1)))
            g.posa('fu%d' % s, placa([(-0.6, 17.4), (-5.2, 19.4), (-7.0, 15.0), (-5.0, 10.6), (-0.6, 12.6)] if s > 0 else [(0.6, 17.4), (0.6, 12.6), (5.0, 10.6), (7.0, 15.0), (5.2, 19.4)], 0.6, p(0, 0), B, r=0.1, bisell=0.7), '#a4a9b6', w=1.4, res=0.14, brill=0.6, pell=taques('#aab0bc', '#5b6072', 2, 0.26, 4 + s))
    g.posa('vo', rugos(placa(F, 1.4, q(0, 0), T, r=0.35, suau=True), 0.09, 2.0, 4), a, w=1.75, res=0.17, **pe(4))
    g.posa('ca', rugos(placa(F * 0.80, 0.7, q(0, -0.1, 1.5), T, r=0.25, suau=True), 0.07, 2.0, 6), '#7c1b24' if or_ else '#2c3346', w=1.2, res=0.16, pell=taques('#8a2029', '#3c0d14', 2.8, 0.26, 7, 0.14) if or_ else taques('#343c52', '#191d2a', 2.8, 0.26, 7, 0.14))
    for i, k in enumerate((1, 3, 5, 6, 8, 10, 11, 7, 9)): x, y = F[k] * 0.90; reblo(g, 'rb%d' % i, q(x, y, 1.7), T @ A(0, 0, 1), '#e6cf86' if or_ else '#a9adb8', 0.55, 0.55)
    if or_:
        crani(g, 'k', q(0, -0.8, 2.2), T, 1.16, '#e0b64e', w=1.25, ull='#ff7a2a', fons='#2a0c0a', dents=4, pell=taques('#e8c25c', '#8a5f24', 2.0, 0.28, 5, 0.12))
        C = [(-7.4, 9.6), (7.4, 9.6), (9.0, 17.0), (4.6, 13.2), (0, 19.0), (-4.6, 13.2), (-9.0, 17.0)]
        g.posa('co', rugos(placa(C, 1.2, q(0, 0.2, 0.6), T, r=0.2, bisell=0.4), 0.06, 1.6, 8), a, w=1.6, res=0.15, **pe(8)); g.posa('cg', gemma(q(0, 10.4, 2.0), T @ A(0, 1, 0.0), 2.6, 1.5, 6, 3, 0.4), '#c02c3a', w=1.0, res=0.1, brill=0.9)
        for s in (-1, 1): g.posa('cb%d' % s, esfera(q(9.0 * s, 17.2, 0.6), 1.05), a, w=1.1, res=0.1, brill=0.6)
        g.posa('cc', esfera(q(0, 19.2, 0.6), 1.25), '#c02c3a', w=1.1, res=0.1, brill=0.9)
    else:
        ble(g, 'fl', q(-0.3, -7.4, 5.0), 12.4, 0.10); g.glow(q(-0.3, -1.6, 5), 7.0, '#2f8cff', 0.42)

BR_, BR2_ = '#a07a3c', '#4e3a26'
def fes(v):
    g = fig(U=46 if v == 'or' else 42 if v == 'ferro' else 36, gir=-8, cap=9)
    {'segell': segell, 'buit': buit, 'passi': estendard, 'ferro': lambda g: escut(g, 0), 'or': lambda g: escut(g, 1)}[v](g); return g
NOMS = {'ic_segell': 'segell', 'ic_cofre_buit': 'buit', 'ic_passi': 'passi', 'ic_passi1': 'ferro', 'ic_passi2': 'or'}
