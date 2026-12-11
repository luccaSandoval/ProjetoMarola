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

/** Variação mínima (relativa e em metros) para dizer que o mar sobe ou desce. */
const TENDENCIA_REL = 0.15;
const TENDENCIA_M = 0.15;

/**
 * Tendência das ondas daqui até o fim da tarde: "subindo até 13h", "caindo até 16h" ou
 * "estável hoje". Usa a altura do swell (ou da onda total) hora a hora.
 */
export function tendenciaOndas(
  horas: { t: string; swellM: number | null; ondaM: number | null }[],
  agoraIso: string,
  ateHora = 18,
): string | null {
  const dia = agoraIso.slice(0, 10);
  const serie = horas
    .filter((h) => h.t >= agoraIso && h.t.startsWith(dia) && Number(h.t.slice(11, 13)) <= ateHora)
    .map((h) => ({ hora: Number(h.t.slice(11, 13)), m: h.swellM ?? h.ondaM }))
    .filter((h): h is { hora: number; m: number } => h.m !== null);
  if (serie.length < 2) return null;
  const atual = serie[0].m;
  const max = serie.reduce((a, b) => (b.m > a.m ? b : a));
  const min = serie.reduce((a, b) => (b.m < a.m ? b : a));
  const muda = (alvo: number) =>
    Math.abs(alvo - atual) >= TENDENCIA_M && Math.abs(alvo - atual) >= atual * TENDENCIA_REL;
  const sobe = muda(max.m) ? max.m - atual : 0;
  const desce = muda(min.m) ? atual - min.m : 0;
  if (sobe === 0 && desce === 0) return "estável hoje";
  return sobe >= desce ? `subindo até ${max.hora}h` : `caindo até ${min.hora}h`;
}
