const RAIO_TERRA_M = 6_371_000;

const rad = (g: number) => (g * Math.PI) / 180;

/** Distância em metros entre dois pontos (fórmula de haversine). */
export function distanciaMetros(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * RAIO_TERRA_M * Math.asin(Math.sqrt(h));
}

/** Menor diferença angular (0–180) entre duas direções em graus. */
export function diferencaAngular(a: number, b: number): number {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return d > 180 ? 360 - d : d;
}

const PONTOS = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"] as const;
export type PontoCardeal = (typeof PONTOS)[number];

/** Converte graus (de onde vem) para um dos 8 pontos cardeais em pt-BR. */
export function pontoCardeal(graus: number): PontoCardeal {
  const i = Math.round((((graus % 360) + 360) % 360) / 45) % 8;
  return PONTOS[i];
}

/**
 * Estimativa de carro a partir da distância em linha reta. Em Ubatuba a estrada (Rio–Santos)
 * contorna morros e enseadas, então a distância real fica ~40% maior; média de ~40 km/h.
 * É uma conta local, sem serviço de rotas: serve para comparar praias, não como GPS.
 */
export const FATOR_ESTRADA = 1.4;
export const VELOCIDADE_MEDIA_KMH = 40;

export function estimarCarro(
  origem: { lat: number; lng: number },
  destino: { lat: number; lng: number },
): { km: number; minutos: number } {
  const km = (distanciaMetros(origem, destino) / 1000) * FATOR_ESTRADA;
  return { km, minutos: Math.max(1, Math.round((km / VELOCIDADE_MEDIA_KMH) * 60)) };
}

/** "14 km · 18 min" (no mínimo "1 km"). */
export function fmtCarro({ km, minutos }: { km: number; minutos: number }): string {
  return `${Math.max(1, Math.round(km))} km · ${minutos} min`;
}
