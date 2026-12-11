#!/usr/bin/env bash
# Sobe tudo para desenvolver no GitHub Codespaces (ou em qualquer devcontainer):
# banco Supabase local, .env.local, dados iniciais e o servidor em http://localhost:3000.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "▶ Subindo o Supabase local (primeira vez pode levar alguns minutos)…"
npx supabase start -x studio,imgproxy,logflare,vector,supavisor,edge-runtime,storage-api,mailpit,postgres-meta >/dev/null || true

# Espera o banco ficar pronto (depois de reiniciar o ambiente ele pode demorar um pouco).
STATUS_JSON=""
for _ in $(seq 1 90); do
  if STATUS_JSON="$(npx supabase status -o json 2>/dev/null)"; then break; fi
  STATUS_JSON=""
  sleep 2
done
if [ -z "$STATUS_JSON" ]; then
  echo "✖ O Supabase não respondeu. Rode 'npx supabase start' para ver o erro." >&2
  exit 1
fi
ler() { node -e "const s=JSON.parse(process.argv[1]);process.stdout.write(s[process.argv[2]]||'')" "$STATUS_JSON" "$1"; }
API_URL="$(ler API_URL)"
ANON_KEY="$(ler ANON_KEY)"
SERVICE_KEY="$(ler SERVICE_ROLE_KEY)"

# No Codespaces, o navegador acessa o Supabase através do próprio app (/supabase).
if [ -n "${CODESPACE_NAME:-}" ]; then
  URL_APP="https://${CODESPACE_NAME}-3000.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"
else
  URL_APP="http://localhost:3000"
fi

if [ ! -f .env.local ]; then
  echo "▶ Criando .env.local (só para este ambiente; nunca vai para o Git)…"
  cat > .env.local <<ENV
NEXT_PUBLIC_SUPABASE_URL=${URL_APP}/supabase
SUPABASE_URL_INTERNA=${API_URL}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${ANON_KEY}
SUPABASE_SERVICE_ROLE_KEY=${SERVICE_KEY}
CRON_SECRET=$(node -e "console.log(require('crypto').randomBytes(24).toString('hex'))")
# Permite testar os avisos sem estar na praia (só desenvolvimento).
NEXT_PUBLIC_REPORTE_IGNORAR_DISTANCIA=true
ENV
fi

if [ ! -f supabase/.temp/banco-pronto ]; then
  echo "▶ Criando o banco com as praias…"
  npx supabase db reset >/dev/null
  npm run --silent admin:criar -- admin@marola.local "marola123" || true
  npm run --silent ingerir || npm run --silent dev:previsao-exemplo || true
  mkdir -p supabase/.temp && touch supabase/.temp/banco-pronto
fi

# Fotos curadas das praias (idempotente; só insere as novas). Aplica migrations pendentes antes.
npx supabase migration up >/dev/null 2>&1 || true
npm run --silent fotos:importar || true

# Estacionamentos do OpenStreetMap: importa uma vez (o Overpass às vezes fica fora do ar;
# nesse caso tenta de novo no próximo início).
if [ ! -f supabase/.temp/estacionamentos-importados ]; then
  echo "▶ Importando estacionamentos do OpenStreetMap…"
  if npm run --silent ingerir -- estacionamentos; then
    touch supabase/.temp/estacionamentos-importados
  fi
fi

if ! curl -s -o /dev/null http://localhost:3000; then
  echo "▶ Iniciando o app…"
  nohup npm run dev >/tmp/marola-dev.log 2>&1 &
  for _ in $(seq 1 60); do curl -s -o /dev/null http://localhost:3000 && break; sleep 1; done
fi

cat <<MSG

✅ Marola rodando!
   App:    ${URL_APP}
           (Ctrl+clique no link para abrir numa aba do navegador; o "Navegador Simples"
            do VS Code não abre portas privadas)
   Admin:  ${URL_APP}/admin   (admin@marola.local / marola123)
   Logs:   tail -f /tmp/marola-dev.log
   Ao vivo (puxa alterações a cada 10 s): npm run ao-vivo
MSG
