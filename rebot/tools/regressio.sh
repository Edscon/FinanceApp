#!/usr/bin/env bash
# Executa tots els recorreguts de navegador documentats a les capçaleres de tools/guions i al README.
# Cal el servidor local engegat (vegeu «Com provar-ho» al README).
# Les captures van a una carpeta temporal, no a seguiment/shots.
# Ús: tools/regressio.sh [carpeta de captures]
cd "$(dirname "$0")/.." || exit 1
export REBOT_OUT=${1:-$(mktemp -d)}
mkdir -p "$REBOT_OUT"
llista=$(mktemp)
grep -h "node tools/play.cjs" tools/guions/*.cjs README.md | sed "s/^.*node tools/node tools/; s/ *#.*$//" | sort -u > "$llista"
ok=0
ko=0
while IFS= read -r cmd; do
  out=$(eval "timeout 170 $cmd" 2>&1 < /dev/null)
  if [ "$(echo "$out" | tail -1)" = "ok" ]; then
    ok=$((ok + 1))
  else
    ko=$((ko + 1))
    echo "FALLA: $cmd"
    echo "$out" | grep -v "^    at " | tail -5
  fi
done < "$llista"
rm -f "$llista"
echo "recorreguts: $ok bé, $ko malament (captures a $REBOT_OUT)"
[ "$ko" -eq 0 ]
