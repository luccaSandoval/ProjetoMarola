/**
 * Decide se a previsão guardada no banco precisa ser buscada de novo (função pura).
 *
 * - "agora": a previsão não cobre a hora atual (banco novo ou dados de outro dia). A página
 *   espera a busca (com limite de tempo) para não mostrar tudo em branco.
 * - "fundo": cobre, mas é mais velha que o limite. Atualiza depois de responder.
 * - "nada": está em dia, ou houve falha recente (evita martelar a API se ela cair).
 */
export const PREVISAO_VELHA_MS = 2 * 60 * 60 * 1000;
export const INTERVALO_TENTATIVAS_MS = 10 * 60 * 1000;

export type Atualizacao = "agora" | "fundo" | "nada";

export function decidirAtualizacao({
  buscadoEm,
  cobreAgora,
  agora,
  ultimaTentativa,
}: {
  /** Busca mais antiga entre as praias (ISO), ou null se alguma não tem previsão. */
  buscadoEm: string | null;
  cobreAgora: boolean;
  agora: number;
  /** Última tentativa que falhou. */
  ultimaTentativa: number | null;
}): Atualizacao {
  if (ultimaTentativa !== null && agora - ultimaTentativa < INTERVALO_TENTATIVAS_MS) return "nada";
  if (buscadoEm === null || !cobreAgora) return "agora";
  return agora - Date.parse(buscadoEm) > PREVISAO_VELHA_MS ? "fundo" : "nada";
}
