#!/usr/bin/env bash
# Construeix la versió de Google Play (compres, anuncis, rànquing i amics). La que s'instal·la a mà es fa amb android/build.sh.
# Cal un JDK 17 o posterior i connexió. Les eines d'Android les baixa eines.sh; Gradle i les biblioteques, ell mateix.
# Ús: android/play/construeix.sh   →   android/dist/rebot-<versió>-play.aab, el que es puja a la botiga
#                                      android/dist/rebot-<versió>-play.apk, el mateix per instal·lar-lo en un mòbil
# Si no hi ha signatura.properties, l'AAB surt sense signar i l'APK, amb la clau de proves. Vegeu LLEGEIX.md
set -euo pipefail
cd "$(dirname "$0")"
DIR=$(../eines.sh)
# El Gradle vol les carpetes amb els noms de l'SDK
mkdir -p "$DIR/sdk/platforms" "$DIR/sdk/build-tools"
ln -sfn "$DIR/plataforma" "$DIR/sdk/platforms/android-36"
ln -sfn "$DIR/eines" "$DIR/sdk/build-tools/36.0.0"
export ANDROID_HOME=$DIR/sdk
VERSION=$(grep -o 'versionName="[^"]*"' ../AndroidManifest.xml | cut -d'"' -f2)
WEB_VERSION=$(grep -o "VERSION = '[^']*'" ../../web/js/data.js | cut -d"'" -f2)
[ "$VERSION" = "$WEB_VERSION" ] || { echo "La versió del manifest ($VERSION) i la del joc ($WEB_VERSION) no coincideixen" >&2; exit 1; }
[ -f play.properties ] || echo "Avís: no hi ha play.properties. Es fan servir els identificadors de prova de Google: no val per publicar" >&2

${GRADLE:-./gradlew} --console=plain lintRelease bundleRelease assembleRelease
mkdir -p ../dist
cp build/outputs/bundle/release/rebot-release.aab "../dist/rebot-$VERSION-play.aab"
APK=../dist/rebot-$VERSION-play.apk
if [ -f signatura.properties ]; then
  cp build/outputs/apk/release/rebot-release.apk "$APK"
else
  [ -f ../debug.keystore ] || { echo "Falta la clau de proves: executeu abans android/build.sh" >&2; exit 1; }
  "$DIR/eines/apksigner" sign --ks ../debug.keystore --ks-pass pass:android --key-pass pass:android --out "$APK" build/outputs/apk/release/rebot-release-unsigned.apk
  rm -f "$APK.idsig"
fi
"$DIR/eines/apksigner" verify --min-sdk-version 24 "$APK"
java -jar "$DIR"/bundletool-*.jar validate --bundle="../dist/rebot-$VERSION-play.aab" > /dev/null
echo "fet: android/dist/rebot-$VERSION-play.aab ($(du -h "../dist/rebot-$VERSION-play.aab" | cut -f1)) i .apk ($(du -h "$APK" | cut -f1))"
