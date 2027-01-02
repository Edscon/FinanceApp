# Crèdits i llicències

## Art

Tot l'art del joc (personatges, objectes, sales, icones) és original. Es modela i es passa a tinta amb el codi de la carpeta `art/`, sense cap imatge ni cap model d'altres.

## So i música

Gairebé tot es genera per codi (`web/js/musica.js` i `web/js/audio.js`).

La música gravada (`web/assets/so/`):

| On sona | Feta a partir de | Autor | Llicència |
|---|---|---|---|
| Pàgina principal | «A Darkness Opus» (https://opengameart.org/content/a-darkness-opus) | Alexandr Zhelanov (https://soundcloud.com/alexandr-zhelanov) | OGA-BY 3.0 (https://static.opengameart.org/OGA-BY-3.0.txt) |
| Pantà | «Shamanistic» (https://incompetech.com) | Kevin MacLeod (incompetech.com) | CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) |
| Combat final | «Final Count» (https://incompetech.com) | Kevin MacLeod (incompetech.com) | CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) |

S'han adaptat amb `tools/pista.py`: n'hi ha un tros de cada una, en bucle, amb el volum igualat i els greus ajustats per a l'altaveu d'un mòbil. Les dues llicències permeten l'ús comercial si se'n diu el títol, l'autor, la llicència i que s'han adaptat: és a Ajustos › Crèdits (`web/js/credits-panell.js`).

Els efectes gravats (`art/so/`):

| So | Fet a partir de | Autor | Llicència |
|---|---|---|---|
| Canviar de pestanya | `wood_slam_04.ogg`, de «100 CC0 metal and wood SFX» (https://opengameart.org/content/100-cc0-metal-and-wood-sfx) | rubberduck (https://opengameart.org/users/rubberduck) | CC0 (domini públic) |

La llicència CC0 permet l'ús comercial sense cap condició; citar-ne l'autor és opcional.

## Fonts

| Font del joc | Feta a partir de | Autor de l'original | Llicència |
|---|---|---|---|
| Rebot Tinta (títols i números) | Protest Strike | Copyright 2020 The Protest Project Authors (https://github.com/octaviopardo/Protest) | SIL Open Font License 1.1 |
| Rebot Text (la resta) | Alegreya Sans | Copyright 2013 The Alegreya Sans Project Authors (https://github.com/huertatipografica/Alegreya-Sans) | SIL Open Font License 1.1 |

Les dues són versions modificades (`art/lletra/entinta.py`: el contorn, repassat com amb un pinzell, i només els caràcters que calen), i per això porten un altre nom, com demana la llicència. La llicència permet l'ús comercial i la distribució dins d'una aplicació, i les versions modificades continuen amb la mateixa.
