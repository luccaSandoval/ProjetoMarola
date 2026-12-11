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

export interface ClimaAgora {
  tempC: number;
  descricao: string;
  emoji: string;
  maxC: number | null;
  minC: number | null;
  /** Maior chance de chuva nas próximas 3 horas, ou no dia todo (%). */
  chuvaProb: number | null;
  uv: number | null;
}

const mediaDe = (v: (number | null)[]) => {
  const n = v.filter((x): x is number => x !== null);
  return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null;
};

/** Ícone do tempo (código WMO do Open-Meteo); à noite, céu limpo vira lua. */
export function emojiTempo(codigo: number | null, hora: number): string {
  const noite = hora < 6 || hora >= 19;
  if (codigo === null) return "🌡️";
  if (codigo === 0) return noite ? "🌙" : "☀️";
  if (codigo <= 2) return noite ? "🌙" : "⛅";
  if (codigo === 3) return "☁️";
  if (codigo <= 48) return "🌫️";
  if (codigo <= 67 || (codigo >= 80 && codigo <= 82)) return "🌧️";
  if (codigo <= 77) return "🌨️";
  return "⛈️";
}

/**
 * Clima de agora na cidade: média das praias na hora atual (temperatura, UV), o código de tempo
 * mais comum, máxima/mínima do dia e a maior chance de chuva nas próximas 3 horas.
 */
export function climaDaCidade(
  series: {
    t: string;
    tempC: number | null;
    codigoTempo: number | null;
    chuvaProb: number | null;
    uv: number | null;
  }[][],
  agoraIso: string,
  /** Chance de chuva do dia inteiro (7h–18h) em vez das próximas 3 horas. */
  { chuvaDoDia = false } = {},
): ClimaAgora | null {
  const dia = agoraIso.slice(0, 10);
  const hora = Number(agoraIso.slice(11, 13));
  const agora = series.map((s) => s.find((h) => h.t === agoraIso)).filter((h) => h !== undefined);
  const tempC = mediaDe(agora.map((h) => h.tempC));
  if (tempC === null) return null;

  const contagem = new Map<number, number>();
  for (const h of agora)
    if (h.codigoTempo !== null) contagem.set(h.codigoTempo, (contagem.get(h.codigoTempo) ?? 0) + 1);
  const codigo = [...contagem].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] ?? null;

  const doDia = series.flat().filter((h) => h.t.startsWith(dia) && h.tempC !== null);
  const temps = doDia.map((h) => h.tempC as number);
  const proximas = series
    .flat()
    .filter((h) => {
      if (!h.t.startsWith(dia)) return false;
      const hh = Number(h.t.slice(11, 13));
      return chuvaDoDia ? hh >= 7 && hh <= 18 : h.t >= agoraIso && hh < hora + 3;
    })
    .map((h) => h.chuvaProb)
    .filter((x): x is number => x !== null);

  return {
    tempC,
    descricao: descreverTempo(codigo),
    emoji: emojiTempo(codigo, hora),
    maxC: temps.length ? Math.max(...temps) : null,
    minC: temps.length ? Math.min(...temps) : null,
    chuvaProb: proximas.length ? Math.max(...proximas) : null,
    uv: mediaDe(agora.map((h) => h.uv)),
  };
}
