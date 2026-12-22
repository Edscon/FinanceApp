#!/usr/bin/env bash
# Construeix l'APK de Rebot amb les eines del sistema, sense Gradle ni Android Studio.
# Cal: aapt, apksigner, zipalign, dalvik-exchange, android-sdk-platform-23 i un JDK
#   (a Debian/Ubuntu: apt-get install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23)
# Ús: android/build.sh   →   android/dist/rebot-<versió>.apk
set -euo pipefail
cd "$(dirname "$0")"

SDK=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
OUT=build
VERSION=$(grep -o 'versionName="[^"]*"' AndroidManifest.xml | cut -d'"' -f2)
APK=dist/rebot-$VERSION.apk
WEB_VERSION=$(grep -o "VERSION = '[^']*'" ../web/js/data.js | cut -d"'" -f2)
if [ "$VERSION" != "$WEB_VERSION" ]; then
  echo "La versió del manifest ($VERSION) i la del joc ($WEB_VERSION) no coincideixen" >&2
  exit 1
fi

rm -rf "$OUT"
mkdir -p "$OUT/assets/web" "$OUT/classes" "$OUT/gen" dist

# 1. El joc, sense les pàgines de prova
cp -r ../web/index.html ../web/css ../web/js ../web/assets "$OUT/assets/web/"

# 2. Recursos → R.java
aapt package -f -m -J "$OUT/gen" -M AndroidManifest.xml -S res -I "$SDK"

# 3. Java → classes → dex
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$SDK" -d "$OUT/classes" $(find src "$OUT/gen" -name '*.java')
dalvik-exchange --dex --output="$OUT/classes.dex" "$OUT/classes"

# 4. Paquet. La taula de recursos ha d'anar sense comprimir (Android 11 i posteriors ho exigeixen)
aapt package -f -0 arsc -M AndroidManifest.xml -S res -A "$OUT/assets" -I "$SDK" -F "$OUT/rebot.zip"
(cd "$OUT" && aapt add -0 dex rebot.zip classes.dex >/dev/null)
zipalign -f -p 4 "$OUT/rebot.zip" "$OUT/rebot-alineat.zip"

# 5. Signatura. La clau és de proves: serveix per instal·lar l'APK a mà, no per publicar a la botiga
if [ ! -f debug.keystore ]; then
  keytool -genkeypair -keystore debug.keystore -storepass android -keypass android -alias rebot \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Rebot (clau de proves)" 2>/dev/null
fi
apksigner sign --ks debug.keystore --ks-pass pass:android --key-pass pass:android --out "$APK" "$OUT/rebot-alineat.zip"
rm -f "$APK.idsig"

# 6. Comprovacions
apksigner verify "$APK"
zipalign -c -p 4 "$APK"
unzip -v "$APK" resources.arsc | grep -q Stored || { echo "resources.arsc ha quedat comprimit"; exit 1; }
echo "fet: android/$APK ($(du -h "$APK" | cut -f1))"
