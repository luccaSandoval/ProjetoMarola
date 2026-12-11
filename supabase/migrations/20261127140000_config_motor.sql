-- Sobrescritas dos pesos do motor, editáveis pelo admin (linha única, id = 1).
create table public.config_motor (
  id smallint primary key default 1 check (id = 1),
  pesos jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

insert into public.config_motor (id) values (1);

create trigger config_motor_atualizado_em before update on public.config_motor
  for each row execute function public.tocar_atualizado_em();

alter table public.config_motor enable row level security;
create policy "config do motor é pública" on public.config_motor for select using (true);
create policy "admin edita config do motor" on public.config_motor
  for update using (public.eh_admin()) with check (public.eh_admin());
