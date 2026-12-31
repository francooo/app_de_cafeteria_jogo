# Bah, Café! Pacote para desenvolvimento

App mobile em formato de jogo para explorar as cafeterias de Porto Alegre. A pessoa encontra cafés no mapa, registra visitas, ganha XP, cumpre missões, coleciona emblemas e pontua para um bairro.

Este pacote traz o design pronto. **Não traz o app desenvolvido**: não há backend, contas nem GPS.

## Por onde começar

1. `PROMPT-PARA-O-AGENTE.md`: instrução pronta para colar no agente desenvolvedor.
2. `docs/01-visao-geral.md`: o produto, a navegação e o que é real ou exemplo.
3. `docs/02-fundamentos.md` e `docs/03-componentes.md`: o design system.
4. `docs/04-telas.md`: as 56 telas, uma a uma.
5. `docs/10-pendencias.md`: decisões em aberto. **Leia antes de programar.**

## O que há em cada pasta

| Pasta | Conteúdo |
|---|---|
| `docs/` | Documentação em 10 arquivos |
| `tokens/` | Cores, letras, espaços, cantos e sombras em JSON, CSS e TypeScript, mais exemplos de componentes em CSS |
| `telas/png/` | 75 imagens: 56 telas e 19 estados extras, em 780×1688 (390×844 em 2x) |
| `telas/png-inteiras/` | As telas com rolagem, abertas até o fim |
| `telas/html/` | As mesmas 75 telas em HTML com medidas exatas. Abrem no navegador, sem internet, e não são clicáveis |
| `icones/` | 62 ícones em SVG |
| `imagens/` | 74 imagens e `catalogo.json`, com descrição, tamanho e uso de cada uma |
| `fontes/` | As 3 famílias em WOFF2, com as licenças |
| `dados/` | 623 cafeterias, contornos dos bairros, regras do jogo e dados fictícios |
| `referencias-originais/` | As 11 artes que deram origem ao visual |
| `codigo-de-referencia/` | Fonte do protótipo, só para consulta |

## Pacote em dois arquivos

- **Parte 1:** documentação, tokens, ícones, imagens, fontes, dados, telas em HTML e código de referência.
- **Parte 2:** telas em PNG (`telas/png/` e `telas/png-inteiras/`) e `referencias-originais/`.

Extraia os dois no mesmo lugar: as pastas se juntam em uma só, `bah-cafe-handoff/`. Se alguma imagem de tela não abrir na documentação, falta a parte 2.

## Se dois arquivos discordarem

Vale esta ordem: `dados/regras-do-jogo.json` para regras, `telas/html/` para medidas, `tokens/tokens.json` para valores, `docs/` para comportamento. As artes em `referencias-originais/` servem de inspiração, não de especificação.
