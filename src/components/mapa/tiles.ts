/**
 * Camada de mapa (tiles). Padrão: CARTO "Positron" (dados OpenStreetMap), claro e limpo,
 * sem chave e gratuito para uso moderado. O servidor tile.openstreetmap.org NÃO pode ser usado
 * por apps (bloqueia com "Access blocked"). Para trocar de provedor (MapTiler, Stadia…),
 * defina NEXT_PUBLIC_MAP_TILE_URL e NEXT_PUBLIC_MAP_ATTRIBUTION.
 */
export const TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL ||
  "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

export const TILE_ATRIBUICAO =
  process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">contribuidores do OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

export const TILE_SUBDOMINIOS = "abcd";
