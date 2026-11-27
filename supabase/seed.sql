-- Seed inicial das praias de Ubatuba.
-- ATENÇÃO: coordenadas, orientação, abrigo, perfis e estrutura são ESTIMATIVAS iniciais
-- e estão marcadas como "a_validar". Revise pelo painel admin com moradores e surfistas.
-- orientacao_graus = direção para a qual a praia está voltada (de onde o mar chega de frente).

insert into public.praias
  (slug, nome, regiao, lat, lng, orientacao_graus, abrigo, perfis, estrutura, popularidade, descricao)
values
  ('lagoinha', 'Lagoinha', 'sul', -23.5195, -45.1975, 160, 'abrigada',
    array['familia', 'sossego'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 3,
    'Enseada de mar geralmente calmo no extremo sul.'),
  ('domingas-dias', 'Domingas Dias', 'sul', -23.4965, -45.1450, 170, 'abrigada',
    array['familia', 'sossego'], '{"quiosques": false, "estacionamento": false, "banheiro": false}', 2,
    'Pequena e tranquila, acesso por condomínio/trilha curta.'),
  ('lazaro', 'Lázaro', 'sul', -23.4990, -45.1365, 190, 'abrigada',
    array['familia'], '{"quiosques": true, "estacionamento": true, "banheiro": true}', 4,
    'Dentro da Enseada do Flamengo, mar costuma ser bem calmo.'),
  ('toninhas', 'Toninhas', 'sul', -23.4915, -45.0705, 140, 'semi',
    array['familia', 'surf'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 4,
    'Faixa de areia larga, ondas moderadas em dias de swell.'),
  ('praia-grande', 'Praia Grande', 'sul', -23.4740, -45.0650, 130, 'exposta',
    array['surf'], '{"quiosques": true, "estacionamento": true, "banheiro": true}', 5,
    'Uma das mais movimentadas, boa para surf com swell de sul/sudeste.'),
  ('tenorio', 'Tenório', 'sul', -23.4635, -45.0590, 110, 'semi',
    array['familia', 'surf'], '{"quiosques": true, "estacionamento": false, "banheiro": false}', 4,
    'Pequena enseada próxima ao centro, ondas moderadas.'),
  ('itagua', 'Itaguá', 'centro', -23.4525, -45.0640, 60, 'abrigada',
    array['familia'], '{"quiosques": true, "estacionamento": true, "banheiro": true}', 4,
    'Orla urbana na baía de Ubatuba, mar calmo; atenção à balneabilidade.'),
  ('iperoig', 'Iperoig', 'centro', -23.4380, -45.0710, 120, 'abrigada',
    array['familia'], '{"quiosques": true, "estacionamento": true, "banheiro": true}', 4,
    'Praia central da cidade, mar calmo; atenção à balneabilidade.'),
  ('pereque-acu', 'Perequê-Açu', 'centro', -23.4225, -45.0620, 140, 'semi',
    array['surf', 'familia'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 3,
    'Ao norte do centro, ondas de pequenas a médias.'),
  ('vermelha-do-norte', 'Vermelha do Norte', 'norte', -23.4110, -45.0300, 150, 'exposta',
    array['surf'], '{"quiosques": true, "estacionamento": false, "banheiro": false}', 3,
    'Point de surf, ondas fortes com swell de sul.'),
  ('itamambuca', 'Itamambuca', 'norte', -23.4040, -45.0140, 120, 'exposta',
    array['surf', 'trilha'], '{"quiosques": true, "estacionamento": true, "banheiro": true}', 3,
    'Point clássico de surf, recebe bem swell de sul e sudeste.'),
  ('felix', 'Félix', 'norte', -23.3880, -44.9690, 160, 'semi',
    array['familia', 'sossego'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 3,
    'Água clara cercada de mata; canto esquerdo mais calmo.'),
  ('prumirim', 'Prumirim', 'norte', -23.3820, -44.9550, 170, 'semi',
    array['familia', 'trilha', 'sossego'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 3,
    'Cachoeira próxima e ilha em frente; mar varia com o swell.'),
  ('almada', 'Almada', 'norte', -23.3600, -44.8970, 200, 'abrigada',
    array['familia', 'sossego'], '{"quiosques": true, "estacionamento": true, "banheiro": false}', 2,
    'Vila de pescadores, mar calmo e raso.'),
  ('picinguaba', 'Picinguaba', 'norte', -23.3760, -44.8390, 230, 'abrigada',
    array['sossego', 'trilha'], '{"quiosques": true, "estacionamento": false, "banheiro": false}', 2,
    'Vila caiçara dentro do Parque Estadual, mar calmo.')
on conflict (slug) do nothing;
