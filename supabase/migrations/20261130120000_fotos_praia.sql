-- Fotos reais das praias, sempre com crédito e licença (ex.: Wikimedia Commons, fotos próprias).
create table public.fotos_praia (
  id uuid primary key default gen_random_uuid(),
  praia_id uuid not null references public.praias (id) on delete cascade,
  url text not null check (url ~ '^https://'),
  autor text not null,
  licenca text not null, -- ex.: "CC BY-SA 4.0", "CC0", "Foto própria"
  licenca_url text,
  fonte_url text, -- página da foto na origem (exigida para crédito em licenças CC)
  descricao text,
  ordem smallint not null default 0,
  ativo boolean not null default true,
  status_validacao public.status_validacao not null default 'a_validar',
  criado_em timestamptz not null default now(),
  unique (praia_id, url)
);

create index fotos_praia_idx on public.fotos_praia (praia_id, ordem);

alter table public.fotos_praia enable row level security;
create policy "fotos ativas são públicas" on public.fotos_praia
  for select using (ativo or public.eh_admin());
create policy "admin gerencia fotos" on public.fotos_praia
  for all using (public.eh_admin()) with check (public.eh_admin());
