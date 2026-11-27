/**
 * Maré estimada a partir do nível do mar horário do Open-Meteo (sea_level_height_msl).
 * É uma ESTIMATIVA de modelo global (resolução baixa perto da costa) — boa para dizer
 * "maré subindo/baixando" e horários aproximados, não para navegação.
 */

export interface EventoMare {
  t: string;
  tipo: "alta" | "baixa";
  alturaM: number;
}

export function extremosMare(serie: { t: string; nivelMarM: number | null }[]): EventoMare[] {
  const pts = serie.filter((p): p is { t: string; nivelMarM: number } => p.nivelMarM !== null);
  const eventos: EventoMare[] = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1].nivelMarM, pts[i].nivelMarM, pts[i + 1].nivelMarM];
    // Usa >= / <= de um lado para capturar platôs sem duplicar.
    if (b > a && b >= c) eventos.push({ t: pts[i].t, tipo: "alta", alturaM: b });
    else if (b < a && b <= c) eventos.push({ t: pts[i].t, tipo: "baixa", alturaM: b });
  }
  return eventos;
}

/** "subindo" | "baixando" | null no horário informado. */
export function tendenciaMare(
  serie: { t: string; nivelMarM: number | null }[],
  agora: string,
): "subindo" | "baixando" | null {
  const i = serie.findIndex((p) => p.t >= agora);
  if (i <= 0 || i >= serie.length) return null;
  const a = serie[i - 1].nivelMarM;
  const b = serie[i].nivelMarM;
  if (a === null || b === null || a === b) return null;
  return b > a ? "subindo" : "baixando";
}
