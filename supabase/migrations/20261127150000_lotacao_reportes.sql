-- Etapa 4: calendário (feriados/temporada) e reportes colaborativos.

create type public.tipo_periodo as enum ('feriado', 'temporada', 'evento');

create table public.calendario (
  id bigint generated always as identity primary key,
  inicio date not null,
  fim date not null,
  tipo public.tipo_periodo not null,
  nome text not null,
  multiplicador numeric(4, 2) not null default 1.5 check (multiplicador between 0.1 and 5),
  check (fim >= inicio)
);

create index calendario_periodo_idx on public.calendario (inicio, fim);

alter table public.calendario enable row level security;
create policy "calendário é público" on public.calendario for select using (true);
create policy "admin gerencia calendário" on public.calendario
  for all using (public.eh_admin()) with check (public.eh_admin());

-- ---------------------------------------------------------------------------
-- Reportes
-- LGPD: NÃO guardamos localização. A checagem de distância acontece só no aparelho;
-- o banco registra apenas "praia X, tipo, valor, horário" e um id anônimo do autor.
-- ---------------------------------------------------------------------------

create table public.reportes (
  id uuid primary key default gen_random_uuid(),
  praia_id uuid not null references public.praias (id) on delete cascade,
  estacionamento_id uuid references public.estacionamentos (id) on delete cascade,
  tipo text not null check (tipo in ('lotacao_praia', 'vaga_estacionamento', 'preco_estacionamento', 'alerta')),
  valor text not null,
  preco numeric(8, 2) check (preco is null or (preco >= 0 and preco <= 500)),
  peso numeric(4, 2) not null default 1,
  autor uuid not null, -- id do usuário anônimo do Supabase (pseudônimo, sem e-mail)
  visualizacoes integer not null default 0,
  criado_em timestamptz not null default now(),
  expira_em timestamptz not null default now() + interval '2 hours',
  check (
    (tipo = 'lotacao_praia' and valor in ('vazia', 'ok', 'lotada'))
    or (tipo = 'vaga_estacionamento' and valor in ('tem_vaga', 'pouca_vaga', 'lotado'))
    or (tipo = 'preco_estacionamento' and valor in ('flanelinha', 'particular') and preco is not null)
    or (tipo = 'alerta' and valor in ('bandeira_vermelha', 'agua_viva', 'mar_agitado'))
  )
);

create index reportes_ativos_idx on public.reportes (praia_id, expira_em);
create index reportes_autor_idx on public.reportes (autor, criado_em);

alter table public.reportes enable row level security;
-- Leitura direta só para admin; o público lê pela view sem o autor.
create policy "admin vê reportes" on public.reportes for select using (public.eh_admin());
create policy "admin remove reportes" on public.reportes for delete using (public.eh_admin());

create view public.reportes_ativos
with (security_barrier) as
  select id, praia_id, estacionamento_id, tipo, valor, preco, peso, criado_em, expira_em, visualizacoes
  from public.reportes
  where expira_em > now();

grant select on public.reportes_ativos to anon, authenticated;

create table public.reputacao (
  autor uuid primary key,
  score numeric(4, 2) not null default 1 check (score between 0.2 and 2),
  total integer not null default 0,
  atualizado_em timestamptz not null default now()
);

alter table public.reputacao enable row level security;
create policy "admin vê reputação" on public.reputacao for select using (public.eh_admin());

-- Limites anti-spam (por autor/aparelho).
create table public.limites_reporte (
  id smallint primary key default 1 check (id = 1),
  intervalo_mesma_praia_min integer not null default 20,
  maximo_por_hora integer not null default 8,
  validade_min integer not null default 120
);
insert into public.limites_reporte (id) values (1);
alter table public.limites_reporte enable row level security;
create policy "limites são públicos" on public.limites_reporte for select using (true);

/**
 * Cria um reporte do usuário logado (anônimo ou não).
 * Aplica anti-spam, define o peso pela reputação e ajusta a reputação pela concordância
 * com os reportes recentes de OUTRAS pessoas.
 */
create or replace function public.criar_reporte(
  p_praia_id uuid,
  p_tipo text,
  p_valor text,
  p_estacionamento_id uuid default null,
  p_preco numeric default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_autor uuid := auth.uid();
  v_lim public.limites_reporte;
  v_score numeric;
  v_id uuid;
  v_iguais numeric;
  v_diferentes numeric;
begin
  if v_autor is null then
    raise exception 'login necessário' using errcode = '42501';
  end if;
  select * into v_lim from public.limites_reporte where id = 1;

  if exists (
    select 1 from public.reportes
    where autor = v_autor and praia_id = p_praia_id and tipo = p_tipo
      and coalesce(estacionamento_id, '00000000-0000-0000-0000-000000000000') =
          coalesce(p_estacionamento_id, '00000000-0000-0000-0000-000000000000')
      and criado_em > now() - make_interval(mins => v_lim.intervalo_mesma_praia_min)
  ) then
    raise exception 'Você já avisou isso há pouco. Tente de novo mais tarde.' using errcode = 'P0001';
  end if;

  if (select count(*) from public.reportes where autor = v_autor and criado_em > now() - interval '1 hour')
     >= v_lim.maximo_por_hora then
    raise exception 'Limite de avisos por hora atingido.' using errcode = 'P0001';
  end if;

  if p_estacionamento_id is not null and not exists (
    select 1 from public.estacionamentos where id = p_estacionamento_id and praia_id = p_praia_id
  ) then
    raise exception 'Estacionamento não pertence a esta praia.' using errcode = 'P0001';
  end if;

  insert into public.reputacao (autor) values (v_autor) on conflict (autor) do nothing;
  select score into v_score from public.reputacao where autor = v_autor;

  insert into public.reportes (praia_id, estacionamento_id, tipo, valor, preco, peso, autor, expira_em)
  values (
    p_praia_id, p_estacionamento_id, p_tipo, p_valor, p_preco, least(2, greatest(0.3, v_score)), v_autor,
    now() + make_interval(mins => v_lim.validade_min)
  )
  returning id into v_id;

  -- Concordância com outras pessoas na última hora (só tipos com valor categórico comparável).
  if p_tipo in ('lotacao_praia', 'vaga_estacionamento', 'alerta') then
    select
      coalesce(sum(peso) filter (where valor = p_valor), 0),
      coalesce(sum(peso) filter (where valor <> p_valor and p_tipo <> 'alerta'), 0)
    into v_iguais, v_diferentes
    from public.reportes
    where praia_id = p_praia_id and tipo = p_tipo and autor <> v_autor
      and criado_em > now() - interval '1 hour';

    update public.reputacao
    set score = least(2, greatest(0.2, score + case
          when v_iguais > v_diferentes then 0.1
          when v_diferentes > v_iguais and v_diferentes >= 1 then -0.1
          else 0 end)),
        total = total + 1,
        atualizado_em = now()
    where autor = v_autor;
  else
    update public.reputacao set total = total + 1, atualizado_em = now() where autor = v_autor;
  end if;

  return v_id;
end;
$$;

revoke all on function public.criar_reporte from public;
grant execute on function public.criar_reporte to authenticated;

/** Conta visualizações dos reportes ativos exibidos numa página (para mostrar o impacto ao autor). */
create or replace function public.registrar_visualizacoes(p_ids uuid[])
returns void
language sql
security definer
set search_path = public
as $$
  update public.reportes
  set visualizacoes = visualizacoes + 1
  where id = any (p_ids[1:50]) and expira_em > now();
$$;

grant execute on function public.registrar_visualizacoes to anon, authenticated;

/** Reportes do próprio usuário nas últimas 24h, com o número de visualizações. */
create or replace function public.meus_reportes()
returns table (id uuid, praia_id uuid, tipo text, valor text, criado_em timestamptz, visualizacoes integer)
language sql
stable
security definer
set search_path = public
as $$
  select id, praia_id, tipo, valor, criado_em, visualizacoes
  from public.reportes
  where autor = auth.uid() and criado_em > now() - interval '24 hours'
  order by criado_em desc;
$$;

grant execute on function public.meus_reportes to authenticated;
