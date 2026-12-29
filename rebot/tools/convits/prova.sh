#!/usr/bin/env bash
# Prova els codis d'amic (android/play/src/…/Convits.java i android/servidor/firestore.rules) contra el simulador de Firebase, sense cap compte.
# Cal: un JDK, npm i connexió el primer cop. Ús: tools/convits/prova.sh
set -euo pipefail
cd "$(dirname "$0")"
AQUI=$PWD
T=${CONVITS_TMP:-${TMPDIR:-/tmp}/rebot-convits}
mkdir -p "$T/classes"
cp ../../android/servidor/firestore.rules "$T/"
cat > "$T/firebase.json" <<'J'
{ "firestore": { "rules": "firestore.rules" }, "emulators": { "auth": { "port": 9099 }, "firestore": { "port": 8787 }, "ui": { "enabled": false } } }
J
cd "$T"
[ -x node_modules/.bin/firebase ] || { [ -f package.json ] || npm init -y > /dev/null; npm install firebase-tools@14 > /dev/null; }
[ -f json.jar ] || curl -fsSL --retry 3 -o json.jar https://repo1.maven.org/maven2/org/json/json/20240303/json-20240303.jar
javac -nowarn -cp json.jar -d classes "$AQUI/../../android/play/src/app/rebot/joc/Convits.java" "$AQUI/Prova.java"
node_modules/.bin/firebase emulators:exec --project demo-rebot --only auth,firestore "java -Dstdout.encoding=UTF-8 -cp classes:json.jar app.rebot.joc.Prova"
