#!/bin/bash
# fes.sh carpeta_de_bases — torna a fer la lletra del joc. Bases (OFL): Protest Strike i Alegreya Sans, en woff2. PY: Python amb fonttools, brotli, uharfbuzz, scipy, scikit-image i pillow.
B="$1"; cd "$(dirname "$0")"; O=../../web/assets/fonts; PY="${PY:-python3}"
T="versions=2 punta=5 ma=5 pel=3 gra=1.2 gir=0.3 salt=2 pes=1 escala=1.06 xifres=lnum asc=950 desc=270 espai=1.18"
$PY entinta.py "$B/protest-strike-latin-400-normal.woff2" $O/RebotTinta.woff2 "Rebot Tinta" escala=0.88 ma=11 pel=3.4 gra=1.6 asc=960 desc=326 punt=80 &
$PY entinta.py "$B/alegreya-sans-latin-500-normal.woff2" $O/RebotText-500.woff2 "Rebot Text" css=500 $T &
$PY entinta.py "$B/alegreya-sans-latin-700-normal.woff2" $O/RebotText-700.woff2 "Rebot Text" estil=Bold css=700 $T &
wait
