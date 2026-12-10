import "server-only";
import { escolherDestaque, type Anunciante } from "@/lib/anunciantes";
import type { Estacionamento } from "@/lib/estacionamento";
import { clientePublico } from "@/lib/supabase/publico";

/** Estacionamentos ativos e os destaques patrocinados (praia e estacionamento) de uma praia. */
export async function anunciosDaPraia(praiaId: string, semente: number) {
  const db = clientePublico();
  const [{ data: estacionamentos }, { data: anuncios }] = await Promise.all([
    db.from("estacionamentos").select("*").eq("praia_id", praiaId).eq("ativo", true),
    // RLS já filtra só anúncios ativos e vigentes.
    db.from("anunciantes").select("*").eq("praia_id", praiaId),
  ]);
  const lista = (anuncios ?? []) as Anunciante[];
  return {
    estacionamentos: (estacionamentos ?? []) as Estacionamento[],
    destaquePraia: escolherDestaque(
      lista.filter((a) => a.categoria !== "estacionamento"),
      semente,
    ),
    destaqueEstac: escolherDestaque(
      lista.filter((a) => a.categoria === "estacionamento"),
      semente,
    ),
  };
}
