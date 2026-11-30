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
 * Miniatura de uma foto do Wikimedia Commons na largura pedida (use larguras padrão do Commons,
 * ex.: 250, 330, 500, 960, 1280). Funciona tanto para a URL do arquivo original quanto para
 * URLs de miniatura. Outras URLs voltam iguais.
 */
export function miniatura(url: string, largura: number): string {
  const m = url.match(COMMONS);
  if (!m) return url;
  const [, a, ab, arquivo] = m;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${a}/${ab}/${arquivo}/${largura}px-${arquivo}`;
}

/** Texto curto de crédito: "Foto: Fulano · CC BY-SA 4.0". */
export function credito(f: Pick<FotoPraia, "autor" | "licenca">): string {
  const autor = f.autor.trim() || "autor desconhecido";
  return `Foto: ${autor} · ${f.licenca}`;
}
