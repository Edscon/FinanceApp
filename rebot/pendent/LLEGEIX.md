# Fase 94 (0.095), a mig fer

El joc que hi ha a `rebot/web` és la 0.094. Aquí hi ha el que ja està fet de la 0.095, l'equilibri, a punt per continuar-lo.

- `0.095.patch`: tots els canvis sobre la 0.094. S'hi posen, des de l'arrel del repositori, amb `git apply rebot/pendent/0.095.patch`. En acabar la fase, aquesta carpeta s'esborra.
- `mostra.mjs`, `ajusta.py` i `quins.py`: les eines amb què s'han pres les mesures.

## Què hi ha fet

- `tools/economia.mjs`: juga mesos sencers i diu quant es guanya i quant es gasta de cada moneda, i fins on s'arriba.
- Preus i premis nous: millores, equip, fragments, gerres, cofres, missions, Abisme i paga de cada partida (una de guanyada al primer mapa dona uns 20 granats).
- Dificultats noves (`GRAUS` i `FONS` a `eixam-dades.js`). Poder amb què es guanya la meitat de les vegades: Normal 900, Difícil 3.200, Infern 10.500, Abisme 36.000 i Abisme 440, 100.000. Un heroi millorat del tot, amb el millor equip, en té uns 90.000.
- Amb 45 minuts al dia i sense pagar: tots els mapes a l'Abisme cap al dia 14, l'heroi al màxim al mes, les vuitanta millores entre els tres i els sis mesos, l'equip sencer a l'any i el nivell 440 entre un any i mig i dos.
- Els cinc mapes són igual de difícils: cap no s'aparta més de sis punts.
- Les 495 proves de regles passen totes. Els recorreguts al navegador encara no s'han repetit amb aquests canvis.

## Què falta

1. **Els herois.** Amb una quarantena de partides cada un, i comparat amb el que tocaria pel seu poder, els que queden més curts són el Fanaler (−21 punts), l'Ocellaire, el Cérvol i el Rei (−15), i l'Homuncle i l'Errant (−12). Els que passen més: l'Astròloga (+20), el Carter (+16) i l'Hivernera (+14). La xifra pot ballar uns vuit punts: abans de tocar-ne cap, més partides.
2. Un heroi del tot millorat, a cada nivell de l'Abisme: només n'hi ha una vintena de partides al 440 (en guanya cap a la meitat). Amb el resultat, omplir la taula del README (`@@TAULA`).
3. La masmorra dels safirs i l'Arena, amb els números nous.
4. La regressió sencera, captures, seguiment i APK.
