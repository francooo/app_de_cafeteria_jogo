# 8. Imagens

74 arquivos. A mesma lista, para máquina, está em `imagens/catalogo.json`.

## Origem e limites

- As ilustrações foram **recortadas das artes** em `referencias-originais/`. Não há vetor nem arquivo em camadas.
- O tamanho em pixels limita o uso. Regra prática: no app, use até um terço da largura do arquivo para ficar nítido em telas 3x. Os itens marcados com ▲ são exibidos acima desse limite no protótipo e merecem uma arte maior.
- As medalhas coloridas de Cidade Baixa, Centro, Brique, Volta à cidade e Cafezeiro foram **recoloridas** a partir da versão cinza. As cinzas de Primeiro gole, Bom Fim e Madrugador foram feitas a partir da colorida.
- `icone-app-referencia.png` tem 408 pixels. As lojas pedem 1024: refaça a arte.
- O mapa não veio das artes: foi pintado para o app, com três marcos recortados delas.
- Antes de publicar, confirme com o dono do produto os direitos de uso comercial das artes, feitas em outra ferramenta.

## Marca

| Imagem | Arquivo | Pixels | O que é | Onde usa |
|---|---|---|---|---|
| <img src="../imagens/marca/logo.webp" height="56"> | `marca/logo.webp` ▲ | 734×377 | Logo: pino com xícara, letreiro "Bah, Café!" e risco mostarda. Fundo transparente. | Boas-vindas (308px), escolha do bairro (104), mapa (122), Comunidade e Perfil (96) |
| <img src="../imagens/marca/logo.png" height="56"> | `marca/logo.png` | 734×377 | Logo em PNG, igual ao .webp. | Onde WebP não servir |
| <img src="../imagens/marca/icone-app-referencia.png" height="56"> | `marca/icone-app-referencia.png` | 408×408 | Ícone do app recortado da arte. Só referência: precisa ser refeito em 1024×1024. | Lojas, depois de refeito |

## Cenários

| Imagem | Arquivo | Pixels | O que é | Onde usa |
|---|---|---|---|---|
| <img src="../imagens/cenarios/camera-qr.webp" height="56"> | `cenarios/camera-qr.webp` ▲ | 1000×653 | Foto simulada da câmera com o QR na mesa. O texto "Aponte para o QR" faz parte da imagem. | Check-in e Presença confirmada (460px) |
| <img src="../imagens/cenarios/fachada-cafe.webp" height="56"> | `cenarios/fachada-cafe.webp` ▲ | 1079×528 | Fachada de cafeteria genérica. Atenção: há dois círculos creme desenhados na arte, atrás dos botões Voltar e Compartilhar. | Ficha do café (380px) |
| <img src="../imagens/cenarios/faixa-orla.webp" height="56"> | `cenarios/faixa-orla.webp` ▲ | 1134×236 | Faixa da orla sem logo e sem cuia. | Perfil (394px, cortada em 82px de altura) e Perfil do amigo (640px) |
| <img src="../imagens/cenarios/faixa-orla-mate.webp" height="56"> | `cenarios/faixa-orla-mate.webp` | 1187×246 | Faixa da orla com cuia, sem logo. | Comunidade (390px) |
| <img src="../imagens/cenarios/mapa-porto-alegre.webp" height="56"> | `cenarios/mapa-porto-alegre.webp` | 2920×3440 | Mapa ilustrado do centro expandido, sobre ruas reais. Bordas com transparência. | Mapa. Veja docs/06-mapa.md para o georreferenciamento |
| <img src="../imagens/cenarios/maquete-bairros.webp" height="56"> | `cenarios/maquete-bairros.webp` | 1090×600 | Maquete da cidade com pinos coloridos. | Escolha do bairro (362px) e Pedido de localização (340px) |
| <img src="../imagens/cenarios/orla-abertura.webp" height="56"> | `cenarios/orla-abertura.webp` ▲ | 942×532 | Orla ampla com ipê, morro e veleiro. | Boas-vindas (567px, alinhada à direita, corte em 320px de altura) |
| <img src="../imagens/cenarios/passaporte-poa.webp" height="56"> | `cenarios/passaporte-poa.webp` | 706×250 | Mapa dobrado com carimbo. | Perfil (214px) e Passaporte (226px) |
| <img src="../imagens/cenarios/rua-bairro-lider.webp" height="56"> | `cenarios/rua-bairro-lider.webp` ▲ | 482×296 | Casario com igreja. A lateral esquerda some no cartão. | Batalha, cartão do líder (172px) |
| <img src="../imagens/cenarios/topo-orla.webp" height="56"> | `cenarios/topo-orla.webp` ▲ | 1124×313 | Topo das abas: logo à esquerda e orla do Guaíba. O logo faz parte da imagem. O pé some no fundo. | Cafés, Check-in, Emblemas, Batalha, Recompensas (390px) |
| <img src="../imagens/cenarios/topo-orla-mate.webp" height="56"> | `cenarios/topo-orla-mate.webp` ▲ | 1093×308 | Topo com cuia de chimarrão, logo ao centro e orla. O logo faz parte da imagem. | Missões (390px) |

## Missões

| Imagem | Arquivo | Pixels | O que é | Onde usa |
|---|---|---|---|---|
| <img src="../imagens/missoes/explorador.webp" height="56"> | `missoes/explorador.webp` ▲ | 199×200 | Bússola. | Missão Explorador |
| <img src="../imagens/missoes/expresso-matinal.webp" height="56"> | `missoes/expresso-matinal.webp` ▲ | 199×200 | Despertador. | Missão Expresso matinal |
| <img src="../imagens/missoes/fregues-da-casa.webp" height="56"> | `missoes/fregues-da-casa.webp` ▲ | 199×145 | Xícara com grão. | Missão Freguês da casa |
| <img src="../imagens/missoes/pe-na-estrada.webp" height="56"> | `missoes/pe-na-estrada.webp` ▲ | 203×189 | Placas de direção. | Missão Pé na estrada |
| <img src="../imagens/missoes/rota-do-bairro.webp" height="56"> | `missoes/rota-do-bairro.webp` ▲ | 199×150 | Morro, trilha e pino. | Missão Rota do bairro |

## Emblemas

| Imagem | Arquivo | Pixels | O que é | Onde usa |
|---|---|---|---|---|
| <img src="../imagens/emblemas/alma-do-centro-bloqueado.webp" height="56"> | `emblemas/alma-do-centro-bloqueado.webp` ▲ | 247×259 | Medalha cinza com cadeado. | Emblemas e detalhe, enquanto não conquistado |
| <img src="../imagens/emblemas/alma-do-centro-conquistado.webp" height="56"> | `emblemas/alma-do-centro-conquistado.webp` ▲ | 247×258 | Medalha colorida. | Emblemas (108px), detalhe (220px) e Emblema novo (280px de altura) |
| <img src="../imagens/emblemas/cafezeiro-de-carteirinha-bloqueado.webp" height="56"> | `emblemas/cafezeiro-de-carteirinha-bloqueado.webp` ▲ | 250×261 | Medalha cinza com cadeado. | Emblemas e detalhe, enquanto não conquistado |
| <img src="../imagens/emblemas/cafezeiro-de-carteirinha-conquistado.webp" height="56"> | `emblemas/cafezeiro-de-carteirinha-conquistado.webp` ▲ | 250×252 | Medalha colorida. | Emblemas (108px), detalhe (220px) e Emblema novo (280px de altura) |
| <img src="../imagens/emblemas/domingo-de-brique-bloqueado.webp" height="56"> | `emblemas/domingo-de-brique-bloqueado.webp` ▲ | 248×262 | Medalha cinza com cadeado. | Emblemas e detalhe, enquanto não conquistado |
| <img src="../imagens/emblemas/domingo-de-brique-conquistado.webp" height="56"> | `emblemas/domingo-de-brique-conquistado.webp` ▲ | 248×261 | Medalha colorida. | Emblemas (108px), detalhe (220px) e Emblema novo (280px de altura) |
| <img src="../imagens/emblemas/explorador-do-bom-fim-bloqueado.webp" height="56"> | `emblemas/explorador-do-bom-fim-bloqueado.webp` ▲ | 256×262 | Medalha cinza com cadeado. | Emblemas e detalhe, enquanto não conquistado |
| <img src="../imagens/emblemas/explorador-do-bom-fim-conquistado.webp" height="56"> | `emblemas/explorador-do-bom-fim-conquistado.webp` ▲ | 247×258 | Medalha colorida. | Emblemas (108px), detalhe (220px) e Emblema novo (280px de altura) |
| <img src="../imagens/emblemas/lenda-da-cidade-baixa-bloqueado.webp" height="56"> | `emblemas/lenda-da-cidade-baixa-bloqueado.webp` ▲ | 248×272 | Medalha cinza com cadeado. | Emblemas e detalhe, enquanto não conquistado |
| <img src="../imagens/emblemas/lenda-da-cidade-baixa-conquistado.webp" height="56"> | `emblemas/lenda-da-cidade-baixa-conquistado.webp` ▲ | 248×274 | Medalha colorida. | Emblemas (108px), detalhe (220px) e Emblema novo (280px de altura) |
| <img src="../imagens/emblemas/madrugador-bloqueado.webp" height="56"> | `emblemas/madrugador-bloqueado.webp` ▲ | 256×262 | Medalha cinza com cadeado. | Emblemas e detalhe, enquanto não conquistado |
| <img src="../imagens/emblemas/madrugador-conquistado.webp" height="56"> | `emblemas/madrugador-conquistado.webp` ▲ | 253×290 | Medalha colorida. | Emblemas (108px), detalhe (220px) e Emblema novo (280px de altura) |
| <img src="../imagens/emblemas/primeiro-gole-bloqueado.webp" height="56"> | `emblemas/primeiro-gole-bloqueado.webp` ▲ | 256×262 | Medalha cinza com cadeado. | Emblemas e detalhe, enquanto não conquistado |
| <img src="../imagens/emblemas/primeiro-gole-conquistado.webp" height="56"> | `emblemas/primeiro-gole-conquistado.webp` ▲ | 252×284 | Medalha colorida. | Emblemas (108px), detalhe (220px) e Emblema novo (280px de altura) |
| <img src="../imagens/emblemas/volta-a-cidade-bloqueado.webp" height="56"> | `emblemas/volta-a-cidade-bloqueado.webp` ▲ | 246×260 | Medalha cinza com cadeado. | Emblemas e detalhe, enquanto não conquistado |
| <img src="../imagens/emblemas/volta-a-cidade-conquistado.webp" height="56"> | `emblemas/volta-a-cidade-conquistado.webp` ▲ | 246×256 | Medalha colorida. | Emblemas (108px), detalhe (220px) e Emblema novo (280px de altura) |

## Flâmulas

| Imagem | Arquivo | Pixels | O que é | Onde usa |
|---|---|---|---|---|
| <img src="../imagens/flamulas/auxiliadora.webp" height="56"> | `flamulas/auxiliadora.webp` | 177×176 | Flâmula do bairro. | Escolha do bairro, troca de time e Comunidade (50 a 56px) |
| <img src="../imagens/flamulas/bom-fim.webp" height="56"> | `flamulas/bom-fim.webp` | 177×181 | Flâmula do bairro. | Escolha do bairro, troca de time e Comunidade (50 a 56px) |
| <img src="../imagens/flamulas/centro-historico.webp" height="56"> | `flamulas/centro-historico.webp` | 175×180 | Flâmula do bairro. | Escolha do bairro, troca de time e Comunidade (50 a 56px) |
| <img src="../imagens/flamulas/cidade-baixa.webp" height="56"> | `flamulas/cidade-baixa.webp` | 172×177 | Flâmula do bairro. | Escolha do bairro, troca de time e Comunidade (50 a 56px) |
| <img src="../imagens/flamulas/menino-deus.webp" height="56"> | `flamulas/menino-deus.webp` | 173×176 | Flâmula do bairro. | Escolha do bairro, troca de time e Comunidade (50 a 56px) |
| <img src="../imagens/flamulas/moinhos-de-vento.webp" height="56"> | `flamulas/moinhos-de-vento.webp` | 177×180 | Flâmula do bairro. | Escolha do bairro, troca de time e Comunidade (50 a 56px) |
| <img src="../imagens/flamulas/rio-branco.webp" height="56"> | `flamulas/rio-branco.webp` | 174×178 | Flâmula do bairro. | Escolha do bairro, troca de time e Comunidade (50 a 56px) |
| <img src="../imagens/flamulas/sao-geraldo.webp" height="56"> | `flamulas/sao-geraldo.webp` | 177×177 | Flâmula do bairro. | Escolha do bairro, troca de time e Comunidade (50 a 56px) |

## Batalha

| Imagem | Arquivo | Pixels | O que é | Onde usa |
|---|---|---|---|---|
| <img src="../imagens/batalha/bandeira-azul.webp" height="56"> | `batalha/bandeira-azul.webp` | 94×78 | Bandeira pequena. | Placar: Centro Histórico e Rio Branco |
| <img src="../imagens/batalha/bandeira-coral.webp" height="56"> | `batalha/bandeira-coral.webp` | 99×91 | Bandeira pequena. | Placar: Cidade Baixa e São Geraldo |
| <img src="../imagens/batalha/bandeira-coral-grande.webp" height="56"> | `batalha/bandeira-coral-grande.webp` | 182×171 | Bandeira grande com raios. | Não usada nas telas. Reserva |
| <img src="../imagens/batalha/bandeira-mostarda.webp" height="56"> | `batalha/bandeira-mostarda.webp` | 94×85 | Bandeira pequena. | Placar: Bom Fim e Auxiliadora |
| <img src="../imagens/batalha/bandeira-verde.webp" height="56"> | `batalha/bandeira-verde.webp` | 95×72 | Bandeira pequena. | Placar: Moinhos de Vento e Menino Deus |
| <img src="../imagens/batalha/medalha-lider.webp" height="56"> | `batalha/medalha-lider.webp` ▲ | 175×235 | Medalha com coroa. | Batalha, cartão do líder (66px); Subiu de nível (168px) |

## Objetos

| Imagem | Arquivo | Pixels | O que é | Onde usa |
|---|---|---|---|---|
| <img src="../imagens/objetos/cappuccino.webp" height="56"> | `objetos/cappuccino.webp` ▲ | 478×307 | Cappuccino com pano xadrez. | Recompensas (176px), Detalhe da oferta (440px), cupom e publicação |
| <img src="../imagens/objetos/carimbo-parceiro.webp" height="56"> | `objetos/carimbo-parceiro.webp` ▲ | 323×252 | Carimbo "PARCEIRO". | Recompensas, cupom (112px) |
| <img src="../imagens/objetos/chemex.webp" height="56"> | `objetos/chemex.webp` ▲ | 276×242 | Chemex, ramo de café e xícara. Recorte feito sobre fundo azul. | Missões, cartão patrocinado (112px). Use só sobre guaiba |
| <img src="../imagens/objetos/duas-xicaras.webp" height="56"> | `objetos/duas-xicaras.webp` ▲ | 419×240 | Duas xícaras brindando. | Comunidade, Dupla Dinâmica e estados vazios (190px) |
| <img src="../imagens/objetos/graos.webp" height="56"> | `objetos/graos.webp` ▲ | 80×79 | Dois grãos: a moeda do app. | Recompensas (20 a 28px) |
| <img src="../imagens/objetos/medalha-fregues.webp" height="56"> | `objetos/medalha-fregues.webp` ▲ | 136×164 | Medalha com xícara e fitas. | Ficha do café (50px) |
| <img src="../imagens/objetos/presente.webp" height="56"> | `objetos/presente.webp` ▲ | 179×214 | Caixa de presente com ramos. | Recompensas (56px) e Meus cupons vazio (130px) |
| <img src="../imagens/objetos/selo-postal.webp" height="56"> | `objetos/selo-postal.webp` ▲ | 214×244 | Selo postal com xícara. | Recompensas (76px) e Código por e-mail (120px) |
| <img src="../imagens/objetos/xicara.webp" height="56"> | `objetos/xicara.webp` ▲ | 276×281 | Xícara com vapor. | Busca sem resultado, erro, sem internet (170px) e feed (98px) |

## Miniaturas de café

| Imagem | Arquivo | Pixels | O que é | Onde usa |
|---|---|---|---|---|
| <img src="../imagens/cafes/casas.webp" height="56"> | `cafes/casas.webp` ▲ | 144×144 | Casas coloridas. | Miniatura e story |
| <img src="../imagens/cafes/encontro.webp" height="56"> | `cafes/encontro.webp` ▲ | 144×144 | Pessoas à mesa. | Story Encontros |
| <img src="../imagens/cafes/fachada.webp" height="56"> | `cafes/fachada.webp` | 320×334 | Recorte da fachada. | Miniatura de café |
| <img src="../imagens/cafes/latte.webp" height="56"> | `cafes/latte.webp` ▲ | 144×144 | Latte visto de cima. | Miniatura, story e balão do mapa |
| <img src="../imagens/cafes/livros.webp" height="56"> | `cafes/livros.webp` ▲ | 330×232 | Mesa com bolo e estante. | Miniatura de café e oferta |
| <img src="../imagens/cafes/padoca.webp" height="56"> | `cafes/padoca.webp` ▲ | 336×232 | Padaria com toldo. | Miniatura de café e oferta |
| <img src="../imagens/cafes/pao-de-queijo.webp" height="56"> | `cafes/pao-de-queijo.webp` ▲ | 328×232 | Cesta de pão de queijo. | Miniatura de café e oferta |
| <img src="../imagens/cafes/quadro.webp" height="56"> | `cafes/quadro.webp` ▲ | 144×144 | Quadro-negro. | Miniatura e story |
| <img src="../imagens/cafes/sobrado.webp" height="56"> | `cafes/sobrado.webp` ▲ | 306×298 | Sobrado com guarda-sol. | Miniatura de café e encontro |
| <img src="../imagens/cafes/usina.webp" height="56"> | `cafes/usina.webp` ▲ | 144×144 | Usina do Gasômetro. | Story Orla |

## Pessoas

| Imagem | Arquivo | Pixels | O que é | Onde usa |
|---|---|---|---|---|
| <img src="../imagens/pessoas/avatar-juca.webp" height="56"> | `pessoas/avatar-juca.webp` ▲ | 128×128 | Avatar de exemplo. | Comunidade, Amigos |
| <img src="../imagens/pessoas/avatar-lia.webp" height="56"> | `pessoas/avatar-lia.webp` ▲ | 120×120 | Avatar de exemplo. | Comunidade, Amigos |
| <img src="../imagens/pessoas/avatar-marina.webp" height="56"> | `pessoas/avatar-marina.webp` ▲ | 136×136 | Avatar de exemplo. | Comunidade |
| <img src="../imagens/pessoas/avatar-perfil.webp" height="56"> | `pessoas/avatar-perfil.webp` ▲ | 389×470 | Avatar de exemplo com moldura e fita. | Perfil (138px) |
| <img src="../imagens/pessoas/avatar-rafa.webp" height="56"> | `pessoas/avatar-rafa.webp` ▲ | 132×132 | Avatar de exemplo. | Adicionar amigos, avisos e escolha de avatar |
| <img src="../imagens/pessoas/avatar-teo.webp" height="56"> | `pessoas/avatar-teo.webp` ▲ | 116×116 | Avatar de exemplo. | Comunidade, Amigos |
