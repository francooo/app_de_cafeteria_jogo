# 6. Mapa

## A imagem

`imagens/cenarios/mapa-porto-alegre.webp`, 2920×3440. Foi pintada sobre as ruas reais do OpenStreetMap. Casas, prédios e árvores são decoração, em posição sorteada.

| Borda | Coordenada |
|---|---|
| Oeste | -51,2470 |
| Leste | -51,1740 |
| Norte | -29,9910 |
| Sul | -30,0770 |

Um pixel vale 0,000025° nos dois eixos:

```
px = (longitude + 51.2470) / 0.000025
py = (-29.9910 - latitude) / 0.000025
```

As bordas norte, leste e sul somem em 120 pixels. A imagem cobre só o centro expandido: fora dela, o protótipo desenha o contorno da cidade (`dados/contornos.geojson`) em `terra` `#EBDBBD`, sobre a água.

**Projeção:** a imagem usa graus iguais nos dois eixos, e não Web Mercator. Em Mapbox, Google Maps ou MapLibre, sobreponha pelos quatro cantos acima. Nessa área a diferença é pequena, mas confira alguns pinos.

## O resto da cidade

No app, a cidade inteira é desenhada no mesmo traço por `scripts/mapa/`, com ruas, parques, água e bairros do OpenStreetMap, e a ilustração entra por cima no centro. O resultado são quadros em `apps/mobile/assets/mapa/`.

## Dois caminhos

1. **Imagem própria**, como no protótipo: imagem, pinos por cima, arraste e zoom. Fiel ao desenho, mas limitada ao centro e pouco nítida em zoom alto.
2. **Biblioteca de mapas** com estilo em creme, e a ilustração como camada no centro. Cobre a cidade toda e facilita o GPS, mas exige criar o estilo.

A escolha é do dono do produto (`10-pendencias.md`).

## Pinos

| Estado | Arquivo | Cor |
|---|---|---|
| Por visitar | `icones/mapa/pino-por-visitar.svg` | `#4A2413` |
| Visitado | `icones/mapa/pino-visitado.svg` | `#E0A100` |
| Selecionado | `icones/mapa/pino-selecionado.svg` | `#D9483B` |
| Fora do filtro | `icones/mapa/pino-fora-do-filtro.svg` | `#C4A98A` |

- A ponta marca a posição. O tamanho na tela quase não muda com o zoom: o raio da cabeça vai de 2,6 a 14, e o selecionado tem 21.
- **Aglomeração:** pinos que se encostariam viram pontos com 30% do raio e voltam a ser pinos ao aproximar. A prioridade é selecionado, visitado, por visitar e fora do filtro.
- **Toque:** vale o café mais próximo em até 24 pontos do dedo, inclusive os que viraram ponto.

## Bairros

- O bairro em destaque recebe preenchimento `mostarda` a 30% e contorno `#F7C51E`. Sem filtro, é o líder. Com filtro, é o escolhido.
- Sobre ele, a placa com o nome. Se for o líder, também a etiqueta "Bairro líder" e a coroa. A placa some com um café selecionado.
- Os rótulos são pílulas `creme` com texto de 13px. Os 94 bairros oficiais e o aeroporto têm contorno e nome.

## Câmera

- Abre no Bom Fim: longitude -51,2148 e latitude -30,0322, com 210 pontos de tela a cada 0,0113° de longitude.
- Selecionar um café aproxima e centraliza. O botão de mira volta à posição inicial.
- No app, com permissão, a mira pode centralizar na pessoa. O marcador "você está aqui" é um ponto `guaiba` de 24, borda `creme-claro` de 4 e halo de 72 a 30%, com tamanho fixo em qualquer zoom.
