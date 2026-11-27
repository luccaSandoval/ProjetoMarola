import { pontoCardeal } from "@/lib/geo";

/** Descrição curta dos códigos WMO usados pelo Open-Meteo. */
export function descreverTempo(codigo: number | null): string {
  if (codigo === null) return "—";
  if (codigo === 0) return "Céu limpo";
  if (codigo <= 2) return "Poucas nuvens";
  if (codigo === 3) return "Nublado";
  if (codigo <= 48) return "Neblina";
  if (codigo <= 57) return "Garoa";
  if (codigo <= 67) return "Chuva";
  if (codigo <= 77) return "Neve";
  if (codigo <= 82) return "Pancadas de chuva";
  return "Tempestade";
}

export const fmtNum = (v: number | null, casas = 1, sufixo = "") =>
  v === null ? "—" : `${v.toFixed(casas).replace(".", ",")}${sufixo}`;

export const fmtDir = (graus: number | null) => (graus === null ? "" : pontoCardeal(graus));
