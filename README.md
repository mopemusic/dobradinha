# DOBRADINHA

Jogo de quebra-cabeça em 1 bit para dois personagens, Nori e Caju. Sozinho, a dois no mesmo aparelho ou online.

- **Jogar no navegador:** https://mopemusic.github.io/dobradinha/
- **Android 7 ou mais novo:** [dobradinha.apk](https://github.com/mopemusic/dobradinha/raw/main/dobradinha.apk). Instala uma vez; depois o app se atualiza sozinho.

## Controles
| | Nori (menino) | Caju (menina) |
|---|---|---|
| Single player | setas ou WASD movem quem está com a seta; espaço, Tab ou toque troca (veja "Sozinho") | |
| Local | WASD / metade esquerda da tela | setas / metade direita |
| Online | setas, WASD ou a tela toda movem o seu personagem | |

Z desfaz, R reinicia, Esc pausa, `-` e `=` mudam o contraste.

**Tela**: o jogo é sempre deitado. Com o celular em pé, o próprio jogo gira o desenho.
Vale para tudo. No navegador do computador, o editor continua seguindo a janela.

**Emotes:** deixe um dedo na tela (parado ou andando) e toque com outro 1, 2, 3 ou 4 vezes para soltar o 1º, 2º, 3º ou 4º emote. Fala o personagem do dedo que ficou; no modo local, os dois dedos precisam estar na mesma metade.
O botão do balão abre a bandeja: toque solta o emote, arrastar muda a ordem. Os pontinhos mostram quantos toques.
No teclado: 1 a 8 (de cima ou do teclado numérico) seguem a ordem da bandeja, E solta o primeiro. No modo local, E é do Nori e Enter é da Caju.

## Peças
| Peça | O que faz |
|---|---|
| Botão + Porta de saída | caixas nos botões abrem a porta de vez; quem entra na porta aberta sai da fase. Ela pode ficar em qualquer lugar, e sem botões já começa aberta |
| Botão de portão + Portão | aperta com caixa ou personagem; abre os portões ligados a ele (a ligação é um símbolo que só aparece no editor). Fecha ao soltar, ou fica aberto, conforme o ajuste do portão. Em cima do rio vira comporta: fechada, segura a caixa que a água traz |
| Chave + Porta com chave | quem pega carrega; qualquer chave abre qualquer porta com chave, uma chave por porta |
| Buraco | ninguém passa; uma caixa empurrada tapa e vira ponte |
| Rio | ninguém entra a pé; a caixa boia, é levada pela correnteza e carrega quem estiver em cima. Parada, serve de ponte. Se a água der num buraco, a caixa cai nele e tapa |

## Criar no celular
O editor roda na telinha do aparelho, no mesmo tamanho do jogo. Em volta ficam os controles:
- Botões redondos: **VOLTA** (desfaz), **REFAZ**, **MENU** e **TESTA**.
- Doze teclas de peças à esquerda; a escolhida fica acesa. Parede, rio, buraco e APAGA pintam enquanto o dedo corre; as outras seguem o dedo e ficam onde ele soltar.
- **MOVE** arrasta uma peça que já está na fase. Um toque num portão ou numa saída mostra os ajustes dele.
- À direita, MOVE, APAGA e FASES, e a telinha pequena com os ajustes da peça escolhida (no mapa, as ações da fase).
- **FASES** abre o mapa. Salvar, abrir e exportar ficam em MENU > PROJETO.

No computador o editor é a página completa, e só nela dá para mexer nas telas de Início, Pausa e Final.

## Mapa de fases (editor no computador)
Em **Mapas**, toque num lugar vazio e em "Criar fase aqui". Arraste para mudar de lugar; toque de novo na fase escolhida para editar.
Cada porta de saída tem um número de 1 a 4, e cada número pode levar a uma fase diferente. Com a ferramenta Porta de saída, "Escolher no mapa a próxima fase" liga as duas.
Se Caju e Nori saírem por saídas diferentes, os dois caminhos abrem e o mapa vai para o de quem saiu por último.
Na História, vencer uma fase que não leva a nenhuma outra mostra a tela final.

## Sozinho
Um toque troca de personagem na hora em que o dedo solta.
No single não há troca pelo toque: a metade esquerda da tela comanda Nori e a direita Caju, ao mesmo tempo.
No teclado, Espaço ou Tab trocam.

## Aparelho
Um só, no jogo e no editor: alumínio escovado no escuro, com Nori e Caju. A telinha é a parte mais clara e ilumina o metal em volta; a rodinha de contraste baixa as duas coisas juntas. No corpo ficam desfazer, pausa, comunicação e a rodinha; reiniciar está no menu de pausa. Os botões acendem na hora do toque.

No alto, duas luzes mostram a conexão: a da esquerda é você (acende quando o jogo está conectado) e a da direita é a outra pessoa (acende quando a dupla se forma e pisca enquanto a partida espera por ela).

A tela usa sempre um número inteiro de pixels, o maior que deixa a moldura aparecer em volta (4x em 2340×1080). Se a fase tem passagem, peça ou saída onde uma arte encosta na tela, a arte recua.

Os desenhos e as medidas estão em `arte/aparelho` (veja o LEIA.md). `node arte/aparelho/assa.js` transforma tudo em `src/aparelho.json`; `src/aparelho.js` monta o corpo no tamanho exato da tela, uma vez.

## Compartilhar
No mapa, o botão da direita compartilha a fase escolhida e o da esquerda lê uma fase (teclas C e L). No editor: "Compartilhar" e "Ler QR".
O QR traz a fase inteira em um código `DOBRA1.…`. Outro leitor só mostra esse código; quem abre a fase é o jogo.
O leitor aceita câmera, imagem ou código colado. No HTML aberto como arquivo, alguns celulares não liberam a câmera; imagem e código funcionam.

**Coleção:** a terceira aba do mapa. Guarda as fases de amigos que você jogar online ou ler, sem repetir. No editor, "→ Minhas" leva a fase para as suas.

## Online
Os dois aparelhos se encontram por brokers MQTT públicos (lista `BROKERS` em `src/net.js`; basta um funcionar).
Depois o jogo tenta conexão direta WebRTC e, se a rede não deixar, continua pelo próprio broker.
As 5 portas são as mesmas para todo mundo que tem o jogo. Os dois precisam estar na mesma versão do jogo.
- **Sala:** quem entra numa porta vê quem está lá. Toque num nome para chamar; a pessoa aceita ou não. Se os dois forem o mesmo personagem, quem chamou troca.
- **Amigos:** no fim da partida dá para dar um coração. A amizade só nasce quando os dois dão; se só um der, o outro não fica sabendo. Um coração ao lado da porta mostra onde está um amigo (só o contorno: ele está jogando).
- As amizades ficam guardadas só no aparelho e somem se o jogo for apagado. Cada uma usa um canal com nome secreto, combinado entre os dois jogos.
- **Sair do app no meio:** o boneco dorme (zzz) e a partida espera até 5 minutos. Se ela acabar nesse tempo, quem volta vai direto para a tela de fim.
- Os brokers são públicos: apelido e porta passam por eles sem criptografia.

## Arquivos
- `index.html`: jogo + editor em um arquivo só, gerado por `node build.js`. Também abre direto do disco.
- `src/`: código separado.
  `net.js` rede · `art.js` sprites novos · `world.js` mapa de fases · `game.js` jogo · `aparelho.js` corpo do console · `letras.js` letras pequenas · `sound.js` sons · `sala.js` sala, convite e amigos · `share.js` compartilhar, QR e coleção · `jsqr.min.js` leitor de QR (jsQR, Apache 2.0) · `editor.js` regras do editor e página do computador · `editor-tela.js` editor na telinha (toque)
- `android/`: projeto do APK. `ANDROID_JAR=... android/build.sh` gera o APK assinado.
- `versao.json`: número e nome da versão. `versao.txt`: a versão publicada, com a assinatura.

## Publicar uma versão
1. Aumente `numero` e `nome` em `versao.json`.
2. Rode `./publica.sh` e mande `index.html` e `versao.txt` juntos para o `main`.

O app procura versão nova ao abrir ou ao voltar para ele (no máximo a cada 15 minutos), baixa em segundo plano e usa na próxima abertura.
Só aceita versão mais nova que a dele e assinada com a chave do APK. Se ela não ligar em duas tentativas, volta para a que veio no APK e espera a seguinte.
APK novo só quando muda a parte Android: aí `casca` em `versao.json` recebe o `numero` novo, e os apps antigos ignoram essa versão até instalar o APK.

A chave (`android/dobradinha.keystore`) e a senha (`android/senha.txt`) **não ficam no repositório**. Sem elas não dá para publicar atualização.
