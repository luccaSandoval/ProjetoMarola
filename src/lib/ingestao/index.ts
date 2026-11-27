import type { SupabaseClient } from "@supabase/supabase-js";
import { consolidarPraia, interpretarCetesb, urlCetesb } from "@/lib/fontes/cetesb";
import { buscarJson } from "@/lib/fontes/http";
import { normalizarPrevisao, urlMarine, urlTempo } from "@/lib/fontes/openMeteo";
import { consultaOverpass, interpretarOverpass, URL_OVERPASS } from "@/lib/fontes/overpass";

export const FONTES = ["previsao", "balneabilidade", "estacionamentos"] as const;
export type Fonte = (typeof FONTES)[number];

type PraiaMin = { id: string; slug: string; lat: number; lng: number; cetesb_ids: string[] };

async function carregarPraias(db: SupabaseClient): Promise<PraiaMin[]> {
  const { data, error } = await db
    .from("praias")
    .select("id, slug, lat, lng, cetesb_ids")
    .eq("ativo", true)
    .order("slug");
  if (error) throw error;
  return data as PraiaMin[];
}

/** Mar + tempo do Open-Meteo: 2 chamadas no total, para todas as praias. */
export async function ingerirPrevisao(db: SupabaseClient) {
  const praias = await carregarPraias(db);
  const chave = process.env.OPEN_METEO_API_KEY || undefined;
  const [mar, tempo] = await Promise.allSettled([
    buscarJson(urlMarine(praias, chave)),
    buscarJson(urlTempo(praias, chave)),
  ]);
  if (mar.status === "rejected") throw mar.reason;
  const avisos: string[] = [];
  if (tempo.status === "rejected") avisos.push(`tempo indisponível: ${String(tempo.reason)}`);

  const series = normalizarPrevisao(
    praias.length,
    mar.value as never,
    tempo.status === "fulfilled" ? (tempo.value as never) : null,
  );
  const linhas = praias.map((p, i) => ({
    praia_id: p.id,
    buscado_em: new Date().toISOString(),
    fonte: "open-meteo",
    horas: series[i],
  }));
  const { error } = await db.from("previsoes").upsert(linhas);
  if (error) throw error;
  return `${linhas.length} praias atualizadas${avisos.length ? ` (${avisos.join("; ")})` : ""}`;
}

export async function ingerirBalneabilidade(db: SupabaseClient) {
  const praias = await carregarPraias(db);
  const pontos = interpretarCetesb(await buscarJson(urlCetesb()));
  const linhas = praias.map((p) => {
    const r = consolidarPraia(pontos, p.cetesb_ids);
    return {
      praia_id: p.id,
      status: r.status,
      data_amostra: r.data_amostra,
      pontos: r.pontos,
      fonte: "cetesb",
      atualizado_em: new Date().toISOString(),
    };
  });
  const { error } = await db.from("balneabilidade").upsert(linhas);
  if (error) throw error;
  const resumo = linhas.reduce<Record<string, number>>((acc, l) => {
    acc[l.status] = (acc[l.status] ?? 0) + 1;
    return acc;
  }, {});
  return `${pontos.length} pontos CETESB → ${JSON.stringify(resumo)}`;
}

/** Seed de estacionamentos via OSM. Só INSERE novos (osm_ref inédito): nunca sobrescreve edições do admin. */
export async function ingerirEstacionamentos(db: SupabaseClient) {
  const praias = await carregarPraias(db);
  const resp = await buscarJson<{ elements: never[] }>(URL_OVERPASS, {
    method: "POST",
    body: new URLSearchParams({ data: consultaOverpass(praias) }),
    timeoutMs: 120_000,
  });
  const itens = interpretarOverpass(resp, praias);
  if (itens.length === 0) return "nenhum estacionamento encontrado";
  const { data, error } = await db
    .from("estacionamentos")
    .upsert(itens, { onConflict: "osm_ref", ignoreDuplicates: true })
    .select("id");
  if (error) throw error;
  return `${itens.length} encontrados no OSM, ${data?.length ?? 0} novos inseridos`;
}

const EXECUTORES: Record<Fonte, (db: SupabaseClient) => Promise<string>> = {
  previsao: ingerirPrevisao,
  balneabilidade: ingerirBalneabilidade,
  estacionamentos: ingerirEstacionamentos,
};

/** Executa uma fonte registrando o resultado na tabela "ingestoes". */
export async function executarIngestao(db: SupabaseClient, fonte: Fonte) {
  const { data: registro } = await db.from("ingestoes").insert({ fonte }).select("id").single();
  try {
    const mensagem = await EXECUTORES[fonte](db);
    if (registro) {
      await db
        .from("ingestoes")
        .update({ finalizado_em: new Date().toISOString(), sucesso: true, mensagem })
        .eq("id", registro.id);
    }
    return { fonte, sucesso: true, mensagem };
  } catch (e) {
    const mensagem = e instanceof Error ? e.message : String(e);
    if (registro) {
      await db
        .from("ingestoes")
        .update({ finalizado_em: new Date().toISOString(), sucesso: false, mensagem })
        .eq("id", registro.id);
    }
    return { fonte, sucesso: false, mensagem };
  }
}
