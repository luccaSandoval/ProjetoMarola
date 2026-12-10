-- Reportar v2 (design v4): estado do mar, extras e lotação em 4 níveis.
--   mar:   flat, ondas_boas                (mexido e bandeira vermelha seguem como "alerta")
--   extra: agua_limpa, agua_turva, ambulantes, muito_vento
--   lotacao_praia: + tranquila, cheia     ("ok" continua aceito para avisos antigos)
alter table public.reportes drop constraint if exists reportes_tipo_check;
alter table public.reportes drop constraint if exists reportes_check;

alter table public.reportes
  add constraint reportes_tipo_check
  check (tipo in ('lotacao_praia', 'vaga_estacionamento', 'preco_estacionamento', 'alerta', 'mar', 'extra'));

alter table public.reportes
  add constraint reportes_check
  check (
    (tipo = 'lotacao_praia' and valor in ('vazia', 'tranquila', 'ok', 'cheia', 'lotada'))
    or (tipo = 'vaga_estacionamento' and valor in ('tem_vaga', 'pouca_vaga', 'lotado'))
    or (tipo = 'preco_estacionamento' and valor in ('flanelinha', 'particular') and preco is not null)
    or (tipo = 'alerta' and valor in ('bandeira_vermelha', 'agua_viva', 'mar_agitado'))
    or (tipo = 'mar' and valor in ('flat', 'ondas_boas'))
    or (tipo = 'extra' and valor in ('agua_limpa', 'agua_turva', 'ambulantes', 'muito_vento'))
  );

/**
 * Igual à versão anterior, com uma mudança no anti-spam: para alertas e extras (múltipla
 * escolha), "já avisou há pouco" passa a valer por valor, e não pelo tipo inteiro.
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
      -- Alertas e extras são de múltipla escolha: o bloqueio vale para o mesmo valor.
      and (p_tipo not in ('alerta', 'extra') or valor = p_valor)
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

-- Um aviso completo agora pode ter até 8 itens (lotação + mar + 6 extras).
update public.limites_reporte set maximo_por_hora = greatest(maximo_por_hora, 12) where id = 1;
