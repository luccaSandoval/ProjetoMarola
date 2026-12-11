/**
 * Seed de estacionamentos a partir do OpenStreetMap (Overpass API).
 * Licença: dados © contribuidores do OpenStreetMap, ODbL 1.0 — atribuição obrigatória, e a base
 * derivada, se distribuída publicamente, também deve ser ODbL.
 */
import { distanciaMetros } from "@/lib/geo";

export const URL_OVERPASS = "https://overpass-api.de/api/interpreter";
export const RAIO_PADRAO_M = 800;

export interface PraiaRef {
  id: string;
  lat: number;
  lng: number;
}

export function consultaOverpass(praias: PraiaRef[], raio = RAIO_PADRAO_M) {
  const blocos = praias
    .map((p) => `  nwr["amenity"="parking"](around:${raio},${p.lat},${p.lng});`)
    .join("\n");
  return `[out:json][timeout:90];\n(\n${blocos}\n);\nout center tags;`;
}

type ElementoOsm = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

export type TipoEstacionamento = "rua_gratuito" | "particular_pago" | "pousada_quiosque";

export interface EstacionamentoOsm {
  osm_ref: string;
  praia_id: string;
  nome: string | null;
  tipo: TipoEstacionamento;
  lat: number;
  lng: number;
  capacidade_aprox: number | null;
  /** Distância em linha reta até o ponto de referência da praia (aproximação da caminhada). */
  distancia_areia_m: number;
  fonte: "osm";
}

const RUA = new Set(["street_side", "lane", "on_street", "layby"]);

export function inferirTipo(tags: Record<string, string>): TipoEstacionamento {
  const nome = (tags.name ?? "").toLowerCase();
  if (/pousada|quiosque|restaurante|hotel|bar\b/.test(nome) || tags.access === "customers") {
    return "pousada_quiosque";
  }
  if (tags.fee === "yes" || (tags.fee && tags.fee !== "no") || tags.operator) {
    return tags.fee === "no" ? "rua_gratuito" : "particular_pago";
  }
  if (RUA.has(tags.parking ?? "")) return "rua_gratuito";
  return "rua_gratuito";
}

/** Converte a resposta do Overpass e atribui cada estacionamento à praia mais próxima dentro do raio. */
export function interpretarOverpass(
  resp: { elements?: ElementoOsm[] },
  praias: PraiaRef[],
  raio = RAIO_PADRAO_M,
): EstacionamentoOsm[] {
  if (!Array.isArray(resp.elements)) throw new Error("Overpass: resposta sem 'elements'");
  const vistos = new Set<string>();
  const saida: EstacionamentoOsm[] = [];
  for (const el of resp.elements) {
    const tags = el.tags ?? {};
    if (tags.access === "private" || tags.access === "no") continue;
    const lat = el.center?.lat ?? el.lat;
    const lng = el.center?.lon ?? el.lon;
    if (lat === undefined || lng === undefined) continue;
    const ref = `${el.type}/${el.id}`;
    if (vistos.has(ref)) continue;
    vistos.add(ref);

    let melhor: { praia: PraiaRef; d: number } | null = null;
    for (const p of praias) {
      const d = distanciaMetros(p, { lat, lng });
      if (d <= raio && (!melhor || d < melhor.d)) melhor = { praia: p, d };
    }
    if (!melhor) continue;

    const cap = Number.parseInt(tags.capacity ?? "", 10);
    saida.push({
      osm_ref: ref,
      praia_id: melhor.praia.id,
      nome: tags.name?.trim() || null,
      tipo: inferirTipo(tags),
      lat,
      lng,
      capacidade_aprox: Number.isFinite(cap) && cap >= 0 ? cap : null,
      distancia_areia_m: Math.round(melhor.d),
      fonte: "osm",
    });
  }
  return saida;
}
