# DOBRADINHA: corpo do aparelho, pacote para implementação

Mockup aprovado do aparelho único do jogo, deitado. Tudo aqui foi desenhado em canvas; não há fontes nem imagens de terceiros.

- `referencia/`: como deve ficar. `dobradinha-jogo-v3.png` e `dobradinha-editor-v3.png` são o alvo. As três imagens do FISGA! mostram o mesmo corpo em outro jogo e os estados de luz do botão (`mockup-v7.jpg`, `mockup-v7-aceso.jpg`, `contato-v7-estudo.jpg`; em JPEG para o pacote ficar leve).
- `camadas/`: artes em PNG transparente, separadas do apoio preto, com posições em `camadas.json`.
- `fontes/`: os scripts que desenham tudo.

## Rodar

```
cd fontes
npm i playwright && npx playwright install chromium
node render.js                       # saida/jogo.png e saida/editor.png
node render.js jogo-fala-pulso       # um botão aceso: <jogo|editor>-<botão>-<pulso|mantido>
node confere.js                      # toques, cantos, apoios sobre peças das 12 fases
node camadas.js                      # refaz ../camadas
```

Botões: `volta`, `pausa`, `fala` no jogo; `volta`, `refaz`, `testa`, `menu` no editor. `mockup.html#jogo` também abre direto no navegador.

| Arquivo | Conteúdo |
|---|---|
| `src/aparelho.js` | metal, faixinha, rodinha, selos, parafusos, chanfro, telinha, sombras, apoios, marca, posições das artes e ordem de montagem (`monta`) |
| `src/contato.js` | botão de contato (apagado, pulso, mantido) e a luz que vaza |
| `src/botoes.js` | conversão de cor, direção da luz e tabela de peças usadas pelo botão |
| `src/teclas.js` | teclas do editor, carimbos e visor de ajustes |
| `src/dupla.js`, `src/titulo.js`, `src/brush.js` | Nori e Caju, título, motor de pincel |
| `src/pecas.js` | desenhos das peças e duas capturas do jogo, só para o mockup |

## Medidas

Em dp. O mockup é um aparelho de 780 x 360 dp a 3 px por dp (2340 x 1080 px). Origem no canto superior esquerdo.

### Telinha
- 320 x 200 pixels do jogo, a 4 px físicos por pixel: 426,67 x 266,67 dp. x 176,67 a 603,33; y 46,67 a 313,33.
- Âncora: centro do aparelho. Escala sempre inteira, sem suavizar.
- Chanfro por fora: 3 dp.

### Presos à borda do aparelho
| Peça | Posição | Tamanho | Toque |
|---|---|---|---|
| Desfazer (`volta`) | centro a 44,3 da esquerda e 51 do topo | 28 de diâmetro | 44 x 44 |
| Pausa / Testar (`testa`) | centro a 44,3 da direita e 51 do topo | 28 | 44 x 44 |
| Comunicação / Menu (`menu`) | centro a 92,3 da direita e 104 do topo | 28 | 44 x 44 |
| Refazer (`refaz`, só editor) | centro a 92,3 da esquerda e 104 do topo | 28 | 44 x 44 |
| Selo de cada botão | topo a 20,2 abaixo do centro do botão | 12 x 12 | não tem |
| Parafusos | centro a 14 das duas bordas | 8 de diâmetro | não tem |
| Marca MOPEco 1986 | direita a 30, base a 8,5 | 59,7 de largura | não tem |
| Faixinha | centro em y = 162, de ponta a ponta | 14 de altura | não tem |

Faixinha, de cima para baixo: laranja 4,3; vão 2,7; verde 2,7; vão 2,7; pêssego fechado 1,7. Passa atrás da telinha e das teclas.

Não existe botão de reiniciar no corpo: reiniciar fica no menu de pausa.

### Presos à telinha
- Rodinha de contraste: 22 x 89, borda esquerda a 36,7 da borda esquerda da telinha (x = 140), topo em y = 33. Toque de 44 x 89, centrado (x 129 a 173). O selo fica 3 abaixo.
- Mascotes, título e apoios: em `camadas/camadas.json`. As posições partem da borda de baixo da telinha: `esquerda`, `direita` ou `centro`. `x_dp_da_ancora` e `y_dp_da_ancora` são o canto superior esquerdo da imagem (y negativo = acima da borda de baixo). Arte e apoio têm de andar juntos.

| Arte | Largura x altura | Entra na telinha, com o apoio |
|---|---|---|
| Nori, jogo | 178 x 149 | 21 |
| Caju, jogo | 169 x 132 | 19 |
| Título, jogo | 226 x 46 | 11 |
| Título, editor | 190 x 39 | 11 |
| Nori, editor | 87 x 56 | 12 |
| Caju, editor | 85 x 56 | 12 |

O mascote do jogo precisa de cerca de 161 dp livres de cada lado da telinha. Com menos, reduza arte e apoio na mesma proporção, a partir da âncora.

### Editor
- Teclas: 45 x 45 (a tecla inteira é o toque). Colunas em x = 21, 70 e 119; linhas em y = 142, 190, 242 e 294.
  - Linha 1: Nori, Caju, caixa. Linha 2: parede, buraco, rio. Linha 3: botão, placa, chave. Linha 4: saída, portão, tranca.
  - Setas impressas entre as linhas 3 e 4: o de cima abre o de baixo.
- Ferramentas à direita, mesma linha 1: x = 616, 665 e 714: mover, apagar, fases.
- Visor de ajustes: x 615,7, y 195, 144 x 96 (108 x 72 pixels do jogo, 4 px cada), chanfro de 2. Seis casas de toque: colunas de 45,3, 45,3 e 53,3; linhas de 48.

As artes do editor não recebem toque.

## Cores
| Uso | Cor |
|---|---|
| Tinta escura | `#14202a` |
| Verde (Nori) | `#1f8063` |
| Laranja (Caju) | `#ea5b2c` |
| Pêssego (pele, chave, fundo das letras) | `#f8bf78` |
| Pêssego fechado (só o filete fino) | `#eaa050` |
| Branco da tinta | `#fbf7ec` |
| Azul-marinho dos selos e teclas | `#1d2f5e` |
| Telinha: luz / escuro | `#8bc8fe` / `#051b2c` |
| Metal, degradê | `#e9e7e1` `#cfcdc7` `#dddbd5` `#bebcb6` `#aaa8a3` |
| Apoio e borda | `#070b10` |

Selos e carimbos são tinta rala: opacidade média 0,76, variando de 0,5 a 0,92 com o risco do metal (`desbota`). A tinta das artes é quase opaca; o risco aparece de leve (`imprime`). Sem borda branca e sem sombra de papel.

## Botão de contato e luz

Peça: miolo torneado de 20,4 dp de diâmetro, vão médio de 0,8, aro polido até 25,5, colar isolante até 28,1. O miolo fica um fio fora do centro: o vão é mais largo no alto à esquerda. No desfazer, o isolante do vão é vermelho fechado. Nada se move nem afunda.

| Estado | Quando | Força | Alcance a partir do centro | Perto do botão | Longe |
|---|---|---|---|---|---|
| Apagado | sem toque | 0 | 0 | 0 | 0 |
| Pulso | no instante do toque | 1 | 113 dp | 0,55 | 1,55, queda de 33 dp |
| Mantido | enquanto o dedo fica | 0,55 | 80 dp | 0,30 | 0,42, queda de 22 dp |

São os valores de `NIVEL` em `contato.js`; a partir da metade do alcance a luz some aos poucos. A luz tinge o metal na direção de `#8bc8fe`, nunca soma até o branco, e cada risco mantém o contraste. Ela não entra na telinha. No desfazer aceso, um fio do vermelho continua visível.

Tecla escolhida no editor: carimbo e vão acesos, com luz de 23 dp em volta. Uma por vez.

Tempos não foram testados em movimento. Ponto de partida: pulso em cerca de 40 ms, passagem para o mantido em cerca de 250 ms, apagar em cerca de 180 ms.

## Ordem das camadas, de baixo para cima
1. Metal
2. Parafusos
3. Faixinha
4. Botões e rodinha
5. Selos
6. Editor: teclas, carimbos, visor
7. Luz da telinha no metal em volta e chanfro
8. Jogo
9. Reflexo do vidro e sombra em degradê
10. Sombra projetada: a borda e todos os apoios juntos, uma forma só, em `#020a18` a 42%, deslocada 2,3 dp para a direita e 2,7 para baixo, recortada na telinha (`projeta`)
11. Apoios
12. Artes
13. Marca
14. Luz do botão aceso, só fora da telinha

A sombra projetada não vai como imagem porque é uma forma única: desenhe os apoios e a moldura em silhueta, com o deslocamento, uma vez.

## O que pintar uma vez
- Uma vez por tamanho de tela e por tela (jogo, editor): camadas 1 a 7, mais 9 a 13. O corpo pode ser uma imagem só atrás do canvas do jogo. As camadas 9 a 13 que caem sobre a telinha formam uma imagem transparente fixa por cima dele.
- A cada quadro: só o jogo.
- Quando muda: a rodinha (posição da marca vermelha, constante `MARCA`), a tecla escolhida e o visor.
- Luz: gere no início, para cada botão, um recorte já aceso no pulso e outro no mantido, e anime só a opacidade. O cálculo é por pixel e lento para fazer durante o jogo.

O corpo inteiro leva alguns segundos para desenhar no computador; no celular, faça isso fora da partida ou leve imagens prontas. O metal, o botão e as teclas usam medidas em px fixas para 3 px por dp (`D`, `W`, `H` e números dentro das funções): mudar só `D` não basta.

As artes e apoios em `camadas/` estão a 6 px por dp. Um aparelho com 1440 px no lado menor usa cerca de 4. Os apoios foram ampliados a partir de 3 px por dp, com o contorno refeito. Os selos estão a 12 px por dp. Os carimbos têm 20 x 20 quadrados e 100 px: amplie sem suavizar.

## Exceções conhecidas
- **Ilha, no jogo:** o apoio da mão da Caju cobre cerca de 1% da casa da saída (coluna 19, linha 10), junto da moldura. As outras saídas, personagens e peças, nas posições iniciais, ficam livres.
- **Chão na coluna da ponta:** o desenho conta com parede na primeira e na última coluna, nas linhas de baixo (10 a 12). Nas 12 fases isso só falha na Fase 1 (coluna 19, linhas 10 e 11, uma sala fechada, sem acesso) e na própria saída da Ilha. Fases criadas por jogadores podem ter chão, saída ou peça em qualquer ponta: é preciso decidir se a arte some, recua ou se o editor avisa.
- **Última fileira:** a parede de baixo mostra só meia casa (8 pixels do jogo). No editor, o apoio das luvas passa 1 pixel dela.
- **Outros aparelhos:** só 2340 x 1080 a 3 px por dp foi desenhado. A escala da telinha e o tamanho das artes nos demais tamanhos, e o aparelho em pé, ainda não têm mockup.
