# 1. Visão geral

## O produto

Jogo de exploração urbana sobre cafeterias reais de Porto Alegre. O ciclo é: ver o mapa, escolher um café, fazer check-in, ganhar XP, avançar em missões e emblemas, voltar ao mapa.

O nome é sempre **Bah, Café!**, com vírgula e exclamação.

## Navegação

Cinco abas fixas embaixo: **Mapa, Cafés, Missões, Batalha, Comunidade**. Os números são os das telas em `04-telas.md`.

```
PRIMEIRO ACESSO
1 Boas-vindas ─► 19 Entrar ─► 20 Código ─► 2 Escolha do bairro ─► 21 Localização ─► 3 Mapa
QUEM JÁ TEM CONTA
1 Boas-vindas ─► 19 Entrar ─► 20 Código ─► 3 Mapa

CHECK-IN
8 Ficha ─► 23 Câmera (só na primeira vez) ─► 9 Check-in ─► 10 Presença confirmada
              9 pode levar a:  24 Longe do café
                               25 QR de outro café
                               26 Visita guardada (sem internet) ─► 3 Mapa, com faixa "Enviar" ─► 10
10 Presença confirmada ─► 27 Subiu de nível (se subiu) ─► 28 Emblema novo (um por emblema)
              ─► 17 Recompensas ou 3 Mapa, conforme o botão tocado na tela 10

ABAS
3 Mapa ─► 4 Café selecionado ─► 8 Ficha      | pílula ─► 6 Filtro | perfil ─► 18 | sem GPS: 22
5 Cafés ─► 8 Ficha ─► 48 Informar problema   | busca vazia: 7 | 50 Carregando | 51 Erro
11/12 Missões ─► 3 Mapa
15 Batalha ─► 5 Cafés do bairro | trocar time (15b) | 47 Resultado da semana
16 Comunidade ─► 29 Nova publicação | 30 Comentários | 31 Denunciar | 32 Story | 36 Encontro
              ─► Amigos ─► 33 Adicionar | 34 Perfil do amigo ─► 35 Dupla Dinâmica
              sem internet: 52 | vazias: 54 e 55

18 PERFIL
 ├─ 41 Editar perfil
 ├─ 42 Avisos ─► 33, 34, 47, 11 ou 13, conforme o aviso
 ├─ 43 Configurações ─► 41 | 40 | Sobre (18b) | 44 Apagar progresso | 45 Excluir conta | Sair ─► 1
 ├─ 46 Passaporte ─► 3 Mapa, no bairro
 ├─ 13 Emblemas ─► 14 Detalhe ─► 49 Compartilhar
 └─ 17 Recompensas ─► 37 Oferta ─► 38 Confirmar ─► 39 Cupom ─► 40 Meus cupons
```

- Emblemas, Recompensas e Perfil mostram a barra de abas, mas nenhuma aba fica ativa. A Ficha mantém Cafés ativa.
- Das telas 19 a 56, só têm barra as que são estados de uma aba: 22, 31, 48 a 55.
- Voltar retorna à tela anterior. Trocar de aba limpa esse histórico.
- O login é por código no e-mail, sem senha. Por isso não existe tela de recuperação.

## O que é real e o que é exemplo

| Item | Situação no protótipo |
|---|---|
| 623 cafeterias, endereços e posições | Reais, da Overture Maps. Não conferidas no local |
| Ruas, bairros e parques do mapa | Reais, do OpenStreetMap |
| Prédios, casas e árvores do mapa | Decorativos |
| Fotos dos cafés | Ilustrações genéricas, não retratam o lugar |
| XP, níveis, missões e emblemas | Regras prontas em `dados/regras-do-jogo.json` |
| Login, GPS, câmera, QR e internet | Simulados |
| Pontos dos outros jogadores | Inventados |
| Amigos, publicações, stories, Dupla Dinâmica | Inventados |
| Recompensas, parceiros e grãos | Inventados |
| Cartão "Semana do Café Especial" | Inventado |

O app não tem vínculo com as cafeterias listadas. Não mostre um café real como parceiro sem acordo.

## Tela de base

390×844. Os primeiros 44px ficam livres para a barra do sistema: não desenhe relógio, bateria ou sinal. Embaixo, a barra de abas já reserva 21px para o gesto do sistema. Em outros aparelhos, use as áreas seguras reais.
