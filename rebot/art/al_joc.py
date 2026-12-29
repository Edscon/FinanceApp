#!/usr/bin/env python3
"""al_joc.py — passa els dibuixos fets (sortida/fin, sortida/gran i sortida/inici) al joc.

Retalla cada dibuix i el posa a la mida del joc. Els grans (sales, herois, fons) van cada un en el seu fitxer; els petits, junts en
uns quants fulls (web/assets/art/full_*.webp), agrupats per quan fan falta: vegeu FULLS. I escriu web/js/taula-art.js, que diu quant
fa cada dibuix, on hi té els peus i a quin tros de quin full és. Aquí és on es decideix com de gros es veu cada personatge.

  python3 -I art/al_joc.py            # tots
  python3 -I art/al_joc.py rata ull   # només es refan aquests; els altres surten del que ja hi ha a sortida/joc
"""
import fnmatch, json, os, sys
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import terres
SORTIDA = os.path.join(AQUI, 'sortida')
JOC = os.path.join(SORTIDA, 'joc')  # cada dibuix, retallat i a la mida del joc, abans d'anar al full
ART = os.path.join(AQUI, '..', 'web', 'assets', 'art')
TAULA = os.path.join(AQUI, '..', 'web', 'js', 'taula-art.js')

# Mida de cada dibuix: unitats del joc per cada unitat de la maqueta
ENEMICS = dict(
    rata=.94, ratpenat=.88, ull=.95, llot=.95, calavera=.92, banyut=1.02, banyut_ferit=1.02, guardia=.97, taut=.97, enterramorts=1.02,
    gripau=1.06, gripau_ferit=1.06, bolet=1, cargol=1, cargol_nu=1, mosquit=.94, trito=1, aranya=1.05,
    bomba=.97, espinos=1.02, espinos_fora=1.02, espinos_ferit=1.02, espinos_ferit_fora=1.02, caliu=.94, follet=.9, braser=.96,
    mirall=1.02, mirall_baix=1.02, mirall_ferit=1.02, prisma=1, reflex=.92, diapaso=1,
    menairo=.94, espia=.9, espia_b=.9, reflex_nu=.92, sembrador=.96, goja=1,  # els de la Geoda de L'Eixam (fig_menairo.py, fig_espia.py…)
    corda=.94, cucut=.96, cucut_fora=.96, engranatge=.96, sorra=.94, pendol=1,
    porquet=1, porquet_cec=1, mandragora=1, mandragora_crida=1, titella=1, cavaller=1, cavaller_ferit=1, napet=.9,
    cera=1, cera_fosa=1, grillo=1, grillo_pres=1,
    garsa=1.06, garsa_a=.88,  # la garsa de L'Eixam té les dues postures a fig_garsa.py: posada i volant
    oliba=.7, oliba_a=.7, monjo=.8, monjo_a=.8)  # els que surten d'un artefacte de L'Eixam (fig_oliba.py, fig_monjo.py)
CAPS = dict(
    campana=1.18, campana2=1.18, campana2_buida=1.18, flor=1.1, flor2=1.12, flor2_tancada=1.12, forjador=1.38, forjador2=1.38, forjador_fred=1.38,
    cucut_rei=1.1, cucut_rei_fora=1.1, cucut_rei2=1.1, cucut_rei2_fora=1.1, rellotger=1.14, rellotger2=1.14,
    sol=1.16, sol_despert=1.16, sol2=1.16, sol2_despert=1.16, lluna=1.16, lluna_desperta=1.16, lluna2=1.16, lluna2_desperta=1.16,
    mirallera=1.16, mirallera_baixa=1.16, mirallera2=1.16, mirallera2_esquerdada=1.16, mirallera2_baixa=1.16,
    apagallums=1.18, apagallums_clar=1.18, apagallums2=1.18, apagallums2_clar=1.18,
    espantall=1.42, espantall_caigut=1.42, espantall2=1.42, espantall2_caigut=1.42, espantall_fals=1.42,
    troll=1.3, troll_vora=1.3, troll2=1.3, troll2_vora=1.3,
    carceller=1.3, carceller_pres=1.3, carceller2=1.3, carceller2_pres=1.3)
HEROIS = dict(fanaler=.89, arlequi=.92, arna=.95, roc=.88, cremallot=1, vibria=1.02, escuder=.95, escuder_sol=.82, carter=1,
    errant=.8, soldat=.8, lladre=.88, timbaler=.95, abellaire=.98, homuncle=.92, cervol=.88, arnau=.98,
    mercenaria=.92, frare=.88, llop=1.04, nigromant=.9, botxi=.93, gargola=.98, ocellaire=.95, astrologa=.96,
    bruixa=.92, titellaire=.92, metge=.92, rei=.95, hivernera=.92, dalla=.88,
    neu_fanaler=.89, gala_arlequi=.92)  # els aspectes, a la mida del seu heroi (fig_vestits.py)
# Les postures van a la mida del seu personatge: «_a», a punt d'atacar (o de saltar); «_f», rebent un cop; i els herois, «_c» i «_d», una passa i l'altra.
# Les dels herois són al fitxer de cada un (art/maquetes/fig_heroi_*.py); les altres, a postures.py
AMB_ATAC = '''rata ratpenat ull llot calavera banyut banyut_ferit gripau_ferit guardia taut enterramorts gripau bolet cargol mosquit trito aranya
    bomba caliu follet braser mirall mirall_ferit prisma reflex diapaso corda engranatge sorra pendol porquet mandragora titella cavaller cavaller_ferit napet cera grillo menairo sembrador goja
    campana campana2 flor flor2 forjador forjador2 cucut_rei cucut_rei2 rellotger rellotger2 mirallera mirallera2
    apagallums apagallums_clar apagallums2 apagallums2_clar espantall espantall2 troll troll2 carceller carceller2'''.split()
POSTURES = {f'{n}_a': {**ENEMICS, **CAPS}[n] for n in AMB_ATAC} | {f'{h}{s}': e for h, e in HEROIS.items() for s in ('_a', '_f', '_c', '_d')} | {'escuder_arm': HEROIS['escuder']}  # i l'armadura de l'Escuder, plantada sense ell
# El que treuen al camp amb el seu tret (fig_trets*.py): la llança, els ossos, el sac, les espelmes, el cavall de foc, l'ocell, els planetes, la fossa, la destral, el gripau, les titelles, la dalla… Van al full del seu heroi
DELTRET = dict(errant_x1=1, soldat_x1=1, soldat_x2=.9, soldat_x3=.9, lladre_x1=.95, mercenaria_x1=1, frare_x1=.95, llop_x1=1, llop_x2=1.3, arnau_x1=1, arnau_x2=1, nigromant_x1=.9, nigromant_x2=1, botxi_x1=1, gargola_x1=.98, gargola_x2=1,
    ocellaire_x1=.8, ocellaire_x2=.8, astrologa_x1=1, astrologa_x2=1, astrologa_x3=1, astrologa_x4=1, astrologa_x5=.9,
    bruixa_x1=1, bruixa_x2=.9, metge_x1=.9, titellaire_x1=.95, titellaire_x2=.95, rei_x1=1, rei_x2=1,
    hivernera_x1=1, hivernera_x2=.8, dalla_x1=1.35, dalla_x2=.85, vibria_x1=1.5, vibria_x2=1.5)
BOLES = {f'{h}_bola': .82 for h in HEROIS} | {'escuder_sol_bola': .62, 'carbassa_bola': .76}  # giren: l'origen és el centre, que a la maqueta és a 9 unitats de terra
OBJECTES = dict(
    roca=.68, roca_panta=.68, roca_brasa=.68, roca_geoda=.68, roca_torre=.68, roca_vetlla=.7, roca_mina=.68, roca_hort=.7, roca_pont=.7, roca_preso=.7,
    columna=.66, mur=.6, mur_dret=.6, cristall=.76, gerra=.68, carbassa=.76, carbassa_tocada=.76, runa=.6, bronze=.66, bota=.7, bolet_salt=.76, drusa=.76,
    fanal=.66, fanal_ences=.66, foguera=.8, altar=.72, altar_usat=.72, font=.72, font_seca=.72, pes=.7, pes_avall=.7,
    esquerda=.68, esquerda_tocada=.68, mercader=.84, erico=.98, casera=.88, fornal=.9, taula_te=.62, llit=.86, carbo=.66, armadura=1, punxes=.78, punxes_mig=.78, punxes_fora=.78, roda=.675, reixa=1,
    barrots=.6, barrots_baix=.6, barrots_dret=.6, barrots_dret_baix=.6, gabia=.7,
    cofre_fusta=.74, cofre_fusta_obert=.74, cofre_ferro=.74, cofre_ferro_obert=.74, cofre_or=.74, cofre_or_obert=.74)
# Els cofres i les gerres del campament (fig_baguls.py): a la seva pantalla es veuen ben grossos
BAGULS = {n: .75 for n in 'bagul_vell bagul_triar bagul_rei bagul_ferrer gerra_fang gerra_negra gerra_reial'.split()}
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
# La Vila Buida de L'Eixam (fig_vila.py)
VILA = dict(
    vila_entaulat=1, vila_font=1, vila_taula=1, vila_banc=1, vila_pal=1, vila_casa=.85, vila_porta=1, vila_carbassa=1, vila_canyes=.85, vila_ninot=.85, vila_safareig=1,
    vila_roba=.92, vila_cubell=.95, vila_parada=1, vila_caixes=.95, vila_gerres=1, vila_carreto=1)
# La Geoda de L'Eixam (fig_geoda.py), els cristalls que hi creixen i els miralls de la Mirallera
GEODA = dict(
    geoda_gran=1, geoda_fulles=1, geoda_ram=1, geoda_columna=1, geoda_estalagmites=1, geoda_estintol=1, geoda_cabria=1, geoda_caixes=1, geoda_munt=1,
    geoda_bassa=1, geoda_tocador=1, geoda_mirall=1, geoda_canelobre=1, geoda_bastida=1, geoda_canut=1,
    **{f'vidre_{n}': 1 for n in 'a b c rosa_a rosa_b rosa_c or_a or_b gran gran_obert'.split()}, talp_solc=1.1,
    mirall_dret=1, mirall_dret_ences=1, mirall_dret_trencat=1)
# Els portals de L'Eixam (fig_portals.py, fig_vila2.py i fig_geoda.py): un per mapa
PORTALS = dict(portal_cementiri=1.1, portal_panta=1.06, portal_farga=1.1, portal_vila=1.06, portal_geoda=1.06)
# Els llocs del camp de L'Eixam (fig_llocs.py): cada un, abans i després de fer-lo servir
LLOCS = {f'lloc_{n}': e for n, e in dict(altar=.95, altar_buit=.95, gran=1, gran_buit=1, pedra=1, pedra_muda=1, idol=.95, idol_ple=.95).items()}
# L'últim mapa de L'Eixam (fig_far.py): la lent del mig, l'apagador que cau i la mà que surt de la fosca
# La masmorra dels safirs (fig_masmorra.py)
MASMORRA = dict(mas_pilar=.95, mas_mur=.95, mas_reixa=.95, mas_gabia=.9, mas_ossos=.85, mas_runes=.95, mas_cep=.95, mas_braser=.9, mas_fanal=.92, mas_fanal_ences=.92)
# L'Arena (fig_arena.py): les estaques, els pilars amb el braser, l'arc amb el rastell, la grada i el que queda per terra
ARENA = dict(are_pal1=1, are_pal2=1, are_pal3=1, are_pal4=1, are_pilar=.95, are_porta=.95, are_gent1=1, are_gent2=1, are_gent3=1, are_armes=.9, are_costelles=.85)
FAR = dict(far_lent=.8, far_lent_viva=.8, far_con=1.05, far_ma=.62)
# Els minicaps de L'Eixam (fig_gegant.py, fig_cucafera.py, fig_drac.py). El cap i el coll de la Cucafera van a part, perquè mossega lluny
MINICAPS = {f'{b}{v}': e for b, e in dict(gegant=1, cucafera=1.2, drac=.98, talp=1).items() for v in ('', '_a', '_ferit', '_ferit_a')} | dict(cucafera_cap=1.2, cucafera_mos=1.2, cucafera_coll=1.2, talp_clavat=1, talp_ferit_clavat=1)
# Els tranquils (fig_tranquils.py): un a cada mapa. «_a», quan se l'ha fet enfadar
TRANQUILS = {f'{b}{v}': e for b, e in dict(boc=.95, tortuga=.95, salamandra=.95, mulassa=.9, escarabat=.92).items() for v in ('', '_a')}
# El que surt al camp quan es llança una ulti (fig_ulti.py), i l'anell del botó
ULTI = dict(diable=.84, diable_b=.84, corb=.8, corb_b=.8, corb_c=.8, u_toc=1.15, u_esbarzer1=.95, u_esbarzer2=.95, u_esbarzer3=.95,
            u_ma=1.15, u_gel1=1.1, u_gel2=1.1, u_petjada=1.15, u_medalla=.85, u_anell=.93)
# El que surt amb els caps finals (fig_caps.py): el batall i la cadena de la Campana, el clot que obre, la corda del campanar i els pètals de la Flor
DELSCAPS = dict(batall=1, baula=1, clot=1, corda_cap=1, corda_cap_fi=1, petal_a=1, petal_b=1)
TEMES = 'cripta panta brasa geoda taller maquina campanar vetlla mina fons hort pont preso'.split()


def peces(*noms):
    return {n: 1 for n in noms}


def de(prefix):
    fin = os.path.join(SORTIDA, 'fin')
    return peces(*sorted(f[:-4] for f in os.listdir(fin) if f.startswith(prefix) and f.endswith('.png')))


# (carpeta d'on surten, píxels per unitat del joc, dibuixos). Els píxels: els que calen perquè es vegi nítid en un mòbil de 1290 d'ample
GRUPS = [
    ('fin', 8, ENEMICS),
    ('fin', 9, CAPS),  # a L'Eixam es veuen gairebé el doble de grossos
    ('fin', 8, {**OBJECTES, **BOLES, **POSTURES}),
    ('fin', 7, DELTRET),
    ('fin', 14, BAGULS),
    ('fin', 6, {**NIT, **PANTA, **FARGA, **VILA, **GEODA, **LLOCS, **MASMORRA, **ARENA}),
    ('fin', 6.5, {**PORTALS, **FAR, **MINICAPS, **TRANQUILS, **DELSCAPS}),
    ('fin', 5.5, ULTI),
    ('fin', 5, peces('far_terra')),
    ('gran', 17, HEROIS),
    ('fin', 7, peces(*[f'sala_{t}' for t in TEMES])),
    ('fin', 8, {**de('porta_'), **de('llum_'), **de('paret_'), **de('terra_'), **de('dalt_'), **de('forat_'), **de('barana_'), **peces('lava')}),
    ('fin', 10, {**peces('toll_llot', 'toll_aigua', 'toll_cera', 'teranyina'), 'orbe': .58, 'carta': .95, **{f'foc{b}{i}': .5 for b in ('', 'blau') for i in (1, 2, 3)}}),
    ('inici', 7, peces(*[f'inici_{n}' for n in 'fons cripta torre vetlla pou mina vila eixam'.split()])),
    ('fin', 12, peces('inici_fanal')),
    ('fin', 10, peces('titol')),  # el nom del joc (fig_titol.py), per a la pantalla d'inici i la de càrrega
]
# Els que van sols, cada un en el seu fitxer, amb la seva qualitat
SOLS = {'sala_*': 78, 'inici_fons': 80, 'inici_cripta': 80, 'inici_torre': 80, 'inici_vetlla': 80, 'inici_pou': 80, 'inici_mina': 80, 'inici_vila': 80, 'inici_eixam': 80,
        'far_terra': 78, 'titol': 86, **{h: 86 for h in HEROIS}}
# Els fulls, per l'ordre en què fan falta. Un dibuix va al primer que el demana; el que no demana ningú va a l'últim. Quins es carreguen a cada
# lloc ho decideix web/js/carregues.js; una prova mira que cap mapa de L'Eixam no necessiti el full d'un altre.
FULLS = [
    ('inici', 'inici_fanal fanal_ences cofre_fusta rata calavera'),
    # Cada heroi, atacant, rebent i caminant: només cal el del que s'ha triat
    *[(f'heroi_{h}', f'{h}_a {h}_f {h}_c {h}_d {h}_sol_? {h}_arm {h}_x?') for h in HEROIS if h != 'escuder_sol'],
    # El que surt en més d'un mapa de L'Eixam (els llots, els crida la Flor); els rebots també en fan servir la major part
    ('comu', '''armadura fanal gerra foguera cofre_* lloc_* mercader
        garsa garsa_a oliba oliba_a monjo monjo_a llot llot_a bomba bomba_a orbe carta foc? focblau? toll_cera teranyina terra_manta roca roca_panta bota
        terra_cera terra_fulles terra_palla terra_ossos terra_petjades terra_plomes terra_rotllo terra_carro terra_cendra terra_ferros terra_toll terra_encenalls terra_claus
        nit_estelles nit_runes columna runa'''),
    ('baguls', 'bagul_* gerra_fang gerra_negra gerra_reial'),  # els cofres del campament: amb l'inici
    ('ulti', 'diable* corb* u_*'),  # es baixa de fons: la primera ulti no surt fins al primer enemic fort
    ('cementiri', '''rata* ratpenat* calavera* llot* taut* guardia* enterramorts* banyut* gegant* boc boc_a campana* batall baula clot corda_cap* nit_* portal_cementiri roca_vetlla
        terra_tardor terra_cercle'''),
    ('masmorra', 'mas_*'),
    ('arena', 'are_*'),
    ('panta', 'gripau* cucafera* tortuga* mosquit* bolet bolet_a bolet_salt cargol* trito* aranya* flor* petal_* panta_* portal_panta terra_canyes terra_closques terra_nenufars terra_raspa terra_rotllana'),
    ('farga', 'caliu* follet* espinos* drac* salamandra* braser* forjador* farga_* portal_farga roca_brasa carbo terra_carbo terra_oli'),
    # Els personatges de la Vila Buida surten a L'Eixam i al calabós dels rebots que hi passa
    ('vilabuida', '''napet* porquet* mandragora* mulassa* titella* cavaller* troll* espantall* carbassa* vila_* portal_vila terra_confeti terra_llambordes terra_penons
        terra_solcs'''),
    # I els de la Geoda, a L'Eixam i al calabós de la Baixada
    ('geoda', '''menairo* espia* reflex* sembrador* diapaso* goja* mirall* talp* escarabat* vidre_* geoda_* portal_geoda terra_esquerdills terra_llesca terra_vidres
        terra_via terra_pic'''),
    ('far', 'apagallums* far_*'),
    # Els rebots: primer el que hi ha a tot arreu i després cada calabós
    ('rebots', '''*_bola mur mur_dret cristall bronze drusa altar* font* pes pes_avall esquerda* erico casera fornal taula_te llit punxes* roda reixa lava toll_*
        ull ull_a'''),
    ('baixada', '''prisma* porta_cripta porta_panta porta_brasa porta_geoda llum_blau* llum_bolet* llum_brasa* llum_cristall*
        paret_ninxol paret_cadenes paret_estendard paret_cara paret_bolets paret_forn paret_eines paret_agata paret_drusa terra_claveguera
        dalt_crani dalt_herba dalt_cristalls forat_cripta forat_panta forat_brasa forat_geoda roca_geoda'''),
    ('torre', '''corda* cucut* engranatge* sorra* sol sol_* sol2* lluna* pendol* rellotger* porta_torre llum_oli* paret_serres paret_prestatge paret_manometre
        paret_quadre paret_finestra paret_campaneta terra_planol terra_rodetes dalt_oliera dalt_corb forat_taller forat_maquina forat_campanar roca_torre'''),
    ('vila', '''cera* grillo* carceller* barrots* gabia* barana_* porta_hort porta_pont
        porta_preso llum_nap* llum_farola* llum_ciris* paret_dalla paret_forcs paret_canyes paret_peatge paret_bustia paret_rems paret_reixeta paret_claus
        paret_cep terra_rasclet terra_comptes terra_grillo forat_hort forat_pont forat_preso roca_hort roca_pont roca_preso'''),
    ('altres', '*'),
]
COSTAT, SEP = 2048, 6  # el que fa un full, com a màxim, i l'aire entre un dibuix i l'altre
QUALITAT = dict(quality=77, alpha_quality=84, method=6)  # comparada a ull a la mida que es veu: no es distingeix de l'original
RETALL = {'inici_fons': (None, 62)}  # fins a quantes unitats per sota dels peus interessa
FON = {'far_terra': (188, 250)}  # entre aquestes unitats per sota del centre, el dibuix es va fent transparent: el mur de la torre es perd avall


def esvaeix(im, m):
    """Les clarors que arriben a la vora del full es fonen abans d'arribar-hi, que si no es veu el tall. La tinta (opaca) no es toca."""
    import numpy as np
    a = np.asarray(im.getchannel('A')).astype(np.float32)
    if max(a[0].max(), a[-1].max(), a[:, 0].max(), a[:, -1].max()) < 3:
        return im
    h, w = a.shape
    y, x = np.minimum(np.arange(h), np.arange(h)[::-1]), np.minimum(np.arange(w), np.arange(w)[::-1])
    t = np.clip(np.minimum(y[:, None], x[None, :]) / (7 * m['k']), 0, 1)
    t = t * t * (3 - 2 * t)
    q = np.clip((a - 150) / 60, 0, 1)
    p = np.asarray(im).copy()
    p[..., 3] = (a * (t + (1 - t) * q)).round()
    return Image.fromarray(p)


def passa(carpeta, nom, K, e):
    f = os.path.join(SORTIDA, carpeta, nom)
    im = Image.open(f + '.png').convert('RGBA')
    m = json.load(open(f + '.meta.json'))
    k = m['k']
    if nom in RETALL:
        im = im.crop((0, 0, im.width, min(im.height, round((m['oy'] + RETALL[nom][1]) * k))))
    if nom.split('_')[0] in HEROIS or nom in HEROIS or nom.rsplit('_', 1)[0] in HEROIS:
        im = esvaeix(im, m)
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
    oy = m['oy'] - (9 if nom.endswith('_bola') else 0)
    return r, [w, h, K, round((m['ox'] * k - x0) * w / (x1 - x0), 1), round((oy * k - y0) * h / (y1 - y0), 1)]


# Els terres de L'Eixam, que es repeteixen: es pinten sols (terres.py). TROS: les unitats que fa cada un
CAMPS = {f'camp_{nom}': 88 for nom in terres.MAPES}  # qualitat
TROS = 384


def camp(nom):
    return terres.pinta(nom[5:]), [terres.COSTAT, terres.COSTAT, round(terres.COSTAT / TROS, 4), 0, 0]


# ---------- Els fulls ----------

def encaixa(mides, costat):
    """Posa rectangles en un full d'aquest costat, el més amunt possible (línia de l'horitzó). Torna [(x, y)…] i l'alçada, o None si no hi caben."""
    cel = [(0, 0, costat)]  # trams de l'horitzó: x, y, amplada
    llocs = {}
    for i in sorted(range(len(mides)), key=lambda i: (-mides[i][1], -mides[i][0])):
        w, h = mides[i][0] + SEP, mides[i][1] + SEP
        millor = None
        for a in range(len(cel)):
            x = cel[a][0]
            if x + w > costat:
                break
            y, b, falta = 0, a, w
            while falta > 0:
                y = max(y, cel[b][1])
                falta -= cel[b][2]
                b += 1
            if y + h <= costat and (millor is None or (y + h, x) < millor[:2]):
                millor = (y + h, x, y)
        if millor is None:
            return None
        _, x, y = millor
        llocs[i] = (x + SEP // 2, y + SEP // 2)
        nou = []
        for cx, cy, cw in cel:
            if cx + cw <= x or cx >= x + w:
                nou.append((cx, cy, cw))
                continue
            if cx < x:
                nou.append((cx, cy, x - cx))
            if cx + cw > x + w:
                nou.append((x + w, cy, cx + cw - x - w))
        nou.append((x, y + h, w))
        nou.sort()
        cel = []
        for t in nou:
            if cel and cel[-1][1] == t[1]:
                cel[-1] = (cel[-1][0], t[1], cel[-1][2] + t[2])
            else:
                cel.append(t)
    return [llocs[i] for i in range(len(mides))], max(y for _, y, _ in cel)


def reparteix(noms, fitxa):
    """En quants fulls calen aquests dibuixos: [(noms, costat, llocs, alçada)…], cada un tan petit com es pugui"""
    lots = [noms]
    while any(encaixa([fitxa[n] for n in l], COSTAT) is None for l in lots):
        k = len(lots) + 1  # un altre full: es parteixen en l'ordre en què venen, amb la mateixa feina a cada un
        tot = sum(fitxa[n][0] * fitxa[n][1] for n in noms)
        lots, fet = [[] for _ in range(k)], 0
        for n in noms:
            lots[min(k - 1, int(fet * k / tot))].append(n)
            fet += fitxa[n][0] * fitxa[n][1]
    surt = []
    for l in lots:
        mides = [fitxa[n] for n in l]
        proves = [(c, encaixa(mides, c)) for c in range(512, COSTAT + 1, 64)]
        c, (llocs, alt) = min(((c, r) for c, r in proves if r), key=lambda o: o[0] * o[1][1])
        surt.append((l, c, llocs, alt))
    return surt


def tauleta():
    """La taula que hi ha ara al joc i la llista de fitxers amb fulls, o buides"""
    if not os.path.exists(TAULA):
        return {}, []
    s = open(TAULA, encoding='utf8').read()
    t = {}
    for l in s[s.index('export const TAULA'):].splitlines():
        if l.startswith('  "'):
            nom, v = l.strip().rstrip(',').split(': ', 1)
            t[json.loads(nom)] = json.loads(v)
    f = [l for l in s.splitlines() if l.startswith('export const FULLS')]
    return t, json.loads(f[0].split(' = ')[1].rstrip(';')) if f else []


def main():
    os.makedirs(ART, exist_ok=True)
    os.makedirs(JOC, exist_ok=True)
    tria = set(sys.argv[1:])
    vella, fulls = tauleta()
    desats = os.path.join(JOC, 'fitxes.json')
    fitxes = json.load(open(desats)) if os.path.exists(desats) else {}
    fitxa, falten = {}, []

    def troba(nom, fes):
        """La fitxa del dibuix: es refà si toca; si no, surt de sortida/joc o, si tampoc no hi és, del full que ja hi ha al joc"""
        f = os.path.join(JOC, nom + '.png')
        if not tria or nom in tria or nom not in fitxes or not os.path.exists(f):
            r = fes()
            if r:
                r[0].save(f, compress_level=1)
                fitxes[nom] = r[1]
            elif nom in vella:
                v = vella[nom]
                im = Image.open(os.path.join(ART, (fulls[v[5]] if len(v) > 5 else nom) + '.webp')).convert('RGBA')
                im.crop((v[6], v[7], v[6] + v[0], v[7] + v[1]) if len(v) > 5 else (0, 0, v[0], v[1])).save(f, compress_level=1)
                fitxes[nom] = v[:5]
            else:
                return falten.append(nom)
        fitxa[nom] = fitxes[nom]

    for carpeta, K, noms in GRUPS:
        for nom, e in noms.items():
            troba(nom, lambda: passa(carpeta, nom, K, e) if os.path.exists(os.path.join(SORTIDA, carpeta, nom + '.png')) else None)
    for nom in CAMPS:
        troba(nom, lambda: camp(nom) if nom in tria else None)  # triguen un minut cada un: només si es demanen
    json.dump(fitxes, open(desats, 'w'))
    obre = lambda nom: Image.open(os.path.join(JOC, nom + '.png'))

    taula, vius = {}, set()
    sol = lambda nom: next((q for p, q in SOLS.items() if fnmatch.fnmatchcase(nom, p)), None) or CAMPS.get(nom)
    petits = []
    for nom in fitxa:
        q = sol(nom)
        if not q:
            petits.append(nom)
            continue
        taula[nom] = fitxa[nom]
        vius.add(nom)
        im = obre(nom)
        (im.convert('RGB') if nom in CAMPS else im).save(os.path.join(ART, nom + '.webp'), quality=q, alpha_quality=90, method=6)
    llista = []
    for id, vol in FULLS:
        P = vol.split()
        meus = [n for n in petits if any(fnmatch.fnmatchcase(n, p) for p in P)]
        petits = [n for n in petits if n not in set(meus)]
        lots = reparteix(meus, fitxa)
        for i, (noms, w, llocs, h) in enumerate(lots):
            nom = f'full_{id}' + (str(i + 1) if len(lots) > 1 else '')
            full = Image.new('RGBA', (w, h))
            for n, (x, y) in zip(noms, llocs):
                full.paste(obre(n), (x, y))
                taula[n] = [*fitxa[n], len(llista), x, y]
            full.save(os.path.join(ART, nom + '.webp'), **QUALITAT)
            llista.append(nom)
            vius.add(nom)
            ple = sum(fitxa[n][0] * fitxa[n][1] for n in noms) / (w * h)
            print(f'{nom}: {len(noms)} dibuixos, {w}×{h}, ple al {100 * ple:.0f} %, {os.path.getsize(os.path.join(ART, nom + ".webp")) / 1000:.0f} KB')
    for x in os.listdir(ART):
        if x.endswith('.webp') and x[:-5] not in vius and not x.startswith(('icones', 'marcs', 'efectes', 'atacs', 'cares', 'bustos', 't_', 'final_', 'mapa_', 'botiga_', 'ret_', 'lot_', 'tem_')):
            os.remove(os.path.join(ART, x))
    pes = {x[:-5]: round(os.path.getsize(os.path.join(ART, x)) / 1000) for x in sorted(os.listdir(ART)) if x.endswith('.webp')}
    with open(TAULA, 'w', encoding='utf8') as f:
        f.write('// Fitxer fet per art/al_joc.py: no s’edita a mà.\n'
                '// Els fulls on van junts els dibuixos petits (assets/art/full_*.webp), per l’ordre en què fan falta.\n'
                f'export const FULLS = {json.dumps(llista)};\n'
                '// Quant pesa cada fitxer, en KB: per anar omplint la barra de càrrega.\n'
                f'export const PES = {json.dumps(pes)};\n'
                '// nom: [amplada, alçada, píxels per unitat, x i y del punt d’on penja (els peus)], tot en píxels de la imatge.\n'
                '// Els que van en un full, a més: quin full és i a quin punt (x, y) hi comencen.\n'
                'export const TAULA = {\n')
        for nom in sorted(taula, key=lambda n: list(fitxa).index(n)):
            f.write(f'  "{nom}": {json.dumps(taula[nom])},\n')
        f.write('};\n')
    print(f'{len(taula)} dibuixos en {len(vius)} fitxers, {sum(pes.values()) / 1000:.2f} MB')
    if falten:
        print('falten:', ' '.join(falten))


main()
