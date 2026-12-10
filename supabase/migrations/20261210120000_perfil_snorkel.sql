-- Perfil "snorkel": novo perfil de praia e marcação inicial (ESTIMATIVA, a validar no admin).
alter table public.praias drop constraint if exists praias_perfis_check;
alter table public.praias
  add constraint praias_perfis_check
  check (perfis <@ array['familia', 'surf', 'sossego', 'trilha', 'snorkel']::text[]);

-- Praias com costões e enseadas conhecidas pelo mergulho livre. Em bancos novos o seed já traz
-- o perfil; aqui atualizamos bancos existentes e marcamos "perfis" para validação.
update public.praias
set perfis = array_append(perfis, 'snorkel'),
    campos_a_validar = case
      when 'perfis' = any (campos_a_validar) then campos_a_validar
      else array_append(campos_a_validar, 'perfis')
    end,
    status_validacao = 'a_validar'
where slug in ('felix', 'domingas-dias', 'lazaro', 'tenorio', 'prumirim')
  and not ('snorkel' = any (perfis));
