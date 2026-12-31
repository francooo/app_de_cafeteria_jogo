# 5. Regras do jogo

Versão para máquina: `dados/regras-do-jogo.json`.

## Check-in

- Um por café por dia. Cafés diferentes no mesmo dia: sem limite.
- Primeira visita: 25 XP. Nova visita ao mesmo café, em outro dia: 10 XP.
- No bairro líder: 50% a mais, arredondado (25 vira 38, 10 vira 15). O líder é o de **antes** do check-in.
- Sempre 25 pontos para o bairro do café, sem bônus.

## Ordem do cálculo

1. Recusar se já houve check-in hoje nesse café.
2. Calcular o XP da visita e o bônus.
3. Registrar o check-in e somar os pontos do bairro.
4. Conferir as missões. Pagar cada uma só uma vez por período.
5. Conferir os emblemas. Pagar 50 XP por emblema novo.
6. Recalcular o nível.

Faça esse cálculo no servidor, em uma única transação. O app só mostra o resultado.

**Exemplo.** Pessoa com 720 XP visita pela primeira vez um café do Bom Fim, bairro líder, às 9h, tendo ido a outro café a menos de 1 km na mesma semana: 25 + 13 + 40 (Expresso matinal) + 40 (Explorador) + 80 (Rota do bairro) = **198 XP**. Total: 918. É o caso da tela 10.

## Níveis

`nível = 1 + piso(raiz(XP / 60))`

| Nível | 2 | 3 | 4 | 5 | 10 |
|---|---|---|---|---|---|
| XP mínimo | 60 | 240 | 540 | 960 | 4.860 |

A barra mostra o XP total sobre o XP do próximo nível (720/960 = 75%), e não o avanço dentro do nível.

## Missões

| Missão | Período | Meta | XP |
|---|---|---|---|
| Expresso matinal | Diária | 1 check-in antes das 10h | 40 |
| Explorador | Diária | 1 café nunca visitado | 40 |
| Rota do bairro | Semanal | 2 cafés a até 1 km um do outro | 80 |
| Pé na estrada | Semanal | 3 bairros | 120 |
| Freguês da casa | Semanal | O mesmo café em 2 dias da semana | 60 |

- Diárias renovam à meia-noite, e semanais, na segunda-feira.
- Em Pé na estrada, vale o bairro oficial de cada café. O aeroporto conta como um bairro. (O pacote original juntava os bairros de fora do centro em Zona Norte, Leste e Sul.)
- Use o fuso `America/Sao_Paulo` e a hora do servidor.

## Emblemas

| Emblema | Como conquistar |
|---|---|
| Primeiro gole | Primeiro check-in |
| Explorador do Bom Fim | 5 cafés no Bom Fim |
| Madrugador | Check-in antes das 8h |
| Lenda da Cidade Baixa | 5 cafés na Cidade Baixa |
| Alma do Centro | 8 cafés no Centro Histórico |
| Domingo de Brique | Check-in num domingo, no Bom Fim ou na Farroupilha |
| Volta à cidade | Check-in em 8 bairros |
| Cafezeiro de carteirinha | 25 cafés diferentes |

São permanentes e não contam repetição do mesmo café.

## Batalha

- Disputa semanal entre Bom Fim, Cidade Baixa, Centro Histórico, Moinhos de Vento, Auxiliadora, Rio Branco, Menino Deus e São Geraldo.
- Os pontos vão para o bairro do café. O time escolhido só muda o destaque no placar.
- Check-in em outro bairro dá XP, mas não aparece no placar.

## Diferença conhecida no protótipo

Ele guarda missão semanal paga sem a data da semana, porque simula um dia só. No app, a chave precisa incluir o período.
