-- Etapa 2: cache de dados públicos (mar/tempo, balneabilidade), estacionamentos e log de ingestão.

-- Códigos dos pontos de monitoramento da CETESB associados a cada praia (ex.: {UBIT062, UBIT063}).
alter table public.praias add column cetesb_ids text[] not null default '{}';

-- Cache da previsão por praia. Uma linha por praia (sobrescrita a cada ingestão).
create table public.previsoes (
  praia_id uuid primary key references public.praias (id) on delete cascade,
  buscado_em timestamptz not null default now(),
  fonte text not null default 'open-meteo',
  -- Série horária normalizada (ver src/lib/fontes/openMeteo.ts → HoraPrevisao).
  horas jsonb not null default '[]'::jsonb
);

alter table public.previsoes enable row level security;
create policy "previsões são públicas" on public.previsoes for select using (true);

create type public.status_agua as enum ('propria', 'impropria', 'sem_dados');

create table public.balneabilidade (
  praia_id uuid primary key references public.praias (id) on delete cascade,
  status public.status_agua not null default 'sem_dados',
  data_amostra date,
  -- Detalhe por ponto de coleta: [{id, nome, propria, data}]
  pontos jsonb not null default '[]'::jsonb,
  fonte text not null default 'cetesb',
  atualizado_em timestamptz not null default now()
);

alter table public.balneabilidade enable row level security;
create policy "balneabilidade é pública" on public.balneabilidade for select using (true);
create policy "admin corrige balneabilidade" on public.balneabilidade
  for all using (public.eh_admin()) with check (public.eh_admin());

create type public.tipo_estacionamento as enum ('rua_gratuito', 'particular_pago', 'pousada_quiosque');

create table public.estacionamentos (
  id uuid primary key default gen_random_uuid(),
  praia_id uuid not null references public.praias (id) on delete cascade,
  nome text,
  tipo public.tipo_estacionamento not null default 'rua_gratuito',
  lat double precision not null,
  lng double precision not null,
  capacidade_aprox integer check (capacidade_aprox is null or capacidade_aprox >= 0),
  preco_medio numeric(8, 2) check (preco_medio is null or preco_medio >= 0),
  horario text,
  distancia_areia_m integer check (distancia_areia_m is null or distancia_areia_m >= 0),
  sombra boolean,
  seguranca boolean,
  fonte text not null default 'manual' check (fonte in ('osm', 'manual')),
  osm_ref text unique, -- ex.: "way/123456"
  status_validacao public.status_validacao not null default 'a_validar',
  ativo boolean not null default true,
  notas_internas text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index estacionamentos_praia_idx on public.estacionamentos (praia_id);
create trigger estacionamentos_atualizado_em before update on public.estacionamentos
  for each row execute function public.tocar_atualizado_em();

alter table public.estacionamentos enable row level security;
create policy "estacionamentos ativos são públicos" on public.estacionamentos
  for select using (ativo or public.eh_admin());
create policy "admin gerencia estacionamentos" on public.estacionamentos
  for all using (public.eh_admin()) with check (public.eh_admin());

-- Registro de execuções de ingestão (para acompanhar falhas no admin).
create table public.ingestoes (
  id bigint generated always as identity primary key,
  fonte text not null,
  iniciado_em timestamptz not null default now(),
  finalizado_em timestamptz,
  sucesso boolean,
  mensagem text
);

alter table public.ingestoes enable row level security;
create policy "admin vê ingestões" on public.ingestoes for select using (public.eh_admin());
