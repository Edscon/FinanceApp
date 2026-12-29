#!/usr/bin/env python3
"""lletra-ko.py — la lletra coreana del joc: retalla dues fonts lliures (OFL) perquè només portin les lletres que surten als textos.

Black Han Sans fa de «Rebot Tinta» (títols) i Noto Sans KR, de «Rebot Text». Senceres pesen 13 MB; retallades, uns 400 kB.
S'ha de tornar a passar cada cop que canvien els textos en coreà (una prova avisa si hi falta cap lletra):
  npm i @expo-google-fonts/black-han-sans @expo-google-fonts/noto-sans-kr     (a qualsevol carpeta de fora del repositori)
  python3 tools/lletra-ko.py <aquella carpeta>/node_modules/@expo-google-fonts
"""
import glob
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

ARREL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ON = os.path.join(ARREL, 'web', 'assets', 'fonts')
# D'on surt cada fitxer, com es diu i quant es baixen les lletres (en mil·lèsimes), perquè quedin centrades amb les nostres majúscules
FONTS = [
    ('black-han-sans/400Regular/BlackHanSans_400Regular.ttf', 'RebotTinta-ko.woff2', 'Rebot Tinta KO', 'Regular', 45),
    ('noto-sans-kr/500Medium/NotoSansKR_500Medium.ttf', 'RebotText-ko-500.woff2', 'Rebot Text KO', 'Medium', 32),
    ('noto-sans-kr/700Bold/NotoSansKR_700Bold.ttf', 'RebotText-ko-700.woff2', 'Rebot Text KO', 'Bold', 32),
]


def lletres():
    fonts = glob.glob(os.path.join(ARREL, 'web', 'js', '*.js')) + [os.path.join(ARREL, 'web', 'index.html')] + glob.glob(os.path.join(ARREL, 'tools', 'botiga', '*.cjs'))
    text = ''.join(open(f, encoding='utf-8').read() for f in fonts)
    return sorted({c for c in text if 0x1100 <= ord(c) <= 0x11FF or 0x3000 <= ord(c) <= 0x318F or 0xAC00 <= ord(c) <= 0xD7AF})


def main(d):
    L = lletres()
    for src, fitxer, familia, estil, baixa in FONTS:
        f = TTFont(os.path.join(d, src))
        hi = set(f.getBestCmap())
        falten = [c for c in L if ord(c) not in hi]
        if falten:
            print(f'{fitxer}: la font no té {"".join(falten)}')
        o = subset.Options()
        o.flavor = 'woff2'
        o.layout_features = ['kern', 'palt', 'ccmp', 'calt']
        o.name_IDs = ['*']
        o.hinting = False
        s = subset.Subsetter(o)
        s.populate(unicodes=[ord(c) for c in L])
        s.subset(f)
        dy = round(baixa * f['head'].unitsPerEm / 1000)
        for g in f['glyf'].glyphs:
            v = f['glyf'][g]
            if v.numberOfContours > 0:  # les compostes ja es mouen amb les seves peces
                v.coordinates.translate((0, -dy))
                v.recalcBounds(f['glyf'])
        # La llicència demana que una versió modificada no es digui com l'original
        for r in list(f['name'].names):
            if r.nameID in (1, 3, 4, 6, 16, 17, 18, 21, 22, 25):
                f['name'].removeNames(nameID=r.nameID)
        for i, t in ((1, familia), (2, estil), (3, f'{familia} {estil}'), (4, f'{familia} {estil}'), (6, f'{familia} {estil}'.replace(' ', ''))):
            f['name'].setName(t, i, 3, 1, 0x409)
        cap = os.path.join(ON, fitxer)
        f.flavor = 'woff2'
        f.save(cap)
        print(f'{fitxer}: {len(L)} lletres, {os.path.getsize(cap) / 1024:.0f} kB')


if __name__ == '__main__':
    main(sys.argv[1])
