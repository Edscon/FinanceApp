# full.py sortida.png carpeta columnes alt fons nom,nom… : full de presentació, totes les figures a la mateixa escala i amb els peus alineats
import sys, json
from PIL import Image
out, dir_, cols, k, fons, noms = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), sys.argv[5], sys.argv[6].split(',')
I = []
for n in noms:
    im = Image.open(f'{dir_}/{n}.png').convert('RGBA'); m = json.load(open(f'{dir_}/{n}.meta.json')); s = k / m['k']; im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); bb = im.getchannel('A').point(lambda a: 255 if a > 90 else 0).getbbox(); I.append((im, bb, m['oy'] * k))
cw = max(b[2] - b[0] for _, b, _ in I) + round(k * 2.4); files = [I[i:i + cols] for i in range(0, len(I), cols)]
bs = [max([b[3] - oy for _, b, oy in f] + [0]) + k * 1.6 for f in files]; hs = [max(oy - b[1] for _, b, oy in f) + k * 2.0 + d for f, d in zip(files, bs)]; O = Image.new('RGBA', (cw * cols, round(sum(hs))), fons); y = 0
for f, h, d in zip(files, hs, bs):
    y += h
    for i, (im, b, oy) in enumerate(f): O.paste(im, (round(cw * (i + 0.5) - (b[0] + b[2]) / 2), round(y - d - oy)), im)
O.convert('RGB').save(out); print(O.size)
