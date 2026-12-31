# 3. Componentes

Medidas em pontos, na tela de 390 de largura. Exemplos em CSS estão em `tokens/componentes.css`. Para ver cada um em uso, abra a tela indicada em `telas/html/`.

## Botão principal
Altura 58, largura total, canto 30. Degradê mostarda e aresta `mostarda-funda`. Texto no letreiro, 22px, `espresso`. Raios opcionais no canto direito. **Um por tela.** Variação azul (`guaiba`, texto `creme-claro`) para uma segunda ação lado a lado, com texto de 18px. Tela 01.

## Botão de check-in
Altura 62, canto 24, fundo `coral-botao`, aresta `coral-fundo`. Ícone `marca/xicara-checkin.svg` e texto "Fazer check-in · +15 XP", com o valor calculado. **Desativado:** fundo `#E8D2B8`, texto `#5B4030`, sem aresta, "Check-in feito hoje". Telas 08 e 08b.

## Botão contornado
Altura 52, fundo `creme`, borda 2,5 em `madeira`, Bricolage 800 de 16,5px. Na ação destrutiva, borda e texto em `coral-fundo`. Telas 07, 08 e 18b.

## Botão de texto
Sublinhado, `guaiba-fundo`, área de toque de 44. Telas 01, 09 e 10.

## Botão redondo
48×48, fundo `creme`, `sombra-flutua`, ícone de 24. Vira quadrado com canto 16 em Comunidade, Perfil e Check-in. O controle de zoom é uma pílula vertical com dois botões de 48 e um risco no meio. Telas 03, 08 e 16.

## Etiqueta de filtro
Altura 44, canto 24, fundo `bege`, Nunito 700 de 15px. Ativa: fundo `manteiga`. A fila rola para os lados. Tela 05.

## Etiqueta de informação
Altura 34 (44 se for tocável), ícone de 18 e texto de 15px. Fundo `bege-forte`. Variações: azul `#D7E3E6` com texto `guaiba-fundo`, verde `#DFE3C6` com texto `#38582A`. Tela 08.

## Selo de XP
Pílula `guaiba`, texto `creme-claro`, Bricolage 800 de 14px, formato "+40 XP". A versão em destaque é `mostarda`, 18px, texto `espresso`. Telas 03 e 11.

## Seletor de duas ou três opções
Trilho `bege-forte`, canto 28, respiro 3. A opção ativa é uma pílula mostarda de 44 de altura, em Bricolage 800. As outras ficam sem fundo. Telas 11 e 16.

## Cartão
Fundo `creme`, canto 22, `sombra-cartao`. É a base de quase tudo.

## Linha de café
Cartão com miniatura de 72 (canto 16), nome em Bricolage 800 de 17px, endereço em uma linha com reticências, bairro com pino cheio. À direita, o certo redondo de 28 se visitado, ou a seta. Tela 05.

## Cartão de missão
Ilustração de 78 (canto 20), divisória, nome no letreiro de 18px e selo de XP. Embaixo, descrição, barra e contagem "1/2". **Concluída:** barra `chimarrao`, certo e a palavra "Concluída" em `#41662F`. Telas 11 e 11b.

## Barra de progresso
Altura 13, canto 9, trilho `trilho`, preenchimento `mostarda`. O número aparece sempre ao lado.

## Emblema
Cartão em duas colunas, medalha de 108 de altura, nome em duas linhas no máximo. **Conquistado:** certo no canto e selo "+50 XP". **Bloqueado:** medalha cinza com cadeado, barra e contagem. Telas 13, 14 e 14b.

## Flâmula de bairro
Bloco de 4 por linha, altura mínima 104, canto 18, flâmula de 56, nome de 14px. **Escolhida:** contorno interno de 3,5 em `coral`, fundo `#FDF0D2` e certo coral de 28 no canto. Telas 02 e 15b.

## Linha do placar
Altura mínima 48: posição em disco de 27, bandeira de 34, nome, barra na cor da bandeira e pontos. O primeiro lugar tem disco mostarda. **Time da pessoa:** fundo `coral-claro`, borda 2,5 em `coral` e selo "Seu time". Tela 15.

A barra é proporcional a um teto fixo de 13.400 no protótipo. No app, calcule sobre os pontos do líder.

## Cartão de perfil do mapa
Pílula de 206×58: disco de 48 com xícara e anel mostarda, "Nome · Nível 4" e barra azul com "720/960 XP" dentro. Tela 03.

## Balão do café
274 de largura, canto 22, bico apontando para o pino. Foto de 56, nome, bairro e selo de XP. O balão inteiro abre a Ficha. Fica dentro da tela mesmo com o pino na borda. Tela 04.

## Pinos
Quatro estados, em `icones/mapa/`. Detalhes em `06-mapa.md`.

## Barra de abas
Altura 96, fundo `creme`, cantos de cima 28. Cinco itens: ícone de 35×30 e nome de 12,5px. A ativa vira um bloco mostarda de 66 de altura e canto 22. A quinta coluna é 28% mais larga, para caber "Comunidade".

## Folha
Sobe de baixo sobre um véu de `espresso` a 60%. Fundo `latte`, cantos de cima 30, altura máxima 700, título no letreiro e X de 48. Fecha no X ou no véu. Telas 06, 14, 15b e 18b.

## Aviso
Faixa `espresso`, texto `creme-claro`, canto 20, logo acima da barra de abas. Anunciado por leitor de tela. Não aparece nas imagens porque some sozinho.

## Campo
Altura 50 a 52, borda 2 em `contorno`, fundo `creme`. O de texto tem canto 16 e o de busca é pílula, com lupa e X para limpar. Foco: contorno de 3 em `guaiba`. Telas 02 e 05.

## Cabeçalho de tela interna
Voltar de 48 (canto 16), título no letreiro de 27px e, se precisar, uma ação à direita. Usado nas telas 19 a 47, que não têm logo.

## Casas do código
Seis casas de 66 de altura, canto 16, Bricolage 800 de 28px. Normal: borda 2 em `contorno`. Atual: borda 3 em `guaiba`. Erro: borda 2,5 em `coral-fundo`. Tela 20.

## Chave
54×32. Ligada: `chimarrao` com botão `creme-claro` à direita. Desligada: `bege` com borda e botão em `contorno`, à esquerda. A linha inteira é tocável. Tela 43.

## Opção única
Linha de 52, canto 18, com círculo de 24. Escolhida: fundo `manteiga` e círculo `espresso` com centro mostarda. Telas 31 e 48.

## Caixa de confirmação
30×30, canto 10. Marcada: `chimarrao` com certo. Tela 45.

## Linha de configuração
Altura mínima 60, disco de 44 com ícone, nome em Nunito 800, apoio de 14px e, à direita, seta ou chave. Agrupadas em um cartão, com divisória de 1,5 em `#F0DCC4`. Tela 43.

## Faixa de situação
Altura 52, canto 22, ícone, texto e ação em mostarda. Fundo `creme` ou, sem internet, `guaiba`. Uma por vez. Telas 22 e 26b.

## Estado vazio, erro e sem internet
Ilustração de 130 a 190, título no letreiro de 26px, uma frase e um botão. Telas 51 a 56.

## Esqueleto
Formato da linha de café, em `#EBD3B4` e `#F1DFC7`, com pulso de 1,1 s. Parado com redução de movimento. Tela 50.

## Fundo de comemoração
Raios em leque a partir de 38% da altura, a cada 9°. Forte: `#F2B705` e `#F7C93B` (tela 27). Suave: `#FAEBDC` e `#F7DDB4` (28, 47 e 49).

## Botão desativado
Fundo `#E8D2B8` e texto `#5B4030`, ou o mesmo botão a 50% enquanto falta preencher algo. Nos dois casos, desative também para o leitor de tela.

## Cupom
366×218, bordas picotadas (`icones/marca/cupom.svg`), etiqueta, nome, oferta, botão, foto e carimbo. Tela 17.
