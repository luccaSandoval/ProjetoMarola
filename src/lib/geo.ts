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
