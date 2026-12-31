# 7. Dados

## `dados/cafeterias.json`

623 itens:

```json
{ "id": "05908195", "nome": "18 Café", "bairro": "Auxiliadora", "endereco": "Avenida Mariland, 450", "longitude": -51.19264, "latitude": -30.0185 }
```

- `id` é um código curto vindo da coleta. `endereco` é `null` em 9 cafés.
- `bairro` traz 67 dos 94 bairros oficiais e o Aeroporto. O pacote original trazia 20 bairros e 3 regiões; `scripts/mapa/preparar.mjs` trocou as regiões pelo bairro do OpenStreetMap.
- Não há foto, horário, telefone, avaliação nem cardápio.
- Não é um censo. Pode haver locais fechados, padarias e lancherias. Nada foi conferido no local.
- Há nomes repetidos (redes e homônimos): identifique sempre pelo `id`.

## `dados/contornos.geojson`

Contornos de 20 bairros, 2 parques (Redenção e Parcão) e da cidade. O campo `tipo` diz qual é.

## `dados/regras-do-jogo.json`

XP, níveis, missões, emblemas e batalha.

## `dados/exemplos-ficticios.json`

Pessoas, ofertas e placar inventados. **Não use em produção.**

## Licenças

| Dado | Fonte | Licença |
|---|---|---|
| Cafeterias | Overture Maps, versão de 16/12/2026 | CDLA-Permissive-2.0 e Apache-2.0 |
| Ruas, bairros, parques e cidade | © OpenStreetMap contributors | ODbL 1.0 |

O crédito precisa ficar visível no mapa e na folha Sobre. A ODbL também tem regras para distribuir bases derivadas: vale confirmar com quem entende antes de publicar.

## Sugestão de entidades

Ponto de partida, não requisito.

| Entidade | Campos principais |
|---|---|
| Pessoa | id, nome, avatar, time, xp |
| Café | id, nome, bairro, endereço, posição, ativo |
| Check-in | id, pessoa, café, data e hora, método (QR ou GPS), xp, pontos |
| Missão paga | pessoa, missão, período |
| Emblema ganho | pessoa, emblema, data |
| Pontos da semana | bairro, semana, total |
| Amizade | duas pessoas, situação, data |
| Dupla | quem convidou, convidado, café, situação, validade |
| Publicação e comentário | autor, texto, café, ilustração, data, situação na moderação |
| Denúncia e bloqueio | autor, alvo, motivo, data |
| Oferta e cupom | parceiro, custo em grãos, código, validade, data de uso |
| Aviso | pessoa, tipo, destino, lido |
| Problema no café | café, motivo, autor, situação |
