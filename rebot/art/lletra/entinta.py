"""Torna a passar a tinta una lletra de llicència lliure, perquè lligui amb el dibuix del joc.

entinta.py base.woff2 sortida.woff2 "Nom nou" [clau=valor …]

Cada signe es pinta gran, se li gasten les puntes i la vora tremola com la del pinzell; se'n fan unes quantes versions i la mateixa
lletra les va alternant (calt), de manera que dues de seguides no surten mai iguals. L'espaiat i els encaixos (kern) són els de la base.
"""
import sys, io, os, tempfile
import numpy as np
from scipy import ndimage as nd
from skimage import measure
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
import uharfbuzz as hb

LLETRES = (' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]_abcdefghijklmnopqrstuvwxyz{|}~¡«·»¿ªº°'
           'ÀÁÂÇÈÉÊÍÏÑÒÓÔÚÜàáâçèéêíïñòóôúü×÷–—‘’“”•…›‹−€')
P = dict(versions=3, punta=7.0, ma=9.0, pel=4.0, gra=1.8, pes=0.0, vpes=3.0, gir=0.9, salt=5.0, sec=0.0, tol=1.3, llavor=7, escala=1.0, asc=0, desc=0, espai=1.0, punt=0.0)   # en mil·lèsimes de la lletra


def soroll(h, w, lx, ly, R):
    """Soroll suau de desviació 1 amb taques de lx × ly píxels."""
    a = nd.gaussian_filter(R.standard_normal((h + 8, w + 8)), (ly / 2.6, lx / 2.6), mode='wrap')[4:-4, 4:-4]
    return a / max(a.std(), 1e-9)


def taca(ft, ch, k, marge, sota, ample, baix):
    """La lletra pintada en gran: matriu 0..1 amb l'origen a (marge, sota)."""
    im = Image.new('L', (ample + 2 * marge, sota + baix)); ImageDraw.Draw(im).text((marge, sota), ch, font=ft, fill=255, anchor='ls'); return np.asarray(im, float) / 255


def separa(M, minim):
    """Els punts i els accents que gairebé toquen la lletra s'aixequen, perquè el traç gruixut no els hi enganxi."""
    L, n = nd.label(M > 0.5)
    if n < 2 or minim <= 0: return M
    C = sorted(range(1, n + 1), key=lambda i: -np.nonzero(L == i)[0].max()); out = np.where(L == C[0], M, 0.0)
    for i in C[1:]:
        a = L == i; cols = np.nonzero(a.any(0) & (out > 0.5).any(0))[0]; dalt = [(np.nonzero(out[:, c] > 0.5)[0].min() - np.nonzero(a[:, c])[0].max()) for c in cols]
        d = int(round(max(0, minim - min(dalt)))) if dalt and min(dalt) > 0 else 0; r = np.where(a, M, 0.0); out = np.maximum(out, np.vstack([r[d:], np.zeros((d, r.shape[1]))]) if d else r)
    return out


def contorns(F, k, marge, sota, tol, minim):
    out = []
    for c in measure.find_contours(F, 0):
        if len(c) < 8: continue
        x, y = (c[:, 1] - marge) / k, (sota - c[:, 0]) / k; Q = measure.approximate_polygon(np.c_[x, y], tol)[:-1]
        if len(Q) < 3: continue
        a = 0.5 * np.sum(Q[:, 0] * np.roll(Q[:, 1], -1) - np.roll(Q[:, 0], -1) * Q[:, 1])
        if abs(a) > minim: out.append((a, Q))
    if not out: return []
    if max(out, key=lambda t: abs(t[0]))[0] > 0: out = [(-a, Q[::-1]) for a, Q in out]   # per fora, en el sentit de les agulles
    return [Q for _, Q in out]


def encaixos(ttf, chars, upm):
    """Kern de la base, parella a parella."""
    face = hb.Face(hb.Blob(ttf)); f = hb.Font(face); K = {}
    def ample(t, kern):
        b = hb.Buffer(); b.add_str(t); b.guess_segment_properties(); hb.shape(f, b, {'kern': kern, 'liga': False, 'calt': False, 'clig': False, 'dlig': False}); return sum(p.x_advance for p in b.glyph_positions)
    for a in chars:
        for b in chars:
            d = ample(a + b, True) - ample(a + b, False)
            if abs(d) >= 6 * upm / 1000: K[a, b] = d
    return K


def entinta(base, sortida, nom, estil='Regular', css=400, **o):
    p = {**P, **o}; src = TTFont(base); src.flavor = None; b = io.BytesIO(); src.save(b); ttf = b.getvalue(); upm = src['head'].unitsPerEm; cm = src.getBestCmap(); u = upm / 1000
    if 'lnum' in str(o.get('xifres', '')):   # xifres d'alçada de majúscula
        go = set(src.getGlyphOrder())
        for t in src['cmap'].tables:
            for c in range(48, 58):
                g = cm[c]; n = next((x for x in (g + '.lf', g + '.lnum', g + '.LP') if x in go), None)
                if n and c in t.cmap: t.cmap[c] = n
        b = io.BytesIO(); src.save(b); ttf = b.getvalue(); cm = src.getBestCmap()
    chars = [c for c in LLETRES if ord(c) in cm]; mancants = [c for c in LLETRES if ord(c) not in cm]
    fx = tempfile.NamedTemporaryFile(suffix='.ttf', delete=False); fx.write(ttf); fx.close(); D = int(760 * p['escala']); ft = ImageFont.truetype(fx.name, D, layout_engine=ImageFont.Layout.BASIC); k = 760 / upm; es = p['escala']   # píxels per unitat
    marge = int(120 * u * k); V = int(p['versions']); sota = int(1150 * u * k); glifs, amples, ordre, mapa = {}, {}, ['.notdef'], {}; pen = TTGlyphPen(None); glifs['.notdef'] = pen.glyph(); amples['.notdef'] = (int(300 * u), 0)
    q = lambda v: v * u * k   # mil·lèsimes -> píxels
    noms = {c: 'u%04X' % ord(c) for c in chars}
    for c in chars:
        g0 = cm[ord(c)]; adv = int(round(src['hmtx'][g0][0] * es * (p['espai'] if c == ' ' else 1))); w = int(max(adv, 200 * u) * k)
        M = separa(taca(ft, c, k, marge, sota, w + int(q(260)), int(q(450))), q(p['punt']) if c.isalpha() else 0); ple = M.max() > 0.5
        if ple: Sd = nd.distance_transform_edt(M > 0.5) - nd.distance_transform_edt(M <= 0.5)
        for v in range(V if ple and c.isalnum() else 1):
            n = noms[c] + ('' if v == 0 else '.%d' % (v + 1)); ordre.append(n); pen = TTGlyphPen(None)
            if ple:
                R = np.random.default_rng([int(p['llavor']), ord(c), v]); h, w2 = Sd.shape; F = nd.gaussian_filter(Sd, q(p['punta']) / 2)
                F = F + q(p['ma']) * 0.5 * soroll(h, w2, q(150), q(150), R) + q(p['pel']) * 0.5 * soroll(h, w2, q(42), q(42), R) + q(p['gra']) * 0.5 * soroll(h, w2, q(15), q(15), R) + q(p['pes']) + q(p['vpes']) * R.uniform(-0.5, 0.5)
                if p['sec']:   # el pinzell s'asseca: clivelles primes al llarg del traç, només on la taca és gruixuda
                    e = soroll(h, w2, q(150), q(7), R); z = soroll(h, w2, q(230), q(190), R); a = np.radians(R.uniform(-24, -10)); Y, X = np.mgrid[0:h, 0:w2]; cy, cx = h / 2, w2 / 2; e = nd.map_coordinates(e, [(Y - cy) * np.cos(a) - (X - cx) * np.sin(a) + cy, (Y - cy) * np.sin(a) + (X - cx) * np.cos(a) + cx], order=1, mode='wrap'); F = np.minimum(F, q(9) * (2.35 - e - p['sec'] * np.clip(z, 0, 2)))
                Q = contorns(F, k, marge, sota, p['tol'] * u, 260 * u * u); a = np.radians(R.normal(0, p['gir'] * 0.6)) if c.isalnum() else 0; dy = R.normal(0, p['salt'] * 0.6) * u if c.isalnum() else 0; ce = np.array([adv / 2, 330 * u]); T = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])
                for r in Q:
                    r = np.rint((r - ce) @ T.T + ce + [0, dy]).astype(int); r = r[np.r_[True, (np.diff(r, axis=0) != 0).any(1)]]
                    if len(r) < 3: continue
                    pen.moveTo(tuple(map(int, r[0]))); [pen.lineTo(tuple(map(int, t))) for t in r[1:]]; pen.closePath()
            glifs[n] = pen.glyph(); amples[n] = (adv, 0)
        mapa[ord(c)] = noms[c]
    mapa[0xA0] = noms[' ']; fb = FontBuilder(upm, isTTF=True); fb.setupGlyphOrder(ordre); fb.setupCharacterMap(mapa); fb.setupGlyf(glifs); gt = fb.font['glyf']
    fb.setupHorizontalMetrics({n: (amples[n][0], gt[n].xMin if gt[n].numberOfContours else 0) for n in ordre}); hh, o2 = src['hhea'], src['OS/2']; up, ba = int(p['asc'] or hh.ascent * es), -int(p['desc'] or -hh.descent * es); fb.setupHorizontalHeader(ascent=up, descent=ba, lineGap=0)
    fb.setupOS2(version=4, sTypoAscender=up, sTypoDescender=ba, sTypoLineGap=0, usWinAscent=max(up, int(o2.usWinAscent * es)), usWinDescent=max(-ba, int(o2.usWinDescent * es)), sxHeight=int(getattr(o2, 'sxHeight', 0) * es), sCapHeight=int(getattr(o2, 'sCapHeight', 0) * es), usWeightClass=int(css), fsSelection=0x80 | (0x20 if css >= 700 else 0x40))
    cr = src['name'].getDebugName(0) or ''; fb.setupNameTable(dict(familyName=nom, styleName=estil, copyright='%s Modified for Rebot: redrawn outlines, new name.' % cr.split(' AlegreyaSans')[0], licenseDescription='SIL Open Font License, Version 1.1', licenseInfoURL='https://scripts.sil.org/OFL', psName=nom.replace(' ', '') + '-' + estil, version='Version 1.000')); fb.setupPost()
    fam = lambda c: [noms[c]] + ['%s.%d' % (noms[c], v + 1) for v in range(1, V) if '%s.%d' % (noms[c], v + 1) in glifs]; al = [c for c in chars if len(fam(c)) == V and V > 1]; fea = 'languagesystem DFLT dflt; languagesystem latn dflt;\n'
    if al:
        for v in range(V): fea += '@v%d = [%s];\n' % (v, ' '.join(fam(c)[v] for c in al))
        for v in range(1, V): fea += 'lookup A%d { %s } A%d;\n' % (v, ' '.join('sub %s by %s;' % (noms[c], fam(c)[v]) for c in al), v)
        fea += 'feature calt { lookup GIRA { %s } GIRA; } calt;\n' % ' '.join("sub @v%d @v0' lookup A%d;" % (v - 1, v) for v in range(1, V))
    K = {t: int(round(d * es)) for t, d in encaixos(ttf, [c for c in chars if c != ' '], upm).items()}; fea += 'feature kern {\n%s} kern;\n' % ''.join('  pos [%s] [%s] %d;\n' % (' '.join(fam(a)), ' '.join(fam(c)), d) for (a, c), d in K.items()); addOpenTypeFeaturesFromString(fb.font, fea)
    fb.font.flavor = 'woff2'; fb.font.save(sortida); os.unlink(fx.name); print(nom, estil, '%d signes, %d encaixos, %.0f KB' % (len(chars), len(K), os.path.getsize(sortida) / 1024), 'falten: ' + ''.join(mancants) if mancants else '')


if __name__ == '__main__':
    base, sortida, nom, *A = sys.argv[1:]; entinta(base, sortida, nom, **{c: v if c in ('estil', 'xifres') else float(v) for c, v in (a.split('=') for a in A)})
