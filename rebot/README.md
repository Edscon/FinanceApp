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
| `tools/` | Eines: captures de pantalla i generador de la web de seguiment |
| `seguiment/` | Web de seguiment de les fases (`fases.json` és la font) |

## Com provar-ho

```bash
cd web && python3 -m http.server 8765 --bind 127.0.0.1
node tools/shot.cjs arttest.html captura.png 360 720 800 2
```

## Web de seguiment

1. Edita `seguiment/fases.json` (estat, què s'ha fet, captures a `seguiment/shots/`).
2. `node tools/seguiment.cjs` regenera `seguiment/index.html`.

## Crèdits

Vegeu `CREDITS.md`.
