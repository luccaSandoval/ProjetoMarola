/** Ajudas da tela "Comparar praias" (puras, sem banco). */

export type Lado = "a" | "b";

/**
 * Qual dos dois valores é melhor. `melhor: "maior"` (nota) ou `"menor"` (lotação, vento).
 * Diferenças até `margem` contam como empate (null), assim como valores sem dado.
 */
export function vencedor(
  a: number | null,
  b: number | null,
  melhor: "maior" | "menor",
  margem = 0,
): Lado | null {
  if (a === null || b === null || Math.abs(a - b) <= margem) return null;
  return (melhor === "maior" ? a > b : a < b) ? "a" : "b";
}

/** Lê os slugs `a` e `b` da URL; ignora os que não existem e o `b` igual ao `a`. */
export function lerComparacao(
  params: { a?: string | string[]; b?: string | string[] },
  existentes: Set<string>,
): { a: string | null; b: string | null } {
  const ler = (v?: string | string[]) => {
    const s = Array.isArray(v) ? v[0] : v;
    return s && existentes.has(s) ? s : null;
  };
  const a = ler(params.a);
  const b = ler(params.b);
  return { a, b: b === a ? null : b };
}
