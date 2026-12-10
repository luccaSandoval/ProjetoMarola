/** Textos e opções dos reportes de 1 toque (compartilhado entre servidor e cliente). */

export type TipoReporte =
  "lotacao_praia" | "vaga_estacionamento" | "preco_estacionamento" | "alerta" | "mar" | "extra";

export interface OpcaoReporte {
  tipo: TipoReporte;
  valor: string;
  rotulo: string;
  emoji: string;
}

/** Lotação em 4 níveis (Reportar v2). "ok" fica só para descrever avisos antigos. */
export const OPCOES_LOTACAO: OpcaoReporte[] = [
  { tipo: "lotacao_praia", valor: "vazia", rotulo: "Vazia", emoji: "🏝️" },
  { tipo: "lotacao_praia", valor: "tranquila", rotulo: "Tranquila", emoji: "🙂" },
  { tipo: "lotacao_praia", valor: "cheia", rotulo: "Cheia", emoji: "👥" },
  { tipo: "lotacao_praia", valor: "lotada", rotulo: "Lotada", emoji: "🥵" },
];

const LOTACAO_ANTIGA: OpcaoReporte[] = [
  { tipo: "lotacao_praia", valor: "ok", rotulo: "Moderada", emoji: "🙂" },
];

export const OPCOES_ALERTA: OpcaoReporte[] = [
  { tipo: "alerta", valor: "bandeira_vermelha", rotulo: "Bandeira vermelha", emoji: "🚩" },
  { tipo: "alerta", valor: "agua_viva", rotulo: "Água-viva", emoji: "🪼" },
  { tipo: "alerta", valor: "mar_agitado", rotulo: "Mar mexido", emoji: "🌊" },
];

const alerta = (valor: string) => OPCOES_ALERTA.find((o) => o.valor === valor)!;

/** Estado do mar (seleção única). Mexido e bandeira vermelha são alertas que pesam na nota. */
export const OPCOES_MAR: OpcaoReporte[] = [
  { tipo: "mar", valor: "flat", rotulo: "Liso / flat", emoji: "🪞" },
  { tipo: "mar", valor: "ondas_boas", rotulo: "Ondas boas", emoji: "🏄" },
  alerta("mar_agitado"),
  alerta("bandeira_vermelha"),
];

/** "Mais alguma coisa?" (múltipla escolha). */
export const OPCOES_EXTRAS: OpcaoReporte[] = [
  { tipo: "extra", valor: "agua_limpa", rotulo: "Água limpa", emoji: "💎" },
  { tipo: "extra", valor: "agua_turva", rotulo: "Água turva", emoji: "🟤" },
  alerta("agua_viva"),
  { tipo: "vaga_estacionamento", valor: "lotado", rotulo: "Estacionamento cheio", emoji: "🚗" },
  { tipo: "extra", valor: "ambulantes", rotulo: "Ambulantes", emoji: "🌽" },
  { tipo: "extra", valor: "muito_vento", rotulo: "Muito vento", emoji: "💨" },
];

export const OPCOES_VAGA: OpcaoReporte[] = [
  { tipo: "vaga_estacionamento", valor: "tem_vaga", rotulo: "Tem vaga", emoji: "🟢" },
  { tipo: "vaga_estacionamento", valor: "pouca_vaga", rotulo: "Pouca vaga", emoji: "🟡" },
  { tipo: "vaga_estacionamento", valor: "lotado", rotulo: "Lotado", emoji: "🔴" },
];

const TODAS = [
  ...OPCOES_LOTACAO,
  ...LOTACAO_ANTIGA,
  ...OPCOES_ALERTA,
  ...OPCOES_MAR,
  ...OPCOES_EXTRAS.filter((o) => o.tipo !== "vaga_estacionamento"),
  ...OPCOES_VAGA,
];

export function descreverReporte(tipo: string, valor: string, preco?: number | null): string {
  if (tipo === "preco_estacionamento") {
    const quem = valor === "flanelinha" ? "Flanelinha" : "Estacionamento";
    return `${quem} cobrando R$ ${Number(preco ?? 0).toFixed(0)}`;
  }
  const o = TODAS.find((x) => x.tipo === tipo && x.valor === valor);
  return o ? `${o.emoji} ${o.rotulo}` : valor;
}

/** Traduz erros do banco para mensagens amigáveis. */
export function mensagemErroReporte(msg: string): string {
  if (/já avisou/i.test(msg) || /limite/i.test(msg) || /não pertence/i.test(msg)) return msg;
  if (/login/i.test(msg)) return "Não foi possível identificar seu aparelho. Recarregue a página.";
  if (/anonymous/i.test(msg))
    return "Avisos estão desativados no momento (login anônimo desligado).";
  return "Não foi possível enviar seu aviso agora. Tente de novo em instantes.";
}

export function tempoRelativo(iso: string, agora = new Date()): string {
  const min = Math.max(0, Math.round((agora.getTime() - new Date(iso).getTime()) / 60_000));
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  return `há ${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}`;
}
