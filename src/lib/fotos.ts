/** Fotos reais das praias (sempre com crédito e licença). */
export interface FotoPraia {
  praia_id: string;
  url: string;
  autor: string;
  licenca: string;
  licenca_url: string | null;
  fonte_url: string | null;
  descricao: string | null;
  ordem: number;
}

const COMMONS =
  /^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?([0-9a-f])\/([0-9a-f]{2})\/([^/?]+)/;

/**
 * Larguras de miniatura que o Wikimedia serve sem bloquear. Outras larguras (ex.: 200, 800)
 * costumam voltar com erro para quem não está logado, e a foto some.
 */
export const LARGURAS_COMMONS = [120, 250, 330, 500, 960, 1280, 1920] as const;

/** Menor largura padrão que cobre a pedida (ou a maior que existe). */
export function larguraPadrao(largura: number): number {
  return LARGURAS_COMMONS.find((l) => l >= largura) ?? LARGURAS_COMMONS.at(-1)!;
}

/**
 * Miniatura de uma foto do Wikimedia Commons, arredondando para a largura padrão mais próxima
 * acima da pedida (ver LARGURAS_COMMONS). Funciona tanto para a URL do arquivo original quanto para
 * URLs de miniatura. Outras URLs voltam iguais.
 */
export function miniatura(url: string, largura: number): string {
  const m = url.match(COMMONS);
  if (!m) return url;
  const [, a, ab, arquivo] = m;
  const l = larguraPadrao(largura);
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${a}/${ab}/${arquivo}/${l}px-${arquivo}`;
}

/** Texto curto de crédito: "Foto: Fulano · CC BY-SA 4.0". */
export function credito(f: Pick<FotoPraia, "autor" | "licenca">): string {
  const autor = f.autor.trim() || "autor desconhecido";
  return `Foto: ${autor} · ${f.licenca}`;
}
