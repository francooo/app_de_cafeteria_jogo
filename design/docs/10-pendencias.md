# 10. Pendências

## Decisões do dono do produto

| # | Pergunta | Por que importa |
|---|---|---|
| 1 | Qual tecnologia: React Native com Expo, Flutter, nativo ou web instalável? | Define todo o projeto. `tokens.ts` já atende React Native |
| 2 | O check-in também deve somar pontos para o time da pessoa? | Hoje os pontos vão só para o bairro do café, e escolher um time quase não tem efeito |
| 3 | O mapa usa a imagem ilustrada ou uma biblioteca de mapas? | Veja as opções em `06-mapa.md` |
| 4 | Como se ganham grãos, e qual a relação com o XP? | Recompensas depende disso. Não há regra |
| 5 | O que entra na primeira versão? | Comunidade, Recompensas e Dupla Dinâmica dependem de contas e parcerias |
| 6 | Como validar a presença: GPS, QR ou os dois? | As telas aceitam os dois. O QR exige material em cada café, e GPS sozinho é mais fácil de burlar |
| 7 | Dá para olhar o mapa sem conta? | Hoje o app pede conta logo no início |
| 8 | Quem modera publicações e denúncias? | Sem isso, a Comunidade não deve ir ao ar |
| 9 | Haverá foto do celular nas publicações? | Hoje só há ilustrações prontas |
| 10 | O time vencedor da semana ganha algo? | A tela 47 só comemora |

**Sugestão para a primeira versão:** Mapa, Cafés, Ficha, check-in por GPS, Missões, Emblemas, Batalha e Perfil. Comunidade e Recompensas depois.

## Regras propostas no desenho, a confirmar

As telas 19 a 56 precisaram de valores que ninguém havia definido. Trate como proposta:

| Regra | Valor usado | Telas |
|---|---|---|
| Entrada | Código de 6 números no e-mail, sem senha | 19 e 20 |
| Distância máxima do check-in | 100 m | 24 |
| Check-in sem internet | Guardado e contado pelo horário da visita | 26 |
| Dupla Dinâmica | 30 XP cada, no mesmo café e no mesmo dia | 35 |
| Validade do convite | Até domingo | 35b |
| Validade do cupom | 7 dias, um uso | 37 e 39 |
| Publicação e comentário | 180 e 140 letras | 29 e 30 |

## O que ficou de fora

- Modo escuro.
- Painel do lojista, para ler cupons e criar ofertas.
- Painel de moderação e de correção da lista.
- Criação de encontros.
- Página da web para os links compartilhados.
- Versões para tablet e tela deitada.
- Cupom vencido e convite de dupla recusado: há sugestão em `04-telas.md` para o primeiro.

Não invente essas telas em silêncio: proponha com os componentes existentes e peça aprovação.

## Antes de publicar

- Conferir se os cafés da lista estão abertos, começando pelo Bom Fim (26).
- Refazer o ícone do app em 1024×1024 e, se possível, o logo em vetor.
- Confirmar os direitos de uso das artes.
- Preparar política de privacidade: o app usa local, câmera e dados pessoais (LGPD).
