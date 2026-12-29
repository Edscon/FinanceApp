#!/usr/bin/env python3
"""terres.py — el terra dels sis mapes de L'Eixam, de la masmorra dels safirs i de l'Arena: gairebé llis i fosc, amb quatre traços de tinta i prou, perquè el que es vegi siguin l'heroi i els enemics.

Ús: python3 art/terres.py <carpeta de sortida> [mapa …]
Cada imatge fa COSTAT píxels i es repeteix: tot el que surt per un cantó torna a entrar per l'altre.
"""
import math
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter

COSTAT = 1280
K = 2  # es dibuixa el doble de gran i es redueix

# base: el color. tinta: el dels traços, i com de forta. clar: el de les taques clares. to: quant canvia el color d'un lloc a l'altre
MAPES = {
    'nit': dict(base=(80, 83, 91), tinta=(37, 39, 46), a=0.78, to=0.05, motiu='pissarra'),
    'panta': dict(base=(75, 82, 73), tinta=(35, 41, 37), a=0.76, to=0.06, motiu='fang'),
    'farga': dict(base=(88, 78, 74), tinta=(43, 35, 34), a=0.72, to=0.05, motiu='clivelles'),
    'vila': dict(base=(83, 77, 88), tinta=(39, 36, 44), a=0.76, to=0.045, motiu='llambordes'),
    'geoda': dict(base=(77, 73, 97), tinta=(36, 33, 54), a=0.76, to=0.05, motiu='facetes'),
    'masmorra': dict(base=(70, 76, 90), tinta=(30, 33, 42), a=0.80, to=0.06, motiu='carreus'),
    'arena': dict(base=(91, 79, 67), tinta=(46, 36, 31), a=0.74, to=0.06, motiu='sorra'),
    'far': dict(base=(40, 62, 92), tinta=(22, 36, 60), a=0.70, to=0.04, motiu='mar'),
}


def soroll(rng, mida, sigma):
    n = gaussian_filter(rng.standard_normal((mida, mida)), sigma, mode='wrap')
    return (n - n.mean()) / (n.std() + 1e-9)


class Full:
    """Un full de tinta que es repeteix: cada traç es pinta a les nou còpies del costat."""

    def __init__(self):
        self.m = COSTAT * K
        self.im = Image.new('L', (self.m, self.m), 0)
        self.d = ImageDraw.Draw(self.im)

    def taca(self, P, v=255):
        P = [(x * K, y * K) for x, y in P]
        xs = [p[0] for p in P]
        ys = [p[1] for p in P]
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                if max(xs) + i * self.m < 0 or min(xs) + i * self.m > self.m or max(ys) + j * self.m < 0 or min(ys) + j * self.m > self.m:
                    continue
                self.d.polygon([(x + i * self.m, y + j * self.m) for x, y in P], fill=v)

    def tras(self, P, w, r, v=255, puntes=(0.0, 0.0)):
        """Un traç de ploma per P: gruixut al mig, esfilat als caps i una mica tremolós."""
        Q = []
        for (x0, y0), (x1, y1) in zip(P, P[1:]):
            n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 9))
            Q += [(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n) for k in range(n)]
        Q.append(P[-1])
        if len(Q) < 3:
            return
        n = len(Q) - 1
        fase = r.random() * 9
        esq, dre = [], []
        for i, (x, y) in enumerate(Q):
            a, b = Q[max(0, i - 1)], Q[min(n, i + 1)]
            dx, dy = b[0] - a[0], b[1] - a[1]
            q = math.hypot(dx, dy) or 1
            t = i / n
            g = max(puntes[0] * (1 - t) + puntes[1] * t, math.sin(math.pi * min(1, max(0, t))) ** 0.55)
            g *= w * 0.5 * (0.72 + 0.28 * math.sin(t * 11 + fase) * math.sin(t * 5.3 + fase * 2))
            esq.append((x - dy / q * g, y + dx / q * g))
            dre.append((x + dy / q * g, y - dx / q * g))
        self.taca(esq + dre[::-1], v)

    def mascara(self):
        return np.asarray(self.im.resize((COSTAT, COSTAT), Image.LANCZOS), np.float32) / 255


def llocs(r, n, lluny):
    """n punts repartits, que no s'amuntegin (comptant que la imatge es repeteix)."""
    L = []
    for _ in range(n * 40):
        x, y = r.random() * COSTAT, r.random() * COSTAT
        if all(math.hypot((x - a + COSTAT / 2) % COSTAT - COSTAT / 2, (y - b + COSTAT / 2) % COSTAT - COSTAT / 2) > lluny for a, b in L):
            L.append((x, y))
            if len(L) == n:
                break
    return L


def trencat(r, x, y, an, llarg, salt=0.5, tram=(26, 62)):
    P = [(x, y)]
    while llarg > 0:
        q = r.uniform(*tram)
        an2 = an + r.uniform(-salt, salt)
        x, y = x + math.cos(an2) * q, y + math.sin(an2) * q * 0.8
        P.append((x, y))
        llarg -= q
    return P


def pissarra(f, c, r):
    # Lloses de pissarra: vores llargues i ajagudes, trencades en angle, i algun cantell curt que hi baixa
    for x, y in llocs(r, 32, 160):
        an = r.uniform(-0.3, 0.3) + (math.pi if r.random() < 0.5 else 0)
        P = trencat(r, x, y, an, r.uniform(110, 300), 0.5, (30, 74))
        f.tras(P, r.uniform(3.4, 6.4), r)
        if r.random() < 0.75:
            a = P[r.randrange(1, len(P))]
            f.tras(trencat(r, *a, an + r.choice((-1, 1)) * r.uniform(0.9, 1.6), r.uniform(34, 100), 0.35, (20, 42)), r.uniform(2.2, 4), r, 225)
        if r.random() < 0.4:
            f.tras([(a + 8, b + 11) for a, b in P[: max(3, len(P) - 1)]], 2, r, 130)


def carreus(f, c, r):
    # Carreus de presó: files dretes de lloses grosses. Només se'n veuen trossos de junta; la resta s'ha omplert de pols. Alguna està partida
    files, cols = 7, 5
    h, w = COSTAT / files, COSTAT / cols
    for j in range(files):
        y = j * h + r.uniform(-8, 8)
        for i in range(cols):
            x = (i + 0.5 * (j % 2)) * w + r.uniform(-14, 14)
            if r.random() < 0.62:
                de, fins = r.uniform(0, 0.2), r.uniform(0.6, 1.0)
                n = 6
                f.tras([(x + w * (de + (fins - de) * k / n), y + r.uniform(-2.4, 2.4)) for k in range(n + 1)], r.uniform(3.6, 6.4), r)
            if r.random() < 0.5:
                de, fins = r.uniform(0, 0.3), r.uniform(0.6, 1.0)
                f.tras([(x + r.uniform(-2.4, 2.4), y + h * (de + (fins - de) * k / 4)) for k in range(5)], r.uniform(3.2, 5.4), r)
            if r.random() < 0.2:
                f.tras(trencat(r, x + w * r.uniform(0.2, 0.8), y, r.uniform(0.9, 2.2), h * r.uniform(0.6, 1.1), 0.6, (18, 40)), r.uniform(2.2, 3.6), r, 220)


def sorra(f, c, r):
    # Sorra trepitjada: ones curtes de vent, rastres d'algú que han arrossegat, petjades, i taques velles que no s'han volgut escombrar
    for x, y in llocs(r, 24, 190):
        an = r.uniform(-0.35, 0.35)
        n = r.randrange(5, 10)
        fase, alt = r.random() * 9, r.uniform(4, 9)
        for k in range(r.randrange(1, 4)):
            P = [(x + i * 21 + k * 17, y + k * 15 + math.sin(fase + i * 0.7) * alt + i * 21 * math.sin(an)) for i in range(k, n - k)]
            if len(P) > 2:
                f.tras(P, r.uniform(2.6, 4.6) * (1 - 0.22 * k), r, 235 - 40 * k)
    for x, y in llocs(r, 5, 420):
        an, gir = r.random() * math.tau, r.choice((-1, 1)) * r.uniform(0.05, 0.12)
        P = [(x, y)]
        for _ in range(r.randrange(8, 14)):
            an += gir
            P.append((P[-1][0] + math.cos(an) * 26, P[-1][1] + math.sin(an) * 20))
        for d in (-9, 9):
            f.tras([(a - math.sin(an) * d, b + math.cos(an) * d * 0.8) for a, b in P], r.uniform(3.0, 4.6), r, 205)
    for x, y in llocs(r, 8, 260):
        an = r.random() * math.tau
        for i in range(r.randrange(4, 8)):
            q, z = x + math.cos(an) * i * 30 - math.sin(an) * 8 * (-1) ** i, y + math.sin(an) * i * 24 + math.cos(an) * 7 * (-1) ** i
            f.taca([(q + math.cos(v) * 6.4 * math.cos(an) - math.sin(v) * 3.6 * math.sin(an), z + (math.cos(v) * 6.4 * math.sin(an) + math.sin(v) * 3.6 * math.cos(an)) * 0.8) for v in [k * math.tau / 14 for k in range(14)]], 120)
    for x, y in llocs(r, 5, 380):
        a, b = r.uniform(34, 78), r.uniform(18, 38)
        fase = r.random() * 9
        V = [i * math.tau / 40 for i in range(40)]
        c.taca([(x + math.cos(v) * a * (1 + 0.2 * math.sin(3 * v + fase) + 0.12 * math.sin(7 * v)), y + math.sin(v) * b * (1 + 0.18 * math.sin(4 * v + fase))) for v in V], 255)
        for _ in range(6):
            v, q = r.random() * math.tau, r.uniform(1.1, 1.7)
            g = r.uniform(2.5, 6)
            c.taca([(x + math.cos(v) * a * q + math.cos(k * math.tau / 10) * g, y + math.sin(v) * b * q + math.sin(k * math.tau / 10) * g * 0.7) for k in range(10)], 255)


def fang(f, c, r):
    # Fang moll: plecs llargs i suaus, i uns quants bassals de color pla
    for x, y in llocs(r, 26, 180):
        an = r.uniform(-0.25, 0.25)
        n = r.randrange(6, 13)
        fase, alt = r.random() * 9, r.uniform(5, 13)
        P = [(x + i * 20, y + math.sin(fase + i * 0.55) * alt + i * 20 * math.sin(an)) for i in range(n)]
        f.tras(P, r.uniform(3.2, 5.8), r)
        if r.random() < 0.6:
            f.tras([(a + 24, b + 11) for a, b in P[1:-2]], r.uniform(1.4, 2.4), r, 170)
    for x, y in llocs(r, 5, 380):
        a, b = r.uniform(60, 125), r.uniform(26, 48)
        fase = r.random() * 9
        V = [i * math.tau / 44 for i in range(44)]
        c.taca([(x + math.cos(v) * a * (1 + 0.13 * math.sin(3 * v + fase) + 0.07 * math.sin(5 * v)), y + math.sin(v) * b * (1 + 0.12 * math.sin(2 * v + fase))) for v in V], 255)


def clivelles(f, c, r):
    # Terra cuita: una clivella que es parteix en dues o tres, com la terra seca
    for x, y in llocs(r, 20, 215):
        an = r.random() * math.tau
        P = trencat(r, x, y, an, r.uniform(70, 170), 0.6, (18, 44))
        f.tras(P, r.uniform(2.8, 5.2), r, puntes=(0.7, 0))
        for s in (-1, 1):
            f.tras(trencat(r, x, y, an + math.pi + s * r.uniform(0.5, 1.1), r.uniform(40, 120), 0.6, (16, 38)), r.uniform(2, 3.8), r, puntes=(0.8, 0))
        a = P[len(P) // 2]
        f.tras(trencat(r, *a, an + r.choice((-1, 1)) * 1.1, r.uniform(20, 64), 0.4, (12, 26)), 2, r, 200)


def llambordes(f, c, r):
    # Un carrer de llambordes: només se'n veuen uns grups, la resta és llis
    for x, y in llocs(r, 9, 330):
        files, cols = r.randrange(2, 4), r.randrange(2, 5)
        for j in range(files):
            for i in range(cols):
                if r.random() < 0.22:
                    continue
                w, h = r.uniform(40, 54), r.uniform(23, 29)
                px, py = x + (i - cols / 2) * 58 + (j % 2) * 27 + r.uniform(-3, 3), y + (j - files / 2) * 33 + r.uniform(-2, 2)
                V = [i2 * math.tau / 26 for i2 in range(26)]
                P = [(px + w / 2 * math.copysign(abs(math.cos(v)) ** 0.55, math.cos(v)), py + h / 2 * math.copysign(abs(math.sin(v)) ** 0.6, math.sin(v))) for v in V]
                a = r.randrange(26)
                P = P[a:] + P[:a]
                f.tras(P[: r.randrange(17, 26)], r.uniform(2.8, 4.6), r, 245)
    for x, y in llocs(r, 10, 320):
        f.tras(trencat(r, x, y, r.uniform(-0.3, 0.3), r.uniform(60, 150), 0.5), r.uniform(1.8, 3), r, 190)


def facetes(f, c, r):
    # Roca de cristall: vores rectes i llargues que es troben en angle, i algun pla una mica més clar
    for x, y in llocs(r, 20, 215):
        an = r.uniform(-0.5, 0.5) + (math.pi if r.random() < 0.5 else 0)
        P = [(x, y)]
        for k in range(r.randrange(2, 5)):
            q, g = r.uniform(60, 130), an + (0.55 if k % 2 else -0.55) * r.uniform(0.5, 1.2)
            P.append((P[-1][0] + math.cos(g) * q, P[-1][1] + math.sin(g) * q * 0.8))
        f.tras(P, r.uniform(3.2, 5.6), r)
        a, b = P[1], P[0]
        g = an + r.choice((-1, 1)) * r.uniform(1.1, 1.7)
        z = (a[0] + math.cos(g) * r.uniform(46, 100), a[1] + math.sin(g) * r.uniform(40, 80))
        f.tras([a, z], r.uniform(2.2, 3.8), r, 230, (0.8, 0))
        if r.random() < 0.45:
            c.taca([a, b, z], 255)


def mar(f, c, r):
    # El mar de nit, vist des de dalt: onades llargues i poques
    for x, y in llocs(r, 26, 170):
        n = r.randrange(9, 19)
        fase, alt = r.random() * 9, r.uniform(5, 10)
        P = [(x + i * 19, y + math.sin(fase + i * 0.45) * alt) for i in range(n)]
        f.tras(P, r.uniform(5, 11), r)
        if r.random() < 0.55:
            c.tras([(a + 6, b - 7) for a, b in P[2:-3]], r.uniform(2.2, 3.4), r, 255)


# Com es veuen les taques clares de cada mapa: [color que hi posen, quant]
CLARS = {'sorra': ((66, 49, 42), 0.46), 'fang': ((62, 76, 74), 0.5), 'facetes': ((106, 100, 146), 0.26), 'mar': ((112, 146, 178), 0.42)}


def pinta(nom):
    m = MAPES[nom]
    r = random.Random(f'terra-{nom}')
    rng = np.random.default_rng(sum(map(ord, nom)))
    f, c = Full(), Full()
    globals()[m['motiu']](f, c, r)
    base = np.array(m['base'], np.float32)
    # El color, pla: només taques amples de pinzell, que costen de veure
    n = 0.6 * soroll(rng, COSTAT, 95) + 0.4 * soroll(rng, COSTAT, 34)
    n = np.tanh(n * 1.2)
    im = base[None, None] * (1 + m['to'] * n)[..., None]
    # Una mica de gra, com el paper
    im *= (1 + 0.012 * soroll(rng, COSTAT, 1.1))[..., None]
    if m['motiu'] in CLARS:
        color, a = CLARS[m['motiu']]
        k = (c.mascara() * a)[..., None]
        im = im * (1 - k) + np.array(color, np.float32) * k
    t = f.mascara()
    # La tinta no és igual a tot arreu: en uns llocs marca i en d'altres gairebé s'esborra
    t *= np.clip(0.72 + 0.3 * soroll(rng, COSTAT, 60), 0.25, 1) * m['a']
    im = im * (1 - t[..., None]) + np.array(m['tinta'], np.float32) * t[..., None]
    return Image.fromarray(np.clip(im, 0, 255).astype(np.uint8))


if __name__ == '__main__':
    fora = sys.argv[1]
    for nom in sys.argv[2:] or MAPES:
        pinta(nom).save(f'{fora}/camp_{nom}.webp', quality=88, method=6)
        print(nom)
