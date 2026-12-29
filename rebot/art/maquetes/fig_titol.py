# El títol del joc: quatre lletres picades en pedra, amb les vores escantonades, i la O, que és un fanal de ferro encès. La llum en surt i toca les del costat.
# El perfil de les lletres és el de la lletra del joc (web/assets/fonts/RebotTinta.woff2).
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fig_llocs import *

LLUM_F = ('#1f8fe0', '#6fe0ff', '#f2fdff')
_font = TTFont(Path(__file__).resolve().parents[2] / 'web/assets/fonts/RebotTinta.woff2')

def contorns(ch, k):
    """Els contorns d'una lletra, com a polígons, i el que avança. k: unitats de maqueta per unitat de lletra."""
    gs = _font.getGlyphSet(); nom = _font.getBestCmap()[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[nom].draw(pen); L, P = [], []
    for op, a in pen.value:
        if op == 'moveTo': P = [a[0]]
        elif op == 'lineTo': P.append(a[0])
        elif op == 'qCurveTo':
            Q = [P[-1], *a]
            on = []
            for i in range(1, len(Q) - 1): on.append((Q[i], Q[i + 1] if i == len(Q) - 2 else ((Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2)))
            for c, f in on:
                p0 = P[-1]
                for t in (0.25, 0.5, 0.75, 1): P.append(tuple((1 - t) ** 2 * p0[j] + 2 * t * (1 - t) * c[j] + t * t * f[j] for j in (0, 1)))
        elif op in ('closePath', 'endPath'):
            q = np.array(P, float)
            q = q[np.hypot(*(q - np.roll(q, 1, 0)).T) > 1.5]   # sense punts repetits
            L.append(q * k)
    area = lambda q: 0.5 * abs(np.sum(q[:, 0] * np.roll(q[:, 1], -1) - q[:, 1] * np.roll(q[:, 0], -1)))
    return sorted(L, key=area, reverse=True), gs[nom].width * k

def pell_lletra(s, y0, y1):
    """Pedra d'os, clara a dalt i freda a baix; els costats del bloc, foscos, perquè es vegi que és gruixut. I una mica de molsa als replans."""
    clar, baix, fosc, cant = hexa('#e6dac6'), hexa('#6c637c'), hexa('#544b62'), hexa('#3a3244')
    def f(V, N):
        h = np.clip((V[:, 1] - y0) / (y1 - y0), 0, 1)[:, None] ** 0.8; c = baix + (clar - baix) * h
        q = soroll3(V * A(0.42, 0.42, 0.3), s) * 0.6 + soroll3(V * 1.05, s + 1) * 0.4; c = c + (fosc - c) * (0.42 * st(0.12, 0.42, q))[:, None]
        c = c + (cant - c) * (0.86 * st(0.80, 0.40, np.abs(N[:, 2])))[:, None]
        m = st(0.70, 0.84, N[:, 1] + 0.42 * soroll3(V * 0.5, s + 3)) * st(0.0, 0.25, soroll3(V * 0.7, s + 5)); w = hexa(MOL2) + (hexa(MOL) - hexa(MOL2)) * st(0.0, 0.3, soroll3(V * 0.9, s + 7))[:, None]
        return c + (w - c) * m[:, None]
    return f

def lletra(g, nom, ch, x, y, gir, k, s, osques=(), gruix=3.0):
    """Un bloc de pedra amb forma de lletra, dret sobre (x, y) i una mica girat. osques: (x, y, r) dels trossos que n'han saltat."""
    L, _ = contorns(ch, k); T = rot((0, 0, 1), gir); c = A(x, y, 0)
    m = placa(L[0], gruix, c, T, r=0.45)
    if len(L) > 1: m = treu(m, *[placa(q, gruix * 3, c, T, r=0.2) for q in L[1:]], k=0.4)
    m = cares(rugos(m, 0.15, 1.6, s), 1.6, 0.11, s, bloc=True)
    if osques: m = treu(m, *[cares(ovoide((a, b, gruix), (r, r * 0.9, r * 0.9)), 1.0, 0.3, s + i) for i, (a, b, r) in enumerate(osques)], k=0.15)
    g.posa(nom, m, '#cfc6bd', w=2.1, res=0.19, rev='#1a1218', pell=pell_lletra(s, y, y + 20)); return m

def titol():
    X = dict(R=(-41.5, 0.0, 3.0), E=(-24.8, -0.9, -2.2), B=(-9.6, 0.5, 1.6), T=(25.8, 0.2, -3.0))
    OSQ = dict(R=((-41.6, 20.6, 1.9), (-31.0, 0.6, 1.5)), E=((-12.4, 18.2, 1.5), (-24.0, -0.4, 1.3)), B=((4.0, 0.4, 1.4),), T=((38.8, 18.6, 1.7), (28.6, 0.6, 1.2)))
    ESQ = (('R', ((-38.4, 20.0), (-37.0, 17.0), (-38.4, 14.6), (-37.2, 12.0), (-38.2, 10.0)), 0.8), ('B', ((4.6, 5.6), (2.8, 6.4), (2.2, 8.2), (0.8, 9.0)), 0.7),
           ('T', ((30.8, 11.0), (29.2, 8.6), (30.4, 6.4), (29.4, 4.4)), 0.7), ('E', ((-22.6, 2.6), (-20.2, 4.4), (-19.4, 7.4)), 0.7))
    return pedra(X, OSQ, ESQ, 15.2)

def titol_fosca():
    """El nom que es proposa per publicar-lo (vegeu botiga/NOM.md): el mateix rètol, amb el fanal al seu lloc."""
    X = dict(F=(-38.4, 0.2, 3.0), S=(-4.6, 0.3, -1.8), C=(10.4, -0.6, 2.2), A=(24.6, 0.3, -2.6))
    OSQ = dict(F=((-38.6, 20.4, 1.9), (-26.2, 17.6, 1.4)), S=((8.8, 17.4, 1.4), (-4.2, 1.0, 1.3)), C=((23.0, 2.4, 1.5),), A=((25.2, 0.2, 1.5), (40.0, 0.4, 1.6)))
    ESQ = (('F', ((-35.6, 18.6), (-34.2, 15.8), (-35.6, 13.2), (-34.4, 10.6), (-35.2, 8.4)), 0.8), ('S', ((-1.0, 16.4), (0.6, 14.4), (0.0, 12.4)), 0.7),
           ('C', ((12.6, 7.6), (14.4, 9.0), (13.6, 11.2), (14.8, 13.0)), 0.7), ('A', ((37.0, 4.0), (35.4, 6.2), (36.0, 8.6), (34.4, 10.6)), 0.7))
    return pedra(X, OSQ, ESQ, -16.0)

def pedra(X, OSQ, ESQ, xo):
    """X: on va cada lletra i com està girada; OSQ: els trossos que n'han saltat; ESQ: les esquerdes; xo: on penja el fanal, que fa d'O."""
    g = cosa(96, 30, gir=-9, cap=-9, alt=42, px=20); k = 20.5 / 660.0   # px: punts per unitat
    m = {}
    for i, (ch, (x, y, a)) in enumerate(X.items()): m[ch] = lletra(g, 'l' + ch, ch, x, y, a, k, 11 + i, OSQ[ch])
    # la O: un cèrcol de ferro reblat, amb la flama a dins i la cadena de què penja
    o = A(xo, 10.4, 0.4); F = taques('#5c6070', '#7d4f3a', 1.8, 0.26, 4, 0.14)
    g.posa('of', ovoide(o + A(0, 0, -2.2), (7.2, 8.8, 0.8)), '#10222e', w=0, pla=1, res=0.2, ombra=0, emet=1, pell=lambda V, N: hexa('#46b4e6') + (hexa('#0b1622') - hexa('#46b4e6')) * st(1.0, 8.2, np.hypot(V[:, 0] - o[0], (V[:, 1] - o[1] + 1.2) * 0.85))[:, None])
    an = treu(ovoide(o, (9.6, 11.6, 9.0)), ovoide(o, (6.0, 7.8, 30.0)), k=0.5); an = comu(an, caixa(o, (20, 20, 3.0), 0.4), 0.5)
    g.posa('oa', cares(rugos(an, 0.09, 1.5, 7), 1.7, 0.08, 7), '#5c6070', w=2.1, res=0.17, brill=0.5, rev='#120f16', pell=F)
    for a in np.radians((38, 90, 142, 218, 270, 322)): p = o + A(7.8 * np.cos(a), 9.7 * np.sin(a), 3.0); reblo(g, g.nom('or_'), p, A(0.05 * np.cos(a), 0.05 * np.sin(a), 1), '#8a8f9c', r=0.85, w=0.9)
    c = o + A(-0.1, -2.6, 0.6); r = 3.8
    fl = U(esfera(c, r), con(c + A(0, r * 0.3, 0), c + A(-0.7, 6.0, 0), r * 0.76, r * 0.24), con(c + A(-0.5, 5.0, 0), c + A(0.9, 8.6, 0), r * 0.27, 0.12), k=r * 0.3)
    g.posa('fl', fl, LLUM_F[1], w=0, res=0.13, emet=1, ombra=0, pell=lambda V, N: (lambda u: hexa(LLUM_F[2]) + (hexa(LLUM_F[1]) - hexa(LLUM_F[2])) * st(0.40, 1.08, u)[:, None])(np.hypot(V[:, 0] - c[0], (V[:, 1] - c[1]) * 0.8) / r))
    g.fanal(o + A(0, 0, 7), LLUM_F[1], 1.25, 21); g.glow(o + A(0, 0, 4), 20, LLUM_F[0], 0.40); g.glow(o + A(0, -1, 5), 8, LLUM_F[1], 0.36)
    g.posa('oh', aro(o + A(0, 13.0, 0), 1.0, 2.3, 0.7, base((0, 0, 1), (0, 1, 0))), '#6b6f7e', w=1.3, res=0.12, brill=0.5)
    cadena(g, 'oc', corba([o + A(0, 14.4, 0), o + A(0.2, 18.2, 0), o + A(-0.1, 24.0, 0)], pas=8), '#8a8f9c', 2.5, w=1.0, gruix=0.24)
    # esquerdes i els anys que té
    for ch, q, w in ESQ: clivella(g, m[ch], list(q), w)
    return g

FA = dict(titol=titol, titol_fosca=titol_fosca)
def fes(v): return FA[v]()
NOMS = {'titol': 'titol', 'titol_fosca': 'titol_fosca'}
