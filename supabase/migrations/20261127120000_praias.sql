-- Etapa 1: cadastro de praias e controle de administradores.

create extension if not exists pgcrypto;

create type public.regiao as enum ('sul', 'centro', 'norte');
create type public.nivel_abrigo as enum ('abrigada', 'semi', 'exposta');
create type public.status_validacao as enum ('a_validar', 'validado');

-- Função utilitária para manter "atualizado_em".
create or replace function public.tocar_atualizado_em()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

-- Administradores: usuários do Supabase Auth com acesso ao painel.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now()
);

alter table public.admins enable row level security;

create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create policy "admin vê a lista de admins" on public.admins
  for select using (public.eh_admin());

create table public.praias (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  nome text not null,
  regiao public.regiao not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  -- Direção (graus, 0 = Norte) para a qual a praia "olha", ou seja, de onde o mar chega de frente.
  orientacao_graus smallint not null check (orientacao_graus between 0 and 359),
  abrigo public.nivel_abrigo not null,
  -- Ajuste fino opcional por direção do swell: {"S": "bloqueia" | "parcial" | "entra"}.
  abrigo_por_direcao jsonb not null default '{}'::jsonb,
  perfis text[] not null default '{}'
    check (perfis <@ array['familia', 'surf', 'sossego', 'trilha']::text[]),
  estrutura jsonb not null default '{"quiosques": false, "estacionamento": false, "banheiro": false}'::jsonb,
  -- Popularidade relativa (1 = pouco procurada, 5 = muito cheia em temporada). Base da lotação estimada.
  popularidade smallint not null default 3 check (popularidade between 1 and 5),
  foto_url text,
  descricao text,
  notas_internas text,
  status_validacao public.status_validacao not null default 'a_validar',
  -- Quais campos ainda precisam de revisão humana.
  campos_a_validar text[] not null default array['coordenadas', 'orientacao', 'abrigo', 'perfis', 'estrutura'],
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index praias_regiao_idx on public.praias (regiao);

create trigger praias_atualizado_em before update on public.praias
  for each row execute function public.tocar_atualizado_em();

alter table public.praias enable row level security;

create policy "praias ativas são públicas" on public.praias
  for select using (ativo or public.eh_admin());
create policy "admin insere praias" on public.praias
  for insert with check (public.eh_admin());
create policy "admin edita praias" on public.praias
  for update using (public.eh_admin()) with check (public.eh_admin());
create policy "admin remove praias" on public.praias
  for delete using (public.eh_admin());
