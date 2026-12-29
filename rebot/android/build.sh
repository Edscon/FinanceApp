#!/usr/bin/env bash
# Construeix Rebot per a Android amb les eines oficials, sense Gradle ni Android Studio: la versió per instal·lar a mà, sense connexió.
# La que va a Google Play, amb compres, anuncis i rànquing, és a play/ (vegeu play/LLEGEIX.md).
# Cal un JDK (17 o posterior), curl i unzip. La resta ho baixa eines.sh el primer cop.
# Ús: android/build.sh   →   android/dist/rebot-<versió>.apk (clau de proves)
set -euo pipefail
cd "$(dirname "$0")"

DIR=$(./eines.sh)
SDK=$DIR/plataforma/android.jar
T=$DIR/eines
OUT=build
MIN=24
VERSION=$(grep -o 'versionName="[^"]*"' AndroidManifest.xml | cut -d'"' -f2)
APK=dist/rebot-$VERSION.apk
WEB_VERSION=$(grep -o "VERSION = '[^']*'" ../web/js/data.js | cut -d"'" -f2)
if [ "$VERSION" != "$WEB_VERSION" ]; then
  echo "La versió del manifest ($VERSION) i la del joc ($WEB_VERSION) no coincideixen" >&2
  exit 1
fi

rm -rf "$OUT"
mkdir -p "$OUT/assets/web" "$OUT/classes" "$OUT/gen" "$OUT/dex" dist

# 1. El joc, sense les pàgines de prova
cp -r ../web/index.html ../web/css ../web/js ../web/assets "$OUT/assets/web/"

# 2. Recursos → paquet base i R.java
"$T/aapt2" compile --dir res -o "$OUT/res.zip"
"$T/aapt2" link -o "$OUT/rebot.zip" -I "$SDK" --manifest AndroidManifest.xml --java "$OUT/gen" -A "$OUT/assets" --auto-add-overlay "$OUT/res.zip"

# 3. Java → classes → dex. prova/ és Serveis sense res: aquesta versió no té ni compres, ni anuncis, ni connexió
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$SDK:$T/core-lambda-stubs.jar" -d "$OUT/classes" $(find src prova "$OUT/gen" -name '*.java')
"$T/d8" --release --min-api $MIN --lib "$SDK" --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')

# 4. Paquet alineat
(cd "$OUT/dex" && zip -q -X ../rebot.zip classes.dex)
"$T/zipalign" -f -p 4 "$OUT/rebot.zip" "$OUT/rebot-alineat.zip"

# 5. Signatura. La clau és de proves: serveix per instal·lar l'APK a mà, no per publicar a la botiga
if [ ! -f debug.keystore ]; then
  keytool -genkeypair -keystore debug.keystore -storepass android -keypass android -alias rebot \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Rebot (clau de proves)" 2>/dev/null
fi
"$T/apksigner" sign --ks debug.keystore --ks-pass pass:android --key-pass pass:android --out "$APK" "$OUT/rebot-alineat.zip"
rm -f "$APK.idsig"

# 6. Comprovacions
"$T/apksigner" verify --min-sdk-version $MIN "$APK"
"$T/zipalign" -c -p 4 "$APK"
[[ $(unzip -v "$APK" resources.arsc) == *Stored* ]] || { echo "resources.arsc ha quedat comprimit"; exit 1; }
echo "fet: android/$APK ($(du -h "$APK" | cut -f1))"
