# El de la Processó: camina al voltant de qui el crida, sense dir res, amb la caputxa rodona fins als ulls. Porta l'encenser
# penjat del puny i el fa gronxar a cada pas; l'altra mà la guarda dins la màniga. Dues postures: el braç endavant i enrere.
from peces import *
from mira import Figura, hexa, st
from fig_icones9 import encenser_, clivellar

ROBA, ROBA2, FOSC, CORDA, PELL = '#6d6084', '#3c3450', '#2a2438', '#c9ae72', '#b9b0c4'


def fes(v=0):
    g = Figura(gir=-18, cap=6, U=46, y0=41); B = rot((0, 1, 0), 22); d = 1 if v == 0 else -1; q = lambda *p: B @ A(*p)
    # els peus, l'un davant de l'altre
    bota(g, 'peu1', q(-2.3, 0, 2.6 * d), 22, FOSC, 1.05, 2.2); bota(g, 'peu2', q(2.5, 0.1, -1.6 * d), 22, FOSC, 1.05, 2.2)
    # l'hàbit: cau recte, s'obre a baix i es doblega cap on camina
    P = [(0, 1.0), (7.6, 1.0), (7.3, 3.4), (6.0, 8.0), (4.9, 12.6), (5.3, 16.6), (4.4, 19.4), (0, 20.4)]
    habit = torn(P, (0, 0, 0), B, ang=lambda a, r, y: 1 + 0.075 * np.cos(9 * a + 0.5) * np.clip((13 - y) / 10, 0, 1))
    g.posa('habit', rugos(habit, 0.1, 1.1, 3), ROBA, w=1.1, res=0.15, pell=taques(ROBA, ROBA2, 2.4, 0.24, 3, 0.16, (1, 1.8, 1)), rev='#17131f')
    for x0, x1, y0 in ((-3.4, -4.8, 9.6), (-0.6, -0.9, 8.2), (2.4, 3.4, 9.0)):
        L = [toca(habit, q(x0 + (x1 - x0) * t, y0 - (y0 - 1.8) * t, 20), B @ A(0, 0, -1)) for t in np.linspace(0, 1, 6)]; g.raya([p + n * 0.05 for p, n in L if p is not None], 0.34, marge=0.9)
    # el cordó de la cintura, amb un nus i dos caps que pengen
    C = []
    for t in np.linspace(0, 2 * np.pi, 34): r = B @ A(np.sin(t), 0, np.cos(t)); p, n = toca(habit, A(0, 12.7 - 0.5 * np.cos(t), 0) + r * 16, -r, 30.0); C.append(p + n * 0.25)
    corda(g, 'cordo', C, 0.42, CORDA, w=0.7); nus = C[3] + B @ A(0, 0, 0.3); g.posa('nus', ovoide(nus, (0.95, 0.8, 0.7), B), CORDA, w=0.75, res=0.09)
    for i, (dx, y1) in enumerate(((-0.7, 7.0), (0.9, 7.8))): e = toca(habit, A(0, y1, 0) + (nus - A(0, nus[1], 0)) * 3 + B @ A(dx, 0, 0), -B @ A(np.sin(0.55), 0, np.cos(0.55)), 40.0)[0]; e = nus + A(0, y1 - nus[1], 0) + B @ A(dx, 0, 1.2) if e is None else e + B @ A(0.1, 0, 0.45); corda(g, 'cap%d' % i, corba([nus, (nus + e) / 2 + B @ A(0, 0, 0.5), e], pas=8), 0.34, CORDA, w=0.6); g.posa('borla%d' % i, con(e, e + A(0, -1.3, 0), 0.5, 0.62), CORDA, w=0.6, res=0.08)
    # l'esclavina de les espatlles
    esc = torn([(0, 21.2), (3.2, 21.0), (5.0, 19.0), (6.7, 15.6), (6.2, 15.2), (4.6, 17.4), (0, 18.4)], (0, 0, 0), B, ang=lambda a, r, y: 1 + 0.05 * np.cos(7 * a + 1.2))
    g.posa('esclavina', rugos(esc, 0.08, 1.0, 6), ROBA, w=1.05, res=0.14, pell=taques('#7b6d94', ROBA2, 2.2, 0.26, 6, 0.16), rev='#17131f')
    # la caputxa: rodona, baixa de front, i a dins només dos ulls encesos
    T = B @ rot((1, 0, 0), 12); c = q(0.1, 25.4, 1.2); h = lambda *p: c + T @ A(*p)
    cap = U(ovoide(h(0, 0.2, -0.4), (6.3, 6.4, 6.0), T), ovoide(h(0, -3.6, -1.4), (5.4, 3.6, 4.8), T), ovoide(h(0, 1.6, -4.0), (4.4, 4.2, 3.6), T), k=1.6); cap = treu(cap, ovoide(h(0, -0.7, 5.6), (4.2, 4.6, 4.6), T), k=0.5)
    g.posa('caputxa', rugos(cap, 0.08, 1.1, 8), ROBA, w=1.15, res=0.14, pell=taques('#776990', ROBA2, 2.3, 0.26, 8, 0.16), rev='#17131f'); g.posa('negre', ovoide(h(0, -0.7, 1.2), (4.0, 4.4, 1.8), T), '#0a090f', w=0, pla=1, res=0.15)
    for s in (-1, 1): e = h(1.65 * s, -0.5, 3.3); g.posa('ull%d' % s, ovoide(e, (0.95, 0.62, 0.35), T @ rot((0, 0, 1), -13 * s)), '#ffb45a', w=0, emet=1, res=0.06); g.glow(e, 2.6, '#ff9a4a', 0.55)
    for L in ([(-3.6, 4.6, 4), (-2.0, 6.0, 3), (0.4, 6.5, 2)], [(4.6, 2.6, 4), (5.6, -0.6, 3), (5.0, -3.4, 3)]): R_ = [toca(cap, h(x, y, 14), T @ A(0, 0, -1)) for x, y, z in L]; g.raya([p + n * 0.05 for p, n in R_ if p is not None], 0.32, marge=0.9)
    # el braç de l'encenser: la màniga ampla, el puny i la cadena
    esp = q(4.4, 17.4, 0.8); colze = q(8.2, 13.6, 2.6 + 1.0 * d); puny_ = q(9.0, 16.4, 7.0 + 1.6 * d)
    man = U(con(esp, colze, 2.3, 2.5), con(colze, puny_ - (puny_ - colze) * 0.18, 2.4, 2.9), k=1.0); g.posa('maniga', treu(man, con(puny_ - (puny_ - colze) * 0.32, puny_ + (puny_ - colze) * 0.3, 1.3, 2.6), k=0.3), ROBA, w=1.1, res=0.14, pell=taques('#776990', ROBA2, 2.0, 0.26, 9, 0.16), rev='#17131f')
    puny(g, 'ma', puny_, (0, 1, 0.1), puny_ - colze, PELL, r=0.3, k=0.98, w=0.85)
    # l'altre braç, amb la mà ficada a la màniga, sobre el ventre
    g.posa('maniga2', U(con(q(-4.6, 17.0, 1.2), q(-6.4, 13.0, 3.6), 2.2, 2.4), con(q(-6.4, 13.0, 3.6), q(-1.4, 13.6, 6.4), 2.4, 2.3), k=1.0), ROBA, w=1.1, res=0.14, pell=taques('#776990', ROBA2, 2.0, 0.26, 10, 0.16))
    # l'encenser, que penja del puny i es gronxa
    m = marca(g); f = encenser_(g, 'e', puny_ + A(0, -10.4, 0), 0.46, True, puny_ + A(0, -0.6, 0)); mou(g, m, rot(B @ A(1, 0, 0), -26 * d) @ rot(B @ A(0, 0, 1), 8), c=puny_)
    return g


NOMS = {'monjo': 0, 'monjo_a': 1}
if __name__ == '__main__': [fes(v).fes(k) for k, v in NOMS.items()]
