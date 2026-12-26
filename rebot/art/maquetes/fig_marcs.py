# Marcs de les targetes: un per raresa, un per a les coses maleïdes, un per a les fusions i un per a les troballes rares. Es miren de cara.
# Al joc es tallen en nou trossos (art/marcs.py): les cantonades no canvien de mida i els costats es repeteixen, així
# que el mig de cada costat (de -7 a 7) ha de poder anar seguit d'ell mateix.
from peces import *
from fig_icones import *
import maq

L, T = 17.0, 7.0   # on passa el mig del llistó, i mig tram que es repeteix
FE, FE2, FE3 = '#6d6b78', '#3f3d49', '#9a98a6'
TQ, TQ2 = '#39b2c2', '#17697a'
CO, CO2, CO3 = '#d2693a', '#74301e', '#f2a263'
ES, ES2, ES3 = '#6b5488', '#352748', '#a68ad0'


def tor(c, r, g, k=1.0):
    """Una anella de cara, sense cap junta. k: com d'aixafada és de gruix."""
    c = np.asarray(c, float); f = lambda P: np.hypot(np.hypot(P[:, 0] - c[0], P[:, 1] - c[1]) - r, (P[:, 2] - c[2]) / k) - g
    return maq.S(f, c - (r + g, r + g, g * k), c + (r + g, r + g, g * k))


def full(): return Figura(gir=0, cap=0, D=4000, U=42, y0=21, px=30)
def gira(i): return rot((0, 0, 1), 90 * i)   # els quatre costats, i les quatre cantonades, són la mateixa peça girada


def llisto(g, n, amb, alt, z, col, col2, w=1.2, off=0.0, r=0.3, s=3, **o):
    """Un llistó a cada costat. amb i alt: mitja amplada i mig gruix; off: cap enfora (+) o cap endins (-)."""
    for i in range(4):
        R = gira(i); e = tuple(np.abs(R @ A(3.2, 0.5, 1)) + 0.3); g.posa(n + str(i), caixa(R @ A(0, L + off, z), (L + off, amb, alt), r, R), col, w=w, res=0.13, pell=taques(col, col2, 1.7, 0.26, s + i, 0.16, e), **o)


def escaire(g, n, llarg, amb, z, gruix, col, col2, w=1.35, punta=1.6, brill=0.3, s=5):
    """La peça que cavalca cada cantonada: una ela amb les puntes esmussades."""
    a, b, k = L + amb, L - amb, L + amb - llarg
    P = [(k, b), (k - punta, L), (k, a), (a - 1.3, a), (a, a - 1.3), (a, k), (L, k - punta), (b, k), (b, b)]
    for i in range(4): R = gira(i); g.posa(n + str(i), placa(P, gruix, R @ A(0, 0, z), R, r=0.3), col, w=w, res=0.13, brill=brill, pell=taques(col, col2, 1.6, 0.26, s + i, 0.16))


def fes(v):
    g = full()
    if v == 'ferro':        # comuna: ferro llis, amb una cantonera i un rebló gros a cada punta
        llisto(g, 'a', 1.35, 0.8, 0, FE2, '#2b2932', w=1.25); llisto(g, 'b', 0.42, 1.1, 0, FE, FE2, w=0.5, s=9)
        escaire(g, 'e', 8.4, 2.1, 0.9, 0.9, FE, FE2)
        for i in range(4):
            R = gira(i); g.posa('r%d' % i, ovoide(R @ A(L, L, 1.9), (1.25, 1.25, 0.8), R), FE3, w=0.9, brill=0.6, res=0.09, pell=metall(FE3, FE, 4 + i))
            for x, y in ((L - 5.0, L), (L, L - 5.0)): g.posa('s%d%d' % (i, x > y), ovoide(R @ A(x, y, 1.8), (0.62, 0.62, 0.42), R), FE3, w=0.65, brill=0.5, res=0.07)
    elif v == 'esmalt':     # poc comuna: acer amb un filet d'esmalt turquesa, i un robí del mateix color a cada cantonada
        llisto(g, 'a', 1.45, 0.8, 0, FE2, '#2b2932', w=1.25); llisto(g, 'b', 0.5, 1.15, 0, TQ, TQ2, w=0.65, s=9, emet=0.3, brill=0.6)
        escaire(g, 'e', 8.0, 2.3, 0.9, 0.9, '#8790a0', '#4f5666')
        for i in range(4):
            R = gira(i); c = R @ A(L, L, 1.4); g.posa('q%d' % i, placa([(2.5, 0), (0, 2.5), (-2.5, 0), (0, -2.5)], 1.0, c, R, r=0.2, bisell=0.6), '#aab3c2', w=1.0, res=0.09, brill=0.4, pell=metall('#b9c1ce', '#646c7c', 4 + i))
            g.posa('g%d' % i, placa([(1.6, 0), (0, 1.6), (-1.6, 0), (0, -1.6)], 1.3, c + A(0, 0, 0.8), R, r=0.05, bisell=0.9), TQ, w=0.75, res=0.07, brill=1.0, emet=0.45, pell=taques('#7fe6ee', TQ, 1.0, 0.36, 3 + i)); g.glow(c + A(0, 0, 2), 3.4, '#4fe0ee', 0.35)
    elif v == 'ametista':   # troballa rara: ferro fosc amb un filet violeta i un pom de cristalls a cada cantonada
        llisto(g, 'a', 1.5, 0.8, 0, '#453f55', '#282432', w=1.25); llisto(g, 'b', 0.55, 1.15, 0, '#a56af0', '#5a2f96', w=0.65, s=9, emet=0.35, brill=0.6)
        for i in range(4):
            R = gira(i); c = R @ A(L - 0.4, L - 0.4, 1.0)
            for j, (an, l, r) in enumerate(((8, 4.6, 1.3), (82, 4.6, 1.3), (45, 5.6, 1.8), (176, 6.6, 1.35), (-86, 6.6, 1.35), (225, 4.6, 1.3))):
                d = R @ A(np.cos(np.radians(an)), np.sin(np.radians(an)), 0.30); g.posa('g%d%d' % (i, j), gemma(c, d, l, r, 5, 3 * i + j + 1, punta=0.42), '#b98af2', w=0.95, res=0.08, brill=0.9, emet=0.22, pell=taques('#dcbcff', '#8450cc', 1.4, 0.3, j + i))
            g.posa('n%d' % i, ovoide(c + A(0, 0, 0.9), (1.9, 1.9, 1.0), R), '#f0dcff', w=0.8, brill=1.0, res=0.08, emet=0.5, pell=taques('#f6e8ff', '#b98af2', 1.0, 0.34, 4 + i)); g.glow(c + A(0, 0, 3), 5.4, '#b06cff', 0.45)
    elif v == 'or':         # rara: motllura d'or i dues volutes que neixen de cada cantonada
        llisto(g, 'a', 1.6, 0.6, -0.4, OR2, '#5f3f18', w=1.25); llisto(g, 'b', 0.72, 1.35, 0, OR, OR2, w=0.75, off=0.35, r=0.65, s=9, brill=0.7); llisto(g, 'c', 0.3, 0.9, 0, OR3, OR, w=0.45, off=-1.1, r=0.25, s=4, brill=0.5)
        for i in range(4):
            R = gira(i)
            for s in (0, 1):    # una voluta cap a cada costat: la segona és la primera reflectida per la diagonal
                m = (lambda x, y: A(y, x)) if s else (lambda x, y: A(x, y)); t = np.linspace(0, 1, 40); th = np.radians(-60 + 560 * t); r = 2.7 * (1 - t) ** 0.8 + 0.25
                Sp = [np.r_[m(L - 6.6 + r_ * np.cos(a), L - 0.4 + r_ * np.sin(a)), 1.5] for r_, a in zip(r, th)]; P = np.array([np.r_[m(L + 1.0, L - 1.6), 1.4], np.r_[m(L - 2.4, L - 2.6), 1.6]] + Sp)
                P = np.vstack([corba(P[:4], pas=6)[:-6], P[3:]]); g.posa('v%d%d' % (i, s), tubm(P @ R.T, np.linspace(0.95, 0.42, len(P)), 9), OR, w=0.95, brill=0.7, pell=metall('#eebd58', OR2, 4 + i))
            f = [(0, -0.4), (1.7, -2.4), (2.1, -5.0), (0, -8.6), (-2.1, -5.0), (-1.7, -2.4)]; D = R @ rot((0, 0, 1), -45); g.posa('f%d' % i, placa(f, 1.0, R @ A(L - 0.4, L - 0.4, 1.5), D, r=0.1, bisell=0.5, suau=True), OR, w=1.0, res=0.1, brill=0.15, pell=metall('#eebd58', OR2, 7 + i)); g.raya([R @ A(L - 0.4, L - 0.4, 2.6) + D @ A(0, -y, 0) for y in (2.2, 4.4, 7.4)], 0.4, marge=0.9)
            g.posa('b%d' % i, ovoide(R @ A(L + 0.4, L + 0.4, 2.0), (2.1, 2.1, 1.2), R), OR, w=1.1, res=0.1, brill=0.7, pell=metall('#eebd58', OR2, 9 + i)); g.posa('g%d' % i, ovoide(R @ A(L + 0.4, L + 0.4, 3.0), (1.1, 1.1, 0.8), R), '#ff9a2e', w=0.75, res=0.07, brill=1.0, emet=0.4); g.glow(R @ A(L + 0.4, L + 0.4, 4), 3.4, '#ffb84a', 0.35)
    elif v == 'coure':      # llegendària: coure roent, amb llengües de foc que surten de les cantonades
        llisto(g, 'a', 1.7, 0.7, -0.3, CO2, '#431712', w=1.3); llisto(g, 'b', 0.62, 1.25, 0, CO, CO2, w=0.75, off=0.55, r=0.5, s=9, brill=0.6); llisto(g, 'c', 0.34, 0.95, 0, '#ff9a3c', '#e0501e', w=0.4, off=-0.95, r=0.25, s=4, emet=0.8)
        ll = [(0, 0), (1.5, 1.6), (1.7, 3.6), (0.7, 5.4), (0.9, 7.6), (-0.6, 9.4), (-0.5, 6.6), (-1.7, 4.6), (-1.6, 1.8)]
        for i in range(4):
            R = gira(i); c = A(L + 0.2, L + 0.2, 1.4)
            for j, (an, k, z) in enumerate(((90, 0.98, 0.0), (0, 0.98, 0.0), (117, 0.62, 0.5), (-27, 0.62, 0.5), (45, 0.52, 0.7))):   # an: cap on tira la flama; dues seguint els costats i les altres, enfora
                an = {90: 180, 0: -90, 117: 207, -27: -117, 45: 45}[an]; q = -1 if j in (1, 3) else 1; D = R @ rot((0, 0, 1), an - 90); F = [(x * k * q, y * k) for x, y in ll][::q]; g.posa('f%d%d' % (i, j), placa(F, 0.9, R @ (c + A(0, 0, z)), D, r=0.1, bisell=0.55, suau=True), CO, w=0.95, res=0.1, brill=0.5, pell=taques('#e8874a', CO2, 1.5, 0.2, 5 + i + j))
            g.posa('b%d' % i, ovoide(R @ (c + A(0, 0, 0.8)), (2.5, 2.5, 1.3), R), CO, w=1.15, res=0.1, brill=0.5, pell=taques('#e08048', CO2, 1.5, 0.2, 5 + i)); g.posa('g%d' % i, ovoide(R @ (c + A(0, 0, 1.9)), (1.35, 1.35, 0.8), R), '#ffd07a', w=0.7, res=0.07, emet=1); g.glow(R @ (c + A(0, 0, 3)), 5.0, '#ff7a2a', 0.5)
    elif v in ('espines', 'trena'):
        m = v == 'espines'; per = 2 * T / (2 if m else 4); a_ = 1.0 if m else 0.95; r_ = 0.86 if m else 0.98; z0 = 0.0
        for i in range(4):      # dos cordons que s'enrosquen: un nombre sencer de voltes a cada tram, perquè el tros es repeteixi
            R = gira(i); x = np.linspace(-L, L, 240)
            for k in range(2):
                b = 2 * np.pi * x / per + np.pi * k; P = np.stack([x, L + a_ * np.sin(b), z0 + a_ * np.cos(b)], 1) @ R.T; col = (ES, ES3)[k] if m else (OR, TQ)[k]; c2 = (ES2, ES)[k] if m else (OR2, TQ2)[k]
                g.posa('t%d%d' % (i, k), tubm(P, r_ * (1 if not (m and k) else 0.62), 10), col, w=1.0, brill=0.0 if m else 0.6, pell=taques(col, c2, 1.5, 0.24, 3 + i + 5 * k))
            if m:               # una espina a cada mitja volta, ara cap enfora ara cap endins
                for j, x0 in enumerate(np.arange(-L + per / 4, L, per / 2)): q = 1 if j % 2 else -1; p = R @ A(x0, L + 1.0 * q, 0.7); g.posa('e%d%d' % (i, j), con(p, p + R @ A(1.1, 2.5 * q, 0.7), 0.62, 0.06), '#cbb6ea', w=0.75, res=0.08, pell=taques('#d9c8f2', ES, 1.0, 0.3, j))
        for i in range(4):
            R = gira(i); c = R @ A(L, L, 1.2)
            if m:               # un nus, amb sis espines i una llum malalta a dins
                g.posa('n%d' % i, tor(c, 2.7, 0.95), ES, w=1.1, res=0.11, pell=taques(ES, ES2, 1.5, 0.24, 7 + i)); g.posa('m%d' % i, ovoide(c, (2.2, 2.2, 0.8)), '#1a1024', w=0.6, res=0.1); g.posa('u%d' % i, ovoide(c + A(0, 0, 0.9), (1.1, 1.1, 0.7)), '#d79bff', w=0.5, emet=1, res=0.07); g.glow(c + A(0, 0, 2), 4.4, '#b06cf0', 0.5)
                for j in range(6): t = np.radians(15 + 60 * j); d = A(np.cos(t), np.sin(t), 0.25); g.posa('p%d%d' % (i, j), con(c + d * 2.6, c + d * (4.0 if max(abs(np.sign(c[0]) + d[0]), abs(np.sign(c[1]) + d[1])) > 1.6 else 5.0), 0.72, 0.06), '#cbb6ea', w=0.8, res=0.08, pell=taques('#d9c8f2', ES, 1.0, 0.3, j))
            else:               # una anella d'or que lliga els dos cordons
                g.posa('n%d' % i, tor(c + A(0, 0, 0.4), 3.0, 1.0), OR, w=1.2, res=0.11, brill=0.8, pell=metall('#eebd58', OR2, 5 + i)); g.posa('m%d' % i, ovoide(c, (2.5, 2.5, 1.0)), '#20343c', w=0.6, res=0.1); g.posa('u%d' % i, placa(estel(4, 2.1, 0.8), 0.9, c + A(0, 0, 1.0), R, r=0.05, bisell=0.7), '#d6fbff', w=0.6, emet=0.8, res=0.07); g.glow(c + A(0, 0, 2), 4.4, '#7fe9f5', 0.45)
    return g


NOMS = {'marc_' + k: k for k in ('ferro', 'esmalt', 'or', 'coure', 'espines', 'trena', 'ametista')}
if __name__ == '__main__': fes('ferro').fes('marc_ferro')
