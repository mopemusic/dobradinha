# DOBRADINHA: corpo do aparelho, pacote 2

Substitui o primeiro pacote. O aparelho deitado, com o corpo mais escuro, para a telinha parecer acesa. Tudo foi desenhado em canvas; não há fontes nem imagens de terceiros.

## O que mudou desde o primeiro pacote
1. **Iluminação.** O metal é o mesmo alumínio, com menos luz ambiente (luminância média perto de 0,18; era 0,58). A telinha é a parte mais clara e joga luz azul no metal em volta, no chanfro, nos parafusos, botões e rodinha.
2. **Luz da telinha separada.** É uma camada própria, com opacidade variável: acompanha a rodinha de contraste.
3. **Tintas.** Ajustadas para o escuro: laranja, verde e pêssego vivos, branco em cinza-claro frio. Nada impresso é mais claro que a telinha. Selos em azul-marinho um pouco mais aberto e mais cheio.
4. **Indicador de conexão.** Peça nova no centro do topo: vidro fumê com duas luzes âmbar.
5. **Pulso novo.** Mais forte e mais largo.
6. **Camadas prontas do corpo e das luzes.** Antes só as artes iam prontas.

Desenhos, posições e áreas de toque de tudo o que já existia não mudaram.

## Pastas
- `referencia/`: `dobradinha-jogo-v6.webp` e `dobradinha-editor-v6.webp` são o alvo, sem perda. `dobradinha-jogo-v6-pulso.jpg`: comunicação no pulso. `vidro-estudo.jpg`: os três estados da conexão (ainda no metal claro antigo). `contato-estudo.jpg`: a forma do botão (também no metal antigo).
- `camadas/`: imagens prontas; posições em `camadas.json`.
- `fontes/`: scripts que desenham tudo.

## Montar com as camadas

Posições em dp, com origem no canto superior esquerdo do aparelho.

| Ordem | Camada | Como desenhar |
|---|---|---|
| 1 | Jogo, no canvas da telinha (e visor do editor) | a cada quadro, como hoje |
| 2 | `corpo/corpo-jogo.webp` ou `corpo-editor.webp` | uma vez, por cima; é transparente sobre a telinha e já traz sombra, reflexo, apoios e artes |
| 3 | `corpo/rodinha.webp` | quando o contraste muda: um dos 21 quadros |
| 4 | `luz/telinha-*.webp` | somada, com opacidade igual à claridade da telinha |
| 5 | `luz/tecla-*.webp` | somada, só a da tecla escolhida |
| 6 | `luz/conexao-*.webp` | somada, conforme a conexão |
| 7 | `luz/botao-*.webp` | somada, só durante o toque |

"Somada" é `globalCompositeOperation = 'lighter'` no canvas, ou `mix-blend-mode: plus-lighter` no CSS. As luzes têm fundo preto: preto não soma nada.

Conferido: a soma das camadas reproduz as três referências, com diferença média de cerca de 2 níveis em 255 (compressão).

### Luz da telinha e rodinha
A opacidade de `luz/telinha-*` vai de 0 (telinha apagada) a 1 (contraste do mockup) e segue a claridade real da cor clara da telinha. Se a luz ficar fixa com a telinha escura, o efeito se perde. Basta mudar a opacidade; não redesenhe.

`rodinha.webp` tem 21 quadros lado a lado, da marca mais alta à mais baixa, sem a luz da telinha. A marca anda de dente em dente, então dois quadros vizinhos podem ser iguais. Posição e tamanho de um quadro em `camadas.json`.

### Sem custo por quadro
Só o jogo é pintado a cada quadro. Corpo e luzes são pintados uma vez, por tamanho de tela, e depois só mudam de opacidade. Não calcule luz durante a partida: os scripts trabalham pixel a pixel e levam alguns segundos.

Se `mix-blend-mode` pesar sobre o canvas do jogo, pinte corpo e luzes em um canvas próprio, só fora da telinha, e refaça-o apenas quando algo mudar (toque, contraste, conexão). As luzes não entram na telinha.

## Indicador de conexão

Janela de 42 x 21 dp, no centro da largura, encostada no topo. Os 2,7 dp de cima são a dobra sobre a borda. Cantos de baixo com raio de 3,7. Luzes de cerca de 11 x 7, centros a 8,8 do meio e 11,3 do topo. Selo de ondas de rádio 12 x 12, com o topo em y = 24. Não recebe toque. Prende-se ao topo e ao centro do aparelho.

A luz da esquerda é você; a da direita, a outra pessoa.

| Estado | Esquerda (`conexao-voce`) | Direita (`conexao-outra`) |
|---|---|---|
| Apagado: jogando só, editor | 0 | 0 |
| Procurando | 1 | 0 |
| Conectados | 1 | 1 |
| Conexão falhando | 1 | pisca |

Pisca: opacidade em onda suave entre 0,15 e 1, uma volta por segundo. Acender em cerca de 200 ms e apagar em cerca de 400 ms. São sugestões, ainda não vistas em movimento. Com movimento reduzido ligado no aparelho, troque o pisca por 0,4 fixo.

> **Mudou na 1.16:** o jogo não usa mais o pulso. O botão acende direto na luz "mantido" e apaga ao soltar.

## Botão de contato

Forma igual à do primeiro pacote: miolo de 20,4 dp, vão de 0,8, aro até 25,5, colar até 28,1. Nada afunda.

| Estado | Força | Alcance | Perto | Longe |
|---|---|---|---|---|
| Apagado | 0 | 0 | 0 | 0 |
| Pulso, no instante do toque | 1 | 130 dp | 0,75 | 1,90, queda de 37 dp |
| Mantido, enquanto o dedo fica | 0,55 | 90 dp | 0,30 | 0,50, queda de 25 dp |

Valores de `NIVEL` em `contato.js`. Tempos sugeridos, também sem teste em movimento: pulso em 40 ms, passagem para o mantido em 250 ms, apagar em 180 ms.

Botões: `volta`, `pausa`, `fala` no jogo; `volta`, `refaz`, `testa`, `menu` no editor (`volta` usa o mesmo arquivo nos dois). Não existe botão de reiniciar: reiniciar fica no menu de pausa.

## Medidas

O mockup é um aparelho de 780 x 360 dp a 3 px por dp (2340 x 1080 px).

**Telinha:** 320 x 200 pixels do jogo a 4 px físicos: 426,67 x 266,67 dp, centrada (x 176,67; y 46,67). Escala sempre inteira, sem suavizar. Chanfro de 3 por fora.

**Presos à borda do aparelho**

| Peça | Posição | Tamanho | Toque |
|---|---|---|---|
| Desfazer (`volta`) | centro a 44,3 da esquerda e 51 do topo | 28 | 44 x 44 |
| Pausa / Testar | centro a 44,3 da direita e 51 do topo | 28 | 44 x 44 |
| Comunicação / Menu | centro a 92,3 da direita e 104 do topo | 28 | 44 x 44 |
| Refazer (editor) | centro a 92,3 da esquerda e 104 do topo | 28 | 44 x 44 |
| Selo de cada botão | topo a 20,2 abaixo do centro do botão | 12 x 12 | não tem |
| Parafusos | centro a 14 das duas bordas | 8 | não tem |
| Marca MOPEco 1986 | direita a 30, base a 8,5 | 59,7 de largura | não tem |
| Faixinha | centro em y = 162, de ponta a ponta | 14 de altura | não tem |

Faixinha, de cima para baixo: laranja 4,3; vão 2,7; verde 2,7; vão 2,7; pêssego fechado 1,7.

**Presos à telinha**
- Rodinha: 22 x 89, a 36,7 da borda esquerda da telinha, topo em y = 33. Toque de 44 x 89, centrado.
- Mascotes, título e apoios: em `camadas.json`, a partir da borda de baixo da telinha. Arte e apoio andam juntos.

| Arte | Largura x altura | Entra na telinha, com o apoio |
|---|---|---|
| Nori, jogo | 178 x 149 | 21 |
| Caju, jogo | 169 x 132 | 19 |
| Título, jogo | 226 x 46 | 11 |
| Título, editor | 190 x 39 | 11 |
| Nori, editor | 87 x 56 | 12 |
| Caju, editor | 85 x 56 | 12 |

**Editor**
- Teclas de 45 x 45, inteiras como toque. Colunas em x = 21, 70 e 119; linhas em y = 142, 190, 242 e 294.
  - Linha 1: Nori, Caju, caixa. Linha 2: parede, buraco, rio. Linha 3: botão, placa, chave. Linha 4: saída, portão, tranca.
- À direita, na linha 1, x = 616, 665 e 714: mover, apagar, fases.
- Visor de ajustes: x 615,7; y 195; 144 x 96 (108 x 72 pixels do jogo). Seis casas de toque: colunas de 45,3, 45,3 e 53,3; linhas de 48. É uma segunda telinha acesa: a luz dele já está em `luz/telinha-editor.webp`.

## Cores
As tintas nos scripts são a cor do material; a da tela é o resultado depois da luz.

| Uso | Material | Na tela, aproximado |
|---|---|---|
| Laranja | `#ea5b2c` | `#c54b19` |
| Verde | `#1f8063` | `#066c53` |
| Pêssego | `#f8bf78` | `#ca9b5d` |
| Branco | `#fbf7ec` | `#9ea1a4` |
| Tinta escura | `#14202a` | quase preto |
| Selos | `#1c357c` | varia com o metal |
| Telinha: luz / escuro | `#8bc8fe` / `#051b2c` | sem mudança |

Use as artes prontas em `camadas/artes`: já estão com a cor final.

## Outros tamanhos de tela
Só 2340 x 1080 a 3 px por dp foi desenhado. As camadas de corpo e luz servem para essa proporção; esticar deforma botões e riscos. Para outra proporção, use as peças separadas (artes a 6 px por dp, selos a 12) e refaça metal e luz com as funções de `luz.js`, uma vez, fora da partida. Os scripts têm medidas fixas em px: mudar só `D` não basta. O aparelho em pé ainda não tem mockup.

As artes separadas trazem só a luz ambiente; no corpo pronto, a luz da telinha sobre elas vem de `luz/telinha-*`.

## Rodar os scripts
```
cd fontes
npm i playwright && npx playwright install chromium
node render.js        # as três imagens, em saida/
node confere.js       # toques, cantos e apoios nas 12 fases
node camadas.js       # refaz ../camadas (alguns minutos)
```
`mockup.html` aceita, antes do `#`: `?sinal=apagado|procurando|conectados`, `?luz=0` a `1`, `?tecla=nome`, `?marca=0.06` a `0.94`.

| Arquivo | Conteúdo |
|---|---|
| `src/luz.js` | iluminação do corpo, tintas, luz emitida |
| `src/vidro.js` | indicador de conexão |
| `src/contato.js`, `src/botoes.js` | botão de contato e luz que vaza |
| `src/teclas.js` | teclas e visor do editor |
| `src/aparelho.js` | metal, faixinha, rodinha, selos, chanfro, telinha, apoios e ordem de montagem |
| `src/dupla.js`, `src/titulo.js`, `src/brush.js` | artes e pincel |
| `src/pecas.js` | peças do jogo e duas capturas, só para o mockup |

## Exceções conhecidas
- **Ilha:** o apoio da mão da Caju cobre cerca de 1% da casa da saída (coluna 19, linha 10).
- **Chão na coluna da ponta:** o desenho conta com parede na primeira e na última coluna, nas linhas 10 a 12. Nas 12 fases isso só falha na Fase 1 (coluna 19, linhas 10 e 11, sala fechada) e na saída da Ilha. Fases de jogadores podem ter chão, saída ou peça ali: falta decidir se a arte some, recua ou se o editor avisa.
- **Última fileira:** no editor, o apoio das luvas passa 1 pixel do jogo da parede de baixo.
