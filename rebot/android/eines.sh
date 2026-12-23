#!/usr/bin/env bash
# Baixa les eines oficials d'Android que fan falta per construir Rebot (plataforma 36, build-tools i bundletool) i en
# comprova la suma. Només ho fa un cop; ocupen uns 200 MB i no van al repositori.
# En baixar-les s'accepten les condicions de l'SDK d'Android: https://developer.android.com/studio/terms
# Ús: android/eines.sh   →   escriu la carpeta on són (REBOT_SDK la canvia; per defecte, ~/.cache/rebot-android)
set -euo pipefail
DIR=${REBOT_SDK:-$HOME/.cache/rebot-android}
BASE=https://dl.google.com/android/repository
mkdir -p "$DIR"
cd "$DIR"

# fitxer, suma sha1, carpeta
paquet() {
  [ -d "$3" ] && return 0
  curl -fsSL --retry 3 -o "$1" "$BASE/$1"
  echo "$2  $1" | sha1sum -c --quiet - >&2
  rm -rf "$3.tmp" && mkdir "$3.tmp"
  unzip -q "$1" -d "$3.tmp"
  # El zip porta una sola carpeta a dins
  mv "$3.tmp"/* "$3" && rmdir "$3.tmp"
  rm -f "$1"
}
paquet platform-36_r02.zip 2c1a80dd4d9f7d0e6dd336ec603d9b5c55a6f576 plataforma &
paquet build-tools_r36_linux.zip b0b6376977657e8ad9b969bacf4093601da2c6fb eines &
wait %1
wait %2

VB=1.18.3
JAR=bundletool-$VB.jar
if [ ! -f "$JAR" ]; then
  curl -fsSL --retry 3 -o "$JAR.tmp" "https://github.com/google/bundletool/releases/download/$VB/bundletool-all-$VB.jar"
  echo "a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29  $JAR.tmp" | sha256sum -c --quiet - >&2
  mv "$JAR.tmp" "$JAR"
fi
echo "$DIR"
