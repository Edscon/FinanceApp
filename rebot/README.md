# Rebot

Roguelike de fona i rebots per a Android. Llances l'heroi arrossegant el dit, rebota per la sala i colpeja els enemics. El combat és per torns: després del teu llançament, els enemics fan el que han anunciat.

## Estil visual

Dibuix a tinta fet a mà: traç negre irregular, grisos apagats i un sol color que brilla (blau per a l'heroi, brasa per als enemics). No és pixel art. Tots els personatges i objectes es dibuixen per codi amb les primitives de `web/js/ink.js`, de manera que no depenen de cap pack d'imatges.

## Estructura

| Carpeta | Què hi ha |
|---|---|
| `web/` | El joc: HTML, CSS i mòduls JavaScript sense empaquetar |
| `web/js/ink.js` | Primitives de dibuix: traç de tinta, farcit pintat, brillantors |
| `web/js/art.js` | Personatges i objectes |
| `web/js/scene.js` | Terra i parets de les sales, temes de cada zona |
| `web/js/sim.js` | Simulació del combat: físiques, torns i mal. Sense DOM, es pot executar amb Node |
| `web/js/ai.js`, `data.js`, `rooms.js` | Comportament dels enemics i caps finals, fitxes (enemics, objectes, perills) i generació de sales |
| `web/js/run.js`, `relics.js` | Estructura de la partida (zones, portes, recompenses) i relíquies. També sense DOM |
| `web/js/render.js`, `fx.js`, `icons.js` | Pintat de la sala, efectes i icones |
| `web/js/ui.js` | Panells per sobre del joc (tria de relíquia, botiga, resum) amb marcs dibuixats a tinta |
| `web/js/main.js` | Bucle principal, tacte i connexió entre totes les peces |
| `tools/` | Eines: bots de prova, captures de pantalla i generador de la web de seguiment |
| `seguiment/` | Web de seguiment de les fases (`fases.json` és la font) |

## Com provar-ho

```bash
cd web && python3 -m http.server 8765 --bind 127.0.0.1   # i obre http://127.0.0.1:8765/
node tools/bot.mjs 30 4                                   # 30 sales jugades pel bot, sense pantalla
node tools/proves.mjs                                     # proves de les regles del combat
node tools/partida.mjs 30 0.5                             # 30 partides senceres amb un bot d'habilitat mitjana
node tools/play.cjs tools/guions/fase1.cjs "seed=21"      # guió de prova al navegador, amb captures
```

Per provar una sala concreta, la primera partida accepta paràmetres a l'adreça:
`?sala=botiga&zona=2&pas=3&or=80&hp=3&reliquies=pedra,molla` (tipus de sala, zona, posició, or, mig cors i relíquies inicials).
`web/icontest.html` ensenya totes les icones i `web/spritetest.html` tots els personatges i objectes.

## Web de seguiment

1. Edita `seguiment/fases.json` (estat, què s'ha fet, captures a `seguiment/shots/`).
2. `node tools/seguiment.cjs` regenera `seguiment/index.html`.

## Crèdits

Vegeu `CREDITS.md`.
