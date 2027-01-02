#!/usr/bin/env bash
# Monta a API como a Vercel monta e confere se o pacote responde sozinho, fora do repositório.
# Uso (Linux, na raiz do projeto, com as dependências instaladas): scripts/provar-vercel.sh
set -euo pipefail
mkdir -p .vercel
# Ids de mentira: a montagem é local e não acessa nenhum projeto.
[ -f .vercel/project.json ] || echo '{"projectId":"prj_local","orgId":"team_local","settings":{"framework":"hono","rootDirectory":"apps/api","nodeVersion":"24.x"}}' > .vercel/project.json
VERCEL_TELEMETRY_DISABLED=1 npx --yes vercel@69.11.1 build --yes --token none

config=$(find . -path '*/.vercel/output/functions/*' -name .vc-config.json -not -path './node_modules/*' | head -1)
[ -n "$config" ] || { echo 'A montagem não gerou a função.'; exit 1; }
fora=$(mktemp -d)
cp -R "$(dirname "$config")/." "$fora/"
# Arquivos que a montagem só aponta, em vez de copiar.
node - "$config" "$fora" <<'JS'
const { cpSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const [, , config, fora] = process.argv;
const mapa = JSON.parse(readFileSync(config, 'utf8')).filePathMap ?? {};
for (const [destino, origem] of Object.entries(mapa)) cpSync(origem, join(fora, destino), { recursive: true, verbatimSymlinks: true });
console.log('arquivos apontados:', Object.keys(mapa).length);
JS
cd "$fora"
cat > provar.mjs <<'JS'
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { handler } = JSON.parse(readFileSync('.vc-config.json', 'utf8'));
console.log('entrada:', handler);
const modulo = await import(pathToFileURL(handler).href);
const app = modulo.default?.default ?? modulo.default;
const casos = [['/v1/saude', 200], ['/v1/eu/progresso', 401], ['/v1/batalha', 401], ['/v1/falhas', 404], ['/termos', 503], ['/v1/nada', 404]];
for (const [caminho, esperado] of casos) {
  const { status } = await app.fetch(new Request('http://local' + caminho));
  console.log(caminho, status);
  if (status !== esperado) throw new Error(caminho + ' deveria responder ' + esperado);
}
process.exit(0);
JS
env -u DATABASE_URL -u RESPONSAVEL_NOME -u RESPONSAVEL_EMAIL node provar.mjs
