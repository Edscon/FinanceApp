#!/usr/bin/env bash
# Executa tots els recorreguts de navegador documentats a les capçaleres de tools/guions i al README.
# Cal el servidor local engegat (vegeu «Com provar-ho» al README).
# En van uns quants alhora (FILS, 3 per defecte). Els que fallen es repeteixen sols, sense res més al costat:
# només compta com a fallada el que falla també així.
# Les captures van a una carpeta temporal, no a seguiment/shots.
# Ús: [FILS=3] [FILTRE=text] [TEMPS=fitxer] tools/regressio.sh [carpeta de captures]     (FILTRE: només els que el porten, com ara mode=eixam; TEMPS: hi desa quant ha trigat cadascun)
cd "$(dirname "$0")/.." || exit 1
export REBOT_OUT=${1:-$(mktemp -d)}
mkdir -p "$REBOT_OUT"
feina=$(mktemp -d)
export feina
grep -h "node tools/play.cjs" tools/guions/*.cjs README.md | sed "s/^.*node tools/node tools/; s/ *#.*$//" | sort -u | grep -e "${FILTRE:-.}" > "$feina/llista"
prova() {
  out=$(eval "timeout 170 $1" 2>&1 < /dev/null)
  [ "$(echo "$out" | tail -1)" = "ok" ] && return 0
  echo "$out" | grep -v "^    at " | tail -5
  return 1
}
primera() {
  local t0=$SECONDS
  prova "$1" > /dev/null || echo "$1" >> "$feina/repetir"
  echo "$((SECONDS - t0)) $1" >> "$feina/temps"
}
export -f prova primera
tr '\n' '\0' < "$feina/llista" | xargs -0 -P "${FILS:-3}" -I{} bash -c 'primera "$1"' _ {}
total=$(grep -c . "$feina/llista")
ko=0
repetits=0
if [ -f "$feina/repetir" ]; then
  while IFS= read -r cmd; do
    repetits=$((repetits + 1))
    if ! motiu=$(prova "$cmd"); then
      ko=$((ko + 1))
      echo "FALLA: $cmd"
      echo "$motiu"
    fi
  done < "$feina/repetir"
fi
echo "els més llargs, en segons:"
sort -rn "$feina/temps" | head -5
[ -n "$TEMPS" ] && cp "$feina/temps" "$TEMPS"
rm -f "$feina/llista" "$feina/repetir" "$feina/temps"
rmdir "$feina"
echo "recorreguts: $((total - ko)) bé, $ko malament ($repetits repetits sols; captures a $REBOT_OUT)"
[ "$ko" -eq 0 ]
