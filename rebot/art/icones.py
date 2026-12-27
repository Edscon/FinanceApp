#!/usr/bin/env python3
"""icones.py — ajunta les icones (sortida/fin/ic_*.png) en quatre fulls: el de la pantalla d'inici, que ha d'arribar de seguida, el de la resta, el de
les peces d'equipament i el dels motius que s'afegeixen a la icona d'un artefacte quan es fon amb un altre (fig_fosos.py). Les dels trets dels
herois van cada una en el seu fitxer (t_*.webp), que jugant només cal la d'un.

Cada icona es retalla pel seu dibuix, es centra i omple una casella de la mateixa mida; la resplendor es fon abans d'arribar a la
vora. Els motius, en canvi, es retallen tots pel mateix quadrat, que el lloc on van és part del dibuix.
Desa web/assets/art/icones_inici.webp, icones.webp, icones_equip.webp i icones_fos.webp, i web/js/taula-icones.js, que diu a quina casella és cada una.

  python3 -I art/icones.py
"""
import json, math, os
from PIL import Image, ImageChops, ImageDraw, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
FIN = os.path.join(AQUI, 'sortida', 'fin')
ART = os.path.join(AQUI, '..', 'web', 'assets', 'art')
TAULA = os.path.join(AQUI, '..', 'web', 'js', 'taula-icones.js')
COSTAT, COLS, PLE = 160, 10, 0.94  # píxels de cada casella, columnes, i quina part n'omple el dibuix

# Les que surten a la pantalla d'inici, en tots dos modes
INICI = '''spark granat frag0 frag1 frag2 frag3 gear nav_herois nav_equip nav_millores eixam cofre missions regal fites llibre records jugar mapes lock modes check coin heart fletxa_d
grau0 grau1 grau2 grau3 codex'''.split()
RESTA = '''heart heartHalf heartEmpty coin spark granat stun skull combat hard elite cofre botiga font repte maleida altar cap next plus
pedra oli molla cor bossa mussol guant botes fona bena orbes espurna martell tall tro polvora espines arrencada set escut esquitx fantasma
ale estrella segon cascavell cometa pic segell trevol baldufa ganivet ratxa emboscada vidre rabia avar plom rellotge corona eco tempesta cega
m_vida m_forca m_estalvis m_sort m_ull m_repos m_collita m_ale m_regateig m_butxaca
nav_herois nav_millores missions regal mapes modes records fites jugar llibre check lock gear fletxa_d pause
constellacio perpetu volca puny cuirassa batec fil tresor vendaval pluja carnisser ombra
trobada a_espasa a_fletxa a_daga a_maca palla llit cambra
cuca lluna garsa gripau cendra veta
rusc oliba encenser carambell reina cacera processo hivern abella abella2 glac
eixam
mn_foc mn_glac mn_llamp mn_veri mn_tall mn_cop mn_esperit iman
tr_llima tr_pendol tr_espero tr_pa tr_didal tr_lupa tr_dau tr_candela tr_salabret tr_foradada tr_ullal tr_morter
tr_clau tr_ploma tr_abrulls tr_corn tr_cinyell tr_mirall
tr_petard tr_neu tr_ampolla tr_bolet tr_navalla tr_capsa
tr_doblefons tr_dalla tr_bocilluna
portal mp_cementiri mp_panta mp_farga mp_vila mp_geoda mp_far
ofrena crida idol esclat temps furia
ulti u_mitjanit u_correfoc u_gelada u_estels u_corbs u_esbarzer u_arrel u_mans u_passes'''.split()
RESTA = [n for n in RESTA if n not in INICI]
# Les peces d'equipament: només es demanen si se'n porten o si s'obre el plafó
EQUIP = '''eq_capell eq_corb eq_barretina eq_roses eq_pitral eq_llop eq_davantal eq_molsa eq_ferro eq_lladre eq_os eq_brasa
eq_espardenyes eq_follet eq_esclops eq_llegues eq_serp eq_neu eq_trevol eq_calavera eq_dent eq_lluna eq_campaneta eq_corall'''.split()
# Els motius de les fusions: el que queda darrere de l'arma (mb_) i el que li passa pel davant (mf_)
MOTIUS = [f'm{c}_{n}' for n in '''espurna baldufa polvora tro martell escut tall oli fona cometa ganivet fantasma rusc oliba encenser carambell
molla guant espines cor bena pedra bossa pic esquitx ratxa emboscada botes mussol trevol rellotge'''.split() for c in 'bf']
# Els trets dels herois, cada un en el seu fitxer
TRETS = '''t_encenedor t_gir t_aleteig t_estampada t_metxa t_estrebada t_armadura t_carta t_barrilada t_espores t_brases t_redoble
t_guardia t_elements t_llumetes t_cavall t_sutge t_aspes t_gos t_fil t_bombolles t_ocell t_ruixat t_planetes
t_plats t_titelles t_filo t_quiquiriquic t_gebre t_sega'''.split()
QUADRAT = 28  # el costat, en unitats de la maqueta, del quadrat dels motius, amb l'origen al mig
FULLS = {'icones_inici': INICI, 'icones': RESTA, 'icones_equip': EQUIP, 'icones_fos': MOTIUS}
IGUAL = {'heartHalf': 'heart', 'heartEmpty': 'heart'}  # els tres cors han de quedar clavats l'un sobre l'altre


def dibuix(nom):
    return Image.open(os.path.join(FIN, f'ic_{nom}.png')).convert('RGBA')


def marc(nom):
    """Quadrat, en unitats de la maqueta, que envolta el dibuix sense comptar la resplendor."""
    if nom in MOTIUS:
        return (-QUADRAT / 2, -QUADRAT / 2, QUADRAT)
    im, m = dibuix(nom), json.load(open(os.path.join(FIN, f'ic_{nom}.meta.json')))
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 110 else 0).getbbox()
    c = max(x1 - x0, y1 - y0) / PLE
    return ((x0 + x1 - c) / 2 / m['k'] - m['ox'], (y0 + y1 - c) / 2 / m['k'] - m['oy'], c / m['k'])


def casella(nom):
    im, m = dibuix(nom), json.load(open(os.path.join(FIN, f'ic_{nom}.meta.json')))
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
    with open(TAULA, 'w', encoding='utf8') as f:
        f.write('// Fitxer fet per art/icones.py: no s’edita a mà.\n// Les icones són en quatre fulls (assets/art), en caselles quadrades i per aquest ordre: la pantalla d’inici, la resta, l’equipament i els motius de les fusions. SOLES són les que van cada una en el seu fitxer: les dels trets dels herois.\n')
        f.write(f'export const COSTAT = {COSTAT};\nexport const COLS = {COLS};\nexport const ICONES = {json.dumps(FULLS)};\nexport const SOLES = {json.dumps(TRETS)};\n')


main()
