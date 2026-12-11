/**
 * Fundo do mapa.
 *
 * Padrão: OpenFreeMap "Positron" (dados OpenStreetMap), vetorial, claro e limpo.
 * É gratuito, sem chave, sem cadastro e permite uso comercial (https://openfreemap.org).
 * Não use tile.openstreetmap.org (bloqueia apps) nem CARTO (exige chave).
 *
 * Para usar outro provedor de tiles raster (MapTiler, Stadia…), defina
 * NEXT_PUBLIC_MAP_TILE_URL e NEXT_PUBLIC_MAP_ATTRIBUTION; aí o estilo vetorial é ignorado.
 */
export const ESTILO_VETORIAL =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL || "https://tiles.openfreemap.org/styles/positron";

export const TILE_URL_RASTER = process.env.NEXT_PUBLIC_MAP_TILE_URL || null;

export const ATRIBUICAO =
  process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ||
  '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">contribuidores do OpenStreetMap</a>';
