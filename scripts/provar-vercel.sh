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
cd "$fora"
cat > provar.mjs <<'JS'
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { handler } = JSON.parse(readFileSync('.vc-config.json', 'utf8'));
console.log('entrada:', handler);
const modulo = await import(pathToFileURL(handler).href);
const app = modulo.default?.default ?? modulo.default;
const casos = [['/v1/saude', 200], ['/v1/eu/progresso', 401], ['/v1/nada', 404]];
for (const [caminho, esperado] of casos) {
  const { status } = await app.fetch(new Request('http://local' + caminho));
  console.log(caminho, status);
  if (status !== esperado) throw new Error(caminho + ' deveria responder ' + esperado);
}
process.exit(0);
JS
env -u DATABASE_URL node provar.mjs
