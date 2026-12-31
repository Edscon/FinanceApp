#!/usr/bin/env python3
"""icones.py — ajunta les icones (sortida/fin/ic_*.png) en quatre fulls: el de la pantalla d'inici, que ha d'arribar de seguida, el de la resta, el de
les peces d'equipament i el dels motius que s'afegeixen a la icona d'un artefacte quan es fon amb un altre (fig_fosos.py). Les dels trets dels
herois van cada una en el seu fitxer (t_*.webp), que jugant només cal la d'un, i els dos dibuixos del final de partida (final_*.webp), també.

Cada icona es retalla pel seu dibuix, es centra i omple una casella de la mateixa mida; la resplendor es fon abans d'arribar a la
vora. Els motius, en canvi, es retallen tots pel mateix quadrat, que el lloc on van és part del dibuix; si algun en surt, s'encongeix fins que hi cap.
Desa web/assets/art/icones_inici.webp, icones.webp, icones_casa.webp, icones_equip.webp i icones_fos.webp, i web/js/taula-icones.js, que diu a quina casella és cada una.

  python3 -I art/icones.py
"""
import json, math, os, re
from PIL import Image, ImageChops, ImageDraw, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
FIN = os.path.join(AQUI, 'sortida', 'fin')
ART = os.path.join(AQUI, '..', 'web', 'assets', 'art')
TAULA = os.path.join(AQUI, '..', 'web', 'js', 'taula-icones.js')
PESOS = os.path.join(AQUI, '..', 'web', 'js', 'taula-art.js')
COSTAT, COLS, PLE = 160, 10, 0.94  # píxels de cada casella, columnes, i quina part n'omple el dibuix

# Les que surten a la pantalla d'inici, en tots dos modes
INICI = '''amics a_espasa granat safir torxa espelma masmorra arena corb guardiola temporada temp1 temp2 frag0 frag1 frag2 frag3 gear nav_herois nav_equip nav_millores nav_botiga eixam cofre cofre_buit segell segellat assistencia benediccio passi passi1 passi2 missions regal fites llibre records jugar mapes lock modes check coin heart fletxa_d
grau0 grau1 grau2 grau3 mapa_grau0 mapa_grau1 mapa_grau2 mapa_grau3 codex'''.split()
RESTA = '''heart heartHalf heartEmpty coin granat stun skull combat hard elite cofre botiga font repte maleida altar cap next plus
pedra oli molla cor bossa mussol guant botes fona bena orbes espurna martell tall tro polvora espines arrencada set escut esquitx fantasma
ale estrella segon cascavell cometa pic segell trevol baldufa ganivet ratxa emboscada vidre rabia avar plom rellotge corona eco tempesta cega
m_vida m_forca m_sort m_repos m_ale
combina
nav_herois nav_millores missions regal mapes modes records fites jugar llibre check lock gear fletxa_d pause
constellacio perpetu volca puny cuirassa batec fil tresor vendaval pluja carnisser ombra
trobada a_espasa a_fletxa a_daga a_maca palla llit cambra
cuca lluna garsa gripau cendra veta
rusc oliba encenser carambell reina cacera processo hivern
destral pou gola ballesta ninot bessona malla metxa pota
eixam
mn_foc mn_glac mn_llamp mn_veri mn_tall mn_cop mn_esperit iman
tr_llima tr_pendol tr_espero tr_pa tr_didal tr_lupa tr_dau tr_candela tr_salabret tr_foradada tr_ullal tr_morter
tr_clau tr_ploma tr_abrulls tr_corn tr_cinyell tr_mirall
tr_petard tr_neu tr_ampolla tr_bolet tr_navalla tr_capsa
tr_doblefons tr_dalla tr_bocilluna
portal mp_cementiri mp_panta mp_farga mp_vila mp_geoda mp_far
ofrena crida idol esclat temps furia
ulti u_mitjanit u_correfoc u_gelada u_estels u_corbs u_esbarzer u_arrel u_mans u_passes
gra2 clau_fusta clau_ferro clau_or clau_ferrer'''.split()
RESTA = [n for n in RESTA if n not in INICI]
# Les que només surten als apartats de la pantalla d'inici (les millores i la botiga): a la partida no es demanen
CASA = '''m_mal m_cors m_rapid m_recarrega m_saber m_crit m_critmal m_cura
saf2 saf3 saf4 saf5 saf6 gra3 gra4 tor2 tor3 esp2 esp3'''.split()
# Les peces d'equipament: només es demanen si se'n porten o si s'obre el plafó
EQUIP = '''eq_capell eq_corb eq_barretina eq_roses eq_pitral eq_llop eq_davantal eq_molsa eq_ferro eq_lladre eq_os eq_brasa
eq_espardenyes eq_follet eq_esclops eq_llegues eq_serp eq_neu eq_trevol eq_calavera eq_dent eq_lluna eq_campaneta eq_corall'''.split()
# Els motius de les fusions: el que queda darrere de l'arma (mb_) i el que li passa pel davant (mf_)
MOTIUS = [f'm{c}_{n}' for n in '''espurna baldufa polvora tro martell escut tall oli fona cometa ganivet fantasma rusc oliba encenser carambell
molla guant espines cor bena pedra bossa pic esquitx ratxa emboscada botes mussol trevol rellotge
destral pou gola ballesta ninot bessona malla metxa pota'''.split() for c in 'bf']
# Els dibuixos que coronen el final de partida, també cada un en el seu fitxer: només en cal un, i no fins que s'acaba
FINALS, AMPLE = ['perd', 'guany'], 600
# Els trets dels herois, cada un en el seu fitxer
TRETS = '''t_encenedor t_gir t_aleteig t_estampada t_metxa t_alenada t_armadura t_carta t_llancada t_trossos t_espoli t_redoble
t_guardia t_elements t_llumetes t_cavall t_virot t_cercle t_lluna t_fossa t_sentencia t_ocell t_pedra t_planetes
t_gripaus t_titelles t_pesta t_tribut t_gebre t_sega
t_tentacles t_teranyina'''.split()
QUADRAT = 30  # el costat, en unitats de la maqueta, del quadrat dels motius, amb l'origen al mig
FULLS = {'icones_inici': INICI, 'icones': RESTA, 'icones_casa': CASA, 'icones_equip': EQUIP, 'icones_fos': MOTIUS}
IGUAL = {'heartHalf': 'heart', 'heartEmpty': 'heart'}  # els tres cors han de quedar clavats l'un sobre l'altre


# Les que ensenyen la mateixa eina que surt al camp (maquetes/fig_atacs.py, exportades a sortida/eines amb la línia més gruixuda).
# De darrere a davant: (dibuix, x i y del centre, el costat llarg, graus de gir i si va girat de costat), en les unitats de les altres icones
EINES = os.path.join(AQUI, 'sortida', 'eines')
FETES = dict(
    tall=[('dalla', 0, 0, 27, 0, 0)], martell=[('martell', 0, 0, 27, 38, 0)], ganivet=[('ganivet', 0, 0, 29, -48, 0)], escut=[('escut', 0, 0, 27, 0, 0)],
    cometa=[('cometa', 0, 0, 29, -24, 0)], baldufa=[('baldufa', 0, 0, 27, 12, 0)],
    destral=[('destral', 0, 0, 28, 34, 0)], ballesta=[('ballesta', 0, 0, 27, -38, 0)], gola=[('drac', 0, 0, 27, 0, 0)], ninot=[('ninot', 0, 0, 28, 0, 0)],
    orbes=[('orbe', -7.4, -6.2, 11.5, 40, 0), ('orbe', 7.6, -5.0, 11.5, 85, 0), ('orbe', 0, 4.4, 17.5, 0, 0)],
    fil=[('cercol', 0, 0, 27, 0, 0), ('dalla', 2.6, 0.4, 25, 36, 1), ('dalla', -2.6, 0.4, 25, -36, 0)],
    pluja=[('cercol', 0, 0, 27, 0, 0), ('cometa', 6.4, -5.4, 11, -10, 0), ('cometa', -6.4, -2.4, 12.5, -10, 0), ('cometa', 2.2, 4.6, 17, -10, 0)])
ZOOM, LLENC = 20, 40  # píxels per unitat i costat, en unitats, del llenç on es munten


def retall(nom):
    f = os.path.join(FIN, 'ic_cercol.png') if nom == 'cercol' else os.path.join(EINES, f'at_{nom}.png')
    im = Image.open(f).convert('RGBA')
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox())


def dibuix(nom):
    """La imatge, i píxels per unitat i lloc de l'origen."""
    if nom not in FETES:
        m = json.load(open(os.path.join(FIN, f'ic_{nom}.meta.json')))
        return Image.open(os.path.join(FIN, f'ic_{nom}.png')).convert('RGBA'), m
    tot = Image.new('RGBA', (LLENC * ZOOM, LLENC * ZOOM))
    for eina, x, y, costat, gir, girat in FETES[nom]:
        im = retall(eina)
        if girat:
            im = im.transpose(Image.FLIP_LEFT_RIGHT)
        q = costat * ZOOM / max(im.size)
        im = im.convert('RGBa').resize((round(im.width * q), round(im.height * q)), Image.LANCZOS).rotate(-gir, Image.BICUBIC, expand=True).convert('RGBA')
        capa = Image.new('RGBA', tot.size)
        capa.paste(im, (round((LLENC / 2 + x) * ZOOM - im.width / 2), round((LLENC / 2 + y) * ZOOM - im.height / 2)))
        tot = Image.alpha_composite(tot, capa)
    return tot, dict(k=ZOOM, ox=LLENC / 2, oy=LLENC / 2)


def marc(nom):
    """Quadrat, en unitats de la maqueta, que envolta el dibuix sense comptar la resplendor."""
    im, m = dibuix(nom)
    if nom in MOTIUS:
        x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()
        c = max(QUADRAT, 0.8 + 2 * max(m['ox'] - x0 / m['k'], m['oy'] - y0 / m['k'], x1 / m['k'] - m['ox'], y1 / m['k'] - m['oy']))
        return (-c / 2, -c / 2, c)
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 110 else 0).getbbox()
    c = max(x1 - x0, y1 - y0) / PLE
    return ((x0 + x1 - c) / 2 / m['k'] - m['ox'], (y0 + y1 - c) / 2 / m['k'] - m['oy'], c / m['k'])


def casella(nom):
    im, m = dibuix(nom)
    x, y, c = marc(IGUAL.get(nom, nom))
    k = m['k']
    x, y, c = (x + m['ox']) * k, (y + m['oy']) * k, c * k
    # un llenç prou gran perquè el quadrat no en surti
    v = math.ceil(max(0, -x, -y, x + c - im.width, y + c - im.height)) + 2
    gran = Image.new('RGBA', (im.width + 2 * v, im.height + 2 * v))
    gran.paste(im, (v, v))
    r = gran.convert('RGBa').resize((COSTAT, COSTAT), Image.LANCZOS, box=(x + v, y + v, x + v + c, y + v + c)).convert('RGBA')
    # la vora de la casella es fon, que si no la resplendor hi quedaria tallada
    f = Image.new('L', (COSTAT, COSTAT), 0)
    ImageDraw.Draw(f).rectangle((3, 3, COSTAT - 4, COSTAT - 4), fill=255)
    r.putalpha(ImageChops.multiply(r.getchannel('A'), f.filter(ImageFilter.GaussianBlur(1.4))))
    return r


def main():
    for nom, llista in FULLS.items():
        full = Image.new('RGBA', (COLS * COSTAT, math.ceil(len(llista) / COLS) * COSTAT))
        for i, n in enumerate(llista):
            full.paste(casella(n), (i % COLS * COSTAT, i // COLS * COSTAT))
        desti = os.path.join(ART, nom + '.webp')
        full.save(desti, quality=77, alpha_quality=84, method=6)
        print(f'{nom}: {len(llista)} icones, {full.width}×{full.height}, {os.path.getsize(desti) / 1e3:.0f} kB')
    pes = 0
    for n in TRETS:
        desti = os.path.join(ART, n + '.webp')
        casella(n).save(desti, quality=77, alpha_quality=84, method=6)
        pes += os.path.getsize(desti) / 1e3
    print(f'trets: {len(TRETS)} icones, cada una en el seu fitxer, {pes:.0f} kB')
    for n in FINALS:
        im = Image.open(os.path.join(FIN, f'fi_{n}.png')).convert('RGBA')
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
        desti = os.path.join(ART, f'final_{n}.webp')
        im.convert('RGBa').resize((AMPLE, round(im.height * AMPLE / im.width)), Image.LANCZOS).convert('RGBA').save(desti, quality=82, alpha_quality=88, method=6)
        print(f'final_{n}: {AMPLE}×{round(im.height * AMPLE / im.width)}, {os.path.getsize(desti) / 1e3:.0f} kB')
    with open(TAULA, 'w', encoding='utf8') as f:
        f.write('// Fitxer fet per art/icones.py: no s’edita a mà.\n// Les icones són en quatre fulls (assets/art), en caselles quadrades i per aquest ordre: la pantalla d’inici, la resta, l’equipament i els motius de les fusions. SOLES són les que van cada una en el seu fitxer: les dels trets dels herois.\n')
        f.write(f'export const COSTAT = {COSTAT};\nexport const COLS = {COLS};\nexport const ICONES = {json.dumps(FULLS)};\nexport const SOLES = {json.dumps(TRETS)};\n')
    # El que pesa cada full, que és el que mira la càrrega
    with open(PESOS, encoding='utf8') as f:
        t = f.read()
    m = re.search(r'export const PES = (\{.*?\});', t)
    tots = json.loads(m[1]) | {nom: round(os.path.getsize(os.path.join(ART, nom + '.webp')) / 1000) for nom in FULLS}
    with open(PESOS, 'w', encoding='utf8') as f:
        f.write(t[:m.start(1)] + json.dumps(dict(sorted(tots.items()))) + t[m.end(1):])


main()
