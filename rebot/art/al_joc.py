#!/usr/bin/env python3
"""al_joc.py — passa els dibuixos fets (sortida/fin, sortida/gran i sortida/inici) al joc.

Retalla cada dibuix, el posa a la mida del joc i el desa en WebP a web/assets/art; i escriu web/js/taula-art.js, que diu
quant fa cada imatge i on hi té els peus. Aquí és on es decideix com de gros es veu cada personatge.

  python3 -I art/al_joc.py            # tots
  python3 -I art/al_joc.py rata ull   # només aquests (la taula es torna a escriure sencera)
"""
import json, os, sys
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
SORTIDA = os.path.join(AQUI, 'sortida')
ART = os.path.join(AQUI, '..', 'web', 'assets', 'art')
TAULA = os.path.join(AQUI, '..', 'web', 'js', 'taula-art.js')

# Mida de cada dibuix: unitats del joc per cada unitat de la maqueta
ENEMICS = dict(
    rata=.94, ratpenat=.88, ull=.95, llot=.95, calavera=.92, banyut=1.02, banyut_ferit=1.02, guardia=.97, taut=.97, enterramorts=1.02,
    gripau=1.06, gripau_ferit=1.06, bolet=1, cargol=1, cargol_nu=1, mosquit=.94, trito=1, aranya=1.05,
    bomba=.97, espinos=1.02, espinos_fora=1.02, espinos_ferit=1.02, espinos_ferit_fora=1.02, caliu=.94, follet=.9, braser=.96,
    mirall=1.02, mirall_baix=1.02, prisma=1, reflex=.92, diapaso=1,
    corda=.94, cucut=.96, cucut_fora=.96, engranatge=.96, sorra=.94, pendol=1,
    porquet=1, porquet_cec=1, mandragora=1, mandragora_crida=1, titella=1, cavaller=1,
    cera=1, cera_fosa=1, grillo=1, grillo_pres=1,
    garsa=1.06, garsa_a=.88,  # la garsa de L'Eixam té les dues postures a fig_garsa.py: posada i volant
    oliba=.7, oliba_a=.7, monjo=.8, monjo_a=.8)  # els que surten d'un artefacte de L'Eixam (fig_oliba.py, fig_monjo.py)
CAPS = dict(
    campana=1.18, campana2=1.18, flor=1.1, flor2=1.12, flor2_tancada=1.12, forjador=1.38, forjador2=1.38,
    cucut_rei=1.1, cucut_rei_fora=1.1, cucut_rei2=1.1, cucut_rei2_fora=1.1, rellotger=1.14, rellotger2=1.14,
    sol=1.16, sol_despert=1.16, sol2=1.16, sol2_despert=1.16, lluna=1.16, lluna_desperta=1.16, lluna2=1.16, lluna2_desperta=1.16,
    mirallera=1.16, mirallera_baixa=1.16, mirallera2=1.16, mirallera2_esquerdada=1.16, mirallera2_baixa=1.16,
    apagallums=1.18, apagallums_clar=1.18, apagallums2=1.18, apagallums2_clar=1.18,
    espantall=1.42, espantall_caigut=1.42, espantall2=1.42, espantall2_caigut=1.42,
    troll=1.3, troll_vora=1.3, troll2=1.3, troll2_vora=1.3,
    carceller=1.3, carceller_pres=1.3, carceller2=1.3, carceller2_pres=1.3)
HEROIS = dict(fanaler=.95, guilla=1.02, arna=.93, roc=1, cremallot=.93, pescallunes=1.02, escuder=1, escuder_sol=.8, carter=1.14)
# Les postures (art/maquetes/postures.py) van a la mida del seu personatge: «_a», a punt d'atacar (o de saltar); «_f», rebent un cop
AMB_ATAC = '''rata ratpenat ull llot calavera banyut banyut_ferit gripau_ferit guardia taut enterramorts gripau bolet cargol mosquit trito aranya
    bomba caliu follet braser mirall prisma reflex diapaso corda engranatge sorra pendol porquet mandragora titella cavaller cera grillo
    campana campana2 flor flor2 forjador forjador2 cucut_rei cucut_rei2 rellotger rellotger2 mirallera mirallera2
    apagallums apagallums_clar apagallums2 apagallums2_clar espantall espantall2 troll troll2 carceller carceller2'''.split()
POSTURES = {f'{n}_a': {**ENEMICS, **CAPS}[n] for n in AMB_ATAC} | {f'{h}{s}': e for h, e in HEROIS.items() for s in ('_a', '_f')}
BOLES = {f'{h}_bola': .82 for h in HEROIS} | {'escuder_sol_bola': .62, 'carbassa_bola': .76}  # giren: l'origen és el centre, que a la maqueta és a 9 unitats de terra
OBJECTES = dict(
    roca=.68, roca_panta=.68, roca_brasa=.68, roca_geoda=.68, roca_torre=.68, roca_vetlla=.7, roca_mina=.68, roca_hort=.7, roca_pont=.7, roca_preso=.7,
    columna=.66, mur=.6, mur_dret=.6, cristall=.76, gerra=.68, carbassa=.76, carbassa_tocada=.76, runa=.6, bronze=.66, bota=.7, bolet_salt=.76, drusa=.76,
    fanal=.66, fanal_ences=.66, foguera=.8, altar=.72, altar_usat=.72, font=.72, font_seca=.72, pes=.7, pes_avall=.7,
    esquerda=.68, esquerda_tocada=.68, mercader=.84, erico=.98, casera=.88, fornal=.9, taula_te=.62, llit=.86, carbo=.66, armadura=1, punxes=.78, punxes_mig=.78, punxes_fora=.78, roda=.675, reixa=1,
    barrots=.6, barrots_baix=.6, barrots_dret=.6, barrots_dret_baix=.6, gabia=.7,
    cofre_fusta=.74, cofre_fusta_obert=.74, cofre_ferro=.74, cofre_ferro_obert=.74, cofre_or=.74, cofre_or_obert=.74)
# El camp de nit de L'Eixam (fig_camp.py)
NIT = dict(
    nit_tomba1=.92, nit_tomba2=.88, nit_creu1=.95, nit_creu2=.9, nit_angel=1.05, nit_arbre1=1.25, nit_arbre2=1, nit_tanca1=.88, nit_tanca2=.88, nit_tanca3=.88,
    nit_sarcofag=.95, nit_espelmes=.8, nit_senyal=.95, nit_llances=.9, nit_pante=1.1, nit_arc=1.1, nit_pou=1, nit_carro=1, nit_gabia=1.05, nit_runes=.9, nit_estelles=.9)
# El Pantà de L'Eixam (fig_panta.py)
PANTA = dict(
    panta_canyes=1, panta_nansa=.95, panta_pal=1, panta_passera=1.05, panta_barca=1.2, panta_cabana=1.2, panta_bolet_gros=1.25, panta_bolets=1, panta_tronc=1,
    panta_idol=1.25, panta_totem=1, panta_bol=1, panta_arbre=1.1, panta_soca=1, panta_xarxes=1)
# La Farga de L'Eixam (fig_farga.py)
FARGA = dict(
    farga_forn=1.15, farga_martinet=1.1, farga_carbonera=1.15, farga_ferralla=1.1, farga_gresol=1.1, farga_vagoneta=1, farga_teiera=1, farga_enclusa=1,
    farga_abeurador=1, farga_eines=1, farga_mola=1, farga_llenya=1, farga_sacs=1, farga_lingots=1, farga_espases=1)
# Els portals de L'Eixam (fig_portals.py): un per mapa
PORTALS = dict(portal_cementiri=1.1, portal_panta=1.06, portal_farga=1.1)
# Els llocs del camp de L'Eixam (fig_llocs.py): cada un, abans i després de fer-lo servir
LLOCS = {f'lloc_{n}': e for n, e in dict(altar=.95, altar_buit=.95, gran=1, gran_buit=1, pedra=1, pedra_muda=1, idol=.95, idol_ple=.95).items()}
# L'últim mapa de L'Eixam (fig_far.py): la lent del mig, l'apagador que cau i la mà que surt de la fosca
FAR = dict(far_lent=.8, far_lent_viva=.8, far_con=1.05, far_ma=.62)
TEMES = 'cripta panta brasa geoda taller maquina campanar vetlla mina fons hort pont preso'.split()


def peces(*noms):
    return {n: 1 for n in noms}


def de(prefix):
    fin = os.path.join(SORTIDA, 'fin')
    return peces(*sorted(f[:-4] for f in os.listdir(fin) if f.startswith(prefix) and f.endswith('.png')))


# (carpeta d'on surten, píxels per unitat del joc, qualitat, dibuixos)
GRUPS = [
    ('fin', 9, 86, {**ENEMICS, **CAPS, **OBJECTES, **BOLES}),
    ('fin', 8, 84, POSTURES),
    ('fin', 7, 84, {**NIT, **PANTA, **FARGA, **PORTALS, **LLOCS, **FAR}),
    ('fin', 5, 78, peces('far_terra')),
    ('gran', 17, 86, HEROIS),
    ('fin', 5, 80, peces(*[f'retrat_{h}' for h in HEROIS if h != 'escuder_sol'])),
    ('fin', 7, 78, peces(*[f'sala_{t}' for t in TEMES])),
    ('fin', 8, 82, {**de('porta_'), **de('llum_'), **de('paret_'), **de('terra_'), **de('dalt_'), **de('forat_'), **de('barana_'), **peces('lava')}),
    ('fin', 10, 86, {**peces('toll_llot', 'toll_aigua', 'toll_cera', 'teranyina'), 'orbe': .58, 'carta': .95, **{f'foc{b}{i}': .5 for b in ('', 'blau') for i in (1, 2, 3)}}),
    ('inici', 7, 80, peces(*[f'inici_{n}' for n in 'fons cripta torre vetlla pou mina vila eixam'.split()])),
    ('fin', 12, 86, peces('inici_fanal')),
    ('fin', 10, 86, peces('titol')),  # el nom del joc (fig_titol.py), per a la pantalla d'inici i la de càrrega
]
RETALL = {'inici_fons': (None, 62)}  # fins a quantes unitats per sota dels peus interessa
FON = {'far_terra': (188, 250)}  # entre aquestes unitats per sota del centre, el dibuix es va fent transparent: el mur de la torre es perd avall


def passa(carpeta, nom, K, e, q):
    f = os.path.join(SORTIDA, carpeta, nom)
    im = Image.open(f + '.png').convert('RGBA')
    m = json.load(open(f + '.meta.json'))
    k = m['k']
    if nom in RETALL:
        im = im.crop((0, 0, im.width, min(im.height, round((m['oy'] + RETALL[nom][1]) * k))))
    b = im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    x0, y0, x1, y1 = max(0, b[0] - 2), max(0, b[1] - 2), min(im.width, b[2] + 2), min(im.height, b[3] + 2)
    z = K * e / k
    w, h = max(1, round((x1 - x0) * z)), max(1, round((y1 - y0) * z))
    # amb el color multiplicat per la transparència, que si no les vores agafen un fil fosc
    r = im.convert('RGBa').resize((w, h), Image.LANCZOS, box=(x0, y0, x1, y1)).convert('RGBA')
    if nom in FON:
        import numpy as np
        a, b = [(m['oy'] * k + v * k / e - y0) * h / (y1 - y0) for v in FON[nom]]
        t = np.clip((b - np.arange(h)) / (b - a), 0, 1)
        p = np.asarray(r).copy()
        p[..., 3] = (p[..., 3] * (t * t * (3 - 2 * t))[:, None]).round()
        r = Image.fromarray(p)
    r.save(os.path.join(ART, nom + '.webp'), quality=q, alpha_quality=90, method=6)
    oy = m['oy'] - (9 if nom.endswith('_bola') else 0)
    return [w, h, K, round((m['ox'] * k - x0) * w / (x1 - x0), 1), round((oy * k - y0) * h / (y1 - y0), 1)]


# Terres que es repeteixen (fig_eixam.py): el dibuix sobra M unitats per banda, i allà es fon amb l'altra vora
CAMPS = {'camp_nit': (256, 8, 76), 'camp_panta': (256, 8, 76), 'camp_farga': (256, 8, 76), 'camp_far': (256, 8, 70)}  # costat, marge i qualitat


def camp(nom, L, M, q):
    import numpy as np
    fin = os.path.join(SORTIDA, 'fin')
    k = json.load(open(os.path.join(fin, nom + '.meta.json')))['k']  # píxels per unitat; exporta.cjs hi deixa una unitat de marge
    im = np.asarray(Image.open(os.path.join(fin, nom + '.png')).convert('RGB')).astype(np.float32)[k:, k:]
    l, m = L * k, M * k

    def lliga(a):
        t = a[m:m + l].copy()
        w = .5 + .5 * (np.arange(m) + .5) / m
        w = (w * w * (3 - 2 * w)).reshape((-1, 1, 1))
        t[:m] = a[m:2 * m] * w + a[m + l:l + 2 * m] * (1 - w)
        t[-m:] = a[l:l + m] * w[::-1] + a[:m] * (1 - w[::-1])
        return t
    t = lliga(lliga(im).transpose(1, 0, 2)).transpose(1, 0, 2)
    Image.fromarray(t.clip(0, 255).round().astype('uint8')).save(os.path.join(ART, nom + '.webp'), quality=q, method=6)
    return [l, l, k, 0, 0]


def main():
    os.makedirs(ART, exist_ok=True)
    tria = set(sys.argv[1:])
    vella = {}
    if tria and os.path.exists(TAULA):
        s = open(TAULA, encoding='utf8').read()
        vella = json.loads('{' + s[s.index('{') + 1:s.rindex('}')].strip().rstrip(',').replace('  ', '') + '}')
    files, falten = [], []
    for carpeta, K, q, noms in GRUPS:
        for nom, e in noms.items():
            if tria and nom not in tria and nom in vella:
                files.append((nom, vella[nom]))
                continue
            if not os.path.exists(os.path.join(SORTIDA, carpeta, nom + '.png')):
                falten.append(f'{carpeta}/{nom}')
                continue
            files.append((nom, passa(carpeta, nom, K, e, q)))
    for nom, (L, M, q) in CAMPS.items():
        files.append((nom, vella[nom] if tria and nom not in tria and nom in vella else camp(nom, L, M, q)))
    with open(TAULA, 'w', encoding='utf8') as f:
        f.write('// Fitxer fet per art/al_joc.py: no s’edita a mà.\n// nom: [amplada, alçada, píxels per unitat, x i y del punt d’on penja (els peus)], tot en píxels de la imatge\nexport const TAULA = {\n')
        for nom, v in files:
            f.write(f'  "{nom}": {json.dumps(v)},\n')
        f.write('};\n')
    vius = {n + '.webp' for n, _ in files}
    for x in os.listdir(ART):
        if x.endswith('.webp') and x not in vius and not x.startswith(('icones', 'marcs', 'efectes')):
            os.remove(os.path.join(ART, x))
    pes = sum(os.path.getsize(os.path.join(ART, x)) for x in os.listdir(ART))
    print(f'{len(files)} dibuixos, {pes / 1e6:.2f} MB')
    if falten:
        print('falten:', ' '.join(falten))


main()
