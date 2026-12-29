#!/bin/bash
# Gera ../dobradinha.apk. Uso: ANDROID_JAR=/caminho/android.jar ./build.sh
# A chave (dobradinha.keystore) e a senha dela (senha.txt) ficam nesta pasta e NUNCA vão para o repositório.
# DEBUG=--debug-mode permite inspecionar por chrome://inspect
# Precisa de: JDK, aapt, dalvik-exchange (dx), zipalign, apksigner (apt install ...), python3 + pillow
set -e; cd "$(dirname "$0")"; export JAVA_TOOL_OPTIONS=
[ -f dobradinha.keystore ] && [ -f senha.txt ] || { echo "Faltam dobradinha.keystore e senha.txt em android/"; exit 1; }
v() { node -p "require('../versao.json').$1"; }
node ../build.js; O=$(mktemp -d); mkdir $O/{cls,assets}; cp ../index.html $O/assets/jogo.html
python3 icons.py
javac -nowarn -Xlint:-options --release 8 -classpath "$ANDROID_JAR" -d $O/cls $(find src -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=$O/classes.dex $O/cls
aapt package $DEBUG --version-code "$(v numero)" --version-name "$(v nome)" -f -M AndroidManifest.xml -S res -A $O/assets -I "$ANDROID_JAR" -F $O/a.apk
(cd $O && aapt add a.apk classes.dex >/dev/null)
zipalign -f -p 4 $O/a.apk $O/b.apk
apksigner sign --ks dobradinha.keystore --ks-pass file:senha.txt --out "${OUT:-../dobradinha.apk}" $O/b.apk
rm -rf $O ../*.idsig; ls -l "${OUT:-../dobradinha.apk}"
