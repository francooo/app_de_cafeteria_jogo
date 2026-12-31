# 9. Acessibilidade e critérios de aceite

## Acessibilidade

- Alvo de toque de 44 ou mais, com 48 como padrão.
- Texto com contraste de 4,5:1 ou mais. Os pares aprovados estão em `02-fundamentos.md`.
- Estado nunca só por cor: visitado tem o certo, concluído tem a palavra, o time tem o selo.
- Botão só com ícone precisa de nome para leitor de tela: "Voltar", "Aproximar", "Limpar busca", "Fechar".
- Ilustração decorativa fica fora do leitor de tela. O logo é lido como "Bah, Café!".
- O mapa indica a aba Cafés como alternativa em texto.
- Avisos são anunciados sem tirar o foco. Folhas prendem o foco e o devolvem ao fechar.
- Respeite a redução de movimento.
- Teste com a letra do sistema aumentada: os cartões crescem, o texto não é cortado.

## Critérios de aceite

**Visual**

- [ ] Cada tela confere com `telas/png/`, em 390×844.
- [ ] Nenhuma cor, letra ou canto fora de `tokens/`, exceto os valores citados em `docs/`.
- [ ] Funciona em 360 de largura, em telas grandes e com recorte de câmera.
- [ ] Nada importante atrás da barra de abas ou do sistema.

**Comportamento**

- [ ] A busca "cafe angelica" encontra "Café Angélica".
- [ ] Dois check-ins no mesmo café e dia: o segundo é recusado.
- [ ] O caso da tela 10 soma 198 XP.
- [ ] Missão diária zera à meia-noite e semanal na segunda, em `America/Sao_Paulo`.
- [ ] Missão e emblema pagam uma vez só, mesmo com toque repetido ou internet instável.
- [ ] Sem internet, o check-in fica guardado, entra uma vez só e usa o horário da visita.
- [ ] Câmera e localização negadas não travam o app.
- [ ] Nível e emblemas novos aparecem depois da tela 10, nessa ordem, sem repetir.
- [ ] Um cupom não pode ser usado duas vezes.
- [ ] Pessoa bloqueada some do Feed e dos Amigos.
- [ ] Excluir a conta apaga mesmo os dados no servidor.
- [ ] O mapa responde bem com os 623 cafés em aparelho simples.

**Conteúdo**

- [ ] Créditos do OpenStreetMap e da Overture Maps visíveis.
- [ ] Nenhum dado de `exemplos-ficticios.json` em produção.
- [ ] Nenhum botão de teste do protótipo: "Simular leitura", "Testar outras situações", "Simular uso no balcão" e o grupo "Só no protótipo".
- [ ] Nenhum café real apresentado como parceiro sem acordo.
