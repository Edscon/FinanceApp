# Tria de la música

`opcions.json` és la llista de les 100 pistes de la pàgina «Música de Rebot», on es va triar la de cada lloc. Diu, de cada número: el lloc, el nom, d'on surt (`url`, i `dins` si és en un zip), l'autor i la llicència (`de`), el segon on comença el tros triat (`ini`) i la mida exacta de la volta en mostres de 44.100 Hz (`mostres`). Les que no tenen `url` són les que fa el joc mateix (`web/js/musica.js`).

Les triades:

| Lloc | Número | Fitxer |
|---|---|---|
| Pàgina principal | 3, Poble maleït | `web/assets/so/poble-maleit.mp3` |
| Pantà | 26, Xaman | `web/assets/so/xaman.mp3` |
| Combat final | 90, El compte final | `web/assets/so/compte-final.mp3` |
| Cementiri, Farga, Vila Buida, Geoda i caps finals | 13, 37, 49, 62 i 74 | les fa el joc |

Per posar-ne una altra:

1. Prepara-la amb `tools/pista.py`: en busca un tros que es pugui repetir, el tanca sense tall, n'aprima els greus que un mòbil no pot fer sonar i l'iguala de volum.
2. Desa-la a `web/assets/so/` i posa-la a `GRAVADES`, a `web/js/musica.js`.
3. Si és CC BY o OGA-BY, posa'n el títol, l'autor i la llicència a `CREDITS.md` i a `web/js/credits-panell.js`. Si és CC0, no cal.
