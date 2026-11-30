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

/**
 * Para fotos do Wikimedia Commons, troca a largura da miniatura ("/1200px-arquivo.jpg").
 * Outras URLs voltam iguais.
 */
export function miniatura(url: string, largura: number): string {
  if (!url.includes("upload.wikimedia.org") || !/\/\d+px-[^/]+$/.test(url)) return url;
  return url.replace(/\/\d+px-([^/]+)$/, `/${largura}px-$1`);
}

/** Texto curto de crédito: "Foto: Fulano · CC BY-SA 4.0". */
export function credito(f: Pick<FotoPraia, "autor" | "licenca">): string {
  const autor = f.autor.trim() || "autor desconhecido";
  return `Foto: ${autor} · ${f.licenca}`;
}
