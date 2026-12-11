-- Seed inicial das praias de Ubatuba.
-- ATENÇÃO: coordenadas, orientação, abrigo, perfis e estrutura são ESTIMATIVAS iniciais
-- e estão marcadas como "a_validar". Revise pelo painel admin com moradores e surfistas.
-- Coordenadas: pontos de coleta da CETESB (camada ArcGIS "Praias"), exceto Almada (estimada).
-- orientacao_graus = direção para a qual a praia está voltada (de onde o mar chega de frente).

insert into public.praias
  (slug, nome, regiao, lat, lng, orientacao_graus, abrigo, perfis, estrutura, popularidade, descricao, cetesb_ids)
values
  ('lagoinha', 'Lagoinha', 'sul', -23.5198, -45.1989, 160, 'abrigada',
    array['familia', 'sossego'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 3,
    'Enseada de mar geralmente calmo no extremo sul.', array['UBLG123', 'UBLG125']::text[]),
  ('domingas-dias', 'Domingas Dias', 'sul', -23.498, -45.1445, 170, 'abrigada',
    array['familia', 'sossego', 'snorkel'], '{"quiosques": false, "estacionamento": false, "banheiro": false}', 2,
    'Pequena e tranquila, acesso por condomínio/trilha curta.', array['UBDD105']::text[]),
  ('lazaro', 'Lázaro', 'sul', -23.5046, -45.1347, 190, 'abrigada',
    array['familia', 'snorkel'], '{"quiosques": true, "estacionamento": true, "banheiro": true}', 4,
    'Dentro da Enseada do Flamengo, mar costuma ser bem calmo.', array['UBLZ104']::text[]),
  ('toninhas', 'Toninhas', 'sul', -23.4848, -45.0737, 140, 'semi',
    array['familia', 'surf'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 4,
    'Faixa de areia larga, ondas moderadas em dias de swell.', array['UBTO078']::text[]),
  ('praia-grande', 'Praia Grande', 'sul', -23.4725, -45.0671, 130, 'exposta',
    array['surf'], '{"quiosques": true, "estacionamento": true, "banheiro": true}', 5,
    'Uma das mais movimentadas, boa para surf com swell de sul/sudeste.', array['UBGD076']::text[]),
  ('tenorio', 'Tenório', 'sul', -23.4647, -45.0554, 110, 'semi',
    array['familia', 'surf', 'snorkel'], '{"quiosques": true, "estacionamento": false, "banheiro": false}', 4,
    'Pequena enseada próxima ao centro, ondas moderadas.', array['UBTN074']::text[]),
  ('itagua', 'Itaguá', 'centro', -23.4525, -45.0632, 60, 'abrigada',
    array['familia'], '{"quiosques": true, "estacionamento": true, "banheiro": true}', 4,
    'Orla urbana na baía de Ubatuba, mar calmo; atenção à balneabilidade.', array['UBIT062', 'UBIT063']::text[]),
  ('iperoig', 'Iperoig', 'centro', -23.4348, -45.0695, 120, 'abrigada',
    array['familia'], '{"quiosques": true, "estacionamento": true, "banheiro": true}', 4,
    'Praia central da cidade, mar calmo; atenção à balneabilidade.', array['UBIP060']::text[]),
  ('pereque-acu', 'Perequê-Açu', 'centro', -23.4236, -45.0641, 140, 'semi',
    array['surf', 'familia'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 3,
    'Ao norte do centro, ondas de pequenas a médias.', array['UBPA057']::text[]),
  ('vermelha-do-norte', 'Vermelha do Norte', 'norte', -23.4187, -45.0387, 150, 'exposta',
    array['surf'], '{"quiosques": true, "estacionamento": false, "banheiro": false}', 3,
    'Point de surf, ondas fortes com swell de sul.', array['UBVN053']::text[]),
  ('itamambuca', 'Itamambuca', 'norte', -23.4023, -45.0034, 120, 'exposta',
    array['surf', 'trilha'], '{"quiosques": true, "estacionamento": true, "banheiro": true}', 3,
    'Point clássico de surf, recebe bem swell de sul e sudeste.', array['UBIM047']::text[]),
  ('felix', 'Félix', 'norte', -23.3892, -44.9717, 160, 'semi',
    array['familia', 'sossego', 'snorkel'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 3,
    'Água clara cercada de mata; canto esquerdo mais calmo.', array['UBFX042']::text[]),
  ('prumirim', 'Prumirim', 'norte', -23.3792, -44.9575, 170, 'semi',
    array['familia', 'trilha', 'sossego', 'snorkel'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 3,
    'Cachoeira próxima e ilha em frente; mar varia com o swell.', array['UBPR040']::text[]),
  ('almada', 'Almada', 'norte', -23.36, -44.897, 200, 'abrigada',
    array['familia', 'sossego'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 2,
    'Vila de pescadores, mar calmo e raso.', '{}'::text[]),
  ('picinguaba', 'Picinguaba', 'norte', -23.3781, -44.838, 230, 'abrigada',
    array['sossego', 'trilha'], '{"quiosques": true, "estacionamento": false, "banheiro": false}', 2,
    'Vila caiçara dentro do Parque Estadual, mar calmo.', array['UBPC017']::text[])
on conflict (slug) do nothing;

-- Calendário inicial (A VALIDAR: datas municipais e multiplicadores são estimativas).
insert into public.calendario (inicio, fim, tipo, nome, multiplicador) values
  ('2026-12-15', '2027-02-28', 'temporada', 'Temporada de verão', 1.3),
  ('2027-07-01', '2027-07-31', 'temporada', 'Férias de julho', 1.15),
  ('2026-12-24', '2026-12-25', 'feriado', 'Natal', 1.7),
  ('2026-12-30', '2027-01-01', 'feriado', 'Réveillon', 2.2),
  ('2027-02-06', '2027-02-10', 'feriado', 'Carnaval', 2.2),
  ('2027-03-26', '2027-03-28', 'feriado', 'Semana Santa', 1.8),
  ('2027-04-21', '2027-04-21', 'feriado', 'Tiradentes', 1.6),
  ('2027-05-01', '2027-05-01', 'feriado', 'Dia do Trabalho', 1.6),
  ('2027-05-27', '2027-05-30', 'feriado', 'Corpus Christi', 1.7),
  ('2027-06-29', '2027-06-29', 'feriado', 'São Pedro (feriado municipal)', 1.3),
  ('2027-07-09', '2027-07-09', 'feriado', 'Revolução Constitucionalista', 1.5),
  ('2027-09-07', '2027-09-07', 'feriado', 'Independência', 1.6),
  ('2027-10-12', '2027-10-12', 'feriado', 'Nossa Senhora Aparecida', 1.6),
  ('2027-10-28', '2027-10-28', 'feriado', 'Aniversário de Ubatuba', 1.3),
  ('2027-11-02', '2027-11-02', 'feriado', 'Finados', 1.5),
  ('2027-11-15', '2027-11-15', 'feriado', 'Proclamação da República', 1.6),
  ('2027-11-20', '2027-11-20', 'feriado', 'Consciência Negra', 1.6),
  ('2027-12-24', '2027-12-25', 'feriado', 'Natal', 1.7);
