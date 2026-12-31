# 4. Telas

Imagens em 2x. Os textos entre aspas são finais: copie como estão.

---

## 1. Boas-vindas

![Boas-vindas](../telas/png/01-boas-vindas.png)

**Arquivos:** `telas/png/01-boas-vindas.png`, `telas/html/01-boas-vindas.html`

**Objetivo:** apresentar o app em uma frase e levar ao cadastro do bairro.

**De cima para baixo**

1. Logo de 308, a 92 do topo.
2. "Encontre cafés, registre visitas e suba no placar do seu bairro.", 19px, centralizado.
3. `cenarios/orla-abertura` alinhada à direita, com o pé sumindo no fundo.
4. Botão "Começar".
5. "Já tenho conta", em texto.

**Interações**

- Começar abre Entrar.
- Já tenho conta abre Entrar e, depois do código, vai direto ao Mapa.

---

## 2. Escolha do bairro

![Escolha do bairro](../telas/png/02-escolha-do-bairro.png)

**Arquivos:** `telas/png/02-escolha-do-bairro.png`, `telas/html/02-escolha-do-bairro.html`

**Objetivo:** definir o time da batalha e o nome da pessoa.

**De cima para baixo**

1. Logo de 104 e passo "2 de 2" com dois pontos.
2. `cenarios/maquete-bairros`.
3. Título "Escolha o seu bairro", com risco sob "bairro".
4. "Seu time na batalha semanal. Dá pra trocar depois."
5. Oito flâmulas, em duas linhas de quatro.
6. Campo "Como te chamamos?", até 14 letras.
7. Botão "Começar a explorar".

**Interações**

- Tocar numa flâmula escolhe o time.
- Começar a explorar pede a localização.
- O nome aparece no Mapa e no Perfil. Vazio, vira "Bento" no protótipo.

**Atenção**

- No app, trate o nome vazio com uma mensagem no campo ou um nome neutro.

---

## 3. Mapa

![Mapa](../telas/png/03-mapa.png)

**Arquivos:** `telas/png/03-mapa.png`, `telas/html/03-mapa.html`

**Objetivo:** encontrar cafés por perto. É a tela inicial.

**De cima para baixo**

1. Logo de 122 e cartão de perfil, sobre um degradê `latte`.
2. Pílula de bairro: "Porto Alegre 12/623 visitados".
3. Mapa em tela cheia, com pinos, rótulos e o bairro líder destacado.
4. Centralizar e zoom, à direita.
5. Ponto azul "você está aqui", com halo, se a localização estiver ligada.
6. Crédito "© OpenStreetMap · Overture Maps".
7. Cartão com a primeira missão ainda não cumprida.

**Interações**

- Arrastar move, pinça e botões dão zoom.
- Tocar num pino abre o balão. Tocar na área de um bairro filtra por ele.
- A pílula abre a folha de bairros.
- O cartão de missão abre Missões.

**Estados**

- `03b-mapa-afastado`: com zoom menor, aparecem mais rótulos e menos pinos inteiros.
- Faixa sob a pílula, uma por vez: "Sem internet", "1 visita guardada para enviar" ou "Localização desligada", nessa ordem.
- Todas as missões cumpridas: "Tudo cumprido", "As semanais voltam na segunda".

**Atenção**

- O crédito é obrigatório pela licença dos dados.
- Comportamento completo em `06-mapa.md`.

---

## 4. Mapa com café selecionado

![Mapa com café selecionado](../telas/png/04-mapa-cafe-selecionado.png)

**Arquivos:** `telas/png/04-mapa-cafe-selecionado.png`, `telas/html/04-mapa-cafe-selecionado.html`

**Objetivo:** mostrar o essencial do café sem sair do mapa.

**De cima para baixo**

1. Pílula com o bairro filtrado e contagem, mais o X para limpar.
2. Pino coral maior, com raios.
3. Balão com foto, nome, bairro e XP do próximo check-in.
4. Demais pinos do bairro normais. Os de fora, em bege.

**Interações**

- Tocar no balão abre a Ficha.
- Tocar em área vazia fecha o balão.
- O X limpa o filtro e volta à visão central.

**Estados**

- Check-in já feito: o selo mostra "Feito hoje".

**Atenção**

- O XP já inclui o bônus do bairro líder: 25 vira 38, 10 vira 15.

---

## 5. Cafés

![Cafés](../telas/png/05-cafes.png)

**Arquivos:** `telas/png/05-cafes.png`, `telas/html/05-cafes.html`, inteira em `telas/png-inteiras/05-cafes.png`

**Objetivo:** buscar e percorrer a lista completa. É também a alternativa em texto ao mapa.

**De cima para baixo**

1. Topo com a orla.
2. Título "Cafés" e "12 de 623 visitados".
3. Busca "Nome, rua ou bairro".
4. Filtro "Bairros" e quatro atalhos.
5. Linhas de café em ordem alfabética.
6. Botão "Mostrar mais cafés".

**Interações**

- A busca filtra enquanto a pessoa digita, sem diferenciar acentos nem maiúsculas.
- Com busca ativa, a contagem vira "27 resultados".
- A lista começa com 20 e soma 30 a cada toque. Rolagem infinita também serve.

**Estados**

- Com filtro, some a fila de atalhos e aparece "Limpar".

**Atenção**

- As miniaturas são sorteadas entre 8 ilustrações pelo índice do café. Troque por foto real quando houver.

---

## 6. Filtro por bairro

![Filtro por bairro](../telas/png/06-filtro-por-bairro.png)

**Arquivos:** `telas/png/06-filtro-por-bairro.png`, `telas/html/06-filtro-por-bairro.html`

**Objetivo:** escolher um dos 23 bairros e regiões.

**De cima para baixo**

1. Título "Escolha o bairro" e X.
2. "Porto Alegre toda", 623 cafés.
3. 23 linhas, da maior quantidade para a menor.

**Interações**

- Tocar aplica e fecha a folha.
- Aberta no Mapa, a câmera voa até o bairro. Aberta em Cafés, a lista filtra.

**Estados**

- A opção atual tem fundo mostarda claro (`#F7CF5C`).

---

## 7. Busca sem resultado

![Busca sem resultado](../telas/png/07-busca-sem-resultado.png)

**Arquivos:** `telas/png/07-busca-sem-resultado.png`, `telas/html/07-busca-sem-resultado.html`

**Objetivo:** ajudar a pessoa a refazer a busca.

**De cima para baixo**

1. Topo, título, busca e filtros, como em Cafés.
2. `objetos/xicara` de 132.
3. "Bah, esse a gente não achou"
4. "Tente só um pedaço do nome, a rua ou o bairro."
5. Botão "Limpar busca".

**Interações**

- Limpar busca remove o texto e o filtro de bairro.

---

## 8. Ficha do café

![Ficha do café](../telas/png/08-ficha-do-cafe.png)

**Arquivos:** `telas/png/08-ficha-do-cafe.png`, `telas/html/08-ficha-do-cafe.html`, inteira em `telas/png-inteiras/08-ficha-do-cafe.png`

**Objetivo:** dar contexto do café e levar ao check-in.

**De cima para baixo**

1. Fachada com Voltar e Compartilhar.
2. Nome com risco e etiqueta "Visitado 1x".
3. Endereço e bairro.
4. Etiquetas "Ver bairro", "Ver no mapa" e "Bairro líder".
5. Cartão da missão que combina com o momento.
6. Botão de check-in, com o XP.
7. "Desafio com amigo (Dupla Dinâmica)".
8. Histórico de visitas, da mais nova para a mais antiga.
9. "Algo errado neste café? Avise".
10. "Pertinho daqui": até 3 cafés num raio de 1 km, com distância em linha reta.

**Interações**

- Ver bairro abre Cafés filtrado. Ver no mapa centraliza o pino.
- Fazer check-in abre a leitura do QR. Sem permissão de câmera, abre antes o pedido.
- Desafio com amigo abre a Dupla Dinâmica com o café escolhido.
- Compartilhar abre a folha da tela 49.

**Estados**

- `08c-ficha-nunca-visitado`: sem etiqueta de visitas, missão Explorador e "Você ainda não veio aqui. A primeira visita vale 25 XP."
- Já visitado: missão Freguês da casa.
- `08b-ficha-checkin-feito`: botão desativado e "Volte em outro dia".
- "Bairro líder" só aparece quando for o caso.
- Sem endereço: "Endereço não informado" (9 cafés).

**Atenção**

- A arte da fachada tem dois círculos desenhados sob os botões. Mantenha os botões nessas posições ou peça uma arte limpa.
- Horário, wi-fi e telefone não existem nos dados. Não invente.

---

## 9. Check-in

![Check-in](../telas/png/09-check-in.png)

**Arquivos:** `telas/png/09-check-in.png`, `telas/html/09-check-in.html`

**Objetivo:** confirmar que a pessoa está no café.

**De cima para baixo**

1. Topo com a orla, Voltar e título "Check-in".
2. Três passos: "1. GPS ok", "2. QR code" (atual), "3. Confirmar".
3. Câmera com a moldura de leitura.
4. Nome do café e "Você está no lugar certo. Agora leia o QR da mesa ou do balcão."
5. Botão e "Não achou o QR? Registrar pelo GPS".

**Interações**

- No protótipo, os dois botões confirmam na hora.

**Atenção**

- "Simular leitura" e "Testar outras situações" são só do protótipo. Não leve para o app. No app, a câmera lê sozinha.
- Substitua a imagem por câmera real, com moldura e instrução desenhadas por cima.

---

## 10. Presença confirmada

![Presença confirmada](../telas/png/10-presenca-confirmada.png)

**Arquivos:** `telas/png/10-presenca-confirmada.png`, `telas/html/10-presenca-confirmada.html`

**Objetivo:** comemorar e mostrar de onde veio cada ponto.

**De cima para baixo**

1. Folha sobre a câmera.
2. Certo verde com efeito de carimbo, "Presença confirmada!", café e bairro.
3. Uma linha por ganho: visita, bônus de líder, pontos do bairro, missões e emblemas.
4. Total, nível e barra.
5. "Ver recompensas" e "Continuar explorando".

**Interações**

- Se houve nível novo ou emblema novo, os dois botões passam antes pelas telas 27 e 28.
- Continuar volta ao mapa, com o café selecionado.

**Estados**

- A lista rola quando há muitos ganhos.

---

## 11. Missões diárias

![Missões diárias](../telas/png/11-missoes-diarias.png)

**Arquivos:** `telas/png/11-missoes-diarias.png`, `telas/html/11-missoes-diarias.html`

**Objetivo:** mostrar o que vale fazer hoje.

**De cima para baixo**

1. Topo `cenarios/topo-orla-mate`.
2. Título centralizado com raios dos dois lados e "Renovam à meia-noite".
3. Seletor Diárias e Semanais.
4. Expresso matinal e Explorador.
5. Cartão azul "Semana do Café Especial".
6. Botão "Ver cafés no mapa".

**Interações**

- O botão abre o mapa sem filtro.

**Estados**

- `11b-missoes-diaria-concluida`: barra verde e "Concluída".

**Atenção**

- O cartão patrocinado é exemplo e não é tocável. Só publique com patrocinador real e identificado.

---

## 12. Missões semanais

![Missões semanais](../telas/png/12-missoes-semanais.png)

**Arquivos:** `telas/png/12-missoes-semanais.png`, `telas/html/12-missoes-semanais.html`

**Objetivo:** mostrar as metas da semana.

**De cima para baixo**

1. Mesma estrutura, com "Renovam na segunda-feira".
2. Rota do bairro, Pé na estrada e Freguês da casa.

**Interações**

- Os cartões não são tocáveis.

---

## 13. Emblemas

![Emblemas](../telas/png/13-emblemas.png)

**Arquivos:** `telas/png/13-emblemas.png`, `telas/html/13-emblemas.html`, inteira em `telas/png-inteiras/13-emblemas.png`

**Objetivo:** mostrar a coleção e o que falta.

**De cima para baixo**

1. Topo com a orla e título.
2. "3 de 8 conquistados" e barra.
3. Oito cartões em duas colunas.

**Interações**

- Tocar abre o detalhe.

**Atenção**

- A ordem é fixa, a mesma de `regras-do-jogo.json`.

---

## 14. Detalhe do emblema

![Detalhe do emblema](../telas/png/14-emblema-bloqueado.png)

**Arquivos:** `telas/png/14-emblema-bloqueado.png`, `telas/html/14-emblema-bloqueado.html`

**Objetivo:** explicar como conquistar.

**De cima para baixo**

1. Nome e X.
2. Medalha de 220, com efeito de carimbo.
3. Regra em uma frase.
4. Bloqueado: barra e contagem. Conquistado: selo "Conquistado! +50 XP".
5. Botão.

**Interações**

- Bloqueado com bairro: "Ver cafés do bairro". Sem bairro: "Procurar um café".
- Conquistado: "Compartilhar", que abre a tela 49.

**Estados**

- `14b-emblema-conquistado`.

---

## 15. Batalha da semana

![Batalha da semana](../telas/png/15-batalha.png)

**Arquivos:** `telas/png/15-batalha.png`, `telas/html/15-batalha.html`, inteira em `telas/png-inteiras/15-batalha.png`

**Objetivo:** mostrar a disputa entre os oito bairros.

**De cima para baixo**

1. Topo, título e "Termina domingo · 3d 14h".
2. Cartão do líder: medalha, nome, pontos e casario.
3. Cartão do time: posição, pontos e quanto falta para o líder.
4. Placar com oito linhas.
5. "Cada check-in vale 25 pontos para o bairro do café. Bairro líder dá +50% de XP."
6. "Ver o resultado da semana passada".

**Interações**

- O cartão do líder abre Cafés no bairro.
- O cartão do time abre a troca.

**Estados**

- `15b-trocar-time`: folha com as flâmulas e "Pronto".
- Time em primeiro: some o "faltam".

**Atenção**

- O prazo está fixo no protótipo. Calcule de verdade.
- Nomes longos no cartão do líder caem de 29px para 19px.

---

## 16. Comunidade

![Comunidade](../telas/png/16-comunidade-feed.png)

**Arquivos:** `telas/png/16-comunidade-feed.png`, `telas/html/16-comunidade-feed.html`, inteira em `telas/png-inteiras/16-comunidade-feed.png`

**Objetivo:** reunir amigos, encontros e bairros.

**De cima para baixo**

1. Logo, título e botão de perfil.
2. `cenarios/faixa-orla-mate`.
3. Seletor Feed, Amigos e Bairros.
4. **Feed:** Publicar, stories, publicação com Comentar, Reagir e mais opções, Dupla Dinâmica concluída e encontro de bairro.
5. **Amigos:** "Adicionar amigos", avatar, nome, situação e "Chamar".
6. **Bairros:** encontro e as oito flâmulas.

**Interações**

- Reagir liga e desliga, e o botão fica coral com "Reagiu".
- Participar vira "Você vai!".
- A flâmula abre Cafés no bairro.
- Publicar abre a 29, Comentar a 30, mais opções a 31, stories a 32, encontro a 36, amigo a 34 e Chamar a 35.

**Estados**

- `16b-comunidade-amigos`, `16c-comunidade-bairros` e `16d-publicacao-no-feed`.

**Atenção**

- Tudo aqui é exemplo e depende de contas.

---

## 17. Recompensas

![Recompensas](../telas/png/17-recompensas.png)

**Arquivos:** `telas/png/17-recompensas.png`, `telas/html/17-recompensas.html`, inteira em `telas/png-inteiras/17-recompensas.png`

**Objetivo:** trocar grãos por benefícios.

**De cima para baixo**

1. Título e saldo "1.240".
2. Cupom "Parceiro do mês": Café do Bento, cappuccino grátis, 500 grãos.
3. "Meus cupons".
4. "Perto de você": ofertas que rolam para os lados.
5. Cartão fidelidade: "10 check-ins no mesmo café = brinde especial".
6. "Parceiros e ofertas desta tela são exemplos."

**Interações**

- Qualquer oferta abre o detalhe (37). A troca só acontece depois da confirmação (38).

**Estados**

- `17b-recompensa-trocada`: o botão do parceiro vira "Ver cupom".

**Atenção**

- Não há regra de como ganhar grãos. Veja `10-pendencias.md`.

---

## 18. Perfil

![Perfil](../telas/png/18-perfil.png)

**Arquivos:** `telas/png/18-perfil.png`, `telas/html/18-perfil.html`, inteira em `telas/png-inteiras/18-perfil.png`

**Objetivo:** resumir o progresso.

**De cima para baixo**

1. Logo, título, Avisos (com ponto coral se houver novidade) e Configurações.
2. `cenarios/faixa-orla`, avatar com moldura e lápis de edição.
3. Nome, "Explorador · Nível 4" e quanto falta.
4. Barra de XP.
5. Quatro blocos: cafés, bairros, emblemas e duplas.
6. Passaporte POA.
7. Três últimos emblemas e "Ver todos".
8. "Recompensas" e "Compartilhar".

**Interações**

- Cada bloco abre a sua tela: Cafés, Batalha, Emblemas e Amigos.
- O Passaporte abre a tela 46.

**Estados**

- `18b-sobre-o-jogo`: créditos e avisos, aberta por Configurações.
- `18c-perfil-outro-avatar`: avatar redondo com anel mostarda.
- `18d-perfil-no-comeco`: tudo em zero.

**Atenção**

- "Explorador" é texto fixo. Não há títulos por nível definidos.

---

## 19. Entrar

![Entrar](../telas/png/19-entrar.png)

**Arquivos:** `telas/png/19-entrar.png`, `telas/html/19-entrar.html`

**Objetivo:** criar a conta ou entrar, sem senha.

**De cima para baixo**

1. Voltar, título e "1 de 2" (só em conta nova).
2. Orla.
3. "Seu progresso fica guardado na conta. Sem senha: a gente manda um código no seu e-mail."
4. Campo de e-mail e "Receber código".
5. "Continuar com Google" e "Continuar com Apple".
6. Aceite dos Termos e da Política.

**Interações**

- Receber código valida o e-mail e abre a tela 20.
- Google e Apple pulam o código. Conta nova segue para a Escolha do bairro, e conta existente, para o Mapa.

**Estados**

- E-mail inválido: "Confira o e-mail: falta o @ ou o final.", em `coral-fundo`, sob o campo.

**Atenção**

- Use os botões oficiais de Google e Apple, com a marca e as regras de cada um.
- Termos e Política precisam ser escritos e virar links.

---

## 20. Código por e-mail

![Código por e-mail](../telas/png/20-codigo-por-email.png)

**Arquivos:** `telas/png/20-codigo-por-email.png`, `telas/html/20-codigo-por-email.html`

**Objetivo:** confirmar que o e-mail é da pessoa.

**De cima para baixo**

1. `objetos/selo-postal`.
2. "Mandamos 6 números para" e o e-mail.
3. Seis casas. A atual tem borda `guaiba`.
4. "Confirmar" e "Mandar outro código".

**Interações**

- Um campo único, com teclado numérico, preenche as seis casas. Ative o preenchimento automático do sistema.

**Estados**

- `20b-codigo-errado`: casas com borda `coral-fundo` e "Esse código não bate. Confira os números ou peça outro."

**Atenção**

- O quadro "Teste do protótipo" não vai para o app.
- Defina validade do código, limite de tentativas e espera para reenviar.

---

## 21. Pedido de localização

![Pedido de localização](../telas/png/21-pedido-de-localizacao.png)

**Arquivos:** `telas/png/21-pedido-de-localizacao.png`, `telas/html/21-pedido-de-localizacao.html`

**Objetivo:** explicar o motivo antes da pergunta do sistema.

**De cima para baixo**

1. `cenarios/maquete-bairros`.
2. "Onde tem café perto de você?" e a explicação.
3. "Usada só com o app aberto. Seus amigos veem apenas os seus check-ins."
4. "Permitir localização" e "Agora não".

**Interações**

- Permitir chama a pergunta do sistema e abre o Mapa.
- Agora não abre a tela 22.

**Atenção**

- Se a pessoa já negou no sistema, o botão deve abrir os ajustes do aparelho.
- A frase de privacidade é um compromisso: o app precisa cumprir.

---

## 22. Mapa sem localização

![Mapa sem localização](../telas/png/22-mapa-sem-localizacao.png)

**Arquivos:** `telas/png/22-mapa-sem-localizacao.png`, `telas/html/22-mapa-sem-localizacao.html`

**Objetivo:** manter o mapa útil sem GPS.

**De cima para baixo**

1. Mapa normal, sem o ponto azul.
2. Faixa "Localização desligada", com "Ligar".

**Interações**

- Ligar abre a tela 21.

**Atenção**

- Sem GPS, o check-in depende do QR.

---

## 23. Pedido de câmera

![Pedido de câmera](../telas/png/23-pedido-de-camera.png)

**Arquivos:** `telas/png/23-pedido-de-camera.png`, `telas/html/23-pedido-de-camera.html`

**Objetivo:** explicar a câmera no primeiro check-in.

**De cima para baixo**

1. Imagem da leitura, inclinada.
2. "A câmera lê o QR do café" e "Ele prova que a visita é de verdade."
3. "Permitir câmera" e "Registrar só pelo GPS".

**Interações**

- Permitir abre a leitura. Só pelo GPS confirma sem QR.

---

## 24. Longe do café

![Longe do café](../telas/png/24-longe-do-cafe.png)

**Arquivos:** `telas/png/24-longe-do-cafe.png`, `telas/html/24-longe-do-cafe.html`

**Objetivo:** explicar por que o check-in não vale ainda.

**De cima para baixo**

1. `missoes/rota-do-bairro`.
2. "Falta um pedacinho" e a distância até o café.
3. Linha pontilhada com a distância no meio.
4. "Ver no mapa" e "Já cheguei, tentar de novo".

**Interações**

- Ver no mapa centraliza o café. Tentar de novo volta à leitura.

**Atenção**

- O limite de 100 m é proposta. Considere a precisão do GPS dentro de prédios.

---

## 25. QR de outro café

![QR de outro café](../telas/png/25-qr-de-outro-cafe.png)

**Arquivos:** `telas/png/25-qr-de-outro-cafe.png`, `telas/html/25-qr-de-outro-cafe.html`

**Objetivo:** corrigir a leitura errada.

**De cima para baixo**

1. Imagem da câmera com borda `coral`.
2. "Esse QR é de outro lugar" e o nome do café esperado.
3. "Ler outra vez" e "Registrar pelo GPS".

**Interações**

- Ler outra vez volta à câmera.

**Atenção**

- Um QR que não é do app usa a mesma tela, com o título "Esse QR não é do Bah, Café!".

---

## 26. Visita guardada

![Visita guardada](../telas/png/26-visita-guardada.png)

**Arquivos:** `telas/png/26-visita-guardada.png`, `telas/html/26-visita-guardada.html`

**Objetivo:** não perder a visita sem internet.

**De cima para baixo**

1. Xícara com selo "sem internet".
2. "Visita guardada" e o nome do café.
3. Cartão "Hoje, 9h. O XP vale pelo horário da visita."
4. "Voltar ao mapa".

**Interações**

- No Mapa e em Cafés aparece a faixa "Sem internet. 1 visita guardada".

**Estados**

- `26b-mapa-visita-para-enviar`: com a conexão de volta, a faixa vira "1 visita guardada para enviar", com "Enviar".

**Atenção**

- No app, envie sozinho quando a internet voltar e deixe o botão como reserva.
- O servidor deve conferir horário e posição, porque a hora do aparelho pode ser alterada.

---

## 27. Subiu de nível

![Subiu de nível](../telas/png/27-subiu-de-nivel.png)

**Arquivos:** `telas/png/27-subiu-de-nivel.png`, `telas/html/27-subiu-de-nivel.html`

**Objetivo:** comemorar o nível novo.

**De cima para baixo**

1. Fundo `mostarda` com raios.
2. `batalha/medalha-lider`, com efeito de carimbo.
3. "Bah, subiu!" e "Nível 5" em 68px.
4. Quanto falta para o próximo e a barra.
5. "Continuar", em `espresso`, e "Compartilhar".

**Interações**

- Continuar segue para o emblema novo, se houver, ou para o destino escolhido na tela 10.

---

## 28. Emblema novo

![Emblema novo](../telas/png/28-emblema-novo.png)

**Arquivos:** `telas/png/28-emblema-novo.png`, `telas/html/28-emblema-novo.html`

**Objetivo:** comemorar o emblema.

**De cima para baixo**

1. Fundo `latte` com raios suaves.
2. Medalha de 280, com efeito de carimbo.
3. Nome, como foi conquistado e "+50 XP".

**Interações**

- Com mais de um emblema, uma tela para cada.

---

## 29. Nova publicação

![Nova publicação](../telas/png/29-nova-publicacao.png)

**Arquivos:** `telas/png/29-nova-publicacao.png`, `telas/html/29-nova-publicacao.html`

**Objetivo:** contar uma visita aos amigos.

**De cima para baixo**

1. Avatar e nome.
2. Texto de até 180 letras, com contador.
3. "Marcar um café": os últimos visitados.
4. "Ilustração": oito opções.
5. "Publicar".

**Interações**

- Publicar fica apagado sem texto. Ao publicar, volta ao Feed com a publicação no topo.

**Estados**

- Resultado em `16d-publicacao-no-feed`.

**Atenção**

- Foto do celular não foi incluída, porque exige moderação. Veja as pendências.

---

## 30. Comentários

![Comentários](../telas/png/30-comentarios.png)

**Arquivos:** `telas/png/30-comentarios.png`, `telas/html/30-comentarios.html`

**Objetivo:** conversar em uma publicação.

**De cima para baixo**

1. Publicação original, em `bege`.
2. Comentários: avatar, nome, tempo e texto.
3. Campo fixo embaixo e botão de enviar.

**Interações**

- Enviar põe o comentário no fim da lista e atualiza a contagem no Feed.

**Atenção**

- O campo sobe com o teclado.
- Cada comentário precisa das mesmas opções da tela 31, por toque longo.

---

## 31. Denunciar ou bloquear

![Denunciar ou bloquear](../telas/png/31-denunciar-ou-bloquear.png)

**Arquivos:** `telas/png/31-denunciar-ou-bloquear.png`, `telas/html/31-denunciar-ou-bloquear.html`

**Objetivo:** proteger as pessoas.

**De cima para baixo**

1. Folha "O que houve?".
2. Quatro motivos, um por vez.
3. "Enviar denúncia" e "Bloquear" com o nome.

**Interações**

- Enviar fica apagado sem motivo.
- Bloquear tira a pessoa do Feed e dos Amigos na hora.

**Atenção**

- As lojas exigem denúncia e bloqueio em apps com conteúdo de usuários.

---

## 32. Story aberto

![Story aberto](../telas/png/32-story-aberto.png)

**Arquivos:** `telas/png/32-story-aberto.png`, `telas/html/32-story-aberto.html`

**Objetivo:** mostrar os momentos do dia.

**De cima para baixo**

1. Barras de progresso.
2. Nome, tempo e X.
3. Moldura de foto inclinada, com legenda.
4. "Reagir".

**Interações**

- Tocar à esquerda volta. À direita avança, e o último fecha.

**Atenção**

- No protótipo, os stories não avançam sozinhos. Sugestão: 5 s cada, com pausa ao segurar.

---

## 33. Adicionar amigos

![Adicionar amigos](../telas/png/33-adicionar-amigos.png)

**Arquivos:** `telas/png/33-adicionar-amigos.png`, `telas/html/33-adicionar-amigos.html`

**Objetivo:** encontrar pessoas sem ler a agenda do celular.

**De cima para baixo**

1. Seu código, com Copiar.
2. Busca por nome ou código.
3. Pedido recebido, com Aceitar e Recusar.
4. "Do seu time": sugestões.

**Interações**

- Adicionar vira "Pedido enviado". Tocar de novo cancela.

**Estados**

- Busca sem resultado: "Ninguém com esse nome. Peça o código para a pessoa."

---

## 34. Perfil do amigo

![Perfil do amigo](../telas/png/34-perfil-do-amigo.png)

**Arquivos:** `telas/png/34-perfil-do-amigo.png`, `telas/html/34-perfil-do-amigo.html`

**Objetivo:** ver o progresso de alguém e chamar para jogar.

**De cima para baixo**

1. Orla, Voltar e mais opções.
2. Avatar, nome, time e nível.
3. Cafés, bairros e emblemas.
4. Emblemas de destaque.
5. "Chamar para a Dupla".

**Interações**

- Mais opções abre a tela 31.

**Atenção**

- Não mostra onde a pessoa está.

---

## 35. Dupla Dinâmica

![Dupla Dinâmica](../telas/png/35-dupla-dinamica.png)

**Arquivos:** `telas/png/35-dupla-dinamica.png`, `telas/html/35-dupla-dinamica.html`

**Objetivo:** combinar uma visita a dois.

**De cima para baixo**

1. Regra em uma frase.
2. "Com quem?" e "Em qual café?".
3. "Mandar convite".

**Interações**

- Aberta pela Ficha, já vem com o café. Aberta por um amigo, já vem com a pessoa.

**Estados**

- `35b-dupla-convite-enviado`: "Esperando" e o nome, com "Cancelar convite". Em Amigos, o botão vira "Esperando".

**Atenção**

- A regra (30 XP cada, mesmo café e mesmo dia) é proposta.

---

## 36. Detalhe do encontro

![Detalhe do encontro](../telas/png/36-encontro.png)

**Arquivos:** `telas/png/36-encontro.png`, `telas/html/36-encontro.html`

**Objetivo:** dar o que a pessoa precisa para decidir ir.

**De cima para baixo**

1. Imagem larga.
2. Nome, data, lugar e descrição.
3. Quem vai.
4. "Pôr na agenda" e "Participar".

**Interações**

- Participar vira "Você vai!" e soma a pessoa à lista.

**Atenção**

- Quem cria encontros não está definido.

---

## 37. Detalhe da oferta

![Detalhe da oferta](../telas/png/37-detalhe-da-oferta.png)

**Arquivos:** `telas/png/37-detalhe-da-oferta.png`, `telas/html/37-detalhe-da-oferta.html`

**Objetivo:** explicar a oferta antes da troca.

**De cima para baixo**

1. Imagem larga e saldo.
2. Parceiro e oferta.
3. "Como usar", em três passos.
4. "Trocar por 500 grãos".

**Interações**

- Trocar abre a confirmação.

**Estados**

- `37b-oferta-sem-saldo`: "Faltam 160 grãos para essa troca" no lugar do botão.

---

## 38. Confirmar troca

![Confirmar troca](../telas/png/38-confirmar-troca.png)

**Arquivos:** `telas/png/38-confirmar-troca.png`, `telas/html/38-confirmar-troca.html`

**Objetivo:** evitar troca por engano.

**De cima para baixo**

1. Folha com a oferta.
2. "Você tem" e "Depois da troca".
3. "Trocar 500 grãos" e "Agora não".

**Interações**

- Confirmar desconta os grãos e abre o cupom.

---

## 39. Cupom

![Cupom](../telas/png/39-cupom.png)

**Arquivos:** `telas/png/39-cupom.png`, `telas/html/39-cupom.html`

**Objetivo:** ser mostrado no balcão.

**De cima para baixo**

1. Bilhete com imagem, parceiro e oferta.
2. QR, código curto e validade.

**Interações**

- No app, quem marca o uso é o parceiro.

**Estados**

- `39b-cupom-usado`: QR apagado e carimbo "USADO".

**Atenção**

- "Simular uso no balcão" é só do protótipo.
- O QR e o código são de exemplo. Gere um por cupom, no servidor.
- Suba o brilho da tela enquanto o cupom estiver aberto.

---

## 40. Meus cupons

![Meus cupons](../telas/png/40-meus-cupons.png)

**Arquivos:** `telas/png/40-meus-cupons.png`, `telas/html/40-meus-cupons.html`

**Objetivo:** guardar os cupons.

**De cima para baixo**

1. Seletor "Para usar" e "Usados".
2. Lista de cupons.

**Interações**

- Tocar abre o cupom.

**Estados**

- Vazio: tela 56.
- Falta desenhar o cupom vencido. Sugestão: igual ao usado, com "VENCEU".

---

## 41. Editar perfil

![Editar perfil](../telas/png/41-editar-perfil.png)

**Arquivos:** `telas/png/41-editar-perfil.png`, `telas/html/41-editar-perfil.html`

**Objetivo:** mudar avatar, nome e time.

**De cima para baixo**

1. Avatar atual, grande.
2. Cinco avatares.
3. Nome, até 14 letras.
4. Time, com "Trocar".
5. "Salvar".

**Interações**

- Trocar abre a folha da tela 15b.

**Estados**

- Nome curto: "Escreva um nome com pelo menos 2 letras."

**Atenção**

- No protótipo, a mudança já vale antes de Salvar. No app, Voltar deve descartar.

---

## 42. Avisos

![Avisos](../telas/png/42-avisos.png)

**Arquivos:** `telas/png/42-avisos.png`, `telas/html/42-avisos.html`

**Objetivo:** reunir o que aconteceu.

**De cima para baixo**

1. Lista do mais novo para o mais antigo. Não lidos em `manteiga`, com ponto coral.
2. "Marcar tudo como lido".

**Interações**

- Cada aviso abre a tela do assunto.
- O botão de ajustes abre Configurações.

**Estados**

- Sem avisos: "Nada por aqui".

---

## 43. Configurações

![Configurações](../telas/png/43-configuracoes.png)

**Arquivos:** `telas/png/43-configuracoes.png`, `telas/html/43-configuracoes.html`, inteira em `telas/png-inteiras/43-configuracoes.png`

**Objetivo:** ajustar avisos, permissões e conta.

**De cima para baixo**

1. Avisos: missões, batalha e amigos.
2. Permissões: localização e câmera.
3. Conta: editar perfil, cupons, sobre e sair.
4. Apagar progresso e excluir conta, em `coral-fundo`.

**Interações**

- As chaves mudam na hora.

**Atenção**

- O grupo "Só no protótipo" não vai para o app.
- As permissões são do sistema: a chave deve abrir os ajustes do aparelho.
- Acrescente links para Termos, Política e ajuda.

---

## 44. Apagar progresso

![Apagar progresso](../telas/png/44-apagar-progresso.png)

**Arquivos:** `telas/png/44-apagar-progresso.png`, `telas/html/44-apagar-progresso.html`

**Objetivo:** confirmar antes de zerar.

**De cima para baixo**

1. O que é apagado e o que continua.
2. "Não dá para desfazer."
3. "Apagar progresso", em coral, e "Manter meu progresso".

**Interações**

- Apagar volta ao Mapa com tudo em zero.

---

## 45. Excluir conta

![Excluir conta](../telas/png/45-excluir-conta.png)

**Arquivos:** `telas/png/45-excluir-conta.png`, `telas/html/45-excluir-conta.html`

**Objetivo:** permitir a saída, como pedem as lojas e a LGPD.

**De cima para baixo**

1. O que será perdido, com os números da pessoa.
2. Caixa "Entendi que não dá para recuperar."
3. "Excluir minha conta" e "Manter a conta".

**Interações**

- O botão só funciona com a caixa marcada.

**Estados**

- `45b-excluir-conta-confirmada`: botão coral ativo.

---

## 46. Passaporte dos bairros

![Passaporte dos bairros](../telas/png/46-passaporte.png)

**Arquivos:** `telas/png/46-passaporte.png`, `telas/html/46-passaporte.html`, inteira em `telas/png-inteiras/46-passaporte.png`

**Objetivo:** mostrar a cidade já explorada.

**De cima para baixo**

1. Contagem "5 de 23 bairros".
2. Um cartão por bairro. Visitado: borda mostarda e "5 de 26". Por visitar: apagado, com o total.

**Interações**

- Tocar abre o mapa naquele bairro.

**Atenção**

- Oito bairros têm flâmula. Os outros 15 usam um pino.

---

## 47. Resultado da semana

![Resultado da semana](../telas/png/47-resultado-da-semana.png)

**Arquivos:** `telas/png/47-resultado-da-semana.png`, `telas/html/47-resultado-da-semana.html`

**Objetivo:** fechar a batalha e abrir a próxima.

**De cima para baixo**

1. "Seu time venceu!" ou o nome do vencedor.
2. Pódio com três flâmulas.
3. A parte da pessoa: check-ins e pontos.
4. "Ver a batalha nova" e "Compartilhar".

**Interações**

- Aberta por um aviso, na segunda-feira, ou pelo link da Batalha.

**Atenção**

- Placar de exemplo.
- Não há prêmio definido para o time vencedor.

---

## 48. Informar problema

![Informar problema](../telas/png/48-informar-problema.png)

**Arquivos:** `telas/png/48-informar-problema.png`, `telas/html/48-informar-problema.html`

**Objetivo:** corrigir a lista com ajuda das pessoas.

**De cima para baixo**

1. Folha "O que está errado?" e o café.
2. Fechou de vez, mudou de endereço, nome ou bairro errado, não é uma cafeteria.
3. "Enviar aviso".

**Interações**

- Enviar agradece e fecha.

**Atenção**

- Alguém precisa receber e conferir esses avisos.

---

## 49. Compartilhar

![Compartilhar](../telas/png/49-compartilhar.png)

**Arquivos:** `telas/png/49-compartilhar.png`, `telas/html/49-compartilhar.html`

**Objetivo:** gerar um cartão bonito para outros apps.

**De cima para baixo**

1. Cartão com logo, imagem, título e texto.
2. "Escolher app", "Copiar link" e "Salvar".

**Interações**

- Serve para nível, emblema, café, perfil e resultado da semana.

**Atenção**

- Escolher app abre o compartilhamento do sistema.
- O link precisa de uma página na web, ainda não desenhada.

---

## 50. Carregando

![Carregando](../telas/png/50-carregando.png)

**Arquivos:** `telas/png/50-carregando.png`, `telas/html/50-carregando.html`, inteira em `telas/png-inteiras/50-carregando.png`

**Objetivo:** mostrar que a lista está vindo.

**De cima para baixo**

1. Topo, busca e filtros normais.
2. Cinco cartões vazios que pulsam a cada 1,1 s.

**Interações**

- Some quando a lista chega.

**Atenção**

- Use o mesmo padrão nas outras telas. Só mostre depois de 300 ms.

---

## 51. Erro ao carregar

![Erro ao carregar](../telas/png/51-erro-ao-carregar.png)

**Arquivos:** `telas/png/51-erro-ao-carregar.png`, `telas/html/51-erro-ao-carregar.html`

**Objetivo:** explicar e deixar tentar de novo.

**De cima para baixo**

1. Xícara, "Derramou café na lista" e "Algo falhou do nosso lado. Seu progresso está guardado."
2. "Tentar de novo".

**Interações**

- Tentar de novo volta ao carregamento.

---

## 52. Sem internet

![Sem internet](../telas/png/52-sem-internet.png)

**Arquivos:** `telas/png/52-sem-internet.png`, `telas/html/52-sem-internet.html`

**Objetivo:** dizer o que ainda funciona.

**De cima para baixo**

1. "O café esfriou: sem internet".
2. "O mapa, a lista de cafés e as suas missões continuam funcionando."

**Interações**

- Vale para Comunidade. Mapa e Cafés seguem abertos, com uma faixa azul.

**Atenção**

- O texto promete mapa, lista e missões sem internet: guarde esses dados no aparelho.

---

## 53. Emblemas de quem está começando

![Emblemas de quem está começando](../telas/png/53-emblemas-no-comeco.png)

**Arquivos:** `telas/png/53-emblemas-no-comeco.png`, `telas/html/53-emblemas-no-comeco.html`, inteira em `telas/png-inteiras/53-emblemas-no-comeco.png`

**Objetivo:** apontar o primeiro passo.

**De cima para baixo**

1. "O primeiro está a um gole", com "Escolher um café".
2. Os oito emblemas bloqueados.

**Interações**

- Escolher um café abre o Mapa.

---

## 54. Amigos vazio

![Amigos vazio](../telas/png/54-amigos-vazio.png)

**Arquivos:** `telas/png/54-amigos-vazio.png`, `telas/html/54-amigos-vazio.html`

**Objetivo:** convidar a trazer alguém.

**De cima para baixo**

1. "Adicionar amigos".
2. "Café bom é com companhia".

**Interações**

- O botão abre a tela 33.

---

## 55. Feed vazio

![Feed vazio](../telas/png/55-feed-vazio.png)

**Arquivos:** `telas/png/55-feed-vazio.png`, `telas/html/55-feed-vazio.html`, inteira em `telas/png-inteiras/55-feed-vazio.png`

**Objetivo:** explicar o que vai aparecer ali.

**De cima para baixo**

1. Só "Publicar", sem stories.
2. "A mesa está vazia" e "Adicionar amigos".
3. Encontro de bairro.

**Interações**

- O botão abre a tela 33.

---

## 56. Meus cupons vazio

![Meus cupons vazio](../telas/png/56-meus-cupons-vazio.png)

**Arquivos:** `telas/png/56-meus-cupons-vazio.png`, `telas/html/56-meus-cupons-vazio.html`

**Objetivo:** levar às recompensas.

**De cima para baixo**

1. Presente, "Nenhum cupom ainda" e "Junte grãos e troque por um café."

**Interações**

- Ver recompensas abre a tela 17.
