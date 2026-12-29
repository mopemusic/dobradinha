#!/bin/bash
# Gera o jogo e assina a versão que os apps instalados vão buscar. Depois é só mandar para o main.
# Antes, aumente "numero" e "nome" em versao.json. "casca" é o menor APK (numero dele) que consegue abrir este jogo:
# só muda quando o jogo passa a depender de algo novo na parte Android, e aí precisa também de APK novo.
set -e -o pipefail; cd "$(dirname "$0")"; export JAVA_TOOL_OPTIONS=
v() { node -p "require('./versao.json').$1"; }
node build.js
linha="$(v numero) $(v casca) $(sha256sum index.html | cut -d' ' -f1) $(v nome)"
# A chave passa direto de um programa para o outro, sem ir para o disco.
assina=$(printf %s "$linha" | openssl dgst -sha256 -sign <(openssl pkcs12 -in android/dobradinha.keystore -passin file:android/senha.txt -nocerts -nodes 2>/dev/null) | od -An -v -tx1 | tr -d ' \n')
[ ${#assina} = 512 ] || { echo "Não assinou"; exit 1; }
printf '%s\n%s\n' "$linha" "$assina" > versao.txt
echo "Pronta: $linha"
