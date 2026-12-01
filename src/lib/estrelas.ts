/**
 * Exibição da nota em estrelas: o motor calcula de 0 a 10; mostramos de 0 a 5 estrelas,
 * em passos de meia estrela (10 → 5 estrelas, 8,5 → 4½, 7 → 3½…).
 */
export function notaParaEstrelas(nota: number): number {
  const limitada = Math.min(10, Math.max(0, nota));
  return Math.round(limitada) / 2;
}

/** "4,5" / "4" — para textos e leitores de tela. */
export function fmtEstrelas(estrelas: number): string {
  return Number.isInteger(estrelas) ? String(estrelas) : estrelas.toFixed(1).replace(".", ",");
}

/** Versão em texto (WhatsApp, tooltips): ex. 4,5 → "★★★★½". */
export function textoEstrelas(estrelas: number): string {
  const cheias = Math.floor(estrelas);
  const meia = estrelas - cheias >= 0.5;
  const vazias = 5 - cheias - (meia ? 1 : 0);
  return "★".repeat(cheias) + (meia ? "½" : "") + "☆".repeat(vazias);
}

export function rotuloEstrelas(estrelas: number): string {
  return `${fmtEstrelas(estrelas)} de 5 estrelas`;
}
