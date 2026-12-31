# Marola — qual praia hoje? 🌊

Web app (PWA, mobile-first) que responde **"qual praia de Ubatuba está boa hoje para mim?"**,
cruzando previsão do mar, balneabilidade, lotação estimada e estacionamento com um motor de
recomendação de regras transparentes.

> Nome e identidade visual provisórios.

## Sumário

- [Stack](#stack)
- [Como rodar localmente](#como-rodar-localmente)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Como contribuir (branches e commits)](#como-contribuir)
- [Deploy](#deploy)

## Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript + Tailwind CSS
- [Supabase](https://supabase.com) (Postgres, Auth, Realtime)
- Leaflet + MapLibre (mapa OpenFreeMap / OpenStreetMap)
- Vitest (testes), ESLint + Prettier, GitHub Actions (CI)

## Rodar sem instalar nada (GitHub Codespaces)

Funciona só com o navegador, inclusive em computador corporativo:

1. No GitHub, abra o repositório → botão verde **Code** → aba **Codespaces** →
   **Create codespace on develop**.
2. Espere a configuração automática (na primeira vez leva alguns minutos). O script
   `.devcontainer/iniciar.sh` sobe o banco local, cria o `.env.local`, carrega as praias e inicia
   o app.
3. O app abre sozinho (ou vá na aba **Portas** → porta **3000** → ícone do globo).
   Admin: `/admin` com `admin@marola.local` / `marola123` (só desse ambiente de teste).

**Acompanhar alterações ao vivo:** no terminal do Codespace, rode `npm run ao-vivo`. Ele puxa as
alterações da branch a cada 10 s, e o navegador atualiza sozinho.

O plano gratuito do GitHub inclui horas de Codespaces por mês. **Pare o codespace quando não estiver
usando** (github.com/codespaces → ⋯ → Stop) para não gastar as horas.

## Como rodar localmente

Pré-requisitos: **Node.js 22+** e npm.

```bash
git clone https://github.com/luccaSandoval/ProjetoMarola.git
cd ProjetoMarola
npm install
cp .env.example .env.local   # preencha as chaves
npm run dev
```

Abra http://localhost:3000.

### Banco de dados (Supabase)

As migrations ficam em `supabase/migrations/` e o seed em `supabase/seed.sql`.

**Opção A — Supabase na nuvem, plano gratuito (recomendado, não precisa de Docker):**

1. Crie um projeto em https://supabase.com/dashboard.
2. Em _Project Settings → API_, copie a URL, a `anon key` e a `service_role key` para o `.env.local`.
3. Vincule o projeto e aplique migrations + seed:

   ```bash
   npx supabase login
   npx supabase link --project-ref SEU_PROJECT_REF
   npx supabase db push --include-seed
   ```

4. Em _Authentication → Sign In / Providers_, habilite **Anonymous sign-ins** (usado nos reportes).

**Opção B — Supabase 100% local:** requer Docker.

```bash
npx supabase start      # sobe o stack local e mostra URL e chaves
npm run db:reset        # recria o banco com migrations + seed
```

Use a URL `http://127.0.0.1:54321` e as chaves exibidas pelo `supabase start` no `.env.local`.

### Criar o primeiro administrador

```bash
npm run admin:criar -- voce@exemplo.com "uma-senha-forte"
```

Depois acesse http://localhost:3000/admin.

## Dados públicos (ingestão)

O app **nunca** chama APIs externas a cada acesso: os dados ficam em cache no banco. Quando a
previsão guardada passa de 2 horas, o próprio servidor a atualiza depois de responder; se ela
nem cobre a hora atual (banco novo ou parado há dias), a página espera a busca (até 12 s). Isso
pode ser desligado com `MAROLA_ATUALIZAR_SOZINHO=false`.

```bash
npm run ingerir                      # mar/tempo + balneabilidade, uma vez
npm run ingerir -- estacionamentos   # seed de estacionamentos do OpenStreetMap
npm run ingerir:agendado             # deixa rodando: mar/tempo a cada 2h, balneabilidade a cada 12h
```

Também há uma rota HTTP para usar com qualquer cron:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/todas
```

O histórico das execuções aparece em `/admin/dados`. Detalhes, licenças e limitações de cada
fonte estão em [`docs/fontes-de-dados.md`](docs/fontes-de-dados.md).

## Motor de recomendação

A nota é calculada e exibida de 0 a 10 (`src/lib/apresentacao.ts` formata e define as faixas de cor).

Regras transparentes em [`src/lib/motor`](src/lib/motor/index.ts). Os pesos ficam em
[`src/config/motor.ts`](src/config/motor.ts) e podem ser sobrescritos pelo banco
(`config_motor`). Resumo das regras:

- **Exposição ao swell:** fração do swell que chega à praia = geometria (orientação da praia ×
  direção do swell) × nível de abrigo, ou o ajuste manual por direção feito no admin.
- **Família:** penaliza onda efetiva acima de 0,4 m, estacionamento cheio e água imprópria;
  bônus por estrutura.
- **Surf:** pontua o tamanho da onda efetiva (ideal 0,8–2 m), período, vento terral/maral.
- **Sossego:** penaliza lotação estimada da praia e do estacionamento.
- **Snorkel:** quer mar liso (penaliza onda efetiva acima de 0,3 m), sem chuva nas 24 h anteriores
  (rios turvam a água) e sem vento acima de 18 km/h; bônus para enseada abrigada e para avisos de
  "água limpa" (penalidade para "água turva").
- **Todos:** água imprópria (penalidade forte + alerta), chuva, vento forte e praia fora do perfil.

## Lotação e reportes

- **Estimativa** (`src/lib/lotacao`, parâmetros em `src/config/lotacao.ts`): popularidade da
  praia × dia da semana × calendário (feriados/temporada, tabela `calendario`) × curva horária ×
  clima.
- **Reportes de 1 toque**: lotação em 4 níveis (Vazia/Tranquila/Cheia/Lotada), estado do mar
  (liso, ondas boas, mar mexido, bandeira vermelha) e extras (água limpa/turva, água-viva,
  estacionamento cheio, ambulantes, muito vento). Avisos de água limpa/turva entram no perfil
  Snorkel. Só aparecem
  para quem está a até 500 m da praia. **A checagem de distância é feita no aparelho; a
  localização nunca é enviada.** O banco guarda só "praia X, valor, horário" e um id anônimo.
- Reportes expiram em 2h, se sobrepõem à estimativa conforme o peso (reputação × frescor) e têm
  anti-spam (1 por praia/tipo a cada 20 min — por opção, no caso de alertas e extras — e até 12
  por hora por aparelho), aplicado no banco
  (`criar_reporte`).
- Em desenvolvimento, `NEXT_PUBLIC_REPORTE_IGNORAR_DISTANCIA=true` libera reportar de longe, e
  `npm run dev:previsao-exemplo` grava uma previsão de exemplo se a API estiver fora.

### Preferências no aparelho

Distância e tempo de carro, praias favoritas e o app de rota ficam **só no navegador**
(localStorage, ver `src/lib/preferencias.ts` e `src/lib/aparelho.ts`). A localização é pedida só
quando a pessoa toca em "Ver distâncias" ou "Até 20 min", é arredondada para ~1 km, vale 6 horas
e **nunca é enviada ao servidor**. O tempo de carro é uma estimativa local (linha reta × 1,4 a
40 km/h), sem serviço de rotas.

## Variáveis de ambiente

Todas estão documentadas em [`.env.example`](.env.example). O arquivo `.env.local` **nunca** vai
para o repositório (está no `.gitignore`).

## Scripts

| Comando                       | O que faz                                |
| ----------------------------- | ---------------------------------------- |
| `npm run dev`                 | Servidor de desenvolvimento              |
| `npm run build` / `npm start` | Build e servidor de produção             |
| `npm run lint`                | ESLint                                   |
| `npm run typecheck`           | Checagem de tipos                        |
| `npm test`                    | Testes (Vitest)                          |
| `npm run format`              | Formata o código com Prettier            |
| `npm run db:reset`            | Recria o banco local (migrations + seed) |
| `npm run admin:criar`         | Cria/promove um usuário admin            |

## Estrutura de pastas

```
src/
  app/        rotas (App Router)
  lib/        lógica de domínio (motor, importadores, utilidades)
supabase/     migrations e seed do banco
scripts/      tarefas de linha de comando (ingestão de dados etc.)
```

## Como contribuir

### Branches

- `main` — só código estável, pronto para produção. **Nunca** commitar direto.
- `develop` — integração do dia a dia.
- Branches de trabalho saem da `develop`, com prefixo por tipo e nome em kebab-case:
  `feat/motor-recomendacao`, `fix/cache-open-meteo`, `chore/setup-supabase`, `docs/readme`.

Fluxo:

```bash
git checkout develop && git pull
git checkout -b feat/minha-funcionalidade
# ...commits...
git push -u origin feat/minha-funcionalidade
# abra um PR para develop
```

### Commits

[Conventional Commits](https://www.conventionalcommits.org/pt-br/), em português, pequenos e com
um propósito só:

```
feat(praias): adiciona seed das 15 praias iniciais
fix(motor): corrige penalização de água imprópria
chore: configura eslint e prettier
```

### Pull Requests

- Todo PR vai para `develop`, com título no mesmo padrão dos commits.
- Descrição: o que mudou, como testar e o que ficou "a validar" (há um template).
- Rode `npm run lint && npm run typecheck && npm test` antes de abrir. O CI roda o mesmo.

### Releases

PR de `develop` → `main`, atualização do [`CHANGELOG.md`](CHANGELOG.md) e tag semântica
(`v0.1.0`, `v0.2.0`…).

### Proteção de branch (recomendado)

No GitHub: _Settings → Rules → Rulesets → New branch ruleset_, alvo `main` e `develop`:

- ✅ Restrict deletions
- ✅ Block force pushes
- ✅ Require a pull request before merging
- ✅ Require status checks to pass → adicione o check **`verificar`** (do workflow CI)
- (opcional) Require branches to be up to date before merging

## Telas

| Rota            | O que é                                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `/`             | Hoje: perfil, dia (hoje, amanhã e fim de semana), clima, "Melhor pra você", pôr do sol e "Outras praias", distância de carro             |
| `/praia/[slug]` | Favoritar, nota, fotos, "Agora no mar", melhor horário, lotação por hora, avisos, motivos da nota, onde estacionar, destaque patrocinado |
| `/comparar`     | Duas praias lado a lado (nota, mar, vento, chuva, água, lotação, estacionamento, horário)                                                |
| `/mapa`         | Busca, filtros "Vazias agora" e "Até 20 min", pinos com a nota e estacionamentos (vagas + aviso de 1 toque)                              |
| `/reportar`     | Aviso de lotação, mar e estacionamento (só para quem está na praia)                                                                      |
| `/perfil`       | Favoritas, localização, app de rota (Google Maps/Waze/Apple Maps), aparência, boletim e privacidade                                      |
| `/creditos`     | Créditos das fotos (autor, licença e link para o original), com link no rodapé                                                           |
| `/boletim`      | Boletim do dia em formato de cartão (print para Instagram) + texto pronto para WhatsApp                                                  |
| `/admin`        | Praias, estacionamentos, anunciantes, calendário, pesos do motor, dados públicos e correção manual de balneabilidade                     |

A nota aparece de **0 a 10** num quadradinho colorido pela faixa. O visual segue o handoff de design
descrito em [`docs/identidade-visual.md`](docs/identidade-visual.md).

O app é uma **PWA instalável** (manifest + service worker em `public/sw.js`). O service worker
só é registrado no build de produção, e páginas já visitadas abrem sem sinal.

## Deploy

Por enquanto o app roda **apenas localmente**. Para rodar em modo produção numa máquina:

```bash
npm ci
npm run build
npm start                    # servidor em http://localhost:3000
npm run ingerir:agendado     # em outro terminal: mantém mar/tempo e balneabilidade atualizados
```

Em vez do agendador, dá para usar o `cron` do sistema chamando a rota protegida:

```cron
# a cada 2 horas
0 */2 * * * curl -s -H "Authorization: Bearer SEU_CRON_SECRET" http://localhost:3000/api/cron/todas
```

Checklist antes de abrir para o público (quando houver hospedagem):

- [ ] Projeto Supabase de produção com migrations aplicadas e **login anônimo habilitado**
- [ ] `CRON_SECRET` forte e agendamento da ingestão configurado
- [ ] Mapa: o padrão é o OpenFreeMap (grátis, sem chave). Se precisar de SLA, use um provedor pago via `NEXT_PUBLIC_MAP_STYLE_URL` ou `NEXT_PUBLIC_MAP_TILE_URL`
- [ ] Licença comercial do Open-Meteo (`OPEN_METEO_API_KEY`) se houver anunciantes
- [ ] Política de privacidade (LGPD) publicada
- [ ] `NEXT_PUBLIC_REPORTE_IGNORAR_DISTANCIA` **desligado**
