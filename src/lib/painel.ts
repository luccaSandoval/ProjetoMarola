import "server-only";
import { mesclarPesos, type PesosMotor } from "@/config/motor";
import { dataLocal } from "@/lib/datas";
import type { HoraPrevisao } from "@/lib/fontes/openMeteo";
import {
  ranquear,
  type EntradaMotor,
  type NivelVaga,
  type PerfilUsuario,
  type StatusAgua,
} from "@/lib/motor";
import { clientePublico } from "@/lib/supabase/publico";
import type { Praia } from "@/lib/tipos";

export interface DadosPraia {
  praia: Praia;
  horas: HoraPrevisao[];
  previsaoEm: string | null;
  agua: { status: StatusAgua; dataAmostra: string | null };
  lotacaoPraia?: number;
  estacionamento?: NivelVaga;
  dicaChegada?: string;
}

export interface DadosDoDia {
  data: string;
  praias: DadosPraia[];
  pesos: PesosMotor;
}

type LinhaPrevisao = { praia_id: string; horas: HoraPrevisao[]; buscado_em: string };
type LinhaAgua = { praia_id: string; status: StatusAgua; data_amostra: string | null };

/** Carrega praias + caches (previsão, balneabilidade) numa única ida ao banco por tabela. */
export async function carregarDadosDoDia(agora = new Date()): Promise<DadosDoDia> {
  const db = clientePublico();
  const [praias, previsoes, aguas, config] = await Promise.all([
    db.from("praias").select("*").eq("ativo", true).order("nome"),
    db.from("previsoes").select("praia_id, horas, buscado_em"),
    db.from("balneabilidade").select("praia_id, status, data_amostra"),
    db.from("config_motor").select("pesos").eq("id", 1).maybeSingle(),
  ]);
  if (praias.error) throw praias.error;

  const prevPorPraia = new Map(
    ((previsoes.data ?? []) as LinhaPrevisao[]).map((p) => [p.praia_id, p]),
  );
  const aguaPorPraia = new Map(((aguas.data ?? []) as LinhaAgua[]).map((a) => [a.praia_id, a]));

  return {
    data: dataLocal(agora),
    pesos: mesclarPesos(config.data?.pesos),
    praias: (praias.data as Praia[]).map((praia) => {
      const prev = prevPorPraia.get(praia.id);
      const agua = aguaPorPraia.get(praia.id);
      return {
        praia,
        horas: prev?.horas ?? [],
        previsaoEm: prev?.buscado_em ?? null,
        agua: { status: agua?.status ?? "sem_dados", dataAmostra: agua?.data_amostra ?? null },
      };
    }),
  };
}

export function entradaMotor(d: DadosPraia, perfil: PerfilUsuario, data: string): EntradaMotor {
  return {
    praia: d.praia,
    perfil,
    horas: d.horas,
    data,
    agua: d.agua,
    lotacaoPraia: d.lotacaoPraia,
    estacionamento: d.estacionamento,
    dicaChegada: d.dicaChegada,
  };
}

export function rankingDoDia(dados: DadosDoDia, perfil: PerfilUsuario) {
  return ranquear(dados.praias, (d) => entradaMotor(d, perfil, dados.data), dados.pesos);
}
