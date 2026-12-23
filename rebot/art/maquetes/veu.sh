#!/bin/bash
# veu.sh full.png columnes k nom nom… — construeix, passa a tinta i munta un full per mirar-s'ho tot junt (EXP: carpeta d'imatges)
A="$(cd "$(dirname "$0")" && pwd)"; E="${EXP:-$A/../sortida/fin}"; mkdir -p "$E"
[ -z "$NOFES" ] && "$A/fes.sh" "${@:4}"
node "$A/../tinta/exporta.cjs" "$E" 14 "${GRUIX:-0.8}" "${@:4}"
IFS=,; python3 -I "$A/../tinta/full.py" "$1" "$E" "$2" "$3" "${FONS:-#8b857d}" "${*:4}"
