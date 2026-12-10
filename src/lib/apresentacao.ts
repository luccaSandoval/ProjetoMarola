/**
 * Regras de apresentação do design v4 (puras, sem React): formato e faixa da nota, tipo de vento,
 * nível de lotação, hora em que a praia enche e índice UV.
 */
import { CONFIG_LOTACAO } from "@/config/lotacao";
import { diferencaAngular } from "@/lib/geo";

/** Nota com uma casa e vírgula ("9,2"); 10 fica "10". */
export function fmtNota(nota: number): string {
  const n = Math.round(Math.min(10, Math.max(0, nota)) * 10) / 10;
  return n === 10 ? "10" : n.toFixed(1).replace(".", ",");
}

export type FaixaNota = "alta" | "media" | "baixa";

/** Escala do handoff: ≥ 8 alta · 6,5–8 média · < 6,5 baixa. */
export function faixaNota(nota: number): FaixaNota {
  return nota >= 8 ? "alta" : nota >= 6.5 ? "media" : "baixa";
}

export type TipoVento = "terral" | "maral" | "lateral";

/**
 * Terral: vento vindo da terra (do lado oposto ao que a praia "olha"); maral: vindo do mar.
 * Mesmos limites do motor (60° e 120°).
 */
export function tipoVento(orientacaoPraia: number, ventoDir: number | null): TipoVento | null {
  if (ventoDir === null) return null;
  const diff = diferencaAngular(ventoDir, (orientacaoPraia + 180) % 360);
  return diff <= 60 ? "terral" : diff >= 120 ? "maral" : "lateral";
}

export function intensidadeVento(kmh: number | null): string | null {
  if (kmh === null) return null;
  return kmh < 12 ? "fraco" : kmh < 25 ? "moderado" : "forte";
}

export type NivelLotacao = "vazia" | "moderada" | "cheia";

export function nivelLotacao(valor: number, cfg = CONFIG_LOTACAO): NivelLotacao {
  return valor < cfg.rotulos.vazia ? "vazia" : valor < cfg.rotulos.lotada ? "moderada" : "cheia";
}

export const ROTULO_LOTACAO: Record<NivelLotacao, string> = {
  vazia: "Vazia",
  moderada: "Moderada",
  cheia: "Cheia",
};

/** Primeira hora (a partir de `desde`) em que a estimativa passa do limite de "cheia". */
export function horaQueEnche(
  porHora: { hora: number; valor: number }[],
  desde: number,
  cfg = CONFIG_LOTACAO,
): number | null {
  const h = porHora.find((x) => x.hora >= desde && x.valor >= cfg.rotulos.lotada);
  return h ? h.hora : null;
}

export function descreverUV(uv: number | null): string | null {
  if (uv === null) return null;
  const n = Math.round(uv);
  const nivel =
    n < 3 ? "baixo" : n < 6 ? "moderado" : n < 8 ? "alto" : n < 11 ? "muito alto" : "extremo";
  return `UV ${n}, ${nivel}`;
}
