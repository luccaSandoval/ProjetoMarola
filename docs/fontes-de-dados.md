# Fontes de dados

Resumo das fontes públicas usadas pelo Marola, licenças e limitações conhecidas.
Itens marcados com ⚠️ precisam de decisão/validação antes de uso comercial.

## Mar e tempo — Open-Meteo

- **Marine API** (`marine-api.open-meteo.com`): altura/direção/período de onda e swell, nível do mar
  (usado para estimar a maré) e temperatura da água.
- **Forecast API** (`api.open-meteo.com`): vento, rajada, chuva, temperatura, UV e código do tempo.
- Uma chamada de cada API por ingestão, para todas as praias (o Open-Meteo aceita vários pontos).
- A grade do modelo de ondas é grossa perto da costa: na prática todas as praias recebem a mesma
  previsão de swell "ao largo". **O efeito local (abrigo) é calculado pelo motor** a partir da
  orientação e do nível de abrigo de cada praia.
- ⚠️ **Licença:** dados sob **CC BY 4.0** (exige atribuição "Dados: Open-Meteo.com"). A API
  gratuita é **apenas para uso não comercial**. Com anúncios o app passa a ser comercial: é
  preciso assinar um plano (preencha `OPEN_METEO_API_KEY`, que troca automaticamente para os
  hosts `customer-*`) ou hospedar uma instância própria (código AGPLv3).
  Termos: https://open-meteo.com/en/terms · Preços: https://open-meteo.com/en/pricing
- O limite diário da API gratuita é por IP. Em IP compartilhado ele pode estourar. Nesse caso a
  ingestão salva só os dados de mar e registra o aviso.

## Balneabilidade — CETESB

- **Fonte escolhida:** camada pública ArcGIS da CETESB
  `arcgis.cetesb.sp.gov.br/server/rest/services/Hosted/Praias/FeatureServer/0`, filtrada por
  `id_municipio='701'` (Ubatuba). Ela traz o retrato atual de cada ponto de coleta (própria/imprópria,
  data da amostra, coordenadas).
- **Por que não o site/boletim:** o site `cetesb.sp.gov.br/praias` está atrás de um desafio
  anti-robô (AWS WAF), então raspar o HTML não é viável nem estável. O app federal Praia Limpa (MMA)
  tem um dicionário de dados aberto, mas não encontrei API pública estável. Fica como alternativa futura.
- ⚠️ **Limitações:**
  - Não é uma API documentada oficialmente. Os nomes de campos podem mudar sem aviso. O importador
    falha com mensagem clara se o formato mudar, e o admin pode corrigir manualmente.
  - O boletim é **semanal**. Rodamos a ingestão a cada 12h só para pegar a atualização cedo.
  - Boletins com mais de 15 dias viram `sem_dados`.
  - Praias com vários pontos (Itaguá, Lagoinha): se **qualquer** ponto estiver impróprio, a praia
    é marcada imprópria (critério conservador).
  - **Almada** não aparece entre os pontos monitorados de Ubatuba, e fica `sem_dados`.
  - Termos de uso da camada não estão explícitos. ⚠️ Vale confirmar com a CETESB antes de uso
    comercial e sempre citar "Fonte: CETESB".

## Maré

- Estimada a partir do `sea_level_height_msl` horário do Open-Meteo (preamar/baixa-mar = máximos
  e mínimos locais). É modelo global, com resolução horária: **horários aproximados, não serve
  para navegação.** O app sempre mostra como "estimativa".
- ⚠️ Alternativa mais precisa: tábua de marés da Marinha (CHM/DHN), publicada em PDF por porto.
  Não há API. Fica para uma próxima etapa (importação anual manual).

## Nascer e pôr do sol

- Calculados localmente com a biblioteca `suncalc`. Não usam API externa.

## Estacionamentos — OpenStreetMap (Overpass API)

- Consulta `amenity=parking` num raio de 800 m de cada praia (`overpass-api.de`). Cada ponto é
  atribuído à praia mais próxima. A distância até a areia é em linha reta (aproximação).
- O tipo é inferido pelas tags (`fee`, `parking`, `access`, nome). **Tudo entra como "a validar".**
- A ingestão **só insere** pontos novos (pela referência OSM) e nunca sobrescreve edições do admin.
- ⚠️ **Licença ODbL 1.0:** exige atribuição ("© contribuidores do OpenStreetMap"). Se a base
  derivada (OSM + correções) for distribuída publicamente, ela também precisa ser ODbL.
- ⚠️ Cobertura do OSM em Ubatuba é irregular: espere poucos pontos. O cadastro manual pelo admin
  é o caminho principal.

## Fotos das praias — Wikimedia Commons

- 72 fotos (até 5 por praia) em `src/data/fotos-praias.json`, importadas com `npm run fotos:importar`
  (o `iniciar.sh` do Codespaces faz isso sozinho). Tabela `fotos_praia`.
- Só licenças livres que permitem uso comercial: **CC BY, CC BY-SA, CC0 e domínio público**.
- ⚠️ **Crédito obrigatório**: cada foto mostra "Foto: autor · licença" com link para a página no
  Commons. Não remova o crédito. Fotos CC BY-SA modificadas (recortes, filtros) devem manter a
  mesma licença.
- ⚠️ Curadoria: Lagoinha, Domingas Dias e Lázaro foram conferidas visualmente. As demais foram
  escolhidas pelo título/descrição do arquivo (séries como "Praia-do-tenorio-ubatuba-…") e estão
  "a validar". Remova pelo admin/banco qualquer foto errada.
- As imagens são carregadas direto do Wikimedia (hotlink permitido). Para produção com muito
  tráfego, considere copiar as fotos para o próprio armazenamento (Supabase Storage), mantendo os
  créditos.
