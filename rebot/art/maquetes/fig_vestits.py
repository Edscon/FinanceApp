# Els aspectes de temporada: un heroi de sempre amb una altra roba, uns altres colors i alguna peça de més. El cos, les mans i les postures són els de la seva maqueta.
import sys
from heroi import *
import fig_heroi_fanaler as FA, fig_heroi_arlequi as AR, fig_heroi_hivernera as HI, fig_heroi_llop as LL_

def damunt(m, nom, fn):
    """Hi afegeix peces just després d'una funció de la maqueta de sempre: fn(el que ha tornat, i el que ha rebut)."""
    f = getattr(m, nom)
    def nova(*a, **k): r = f(*a, **k); fn(r, *a, **k); return r
    setattr(m, nom, nova)

# ---------- El Fanaler de la nevada: va sortir a encendre els fanals el dia que va començar a nevar, i encara no ha parat ni l'un ni l'altra ----------
def nevada():
    vars(FA).update(ABR='#4a2c3a', ABR2='#1c1019', PEL='#6a2836', PEL2='#280d17', REV='#1b2440', BOT='#33262b', VERM='#2f6db4', VERM2='#12264f', LL='#ff9a35', CYAN=('#dc5a14', '#ffb43a', '#fff7d6'), VIDRE=('#e0781e', '#7c3210', '#2a0f0c', '#8a3f14'), CARA='#fffbe4')
    neu = lambda s: drap('#eef3fb', '#8ea0c4', s, 0.5, 0.05, 0.5)
    def al_cap(q, g, c, T, k=1.0, cara='', *_, **__):
        # la neu que se li ha anat fent a la vora, i els caramells que en pengen
        for i, (x, z, r) in enumerate(((-4.6, 4.7, 1.5), (-2.9, 5.2, 1.15), (3.1, 5.2, 1.25), (4.8, 4.6, 1.6), (5.2, 1.4, 1.35), (5.3, -2.0, 1.4), (-5.2, 1.6, 1.4), (-5.3, -1.8, 1.3))): g.posa('neu%d' % i, ovoide(q(x, 10.45, z), (r * 1.25 * k, r * 0.78 * k, r * 1.1 * k), T), '#eef3fb', w=0.95, res=0.11, pell=neu(i))
        for i, (x, z, L, r) in enumerate(((-5.1, 4.9, 6.4, 0.85), (-3.7, 5.5, 3.2, 0.62), (3.6, 5.5, 2.6, 0.6), (5.2, 4.8, 5.2, 0.8), (5.6, 2.2, 3.4, 0.62), (5.6, -0.4, 4.6, 0.7))): HI.caramell(g, 'car%d' % i, q(x, 9.3, z), T @ A(0.03 * x, -1, 0), L * k, r * k, i + 1, 0.85, 0.25)
    damunt(FA, 'cap_fanal', al_cap)
    def pell_(_, g, cc, *__, **___):
        # la pell d'un animal gros i blanc, damunt de l'esclavina
        o = (cc - A(0.3, 22.2, 0.9)) / 1.2; S_ = U(ovoide(A(0, 18.6, 0.2) + o, (8.6, 4.4, 7.0)), con(A(-4, 19.0, 0.4) + o, A(-9.0, 17.0, 0.9) + o, 4.0, 3.9), con(A(4, 19.0, 0.4) + o, A(8.8, 17.2, 1.1) + o, 4.0, 3.8), k=1.8)
        pel = lambda s: (lambda V, N: (lambda C: C + (hexa('#ffffff') - C) * (st(0.25, 0.95, N[:, 1]) * 0.6)[:, None])(taques('#d3dbea', '#8292b6', 1.7, 0.1, s, 0.4, (0.6, 1.4, 0.6))(V, N))); g.posa('pell', S_, '#dfe5f0', w=1.0, res=0.14, pell=pel(3)); F = []
        for y, r_, L, N_, f in ((14.9, 1.55, 5.6, 21, 0.0), (17.0, 1.6, 4.8, 18, 0.5), (19.4, 1.5, 3.9, 14, 0.2)):
            for i in range(N_):
                a = 2 * np.pi * (i + f) / N_; s = A(np.sin(a) * 26, y + 0.7 * np.sin(i * 2.3), np.cos(a) * 21) + o; v = A(0, y, 0) + o - s; p, _n = toca(S_, s, v); d = A(np.sin(a), 0, np.cos(a)); l = L * (1 + 0.24 * np.sin(i * 3.7 + y)); F.append((p - d * 0.7 + A(0, 1.2, 0), p + d * l * 0.38 + A(-1.1 + 0.5 * np.sin(i * 1.9), -l * 0.92, 0), r_ * (1 + 0.15 * np.sin(i * 5.1))))
        LL_.flocs(g, 'pl', F, '#dfe5f0', pel(7), 0.85)
    damunt(FA, 'bufanda', pell_); return FA

# ---------- L'Arlequí de gala: l'última nit de Carnaval va posar-se el vestit d'or, i des de llavors és sempre l'última nit ----------
def gala():
    vars(AR).update(VER='#c08a2c', VER2='#51300f', NIT='#262230', NIT2='#0e0c14', POR='#2a2632', POR2='#100e16', OR='#f0cf7e', OR2='#8a5f22', LL='#ffa93a', BRASA='#ff7a14', FOSCA='#160805', PINT='#d6a03c', RIU='#fff3cc', PUNTA='#8c1e34', PUNTA2='#3c0a18')
    coll = AR.gorgera
    def clara(*a, **k):
        fosc = AR.POR, AR.POR2; AR.POR, AR.POR2 = '#f1e8d6', '#a08a78'; coll(*a, **k); AR.POR, AR.POR2 = fosc
    AR.gorgera = clara; return AR

DE = {'neu_fanaler': nevada, 'gala_arlequi': gala}
FETS = {}
def fes(nom):
    base = next(b for b in DE if nom.startswith(b)); FETS[base] = FETS.get(base) or DE[base]()  # la maqueta de sempre, canviada un sol cop
    if nom.endswith('_bola'): import fig_boles as BO; BO.VIDRE = ('#e8872a', '#8a3c12', '#2a120c'); return BO.fes(base.split('_')[1])  # la bola agafa els colors de la maqueta canviada
    return FETS[base].fes(nom[len(base) + 1:])

NOMS = {'neu_fanaler': 'neu_fanaler', 'neu_fanaler_a': 'neu_fanaler_a', 'neu_fanaler_f': 'neu_fanaler_f', 'neu_fanaler_c': 'neu_fanaler_c', 'neu_fanaler_d': 'neu_fanaler_d', 'gala_arlequi': 'gala_arlequi', 'gala_arlequi_a': 'gala_arlequi_a', 'gala_arlequi_f': 'gala_arlequi_f', 'gala_arlequi_c': 'gala_arlequi_c', 'gala_arlequi_d': 'gala_arlequi_d', 'neu_fanaler_bola': 'neu_fanaler_bola', 'gala_arlequi_bola': 'gala_arlequi_bola'}
if __name__ == '__main__':
    for n in sys.argv[1:]: fes(n).fes(n)
