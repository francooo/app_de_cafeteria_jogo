# 2. Fundamentos

Valores em `tokens/`: `tokens.json` (completo), `tokens.css` (web) e `tokens.ts` (React Native ou TypeScript).

## A ideia

Um passaporte ilustrado de Porto Alegre: papel creme, letreiro gordo, gravuras da orla e medalhas esmaltadas. Uma tela só de texto e caixas está incompleta: falta ilustração.

## Cores

| Token | Valor | Uso |
|---|---|---|
| `espresso` | `#3B2416` | Café Espresso. Texto e traço dos ícones em latte, creme, bege, mostarda e manteiga. Fundo dos avisos, com texto creme. |
| `latte` | `#FAEBDC` | Creme Latte. Fundo de todas as telas e folhas. É o tom medido nas ilustrações, para os recortes se fundirem. |
| `creme` | `#FDF3E8` | Cartões, barra de navegação, campos e botões flutuantes. |
| `bege` | `#F5DFC6` | Etiquetas, linhas de apoio e ações discretas. Texto em espresso. |
| `bege-forte` | `#F1D9B8` | Trilho do seletor e etiquetas de estado. Texto em espresso. |
| `trilho` | `#E3CDB2` | Parte vazia da barra de progresso. Decorativo: o número ao lado diz o valor. |
| `contorno` | `#A98058` | Borda de campo de texto (3:1 sobre creme). |
| `mostarda` | `#F2B705` | Mostarda Check-in. Botão principal, aba ativa, progresso, café visitado. Texto sempre em espresso. |
| `mostarda-funda` | `#D99A00` | Aresta de baixo do botão mostarda. Nunca como texto. |
| `manteiga` | `#FBE3A6` | Destaque suave: total de XP, filtro escolhido. Texto em espresso. |
| `guaiba` | `#2E6F95` | Guaíba Azul. Selo de XP, barra de nível, cartão patrocinado, botão secundário cheio. Texto creme. |
| `guaiba-fundo` | `#235673` | Links em latte e creme, e aresta do botão guaíba. |
| `chimarrao` | `#4F7A3A` | Chimarrão Verde. Concluído e conquistado, sempre com o certo. Texto creme. |
| `coral` | `#D9483B` | Coral Seleção. Pino selecionado, contorno do time escolhido, barra do time. Não use com texto pequeno. |
| `coral-botao` | `#CC4034` | Botão Fazer check-in, com texto creme grande. |
| `coral-fundo` | `#A32E23` | Aresta do botão coral e texto de ação destrutiva em creme. |
| `coral-claro` | `#F9D6C9` | Fundo do time da pessoa na batalha. Texto em espresso. |
| `fora-filtro` | `#C4A98A` | Pino de café fora do bairro filtrado. |
| `creme-claro` | `#FFF8EC` | Texto e ícone sobre guaiba, chimarrao, coral-botao e espresso. |
| `madeira` | `#7A4A2B` | Pino cheio de endereço e borda do botão contornado. |
| `divisoria` | `#E3C7A3` | Risco vertical entre ilustração e texto. |
| `pino-visitar` | `#4A2413` | Pino de café por visitar. |
| `pino-visitado` | `#E0A100` | Pino de café visitado. Mais escuro que mostarda para aparecer no mapa. |
| `agua` | `#3A83A8` | Água do mapa. |
| `texto-dica` | `#7A5C46` | Texto de exemplo dentro de campo. |

Os botões mostarda usam um degradê vertical curto, de `#F9C024` a `#F2B005`. A aba ativa vai de `#F9C63A` a `#F2B705`.

**Regras de cor**

- Texto sobre mostarda é sempre `espresso`. Nunca branco.
- `coral-botao` é exclusivo do check-in. `coral` marca seleção.
- `guaiba` é a cor do XP. `chimarrao` é a cor do concluído e vem com o certo ou a palavra.
- Não use cinza em texto. Para diminuir a importância, reduza o tamanho.

**Contraste medido**

| Par | Razão |
|---|---|
| espresso sobre mostarda | 7,97 |
| guaiba-fundo sobre latte | 6,79 |
| coral-fundo sobre creme | 6,45 |
| texto-dica sobre creme | 5,56 |
| creme-claro sobre guaiba | 5,20 |
| creme-claro sobre chimarrao | 4,76 |
| creme-claro sobre coral-botao | 4,57 |
| contorno sobre creme (borda) | 3,24 |

## Letras

| Família | Peso | Papel |
|---|---|---|
| DynaPuff | 700 | Letreiro: títulos, nome de missão, botão principal |
| Bricolage Grotesque | 800 (700 nos rótulos do mapa) | Nomes em lista, números, selos |
| Nunito | 600, 700 e 800 | Todo o resto |

As três são do Google Fonts, com licença aberta (textos em `fontes/`). Os arquivos incluídos cobrem o português.

| Estilo | Tamanho / linha | Peso | Uso |
|---|---|---|---|
| `tela` | 44px / 46px | 700 | Título de aba, com os raios ao lado. |
| `cafe` | 33px / 36px | 700 | Nome do café na ficha, com o risco embaixo. |
| `botao` | 22px / 28px | 700 | Botão principal e check-in. |
| `cartao` | 18px / 23px | 700 | Nome de missão. |
| `nome` | 17px / 21px | 800 | Nome em lista, flâmula e emblema. |
| `xp` | 14px / 19px | 800 | Selo de XP. |
| `corpo` | 16px / 23px | 600 | Texto corrido. |
| `apoio` | 14px / 19px | 600 | Endereço e descrição. |
| `aba` | 12.5px / 16px | 700 | Barra de navegação. É o menor tamanho permitido, com o crédito do mapa em 12px. |

Os títulos variam para caber em uma linha: Missões 46px, Emblemas 44px, Cafés 42px, Check-in 38px, Batalha da semana 34px, Recompensas e Escolha o seu bairro 31px, Comunidade e Perfil 26px. O menor texto é 12px, nos créditos do mapa.

## Espaços

| Token | Valor | Uso |
|---|---|---|
| `esp-1` | 4px | Entre nome e endereço. |
| `esp-2` | 8px | Entre etiquetas e entre flâmulas. |
| `esp-3` | 10px | Entre cartões. |
| `esp-4` | 14px | Margem lateral das telas e respiro interno. |
| `topo-seguro` | 44px | Faixa livre para a barra do sistema. |
| `alvo` | 48px | Botão redondo. Nenhum alvo tem menos de 44px. |
| `barra-nav` | 96px | Altura da navegação, com 21px livres embaixo. |

## Cantos

| Token | Valor | Uso |
|---|---|---|
| `raio-foto` | 16px | Miniatura de café. |
| `raio-missao` | 20px | Ilustração de missão. |
| `raio-cartao` | 22px | Cartões. |
| `raio-folha` | 30px | Cantos de cima das folhas e botão principal. |

Etiquetas, selos e barras são pílulas, com canto de metade da altura.

## Sombras

| Token | Valor | Uso |
|---|---|---|
| `sombra-cartao` | `0 2px 9px rgba(120,72,30,0.14), inset 0 0 0 1.5px rgba(255,255,255,0.7)` | Cartão de papel sobre latte. |
| `sombra-flutua` | `0 4px 12px rgba(59,36,22,0.3)` | Botões e pílulas sobre o mapa. |
| `aresta-mostarda` | `inset 0 -5px 0 #d99a00, 0 4px 10px rgba(120,72,30,0.22)` | Botão principal. |

No React Native, a aresta de baixo dos botões (`inset 0 -5px 0`) pode ser feita com uma faixa de 5px na cor funda, atrás do botão.

## Traços da marca

- **Raios** (`icones/marca/raios.svg`): três riscos ao lado do título principal ou no canto do botão. No título, 34px, em `#F2A900`. No botão, 26px, em `creme-claro`.
- **Risco** (`icones/marca/risco.svg`): pincelada embaixo de um nome próprio, com cerca de um terço da largura do texto.
- **Panorama da orla** no topo das abas. O logo já está dentro da imagem: não coloque outro por cima.

## Movimento

| Ação | Duração | Como |
|---|---|---|
| Toque | 120 ms | Encolhe para 96,5% |
| Folha subindo | 280 ms | Sobe 70px, curva `cubic-bezier(.2,.8,.3,1)` |
| Medalha e certo | 420 ms | Carimbo: de 160% e -20° ao lugar, curva `cubic-bezier(.34,1.4,.64,1)` |
| Câmera do mapa | 320 ms | Desacelera no fim |
| Aviso | 2,4 s na tela | Some sozinho |

Com redução de movimento ligada no aparelho, tudo aparece já no lugar.

## Voz

- Trate a pessoa por "você". Frases curtas.
- O sotaque entra em momentos de surpresa: "Bah, esse a gente não achou".
- O botão diz o que acontece: "Fazer check-in · +15 XP".
- Milhar com ponto e unidade junto: "12.480 pts".
- Sem emoji.
