# Full d'ensenyar: posa els dibuixos exportats en prestatges, tots a la mateixa escala i amb la base alineada.
# Ús: python3 -I estant.py sortida.png carpeta amplada k fons "nom,nom|nom,nom…" (cada | comença un prestatge)
import sys, json
from PIL import Image
out, dir_, W, k, fons, L = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), sys.argv[5], sys.argv[6]
def obre(n):
    im = Image.open(f'{dir_}/{n}.png').convert('RGBA'); m = json.load(open(f'{dir_}/{n}.meta.json')); s = k / m['k']
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); bb = im.getchannel('A').point(lambda a: 255 if a > 90 else 0).getbbox(); return im, bb, m['oy'] * k
files = [[obre(n) for n in f.split(',') if n] for f in L.split('|')]; mar = round(k * 2.6)
hs = [(max(oy - b[1] for _, b, oy in f), max(max(b[3] - oy, 0) for _, b, oy in f)) for f in files]
O = Image.new('RGBA', (W, round(sum(a + b for a, b in hs) + mar * (len(files) + 1))), fons); y = mar
for f, (a, b) in zip(files, hs):
    tot = sum(bb[2] - bb[0] for _, bb, _ in f); buit = (W - 2 * mar - tot) / max(1, len(f) - 1) if len(f) > 1 else 0; x = mar if len(f) > 1 else (W - tot) / 2; y += a
    if buit < 0: print('no hi cap:', round(buit), len(f))
    for im, bb, oy in f: O.alpha_composite(im.crop((bb[0] - 40 if bb[0] > 40 else 0, 0, min(im.width, bb[2] + 40), im.height)), (max(0, round(x) - min(bb[0], 40)), max(0, round(y - oy)))) ; x += bb[2] - bb[0] + buit
    y += b + mar
O.convert('RGB').save(out); print(O.size)
