-- Etapa 6: anunciantes (estrutura de monetização; sem pagamento online).

create type public.categoria_anunciante as enum (
  'quiosque', 'restaurante', 'pousada', 'escola_surf', 'passeio', 'estacionamento'
);

create table public.anunciantes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  categoria public.categoria_anunciante not null,
  praia_id uuid not null references public.praias (id) on delete cascade,
  -- Para categoria "estacionamento": o ponto anunciado (aparece no bloco "Onde estacionar").
  estacionamento_id uuid references public.estacionamentos (id) on delete set null,
  titulo text not null,
  texto text,
  imagem_url text,
  link_url text check (link_url is null or link_url ~ '^https?://'),
  whatsapp text check (whatsapp is null or whatsapp ~ '^[0-9]{10,13}$'),
  inicio date not null,
  fim date not null,
  ativo boolean not null default true,
  notas_internas text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  check (fim >= inicio)
);

create index anunciantes_praia_idx on public.anunciantes (praia_id, inicio, fim);
create trigger anunciantes_atualizado_em before update on public.anunciantes
  for each row execute function public.tocar_atualizado_em();

alter table public.anunciantes enable row level security;
-- Público só vê anúncios ativos e dentro do período (data de Brasília).
create policy "anúncios vigentes são públicos" on public.anunciantes
  for select using (
    (ativo and (now() at time zone 'America/Sao_Paulo')::date between inicio and fim)
    or public.eh_admin()
  );
create policy "admin gerencia anunciantes" on public.anunciantes
  for all using (public.eh_admin()) with check (public.eh_admin());

-- Métricas agregadas por dia (sem nenhum dado do visitante).
create table public.eventos_anuncio (
  anunciante_id uuid not null references public.anunciantes (id) on delete cascade,
  dia date not null,
  visualizacoes integer not null default 0,
  cliques integer not null default 0,
  primary key (anunciante_id, dia)
);

alter table public.eventos_anuncio enable row level security;
create policy "admin vê métricas" on public.eventos_anuncio for select using (public.eh_admin());

create or replace function public.registrar_evento_anuncio(p_id uuid, p_tipo text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dia date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if p_tipo not in ('visualizacao', 'clique') then
    raise exception 'tipo inválido';
  end if;
  if not exists (
    select 1 from public.anunciantes where id = p_id and ativo and v_dia between inicio and fim
  ) then
    return;
  end if;
  insert into public.eventos_anuncio (anunciante_id, dia, visualizacoes, cliques)
  values (p_id, v_dia, (p_tipo = 'visualizacao')::int, (p_tipo = 'clique')::int)
  on conflict (anunciante_id, dia) do update
    set visualizacoes = eventos_anuncio.visualizacoes + excluded.visualizacoes,
        cliques = eventos_anuncio.cliques + excluded.cliques;
end;
$$;

grant execute on function public.registrar_evento_anuncio to anon, authenticated;
