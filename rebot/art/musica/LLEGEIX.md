# Opcions de música

La música del joc encara és la de `web/js/musica.js`. Aquí només hi ha la llista de les 100 pistes que es poden escoltar a la pàgina «Música de Rebot», perquè se'n triï una per a cada lloc.

`opcions.json` diu, de cada número: el lloc, el nom, d'on surt (`url`, i `dins` si és en un zip), l'autor i la llicència (`de`), el segon on comença el tros triat (`ini`) i la mida exacta de la volta en mostres de 44.100 Hz (`mostres`). Les que no tenen `url` són les d'ara.

- **CC BY i OGA-BY**: cal posar l'autor i la llicència als crèdits del joc, i dir que s'han adaptat.
- **CC0**: no cal res.

`tools/pista.py` prepara una pista: en busca un tros que es pugui repetir, el tanca sense tall, n'aprima els greus que un mòbil no pot fer sonar i l'iguala de volum amb les altres.
