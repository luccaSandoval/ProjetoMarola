#!/usr/bin/env bash
# Puxa as alterações da branch atual a cada 10 s. Com o `npm run dev` rodando, o navegador
# atualiza sozinho: é assim que você acompanha "ao vivo" mudanças feitas por outra pessoa.
set -u
cd "$(dirname "$0")/.."
BRANCH="$(git rev-parse --abbrev-ref HEAD)"
echo "Acompanhando origin/${BRANCH} (Ctrl+C para parar)…"
while true; do
  ANTES="$(git rev-parse HEAD)"
  git pull --ff-only --quiet origin "$BRANCH" 2>/dev/null || echo "⚠ não deu para atualizar (alterações locais?)"
  DEPOIS="$(git rev-parse HEAD)"
  if [ "$ANTES" != "$DEPOIS" ]; then
    echo "[$(date +%H:%M:%S)] ✔ atualizado: $(git log -1 --format=%s)"
    # Se mudou dependência ou banco, aplica também.
    if git diff --name-only "$ANTES" "$DEPOIS" | grep -q '^package-lock.json$'; then npm ci --silent; fi
    if git diff --name-only "$ANTES" "$DEPOIS" | grep -q '^supabase/migrations/'; then npx supabase migration up; fi
  fi
  sleep 10
done
