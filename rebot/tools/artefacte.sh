#!/bin/bash
# Prepara el joc per pujar-lo com a artefacte: el mateix que hi ha a web/, però amb tot el codi en un sol fitxer.
# Un artefacte admet 512 fitxers, i amb els dibuixos i els mòduls per separat ja no hi cabien.
#   bash tools/artefacte.sh <carpeta nova>
# Fa servir esbuild: el de la variable ESBUILD o, si no, el que baixa npx.
set -e
cd "$(dirname "$0")/.."
D=${1:?falta la carpeta de sortida}
[ -e "$D" ] && { echo "$D ja existeix"; exit 1; }
mkdir -p "$D"
cp -r web/index.html web/css web/assets "$D/"
${ESBUILD:-npx --yes esbuild@0.28.2} web/js/main.js --bundle --format=esm --target=chrome80 --charset=utf8 --legal-comments=none --minify-whitespace --log-level=warning --outfile="$D/js/main.js"
# La música es fa en un altre fil, que demana el seu fitxer a part: sense, sona igual però pot fer alguna estrebada
${ESBUILD:-npx --yes esbuild@0.28.2} web/js/musica-obrer.js --bundle --format=esm --target=chrome80 --charset=utf8 --legal-comments=none --minify-whitespace --log-level=warning --outfile="$D/js/musica-obrer.js"
echo "$D · $(find "$D" -type f | wc -l) fitxers · codi: $(du -k "$D/js/main.js" | cut -f1) KB"
