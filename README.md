# Bah, Café!

App em formato de jogo para explorar as cafeterias de Porto Alegre.

| Pasta | O que é |
|---|---|
| `apps/mobile` | App Android e iOS (Expo) |
| `apps/api` | API (Hono, na Vercel) |
| `design` | Documentação, tokens, ícones, imagens e dados do handoff |

As imagens das telas (`telas/`) ficam só nos dois zips do handoff.

## Rodar

```
pnpm install
pnpm api     # http://localhost:8787/v1/saude
pnpm app     # abre o Expo
pnpm tipos && pnpm teste
```

## Gerar o APK

Em **Actions > Android (APK) > Run workflow**, ou enviando uma tag `v*`. O arquivo sai em **Releases**.

GitHub Secrets:

| Nome | Uso |
|---|---|
| `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_SENHA` | Assinar o APK (alias `bahcafe`) |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Publicar a API. Na Vercel, Root Directory = `apps/api` |

Guarde uma cópia da keystore fora do repositório. Sem ela, ninguém consegue atualizar o app já instalado.

O repositório é público: segredos ficam só em `.env.local`, na Vercel e nos GitHub Secrets.

## Créditos

Cafeterias: © Overture Maps. Ruas, bairros e parques: © OpenStreetMap contributors (ODbL).
