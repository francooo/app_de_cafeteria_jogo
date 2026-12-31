# Bah, Café!

App em formato de jogo para explorar as cafeterias de Porto Alegre.

| Pasta | O que é |
|---|---|
| `apps/mobile` | App Android e iOS (Expo) |
| `apps/api` | API (Hono, na Vercel) |
| `packages/regras` | Regras do jogo, com testes |
| `design` | Documentação, tokens, ícones, imagens e dados do handoff |

As imagens das telas (`telas/`) ficam só nos dois zips do handoff.

## Rodar

```
pnpm install
pnpm api     # http://localhost:8787/v1/saude
pnpm app     # abre o Expo
pnpm tipos && pnpm teste
```

## Banco

Com o `.env.local` preenchido:

```
pnpm --filter @bah/api db:migrar   # cria ou atualiza as tabelas
pnpm --filter @bah/api db:cafes    # carrega os 623 cafés; pode repetir
```

Ao mudar `apps/api/src/db/schema.ts`, rode `db:gerar` e envie a migração junto.

## Gerar o APK

Em **Actions > Android (APK) > Run workflow**, ou enviando uma tag `v*`. O arquivo sai em **Releases**.

GitHub Secrets:

| Nome | Uso |
|---|---|
| `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_SENHA` | Assinar o APK (alias `bahcafe`) |
| `DATABASE_URL_DIRETA` | Atualizar as tabelas a cada mudança na `main` |

A Vercel publica a API sozinha, com Root Directory = `apps/api` e as variáveis `DATABASE_URL`, `RESPONSAVEL_NOME` e `RESPONSAVEL_EMAIL`. As duas últimas aparecem em `/termos` e `/privacidade`; sem elas, as páginas não são publicadas.

Guarde uma cópia da keystore fora do repositório. Sem ela, ninguém consegue atualizar o app já instalado.

O repositório é público: segredos ficam só em `.env.local`, na Vercel e nos GitHub Secrets.

## Créditos

Cafeterias: © Overture Maps. Ruas, bairros e parques: © OpenStreetMap contributors (ODbL).
