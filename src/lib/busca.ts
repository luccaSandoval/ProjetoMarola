/** Busca e filtros rápidos do mapa (funções puras). */

export const LIMITE_PERTO_MIN = 20;

/** Minúsculas e sem acento: "Félix" → "felix". */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export interface FiltroPraias<T> {
  busca: string;
  /** Só as que estão vazias agora. */
  vazias: boolean;
  /** Minutos de carro até a praia; com isso, só as que ficam até LIMITE_PERTO_MIN. */
  minutosAte: ((p: T) => number) | null;
}

export function filtrarPraias<T extends { nome: string; regiao: string; lotacao: string }>(
  praias: T[],
  { busca, vazias, minutosAte }: FiltroPraias<T>,
): T[] {
  const termos = normalizar(busca).split(/\s+/).filter(Boolean);
  return praias.filter((p) => {
    const alvo = normalizar(`${p.nome} ${p.regiao} ubatuba`);
    if (!termos.every((t) => alvo.includes(t))) return false;
    if (vazias && p.lotacao !== "vazia") return false;
    if (minutosAte && minutosAte(p) > LIMITE_PERTO_MIN) return false;
    return true;
  });
}
