import "server-only";
import type { DadosDoDia } from "@/lib/painel";
import { clientePublico } from "@/lib/supabase/publico";
import { minutosCaminhando, ROTULO_TIPO, situacaoPonto, type Estacionamento } from "./index";
import type { NivelVaga } from "@/lib/lotacao";

export interface EstacionamentoNoMapa {
  id: string;
  praiaId: string;
  praiaNome: string;
  nome: string;
  /** "Estacionamento pago · ~3 min a pé · R$ 30" */
  detalhe: string;
  lat: number;
  lng: number;
  nivel: NivelVaga;
  /** true quando há aviso recente para este ponto; senão é estimativa. */
  porAvisos: boolean;
}

const fmtReal = (v: number) => `R$ ${v.toFixed(2).replace(".", ",").replace(",00", "")}`;

/** Todos os estacionamentos ativos, com a situação das vagas calculada para agora. */
export async function estacionamentosNoMapa(
  dados: DadosDoDia,
  agora = new Date(),
): Promise<EstacionamentoNoMapa[]> {
  const { data, error } = await clientePublico()
    .from("estacionamentos")
    .select("*")
    .eq("ativo", true);
  if (error) return [];
  const porPraia = new Map(dados.praias.map((d) => [d.praia.id, d]));
  return ((data ?? []) as Estacionamento[]).flatMap((p) => {
    const d = porPraia.get(p.praia_id);
    if (!d) return [];
    const s = situacaoPonto(d.lotacaoEstacionamento, p.id, d.reportes, agora);
    const min = minutosCaminhando(p.distancia_areia_m);
    const preco = s.precoReportado ?? (p.preco_medio !== null ? Number(p.preco_medio) : null);
    return [
      {
        id: p.id,
        praiaId: d.praia.id,
        praiaNome: d.praia.nome,
        nome: p.nome ?? ROTULO_TIPO[p.tipo],
        detalhe: [
          ROTULO_TIPO[p.tipo],
          min !== null && `~${min} min a pé`,
          preco !== null
            ? `${fmtReal(preco)}${s.precoReportado !== null ? " (avisado hoje)" : ""}`
            : p.tipo === "rua_gratuito" && "gratuito",
        ]
          .filter(Boolean)
          .join(" · "),
        lat: p.lat,
        lng: p.lng,
        nivel: s.nivel,
        porAvisos: s.porReportes,
      },
    ];
  });
}
